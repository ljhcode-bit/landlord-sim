// 쁘띠 플래닛(Petit Planet) — 다단계 해수 여과·정제 설비 · 초대형 재료 그림 카드(줄글 제로) · 세계수 생태계 공명 시스템 컨트롤러
import {
  CRAFT_MATERIALS,
  REFINERY_STATIONS,
  REFINERY_RECIPES,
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

const EXTRA_ITEM_SPECS = {
  golden_rice: { name: '황금 벼', icon: '🌾', dna: 'blossom', dnaPts: 22, exp: 26, sellPrice: 80, hex: '#EAB308', bgHex: '#FEF9C3', isRefined: true },
  honey_carrot: { name: '꿀당근', icon: '🥕', dna: 'blossom', dnaPts: 24, exp: 28, sellPrice: 95, hex: '#F97316', bgHex: '#FFEDD5', isRefined: true },
  star_berry: { name: '별빛 산딸기', icon: '🍓', dna: 'blossom', dnaPts: 28, exp: 32, sellPrice: 120, hex: '#E11D48', bgHex: '#FFE4E6', isRefined: true },
  honey_pumpkin: { name: '황금 단호박', icon: '🎃', dna: 'blossom', dnaPts: 32, exp: 36, sellPrice: 150, hex: '#D97706', bgHex: '#FEF3C7', isRefined: true },
  fish_cloud_carp: { name: '은빛 강붕어', icon: '🐟', dna: 'sea', dnaPts: 28, exp: 30, sellPrice: 90, hex: '#38BDF8', bgHex: '#E0F2FE', isRefined: true },
  fish_star_koi: { name: '비단 잉어', icon: '🐠', dna: 'sea', dnaPts: 34, exp: 34, sellPrice: 115, hex: '#FB7185', bgHex: '#FFE4E6', isRefined: true },
  fish_udon_puffer: { name: '통통 복어', icon: '🐡', dna: 'sea', dnaPts: 30, exp: 32, sellPrice: 100, hex: '#FACC15', bgHex: '#FEF9C3', isRefined: true },
  fish_coral_clown: { name: '산호 흰동가리', icon: '🐠', dna: 'sea', dnaPts: 32, exp: 32, sellPrice: 110, hex: '#FB923C', bgHex: '#FFEDD5', isRefined: true }
};

const artCache = new Map();

// STEP 7.2: 카드 면적 80%를 꽉 채우는 고해상도 3D풍 일러스트 SVG 아트워크 생성기
export function getLargeItemIllustrationUrl(itemId, icon, mainHex = '#10B981', bgHex = '#ECFDF5') {
  const key = `${itemId}:${mainHex}`;
  if (artCache.has(key)) return artCache.get(key);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="200" viewBox="0 0 220 200">
    <defs>
      <radialGradient id="gBg" cx="50%" cy="42%" r="60%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="65%" stop-color="${bgHex}"/>
        <stop offset="100%" stop-color="${mainHex}" stop-opacity="0.26"/>
      </radialGradient>
      <linearGradient id="gRing" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${mainHex}"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.7"/>
      </linearGradient>
    </defs>
    <rect x="8" y="8" width="204" height="184" rx="28" fill="url(#gBg)" stroke="url(#gRing)" stroke-width="3.5"/>
    <circle cx="110" cy="98" r="64" fill="${mainHex}" fill-opacity="0.14"/>
    <circle cx="110" cy="98" r="46" fill="#FFFFFF" fill-opacity="0.72"/>
    <circle cx="60" cy="48" r="6" fill="${mainHex}" fill-opacity="0.45"/>
    <circle cx="164" cy="56" r="4.5" fill="${mainHex}" fill-opacity="0.55"/>
    <circle cx="156" cy="148" r="7" fill="${mainHex}" fill-opacity="0.35"/>
    <text x="110" y="122" font-size="78" text-anchor="middle">${icon}</text>
  </svg>`;

  const url = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  artCache.set(key, url);
  return url;
}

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
    onWorldTreeLevelUp,
    onStationCraftVFX,
    infuseHouseWithMineral,
    resetToNewGame
  } = ctx;

  function getMatMeta(id) {
    const cm = CRAFT_MATERIALS.find((m) => m.id === id);
    if (cm) {
      const expMult = cm.isRefined ? 1.55 : 1.1;
      return {
        id: cm.id,
        name: cm.name,
        icon: cm.icon,
        dna: cm.dna || 'forest',
        dnaPts: cm.dnaPts || 14,
        exp: Math.max(16, Math.round((cm.dnaPts || 14) * expMult)),
        sellPrice: cm.basePrice || 15,
        hex: cm.hex || '#10B981',
        bgHex: cm.bgHex || '#ECFDF5',
        isRawOnly: Boolean(cm.isRawOnly),
        isRefined: Boolean(cm.isRefined)
      };
    }
    if (EXTRA_ITEM_SPECS[id]) {
      return { id, ...EXTRA_ITEM_SPECS[id] };
    }
    return { id, name: id, icon: '✨', dna: 'forest', dnaPts: 12, exp: 16, sellPrice: 20, hex: '#10B981', bgHex: '#ECFDF5' };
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
    if (state.devMode) return true;
    for (const [k, need] of Object.entries(req)) {
      if ((state.inventory[k] || 0) < need) return false;
    }
    return true;
  }

  function consumeMaterials(req = {}) {
    if (state.devMode) return;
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
    return `재료 부족: ${missing.join(' · ')}`;
  }

  function renderMatChipsHtml(req = {}) {
    const entries = Object.entries(req);
    if (!entries.length) return '';
    return `<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;">` + entries.map(([k, need]) => {
      const cur = state.inventory[k] || 0;
      const ok = state.devMode || cur >= need;
      const meta = getMatMeta(k);
      return `<span style="font-size:11px;font-weight:900;padding:3px 8px;border-radius:999px;background:${ok ? '#DCFCE7' : '#FEE2E2'};color:${ok ? '#14532D' : '#991B1B'};">${meta.icon}${cur}/${need}</span>`;
    }).join('') + `</div>`;
  }

  function grantNatureExp(pts = 10, toastMsg = '') {
    state.natureExp = (state.natureExp || 0) + pts;
    const nextLv = Math.min(30, 1 + Math.floor(state.natureExp / 80));
    if (nextLv > (state.playerLevel || 1)) {
      state.playerLevel = nextLv;
      showToast(`🌿 Lv.${nextLv} 달성! ${toastMsg}`);
    } else if (toastMsg) {
      showToast(toastMsg);
    }
    updateHUD();
    saveState();
  }

  // ==================== STEP 2.1: 맑은 생명수 잔량 검증 및 차감 ====================
  function consumePureWaterCharge() {
    if (state.devMode) {
      state.wateringCanCharges = 5;
      return true;
    }
    if ((state.wateringCanCharges || 0) > 0) {
      state.wateringCanCharges = Math.max(0, state.wateringCanCharges - 1);
      return true;
    }
    if ((state.inventory.pure_water || 0) > 0) {
      state.inventory.pure_water--;
      state.wateringCanCharges = 4; // 5충전 중 1회 즉시 사용
      showToast('💧 가방의 [맑은 생명수]로 물뿌리개를 재충전했어요! (남은 물: 4/5)');
      return true;
    }
    showToast('💧 소금기 없는 [맑은 생명수]가 필요해요! 해변 바닷물 채수 ➔ 해수 정수기에서 여과하세요!');
    return false;
  }

  // ==================== STEP 2: 3종 정제·가공 설비 제작 실행 ====================
  function checkSpecialRecipeReady(recipe) {
    if (state.devMode) return { ok: true, resolvedInputs: {} };
    if (!recipe.altFishAny) {
      return { ok: hasMaterials(recipe.inputs), resolvedInputs: recipe.inputs };
    }
    // 심해 활력 에센스: 수확 작물 아무거나 1개 + (물고기 아무거나 1마리 또는 해조류/조개 1개)
    const cropKey = ['golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin'].find((k) => (state.inventory[k] || 0) >= 1);
    const seaKey = ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown', 'seaweed', 'star_shell'].find((k) => (state.inventory[k] || 0) >= 1);
    if (cropKey && seaKey) {
      return { ok: true, resolvedInputs: { [cropKey]: 1, [seaKey]: 1 } };
    }
    return { ok: false, resolvedInputs: { golden_rice: 1, fish_cloud_carp: 1 } };
  }

  function executeStationRecipe(recipeId) {
    if (state.visitingVillageId) return false;
    const recipe = REFINERY_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return false;

    const check = checkSpecialRecipeReady(recipe);
    if (!check.ok) {
      showToast(formatMissingToast(check.resolvedInputs));
      return false;
    }

    consumeMaterials(check.resolvedInputs);
    addInv(recipe.outputId, recipe.outputQty || 1);

    state.craftStats = state.craftStats || {
      purifiedWater: 0,
      craftedPlank: 0,
      craftedFertilizer: 0,
      craftedSeaEssence: 0,
      forgedPrismCore: 0
    };

    if (recipe.refillWaterCan) {
      state.wateringCanCharges = 5;
      state.craftStats.purifiedWater = (state.craftStats.purifiedWater || 0) + 1;
    }
    if (recipe.outputId === 'crafted_plank') {
      state.craftStats.craftedPlank = (state.craftStats.craftedPlank || 0) + 1;
    }
    if (recipe.outputId === 'forest_fertilizer') {
      state.craftStats.craftedFertilizer = (state.craftStats.craftedFertilizer || 0) + 1;
    }
    if (recipe.outputId === 'deep_sea_essence') {
      state.craftStats.craftedSeaEssence = (state.craftStats.craftedSeaEssence || 0) + 1;
    }
    if (['star_crystal', 'moonstone', 'sun_amber'].includes(recipe.outputId)) {
      state.craftStats.forgedPrismCore = (state.craftStats.forgedPrismCore || 0) + 1;
    }

    onStationCraftVFX?.(recipe.stationId, recipe.accentHex, recipe.icon);
    grantNatureExp(26, `${recipe.icon} [${recipe.name}] 정제 완료!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return true;
  }

  // ==================== STEP 3: 소원의 씨앗 & 주변 나무 생태계 공명 진화 ====================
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
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level >= 1) return true;

    const hasPurified = state.devMode || (state.craftStats?.purifiedWater || 0) >= 1 || (state.wateringCanCharges || 0) > 0 || (state.inventory.pure_water || 0) > 0;
    if (!hasPurified) {
      showToast('💧 먼저 해변에서 바닷물을 떠서 [해수 여과 정수기]로 맑은 생명수를 준비해 주세요!');
      return false;
    }

    wt.level = 1;
    wt.exp = 18;
    wt.dna.forest += 12;
    wt.dna.sea += 10;

    spawnWorldTreeNutrientParticles?.('#4ADE80');
    rebuildWorld();
    grantNatureExp(30, '🌱 소원의 씨앗 식재 완료! 이제 맑은 생명수를 부어 새싹을 깨워보세요!');
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  function waterWishTree() {
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) {
      const planted = plantWishSeedInBed();
      if (!planted) return false;
    }
    if (!consumePureWaterCharge()) {
      return false;
    }

    wt.waterCount = (wt.waterCount || 0) + 1;
    wt.exp += 22;
    wt.dna.sea += 12;
    const leveledUp = recalcWorldTreeLevel();
    const prof = computeWorldTreeProfile(wt);

    spawnWorldTreeNutrientParticles?.('#00F5D4');
    rebuildWorld();
    if (leveledUp) {
      onWorldTreeLevelUp?.(wt.level, prof);
      grantNatureExp(45, `🌸 생태계 공명 개화! 【Lv.${wt.level} ${prof.customTitle}】 & 주변 오색 군락 진화!`);
    } else {
      grantNatureExp(16, `💧 맑은 생명수 관수 완료! (남은 물: ${state.wateringCanCharges}/5)`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  function feedNutrientToWishTree(itemId, qty = 1) {
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) {
      showToast('🌱 먼저 중앙 화단에 소원의 씨앗을 심어 주세요!');
      return false;
    }
    const meta = getMatMeta(itemId);
    if (meta.isRawOnly && !state.devMode) {
      showToast(`⚗️ [${meta.name}]은(는) 원자재예요! 주변 정제·세공 설비에서 가공한 뒤 투입해 주세요!`);
      return false;
    }
    const have = state.inventory[itemId] || 0;
    if (have < qty && !state.devMode) {
      showToast('보유 수량이 부족해요!');
      return false;
    }
    if (!state.devMode) {
      state.inventory[itemId] = Math.max(0, have - qty);
    }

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
      onWorldTreeLevelUp?.(wt.level, prof);
      grantNatureExp(55, `🌸 생태계 공명 대개화! 【Lv.${wt.level} ${prof.customTitle}】 주변 숲이 오색찬란하게 변이합니다!`);
    } else {
      grantNatureExp(18, `${meta.icon} ${meta.name} 투입! (+${gainExp} EXP)`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  // ==================== 출하 상자 원클릭 판매 ====================
  const SHIPPABLE_IDS = [
    'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin',
    'fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown',
    'herb_berry', 'acorn', 'clover', 'star_shell'
  ];

  function shipHarvestItems() {
    if (state.visitingVillageId) return { soldCount: 0, totalGold: 0 };
    let soldCount = 0;
    let totalGold = 0;
    const summary = [];

    for (const id of SHIPPABLE_IDS) {
      const qty = state.inventory[id] || 0;
      if (qty > 0) {
        const meta = getMatMeta(id);
        const keepOneForQuest = !state.devMode && id === 'golden_rice' && (state.craftStats?.craftedSeaEssence || 0) < 1 && qty >= 2;
        const sellQty = keepOneForQuest ? (qty - 1) : qty;
        if (sellQty <= 0) continue;
        const earn = meta.sellPrice * sellQty;
        state.inventory[id] = qty - sellQty;
        soldCount += sellQty;
        totalGold += earn;
        summary.push(`${meta.icon}×${sellQty}`);
      }
    }

    if (soldCount === 0) {
      showToast('📦 출하할 수확 작물·물고기·열매가 가방에 없어요!');
      return { soldCount: 0, totalGold: 0 };
    }

    state.coins += totalGold;
    state.gatherStats.shipped = (state.gatherStats.shipped || 0) + soldCount;
    grantNatureExp(20, `📦 출하 완료! ${summary.slice(0, 3).join(' ')} ➔ 💰 +${totalGold} G`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return { soldCount, totalGold };
  }

  // ==================== STEP 7.2: 줄글 없는 초대형 재료 그림 카드(160px × 190px+) 모달 렌더러 ====================
  function openSubAppModal(appKey) {
    const titleEl = document.getElementById('pp-subapp-title');
    const bodyEl = document.getElementById('pp-subapp-body');
    if (!titleEl || !bodyEl) return;

    if (appKey === 'wish_tree') {
      renderWishTreeModal(titleEl, bodyEl);
    } else if (appKey === 'station_purifier') {
      renderRefineryModal(titleEl, bodyEl, 'purifier');
    } else if (appKey === 'station_compost') {
      renderRefineryModal(titleEl, bodyEl, 'compost');
    } else if (appKey === 'station_workbench') {
      renderRefineryModal(titleEl, bodyEl, 'workbench');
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

  function renderRefineryModal(titleEl, bodyEl, stationId) {
    const stMeta = REFINERY_STATIONS.find((s) => s.id === stationId) || REFINERY_STATIONS[0];
    const recipes = REFINERY_RECIPES.filter((r) => r.stationId === stMeta.id);

    titleEl.textContent = `${stMeta.shortTitle}`;

    const stationTabsHtml = `
      <div style="display:flex;gap:8px;margin-bottom:14px;justify-content:center;flex-wrap:wrap;">
        ${REFINERY_STATIONS.map((s) => `
          <button type="button" class="pp-btn ${s.id === stMeta.id ? 'pp-btn-sage' : ''}" data-switch-station="${s.id}" style="border-radius:999px;padding:7px 16px;">
            ${s.shortTitle}
          </button>
        `).join('')}
      </div>
    `;

    const cardsHtml = recipes.map((rc) => {
      const outMeta = getMatMeta(rc.outputId);
      const artUrl = getLargeItemIllustrationUrl(rc.outputId, rc.icon || outMeta.icon, rc.accentHex || outMeta.hex, outMeta.bgHex);
      const chk = checkSpecialRecipeReady(rc);
      const ownedOut = state.inventory[rc.outputId] || 0;

      const reqBadges = rc.altFishAny
        ? `<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;">
            <span class="pp-jumbo-ing ${['golden_rice','honey_carrot','star_berry','honey_pumpkin'].some((k)=>(state.inventory[k]||0)>=1)||state.devMode ? 'ok' : 'lack'}">🌾작물 1</span>
            <span class="pp-jumbo-ing ${['fish_cloud_carp','fish_star_koi','fish_udon_puffer','fish_coral_clown','seaweed','star_shell'].some((k)=>(state.inventory[k]||0)>=1)||state.devMode ? 'ok' : 'lack'}">🐟어류·해조 1</span>
           </div>`
        : renderMatChipsHtml(rc.inputs);

      return `
        <button type="button" class="pp-jumbo-card ${chk.ok ? 'ready' : 'locked-card'}" data-craft-recipe="${rc.id}">
          <span class="pp-jumbo-qty">보유 ×${ownedOut}</span>
          <img class="pp-jumbo-art" src="${artUrl}" alt="${rc.name}" />
          <div class="pp-jumbo-name">${rc.name}</div>
          ${reqBadges}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      ${stationTabsHtml}
      <div class="pp-jumbo-grid">
        ${cardsHtml}
      </div>
    `;

    bodyEl.querySelectorAll('[data-switch-station]').forEach((b) => {
      b.addEventListener('click', () => renderRefineryModal(titleEl, bodyEl, b.dataset.switchStation));
    });
    bodyEl.querySelectorAll('[data-craft-recipe]').forEach((card) => {
      card.addEventListener('click', () => {
        if (executeStationRecipe(card.dataset.craftRecipe)) {
          renderRefineryModal(titleEl, bodyEl, stMeta.id);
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

    titleEl.textContent = `🌳 ${prof.customTitle}`;

    const dnaPillsHtml = Object.values(WORLD_TREE_DNA_SPECS).map((sp) => {
      const ratioPct = Math.round((prof.ratios[sp.id] || 0) * 100);
      return `
        <div style="background:#FFFFFF;border:2px solid ${sp.leafBaseHex};border-radius:999px;padding:5px 12px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:900;">
          <span>${sp.name}</span>
          <span style="color:${sp.leafBaseHex};">${ratioPct}%</span>
        </div>
      `;
    }).join('');

    if (state.visitingVillageId) {
      bodyEl.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:12px;">
          ${dnaPillsHtml}
        </div>
      `;
      return;
    }

    // 투입 가능 정제 영양분·수확물 초대형 그림 카드 (160px x 190px+, 줄글 제로!)
    const feedableIds = [
      'forest_fertilizer', 'crafted_plank', 'deep_sea_essence', 'pure_water',
      'star_crystal', 'moonstone', 'sun_amber',
      'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin',
      'fish_cloud_carp', 'fish_star_koi', 'herb_berry', 'acorn', 'clover'
    ];
    const cardsList = feedableIds
      .filter((id) => state.devMode || (state.inventory[id] || 0) > 0 || ['forest_fertilizer', 'crafted_plank', 'deep_sea_essence', 'star_crystal'].includes(id))
      .map((id) => {
        const qty = state.devMode ? Math.max(99, state.inventory[id] || 0) : (state.inventory[id] || 0);
        const meta = getMatMeta(id);
        const artUrl = getLargeItemIllustrationUrl(id, meta.icon, meta.hex, meta.bgHex);
        return `
          <button type="button" class="pp-jumbo-card ${qty > 0 ? 'ready' : 'locked-card'}" data-feed-item="${id}">
            <span class="pp-jumbo-qty">×${qty}</span>
            <img class="pp-jumbo-art" src="${artUrl}" alt="${meta.name}" />
            <div class="pp-jumbo-name">${meta.name}</div>
          </button>
        `;
      }).join('');

    bodyEl.innerHTML = `
      <div style="background:linear-gradient(135deg,#ECFDF5,#EFF6FF);border:2px solid #6EE7B7;border-radius:18px;padding:12px 16px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="background:#15803D;color:#FFFFFF;font-size:12px;font-weight:900;padding:4px 12px;border-radius:999px;">Lv.${prof.level} / 5</span>
          <span style="font-size:12.5px;font-weight:900;color:#0F172A;">EXP ${prof.exp}${nextStage ? ` / ${nextStage.reqExp}` : ' MAX'} · 💧물뿌리개 ${state.wateringCanCharges || 0}/5</span>
        </div>
        <div style="height:10px;background:#D1FAE5;border-radius:999px;overflow:hidden;margin-bottom:10px;">
          <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#10B981,#0EA5E9,#9B5DE5);border-radius:999px;"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">${dnaPillsHtml}</div>
          ${prof.level === 0 ? `
            <button type="button" id="pp-wt-btn-plant" class="pp-btn pp-btn-sage" style="padding:9px 18px;font-size:13.5px;">🌱 소원의 씨앗 심기</button>
          ` : `
            <button type="button" id="pp-wt-btn-water" class="pp-btn pp-btn-sage" style="padding:9px 18px;font-size:13.5px;background:linear-gradient(135deg,#0284C7,#2563EB);">💧 맑은 생명수 주기 (${state.wateringCanCharges || 0}/5)</button>
          `}
        </div>
      </div>

      <div class="pp-jumbo-grid">
        ${cardsList}
      </div>
    `;

    bodyEl.querySelector('#pp-wt-btn-plant')?.addEventListener('click', () => {
      if (plantWishSeedInBed()) renderWishTreeModal(titleEl, bodyEl);
    });
    bodyEl.querySelector('#pp-wt-btn-water')?.addEventListener('click', () => {
      if (waterWishTree()) renderWishTreeModal(titleEl, bodyEl);
    });
    bodyEl.querySelectorAll('[data-feed-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.feedItem;
        if ((state.inventory[id] || 0) <= 0 && !state.devMode) {
          if (id === 'crafted_plank' || id === 'star_crystal') renderRefineryModal(titleEl, bodyEl, 'workbench');
          else if (id === 'pure_water') renderRefineryModal(titleEl, bodyEl, 'purifier');
          else renderRefineryModal(titleEl, bodyEl, 'compost');
          return;
        }
        if (feedNutrientToWishTree(id, 1)) {
          renderWishTreeModal(titleEl, bodyEl);
        }
      });
    });
  }

  function renderNeighborVisitModal(titleEl, bodyEl) {
    titleEl.textContent = '🌐 이웃 성소 마을 방문';
    bodyEl.innerHTML = `
      ${state.visitingVillageId ? `
        <div style="margin-bottom:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="pp-btn-return-home-modal" class="pp-btn pp-btn-sage">🏡 내 초원으로 복귀</button>
        </div>
      ` : ''}
      <div class="pp-jumbo-grid">
        ${NEIGHBOR_VILLAGES.map((vil) => {
          const isCur = state.visitingVillageId === vil.id;
          const artUrl = getLargeItemIllustrationUrl(vil.id, '🌳', '#10B981', '#ECFDF5');
          return `
            <button type="button" class="pp-jumbo-card ${isCur ? 'ready' : ''}" data-warp-vil="${vil.id}">
              <span class="pp-jumbo-qty">❤️ ${vil.likes}</span>
              <img class="pp-jumbo-art" src="${artUrl}" alt="${vil.villageName}" />
              <div class="pp-jumbo-name">${vil.villageName}</div>
              <span style="font-size:11px;font-weight:900;color:#2563EB;">${isCur ? '방문 중' : `${vil.ownerName} 방문`}</span>
            </button>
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

  function renderGalleryModal(titleEl, bodyEl) {
    titleEl.textContent = `📖 생태·정제 도감 (${state.discoveredIds.length}/${OMNI_GALLERY_CATALOG.length})`;
    bodyEl.innerHTML = `
      <div class="pp-jumbo-grid">
        ${OMNI_GALLERY_CATALOG.map((it) => {
          const found = state.devMode || state.discoveredIds.includes(it.id) || (state.inventory[it.id] || 0) > 0;
          const meta = getMatMeta(it.id);
          const artUrl = getLargeItemIllustrationUrl(it.id, it.emoji, meta.hex, meta.bgHex);
          return `
            <div class="pp-jumbo-card ${found ? 'ready' : 'locked-card'}" style="cursor:default;">
              <span class="pp-jumbo-qty">${it.group}</span>
              <img class="pp-jumbo-art" src="${artUrl}" alt="${it.name}" style="filter:${found ? 'none' : 'grayscale(1) opacity(0.32)'};" />
              <div class="pp-jumbo-name">${found ? it.name : '???'}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderBagModal(titleEl, bodyEl) {
    titleEl.textContent = '🎒 내 가방 · 프리즘 코어 하우스 진화';
    const entries = Object.entries(state.inventory || {}).filter(([, q]) => q > 0);

    bodyEl.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;justify-content:center;">
        ${RARE_MINERAL_EDITIONS.map((ed) => {
          const cnt = state.devMode ? 99 : (state.inventory[ed.mineralId] || 0);
          return `
            <button type="button" class="pp-btn pp-btn-butter" data-bag-infuse="${ed.mineralId}">
              ${ed.icon} ${ed.editionName} (×${cnt})
            </button>
          `;
        }).join('')}
      </div>
      ${entries.length === 0 ? `
        <div style="padding:28px;text-align:center;font-weight:900;color:#64748B;">가방이 비어 있어요</div>
      ` : `
        <div class="pp-jumbo-grid">
          ${entries.map(([id, qty]) => {
            const meta = getMatMeta(id);
            const artUrl = getLargeItemIllustrationUrl(id, meta.icon, meta.hex, meta.bgHex);
            return `
              <button type="button" class="pp-jumbo-card ready" data-sell-item="${id}">
                <span class="pp-jumbo-qty">×${qty}</span>
                <img class="pp-jumbo-art" src="${artUrl}" alt="${meta.name}" />
                <div class="pp-jumbo-name">${meta.name}</div>
                <span style="font-size:11px;font-weight:900;color:#B45309;">💰 ${meta.sellPrice} G 판매</span>
              </button>
            `;
          }).join('')}
        </div>
      `}
    `;

    bodyEl.querySelectorAll('[data-bag-infuse]').forEach((btn) => {
      btn.addEventListener('click', () => {
        infuseHouseWithMineral?.(btn.dataset.bagInfuse);
        renderBagModal(titleEl, bodyEl);
      });
    });
    bodyEl.querySelectorAll('[data-sell-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.sellItem;
        if ((state.inventory[id] || 0) > 0) {
          const meta = getMatMeta(id);
          state.inventory[id]--;
          state.coins += meta.sellPrice;
          updateHUD();
          saveState();
          showToast(`💰 ${meta.icon}${meta.name} 판매 (+${meta.sellPrice} G)`);
          renderBagModal(titleEl, bodyEl);
        }
      });
    });
  }

  function renderMissionsModal(titleEl, bodyEl) {
    titleEl.textContent = '🧭 다단계 정제 퀘스트 로드맵';
    bodyEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${PLANET_MISSIONS.map((m) => {
          const done = m.check(state);
          const unlockBadges = (m.unlocksTools || []).map((tid) => {
            const t = RADIAL_TOOLS.find((x) => x.id === tid);
            return t ? `<span style="background:#FEF3C7;color:#92400E;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:900;">🔓 ${t.icon} ${t.name}</span>` : '';
          }).join(' ');
          return `
            <div style="background:${done ? '#F0FDF4' : '#FFFFFF'};border:2px solid ${done ? '#4ADE80' : '#CBD5E1'};border-radius:16px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <div style="font-size:14px;font-weight:900;color:#0F172A;">${done ? '✅' : '⦿'} ${m.title}</div>
                <div style="font-size:12px;font-weight:800;color:#2563EB;margin-top:4px;">${done ? '완료!' : m.progressText(state)}</div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <span style="font-size:12px;font-weight:900;color:#B45309;">💰 +${m.rewardCoins} G</span>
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
    bodyEl.innerHTML = `
      <div class="pp-jumbo-grid">
        ${SPACE_STAGES.map((st) => {
          const owned = state.stageId >= st.id;
          const artUrl = getLargeItemIllustrationUrl(`stage_${st.id}`, '🏡', '#2D7A47', '#ECFDF5');
          return `
            <button type="button" class="pp-jumbo-card ${owned ? 'ready' : ''}" data-expand-stage="${st.id}">
              <span class="pp-jumbo-qty">${owned ? '적용됨' : `💰 ${st.cost} G`}</span>
              <img class="pp-jumbo-art" src="${artUrl}" alt="${st.name}" />
              <div class="pp-jumbo-name">${st.name}</div>
              ${!owned ? renderMatChipsHtml(st.reqMats) : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;

    bodyEl.querySelectorAll('[data-expand-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = Number(btn.dataset.expandStage);
        const cfg = SPACE_STAGES.find((x) => x.id === targetId);
        if (!cfg || state.stageId >= cfg.id) return;
        if (!state.devMode && state.coins < cfg.cost) {
          showToast(`골드 부족 (${cfg.cost} G 필요)`);
          return;
        }
        if (!hasMaterials(cfg.reqMats)) {
          showToast(formatMissingToast(cfg.reqMats));
          return;
        }
        if (!state.devMode) state.coins -= cfg.cost;
        consumeMaterials(cfg.reqMats);
        state.stageId = cfg.id;
        rebuildWorld();
        updateHUD();
        saveState();
        renderExpandModal();
        showToast(`🏡 '${cfg.name}' 확장 완료!`);
      });
    });
  }

  function renderSettingsModal(titleEl, bodyEl) {
    titleEl.textContent = '⚙️ 설정 & 초기화';
    bodyEl.innerHTML = `
      <div style="display:flex;justify-content:center;padding:18px;">
        <button type="button" id="pp-btn-hard-reset" class="pp-btn" style="background:#DC2626;color:#FFFFFF;padding:12px 26px;font-size:14px;border-radius:999px;">
          🌱 처음부터 다시 시작 (0 골드 완전 리셋)
        </button>
      </div>
    `;
    bodyEl.querySelector('#pp-btn-hard-reset')?.addEventListener('click', () => {
      closeModal('pp-modal-subapp');
      resetToNewGame?.(true);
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
    consumePureWaterCharge,
    executeStationRecipe,
    plantWishSeedInBed,
    waterWishTree,
    feedNutrientToWishTree,
    shipHarvestItems,
    openSubAppModal,
    renderExpandModal
  };
}
