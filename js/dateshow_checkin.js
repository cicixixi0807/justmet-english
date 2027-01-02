(function () {
  const MASK_ID = 'dateShowMask';
  const MODAL_ID = 'dateShowModal';
  const CODE_RE = /^(JR|JM)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const JUMP_ORIGIN = 'https://cn.justmetquiz.com/';
  const PRIMARY_LABEL = '刷卡入住';
  const CHECKIN_KEY = 'justmet-dateshow-checked-in-v1';
  const SWIPE_MS = 560;
  let lastFocus = null;
  let submitLock = false;
  let logosReady = false;
  let pillHome = null;
  let swipeTimers = [];

  function maskEl() { return document.getElementById(MASK_ID); }
  function modalEl() { return document.getElementById(MODAL_ID); }
  function isOpen() {
    const mask = maskEl();
    return !!(mask && mask.classList.contains('open'));
  }
  window.isDateShowCheckinOpen = isOpen;

  function currentTheme() {
    return document.body.getAttribute('data-theme') === 'night' ? 'night' : 'day';
  }

  function queryFlag(name) {
    try {
      return new URLSearchParams(window.location.search).get(name) === '1';
    } catch (e) {
      return false;
    }
  }

  function readCheckin() {
    try {
      const raw = localStorage.getItem(CHECKIN_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && data.checkedIn === true ? data : null;
    } catch (e) {
      return null;
    }
  }

  function rememberCheckin(code) {
    try {
      const normalized = formatRoomCode(code).replace(/-/g, '');
      localStorage.setItem(CHECKIN_KEY, JSON.stringify({
        checkedIn: true,
        at: Date.now(),
        last4: normalized.slice(-4),
        theme: currentTheme(),
      }));
    } catch (e) {}
  }

  function clearCheckin() {
    try { localStorage.removeItem(CHECKIN_KEY); } catch (e) {}
  }

  function liftThemePill() {
    const pill = document.querySelector('.palette-pill');
    if (!pill || pill.classList.contains('ds-theme-lifted')) return;
    pillHome = { parent: pill.parentNode, next: pill.nextSibling };
    document.body.appendChild(pill);
    pill.classList.add('ds-theme-lifted');
  }

  function restoreThemePill() {
    const pill = document.querySelector('.palette-pill');
    if (!pill || !pillHome) return;
    pillHome.parent.insertBefore(pill, pillHome.next);
    pill.classList.remove('ds-theme-lifted');
    pillHome = null;
  }

  function fillLogos() {
    if (logosReady) return;
    const darks = document.querySelectorAll('.brand-back .logo-dark');
    const lights = document.querySelectorAll('.brand-back .logo-light');
    const modal = modalEl();
    if (!modal) return;
    modal.querySelectorAll('.ds-logo-dark').forEach((img, i) => {
      if (darks[i]) img.src = darks[i].currentSrc || darks[i].src;
    });
    modal.querySelectorAll('.ds-logo-light').forEach((img, i) => {
      if (lights[i]) img.src = lights[i].currentSrc || lights[i].src;
    });
    logosReady = true;
  }

  function formatRoomCode(value) {
    const a = String(value || '').normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 10);
    return [a.slice(0, 2), a.slice(2, 6), a.slice(6, 10)].filter(Boolean).join('-');
  }

  function clearErrors() {
    const el = document.getElementById('dateShowErrNew');
    if (!el) return;
    el.textContent = '';
    el.classList.remove('show');
  }

  function showError(message) {
    const el = document.getElementById('dateShowErrNew');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
  }

  function primaryBtn() {
    return document.querySelector('#dateShowFormNew .ds-primary');
  }

  function codeWrap() {
    const input = document.getElementById('dateShowCodeNew');
    return input ? input.closest('.ds-inputwrap') : null;
  }

  function clearSwipeTimers() {
    swipeTimers.forEach((id) => clearTimeout(id));
    swipeTimers = [];
  }

  function restorePrimaryButtons() {
    clearSwipeTimers();
    submitLock = false;
    const btn = primaryBtn();
    if (btn) {
      btn.disabled = false;
      const label = btn.querySelector('span');
      if (label) label.textContent = PRIMARY_LABEL;
      else btn.textContent = PRIMARY_LABEL;
    }
    const wrap = codeWrap();
    if (wrap) wrap.classList.remove('is-swiping');
  }

  function buildJumpUrl(code, name) {
    const tab = name ? 'first' : 'return';
    const params = new URLSearchParams();
    params.set('code', code);
    if (name) params.set('name', name);
    params.set('autostart', '1');
    params.set('theme', currentTheme());
    params.set('tab', tab);
    return JUMP_ORIGIN + '?' + params.toString();
  }

  function startSwipeAndJump(code, url) {
    const btn = primaryBtn();
    submitLock = true;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (btn) btn.disabled = true;
    const wrap = codeWrap();
    if (wrap) {
      wrap.classList.remove('is-swiping');
      void wrap.offsetWidth;
      wrap.classList.add('is-swiping');
    }
    swipeTimers.push(setTimeout(() => {
      rememberCheckin(code);
      window.location.href = url;
    }, reduceMotion ? 60 : SWIPE_MS));
  }

  function validateAndJump() {
    if (submitLock) return;
    const codeInput = document.getElementById('dateShowCodeNew');
    const nick = document.getElementById('dateShowNick');
    const code = formatRoomCode(codeInput.value);
    codeInput.value = code;
    if (!code) {
      showError('先把房卡号填上哦');
      codeInput.focus();
      return;
    }
    if (!CODE_RE.test(code)) {
      showError('这张房卡没能打开门，再检查一下～');
      codeInput.focus();
      return;
    }
    const name = ((nick && nick.value) || '').trim();
    if (name.length > 12) {
      showError('名字最多 12 个字');
      nick.focus();
      return;
    }
    clearErrors();
    startSwipeAndJump(code, buildJumpUrl(code, name));
  }

  function focusables() {
    const modal = modalEl();
    if (!modal) return [];
    return Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.disabled && !el.closest('[hidden]') && el.offsetParent !== null);
  }

  function openDateShowCheckin(opts) {
    const force = !!(opts && opts.force) || queryFlag('forceDateshowModal');
    if (!force && readCheckin()) {
      window.location.href = JUMP_ORIGIN + '?theme=' + encodeURIComponent(currentTheme());
      return;
    }
    const mask = maskEl();
    const modal = modalEl();
    if (!mask || !modal) return;
    if (isOpen()) return;
    fillLogos();
    lastFocus = document.activeElement;
    mask.hidden = false;
    mask.classList.add('open');
    document.body.classList.add('ds-checkin-open');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    liftThemePill();
    const mld = document.getElementById('mobileLookDossier');
    if (mld) mld.classList.remove('show');
    setTimeout(() => {
      const first = document.getElementById('dateShowCodeNew');
      const body = modal.querySelector('.ds-modal-body');
      if (body) body.scrollTop = 0;
      try {
        (first || modal).focus({ preventScroll: true });
      } catch (e) {
        (first || modal).focus();
      }
      if (body) body.scrollTop = 0;
    }, 40);
  }

  function closeDateShowCheckin() {
    const mask = maskEl();
    if (!mask || !isOpen()) return;
    mask.classList.remove('open');
    mask.hidden = true;
    document.body.classList.remove('ds-checkin-open');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    restoreThemePill();
    restorePrimaryButtons();
    clearErrors();
    const entry = document.getElementById('dateShowEntry') || document.querySelector('.choice-right');
    if (entry && typeof entry.focus === 'function') {
      try { entry.focus(); } catch (e) {}
    } else if (lastFocus && document.contains(lastFocus) && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
    }
  }

  window.openDateShowCheckin = openDateShowCheckin;
  window.closeDateShowCheckin = closeDateShowCheckin;
  window.__openDateShowModal = function (opts) {
    openDateShowCheckin(opts || { force: true });
  };

  function bind() {
    const mask = maskEl();
    const modal = modalEl();
    if (!mask || !modal) return;
    fillLogos();

    const entry = document.querySelector('.choice-right');
    if (entry && !entry.hasAttribute('tabindex')) entry.setAttribute('tabindex', '-1');

    mask.addEventListener('click', (e) => {
      if (e.target === mask) closeDateShowCheckin();
    });
    modal.addEventListener('click', (e) => e.stopPropagation());
    document.getElementById('dateShowClose').addEventListener('click', closeDateShowCheckin);

    modal.querySelectorAll('.ds-code').forEach((inp) => {
      inp.addEventListener('input', () => {
        const start = inp.selectionStart;
        const before = inp.value;
        inp.value = formatRoomCode(inp.value);
        if (document.activeElement === inp && typeof start === 'number') {
          const delta = inp.value.length - before.length;
          const pos = Math.max(0, start + delta);
          try { inp.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
    });

    document.getElementById('dateShowFormNew').addEventListener('submit', (e) => {
      e.preventDefault();
      validateAndJump();
    });

    window.addEventListener('pageshow', () => {
      restorePrimaryButtons();
    });

    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDateShowCheckin();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    if (queryFlag('dateshow_reset')) {
      clearCheckin();
      openDateShowCheckin({ force: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
