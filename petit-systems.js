// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 진주 자개 크림(#F7F5EE) 모눈종이 드로어 UI · 60FPS 호버 회전 3D 카드 · 기하급수 세계수 복합 성장 · 산소마스크 도면/제작 & 4대 전설 유니크 연금술 컨트롤러
import {
  CRAFT_MATERIALS,
  OXYGEN_MASK_TIERS,
  AQUARIA_STAR_ORDERS,
  UNIQUE_ALCHEMY_RECIPES,
  POPO_SEA_SHOP_ITEMS,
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
  golden_rice: { name: '황금 진주해초', icon: '🌾', glbKey: 'crop', dna: 'sea', dnaPts: 26, exp: 32, sellPrice: 115, hex: '#48CAE4', bgHex: '#E8FAFF', isRefined: true, feedCat: 'crop' },
  honey_carrot: { name: '발광 코랄초', icon: '🥕', glbKey: 'crop', dna: 'blossom', dnaPts: 30, exp: 38, sellPrice: 155, hex: '#FF9F9B', bgHex: '#FFF0EE', isRefined: true, feedCat: 'crop' },
  star_berry: { name: '별빛 바다포도', icon: '🍇', glbKey: 'fruit_abyss_swirl', dna: 'sea', dnaPts: 36, exp: 46, sellPrice: 220, hex: '#72EFDD', bgHex: '#E6FAF5', isRefined: true, feedCat: 'crop' },
  honey_pumpkin: { name: '심해 등불호박', icon: '🎃', glbKey: 'fruit_solar_devil', dna: 'blossom', dnaPts: 42, exp: 55, sellPrice: 310, hex: '#F4D35E', bgHex: '#FFF8DB', isRefined: true, feedCat: 'crop' },
  fish_cloud_carp: { name: '은빛 해류붕어', icon: '🐟', glbKey: 'fish', dna: 'sea', dnaPts: 30, exp: 36, sellPrice: 130, hex: '#48CAE4', bgHex: '#E0F7FA', isRefined: true, feedCat: 'fish', fishGrade: 'common' },
  fish_udon_puffer: { name: '통통 산호복어', icon: '🐡', glbKey: 'fish', dna: 'sea', dnaPts: 34, exp: 40, sellPrice: 155, hex: '#F4D35E', bgHex: '#FFF8DB', isRefined: true, feedCat: 'fish', fishGrade: 'common' },
  fish_coral_clown: { name: '산호 흰동가리', icon: '🐠', glbKey: 'fish', dna: 'sea', dnaPts: 46, exp: 54, sellPrice: 240, hex: '#FB8500', bgHex: '#FFEDD5', isRefined: true, feedCat: 'fish', fishGrade: 'rare' },
  fish_star_koi: { name: '진주 비단잉어', icon: '🐠', glbKey: 'fish', dna: 'sea', dnaPts: 52, exp: 62, sellPrice: 290, hex: '#FF8FA3', bgHex: '#FFE5EC', isRefined: true, feedCat: 'fish', fishGrade: 'rare' },
  fish_abyss_lantern: { name: '심연 초롱심해어', icon: '🐟', glbKey: 'fish', dna: 'sea', dnaPts: 85, exp: 95, sellPrice: 540, hex: '#7209B7', bgHex: '#F3E8FF', isRefined: true, feedCat: 'fish', fishGrade: 'legendary' }
};

export function render3DPreviewSlotHtml(glbKey, tintHex = '') {
  const safeKey = glbKey || 'item_coral_branch';
  return `<div class="pp-3d-slot-wrap">
    <canvas class="pp-3d-card-canvas" width="160" height="190" data-glb-key="${safeKey}" data-glb-tint="${tintHex}"></canvas>
  </div>`;
}

export function createSystemsController(ctx) {
  const {
    state,
    showToast,
    saveState,
    rebuildWorld,
    refreshAvatarVisuals,
    updateHUD,
    openModal,
    closeModal,
    checkAndTriggerQuestUnlocks,
    warpToExpeditionZone,
    warpToNeighborVillage,
    returnToMyVillage,
    spawnWorldTreeNutrientParticles,
    onWorldTreeLevelUp,
    onStationCraftVFX,
    onOxygenGearUnlockShowcase,
    onUniqueAlchemyCutscene,
    syncRadialWheelUI,
    alignCompassToMissingGoal,
    infuseHouseWithMineral,
    resetToNewGame
  } = ctx;

  function getMatMeta(id) {
    const cm = CRAFT_MATERIALS.find((m) => m.id === id);
    if (cm) {
      const expMult = cm.isRefined ? 1.45 : 0.9;
      return {
        id: cm.id,
        name: cm.name,
        icon: cm.icon,
        glbKey: cm.glbKey || 'item_coral_branch',
        dna: cm.dna || 'sea',
        dnaPts: cm.dnaPts || 12,
        exp: Math.max(12, Math.round((cm.dnaPts || 12) * expMult)),
        sellPrice: cm.basePrice || 8,
        hex: cm.hex || '#38A395',
        bgHex: cm.bgHex || '#F7F5EE',
        isRawOnly: Boolean(cm.isRawOnly),
        isRefined: Boolean(cm.isRefined),
        feedCat: cm.feedCat || null
      };
    }
    if (EXTRA_ITEM_SPECS[id]) {
      return { id, ...EXTRA_ITEM_SPECS[id] };
    }
    return { id, name: id, icon: '✨', glbKey: 'item_sun_amber', dna: 'sea', dnaPts: 12, exp: 16, sellPrice: 10, hex: '#48CAE4', bgHex: '#F7F5EE', feedCat: null };
  }

  function addInv(itemId, qty = 1) {
    if (!itemId || qty <= 0) return;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + qty;
    if (!state.discoveredIds.includes(itemId)) {
      state.discoveredIds.push(itemId);
    }
  }

  function getTotalMaterialCount() {
    return Object.entries(state.inventory || {}).reduce((acc, [k, v]) => {
      if (k === 'blueprint_oxygen_mk1') return acc;
      return acc + Math.max(0, Number(v || 0));
    }, 0);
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
        missing.push(`${meta.name} ${cur}/${need}`);
      }
    }
    return `재료 부족: ${missing.join(' · ')}`;
  }

  function renderMatChipsHtml(req = {}) {
    const entries = Object.entries(req);
    if (!entries.length) return '';
    return `<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;">` + entries.map(([k, need]) => {
      const cur = state.devMode ? 99 : (state.inventory[k] || 0);
      const ok = state.devMode || cur >= need;
      const meta = getMatMeta(k);
      return `<span class="pp-jumbo-ing ${ok ? 'ok' : 'lack'}">${meta.name} ${Math.min(cur, 99)}/${need}</span>`;
    }).join('') + `</div>`;
  }

  function grantNatureExp(pts = 10, toastMsg = '') {
    state.natureExp = (state.natureExp || 0) + pts;
    // 플레이어 레벨 요구 경험치도 점진적 상승 (쉬운 초반 이후 묵직한 성장감!)
    const nextLv = Math.min(30, 1 + Math.floor(Math.sqrt((state.natureExp || 0) / 48)));
    if (nextLv > (state.playerLevel || 1)) {
      state.playerLevel = nextLv;
      showToast(`💧 개척자 Lv.${nextLv} 달성! ${toastMsg}`);
    } else if (toastMsg) {
      showToast(toastMsg);
    }
    updateHUD();
    saveState();
  }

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
      state.wateringCanCharges = 4;
      showToast('💧 가방의 [정제된 생명수]로 소라 물뿌리개를 충전했어요! (남은 물: 4/5)');
      return true;
    }
    showToast('💧 [정제된 생명수]가 필요해요! 심해 원수×2 + 모래×1 + 산호가지×1을 진주 정제기에서 여과하세요!');
    return false;
  }

  // 원정 중 산소 리필 포션 즉시 사용 (+55% O₂)
  function useOxygenRefillPotion() {
    if (state.devMode) {
      state.oxygenPct = 100;
      updateHUD();
      showToast('💧 산소 100% 충전 완료!');
      return true;
    }
    if ((state.inventory.oxygen_refill_potion || 0) <= 0) {
      showToast('⚠️ [산소 리필 포션]이 없어요! 포포 마켓(180 G)이나 진주 해수 정제기에서 준비하세요!');
      return false;
    }
    state.inventory.oxygen_refill_potion--;
    state.oxygenPct = Math.min(100, (state.oxygenPct ?? 100) + 55);
    updateHUD();
    saveState();
    showToast(`💧 [산소 리필 포션] 사용! 산소 잔량이 ${Math.round(state.oxygenPct)}%로 회복되었어요!`);
    return true;
  }

  // ==================== STEP 1.3: 산소마스크 도면(4,500 G) & 제작(생명수5·각목10·심해진주5) / 2단계 프리즘 헬멧 검증 ====================
  function getCompletedPopoOrderCount() {
    return (state.completedStarOrders || []).filter((id) => id.startsWith('popo_order_')).length;
  }

  function checkOxygenBlueprintEligible(tierNum = 1) {
    const cfg = OXYGEN_MASK_TIERS.find((t) => t.tier === tierNum);
    if (!cfg) return { ok: false, reason: '잘못된 장비 단계' };
    if (state.devMode) return { ok: true, cfg };

    const wtLv = state.worldTree?.level || 0;
    if (wtLv < cfg.reqWorldTreeLevel) {
      return { ok: false, reason: `⚠️ 산호 세계수 Lv.${cfg.reqWorldTreeLevel} 달성 필요! (현재 세계수 Lv.${wtLv})` };
    }
    for (const mid of (cfg.reqMissionIds || [])) {
      const m = PLANET_MISSIONS.find((x) => x.id === mid);
      if (m && !m.check(state)) {
        return { ok: false, reason: `⚠️ 선행 메인 임무 미완료: [임무 ${m.stepNum}: ${m.title}]` };
      }
    }
    const popoDone = getCompletedPopoOrderCount();
    if (popoDone < (cfg.reqPopoStarOrders || 0)) {
      return { ok: false, reason: `⚠️ 해달 상인 포포의 [⭐ 스타 오더 의뢰] ${cfg.reqPopoStarOrders}회 완수 필요! (현재 ${popoDone}/${cfg.reqPopoStarOrders})` };
    }
    return { ok: true, cfg };
  }

  function purchaseOxygenBlueprint(tierNum = 1) {
    if ((state.oxygenMaskTier || 0) >= tierNum || (state.inventory.blueprint_oxygen_mk1 || 0) >= 1) {
      showToast('📜 이미 1단계 산소마스크 도면을 보유 중입니다! 이제 제작 재료를 모아 제작하세요.');
      return true;
    }
    const elig = checkOxygenBlueprintEligible(tierNum);
    if (!elig.ok) {
      showToast(elig.reason);
      return false;
    }
    const cfg = elig.cfg;
    if (!state.devMode && state.coins < cfg.blueprintPriceCoins) {
      showToast(`💰 도면 구매 골드 부족! (${cfg.blueprintPriceCoins.toLocaleString()} G 필요 / 보유 ${Math.floor(state.coins).toLocaleString()} G)`);
      return false;
    }
    if (!state.devMode) {
      state.coins -= cfg.blueprintPriceCoins;
    }
    addInv('blueprint_oxygen_mk1', 1);
    updateHUD();
    saveState();
    showToast('📜 [1단계 산소마스크 도면] 구매 완료! 이제 생명수5 · 산호각목10 · 심해진주5 로 마스크를 제작하세요!');
    return true;
  }

  function checkOxygenTierRequirements(tierNum = 1) {
    const cfg = OXYGEN_MASK_TIERS.find((t) => t.tier === tierNum);
    if (!cfg) return { ok: false, reason: '잘못된 장비 단계' };
    if (state.devMode) return { ok: true, cfg };

    if ((state.oxygenMaskTier || 0) >= tierNum) {
      return { ok: false, alreadyOwned: true, reason: '이미 제작 및 장착 완료된 산소 장비입니다!' };
    }
    if (tierNum === 2 && (state.oxygenMaskTier || 0) < 1) {
      return { ok: false, reason: '먼저 1단계 [버블 테더 산소마스크]를 제작해 주세요!' };
    }

    const elig = checkOxygenBlueprintEligible(tierNum);
    if (!elig.ok) return elig;

    if (tierNum === 1) {
      const hasBp = (state.inventory.blueprint_oxygen_mk1 || 0) >= 1;
      if (!hasBp && state.coins < cfg.blueprintPriceCoins) {
        return { ok: false, reason: `📜 포포 마켓에서 도면 구매 비용 ${cfg.blueprintPriceCoins.toLocaleString()} G가 필요합니다!` };
      }
    } else if (state.coins < cfg.blueprintPriceCoins) {
      return { ok: false, reason: `💰 골드가 부족합니다! (${cfg.blueprintPriceCoins.toLocaleString()} G 필요)` };
    }

    if (!hasMaterials(cfg.craftMaterials)) {
      return { ok: false, reason: `🛠️ 제작 ${formatMissingToast(cfg.craftMaterials)}` };
    }

    return { ok: true, cfg };
  }

  function purchaseAndUnlockOxygenGear(tierNum = 1) {
    const chk = checkOxygenTierRequirements(tierNum);
    if (!chk.ok) {
      showToast(chk.reason);
      return false;
    }
    const cfg = chk.cfg;
    if (!state.devMode) {
      if (tierNum === 1) {
        if ((state.inventory.blueprint_oxygen_mk1 || 0) >= 1) {
          state.inventory.blueprint_oxygen_mk1 = Math.max(0, state.inventory.blueprint_oxygen_mk1 - 1);
        } else {
          state.coins -= cfg.blueprintPriceCoins;
        }
      } else {
        state.coins -= cfg.blueprintPriceCoins;
      }
      consumeMaterials(cfg.craftMaterials);
    }

    state.oxygenMaskTier = tierNum;
    state.oxygenPct = 100;
    state.avatar.oxygenMaskTier = tierNum;
    state.avatar.wearOxygenMask = true;
    if (!state.discoveredIds.includes(cfg.id)) {
      state.discoveredIds.push(cfg.id);
    }

    closeModal('pp-modal-subapp');
    rebuildWorld();
    refreshAvatarVisuals?.();
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    onOxygenGearUnlockShowcase?.(cfg);
    return true;
  }

  // ==================== STEP 1.4: 육지 + 초심해 희귀 재료 대량 융합 ➔ 4대 전설 유니크 아이템 제작 ====================
  function executeUniqueAlchemyCraft(recipeId) {
    if (state.visitingVillageId) return false;
    const rc = UNIQUE_ALCHEMY_RECIPES.find((r) => r.id === recipeId);
    if (!rc) return false;

    state.craftedUniques = Array.isArray(state.craftedUniques) ? state.craftedUniques : [];
    if (state.craftedUniques.includes(rc.uniqueId) && !rc.grantsFurnitureId) {
      showToast(`✨ [${rc.name}]은(는) 이미 연금술로 완성되어 영구 적용되었습니다!`);
      return false;
    }

    if (!hasMaterials(rc.inputs)) {
      showToast(formatMissingToast(rc.inputs));
      return false;
    }

    consumeMaterials(rc.inputs);
    if (!state.craftedUniques.includes(rc.uniqueId)) {
      state.craftedUniques.push(rc.uniqueId);
    }
    if (!state.discoveredIds.includes(rc.uniqueId)) {
      state.discoveredIds.push(rc.uniqueId);
    }

    if (rc.grantsFurnitureId) {
      const alreadyPlaced = state.planetPlaced.some((p) => p.catalogId === rc.grantsFurnitureId);
      if (!alreadyPlaced) {
        const spot = rc.grantsFurnitureId === 'unique_solar_fountain'
          ? [-6.2, 0, 8.8]
          : [5.8, 0, -4.6];
        state.planetPlaced.push({
          uid: `unique_${rc.grantsFurnitureId}_${Date.now()}`,
          catalogId: rc.grantsFurnitureId,
          pos: spot,
          rotY: 0,
          lightOn: true,
          edition: null,
          buildProgress: 100
        });
      }
    }

    if (rc.unlocksCostumeId === 'atlantis_royal_wings') {
      state.unlockedRoyalWings = true;
      state.avatar.parts.dress = 'atlantis_royal_wings';
      state.avatar.parts.acc = 'atlantis_royal_cape';
    }

    if (rc.evolvesCrystalPalace) {
      addInv('crystal_palace_core', 1);
      state.cottageBuild.stage = 4;
      state.cottageBuild.progress = 100;
      state.cottageBuild.upgraded = true;
      state.cottageBuild.infusedMineral = 'crystal_palace_2f';
      state.stageId = 3;
    }

    closeModal('pp-modal-subapp');
    rebuildWorld();
    refreshAvatarVisuals?.();
    grantNatureExp(140, `👑 전설 유니크 【${rc.name}】 연금술 융합 성공!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    onUniqueAlchemyCutscene?.(rc);
    return true;
  }

  function checkSpecialRecipeReady(recipe) {
    if (state.devMode) return { ok: true, resolvedInputs: {} };
    if (!recipe.altFishAny) {
      return { ok: hasMaterials(recipe.inputs), resolvedInputs: recipe.inputs };
    }
    const cropKey = ['golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin'].find((k) => (state.inventory[k] || 0) >= 1);
    const seaKey = ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown', 'fish_abyss_lantern'].find((k) => (state.inventory[k] || 0) >= 1);
    if (cropKey && seaKey && (state.inventory.seaweed || 0) >= 1) {
      return { ok: true, resolvedInputs: { [cropKey]: 1, [seaKey]: 1, seaweed: 1 } };
    }
    return { ok: false, resolvedInputs: { golden_rice: 1, fish_cloud_carp: 1, seaweed: 1 } };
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
      // STEP 1.1 & STEP 2: 맨손 시작 후 첫 생명수 여과 성공 시 소라 물뿌리개 자동 해금!
      if (!state.unlockedTools.includes('watering')) {
        state.unlockedTools.push('watering');
        state.activeTool = 'watering';
        syncRadialWheelUI?.('watering');
      }
    }
    if (recipe.outputId === 'crafted_plank') state.craftStats.craftedPlank = (state.craftStats.craftedPlank || 0) + 1;
    if (recipe.outputId === 'forest_fertilizer') state.craftStats.craftedFertilizer = (state.craftStats.craftedFertilizer || 0) + 1;
    if (recipe.outputId === 'deep_sea_essence') state.craftStats.craftedSeaEssence = (state.craftStats.craftedSeaEssence || 0) + 1;
    if (['star_crystal', 'moonstone', 'sun_amber', 'deep_pearl'].includes(recipe.outputId)) {
      state.craftStats.forgedPrismCore = (state.craftStats.forgedPrismCore || 0) + 1;
    }

    onStationCraftVFX?.(recipe.stationId, recipe.accentHex, recipe.icon);
    grantNatureExp(32, `${recipe.icon} [${recipe.name}] 가공 완료!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return true;
  }

  // ==================== STEP 1.2: 『산호 세계수』 기하급수 EXP & 4대 복합 재료 투입 검증 ====================
  function ensureWorldTreeState() {
    if (!state.worldTree) {
      state.worldTree = {
        level: 0,
        exp: 0,
        waterCount: 0,
        composite: { water: 0, crop: 0, plank_gem: 0, fish: 0 },
        dna: { forest: 0, sea: 0, mineral: 0, blossom: 0 }
      };
    }
    if (!state.worldTree.dna) {
      state.worldTree.dna = { forest: 0, sea: 0, mineral: 0, blossom: 0 };
    }
    if (!state.worldTree.composite) {
      state.worldTree.composite = {
        water: state.worldTree.waterCount || 0,
        crop: 0,
        plank_gem: 0,
        fish: 0
      };
    }
    return state.worldTree;
  }

  function meetsStageComposite(wt, stg) {
    if (state.devMode) return true;
    const req = stg.reqComposite || { water: 0, crop: 0, plank_gem: 0, fish: 0 };
    const cur = wt.composite || { water: wt.waterCount || 0, crop: 0, plank_gem: 0, fish: 0 };
    return (
      (cur.water || 0) >= (req.water || 0) &&
      (cur.crop || 0) >= (req.crop || 0) &&
      (cur.plank_gem || 0) >= (req.plank_gem || 0) &&
      (cur.fish || 0) >= (req.fish || 0)
    );
  }

  function recalcWorldTreeLevel() {
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) return false;
    let targetLv = 1;
    for (const stg of WISH_SEED_STAGES) {
      if (stg.level >= 1 && wt.exp >= stg.reqExp && meetsStageComposite(wt, stg)) {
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
      showToast('💧 먼저 맨손으로 심해 원수×2·모래·산호가지를 모아 [진주 해수 정제기]에서 생명수를 여과해 주세요!');
      return false;
    }

    wt.level = 1;
    wt.exp = 20;
    wt.dna.sea += 16;
    wt.dna.forest += 8;

    spawnWorldTreeNutrientParticles?.('#48CAE4');
    rebuildWorld();
    grantNatureExp(36, '🌺 진주 산호 씨앗 식재 완료! 이제 소라 물뿌리개로 생명수를 부어 새싹을 깨워보세요!');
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
    wt.composite.water = (wt.composite.water || 0) + 1;
    wt.exp += 22;
    wt.dna.sea += 14;
    const leveledUp = recalcWorldTreeLevel();
    const prof = computeWorldTreeProfile(wt);

    spawnWorldTreeNutrientParticles?.('#80FFDB');
    rebuildWorld();
    if (leveledUp) {
      onWorldTreeLevelUp?.(wt.level, prof);
      grantNatureExp(65, `🌺 산호 세계수 진화! 【Lv.${wt.level} ${prof.customTitle}】 달성!`);
    } else {
      const nextStg = WISH_SEED_STAGES.find((s) => s.level === wt.level + 1);
      const hint = nextStg && wt.exp >= nextStg.reqExp && !meetsStageComposite(wt, nextStg)
        ? ' (다음 진화를 위해 농작물·산호각목·심해어 복합 재료도 투입해 주세요!)'
        : '';
      grantNatureExp(18, `💧 정제 생명수 급수 완료! (물뿌리개 ${state.wateringCanCharges}/5)${hint}`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  function feedNutrientToWishTree(itemId, qty = 1) {
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) {
      showToast('🌺 먼저 중앙 제단에 산호 세계수 씨앗을 심어 주세요!');
      return false;
    }
    const meta = getMatMeta(itemId);
    if (meta.isRawOnly && !state.devMode) {
      showToast(`⚗️ [${meta.name}]은(는) 원자재예요! 정제·연금술 설비에서 가공한 뒤 투입해 주세요!`);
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

    if (meta.feedCat === 'water') {
      wt.waterCount = (wt.waterCount || 0) + qty;
      wt.composite.water = (wt.composite.water || 0) + qty;
    } else if (meta.feedCat === 'crop') {
      wt.composite.crop = (wt.composite.crop || 0) + qty;
    } else if (meta.feedCat === 'plank_gem') {
      wt.composite.plank_gem = (wt.composite.plank_gem || 0) + qty;
    } else if (meta.feedCat === 'fish') {
      wt.composite.fish = (wt.composite.fish || 0) + qty;
    }

    const leveledUp = recalcWorldTreeLevel();
    const prof = computeWorldTreeProfile(wt);
    const dnaSpec = WORLD_TREE_DNA_SPECS[meta.dna] || WORLD_TREE_DNA_SPECS.sea;

    spawnWorldTreeNutrientParticles?.(dnaSpec.auraHex);
    rebuildWorld();
    if (leveledUp) {
      onWorldTreeLevelUp?.(wt.level, prof);
      grantNatureExp(75, `🌺 산호 세계수 대개화! 【Lv.${wt.level} ${prof.customTitle}】 달성!`);
    } else {
      grantNatureExp(22, `${meta.name} 복합 공명 투입! (+${gainExp} EXP)`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  // 출하 상자: 농작물 · 해저 요리 · 어류 · 잉여 채집물 판매 (종잣돈 0 G 일 때도 해변 조개/열매 판매 보장!)
  const SHIPPABLE_IDS = [
    'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin',
    'sea_kelp_stew',
    'fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown', 'fish_abyss_lantern',
    'herb_berry', 'acorn', 'clover'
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
        const earn = meta.sellPrice * qty;
        state.inventory[id] = 0;
        soldCount += qty;
        totalGold += earn;
        summary.push(`${meta.name}×${qty}`);
      }
    }

    if (soldCount === 0) {
      showToast('📦 출하할 해초 작물·요리·심해어·열매가 없어요! (원자재 개별 판매는 [가방]에서 가능해요)');
      return { soldCount: 0, totalGold: 0 };
    }

    state.coins += totalGold;
    state.gatherStats.shipped = (state.gatherStats.shipped || 0) + soldCount;
    grantNatureExp(34, `📦 진주 출하 완료! ${summary.slice(0, 2).join(' · ')} ➔ +${totalGold.toLocaleString()} G`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return { soldCount, totalGold };
  }

  // ==================== 진주 자개 크림(#F7F5EE) 모눈종이 드로어 UI ====================
  function openSubAppModal(appKey) {
    const titleEl = document.getElementById('pp-subapp-title');
    const bodyEl = document.getElementById('pp-subapp-body');
    if (!titleEl || !bodyEl) return;

    if (appKey === 'wish_tree') {
      renderWishTreeModal(titleEl, bodyEl);
    } else if (appKey === 'sea_shop') {
      renderPopoSeaShopModal(titleEl, bodyEl);
    } else if (appKey === 'unique_alchemy') {
      renderUniqueAlchemyModal(titleEl, bodyEl);
    } else if (appKey === 'station_purifier') {
      renderRefineryModal(titleEl, bodyEl, 'purifier');
    } else if (appKey === 'station_compost') {
      renderRefineryModal(titleEl, bodyEl, 'compost');
    } else if (appKey === 'station_workbench') {
      renderUniqueAlchemyModal(titleEl, bodyEl);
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

  function renderPopoSeaShopModal(titleEl, bodyEl) {
    titleEl.textContent = '🐚 포포의 진주 대합조개 마켓 & 산소마스크 공방';
    const popoDone = getCompletedPopoOrderCount();
    const hasBp1 = (state.inventory.blueprint_oxygen_mk1 || 0) >= 1 || (state.oxygenMaskTier || 0) >= 1;

    const cardsHtml = POPO_SEA_SHOP_ITEMS.map((item) => {
      let badgeTxt = `${item.price.toLocaleString()} G`;
      let ready = state.devMode || state.coins >= item.price;
      let owned = false;
      let extraChips = '';

      if (item.kind === 'oxygen_blueprint') {
        owned = hasBp1;
        const elig = checkOxygenBlueprintEligible(1);
        ready = !owned && elig.ok && (state.devMode || state.coins >= item.price);
        badgeTxt = owned ? '도면 보유' : `${item.price.toLocaleString()} G`;
      } else if (item.kind === 'oxygen_gear') {
        owned = (state.oxygenMaskTier || 0) >= item.tier;
        const cfg = OXYGEN_MASK_TIERS.find((t) => t.tier === item.tier);
        const chk = checkOxygenTierRequirements(item.tier);
        ready = chk.ok;
        badgeTxt = owned ? '제작 완료' : (item.tier === 1 && hasBp1 ? '재료로 제작' : `${item.price.toLocaleString()} G`);
        if (!owned && cfg?.craftMaterials) {
          extraChips = renderMatChipsHtml(cfg.craftMaterials);
        }
      } else if (item.kind === 'cosmetic') {
        owned = (state.ownedCosmetics || []).includes(item.accId);
        badgeTxt = owned ? '보유 중' : `${item.price.toLocaleString()} G`;
      }

      return `
        <button type="button" class="pp-jumbo-card ${owned ? 'ready' : (ready ? 'ready' : 'locked-card')}" data-buy-shop="${item.id}">
          <span class="pp-jumbo-qty">${badgeTxt}</span>
          ${render3DPreviewSlotHtml(item.glbKey)}
          <div class="pp-jumbo-name">${item.name}</div>
          <span class="pp-jumbo-subtag">${item.badge}</span>
          ${extraChips}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="pp-pearl-tab-row">
        <span class="pp-pearl-chip">보유 골드: <strong>${Math.floor(state.coins).toLocaleString()} G</strong></span>
        <span class="pp-pearl-chip">포포 스타오더: <strong>${popoDone}/3 완료</strong></span>
        <span class="pp-pearl-chip">산소 장비: <strong>${(state.oxygenMaskTier || 0) >= 2 ? '2단계 프리즘 헬멧' : (state.oxygenMaskTier || 0) >= 1 ? '1단계 산소마스크' : '미보유'}</strong></span>
        <button type="button" class="pp-btn pp-btn-butter" id="pp-shop-goto-orders">⭐ 포포 스타 오더 납품하기</button>
      </div>
      <div class="pp-jumbo-grid">${cardsHtml}</div>
    `;

    bodyEl.querySelector('#pp-shop-goto-orders')?.addEventListener('click', () => renderMissionsModal(titleEl, bodyEl));

    bodyEl.querySelectorAll('[data-buy-shop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = POPO_SEA_SHOP_ITEMS.find((x) => x.id === btn.dataset.buyShop);
        if (!it) return;

        if (it.kind === 'oxygen_blueprint') {
          if (purchaseOxygenBlueprint(it.tier)) renderPopoSeaShopModal(titleEl, bodyEl);
          return;
        }
        if (it.kind === 'oxygen_gear') {
          purchaseAndUnlockOxygenGear(it.tier);
          return;
        }

        if (!state.devMode && state.coins < it.price) {
          showToast(`골드가 부족해요! (${it.price.toLocaleString()} G 필요)`);
          return;
        }

        if (it.kind === 'item') {
          if (!state.devMode) state.coins -= it.price;
          addInv(it.itemId, it.qty || 1);
          showToast(`✨ [${it.name}] 구매 완료! 가방 및 상단 O₂ 포션 버튼에서 즉시 사용할 수 있어요!`);
        } else if (it.kind === 'cosmetic') {
          state.ownedCosmetics = Array.isArray(state.ownedCosmetics) ? state.ownedCosmetics : [];
          if (!state.ownedCosmetics.includes(it.accId) && !state.devMode) {
            state.coins -= it.price;
            state.ownedCosmetics.push(it.accId);
          }
          state.avatar.parts.acc = it.accId;
          refreshAvatarVisuals?.();
          showToast(`🎐 [${it.name}] 구매 및 즉시 착용 완료!`);
        } else if (it.kind === 'furniture') {
          if (!state.devMode) state.coins -= it.price;
          state.selectedCatalogId = it.furnId;
          showToast(`🐚 [${it.name}] 도면 획득! [꾸미기]에서 배치해 보세요!`);
        }

        updateHUD();
        saveState();
        renderPopoSeaShopModal(titleEl, bodyEl);
      });
    });
  }

  function renderUniqueAlchemyModal(titleEl, bodyEl) {
    titleEl.textContent = '🤿 산소마스크 & 4대 전설 유니크 연금술 공방';

    const navTabsHtml = `
      <div class="pp-pearl-tab-row">
        <button type="button" class="pp-btn pp-btn-sage" data-alchemy-tab="unique">👑 전설 유니크 융합 (4종)</button>
        <button type="button" class="pp-btn" data-switch-station="workbench">⚒️ 산호각목 · 심해진주 · 프리즘 세공</button>
        <button type="button" class="pp-btn" data-switch-station="purifier">💧 진주 해수 정제기</button>
        <button type="button" class="pp-btn" data-switch-station="compost">🍲 영양 · 해저 요리 조합대</button>
      </div>
      <div class="pp-pearl-tab-row" style="margin-top:-6px;">
        <button type="button" class="pp-btn pp-btn-butter" data-warp-exp="sky_island">🏝️ 햇살 부유섬 원정 출발</button>
        <button type="button" class="pp-btn pp-btn-sage" data-warp-exp="abyss_trench">🌋 초심해 열수 해구 잠수</button>
        ${state.currentZone !== 'planet' ? `<button type="button" class="pp-btn" data-warp-exp="planet">🐚 아쿠아리아 성소 복귀</button>` : ''}
      </div>
    `;

    const uniqueCardsHtml = UNIQUE_ALCHEMY_RECIPES.map((rc) => {
      const crafted = (state.craftedUniques || []).includes(rc.uniqueId);
      const ok = hasMaterials(rc.inputs);
      return `
        <button type="button" class="pp-jumbo-card ${crafted || ok ? 'ready' : 'locked-card'}" data-craft-unique="${rc.id}">
          <span class="pp-jumbo-qty">${crafted ? '완성됨' : '유니크 융합'}</span>
          ${render3DPreviewSlotHtml(rc.glbKey, rc.accentHex)}
          <div class="pp-jumbo-name">${rc.name}</div>
          <span class="pp-jumbo-subtag">${rc.badge}</span>
          ${renderMatChipsHtml(rc.inputs)}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      ${navTabsHtml}
      <div class="pp-jumbo-grid">
        ${uniqueCardsHtml}
      </div>
    `;

    bodyEl.querySelectorAll('[data-switch-station]').forEach((b) => {
      b.addEventListener('click', () => renderRefineryModal(titleEl, bodyEl, b.dataset.switchStation));
    });
    bodyEl.querySelectorAll('[data-craft-unique]').forEach((card) => {
      card.addEventListener('click', () => {
        executeUniqueAlchemyCraft(card.dataset.craftUnique);
      });
    });
    bodyEl.querySelectorAll('[data-warp-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal('pp-modal-subapp');
        warpToExpeditionZone?.(btn.dataset.warpExp);
      });
    });
  }

  function renderRefineryModal(titleEl, bodyEl, stationId) {
    const stMeta = REFINERY_STATIONS.find((s) => s.id === stationId) || REFINERY_STATIONS[0];
    const recipes = REFINERY_RECIPES.filter((r) => r.stationId === stMeta.id);

    titleEl.textContent = stMeta.shortTitle;

    const stationTabsHtml = `
      <div class="pp-pearl-tab-row">
        <button type="button" class="pp-btn pp-btn-butter" id="pp-goto-unique-tab">👑 전설 유니크 공방</button>
        ${REFINERY_STATIONS.map((s) => `
          <button type="button" class="pp-btn ${s.id === stMeta.id ? 'pp-btn-sage' : ''}" data-switch-station="${s.id}">
            ${s.shortTitle}
          </button>
        `).join('')}
      </div>
    `;

    const cardsHtml = recipes.map((rc) => {
      const outMeta = getMatMeta(rc.outputId);
      const chk = checkSpecialRecipeReady(rc);
      const ownedOut = state.devMode ? 99 : (state.inventory[rc.outputId] || 0);

      const reqBadges = rc.altFishAny
        ? `<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;">
            <span class="pp-jumbo-ing ${['golden_rice','honey_carrot','star_berry','honey_pumpkin'].some((k)=>(state.inventory[k]||0)>=1)||state.devMode ? 'ok' : 'lack'}">해초작물 1</span>
            <span class="pp-jumbo-ing ${['fish_cloud_carp','fish_star_koi','fish_udon_puffer','fish_coral_clown','fish_abyss_lantern'].some((k)=>(state.inventory[k]||0)>=1)||state.devMode ? 'ok' : 'lack'}">심해어 1</span>
            <span class="pp-jumbo-ing ${(state.inventory.seaweed||0)>=1||state.devMode ? 'ok' : 'lack'}">해조류 1</span>
           </div>`
        : renderMatChipsHtml(rc.inputs);

      return `
        <button type="button" class="pp-jumbo-card ${chk.ok ? 'ready' : 'locked-card'}" data-craft-recipe="${rc.id}">
          <span class="pp-jumbo-qty">×${ownedOut}</span>
          ${render3DPreviewSlotHtml(rc.glbKey || outMeta.glbKey, rc.accentHex)}
          <div class="pp-jumbo-name">${rc.name}</div>
          ${reqBadges}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      ${stationTabsHtml}
      <div class="pp-jumbo-grid">${cardsHtml}</div>
    `;

    bodyEl.querySelector('#pp-goto-unique-tab')?.addEventListener('click', () => renderUniqueAlchemyModal(titleEl, bodyEl));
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

    titleEl.textContent = `🌺 ${prof.customTitle}`;

    const dnaPillsHtml = Object.values(WORLD_TREE_DNA_SPECS).map((sp) => {
      const ratioPct = Math.round((prof.ratios[sp.id] || 0) * 100);
      return `
        <div class="pp-pearl-chip" style="border-color:${sp.leafBaseHex};">
          <span>${sp.name}</span>
          <strong style="color:${sp.leafBaseHex};">${ratioPct}%</strong>
        </div>
      `;
    }).join('');

    if (state.visitingVillageId) {
      bodyEl.innerHTML = `<div class="pp-pearl-tab-row">${dnaPillsHtml}</div>`;
      return;
    }

    const comp = activeWt.composite || { water: activeWt.waterCount || 0, crop: 0, plank_gem: 0, fish: 0 };
    const reqC = nextStage?.reqComposite || null;
    const compositeChecklistHtml = reqC ? `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
        <span class="pp-jumbo-ing ${(comp.water || 0) >= reqC.water ? 'ok' : 'lack'}">💧 생명수 급수 ${comp.water || 0}/${reqC.water}</span>
        <span class="pp-jumbo-ing ${(comp.crop || 0) >= reqC.crop ? 'ok' : 'lack'}">🌾 농작물·요리 ${comp.crop || 0}/${reqC.crop}</span>
        <span class="pp-jumbo-ing ${(comp.plank_gem || 0) >= reqC.plank_gem ? 'ok' : 'lack'}">⚒️ 산호각목·보석 ${comp.plank_gem || 0}/${reqC.plank_gem}</span>
        <span class="pp-jumbo-ing ${(comp.fish || 0) >= reqC.fish ? 'ok' : 'lack'}">🐠 심해어·에센스 ${comp.fish || 0}/${reqC.fish}</span>
      </div>
    ` : '';

    const feedableIds = [
      'pure_water', 'forest_fertilizer', 'sea_kelp_stew',
      'crafted_plank', 'deep_pearl', 'deep_sea_essence',
      'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin',
      'fish_cloud_carp', 'fish_coral_clown', 'fish_star_koi', 'fish_abyss_lantern',
      'star_crystal', 'moonstone', 'sun_amber',
      'solar_amber_crystal', 'kraken_black_pearl'
    ];
    const cardsList = feedableIds
      .filter((id) => state.devMode || (state.inventory[id] || 0) > 0 || ['pure_water', 'forest_fertilizer', 'crafted_plank', 'deep_sea_essence', 'golden_rice', 'fish_cloud_carp'].includes(id))
      .map((id) => {
        const qty = state.devMode ? 99 : (state.inventory[id] || 0);
        const meta = getMatMeta(id);
        const catTag = meta.feedCat === 'water' ? '💧급수' : meta.feedCat === 'crop' ? '🌾농작물' : meta.feedCat === 'plank_gem' ? '⚒️각목·보석' : '🐠어류DNA';
        return `
          <button type="button" class="pp-jumbo-card ${qty > 0 ? 'ready' : 'locked-card'}" data-feed-item="${id}">
            <span class="pp-jumbo-qty">×${qty}</span>
            ${render3DPreviewSlotHtml(meta.glbKey, meta.hex)}
            <div class="pp-jumbo-name">${meta.name}</div>
            <span class="pp-jumbo-subtag">${catTag} · +${meta.exp} EXP</span>
          </button>
        `;
      }).join('');

    bodyEl.innerHTML = `
      <div class="pp-wt-summary-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="pp-lv-pill">Lv.${prof.level} / 5</span>
          <span style="font-size:12.5px;font-weight:900;color:#1D3557;">누적 EXP ${prof.exp}${nextStage ? ` / ${nextStage.reqExp}` : ' MAX'} · 물뿌리개 ${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5</span>
        </div>
        <div style="height:10px;background:#D8F3DC;border-radius:999px;overflow:hidden;margin-bottom:8px;">
          <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#38A395,#48CAE4,#7209B7);border-radius:999px;"></div>
        </div>
        ${compositeChecklistHtml}
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">${dnaPillsHtml}</div>
          ${prof.level === 0 ? `
            <button type="button" id="pp-wt-btn-plant" class="pp-btn pp-btn-sage">🌺 산호 씨앗 심기</button>
          ` : `
            <button type="button" id="pp-wt-btn-water" class="pp-btn pp-btn-sage">💧 정제 생명수 급수 (${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5)</button>
          `}
        </div>
      </div>
      <div class="pp-jumbo-grid">${cardsList}</div>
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
          if (id === 'crafted_plank' || id === 'deep_pearl' || id === 'star_crystal') renderRefineryModal(titleEl, bodyEl, 'workbench');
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
    titleEl.textContent = '🌐 이웃 심해 산호 왕국 방문';
    bodyEl.innerHTML = `
      ${state.visitingVillageId ? `
        <div class="pp-pearl-tab-row" style="justify-content:flex-end;">
          <button type="button" id="pp-btn-return-home-modal" class="pp-btn pp-btn-sage">🌺 내 아쿠아리아로 복귀</button>
        </div>
      ` : ''}
      <div class="pp-jumbo-grid">
        ${NEIGHBOR_VILLAGES.map((vil) => {
          const isCur = state.visitingVillageId === vil.id;
          return `
            <button type="button" class="pp-jumbo-card ${isCur ? 'ready' : ''}" data-warp-vil="${vil.id}">
              <span class="pp-jumbo-qty">♥ ${vil.likes}</span>
              ${render3DPreviewSlotHtml('coral_world_tree', vil.waterHex)}
              <div class="pp-jumbo-name">${vil.villageName}</div>
              <span class="pp-jumbo-subtag">${isCur ? '방문 중' : `${vil.ownerName} 방문`}</span>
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
    titleEl.textContent = `📖 아쿠아리아·부유섬·초심해 3D 도감 (${state.discoveredIds.length}/${OMNI_GALLERY_CATALOG.length})`;
    bodyEl.innerHTML = `
      <div class="pp-jumbo-grid">
        ${OMNI_GALLERY_CATALOG.map((it) => {
          const found = state.devMode
            || state.discoveredIds.includes(it.id)
            || (state.inventory[it.id] || 0) > 0
            || (it.id === 'gear_oxygen_mask_mk1' && (state.oxygenMaskTier || 0) >= 1)
            || (it.id === 'gear_abyss_helmet_mk2' && (state.oxygenMaskTier || 0) >= 2);
          const meta = getMatMeta(it.id);
          return `
            <div class="pp-jumbo-card ${found ? 'ready' : 'locked-card'}" style="cursor:default;">
              <span class="pp-jumbo-qty">${it.group}</span>
              <div style="filter:${found ? 'none' : 'grayscale(1) opacity(0.35)'};">
                ${render3DPreviewSlotHtml(it.glbKey || meta.glbKey, meta.hex)}
              </div>
              <div class="pp-jumbo-name">${found ? it.name : '???'}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderBagModal(titleEl, bodyEl) {
    titleEl.textContent = '🎒 진주 가방 · 산소 포션 & 소라 하우스 진화';
    const entries = Object.entries(state.inventory || {}).filter(([, q]) => q > 0);
    const o2Cnt = state.devMode ? 99 : (state.inventory.oxygen_refill_potion || 0);

    bodyEl.innerHTML = `
      <div class="pp-pearl-tab-row">
        <button type="button" class="pp-btn pp-btn-sage" id="pp-bag-use-o2">💧 산소 리필 포션 사용 (×${o2Cnt})</button>
        ${RARE_MINERAL_EDITIONS.map((ed) => {
          const cnt = state.devMode ? 99 : (state.inventory[ed.mineralId] || 0);
          return `
            <button type="button" class="pp-btn pp-btn-butter" data-bag-infuse="${ed.mineralId}">
              ${ed.editionName} (×${cnt})
            </button>
          `;
        }).join('')}
      </div>
      ${entries.length === 0 ? `
        <div style="padding:32px;text-align:center;font-weight:900;color:#64748B;">가방이 비어 있어요 (해변 조개나 산호 나무 열매를 맨손으로 채집해 종잣돈을 마련해 보세요!)</div>
      ` : `
        <div class="pp-jumbo-grid">
          ${entries.map(([id, qty]) => {
            const meta = getMatMeta(id);
            const isBp = id === 'blueprint_oxygen_mk1';
            return `
              <button type="button" class="pp-jumbo-card ready" data-sell-item="${id}">
                <span class="pp-jumbo-qty">×${qty}</span>
                ${render3DPreviewSlotHtml(meta.glbKey, meta.hex)}
                <div class="pp-jumbo-name">${meta.name}</div>
                <span class="pp-jumbo-subtag">${isBp ? '포포 마켓 제작용 도면' : `${meta.sellPrice} G 판매`}</span>
              </button>
            `;
          }).join('')}
        </div>
      `}
    `;

    bodyEl.querySelector('#pp-bag-use-o2')?.addEventListener('click', () => {
      useOxygenRefillPotion();
      renderBagModal(titleEl, bodyEl);
    });
    bodyEl.querySelectorAll('[data-bag-infuse]').forEach((btn) => {
      btn.addEventListener('click', () => {
        infuseHouseWithMineral?.(btn.dataset.bagInfuse);
        renderBagModal(titleEl, bodyEl);
      });
    });
    bodyEl.querySelectorAll('[data-sell-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.sellItem;
        if (id === 'blueprint_oxygen_mk1') {
          renderPopoSeaShopModal(titleEl, bodyEl);
          return;
        }
        if ((state.inventory[id] || 0) > 0) {
          const meta = getMatMeta(id);
          state.inventory[id]--;
          state.coins += meta.sellPrice;
          updateHUD();
          saveState();
          showToast(`💰 ${meta.name} 판매 (+${meta.sellPrice} G)`);
          renderBagModal(titleEl, bodyEl);
        }
      });
    });
  }

  function renderMissionsModal(titleEl, bodyEl) {
    titleEl.textContent = '🧭 마일스톤 가이드 · 산소마스크 조건 & ⭐ 스타 오더';
    state.completedStarOrders = Array.isArray(state.completedStarOrders) ? state.completedStarOrders : [];
    const popoDone = getCompletedPopoOrderCount();

    const starOrderCardsHtml = AQUARIA_STAR_ORDERS.map((ord) => {
      const done = state.completedStarOrders.includes(ord.id);
      const ok = hasMaterials(ord.inputs);
      return `
        <button type="button" class="pp-jumbo-card ${done || ok ? 'ready' : 'locked-card'}" data-star-order="${ord.id}">
          <span class="pp-jumbo-qty">${done ? '완수됨' : `+${ord.rewardCoins.toLocaleString()} G`}</span>
          ${render3DPreviewSlotHtml(ord.glbKey)}
          <div class="pp-jumbo-name">${ord.npcName}</div>
          <span class="pp-jumbo-subtag">${ord.title.replace(/^⭐\s*(포포\s*)?스타 오더\s*\d*\s*:\s*/, '')}</span>
          ${!done ? renderMatChipsHtml(ord.inputs) : ''}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="pp-pearl-tab-row">
        <span class="pp-pearl-chip">포포 스타 오더 달성: <strong>${popoDone}/3</strong> (1단계 산소마스크 필수 조건)</span>
        <button type="button" class="pp-btn pp-btn-sage" id="pp-mission-point-nav">🧭 부족한 재료 위치로 화살표·시선 안내</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">
        ${PLANET_MISSIONS.map((m) => {
          const done = m.check(state);
          const steps = typeof m.getSubSteps === 'function' ? m.getSubSteps(state) : [];
          const pct = done ? 100 : Math.round((steps.reduce((a, s) => a + Math.min(1, s.ratio || 0), 0) / Math.max(1, steps.length)) * 100);
          const unlockBadges = (m.unlocksTools || []).map((tid) => {
            const t = RADIAL_TOOLS.find((x) => x.id === tid);
            return t ? `<span class="pp-jumbo-ing ok">해금: ${t.name}</span>` : '';
          }).join(' ');
          return `
            <div data-pin-mission="${m.id}" style="cursor:pointer;background:${done ? '#ECFDF5' : '#FFFDF9'};border:2px solid ${done ? '#38A395' : (state.pinnedMissionId === m.id ? '#48CAE4' : '#D8CFC2')};border-radius:18px;padding:12px 16px;display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div style="font-size:14px;font-weight:900;color:#1D3557;">${done ? '✔' : '⦿'} [임무 ${m.stepNum}] ${m.title} <span style="color:#0077B6;">(${pct}%)</span></div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span style="font-size:12px;font-weight:900;color:#B45309;">+${m.rewardCoins.toLocaleString()} G</span>
                  ${unlockBadges}
                </div>
              </div>
              <div style="height:6px;background:#E2E8F0;border-radius:999px;overflow:hidden;">
                <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#38A395,#48CAE4);"></div>
              </div>
              <div style="display:flex;flex-direction:column;gap:2px;font-size:11.5px;font-weight:800;color:#334155;">
                ${steps.map((s) => `<span style="color:${s.done ? '#15803D' : '#0077B6'};">${s.done ? '✔' : '·'} ${s.label}</span>`).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="font-size:14px;font-weight:900;color:#1D3557;margin-bottom:8px;">⭐ 해달 포포(3단계) &amp; 심해 주민 스타 오더 의뢰</div>
      <div class="pp-jumbo-grid">${starOrderCardsHtml}</div>
    `;

    bodyEl.querySelector('#pp-mission-point-nav')?.addEventListener('click', () => {
      closeModal('pp-modal-subapp');
      alignCompassToMissingGoal?.();
    });

    bodyEl.querySelectorAll('[data-pin-mission]').forEach((row) => {
      row.addEventListener('click', () => {
        state.pinnedMissionId = row.dataset.pinMission;
        updateHUD();
        closeModal('pp-modal-subapp');
        alignCompassToMissingGoal?.();
      });
    });

    bodyEl.querySelectorAll('[data-star-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = AQUARIA_STAR_ORDERS.find((o) => o.id === btn.dataset.starOrder);
        if (!ord) return;
        if (state.completedStarOrders.includes(ord.id) && !state.devMode) {
          showToast('⭐ 이미 완료한 스타 오더 의뢰예요!');
          return;
        }
        if (!hasMaterials(ord.inputs)) {
          showToast(formatMissingToast(ord.inputs));
          return;
        }
        consumeMaterials(ord.inputs);
        if (!state.completedStarOrders.includes(ord.id)) {
          state.completedStarOrders.push(ord.id);
        }
        state.coins += ord.rewardCoins;
        grantNatureExp(ord.rewardExp, `⭐ [${ord.npcName}] 완수! (+${ord.rewardCoins.toLocaleString()} G)`);
        checkAndTriggerQuestUnlocks();
        renderMissionsModal(titleEl, bodyEl);
      });
    });
  }

  function renderExpandModal() {
    const bodyEl = document.getElementById('pp-expand-body');
    if (!bodyEl) return;
    bodyEl.innerHTML = `
      <div class="pp-jumbo-grid">
        ${SPACE_STAGES.map((st) => {
          const owned = state.stageId >= st.id;
          return `
            <button type="button" class="pp-jumbo-card ${owned ? 'ready' : ''}" data-expand-stage="${st.id}">
              <span class="pp-jumbo-qty">${owned ? '적용됨' : `${st.cost.toLocaleString()} G`}</span>
              ${render3DPreviewSlotHtml('shell_house', '#48CAE4')}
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
          showToast(`골드 부족 (${cfg.cost.toLocaleString()} G 필요)`);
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
        showToast(`🏰 '${cfg.name}' 확장 완료!`);
      });
    });
  }

  function renderSettingsModal(titleEl, bodyEl) {
    titleEl.textContent = '⚙️ 아쿠아리아 설정 · 캐릭터 전환 & 초기화';
    const curGender = state.avatar?.gender === 'female' ? 'female' : 'male';
    bodyEl.innerHTML = `
      <div class="pp-pearl-tab-row" style="margin-bottom:16px;">
        <button type="button" id="pp-set-male" class="pp-btn ${curGender === 'male' ? 'pp-btn-sage' : ''}">🌊 남자 주인공 '카이'</button>
        <button type="button" id="pp-set-female" class="pp-btn ${curGender === 'female' ? 'pp-btn-sage' : ''}">🌺 여자 주인공 '마린'</button>
      </div>
      <div style="display:flex;justify-content:center;padding:12px;">
        <button type="button" id="pp-btn-hard-reset" class="pp-btn" style="background:#DC2626;color:#FFFFFF;padding:12px 26px;font-size:14px;border-radius:999px;">
          🌱 새 해저 성소 개척하기 (완전 초기화)
        </button>
      </div>
    `;
    bodyEl.querySelector('#pp-set-male')?.addEventListener('click', () => {
      state.avatar.gender = 'male';
      refreshAvatarVisuals?.();
      saveState();
      renderSettingsModal(titleEl, bodyEl);
    });
    bodyEl.querySelector('#pp-set-female')?.addEventListener('click', () => {
      state.avatar.gender = 'female';
      refreshAvatarVisuals?.();
      saveState();
      renderSettingsModal(titleEl, bodyEl);
    });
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
    useOxygenRefillPotion,
    getCompletedPopoOrderCount,
    purchaseOxygenBlueprint,
    checkOxygenTierRequirements,
    purchaseAndUnlockOxygenGear,
    executeUniqueAlchemyCraft,
    executeStationRecipe,
    ensureWorldTreeState,
    plantWishSeedInBed,
    waterWishTree,
    feedNutrientToWishTree,
    shipHarvestItems,
    openSubAppModal,
    renderExpandModal
  };
}
