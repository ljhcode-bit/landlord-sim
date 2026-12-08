// 아쿠아리아 — 산호 세계수의 숨결 : 핸드크래프트 다이어리 수첩 · 3D 그림 스탬프 슬롯(88×96) · 황금 우표 보상 액자 · 조개 도장판 UI 시스템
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
import { uiArtIcon, renderClamStampSlotSvg, getToolArtName } from './petit-ui-art.js';
import { render3DUIIcon } from './petit-glb-icon-studio.js';
import { getTool3DThumb } from './petit-tools-avatar.js';
import { getGLBSnapshotDataURL } from './petit-glb-loader.js';
import { getEdibleMeta } from './petit-stamina-hunger.js';

const EXTRA_ITEM_SPECS = {
  golden_rice: { name: '황금 진주해초', artIcon: 'golden_kelp', glbKey: 'crop', dna: 'sea', dnaPts: 26, exp: 32, sellPrice: 115, hex: '#48CAE4', bgHex: '#FBF7EE', isRefined: true, feedCat: 'crop' },
  honey_carrot: { name: '달콤 산호초', artIcon: 'flower_potion', glbKey: 'crop', dna: 'blossom', dnaPts: 30, exp: 38, sellPrice: 155, hex: '#FF9F9B', bgHex: '#FFF3F0', isRefined: true, feedCat: 'crop' },
  star_berry: { name: '별빛 바다포도', artIcon: 'golden_kelp', glbKey: 'fruit_abyss_swirl', dna: 'sea', dnaPts: 36, exp: 46, sellPrice: 220, hex: '#72EFDD', bgHex: '#F2FAF6', isRefined: true, feedCat: 'crop' },
  honey_pumpkin: { name: '바다 등불호박', artIcon: 'sun_amber', glbKey: 'fruit_solar_devil', dna: 'blossom', dnaPts: 42, exp: 55, sellPrice: 310, hex: '#F4D35E', bgHex: '#FFF8DB', isRefined: true, feedCat: 'crop' },
  fish_cloud_carp: { name: '은빛 물결붕어', artIcon: 'sea_fish', glbKey: 'fish', dna: 'sea', dnaPts: 30, exp: 36, sellPrice: 130, hex: '#48CAE4', bgHex: '#F2FAFC', isRefined: true, feedCat: 'fish', fishGrade: 'common' },
  fish_udon_puffer: { name: '통통 산호복어', artIcon: 'sea_fish', glbKey: 'fish', dna: 'sea', dnaPts: 34, exp: 40, sellPrice: 155, hex: '#F4D35E', bgHex: '#FFF8DB', isRefined: true, feedCat: 'fish', fishGrade: 'common' },
  fish_coral_clown: { name: '산호 흰동가리', artIcon: 'sea_fish', glbKey: 'fish', dna: 'sea', dnaPts: 46, exp: 54, sellPrice: 240, hex: '#FB8500', bgHex: '#FFF2E2', isRefined: true, feedCat: 'fish', fishGrade: 'rare' },
  fish_star_koi: { name: '진주 비단잉어', artIcon: 'sea_fish', glbKey: 'fish', dna: 'sea', dnaPts: 52, exp: 62, sellPrice: 290, hex: '#FF8FA3', bgHex: '#FFF0F3', isRefined: true, feedCat: 'fish', fishGrade: 'rare' },
  fish_abyss_lantern: { name: '초롱 심해어', artIcon: 'sea_fish', glbKey: 'fish', dna: 'sea', dnaPts: 85, exp: 95, sellPrice: 540, hex: '#7209B7', bgHex: '#F5EEFC', isRefined: true, feedCat: 'fish', fishGrade: 'legendary' }
};

const TOOL_GLB_KEYS = {
  watering: 'tool_watering_can',
  axe: 'tool_axe',
  shovel: 'tool_shovel',
  seed_bag: 'crop',
  rod: 'tool_fishing_rod',
  hammer: 'tool_hammer',
  pickaxe: 'tool_pickaxe'
};

export function render3DPreviewSlotHtml(glbKey, tintHex = '', artFallback = 'pearl_clam') {
  const safeKey = glbKey || 'item_coral_branch';
  const cached = getGLBSnapshotDataURL(safeKey, tintHex || null);
  return `<div class="pp-3d-slot-wrap ${cached ? 'has-3d' : ''}">
    <div class="pp-3d-art-underlay">${uiArtIcon(artFallback, 46)}</div>
    <img class="pp-3d-card-img ${cached ? '' : 'hidden'}" alt="" data-glb-key="${safeKey}" data-glb-tint="${tintHex}" ${cached ? `src="${cached}" data-hydrated="1"` : ''} />
  </div>`;
}

function renderVisualStampSlotHtml({ label, countText, glbKey, artIcon = 'pearl_clam', done = false, tintHex = '' }) {
  const safeKey = glbKey || 'item_coral_branch';
  const cached = getGLBSnapshotDataURL(safeKey, tintHex || null);
  return `
    <div class="pp-stamp-slot ${done ? 'is-done' : ''}">
      <div class="pp-stamp-art-box ${cached ? 'has-3d' : ''}">
        <div class="pp-stamp-svg-fallback">${uiArtIcon(artIcon, 38)}</div>
        <img class="pp-3d-card-img pp-stamp-3d-cv ${cached ? '' : 'hidden'}" alt="" data-glb-key="${safeKey}" data-glb-tint="${tintHex}" ${cached ? `src="${cached}" data-hydrated="1"` : ''} />
      </div>
      <span class="pp-stamp-name">${label}</span>
      <span class="pp-stamp-count">${countText}</span>
      ${done ? `<div class="pp-stamp-seal-overlay">${uiArtIcon('red_starfish_stamp', 64)}</div>` : ''}
    </div>
  `;
}

function renderRewardPostageHtml({ kind, toolId = '', coins = 0 }) {
  if (kind === 'tool') {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId);
    if (!t) return '';
    const thumb = getTool3DThumb(toolId);
    const glbKey = TOOL_GLB_KEYS[toolId] || '';
    const cached = !thumb && glbKey ? getGLBSnapshotDataURL(glbKey, null) : null;
    const shortName = t.name.replace(/^소라\s+|^산호\s+|^조개\s+|^바다\s+|^꾸미기\s+|^진주\s+/, '');
    return `
      <div class="pp-postage-box tool-reward" title="${t.name}">
        <span class="pp-postage-ribbon">선물</span>
        <div class="pp-postage-pic ${cached ? 'has-3d' : ''}">
          ${thumb
            ? `<img src="${thumb}" alt="${t.name}" />`
            : glbKey
              ? `<div class="pp-stamp-svg-fallback">${uiArtIcon(getToolArtName(toolId), 28)}</div><img class="pp-3d-card-img pp-postage-3d-cv ${cached ? '' : 'hidden'}" alt="" data-glb-key="${glbKey}" ${cached ? `src="${cached}" data-hydrated="1"` : ''} />`
              : uiArtIcon(getToolArtName(toolId), 28)
          }
        </div>
        <span class="pp-postage-cap">${shortName}</span>
      </div>
    `;
  }
  return `
    <div class="pp-postage-box coin-reward" title="진주 금화 +${coins.toLocaleString()}">
      <span class="pp-postage-ribbon">보상</span>
      <div class="pp-postage-pic">${uiArtIcon('pearl_coin', 28)}</div>
      <span class="pp-postage-cap">+${coins.toLocaleString()}</span>
    </div>
  `;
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
    openDressupStudio,
    toggleBuilderMode,
    resetToNewGame,
    onEatFoodItem,
    onOpenCooking,
    onOpenMapDecorator
  } = ctx;

  let activeDiaryTab = 'todo';

  function setModalTitleWithArt(titleEl, artName, text) {
    titleEl.innerHTML = `<span class="pp-modal-head-title-wrap">${uiArtIcon(artName, 24)}<span>${text}</span></span>`;
  }

  function getMatMeta(id) {
    const cm = CRAFT_MATERIALS.find((m) => m.id === id);
    if (cm) {
      const expMult = cm.isRefined ? 1.45 : 0.9;
      return {
        id: cm.id,
        name: cm.name,
        artIcon: cm.artIcon || 'pearl_clam',
        glbKey: cm.glbKey || 'item_coral_branch',
        dna: cm.dna || 'sea',
        dnaPts: cm.dnaPts || 12,
        exp: Math.max(12, Math.round((cm.dnaPts || 12) * expMult)),
        sellPrice: cm.basePrice || 8,
        hex: cm.hex || '#38A395',
        bgHex: cm.bgHex || '#FBF7EE',
        isRawOnly: Boolean(cm.isRawOnly),
        isRefined: Boolean(cm.isRefined),
        feedCat: cm.feedCat || null
      };
    }
    if (EXTRA_ITEM_SPECS[id]) {
      return { id, ...EXTRA_ITEM_SPECS[id] };
    }
    return { id, name: id, artIcon: 'golden_starfish', glbKey: 'item_sun_amber', dna: 'sea', dnaPts: 12, exp: 16, sellPrice: 10, hex: '#48CAE4', bgHex: '#FBF7EE', feedCat: null };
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
    return `아직 재료가 모자라요 (${missing.join(', ')})`;
  }

  function renderMatChipsHtml(req = {}) {
    const entries = Object.entries(req);
    if (!entries.length) return '';
    return `<div class="pp-mini-ing-row">` + entries.map(([k, need]) => {
      const cur = state.devMode ? 99 : (state.inventory[k] || 0);
      const ok = state.devMode || cur >= need;
      const meta = getMatMeta(k);
      return `<span class="pp-jumbo-ing ${ok ? 'ok' : 'lack'}">${uiArtIcon(meta.artIcon, 13)}<span>${meta.name} ${Math.min(cur, 99)}/${need}</span></span>`;
    }).join('') + `</div>`;
  }

  function renderMiniPictureReqRow(req = {}) {
    const entries = Object.entries(req);
    if (!entries.length) return '';
    return `<div class="pp-favor-req-slots">` + entries.map(([k, need]) => {
      const cur = state.devMode ? 99 : (state.inventory[k] || 0);
      const ok = state.devMode || cur >= need;
      const meta = getMatMeta(k);
      return renderVisualStampSlotHtml({
        label: meta.name,
        countText: `${Math.min(cur, need)} / ${need}`,
        glbKey: meta.glbKey,
        artIcon: meta.artIcon,
        done: ok,
        tintHex: meta.hex
      });
    }).join('') + `</div>`;
  }

  function grantNatureExp(pts = 10, toastMsg = '') {
    state.natureExp = (state.natureExp || 0) + pts;
    const nextLv = Math.min(30, 1 + Math.floor(Math.sqrt((state.natureExp || 0) / 48)));
    if (nextLv > (state.playerLevel || 1)) {
      state.playerLevel = nextLv;
      showToast(`바다 마을 Lv.${nextLv} 달성! ${toastMsg}`);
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
      showToast('배낭 속 맑은 생명수로 소라 물뿌리개를 가득 채웠어요!');
      return true;
    }
    showToast('맑은 생명수가 필요해요! 바닷물과 모래, 산호 가지를 거름대에 넣어 보세요.');
    return false;
  }

  function useOxygenRefillPotion() {
    if (state.devMode) {
      state.oxygenPct = 100;
      updateHUD();
      showToast('시원한 숨결이 가득 차올랐어요!');
      return true;
    }
    if ((state.inventory.oxygen_refill_potion || 0) <= 0) {
      showToast('배낭에 숨결 방울 물약이 없어요! 포포의 조개상점에서 구할 수 있어요.');
      return false;
    }
    state.inventory.oxygen_refill_potion--;
    state.oxygenPct = Math.min(100, (state.oxygenPct ?? 100) + 55);
    updateHUD();
    saveState();
    showToast(`숨결 방울 물약을 마셔서 숨결이 ${Math.round(state.oxygenPct)}%로 돌아왔어요!`);
    return true;
  }

  function getCompletedPopoOrderCount() {
    return (state.completedStarOrders || []).filter((id) => id.startsWith('popo_order_')).length;
  }

  function checkOxygenBlueprintEligible(tierNum = 1) {
    const cfg = OXYGEN_MASK_TIERS.find((t) => t.tier === tierNum);
    if (!cfg) return { ok: false, reason: '알 수 없는 도구예요.' };
    if (state.devMode) return { ok: true, cfg };

    const wtLv = state.worldTree?.level || 0;
    if (wtLv < cfg.reqWorldTreeLevel) {
      return { ok: false, reason: `산호 세계수가 ${cfg.reqWorldTreeLevel}단계까지 자라야 해요! (지금 ${wtLv}단계)` };
    }
    for (const mid of (cfg.reqMissionIds || [])) {
      const m = PLANET_MISSIONS.find((x) => x.id === mid);
      if (m && !m.check(state)) {
        return { ok: false, reason: `먼저 수첩의 「${m.title}」 이야기를 마쳐 주세요!` };
      }
    }
    const popoDone = getCompletedPopoOrderCount();
    if (popoDone < (cfg.reqPopoStarOrders || 0)) {
      return { ok: false, reason: `해달 포포의 부탁 세 가지를 먼저 들어주세요! (${popoDone}/${cfg.reqPopoStarOrders})` };
    }
    return { ok: true, cfg };
  }

  function purchaseOxygenBlueprint(tierNum = 1) {
    if ((state.oxygenMaskTier || 0) >= tierNum || (state.inventory.blueprint_oxygen_mk1 || 0) >= 1) {
      showToast('이미 산소마스크 그림표를 가지고 있어요! 재료를 모아 만들어 보세요.');
      return true;
    }
    const elig = checkOxygenBlueprintEligible(tierNum);
    if (!elig.ok) {
      showToast(elig.reason);
      return false;
    }
    const cfg = elig.cfg;
    if (!state.devMode && state.coins < cfg.blueprintPriceCoins) {
      showToast(`진주 금화가 조금 모자라요! (${cfg.blueprintPriceCoins.toLocaleString()} G 필요)`);
      return false;
    }
    if (!state.devMode) {
      state.coins -= cfg.blueprintPriceCoins;
    }
    addInv('blueprint_oxygen_mk1', 1);
    updateHUD();
    saveState();
    showToast('산소마스크 그림표를 받았어요! 이제 맑은 생명수와 나무판, 고운 진주알로 만들어 보세요!');
    return true;
  }

  function checkOxygenTierRequirements(tierNum = 1) {
    const cfg = OXYGEN_MASK_TIERS.find((t) => t.tier === tierNum);
    if (!cfg) return { ok: false, reason: '알 수 없는 도구예요.' };
    if (state.devMode) return { ok: true, cfg };

    if ((state.oxygenMaskTier || 0) >= tierNum) {
      return { ok: false, alreadyOwned: true, reason: '이미 멋지게 착용하고 있어요!' };
    }
    if (tierNum === 2 && (state.oxygenMaskTier || 0) < 1) {
      return { ok: false, reason: '먼저 방울 산소마스크부터 만들어 주세요!' };
    }

    const elig = checkOxygenBlueprintEligible(tierNum);
    if (!elig.ok) return elig;

    if (tierNum === 1) {
      const hasBp = (state.inventory.blueprint_oxygen_mk1 || 0) >= 1;
      if (!hasBp && state.coins < cfg.blueprintPriceCoins) {
        return { ok: false, reason: `포포 상점에서 그림표를 살 금화(${cfg.blueprintPriceCoins.toLocaleString()} G)가 필요해요!` };
      }
    } else if (state.coins < cfg.blueprintPriceCoins) {
      return { ok: false, reason: `진주 금화가 조금 모자라요! (${cfg.blueprintPriceCoins.toLocaleString()} G 필요)` };
    }

    if (!hasMaterials(cfg.craftMaterials)) {
      return { ok: false, reason: formatMissingToast(cfg.craftMaterials) };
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

  function executeUniqueAlchemyCraft(recipeId) {
    if (state.visitingVillageId) return false;
    const rc = UNIQUE_ALCHEMY_RECIPES.find((r) => r.id === recipeId);
    if (!rc) return false;

    state.craftedUniques = Array.isArray(state.craftedUniques) ? state.craftedUniques : [];
    if (state.craftedUniques.includes(rc.uniqueId) && !rc.grantsFurnitureId) {
      showToast(`「${rc.name}」 보물은 이미 완성되어 마을에 반짝이고 있어요!`);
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
    grantNatureExp(140, `전설 보물 「${rc.name}」 완성!`);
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
    grantNatureExp(32, `「${recipe.name}」 정성껏 완성!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return true;
  }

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
      showToast('먼저 바닷물과 모래, 산호 가지를 모아 진주 샘물 거름대에서 맑은 생명수를 만들어 주세요!');
      return false;
    }

    wt.level = 1;
    wt.exp = 20;
    wt.dna.sea += 16;
    wt.dna.forest += 8;

    spawnWorldTreeNutrientParticles?.('#48CAE4');
    rebuildWorld();
    grantNatureExp(36, '아기 산호 씨앗을 심었어요! 소라 물뿌리개로 시원한 물을 주세요.');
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
      grantNatureExp(65, `산호 세계수가 「${prof.customTitle}」 모습으로 쑥 자랐어요!`);
    } else {
      const nextStg = WISH_SEED_STAGES.find((s) => s.level === wt.level + 1);
      const hint = nextStg && wt.exp >= nextStg.reqExp && !meetsStageComposite(wt, nextStg)
        ? ' (텃밭 선물과 나무판, 바다 물고기도 함께 나누어 주세요!)'
        : '';
      grantNatureExp(18, `맑은 생명수를 듬뿍 주었어요! (남은 물 ${state.wateringCanCharges}/5)${hint}`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  function feedNutrientToWishTree(itemId, qty = 1) {
    if (state.visitingVillageId) return false;
    const wt = ensureWorldTreeState();
    if (wt.level <= 0) {
      showToast('먼저 가운데 산호터에 씨앗을 심어 주세요!');
      return false;
    }
    const meta = getMatMeta(itemId);
    if (meta.isRawOnly && !state.devMode) {
      showToast(`「${meta.name}」 재료는 공방에서 다듬은 뒤 세계수에게 선물해 주세요!`);
      return false;
    }
    const have = state.inventory[itemId] || 0;
    if (have < qty && !state.devMode) {
      showToast('배낭에 가진 수량이 모자라요!');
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
      grantNatureExp(75, `산호 세계수가 활짝 피어나 「${prof.customTitle}」 모습이 되었어요!`);
    } else {
      grantNatureExp(22, `세계수에게 「${meta.name}」 선물을 건넸어요!`);
    }
    checkAndTriggerQuestUnlocks();
    saveState();
    return true;
  }

  const SHIPPABLE_IDS = [
    'golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin',
    'fruit_golden_mango', 'fruit_ruby_apple', 'fruit_coral_peach',
    'sea_kelp_stew', 'food_seaweed_onigiri', 'food_fruit_cream_tart', 'food_golden_seafood_porridge',
    'fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown', 'fish_blue_tang', 'fish_ruby_seahorse', 'fish_abyss_lantern', 'fish_golden_tang', 'fish_crystal_jelly',
    'fish_abyssal_coelacanth', 'fish_neon_oarfish', 'chest_ancient_gold',
    'herb_berry', 'acorn', 'clover'
  ];

  function shipHarvestItems() {
    if (state.visitingVillageId) return { soldCount: 0, totalGold: 0 };
    let soldCount = 0;
    let totalGold = 0;
    const summary = [];
    const multObj = (typeof window !== 'undefined' && window.__aquariaHyper?.computeTotalMultiplier?.()) || { totalMult: 1.0, cropMult: 1.0 };

    for (const id of SHIPPABLE_IDS) {
      const qty = state.inventory[id] || 0;
      if (qty > 0) {
        const meta = getMatMeta(id);
        const isCropOrFruit = /rice|carrot|berry|pumpkin|fruit_|food_/i.test(id);
        const effMult = multObj.totalMult * (isCropOrFruit && multObj.cropMult > 1 ? 1.15 : 1.0);
        const earn = Math.round(meta.sellPrice * qty * effMult);
        state.inventory[id] = 0;
        soldCount += qty;
        totalGold += earn;
        summary.push(`${meta.name}×${qty}`);
      }
    }

    if (soldCount === 0) {
      showToast('보낼 해초나 물고기, 열매가 아직 없어요! (다른 재료는 해저 배낭에서 팔 수 있어요)');
      return { soldCount: 0, totalGold: 0 };
    }

    state.coins += totalGold;
    state.gatherStats.shipped = (state.gatherStats.shipped || 0) + soldCount;
    const multTag = multObj.totalMult > 1.01 ? ` [시너지 ×${multObj.totalMult}배!]` : '';
    grantNatureExp(34, `조개 배송함 발송!${multTag} ${summary.slice(0, 2).join(', ')} (+${totalGold.toLocaleString()} G)`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return { soldCount, totalGold };
  }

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
    } else if (appKey === 'mobile_qr') {
      renderMobileQrModal(titleEl, bodyEl);
    }
    openModal('pp-modal-subapp');
  }

  function renderPopoSeaShopModal(titleEl, bodyEl) {
    setModalTitleWithArt(titleEl, 'popo_otter', '포포의 조개상점');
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
        badgeTxt = owned ? '소장 완료' : `${item.price.toLocaleString()} G`;
      } else if (item.kind === 'oxygen_gear') {
        owned = (state.oxygenMaskTier || 0) >= item.tier;
        const cfg = OXYGEN_MASK_TIERS.find((t) => t.tier === item.tier);
        const chk = checkOxygenTierRequirements(item.tier);
        ready = chk.ok;
        badgeTxt = owned ? '착용 중' : (item.tier === 1 && hasBp1 ? '만들기' : `${item.price.toLocaleString()} G`);
        if (!owned && cfg?.craftMaterials) {
          extraChips = renderMatChipsHtml(cfg.craftMaterials);
        }
      } else if (item.kind === 'cosmetic') {
        owned = (state.ownedCosmetics || []).includes(item.accId);
        badgeTxt = owned ? '보유 중' : `${item.price.toLocaleString()} G`;
      }

      return `
        <button type="button" class="pp-jumbo-card ${owned ? 'ready' : (ready ? 'ready' : 'locked-card')}" data-buy-shop="${item.id}">
          <span class="pp-washi-tape"></span>
          <span class="pp-jumbo-qty">${uiArtIcon('pearl_coin', 14)}<span>${badgeTxt}</span></span>
          ${render3DPreviewSlotHtml(item.glbKey, '', item.kind === 'cosmetic' ? 'wardrobe_dress' : 'oxygen_mask')}
          <div class="pp-jumbo-name">${item.name}</div>
          <span class="pp-jumbo-subtag">${item.badge}</span>
          ${extraChips}
          ${owned ? `<div class="pp-card-owned-stamp">${uiArtIcon('red_starfish_stamp', 56)}</div>` : ''}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="pp-o2-stamp-board compact">
        <div class="pp-o2-board-left">
          <div class="pp-o2-board-3d">
            <div class="pp-stamp-svg-fallback">${uiArtIcon('popo_otter', 42)}</div>
            <img class="pp-3d-card-img pp-stamp-3d-cv hidden" alt="" data-glb-key="npc_popo_otter" />
          </div>
          <div class="pp-o2-board-copy">
            <strong>내 금화 주머니 · ${Math.floor(state.coins).toLocaleString()} G</strong>
            <span>포포의 부탁 조개도장 세 개를 모으면 산소마스크 그림표가 열려요!</span>
          </div>
        </div>
        <div class="pp-o2-board-clams">
          ${[1, 2, 3].map((n) => renderClamStampSlotSvg(popoDone >= n, 38)).join('')}
          <button type="button" class="pp-btn pp-btn-butter" id="pp-shop-goto-orders">${uiArtIcon('love_letter', 17)}<span>부탁 보러가기</span></button>
        </div>
      </div>
      <div class="pp-jumbo-grid">${cardsHtml}</div>
    `;

    bodyEl.querySelector('#pp-shop-goto-orders')?.addEventListener('click', () => {
      activeDiaryTab = 'favors';
      renderMissionsModal(titleEl, bodyEl);
    });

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
          showToast(`진주 금화가 조금 모자라요! (${it.price.toLocaleString()} G 필요)`);
          return;
        }

        if (it.kind === 'item') {
          if (!state.devMode) state.coins -= it.price;
          addInv(it.itemId, it.qty || 1);
          showToast(`「${it.name}」 한 병을 배낭에 챙겼어요!`);
        } else if (it.kind === 'cosmetic') {
          state.ownedCosmetics = Array.isArray(state.ownedCosmetics) ? state.ownedCosmetics : [];
          if (!state.ownedCosmetics.includes(it.accId) && !state.devMode) {
            state.coins -= it.price;
            state.ownedCosmetics.push(it.accId);
          }
          state.avatar.parts.acc = it.accId;
          refreshAvatarVisuals?.();
          showToast(`「${it.name}」 새 옷장을 바로 입어 보았어요!`);
        } else if (it.kind === 'furniture') {
          if (!state.devMode) state.coins -= it.price;
          state.selectedCatalogId = it.furnId;
          showToast(`「${it.name}」 가구를 꾸미기 수첩에 담았어요!`);
        }

        updateHUD();
        saveState();
        renderPopoSeaShopModal(titleEl, bodyEl);
      });
    });
  }

  function renderUniqueAlchemyModal(titleEl, bodyEl) {
    setModalTitleWithArt(titleEl, 'alchemy_pot', '진주 보석 공방');

    const navTabsHtml = `
      <div class="pp-diary-tab-bar">
        <div class="pp-diary-tabs">
          <button type="button" class="pp-diary-tab active" data-alchemy-tab="unique">${uiArtIcon('golden_starfish', 18)}<span>전설 보물</span></button>
          <button type="button" class="pp-diary-tab" data-switch-station="workbench">${uiArtIcon('deco_hammer', 18)}<span>나무와 진주</span></button>
          <button type="button" class="pp-diary-tab" data-switch-station="purifier">${uiArtIcon('life_water', 18)}<span>샘물 거름대</span></button>
          <button type="button" class="pp-diary-tab" data-switch-station="compost">${uiArtIcon('flower_potion', 18)}<span>부엌 가마솥</span></button>
        </div>
        <div class="pp-diary-actions">
          <button type="button" class="pp-btn pp-btn-butter" data-warp-exp="sky_island">${uiArtIcon('island_globe', 17)}<span>햇살섬 나들이</span></button>
          <button type="button" class="pp-btn pp-btn-sage" data-warp-exp="abyss_trench">${uiArtIcon('oxygen_mask', 17)}<span>깊은 바다로</span></button>
          ${state.currentZone !== 'planet' ? `<button type="button" class="pp-btn" data-warp-exp="planet">${uiArtIcon('pearl_clam', 17)}<span>마을로 돌아가기</span></button>` : ''}
        </div>
      </div>
    `;

    const uniqueCardsHtml = UNIQUE_ALCHEMY_RECIPES.map((rc) => {
      const crafted = (state.craftedUniques || []).includes(rc.uniqueId);
      const ok = hasMaterials(rc.inputs);
      return `
        <button type="button" class="pp-jumbo-card ${crafted || ok ? 'ready' : 'locked-card'}" data-craft-unique="${rc.id}">
          <span class="pp-washi-tape"></span>
          <span class="pp-jumbo-qty">${crafted ? '완성됨' : '보물 빚기'}</span>
          ${render3DPreviewSlotHtml(rc.glbKey, rc.accentHex, 'golden_starfish')}
          <div class="pp-jumbo-name">${rc.name}</div>
          <span class="pp-jumbo-subtag">${rc.badge}</span>
          ${renderMatChipsHtml(rc.inputs)}
          ${crafted ? `<div class="pp-card-owned-stamp">${uiArtIcon('red_starfish_stamp', 56)}</div>` : ''}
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

    setModalTitleWithArt(titleEl, stMeta.artIcon || 'alchemy_pot', stMeta.shortTitle);

    const stationTabsHtml = `
      <div class="pp-diary-tab-bar">
        <div class="pp-diary-tabs">
          <button type="button" class="pp-diary-tab" id="pp-goto-unique-tab">${uiArtIcon('golden_starfish', 18)}<span>전설 보물</span></button>
          ${REFINERY_STATIONS.map((s) => `
            <button type="button" class="pp-diary-tab ${s.id === stMeta.id ? 'active' : ''}" data-switch-station="${s.id}">
              ${uiArtIcon(s.artIcon || 'alchemy_pot', 18)}<span>${s.shortTitle}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const cardsHtml = recipes.map((rc) => {
      const outMeta = getMatMeta(rc.outputId);
      const chk = checkSpecialRecipeReady(rc);
      const ownedOut = state.devMode ? 99 : (state.inventory[rc.outputId] || 0);

      const reqBadges = rc.altFishAny
        ? `<div class="pp-mini-ing-row">
            <span class="pp-jumbo-ing ${['golden_rice','honey_carrot','star_berry','honey_pumpkin'].some((k)=>(state.inventory[k]||0)>=1)||state.devMode ? 'ok' : 'lack'}">${uiArtIcon('golden_kelp', 13)}<span>텃밭 해초 1</span></span>
            <span class="pp-jumbo-ing ${['fish_cloud_carp','fish_star_koi','fish_udon_puffer','fish_coral_clown','fish_abyss_lantern'].some((k)=>(state.inventory[k]||0)>=1)||state.devMode ? 'ok' : 'lack'}">${uiArtIcon('sea_fish', 13)}<span>바다 물고기 1</span></span>
            <span class="pp-jumbo-ing ${(state.inventory.seaweed||0)>=1||state.devMode ? 'ok' : 'lack'}">${uiArtIcon('sprout_leaf', 13)}<span>푸른 해조 1</span></span>
           </div>`
        : renderMatChipsHtml(rc.inputs);

      return `
        <button type="button" class="pp-jumbo-card ${chk.ok ? 'ready' : 'locked-card'}" data-craft-recipe="${rc.id}">
          <span class="pp-washi-tape"></span>
          <span class="pp-jumbo-qty">보유 ${ownedOut}</span>
          ${render3DPreviewSlotHtml(rc.glbKey || outMeta.glbKey, rc.accentHex, outMeta.artIcon)}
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

    setModalTitleWithArt(titleEl, 'coral_tree', prof.customTitle);

    const dnaPillsHtml = Object.values(WORLD_TREE_DNA_SPECS).map((sp) => {
      const ratioPct = Math.round((prof.ratios[sp.id] || 0) * 100);
      return `
        <div class="pp-pearl-chip">
          <span>${sp.name}</span>
          <strong style="color:#B06D3B;">${ratioPct}%</strong>
        </div>
      `;
    }).join('');

    if (state.visitingVillageId) {
      bodyEl.innerHTML = `<div class="pp-pearl-tab-row">${dnaPillsHtml}</div>`;
      return;
    }

    const comp = activeWt.composite || { water: activeWt.waterCount || 0, crop: 0, plank_gem: 0, fish: 0 };
    const reqC = nextStage?.reqComposite || null;
    let compositeStampsHtml = '';
    if (prof.level === 0) {
      const hasWaterReady = state.devMode || (state.craftStats?.purifiedWater || 0) >= 1 || (state.wateringCanCharges || 0) > 0 || (state.inventory.pure_water || 0) > 0;
      compositeStampsHtml = `
        <div class="pp-quest-stamps-row" style="margin:10px 0 8px;">
          ${renderVisualStampSlotHtml({ label: '맑은 생명수', countText: `${hasWaterReady ? 1 : 0} / 1`, glbKey: 'pearl_purifier', artIcon: 'life_water', done: hasWaterReady })}
          ${renderVisualStampSlotHtml({ label: '산호 씨앗', countText: '0 / 1', glbKey: 'coral_world_tree', artIcon: 'coral_seed', done: false })}
        </div>
      `;
    } else if (reqC) {
      const slots = [];
      if (reqC.water > 0) slots.push(renderVisualStampSlotHtml({ label: '맑은 생명수', countText: `${Math.min(comp.water || 0, reqC.water)} / ${reqC.water}`, glbKey: 'tool_watering_can', artIcon: 'life_water', done: (comp.water || 0) >= reqC.water }));
      if (reqC.crop > 0) slots.push(renderVisualStampSlotHtml({ label: '텃밭 먹거리', countText: `${Math.min(comp.crop || 0, reqC.crop)} / ${reqC.crop}`, glbKey: 'crop', artIcon: 'golden_kelp', done: (comp.crop || 0) >= reqC.crop }));
      if (reqC.plank_gem > 0) slots.push(renderVisualStampSlotHtml({ label: '나무와 보석', countText: `${Math.min(comp.plank_gem || 0, reqC.plank_gem)} / ${reqC.plank_gem}`, glbKey: 'station_workbench', artIcon: 'coral_plank', done: (comp.plank_gem || 0) >= reqC.plank_gem }));
      if (reqC.fish > 0) slots.push(renderVisualStampSlotHtml({ label: '바다 물고기', countText: `${Math.min(comp.fish || 0, reqC.fish)} / ${reqC.fish}`, glbKey: 'fish', artIcon: 'sea_fish', done: (comp.fish || 0) >= reqC.fish }));
      if (slots.length > 0) {
        compositeStampsHtml = `<div class="pp-quest-stamps-row" style="margin:10px 0 8px;">${slots.join('')}</div>`;
      }
    }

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
        const catTag = meta.feedCat === 'water' ? '맑은 생명수' : meta.feedCat === 'crop' ? '텃밭 선물' : meta.feedCat === 'plank_gem' ? '나무와 보석' : '바다 물고기';
        return `
          <button type="button" class="pp-jumbo-card ${qty > 0 ? 'ready' : 'locked-card'}" data-feed-item="${id}">
            <span class="pp-washi-tape"></span>
            <span class="pp-jumbo-qty">×${qty}</span>
            ${render3DPreviewSlotHtml(meta.glbKey, meta.hex, meta.artIcon)}
            <div class="pp-jumbo-name">${meta.name}</div>
            <span class="pp-jumbo-subtag">${catTag} · +${meta.exp}</span>
          </button>
        `;
      }).join('');

    bodyEl.innerHTML = `
      <div class="pp-wt-summary-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <span class="pp-lv-pill">${prof.level}단계 / 5단계</span>
          <span style="font-size:13px;font-weight:700;color:#7A5C43;">자라난 마음 ${prof.exp}${nextStage ? ` / ${nextStage.reqExp}` : ' 가득!'} · 물뿌리개 ${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5</span>
        </div>
        <div class="pp-warm-prog-bar">
          <div class="pp-warm-prog-fill" style="width:${pct}%;"></div>
        </div>
        ${compositeStampsHtml}
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:6px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">${dnaPillsHtml}</div>
          ${prof.level === 0 ? `
            <button type="button" id="pp-wt-btn-plant" class="pp-btn pp-btn-sage">${uiArtIcon('coral_seed', 18)}<span>산호 씨앗 심기</span></button>
          ` : `
            <button type="button" id="pp-wt-btn-water" class="pp-btn pp-btn-sage">${uiArtIcon('shell_can', 18)}<span>생명수 물주기 (${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5)</span></button>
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
    setModalTitleWithArt(titleEl, 'island_globe', '이웃 산호섬 나들이');
    bodyEl.innerHTML = `
      ${state.visitingVillageId ? `
        <div class="pp-pearl-tab-row" style="justify-content:flex-end;">
          <button type="button" id="pp-btn-return-home-modal" class="pp-btn pp-btn-sage">${uiArtIcon('pearl_clam', 17)}<span>우리 마을로 돌아가기</span></button>
        </div>
      ` : ''}
      <div class="pp-jumbo-grid">
        ${NEIGHBOR_VILLAGES.map((vil) => {
          const isCur = state.visitingVillageId === vil.id;
          return `
            <button type="button" class="pp-jumbo-card ${isCur ? 'ready' : ''}" data-warp-vil="${vil.id}">
              <span class="pp-washi-tape"></span>
              <span class="pp-jumbo-qty">따스함 ${vil.likes}</span>
              ${render3DPreviewSlotHtml('coral_world_tree', vil.waterHex, 'coral_tree')}
              <div class="pp-jumbo-name">${vil.villageName}</div>
              <span class="pp-jumbo-subtag">${isCur ? '머무는 중' : `${vil.ownerName}네 놀러가기`}</span>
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
    setModalTitleWithArt(titleEl, 'book_pedia', `바다 그림도감 (${state.discoveredIds.length}/${OMNI_GALLERY_CATALOG.length})`);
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
              <span class="pp-washi-tape"></span>
              <span class="pp-jumbo-qty">${it.group}</span>
              <div style="filter:${found ? 'none' : 'grayscale(1) opacity(0.32)'};">
                ${render3DPreviewSlotHtml(it.glbKey || meta.glbKey, meta.hex, meta.artIcon)}
              </div>
              <div class="pp-jumbo-name">${found ? it.name : '아직 못 만났어요'}</div>
              ${found ? `<div class="pp-card-owned-stamp">${uiArtIcon('red_starfish_stamp', 52)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderBagModal(titleEl, bodyEl) {
    setModalTitleWithArt(titleEl, 'backpack', '가방 · 생활 허브');
    const entries = Object.entries(state.inventory || {}).filter(([, q]) => q > 0);
    const o2Cnt = state.devMode ? 99 : (state.inventory.oxygen_refill_potion || 0);

    bodyEl.innerHTML = `
      <div class="pp-hub-top-tabs" role="tablist" aria-label="가방 생활 허브 탭">
        <button type="button" class="pp-hub-tab active" data-hub-tab="bag" role="tab" aria-selected="true">
          ${uiArtIcon('backpack', 18)}<span>소지품 (배낭)</span>
        </button>
        <button type="button" class="pp-hub-tab" data-hub-tab="wardrobe" role="tab" aria-selected="false">
          ${uiArtIcon('wardrobe_dress', 18)}<span>옷장 (코디)</span>
        </button>
        <button type="button" class="pp-hub-tab" data-hub-tab="decor" role="tab" aria-selected="false">
          ${uiArtIcon('deco_hammer', 18)}<span>꾸미기 (해저 배치)</span>
        </button>
      </div>
      <div class="pp-pearl-tab-row">
        <button type="button" class="pp-btn pp-btn-sage" id="pp-bag-open-cooking">${render3DUIIcon('cooking', 18)}<span>보양 요리하기</span></button>
        <button type="button" class="pp-btn pp-btn-sage" id="pp-bag-use-o2">${uiArtIcon('life_water', 17)}<span>숨결 방울 물약 마시기 (×${o2Cnt})</span></button>
        ${RARE_MINERAL_EDITIONS.map((ed) => {
          const cnt = state.devMode ? 99 : (state.inventory[ed.mineralId] || 0);
          return `
            <button type="button" class="pp-btn pp-btn-butter" data-bag-infuse="${ed.mineralId}">
              ${uiArtIcon('pearl_clam', 16)}<span>${ed.editionName} (×${cnt})</span>
            </button>
          `;
        }).join('')}
      </div>
      ${entries.length === 0 ? `
        <div class="pp-empty-diary-card">
          ${uiArtIcon('pearl_clam', 48)}
          <strong>배낭이 아직 비어 있어요</strong>
          <span>바닷가의 무지개 조개나 산호 나무 열매를 주워 차곡차곡 담아 보세요!</span>
        </div>
      ` : `
        <div class="pp-jumbo-grid">
          ${entries.map(([id, qty]) => {
            const meta = getMatMeta(id);
            const isBp = id === 'blueprint_oxygen_mk1';
            const edible = getEdibleMeta(id);
            return `
              <div class="pp-jumbo-card ready" style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                <span class="pp-washi-tape"></span>
                <span class="pp-jumbo-qty">×${qty}</span>
                ${render3DPreviewSlotHtml(meta.glbKey, meta.hex, meta.artIcon)}
                <div class="pp-jumbo-name">${meta.name}</div>
                ${edible ? `<button type="button" class="pp-bag-eat-pill" data-eat-bag-item="${id}">${render3DUIIcon(edible.glbKey || 'stamina', 16)} 냠냠 먹기 (+${edible.energyGain})</button>` : ''}
                <button type="button" class="pp-jumbo-subtag" data-sell-item="${id}" style="border:none;cursor:pointer;">${isBp ? '포포 상점에서 만들기' : `${meta.sellPrice} G 팔기`}</button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;

    bodyEl.querySelector('[data-hub-tab="wardrobe"]')?.addEventListener('click', () => {
      closeModal?.('pp-modal-subapp');
      openDressupStudio?.();
    });
    bodyEl.querySelector('[data-hub-tab="decor"]')?.addEventListener('click', () => {
      closeModal?.('pp-modal-subapp');
      if (onOpenMapDecorator) onOpenMapDecorator();
      else toggleBuilderMode?.(true);
    });
    bodyEl.querySelector('#pp-bag-open-cooking')?.addEventListener('click', () => {
      closeModal?.('pp-modal-subapp');
      onOpenCooking?.();
    });
    bodyEl.querySelectorAll('[data-eat-bag-item]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const itemId = btn.dataset.eatBagItem;
        closeModal?.('pp-modal-subapp');
        onEatFoodItem?.(itemId);
      });
    });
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
          showToast(`${meta.name} 하나를 팔아 +${meta.sellPrice} G 받았어요!`);
          renderBagModal(titleEl, bodyEl);
        }
      });
    });
  }

  // ==================== STEP 2 & STEP 3 & STEP 4: 「해저 여행 수첩」 비주얼 3D 스탬프 & 우표 보상 티켓 UI ====================
  function renderMissionsModal(titleEl, bodyEl) {
    setModalTitleWithArt(titleEl, 'pearl_clam', '해저 여행 수첩');
    state.completedStarOrders = Array.isArray(state.completedStarOrders) ? state.completedStarOrders : [];
    const popoDone = getCompletedPopoOrderCount();
    const maskOwned = (state.oxygenMaskTier || 0) >= 1;

    // 상단 산소마스크 조개 도장판 (줄글 삭제 -> 3D 산소마스크 배지 + 진주 조개 스탬프 3슬롯)
    const oxygenStampBoardHtml = `
      <div class="pp-o2-stamp-board">
        <div class="pp-o2-board-left">
          <div class="pp-o2-board-3d ${maskOwned ? 'lit' : ''}">
            <div class="pp-stamp-svg-fallback">${uiArtIcon('oxygen_mask', 44)}</div>
            <img class="pp-3d-card-img pp-stamp-3d-cv hidden" alt="" data-glb-key="gear_oxygen_mask_mk1" />
          </div>
          <div class="pp-o2-board-copy">
            <strong>${maskOwned ? '방울 산소마스크 소장 완료!' : '포포의 진주 조개 도장판'}</strong>
            <span>${maskOwned ? '이제 북쪽 물기둥을 타고 햇살섬으로 나들이 갈 수 있어요!' : '이웃의 부탁에서 포포를 도와줄 때마다 조개 진주불이 켜져요'}</span>
          </div>
        </div>
        <div class="pp-o2-board-clams" aria-label="포포 조개 도장 세 칸">
          ${[1, 2, 3].map((idx) => renderClamStampSlotSvg(popoDone >= idx || maskOwned, 44)).join('')}
        </div>
      </div>
    `;

    // 상단 수첩 탭 ([오늘 할 일] | [이웃의 부탁]) & 우측 소형 [길 찾기] 일러스트 버튼
    const diaryTabsHtml = `
      <div class="pp-diary-tab-bar">
        <div class="pp-diary-tabs">
          <button type="button" class="pp-diary-tab ${activeDiaryTab === 'todo' ? 'active' : ''}" data-diary-tab="todo">
            ${uiArtIcon('sprout_leaf', 19)}<span>오늘 할 일</span>
          </button>
          <button type="button" class="pp-diary-tab ${activeDiaryTab === 'favors' ? 'active' : ''}" data-diary-tab="favors">
            ${uiArtIcon('love_letter', 19)}<span>이웃의 부탁</span>
          </button>
        </div>
        <button type="button" class="pp-diary-findway-btn" id="pp-mission-point-nav">
          ${uiArtIcon('aqua_compass', 20)}<span>길 찾기</span>
        </button>
      </div>
    `;

    // 탭 1: [오늘 할 일] — 정사각 3D 그림 스탬프 슬롯(88×96) + 황금 우표 보상 액자(56×56)
    const todoTicketsHtml = PLANET_MISSIONS.map((m) => {
      const done = m.check(state);
      const isPinned = state.pinnedMissionId === m.id && !done;
      const steps = typeof m.getSubSteps === 'function' ? m.getSubSteps(state) : [];

      const stampSlotsHtml = steps.map((s) => renderVisualStampSlotHtml(s)).join('');
      const toolPostagesHtml = (m.unlocksTools || []).map((tid) => renderRewardPostageHtml({ kind: 'tool', toolId: tid })).join('');
      const coinPostageHtml = renderRewardPostageHtml({ kind: 'coin', coins: m.rewardCoins });

      return `
        <article class="pp-diary-ticket ${done ? 'is-complete' : ''} ${isPinned ? 'is-pinned' : ''}" data-pin-mission="${m.id}">
          <span class="pp-washi-tape"></span>
          <div class="pp-ticket-header">
            <div class="pp-ticket-title-row">
              ${uiArtIcon(done ? 'golden_starfish' : 'pearl_clam', 22)}
              <h3 class="pp-ticket-title">${m.title}</h3>
            </div>
            ${isPinned ? `<span class="pp-pin-ribbon">지금 따라가는 길</span>` : ''}
          </div>
          <div class="pp-ticket-content-row">
            <div class="pp-quest-stamps-row">
              ${stampSlotsHtml}
            </div>
            <div class="pp-ticket-rewards-col">
              ${toolPostagesHtml}
              ${coinPostageHtml}
            </div>
          </div>
        </article>
      `;
    }).join('');

    // 탭 2: [이웃의 부탁] — 3D 주민 그림 + 재료 그림 스탬프 슬롯 + 우표 보상 티켓
    const favorTicketsHtml = AQUARIA_STAR_ORDERS.map((ord) => {
      const done = state.completedStarOrders.includes(ord.id);
      const ok = hasMaterials(ord.inputs);
      return `
        <button type="button" class="pp-favor-ticket ${done ? 'is-complete' : (ok ? 'is-ready' : '')}" data-star-order="${ord.id}">
          <span class="pp-washi-tape"></span>
          <div class="pp-favor-npc-frame">
            <div class="pp-stamp-svg-fallback">${uiArtIcon(ord.artIcon || 'popo_otter', 44)}</div>
            <img class="pp-3d-card-img pp-stamp-3d-cv hidden" alt="" data-glb-key="${ord.glbKey}" />
          </div>
          <div class="pp-favor-center">
            <div class="pp-favor-who">${ord.npcName}</div>
            <div class="pp-favor-title">${ord.title}</div>
            ${renderMiniPictureReqRow(ord.inputs)}
          </div>
          <div class="pp-favor-reward-side">
            ${renderRewardPostageHtml({ kind: 'coin', coins: ord.rewardCoins })}
            <span class="pp-favor-cta-chip">${done ? '전달 완료' : (ok ? '선물 건네기' : '준비 중')}</span>
          </div>
          ${done ? `<div class="pp-card-owned-stamp">${uiArtIcon('red_starfish_stamp', 68)}</div>` : ''}
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      ${oxygenStampBoardHtml}
      ${diaryTabsHtml}
      ${activeDiaryTab === 'todo'
        ? `<div class="pp-diary-tickets-list">${todoTicketsHtml}</div>`
        : `<div class="pp-favor-tickets-list">${favorTicketsHtml}</div>`
      }
    `;

    bodyEl.querySelectorAll('[data-diary-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        activeDiaryTab = tabBtn.dataset.diaryTab || 'todo';
        renderMissionsModal(titleEl, bodyEl);
      });
    });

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
          showToast('이미 기쁘게 전해드린 부탁이에요!');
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
        grantNatureExp(ord.rewardExp, `${ord.npcName} 완료! 고마움의 선물로 +${ord.rewardCoins.toLocaleString()} G 받았어요!`);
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
              <span class="pp-washi-tape"></span>
              <span class="pp-jumbo-qty">${owned ? '완성됨' : `${st.cost.toLocaleString()} G`}</span>
              ${render3DPreviewSlotHtml('shell_house', '#48CAE4', 'pearl_clam')}
              <div class="pp-jumbo-name">${st.name}</div>
              <span class="pp-jumbo-subtag">${st.subtitle}</span>
              ${!owned ? renderMatChipsHtml(st.reqMats) : ''}
              ${owned ? `<div class="pp-card-owned-stamp">${uiArtIcon('red_starfish_stamp', 56)}</div>` : ''}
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
          showToast(`진주 금화가 조금 모자라요! (${cfg.cost.toLocaleString()} G 필요)`);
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
        showToast(`우리 집이 「${cfg.name}」 모습으로 넓어졌어요!`);
      });
    });
  }

  async function renderMobileQrModal(titleEl, bodyEl) {
    setModalTitleWithArt(titleEl, 'island_globe', '휴대폰 풀스크린 접속 & 앱 설치');
    const fallbackUrl = window.location.origin;
    bodyEl.innerHTML = `
      <div class="pp-mobile-qr-grid">
        <div class="pp-mobile-qr-card">
          <span class="pp-washi-tape"></span>
          <strong>같은 와이파이 휴대폰 즉시 접속</strong>
          <div class="pp-qr-svg-box" id="pp-lan-qr-box">QR 불러오는 중...</div>
          <code class="pp-qr-url-pill" id="pp-lan-url-txt">${fallbackUrl}</code>
          <span>휴대폰 카메라로 스캔하면 주소창 없는 가로 풀스크린으로 즐길 수 있어요!</span>
        </div>
        <div class="pp-mobile-qr-card">
          <span class="pp-washi-tape"></span>
          <strong>어디서나 접속 (GitHub 웹앱)</strong>
          <div class="pp-qr-svg-box" id="pp-gh-qr-box">QR 불러오는 중...</div>
          <code class="pp-qr-url-pill" id="pp-gh-url-txt">https://ljhcode-bit.github.io/landlord-sim/</code>
          <span>크롬·사파리 메뉴에서 「홈 화면에 추가」를 누르면 정식 앱 아이콘으로 설치돼요!</span>
        </div>
      </div>
      <div class="pp-pearl-tab-row" style="margin-top:14px;">
        <button type="button" id="pp-qr-btn-fullscreen" class="pp-btn pp-btn-sage">${uiArtIcon('aqua_compass', 18)}<span>전체화면 전환</span></button>
        <button type="button" id="pp-qr-btn-pwa" class="pp-btn pp-btn-butter">${uiArtIcon('pearl_clam', 18)}<span>홈 화면 앱으로 설치</span></button>
      </div>
    `;

    bodyEl.querySelector('#pp-qr-btn-fullscreen')?.addEventListener('click', () => {
      const el = document.documentElement;
      if (!document.fullscreenElement) {
        (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {});
        screen.orientation?.lock?.('landscape').catch?.(() => {});
      } else {
        document.exitFullscreen?.().catch?.(() => {});
      }
    });

    bodyEl.querySelector('#pp-qr-btn-pwa')?.addEventListener('click', async () => {
      const promptEv = window.__aquariaInstallPrompt;
      if (promptEv) {
        promptEv.prompt();
        await promptEv.userChoice.catch(() => {});
        window.__aquariaInstallPrompt = null;
      } else {
        showToast('휴대폰 브라우저 메뉴에서 「홈 화면에 추가」를 누르면 주소창 없는 앱으로 설치돼요!');
      }
    });

    try {
      const res = await fetch('/api/mobile-info');
      if (res.ok) {
        const info = await res.json();
        const lanBox = bodyEl.querySelector('#pp-lan-qr-box');
        const lanTxt = bodyEl.querySelector('#pp-lan-url-txt');
        const ghBox = bodyEl.querySelector('#pp-gh-qr-box');
        const ghTxt = bodyEl.querySelector('#pp-gh-url-txt');
        if (lanTxt && info.lanUrl) lanTxt.textContent = info.lanUrl;
        if (ghTxt && info.ghPagesUrl) ghTxt.textContent = info.ghPagesUrl;
        if (lanBox && info.qrSvg) lanBox.innerHTML = info.qrSvg;
        if (ghBox && info.ghQrSvg) ghBox.innerHTML = info.ghQrSvg;
      }
    } catch {
      const lanBox = bodyEl.querySelector('#pp-lan-qr-box');
      const ghBox = bodyEl.querySelector('#pp-gh-qr-box');
      if (lanBox) lanBox.textContent = '로컬 와이파이 서버에서 QR이 자동 표시됩니다';
      if (ghBox) ghBox.textContent = 'https://ljhcode-bit.github.io/landlord-sim/';
    }
  }

  function renderSettingsModal(titleEl, bodyEl) {
    setModalTitleWithArt(titleEl, 'wood_gear', '수첩 설정 & 항해 쿠폰');
    const curGender = state.avatar?.gender === 'female' ? 'female' : 'male';
    const myCode = state.socialAquaria?.myAquariumCode || 'AQUA-0000';
    bodyEl.innerHTML = `
      <div class="pp-pearl-tab-row" style="margin-bottom:12px;">
        <button type="button" id="pp-set-male" class="pp-btn ${curGender === 'male' ? 'pp-btn-sage' : ''}">${uiArtIcon('aqua_compass', 18)}<span>소년 탐험가 카이</span></button>
        <button type="button" id="pp-set-female" class="pp-btn ${curGender === 'female' ? 'pp-btn-sage' : ''}">${uiArtIcon('pearl_clam', 18)}<span>소녀 공예가 마린</span></button>
      </div>
      <div class="pp-pearl-tab-row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px;">
        <button type="button" id="pp-set-open-coupon" class="pp-btn pp-btn-butter">${uiArtIcon('love_letter', 18)}<span>교환 쿠폰 입력 (AQUA2026)</span></button>
        <button type="button" id="pp-set-open-attendance" class="pp-btn pp-btn-sage">${uiArtIcon('golden_starfish', 18)}<span>7일 항해 출석부 & 마일스톤</span></button>
        <button type="button" id="pp-set-open-bottle" class="pp-btn">${uiArtIcon('island_globe', 18)}<span>병편지 코드 (${myCode})</span></button>
      </div>
      <div class="pp-pearl-tab-row" style="margin-bottom:14px;">
        <button type="button" id="pp-set-open-qr" class="pp-btn pp-btn-butter">${uiArtIcon('island_globe', 18)}<span>모바일 QR 접속 & 앱 설치</span></button>
        <button type="button" id="pp-set-fullscreen" class="pp-btn pp-btn-sage">${uiArtIcon('aqua_compass', 18)}<span>전체화면 전환</span></button>
      </div>
      <div style="display:flex;justify-content:center;padding:8px;">
        <button type="button" id="pp-btn-hard-reset" class="pp-btn pp-btn-coral-reset">
          ${uiArtIcon('sprout_leaf', 18)}<span>처음부터 새 바다 마을 가꾸기</span>
        </button>
      </div>
    `;
    bodyEl.querySelector('#pp-set-open-coupon')?.addEventListener('click', () => {
      closeModal('pp-modal-subapp');
      window.__aquariaSocial?.openVoyageBonusModal('coupon');
    });
    bodyEl.querySelector('#pp-set-open-attendance')?.addEventListener('click', () => {
      closeModal('pp-modal-subapp');
      window.__aquariaSocial?.openVoyageBonusModal('attendance');
    });
    bodyEl.querySelector('#pp-set-open-bottle')?.addEventListener('click', () => {
      closeModal('pp-modal-subapp');
      window.__aquariaSocial?.openDriftBottleModal();
    });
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
    bodyEl.querySelector('#pp-set-open-qr')?.addEventListener('click', () => {
      renderMobileQrModal(titleEl, bodyEl);
    });
    bodyEl.querySelector('#pp-set-fullscreen')?.addEventListener('click', () => {
      const el = document.documentElement;
      if (!document.fullscreenElement) {
        (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {});
        screen.orientation?.lock?.('landscape').catch?.(() => {});
      } else {
        document.exitFullscreen?.().catch?.(() => {});
      }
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
