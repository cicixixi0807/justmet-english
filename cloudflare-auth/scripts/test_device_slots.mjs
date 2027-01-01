/**
 * Unit tests for createManagedSession per-type slot eviction.
 *
 * Policy: 1 phone + 2 desktop/iPad (total cap 3).
 *
 * Run:
 *   node cloudflare-auth/scripts/test_device_slots.mjs
 */
import { createManagedSession } from '../src/index.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function createMockDb(initialSessions = []) {
  const sessions = initialSessions.map((s) => ({ ...s }));

  function matchesUser(row, userId) {
    return row.user_id === userId;
  }

  return {
    sessions,
    prepare(sql) {
      const stmt = {
        sql,
        binds: [],
        bind(...args) {
          this.binds = args;
          return this;
        },
        async run() {
          const b = this.binds;
          if (sql.includes('DELETE FROM sessions WHERE user_id = ? AND expires_at <=')) {
            const [userId, now] = b;
            for (let i = sessions.length - 1; i >= 0; i--) {
              if (matchesUser(sessions[i], userId) && sessions[i].expires_at <= now) {
                sessions.splice(i, 1);
              }
            }
            return { meta: { changes: 1 } };
          }
          if (sql.includes('DELETE FROM sessions WHERE user_id = ? AND device_id = ?')) {
            const [userId, deviceId] = b;
            for (let i = sessions.length - 1; i >= 0; i--) {
              if (matchesUser(sessions[i], userId) && sessions[i].device_id === deviceId) {
                sessions.splice(i, 1);
              }
            }
            return { meta: { changes: 1 } };
          }
          if (sql.includes('DELETE FROM sessions WHERE token_hash = ?')) {
            const [tokenHash] = b;
            for (let i = sessions.length - 1; i >= 0; i--) {
              if (sessions[i].token_hash === tokenHash) sessions.splice(i, 1);
            }
            return { meta: { changes: 1 } };
          }
          if (sql.includes('INSERT INTO sessions')) {
            const [tokenHash, userId, deviceId, deviceLabel, createdAt, lastSeenAt, expiresAt] = b;
            sessions.push({
              token_hash: tokenHash,
              user_id: userId,
              device_id: deviceId,
              device_label: deviceLabel,
              created_at: createdAt,
              last_seen_at: lastSeenAt,
              expires_at: expiresAt,
            });
            return { meta: { changes: 1 } };
          }
          throw new Error(`Unhandled mock run SQL: ${sql}`);
        },
        async all() {
          if (sql.includes('SELECT token_hash, device_label FROM sessions WHERE user_id = ? ORDER BY last_seen_at DESC')) {
            const [userId] = this.binds;
            const results = sessions
              .filter((s) => matchesUser(s, userId))
              .sort((a, b) => b.last_seen_at - a.last_seen_at)
              .map((s) => ({ token_hash: s.token_hash, device_label: s.device_label }));
            return { results };
          }
          throw new Error(`Unhandled mock all SQL: ${sql}`);
        },
      };
      return stmt;
    },
  };
}

function labelsOf(db) {
  return db.sessions.map((s) => s.device_label).sort();
}

function hasLabel(db, needle) {
  return db.sessions.some((s) => String(s.device_label).includes(needle));
}

async function login(env, user, deviceId, deviceLabel, ua, lastSeenAt) {
  const result = await createManagedSession(env, user, deviceId, deviceLabel, ua);
  if (typeof lastSeenAt === 'number') {
    const row = env.DB.sessions.find((s) => s.device_id === deviceId);
    if (row) row.last_seen_at = lastSeenAt;
  }
  return result;
}

async function main() {
  const user = {
    id: 'u_test',
    expires_at: Date.now() + 365 * 86400 * 1000,
    max_devices: 3,
  };
  const envBase = { SESSION_DAYS: '30', MAX_CONCURRENT_DEVICES: '3' };

  // --- Case 1: 1 phone + 1 iPad + 1 Mac → all 3 stay active ---
  {
    const db = createMockDb();
    const env = { ...envBase, DB: db };
    const phone = await login(env, user, 'dev-phone', 'iPhone 15', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 1000);
    const ipad = await login(env, user, 'dev-ipad', 'iPad Pro', 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 2000);
    const mac = await login(env, user, 'dev-mac', 'MacBook Pro', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 3000);

    assert(phone.kickedCount === 0, `case1 phone kickedCount expected 0, got ${phone.kickedCount}`);
    assert(ipad.kickedCount === 0, `case1 iPad kickedCount expected 0, got ${ipad.kickedCount}`);
    assert(mac.kickedCount === 0, `case1 Mac kickedCount expected 0, got ${mac.kickedCount}`);
    assert(db.sessions.length === 3, `case1 expected 3 active sessions, got ${db.sessions.length}: ${labelsOf(db)}`);
    assert(hasLabel(db, 'iPhone 15'), 'case1 missing phone session');
    assert(hasLabel(db, 'iPad Pro'), 'case1 missing iPad session');
    assert(hasLabel(db, 'MacBook Pro'), 'case1 missing Mac session');
    console.log('PASS case1: 1 phone + 1 iPad + 1 Mac stay active (kickedCount === 0)');
  }

  // --- Case 2: 2nd phone kicks 1st phone, leaves both desktop/iPad sessions ---
  {
    const db = createMockDb();
    const env = { ...envBase, DB: db };
    await login(env, user, 'dev-phone-1', 'iPhone 15', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 1000);
    await login(env, user, 'dev-ipad', 'iPad Pro', 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 2000);
    await login(env, user, 'dev-mac', 'MacBook Pro', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 3000);

    const phone2 = await login(
      env,
      user,
      'dev-phone-2',
      'Pixel 8',
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile',
      4000
    );

    assert(phone2.kickedCount === 1, `case2 expected kickedCount 1, got ${phone2.kickedCount}`);
    assert(db.sessions.length === 3, `case2 expected 3 active sessions, got ${db.sessions.length}: ${labelsOf(db)}`);
    assert(!hasLabel(db, 'iPhone 15'), 'case2 first phone should have been kicked');
    assert(hasLabel(db, 'Pixel 8'), 'case2 second phone should stay active');
    assert(hasLabel(db, 'iPad Pro'), 'case2 iPad should stay active');
    assert(hasLabel(db, 'MacBook Pro'), 'case2 Mac should stay active');
    console.log('PASS case2: 2nd phone kicks 1st phone, desktop/iPad sessions intact');
  }

  // --- Case 3: 3rd desktop/iPad kicks oldest desktop/iPad ---
  {
    const db = createMockDb();
    const env = { ...envBase, DB: db };
    await login(env, user, 'dev-phone', 'iPhone 15', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 1000);
    await login(env, user, 'dev-ipad', 'iPad Pro', 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 2000);
    await login(env, user, 'dev-mac', 'MacBook Pro', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 3000);

    const pc3 = await login(
      env,
      user,
      'dev-win',
      'Windows PC',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      4000
    );

    assert(pc3.kickedCount === 1, `case3 expected kickedCount 1, got ${pc3.kickedCount}`);
    assert(db.sessions.length === 3, `case3 expected 3 active sessions, got ${db.sessions.length}: ${labelsOf(db)}`);
    assert(hasLabel(db, 'iPhone 15'), 'case3 phone should stay active');
    assert(!hasLabel(db, 'iPad Pro'), 'case3 oldest desktop/iPad (iPad) should have been kicked');
    assert(hasLabel(db, 'MacBook Pro'), 'case3 newer desktop/iPad (Mac) should stay active');
    assert(hasLabel(db, 'Windows PC'), 'case3 new desktop should stay active');
    console.log('PASS case3: 3rd desktop/iPad kicks oldest desktop/iPad, phone + newer desktop intact');
  }

  console.log('All device-slot tests passed.');
}

main().catch((err) => {
  console.error('FAIL', err && err.stack ? err.stack : err);
  process.exit(1);
});
