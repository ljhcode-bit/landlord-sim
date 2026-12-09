// petit-stamina-hunger.js — AQUARIA v43 STEP 1 Core Life Loop
// 1) [🍎 기운 100 / 100] 좌상단 둥근 프로그레스 캡슐 바 (70~100 에메랄드 -> 30 이하 주황 -> 10 이하 빨강 깜빡임 + 신속 버프 타이머)
// 2) 행동별 기운 소모 (나무 흔들기 -8, 텃밭 파기·파종·수확 -5, 물주기 -3, 작살·어망 사냥 -7, 광석·벌목 -10 / 걷기·대화·상점·사진·맵 꾸미기 0!)
// 3) 기운 부족 시 채집 제한 + 배 움켜쥐는 꼬르륵 탈진 모션 + [🍖 꼬르륵... 배가 고파서 힘이 없어요!] 말풍선 + [🍑 맛있는 간식 먹고 힘내기!] 원터치 퀵 트레이 + 뭉치 대장 무료 주먹밥 안전장치!
// 4) 1.4초 두 손 3D 과일/요리 시식(먹방) 애니메이션 + 카페 화덕 특제 요리 3종 + 배치한 침대·썬베드·스윙체어 휴식(+8/초) 무료 회복!

import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon, getBaked3DIconUrl } from './petit-glb-icon-studio.js';
import { clampToConnectedDomes } from './petit-deepsea-hunting.js';
import { CRYSTAL_DOME_RADIUS } from './petit-mesh-factory.js';

export const ENERGY_COSTS = {
  TREE_SHAKE: 8,
  FARM_WORK: 5,
  WATERING: 3,
  DEEPSEA_HUNT: 7,
  HEAVY_CHOP_MINE: 10,
  DECORATOR_MOVE: 0
};

export const EDIBLE_ITEMS_CATALOG = [
  // 1) 생과일 (+18 기운 회복)
  { id: 'fruit_golden_mango', name: '황금 망고', iconKey: 'fruit_golden_mango', energyGain: 18, speedBuffSec: 0, glbKey: 'fruit_golden_mango', kind: 'fruit', desc: '달콤한 과즙이 가득한 황금 망고' },
  { id: 'fruit_ruby_apple', name: '루비 사과', iconKey: 'fruit_ruby_apple', energyGain: 18, speedBuffSec: 0, glbKey: 'fruit_ruby_apple', kind: 'fruit', desc: '아삭아삭 상큼한 루비 사과' },
  { id: 'fruit_coral_peach', name: '코랄 복숭아', iconKey: 'fruit_coral_peach', energyGain: 18, speedBuffSec: 0, glbKey: 'fruit_coral_peach', kind: 'fruit', desc: '폭신하고 향긋한 코랄 복숭아' },
  { id: 'herb_berry', name: '별빛 산호열매', iconKey: 'item_star_berry', energyGain: 18, speedBuffSec: 0, glbKey: 'item_star_berry', kind: 'fruit', desc: '입안에서 톡톡 튀는 별빛 산호열매' },

  // 2) 온실 텃밭 농작물 (+15 기운 회복)
  { id: 'golden_rice', name: '루비 산호 딸기', iconKey: 'item_star_berry', energyGain: 15, speedBuffSec: 0, glbKey: 'item_star_berry', kind: 'crop', desc: '온실에서 갓 수확한 산호 딸기' },
  { id: 'honey_carrot', name: '황금 진주 옥수수', iconKey: 'fruit_golden_mango', energyGain: 15, speedBuffSec: 0, glbKey: 'fruit_golden_mango', kind: 'crop', desc: '고소하게 톡톡 터지는 진주 옥수수' },
  { id: 'star_berry', name: '태양 불꽃 토마토', iconKey: 'fruit_ruby_apple', energyGain: 15, speedBuffSec: 0, glbKey: 'fruit_ruby_apple', kind: 'crop', desc: '영양 만점 통통한 해저 토마토' },
  { id: 'honey_pumpkin', name: '오로라 버블 포도', iconKey: 'fruit_coral_peach', energyGain: 15, speedBuffSec: 0, glbKey: 'fruit_coral_peach', kind: 'crop', desc: '새콤달콤 시원한 버블 포도송이' },

  // 3) 노천 카페 화덕 특제 요리 (+40 / +65 / +100 + 속도 25% 버프!)
  { id: 'food_seaweed_onigiri', name: '따끈한 해초 주먹밥', iconKey: 'seed_jewel_heart', energyGain: 40, speedBuffSec: 0, glbKey: 'seed_jewel_heart', kind: 'dish', desc: '뭉치 대장님표 든든한 해초 주먹밥' },
  { id: 'sea_kelp_stew', name: '해초 보양 수프', iconKey: 'item_rainbow_shell', energyGain: 50, speedBuffSec: 0, glbKey: 'item_rainbow_shell', kind: 'dish', desc: '속이 확 풀리는 따끈한 해초 보양 수프' },
  { id: 'food_fruit_cream_tart', name: '달콤 과일 생크림 타르트', iconKey: 'fruit_coral_peach', energyGain: 65, speedBuffSec: 0, glbKey: 'fruit_coral_peach', kind: 'dish', desc: '생크림 위에 과일을 듬뿍 올린 타르트' },
  { id: 'food_golden_seafood_porridge', name: '황금 복어 해물 영양죽', iconKey: 'fruit_golden_mango', energyGain: 100, speedBuffSec: 180, glbKey: 'fruit_golden_mango', kind: 'dish', desc: '기운 100 완충 + 3분간 이동·수영 속도 25% 증가!' }
];

export const CAFE_COOKING_RECIPES = [
  {
    id: 'cook_onigiri',
    outputId: 'food_seaweed_onigiri',
    name: '따끈한 해초 주먹밥',
    glbKey: 'seed_jewel_heart',
    badge: '기운 +40 회복',
    desc: '푸른 해초와 신선한 온실 작물로 빚은 든든한 주먹밥이에요.',
    reqs: [
      { label: '푸른 해조 1개', matchIds: ['seaweed'], qty: 1 },
      { label: '온실 작물 또는 과일 1개', matchIds: ['golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin', 'fruit_golden_mango', 'fruit_ruby_apple', 'fruit_coral_peach', 'herb_berry'], qty: 1 }
    ]
  },
  {
    id: 'cook_fruit_tart',
    outputId: 'food_fruit_cream_tart',
    name: '달콤 과일 생크림 타르트',
    glbKey: 'fruit_coral_peach',
    badge: '기운 +65 회복',
    desc: '나무에서 딴 달콤한 과일 두 알과 산호 딸기를 얹어 구웠어요!',
    reqs: [
      { label: '과일나무 열매 2개', matchIds: ['fruit_golden_mango', 'fruit_ruby_apple', 'fruit_coral_peach', 'herb_berry'], qty: 2 },
      { label: '온실 작물 1개', matchIds: ['golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin'], qty: 1 }
    ]
  },
  {
    id: 'cook_seafood_porridge',
    outputId: 'food_golden_seafood_porridge',
    name: '황금 복어 해물 영양죽',
    glbKey: 'fruit_golden_mango',
    badge: '기운 +100 완충 · 3분간 속도 +25%',
    desc: '심해에서 사냥한 싱싱한 물고기와 과일·해조를 푹 고아 만든 최고급 보양식!',
    reqs: [
      { label: '심해 물고기 1마리', matchIds: ['fish_cloud_carp', 'fish_udon_puffer', 'fish_coral_clown', 'fish_star_koi', 'fish_abyss_lantern', 'fish_golden_tang', 'fish_crystal_jelly'], qty: 1 },
      { label: '과일 또는 작물 1개', matchIds: ['fruit_golden_mango', 'fruit_ruby_apple', 'fruit_coral_peach', 'herb_berry', 'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin'], qty: 1 },
      { label: '푸른 해조 1개', matchIds: ['seaweed'], qty: 1 }
    ]
  }
];

export const REST_FURNITURE_IDS = new Set([
  'furn_pearl_shell_bed',
  'furn_green_leaf_bed',
  'furn_golden_canopy_bed',
  'furn_beach_sun_lounger',
  'furn_rattan_egg_swing',
  'shell_bed',
  'coral_sofa',
  'pearl_chair',
  'kelp_hammock',
  'unique_abyss_throne'
]);

export function isBedFurnitureId(catalogId = '') {
  return /bed|hammock/i.test(String(catalogId));
}

export function isRestFurnitureId(catalogId = '') {
  const s = String(catalogId);
  return REST_FURNITURE_IDS.has(s) || /bed|lounger|swing|chair|sofa|stool|bench|hammock/i.test(s);
}

export function getEdibleMeta(itemId) {
  return EDIBLE_ITEMS_CATALOG.find((e) => e.id === itemId) || null;
}

export function createStaminaAndHungerController(ctx) {
  const {
    state,
    player,
    camera,
    getLogicalViewport,
    getWorldAvatarMesh,
    getTerrainHeightWorld,
    showToast,
    saveState,
    updateHUD,
    triggerPlayerAction,
    spawnBurst,
    spawnShockwaveRing,
    closeAllExclusiveDrawers
  } = ctx;

  let hudCapsuleEl = null;
  let quickSnackTrayEl = null;
  let hungryBubbleEl = null;
  let restBannerEl = null;
  let cookingModalEl = null;

  let hungryBubbleTimer = 0;
  let heldFoodMesh = null;
  let heldFoodTimer = 0;

  let restState = {
    active: false,
    mode: 'bed', // 'bed' | 'chair'
    furnitureName: '포근한 침대',
    targetPos: new THREE.Vector3(),
    savedPos: new THREE.Vector3(),
    accumEnergy: 0,
    zzzTimer: 0
  };

  function ensureEnergyState() {
    if (typeof state.maxEnergy !== 'number' || !Number.isFinite(state.maxEnergy) || state.maxEnergy <= 0) state.maxEnergy = 100;
    if (typeof state.energy !== 'number' || !Number.isFinite(state.energy)) state.energy = 100;
    state.energy = Math.max(0, Math.min(state.maxEnergy, state.energy));
    if (typeof state.speedBuffRemainingSec !== 'number' || !Number.isFinite(state.speedBuffRemainingSec) || state.speedBuffRemainingSec < 0) {
      state.speedBuffRemainingSec = 0;
    }
  }

  function playCrunchChime(isCook = false) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = window.__aquariaSnackAudioCtx || (window.__aquariaSnackAudioCtx = new AC());
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      const now = ac.currentTime;
      const notes = isCook ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 783.99, 987.77];
      notes.forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = isCook ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.085);
        gain.gain.setValueAtTime(0.08, now + idx * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.16);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 0.17);
      });
    } catch (_) {}
  }

  function mountStaminaDOM() {
    ensureEnergyState();
    const gc = document.getElementById('game-container') || document.body;

    // 1) 좌상단 골드/레벨 배지(.pp-petit-tl-row) 바로 옆 [🍎 기운 100 / 100] 캡슐 바 장착
    const topLeftHost = document.querySelector('.pp-petit-tl-row')
      || document.querySelector('.pp-stat-row')
      || document.getElementById('pp-hud-root')
      || gc;

    if (!document.getElementById('pp-stamina-capsule')) {
      hudCapsuleEl = document.createElement('button');
      hudCapsuleEl.type = 'button';
      hudCapsuleEl.id = 'pp-stamina-capsule';
      hudCapsuleEl.className = 'pp-stamina-capsule state-healthy ingame-hud-element';
      hudCapsuleEl.setAttribute('aria-label', '현재 기운 및 간식 먹기');
      hudCapsuleEl.innerHTML = `
        <span class="pp-st-ico" id="pp-st-ico">${render3DUIIcon('stamina', 26, 'pp-tl-3d-pop')}</span>
        <div class="pp-st-bar-col">
          <div class="pp-st-top-line">
            <span class="pp-st-lbl">기운</span>
            <strong class="pp-st-val" id="pp-st-val">100 / 100</strong>
          </div>
          <div class="pp-st-track">
            <div class="pp-st-fill" id="pp-st-fill" style="width:100%;"></div>
          </div>
        </div>
        <span class="pp-st-buff hidden" id="pp-st-buff">${render3DUIIcon('speed_buff', 15)} <em id="pp-st-buff-txt">0:00</em></span>
      `;
      hudCapsuleEl.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleQuickSnackTray();
      });
      topLeftHost.appendChild(hudCapsuleEl);
    } else {
      hudCapsuleEl = document.getElementById('pp-stamina-capsule');
    }

    // 2) 머리 위 꼬르륵 배고픔 플로팅 말풍선 + 하단 [맛있는 간식 먹고 힘내기!] 퀵 회복 트레이 + 침대 휴식 배너 + 카페 화덕 요리 모달
    if (!document.getElementById('pp-stamina-ux-layer')) {
      const layer = document.createElement('div');
      layer.id = 'pp-stamina-ux-layer';
      layer.className = 'ingame-hud-element';
      layer.innerHTML = `
        <div id="pp-hungry-speech-bubble" class="pp-hungry-speech-bubble hidden">
          <span>${render3DUIIcon('stamina_low', 18)} 꼬르륵... 배가 고파서 힘이 없어요!</span>
        </div>

        <div id="pp-rest-status-banner" class="pp-rest-status-banner hidden">
          <div class="pp-rsb-left">
            <span class="pp-rsb-zzz">${render3DUIIcon('bed', 22)} Zzz...</span>
            <strong id="pp-rsb-title">포근한 침대에서 쉬는 중 (+8/초)</strong>
          </div>
          <button type="button" id="pp-rsb-wake-btn" class="pp-rsb-wake-btn">일어나기</button>
        </div>

        <div id="pp-quick-snack-tray" class="pp-quick-snack-tray hidden">
          <div class="pp-qst-head">
            <span class="pp-qst-title">${render3DUIIcon('peach', 22)} 맛있는 간식 먹고 힘내기!</span>
            <div class="pp-qst-actions">
              <button type="button" id="pp-qst-open-cook" class="pp-qst-cook-btn">${render3DUIIcon('cooking', 18)} 요리하기</button>
              <button type="button" id="pp-qst-close" class="pp-qst-close" aria-label="닫기">✕</button>
            </div>
          </div>
          <div class="pp-qst-list" id="pp-qst-list"></div>
        </div>

        <div id="pp-cafe-cooking-modal" class="pp-cafe-cooking-modal hidden">
          <div class="pp-ccm-card">
            <div class="pp-ccm-head">
              <div>
                <span class="pp-ccm-kicker">노천 카페 따끈한 화덕</span>
                <h3>${render3DUIIcon('cooking', 24)} 아쿠아리아 보양 요리 공방</h3>
              </div>
              <button type="button" id="pp-ccm-close" class="pp-ccm-close" aria-label="닫기">✕</button>
            </div>
            <p class="pp-ccm-sub">수확한 과일과 온실 작물, 심해 물고기로 기운이 펄펄 나는 특제 요리를 만들어 보세요!</p>
            <div class="pp-ccm-recipes" id="pp-ccm-recipes"></div>
          </div>
        </div>
      `;
      gc.appendChild(layer);

      quickSnackTrayEl = document.getElementById('pp-quick-snack-tray');
      hungryBubbleEl = document.getElementById('pp-hungry-speech-bubble');
      restBannerEl = document.getElementById('pp-rest-status-banner');
      cookingModalEl = document.getElementById('pp-cafe-cooking-modal');

      document.getElementById('pp-qst-close')?.addEventListener('click', () => hideQuickSnackTray());
      document.getElementById('pp-qst-open-cook')?.addEventListener('click', () => {
        hideQuickSnackTray();
        openCafeCookingModal();
      });
      document.getElementById('pp-rsb-wake-btn')?.addEventListener('click', () => stopFurnitureRest(true));
      document.getElementById('pp-ccm-close')?.addEventListener('click', () => closeCafeCookingModal());
      cookingModalEl?.addEventListener('pointerdown', (ev) => {
        if (ev.target === cookingModalEl) closeCafeCookingModal();
      });
    }

    syncEnergyHUD();
  }

  function syncEnergyHUD() {
    ensureEnergyState();
    const cur = Math.round(state.energy);
    const max = Math.round(state.maxEnergy || 100);
    const pct = Math.max(0, Math.min(100, (cur / max) * 100));

    const valEl = document.getElementById('pp-st-val');
    const fillEl = document.getElementById('pp-st-fill');
    const icoEl = document.getElementById('pp-st-ico');
    const buffEl = document.getElementById('pp-st-buff');
    const buffTxtEl = document.getElementById('pp-st-buff-txt');
    const cap = document.getElementById('pp-stamina-capsule');

    if (valEl) valEl.textContent = `${cur} / ${max}`;
    if (fillEl) fillEl.style.width = `${pct}%`;

    if (cap) {
      cap.classList.remove('state-healthy', 'state-warn', 'state-critical');
      let targetKey = 'stamina';
      if (cur <= 10) {
        cap.classList.add('state-critical');
        targetKey = 'stamina_low';
      } else if (cur <= 30) {
        cap.classList.add('state-warn');
        targetKey = 'stamina_warn';
      } else {
        cap.classList.add('state-healthy');
        targetKey = 'stamina';
      }
      const img = icoEl?.querySelector('img[data-glb-ui-icon]');
      if (img) {
        if (img.dataset.glbUiIcon !== targetKey) {
          img.dataset.glbUiIcon = targetKey;
          const baked = getBaked3DIconUrl(targetKey);
          if (baked) img.setAttribute('src', baked);
        }
      } else if (icoEl) {
        icoEl.innerHTML = render3DUIIcon(targetKey, 26, 'pp-tl-3d-pop');
      }
    }

    if (buffEl) {
      const rem = Math.ceil(state.speedBuffRemainingSec || 0);
      if (rem > 0) {
        const m = Math.floor(rem / 60);
        const s = String(rem % 60).padStart(2, '0');
        if (buffTxtEl) buffTxtEl.textContent = `${m}:${s}`;
        buffEl.classList.remove('hidden');
      } else {
        buffEl.classList.add('hidden');
      }
    }
  }

  function getAvailableEdibleEntries() {
    const inv = state.inventory || {};
    const list = [];
    for (const item of EDIBLE_ITEMS_CATALOG) {
      const count = Math.floor(Number(inv[item.id] || 0));
      if (count > 0) {
        list.push({ ...item, count });
      }
    }
    // 회복량 높은 요리/과일 우선 정렬
    list.sort((a, b) => b.energyGain - a.energyGain);
    return list;
  }

  function renderQuickSnackTray() {
    if (!quickSnackTrayEl) return;
    const listEl = document.getElementById('pp-qst-list');
    if (!listEl) return;

    const edibles = getAvailableEdibleEntries();
    if (edibles.length === 0) {
      listEl.innerHTML = `
        <div class="pp-qst-empty">
          <span>가방에 바로 먹을 간식이 없어요! 침대에 누워 쉬거나 뭉치 대장님께 비상 주먹밥을 받아 보세요.</span>
          <button type="button" id="pp-qst-emergency-onigiri" class="pp-qst-emerg-btn">${render3DUIIcon('npc_mungchi', 22)} 뭉치 대장님 비상 주먹밥 받기 (+1)</button>
        </div>
      `;
      document.getElementById('pp-qst-emergency-onigiri')?.addEventListener('click', () => {
        grantEmergencyOnigiriFromMungchi();
        renderQuickSnackTray();
      });
      return;
    }

    listEl.innerHTML = edibles.map((ed) => `
      <button type="button" class="pp-qst-item-btn" data-eat-id="${ed.id}">
        <span class="ico">${render3DUIIcon(ed.glbKey || ed.iconKey, 30)}</span>
        <div class="meta">
          <strong>${ed.name} <small>×${ed.count}</small></strong>
          <span class="gain">${render3DUIIcon('stamina', 14)} 기운 +${ed.energyGain}${ed.speedBuffSec > 0 ? ' · 속도+25%' : ''}</span>
        </div>
        <span class="eat-pill">냠냠 먹기</span>
      </button>
    `).join('');

    listEl.querySelectorAll('[data-eat-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.eatId;
        if (eatFoodItem(id)) {
          if (state.energy >= state.maxEnergy) {
            hideQuickSnackTray();
          } else {
            renderQuickSnackTray();
          }
        }
      });
    });
  }

  function showQuickSnackTray() {
    if (!quickSnackTrayEl) mountStaminaDOM();
    renderQuickSnackTray();
    quickSnackTrayEl?.classList.remove('hidden');
  }

  function hideQuickSnackTray() {
    quickSnackTrayEl?.classList.add('hidden');
  }

  function toggleQuickSnackTray() {
    if (!quickSnackTrayEl || quickSnackTrayEl.classList.contains('hidden')) {
      showQuickSnackTray();
    } else {
      hideQuickSnackTray();
    }
  }

  function grantEmergencyOnigiriFromMungchi() {
    state.inventory = state.inventory || {};
    const edibles = getAvailableEdibleEntries();
    if (edibles.length > 0) {
      showToast('가방에 아직 먹을 수 있는 간식이 남아 있어요!');
      return false;
    }
    state.inventory.food_seaweed_onigiri = (state.inventory.food_seaweed_onigiri || 0) + 1;
    updateHUD?.();
    saveState?.();
    showToast('뭉치 대장: "배가 많이 고프구나! 여기 비상용 따끈한 주먹밥 하나 먹고 힘내렴!"');
    return true;
  }

  function triggerHungryExhaustionReaction(neededCost = 8) {
    hungryBubbleTimer = 2.8;
    hungryBubbleEl?.classList.remove('hidden');
    triggerPlayerAction?.('hungry_slump', 1.35);
    showQuickSnackTray();
    showToast(`꼬르륵... 기운이 부족해요! (현재 ${Math.round(state.energy)} / 필요 ${neededCost}) 과일·요리를 먹거나 침대에서 쉬어 보세요!`);
  }

  function tryConsumeEnergy(cost, _actionName = '') {
    ensureEnergyState();
    if (cost <= 0 || state.devMode || state.decorateMode || state.visitingVillageId) {
      return true;
    }
    if (restState.active) {
      stopFurnitureRest(false);
    }
    if (state.energy < cost) {
      triggerHungryExhaustionReaction(cost);
      return false;
    }
    state.energy = Math.max(0, state.energy - cost);
    syncEnergyHUD();
    saveState?.();
    if (state.energy === 0) {
      hungryBubbleTimer = 2.4;
      hungryBubbleEl?.classList.remove('hidden');
      showQuickSnackTray();
    }
    return true;
  }

  function clearHeldFoodMesh() {
    if (heldFoodMesh) {
      if (heldFoodMesh.parent) heldFoodMesh.parent.remove(heldFoodMesh);
      disposeObject3DTree(heldFoodMesh);
    }
    heldFoodMesh = null;
    heldFoodTimer = 0;
  }

  // 1.4초 귀염뽀짝 두 손 3D 시식(먹방) 애니메이션!
  function eatFoodItem(itemId) {
    ensureEnergyState();
    const meta = getEdibleMeta(itemId);
    if (!meta) return false;

    const have = Math.floor(Number(state.inventory?.[itemId] || 0));
    if (have <= 0 && !state.devMode) {
      showToast('가방에 해당 먹거리가 없어요!');
      return false;
    }
    if (!state.devMode) {
      state.inventory[itemId] = Math.max(0, have - 1);
    }

    const prev = state.energy;
    state.energy = Math.min(state.maxEnergy, state.energy + meta.energyGain);
    const actualGain = Math.max(1, Math.round(state.energy - prev));

    if (meta.speedBuffSec > 0) {
      state.speedBuffRemainingSec = Math.max(state.speedBuffRemainingSec || 0, meta.speedBuffSec);
    }

    hungryBubbleTimer = 0;
    hungryBubbleEl?.classList.add('hidden');

    // 아바타 두 손 앞에 실제 3D 과일/음식 메쉬 장착 후 1.4초 오물오물 먹방 모션!
    clearHeldFoodMesh();
    const av = getWorldAvatarMesh?.();
    const bodyPivot = av?.userData?.glbRig?.bodyPivot || av;
    if (bodyPivot) {
      const glbFood = instantiateGLB(meta.glbKey || 'fruit_ruby_apple', 0.75)
        || instantiateGLB('item_star_berry', 0.75);
      if (glbFood) {
        heldFoodMesh = glbFood.wrapper;
        heldFoodMesh.position.set(0, 0.92, 0.34);
        bodyPivot.add(heldFoodMesh);
        heldFoodTimer = 1.4;
      }
    }

    triggerPlayerAction?.('eat_snack', 1.4);
    playCrunchChime(false);

    if (player?.pos) {
      const burstPos = new THREE.Vector3(player.pos.x, player.pos.y + 1.45, player.pos.z);
      spawnBurst?.(burstPos, '#FF758F', 16);
      spawnBurst?.(burstPos, '#FFD166', 12);
      spawnShockwaveRing?.(new THREE.Vector3(player.pos.x, player.pos.y + 0.08, player.pos.z), '#16C79A', 0.25, 2.2, 0.7, 0.08);
    }

    const buffText = meta.speedBuffSec > 0 ? ' · 3분간 이동·수영 속도 +25%!' : '';
    showToast(`냠냠! 「${meta.name}」을(를) 먹고 기운 +${meta.energyGain} 회복했어요! (${Math.round(state.energy)}/${state.maxEnergy})${buffText}`);

    syncEnergyHUD();
    updateHUD?.();
    saveState?.();
    return true;
  }

  // ==================== 노천 카페 화덕 요리 공방 ====================
  function countMatchingInv(matchIds) {
    let total = 0;
    for (const id of matchIds) {
      total += Math.floor(Number(state.inventory?.[id] || 0));
    }
    return total;
  }

  function consumeMatchingInv(matchIds, neededQty) {
    if (state.devMode) return true;
    let rem = neededQty;
    for (const id of matchIds) {
      const have = Math.floor(Number(state.inventory?.[id] || 0));
      if (have <= 0) continue;
      const take = Math.min(have, rem);
      state.inventory[id] = have - take;
      rem -= take;
      if (rem <= 0) break;
    }
    return rem <= 0;
  }

  function renderCafeCookingRecipes() {
    const host = document.getElementById('pp-ccm-recipes');
    if (!host) return;

    host.innerHTML = CAFE_COOKING_RECIPES.map((rc) => {
      const canCook = state.devMode || rc.reqs.every((rq) => countMatchingInv(rq.matchIds) >= rq.qty);
      const reqHtml = rc.reqs.map((rq) => {
        const have = countMatchingInv(rq.matchIds);
        const ok = state.devMode || have >= rq.qty;
        return `<span class="pp-ccm-req ${ok ? 'ok' : 'lack'}">${rq.label} (${Math.min(have, rq.qty)}/${rq.qty})</span>`;
      }).join('');
      const ownedDish = Math.floor(Number(state.inventory?.[rc.outputId] || 0));
      return `
        <div class="pp-ccm-row">
          <div class="pp-ccm-ico">${render3DUIIcon(rc.glbKey || 'cooking', 38)}</div>
          <div class="pp-ccm-info">
            <div class="pp-ccm-title-line">
              <strong>${rc.name}</strong>
              <span class="pp-ccm-badge">${render3DUIIcon('stamina', 14)} ${rc.badge}</span>
            </div>
            <p>${rc.desc}</p>
            <div class="pp-ccm-req-list">${reqHtml}</div>
          </div>
          <div class="pp-ccm-cta-col">
            <button type="button" class="pp-ccm-cook-btn" data-cook-id="${rc.id}" ${canCook ? '' : 'disabled'}>${render3DUIIcon('cooking', 17)} 요리하기</button>
            ${ownedDish > 0 ? `<button type="button" class="pp-ccm-eat-now" data-eat-cooked="${rc.outputId}">바로 먹기 (×${ownedDish})</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    host.querySelectorAll('[data-cook-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rc = CAFE_COOKING_RECIPES.find((r) => r.id === btn.dataset.cookId);
        if (!rc) return;
        const canCook = state.devMode || rc.reqs.every((rq) => countMatchingInv(rq.matchIds) >= rq.qty);
        if (!canCook) {
          showToast('요리 재료가 조금 부족해요! 과일나무, 온실 텃밭, 심해 사냥터에서 재료를 모아 보세요.');
          return;
        }
        for (const rq of rc.reqs) {
          consumeMatchingInv(rq.matchIds, rq.qty);
        }
        state.inventory[rc.outputId] = (state.inventory[rc.outputId] || 0) + 1;
        playCrunchChime(true);
        if (player?.pos) {
          spawnBurst?.(new THREE.Vector3(player.pos.x, player.pos.y + 1.3, player.pos.z), '#FFD166', 20);
        }
        showToast(`보글보글! 맛있는 「${rc.name}」 1개를 완성했어요!`);
        updateHUD?.();
        saveState?.();
        renderCafeCookingRecipes();
      });
    });

    host.querySelectorAll('[data-eat-cooked]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.eatCooked;
        if (eatFoodItem(itemId)) {
          renderCafeCookingRecipes();
        }
      });
    });
  }

  function openCafeCookingModal() {
    if (!cookingModalEl) mountStaminaDOM();
    closeAllExclusiveDrawers?.('cafe_cooking');
    hideQuickSnackTray();
    renderCafeCookingRecipes();
    cookingModalEl?.classList.remove('hidden');
  }

  function closeCafeCookingModal() {
    cookingModalEl?.classList.add('hidden');
  }

  // ==================== 침대 · 썬베드 · 스윙체어 휴식 무료 회복 (+8/초) ====================
  function startFurnitureRest({ mode = 'bed', furnitureName = '포근한 침대', furniturePos = null } = {}) {
    ensureEnergyState();
    hideQuickSnackTray();
    hungryBubbleEl?.classList.add('hidden');

    restState.active = true;
    restState.mode = mode;
    restState.furnitureName = furnitureName;
    restState.savedPos.copy(player.pos);
    restState.zzzTimer = 0;

    if (furniturePos) {
      restState.targetPos.set(furniturePos.x, furniturePos.y, furniturePos.z);
      player.pos.set(furniturePos.x, furniturePos.y + (mode === 'bed' ? 0.34 : 0.22), furniturePos.z);
    }

    const titleEl = document.getElementById('pp-rsb-title');
    if (titleEl) {
      titleEl.textContent = mode === 'bed'
        ? `${furnitureName}에 누워 새근새근 눈 붙이는 중 (기운 +8/초)`
        : `${furnitureName}에 앉아 편안히 쉬는 중 (기운 +8/초)`;
    }
    restBannerEl?.classList.remove('hidden');
    showToast(mode === 'bed'
      ? `「${furnitureName}」에 포근히 누웠어요! 기운이 초당 +8씩 차오릅니다.`
      : `「${furnitureName}」에 앉아 숨을 고릅니다! 기운이 초당 +8씩 차오릅니다.`);
  }

  function stopFurnitureRest(restoreStandingPos = true) {
    if (!restState.active) return;
    restState.active = false;
    restBannerEl?.classList.add('hidden');
    const av = getWorldAvatarMesh?.();
    if (av) {
      av.rotation.x = 0;
      av.rotation.z = 0;
      if (av.userData?.glbRig?.bodyPivot) {
        av.userData.glbRig.bodyPivot.rotation.set(0, 0, 0);
      }
    }
    if (restoreStandingPos && getTerrainHeightWorld) {
      const clamped = clampToConnectedDomes(player.pos.x + 0.65, player.pos.z + 0.65, CRYSTAL_DOME_RADIUS);
      player.pos.set(clamped.x, getTerrainHeightWorld(clamped.x, clamped.z), clamped.z);
    }
    syncEnergyHUD();
    saveState?.();
  }

  function tickStaminaAndHunger(dt, manualMoveDetected = false) {
    ensureEnergyState();

    // 신속 버프 타이머 감소
    if ((state.speedBuffRemainingSec || 0) > 0) {
      const prevSec = Math.ceil(state.speedBuffRemainingSec);
      state.speedBuffRemainingSec = Math.max(0, state.speedBuffRemainingSec - dt);
      if (Math.ceil(state.speedBuffRemainingSec) !== prevSec) {
        syncEnergyHUD();
      }
    }

    // 두 손에 든 3D 간식 메쉬 오물오물 바운스 & 종료 시 정리
    if (heldFoodTimer > 0) {
      heldFoodTimer = Math.max(0, heldFoodTimer - dt);
      if (heldFoodMesh) {
        const s = heldFoodTimer < 0.25 ? (heldFoodTimer / 0.25) : 1.0;
        heldFoodMesh.scale.setScalar(Math.max(0.05, s));
        heldFoodMesh.position.y = 0.90 + Math.abs(Math.sin(heldFoodTimer * 16)) * 0.08;
      }
      if (heldFoodTimer <= 0) {
        clearHeldFoodMesh();
      }
    }

    // 머리 위 꼬르륵 말풍선 3D 투영 추적
    if (hungryBubbleTimer > 0) {
      hungryBubbleTimer = Math.max(0, hungryBubbleTimer - dt);
      if (hungryBubbleEl && camera && player?.pos) {
        const vp = getLogicalViewport ? getLogicalViewport() : { width: window.innerWidth, height: window.innerHeight };
        const headWorld = new THREE.Vector3(player.pos.x, player.pos.y + 2.05, player.pos.z);
        headWorld.project(camera);
        if (headWorld.z < 1) {
          hungryBubbleEl.style.left = `${(headWorld.x * 0.5 + 0.5) * vp.width}px`;
          hungryBubbleEl.style.top = `${(-headWorld.y * 0.5 + 0.5) * vp.height}px`;
          hungryBubbleEl.classList.remove('hidden');
        }
      }
      if (hungryBubbleTimer <= 0) {
        hungryBubbleEl?.classList.add('hidden');
      }
    }

    // 침대 / 의자 휴식 중 초당 +8 기운 회복!
    if (restState.active) {
      if (manualMoveDetected) {
        stopFurnitureRest(true);
        return;
      }
      const av = getWorldAvatarMesh?.();
      if (av) {
        if (restState.mode === 'bed') {
          av.rotation.x = -Math.PI * 0.44;
        } else {
          av.rotation.x = -0.14;
        }
      }

      if (state.energy < state.maxEnergy) {
        const beforeInt = Math.floor(state.energy);
        const bedroomMult = ((typeof window !== 'undefined' && window.__aquariaHyper?.computeTotalMultiplier?.()?.rentMult) || 1.0) > 1.0 ? 2.0 : 1.0;
        state.energy = Math.min(state.maxEnergy, state.energy + 8.0 * bedroomMult * dt);
        if (Math.floor(state.energy) !== beforeInt) {
          syncEnergyHUD();
        }
        if (state.energy >= state.maxEnergy) {
          syncEnergyHUD();
          showToast('포근하게 쉬어서 기운이 100 / 100 가득 찼어요!');
          stopFurnitureRest(true);
          return;
        }
      }

      restState.zzzTimer += dt;
      if (restState.zzzTimer >= 0.95) {
        restState.zzzTimer = 0;
        if (player?.pos) {
          spawnBurst?.(new THREE.Vector3(player.pos.x, player.pos.y + 1.1, player.pos.z), '#A8F9FF', 4);
        }
      }
    }
  }

  function getSpeedMultiplier() {
    return (state.speedBuffRemainingSec || 0) > 0 ? 1.25 : 1.0;
  }

  function checkNpcEmergencyFoodGift(npcName = '뭉치 대장') {
    ensureEnergyState();
    if (state.energy <= 20 && getAvailableEdibleEntries().length === 0) {
      state.inventory = state.inventory || {};
      state.inventory.food_seaweed_onigiri = (state.inventory.food_seaweed_onigiri || 0) + 1;
      updateHUD?.();
      saveState?.();
      showToast(`${npcName}: "배가 많이 고프구나! 여기 비상용 따끈한 주먹밥 하나 먹고 힘내렴!"`);
      showQuickSnackTray();
      return true;
    }
    return false;
  }

  return {
    ENERGY_COSTS,
    mountStaminaDOM,
    syncEnergyHUD,
    tryConsumeEnergy,
    eatFoodItem,
    showQuickSnackTray,
    hideQuickSnackTray,
    openCafeCookingModal,
    closeCafeCookingModal,
    startFurnitureRest,
    stopFurnitureRest,
    isResting: () => restState.active,
    tickStaminaAndHunger,
    getSpeedMultiplier,
    checkNpcEmergencyFoodGift,
    renderInventoryEatButtonHtml: (itemId) => {
      const ed = getEdibleMeta(itemId);
      if (!ed) return '';
      return `<button type="button" class="pp-bag-eat-btn" data-bag-eat="${ed.id}">${render3DUIIcon(ed.glbKey || 'stamina', 16)} 냠냠 먹기 (+${ed.energyGain})</button>`;
    }
  };
}
