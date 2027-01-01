/**
 * Justmet · TalkTalk Auth Worker (Cloudflare Workers + D1)
 * - 一次性小红书兑换码激活 (/api/auth/redeem)
 * - 老用户登录 (/api/auth/login)
 * - 30 天（1 个月）免登录持久会话 (/api/auth/me) + 滑动续期
 * - 最多 3 台设备同时在线（1 台手机 + 2 台电脑/iPad；超额登录自动踢掉同类最早设备，防多人拼单共享）
 */

const USER_AVATARS = [
  './assets/avatars/animal_01.png?v=3',
  './assets/avatars/animal_02.png?v=3',
  './assets/avatars/animal_03.png?v=3',
  './assets/avatars/animal_04.png?v=3',
  './assets/avatars/animal_05.png?v=3',
  './assets/avatars/animal_06.png?v=3',
  './assets/avatars/animal_07.png?v=3',
  './assets/avatars/animal_08.png?v=3',
];

const COOKIE_NAME = 'tt_session';

function pickAvatar(name) {
  let h = 0;
  const s = String(name || 'Mila');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return USER_AVATARS[h % USER_AVATARS.length];
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = new Set([
    env.APP_ORIGIN || 'https://talktalk.justmetquiz.com',
    'http://127.0.0.1:4175',
    'http://localhost:4175',
  ]);
  const allowOrigin = allowed.has(origin) ? origin : (env.APP_ORIGIN || 'https://talktalk.justmetquiz.com');
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Device-Id',
  };
}

function jsonRes(data, status, request, env, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request, env),
      ...extraHeaders,
    },
  });
}

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(bytes = 32) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return toHex(arr);
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return toHex(buf);
}

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: new TextEncoder().encode(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return toHex(bits);
}

function extractToken(request) {
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const cookie = request.headers.get('Cookie') || '';
  const m = cookie.match(/(?:^|;\s*)tt_session=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

function makeCookieHeader(token, maxAgeSec, isSecure = true) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    `Max-Age=${maxAgeSec}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

/**
 * Classify device into 'phone' vs 'desktop_tablet' from User-Agent / deviceLabel.
 * Policy: max 1 Phone + max 2 Desktop/iPad concurrently (prevents 2 friends sharing on 2 phones!).
 */
function classifyDeviceType(labelOrUa) {
  const s = String(labelOrUa || '');
  if (/iPad|Tablet|PlayBook|Silk/i.test(s)) return 'desktop_tablet';
  if (/iPhone|iPod|Android.*Mobile|Windows Phone|HarmonyOS.*Phone|Mobile|MicroMessenger/i.test(s) && !/Macintosh|Windows NT|iPad/i.test(s)) {
    return 'phone';
  }
  return 'desktop_tablet';
}

function encodeDeviceLabel(deviceType, rawLabel) {
  const clean = String(rawLabel || '').replace(/^\[(?:phone|desktop_tablet)\]\s*/i, '').slice(0, 62);
  return `[${deviceType}] ${clean}`;
}

function parseDeviceTypeFromStored(storedLabel) {
  const m = String(storedLabel || '').match(/^\[(phone|desktop_tablet)\]/i);
  if (m) return m[1].toLowerCase();
  return classifyDeviceType(storedLabel);
}

/**
 * Create a new 30-day session for (userId, deviceId) and enforce per-type device slots:
 * - Strictly AT MOST 1 'phone' online at a time (a 2nd phone immediately kicks the 1st phone!)
 * - Strictly AT MOST 2 'desktop_tablet' online at a time (a 3rd PC/iPad kicks the oldest PC/iPad!)
 * - Total max concurrent devices <= maxDevices (3: 1 Phone + 2 Desktop/iPad)
 */
export async function createManagedSession(env, user, deviceId, deviceLabel, uaHeader = '') {
  const now = Date.now();
  const sessionDays = Number(env.SESSION_DAYS || 30);
  const maxDevices = Number(user.max_devices || env.MAX_CONCURRENT_DEVICES || 3);
  const sessionExpiresAt = Math.min(now + sessionDays * 86400 * 1000, user.expires_at);
  const deviceType = classifyDeviceType(`${deviceLabel || ''} ${uaHeader || ''}`);
  const taggedLabel = encodeDeviceLabel(deviceType, deviceLabel || uaHeader);
  const typeSlotLimit = deviceType === 'phone' ? 1 : 2;

  // 1. Clean up expired sessions for this user
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?')
    .bind(user.id, now)
    .run();

  // 2. Replace any existing session on the SAME deviceId
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND device_id = ?')
    .bind(user.id, deviceId)
    .run();

  // 3. Enforce per-device-type slots (max 1 phone, max 2 desktop/iPad) + total cap
  const active = await env.DB.prepare(
    'SELECT token_hash, device_label FROM sessions WHERE user_id = ? ORDER BY last_seen_at DESC'
  ).bind(user.id).all();

  const existing = active.results || [];
  let kickedCount = 0;
  const kept = [];
  let keptSameType = 0;
  for (const row of existing) {
    const rowType = parseDeviceTypeFromStored(row.device_label);
    if (rowType === deviceType) {
      // Keep at most (slotLimit - 1) existing sessions of this type so after insert
      // there are at most slotLimit concurrent sessions of this type.
      // existing is ordered last_seen_at DESC, so later rows are the oldest.
      if (keptSameType < typeSlotLimit - 1) {
        kept.push(row);
        keptSameType += 1;
      } else {
        await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(row.token_hash).run();
        kickedCount += 1;
      }
    } else {
      kept.push(row);
    }
  }
  if (kept.length >= maxDevices) {
    const toKick = kept.slice(maxDevices - 1);
    for (const row of toKick) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(row.token_hash).run();
      kickedCount += 1;
    }
  }

  // 4. Insert fresh session
  const rawToken = randomHex(32);
  const tokenHash = await sha256Hex(rawToken);
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, device_id, device_label, created_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(tokenHash, user.id, deviceId, taggedLabel, now, now, sessionExpiresAt)
    .run();

  const maxAgeSec = Math.max(60, Math.floor((sessionExpiresAt - now) / 1000));
  return { rawToken, sessionExpiresAt, maxAgeSec, kickedCount, deviceType };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    const isSecure = url.protocol === 'https:';
    const path = url.pathname;

    try {
      // 1. POST /api/auth/redeem — 一次性兑换码激活并注册
      if (path === '/api/auth/redeem' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const code = String(body.code || '').trim().toUpperCase();
        const account = String(body.account || '').trim().toLowerCase();
        const nickname = String(body.nickname || '').trim() || (account.includes('@') ? account.split('@')[0] : account);
        const password = String(body.password || '');
        const deviceId = String(body.deviceId || request.headers.get('X-Device-Id') || randomHex(8)).slice(0, 64);
        const deviceLabel = String(body.deviceLabel || request.headers.get('User-Agent') || '').slice(0, 80);

        if (!code || !account || password.length < 6) {
          return jsonRes({ ok: false, error: '请填写完整的兑换码、账号和至少 6 位密码' }, 400, request, env);
        }

        const codeRow = await env.DB.prepare('SELECT * FROM redemption_codes WHERE code = ?').bind(code).first();
        if (!codeRow) {
          return jsonRes({ ok: false, error: '兑换码无效，请核对小红书订单卡密' }, 400, request, env);
        }
        if (codeRow.status !== 'unused') {
          return jsonRes({ ok: false, error: '该兑换码已被激活使用，不可重复兑换' }, 409, request, env);
        }

        const dup = await env.DB.prepare('SELECT id FROM users WHERE account = ?').bind(account).first();
        if (dup) {
          return jsonRes({ ok: false, error: '该手机号/邮箱已注册，请直接切换到「已激活登录」' }, 409, request, env);
        }

        const now = Date.now();
        const userId = 'u_' + randomHex(12);
        const salt = randomHex(16);
        const pwHash = await hashPassword(password, salt);
        const avatar = pickAvatar(nickname);
        const expiresAt = now + Number(codeRow.plan_days || 365) * 86400 * 1000;
        const maxDevices = Number(env.MAX_CONCURRENT_DEVICES || 3);

        // Atomic redemption check
        const claim = await env.DB.prepare(
          "UPDATE redemption_codes SET status = 'redeemed', redeemed_by_user_id = ?, redeemed_at = ? WHERE code = ? AND status = 'unused'"
        ).bind(userId, now, code).run();
        if (!claim.meta || claim.meta.changes !== 1) {
          return jsonRes({ ok: false, error: '该兑换码刚刚已被使用' }, 409, request, env);
        }

        await env.DB.prepare(
          'INSERT INTO users (id, account, nickname, password_hash, password_salt, avatar, expires_at, max_devices, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
          .bind(userId, account, nickname, pwHash, salt, avatar, expiresAt, maxDevices, now)
          .run();

        const user = { id: userId, account, nickname, avatar, expires_at: expiresAt, max_devices: maxDevices };
        const sess = await createManagedSession(env, user, deviceId, deviceLabel, request.headers.get('User-Agent') || '');

        return jsonRes(
          {
            ok: true,
            token: sess.rawToken,
            sessionExpiresAt: sess.sessionExpiresAt,
            user: { id: user.id, name: user.nickname, email: user.account, avatar: user.avatar, expiresAt },
          },
          200,
          request,
          env,
          { 'Set-Cookie': makeCookieHeader(sess.rawToken, sess.maxAgeSec, isSecure) }
        );
      }

      // 2. POST /api/auth/login — 已激活用户登录（超出 1 台手机 + 2 台电脑/iPad 同时在线自动踢出同类最早设备）
      if (path === '/api/auth/login' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const account = String(body.account || '').trim().toLowerCase();
        const password = String(body.password || '');
        const deviceId = String(body.deviceId || request.headers.get('X-Device-Id') || randomHex(8)).slice(0, 64);
        const deviceLabel = String(body.deviceLabel || request.headers.get('User-Agent') || '').slice(0, 80);

        if (!account || !password) {
          return jsonRes({ ok: false, error: '请输入账号和密码' }, 400, request, env);
        }

        const user = await env.DB.prepare('SELECT * FROM users WHERE account = ?').bind(account).first();
        if (!user) {
          return jsonRes({ ok: false, error: '账号未找到，请确认是否已用兑换码激活' }, 401, request, env);
        }

        const pwHash = await hashPassword(password, user.password_salt);
        if (pwHash !== user.password_hash) {
          return jsonRes({ ok: false, error: '密码不正确，请重试' }, 401, request, env);
        }

        if (Date.now() > user.expires_at) {
          return jsonRes({ ok: false, code: 'PLAN_EXPIRED', error: '账号权益已到期，请联系客服续费' }, 403, request, env);
        }

        const sess = await createManagedSession(env, user, deviceId, deviceLabel, request.headers.get('User-Agent') || '');
        return jsonRes(
          {
            ok: true,
            token: sess.rawToken,
            sessionExpiresAt: sess.sessionExpiresAt,
            kickedOldDevice: sess.kickedCount > 0,
            user: { id: user.id, name: user.nickname, email: user.account, avatar: user.avatar, expiresAt: user.expires_at },
          },
          200,
          request,
          env,
          { 'Set-Cookie': makeCookieHeader(sess.rawToken, sess.maxAgeSec, isSecure) }
        );
      }

      // 3. GET /api/auth/me — 校验 30 天免登录会话 & 防顶号检测
      if (path === '/api/auth/me' && request.method === 'GET') {
        const rawToken = extractToken(request);
        if (!rawToken) {
          return jsonRes({ ok: false, code: 'NO_SESSION', error: '请先登录' }, 401, request, env);
        }
        const tokenHash = await sha256Hex(rawToken);
        const now = Date.now();
        const row = await env.DB.prepare(
          `SELECT s.token_hash, s.expires_at AS sess_exp, u.id, u.account, u.nickname, u.avatar, u.expires_at AS plan_exp, u.max_devices
           FROM sessions s JOIN users u ON s.user_id = u.id
           WHERE s.token_hash = ?`
        ).bind(tokenHash).first();

        if (!row) {
          return jsonRes(
            { ok: false, code: 'SESSION_KICKED', error: '当前账号已在另一台同类设备登录（仅支持 1 台手机 + 2 台电脑/iPad 同时在线），当前设备已下线，请重新登录' },
            401,
            request,
            env
          );
        }
        if (now > row.plan_exp) {
          return jsonRes({ ok: false, code: 'PLAN_EXPIRED', error: '账号权益已到期' }, 403, request, env);
        }
        if (now > row.sess_exp) {
          await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
          return jsonRes({ ok: false, code: 'SESSION_EXPIRED', error: '登录已满 1 个月，请重新登录' }, 401, request, env);
        }

        // Update last_seen_at
        await env.DB.prepare('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?').bind(now, tokenHash).run();
        return jsonRes(
          {
            ok: true,
            user: { id: row.id, name: row.nickname, email: row.account, avatar: row.avatar, expiresAt: row.plan_exp },
            sessionExpiresAt: row.sess_exp,
            maxDevices: row.max_devices,
          },
          200,
          request,
          env
        );
      }

      // 4. POST /api/auth/logout — 退出当前设备
      if (path === '/api/auth/logout' && request.method === 'POST') {
        const rawToken = extractToken(request);
        if (rawToken) {
          const tokenHash = await sha256Hex(rawToken);
          await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
        }
        return jsonRes({ ok: true }, 200, request, env, {
          'Set-Cookie': makeCookieHeader('', 0, isSecure),
        });
      }

      // 5. GET /api/define?word=... — 线上实时英汉词典（有道 JSON API + Free Dictionary 兜底）
      if (path === '/api/define' && request.method === 'GET') {
        const word = (url.searchParams.get('word') || '').trim();
        if (!word) {
          return jsonRes({ ok: false, error: 'Missing word' }, 400, request, env);
        }
        const entry = await lookupOnlineDict(word);
        if (entry) {
          return jsonRes({ ok: true, entry, source: entry._src || 'youdao' }, 200, request, env, {
            'Cache-Control': 'public, max-age=86400',
          });
        }
        return jsonRes({ ok: false, error: '词典暂未收录该专有名词或词条' }, 200, request, env);
      }

      return jsonRes({ ok: false, error: 'Not Found' }, 404, request, env);
    } catch (err) {
      return jsonRes({ ok: false, error: '服务繁忙，请稍后再试' }, 500, request, env);
    }
  },
};

async function lookupOnlineDict(word) {
  const isPhrase = /\s/.test(word);
  // 1) Try Youdao JSON API (supports words & phrases, returns real Chinese meanings + US/UK phonetics)
  try {
    const yRes = await fetch(`https://dict.youdao.com/jsonapi?q=${encodeURIComponent(word)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (yRes.ok) {
      const yd = await yRes.json();
      const ec = yd?.ec?.word?.[0];
      const fanyi = yd?.fanyi?.tran;
      const webTrans = yd?.web_trans?.['web-translation']?.[0]?.trans?.map((t) => t.value).filter(Boolean) || [];
      const us = ec?.usphone ? `/${ec.usphone}/` : '';
      const uk = ec?.ukphone ? `/${ec.ukphone}/` : '';
      const meanings = [];
      let pos = isPhrase ? 'phrase' : 'word';
      if (ec?.trs && Array.isArray(ec.trs)) {
        for (const item of ec.trs.slice(0, 3)) {
          const raw = item?.tr?.[0]?.l?.i?.[0] || '';
          if (raw) {
            const m = raw.match(/^([a-z]+\.)\s*(.+)$/i);
            if (m && pos === 'word') pos = m[1];
            meanings.push({ zh: raw, en: '' });
          }
        }
      }
      if (!meanings.length && fanyi) {
        meanings.push({ zh: fanyi, en: '' });
      }
      if (!meanings.length && webTrans.length) {
        meanings.push({ zh: webTrans.slice(0, 3).join('；'), en: '' });
      }
      let exampleEn = '';
      let exampleZh = '';
      const sentPair = yd?.blng_sents_part?.['sentence-pair']?.[0];
      if (sentPair) {
        exampleEn = String(sentPair.sentence || '').replace(/<[^>]+>/g, '');
        exampleZh = String(sentPair['sentence-translation'] || '').replace(/<[^>]+>/g, '');
      }
      if (meanings.length) {
        return {
          headword: word,
          pos,
          type: isPhrase ? 'expression' : 'vocab',
          level: isPhrase ? '地道表达' : '日常高频',
          us,
          uk,
          meanings,
          exampleEn,
          exampleZh,
          _src: 'youdao',
        };
      }
    }
  } catch {}

  // 2) Fallback: Free Dictionary API for single words
  if (!isPhrase) {
    try {
      const fRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`);
      if (fRes.ok) {
        const arr = await fRes.json();
        const first = arr?.[0];
        if (first?.meanings?.length) {
          const ph = first.phonetic || first.phonetics?.find((p) => p.text)?.text || '';
          const pos = first.meanings[0].partOfSpeech || 'word';
          const defs = first.meanings[0].definitions || [];
          const meanings = defs.slice(0, 2).map((d) => ({ zh: '', en: d.definition || '' })).filter((m) => m.en);
          if (meanings.length) {
            return {
              headword: word,
              pos,
              type: 'vocab',
              level: '英英词典兜底',
              us: ph,
              uk: ph,
              meanings,
              exampleEn: defs[0]?.example || '',
              exampleZh: '',
              _src: 'freedict',
            };
          }
        }
      }
    } catch {}
  }
  return null;
}
