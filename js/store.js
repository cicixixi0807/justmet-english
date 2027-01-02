// 本地持久化状态管理（登录信息、学习进度、生词本、收藏句、评测记录、偏好设置）
import { THEMES } from './data.js?v=20270102b';

export const USER_AVATARS = [
  './assets/avatars/animal_01.png?v=3',
  './assets/avatars/animal_02.png?v=3',
  './assets/avatars/animal_03.png?v=3',
  './assets/avatars/animal_04.png?v=3',
  './assets/avatars/animal_05.png?v=3',
  './assets/avatars/animal_06.png?v=3',
  './assets/avatars/animal_07.png?v=3',
  './assets/avatars/animal_08.png?v=3',
];

const STORAGE_KEY = 'justmet_universe_state_v1';

const defaultState = {
  user: null, // { name, email, avatar }
  themeId: 'talktalk-clean-day',
  themeManual: false,
  fontSize: 18,
  showIpa: false,
  autoContinue: true,
  inVideoSubtitle: false,
  blindListening: false,
  screenVocab: false,
  playbackRate: 1.0,
  loopCount: 1, // 1,2,3,5,10,0(∞)
  audioOnly: false,
  vocabBook: [
    { key: 'on the same page', addedAt: '2026-11-25' },
    { key: 'break the ice', addedAt: '2026-11-25' }
  ],
  starredSentences: {}, // `${epId}:${sentenceId}` -> true
  learnedEpisodes: {}, // epId -> true
  episodeProgress: {},
  favoriteEpisodes: {},
  evalScores: {}, // `${epId}:${sentenceId}` -> evalResult
  studyDates: {}, // 'YYYY-MM-DD' -> true
  credits: 5, // AI 发音评测积分余额
  unlockedPremium: false, // 是否已解锁进阶专享剧集
  redeemedCodes: [],
  pet: {
    onboardingSeen: false,
    optedIn: false,
    breedId: 'schnauzer',
    customName: '',
    points: 15,
    selectedFoodId: 'daily-bowl',
    pantry: { 'daily-bowl': 1, 'window-biscuits': 0, 'cottage-treats': 0 },
    fullness: 80,
    lastDecayAt: 0,
    reminderIdx: 0,
    lastRemindedAt: 0,
    lastSentencePointAt: 0,
    dailyCheckinPointDate: ''
  }
};

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = { ...structuredClone(defaultState), ...JSON.parse(raw) };
      parsed.pet = {
        ...structuredClone(defaultState.pet),
        ...(parsed.pet || {}),
        pantry: {
          ...structuredClone(defaultState.pet.pantry),
          ...(parsed.pet?.pantry || {})
        }
      };
      if (!parsed.themeId || parsed.themeId === 'justmet-blush') {
        parsed.themeId = 'talktalk-clean-day';
      }
      // Auto-sync Day/Night strictly with Beijing Time (UTC+8: 19:00–05:59 Night, 06:00–18:59 Day) unless user manually toggled
      if (!parsed.themeManual) {
        const bjHour = (new Date().getUTCHours() + 8) % 24;
        parsed.themeId = (bjHour >= 19 || bjHour < 6) ? 'talktalk-clean-night' : 'talktalk-clean-day';
      }
      return parsed;
    } catch {
      const fallback = structuredClone(defaultState);
      const bjHour = (new Date().getUTCHours() + 8) % 24;
      fallback.themeId = (bjHour >= 19 || bjHour < 6) ? 'talktalk-clean-night' : 'talktalk-clean-day';
      return fallback;
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {}
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.save();
    this.listeners.forEach((fn) => fn(this.state));
  }

  set(patch) {
    Object.assign(this.state, patch);
    this.notify();
  }

  login({ name, email, avatar }) {
    const safeAvatar = USER_AVATARS.includes(avatar) ? avatar : USER_AVATARS[1];
    this.state.user = {
      name: name?.trim() || 'Mila',
      email: email?.trim() || 'guest@justmet.universe',
      avatar: safeAvatar
    };
    if (!this.getPetState().onboardingSeen) {
      this.pendingPetOnboarding = true;
    }
    this.notify();
  }

  updateProfile({ name, avatar }) {
    if (!this.state.user) {
      this.login({ name, avatar });
      return;
    }
    if (name && name.trim()) this.state.user.name = name.trim();
    if (avatar && USER_AVATARS.includes(avatar)) this.state.user.avatar = avatar;
    this.notify();
  }

  logout() {
    this.state.user = null;
    this.notify();
  }

  toggleVocab(wordKey) {
    const k = wordKey.toLowerCase();
    const exists = this.state.vocabBook.findIndex((item) => item.key === k);
    if (exists >= 0) {
      this.state.vocabBook.splice(exists, 1);
      this.notify();
      return false;
    } else {
      this.state.vocabBook.unshift({ key: k, addedAt: new Date().toISOString().slice(0, 10) });
      const pet = this.getPetState();
      if (pet.optedIn) {
        pet.points = (pet.points || 0) + 10;
        try { window.dispatchEvent(new CustomEvent('jm:pet-reward', { detail: { points: 10, reason: '收藏生词' } })); } catch {}
      }
      this.notify();
      return true;
    }
  }

  hasVocab(wordKey) {
    const k = wordKey.toLowerCase();
    return this.state.vocabBook.some((item) => item.key === k);
  }

  toggleStarSentence(epId, sentenceId) {
    const k = `${epId}:${sentenceId}`;
    this.state.starredSentences[k] = !this.state.starredSentences[k];
    if (!this.state.starredSentences[k]) delete this.state.starredSentences[k];
    this.notify();
    return !!this.state.starredSentences[k];
  }

  toggleLearnedEpisode(epId) {
    this.state.learnedEpisodes[epId] = !this.state.learnedEpisodes[epId];
    if (this.state.learnedEpisodes[epId]) {
      this.state.episodeProgress[epId] = 100;
      const pet = this.getPetState();
      if (pet.optedIn) {
        pet.points = (pet.points || 0) + 25;
        try { window.dispatchEvent(new CustomEvent('jm:pet-reward', { detail: { points: 25, reason: '学完 1 期课程' } })); } catch {}
      }
    }
    this.notify();
    return !!this.state.learnedEpisodes[epId];
  }

  toggleFavoriteEpisode(epId) {
    this.state.favoriteEpisodes[epId] = !this.state.favoriteEpisodes[epId];
    this.notify();
    return !!this.state.favoriteEpisodes[epId];
  }

  updateEpisodeProgress(epId, percent) {
    const prev = this.state.episodeProgress[epId] || 0;
    if (percent > prev) {
      this.state.episodeProgress[epId] = Math.min(100, Math.round(percent));
      this.notify();
    }
  }

  getLocalDateKey(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  recordStudyDate(dateKey, silent = false) {
    const key = dateKey || this.getLocalDateKey();
    if (!this.state.studyDates) this.state.studyDates = {};
    const isNewDay = !this.state.studyDates[key];
    if (isNewDay) {
      this.state.studyDates[key] = true;
    }
    // Award study points for pet companion on valid check-in / sentence completion
    const pet = this.getPetState();
    const now = Date.now();
    let awarded = 0;
    if (pet.dailyCheckinPointDate !== key) {
      pet.dailyCheckinPointDate = key;
      awarded += 20;
    }
    if (now - (pet.lastSentencePointAt || 0) >= 8000) {
      pet.lastSentencePointAt = now;
      awarded += 5;
    }
    if (awarded > 0) {
      pet.points = (pet.points || 0) + awarded;
    }
    if ((isNewDay || awarded > 0) && !silent) this.notify();
    return { isNewDay, awarded };
  }

  getPetState() {
    if (!this.state.pet) {
      this.state.pet = structuredClone(defaultState.pet);
    }
    const pet = this.state.pet;
    const now = Date.now();
    if (!pet.lastDecayAt) {
      pet.lastDecayAt = now;
    } else if (pet.optedIn) {
      // Gentle 24h fullness decay: ~2.5% per hour, floor at 15% (never sick / never dies)
      const elapsedHrs = (now - pet.lastDecayAt) / 3600000;
      if (elapsedHrs >= 0.5) {
        const drop = Math.floor(elapsedHrs * 2.5);
        if (drop > 0) {
          pet.fullness = Math.max(15, Math.min(100, (pet.fullness ?? 80) - drop));
          pet.lastDecayAt = now;
          this.save();
        }
      }
    }
    return pet;
  }

  updatePet(patch) {
    const pet = this.getPetState();
    Object.assign(pet, patch);
    this.notify();
    return pet;
  }

  // F1: 日历仅展示连打色带，禁止手动点击记/取消打卡
  toggleStudyDate() {
    return false;
  }

  toggleDayNight() {
    const nextId = this.getTheme().dark ? 'talktalk-clean-day' : 'talktalk-clean-night';
    this.set({ themeId: nextId, themeManual: true });
    applyThemeVars(this.getTheme());
    return this.getTheme();
  }

  saveEvalScore(epId, sentenceId, evalResult) {
    this.state.evalScores[`${epId}:${sentenceId}`] = evalResult;
    const pet = this.getPetState();
    if (pet.optedIn) {
      pet.points = (pet.points || 0) + 15;
      try { window.dispatchEvent(new CustomEvent('jm:pet-reward', { detail: { points: 15, reason: '完成口语跟读' } })); } catch {}
    }
    this.notify();
  }

  consumeCredit() {
    if (this.state.credits <= 0) return false;
    this.state.credits -= 1;
    this.notify();
    return true;
  }

  redeemCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { ok: false, message: '请输入有效的权益兑换码' };
    if (code === 'JM-AI-30') {
      this.state.credits += 30;
      this.state.redeemedCodes.push(code);
      this.notify();
      return { ok: true, message: '兑换成功！已到账 30 点 AI 发音评测积分 🎉' };
    }
    if (code === 'JM-PRO-2026') {
      this.state.unlockedPremium = true;
      this.state.credits += 30;
      this.state.redeemedCodes.push(code);
      this.notify();
      return { ok: true, message: '兑换成功！已解锁全部进阶专享剧集 + 到账 30 点 AI 评测积分 🎉' };
    }
    if (code === 'JM-VIP-2026') {
      this.state.unlockedPremium = true;
      this.state.credits += 80;
      this.state.redeemedCodes.push(code);
      this.notify();
      return { ok: true, message: '兑换成功！已激活刚认识小屋进阶年卡权益 + 到账 80 点积分 ✦' };
    }
    return { ok: false, message: '兑换码无效，可尝试体验码：JM-PRO-2026 或 JM-AI-30' };
  }

  getTheme() {
    return THEMES.find((t) => t.id === this.state.themeId) || THEMES[0];
  }
}

export const store = new Store();

export function applyThemeVars(theme) {
  const root = document.documentElement;
  root.style.setProperty('--bg', theme.bg);
  root.style.setProperty('--card', theme.card);
  root.style.setProperty('--border', theme.border);
  root.style.setProperty('--text', theme.text);
  root.style.setProperty('--muted', theme.muted);
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--accent-soft', theme.accentSoft);
  root.dataset.dark = theme.dark ? 'true' : 'false';
  if (document.body) {
    document.body.dataset.theme = theme.dark ? 'night' : 'day';
  }
}

export function showToast(message) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.textContent = message;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

// ===== 免登录试看模式（任选 2 期 + 彻底隐藏名人访谈以规避版权风险） =====
export const TRIAL_MAX_EPISODES = 2;
export const TRIAL_XHS_URL = 'https://xhslink.com/m/5iYHsSBskFb';
const TRIAL_MODE_KEY = 'jm_trial_mode';
const TRIAL_UNLOCKED_KEY = 'jm_trial_unlocked_eps';
const CELEB_SPEAKERS = new Set([
  'jennie',
  'eileen gu',
  'blackpink',
  'emma watson',
  'kendall jenner',
  'victoria beckham',
  'jackson wang',
  'rosé',
  'rose',
  'hailey bieber',
  'olivia rodrigo',
  'ariana grande',
  'cynthia erivo',
  'angelina jolie',
  'meghan',
  'jensen huang',
  'kevin parker'
]);

export function isCelebrityEpisode(ep) {
  if (!ep) return false;
  const spk = String(ep.speaker || '').trim().toLowerCase();
  if (CELEB_SPEAKERS.has(spk)) return true;
  const tags = Array.isArray(ep.tags) ? ep.tags : [];
  return tags.some((t) => t === '名人访谈' || t === '访谈演讲');
}

export function enableTrialMode() {
  try {
    localStorage.setItem(TRIAL_MODE_KEY, '1');
  } catch {}
}

export function clearTrialMode() {
  try {
    localStorage.removeItem(TRIAL_MODE_KEY);
  } catch {}
}

export function isTrialMode() {
  if (store.state.authToken || store.state.user?.name) return false;
  try {
    const q = new URLSearchParams(window.location.search).get('trial');
    if (q === '1') {
      localStorage.setItem(TRIAL_MODE_KEY, '1');
      return true;
    }
    return localStorage.getItem(TRIAL_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function getTrialUnlockedIds() {
  try {
    const arr = JSON.parse(localStorage.getItem(TRIAL_UNLOCKED_KEY) || '[]');
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((x) => typeof x === 'string' && x))).slice(0, TRIAL_MAX_EPISODES);
  } catch {
    return [];
  }
}

export function unlockTrialEpisode(epId) {
  const cur = getTrialUnlockedIds();
  if (cur.includes(epId)) return { ok: true, unlockedIds: cur };
  if (cur.length >= TRIAL_MAX_EPISODES) return { ok: false, unlockedIds: cur };
  const next = [...cur, epId];
  try {
    localStorage.setItem(TRIAL_UNLOCKED_KEY, JSON.stringify(next));
  } catch {}
  return { ok: true, unlockedIds: next };
}
