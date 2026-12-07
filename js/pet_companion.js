// 陪读小宠物模块（猫狗 4 选 1，自愿领养，注册/首次进入自动弹出，温柔型饥饿提醒）
import { store } from './store.js?v=20261206o';

export const PET_BREEDS = [
  {
    id: 'schnauzer',
    species: 'dog',
    breedName: '雪纳瑞',
    tag: '安静坐好的那种朋友，胡子里藏着一点小骄傲。',
    img: './assets/pets/schnauzer.png?v=1',
    bubbles: {
      adopted: [
        'Hi. 今天开始，我坐这儿就好。',
        '你想叫我什么？我想听你取的名字。',
        '你忙你的，我先认一下门。'
      ],
      happy: [
        '谢谢投喂。现在可以一起待一会儿了。',
        "Belly's full. 胡子都舒展了。",
        '刚刚那一口，刚刚好。'
      ],
      hungry: [
        '肚子有一点空。你要是也想读一会儿，我们可以一起换口粮。',
        '不急。只是想告诉你：我还在这儿。',
        'A little peckish. 你准备好了，我们再开始。'
      ],
      checkin: [
        '今天也来了。Good job，我们又往前走了一点。',
        '积分入账。我记下了。',
        '又打卡了。我在旁边，很稳。'
      ]
    }
  },
  {
    id: 'corgi',
    species: 'dog',
    breedName: '柯基',
    tag: '腿短、心很热，会把最好的位置留给你。',
    img: './assets/pets/corgi.png?v=1',
    bubbles: {
      adopted: [
        '我来啦。腿是短的，心是热的。',
        '名字交给你。想好了就叫我。',
        '这个位置我先占一下，等你。'
      ],
      happy: [
        '吃饱了，可以轻轻摇两下尾巴。',
        'Mmm，正好。我去垫子上躺一会儿。',
        'Satisfied. 暂时什么都不缺。'
      ],
      hungry: [
        '有一点想吃东西。你要是想学一会儿，我们一起换口粮？',
        '我不催。只是在门口转了一小圈。',
        "Whenever you're ready，我都在。"
      ],
      checkin: [
        '打卡成功。那我可以开心地转一圈。',
        '又见面了。We did it.',
        '这一步是我们一起走过来的。'
      ]
    }
  },
  {
    id: 'orange-cat',
    species: 'cat',
    breedName: '橘猫',
    tag: '心态很稳。你读你的，它晒它的。',
    img: './assets/pets/orange_cat.png?v=1',
    bubbles: {
      adopted: [
        '哦，是这儿啊。那我先趴一下。',
        '你想叫我什么都可以。我不着急。',
        'Hi. 阳光在这边就行。'
      ],
      happy: [
        '吃好了。现在只想慢成一摊。',
        'Perfect bite. 让我再眯一会儿。',
        '肚皮朝上，代表很满意。'
      ],
      hungry: [
        '开始想点心了。你读一点，我就能换口粮。',
        '不吵你。只是从枕头上抬头看了你一眼。',
        'A little hungry，但还不着急。'
      ],
      checkin: [
        '打卡了？很好。那我再躺回去。',
        '积分来了。Slow and steady，我们都喜欢。',
        '今天也见面了。这样就很好。'
      ]
    }
  },
  {
    id: 'ragdoll',
    species: 'cat',
    breedName: '布偶猫',
    tag: '软软地靠过来，不吵，只是想待在旁边。',
    img: './assets/pets/ragdoll.png?v=1',
    bubbles: {
      adopted: [
        '我可以靠过来吗？轻轻的那种。',
        '名字我想让你来取。取好了，我就在你手边。',
        'Hello. 我会很安静。'
      ],
      happy: [
        '吃饱了，可以继续靠着你。',
        "软成一团了。That's a yes.",
        '心里很安稳。'
      ],
      hungry: [
        '有一点点空。你要是想打卡，我们可以一起换一点口粮。',
        '我把脸贴过来，不是在催，只是在问。',
        'Whenever you have a moment，我就在这儿。'
      ],
      checkin: [
        '你来了。我把脑袋放回你手边。',
        '又往前走了一点点。轻声庆祝就好。',
        'Check-in done. 我们都在。'
      ]
    }
  }
];

export const PET_FOODS = [
  { id: 'daily-bowl', name: '日日口粮', en: 'Daily Bowl', desc: '日常换的主食', cost: 15, fullness: 30 },
  { id: 'window-biscuits', name: '窗边饼干', en: 'Window Biscuits', desc: '小奖励', cost: 10, fullness: 18 },
  { id: 'cottage-treats', name: '小屋加餐', en: 'Cottage Treats', desc: '加餐零食', cost: 25, fullness: 50 }
];

export const PET_REMINDERS = [
  {
    title: '{宠物名} 还在原来的位置',
    body: '不着急。你想来坐一会儿的时候，它就在。'
  },
  {
    title: '有一点想吃东西，但不催你',
    body: '如果今天也想打卡，口粮可以一起换。不想的话，过一会儿也没关系。'
  }
];

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getPetBreed(breedId) {
  return PET_BREEDS.find((b) => b.id === breedId) || PET_BREEDS[0];
}

export function getPetDisplayName(pet = store.getPetState()) {
  const custom = (pet.customName || '').trim();
  return custom || getPetBreed(pet.breedId).breedName;
}

function fillPetName(tpl, pet) {
  return tpl.replace(/\{宠物名\}/g, getPetDisplayName(pet));
}

function pickBubble(breed, category, pet) {
  const list = breed.bubbles[category] || breed.bubbles.adopted;
  const raw = list[Math.floor(Math.random() * list.length)];
  return fillPetName(raw, pet);
}

function syncHeaderPetButtons() {
  const pet = store.getPetState();
  const breed = getPetBreed(pet.breedId);
  const name = getPetDisplayName(pet);
  const hungry = pet.optedIn && pet.fullness <= 30;
  document.querySelectorAll('.tt-pet-trigger-btn').forEach((btn) => {
    if (pet.optedIn) {
      btn.innerHTML = `<img src="${breed.img}" alt="${escapeHtml(name)}" class="tt-pet-mini-av" /><span>${escapeHtml(name)}</span>${hungry ? '<i class="tt-pet-dot" aria-hidden="true"></i>' : ''}`;
    } else {
      btn.innerHTML = `<span>🐾 陪读小宠</span>`;
    }
  });
}

export function openPetModal({ isOnboarding = false } = {}) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  let currentBubble = '';
  const petInit = store.getPetState();
  const initBreed = getPetBreed(petInit.breedId);
  currentBubble = pickBubble(
    initBreed,
    isOnboarding ? 'adopted' : (petInit.fullness <= 30 ? 'hungry' : 'happy'),
    petInit
  );

  const close = () => {
    store.updatePet({ onboardingSeen: true });
    store.pendingPetOnboarding = false;
    const overlay = document.getElementById('tt-pet-overlay');
    if (overlay) overlay.remove();
    syncHeaderPetButtons();
  };

  const render = (bounce = false) => {
    const pet = store.getPetState();
    const breed = getPetBreed(pet.breedId);
    const displayName = getPetDisplayName(pet);
    const food = PET_FOODS.find((f) => f.id === pet.selectedFoodId) || PET_FOODS[0];
    const totalFood = Object.values(pet.pantry || {}).reduce((s, n) => s + n, 0);
    const isHungry = pet.fullness <= 30;
    const notifGranted = 'Notification' in window && Notification.permission === 'granted';

    let overlay = document.getElementById('tt-pet-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'tt-pet-overlay';
      overlay.className = 'tt-pet-overlay';
      modalRoot.appendChild(overlay);
    }

    const showFullRoom = !isOnboarding && pet.optedIn;

    overlay.innerHTML = `
      <div class="tt-pet-modal" role="dialog" aria-modal="true" aria-label="陪读小宠物">
        <div class="tt-pet-modal-head">
          <div>
            <h3>${isOnboarding ? '选一只陪读小伙伴' : '我的陪读小宠'}</h3>
            <p>${isOnboarding ? '自愿领养，学习打卡赚积分换口粮，也可以先直接学习' : '学习打卡赚积分 · 兑换口粮投喂 · 随时可收起'}</p>
          </div>
          <button type="button" class="tt-pet-close-btn" id="tt-pet-close" aria-label="关闭">✕</button>
        </div>

        <div class="tt-pet-body ${showFullRoom ? 'has-room' : ''}">
          <div class="tt-pet-stage-col">
            <div class="tt-pet-stage ${isHungry && pet.optedIn ? 'is-hungry' : ''}">
              <div class="tt-pet-bubble">${escapeHtml(currentBubble)}</div>
              <div class="tt-pet-avatar-wrap ${bounce ? 'bounce' : ''}">
                <img src="${breed.img}" alt="${escapeHtml(displayName)}" />
              </div>
              <div class="tt-pet-name-row">
                <span>${escapeHtml(displayName)}</span>
                ${(pet.customName || '').trim() ? `<span class="tt-pet-breed-sub">· ${escapeHtml(breed.breedName)}</span>` : ''}
              </div>
              <div class="tt-pet-tag">${escapeHtml(breed.tag)}</div>
            </div>

            ${showFullRoom ? `
              <div class="tt-pet-meter">
                <div class="tt-pet-meter-head">
                  <span>饱腹度</span>
                  <strong class="mono">${pet.fullness}%</strong>
                </div>
                <div class="tt-pet-meter-track">
                  <div class="tt-pet-meter-fill" style="width:${pet.fullness}%;"></div>
                </div>
              </div>

              <div class="tt-pet-wallet">
                <div class="tt-pet-wallet-box">
                  <div class="tt-pet-wallet-val mono">${pet.points}</div>
                  <div class="tt-pet-wallet-lbl">学习积分</div>
                </div>
                <div class="tt-pet-wallet-box">
                  <div class="tt-pet-wallet-val mono">${totalFood}</div>
                  <div class="tt-pet-wallet-lbl">现有口粮（份）</div>
                </div>
              </div>

              <div class="tt-pet-food-grid">
                ${PET_FOODS.map((f) => `
                  <button type="button" class="tt-pet-food-card ${pet.selectedFoodId === f.id ? 'active' : ''}" data-fid="${f.id}">
                    <b>${f.name}</b>
                    <small>${f.en}</small>
                    <div class="tt-pet-food-meta">
                      <span class="mono">${f.cost} 分</span>
                      <span class="mono">余 ${pet.pantry?.[f.id] || 0}</span>
                    </div>
                  </button>
                `).join('')}
              </div>

              <div class="tt-pet-actions">
                <button type="button" class="tt-pet-act-btn" id="tt-pet-buy">🥣 ${food.cost} 积分换「${food.name}」</button>
                <button type="button" class="tt-pet-act-btn feed" id="tt-pet-feed">💛 投喂「${food.name}」</button>
              </div>
            ` : ''}
          </div>

          <div class="tt-pet-picker-col">
            <div class="tt-pet-section-title">
              <span>选择品种（4 选 1）</span>
              <span class="tt-pet-section-sub">领养后自己取名</span>
            </div>

            <div class="tt-pet-breed-grid">
              ${PET_BREEDS.map((b) => `
                <button type="button" class="tt-pet-breed-card ${pet.breedId === b.id ? 'active' : ''}" data-bid="${b.id}">
                  <img src="${b.img}" alt="${b.breedName}" />
                  <div>
                    <b>${b.breedName}</b>
                    <span>${b.tag}</span>
                  </div>
                </button>
              `).join('')}
            </div>

            <div class="tt-pet-name-input-row">
              <input type="text" class="tt-pet-name-input" id="tt-pet-name-input" placeholder="给它取个名字（留空则称呼品种）" value="${escapeHtml(pet.customName || '')}" maxlength="14" />
              ${!isOnboarding ? `<button type="button" class="tt-pet-pill primary" id="tt-pet-save-name">保存</button>` : ''}
            </div>

            ${isOnboarding ? `
              <div class="tt-pet-onboard-foot">
                <button type="button" class="tt-pet-pill primary lg" id="tt-pet-adopt-confirm">领养它，进入自习室</button>
                <button type="button" class="tt-pet-pill ghost" id="tt-pet-skip">暂时不养，直接学习</button>
              </div>
            ` : `
              <div class="tt-pet-settings-row">
                <button type="button" class="tt-pet-pill" id="tt-pet-notif-btn">
                  ${notifGranted ? '🔔 手机/浏览器提醒已开启' : '🔔 开启饿了轻提醒'}
                </button>
                ${pet.optedIn
                  ? `<button type="button" class="tt-pet-pill ghost" id="tt-pet-pause">暂时不养（收起）</button>`
                  : `<button type="button" class="tt-pet-pill primary" id="tt-pet-adopt-confirm">开启领养</button>`
                }
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    // Bind events
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };
    overlay.querySelector('#tt-pet-close')?.addEventListener('click', close);

    overlay.querySelectorAll('.tt-pet-breed-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextBreed = getPetBreed(btn.dataset.bid);
        const nameInput = overlay.querySelector('#tt-pet-name-input')?.value?.trim() || '';
        const updated = store.updatePet({
          breedId: nextBreed.id,
          customName: nameInput,
          ...(isOnboarding ? {} : { optedIn: true })
        });
        currentBubble = pickBubble(nextBreed, 'adopted', updated);
        render(true);
      });
    });

    overlay.querySelectorAll('.tt-pet-food-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.updatePet({ selectedFoodId: btn.dataset.fid });
        render(false);
      });
    });

    overlay.querySelector('#tt-pet-save-name')?.addEventListener('click', () => {
      const val = overlay.querySelector('#tt-pet-name-input')?.value?.trim() || '';
      const updated = store.updatePet({ customName: val });
      currentBubble = val ? `好，那以后我就叫 ${val}。` : pickBubble(getPetBreed(updated.breedId), 'adopted', updated);
      render(true);
      syncHeaderPetButtons();
    });

    overlay.querySelector('#tt-pet-adopt-confirm')?.addEventListener('click', () => {
      const val = overlay.querySelector('#tt-pet-name-input')?.value?.trim() || '';
      store.updatePet({
        optedIn: true,
        onboardingSeen: true,
        customName: val,
        lastDecayAt: Date.now()
      });
      close();
    });

    overlay.querySelector('#tt-pet-skip')?.addEventListener('click', () => {
      store.updatePet({ optedIn: false, onboardingSeen: true });
      close();
    });

    overlay.querySelector('#tt-pet-pause')?.addEventListener('click', () => {
      store.updatePet({ optedIn: false, onboardingSeen: true });
      hidePetHungerBanner();
      close();
    });

    overlay.querySelector('#tt-pet-buy')?.addEventListener('click', () => {
      const cur = store.getPetState();
      const f = PET_FOODS.find((x) => x.id === cur.selectedFoodId) || PET_FOODS[0];
      if ((cur.points || 0) < f.cost) {
        currentBubble = pickBubble(getPetBreed(cur.breedId), 'hungry', cur);
        render(false);
        return;
      }
      const nextPantry = { ...(cur.pantry || {}) };
      nextPantry[f.id] = (nextPantry[f.id] || 0) + 1;
      store.updatePet({ points: cur.points - f.cost, pantry: nextPantry });
      currentBubble = `换好了一份${f.name} · ${f.en}。`;
      render(true);
    });

    overlay.querySelector('#tt-pet-feed')?.addEventListener('click', () => {
      const cur = store.getPetState();
      const f = PET_FOODS.find((x) => x.id === cur.selectedFoodId) || PET_FOODS[0];
      const count = cur.pantry?.[f.id] || 0;
      if (count <= 0) {
        currentBubble = `${f.name} 暂时没有存货，先用积分换一份吧。`;
        render(false);
        return;
      }
      const nextPantry = { ...(cur.pantry || {}) };
      nextPantry[f.id] = count - 1;
      const updated = store.updatePet({
        pantry: nextPantry,
        fullness: Math.min(100, (cur.fullness || 0) + f.fullness),
        lastDecayAt: Date.now()
      });
      currentBubble = pickBubble(getPetBreed(updated.breedId), 'happy', updated);
      hidePetHungerBanner();
      render(true);
      syncHeaderPetButtons();
    });

    overlay.querySelector('#tt-pet-notif-btn')?.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        currentBubble = '当前浏览器暂不支持系统通知，我会在站内轻轻提醒你。';
        render(false);
        return;
      }
      const perm = await Notification.requestPermission();
      const cur = store.getPetState();
      const b = getPetBreed(cur.breedId);
      if (perm === 'granted') {
        const tpl = PET_REMINDERS[0];
        new Notification(fillPetName(tpl.title, cur), {
          body: fillPetName(tpl.body, cur),
          icon: b.img
        });
        currentBubble = '提醒已开启。不着急，你想来的时候我都在。';
      } else {
        currentBubble = '没关系，我会只在站内轻轻提醒你。';
      }
      render(false);
    });
  };

  render(false);
}

export function maybeTriggerPetOnboarding() {
  const pet = store.getPetState();
  if (pet.onboardingSeen && !store.pendingPetOnboarding) return;
  if (document.getElementById('tt-pet-overlay')) return;
  setTimeout(() => {
    const latest = store.getPetState();
    if (!latest.onboardingSeen || store.pendingPetOnboarding) {
      openPetModal({ isOnboarding: true });
    }
  }, 360);
}

export function hidePetHungerBanner() {
  const el = document.getElementById('tt-pet-hungry-banner');
  if (el) el.remove();
}

export function checkPetHungerReminder(navigate) {
  const pet = store.getPetState();
  if (!pet.optedIn || !pet.onboardingSeen) return;
  if (pet.fullness > 30) return;

  const now = Date.now();
  // Remind at most once every 6 hours so it stays gentle and never nags
  if (now - (pet.lastRemindedAt || 0) < 6 * 3600000) return;

  const tpl = PET_REMINDERS[(pet.reminderIdx || 0) % PET_REMINDERS.length];
  const title = fillPetName(tpl.title, pet);
  const body = fillPetName(tpl.body, pet);
  const breed = getPetBreed(pet.breedId);

  store.updatePet({
    reminderIdx: (pet.reminderIdx || 0) + 1,
    lastRemindedAt: now
  });

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: breed.img });
    } catch {}
  }

  hidePetHungerBanner();
  const banner = document.createElement('div');
  banner.id = 'tt-pet-hungry-banner';
  banner.className = 'tt-pet-hungry-banner';
  banner.innerHTML = `
    <img src="${breed.img}" alt="${escapeHtml(getPetDisplayName(pet))}" />
    <div class="tt-pet-hb-txt">
      <b>${escapeHtml(title)}</b>
      <span>${escapeHtml(body)}</span>
    </div>
    <button type="button" class="tt-pet-pill primary" id="tt-pet-hb-go">看看它</button>
    <button type="button" class="tt-pet-hb-x" id="tt-pet-hb-close" aria-label="关闭">✕</button>
  `;
  document.body.appendChild(banner);
  requestAnimationFrame(() => banner.classList.add('show'));

  banner.querySelector('#tt-pet-hb-go')?.addEventListener('click', () => {
    hidePetHungerBanner();
    openPetModal({ isOnboarding: false });
  });
  banner.querySelector('#tt-pet-hb-close')?.addEventListener('click', hidePetHungerBanner);
}
