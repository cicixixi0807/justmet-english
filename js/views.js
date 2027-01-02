// Just Met 宇宙登录页、宇宙大厅、资料库详情页与素材导入弹窗
import { LIBRARIES, DICTIONARY, UPSELL_PACKS, lookupWord } from './data.js?v=20270102a';
import { maybeShowPetAdoptionModal, getCompanionAvatarUrl, getCompanionDisplayName, mountPetCompanionOrb } from './pet_companion.js?v=20270102a';
import {
  store,
  showToast,
  USER_AVATARS,
  TRIAL_MAX_EPISODES,
  TRIAL_XHS_URL,
  isTrialMode,
  isCelebrityEpisode,
  getTrialUnlockedIds,
  unlockTrialEpisode
} from './store.js?v=20270102a';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHeader(activeRoute) {
  const user = store.state.user;
  const isNight = store.getTheme().dark;
  return `
    <header class="site-header">
      <div class="site-header-inner">
        <a href="#/universe" class="brand-lockup">
          <img class="brand-icon" src="./assets/icon-192.png" alt="Justmet · TalkTalk" />
          <div>
            <div class="brand-title">Justmet · TalkTalk</div>
            <div class="brand-sub">英语自习室</div>
          </div>
        </a>
        <nav class="site-nav">
          <a href="#/universe" class="nav-link ${activeRoute === 'universe' ? 'active' : ''}">小屋大厅</a>
          <a href="#/library" class="nav-link ${activeRoute === 'library' ? 'active' : ''}">英语自习室</a>
          <a href="#/vocab" class="nav-link ${activeRoute === 'vocab' ? 'active' : ''}">生词本 (${store.state.vocabBook.length})</a>
          <a href="#/membership" class="nav-link ${activeRoute === 'membership' ? 'active' : ''}">✦ 进阶权益</a>
          <a href="https://cn.justmetquiz.com" target="_blank" rel="noopener" class="nav-link">恋综模拟器 ↗</a>
        </nav>
        <div class="header-right">
          <button type="button" class="ctrl-pill jelly header-theme-toggle-btn">${isNight ? '夜间' : '日间'}</button>
          ${
            user
              ? `<div class="user-chip">
                   <img src="./assets/pets/schnauzer.png" alt="Darcy" style="object-fit:cover;background:#F3EDF2;" />
                   <span>${escapeHtml(user.name)}</span>
                 </div>
                 <button class="btn btn-outline" id="btn-logout" style="padding:7px 14px;font-size:12px;">退出</button>`
              : isTrialMode()
                ? `<a href="./design_preview_modules.html?openAuth=1" class="btn btn-primary" style="padding:8px 16px;font-size:12.5px;">激活完整版 →</a>`
                : `<a href="#/login" class="btn btn-primary" style="padding:8px 16px;font-size:13px;">进入小屋</a>`
          }
        </div>
      </div>
    </header>
  `;
}

function renderMobileBottomNav(activeKey) {
  return `
    <nav class="tt-bottom-nav" aria-label="移动端底部导航">
      <a class="tt-bnav-item ${activeKey === 'universe' ? 'active' : ''}" href="#/universe">
        <span class="tt-bnav-ic">⌂</span>
        <span>大厅</span>
      </a>
      <a class="tt-bnav-item ${activeKey === 'library' ? 'active' : ''}" href="#/library">
        <span class="tt-bnav-ic">▤</span>
        <span>课程</span>
      </a>
      <a class="tt-bnav-item ${activeKey === 'vocab' ? 'active' : ''}" href="#/vocab">
        <span class="tt-bnav-ic">🔖</span>
        <span>生词</span>
      </a>
    </nav>
  `;
}

function getUserSafeAvatar() {
  const av = store.state.user?.avatar;
  return USER_AVATARS.includes(av) ? av : USER_AVATARS[1];
}

// 1. 登录 / 进场页（只需写下名字，系统自动分配专属小动物头像）
export function renderLoginPage(root, navigate) {
  root.innerHTML = `
    <div class="tt-enter-mobile">
      <div class="tt-enter-card">
        <img class="tt-enter-logo" src="./assets/icon-192.png" alt="JM" />
        <h1 class="tt-enter-title">Justmet · TalkTalk</h1>
        <div class="tt-enter-sub">刚认识小屋 · 英语自习室</div>

        <form id="tt-enter-form" class="tt-enter-form">
          <label class="tt-field-label" for="tt-enter-name">写下你的名字</label>
          <input class="tt-name-input" id="tt-enter-name" type="text" placeholder="例如：Mila" value="${escapeHtml(store.state.user?.name || '')}" required />

          <button type="submit" class="tt-enter-cta">进入自习室</button>
        </form>

        <div class="tt-enter-credit">cici · Eddie</div>
      </div>
    </div>

    <div class="login-shell tt-enter-desktop">
      <div class="login-topbar">
        <div class="brand-lockup">
          <img class="brand-icon" src="./assets/icon-192.png" alt="Just met logo" />
          <div>
            <div class="brand-title">Justmet · TalkTalk</div>
            <div class="brand-sub">刚认识小屋 · 播客 · 恋综 · 英语听说</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <a href="https://cn.justmetquiz.com" target="_blank" rel="noopener" class="btn btn-outline" style="padding:8px 15px;font-size:13px;">打开恋综模拟器 ↗</a>
          <button class="btn btn-soft" id="top-guest-enter" style="padding:8px 15px;font-size:13px;">直接进入英语自习室</button>
        </div>
      </div>

      <main class="login-grid">
        <section>
          <div class="universe-hero-tag">✦ 刚认识小屋 · Justmet · TalkTalk</div>
          <h1 class="universe-headline">
            从一场轻松的对话开始，<br />
            探索 <span>刚认识小屋</span> 的全部可能
          </h1>
          <p class="universe-lead">
            由 <strong>cici · Eddie</strong> 共同主理，小屋管家 <strong>Darcy</strong> 陪伴。在这里，你可以体验沉浸式《重生之我上恋综了》互动测评，也可以在全新上线的「刚认识小屋 · 英语自习室」里每天精听、跟读、练就地道口语。
          </p>

          <div class="hosts-strip">
            <div class="avatar-stack">
              <img src="./assets/hosts/darcy_round.webp" alt="Darcy" title="陪读管家 Darcy" />
            </div>
            <div class="hosts-meta">
              <strong>cici · Eddie</strong> 主理 &amp; <strong>Darcy</strong> 陪读陪伴<br />
              所有产品一个账号统一通行
            </div>
          </div>

          <div class="product-showcase-grid">
            <article class="product-card featured">
              <div class="product-badge-row">
                <span class="pill">全新上线</span>
                <span style="font-size:12px;color:var(--muted);">精听 · 跟读 · 评测</span>
              </div>
              <h3 class="product-title">刚认识小屋 · 英语自习室</h3>
              <p class="product-desc">
                双语动态字幕、逐句跟读录音、AI 音素级发音评分、挖空听写、AB 片段复读、盲听与生词本一站式配齐，每天 10 分钟沉浸磨耳朵。
              </p>
              <div class="product-actions">
                <button class="btn btn-primary" id="card-enter-english" style="padding:8px 16px;font-size:13px;">进入英语自习室 →</button>
              </div>
            </article>

            <article class="product-card romance">
              <div class="product-badge-row">
                <span class="pill" style="background:#F8DFEA;color:#9D3C66;">人气体验</span>
                <span style="font-size:12px;color:var(--muted);">37道剧情 · 18种人格</span>
              </div>
              <h3 class="product-title">重生之我上恋综了</h3>
              <p class="product-desc">
                代入一档虚构恋综女嘉宾，走完 DAY 0 问卷与 DAY 1–6 剧情选择，解锁你的专属恋综人格类型与深度个性化报告。
              </p>
              <div class="product-actions">
                <a href="https://cn.justmetquiz.com" target="_blank" rel="noopener" class="btn btn-outline" style="padding:8px 16px;font-size:13px;">前往体验恋综模拟器 ↗</a>
              </div>
              <div class="disclaimer-tiny">※ 娱乐化互动体验，依恋与关系倾向内容并非专业心理诊断</div>
            </article>

            <article class="product-card product-card-wide">
              <div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                  <span class="pill">小屋播客</span>
                  <strong style="font-family:var(--font-serif);font-size:15px;">《刚认识不久 Just met》播客 &amp; 更多新内容</strong>
                </div>
                <p class="product-desc">探讨个人成长、亲密关系与都市职场表达；更多刚认识小屋成员内容将持续入驻这里。</p>
              </div>
              <button class="btn btn-soft" id="card-enter-universe" style="flex-shrink:0;padding:8px 14px;font-size:13px;">浏览小屋大厅</button>
            </article>
          </div>
        </section>

        <section class="auth-panel">
          <div class="auth-header">
            <img src="./assets/icon-192.png" alt="JM" />
            <h2>Justmet · TalkTalk</h2>
            <p>刚认识小屋 · 英语自习室</p>
          </div>

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">写下你的名字</label>
              <input class="form-input" id="login-email" type="text" placeholder="例如：Mila" value="${escapeHtml(store.state.user?.name || '')}" required />
            </div>
            <button type="submit" class="tt-enter-cta" style="margin-top:6px;">
              进入自习室
            </button>
          </form>

          <div class="auth-divider">或者快捷直达</div>

          <div class="quick-entry-grid">
            <button class="btn btn-soft" id="quick-english">🎧 直接练英语</button>
            <a class="btn btn-outline" href="https://cn.justmetquiz.com" target="_blank" rel="noopener">💌 玩恋综模拟器</a>
          </div>

          <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:16px;">
            cici · Eddie
          </p>
        </section>
      </main>
    </div>
  `;

  const pickAnimalAvatarForName = (name) => {
    let hash = 0;
    const str = String(name || 'Mila');
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    return USER_AVATARS[hash % USER_AVATARS.length];
  };

  const enterAs = (targetHash, inputId = 'login-email') => {
    const emailVal = document.getElementById(inputId)?.value || 'Mila';
    const name = emailVal.includes('@') ? emailVal.split('@')[0] : emailVal;
    const autoAvatar = pickAnimalAvatarForName(name);
    store.login({ name, email: emailVal, avatar: autoAvatar });
    showToast(`欢迎来到自习室，${name}`);
    navigate(targetHash);
  };

  document.getElementById('tt-enter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    enterAs('#/studio', 'tt-enter-name');
  });
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    enterAs('#/studio', 'login-email');
  });
  document.getElementById('top-guest-enter').addEventListener('click', () => enterAs('#/library'));
  document.getElementById('card-enter-english').addEventListener('click', () => enterAs('#/library'));
  document.getElementById('card-enter-universe').addEventListener('click', () => enterAs('#/universe'));
  document.getElementById('quick-english').addEventListener('click', () => {
    const firstId = LIBRARIES[0].episodes[0]?.id;
    enterAs(firstId ? `#/episode/${firstId}` : '#/library');
  });
}

// 1.5 专属自习室页面（严格对照 02_screen_studio.png）
export function renderStudioPage(root, navigate) {
  const lib = LIBRARIES[0];
  const userName = store.state.user?.name || 'Mila';
  const userAvatar = getUserSafeAvatar();
  const progressMap = store.state.episodeProgress || {};
  const startedEps = lib.episodes.filter((ep) => (progressMap[ep.id] || 0) > 0);
  const resumeEp = startedEps[0] || lib.episodes[0];
  const resumePct = Math.max(12, Math.round(progressMap[resumeEp?.id] || 35));
  const learnedCount = Object.keys(store.state.learnedEpisodes || {}).length || Math.max(1, startedEps.length);

  let studyMins = 28;
  try {
    const dRaw = JSON.parse(localStorage.getItem('justmet_darcy_companion_v1') || '{}');
    if (dRaw.todaySec) studyMins = Math.max(1, Math.round(dRaw.todaySec / 60));
  } catch {}

  root.innerHTML = `
    <div class="tt-desktop-only-header">${renderHeader('studio')}</div>
    <main class="tt-studio-page">
      <div class="tt-brand-overline">Justmet · TalkTalk</div>

      <div class="tt-studio-hero">
        <div class="tt-studio-avatar-ring">
          <img src="${userAvatar}" alt="${escapeHtml(userName)}" />
        </div>
        <h1 class="tt-studio-name">${escapeHtml(userName)} 的自习室</h1>
        <button class="tt-darcy-chip" id="studio-darcy-chip">
          <img src="./assets/icon-dog-180.png" alt="Darcy" />
          <span>小屋管家 Darcy 陪读中</span>
        </button>
      </div>

      ${
        resumeEp
          ? `<section class="tt-studio-section">
               <div class="tt-section-label">继续学习</div>
               <article class="tt-continue-card" id="studio-continue-card" data-ep="${resumeEp.id}">
                 <div class="tt-continue-thumb" style="background:${resumeEp.coverGradient};">
                   ${resumeEp.coverImage ? `<img src="${resumeEp.coverImage}" alt="" />` : ''}
                 </div>
                 <div class="tt-continue-info">
                   <div class="tt-continue-speaker">${escapeHtml(resumeEp.speaker)}</div>
                   <div class="tt-continue-sub">${escapeHtml(resumeEp.title)} · ${resumeEp.durationLabel}</div>
                   <div class="tt-progress-track"><div class="tt-progress-fill" style="width:${resumePct}%;"></div></div>
                 </div>
               </article>
             </section>`
          : ''
      }

      <section class="tt-studio-stats">
        <button class="tt-stat-card" id="studio-stat-courses">
          <div class="tt-stat-val">${learnedCount}</div>
          <div class="tt-stat-lbl">本周课程</div>
        </button>
        <button class="tt-stat-card" id="studio-stat-mins">
          <div class="tt-stat-val">${studyMins}</div>
          <div class="tt-stat-lbl">学习分钟</div>
        </button>
        <button class="tt-stat-card" id="studio-stat-vocab">
          <div class="tt-stat-val">${store.state.vocabBook.length}</div>
          <div class="tt-stat-lbl">生词</div>
        </button>
      </section>

      <div class="tt-studio-quick-links">
        <button class="btn btn-outline" id="studio-go-courses" style="font-size:13px;">浏览全部 ${lib.episodes.length} 节课程 →</button>
        <button class="btn btn-soft" id="studio-go-universe" style="font-size:13px;">🏠 小屋大厅</button>
      </div>
    </main>
    ${renderMobileBottomNav('studio')}
  `;

  bindHeaderEvents(navigate);
  document.getElementById('studio-darcy-chip')?.addEventListener('click', () => {
    document.getElementById('darcy-fab-btn')?.click();
  });
  document.getElementById('studio-continue-card')?.addEventListener('click', (e) => {
    const epId = e.currentTarget.dataset.ep;
    if (epId) navigate(`#/episode/${epId}`);
  });
  document.getElementById('studio-stat-courses')?.addEventListener('click', () => navigate('#/library'));
  document.getElementById('studio-stat-mins')?.addEventListener('click', () => document.getElementById('darcy-fab-btn')?.click());
  document.getElementById('studio-stat-vocab')?.addEventListener('click', () => navigate('#/vocab'));
  document.getElementById('studio-go-courses')?.addEventListener('click', () => navigate('#/library'));
  document.getElementById('studio-go-universe')?.addEventListener('click', () => navigate('#/universe'));
}

// 2. 宇宙大厅页面
export function renderUniverseHub(root, navigate) {
  const lib = LIBRARIES[0];
  const learnedCount = Object.values(store.state.learnedEpisodes).filter(Boolean).length;
  const avgProg = Math.round(
    lib.episodes.reduce((sum, ep) => sum + (store.state.episodeProgress[ep.id] || 0), 0) / lib.episodes.length
  );

  root.innerHTML = `
    ${renderHeader('universe')}
    <main class="page-container">
      <section style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:24px;">
        <div>
          <span class="pill" style="margin-bottom:8px;">✦ 刚认识小屋 · Just met</span>
          <h1 style="font-family:var(--font-serif);font-size:28px;">你好，${escapeHtml(store.state.user?.name || '旅人')} 👋</h1>
          <p style="font-size:14px;color:var(--muted);margin-top:4px;">欢迎回到刚认识小屋，选择今天想体验的空间模块</p>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" id="hub-continue-ep">继续上次精听 →</button>
        </div>
      </section>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">小屋已开放空间</div>
          <div class="kpi-value">3</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">英语平均进度</div>
          <div class="kpi-value">${avgProg}%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">已学完剧集</div>
          <div class="kpi-value">${learnedCount} / ${lib.episodes.length}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">生词本收藏</div>
          <div class="kpi-value">${store.state.vocabBook.length}</div>
        </div>
      </section>

      <section class="product-showcase-grid" style="margin-bottom:28px;">
        <article class="product-card featured" style="padding:26px;">
          <div class="product-badge-row">
            <span class="pill">核心产品 · 听说训练</span>
            <span style="font-size:12px;color:var(--muted);">已更新 ${lib.episodes.length} 期</span>
          </div>
          <h2 class="product-title" style="font-size:22px;">刚认识小屋 · 英语自习室</h2>
          <p class="product-desc">
            完整配备双语精听、逐句跟读录音、AI 发音评分、挖空、听写词、点词查词、AB 片段复读、盲听模式、12 套护眼主题与 PDF 讲义导出。
          </p>
          <div class="product-actions">
            <button class="btn btn-primary" id="hub-go-library">进入英语自习室</button>
            <button class="btn btn-soft" id="hub-go-ep1">继续最新一期精听</button>
          </div>
        </article>

        <article class="product-card romance" style="padding:26px;">
          <div class="product-badge-row">
            <span class="pill" style="background:#F8DFEA;color:#9D3C66;">互动测评 · 已上线</span>
            <span style="font-size:12px;color:var(--muted);">cn.justmetquiz.com</span>
          </div>
          <h2 class="product-title" style="font-size:22px;">《刚认识不久》· 重生之我上恋综了</h2>
          <p class="product-desc">
            cici · Eddie 搭档主持，小屋管家 Darcy 暖心营业。37 道沉浸式恋综剧情选择，测出你的 18 种恋综人格类型并解锁专属完整报告。
          </p>
          <div class="product-actions">
            <a href="https://cn.justmetquiz.com" target="_blank" rel="noopener" class="btn btn-primary" style="background:#B5527A;">进入恋综模拟器 ↗</a>
          </div>
          <div class="disclaimer-tiny">※ 节目名仅作情境说明，依恋与恋爱脑相关内容为娱乐概括，非专业诊断</div>
        </article>
      </section>
    </main>
  `;

  bindHeaderEvents(navigate);
  const firstEpHash = lib.episodes[0] ? `#/episode/${lib.episodes[0].id}` : '#/library';
  document.getElementById('hub-continue-ep').addEventListener('click', () => navigate(firstEpHash));
  document.getElementById('hub-go-library').addEventListener('click', () => navigate('#/library'));
  document.getElementById('hub-go-ep1').addEventListener('click', () => navigate(firstEpHash));
  document.getElementById('hub-import-btn').addEventListener('click', () => openImportModal(navigate));
}

// 3. 资料库详情与剧集网格（对应 SayBreeze /library/45）
export function renderLibraryPage(root, navigate) {
  const lib = LIBRARIES[0];
  let filterText = '';
  let filterLevel = '全部'; // 全部 | 初级(1-2) | 中级(3) | 高级(4-5)
  let filterDuration = '全部'; // 全部 | 5分钟内 | 5-15分钟 | 15分钟以上
  let filterSpeaker = '全部';
  let filterTopic = '全部';
  let sortBy = 'latest'; // latest | earliest
  let showMoreSpeakers = false;
  let filterSheetOpen = false;
  let mobileCalExpanded = false;
  let isFirstRender = true;

  const today = new Date();
  let calYear = today.getFullYear();
  let calMonth = today.getMonth();

  const trialActive = isTrialMode();
  const baseEpisodes = trialActive
    ? lib.episodes.filter((ep) => !isCelebrityEpisode(ep))
    : lib.episodes;

  const speakerFreq = {};
  baseEpisodes.forEach((e) => {
    speakerFreq[e.speaker] = (speakerFreq[e.speaker] || 0) + 1;
  });
  const sortedSpeakers = Object.entries(speakerFreq)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const TOPIC_RENAME_MAP = {
    '美食': '美食探店',
    '购物': '商场购物',
    '旅行': '文化体验',
    '个人成长': '人生感悟',
    '名人访谈': '访谈演讲',
    '生活': '居家生活',
    '日常对话': '日常对话',
    '生活英语': '生活英语'
  };
  const normalizeTopic = (t) => TOPIC_RENAME_MAP[t] || t;

  const allTopics = [
    '生活英语',
    '日常对话',
    '美食探店',
    '文化体验',
    '居家生活',
    '商场购物',
    '人生感悟',
    '访谈演讲'
  ];

  const getLevelLabel = (ep) => {
    if (ep && (ep.level === '初级' || ep.level === '中级' || ep.level === '高级')) return ep.level;
    const diff = Number(ep?.difficulty ?? ep ?? 2);
    return diff <= 2 ? '初级' : diff === 3 ? '中级' : '高级';
  };

  const getFilteredEpisodes = () => {
    let list = [...baseEpisodes];
    const q = filterText.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (ep) =>
          ep.title.toLowerCase().includes(q) ||
          ep.speaker.toLowerCase().includes(q) ||
          ep.tags.some((t) => t.toLowerCase().includes(q) || normalizeTopic(t).toLowerCase().includes(q))
      );
    }
    if (filterLevel === '收藏') {
      list = list.filter((ep) => !!store.state.favoriteEpisodes[ep.id]);
    } else if (filterLevel !== '全部') {
      list = list.filter((ep) => getLevelLabel(ep) === filterLevel);
    }
    if (filterDuration === '5分钟内') {
      list = list.filter((ep) => ep.durationSec < 300);
    } else if (filterDuration === '5-15分钟') {
      list = list.filter((ep) => ep.durationSec >= 300 && ep.durationSec <= 900);
    } else if (filterDuration === '15分钟以上') {
      list = list.filter((ep) => ep.durationSec > 900);
    }
    if (filterSpeaker !== '全部') {
      list = list.filter((ep) => ep.speaker === filterSpeaker);
    }
    if (filterTopic !== '全部') {
      list = list.filter((ep) => ep.tags.some((t) => normalizeTopic(t) === filterTopic));
    }
    if (sortBy === 'earliest') {
      list.reverse();
    }
    return list;
  };

  const computeCurrentStreak = (studyDates) => {
    let streak = 0;
    const cursor = new Date();
    const todayKey = store.getLocalDateKey(cursor);
    if (!studyDates[todayKey]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (studyDates[store.getLocalDateKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  };

  const buildFilterPillsHtml = () => {
    const levels = ['全部', '初级', '中级', '高级'];
    const durations = ['全部', '5分钟内', '5-15分钟', '15分钟以上'];
    const baseSpeakers = ['全部', ...sortedSpeakers.slice(0, 7)];
    const speakers = showMoreSpeakers ? ['全部', ...sortedSpeakers] : baseSpeakers;
    const hasMoreSpk = !showMoreSpeakers && sortedSpeakers.length > 7;
    const topics = ['全部', ...allTopics];

    return `
      <div class="filter-sec">
        <div class="filter-sec-title">课程难度</div>
        <div class="pill-grid-4">
          ${levels.map((x) => `<button type="button" class="f-pill jelly ${filterLevel === x ? 'active' : ''}" data-f-level="${x}">${x}</button>`).join('')}
        </div>
      </div>

      <div class="filter-sec">
        <div class="filter-sec-title">课程时长</div>
        <div class="pill-grid-4">
          ${durations.map((x) => `<button type="button" class="f-pill jelly ${filterDuration === x ? 'active' : ''}" data-f-dur="${x}">${x}</button>`).join('')}
        </div>
      </div>

      <div class="filter-sec">
        <div class="filter-sec-title">课程话题</div>
        <div class="pill-grid-3">
          ${topics.map((x) => `<button type="button" class="f-pill jelly ${filterTopic === x ? 'active' : ''}" data-f-topic="${escapeHtml(x)}">${escapeHtml(x)}</button>`).join('')}
        </div>
      </div>

      <div class="filter-sec">
        <div class="filter-sec-title">课程讲者</div>
        <div class="pill-grid-3">
          ${speakers.map((x) => `<button type="button" class="f-pill jelly ${filterSpeaker === x ? 'active' : ''}" data-f-spk="${escapeHtml(x)}">${escapeHtml(x)}</button>`).join('')}
          ${hasMoreSpk ? `<button type="button" class="f-pill more-btn jelly" data-f-more-spk="1">更多 ›</button>` : ''}
        </div>
      </div>

      <div class="filter-sec" style="margin-bottom:4px;">
        <div class="filter-sec-title">排序</div>
        <div class="pill-grid-2">
          <button type="button" class="f-pill jelly ${sortBy === 'latest' ? 'active' : ''}" data-f-sort="latest">↓ 最新</button>
          <button type="button" class="f-pill jelly ${sortBy === 'earliest' ? 'active' : ''}" data-f-sort="earliest">↑ 最早</button>
        </div>
      </div>
    `;
  };

  const buildCalendarHtml = (compact = false) => {
    const studyDates = store.state.studyDates || {};
    const firstDay = new Date(calYear, calMonth, 1);
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
    const prevMonthLast = new Date(calYear, calMonth, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({ outside: true, day: prevMonthLast - i });
    }
    let monthChecked = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const studied = !!studyDates[key];
      if (studied) monthChecked += 1;
      cells.push({ outside: false, day: d, key, studied });
    }

    const cellsHtml = cells
      .map((cell, idx) => {
        if (cell.outside) {
          return `<div class="cal-cell"><span class="cal-day-btn is-outside">${cell.day}</span></div>`;
        }
        const col = idx % 7;
        const prev = col > 0 ? cells[idx - 1] : null;
        const next = col < 6 ? cells[idx + 1] : null;
        const prevStudied = !!(cell.studied && prev && !prev.outside && prev.studied);
        const nextStudied = !!(cell.studied && next && !next.outside && next.studied);
        let cls = 'cal-day-btn is-readonly';
        if (cell.studied) {
          cls += ' is-studied';
          if (prevStudied && nextStudied) cls += ' streak-mid';
          else if (prevStudied) cls += ' streak-end';
          else if (nextStudied) cls += ' streak-start';
          else cls += ' streak-single';
        }
        return `<div class="cal-cell"><span class="${cls}" data-day="${cell.day}">${cell.day}</span></div>`;
      })
      .join('');

    const favCount = Object.values(store.state.favoriteEpisodes || {}).filter(Boolean).length;
    const streakCount = computeCurrentStreak(studyDates);

    return `
      <section class="calendar-card ${compact ? 'is-compact' : ''}">
        <div class="cal-head">
          <div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:6px;">
            <button type="button" class="icon-circle-sm jelly cal-prev-m-btn" aria-label="上个月">‹</button>
            <div class="cal-title">${calYear}年 ${calMonth + 1}月</div>
            <button type="button" class="icon-circle-sm jelly cal-next-m-btn" aria-label="下个月">›</button>
          </div>
        </div>
        <div class="summary-row">
          <div class="sum-box"><div class="sum-num mono" style="color:var(--accent)">${baseEpisodes.length}</div><div class="sum-lbl">总期数</div></div>
          <div class="sum-box"><div class="sum-num mono" style="color:var(--streak-cap)">${monthChecked}</div><div class="sum-lbl">本月打卡</div></div>
          <div class="sum-box"><div class="sum-num mono" style="color:#5B9BF3">${streakCount}</div><div class="sum-lbl">连打</div></div>
          <div class="sum-box"><div class="sum-num mono" style="color:#C8436D">${favCount}</div><div class="sum-lbl">收藏</div></div>
        </div>
        <div class="cal-weekdays">
          <span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span>
        </div>
        <div class="cal-grid">${cellsHtml}</div>
      </section>
    `;
  };

  const openTrialConfirmModal = (ep, unlockedCount) => {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const nextSlot = unlockedCount + 1;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="trial-m-bg">
        <div class="modal-card tt-trial-modal" style="max-width:420px;">
          <div class="modal-header">
            <h3>确认解锁第 ${nextSlot} / ${TRIAL_MAX_EPISODES} 期试看？</h3>
            <button class="icon-circle-sm" id="trial-m-close">✕</button>
          </div>
          <div class="modal-body" style="gap:14px;">
            <div class="tt-trial-ep-preview">
              <span class="pill mono">${escapeHtml(ep.number)}</span>
              <div style="font-size:14.5px;font-weight:700;margin-top:6px;line-height:1.45;">${escapeHtml(ep.title)}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:4px;">${escapeHtml(ep.speaker)} · ${escapeHtml(ep.durationLabel)}</div>
            </div>
            <p style="font-size:13px;line-height:1.65;color:var(--muted);margin:0;">
              免登录试看共有 <strong style="color:var(--text);">${TRIAL_MAX_EPISODES} 次</strong> 任选机会（当前已用 ${unlockedCount} / ${TRIAL_MAX_EPISODES}），请慎重挑选哦。解锁后本集的双语字幕、跟读、挖空与重点词功能均可无限次反复体验。
            </p>
            <div style="display:flex;gap:10px;margin-top:4px;">
              <button type="button" class="btn btn-outline" id="trial-m-cancel" style="flex:1;justify-content:center;">再看看</button>
              <button type="button" class="btn btn-primary" id="trial-m-confirm" style="flex:1.4;justify-content:center;">确认解锁并进入 →</button>
            </div>
          </div>
        </div>
      </div>
    `;
    const closeM = () => { modalRoot.innerHTML = ''; };
    document.getElementById('trial-m-close')?.addEventListener('click', closeM);
    document.getElementById('trial-m-cancel')?.addEventListener('click', closeM);
    document.getElementById('trial-m-bg')?.addEventListener('click', (e) => { if (e.target.id === 'trial-m-bg') closeM(); });
    document.getElementById('trial-m-confirm')?.addEventListener('click', () => {
      const res = unlockTrialEpisode(ep.id);
      closeM();
      if (res.ok) {
        navigate(`#/episode/${ep.id}`);
      } else {
        openTrialLimitModal();
      }
    });
  };

  const openTrialLimitModal = () => {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="trial-m-bg">
        <div class="modal-card tt-trial-modal" style="max-width:430px;">
          <div class="modal-header">
            <h3>${TRIAL_MAX_EPISODES} 期试看名额已用完</h3>
            <button class="icon-circle-sm" id="trial-m-close">✕</button>
          </div>
          <div class="modal-body" style="gap:14px;">
            <p style="font-size:13.5px;line-height:1.7;color:var(--muted);margin:0;">
              你已解锁的 <strong style="color:var(--text);">${TRIAL_MAX_EPISODES} 期试看课程</strong> 仍可随时免费反复回看。前往小红书领取完整版兑换码，即可解锁全部 <strong style="color:var(--text);">130 期</strong> 精选母语语料与名人专访，并享持续更新至 300 期！
            </p>
            <a class="btn btn-primary" href="${TRIAL_XHS_URL}" target="_blank" rel="noopener" style="width:100%;justify-content:center;padding:12px 16px;font-size:14px;">
              前往小红书领取完整版兑换码 ↗
            </a>
            <a class="btn btn-outline" href="./design_preview_modules.html?openAuth=1" style="width:100%;justify-content:center;padding:11px 16px;font-size:13.5px;">
              已有兑换码？去激活全部 130 期 →
            </a>
          </div>
        </div>
      </div>
    `;
    const closeM = () => { modalRoot.innerHTML = ''; };
    document.getElementById('trial-m-close')?.addEventListener('click', closeM);
    document.getElementById('trial-m-bg')?.addEventListener('click', (e) => { if (e.target.id === 'trial-m-bg') closeM(); });
  };

  const renderInner = () => {
    const list = getFilteredEpisodes();
    const isNight = store.getTheme().dark;
    const trialUnlocked = trialActive ? getTrialUnlockedIds() : [];
    const trialRemain = Math.max(0, TRIAL_MAX_EPISODES - trialUnlocked.length);
    const resumeEp = trialActive
      ? baseEpisodes.find((ep) => trialUnlocked.includes(ep.id)) || null
      : (baseEpisodes.find((ep) => (store.state.episodeProgress[ep.id] || 0) > 0 && !store.state.learnedEpisodes[ep.id]) ||
        baseEpisodes[0]);

    const animateEnter = isFirstRender;
    isFirstRender = false;

    root.innerHTML = `
      <div class="tt-desktop-only-header">${renderHeader('library')}</div>
      <div class="tt-clean-lib-shell ${animateEnter ? 'tt-lib-enter' : ''}">
        <!-- Mobile-only top header (desktop uses unified top-header + inline toolbar) -->
        <div class="lib-header tt-mobile-only-lib-header">
          <div class="lib-top-row">
            <div>
              <div class="lib-brand">Justmet · TalkTalk</div>
              <div class="lib-sub">英语自习室</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" class="ctrl-pill jelly lib-theme-toggle-btn">${isNight ? '夜间' : '日间'}</button>
              <button type="button" class="ctrl-pill primary jelly lib-resume-btn">继续学习</button>
            </div>
          </div>
          <div class="lib-search-row">
            <div class="lib-seg-bar" role="tablist" aria-label="课程难度筛选">
              ${['全部', '初级', '中级', '高级', '收藏']
                .map(
                  (tab) =>
                    `<button type="button" class="lib-seg-btn ${filterLevel === tab ? 'active' : ''}" data-seg-level="${tab}">${tab}</button>`
                )
                .join('')}
            </div>
            <button type="button" class="icon-circle jelly" id="lib-open-filter" title="筛选课程" aria-label="筛选课程"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3.5 2 3.5 10 12.6 10 19 14 21 14 12.6 22 3.5" fill="currentColor" fill-opacity="0.16"/></svg></button>
          </div>
        </div>

        <div class="lib-layout">
          <aside class="desktop-sidebar" id="desktop-filter-sidebar">
            ${buildCalendarHtml(true)}
            <div class="sidebar-filter-card">
              <div style="margin-bottom:14px;">
                <span style="font-size:14.5px;font-weight:700;">筛选课程</span>
              </div>
              ${buildFilterPillsHtml()}
              <button type="button" class="btn-reset jelly" id="sidebar-reset-btn" style="width:100%;margin-top:12px;height:38px;font-size:13px;">重置筛选</button>
            </div>
          </aside>

          <main class="lib-main tt-courses-page">
            <!-- Unified Desktop Difficulty Segmented Bar & Action seamlessly aligned with course grid -->
            <div class="tt-desktop-inline-toolbar">
              <div class="lib-seg-bar tt-inline-seg" role="tablist" aria-label="课程难度筛选">
                ${['全部', '初级', '中级', '高级', '收藏']
                  .map(
                    (tab) =>
                      `<button type="button" class="lib-seg-btn ${filterLevel === tab ? 'active' : ''}" data-seg-level="${tab}">${tab}</button>`
                  )
                  .join('')}
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                <button type="button" class="ctrl-pill primary jelly lib-resume-btn">继续学习 →</button>
              </div>
            </div>

            <!-- Mobile-only Compact Collapsible Calendar (F4: keeps EP 83 & EP 82 visible on first screen) -->
            <div class="tt-mobile-only-cal">
              <button type="button" class="tt-mobile-cal-toggle jelly" id="mobile-cal-toggle">
                <span style="display:inline-flex;align-items:center;gap:7px;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.82;flex-shrink:0;"><rect x="3" y="4.5" width="18" height="16.5" rx="3" fill="currentColor" fill-opacity="0.12"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/></svg>学习记录 · 本月 ${Object.keys(store.state.studyDates || {}).filter((k) => k.startsWith(`${calYear}-${String(calMonth + 1).padStart(2, '0')}`)).length} 天 · 连打 ${computeCurrentStreak(store.state.studyDates || {})} 天</span>
                <span>${mobileCalExpanded ? '收起 ▴' : '展开 ▾'}</span>
              </button>
              ${mobileCalExpanded ? `<div style="margin-top:8px;">${buildCalendarHtml(true)}</div>` : ''}
            </div>

            ${
              trialActive
                ? `<div class="tt-trial-banner">
                     <div class="tt-trial-banner-text">
                       <strong>✦ 试看体验模式</strong>
                       <span>${
                         trialRemain > 0
                           ? `可从下方任选 <b>${TRIAL_MAX_EPISODES} 期</b> 完整体验（剩余 <b>${trialRemain} / ${TRIAL_MAX_EPISODES}</b> 期，请慎重挑选）`
                           : `已选满 ${TRIAL_MAX_EPISODES} 期试看名额（已解锁的 ${TRIAL_MAX_EPISODES} 期仍可反复回看）`
                       }</span>
                     </div>
                     <div class="tt-trial-banner-acts">
                       <a class="tt-trial-xhs-pill" href="${TRIAL_XHS_URL}" target="_blank" rel="noopener">小红书领码解锁 130 期 ↗</a>
                       <a class="tt-trial-auth-pill" href="./design_preview_modules.html?openAuth=1">激活兑换码</a>
                     </div>
                   </div>`
                : ''
            }

            <section class="course-grid">
              ${
                list.length === 0
                  ? `<div style="grid-column:1/-1;padding:36px;text-align:center;color:var(--ink-3);font-size:13.5px;">暂无匹配课程</div>`
                  : list
                      .map((ep, cardIdx) => {
                        const prog = store.state.episodeProgress[ep.id] || 0;
                        const isLearned = !!store.state.learnedEpisodes[ep.id];
                        const isFav = !!store.state.favoriteEpisodes[ep.id];
                        const isLocked = !!ep.premium && !store.state.unlockedPremium;
                        const isTrialUnlocked = trialActive && trialUnlocked.includes(ep.id);
                        const isTrialBlocked = trialActive && !isTrialUnlocked && trialRemain <= 0;
                        const epNum = String(ep.number || '').replace(/^EP\s*/i, '');
                        const epBadgeLabel = /^\d+$/.test(epNum) ? `EP ${Number(epNum)}` : ep.number;
                        const levelLbl = getLevelLabel(ep);
                        const primaryTopic = Array.from(new Set(ep.tags.map(normalizeTopic)))[0] || '';
                        const delayMs = animateEnter ? Math.min(cardIdx, 11) * 40 : 0;
                        return `
                          <article class="course-card jelly ${isTrialBlocked ? 'is-trial-locked' : ''}" data-ep-id="${ep.id}" data-locked="${isLocked ? '1' : '0'}" style="${animateEnter ? `--card-delay:${delayMs}ms;` : ''}">
                            <div class="course-cover">
                              ${ep.coverImage
                                ? `<img class="course-cover-bg course-cover-img" src="${ep.coverImage}" loading="lazy" decoding="async" alt="" />`
                                : `<div class="course-cover-bg" style="background:${ep.coverGradient};"></div>`
                              }
                              <div class="course-hover-play" aria-hidden="true">▶</div>
                              <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                                <span class="course-ep-num mono ${isTrialUnlocked ? 'is-trial-open' : ''}">${epBadgeLabel}${isTrialUnlocked ? ' · 已解锁试看' : isTrialBlocked ? ' · 需完整版' : isLocked ? ' · 🔒' : isLearned ? ' · ✓' : ''}</span>
                                <button type="button" class="icon-circle-sm fav-ep-btn jelly ${isFav ? 'active' : ''}" data-fav-ep="${ep.id}" title="收藏课程" style="width:28px;height:28px;background:rgba(15,23,42,0.38);color:#fff;border-color:rgba(255,255,255,0.24);">${isFav ? '★' : '☆'}</button>
                              </div>
                              <span class="course-dur mono" style="position:relative;z-index:2;">${ep.durationLabel}</span>
                              ${
                                prog > 0
                                  ? `<div class="course-cover-prog" style="z-index:2;" title="学习进度 ${prog}%"><span style="width:${prog}%;"></span></div>`
                                  : ''
                              }
                            </div>
                            <div class="course-body">
                              <div class="course-title">${escapeHtml(ep.title)}</div>
                              <div class="course-meta-line">
                                <span class="course-speaker-txt">${escapeHtml(ep.speaker)}</span>
                                <div class="course-meta-right">
                                  <span class="course-level-badge level-${levelLbl === '初级' ? 'easy' : levelLbl === '中级' ? 'mid' : 'hard'}">${levelLbl}</span>
                                  ${primaryTopic ? `<span class="course-topic-txt">${escapeHtml(primaryTopic)}</span>` : ''}
                                </div>
                              </div>
                            </div>
                          </article>
                        `;
                      })
                      .join('')
              }
            </section>
          </main>
        </div>

        <!-- 筛选弹层（分区胶囊网格 + 底部重置/粉蓝确定） -->
        <div class="filter-backdrop ${filterSheetOpen ? 'open' : ''}" id="filter-backdrop">
          <div class="filter-sheet">
            <div class="filter-sheet-head">
              <button type="button" class="icon-circle jelly" id="close-filter-btn">✕</button>
              <span class="filter-sheet-title">筛选课程</span>
              <span class="filter-sheet-count mono">${list.length} 个</span>
            </div>
            <div class="filter-sheet-body" id="sheet-filter-body">
              ${buildFilterPillsHtml()}
            </div>
            <div class="filter-sheet-foot">
              <button type="button" class="btn-reset jelly" id="reset-filter-btn">重置</button>
              <button type="button" class="btn-confirm jelly" id="confirm-filter-btn">确定</button>
            </div>
          </div>
        </div>
      </div>
      ${renderMobileBottomNav('library')}
    `;

    bindHeaderEvents(navigate);
    document.getElementById('btn-open-import')?.addEventListener('click', () => openImportModal(navigate));

    root.querySelectorAll('.lib-theme-toggle-btn, .header-theme-toggle-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        const theme = store.toggleDayNight();
        showToast(theme.dark ? '已切换夜间模式' : '已切换日间模式');
        renderInner();
      })
    );
    document.getElementById('mobile-cal-toggle')?.addEventListener('click', () => {
      mobileCalExpanded = !mobileCalExpanded;
      renderInner();
    });
    root.querySelectorAll('.lib-resume-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (resumeEp) {
          navigate(`#/episode/${resumeEp.id}`);
        } else if (trialActive) {
          showToast('请先从下方慎重挑选 1 期课程开始试看');
        }
      })
    );
    root.querySelectorAll('[data-seg-level]').forEach((btn) =>
      btn.addEventListener('click', () => {
        filterLevel = btn.dataset.segLevel;
        renderInner();
      })
    );

    const resetAllFilters = () => {
      filterText = '';
      filterLevel = '全部';
      filterDuration = '全部';
      filterSpeaker = '全部';
      filterTopic = '全部';
      sortBy = 'latest';
      renderInner();
    };

    document.getElementById('lib-open-filter')?.addEventListener('click', () => {
      filterSheetOpen = true;
      renderInner();
    });
    document.getElementById('close-filter-btn')?.addEventListener('click', () => {
      filterSheetOpen = false;
      renderInner();
    });
    document.getElementById('confirm-filter-btn')?.addEventListener('click', () => {
      filterSheetOpen = false;
      renderInner();
    });
    document.getElementById('filter-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'filter-backdrop') {
        filterSheetOpen = false;
        renderInner();
      }
    });
    document.getElementById('reset-filter-btn')?.addEventListener('click', resetAllFilters);
    document.getElementById('sidebar-reset-btn')?.addEventListener('click', resetAllFilters);

    const bindFilterControls = (container) => {
      if (!container) return;
      container.querySelectorAll('[data-f-level]').forEach((b) => b.addEventListener('click', () => { filterLevel = b.dataset.fLevel; renderInner(); }));
      container.querySelectorAll('[data-f-dur]').forEach((b) => b.addEventListener('click', () => { filterDuration = b.dataset.fDur; renderInner(); }));
      container.querySelectorAll('[data-f-spk]').forEach((b) => b.addEventListener('click', () => { filterSpeaker = b.dataset.fSpk; renderInner(); }));
      container.querySelectorAll('[data-f-topic]').forEach((b) => b.addEventListener('click', () => { filterTopic = b.dataset.fTopic; renderInner(); }));
      container.querySelectorAll('[data-f-sort]').forEach((b) => b.addEventListener('click', () => { sortBy = b.dataset.fSort; renderInner(); }));
      container.querySelectorAll('[data-f-more-spk]').forEach((b) => b.addEventListener('click', () => { showMoreSpeakers = true; renderInner(); }));
    };
    bindFilterControls(document.getElementById('desktop-filter-sidebar'));
    bindFilterControls(document.getElementById('sheet-filter-body'));

    // Calendar events (desktop sidebar & mobile)
    root.querySelectorAll('.cal-prev-m-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        calMonth -= 1;
        if (calMonth < 0) { calMonth = 11; calYear -= 1; }
        renderInner();
      })
    );
    root.querySelectorAll('.cal-next-m-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        calMonth += 1;
        if (calMonth > 11) { calMonth = 0; calYear += 1; }
        renderInner();
      })
    );
    // F1: 日历仅展示自动打卡记录，不可手动点击记/取消打卡

    root.querySelectorAll('.course-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.fav-ep-btn')) return;
        const epId = card.dataset.epId;
        if (trialActive) {
          const unlocked = getTrialUnlockedIds();
          if (unlocked.includes(epId)) {
            navigate(`#/episode/${epId}`);
            return;
          }
          if (unlocked.length >= TRIAL_MAX_EPISODES) {
            openTrialLimitModal();
            return;
          }
          const epObj = baseEpisodes.find((x) => x.id === epId);
          if (epObj) openTrialConfirmModal(epObj, unlocked.length);
          return;
        }
        if (card.dataset.locked === '1') {
          openUpsellModal(() => renderInner());
          return;
        }
        navigate(`#/episode/${epId}`);
      });
    });

    root.querySelectorAll('.fav-ep-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const added = store.toggleFavoriteEpisode(btn.dataset.favEp);
        showToast(added ? '已收藏该课程' : '已取消收藏');
        renderInner();
      });
    });
  };

  renderInner();

  // 推门入室转场落定动效（从 Darcy 主页进入时平滑滑入）
  try {
    if (sessionStorage.getItem('jm_enter_curtain') === '1') {
      sessionStorage.removeItem('jm_enter_curtain');
      const shell = root.querySelector('.tt-clean-lib-shell');
      if (shell && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        shell.classList.add('curtain-arrive');
        requestAnimationFrame(() => shell.classList.add('curtain-arrive-done'));
      }
    }
  } catch {}

  // 首次登录进入板块页先弹出紧凑精致的宠物领养弹窗，随后自动衔接所选宠物形象的新手引导气泡
  mountPetCompanionOrb();
  try {
    const TOUR_KEY = 'jm_lib_tour_done_v1';
    const runTourIfNeeded = () => {
      if (localStorage.getItem(TOUR_KEY) === '1') return;
      setTimeout(() => {
        if (!window.location.hash.startsWith('#/library')) return;
        launchLibraryOnboardingTour(TOUR_KEY);
      }, 420);
    };
    setTimeout(() => {
      if (!window.location.hash.startsWith('#/library')) return;
      const showedAdopt = maybeShowPetAdoptionModal(() => runTourIfNeeded());
      if (!showedAdopt) runTourIfNeeded();
    }, 520);
  } catch {}
}

function launchLibraryOnboardingTour(storageKey) {
  if (document.getElementById('tt-tour-overlay')) return;
  const isMobile = window.innerWidth <= 900;

  const rawSteps = [
    {
      selector: isMobile ? '.tt-mobile-only-lib-header .lib-seg-bar' : '.tt-desktop-inline-toolbar .lib-seg-bar',
      title: '按水平一键选课！',
      desc: '刚起步可先从「初级」日常口语练起，星标喜欢的课程后，随时点「收藏」直达复习。',
      prefer: 'bottom'
    },
    {
      selector: isMobile ? '#lib-open-filter' : '.desktop-sidebar .sidebar-filter-card',
      title: '这里可以精准筛选课程！',
      desc: isMobile
        ? '点开筛选图标，能按「美食探店 / 居家生活 / 商场购物」等话题、时长和讲者快速挑课。'
        : '在这里可以按「美食探店 / 居家生活 / 商场购物」等话题、时长和讲者快速挑课。',
      prefer: isMobile ? 'bottom' : 'right'
    },
    {
      selector: isMobile ? '#mobile-cal-toggle' : '.desktop-sidebar .calendar-card',
      title: '学习打卡自动记录！',
      desc: isMobile
        ? '每天练完会自动点亮日历、累计连打天数，点「展开」就能看到你整月的学习轨迹。'
        : '每天练完会自动点亮日历、累计连打天数，随时查看你的整月学习轨迹。',
      prefer: isMobile ? 'bottom' : 'right'
    },
    {
      selector: isMobile ? '.tt-bottom-nav' : '.site-nav',
      title: '生词本与大厅随时切换！',
      desc: '看课时点任意单词都能收进「生词」本复习；点「大厅」随时回去找 Darcy。',
      prefer: isMobile ? 'top' : 'bottom'
    }
  ];

  const steps = rawSteps.filter((s) => {
    const el = document.querySelector(s.selector);
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  if (steps.length === 0) return;

  const overlay = document.createElement('div');
  overlay.id = 'tt-tour-overlay';
  overlay.className = 'tt-tour-overlay';
  overlay.innerHTML = `
    <div class="tt-tour-ring" id="tt-tour-ring"></div>
    <div class="tt-tour-bubble" id="tt-tour-bubble" role="dialog" aria-modal="true">
      <div class="tt-tour-arrow" id="tt-tour-arrow"></div>
      <div class="tt-tour-head">
        <img class="tt-tour-darcy" src="${getCompanionAvatarUrl()}" alt="${getCompanionDisplayName()}" />
        <div class="tt-tour-head-main">
          <div class="tt-tour-title" id="tt-tour-title"></div>
          <span class="tt-tour-step mono" id="tt-tour-step"></span>
        </div>
      </div>
      <p class="tt-tour-desc" id="tt-tour-desc"></p>
      <div class="tt-tour-foot">
        <button type="button" class="tt-tour-skip" id="tt-tour-skip">跳过引导</button>
        <div class="tt-tour-acts">
          <button type="button" class="tt-tour-prev" id="tt-tour-prev">上一步</button>
          <button type="button" class="tt-tour-next" id="tt-tour-next">下一步</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  let idx = 0;

  const finish = () => {
    try { localStorage.setItem(storageKey, '1'); } catch {}
    window.removeEventListener('resize', positionStep);
    window.removeEventListener('hashchange', finish);
    overlay.remove();
  };

  const positionStep = () => {
    const step = steps[idx];
    const target = document.querySelector(step.selector);
    if (!target) { finish(); return; }
    const rect = target.getBoundingClientRect();
    const ring = document.getElementById('tt-tour-ring');
    const bubble = document.getElementById('tt-tour-bubble');
    const arrow = document.getElementById('tt-tour-arrow');
    if (!ring || !bubble || !arrow) return;

    const pad = 5;
    ring.style.top = `${Math.max(4, rect.top - pad)}px`;
    ring.style.left = `${Math.max(4, rect.left - pad)}px`;
    ring.style.width = `${Math.min(window.innerWidth - 8, rect.width + pad * 2)}px`;
    ring.style.height = `${rect.height + pad * 2}px`;

    document.getElementById('tt-tour-title').textContent = step.title;
    document.getElementById('tt-tour-desc').textContent = step.desc;
    document.getElementById('tt-tour-step').textContent = `${idx + 1} / ${steps.length}`;
    document.getElementById('tt-tour-prev').style.display = idx === 0 ? 'none' : 'inline-flex';
    document.getElementById('tt-tour-next').textContent = idx === steps.length - 1 ? '知道了' : '下一步';

    const bw = Math.min(352, window.innerWidth - 28);
    bubble.style.width = `${bw}px`;
    const bh = bubble.offsetHeight || 176;

    arrow.className = 'tt-tour-arrow';
    arrow.style.left = '';
    arrow.style.top = '';

    const targetCenterX = rect.left + rect.width / 2;
    const targetCenterY = rect.top + rect.height / 2;

    if (step.prefer === 'right' && rect.right + 20 + bw < window.innerWidth) {
      const bLeft = rect.right + 16;
      const bTop = Math.max(16, Math.min(window.innerHeight - bh - 16, targetCenterY - bh / 2));
      bubble.style.left = `${bLeft}px`;
      bubble.style.top = `${bTop}px`;
      arrow.classList.add('arrow-left');
      arrow.style.top = `${Math.max(22, Math.min(bh - 28, targetCenterY - bTop - 7))}px`;
    } else if (step.prefer === 'top' || (rect.bottom + 18 + bh > window.innerHeight && rect.top - 18 - bh > 12)) {
      const bLeft = Math.max(14, Math.min(window.innerWidth - bw - 14, targetCenterX - bw / 2));
      const bTop = Math.max(14, rect.top - bh - 16);
      bubble.style.left = `${bLeft}px`;
      bubble.style.top = `${bTop}px`;
      arrow.classList.add('arrow-bottom');
      arrow.style.left = `${Math.max(22, Math.min(bw - 30, targetCenterX - bLeft - 7))}px`;
    } else {
      const bLeft = Math.max(14, Math.min(window.innerWidth - bw - 14, targetCenterX - bw / 2));
      const bTop = Math.min(window.innerHeight - bh - 14, rect.bottom + 16);
      bubble.style.left = `${bLeft}px`;
      bubble.style.top = `${bTop}px`;
      arrow.classList.add('arrow-top');
      arrow.style.left = `${Math.max(22, Math.min(bw - 30, targetCenterX - bLeft - 7))}px`;
    }
  };

  document.getElementById('tt-tour-skip')?.addEventListener('click', finish);
  document.getElementById('tt-tour-prev')?.addEventListener('click', () => {
    if (idx > 0) { idx -= 1; positionStep(); }
  });
  document.getElementById('tt-tour-next')?.addEventListener('click', () => {
    if (idx < steps.length - 1) { idx += 1; positionStep(); }
    else finish();
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) finish();
  });
  window.addEventListener('resize', positionStep);
  window.addEventListener('hashchange', finish);

  requestAnimationFrame(positionStep);
}

// 4. 全局生词本页面（按 单词 / 词组 / 句子 分类）
export function renderVocabPage(root, navigate) {
  let activeTab = 'all'; // all | word | phrase | sentence
  const lib = LIBRARIES[0];

  const resolveStarredSentences = () => {
    const starred = store.state.starredSentences || {};
    const epMap = new Map(lib.episodes.map((ep) => [ep.id, ep]));
    const list = [];
    Object.keys(starred).forEach((k) => {
      if (!starred[k]) return;
      const idx = k.lastIndexOf(':');
      if (idx === -1) return;
      const epId = k.slice(0, idx);
      const sentId = Number(k.slice(idx + 1));
      const ep = epMap.get(epId);
      const sent = ep?.sentences?.find((s) => s.id === sentId);
      if (ep && sent) {
        list.push({ ep, sent, key: k });
      }
    });
    return list;
  };

  const isPhraseKey = (key) => {
    const parts = String(key || '').trim().split(/\s+/).filter(Boolean);
    return parts.length >= 2;
  };

  const renderInner = () => {
    const items = store.state.vocabBook || [];
    const wordItems = items.filter((it) => !isPhraseKey(it.key));
    const phraseItems = items.filter((it) => isPhraseKey(it.key));
    const sentenceItems = resolveStarredSentences();
    const totalCount = wordItems.length + phraseItems.length + sentenceItems.length;

    const showWords = activeTab === 'all' || activeTab === 'word';
    const showPhrases = activeTab === 'all' || activeTab === 'phrase';
    const showSentences = activeTab === 'all' || activeTab === 'sentence';

    const renderVocabCard = (item, kindLabel) => {
      const entry = lookupWord(item.key) || {
        headword: item.key,
        pos: kindLabel,
        us: '',
        meanings: [{ zh: '已收藏词条' }],
        exampleEn: ''
      };
      return `
        <article class="vocab-page-card">
          <div class="vp-head">
            <strong class="vp-word">${escapeHtml(entry.headword)}</strong>
            <span class="vp-badge">${escapeHtml(kindLabel)}</span>
          </div>
          <div class="vp-meta">${entry.us ? `US ${escapeHtml(entry.us)} · ` : ''}收藏于 ${item.addedAt}</div>
          <p class="vp-meaning">${escapeHtml(entry.meanings[0]?.zh || '')}</p>
          ${entry.exampleEn ? `<p class="vp-example">"${escapeHtml(entry.exampleEn)}"</p>` : ''}
          <div class="vp-actions">
            <button type="button" class="ctrl-pill jelly remove-vocab-btn" data-key="${escapeHtml(item.key)}">移出生词本</button>
          </div>
        </article>
      `;
    };

    const renderSentenceCard = ({ ep, sent }) => `
      <article class="vocab-page-card">
        <div class="vp-head">
          <span class="vp-ep-tag mono">${escapeHtml(ep.number)} · #${sent.id}</span>
          <span class="vp-badge sentence">表达</span>
        </div>
        <p class="vp-sent-en">${escapeHtml(sent.en)}</p>
        <p class="vp-sent-zh">${escapeHtml(sent.zh)}</p>
        <div class="vp-actions">
          <button type="button" class="ctrl-pill primary jelly jump-sent-ep-btn" data-ep-id="${escapeHtml(ep.id)}">→ 回到原集</button>
          <button type="button" class="ctrl-pill jelly remove-sent-btn" data-ep-id="${escapeHtml(ep.id)}" data-sent-id="${sent.id}">取消收藏</button>
        </div>
      </article>
    `;

    const cardsHtml = [
      ...(showWords ? wordItems.map((it) => renderVocabCard(it, '单词')) : []),
      ...(showPhrases ? phraseItems.map((it) => renderVocabCard(it, '词组')) : []),
      ...(showSentences ? sentenceItems.map(renderSentenceCard) : [])
    ].join('');

    root.innerHTML = `
      <div class="tt-desktop-only-header">${renderHeader('vocab')}</div>
      <main class="page-container tt-mobile-padded-page">
        <div class="tt-mobile-courses-head">
          <div class="tt-brand-overline">Justmet · TalkTalk</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h1 style="font-family:var(--font-serif);font-size:26px;color:var(--ink);">我的生词本</h1>
            <p style="font-size:13.5px;color:var(--ink-2);margin-top:4px;">单词 ${wordItems.length} · 词组 ${phraseItems.length} · 表达 ${sentenceItems.length}</p>
          </div>
          <a href="#/library" class="ctrl-pill primary jelly" style="padding:8px 16px;font-size:13px;">返回英语自习室</a>
        </div>

        <div class="vp-tabs" role="tablist">
          <button type="button" class="vp-tab jelly ${activeTab === 'all' ? 'active' : ''}" data-vptab="all">全部 <span class="mono">${totalCount}</span></button>
          <button type="button" class="vp-tab jelly ${activeTab === 'word' ? 'active' : ''}" data-vptab="word">单词 <span class="mono">${wordItems.length}</span></button>
          <button type="button" class="vp-tab jelly ${activeTab === 'phrase' ? 'active' : ''}" data-vptab="phrase">词组 <span class="mono">${phraseItems.length}</span></button>
          <button type="button" class="vp-tab jelly ${activeTab === 'sentence' ? 'active' : ''}" data-vptab="sentence">表达 <span class="mono">${sentenceItems.length}</span></button>
        </div>

        <div class="vp-grid">
          ${
            cardsHtml ||
            `<div class="vocab-page-card" style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-2);">
               暂无收藏
             </div>`
          }
        </div>
      </main>
      ${renderMobileBottomNav('vocab')}
    `;
    bindHeaderEvents(navigate);
    root.querySelectorAll('.vp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.vptab;
        renderInner();
      });
    });
    root.querySelectorAll('.remove-vocab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.toggleVocab(btn.dataset.key);
        showToast('已移出生词本');
        renderInner();
      });
    });
    root.querySelectorAll('.remove-sent-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.toggleStarSentence(btn.dataset.epId, Number(btn.dataset.sentId));
        showToast('已取消收藏该句');
        renderInner();
      });
    });
    root.querySelectorAll('.jump-sent-ep-btn').forEach((btn) => {
      btn.addEventListener('click', () => navigate(`#/episode/${btn.dataset.epId}`));
    });
  };
  renderInner();

  // 推门入室转场落定动效（从 Darcy 主页进入时平滑滑入）
  try {
    if (sessionStorage.getItem('jm_enter_curtain') === '1') {
      sessionStorage.removeItem('jm_enter_curtain');
      const shell = root.querySelector('.tt-clean-lib-shell');
      if (shell && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        shell.classList.add('curtain-arrive');
        requestAnimationFrame(() => shell.classList.add('curtain-arrive-done'));
      }
    }
  } catch {}

}

// 5. 自有素材导入弹窗（支持粘贴双语台词快速生成新剧集）
export function openImportModal(navigate) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="import-backdrop">
      <div class="modal-card" style="max-width:600px;">
        <div class="modal-header">
          <h3>导入自定义英语素材（新建剧集）</h3>
          <button class="icon-circle-sm" id="close-import">✕</button>
        </div>
        <div class="modal-body">
          <p style="font-size:13px;color:var(--muted);">
            你可以将自己原创或拥有授权的英文演讲、播客双语台词粘贴到下方（每两行为一句：第一行英文，第二行中文），保存后立刻生成可精听、跟读、评测的专属剧集。
          </p>
          <div class="form-group">
            <label class="form-label">剧集标题</label>
            <input class="form-input" id="imp-title" placeholder="例如：EP 07 · 职场英语精听实战" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div class="form-group">
              <label class="form-label">选择本地视频/音频（可选 MP4 / MP3）</label>
              <input class="form-input" id="imp-media-file" type="file" accept="video/*,audio/*" style="padding:8px;" />
            </div>
            <div class="form-group">
              <label class="form-label">选择本地字幕文件（可选 .srt / .vtt / .txt）</label>
              <input class="form-input" id="imp-srt-file" type="file" accept=".srt,.vtt,.txt" style="padding:8px;" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">或者直接粘贴双语字幕内容（支持 SRT 格式，或每两行：英文换行中文）</label>
            <textarea class="form-input" id="imp-script" rows="5" placeholder="Welcome back to Just met House!\n欢迎回到刚认识小屋 · 英语自习室！\nLet's practice speaking naturally every single day.\n让我们每天一起自然地练习英语口语。"></textarea>
          </div>
          <div style="font-size:12px;color:var(--muted);background:var(--bg);padding:9px 12px;border-radius:10px;border:1px solid var(--border);">
            💡 提示：如需永久上架到本地资料库，只需把视频和 <code>.srt</code> 放入项目的 <code>content/episodes/你的剧集名/</code> 文件夹并运行 <code>python3 scripts/sync_episodes.py</code> 即可！
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button class="btn btn-outline" id="cancel-import">取消</button>
            <button class="btn btn-primary" id="save-import">生成并立即学习</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const close = () => { modalRoot.innerHTML = ''; };
  document.getElementById('close-import').addEventListener('click', close);
  document.getElementById('cancel-import').addEventListener('click', close);
  document.getElementById('import-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'import-backdrop') close();
  });

  const parseClientSrt = (rawText) => {
    const text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    const toSec = (ts) => {
      const parts = ts.replace(',', '.').split(':');
      if (parts.length === 3) return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2]);
      if (parts.length === 2) return Number(parts[0]) * 60 + Number(parts[1]);
      return 0;
    };
    const timeRe = /(\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}|\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}|\d{1,2}:\d{2}[.,]\d{1,3})/;
    if (timeRe.test(text)) {
      const blocks = text.split(/\n{2,}/);
      const out = [];
      blocks.forEach((b) => {
        const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
        const tIdx = lines.findIndex((l) => timeRe.test(l));
        if (tIdx === -1) return;
        const m = lines[tIdx].match(timeRe);
        const content = lines.slice(tIdx + 1).map((l) => l.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
        if (!content.length) return;
        let en = content[0];
        let zh = content.slice(1).join(' ');
        if (zh && /[\u4e00-\u9fff]/.test(en) && !/[\u4e00-\u9fff]/.test(zh)) [en, zh] = [zh, en];
        out.push({
          id: out.length + 1,
          start: Number(toSec(m[1]).toFixed(2)),
          end: Math.max(Number(toSec(m[2]).toFixed(2)), Number(toSec(m[1]).toFixed(2)) + 1.5),
          speaker: 'Speaker',
          en,
          ipa: '',
          zh,
          highlights: []
        });
      });
      return out;
    }
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const out = [];
    for (let i = 0; i < lines.length; i += 2) {
      const idx = out.length + 1;
      out.push({
        id: idx,
        start: (idx - 1) * 7,
        end: idx * 7,
        speaker: 'Speaker',
        en: lines[i],
        ipa: '',
        zh: lines[i + 1] || '',
        highlights: []
      });
    }
    return out;
  };

  document.getElementById('imp-srt-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    document.getElementById('imp-script').value = text;
    if (!document.getElementById('imp-title').value.trim()) {
      document.getElementById('imp-title').value = file.name.replace(/\.[^.]+$/, '');
    }
    showToast(`已读取字幕文件：${file.name}`);
  });

  document.getElementById('save-import').addEventListener('click', () => {
    const mediaFile = document.getElementById('imp-media-file')?.files?.[0] || null;
    const mediaUrl = mediaFile ? URL.createObjectURL(mediaFile) : '';
    const mediaKind = mediaFile ? (mediaFile.type.startsWith('audio') ? 'audio' : 'video') : '';
    const title =
      document.getElementById('imp-title').value.trim() ||
      (mediaFile ? mediaFile.name.replace(/\.[^.]+$/, '') : '自定义精听练习剧集');
    const raw = document.getElementById('imp-script').value.trim();
    let sentences = raw ? parseClientSrt(raw) : [];
    if (sentences.length === 0 && !mediaUrl) {
      showToast('请选择视频/音频，或输入双语字幕内容');
      return;
    }
    if (sentences.length === 0) {
      sentences = [{ id: 1, start: 0, end: 15, speaker: 'Speaker', en: 'Media loaded — add an .srt subtitle file for synced lines.', ipa: '', zh: '视频已加载，导入 .srt 字幕即可实现逐句同步精听。', highlights: [] }];
    }
    const durSec = Math.max(10, Math.round(sentences[sentences.length - 1].end || 60));
    const newId = `ep-custom-${Date.now()}`;
    const lib = LIBRARIES[0];
    lib.episodes.unshift({
      id: newId,
      number: `EP ${String(lib.episodes.length + 1).padStart(2, '0')}`,
      title,
      speaker: store.state.user?.name || 'Just Met',
      speakerAvatar: './assets/hosts/cici_round.webp',
      region: mediaUrl ? '本地视频' : '自定义素材',
      level: '中级',
      difficulty: 3,
      durationSec: durSec,
      durationLabel: `${String(Math.floor(durSec / 60)).padStart(2, '0')}:${String(durSec % 60).padStart(2, '0')}`,
      date: new Date().toISOString().slice(0, 10).replace(/-/g, '/'),
      tags: ['本地导入', mediaUrl ? '真实视频' : '精听跟读'],
      coverGradient: 'linear-gradient(135deg, #E8C5B8 0%, #B86B5A 100%)',
      mediaUrl,
      mediaKind,
      sceneBadge: mediaUrl ? '本地真实视频同步精听' : 'Custom Studio · 自建素材',
      sentences
    });
    close();
    showToast('新剧集已创建！');
    navigate(`#/episode/${newId}`);
  });
}

function bindHeaderEvents(navigate) {
  document.getElementById('btn-logout')?.addEventListener('click', () => {
    store.logout();
    showToast('已退出登录');
    navigate('#/login');
  });
}

// 6. 二次付费：Just Met 宇宙进阶权益与 AI 评测积分中心
export function renderMembershipPage(root, navigate) {
  root.innerHTML = `
    <div class="tt-desktop-only-header">${renderHeader('membership')}</div>
    <main class="page-container tt-mobile-padded-page" style="min-height:calc(100vh - 120px);display:flex;align-items:center;justify-content:center;padding:36px 20px;">
      <section class="kpi-card" style="max-width:540px;width:100%;padding:44px 32px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:16px;">
        <img src="./assets/pets/schnauzer.png" alt="Darcy" style="width:88px;height:88px;border-radius:50%;object-fit:cover;background:var(--accent-soft);border:3px solid var(--border);box-shadow:0 10px 26px rgba(15,23,42,.12);" />
        <span class="pill">✦ 敬请期待</span>
        <h1 style="font-family:var(--font-serif);font-size:28px;color:var(--text);margin:0;">进阶权益 · 待上线</h1>
        <p style="font-size:14px;color:var(--muted);line-height:1.7;margin:0;">
          全部 300 期精听跟读课程均已包含在基础权益中，无需额外解锁。<br/>
          AI 口语评分、专属陪读小宠等进阶玩法正在紧锣密鼓筹备中，敬请期待！
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:4px;">
          <span class="pill">AI 口语发音评分（待上线）</span>
          <span class="pill">陪读小宠养成（待上线）</span>
        </div>
        <button type="button" class="btn btn-primary" id="btn-back-library" style="margin-top:10px;padding:10px 26px;">
          返回英语自习室
        </button>
      </section>
    </main>
    ${renderMobileBottomNav('membership')}
  `;

  bindHeaderEvents(navigate);
  document.getElementById('btn-back-library')?.addEventListener('click', () => navigate('#/library'));
}

export function openUpsellModal(onUnlocked) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="upsell-bg">
      <div class="modal-card" style="max-width:580px;">
        <div class="modal-header">
          <h3>🔒 解锁 Just Met 进阶专享权益</h3>
          <button class="icon-circle-sm" id="upsell-close">✕</button>
        </div>
        <div class="modal-body">
          <p style="font-size:14px;color:var(--muted);">
            本内容属于 <strong>刚认识小屋 · 英语自习室进阶功能</strong>（含 AI 逐词音素级精评、情景口语陪练与深度精讲插件）。
          </p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            ${UPSELL_PACKS.slice(0, 2)
              .map(
                (p) => `
                <div style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:14px;">
                  <span class="pill" style="margin-bottom:6px;">${escapeHtml(p.badge)}</span>
                  <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${escapeHtml(p.title)}</div>
                  <div style="font-family:var(--font-serif);font-size:22px;color:var(--accent);font-weight:700;margin-bottom:8px;">${escapeHtml(p.price)} <span style="font-size:12px;color:var(--muted);">${escapeHtml(p.unit)}</span></div>
                  <button class="btn btn-soft quick-unlock-btn" data-code="${escapeHtml(p.demoCode)}" style="width:100%;padding:7px 10px;font-size:12px;">体验激活 (${escapeHtml(p.demoCode)})</button>
                </div>
              `
              )
              .join('')}
          </div>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <input class="form-input" id="modal-redeem-input" placeholder="输入兑换码（如 JM-PRO-2026）" />
            <button class="btn btn-primary" id="modal-redeem-btn" style="flex-shrink:0;">兑换解锁</button>
          </div>
        </div>
      </div>
    </div>
  `;
  const close = () => { modalRoot.innerHTML = ''; };
  document.getElementById('upsell-close').addEventListener('click', close);
  document.getElementById('upsell-bg').addEventListener('click', (e) => { if (e.target.id === 'upsell-bg') close(); });
  const doRedeem = (code) => {
    const res = store.redeemCode(code);
    showToast(res.message);
    if (res.ok) {
      close();
      if (onUnlocked) onUnlocked();
    }
  };
  document.getElementById('modal-redeem-btn').addEventListener('click', () => {
    doRedeem(document.getElementById('modal-redeem-input').value);
  });
  modalRoot.querySelectorAll('.quick-unlock-btn').forEach((b) => {
    b.addEventListener('click', () => doRedeem(b.dataset.code));
  });
}
