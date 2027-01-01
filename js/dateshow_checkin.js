(function () {
  const GATE_ID = 'jm-gate';
  const CODE_RE = /^(JR|JM)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const JUMP_ORIGIN = 'https://cn.justmetquiz.com/';
  const SWIPE_MS = 560;
  const HOUSE_LOCAL = './assets/dateshow/house.webp';
  const HOUSE_REMOTE = 'https://cn.justmetquiz.com/landing/house.webp';
  const DARCY_LOCAL = './assets/dateshow/darcy_round192.webp';
  const DARCY_REMOTE = 'https://cn.justmetquiz.com/jm/hosts/darcy_round192.e8d5daf1.webp';
  let lastFocus = null;
  let submitLock = false;
  let swipeTimers = [];

  function gateEl() { return document.getElementById(GATE_ID); }
  function isOpen() {
    const gate = gateEl();
    return !!(gate && !gate.hidden);
  }
  window.isDateShowCheckinOpen = isOpen;

  function currentTheme() {
    return document.body.getAttribute('data-theme') === 'night' ? 'night' : 'day';
  }

  function formatRoomCode(value) {
    const a = String(value || '').normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 10);
    return [a.slice(0, 2), a.slice(2, 6), a.slice(6, 10)].filter(Boolean).join('-');
  }

  function bindFmt(inp) {
    inp.addEventListener('input', () => {
      const v = inp.value;
      const c = inp.selectionStart == null ? v.length : inp.selectionStart;
      const kept = String(v.slice(0, c)).normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g, '').length;
      const out = formatRoomCode(v);
      if (out === v) return;
      inp.value = out;
      let p = 0;
      let n = 0;
      while (p < out.length && n < kept) {
        if (out[p] !== '-') n += 1;
        p += 1;
      }
      if (p < out.length && out[p] === '-' && kept > 0 && (kept === 2 || kept === 6)) p += 1;
      try { inp.setSelectionRange(p, p); } catch (e) {}
    });
  }

  function clearSwipeTimers() {
    swipeTimers.forEach((id) => clearTimeout(id));
    swipeTimers = [];
  }

  function resetGateState() {
    clearSwipeTimers();
    submitLock = false;
    const gate = gateEl();
    if (!gate) return;
    gate.classList.remove('ok', 'bad');
    const go = gate.querySelector('.go');
    if (go) go.disabled = false;
    const slot = gate.querySelector('.slot');
    if (slot) slot.classList.remove('shk');
    const code = gate.querySelector('#dateShowCode');
    if (code) code.readOnly = false;
    const err = gate.querySelector('.er');
    if (err) err.textContent = '';
  }

  function showError(message, shakeSlot) {
    const gate = gateEl();
    if (!gate) return;
    const err = gate.querySelector('.er');
    if (err) err.textContent = message;
    gate.classList.add('bad');
    gate.classList.remove('ok');
    if (shakeSlot) {
      const slot = gate.querySelector('.slot');
      if (slot) {
        slot.classList.remove('shk');
        void slot.offsetWidth;
        slot.classList.add('shk');
      }
    }
  }

  function buildJumpUrl(code, name) {
    const tab = name ? 'first' : 'return';
    let url = JUMP_ORIGIN + '?code=' + encodeURIComponent(code);
    if (name) url += '&name=' + encodeURIComponent(name);
    url += '&autostart=1&theme=' + encodeURIComponent(currentTheme()) + '&tab=' + tab;
    return url;
  }

  function startSwipeAndJump(url) {
    const gate = gateEl();
    const go = gate && gate.querySelector('.go');
    submitLock = true;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (go) go.disabled = true;
    if (gate) {
      gate.classList.remove('ok', 'bad');
      void gate.offsetWidth;
      gate.classList.add('ok');
    }
    const code = gate && gate.querySelector('#dateShowCode');
    if (code) code.readOnly = true;
    swipeTimers.push(setTimeout(() => {
      window.location.href = url;
    }, reduceMotion ? 60 : SWIPE_MS));
  }

  function validateAndJump() {
    if (submitLock) return;
    const gate = gateEl();
    if (!gate) return;
    const codeInput = gate.querySelector('#dateShowCode');
    const nameInput = gate.querySelector('#dateShowNick');
    const code = formatRoomCode(codeInput.value);
    codeInput.value = code;
    const rawName = nameInput ? String(nameInput.value || '') : '';
    const name = rawName.trim();
    gate.classList.remove('bad');
    const err = gate.querySelector('.er');
    if (err) err.textContent = '';
    if (!code) {
      showError('先把房卡号填上哦', true);
      codeInput.focus();
      return;
    }
    if (!CODE_RE.test(code)) {
      showError('这张房卡没能打开门，再检查一下～', true);
      codeInput.focus();
      return;
    }
    if (name.length > 12 || rawName.length > 12) {
      showError('名字最多 12 个字', false);
      if (nameInput) nameInput.focus();
      return;
    }
    startSwipeAndJump(buildJumpUrl(code, name));
  }

  function fallbackImg(img, remote) {
    if (!img) return;
    img.addEventListener('error', () => {
      if (img.dataset.fallback === '1') return;
      img.dataset.fallback = '1';
      img.src = remote;
    });
  }

  function openDateShowCheckin() {
    const gate = gateEl();
    if (!gate || isOpen()) return;
    lastFocus = document.activeElement;
    resetGateState();
    gate.hidden = false;
    const sc = gate.querySelector('.sc');
    if (sc) sc.scrollTop = 0;
    document.body.classList.add('ds-checkin-open');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const mld = document.getElementById('mobileLookDossier');
    if (mld) mld.classList.remove('show');
    const bg = gate.querySelector('.bg');
    if (bg) {
      bg.style.animation = 'none';
      void bg.offsetWidth;
      bg.style.animation = '';
    }
    setTimeout(() => {
      const first = gate.querySelector('#dateShowNick') || gate.querySelector('#dateShowCode');
      try { (first || gate).focus({ preventScroll: true }); } catch (e) { (first || gate).focus(); }
    }, 40);
  }

  function closeDateShowCheckin() {
    const gate = gateEl();
    if (!gate || !isOpen()) return;
    gate.hidden = true;
    document.body.classList.remove('ds-checkin-open');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    resetGateState();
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
    const gate = gateEl();
    if (!gate) return;
    fallbackImg(gate.querySelector('.bg'), HOUSE_REMOTE);
    const sc = gate.querySelector('.sc');
    if (sc) sc.scrollTop = 0;
    fallbackImg(gate.querySelector('.dc img'), DARCY_REMOTE);
    const form = gate.querySelector('form');
    const codeInput = gate.querySelector('#dateShowCode');
    const nameInput = gate.querySelector('#dateShowNick');
    const closeBtn = gate.querySelector('.bk');
    if (closeBtn) closeBtn.addEventListener('click', closeDateShowCheckin);
    if (codeInput) {
      bindFmt(codeInput);
      codeInput.addEventListener('input', () => {
        if (gate.classList.contains('bad')) {
          gate.classList.remove('bad');
          const err = gate.querySelector('.er');
          if (err) err.textContent = '';
        }
      });
    }
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (gate.classList.contains('bad')) {
          gate.classList.remove('bad');
          const err = gate.querySelector('.er');
          if (err) err.textContent = '';
        }
      });
    }
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        validateAndJump();
      });
    }
    window.addEventListener('pageshow', () => {
      resetGateState();
    });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDateShowCheckin();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
