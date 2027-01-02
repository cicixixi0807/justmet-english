// Justmet · TalkTalk 四宠动态陪伴系统（Darcy / Biscuit / Momo / Luna）
// 包含：登录后精致领养弹窗、纯白悬浮陪伴球、无框透明动态互动屋、与学习打卡/生词/完课联动的零食币养成闭环
import { store, showToast, isTrialMode } from './store.js?v=20270102a';

const V = '20270102a';

export const PET_BREEDS = [
  {
    id: 'schnauzer',
    defaultName: 'Darcy',
    breedName: '雪纳瑞',
    subtitle: '雪纳瑞 · 贴心暖男',
    live: {
      idle: `./assets/pets/darcy_live/darcy_idle.webp?v=${V}`,
      pat: `./assets/pets/darcy_live/darcy_pat.webp?v=${V}`,
      celebrate: `./assets/pets/darcy_live/darcy_celebrate.webp?v=${V}`,
      hungry: `./assets/pets/darcy_live/darcy_hungry.webp?v=${V}`,
      sleepy: `./assets/pets/darcy_live/darcy_sleepy.webp?v=${V}`
    },
    lines: {
      idle: ['Hi! 今天状态满格，一起跟读 1 期口语吧～', '我在这儿陪你呢，慢慢练就好。'],
      pat: ['被摸头啦，好开心～亲密度 +2', '嘿嘿，胡子都舒服得翘起来了～'],
      celebrate: ['太棒了！零食币到账，我为你鼓掌！', '今天也很努力呢，奖励自己一颗小零食～'],
      hungry: ['肚子有点空…练完 1 期换小零食给我好不好？', '有点饿啦，一起学 5 分钟攒点零食币吧～'],
      sleepy: ['夜深啦，早点休息，明天继续一起打卡哦～', '有点犯困啦…学完这句就去睡吧～']
    }
  },
  {
    id: 'corgi',
    defaultName: 'Biscuit',
    breedName: '柯基',
    subtitle: '柯基 · 元气小太阳',
    live: {
      idle: `./assets/pets/corgi_live/corgi_idle.webp?v=${V}`,
      pat: `./assets/pets/corgi_live/corgi_pat.webp?v=${V}`,
      celebrate: `./assets/pets/corgi_live/corgi_celebrate.webp?v=${V}`,
      hungry: `./assets/pets/corgi_live/corgi_hungry.webp?v=${V}`,
      sleepy: `./assets/pets/corgi_live/corgi_sleepy.webp?v=${V}`
    },
    lines: {
      idle: ['Hi! 今天元气满满，一起开口跟读吧～', '尾巴已经摇起来啦，准备开始学习了吗？'],
      pat: ['被摸头超开心！亲密度 +2', '再来一下嘛～最喜欢和你贴贴了！'],
      celebrate: ['耶！双爪欢呼，我们又完成了一步！', '零食币到手，今天也要元气打卡！'],
      hungry: ['肚子咕噜咕噜响了…学一期换零食好不好？', '有点没力气摇尾巴啦，投喂我一口吧～'],
      sleepy: ['困得睁不开眼啦…早点睡，明天见～', '打个小盹等你，明天继续加油哦～']
    }
  },
  {
    id: 'orange-cat',
    defaultName: 'Momo',
    breedName: '小蜜蜂橘猫',
    subtitle: '小蜜蜂橘猫 · 治愈小吃货',
    live: {
      idle: `./assets/pets/orange_cat_live/orange_cat_idle.webp?v=${V}`,
      pat: `./assets/pets/orange_cat_live/orange_cat_pat.webp?v=${V}`,
      celebrate: `./assets/pets/orange_cat_live/orange_cat_celebrate.webp?v=${V}`,
      hungry: `./assets/pets/orange_cat_live/orange_cat_hungry.webp?v=${V}`,
      sleepy: `./assets/pets/orange_cat_live/orange_cat_sleepy.webp?v=${V}`
    },
    lines: {
      idle: ['喵～阳光刚好，一起轻松练一期英语吧～', '小蜜蜂翅膀准备就绪，今天学哪一期呀？'],
      pat: ['呼噜呼噜…被摸头太治愈啦！亲密度 +2', '眯眼享受中～你继续学，我陪着你。'],
      celebrate: ['挥爪庆祝！小鱼干和零食币都在向我们招手～', '超厉害！奖励你一个招财猫好运挥爪！'],
      hungry: ['小肚皮空空啦…跟读一会儿换小零食好不好？', '歪头看你，今天有我的小点心吗？'],
      sleepy: ['小脑袋点呀点…今晚早点休息哦～', '困啦困啦，明天睡醒继续陪你练口语～']
    }
  },
  {
    id: 'ragdoll',
    defaultName: 'Luna',
    breedName: '布偶猫',
    subtitle: '布偶猫 · 温柔优雅派',
    live: {
      idle: `./assets/pets/ragdoll_live/ragdoll_idle.webp?v=${V}`,
      pat: `./assets/pets/ragdoll_live/ragdoll_pat.webp?v=${V}`,
      celebrate: `./assets/pets/ragdoll_live/ragdoll_celebrate.webp?v=${V}`,
      hungry: `./assets/pets/ragdoll_live/ragdoll_hungry.webp?v=${V}`,
      sleepy: `./assets/pets/ragdoll_live/ragdoll_sleepy.webp?v=${V}`
    },
    lines: {
      idle: ['Hello～安静靠在你身边，慢慢练就好。', '今天的节奏很舒服，一起读几句吧～'],
      pat: ['轻轻蹭蹭你～亲密度 +2', '好温柔的摸摸头，心里暖暖的。'],
      celebrate: ['优雅挥爪为你庆祝！零食币 +25 啦～', '又进步了一点点，真为你开心～'],
      hungry: ['有一点点饿了呢…学完这一期给我点小零食吧？', '轻轻看你一眼，不催你，准备好了再开始～'],
      sleepy: ['夜深了，早点休息才能保持好状态哦～', '先打个盹啦，明天我们继续不见不散～']
    }
  }
];

export function getBreedById(id) {
  return PET_BREEDS.find((b) => b.id === id) || PET_BREEDS[0];
}

export function getAdoptedPet() {
  const pet = store.getPetState();
  if (!pet || !pet.optedIn) return null;
  const breed = getBreedById(pet.breed);
  return {
    ...pet,
    breedObj: breed,
    displayName: pet.name || breed.defaultName
  };
}

/** 供新手引导气泡等提醒处联动当前领养宠物形象（未领养时默认回落至灵动侧脸 Darcy） */
export function getCompanionAvatarUrl() {
  const adopted = getAdoptedPet();
  if (adopted) return adopted.breedObj.live.idle;
  return './assets/scenes/darcy_frames/f36.webp';
}

export function getCompanionDisplayName() {
  const adopted = getAdoptedPet();
  return adopted ? adopted.displayName : 'Darcy';
}

function getBaseMood(pet) {
  const fullness = pet.fullness ?? 80;
  if (fullness < 40) return 'hungry';
  const hr = new Date().getHours();
  if (hr >= 23 || hr < 6) return 'sleepy';
  return 'idle';
}

function getIntimacyLevel(intimacy = 0) {
  return Math.min(20, Math.floor(intimacy / 40) + 1);
}

function pickLine(breed, mood) {
  const arr = breed.lines[mood] || breed.lines.idle;
  return arr[Math.floor(Math.random() * arr.length)];
}

let tempOrbMood = null;
let tempOrbTimer = null;
let orbMounted = false;

function flashOrbMood(mood, ms = 4200) {
  tempOrbMood = mood;
  if (tempOrbTimer) clearTimeout(tempOrbTimer);
  refreshPetOrb();
  tempOrbTimer = setTimeout(() => {
    tempOrbMood = null;
    refreshPetOrb();
  }, ms);
}

/** 紧凑精致的登录后领养弹窗（桌面 + 手机自适应） */
export function openPetAdoptionModal(options = {}) {
  const { onDone, isSwitch = false } = options;
  if (document.getElementById('jm-pet-adopt-bg')) return;

  const petState = store.getPetState();
  let selectedId = petState.breed || 'schnauzer';

  const bg = document.createElement('div');
  bg.id = 'jm-pet-adopt-bg';
  bg.className = 'jm-pet-modal-bg';
  bg.innerHTML = `
    <div class="jm-pet-adopt-card" role="dialog" aria-modal="true">
      <button type="button" class="jm-pet-close" id="jm-adopt-x" aria-label="关闭">✕</button>
      <div class="jm-pet-adopt-title">${isSwitch ? '更换你的英语陪读伙伴' : '领养一只你的专属英语陪读伙伴'}</div>
      <p class="jm-pet-adopt-copy">每次学完课程、跟读或收藏生词，都能攒零食币喂养它；记得常回来看看，别让它饿肚子啦。</p>
      <div class="jm-pet-adopt-grid" id="jm-adopt-grid">
        ${PET_BREEDS.map(
          (b) => `
          <button type="button" class="jm-pet-choice ${b.id === selectedId ? 'is-sel' : ''}" data-breed="${b.id}">
            <img src="${b.live.idle}" alt="${b.defaultName}" />
            <div class="jm-pet-choice-nm">${b.defaultName}</div>
            <div class="jm-pet-choice-sb">${b.subtitle}</div>
          </button>
        `
        ).join('')}
      </div>
      <button type="button" class="jm-pet-primary-btn" id="jm-adopt-confirm">就选它陪我学习 →</button>
      ${isSwitch ? '' : '<button type="button" class="jm-pet-skip-btn" id="jm-adopt-skip">暂不领养，先去逛课程</button>'}
    </div>
  `;

  document.body.appendChild(bg);

  const close = (adopted) => {
    bg.remove();
    if (typeof onDone === 'function') onDone(adopted);
  };

  bg.querySelectorAll('.jm-pet-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedId = btn.dataset.breed;
      bg.querySelectorAll('.jm-pet-choice').forEach((b) => b.classList.toggle('is-sel', b.dataset.breed === selectedId));
    });
  });

  bg.querySelector('#jm-adopt-confirm')?.addEventListener('click', () => {
    const breed = getBreedById(selectedId);
    const cur = store.getPetState();
    store.updatePet({
      optedIn: true,
      prompted: true,
      orbHidden: false,
      breed: breed.id,
      name: breed.defaultName,
      fullness: cur.optedIn ? (cur.fullness ?? 85) : 85,
      points: cur.optedIn ? (cur.points ?? 60) : Math.max(60, cur.points || 0),
      intimacy: cur.optedIn ? (cur.intimacy ?? 10) : 10,
      lastDecayAt: Date.now()
    });
    mountPetCompanionOrb();
    flashOrbMood('celebrate', 4000);
    showToast(`${breed.defaultName} 已加入你的自习室，随时陪你练口语 🐾`);
    close(true);
  });

  const skipHandler = () => {
    if (!isSwitch) {
      store.updatePet({ prompted: true });
    }
    close(false);
  };
  bg.querySelector('#jm-adopt-skip')?.addEventListener('click', skipHandler);
  bg.querySelector('#jm-adopt-x')?.addEventListener('click', skipHandler);
  bg.addEventListener('click', (e) => {
    if (e.target === bg) skipHandler();
  });
}

/** 首次登录进入板块页时自动触发领养弹窗（返回 true 表示已弹出，调用方可在回调中衔接新手引导） */
export function maybeShowPetAdoptionModal(onAfterModal) {
  if (isTrialMode()) return false;
  const pet = store.getPetState();
  if (pet.optedIn || pet.prompted) return false;
  openPetAdoptionModal({ onDone: onAfterModal, isSwitch: false });
  return true;
}

/** 无框透明动态宠物陪伴互动屋弹窗 */
export function openPetCompanionModal() {
  const adopted = getAdoptedPet();
  if (!adopted) {
    openPetAdoptionModal({ isSwitch: false });
    return;
  }
  if (document.getElementById('jm-pet-room-bg')) return;

  let currentMood = getBaseMood(adopted);
  let moodTimer = null;

  const bg = document.createElement('div');
  bg.id = 'jm-pet-room-bg';
  bg.className = 'jm-pet-modal-bg';

  const renderRoom = () => {
    const p = getAdoptedPet();
    if (!p) return;
    const b = p.breedObj;
    const fullness = Math.round(p.fullness ?? 80);
    const intimacy = p.intimacy ?? 10;
    const lv = getIntimacyLevel(intimacy);
    const points = p.points ?? 0;
    const statusText =
      fullness < 40 ? '有点饿啦' : currentMood === 'sleepy' ? '犯困打盹' : currentMood === 'celebrate' ? '开心庆祝' : '元气满满';

    bg.innerHTML = `
      <div class="jm-pet-room-card" role="dialog" aria-modal="true">
        <div class="jm-pet-room-head">
          <div class="jm-pet-room-id">
            <strong>${p.displayName}</strong>
            <span class="jm-pet-pill ${fullness < 40 ? 'is-warn' : ''}">${statusText}</span>
          </div>
          <div class="jm-pet-room-right">
            <span class="jm-pet-coin-badge">🍪 ${points} 零食币</span>
            <button type="button" class="jm-pet-close-inline" id="jm-room-x" aria-label="关闭">✕</button>
          </div>
        </div>

        <div class="jm-pet-speech" id="jm-pet-speech">"${pickLine(b, currentMood)}"</div>

        <div class="jm-pet-stage" id="jm-pet-stage" title="点击摸摸头">
          <img id="jm-pet-live-img" src="${b.live[currentMood]}" alt="${p.displayName}" />
        </div>
        <div class="jm-pet-stage-hint">点一下 ${p.displayName} 摸摸头 · 亲密度 +2</div>

        <div class="jm-pet-stats">
          <div class="jm-pet-stat-item">
            <div class="jm-pet-stat-row"><span>饱腹值</span><strong>${fullness}%</strong></div>
            <div class="jm-pet-bar"><i style="width:${fullness}%;background:${fullness < 40 ? '#F59E0B' : '#22C55E'}"></i></div>
          </div>
          <div class="jm-pet-stat-item">
            <div class="jm-pet-stat-row"><span>亲密度 · Lv.${lv}</span><strong>${intimacy}</strong></div>
            <div class="jm-pet-bar"><i style="width:${Math.min(100, ((intimacy % 40) / 40) * 100)}%;background:#E25B84"></i></div>
          </div>
        </div>

        <div class="jm-pet-actions">
          <button type="button" class="jm-pet-primary-btn" id="jm-pet-feed">🍪 投喂小零食（-15 币）</button>
          <div class="jm-pet-sub-acts">
            <button type="button" class="jm-pet-ghost-btn" id="jm-pet-switch">更换伙伴</button>
            <button type="button" class="jm-pet-ghost-btn" id="jm-pet-hide">暂时收起悬浮球</button>
          </div>
        </div>
      </div>
    `;

    bg.querySelector('#jm-room-x')?.addEventListener('click', () => bg.remove());
    bg.querySelector('#jm-pet-stage')?.addEventListener('click', () => {
      const cur = store.getPetState();
      store.updatePet({ intimacy: (cur.intimacy || 0) + 2 });
      currentMood = 'pat';
      if (moodTimer) clearTimeout(moodTimer);
      renderRoom();
      // Floating +2 heart burst
      const stage = bg.querySelector('#jm-pet-stage');
      if (stage) {
        const fx = document.createElement('span');
        fx.className = 'jm-pet-float-fx';
        fx.textContent = '+2 ♥';
        stage.appendChild(fx);
        setTimeout(() => fx.remove(), 900);
      }
      moodTimer = setTimeout(() => {
        currentMood = getBaseMood(store.getPetState());
        if (document.getElementById('jm-pet-room-bg')) renderRoom();
      }, 3600);
    });

    bg.querySelector('#jm-pet-feed')?.addEventListener('click', () => {
      const cur = store.getPetState();
      const pts = cur.points || 0;
      if (pts < 15) {
        showToast('零食币不够啦，去听 1 期课或收藏生词就能攒币哦～');
        return;
      }
      store.updatePet({
        points: pts - 15,
        fullness: Math.min(100, (cur.fullness ?? 80) + 25),
        intimacy: (cur.intimacy || 0) + 8,
        lastDecayAt: Date.now()
      });
      currentMood = 'celebrate';
      flashOrbMood('celebrate', 4500);
      if (moodTimer) clearTimeout(moodTimer);
      renderRoom();
      showToast(`投喂成功！${p.displayName} 饱腹值 +25%，亲密度 +8 🎉`);
      moodTimer = setTimeout(() => {
        currentMood = getBaseMood(store.getPetState());
        if (document.getElementById('jm-pet-room-bg')) renderRoom();
      }, 4200);
    });

    bg.querySelector('#jm-pet-switch')?.addEventListener('click', () => {
      bg.remove();
      openPetAdoptionModal({
        isSwitch: true,
        onDone: () => refreshPetOrb()
      });
    });

    bg.querySelector('#jm-pet-hide')?.addEventListener('click', () => {
      store.updatePet({ orbHidden: true });
      bg.remove();
      refreshPetOrb();
      showToast('已收起宠物悬浮球，随时可点击侧边小标签呼出');
    });
  };

  bg.addEventListener('click', (e) => {
    if (e.target === bg) bg.remove();
  });

  document.body.appendChild(bg);
  renderRoom();
}

/** 刷新右下角纯白背景悬浮陪伴球（支持收起为极简小耳标，不遮挡学习区） */
export function refreshPetOrb() {
  const hash = window.location.hash || '';
  const onStudyRoute = hash.startsWith('#/library') || hash.startsWith('#/episode/') || hash.startsWith('#/vocab');
  let wrap = document.getElementById('jm-pet-orb-wrap');

  if (!onStudyRoute || isTrialMode()) {
    if (wrap) wrap.style.display = 'none';
    return;
  }

  const adopted = getAdoptedPet();
  if (!adopted) {
    if (wrap) wrap.style.display = 'none';
    return;
  }

  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'jm-pet-orb-wrap';
    wrap.className = 'jm-pet-orb-wrap';
    document.body.appendChild(wrap);
  }
  wrap.style.display = 'flex';
  wrap.classList.toggle('is-practice', hash.startsWith('#/episode/'));

  if (adopted.orbHidden) {
    wrap.innerHTML = `<button type="button" class="jm-pet-mini-tab" id="jm-pet-reopen" title="呼出 ${adopted.displayName}">🐾</button>`;
    wrap.querySelector('#jm-pet-reopen')?.addEventListener('click', () => {
      store.updatePet({ orbHidden: false });
      refreshPetOrb();
    });
    return;
  }

  const mood = tempOrbMood || getBaseMood(adopted);
  const dotCls = mood === 'hungry' ? 'is-hungry' : mood === 'sleepy' ? 'is-sleepy' : 'is-happy';
  wrap.innerHTML = `
    <button type="button" class="jm-pet-orb" id="jm-pet-orb-btn" title="点开看看 ${adopted.displayName}">
      <img src="${adopted.breedObj.live[mood]}" alt="${adopted.displayName}" />
      <span class="jm-pet-orb-dot ${dotCls}"></span>
    </button>
  `;
  wrap.querySelector('#jm-pet-orb-btn')?.addEventListener('click', openPetCompanionModal);
}

export function mountPetCompanionOrb() {
  if (!orbMounted) {
    orbMounted = true;
    window.addEventListener('hashchange', refreshPetOrb);
    window.addEventListener('jm:pet-reward', (e) => {
      const { points, reason } = e.detail || {};
      if (!getAdoptedPet()) return;
      flashOrbMood('celebrate', 4500);
      if (points && reason) {
        showToast(`${reason}，零食币 +${points} 🍪`);
      }
    });
  }
  refreshPetOrb();
}
