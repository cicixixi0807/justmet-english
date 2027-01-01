(function () {
  const MASK_ID = 'dateShowMask';
  const MODAL_ID = 'dateShowModal';
  const CODE_RE = /^(JR|JM)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const JUMP_ORIGIN = 'https://cn.justmetquiz.com/';
  const SWIPE_LABEL_START = '刷卡感应中…';
  const SWIPE_LABEL_DONE = '✓ 滴 · 房门已开';
  const PRIMARY_LABEL_NEW = '刷卡接受邀请入住小屋 →';
  const PRIMARY_LABEL_BACK = '回到小屋 →';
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

  function setTab(tab) {
    const modal = modalEl();
    if (!modal) return;
    const isBack = tab === 'back';
    modal.querySelectorAll('.ds-tab').forEach((btn) => {
      const active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('dateShowFormNew').hidden = isBack;
    document.getElementById('dateShowFormBack').hidden = !isBack;
    clearErrors();
  }

  function clearErrors() {
    ['dateShowErrNew', 'dateShowErrBack'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = '';
      el.classList.remove('show');
    });
  }

  function showError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
  }

  function primaryBtn(kind) {
    return document.querySelector(kind === 'back' ? '#dateShowFormBack .ds-primary' : '#dateShowFormNew .ds-primary');
  }

  function originalPrimaryLabel(kind) {
    return kind === 'back' ? PRIMARY_LABEL_BACK : PRIMARY_LABEL_NEW;
  }

  function setPrimaryLabel(btn, text) {
    if (!btn) return;
    const label = btn.querySelector('.ds-primary-label');
    if (label) label.textContent = text;
    else btn.textContent = text;
  }

  function clearSwipeTimers() {
    swipeTimers.forEach((id) => clearTimeout(id));
    swipeTimers = [];
  }

  function restorePrimaryButtons() {
    clearSwipeTimers();
    submitLock = false;
    ['new', 'back'].forEach((kind) => {
      const btn = primaryBtn(kind);
      if (!btn) return;
      btn.classList.remove('swiping', 'swiped');
      btn.disabled = false;
      setPrimaryLabel(btn, originalPrimaryLabel(kind));
    });
  }

  function buildJumpUrl(code, name, tab) {
    const params = new URLSearchParams();
    params.set('code', code);
    if (tab === 'first' && name) params.set('name', name);
    params.set('autostart', '1');
    params.set('theme', currentTheme());
    params.set('tab', tab);
    return JUMP_ORIGIN + '?' + params.toString();
  }

  function startSwipeAndJump(kind, url) {
    const btn = primaryBtn(kind);
    submitLock = true;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (btn) {
      btn.disabled = true;
      btn.classList.remove('swiped');
      btn.classList.add('swiping');
      setPrimaryLabel(btn, SWIPE_LABEL_START);
    }
    const unlockAt = reduceMotion ? 80 : 420;
    const jumpAt = reduceMotion ? 280 : 880;
    swipeTimers.push(setTimeout(() => {
      if (!btn) return;
      btn.classList.remove('swiping');
      btn.classList.add('swiped');
      setPrimaryLabel(btn, SWIPE_LABEL_DONE);
    }, unlockAt));
    swipeTimers.push(setTimeout(() => {
      window.location.href = url;
    }, jumpAt));
  }

  function validateAndJump(kind) {
    if (submitLock) return;
    const isBack = kind === 'back';
    const codeInput = document.getElementById(isBack ? 'dateShowCodeBack' : 'dateShowCodeNew');
    const errId = isBack ? 'dateShowErrBack' : 'dateShowErrNew';
    const code = formatRoomCode(codeInput.value);
    codeInput.value = code;
    if (!code) {
      showError(errId, '先把房卡号填上哦');
      codeInput.focus();
      return;
    }
    if (!CODE_RE.test(code)) {
      showError(errId, '这张房卡没能打开门，再检查一下～');
      codeInput.focus();
      return;
    }
    let name = '';
    if (!isBack) {
      const nick = document.getElementById('dateShowNick');
      name = (nick.value || '').trim();
      if (!name) {
        showError(errId, '先写下你的名字');
        nick.focus();
        return;
      }
    }
    clearErrors();
    startSwipeAndJump(isBack ? 'back' : 'new', buildJumpUrl(code, name, isBack ? 'return' : 'first'));
  }

  function focusables() {
    const modal = modalEl();
    if (!modal) return [];
    return Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.disabled && !el.closest('[hidden]') && el.offsetParent !== null);
  }

  function openDateShowCheckin() {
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
    setTab('new');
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

    modal.querySelectorAll('.ds-tab').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.getAttribute('data-tab')));
    });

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
      validateAndJump('new');
    });
    document.getElementById('dateShowFormBack').addEventListener('submit', (e) => {
      e.preventDefault();
      validateAndJump('back');
    });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) restorePrimaryButtons();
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
