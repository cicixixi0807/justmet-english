// Just Met 宇宙路由与应用启动入口
import { store, applyThemeVars, showToast, isTrialMode, enableTrialMode, getTrialUnlockedIds, isCelebrityEpisode } from './store.js?v=20270102a';
import { LIBRARIES } from './data.js?v=20270102a';
import { renderLoginPage, renderStudioPage, renderUniverseHub, renderLibraryPage, renderVocabPage, renderMembershipPage } from './views.js?v=20270102a';
import { renderPracticeWorkspace } from './practice.js?v=20270102a';
import { mountDarcyCompanion } from './darcy_companion.js?v=20270102a';
import { mountPetCompanionOrb } from './pet_companion.js?v=20270102a';

if (new URLSearchParams(window.location.search).get('trial') === '1') {
  enableTrialMode();
}

const appRoot = document.getElementById('app');
let cleanupCurrentView = null;

function navigate(hash) {
  if (window.location.hash === hash) {
    renderRoute();
  } else {
    window.location.hash = hash;
  }
}

function renderRoute() {
  if (cleanupCurrentView) {
    cleanupCurrentView();
    cleanupCurrentView = null;
  }
  document.getElementById('modal-root').innerHTML = '';

  applyThemeVars(store.getTheme());

  const hash = window.location.hash || '#/login';

  if (hash === '#/login' || hash === '#/' || hash === '#') {
    if (isTrialMode()) {
      window.location.replace('./design_preview_modules.html?trial=1');
      return;
    }
    window.location.replace('./design_preview_transition.html');
    return;
  }

  if (hash === '#/studio') {
    renderStudioPage(appRoot, navigate);
    return;
  }

  if (hash === '#/universe') {
    window.location.href = isTrialMode() ? './design_preview_modules.html?trial=1' : './design_preview_modules.html';
    return;
  }

  if (hash === '#/library') {
    renderLibraryPage(appRoot, navigate);
    return;
  }

  if (hash === '#/vocab') {
    renderVocabPage(appRoot, navigate);
    return;
  }

  if (hash === '#/membership') {
    renderMembershipPage(appRoot, navigate);
    return;
  }

  if (hash.startsWith('#/episode/')) {
    const epId = hash.replace('#/episode/', '').split('?')[0];
    if (isTrialMode()) {
      const ep = LIBRARIES[0]?.episodes?.find((x) => x.id === epId);
      const unlocked = getTrialUnlockedIds();
      if (!ep || isCelebrityEpisode(ep) || !unlocked.includes(epId)) {
        showToast('请先从试看课程库中挑选（最多任选 2 期）');
        window.location.hash = '#/library';
        return;
      }
    }
    cleanupCurrentView = renderPracticeWorkspace(appRoot, epId, navigate);
    return;
  }

  window.location.replace(isTrialMode() ? './design_preview_modules.html?trial=1' : './design_preview_transition.html');
}

// 线上环境（talktalk.justmetquiz.com）静默校验 30 天免登录会话与 1 台手机 + 2 台电脑/iPad（共 3 台）同时在线限制
async function verifyProductionSession() {
  if (isTrialMode()) return;
  const h = window.location.hostname;
  if (h === '127.0.0.1' || h === 'localhost' || h.startsWith('192.168.') || h === '') return;
  const token = store.state.authToken || '';
  try {
    const resp = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      store.logout();
      store.set({ authToken: '', sessionExpiresAt: 0 });
      if (data.error) {
        alert(data.error);
      }
      window.location.replace('./design_preview_transition.html');
    } else if (data.user) {
      store.state.user = data.user;
      store.state.sessionExpiresAt = data.sessionExpiresAt;
      store.save();
    }
  } catch {}
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
const _initHash = window.location.hash || '';
if (_initHash && _initHash !== '#' && _initHash !== '#/' && _initHash !== '#/login') {
  verifyProductionSession();
}
// 挂载纯白悬浮陪读小宠物球（可一键收起，不遮挡课程与播放控件）
mountPetCompanionOrb();

// Restrained Jelly Tap Feedback (cubic-bezier(0.34, 1.56, 0.64, 1), disabled under prefers-reduced-motion)
const JELLY_SELECTOR = [
  '.jelly',
  '.btn',
  '.mode-tab',
  '.f-pill',
  '.p-ctrl-btn',
  '.p-play-main',
  '.bottom-entry',
  '.tool-chip-btn',
  '.glass-circle',
  '.icon-circle',
  '.icon-circle-sm',
  '.ctrl-pill',
  '.vocab-tab',
  '.vocab-fav-btn',
  '.play-origin-btn',
  '.toggle-mini-btn',
  '.cal-day-btn',
  '.sent-act-btn',
  '.dock-btn',
  '.rail-btn',
  '.tt-bnav-item',
  '.episode-card',
  '.course-card'
].join(', ');

document.addEventListener('pointerup', (e) => {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = e.target.closest?.(JELLY_SELECTOR);
  if (!target) return;
  target.classList.remove('is-bouncing');
  void target.offsetWidth;
  target.classList.add('is-bouncing');
  target.addEventListener('animationend', () => target.classList.remove('is-bouncing'), { once: true });
}, { passive: true });

// Soft Night Snow Canvas (Option 2 Night Mode; automatically pauses under prefers-reduced-motion)
(function mountNightSnow() {
  const canvas = document.getElementById('tt-snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let flakes = [];

  const isReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const initSnow = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 768 ? 28 : 44;
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.2 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.35,
      a: 0.25 + Math.random() * 0.45
    }));
  };

  initSnow();
  window.addEventListener('resize', initSnow);

  const animate = () => {
    const isNight = document.documentElement.dataset.dark === 'true';
    if (isNight && !isReducedMotion()) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 238, 255, ${f.a})`;
        ctx.fill();
      }
    } else {
      ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
})();
