// 沉浸式英语精听与跟读工作台（完整复刻 SayBreeze 全部核心交互）
import { LIBRARIES, THEMES, findEpisodeById, lookupWord, saveCachedWord, isCleanDictEntry } from './data.js?v=20261213e';
import { VOCAB_ANALYSIS_SIDECAR } from './vocab_analysis_sidecar.js?v=20261213e';
import { WORD_TIMINGS_SIDECAR } from './word_timings_sidecar.js?v=20261213e';
import { store, applyThemeVars, showToast, isTrialMode, isCelebrityEpisode, getTrialUnlockedIds, TRIAL_MAX_EPISODES } from './store.js?v=20261219a';

// Justmet · TalkTalk Brand Icon System (Scheme 4: Soft Pill-Ink geometric SVGs)
const jmIco = (name, sz = 16) => {
  const map = {
    eye: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.3" fill="currentColor"/></svg>`,
    eyeOff: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 10.6a2.3 2.3 0 0 0 2.8 2.8"/><path d="M9.5 6.3A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16.5 16.5 0 0 1-3.2 3.9"/><path d="M6.2 8.1A16.5 16.5 0 0 0 2.5 12s3.5 6 9.5 6c1.1 0 2.1-.2 3.1-.5"/></svg>`,
    mic: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`,
    stop: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/></svg>`,
    headphones: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 13V12a7.5 7.5 0 0 1 15 0v1"/><rect x="3.5" y="13" width="3.5" height="6" rx="1.75" fill="currentColor"/><rect x="17" y="13" width="3.5" height="6" rx="1.75" fill="currentColor"/></svg>`,
    speaker: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5.5L6.5 9H3.5v6h3L11 18.5V5.5z" fill="currentColor" fill-opacity="0.22"/><path d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4"/><path d="M18.5 6.2a8.2 8.2 0 0 1 0 11.6"/></svg>`,
    wave: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4.5" y1="10" x2="4.5" y2="14"/><line x1="9.5" y1="6" x2="9.5" y2="18"/><line x1="14.5" y1="4.5" x2="14.5" y2="19.5"/><line x1="19.5" y1="8.5" x2="19.5" y2="15.5"/></svg>`,
    repeat: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V9.5A3.5 3.5 0 0 1 7 6h13.5"/><polyline points="7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5v2A3.5 3.5 0 0 1 17 18H3.5"/></svg>`,
    speed: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8" fill="currentColor" fill-opacity="0.10"/><path d="M12 13l4-4"/><line x1="9.5" y1="3" x2="14.5" y2="3"/></svg>`,
    doc: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h8L19 8v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5a1.5 1.5 0 0 1 1.5-1.5z" fill="currentColor" fill-opacity="0.12"/><line x1="8.5" y1="12" x2="15.5" y2="12"/><line x1="8.5" y1="16" x2="13.5" y2="16"/></svg>`,
    spark: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 5.2L19.2 10 14 12l-2 5.2L10 12 4.8 10 10 8.2 12 3z" fill="currentColor" fill-opacity="0.18"/></svg>`,
    quote: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h9.5"/></svg>`,
    palette: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="13" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="12" r="1.2" fill="currentColor"/></svg>`,
    bookmark: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4h11a1 1 0 0 1 1 1v15.5l-6.5-4-6.5 4V5a1 1 0 0 1 1-1z" fill="currentColor" fill-opacity="0.16"/></svg>`,
    book: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="3.5" width="15" height="17" rx="2.5" fill="currentColor" fill-opacity="0.12"/><line x1="8.5" y1="8.5" x2="15.5" y2="8.5"/><line x1="8.5" y1="12.5" x2="13.5" y2="12.5"/></svg>`,
    skip: `<svg class="jm-ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 6 14 12 5 18 5 6" fill="currentColor"/><line x1="18" y1="6" x2="18" y2="18"/></svg>`,
    ai: `<span class="ai-ico-txt" style="font-size:${Math.round(sz * 0.72)}px;">AI</span>`
  };
  return map[name] || '';
};

function resolveHighlightLookupKey(h) {
  const rawKey = String(h?.key || '').trim();
  const rawText = String(h?.text || '').trim();
  // 修复部分旧数据把 highlight.key 写成中文导致词典 miss 的问题：含非 ASCII 时优先用英文 text
  if (rawKey && !/[^\x00-\x7F]/.test(rawKey)) return rawKey;
  return rawText || rawKey;
}

function lookupHighlightWord(h) {
  const primary = resolveHighlightLookupKey(h);
  const byPrimary = primary ? lookupWord(primary) : null;
  if (byPrimary) return byPrimary;
  if (h?.text && h.text !== primary) {
    const byText = lookupWord(h.text);
    if (byText) return byText;
  }
  if (h?.key && h.key !== primary) {
    return lookupWord(h.key);
  }
  return null;
}
import { speechEngine } from './speech.js?v=20261213e';
import { openUpsellModal } from './views.js?v=20261213e';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderPracticeWorkspace(root, episodeId, navigate) {
  const { library, episode } = findEpisodeById(episodeId);

  // Local workspace UI state
  let isDisposed = false;
  let currentIdx = 0;
  let isPlaying = false;
  let mode = 'bilingual'; // 'bilingual' | 'shadow' | 'cloze' | 'dictation'
  let langDisplay = 'both'; // 'both' (双语) | 'en' (EN) | 'zh' (ZH)
  let savedAutoContinue = store.state.autoContinue;
  let showTopNav = false;
  let pipMode = false;
  let abRange = null; // { startIdx, endIdx }
  let currentLoopRemaining = 0;
  let recordingSentenceId = null;
  let precisionTimer = null;
  let stallPauseTimer = null;
  let seekGuardUntil = 0;
  let userManualScrollUntil = 0;
  let isProgrammaticScroll = false;
  let lastListSignature = '';
  const revealedCloze = new Set();
  const dictationAnswers = {}; // `${sentId}:${hIdx}` -> string
  const dictationReveal = new Set();

  // 确保进入普通模式时默认开启连播（避免上次在跟读模式留下的句停锁死连续播放）
  if (!store.state.autoContinue) {
    store.set({ autoContinue: true });
    savedAutoContinue = true;
  }

  // Persistent HTML5 video/audio elements — mounted ONCE in mountShell() and NEVER detached on sentence change or audioOnly toggle
  const hasRealMedia = Boolean(episode.mediaUrl);
  const skipRanges = Array.isArray(episode.skipRanges) ? episode.skipRanges : [];
  let mediaEl = null;
  let companionAudioEl = null;
  let hlsInstance = null;
  let audioUnlocked = false;

  // 纯音频模式下以伴音 companionAudioEl 作为主时钟，彻底与隐藏视频解耦（即使视频卡顿也不影响纯音频播放）
  function isAudioClockMode() {
    return Boolean(store.state.audioOnly && companionAudioEl);
  }

  // 音轨为主时钟（Audio-Master）：双轨集始终以小体积 .m4a 作为字幕与播放时钟，视频缓冲绝不打断声音
  function getClockEl() {
    return companionAudioEl || mediaEl;
  }

  function isTimeBuffered(el, t) {
    try {
      const b = el.buffered;
      for (let i = 0; i < b.length; i++) {
        if (t >= b.start(i) && t + 0.6 <= b.end(i)) return true;
      }
    } catch {}
    return false;
  }

  function syncAudioRate() {
    const rate = store.state.playbackRate;
    if (mediaEl) mediaEl.playbackRate = rate;
    if (companionAudioEl) companionAudioEl.playbackRate = rate;
  }

  function clearStallTimer() {
    if (stallPauseTimer) {
      clearTimeout(stallPauseTimer);
      stallPauseTimer = null;
    }
  }

  function safeSetCurrentTime(el, sec) {
    if (!el) return;
    if (el.readyState >= 1) {
      try { el.currentTime = sec; } catch {}
    } else if (sec > 0.15) {
      const onMeta = () => {
        try { el.currentTime = sec; } catch {}
      };
      el.addEventListener('loadedmetadata', onMeta, { once: true });
    }
  }

  function seekMediaTo(targetSec, autoPlay = true) {
    const clockEl = getClockEl();
    if (!clockEl) return;
    const rate = store.state.playbackRate;
    const safeSec = Math.max(0, targetSec);
    seekGuardUntil = Date.now() + 550;
    clearStallTimer();

    if (isAudioClockMode()) {
      // 纯音频主钟模式：仅驱动 companionAudioEl，保持隐藏 video 暂停不拖累性能
      if (mediaEl && !mediaEl.paused) mediaEl.pause();
      companionAudioEl.muted = false;
      companionAudioEl.playbackRate = rate;
      if (autoPlay) companionAudioEl.play().catch(() => {});
      safeSetCurrentTime(companionAudioEl, safeSec);
      return;
    }

    // 用户点击同步栈内同时拉起视频与伴音（iOS 解锁）；之后声音独立连播，视频只轻量跟随
    mediaEl.playbackRate = rate;
    safeSetCurrentTime(mediaEl, safeSec);
    if (companionAudioEl) {
      companionAudioEl.muted = false;
      companionAudioEl.playbackRate = rate;
      safeSetCurrentTime(companionAudioEl, safeSec);
    }
    if (autoPlay) {
      if (companionAudioEl) {
        companionAudioEl.play().then(() => { audioUnlocked = true; }).catch(() => {});
      }
      mediaEl.play().catch(() => {});
    }
  }

  function handleAudioOnlyModeChange() {
    if (!mediaEl || !companionAudioEl) return;
    const rate = store.state.playbackRate;
    seekGuardUntil = Date.now() + 450;
    if (isAudioClockMode()) {
      mediaEl.pause();
      companionAudioEl.playbackRate = rate;
      if (isPlaying && companionAudioEl.paused) {
        companionAudioEl.play().catch(() => {});
      }
    } else {
      const t = companionAudioEl.currentTime;
      mediaEl.playbackRate = rate;
      mediaEl.currentTime = t;
      if (isPlaying) {
        mediaEl.play().catch(() => {});
      }
    }
  }

  if (hasRealMedia) {
    mediaEl = document.createElement(episode.mediaKind === 'audio' ? 'audio' : 'video');
    if (episode.mediaKind !== 'audio' && episode.coverImage) {
      mediaEl.poster = episode.coverImage;
    }
    mediaEl.playsInline = true;
    mediaEl.setAttribute('playsinline', '');
    mediaEl.setAttribute('webkit-playsinline', '');
    mediaEl.setAttribute('x5-playsinline', 'true');
    mediaEl.preload = 'auto';
    mediaEl.playbackRate = store.state.playbackRate;

    const useNativeHls = Boolean(
      episode.hlsUrl &&
      episode.mediaKind !== 'audio' &&
      mediaEl.canPlayType &&
      mediaEl.canPlayType('application/vnd.apple.mpegurl')
    );
    const useHlsJs = Boolean(
      episode.hlsUrl &&
      episode.mediaKind !== 'audio' &&
      !useNativeHls &&
      typeof window !== 'undefined' &&
      window.Hls &&
      window.Hls.isSupported()
    );

    if (useNativeHls) {
      // iOS / macOS Safari 原生 HLS（音画合一 1080p/720p 自适应码率，无需双轨同步）
      mediaEl.src = episode.hlsUrl;
      mediaEl.muted = false;
    } else if (useHlsJs) {
      // Chrome / Edge / Firefox 使用本地 hls.js 播放音画合一自适应 HLS
      mediaEl.muted = false;
      hlsInstance = new window.Hls({
        startLevel: -1,
        capLevelToPlayerSize: false,
        maxBufferLength: 20,
        maxMaxBufferLength: 40,
      });
      hlsInstance.loadSource(episode.hlsUrl);
      hlsInstance.attachMedia(mediaEl);
    } else {
      mediaEl.src = episode.mediaUrl;
    }

    if (episode.audioUrl && !useNativeHls && !useHlsJs) {
      companionAudioEl = document.createElement('audio');
      companionAudioEl.src = episode.audioUrl;
      companionAudioEl.preload = 'auto';
      companionAudioEl.volume = 1.0;
      companionAudioEl.playbackRate = store.state.playbackRate;
      mediaEl.muted = true; // 声音由独立音轨负责，防止浏览器静音策略拦截
      mediaEl.setAttribute('muted', '');

      // 视频缓冲/出帧事件绝不暂停、绝不 seek 伴音；视频漂移由 checkMediaBoundary 低频在已缓冲区间内修正
      mediaEl.addEventListener('playing', () => {
        if (isDisposed || isAudioClockMode()) return;
        clearStallTimer();
        if (isPlaying && companionAudioEl && companionAudioEl.paused) {
          companionAudioEl.play().catch(() => {});
        }
      });

      // seek 保护期内或纯音频主钟模式下，视频的 pause 事件绝不掐断伴音！
      mediaEl.addEventListener('pause', () => {
        if (isAudioClockMode() || Date.now() < seekGuardUntil) return;
        clearStallTimer();
        if (!isPlaying && companionAudioEl && !companionAudioEl.paused) {
          companionAudioEl.pause();
        }
      });
    }

    let lastDriftFixAt = 0;
    let lastVideoKickAt = 0;
    const resolveSentenceIndexAtTime = (sents, t, current) => {
      if (!sents.length) return 0;
      if (t < sents[0].start) return 0;
      // 严格按 t >= s.start 匹配；若 t 处于两句之间的间隙 [cur.end, next.start)，继续停留在上一句，绝不提前切到下一句
      let matched = -1;
      for (let i = 0; i < sents.length; i++) {
        if (t >= sents[i].start) {
          matched = i;
        } else {
          break;
        }
      }
      return matched === -1 ? current : matched;
    };

    const checkMediaBoundary = () => {
      const clockEl = getClockEl();
      if (isDisposed || !isPlaying || !clockEl) return;
      if (clockEl.paused || clockEl.seeking || clockEl.readyState < 2) return;
      const now = Date.now();
      // 音轨主时钟：字幕与句子边界始终跟声音走
      const t = clockEl.currentTime;

      if (!isAudioClockMode() && companionAudioEl && mediaEl && now > seekGuardUntil) {
        // 视频被系统暂停时轻推一下（不 seek）
        if (mediaEl.paused && now - lastVideoKickAt > 1500) {
          mediaEl.play().catch(() => {});
          lastVideoKickAt = now;
        }
        // 视频落后/超前 >0.8s 时，仅当目标时间已在缓冲区内才对齐（不会触发重新缓冲），每 3s 最多一次
        if (
          !mediaEl.paused &&
          !mediaEl.seeking &&
          now - lastDriftFixAt > 3000 &&
          Math.abs(mediaEl.currentTime - t) > 0.8 &&
          isTimeBuffered(mediaEl, t)
        ) {
          mediaEl.currentTime = t;
          lastDriftFixAt = now;
        }
      }

      const sents = episode.sentences;
      if (!sents.length) return;
      const firstSent = sents[0];
      const lastSent = sents[sents.length - 1];

      // 1) 跳过片头纯音乐（0 -> 第一句 > 0.5s，如 EP 10 / EP 20 约 13 秒片头）
      if (now > seekGuardUntil && firstSent.start > 0.5 && t < firstSent.start - 0.18) {
        setActiveIndex(0, true);
        seekMediaTo(firstSent.start, true);
        return;
      }

      // 2) 检查当前句内部是否包含纯音乐/空白 skipRange（如 EP 39 #1/#62/#153）：跳过后继续留在同一句！
      const curSent = sents[currentIdx];
      if (curSent && now > seekGuardUntil && skipRanges.length > 0) {
        for (let r = 0; r < skipRanges.length; r++) {
          const [rStart, rEnd] = skipRanges[r];
          const isInsideCur = rStart >= curSent.start + 0.05 && rEnd <= curSent.end - 0.05;
          if (isInsideCur && rEnd - rStart >= 1.2 && t >= rStart + 0.06 && t < rEnd - 0.08) {
            seekMediaTo(rEnd, true);
            return;
          }
        }
      }

      // 3) 检查当前句结束边界（严格到达 curSent.end 后才处理，绝不提前 40ms 抢切）
      if (curSent && now > seekGuardUntil && t >= curSent.end) {
        // F2: 完整听完一句有效句子才自动记录当天打卡
        store.recordStudyDate();
        if (currentLoopRemaining > 1) {
          currentLoopRemaining -= 1;
          seekMediaTo(curSent.start, true);
          return;
        }
        if (abRange && currentIdx >= abRange.endIdx) {
          playSentenceAt(abRange.startIdx, true);
          return;
        }
        // 句末停住时保持停留在当前句，绝不提前切到下一句
        if (!store.state.autoContinue || mode === 'shadow' || mode === 'dictation') {
          stopPlayback();
          syncPlayStateUI();
          return;
        }
        // 最后一句播完立即暂停，绝不继续播放片尾纯音乐（如 EP 09 约 58 秒片尾）
        if (currentIdx >= sents.length - 1) {
          stopPlayback();
          syncPlayStateUI();
          return;
        }
        const nextSent = sents[currentIdx + 1];
        const gap = nextSent.start - curSent.end;
        // 句间空隙 >= 2.0s 时自动跳过纯音乐/长空白；< 2.0s 的自然口播停顿保持平滑连播，且等到 t >= nextSent.start 才切换高亮
        if (gap >= 2.0) {
          const lc = store.state.loopCount;
          currentLoopRemaining = lc === 0 ? 9999 : lc;
          setActiveIndex(currentIdx + 1, false);
          seekMediaTo(nextSent.start, true);
          return;
        }
      }

      // 4) 兜底：若已播到最后一句之后，立即停止
      if (now > seekGuardUntil && t >= lastSent.end) {
        if (abRange) {
          playSentenceAt(abRange.startIdx, true);
        } else {
          stopPlayback();
          syncPlayStateUI();
        }
        return;
      }

      // 5) 若连播落入长纯音乐 / skipRanges 区间（>= 2.0s），直接跳到该区间后的下一句（若无下一句则停止）
      if (now > seekGuardUntil && store.state.autoContinue && skipRanges.length > 0) {
        for (let r = 0; r < skipRanges.length; r++) {
          const [rStart, rEnd] = skipRanges[r];
          if (rEnd - rStart >= 2.0 && t >= rStart + 0.08 && t < rEnd - 0.08) {
            const nextAfterSkip = sents.findIndex((s) => s.start >= rEnd - 0.15);
            if (nextAfterSkip === -1) {
              stopPlayback();
              syncPlayStateUI();
            } else {
              const lc = store.state.loopCount;
              currentLoopRemaining = lc === 0 ? 9999 : lc;
              setActiveIndex(nextAfterSkip, false);
              seekMediaTo(sents[nextAfterSkip].start, true);
            }
            return;
          }
        }
      }

      // 6) 自然连播跨句：只有时钟真正进入下一句的 start（t >= nextSent.start）才切换高亮、当前句与视频遮罩字幕
      const foundIdx = resolveSentenceIndexAtTime(sents, t, currentIdx);
      if (foundIdx !== currentIdx) {
        const lc = store.state.loopCount;
        currentLoopRemaining = lc === 0 ? 9999 : lc;
        setActiveIndex(foundIdx, false);
      }
    };

    mediaEl.addEventListener('timeupdate', () => {
      if (!isAudioClockMode()) checkMediaBoundary();
    });
    if (companionAudioEl) {
      companionAudioEl.addEventListener('timeupdate', () => {
        if (isAudioClockMode()) checkMediaBoundary();
      });
      companionAudioEl.addEventListener('ended', () => {
        if (!isAudioClockMode()) return;
        if (abRange) {
          playSentenceAt(abRange.startIdx, true);
        } else {
          isPlaying = false;
          syncPlayStateUI();
        }
      });
    }
    precisionTimer = setInterval(checkMediaBoundary, 40);

    mediaEl.addEventListener('ended', () => {
      if (isAudioClockMode()) return;
      clearStallTimer();
      if (companionAudioEl) companionAudioEl.pause();
      if (abRange) {
        playSentenceAt(abRange.startIdx, true);
      } else {
        isPlaying = false;
        syncPlayStateUI();
      }
    });
  }

  // Collect all episode key words
  const allEpisodeKeywords = [];
  const seenKeys = new Set();
  episode.sentences.forEach((s) => {
    (s.highlights || []).forEach((h) => {
      const normId = (h.text || h.key || '').trim().toLowerCase();
      if (normId && !seenKeys.has(normId)) {
        seenKeys.add(normId);
        allEpisodeKeywords.push({
          ...h,
          lookupKey: resolveHighlightLookupKey(h),
          sentenceId: s.id,
          dict: lookupHighlightWord(h)
        });
      }
    });
  });

  // Whole-word dynamic subtitle highlight synced to media clock (no single-letter flicker)
  let sweepRafId = null;
  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resetCardWordSweep(cardEl) {
    if (!cardEl) return;
    cardEl.querySelectorAll('.wd').forEach((w) => w.classList.remove('is-word-passed', 'is-word-now'));
    cardEl.querySelectorAll('.kw-pill').forEach((p) => p.classList.remove('is-kw-active'));
  }

  function resolveCurrentWordIndex(words, sent, currentTime, progress) {
    if (!words.length) return -1;
    // 1) 优先使用真实词级时间轴（sent.words 或 WORD_TIMINGS_SIDECAR[episode.id][sent.id]）
    const wordTimings =
      (Array.isArray(sent?.words) && sent.words.length > 0 ? sent.words : null) ||
      WORD_TIMINGS_SIDECAR[episode.id]?.[String(sent?.id)] ||
      null;
    if (Array.isArray(wordTimings) && wordTimings.length > 0) {
      if (currentTime < wordTimings[0].s) return -1;
      let matched = 0;
      for (let i = 0; i < wordTimings.length; i++) {
        if (currentTime >= wordTimings[i].s) matched = i;
        else break;
      }
      return Math.min(words.length - 1, matched);
    }
    // 2) 无词级时间轴时：按词长 + 标点停顿加权估算（避免短词 I/to 与长词平分时长导致明显拖后）
    let totalWeight = 0;
    const weights = new Array(words.length);
    for (let i = 0; i < words.length; i++) {
      const txt = words[i].textContent || '';
      const alphaLen = txt.replace(/[^a-zA-Z0-9]/g, '').length;
      const punctPause = /[.!?]$/.test(txt) ? 4.5 : /[,;:—-]$/.test(txt) ? 2.6 : 0;
      const w = Math.max(1.4, alphaLen * 0.85 + 1.2) + punctPause;
      weights[i] = w;
      totalWeight += w;
    }
    const target = progress * totalWeight;
    let acc = 0;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i];
      if (target <= acc) return i;
    }
    return words.length - 1;
  }

  function applyWordSweepToEl(containerEl, progress, sent = null, currentTime = 0) {
    if (!containerEl) return;
    const words = containerEl.querySelectorAll('.wd');
    if (!words.length) return;
    const reduced = prefersReducedMotion();
    const currentWi = reduced ? -1 : resolveCurrentWordIndex(words, sent, currentTime, progress);

    for (let i = 0; i < words.length; i++) {
      words[i].classList.toggle('is-word-passed', !reduced && i < currentWi);
      words[i].classList.toggle('is-word-now', !reduced && i === currentWi);
    }
    containerEl.querySelectorAll('.kw-pill').forEach((pill) => {
      const s = Number(pill.dataset.kwStart);
      const e = Number(pill.dataset.kwEnd);
      pill.classList.toggle('is-kw-active', !reduced && currentWi >= s && currentWi <= e);
    });
  }

  function updateCleanProgressBar(progressInSent = 0) {
    const fill = document.getElementById('clean-prog-fill');
    const timeEl = document.getElementById('clean-prog-time');
    const curSent = episode.sentences[currentIdx];
    const total = Math.max(1, episode.sentences.length);
    const pct = ((currentIdx + Math.max(0, Math.min(1, progressInSent))) / total) * 100;
    if (fill) fill.style.width = `${Math.min(100, Math.max(2, pct))}%`;
    if (timeEl && curSent) {
      const clockEl = getClockEl();
      const curSec = clockEl && isPlaying ? clockEl.currentTime : curSent.start;
      timeEl.textContent = `${formatTime(curSec)} / ${episode.durationLabel}`;
    }
  }

  function updateSubtitleSweep() {
    if (isDisposed) return;
    if (!isPlaying || mode !== 'bilingual' || langDisplay === 'zh' || prefersReducedMotion()) {
      sweepRafId = null;
      return;
    }
    const clockEl = getClockEl();
    const sent = episode.sentences[currentIdx];
    if (clockEl && sent) {
      const dur = Math.max(0.25, sent.end - sent.start);
      const progress = Math.max(0, Math.min(1, (clockEl.currentTime - sent.start) / dur));
      const activeCard = root.querySelector(`.sentence-card[data-idx="${currentIdx}"]`);
      const curCard = root.querySelector('.current-sentence-card');
      applyWordSweepToEl(activeCard, progress, sent, clockEl.currentTime);
      applyWordSweepToEl(curCard, progress, sent, clockEl.currentTime);
      updateCleanProgressBar(progress);
    }
    sweepRafId = requestAnimationFrame(updateSubtitleSweep);
  }

  function startSweepLoop() {
    if (prefersReducedMotion()) return;
    if (sweepRafId) cancelAnimationFrame(sweepRafId);
    sweepRafId = requestAnimationFrame(updateSubtitleSweep);
  }

  function stopSweepLoop() {
    if (sweepRafId) {
      cancelAnimationFrame(sweepRafId);
      sweepRafId = null;
    }
  }

  function stopPlayback() {
    isPlaying = false;
    stopSweepLoop();
    clearStallTimer();
    if (mediaEl) {
      mediaEl.pause();
    }
    if (companionAudioEl) {
      companionAudioEl.pause();
    }
    speechEngine.stopSpeak();
  }

  function setActiveIndex(nextIdx, forceScroll = false) {
    const prevIdx = currentIdx;
    currentIdx = Math.max(0, Math.min(episode.sentences.length - 1, nextIdx));
    store.updateEpisodeProgress(episode.id, ((currentIdx + 1) / episode.sentences.length) * 100);

    // 轻量原地切换高亮 class（绝不重建 .subtitle-list）
    const prevCard = root.querySelector(`.sentence-card[data-idx="${prevIdx}"]`);
    if (prevCard && prevIdx !== currentIdx) {
      prevCard.classList.remove('active');
      resetCardWordSweep(prevCard);
    }
    const nextCard = root.querySelector(`.sentence-card[data-idx="${currentIdx}"]`);
    if (nextCard) {
      nextCard.classList.add('active');
      if (prevIdx !== currentIdx) resetCardWordSweep(nextCard);
    }

    renderCurrentSentenceAreas();
    updateCleanProgressBar(0);
    scrollActiveCardIntoView(forceScroll);
    if (isPlaying) startSweepLoop();
  }

  function playSentenceAt(idx, resetLoop = true, forceScroll = false) {
    if (idx < 0 || idx >= episode.sentences.length) {
      stopPlayback();
      syncPlayStateUI();
      return;
    }
    isPlaying = true;
    const sent = episode.sentences[idx];
    if (resetLoop) {
      const lc = store.state.loopCount;
      currentLoopRemaining = lc === 0 ? 9999 : lc;
    }

    setActiveIndex(idx, forceScroll);
    syncPlayStateUI();

    if (mediaEl) {
      seekMediaTo(sent.start, true);
      startSweepLoop();
      return;
    }

    speechEngine.speak(sent.en, {
      rate: store.state.playbackRate,
      onEnd: () => {
        if (!isPlaying) return;
        // F2: 完整播放完一句后记录当天打卡
        store.recordStudyDate();
        currentLoopRemaining -= 1;
        if (currentLoopRemaining > 0) {
          playSentenceAt(currentIdx, false);
          return;
        }
        if (abRange) {
          const nextAb = currentIdx >= abRange.endIdx ? abRange.startIdx : currentIdx + 1;
          playSentenceAt(nextAb, true);
          return;
        }
        if (store.state.autoContinue && mode !== 'shadow' && mode !== 'dictation') {
          if (currentIdx + 1 < episode.sentences.length) {
            playSentenceAt(currentIdx + 1, true);
          } else {
            isPlaying = false;
            syncPlayStateUI();
          }
        } else {
          isPlaying = false;
          syncPlayStateUI();
        }
      }
    });
  }

  function togglePlay() {
    if (isPlaying) {
      stopPlayback();
      syncPlayStateUI();
    } else {
      playSentenceAt(currentIdx, true, false);
    }
  }

  function scrollActiveCardIntoView(force = false) {
    if (!force && Date.now() < userManualScrollUntil) return;
    requestAnimationFrame(() => {
      const listEl = document.getElementById('subtitle-list');
      const activeEl = root.querySelector(`.sentence-card[data-idx="${currentIdx}"]`);
      if (!activeEl) return;
      isProgrammaticScroll = true;
      if (listEl) {
        const targetTop = Math.max(0, activeEl.offsetTop - listEl.offsetTop - 4);
        listEl.scrollTo({
          top: targetTop,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      } else {
        activeEl.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }
      clearTimeout(scrollActiveCardIntoView._t);
      scrollActiveCardIntoView._t = setTimeout(() => { isProgrammaticScroll = false; }, prefersReducedMotion() ? 80 : 950);
    });
  }

  // Render interactive English sentence tokens according to mode
  function renderInteractiveSentence(sent, renderMode) {
    let text = sent.en;
    let highlights = sent.highlights || [];

    // 兜底：若某句尚未标注重点词，在「挖空 / 听写词」模式下自动挑 1-2 个实词作为考点，保证每句都能练习
    if ((renderMode === 'cloze' || renderMode === 'dictation') && highlights.length === 0) {
      const words = text.match(/\b[A-Za-z][a-z]{3,}\b/g) || [];
      const skip = new Set(['that', 'this', 'with', 'have', 'from', 'they', 'your', 'just', 'what', 'when', 'here', 'there', 'into', 'very', 'some', 'more', 'guys']);
      const picked = words.filter((w) => !skip.has(w.toLowerCase())).slice(0, 2);
      highlights = picked.map((w) => ({ text: w, key: w.toLowerCase(), chip: 'orange' }));
    }

    if (renderMode === 'cloze' || renderMode === 'dictation' || renderMode === 'dictation-preview') {
      if (highlights.length === 0) return escapeHtml(text);
      let html = escapeHtml(text);
      highlights.forEach((h, hIdx) => {
        const escapedTarget = escapeHtml(h.text);
        const clozeKey = `${sent.id}:${hIdx}`;
        const widthCh = Math.max(5, Math.min(18, h.text.length + 2));
        if (renderMode === 'cloze') {
          const isOpen = revealedCloze.has(clozeKey);
          const replacement = isOpen
            ? `<span class="kw-pill" data-word="${escapeHtml(resolveHighlightLookupKey(h))}">${escapedTarget}</span>`
            : `<button class="cloze-btn" data-cloze="${clozeKey}" style="width:${widthCh}ch;" title="点击揭示单词" aria-label="点击揭示单词">&nbsp;</button>`;
          html = html.replace(escapedTarget, replacement);
        } else if (renderMode === 'dictation-preview') {
          const replacement = `<span class="dictation-underline" style="width:${widthCh}ch;"></span>`;
          html = html.replace(escapedTarget, replacement);
        } else {
          const val = dictationAnswers[clozeKey] || '';
          const isCorrect = val.trim().toLowerCase() === h.text.toLowerCase();
          const cls = val ? (isCorrect ? 'correct' : 'wrong') : '';
          const replacement = `<input class="dictation-input ${cls}" style="width:${widthCh}ch;" data-dict="${clozeKey}" data-ans="${escapeHtml(h.text)}" value="${escapeHtml(val)}" autocomplete="off" spellcheck="false" />`;
          html = html.replace(escapedTarget, replacement);
        }
      });
      return html;
    }

    // Bilingual / Shadowing: whole-word tokenization + protected soft pink-berry .kw-pill
    let segments = [{ type: 'plain', text }];
    highlights.forEach((h) => {
      const nextSegments = [];
      segments.forEach((seg) => {
        if (seg.type !== 'plain') {
          nextSegments.push(seg);
          return;
        }
        const pos = seg.text.toLowerCase().indexOf(h.text.toLowerCase());
        if (pos === -1) {
          nextSegments.push(seg);
          return;
        }
        if (pos > 0) nextSegments.push({ type: 'plain', text: seg.text.slice(0, pos) });
        nextSegments.push({ type: 'chip', text: seg.text.slice(pos, pos + h.text.length), key: h.key });
        if (pos + h.text.length < seg.text.length) {
          nextSegments.push({ type: 'plain', text: seg.text.slice(pos + h.text.length) });
        }
      });
      segments = nextSegments;
    });

    let wordGlobal = 0;
    const wrapWords = (str, insideChip = false) =>
      str
        .split(/(\s+)/)
        .map((tok) => {
          if (!tok || /^\s+$/.test(tok)) return tok;
          const wi = wordGlobal++;
          const clean = tok.replace(/[^a-zA-Z'-]/g, '');
          if (!insideChip && clean.length > 2) {
            return `<span class="wd word-token" data-wi="${wi}" data-word="${escapeHtml(clean)}">${escapeHtml(tok)}</span>`;
          }
          return `<span class="wd" data-wi="${wi}">${escapeHtml(tok)}</span>`;
        })
        .join('');

    return segments
      .map((seg) => {
        if (seg.type === 'chip') {
          const startWi = wordGlobal;
          const inner = wrapWords(seg.text, true);
          const endWi = Math.max(startWi, wordGlobal - 1);
          return `<span class="kw-pill" data-kw-start="${startWi}" data-kw-end="${endWi}" data-word="${escapeHtml(resolveHighlightLookupKey(seg))}">${inner}</span>`;
        }
        return wrapWords(seg.text, false);
      })
      .join('');
  }

  // ===== Granular DOM updaters (ZERO full-page root.innerHTML rebuilds after mountShell) =====

  const PLAY_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style="display:block;margin-left:2px;"><path d="M7.5 5.2v13.6L19 12 7.5 5.2z"/></svg>';
  const PAUSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style="display:block;"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>';

  function syncPlayStateUI() {
    const stage = document.getElementById('media-stage');
    if (stage) stage.classList.toggle('playing', isPlaying);

    const iconSvg = isPlaying ? PAUSE_SVG : PLAY_SVG;

    const stagePlayBtn = document.getElementById('stage-play-btn');
    if (stagePlayBtn) {
      stagePlayBtn.innerHTML = iconSvg;
      stagePlayBtn.title = isPlaying ? '暂停' : '播放';
    }

    const ctlPlay = document.getElementById('ctl-play');
    if (ctlPlay) {
      ctlPlay.innerHTML = `<span class="dock-circle">${iconSvg}</span><span>${isPlaying ? '暂停' : '播放'}</span>`;
    }

    const shPlay = document.getElementById('sh-play-video');
    if (shPlay) {
      shPlay.innerHTML = `<span class="shadow-circle-icon">${iconSvg}</span>`;
    }

    const ttMpPlay = document.getElementById('tt-mp-play');
    if (ttMpPlay) {
      ttMpPlay.textContent = isPlaying ? '暂停' : '播放';
    }

    const playCircleIco = document.getElementById('clean-play-ico');
    const playMainLbl = document.getElementById('clean-play-lbl');
    if (playCircleIco) playCircleIco.innerHTML = iconSvg;
    if (playMainLbl) playMainLbl.textContent = isPlaying ? '暂停' : '播放';
  }

  function syncChromeUI() {
    const s = store.state;
    const isLearned = !!s.learnedEpisodes[episode.id];
    const isFav = !!s.favoriteEpisodes[episode.id];

    const topNavSlot = document.getElementById('top-nav-slot');
    if (topNavSlot) {
      topNavSlot.innerHTML = showTopNav
        ? `<div class="practice-mini-header">
             <div style="display:flex;align-items:center;gap:12px;">
               <a href="#/universe" class="brand-lockup" style="gap:8px;">
                 <img src="./assets/icon-192.png" style="width:26px;height:26px;border-radius:50%;" alt="JM" />
                 <strong style="font-family:var(--font-serif);">刚认识不久 Just met</strong>
               </a>
               <span style="color:var(--muted);">/</span>
               <a href="#/library" style="color:var(--accent);font-weight:600;">返回英语自习室</a>
             </div>
             <div style="display:flex;align-items:center;gap:10px;">
               <a href="https://cn.justmetquiz.com" target="_blank" rel="noopener" class="pill">💌 恋综模拟器 ↗</a>
               <button class="btn btn-outline" id="btn-hide-top" style="padding:4px 12px;font-size:12px;">收起顶栏</button>
             </div>
           </div>`
        : '';
      document.getElementById('btn-hide-top')?.addEventListener('click', () => {
        showTopNav = false;
        syncChromeUI();
      });
    }

    const toggleTopBtn = document.getElementById('toggle-top-nav');
    if (toggleTopBtn) toggleTopBtn.textContent = showTopNav ? '▲ 收起导航' : '▼ 导航 / 返回英语自习室';

    const railLearned = document.getElementById('rail-learned');
    if (railLearned) {
      railLearned.classList.toggle('active', isLearned);
      railLearned.innerHTML = `<span class="rail-icon">${isLearned ? '✓' : '+'}</span><span>${isLearned ? '已学完' : '标记已学'}</span>`;
    }
    const railVocabBadge = document.getElementById('rail-vocab-badge');
    if (railVocabBadge) railVocabBadge.textContent = String(s.vocabBook.length);

    // Sync top overlay & bottom 4-entry bar + 7-key player dock
    const topStudied = document.getElementById('top-studied-btn');
    if (topStudied) topStudied.classList.toggle('is-done', isLearned);
    const topFav = document.getElementById('top-fav-btn');
    if (topFav) topFav.textContent = isFav ? '★' : '☆';

    const botStudied = document.getElementById('bot-studied-btn');
    const botStudiedLbl = document.getElementById('bot-studied-lbl');
    if (botStudied) botStudied.classList.toggle('is-done', isLearned);
    if (botStudiedLbl) botStudiedLbl.textContent = isLearned ? '✓ 已学习' : '已学习';

    const botVocabCount = document.getElementById('bot-vocab-count');
    if (botVocabCount) botVocabCount.textContent = String(s.vocabBook.length);

    const speedTxt = `${s.playbackRate.toFixed(1)}x`;
    const cSpdIco = document.getElementById('clean-speed-ico');
    const cSpdMini = document.getElementById('clean-speed-mini');
    if (cSpdIco) cSpdIco.textContent = speedTxt;
    if (cSpdMini) cSpdMini.textContent = speedTxt;

    document.getElementById('clean-blind-btn')?.classList.toggle('is-on', !!s.blindListening);
    document.getElementById('clean-ab-btn')?.classList.toggle('is-on', !!abRange);
    document.getElementById('tool-ipa-btn')?.classList.toggle('is-on', !!s.showIpa);
    document.getElementById('tool-autocont-btn')?.classList.toggle('is-on', !!s.autoContinue);
    document.getElementById('tool-audioonly-btn')?.classList.toggle('is-on', !!s.audioOnly);
    document.getElementById('tool-font-btn')?.classList.toggle('is-on', s.fontSize >= 20);
    document.getElementById('tool-subpos-btn')?.classList.toggle('is-on', !!s.inVideoSubtitle);
    document.getElementById('tool-night-btn')?.classList.toggle('is-on', store.getTheme().dark);
    const nightBtn = document.getElementById('tool-night-btn');
    if (nightBtn) nightBtn.textContent = store.getTheme().dark ? '夜间' : '日间';

    const ttMpSpeed = document.getElementById('tt-mp-speed');
    if (ttMpSpeed) ttMpSpeed.textContent = `${s.playbackRate}x`;
    document.getElementById('tt-mp-shadow')?.classList.toggle('primary', mode === 'shadow');
    document.getElementById('tt-mp-cloze')?.classList.toggle('primary', mode === 'cloze');
    document.getElementById('tt-mp-dict')?.classList.toggle('primary', mode === 'dictation');

    const epLearned = document.getElementById('ep-mark-learned');
    if (epLearned) {
      epLearned.classList.toggle('active', isLearned);
      epLearned.textContent = isLearned ? '✓' : '+';
    }
    const epFav = document.getElementById('ep-fav-btn');
    if (epFav) {
      epFav.classList.toggle('active', isFav);
      epFav.textContent = isFav ? '★' : '☆';
    }

    const stage = document.getElementById('media-stage');
    if (stage) {
      stage.classList.toggle('playing', isPlaying);
      stage.classList.toggle('pip-mode', pipMode);
      stage.classList.toggle('has-video', hasRealMedia && episode.mediaKind !== 'audio' && !s.audioOnly);
      stage.classList.toggle('audio-only', !!s.audioOnly);
      stage.style.background = s.audioOnly ? 'linear-gradient(135deg,#2B1F1B,#4E372F)' : episode.coverGradient;
    }

    const stageScenePill = document.getElementById('stage-scene-pill');
    if (stageScenePill) {
      stageScenePill.textContent = s.audioOnly ? '🎧 纯音频精听模式' : episode.sceneBadge;
    }

    // Mode tabs
    root.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.mode === mode);
      if (tab.dataset.mode === 'bilingual') {
        tab.textContent = `⇄ ${langDisplay === 'both' ? '双语' : langDisplay === 'en' ? 'EN' : 'ZH'}`;
      }
    });

    // Subtitle panel blind overlay
    const panelBlind = document.getElementById('panel-blind-overlay');
    if (panelBlind) panelBlind.style.display = s.blindListening ? '' : 'none';

    // Dock buttons
    document.getElementById('ctl-pip')?.classList.toggle('active', pipMode);
    document.getElementById('ctl-subpos')?.classList.toggle('active', !!s.inVideoSubtitle);
    document.getElementById('ctl-ab')?.classList.toggle('active', !!abRange);
    document.getElementById('ctl-blind')?.classList.toggle('active', !!s.blindListening);
    document.getElementById('ctl-ipa')?.classList.toggle('active', !!s.showIpa);
    document.getElementById('ctl-screenvocab')?.classList.toggle('active', !!s.screenVocab);

    const ctlSpeed = document.getElementById('ctl-speed');
    if (ctlSpeed) ctlSpeed.innerHTML = `<span class="dock-circle">${s.playbackRate}x</span><span>倍速</span>`;
    const speedLabel = document.getElementById('scrubber-speed');
    if (speedLabel) speedLabel.textContent = `${s.playbackRate.toFixed(1)}x`;

    const ctlLoop = document.getElementById('ctl-loop');
    if (ctlLoop) {
      ctlLoop.classList.toggle('active', s.loopCount !== 1 || !!s.audioOnly);
      ctlLoop.innerHTML = `<span class="dock-circle">${s.loopCount === 0 ? '∞' : s.loopCount + 'x'}</span><span>循环</span>`;
    }

    const ctlAuto = document.getElementById('ctl-autocont');
    if (ctlAuto) {
      ctlAuto.classList.toggle('active', !!s.autoContinue);
      ctlAuto.innerHTML = `<span class="dock-circle">${s.autoContinue ? '▶' : '⏸'}</span><span>${s.autoContinue ? '连播' : '句停'}</span>`;
    }

    syncAudioRate();
    syncPlayStateUI();
  }

  function renderCurrentSentenceAreas() {
    const s = store.state;
    const curSent = episode.sentences[currentIdx];
    if (!curSent) return;

    const metaPill = document.getElementById('stage-meta-pill');
    if (metaPill) metaPill.textContent = `${curSent.speaker} · #${curSent.id}/${episode.sentences.length}`;

    const vocabSlot = document.getElementById('stage-vocab-slot');
    if (vocabSlot) {
      const kws = curSent.highlights || [];
      const isSpotlightWorthy = (kw, curated) => {
        if (!curated || (!curated.formula && !curated.meaning)) return false;
        if (curated.spotlight === true) return true;
        if (curated.spotlight === false) return false;
        const words = String(kw.text || '').trim().split(/\s+/).filter(Boolean);
        // 1) 地道短语 / 固定句型（2 词及以上且含结构公式）
        if (words.length >= 2 && /[+…=]|\.\.\./.test(curated.formula || '')) return true;
        // 2) 容易理解错的特殊语境 / 文化特指 / 俚语用法点拨
        if (/不是|特指|这里指|站姿|俚语|双关|反语|用法|结构|固定搭配/.test(curated.meaning || '')) return true;
        return false;
      };
      // 盲听 / 挖空 / 听写模式下完全隐藏；普通模式下仅对有结构公式或特殊用法点拨的特定句子展示，其余句子不强上解析条
      if (!s.blindListening && (mode === 'bilingual' || mode === 'shadow') && kws.length > 0) {
        let matchedKw = null;
        let curated = null;
        for (let i = 0; i < kws.length; i++) {
          const kw = kws[i];
          const hit =
            kw.analysis ||
            VOCAB_ANALYSIS_SIDECAR[episode.id]?.[String(kw.text || '').toLowerCase()] ||
            VOCAB_ANALYSIS_SIDECAR[episode.id]?.[String(kw.key || '').toLowerCase()] ||
            null;
          if (isSpotlightWorthy(kw, hit)) {
            matchedKw = kw;
            curated = hit;
            break;
          }
        }
        if (matchedKw && curated) {
          const lookupKey = resolveHighlightLookupKey(matchedKw);
          vocabSlot.innerHTML = `
            <button type="button" class="below-vocab-card jelly" data-word="${escapeHtml(lookupKey)}">
              <span class="below-vocab-pill">💡 ${escapeHtml(matchedKw.text)}</span>
              <span class="below-vocab-desc">
                ${curated.formula ? `<strong>${escapeHtml(curated.formula)}</strong>` : ''}
                ${curated.formula && curated.meaning ? ' · ' : ''}
                ${curated.meaning ? escapeHtml(curated.meaning) : ''}
              </span>
            </button>
          `;
        } else {
          vocabSlot.innerHTML = '';
        }
      } else {
        vocabSlot.innerHTML = '';
      }
    }

    const overlaySlot = document.getElementById('stage-overlay-sub-slot');
    if (overlaySlot) {
      overlaySlot.innerHTML =
        s.inVideoSubtitle && !s.blindListening
          ? `<div class="video-overlay-sub">
               ${langDisplay !== 'zh' ? `<div class="en">${escapeHtml(curSent.en)}</div>` : ''}
               ${langDisplay !== 'en' ? `<div class="zh">${escapeHtml(curSent.zh)}</div>` : ''}
             </div>`
          : '';
    }

    const curCardSlot = document.getElementById('current-sentence-slot');
    if (curCardSlot) {
      curCardSlot.innerHTML =
        !s.inVideoSubtitle && mode !== 'shadow'
          ? `<div class="current-sentence-card">
               ${s.blindListening ? `<div class="blind-overlay"><span class="blind-pill">${jmIco('eyeOff', 14)} 盲听中</span></div>` : ''}
               <div>
                 ${s.showIpa && mode === 'bilingual' && langDisplay !== 'zh' ? `<div class="sentence-ipa">${escapeHtml(curSent.ipa)}</div>` : ''}
                 ${
                   !(mode === 'bilingual' && langDisplay === 'zh')
                     ? `<div class="sentence-en" style="font-size:${s.fontSize + 2}px;">
                          ${renderInteractiveSentence(curSent, mode === 'cloze' ? 'cloze' : mode === 'dictation' ? 'dictation-preview' : 'bilingual')}
                        </div>`
                     : ''
                 }
                 ${
                   mode === 'bilingual' && langDisplay !== 'en'
                     ? `<div class="sentence-zh" style="font-size:${langDisplay === 'zh' ? s.fontSize + 1 : Math.max(13, s.fontSize - 2)}px;color:${langDisplay === 'zh' ? 'var(--text)' : 'var(--muted)'};font-weight:${langDisplay === 'zh' ? '600' : '400'};margin-top:${langDisplay === 'zh' ? '0' : '10px'};">${escapeHtml(curSent.zh || '（本句暂无中文翻译）')}</div>`
                     : ''
                 }
               </div>
               <div class="current-sentence-footer">
                 <span class="pill">当前句</span>
                 <span>#${curSent.id}</span>
                 <span>${formatTime(curSent.start)} - ${formatTime(curSent.end)}</span>
                 ${abRange ? `<span class="pill">AB 复读: #${abRange.startIdx + 1}–#${abRange.endIdx + 1}</span>` : ''}
               </div>
             </div>`
          : '';
    }

    const scrubber = document.getElementById('dock-scrubber');
    if (scrubber) scrubber.value = String(currentIdx);
    const scrubberTime = document.getElementById('scrubber-time');
    if (scrubberTime) scrubberTime.textContent = `${formatTime(curSent.start)} / ${episode.durationLabel}`;

    if (mode === 'shadow') {
      renderShadowFocus();
    }
  }

  function renderShadowFocus() {
    const body = document.getElementById('subtitle-panel-body');
    if (!body) return;
    const s = store.state;
    const curSent = episode.sentences[currentIdx];
    const curRecKey = `${episode.id}:${curSent.id}`;
    const hasCurRec = !!speechEngine.recordings[curRecKey];
    const curEval = s.evalScores[curRecKey];

    body.innerHTML = `
      <div class="shadow-focus-box">
        <div class="shadow-card">
          <div style="width:100%;">
            ${s.showIpa ? `<div class="sentence-ipa">${escapeHtml(curSent.ipa)}</div>` : ''}
            <div class="sentence-en" style="font-size:${s.fontSize + 4}px;line-height:1.55;">
              ${renderInteractiveSentence(curSent, 'bilingual')}
            </div>
            <div class="sentence-zh" style="margin-top:10px;font-size:${Math.max(14, s.fontSize - 2)}px;">${escapeHtml(curSent.zh)}</div>
          </div>

          <div class="shadow-controls">
            <button class="shadow-circle-btn" id="sh-prev" title="上一句"><span class="shadow-circle-icon">‹</span></button>
            <button class="shadow-circle-btn soft-fill" id="sh-play-video" title="播放视频片段"><span class="shadow-circle-icon">${isPlaying ? '⏸' : '▶'}</span></button>
            <button class="shadow-circle-btn highlight" id="sh-play-orig" title="播放原音"><span class="shadow-circle-icon">${jmIco('wave', 18)}</span></button>
            <button class="shadow-circle-btn ${recordingSentenceId === curSent.id ? 'recording' : ''}" id="sh-record" title="${recordingSentenceId === curSent.id ? '停止录音' : '开始录音'}">
              <span class="shadow-circle-icon">${recordingSentenceId === curSent.id ? jmIco('stop', 16) : jmIco('mic', 18)}</span>
            </button>
            <button class="shadow-circle-btn" id="sh-play-rec" title="播放我的录音" ${hasCurRec ? '' : 'style="opacity:0.42;"'}><span class="shadow-circle-icon">${jmIco('headphones', 18)}</span></button>
            <button class="shadow-circle-btn" id="sh-next" title="下一句"><span class="shadow-circle-icon">›</span></button>
            <button class="shadow-circle-btn" id="sh-eval" title="AI 口语评分（待上线）"><span class="shadow-circle-icon">${jmIco('ai', 18)}</span></button>
          </div>

          <span class="pill" style="background:var(--card);border:1px solid var(--border);color:var(--muted);font-weight:500;">
            #${curSent.id} · ${formatTime(curSent.start)} - ${formatTime(curSent.end)} · ${(curSent.end - curSent.start).toFixed(1)}s
          </span>
        </div>
      </div>
    `;

    document.getElementById('sh-prev')?.addEventListener('click', () => setActiveIndex(Math.max(0, currentIdx - 1), true));
    document.getElementById('sh-next')?.addEventListener('click', () => setActiveIndex(Math.min(episode.sentences.length - 1, currentIdx + 1), true));
    document.getElementById('sh-play-video')?.addEventListener('click', () => togglePlay());
    document.getElementById('sh-play-orig')?.addEventListener('click', () => playSentenceAt(currentIdx, true, false));
    document.getElementById('sh-record')?.addEventListener('click', () => handleRecordToggle(currentIdx));
    document.getElementById('sh-play-rec')?.addEventListener('click', () => {
      const ok = speechEngine.playRecording(`${episode.id}:${episode.sentences[currentIdx].id}`);
      if (!ok) showToast('请先点击「开始录音」录制你的跟读音频');
    });
    document.getElementById('sh-eval')?.addEventListener('click', () => showToast('AI 口语评分功能待上线，敬请期待'));
  }

  function renderSubtitleList(forceRebuild = false) {
    const body = document.getElementById('subtitle-panel-body');
    if (!body) return;
    if (mode === 'shadow') {
      lastListSignature = 'shadow';
      renderShadowFocus();
      return;
    }

    const s = store.state;
    const sig = `${mode}|${langDisplay}|${s.fontSize}|${s.showIpa}|${recordingSentenceId}|${revealedCloze.size}|${dictationReveal.size}`;
    if (!forceRebuild && sig === lastListSignature && body.querySelector('.subtitle-list')) {
      return;
    }
    lastListSignature = sig;

    const prevScrollTop = body.querySelector('.subtitle-list')?.scrollTop || 0;

    body.innerHTML = `
      <div class="subtitle-list" id="subtitle-list">
        ${episode.sentences
          .map((sent, idx) => {
            const recKey = `${episode.id}:${sent.id}`;
            const isStarred = !!s.starredSentences[recKey];
            const hasRec = !!speechEngine.recordings[recKey];
            const evalRes = s.evalScores[recKey];
            const isRecThis = recordingSentenceId === sent.id;
            return `
              <article class="sentence-card ${idx === currentIdx ? 'active' : ''}" data-idx="${idx}">
                ${s.showIpa && !(mode === 'bilingual' && langDisplay === 'zh') ? `<div class="sentence-ipa">${escapeHtml(sent.ipa)}</div>` : ''}
                ${
                  !(mode === 'bilingual' && langDisplay === 'zh')
                    ? `<div class="sentence-en" style="font-size:${s.fontSize}px;">
                         ${renderInteractiveSentence(sent, mode)}
                       </div>`
                    : ''
                }
                ${
                  mode === 'bilingual' && langDisplay !== 'en'
                    ? `<div class="sentence-zh" style="${langDisplay === 'zh' ? `font-size:${s.fontSize}px;color:var(--text);font-weight:600;` : ''}">${escapeHtml(sent.zh || (langDisplay === 'zh' ? '（本句暂无中文翻译）' : ''))}</div>`
                    : ''
                }
                ${
                  mode === 'dictation' && dictationReveal.has(sent.id)
                    ? `<div class="dictation-answer-box" style="font-size:${Math.max(14, s.fontSize - 1)}px;">${escapeHtml(sent.en || '')}</div>`
                    : ''
                }
                <div class="sentence-card-footer">
                  <span>#${sent.id} &nbsp; ${formatTime(sent.start)} - ${formatTime(sent.end)}</span>
                  <div class="sentence-actions">
                    ${
                      mode === 'dictation'
                        ? `<button class="sent-act-btn reveal-dict-btn ${dictationReveal.has(sent.id) ? 'active' : ''}" data-sent-id="${sent.id}" title="${dictationReveal.has(sent.id) ? '隐藏答案' : '查看答案'}" aria-label="${dictationReveal.has(sent.id) ? '隐藏答案' : '查看答案'}"><svg width="14.5" height="14.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.3" fill="currentColor"/></svg></button>`
                        : ''
                    }
                    <button class="sent-act-btn ${isStarred ? 'active' : ''}" data-act="star" data-idx="${idx}" title="收藏字幕" aria-label="收藏字幕">${
                      isStarred
                        ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.55 5.18 5.72.83-4.13 4.03.98 5.69L12 16.54l-5.12 2.69.98-5.69-4.13-4.03 5.72-.83L12 3.5z"/></svg>`
                        : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.55 5.18 5.72.83-4.13 4.03.98 5.69L12 16.54l-5.12 2.69.98-5.69-4.13-4.03 5.72-.83L12 3.5z"/></svg>`
                    }</button>
                    <button class="sent-act-btn" data-act="copy" data-idx="${idx}" title="复制字幕" aria-label="复制字幕"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="10.5" height="10.5" rx="2.5" fill="currentColor" fill-opacity="0.18"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/></svg></button>
                    <button class="sent-act-btn ${isRecThis ? 'recording' : ''}" data-act="record" data-idx="${idx}" title="${isRecThis ? '停止录音' : '开始录音'}" aria-label="${isRecThis ? '停止录音' : '开始录音'}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><line x1="12" y1="18" x2="12" y2="21"/></svg></button>
                    <button class="sent-act-btn" data-act="playrec" data-idx="${idx}" title="播放我的录音" aria-label="播放我的录音" ${hasRec ? '' : 'style="opacity:0.38;"'}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 13V12a7.5 7.5 0 0 1 15 0v1"/><rect x="3.5" y="13" width="3.5" height="6" rx="1.75" fill="currentColor"/><rect x="17" y="13" width="3.5" height="6" rx="1.75" fill="currentColor"/></svg></button>
                    <button class="sent-act-btn sent-act-ai" data-act="eval" data-idx="${idx}" title="发音评测" aria-label="发音评测">
                      <span class="ai-ico-txt">AI</span><span class="score-mini-badge">${evalRes ? evalRes.overall : 0}</span>
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    const listEl = document.getElementById('subtitle-list');
    if (listEl) {
      listEl.scrollTop = prevScrollTop;
      const pauseAutoFollow = () => {
        userManualScrollUntil = Date.now() + 2500;
      };
      listEl.addEventListener('wheel', pauseAutoFollow, { passive: true });
      listEl.addEventListener('touchmove', pauseAutoFollow, { passive: true });
      listEl.addEventListener('scroll', () => {
        if (!isProgrammaticScroll) {
          userManualScrollUntil = Date.now() + 2500;
        }
      }, { passive: true });

      // 听写词输入框事件
      listEl.querySelectorAll('.dictation-input').forEach((inp) => {
        inp.addEventListener('click', (e) => e.stopPropagation());
        inp.addEventListener('focus', () => {
          const shell = root.querySelector('.practice-shell');
          if (window.innerWidth <= 768 && shell) shell.classList.add('keyboard-open');
          setTimeout(() => inp.scrollIntoView({ behavior: 'smooth', block: 'center' }), 220);
        });
        inp.addEventListener('blur', () => {
          setTimeout(() => {
            const active = document.activeElement;
            if (!active || !active.classList.contains('dictation-input')) {
              root.querySelector('.practice-shell')?.classList.remove('keyboard-open');
            }
          }, 120);
        });
        inp.addEventListener('input', (e) => {
          dictationAnswers[inp.dataset.dict] = e.target.value;
          const match = e.target.value.trim().toLowerCase() === inp.dataset.ans.toLowerCase();
          inp.classList.toggle('correct', match);
          inp.classList.toggle('wrong', e.target.value.length > 0 && !match);

          if (match) {
            const allInputs = Array.from(listEl.querySelectorAll('.dictation-input'));
            const pos = allInputs.indexOf(inp);
            const nextInp = pos >= 0 ? allInputs[pos + 1] : null;
            if (nextInp) {
              const curCard = inp.closest('.sentence-card');
              const nextCard = nextInp.closest('.sentence-card');
              if (nextCard && curCard && nextCard !== curCard) {
                const nextIdx = Number(nextCard.dataset.idx);
                if (!Number.isNaN(nextIdx)) {
                  playSentenceAt(nextIdx, true, false);
                }
              }
              nextInp.focus();
              nextInp.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        });
      });
    }
  }

  function refreshUI(rebuildList = false) {
    syncChromeUI();
    renderCurrentSentenceAreas();
    if (rebuildList || mode === 'shadow') {
      renderSubtitleList(true);
    }
  }

  function handleRecordToggle(idx) {
    const sent = episode.sentences[idx];
    const recKey = `${episode.id}:${sent.id}`;
    if (recordingSentenceId === sent.id) {
      speechEngine.stopRecording();
      recordingSentenceId = null;
      refreshUI(true);
      return;
    }
    stopPlayback();
    recordingSentenceId = sent.id;
    refreshUI(true);
    showToast('开始录音，请跟读当前英文句子...');
    speechEngine.startRecording(
      recKey,
      sent.en,
      (rec) => {
        recordingSentenceId = null;
        store.saveEvalScore(episode.id, sent.id, rec.evalResult);
        // F2: 完成一句跟读录音计为有效学习打卡
        store.recordStudyDate();
        showToast(`录音完成！AI 发音综合得分：${rec.evalResult.overall} 分`);
        refreshUI(true);
      },
      () => {
        recordingSentenceId = null;
        const fallbackEval = speechEngine.evaluatePronunciation(sent.en, '');
        store.saveEvalScore(episode.id, sent.id, fallbackEval);
        showToast('未检测到麦克风权限，已生成示例发音评测供预览');
        refreshUI(true);
      }
    );
  }

  function mountShell() {
    const s = store.state;
    const curSent = episode.sentences[currentIdx];

    const epNumRaw = String(episode.number || '').replace(/^EP\s*/i, '');
    const epNumLabel = /^\d+$/.test(epNumRaw) ? `第 ${Number(epNumRaw)} / ${library.totalPlanned || 300} 期` : episode.number;

    root.innerHTML = `
      <div class="study-loading-veil" id="study-loading-veil" aria-live="polite">
        <div class="slv-card">
          <img class="slv-darcy" src="./assets/hosts/darcy_loading.webp" alt="Darcy" />
          <div class="slv-title">自习室正在开启</div>
          <div class="slv-bar"><span></span></div>
        </div>
      </div>
      <div class="practice-shell tt-clean-practice">
        <div id="top-nav-slot"></div>
        <header class="tt-mobile-titlebar" id="mobile-titlebar">
          <button class="tt-mtb-avatar-btn jelly" id="mtb-home-btn" title="返回课程库" aria-label="返回课程库">
            <img src="./assets/icon-192.png" alt="Justmet" />
          </button>
          <div class="tt-mtb-center">
            <div class="tt-mtb-title">${escapeHtml(episode.title || '')}</div>
            <div class="tt-mtb-site mono">talktalk.justmetquiz.com</div>
          </div>
          <button class="tt-mtb-btn jelly" id="mtb-catalog-btn" title="课程目录" aria-label="课程目录">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/><circle cx="5" cy="12" r="1.2"/></svg>
          </button>
        </header>

        <div class="practice-body tt-clean-practice-body">
          <!-- 中左媒体区 -->
          <section class="media-column tt-clean-video-col">
            <div class="media-stage tt-clean-video-box" id="media-stage" style="background:${episode.coverGradient};">
              ${hasRealMedia ? `<div class="media-mount-slot" id="media-mount"></div>` : ''}
              <div class="jm-video-watermark" aria-hidden="true">JustMet</div>
              <div class="video-top-overlay">
                <div class="overlay-btn-group">
                  <button class="glass-circle jelly" id="top-back-btn" title="返回课程库">✕</button>
                  <button class="glass-circle jelly" id="top-catalog-btn" title="课程目录">⊞</button>
                </div>
                <span class="ep-overlay-title">${escapeHtml(epNumLabel)}</span>
                <div class="overlay-btn-group">
                  <button class="glass-circle jelly" id="top-studied-btn" title="标记已学习">✓</button>
                  <button class="glass-circle jelly" id="top-fav-btn" title="收藏本集">☆</button>
                </div>
              </div>

              <div class="stage-center">
                <button class="stage-play-btn jelly" id="stage-play-btn" title="播放">▶</button>
                <div class="waveform-bars">
                  <span></span><span></span><span></span><span></span><span></span><span></span>
                </div>
              </div>

              <div id="stage-overlay-sub-slot"></div>
            </div>

            <div id="stage-vocab-slot" class="below-vocab-slot"></div>
            <div id="current-sentence-slot" class="tt-desktop-cur-sent"></div>
          </section>

          <!-- 右侧动态字幕面板（紧贴视频下方模式条 + 字幕列表） -->
          <section class="subtitle-panel tt-clean-subtitle-col">
            <div class="subtitle-panel-header mode-strip">
              <div class="mode-tabs">
                <button class="mode-tab jelly active" data-mode="bilingual" title="再次点击切换：双语 / EN / ZH">⇄ 双语</button>
                <button class="mode-tab jelly" data-mode="shadow">跟读</button>
                <button class="mode-tab jelly" data-mode="cloze">挖空</button>
                <button class="mode-tab jelly" data-mode="dictation">⇄ 听写词</button>
              </div>
            </div>

            <div class="blind-overlay" id="panel-blind-overlay" style="display:none;"><span class="blind-pill">${jmIco('eyeOff', 14)} 盲听中</span></div>
            <div id="subtitle-panel-body" style="display:flex;flex-direction:column;flex:1;min-height:0;"></div>
          </section>
        </div>

        <!-- 播放控制栏（位于底部四入口上方：进度条 + 7 键位 + 「更多」完整工具抽屉） -->
        <div class="tt-clean-player-dock">
          <div class="more-tools-drawer" id="more-tools-drawer">
            <button class="tool-chip-btn jelly is-on" id="tool-autocont-btn">${jmIco('skip', 13)} 自动连播</button>
            <button class="tool-chip-btn jelly" id="tool-audioonly-btn">${jmIco('headphones', 13)} 纯音频</button>
            <button class="tool-chip-btn jelly" id="tool-loop-btn">${jmIco('repeat', 13)} 单句循环</button>
            <button class="tool-chip-btn jelly" id="tool-pdf-btn">${jmIco('doc', 13)} PDF 讲义</button>
          </div>

          <div class="tt-progress-row">
            <span class="tt-progress-time mono" id="clean-prog-time">${formatTime(curSent.start)} / ${episode.durationLabel}</span>
            <div class="tt-progress-track" id="clean-prog-track" title="点击跳转到对应位置">
              <div class="tt-progress-fill" id="clean-prog-fill">
                <span class="tt-progress-thumb"></span>
              </div>
            </div>
            <span class="tt-speed-mini mono" id="clean-speed-mini">${s.playbackRate.toFixed(1)}x</span>
          </div>

          <div class="player-controls-row">
            <button class="p-ctrl-btn jelly" id="clean-speed-btn">
              <span class="p-ico mono" id="clean-speed-ico">${s.playbackRate.toFixed(1)}x</span>
              <span class="p-lbl">倍速</span>
            </button>
            <button class="p-ctrl-btn jelly" id="clean-blind-btn">
              <span class="p-ico">${jmIco('eye', 18)}</span>
              <span class="p-lbl">盲听</span>
            </button>
            <button class="p-ctrl-btn jelly" id="clean-prev-btn">
              <span class="p-ico">←</span>
              <span class="p-lbl">上句</span>
            </button>
            <button class="p-play-main jelly" id="clean-play-btn">
              <span class="p-play-circle" id="clean-play-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style="display:block;margin-left:2px;"><path d="M7.5 5.2v13.6L19 12 7.5 5.2z"/></svg></span>
              <span class="p-lbl" id="clean-play-lbl">播放</span>
            </button>
            <button class="p-ctrl-btn jelly" id="clean-next-btn">
              <span class="p-ico">→</span>
              <span class="p-lbl">下句</span>
            </button>
            <button class="p-ctrl-btn jelly" id="clean-ab-btn">
              <span class="p-ico mono">AB</span>
              <span class="p-lbl">复读</span>
            </button>
            <button class="p-ctrl-btn jelly" id="clean-more-btn">
              <span class="p-ico">···</span>
              <span class="p-lbl">更多</span>
            </button>
          </div>
        </div>

        <!-- 最底部固定 4 入口（点击区 >= 44x44） -->
        <nav class="practice-bottom-bar" aria-label="练习页底部工具">
          <button class="bottom-entry jelly" id="bot-keywords-btn">
            <span>重点词</span>
            <span class="bottom-badge mono">${allEpisodeKeywords.length}</span>
          </button>
          <button class="bottom-entry jelly" id="bot-studied-btn">
            <span id="bot-studied-lbl">已学习</span>
          </button>
          <button class="bottom-entry jelly" id="bot-vocab-btn">
            <span>生词本</span>
            <span class="bottom-badge mono" id="bot-vocab-count">${s.vocabBook.length}</span>
          </button>
          <button class="bottom-entry jelly" id="bot-catalog-btn">
            <span>目录</span>
          </button>
        </nav>
      </div>
    `;

    // Mount persistent video/audio nodes ONCE — they stay attached for the entire episode lifetime
    if (mediaEl) {
      const mount = document.getElementById('media-mount');
      if (mount) {
        mount.appendChild(mediaEl);
        if (companionAudioEl) mount.appendChild(companionAudioEl);
      }
    }

    bindShellEvents();
    refreshUI(true);
  }

  function bindShellEvents() {
    document.getElementById('mtb-home-btn')?.addEventListener('click', () => {
      document.getElementById('top-back-btn')?.click();
    });
    document.getElementById('mtb-catalog-btn')?.addEventListener('click', () => {
      document.getElementById('top-catalog-btn')?.click();
    });
    document.getElementById('toggle-top-nav')?.addEventListener('click', () => {
      showTopNav = !showTopNav;
      syncChromeUI();
    });

    // Top video overlay & bottom 4-entry bar
    const goBackToLibrary = () => {
      stopPlayback();
      navigate('#/library');
    };
    const openKw = () => openKeywordsModal(allEpisodeKeywords, episode, episode.sentences[currentIdx], (sentIdx) => {
      closeModal();
      playSentenceAt(sentIdx, true, true);
    }, () => syncChromeUI());
    const toggleLearned = () => {
      const done = store.toggleLearnedEpisode(episode.id);
      showToast(done ? '已标记本集为已学完 🎉' : '已取消已学标记');
      syncChromeUI();
    };
    const toggleFav = () => {
      const f = store.toggleFavoriteEpisode(episode.id);
      showToast(f ? '已收藏本集' : '已取消收藏');
      syncChromeUI();
    };
    const openVb = () => openVocabModal(() => syncChromeUI());
    const openCat = () => openCatalogDrawer(library, episode.id, (nextEpId) => {
      stopPlayback();
      navigate(`#/episode/${nextEpId}`);
    });

    document.getElementById('top-back-btn')?.addEventListener('click', goBackToLibrary);
    document.getElementById('top-catalog-btn')?.addEventListener('click', openCat);
    document.getElementById('top-studied-btn')?.addEventListener('click', toggleLearned);
    document.getElementById('top-fav-btn')?.addEventListener('click', toggleFav);

    document.getElementById('bot-keywords-btn')?.addEventListener('click', openKw);
    document.getElementById('bot-studied-btn')?.addEventListener('click', toggleLearned);
    document.getElementById('bot-vocab-btn')?.addEventListener('click', openVb);
    document.getElementById('bot-catalog-btn')?.addEventListener('click', openCat);

    // 7-key player dock + clickable progress bar + expandable More tools drawer
    document.getElementById('clean-play-btn')?.addEventListener('click', togglePlay);
    document.getElementById('clean-prev-btn')?.addEventListener('click', () => playSentenceAt(Math.max(0, currentIdx - 1), true, true));
    document.getElementById('clean-next-btn')?.addEventListener('click', () => playSentenceAt(Math.min(episode.sentences.length - 1, currentIdx + 1), true, true));

    document.getElementById('clean-prog-track')?.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const targetIdx = Math.min(episode.sentences.length - 1, Math.floor(ratio * episode.sentences.length));
      if (isPlaying) playSentenceAt(targetIdx, true, true);
      else setActiveIndex(targetIdx, true);
    });

    const speedPresets = [0.75, 1.0, 1.25, 1.5];
    document.getElementById('clean-speed-btn')?.addEventListener('click', () => {
      const cur = store.state.playbackRate;
      const next = speedPresets[(speedPresets.findIndex((x) => Math.abs(x - cur) < 0.05) + 1) % speedPresets.length];
      store.set({ playbackRate: next });
      syncChromeUI();
      showToast(`已切换倍速 ${next.toFixed(1)}x`);
    });

    document.getElementById('clean-blind-btn')?.addEventListener('click', () => {
      store.set({ blindListening: !store.state.blindListening });
      showToast(store.state.blindListening ? '已开启盲听模式' : '已关闭盲听模式');
      refreshUI(false);
    });

    document.getElementById('clean-ab-btn')?.addEventListener('click', () => openABLoopModal(episode, abRange, (nextRange) => {
      abRange = nextRange;
      if (abRange) playSentenceAt(abRange.startIdx, true, true);
      else refreshUI(false);
    }));

    document.getElementById('clean-more-btn')?.addEventListener('click', (e) => {
      const drawer = document.getElementById('more-tools-drawer');
      if (!drawer) return;
      drawer.classList.toggle('open');
      e.currentTarget.classList.toggle('is-on', drawer.classList.contains('open'));
    });

    document.getElementById('tool-ipa-btn')?.addEventListener('click', () => {
      store.set({ showIpa: !store.state.showIpa });
      refreshUI(true);
    });
    document.getElementById('tool-autocont-btn')?.addEventListener('click', () => {
      store.set({ autoContinue: !store.state.autoContinue });
      showToast(store.state.autoContinue ? '已开启自动连播' : '已切换为逐句暂停');
      syncChromeUI();
    });
    document.getElementById('tool-audioonly-btn')?.addEventListener('click', () => {
      store.set({ audioOnly: !store.state.audioOnly });
      handleAudioOnlyModeChange();
      refreshUI(false);
      showToast(store.state.audioOnly ? '已开启纯音频模式 🎧' : '已切回视频画面');
    });
    document.getElementById('tool-font-btn')?.addEventListener('click', () => {
      const nextSize = store.state.fontSize >= 20 ? 16 : 20;
      store.set({ fontSize: nextSize });
      refreshUI(true);
    });
    document.getElementById('tool-subpos-btn')?.addEventListener('click', () => {
      store.set({ inVideoSubtitle: !store.state.inVideoSubtitle });
      showToast(store.state.inVideoSubtitle ? '已开启画面内字幕' : '已关闭画面内字幕');
      refreshUI(false);
    });
    document.getElementById('tool-loop-btn')?.addEventListener('click', () => openLoopModal(() => {
      handleAudioOnlyModeChange();
      syncChromeUI();
    }));
    document.getElementById('tool-night-btn')?.addEventListener('click', () => {
      const theme = store.toggleDayNight();
      showToast(theme.dark ? '已切换夜间雪景模式 ❄️' : '已切换日间清爽模式 ☀️');
      syncChromeUI();
    });
    document.getElementById('tool-pdf-btn')?.addEventListener('click', () => openPdfPreviewModal(episode));

    // Play controls
    document.getElementById('stage-play-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlay();
    });
    let overlayHideTimer = null;
    const scheduleOverlayHide = (ms = 2400) => {
      if (overlayHideTimer) clearTimeout(overlayHideTimer);
      overlayHideTimer = setTimeout(() => {
        document.getElementById('media-stage')?.classList.add('overlay-hidden');
      }, ms);
    };
    const revealVideoOverlay = (ms = 3200) => {
      document.getElementById('media-stage')?.classList.remove('overlay-hidden');
      scheduleOverlayHide(ms);
    };
    scheduleOverlayHide(2000);

    document.getElementById('media-stage')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) {
        revealVideoOverlay(3200);
        return;
      }
      const st = document.getElementById('media-stage');
      if (st?.classList.contains('overlay-hidden')) {
        revealVideoOverlay(3200);
        return;
      }
      togglePlay();
      revealVideoOverlay(2800);
    });

    // 高清锁屏封面与媒体元信息（避免 iOS 锁屏回退到 32x32 模糊 favicon）
    try {
      if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
        const coverAbs = episode.coverImage ? new URL(episode.coverImage, window.location.href).href : '';
        const logoAbs = new URL('./assets/jm-icon-256.png', window.location.href).href;
        const artwork = [];
        if (coverAbs) artwork.push({ src: coverAbs, sizes: '640x360', type: 'image/jpeg' });
        artwork.push({ src: logoAbs, sizes: '256x256', type: 'image/png' });
        navigator.mediaSession.metadata = new MediaMetadata({
          title: episode.title || 'Justmet · TalkTalk',
          artist: episode.speaker || 'Justmet · TalkTalk',
          album: 'Justmet · TalkTalk',
          artwork,
        });
      }
    } catch {}

    // 自习室开启转场画面：等待音视频均缓冲就绪（canplay）且至少展示 1.8s，最长兜底 5.5s
    const veilMountedAt = Date.now();
    const dismissStudyLoadingVeil = () => {
      const veil = document.getElementById('study-loading-veil');
      if (!veil || veil.dataset.closed) return;
      veil.dataset.closed = '1';
      veil.classList.add('is-hidden');
      setTimeout(() => { veil.remove(); }, 380);
    };
    const scheduleDismiss = () => {
      const elapsed = Date.now() - veilMountedAt;
      const waitMs = Math.max(0, 1800 - elapsed);
      setTimeout(dismissStudyLoadingVeil, waitMs);
    };
    if (!mediaEl) {
      setTimeout(dismissStudyLoadingVeil, 900);
    } else {
      let vidReady = mediaEl.readyState >= 3;
      let audReady = !companionAudioEl || companionAudioEl.readyState >= 3;
      const checkBothReady = () => {
        if (vidReady && audReady) scheduleDismiss();
      };
      if (!vidReady) {
        mediaEl.addEventListener('canplay', () => { vidReady = true; checkBothReady(); }, { once: true });
        mediaEl.addEventListener('canplaythrough', () => { vidReady = true; checkBothReady(); }, { once: true });
        mediaEl.addEventListener('error', () => { vidReady = true; checkBothReady(); }, { once: true });
      }
      if (!audReady && companionAudioEl) {
        companionAudioEl.addEventListener('canplay', () => { audReady = true; checkBothReady(); }, { once: true });
        companionAudioEl.addEventListener('canplaythrough', () => { audReady = true; checkBothReady(); }, { once: true });
        companionAudioEl.addEventListener('error', () => { audReady = true; checkBothReady(); }, { once: true });
      }
      checkBothReady();
      setTimeout(dismissStudyLoadingVeil, 5500);
    }
    document.getElementById('ctl-play')?.addEventListener('click', togglePlay);
    document.getElementById('tt-mp-back')?.addEventListener('click', () => {
      stopPlayback();
      navigate('#/library');
    });
    document.getElementById('tt-mp-play')?.addEventListener('click', togglePlay);
    document.getElementById('tt-mp-speed')?.addEventListener('click', () => document.getElementById('ctl-speed')?.click());
    document.getElementById('tt-mp-shadow')?.addEventListener('click', () => {
      root.querySelector('.mode-tab[data-mode="shadow"]')?.click();
    });
    document.getElementById('tt-mp-cloze')?.addEventListener('click', () => {
      root.querySelector('.mode-tab[data-mode="cloze"]')?.click();
    });
    document.getElementById('tt-mp-dict')?.addEventListener('click', () => {
      root.querySelector('.mode-tab[data-mode="dictation"]')?.click();
    });

    const openMobileMoreSheet = () => {
      const st = store.state;
      const modalRoot = document.getElementById('modal-root');
      if (!modalRoot) return;
      const langLabel = langDisplay === 'both' ? '双语' : langDisplay === 'en' ? '仅 EN' : '仅 ZH';
      modalRoot.innerHTML = `
        <div class="modal-backdrop" id="tt-more-bg">
          <div class="modal-card tt-more-sheet">
            <div class="modal-header">
              <h3>全部学习工具</h3>
              <button class="icon-circle-sm" id="tt-more-close">✕</button>
            </div>
            <div class="modal-body">
              <div class="tt-more-grid">
                <button class="tt-more-item" data-trig="bilingual"><span>⇄</span><strong>${langLabel}切换</strong></button>
                <button class="tt-more-item" data-trig="ctl-speed"><span>${jmIco('speed', 16)}</span><strong>倍速 (${st.playbackRate}x)</strong></button>
                <button class="tt-more-item" data-trig="ctl-loop"><span>${jmIco('repeat', 16)}</span><strong>循环 (${st.loopCount === 0 ? '∞' : st.loopCount + 'x'})</strong></button>
                <button class="tt-more-item ${st.audioOnly ? 'active' : ''}" data-trig="audioOnly"><span>${jmIco('headphones', 16)}</span><strong>纯音频</strong></button>
                <button class="tt-more-item ${st.blindListening ? 'active' : ''}" data-trig="ctl-blind"><span>${jmIco('eye', 16)}</span><strong>盲听遮罩</strong></button>
                <button class="tt-more-item ${st.showIpa ? 'active' : ''}" data-trig="ctl-ipa"><span style="font-size:11px;font-weight:700;">IPA</span><strong>整句 IPA</strong></button>
                <button class="tt-more-item ${st.autoContinue ? 'active' : ''}" data-trig="ctl-autocont"><span>${jmIco('skip', 16)}</span><strong>${st.autoContinue ? '连播开' : '句停开'}</strong></button>
                <button class="tt-more-item ${st.inVideoSubtitle ? 'active' : ''}" data-trig="ctl-subpos"><span>▤</span><strong>字幕位置</strong></button>
                <button class="tt-more-item" data-trig="ctl-ab"><span>AB</span><strong>AB 复读</strong></button>
                <button class="tt-more-item ${st.screenVocab ? 'active' : ''}" data-trig="ctl-screenvocab"><span>词</span><strong>屏词</strong></button>
                <button class="tt-more-item" data-trig="ctl-pip"><span>❐</span><strong>小窗</strong></button>
                <button class="tt-more-item" data-trig="ctl-full"><span>⛶</span><strong>全屏</strong></button>
                <button class="tt-more-item" data-trig="ctl-font"><span>T+</span><strong>字号</strong></button>
                <button class="tt-more-item" data-trig="ctl-theme"><span>${jmIco('palette', 16)}</span><strong>护眼主题</strong></button>
                <button class="tt-more-item" data-trig="ctl-pdf"><span>${jmIco('doc', 16)}</span><strong>PDF 讲义</strong></button>
                <button class="tt-more-item" data-trig="rail-keywords"><span>${jmIco('bookmark', 16)}</span><strong>重点词 (${allEpisodeKeywords.length})</strong></button>
                <button class="tt-more-item" data-trig="rail-vocab"><span>${jmIco('book', 16)}</span><strong>生词本 (${st.vocabBook.length})</strong></button>
                <button class="tt-more-item" data-trig="rail-catalog"><span>☰</span><strong>剧集目录</strong></button>
                <button class="tt-more-item" data-trig="rail-learned"><span>✓</span><strong>标记已学</strong></button>
              </div>
            </div>
          </div>
        </div>
      `;
      const closeMore = () => { modalRoot.innerHTML = ''; };
      document.getElementById('tt-more-close')?.addEventListener('click', closeMore);
      document.getElementById('tt-more-bg')?.addEventListener('click', (e) => { if (e.target.id === 'tt-more-bg') closeMore(); });
      modalRoot.querySelectorAll('[data-trig]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const trig = btn.dataset.trig;
          closeMore();
          if (trig === 'bilingual') {
            root.querySelector('.mode-tab[data-mode="bilingual"]')?.click();
          } else if (trig === 'audioOnly') {
            store.set({ audioOnly: !store.state.audioOnly });
            handleAudioOnlyModeChange();
            refreshUI(false);
            showToast(store.state.audioOnly ? '已开启纯音频模式 🎧' : '已切回视频画面');
          } else {
            document.getElementById(trig)?.click();
          }
        });
      });
    };

    document.getElementById('tt-mp-more')?.addEventListener('click', openMobileMoreSheet);
    document.getElementById('tt-mp-more-top')?.addEventListener('click', openMobileMoreSheet);
    document.getElementById('ctl-prev')?.addEventListener('click', () => playSentenceAt(Math.max(0, currentIdx - 1), true, true));
    document.getElementById('ctl-next')?.addEventListener('click', () => playSentenceAt(Math.min(episode.sentences.length - 1, currentIdx + 1), true, true));
    document.getElementById('dock-scrubber')?.addEventListener('input', (e) => {
      const idx = Number(e.target.value);
      if (isPlaying) playSentenceAt(idx, true, true);
      else setActiveIndex(idx, true);
    });

    // Mode tabs
    root.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextMode = tab.dataset.mode;
        if (nextMode === 'bilingual' && mode === 'bilingual') {
          langDisplay = langDisplay === 'both' ? 'en' : langDisplay === 'en' ? 'zh' : 'both';
          refreshUI(true);
          return;
        }
        const isPauseMode = (m) => m === 'shadow' || m === 'dictation';
        if (isPauseMode(nextMode) && !isPauseMode(mode)) {
          savedAutoContinue = store.state.autoContinue;
          store.set({ autoContinue: false });
        } else if (!isPauseMode(nextMode) && isPauseMode(mode)) {
          store.set({ autoContinue: savedAutoContinue });
        }
        mode = nextMode;
        refreshUI(true);
      });
    });

    // Event delegation on .practice-shell (NOT persistent root) so leaving an episode automatically detaches it
    const shellEl = root.querySelector('.practice-shell');
    shellEl?.addEventListener('click', (e) => {
      if (isDisposed) return;
      const wordEl = e.target.closest('[data-word]');
      if (wordEl) {
        e.stopPropagation();
        const card = wordEl.closest('.sentence-card');
        const idx = card ? Number(card.dataset.idx) : currentIdx;
        const ctxSent = episode.sentences[Number.isNaN(idx) ? currentIdx : idx] || episode.sentences[currentIdx];
        openWordDictionaryModal(wordEl.dataset.word, episode, () => syncChromeUI(), ctxSent);
        return;
      }

      const clozeBtn = e.target.closest('.cloze-btn');
      if (clozeBtn) {
        e.stopPropagation();
        revealedCloze.add(clozeBtn.dataset.cloze);
        // F2: 完成挖空练习计为有效学习打卡
        store.recordStudyDate();
        refreshUI(true);
        return;
      }

      const revealBtn = e.target.closest('.reveal-dict-btn');
      if (revealBtn) {
        e.stopPropagation();
        const sid = Number(revealBtn.dataset.sentId);
        if (dictationReveal.has(sid)) dictationReveal.delete(sid);
        else dictationReveal.add(sid);
        refreshUI(true);
        return;
      }

      const actBtn = e.target.closest('.sent-act-btn[data-act]');
      if (actBtn) {
        e.stopPropagation();
        const idx = Number(actBtn.dataset.idx);
        const sent = episode.sentences[idx];
        const act = actBtn.dataset.act;
        if (!sent) return;
        if (act === 'star') {
          const starred = store.toggleStarSentence(episode.id, sent.id);
          showToast(starred ? '已收藏该句字幕' : '已取消收藏');
          refreshUI(true);
        } else if (act === 'copy') {
          navigator.clipboard?.writeText(`${sent.en}\n${sent.zh}`).catch(() => {});
          showToast('已复制双语字幕');
        } else if (act === 'play') {
          playSentenceAt(idx, true, false);
        } else if (act === 'record') {
          handleRecordToggle(idx);
        } else if (act === 'playrec') {
          const ok = speechEngine.playRecording(`${episode.id}:${sent.id}`);
          if (!ok) showToast('请先录制该句的跟读音频');
        } else if (act === 'eval') {
          showToast('AI 口语评分功能待上线，敬请期待');
        }
        return;
      }

      const card = e.target.closest('.sentence-card');
      if (card && !e.target.closest('button, input, [data-word]')) {
        const idx = Number(card.dataset.idx);
        if (!Number.isNaN(idx)) playSentenceAt(idx, true, false);
      }
    });

    // Bottom 17 dock controls
    document.getElementById('ctl-pip')?.addEventListener('click', () => {
      pipMode = !pipMode;
      syncChromeUI();
    });
    document.getElementById('ctl-full')?.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    document.getElementById('ctl-subpos')?.addEventListener('click', () => {
      store.set({ inVideoSubtitle: !store.state.inVideoSubtitle });
      showToast(store.state.inVideoSubtitle ? '已切换为画面内字幕' : '已切换为画面下方字幕');
      refreshUI(false);
    });
    document.getElementById('ctl-ab')?.addEventListener('click', () => openABLoopModal(episode, abRange, (nextRange) => {
      abRange = nextRange;
      if (abRange) playSentenceAt(abRange.startIdx, true, true);
      else refreshUI(false);
    }));
    document.getElementById('ctl-speed')?.addEventListener('click', () => openSpeedModal(() => syncChromeUI()));
    document.getElementById('ctl-blind')?.addEventListener('click', () => {
      store.set({ blindListening: !store.state.blindListening });
      showToast(store.state.blindListening ? '已开启盲听模式' : '已关闭盲听模式');
      refreshUI(false);
    });
    document.getElementById('ctl-loop')?.addEventListener('click', () => openLoopModal(() => {
      handleAudioOnlyModeChange();
      syncChromeUI();
    }));
    document.getElementById('ctl-ipa')?.addEventListener('click', () => {
      store.set({ showIpa: !store.state.showIpa });
      refreshUI(true);
    });
    document.getElementById('ctl-autocont')?.addEventListener('click', () => {
      store.set({ autoContinue: !store.state.autoContinue });
      showToast(store.state.autoContinue ? '已切换为自动连播' : '已切换为逐句暂停（句停）');
      syncChromeUI();
    });
    document.getElementById('ctl-screenvocab')?.addEventListener('click', () => {
      store.set({ screenVocab: !store.state.screenVocab });
      refreshUI(false);
    });
    document.getElementById('ctl-font')?.addEventListener('click', () => openFontModal(() => refreshUI(true)));
    document.getElementById('ctl-cache')?.addEventListener('click', () => showToast('当前学习进度与生词笔记已保存在本地浏览器（音视频按需流式播放）'));
    document.getElementById('ctl-theme')?.addEventListener('click', () => openThemeModal(() => syncChromeUI()));
    document.getElementById('ctl-pdf')?.addEventListener('click', () => openPdfPreviewModal(episode));
  }

  const syncVisualViewport = () => {
    if (window.visualViewport) {
      document.documentElement.style.setProperty('--vvh', `${window.visualViewport.height}px`);
    }
  };
  syncVisualViewport();
  window.visualViewport?.addEventListener('resize', syncVisualViewport);

  const handlePracticeKeydown = (e) => {
    if (e.code !== 'Space' && e.key !== ' ') return;
    const target = e.target;
    const tag = (target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
    e.preventDefault();
    togglePlay();
  };
  window.addEventListener('keydown', handlePracticeKeydown);

  mountShell();
  document.title = episode.title || 'Justmet · TalkTalk';
  prefetchEpisodeKeywords(episode, () => isDisposed);

  return () => {
    isDisposed = true;
    window.removeEventListener('keydown', handlePracticeKeydown);
    document.title = 'Justmet · TalkTalk';
    stopSweepLoop();
    stopPlayback();
    if (precisionTimer) clearInterval(precisionTimer);
    if (hlsInstance) {
      try { hlsInstance.destroy(); } catch {}
      hlsInstance = null;
    }
    if (mediaEl) {
      mediaEl.pause();
      mediaEl.removeAttribute('src');
      mediaEl.load();
    }
    if (companionAudioEl) {
      companionAudioEl.pause();
      companionAudioEl.removeAttribute('src');
      companionAudioEl.load();
    }
    speechEngine.stopRecording();
    window.visualViewport?.removeEventListener('resize', syncVisualViewport);
    document.documentElement.style.removeProperty('--vvh');
  };
}

// ===== Modals & Drawers for Practice Workspace =====

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

const clientDictCache = {};
const inflightDictRequests = new Map();
let activeDictModalToken = 0;

async function fetchDefineWithTimeout(cleanWord, contextEn = '', timeoutMs = 8500) {
  const cacheKey = cleanWord.toLowerCase();
  const cached = lookupWord(cleanWord) || clientDictCache[cacheKey];
  if (cached && isCleanDictEntry(cached)) {
    return { ok: true, entry: cached, source: 'cache', error: '' };
  }
  if (inflightDictRequests.has(cacheKey)) {
    return inflightDictRequests.get(cacheKey);
  }

  const p = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const qs = new URLSearchParams({ word: cleanWord, context: contextEn || '' });
      const resp = await fetch(`/api/define?${qs.toString()}`, { signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) {
        return { ok: false, entry: null, source: 'none', error: `词典接口返回 HTTP ${resp.status}` };
      }
      const data = await resp.json();
      if (data?.ok && data.entry && isCleanDictEntry(data.entry)) {
        const cleanEntry = { ...data.entry, headword: cleanWord };
        clientDictCache[cacheKey] = cleanEntry;
        saveCachedWord(cleanWord, cleanEntry);
        return { ok: true, entry: cleanEntry, source: data.source || 'api', error: '' };
      }
      return {
        ok: false,
        entry: null,
        source: 'none',
        error: data?.error ? `在线词典未返回有效释义（${data.error}）` : '在线词典暂未收录该词条',
      };
    } catch (err) {
      clearTimeout(timer);
      const errReason =
        err?.name === 'AbortError'
          ? '在线词典请求超过 8.5 秒超时'
          : '无法连接本地词典接口（请确认 dev_server.py 正在运行）';
      return { ok: false, entry: null, source: 'none', error: errReason };
    } finally {
      inflightDictRequests.delete(cacheKey);
    }
  })();

  inflightDictRequests.set(cacheKey, p);
  return p;
}

function prefetchEpisodeKeywords(episode, isDisposedFn) {
  if (!episode || !Array.isArray(episode.sentences)) return;
  const seen = new Set();
  const queue = [];
  for (const sent of episode.sentences) {
    for (const h of sent.highlights || []) {
      const raw = (h.text || h.key || '').trim();
      const clean = raw.replace(/^[^a-zA-Z'-]+|[^a-zA-Z'-]+$/g, '');
      const key = clean.toLowerCase();
      if (!clean || seen.has(key)) continue;
      seen.add(key);
      if (lookupWord(clean) || clientDictCache[key]) continue;
      queue.push({ word: clean, context: sent.en || '' });
      if (queue.length >= 36) break;
    }
    if (queue.length >= 36) break;
  }
  if (queue.length === 0) return;

  // 后台低并发静默预取（每批 2 个），不阻塞首屏与播放，离开页面立即停止
  const CONCURRENCY = 2;
  let cursor = 0;
  const runWorker = async () => {
    while (cursor < queue.length && !isDisposedFn()) {
      const item = queue[cursor++];
      if (lookupWord(item.word) || clientDictCache[item.word.toLowerCase()]) continue;
      await fetchDefineWithTimeout(item.word, item.context, 7000);
    }
  };
  setTimeout(() => {
    if (isDisposedFn()) return;
    for (let i = 0; i < Math.min(CONCURRENCY, queue.length); i++) {
      runWorker();
    }
  }, 450);
}

async function openWordDictionaryModal(rawWord, episode, onUpdate, ctxSent = null) {
  const cleanWord = String(rawWord || '').trim().replace(/^[^a-zA-Z'-]+|[^a-zA-Z'-]+$/g, '');
  if (!cleanWord) return;
  const cacheKey = cleanWord.toLowerCase();
  const displayHeadword = cleanWord;
  const modalToken = ++activeDictModalToken;

  const fallbackSent =
    ctxSent ||
    episode.sentences.find((s) => s.en.toLowerCase().includes(cacheKey)) ||
    null;
  const occurrences = episode.sentences.filter((s) =>
    s.en.toLowerCase().includes(cacheKey)
  ).length;
  const inVocab = store.hasVocab(cacheKey);
  const modalRoot = document.getElementById('modal-root');

  const buildFallbackEntry = () => ({
    headword: displayHeadword,
    pos: cleanWord.includes(' ') ? 'phrase' : 'word',
    level: '语境兜底',
    us: '',
    uk: '',
    meanings: [
      {
        zh: fallbackSent?.zh
          ? `本句语境参考：${fallbackSent.zh}`
          : '已展示本词基础信息，可点击发音或加入生词本',
        en: '',
      },
    ],
    exampleEn: '',
    exampleZh: '',
  });

  const renderBadgesHtml = (entry) => `
    ${entry?.pos ? `<span class="pill">${escapeHtml(entry.pos)}</span>` : ''}
  `;

  const renderMeaningsHtml = (entry) =>
    (entry?.meanings || [])
      .map(
        (m, i) => `
        <div style="background:var(--bg);padding:12px 14px;border-radius:12px;border:1px solid var(--border);">
          <div style="font-size:12px;color:var(--accent);font-weight:700;margin-bottom:4px;">Meaning ${i + 1}</div>
          ${m.zh ? `<div style="font-size:14px;font-weight:600;margin-bottom:4px;">${escapeHtml(m.zh)}</div>` : ''}
          ${m.en && m.en !== m.zh ? `<div style="font-size:13px;color:var(--muted);">${escapeHtml(m.en)}</div>` : ''}
        </div>
      `
      )
      .join('');

  const renderExampleHtml = (entry) =>
    entry?.exampleEn
      ? `<div style="background:var(--bg);padding:12px 14px;border-radius:12px;border:1px solid var(--border);">
           <div style="font-size:12px;color:var(--muted);margin-bottom:4px;">双语例句 Example</div>
           <div style="font-size:14px;font-weight:600;">${escapeHtml(entry.exampleEn)}</div>
           ${entry.exampleZh ? `<div style="font-size:13px;color:var(--muted);margin-top:4px;">${escapeHtml(entry.exampleZh)}</div>` : ''}
         </div>`
      : '';

  const renderStatusHtml = () => '';

  let currentEntry = lookupWord(cleanWord) || clientDictCache[cacheKey];
  const isCacheHit = Boolean(currentEntry && isCleanDictEntry(currentEntry));
  if (!isCacheHit) {
    currentEntry = buildFallbackEntry();
  }

  // 立即渲染完整可用卡片（绝不全屏 loading，标题永远是所点单词本身）
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="m-bg" data-dict-token="${modalToken}">
      <div class="modal-card">
        <div class="modal-header">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h3>${escapeHtml(displayHeadword)}</h3>
            <span id="dict-badges-slot" style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">${renderBadgesHtml(currentEntry)}</span>
          </div>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button class="btn btn-soft" id="speak-us" style="padding:6px 12px;font-size:12px;">${jmIco('speaker', 13)} US <span id="dict-us-ipa">${escapeHtml(currentEntry.us || '')}</span></button>
            <button class="btn btn-soft" id="speak-uk" style="padding:6px 12px;font-size:12px;">${jmIco('speaker', 13)} UK <span id="dict-uk-ipa">${escapeHtml(currentEntry.uk || currentEntry.us || '')}</span></button>
            <span style="font-size:12px;color:var(--muted);">本集出现 ${Math.max(1, occurrences)} 次</span>
          </div>
          <div id="dict-status-slot">${isCacheHit ? '' : renderStatusHtml('syncing')}</div>
          <div id="dict-meanings-slot" style="display:flex;flex-direction:column;gap:10px;">${renderMeaningsHtml(currentEntry)}</div>
          <div id="dict-example-slot">${renderExampleHtml(currentEntry)}</div>
          ${
            fallbackSent
              ? `<div style="background:var(--accent-soft);padding:11px 14px;border-radius:12px;border:1px solid var(--border);">
                   <div style="font-size:11px;color:var(--accent);font-weight:700;margin-bottom:3px;">本集原句语境 #${fallbackSent.id}</div>
                   <div style="font-size:13px;font-weight:600;">${escapeHtml(fallbackSent.en)}</div>
                   ${fallbackSent.zh ? `<div style="font-size:12px;color:var(--muted);margin-top:2px;">${escapeHtml(fallbackSent.zh)}</div>` : ''}
                 </div>`
              : ''
          }
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button class="btn btn-outline" id="copy-word">复制词条</button>
            <button class="btn ${inVocab ? 'btn-soft' : 'btn-primary'}" id="toggle-vocab-btn">
              ${inVocab ? '★ 已在生词本（点击移除）' : '☆ 加入生词本'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const isStillOpen = () => {
    const bg = document.getElementById('m-bg');
    return Boolean(bg && Number(bg.dataset.dictToken) === modalToken && activeDictModalToken === modalToken);
  };

  const patchInPlace = (entry, statusMode = 'done', note = '') => {
    if (!isStillOpen()) return;
    currentEntry = entry;
    const badgesEl = document.getElementById('dict-badges-slot');
    const usEl = document.getElementById('dict-us-ipa');
    const ukEl = document.getElementById('dict-uk-ipa');
    const statusEl = document.getElementById('dict-status-slot');
    const meaningsEl = document.getElementById('dict-meanings-slot');
    const exampleEl = document.getElementById('dict-example-slot');
    if (badgesEl) badgesEl.innerHTML = renderBadgesHtml(entry);
    if (usEl) usEl.textContent = entry.us || '';
    if (ukEl) ukEl.textContent = entry.uk || entry.us || '';
    if (statusEl) statusEl.innerHTML = renderStatusHtml(statusMode, note);
    if (meaningsEl) meaningsEl.innerHTML = renderMeaningsHtml(entry);
    if (exampleEl) exampleEl.innerHTML = renderExampleHtml(entry);
    document.getElementById('retry-define-btn')?.addEventListener('click', () => runBackgroundLookup());
  };

  const runBackgroundLookup = async () => {
    if (isStillOpen()) {
      const statusEl = document.getElementById('dict-status-slot');
      if (statusEl) statusEl.innerHTML = renderStatusHtml('syncing');
    }
    const res = await fetchDefineWithTimeout(cleanWord, fallbackSent?.en || '', 8500);
    if (res.ok && res.entry) {
      patchInPlace(res.entry, 'done', '');
      return;
    }
    patchInPlace(currentEntry, 'error', `${res.error}；当前保留语境兜底，可点击重试`);
  };

  document.getElementById('m-close')?.addEventListener('click', closeModal);
  document.getElementById('m-bg')?.addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
  document.getElementById('speak-us')?.addEventListener('click', () => speechEngine.speak(displayHeadword, { accent: 'US' }));
  document.getElementById('speak-uk')?.addEventListener('click', () => speechEngine.speak(displayHeadword, { accent: 'UK' }));
  document.getElementById('copy-word')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(`${displayHeadword} ${currentEntry?.us || ''} - ${currentEntry?.meanings?.[0]?.zh || ''}`).catch(() => {});
    showToast('已复制词条');
  });
  document.getElementById('toggle-vocab-btn')?.addEventListener('click', () => {
    const added = store.toggleVocab(displayHeadword);
    showToast(added ? `已将 "${displayHeadword}" 加入生词本` : `已从生词本移除 "${displayHeadword}"`);
    closeModal();
    onUpdate();
  });

  // 命中内置词典或本地缓存直接结束，不发任何请求；未命中则在后台静默补充并就地刷新
  if (!isCacheHit) {
    runBackgroundLookup();
  }
}

function classifyKeywordCategory(k, d) {
  const words = String(k.text || '').trim().split(/\s+/).filter(Boolean);
  if (d?.type === 'expression' || words.length >= 4) return 'expr';
  if (words.length >= 2 || k.text.includes('-')) return 'phrase';
  return 'word';
}

function buildVocabAnalysis(k, d, cat, episodeId) {
  // 1) 优先读取挂载在 highlight.analysis 或精修 Sidecar（按 episodeId -> term/key 精确匹配）
  const epSidecar = VOCAB_ANALYSIS_SIDECAR[episodeId] || null;
  const textLower = String(k.text || '').trim().toLowerCase();
  const keyLower = String(k.key || '').trim().toLowerCase();
  const curated = k.analysis || epSidecar?.[textLower] || epSidecar?.[keyLower] || null;
  if (curated && curated.formula && curated.meaning) {
    return {
      formula: curated.formula,
      meaning: curated.meaning,
      examples: Array.isArray(curated.examples) ? curated.examples.filter(Boolean).slice(0, 2) : []
    };
  }

  // 2) 回退到真实词典条目（同时兼容 d.examples[] 与 DICTIONARY.exampleEn）
  const pos = d?.pos || d?.meanings?.[0]?.pos || '';
  const zh = d?.meanings?.[0]?.zh || '';
  const enDef = d?.meanings?.[0]?.en || '';
  const term = k.text;

  const formula = pos ? `${term}（${pos}）` : term;
  const meaning = zh || enDef || '';

  const examples = [];
  if (Array.isArray(d?.examples)) {
    d.examples.forEach((ex) => {
      const s = typeof ex === 'string' ? ex : ex?.en;
      if (s) examples.push(s);
    });
  }
  if (examples.length === 0 && d?.exampleEn) {
    examples.push(d.exampleEn);
  }

  return { formula, meaning, examples: examples.slice(0, 2) };
}

function openKeywordsModal(keywords, episode, curSent, onPlaySentence, onVocabChange) {
  let currentVtab = 'word'; // word | phrase | expr
  let hideAllZh = false;
  let hideAllEn = false;

  const sentMap = new Map();
  episode.sentences.forEach((s, idx) => sentMap.set(s.id, { sent: s, idx }));

  const enriched = keywords.map((k) => {
    const d = lookupHighlightWord(k);
    const cat = classifyKeywordCategory(k, d);
    const meta = sentMap.get(k.sentenceId) || { sent: curSent, idx: 0 };
    const analysis = buildVocabAnalysis(k, d, cat, episode.id);
    const lookupKey = resolveHighlightLookupKey(k);
    return { ...k, lookupKey, dict: d, cat, sent: meta.sent, sentIdx: meta.idx, analysis };
  });

  const byCat = {
    word: enriched.filter((k) => k.cat === 'word'),
    phrase: enriched.filter((k) => k.cat === 'phrase'),
    expr: enriched.filter((k) => k.cat === 'expr')
  };
  if (byCat.word.length === 0 && byCat.phrase.length > 0) currentVtab = 'phrase';
  else if (byCat.word.length === 0 && byCat.expr.length > 0) currentVtab = 'expr';

  const renderModal = () => {
    const list = byCat[currentVtab] || [];

    document.getElementById('modal-root').innerHTML = `
      <div class="modal-backdrop" id="m-bg">
        <div class="modal-card tt-vocab-sheet">
          <div class="sheet-header">
            <div class="sheet-title">重点词汇 · ${escapeHtml(episode.number)}</div>
            <button class="icon-circle jelly" id="m-close" title="返回练习">✕</button>
          </div>

          <div class="vocab-tabs" id="vocabTabs">
            <button class="vocab-tab jelly ${currentVtab === 'word' ? 'active' : ''}" data-vtab="word">单词 (${byCat.word.length})</button>
            <button class="vocab-tab jelly ${currentVtab === 'phrase' ? 'active' : ''}" data-vtab="phrase">短语 (${byCat.phrase.length})</button>
            <button class="vocab-tab jelly ${currentVtab === 'expr' ? 'active' : ''}" data-vtab="expr">表达 (${byCat.expr.length})</button>
          </div>

          <div class="vocab-controls">
            <button class="ctrl-pill jelly" id="toggleAllZhBtn">${hideAllZh ? `${jmIco('eye', 14)} 显示释义` : `${jmIco('eyeOff', 14)} 隐藏释义`}</button>
            <button class="ctrl-pill jelly" id="toggleAllEnBtn">${hideAllEn ? `${jmIco('eye', 14)} 显示英文` : `${jmIco('eyeOff', 14)} 隐藏英文`}</button>
          </div>

          <div class="vocab-scroll">
            ${
              list.length === 0
                ? `<div style="text-align:center;color:var(--ink-3, var(--muted));padding:32px 12px;font-size:13.5px;">暂无重点词</div>`
                : list
                    .map((item) => {
                      const isSaved = store.hasVocab(item.lookupKey);
                      const ipa = item.dict?.us || item.dict?.uk || '';
                      const exList = item.analysis.examples || [];
                      return `
                        <article class="vocab-card">
                          <div class="vocab-card-head">
                            <div>
                              <div class="vocab-term" data-kw-word="${escapeHtml(item.lookupKey)}" style="cursor:pointer;">${hideAllEn ? '••••••' : escapeHtml(item.text)}</div>
                              ${ipa ? `<div class="vocab-ipa mono">${escapeHtml(ipa)}</div>` : ''}
                            </div>
                            <button class="vocab-fav-btn jelly ${isSaved ? 'saved' : ''}" data-save-term="${escapeHtml(item.lookupKey)}">
                              ${isSaved ? '★ 已在生词本' : '☆ 生词本'}
                            </button>
                          </div>

                          <div class="vocab-section-label">${jmIco('quote', 13)} 字幕原句</div>
                          <div class="vocab-quote-box">
                            <div>${hideAllEn ? '（英文已隐藏）' : `"${escapeHtml(item.sent?.en || '')}"`}</div>
                            <div class="vocab-quote-zh">${hideAllZh ? '（释义已隐藏）' : escapeHtml(item.sent?.zh || '')}</div>
                          </div>

                          <div class="vocab-section-label">${jmIco('spark', 13)} 表达解析</div>
                          <div class="vocab-analysis">
                            <div><strong>1) 结构解析</strong></div>
                            <div>公式：${escapeHtml(item.analysis.formula)}</div>
                            <div>意思：${hideAllZh ? '••••••' : escapeHtml(item.analysis.meaning)}</div>
                            ${
                              exList.length > 0
                                ? `<div style="margin-top:6px;"><strong>2) 举一反三</strong></div>
                                   ${exList.map((ex, ei) => `<div>例 ${ei + 1}：${hideAllEn ? '（英文已隐藏）' : escapeHtml(ex)}</div>`).join('')}`
                                : ''
                            }
                          </div>

                          <div class="vocab-card-foot">
                            <button class="play-origin-btn jelly" data-jump-sent="${item.sentIdx}">→ 播放原文</button>
                            <button class="toggle-mini-btn jelly" data-mini-en="1">EN</button>
                            <button class="toggle-mini-btn jelly" data-mini-zh="1">释义</button>
                          </div>
                        </article>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById('m-close')?.addEventListener('click', closeModal);
    document.getElementById('m-bg')?.addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
    document.querySelectorAll('.vocab-tab').forEach((tab) =>
      tab.addEventListener('click', () => {
        currentVtab = tab.dataset.vtab;
        renderModal();
      })
    );
    document.getElementById('toggleAllZhBtn')?.addEventListener('click', () => {
      hideAllZh = !hideAllZh;
      renderModal();
    });
    document.getElementById('toggleAllEnBtn')?.addEventListener('click', () => {
      hideAllEn = !hideAllEn;
      renderModal();
    });
    document.querySelectorAll('[data-mini-en]').forEach((b) =>
      b.addEventListener('click', () => {
        hideAllEn = !hideAllEn;
        renderModal();
      })
    );
    document.querySelectorAll('[data-mini-zh]').forEach((b) =>
      b.addEventListener('click', () => {
        hideAllZh = !hideAllZh;
        renderModal();
      })
    );
    document.querySelectorAll('[data-save-term]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const added = store.toggleVocab(btn.dataset.saveTerm);
        showToast(added ? `已将 "${btn.dataset.saveTerm}" 加入生词本` : `已从生词本移除 "${btn.dataset.saveTerm}"`);
        onVocabChange?.();
        renderModal();
      })
    );
    document.querySelectorAll('[data-jump-sent]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.jumpSent);
        if (!Number.isNaN(idx) && onPlaySentence) onPlaySentence(idx);
      })
    );
    document.querySelectorAll('.vocab-term[data-kw-word]').forEach((el) =>
      el.addEventListener('click', () => openWordDictionaryModal(el.dataset.kwWord, episode, () => onVocabChange?.(), curSent))
    );
  };
  renderModal();
}

function openVocabModal(onUpdate) {
  const renderModal = () => {
    const list = store.state.vocabBook;
    document.getElementById('modal-root').innerHTML = `
      <div class="modal-backdrop" id="m-bg">
        <div class="modal-card">
          <div class="modal-header">
            <h3>生词本 (${list.length})</h3>
            <button class="icon-circle-sm" id="m-close">✕</button>
          </div>
          <div class="modal-body">
            ${
              list.length === 0
                ? `<p style="text-align:center;color:var(--muted);padding:24px;">暂无收藏生词</p>`
                : list
                    .map((item) => {
                      const d = lookupWord(item.key) || { headword: item.key, us: '', meanings: [{ zh: '点击原句中该词可补全释义' }] };
                      return `
                        <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                          <div>
                            <div style="font-weight:700;color:var(--accent);">${escapeHtml(d.headword)} <span style="font-size:12px;color:var(--muted);font-weight:400;">${escapeHtml(d.us)}</span></div>
                            <div style="font-size:13px;color:var(--muted);margin-top:3px;">${escapeHtml(d.meanings[0]?.zh || '')}</div>
                          </div>
                          <div style="display:flex;gap:6px;">
                            <button class="icon-circle-sm vb-play" data-speak="${escapeHtml(d.headword)}">${jmIco('speaker', 14)}</button>
                            <button class="icon-circle-sm vb-del" data-key="${escapeHtml(item.key)}">✕</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>
      </div>
    `;
    document.getElementById('m-close').addEventListener('click', closeModal);
    document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
    document.querySelectorAll('.vb-play').forEach((b) => b.addEventListener('click', () => speechEngine.speak(b.dataset.speak)));
    document.querySelectorAll('.vb-del').forEach((b) => b.addEventListener('click', () => {
      store.toggleVocab(b.dataset.key);
      renderModal();
      onUpdate();
    }));
  };
  renderModal();
}

function openCatalogDrawer(library, currentEpId, onSelect) {
  const trialActive = isTrialMode();
  const trialUnlocked = trialActive ? getTrialUnlockedIds() : [];
  const visibleEps = trialActive
    ? library.episodes.filter((ep) => !isCelebrityEpisode(ep) && trialUnlocked.includes(ep.id))
    : library.episodes;
  const curIdx = visibleEps.findIndex((e) => e.id === currentEpId);
  const nextEp = visibleEps[curIdx + 1];

  document.getElementById('modal-root').innerHTML = `
    <div class="drawer-backdrop" id="d-bg">
      <div class="drawer-panel">
        <div class="modal-header">
          <h3>${trialActive ? `已解锁试看目录 (${visibleEps.length}/${TRIAL_MAX_EPISODES})` : '当前资料库目录'}</h3>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          ${
            nextEp
              ? `<button class="btn btn-soft" id="jump-next-ep" style="justify-content:space-between;border-radius:14px;padding:12px 16px;">
                   <span>下一期快捷入口：${escapeHtml(nextEp.number)}</span>
                   <span>立即跳转 →</span>
                 </button>`
              : ''
          }
          ${visibleEps
            .map((ep) => {
              const prog = store.state.episodeProgress[ep.id] || 0;
              return `
                <button class="sentence-card ${ep.id === currentEpId ? 'active' : ''}" data-jump="${ep.id}" style="text-align:left;width:100%;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <span class="pill">${ep.number}</span>
                    <span style="font-size:12px;color:var(--muted);">进度 ${prog}%</span>
                  </div>
                  <div style="font-size:14px;font-weight:600;">${escapeHtml(ep.title)}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('d-bg').addEventListener('click', (e) => { if (e.target.id === 'd-bg') closeModal(); });
  document.getElementById('eval-topup-btn')?.addEventListener('click', () => {
    closeModal();
    openUpsellModal(() => openEvalDrawer(episode, sent, onRecordAgain));
  });
  document.getElementById('jump-next-ep')?.addEventListener('click', () => { closeModal(); onSelect(nextEp.id); });
  document.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => { closeModal(); onSelect(b.dataset.jump); }));
}

function openABLoopModal(episode, currentRange, onApply) {
  let startIdx = currentRange ? currentRange.startIdx : 0;
  let endIdx = currentRange ? currentRange.endIdx : Math.min(2, episode.sentences.length - 1);

  document.getElementById('modal-root').innerHTML = `
    <div class="modal-backdrop" id="m-bg">
      <div class="modal-card">
        <div class="modal-header">
          <h3>片段复读 (A–B Loop)</h3>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label class="form-label">起始句 (A)</label>
              <select class="form-input" id="ab-start">
                ${episode.sentences.map((s, i) => `<option value="${i}" ${i === startIdx ? 'selected' : ''}>#${s.id} (${formatTime(s.start)}) ${escapeHtml(s.en.slice(0, 26))}...</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label">结束句 (B)</label>
              <select class="form-input" id="ab-end">
                ${episode.sentences.map((s, i) => `<option value="${i}" ${i === endIdx ? 'selected' : ''}>#${s.id} (${formatTime(s.end)}) ${escapeHtml(s.en.slice(0, 26))}...</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:8px;">
            <button class="btn btn-outline" id="ab-clear">关闭复读</button>
            <button class="btn btn-primary" id="ab-go">开始片段复读</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
  document.getElementById('ab-clear').addEventListener('click', () => {
    closeModal();
    showToast('已关闭片段复读');
    onApply(null);
  });
  document.getElementById('ab-go').addEventListener('click', () => {
    const a = Number(document.getElementById('ab-start').value);
    const b = Number(document.getElementById('ab-end').value);
    const sIdx = Math.min(a, b);
    const eIdx = Math.max(a, b);
    closeModal();
    showToast(`已开启 #${sIdx + 1} 到 #${eIdx + 1} 片段复读`);
    onApply({ startIdx: sIdx, endIdx: eIdx });
  });
}

function openSpeedModal(onUpdate) {
  const presets = [0.6, 0.8, 1.0, 1.2, 1.5, 2.0];
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-backdrop" id="m-bg">
      <div class="modal-card" style="max-width:400px;">
        <div class="modal-header">
          <h3>倍速设置</h3>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="text-align:center;font-size:28px;font-family:var(--font-serif);font-weight:700;color:var(--accent);" id="speed-val">${store.state.playbackRate.toFixed(1)}x</div>
          <input type="range" min="0.5" max="2.0" step="0.1" value="${store.state.playbackRate}" id="speed-slider" style="width:100%;accent-color:var(--accent);" />
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
            ${presets.map((p) => `<button class="mode-tab ${store.state.playbackRate === p ? 'active' : ''}" data-spd="${p}">${p}x</button>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
  document.getElementById('speed-slider').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    store.set({ playbackRate: v });
    document.getElementById('speed-val').textContent = `${v.toFixed(1)}x`;
    onUpdate();
  });
  document.querySelectorAll('[data-spd]').forEach((b) => b.addEventListener('click', () => {
    store.set({ playbackRate: Number(b.dataset.spd) });
    closeModal();
    onUpdate();
  }));
}

function openLoopModal(onUpdate) {
  const counts = [
    { val: 1, label: '单次' },
    { val: 2, label: '2 次' },
    { val: 3, label: '3 次' },
    { val: 5, label: '5 次' },
    { val: 10, label: '10 次' },
    { val: 0, label: '∞ 无限' }
  ];
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-backdrop" id="m-bg">
      <div class="modal-card" style="max-width:420px;">
        <div class="modal-header">
          <h3>循环与播放模式</h3>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="font-size:13px;color:var(--muted);">单句循环次数</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${counts.map((c) => `<button class="mode-tab ${store.state.loopCount === c.val ? 'active' : ''}" data-lc="${c.val}">${c.label}</button>`).join('')}
          </div>
          <label style="display:flex;align-items:center;justify-content:space-between;padding:12px;border-radius:12px;background:var(--bg);border:1px solid var(--border);margin-top:8px;cursor:pointer;">
            <span>仅播放音频（纯听力专注画面）</span>
            <input type="checkbox" id="audio-only-chk" ${store.state.audioOnly ? 'checked' : ''} />
          </label>
        </div>
      </div>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
  document.querySelectorAll('[data-lc]').forEach((b) => b.addEventListener('click', () => {
    store.set({ loopCount: Number(b.dataset.lc) });
    closeModal();
    onUpdate();
  }));
  document.getElementById('audio-only-chk').addEventListener('change', (e) => {
    store.set({ audioOnly: e.target.checked });
    onUpdate();
  });
}

function openFontModal(onUpdate) {
  const presets = [
    { label: '小 14px', val: 14 },
    { label: '中 18px', val: 18 },
    { label: '大 22px', val: 22 },
    { label: '超大 26px', val: 26 }
  ];
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-backdrop" id="m-bg">
      <div class="modal-card" style="max-width:440px;">
        <div class="modal-header">
          <h3>字幕字体大小</h3>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          <div id="font-preview" style="padding:16px;border-radius:12px;background:var(--bg);border:1px solid var(--border);font-weight:600;font-size:${store.state.fontSize}px;">
            Let's make sure we're all on the same page.
          </div>
          <input type="range" min="12" max="32" value="${store.state.fontSize}" id="font-slider" style="width:100%;accent-color:var(--accent);" />
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${presets.map((p) => `<button class="mode-tab ${store.state.fontSize === p.val ? 'active' : ''}" data-fs="${p.val}">${p.label}</button>`).join('')}
          </div>
          <div style="text-align:right;">
            <button class="btn btn-primary" id="font-done">完成</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('font-done').addEventListener('click', closeModal);
  document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
  document.getElementById('font-slider').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    store.set({ fontSize: v });
    document.getElementById('font-preview').style.fontSize = `${v}px`;
    onUpdate();
  });
  document.querySelectorAll('[data-fs]').forEach((b) => b.addEventListener('click', () => {
    const v = Number(b.dataset.fs);
    store.set({ fontSize: v });
    document.getElementById('font-slider').value = v;
    document.getElementById('font-preview').style.fontSize = `${v}px`;
    onUpdate();
  }));
}

function openThemeModal(onUpdate) {
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-backdrop" id="m-bg">
      <div class="modal-card" style="max-width:560px;">
        <div class="modal-header">
          <h3>切换学习页主题（12 套护眼配色）</h3>
          <button class="icon-circle-sm" id="m-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="theme-grid">
            ${THEMES.map(
              (t) => `
              <button class="theme-swatch ${store.state.themeId === t.id ? 'active' : ''}" data-theme="${t.id}" style="background:${t.bg};color:${t.text};border-color:${store.state.themeId === t.id ? t.accent : t.border};">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
                  <span style="width:14px;height:14px;border-radius:50%;background:${t.accent};display:inline-block;"></span>
                  <span style="width:14px;height:14px;border-radius:50%;background:${t.card};border:1px solid ${t.border};display:inline-block;"></span>
                </div>
                <div style="font-size:12px;font-weight:700;">${escapeHtml(t.name)}</div>
              </button>
            `
            ).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
  document.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => {
    const theme = THEMES.find((t) => t.id === b.dataset.theme);
    if (!theme) return;
    store.set({ themeId: theme.id });
    applyThemeVars(theme);
    showToast(`已切换主题：${theme.name}`);
    closeModal();
    onUpdate();
  }));
}

function openPdfPreviewModal(episode) {
  let langMode = 'bilingual';
  const renderModal = () => {
    document.getElementById('modal-root').innerHTML = `
      <div class="modal-backdrop" id="m-bg">
        <div class="modal-card" style="max-width:640px;">
          <div class="modal-header">
            <h3>字幕讲义打印预览 / 导出 PDF</h3>
            <button class="icon-circle-sm" id="m-close">✕</button>
          </div>
          <div class="modal-body">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;gap:6px;">
                <button class="mode-tab ${langMode === 'bilingual' ? 'active' : ''}" data-lm="bilingual">双语</button>
                <button class="mode-tab ${langMode === 'en' ? 'active' : ''}" data-lm="en">仅 EN</button>
                <button class="mode-tab ${langMode === 'zh' ? 'active' : ''}" data-lm="zh">仅 ZH</button>
              </div>
              <button class="btn btn-primary" id="btn-print-pdf">另存为 PDF / 打印</button>
            </div>
            <div id="print-preview-sheet" style="background:#fff;color:#1f1f1f;border:1px solid var(--border);border-radius:12px;padding:22px;">
              <div style="font-size:12px;color:#888;margin-bottom:4px;">刚认识不久 Just met · 刚认识小屋 英语自习室</div>
              <h2 style="font-family:var(--font-serif);font-size:20px;margin-bottom:14px;">${escapeHtml(episode.number)} · ${escapeHtml(episode.title)}</h2>
              ${episode.sentences
                .map(
                  (s) => `
                  <div style="margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #eee;">
                    <div style="font-size:11px;color:#999;">#${s.id} · ${formatTime(s.start)} - ${formatTime(s.end)} · ${escapeHtml(s.speaker)}</div>
                    ${langMode !== 'zh' ? `<div style="font-size:14px;font-weight:600;margin-top:3px;">${escapeHtml(s.en)}</div>` : ''}
                    ${langMode !== 'en' ? `<div style="font-size:13px;color:#555;margin-top:2px;">${escapeHtml(s.zh)}</div>` : ''}
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    document.getElementById('m-close').addEventListener('click', closeModal);
    document.getElementById('m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') closeModal(); });
    document.querySelectorAll('[data-lm]').forEach((b) => b.addEventListener('click', () => { langMode = b.dataset.lm; renderModal(); }));
    document.getElementById('btn-print-pdf').addEventListener('click', () => window.print());
  };
  renderModal();
}

function openEvalDrawer(episode, sent, onRecordAgain) {
  const recKey = `${episode.id}:${sent.id}`;
  let evalRes = store.state.evalScores[recKey];
  let selectedWordIdx = 0;

  const renderDrawer = () => {
    const activeWord = evalRes?.wordScores?.[selectedWordIdx] || evalRes?.wordScores?.[0] || null;
    document.getElementById('modal-root').innerHTML = `
      <div class="drawer-backdrop" id="d-bg">
        <div class="drawer-panel" style="max-width:460px;">
          <div class="modal-header">
            <h3>AI 逐词音素级深度评测 · #${sent.id}</h3>
            <button class="icon-circle-sm" id="m-close">✕</button>
          </div>
          <div class="modal-body">
            <div style="background:var(--accent-soft);border:1px solid var(--border);border-radius:12px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div style="font-size:12px;">
                <strong>💎 AI 深度评测积分：${store.state.credits} 点</strong><br />
                <span style="color:var(--muted);">每次音素级深度诊断消耗 1 积分</span>
              </div>
              <button class="btn btn-primary" id="eval-topup-btn" style="padding:6px 12px;font-size:12px;">充值 / 兑换</button>
            </div>

            <div style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:14px;">
              <div style="font-size:12px;color:var(--muted);margin-bottom:4px;">目标例句</div>
              <div style="font-size:15px;font-weight:600;">${escapeHtml(sent.en)}</div>
              <div style="font-size:13px;color:var(--muted);margin-top:4px;">${escapeHtml(sent.zh)}</div>
            </div>

            <div style="display:flex;gap:8px;">
              <button class="btn btn-soft" id="eval-play-orig" style="flex:1;padding:8px 10px;font-size:13px;">🔊 听原声</button>
              <button class="btn btn-outline" id="eval-play-mine" style="flex:1;padding:8px 10px;font-size:13px;">🎧 听我的发音</button>
              <button class="btn btn-outline" id="eval-re-record" style="padding:8px 12px;font-size:13px;">🎤 重录</button>
            </div>

            ${
              evalRes
                ? `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;">
                     <div class="kpi-card" style="padding:10px 6px;"><div class="kpi-label">综合分</div><div class="kpi-value" style="font-size:21px;color:var(--accent);">${evalRes.overall}</div></div>
                     <div class="kpi-card" style="padding:10px 6px;"><div class="kpi-label">准确度</div><div class="kpi-value" style="font-size:21px;">${evalRes.accuracy}</div></div>
                     <div class="kpi-card" style="padding:10px 6px;"><div class="kpi-label">流利度</div><div class="kpi-value" style="font-size:21px;">${evalRes.fluency}</div></div>
                     <div class="kpi-card" style="padding:10px 6px;"><div class="kpi-label">语调重音</div><div class="kpi-value" style="font-size:21px;">${evalRes.prosody || evalRes.completeness}</div></div>
                   </div>

                   <div>
                     <div style="font-size:12px;font-weight:600;margin-bottom:6px;">点击任意单词查看「音素级」口腔纠音细节（绿≥82 · 黄65-81 · 红&lt;65）：</div>
                     <div>
                       ${evalRes.wordScores
                         .map(
                           (w, idx) => `<button class="eval-word-chip ${w.status}" data-widx="${idx}" style="border:${idx === selectedWordIdx ? '2px solid var(--text)' : '2px solid transparent'};">${escapeHtml(w.word)} ${w.score}</button>`
                         )
                         .join('')}
                     </div>
                   </div>

                   ${
                     activeWord
                       ? `<div style="background:var(--bg);border:1.5px solid var(--accent);border-radius:14px;padding:14px;">
                            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                              <div>
                                <span style="font-size:16px;font-weight:700;">${escapeHtml(activeWord.word)}</span>
                                <span class="pill" style="margin-left:6px;">单词得分 ${activeWord.score}</span>
                              </div>
                              <button class="btn btn-soft" id="eval-slow-word" style="padding:4px 10px;font-size:12px;">🐢 0.7x 慢速示范</button>
                            </div>
                            <div style="display:flex;flex-direction:column;gap:8px;">
                              ${(activeWord.phonemes || [])
                                .map(
                                  (ph) => `
                                  <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:8px 10px;">
                                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px;">
                                      <strong style="font-family:ui-monospace,monospace;font-size:14px;">${escapeHtml(ph.symbol)}</strong>
                                      <span class="eval-word-chip ${ph.status}" style="margin:0;padding:1px 8px;font-size:11px;">${ph.score} 分</span>
                                    </div>
                                    <div style="font-size:12px;color:var(--muted);">${escapeHtml(ph.tip)}</div>
                                  </div>
                                `
                                )
                                .join('')}
                            </div>
                          </div>`
                       : ''
                   }

                   <div style="font-size:12px;color:var(--muted);background:var(--bg);padding:10px 12px;border-radius:10px;border:1px solid var(--border);">
                     <strong>✨ 连读与语调建议：</strong>${escapeHtml(evalRes.linkingTip || '保持自然语速，重点词适当加重。')}
                   </div>`
                : `<div style="text-align:center;padding:24px 14px;background:var(--bg);border-radius:14px;border:1px dashed var(--border);display:flex;flex-direction:column;gap:10px;align-items:center;">
                     <p style="font-size:14px;">还没有本句的音素级评测报告</p>
                     <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                       <button class="btn btn-primary" id="eval-start-rec">🎤 立即跟读并评测</button>
                       <button class="btn btn-soft" id="eval-demo-btn">✨ 一键查看音素级评测演示</button>
                     </div>
                   </div>`
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById('m-close').addEventListener('click', closeModal);
    document.getElementById('d-bg').addEventListener('click', (e) => { if (e.target.id === 'd-bg') closeModal(); });
    document.getElementById('eval-topup-btn')?.addEventListener('click', () => {
      closeModal();
      openUpsellModal(() => openEvalDrawer(episode, sent, onRecordAgain));
    });
    document.getElementById('eval-play-orig').addEventListener('click', () => speechEngine.speak(sent.en, { rate: store.state.playbackRate }));
    document.getElementById('eval-play-mine').addEventListener('click', () => {
      const ok = speechEngine.playRecording(recKey);
      if (!ok) showToast('还没有录制你的声音，先点击跟读录音吧');
    });
    document.getElementById('eval-re-record')?.addEventListener('click', () => {
      closeModal();
      onRecordAgain();
    });
    document.getElementById('eval-start-rec')?.addEventListener('click', () => {
      closeModal();
      onRecordAgain();
    });
    document.getElementById('eval-demo-btn')?.addEventListener('click', () => {
      evalRes = speechEngine.evaluatePronunciation(sent.en, '');
      // Auto-select the lowest-scoring word so user immediately sees phoneme coaching
      let minIdx = 0;
      evalRes.wordScores.forEach((w, i) => {
        if (w.score < evalRes.wordScores[minIdx].score) minIdx = i;
      });
      selectedWordIdx = minIdx;
      store.saveEvalScore(episode.id, sent.id, evalRes);
      renderDrawer();
    });
    document.querySelectorAll('[data-widx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedWordIdx = Number(btn.dataset.widx);
        renderDrawer();
      });
    });
    document.getElementById('eval-slow-word')?.addEventListener('click', () => {
      if (activeWord) speechEngine.speak(activeWord.word, { rate: 0.7 });
    });
  };

  if (evalRes?.wordScores?.length) {
    let minIdx = 0;
    evalRes.wordScores.forEach((w, i) => {
      if (w.score < evalRes.wordScores[minIdx].score) minIdx = i;
    });
    selectedWordIdx = minIdx;
  }
  renderDrawer();
}
