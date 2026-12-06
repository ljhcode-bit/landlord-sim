// 쁘띠 플래닛(Petit Planet) — 소원의 씨앗(4대 DNA 세계수) · 이웃 마을 워프 · 도감 · 가방 · 메인 퀘스트 시스템 컨트롤러
import {
  CRAFT_MATERIALS,
  REFINING_RECIPES,
  RARE_MINERAL_EDITIONS,
  CROPS_CATALOG,
  OMNI_GALLERY_CATALOG,
  PLANET_MISSIONS,
  RADIAL_TOOLS,
  SPACE_STAGES,
  WISH_SEED_STAGES,
  WORLD_TREE_DNA_SPECS,
  computeWorldTreeProfile,
  NEIGHBOR_VILLAGES
} from './petit-catalog.js';
import { getMaterialCardArtUrl } from './petit-textures.js';

const EXTRA_NUTRIENT_SPECS = {
  golden_rice: { name: '황금 벼', icon: '🌾', dna: 'blossom', dnaPts: 18, exp: 20, sellPrice: 75 },
  honey_carrot: { name: '꿀당근', icon: '🥕', dna: 'blossom', dnaPts: 20, exp: 22, sellPrice: 90 },
  star_berry: { name: '별빛 산딸기', icon: '🍓', dna: 'blossom', dnaPts: 24, exp: 25, sellPrice: 115 },
  honey_pumpkin: { name: '황금 단호박', icon: '🎃', dna: 'blossom', dnaPts: 28, exp: 28, sellPrice: 145 },
  fish_cloud_carp: { name: '은빛 강붕어', icon: '🐟', dna: 'sea', dnaPts: 28, exp: 26, sellPrice: 85 },
  fish_star_koi: { name: '비단 잉어', icon: '🐠', dna: 'sea', dnaPts: 34, exp: 30, sellPrice: 110 },
  fish_udon_puffer: { name: '통통 복어', icon: '🐡', dna: 'sea', dnaPts: 30, exp: 28, sellPrice: 95 },
  fish_coral_clown: { name: '산호 흰동가리', icon: '🐠', dna: 'sea', dnaPts: 32, exp: 28, sellPrice: 105 }
};

export function createSystemsController(ctx) {
  const {
    state,
    showToast,
    saveState,
    rebuildWorld,
    updateHUD,
    openModal,
    closeModal,
    checkAndTriggerQuestUnlocks,
    warpToNeighborVillage,
    returnToMyVillage,
    spawnWorldTreeNutrientParticles,
    triggerBiomeResonanceWave,
    syncRadialWheelUI,
    infuseHouseWithMineral,
    resetToNewGame
  } = ctx;

  // ==================== STEP 5: 좌상단 [🛠️ DEV: OFF / ON] 마스터 개발자 치트 스위치 ====================
  function toggleDevMode() {
    state.devMode = !state.devMode;
    if (state.devMode) {
      state.coins = 999999;
      state.unlockedTools = RADIAL_TOOLS.map((t) => t.id);
      state.neighborVisitUnlocked = true;
      state.inventory = state.inventory || {};
      state.inventory.purified_water = 99;
      for (const mat of CRAFT_MATERIALS) {
        state.inventory[mat.id] = Math.max(99, state.inventory[mat.id] || 0);
        if (!state.discoveredIds.includes(mat.id)) state.discoveredIds.push(mat.id);
      }
      for (const extraId of Object.keys(EXTRA_NUTRIENT_SPECS)) {
        state.inventory[extraId] = Math.max(99, state.inventory[extraId] || 0);
        if (!state.discoveredIds.includes(extraId)) state.discoveredIds.push(extraId);
      }
      state.gatherStats = state.gatherStats || {};
      state.gatherStats.twigs = Math.max(5, state.gatherStats.twigs || 0);
      state.gatherStats.wildflowers = Math.max(5, state.gatherStats.wildflowers || 0);
      state.gatherStats.seawater = Math.max(5, state.gatherStats.seawater || 0);
      state.gatherStats.refined = Math.max(5, state.gatherStats.refined || 0);
      syncRadialWheelUI?.(state.activeTool || 'hand');
      showToast('🛠️ DEV ON! 999,999 G · 맑은 생명수×99 · 전 재료×99 · 전 3D 도구/꾸미기 100% 즉시 해금!');
    } else {
      showToast('🛠️ DEV OFF (일반 플레이 모드)');
    }
    updateHUD();
    saveState();
    return state.devMode;
  }

  // ==================== STEP 6: 3D 모래·숯 정제기 & 다단계 가공 레시피 실행 ====================
  function refineMaterial(recipeId) {
    if (state.visitingVillageId) return false;
    const rec = REFINING_RECIPES.find((r) => r.id === recipeId);
    if (!rec) return false;
    if (!hasMaterials(rec.inputs)) {
      showToast(formatMissingToast(rec.inputs));
      return false;
    }
    consumeMaterials(rec.inputs);
    addInv(rec.outputId, rec.outputQty);
    state.gatherStats = state.gatherStats || {};
    state.gatherStats.refined = (state.gatherStats.refined || 0) + rec.outputQty;
    const outMeta = getMatMeta(rec.outputId);
    grantNatureExp(22, `⚗️ 정제 완료! ${outMeta.icon} ${outMeta.name} ×${rec.outputQty} 획득!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return true;
  }

  function getMatMeta(id) {
    const cm = CRAFT_MATERIALS.find((m) => m.id === id);
    if (cm) {
      return {
        id: cm.id,
        name: cm.name,
        icon: cm.icon,
        dna: cm.dna || 'forest',
        dnaPts: cm.dnaPts || 12,
        exp: Math.max(12, Math.round((cm.dnaPts || 12) * 1.15)),
        sellPrice: cm.basePrice || 15
      };
    }
    if (EXTRA_NUTRIENT_SPECS[id]) {
      return { id, ...EXTRA_NUTRIENT_SPECS[id] };
    }
    return { id, name: id, icon: '✨', dna: 'forest', dnaPts: 10, exp: 12, sellPrice: 20 };
  }

  function addInv(itemId, qty = 1) {
    if (!itemId || qty <= 0) return;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + qty;
    if (!state.discoveredIds.includes(itemId)) {
      state.discoveredIds.push(itemId);
    }
  }

  function getTotalMaterialCount() {
    return Object.values(state.inventory || {}).reduce((acc, v) => acc + Math.max(0, Number(v || 0)), 0);
  }

  function hasMaterials(req = {}) {
    for (const [k, need] of Object.entries(req)) {
      if ((state.inventory[k] || 0) < need) return false;
    }
    return true;
  }

  function consumeMaterials(req = {}) {
    for (const [k, need] of Object.entries(req)) {
      state.inventory[k] = Math.max(0, (state.inventory[k] || 0) - need);
    }
  }

  function formatMissingToast(req = {}) {
    const missing = [];
    for (const [k, need] of Object.entries(req)) {
      const cur = state.inventory[k] || 0;
      if (cur < need) {
        const meta = getMatMeta(k);
        missing.push(`${meta.icon}${meta.name} ${cur}/${need}`);
      }
    }
    return `부자재가 부족해요: ${missing.join(', ')}`;
  }

  function renderMatChipsHtml(req = {}) {
    const entries = Object.entries(req);
    if (!entries.length) return '';
    return `<div style="display:flex;flex-wrap:wrap;gap:4px;margin:4px 0;">` + entries.map(([k, need]) => {
      const cur = state.inventory[k] || 0;
      const ok = cur >= need;
      const meta = getMatMeta(k);
      return `<span style="font-size:10px;font-weight:800;padding:2px 6px;border-radius:8px;background:${ok ? '#E8F7EE' : '#FEE2E2'};color:${ok ? '#1E5631' : '#B91C1C'};">${meta.icon}${cur}/${need}</span>`;
    }).join('') + `</div>`;
  }

  function grantNatureExp(pts = 10, toastMsg = '') {
    state.natureExp = (state.natureExp || 0) + pts;
    const nextLv = Math.min(20, 1 + Math.floor(state.natureExp / 80));
    if (nextLv > (state.playerLevel || 1)) {
      state.playerLevel = nextLv;
      showToast(`🌿 대자연 레벨 Lv.${nextLv} 달성! ${toastMsg}`);
    } else if (toastMsg) {
      showToast(toastMsg);
    }
    updateHUD();
    saveState();
  }

  // ==================== STEP 3: 소원의 씨앗 심기 · 물주기 · 재료 DNA 영양분 투입 ====================
  function ensureWorldTreeState() {
    if (!state.worldTree) {
      state.worldTree = {
        level: 0,
        exp: 0,
        waterCount: 0,
        dna: { forest: 0, sea: 0, mineral: 0, blossom: 0 }
      };
    }
    if (!state.worldTree.dna) {
      state.worldTree.dna = { forest: 0, sea: 0, mineral: 0, blossom: 0 };
    }
    return state.worldTree;
  }

  function recalcWorldTreeLevel() {
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) return false;
    let targetLv = 1;
    for (const stg of WISH_SEED_STAGES) {
      if (stg.level >= 1 && wt.exp >= stg.reqExp) {
        targetLv = stg.level;
      }
    }
    const leveledUp = targetLv > wt.level;
    wt.level = targetLv;
    return leveledUp;
  }

  function plantWishSeedInBed() {
    if (state.visitingVillageId) {
      showToast('이웃 마을 구경 중에는 내 소원 화단에 심을 수 없어요!');
      return false;
    }
    const wt = ensureWorldTreeState();
    if (wt.level >= 1) return true;

    const twigsGathered = state.gatherStats?.twigs || 0;
    const flowersGathered = state.gatherStats?.wildflowers || 0;
    if (twigsGathered < 3 || flowersGathered < 2) {
      showToast(`🌱 먼저 맨손으로 초원의 🌿나뭇가지(${Math.min(3, twigsGathered)}/3)와 🌼들꽃(${Math.min(2, flowersGathered)}/2)을 주워 주세요!`);
      return false;
    }

    if ((state.inventory.twig || 0) >= 1) state.inventory.twig = Math.max(0, state.inventory.twig - 1);
    if ((state.inventory.wildflower || 0) >= 1) state.inventory.wildflower = Math.max(0, state.inventory.wildflower - 1);

    wt.level = 1;
    wt.exp = 15;
    wt.dna.forest += 10;
    wt.dna.blossom += 10;

    spawnWorldTreeNutrientParticles?.('#8CE872');
    rebuildWorld();
    grantNatureExp(25, '🌱 중앙 화단에 『소원의 씨앗』을 심었어요! 파릇한 새싹이 돋아납니다!');
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  function waterWishTree() {
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) {
      return plantWishSeedInBed();
    }
    const usedPure = (state.inventory.purified_water || 0) > 0;
    if (usedPure) {
      state.inventory.purified_water--;
    }
    const gainExp = usedPure ? 36 : 18;
    const gainSea = usedPure ? 18 : 8;
    wt.waterCount = (wt.waterCount || 0) + 1;
    wt.exp += gainExp;
    wt.dna.sea += gainSea;
    const leveledUp = recalcWorldTreeLevel();
    const prof = computeWorldTreeProfile(wt);

    spawnWorldTreeNutrientParticles?.(usedPure ? '#7DD3FC' : '#38BDF8');
    rebuildWorld();
    if (leveledUp) {
      triggerBiomeResonanceWave?.();
      grantNatureExp(40, `🌳 생태계 공명 발동! 【Lv.${wt.level} ${prof.customTitle}】 진화 & 12그루 위성 나무 변이!`);
    } else {
      grantNatureExp(14, usedPure
        ? `✨ 맑은 생명수 공급! (+${gainExp} EXP · 바다 DNA +${gainSea})`
        : `💧 소원의 씨앗 물주기 (+${gainExp} EXP · ⚗️ 정제기로 맑은 생명수 사용 시 2배 성장!)`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  function feedNutrientToWishTree(itemId, qty = 1) {
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) {
      showToast('먼저 소원의 씨앗을 화단에 심어 주세요!');
      return false;
    }
    const have = state.inventory[itemId] || 0;
    if (have < qty) {
      showToast('보유한 재료 수량이 부족해요!');
      return false;
    }
    const meta = getMatMeta(itemId);
    state.inventory[itemId] = have - qty;

    const gainExp = meta.exp * qty;
    const gainDna = meta.dnaPts * qty;
    wt.exp += gainExp;
    wt.dna[meta.dna] = (wt.dna[meta.dna] || 0) + gainDna;

    const leveledUp = recalcWorldTreeLevel();
    const prof = computeWorldTreeProfile(wt);
    const dnaSpec = WORLD_TREE_DNA_SPECS[meta.dna] || WORLD_TREE_DNA_SPECS.forest;

    spawnWorldTreeNutrientParticles?.(dnaSpec.auraHex);
    rebuildWorld();
    if (leveledUp) {
      triggerBiomeResonanceWave?.();
      grantNatureExp(45, `✨ 생태계 공명! 【Lv.${wt.level} ${prof.customTitle}】 진화 & 12그루 위성 나무 개화!`);
    } else {
      grantNatureExp(14, `${meta.icon} ${meta.name} 투입! (+${gainExp} EXP · ${dnaSpec.shortLabel} +${gainDna})`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  // ==================== STEP 4.1: 3D 나무 출하 상자(shipping_box.glb) 원클릭 즉시 출하·판매 ====================
  const SHIPPABLE_IDS = [
    'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin',
    'fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown',
    'herb_berry', 'acorn', 'clover',
    'fruit_swirl_purple', 'fruit_flame_coral', 'fruit_crystal_aqua', 'fruit_star_gold'
  ];

  function shipHarvestItems() {
    if (state.visitingVillageId) {
      showToast('이웃 마을 구경 중에는 출하 상자를 이용할 수 없어요!');
      return { soldCount: 0, totalGold: 0 };
    }
    let soldCount = 0;
    let totalGold = 0;
    const summary = [];

    for (const id of SHIPPABLE_IDS) {
      const qty = state.inventory[id] || 0;
      if (qty > 0) {
        const meta = getMatMeta(id);
        const earn = meta.sellPrice * qty;
        state.inventory[id] = 0;
        soldCount += qty;
        totalGold += earn;
        summary.push(`${meta.icon}${meta.name}×${qty}`);
      }
    }

    if (soldCount === 0) {
      showToast('📦 출하할 수확 작물·물고기·열매가 가방에 없어요! 밭에서 수확하거나 낚시 후 넣어보세요.');
      return { soldCount: 0, totalGold: 0 };
    }

    state.coins += totalGold;
    state.gatherStats = state.gatherStats || {};
    state.gatherStats.shipped = (state.gatherStats.shipped || 0) + soldCount;
    grantNatureExp(16, `📦 출하 상자 판매 완료! ${summary.slice(0, 3).join(' · ')} ➔ 💰 +${totalGold} G 획득!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return { soldCount, totalGold };
  }

  // ==================== 통합 서브 모달 렌더러 ====================
  function openSubAppModal(appKey) {
    const titleEl = document.getElementById('pp-subapp-title');
    const bodyEl = document.getElementById('pp-subapp-body');
    if (!titleEl || !bodyEl) return;

    if (appKey === 'wish_tree') {
      renderWishTreeModal(titleEl, bodyEl);
    } else if (appKey === 'purifier') {
      renderPurifierModal(titleEl, bodyEl);
    } else if (appKey === 'neighbor_visit') {
      renderNeighborVisitModal(titleEl, bodyEl);
    } else if (appKey === 'gallery') {
      renderGalleryModal(titleEl, bodyEl);
    } else if (appKey === 'mat_bag') {
      renderBagModal(titleEl, bodyEl);
    } else if (appKey === 'missions') {
      renderMissionsModal(titleEl, bodyEl);
    } else if (appKey === 'settings') {
      renderSettingsModal(titleEl, bodyEl);
    }
    openModal('pp-modal-subapp');
  }

  // ==================== STEP 6: 3D 모래·숯 정제기 & 다단계 정제 제작 모달 (큼직한 160x190 아트 카드!) ====================
  function renderPurifierModal(titleEl, bodyEl) {
    titleEl.textContent = '⚗️ 모래·숯 정제기 & 다단계 가공소';
    const pureQty = state.inventory.purified_water || 0;
    const seaQty = state.inventory.seawater || 0;

    bodyEl.innerHTML = `
      <div class="pp-modal-kpi-strip">
        <span class="pp-kpi-chip">🌊 바닷물 ×${seaQty}</span>
        <span class="pp-kpi-chip gold">💧 맑은 생명수 ×${pureQty}</span>
        <span class="pp-kpi-chip">🪵 통나무 ×${state.inventory.wood || 0}</span>
        <span class="pp-kpi-chip">🌿 별빛가지 ×${state.inventory.branch_starwood || 0}</span>
      </div>
      <div class="pp-art-card-grid">
        ${REFINING_RECIPES.map((rec) => {
          const outMeta = getMatMeta(rec.outputId);
          const artUrl = getMaterialCardArtUrl(rec.outputId, rec.icon, rec.accent);
          const canCraft = hasMaterials(rec.inputs);
          const reqChips = Object.entries(rec.inputs).map(([k, need]) => {
            const cur = state.inventory[k] || 0;
            const m = getMatMeta(k);
            return `<span class="pp-art-req ${cur >= need ? 'ok' : 'low'}">${m.icon}${cur}/${need}</span>`;
          }).join('');
          return `
            <div class="pp-art-card ${canCraft ? 'ready' : ''}" data-refine-id="${rec.id}">
              <div class="pp-art-card-visual">
                <img src="${artUrl}" alt="${outMeta.name}" />
                <span class="pp-art-tag">${rec.tag}</span>
                <span class="pp-art-qty">+${rec.outputQty}</span>
              </div>
              <div class="pp-art-card-foot">
                <div class="pp-art-title">${outMeta.name}</div>
                <div class="pp-art-reqs">${reqChips}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    bodyEl.querySelectorAll('[data-refine-id]').forEach((card) => {
      card.addEventListener('click', () => {
        if (refineMaterial(card.dataset.refineId)) {
          renderPurifierModal(titleEl, bodyEl);
        }
      });
    });
  }

  function renderWishTreeModal(titleEl, bodyEl) {
    const activeWt = state.visitingVillageId
      ? NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId)?.worldTree
      : ensureWorldTreeState();
    const prof = computeWorldTreeProfile(activeWt);
    const nextStage = WISH_SEED_STAGES.find((s) => s.level === prof.level + 1);
    const pct = nextStage
      ? Math.min(100, Math.round((prof.exp / Math.max(1, nextStage.reqExp)) * 100))
      : 100;

    titleEl.textContent = `🌱 소원의 세계수 · DNA 공명`;

    const dnaBarsHtml = Object.values(WORLD_TREE_DNA_SPECS).map((sp) => {
      const ratioPct = Math.round((prof.ratios[sp.id] || 0) * 100);
      const pts = Math.round(activeWt?.dna?.[sp.id] || 0);
      return `
        <div class="pp-dna-mini-box">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;color:#F8FAFC;margin-bottom:4px;">
            <span>${sp.name}</span>
            <span style="color:#FDE047;">${pts} (${ratioPct}%)</span>
          </div>
          <div style="height:8px;background:rgba(255,255,255,0.14);border-radius:999px;overflow:hidden;">
            <div style="width:${ratioPct}%;height:100%;background:${sp.leafBaseHex};border-radius:999px;"></div>
          </div>
        </div>
      `;
    }).join('');

    if (state.visitingVillageId) {
      const v = NEIGHBOR_VILLAGES.find((x) => x.id === state.visitingVillageId);
      bodyEl.innerHTML = `
        <div class="pp-modal-hero-banner">
          <div style="font-size:16px;font-weight:900;color:#FEF08A;">🌳 ${v?.ownerName} · Lv.${prof.level} ${prof.customTitle}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${dnaBarsHtml}</div>
      `;
      return;
    }

    const ownedItems = Object.entries(state.inventory || {})
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => ({ id, qty, meta: getMatMeta(id) }));
    const pureQty = state.inventory.purified_water || 0;

    bodyEl.innerHTML = `
      <div class="pp-modal-hero-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <div>
            <span class="pp-gold-badge">Lv.${prof.level} / 5</span>
            <strong style="font-size:16px;color:#FFFBEB;margin-left:6px;">${prof.customTitle}</strong>
          </div>
          <span style="font-size:12.5px;font-weight:900;color:#7DD3FC;">EXP ${prof.exp} ${nextStage ? `/ ${nextStage.reqExp}` : 'MAX'}</span>
        </div>
        <div style="height:10px;background:rgba(255,255,255,0.16);border-radius:999px;overflow:hidden;margin-bottom:10px;">
          <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#34D399,#FDE047,#38BDF8);border-radius:999px;"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${prof.level === 0 ? `
            <button type="button" id="pp-wt-btn-plant" class="pp-btn pp-btn-sage" style="flex:1;padding:10px;font-size:13.5px;">
              🌱 소원의 씨앗 심기 (가지 ${Math.min(3, state.gatherStats?.twigs || 0)}/3 · 백합 ${Math.min(2, state.gatherStats?.wildflowers || 0)}/2)
            </button>
          ` : `
            <button type="button" id="pp-wt-btn-water" class="pp-btn pp-btn-sage" style="flex:1;padding:10px;font-size:13px;background:linear-gradient(135deg,#0284C7,#2563EB);">
              💧 ${pureQty > 0 ? `맑은 생명수 공급 (+36 EXP · 보유 ×${pureQty})` : '물주기 (+18 EXP)'}
            </button>
            <button type="button" id="pp-wt-btn-open-purifier" class="pp-btn pp-btn-butter" style="padding:10px 14px;font-size:12.5px;">
              ⚗️ 정제기 열기
            </button>
          `}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
        ${dnaBarsHtml}
      </div>

      ${prof.level >= 1 ? `
        ${ownedItems.length === 0 ? `
          <div style="padding:18px;border-radius:14px;background:rgba(255,255,255,0.06);color:#CBD5E1;font-size:13px;text-align:center;font-weight:800;">
            🎒 채집 재료를 모아 세계수에 투입해 보세요!
          </div>
        ` : `
          <div class="pp-art-card-grid">
            ${ownedItems.map(({ id, qty, meta }) => {
              const sp = WORLD_TREE_DNA_SPECS[meta.dna] || WORLD_TREE_DNA_SPECS.forest;
              const artUrl = getMaterialCardArtUrl(id, meta.icon, sp.leafBaseHex);
              return `
                <div class="pp-art-card ready" data-feed-item="${id}">
                  <div class="pp-art-card-visual">
                    <img src="${artUrl}" alt="${meta.name}" />
                    <span class="pp-art-tag">+${meta.exp} EXP</span>
                    <span class="pp-art-qty">×${qty}</span>
                  </div>
                  <div class="pp-art-card-foot">
                    <div class="pp-art-title">${meta.name}</div>
                    <div class="pp-art-sub" style="color:${sp.auraHex};">${sp.shortLabel} +${meta.dnaPts}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      ` : ''}
    `;

    bodyEl.querySelector('#pp-wt-btn-plant')?.addEventListener('click', () => {
      if (plantWishSeedInBed()) renderWishTreeModal(titleEl, bodyEl);
    });
    bodyEl.querySelector('#pp-wt-btn-water')?.addEventListener('click', () => {
      if (waterWishTree()) renderWishTreeModal(titleEl, bodyEl);
    });
    bodyEl.querySelector('#pp-wt-btn-open-purifier')?.addEventListener('click', () => {
      renderPurifierModal(titleEl, bodyEl);
    });
    bodyEl.querySelectorAll('[data-feed-item]').forEach((card) => {
      card.addEventListener('click', () => {
        if (feedNutrientToWishTree(card.dataset.feedItem, 1)) {
          renderWishTreeModal(titleEl, bodyEl);
        }
      });
    });
  }

  // ==================== STEP 7.2: 다른 사람 마을 구경가기 ([🌐 이웃 마을] 3선 워프) ====================
  function renderNeighborVisitModal(titleEl, bodyEl) {
    titleEl.textContent = '🌐 이웃 마을 구경가기 (커스텀 세계수 & 대자연 투어)';

    const unlocked = Boolean(state.neighborVisitUnlocked) || (state.unlockedTools || []).includes('pickaxe');

    bodyEl.innerHTML = `
      <div style="background:linear-gradient(135deg,#EFF6FF,#ECFDF5);border:1.5px solid #93C5FD;border-radius:16px;padding:12px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <div style="font-size:13.5px;font-weight:900;color:#1E3A8A;">
            ${state.visitingVillageId ? `✈️ 현재 방문 중: ${NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId)?.villageName}` : '🏡 현재 위치: 내 푸른 대초원 마을'}
          </div>
          <div style="font-size:11.5px;color:#475569;margin-top:2px;">
            ${unlocked ? '다른 유저가 각기 다른 재료로 키운 Lv.5 세계수와 계단식 폭포·해변 지형을 직접 걸어 다니며 구경해 보세요!' : '💡 [메인 임무 4: 바다의 선물과 마을 확장] 클리어 시 정식 해금되며, 미리 프리뷰 투어도 가능합니다!'}
          </div>
        </div>
        ${state.visitingVillageId ? `
          <button type="button" id="pp-btn-return-home-modal" class="pp-btn pp-btn-sage" style="padding:8px 14px;font-size:12.5px;">🏡 내 마을로 복귀</button>
        ` : ''}
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;">
        ${NEIGHBOR_VILLAGES.map((vil) => {
          const prof = computeWorldTreeProfile(vil.worldTree);
          const isCur = state.visitingVillageId === vil.id;
          const cheered = (state.cheeredVillages || []).includes(vil.id);
          return `
            <div style="background:#FFFFFF;border:2px solid ${isCur ? '#2563EB' : '#CBD5E1'};border-radius:16px;padding:12px 14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <span style="font-size:10.5px;font-weight:900;padding:2px 8px;border-radius:999px;background:#DBEAFE;color:#1D4ED8;">${vil.badge}</span>
                  <strong style="font-size:15px;color:#0F172A;margin-left:6px;">${vil.villageName}</strong>
                  <span style="font-size:12px;color:#64748B;margin-left:4px;">by ${vil.ownerName}</span>
                </div>
                <span style="font-size:12px;font-weight:900;color:#E11D48;">❤️ ${(vil.likes + (cheered ? 1 : 0)).toLocaleString()}</span>
              </div>
              <div style="font-size:12px;color:#334155;margin:6px 0;">${vil.desc}</div>
              <div style="font-size:11.5px;font-weight:800;color:#15803D;background:#F0FDF4;padding:6px 9px;border-radius:10px;margin-bottom:8px;">
                🌳 보유 세계수: 【Lv.5 ${prof.customTitle}】
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="pp-btn pp-btn-sage" data-warp-vil="${vil.id}" style="padding:7px 14px;font-size:12px;">
                  ${isCur ? '📍 현재 구경 중' : '🚀 이 마을로 워프 구경가기'}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    bodyEl.querySelector('#pp-btn-return-home-modal')?.addEventListener('click', () => {
      returnToMyVillage?.();
      closeModal('pp-modal-subapp');
    });
    bodyEl.querySelectorAll('[data-warp-vil]').forEach((btn) => {
      btn.addEventListener('click', () => {
        warpToNeighborVillage?.(btn.dataset.warpVil);
        closeModal('pp-modal-subapp');
      });
    });
  }

  // ==================== 📖 대자연 도감 ====================
  function renderGalleryModal(titleEl, bodyEl) {
    titleEl.textContent = `📖 대자연 생태·광물 도감 (${state.discoveredIds.length}/${OMNI_GALLERY_CATALOG.length})`;
    bodyEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;">
        ${OMNI_GALLERY_CATALOG.map((it) => {
          const found = state.discoveredIds.includes(it.id) || (state.inventory[it.id] || 0) > 0;
          return `
            <div style="border:1.5px solid ${found ? '#86EFAC' : '#E2E8F0'};background:${found ? '#F0FDF4' : '#F8FAFC'};border-radius:14px;padding:10px 6px;text-align:center;">
              <div style="font-size:24px;filter:${found ? 'none' : 'grayscale(1) opacity(0.35)'};">${it.emoji}</div>
              <div style="font-size:11.5px;font-weight:900;color:#1E293B;margin-top:4px;">${found ? it.name : '???'}</div>
              <div style="font-size:10px;color:#64748B;">${it.group}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ==================== 🎒 가방 (큼직한 160x190 재료 일러스트 카드 & 즉시 판매/정제/세계수 투입) ====================
  function renderBagModal(titleEl, bodyEl) {
    titleEl.textContent = '🎒 채집·수확 가방';
    const entries = Object.entries(state.inventory || {}).filter(([, q]) => q > 0);

    bodyEl.innerHTML = `
      <div class="pp-modal-kpi-strip" style="justify-content:space-between;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" id="pp-bag-open-wt" class="pp-btn pp-btn-sage" style="padding:6px 12px;font-size:12px;">🌱 세계수 투입</button>
          <button type="button" id="pp-bag-open-purifier" class="pp-btn pp-btn-butter" style="padding:6px 12px;font-size:12px;">⚗️ 정제기 열기</button>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${RARE_MINERAL_EDITIONS.map((ed) => `
            <button type="button" class="pp-btn" data-bag-infuse="${ed.mineralId}" style="padding:5px 9px;font-size:11px;background:rgba(255,255,255,0.12);color:#FEF9C3;">
              ${ed.icon} ${ed.mineralName}(${state.inventory[ed.mineralId] || 0})
            </button>
          `).join('')}
        </div>
      </div>

      ${entries.length === 0 ? `
        <div style="padding:28px;text-align:center;color:#CBD5E1;font-size:13px;font-weight:800;">🎒 가방이 비어 있어요. 초원의 빛나는 채집물을 모아 보세요!</div>
      ` : `
        <div class="pp-art-card-grid">
          ${entries.map(([id, qty]) => {
            const meta = getMatMeta(id);
            const artUrl = getMaterialCardArtUrl(id, meta.icon, '#38BDF8');
            return `
              <div class="pp-art-card ready" data-sell-item="${id}">
                <div class="pp-art-card-visual">
                  <img src="${artUrl}" alt="${meta.name}" />
                  <span class="pp-art-tag">💰 ${meta.sellPrice} G</span>
                  <span class="pp-art-qty">×${qty}</span>
                </div>
                <div class="pp-art-card-foot">
                  <div class="pp-art-title">${meta.name}</div>
                  <div class="pp-art-sub" style="color:#FDE047;">클릭 1개 판매</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;

    bodyEl.querySelector('#pp-bag-open-wt')?.addEventListener('click', () => renderWishTreeModal(titleEl, bodyEl));
    bodyEl.querySelector('#pp-bag-open-purifier')?.addEventListener('click', () => renderPurifierModal(titleEl, bodyEl));
    bodyEl.querySelectorAll('[data-bag-infuse]').forEach((btn) => {
      btn.addEventListener('click', () => {
        infuseHouseWithMineral?.(btn.dataset.bagInfuse);
        renderBagModal(titleEl, bodyEl);
      });
    });
    bodyEl.querySelectorAll('[data-sell-item]').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.sellItem;
        if ((state.inventory[id] || 0) > 0) {
          const meta = getMatMeta(id);
          state.inventory[id]--;
          state.coins += meta.sellPrice;
          updateHUD();
          saveState();
          showToast(`💰 ${meta.icon}${meta.name} 판매 완료! (+${meta.sellPrice} G)`);
          renderBagModal(titleEl, bodyEl);
        }
      });
    });
  }

  // ==================== 📋 메인 퀘스트 & 3D 도구 해금 로드맵 ====================
  function renderMissionsModal(titleEl, bodyEl) {
    titleEl.textContent = '📋 메인 임무 & 3D 도구 해금 로드맵';
    bodyEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:9px;">
        ${PLANET_MISSIONS.map((m) => {
          const done = m.check(state);
          const unlockBadges = (m.unlocksTools || []).map((tid) => {
            const t = RADIAL_TOOLS.find((x) => x.id === tid);
            return t ? `<span style="background:#FEF3C7;color:#92400E;padding:2px 7px;border-radius:999px;font-size:11px;font-weight:900;">🔓 ${t.icon} ${t.name}</span>` : '';
          }).join(' ');
          return `
            <div style="background:${done ? '#F0FDF4' : '#FFFFFF'};border:2px solid ${done ? '#4ADE80' : '#CBD5E1'};border-radius:15px;padding:11px 13px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="font-size:13.5px;color:#0F172A;">${done ? '✅' : '⦿'} ${m.title}</strong>
                <span style="font-size:11.5px;font-weight:900;color:${done ? '#15803D' : '#2563EB'};">${done ? '클리어 완료!' : m.progressText(state)}</span>
              </div>
              <div style="font-size:12px;color:#475569;margin:5px 0;">${m.desc}</div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <span style="font-size:11px;font-weight:800;color:#B45309;">보상: 💰 +${m.rewardCoins} G</span>
                ${unlockBadges}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderExpandModal() {
    const bodyEl = document.getElementById('pp-expand-body');
    if (!bodyEl) return;
    bodyEl.innerHTML = SPACE_STAGES.map((st) => {
      const owned = state.stageId >= st.id;
      return `
        <div style="background:${owned ? '#F0FDF4' : '#FFFFFF'};border:2px solid ${owned ? '#4ADE80' : '#CBD5E1'};border-radius:14px;padding:11px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:13.5px;font-weight:900;color:#0F172A;">${st.name} (${st.subtitle})</div>
            <div style="font-size:11.5px;color:#475569;">${st.desc}</div>
            ${!owned ? renderMatChipsHtml(st.reqMats) : ''}
          </div>
          ${owned ? `<span style="font-size:12px;font-weight:900;color:#15803D;">적용됨</span>` : `
            <button type="button" class="pp-btn pp-btn-sage" data-expand-stage="${st.id}">💰 ${st.cost} G 확장</button>
          `}
        </div>
      `;
    }).join('');

    bodyEl.querySelectorAll('[data-expand-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = Number(btn.dataset.expandStage);
        const cfg = SPACE_STAGES.find((x) => x.id === targetId);
        if (!cfg) return;
        if (state.coins < cfg.cost) {
          showToast(`골드가 부족해요 (${cfg.cost} G 필요)`);
          return;
        }
        if (!hasMaterials(cfg.reqMats)) {
          showToast(formatMissingToast(cfg.reqMats));
          return;
        }
        state.coins -= cfg.cost;
        consumeMaterials(cfg.reqMats);
        state.stageId = cfg.id;
        rebuildWorld();
        updateHUD();
        saveState();
        renderExpandModal();
        showToast(`🏡 실내 공간이 '${cfg.name}'(으)로 넓어졌어요!`);
      });
    });
  }

  function renderSettingsModal(titleEl, bodyEl) {
    titleEl.textContent = '⚙️ 환경 설정 & 처음부터 초기화';
    bodyEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div style="background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:14px;padding:12px 14px;">
          <div style="font-size:13.5px;font-weight:900;color:#0F172A;">🎮 조작 및 카메라 안내</div>
          <div style="font-size:12px;color:#475569;margin-top:6px;line-height:1.6;">
            • 이동: <strong>W·A·S·D / 방향키</strong> 또는 좌하단 조이스틱<br/>
            • 스마트 오토 스왑: 나무·밭·물가·광맥 앞에 다가가면 해금된 3D 도구가 <strong>자동 장착</strong>됩니다!<br/>
            • 수동 도구 링: <strong>Tab</strong> · 정밀 농사 조감도: <strong>T</strong> · 점프: <strong>Space</strong>
          </div>
        </div>
        <div style="background:#FEF2F2;border:1.5px solid #FECACA;border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-size:13.5px;font-weight:900;color:#991B1B;">🌱 처음부터 다시 시작 (0 골드 완전 리셋)</div>
            <div style="font-size:11.5px;color:#7F1D1D;">저장 데이터를 비우고 0 골드 · 맨손 · 빈 소원 화단 초기 상태로 되돌립니다.</div>
          </div>
          <button type="button" id="pp-btn-hard-reset" class="pp-btn" style="background:#DC2626;color:#FFFFFF;white-space:nowrap;">초기화 실행</button>
        </div>
      </div>
    `;
    bodyEl.querySelector('#pp-btn-hard-reset')?.addEventListener('click', () => {
      closeModal('pp-modal-subapp');
      resetToNewGame?.();
    });
  }

  return {
    getMatMeta,
    addInv,
    getTotalMaterialCount,
    hasMaterials,
    consumeMaterials,
    formatMissingToast,
    renderMatChipsHtml,
    grantNatureExp,
    toggleDevMode,
    refineMaterial,
    plantWishSeedInBed,
    waterWishTree,
    feedNutrientToWishTree,
    shipHarvestItems,
    openSubAppModal,
    renderExpandModal
  };
}
