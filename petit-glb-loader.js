// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 48종 Meshy 리얼 3D GLB 통합 로더 · Head-Slice 1:1 산소마스크 실측 · WebGLRenderTarget 실시간 3D 카드 프리뷰 엔진
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const PLAYER_UNIT_HEIGHT = 1.8;

const protectedThreeResources = new WeakSet();

export function protectSharedThreeResource(res) {
  if (res && typeof res === 'object') {
    protectedThreeResources.add(res);
  }
  return res;
}

export function protectObject3DHierarchy(root) {
  if (!root || typeof root.traverse !== 'function') return root;
  root.traverse((n) => {
    if (n.geometry) protectSharedThreeResource(n.geometry);
    if (n.material) {
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      for (const m of mats) {
        if (m) protectSharedThreeResource(m);
      }
    }
  });
  return root;
}

export function disposeObject3DTree(root) {
  if (!root || typeof root.traverse !== 'function') return;
  root.traverse((n) => {
    if (n.geometry && !protectedThreeResources.has(n.geometry)) {
      try { n.geometry.dispose(); } catch (_) {}
    }
    if (n.material) {
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      for (const m of mats) {
        if (m && !protectedThreeResources.has(m)) {
          try { m.dispose(); } catch (_) {}
        }
      }
    }
  });
}

export const GLB_ASSET_SPECS = {
  // 기존 호환 코어 에셋
  player: {
    url: './assets/models/player.glb',
    runClipUrl: './assets/models/player_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  player_tpose: {
    url: './assets/models/player_tpose.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  coco: {
    url: './assets/models/coco.glb',
    goldenRatio: 0.92,
    fitMode: 'height',
    anchorBottom: true
  },
  house: {
    url: './assets/models/house.glb',
    goldenRatio: 4.5,
    fitMode: 'height',
    anchorBottom: true
  },
  tree: {
    url: './assets/models/tree.glb',
    goldenRatio: 3.8,
    fitMode: 'height',
    anchorBottom: true
  },
  world_tree: {
    url: './assets/models/world_tree.glb',
    goldenRatio: 5.2,
    fitMode: 'height',
    anchorBottom: true
  },
  shipping_box: {
    url: './assets/models/shipping_box.glb',
    goldenRatio: 0.9,
    fitMode: 'height',
    anchorBottom: true
  },
  crop: {
    url: './assets/models/crop.glb',
    goldenRatio: 0.52,
    fitMode: 'height',
    anchorBottom: true
  },
  fish: {
    url: './assets/models/fish.glb',
    goldenRatio: 0.45,
    fitMode: 'maxDim',
    anchorBottom: false
  },

  // ==================== STEP 2.1: 산소마스크 2종 & 전설 유니크 장비/조형물 4종 ====================
  gear_oxygen_mask_mk1: {
    url: './assets/models/unique/gear_oxygen_mask_mk1.glb',
    goldenRatio: 0.22,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  gear_abyss_helmet_mk2: {
    url: './assets/models/unique/gear_abyss_helmet_mk2.glb',
    goldenRatio: 0.30,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  item_sun_amber: {
    url: './assets/models/unique/item_sun_amber.glb',
    goldenRatio: 0.55,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  item_abyss_core: {
    url: './assets/models/unique/item_abyss_core.glb',
    goldenRatio: 0.58,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  unique_solar_fountain: {
    url: './assets/models/unique/unique_solar_fountain.glb',
    goldenRatio: 1.95,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  unique_abyss_throne: {
    url: './assets/models/unique/unique_abyss_throne.glb',
    goldenRatio: 1.85,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== STEP 2.2: 남자 / 여자 주인공 3D 캐릭터 ====================
  player_male: {
    url: './assets/models/characters/player_male.glb',
    walkClipUrl: './assets/models/characters/player_male_walk.glb',
    runClipUrl: './assets/models/characters/player_male_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  player_female: {
    url: './assets/models/characters/player_female.glb',
    walkClipUrl: './assets/models/characters/player_female_walk.glb',
    runClipUrl: './assets/models/characters/player_female_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== STEP 2.3: 심해 전용 3D NPC 4종 ====================
  npc_coco_angler: {
    url: './assets/models/npcs/npc_coco_angler.glb',
    goldenRatio: 0.94,
    fitMode: 'height',
    anchorBottom: true
  },
  npc_popo_otter: {
    url: './assets/models/npcs/npc_popo_otter.glb',
    goldenRatio: 0.96,
    fitMode: 'height',
    anchorBottom: true
  },
  npc_toto_turtle: {
    url: './assets/models/npcs/npc_toto_turtle.glb',
    goldenRatio: 0.84,
    fitMode: 'height',
    anchorBottom: true
  },
  npc_lulu_octo: {
    url: './assets/models/npcs/npc_lulu_octo.glb',
    goldenRatio: 0.80,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== STEP 2.4: 심해 건축물 · 생태계 · 수중 코스튬 ====================
  coral_world_tree: {
    url: './assets/models/buildings/coral_world_tree.glb',
    goldenRatio: 5.5,
    fitMode: 'height',
    anchorBottom: true
  },
  shell_house: {
    url: './assets/models/buildings/shell_house.glb',
    goldenRatio: 4.5,
    fitMode: 'height',
    anchorBottom: true
  },
  sea_shop: {
    url: './assets/models/buildings/sea_shop.glb',
    goldenRatio: 3.9,
    fitMode: 'height',
    anchorBottom: true
  },
  pearl_purifier: {
    url: './assets/models/buildings/pearl_purifier.glb',
    goldenRatio: 1.4,
    fitMode: 'height',
    anchorBottom: true
  },
  kelp_tree: {
    url: './assets/models/nature/kelp_tree.glb',
    goldenRatio: 3.7,
    fitMode: 'height',
    anchorBottom: true
  },
  fruit_abyss_swirl: {
    url: './assets/models/nature/fruit_abyss_swirl.glb',
    goldenRatio: 0.32,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  fruit_solar_devil: {
    url: './assets/models/nature/fruit_solar_devil.glb',
    goldenRatio: 0.34,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  item_coral_branch: {
    url: './assets/models/nature/item_coral_branch.glb',
    goldenRatio: 0.42,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  item_sea_flower: {
    url: './assets/models/nature/item_sea_flower.glb',
    goldenRatio: 0.44,
    fitMode: 'height',
    anchorBottom: true
  },
  hat_jellyfish: {
    url: './assets/models/cosmetics/hat_jellyfish.glb',
    goldenRatio: 0.36,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  hat_sprout_coral: {
    url: './assets/models/cosmetics/hat_sprout_coral.glb',
    goldenRatio: 0.32,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  cape_manta_starlight: {
    url: './assets/models/cosmetics/cape_manta_starlight.glb',
    goldenRatio: 0.62,
    fitMode: 'height',
    anchorBottom: false
  },

  // 기존 리얼 3D 도구 7종 & 코디 4종 & 설비 3종
  tool_watering_can: {
    url: './assets/models/tools/tool_watering_can.glb',
    goldenRatio: 0.46,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_axe: {
    url: './assets/models/tools/tool_axe.glb',
    goldenRatio: 0.86,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_shovel: {
    url: './assets/models/tools/tool_shovel.glb',
    goldenRatio: 0.90,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_rod: {
    url: './assets/models/tools/tool_rod.glb',
    goldenRatio: 1.08,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_pickaxe: {
    url: './assets/models/tools/tool_pickaxe.glb',
    goldenRatio: 0.88,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_hammer: {
    url: './assets/models/tools/tool_hammer.glb',
    goldenRatio: 0.82,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_seed_bag: {
    url: './assets/models/tools/tool_seed_bag.glb',
    goldenRatio: 0.38,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  hat_straw: {
    url: './assets/models/cosmetics/hat_straw.glb',
    goldenRatio: 0.36,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  hat_beret: {
    url: './assets/models/cosmetics/hat_beret.glb',
    goldenRatio: 0.28,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  hat_flower: {
    url: './assets/models/cosmetics/hat_flower.glb',
    goldenRatio: 0.31,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  bag_backpack: {
    url: './assets/models/cosmetics/bag_backpack.glb',
    goldenRatio: 0.36,
    fitMode: 'height',
    anchorBottom: false
  },
  station_purifier: {
    url: './assets/models/stations/station_purifier.glb',
    goldenRatio: 1.35,
    fitMode: 'height',
    anchorBottom: true
  },
  station_compost: {
    url: './assets/models/stations/station_compost.glb',
    goldenRatio: 1.25,
    fitMode: 'height',
    anchorBottom: true
  },
  station_workbench: {
    url: './assets/models/stations/station_workbench.glb',
    goldenRatio: 1.25,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== PHASE 1 & v28 KAWAII OVERHAUL: 23종 신규 리얼 Meshy 귀염뽀짝 3D .glb 100% 직결 (기본 도형 폴백 0%!) ====================
  bus_submarine_chibi: { url: './assets/models/kawaii_chars/bus_submarine_chibi.glb', goldenRatio: 2.45, fitMode: 'maxDim', anchorBottom: true },
  npc_chief_otter_mungchi: { url: './assets/models/kawaii_chars/npc_chief_otter_mungchi.glb', goldenRatio: 1.00, fitMode: 'height', anchorBottom: true },
  npc_helper_bunny_haeri: { url: './assets/models/kawaii_chars/npc_helper_bunny_haeri.glb', goldenRatio: 0.96, fitMode: 'height', anchorBottom: true },
  npc_craft_redpanda_dori: { url: './assets/models/kawaii_chars/npc_craft_redpanda_dori.glb', goldenRatio: 0.90, fitMode: 'height', anchorBottom: true },

  seed_jewel_heart: { url: './assets/models/kawaii_nature/seed_jewel_heart.glb', goldenRatio: 0.46, fitMode: 'maxDim', anchorBottom: false },
  worldtree_kawaii_s1: { url: './assets/models/kawaii_nature/worldtree_kawaii_s1.glb', goldenRatio: 0.68, fitMode: 'height', anchorBottom: true },
  worldtree_kawaii_s2: { url: './assets/models/kawaii_nature/worldtree_kawaii_s2.glb', goldenRatio: 1.50, fitMode: 'height', anchorBottom: true },
  worldtree_kawaii_s3: { url: './assets/models/kawaii_nature/worldtree_kawaii_s3.glb', goldenRatio: 2.28, fitMode: 'height', anchorBottom: true },
  worldtree_kawaii_s4: { url: './assets/models/kawaii_nature/worldtree_kawaii_s4.glb', goldenRatio: 3.06, fitMode: 'height', anchorBottom: true },
  worldtree_kawaii_s5: { url: './assets/models/kawaii_nature/worldtree_kawaii_s5.glb', goldenRatio: 3.90, fitMode: 'height', anchorBottom: true },
  tree_fruit_jelly_coral: { url: './assets/models/v43_nature/tree_layered_canopy_base.glb', goldenRatio: 2.05, fitMode: 'height', anchorBottom: true },
  farm_soil_furrow_bed_v2: { url: './assets/models/v43_subdome/farm_soil_furrow_bed_v2.glb', goldenRatio: 1.48, fitMode: 'maxDim', anchorBottom: true },

  bldg_kawaii_house: { url: './assets/models/kawaii_items/bldg_kawaii_house.glb', goldenRatio: 4.45, fitMode: 'height', anchorBottom: true },
  bldg_kawaii_shop: { url: './assets/models/kawaii_items/bldg_kawaii_shop.glb', goldenRatio: 3.95, fitMode: 'height', anchorBottom: true },
  bldg_kawaii_cafe: { url: './assets/models/kawaii_items/bldg_kawaii_cafe.glb', goldenRatio: 3.75, fitMode: 'height', anchorBottom: true },
  bldg_kawaii_airlock_gate: { url: './assets/models/kawaii_items/bldg_kawaii_airlock_gate.glb', goldenRatio: 3.55, fitMode: 'height', anchorBottom: true },
  item_star_berry: { url: './assets/models/kawaii_items/item_star_berry.glb', goldenRatio: 0.38, fitMode: 'maxDim', anchorBottom: true },
  item_rainbow_shell: { url: './assets/models/kawaii_items/item_rainbow_shell.glb', goldenRatio: 0.40, fitMode: 'maxDim', anchorBottom: true },
  item_crystal_flower: { url: './assets/models/kawaii_items/item_crystal_flower.glb', goldenRatio: 0.46, fitMode: 'height', anchorBottom: true },
  gear_chibi_oxygen_helmet: { url: './assets/models/kawaii_items/gear_chibi_oxygen_helmet.glb', goldenRatio: 0.30, fitMode: 'maxDim', anchorBottom: false },
  fish_whale_chibi: { url: './assets/models/kawaii_items/fish_whale_chibi.glb', goldenRatio: 8.20, fitMode: 'maxDim', anchorBottom: false },
  fish_manta_vivid: { url: './assets/models/kawaii_items/fish_manta_vivid.glb', goldenRatio: 3.15, fitMode: 'maxDim', anchorBottom: false },
  fish_clown_tropical: { url: './assets/models/kawaii_items/fish_clown_tropical.glb', goldenRatio: 0.56, fitMode: 'maxDim', anchorBottom: false },

  // 기존 키 -> 신규 리얼 kawaii .glb 1:1 호환 매핑 (Lv.1: 1.2m -> Lv.2: 2.7m -> Lv.3: 4.1m -> Lv.4: 5.5m -> Lv.5: 7.0m)
  tree_stage1_sprout: { url: './assets/models/kawaii_nature/worldtree_kawaii_s1.glb', goldenRatio: 0.68, fitMode: 'height', anchorBottom: true },
  tree_stage2_sapling: { url: './assets/models/kawaii_nature/worldtree_kawaii_s2.glb', goldenRatio: 1.50, fitMode: 'height', anchorBottom: true },
  tree_stage3_young_tree: { url: './assets/models/kawaii_nature/worldtree_kawaii_s3.glb', goldenRatio: 2.28, fitMode: 'height', anchorBottom: true },
  tree_stage4_blooming_tree: { url: './assets/models/kawaii_nature/worldtree_kawaii_s4.glb', goldenRatio: 3.06, fitMode: 'height', anchorBottom: true },
  tree_stage5_grand_sanctuary: { url: './assets/models/kawaii_nature/worldtree_kawaii_s5.glb', goldenRatio: 3.90, fitMode: 'height', anchorBottom: true },

  item_drift_star: { url: './assets/models/kawaii_items/item_star_berry.glb', goldenRatio: 0.44, fitMode: 'maxDim', anchorBottom: false },
  item_luka_bottle: { url: './assets/models/kawaii_nature/seed_jewel_heart.glb', goldenRatio: 0.36, fitMode: 'height', anchorBottom: true },

  gear_delivery_helmet: { url: './assets/models/kawaii_items/gear_chibi_oxygen_helmet.glb', goldenRatio: 0.24, fitMode: 'maxDim', anchorBottom: false },
  gear_delivery_backpack: { url: './assets/models/cosmetics/bag_backpack.glb', goldenRatio: 0.34, fitMode: 'height', anchorBottom: false },
  vehicle_star_boat: { url: './assets/models/kawaii_chars/bus_submarine_chibi.glb', goldenRatio: 1.65, fitMode: 'maxDim', anchorBottom: true },
  building_market_board: { url: './assets/models/stations/station_workbench.glb', goldenRatio: 1.18, fitMode: 'height', anchorBottom: true },
  prop_mannequin_stand: { url: './assets/models/cosmetics/cape_manta_starlight.glb', goldenRatio: 0.88, fitMode: 'height', anchorBottom: true },
  npc_trixie_announcer: { url: './assets/models/npcs/npc_lulu_octo.glb', goldenRatio: 0.84, fitMode: 'height', anchorBottom: true },
  npc_saphir_lynx: { url: './assets/models/npcs/npc_toto_turtle.glb', goldenRatio: 0.88, fitMode: 'height', anchorBottom: true },

  vehicle_yellow_aqua_van: { url: './assets/models/kawaii_chars/bus_submarine_chibi.glb', goldenRatio: 2.45, fitMode: 'maxDim', anchorBottom: true },
  prop_moving_boxes_set: { url: './assets/models/shipping_box.glb', goldenRatio: 1.15, fitMode: 'maxDim', anchorBottom: true },
  building_welcome_kiosk: { url: './assets/models/kawaii_items/bldg_kawaii_shop.glb', goldenRatio: 1.95, fitMode: 'height', anchorBottom: true },
  prop_glowing_aqua_seed: { url: './assets/models/kawaii_nature/seed_jewel_heart.glb', goldenRatio: 0.46, fitMode: 'maxDim', anchorBottom: false },
  npc_haeri_bunny: { url: './assets/models/kawaii_chars/npc_helper_bunny_haeri.glb', goldenRatio: 0.96, fitMode: 'height', anchorBottom: true },
  npc_mungchi_chief: { url: './assets/models/kawaii_chars/npc_chief_otter_mungchi.glb', goldenRatio: 1.00, fitMode: 'height', anchorBottom: true },
  npc_dori_squirrel: { url: './assets/models/kawaii_chars/npc_craft_redpanda_dori.glb', goldenRatio: 0.90, fitMode: 'height', anchorBottom: true },

  // ==================== v43 MASTER EXPANSION: 20종 신규 Meshy 3D .glb 에셋 (다층 과일나무·다품종 나무·꽃밭·침대/스윙체어·서브어항 유리문·빈 흙고랑·작살/버블어망) ====================
  tree_layered_canopy_base: { url: './assets/models/v43_nature/tree_layered_canopy_base.glb', goldenRatio: 2.05, fitMode: 'height', anchorBottom: true },
  tree_yellow_blossom: { url: './assets/models/v43_nature/tree_yellow_blossom.glb', goldenRatio: 2.00, fitMode: 'height', anchorBottom: true },
  tree_golden_autumn: { url: './assets/models/v43_nature/tree_golden_autumn.glb', goldenRatio: 2.05, fitMode: 'height', anchorBottom: true },
  tree_pine_cone_evergreen: { url: './assets/models/v43_nature/tree_pine_cone_evergreen.glb', goldenRatio: 2.22, fitMode: 'height', anchorBottom: true },

  fruit_golden_mango: { url: './assets/models/v43_nature/fruit_golden_mango.glb', goldenRatio: 0.34, fitMode: 'maxDim', anchorBottom: false },
  fruit_ruby_apple: { url: './assets/models/v43_nature/fruit_ruby_apple.glb', goldenRatio: 0.33, fitMode: 'maxDim', anchorBottom: false },
  fruit_coral_peach: { url: './assets/models/v43_nature/fruit_coral_peach.glb', goldenRatio: 0.34, fitMode: 'maxDim', anchorBottom: false },

  flower_sunflower_cluster: { url: './assets/models/v43_nature/flower_sunflower_cluster.glb', goldenRatio: 0.68, fitMode: 'height', anchorBottom: true },
  flower_white_daisy_patch: { url: './assets/models/v43_nature/flower_white_daisy_patch.glb', goldenRatio: 0.44, fitMode: 'height', anchorBottom: true },
  flower_orange_lily_patch: { url: './assets/models/v43_nature/flower_orange_lily_patch.glb', goldenRatio: 0.52, fitMode: 'height', anchorBottom: true },

  furn_star_rug_patch: { url: './assets/models/v43_furn/furn_star_rug_patch.glb', goldenRatio: 1.45, fitMode: 'maxDim', anchorBottom: true },
  furn_pearl_shell_bed: { url: './assets/models/v43_furn/furn_pearl_shell_bed.glb', goldenRatio: 1.32, fitMode: 'maxDim', anchorBottom: true },
  furn_green_leaf_bed: { url: './assets/models/v43_furn/furn_green_leaf_bed.glb', goldenRatio: 1.34, fitMode: 'maxDim', anchorBottom: true },
  furn_golden_canopy_bed: { url: './assets/models/v43_furn/furn_golden_canopy_bed.glb', goldenRatio: 1.56, fitMode: 'height', anchorBottom: true },
  furn_beach_sun_lounger: { url: './assets/models/v43_furn/furn_beach_sun_lounger.glb', goldenRatio: 1.25, fitMode: 'maxDim', anchorBottom: true },
  furn_rattan_egg_swing: { url: './assets/models/v43_furn/furn_rattan_egg_swing.glb', goldenRatio: 1.32, fitMode: 'height', anchorBottom: true },

  bldg_subdome_connector_door: { url: './assets/models/v43_subdome/bldg_subdome_connector_door.glb', goldenRatio: 2.15, fitMode: 'height', anchorBottom: true },
  weapon_bubble_net_gun: { url: './assets/models/v43_deepsea/weapon_bubble_net_gun.glb', goldenRatio: 0.36, fitMode: 'maxDim', anchorBottom: false },
  weapon_aqua_harpoon: { url: './assets/models/v43_deepsea/weapon_aqua_harpoon.glb', goldenRatio: 0.46, fitMode: 'maxDim', anchorBottom: false },

  // ==================== v46 STEP 1: UI 버튼 전용 3D 토이 미니어처 아이콘 .glb 에셋 팩 15종 ====================
  ui_shell_smartphone: { url: './assets/models/ui_icons/ui_shell_smartphone.glb', goldenRatio: 0.65, fitMode: 'maxDim', anchorBottom: false },
  ui_quest_clipboard: { url: './assets/models/ui_icons/ui_quest_clipboard.glb', goldenRatio: 0.68, fitMode: 'maxDim', anchorBottom: false },
  ui_pearl_coin_emblem: { url: './assets/models/ui_icons/ui_pearl_coin_emblem.glb', goldenRatio: 0.62, fitMode: 'maxDim', anchorBottom: false },
  ui_stamina_berry_bolt: { url: './assets/models/ui_icons/ui_stamina_berry_bolt.glb', goldenRatio: 0.62, fitMode: 'maxDim', anchorBottom: false },
  ui_wooden_toolbox: { url: './assets/models/ui_icons/ui_wooden_toolbox.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },
  ui_chibi_glove_hand: { url: './assets/models/ui_icons/ui_chibi_glove_hand.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },
  ui_shell_watering_can: { url: './assets/models/ui_icons/ui_shell_watering_can.glb', goldenRatio: 0.68, fitMode: 'maxDim', anchorBottom: false },
  ui_seed_pouch: { url: './assets/models/ui_icons/ui_seed_pouch.glb', goldenRatio: 0.64, fitMode: 'maxDim', anchorBottom: false },
  ui_coral_shovel_axe: { url: './assets/models/ui_icons/ui_coral_shovel_axe.glb', goldenRatio: 0.68, fitMode: 'maxDim', anchorBottom: false },
  ui_polaroid_camera_album: { url: './assets/models/ui_icons/ui_polaroid_camera_album.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },
  ui_adventurer_backpack: { url: './assets/models/ui_icons/ui_adventurer_backpack.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },
  ui_otter_treasure_chest: { url: './assets/models/ui_icons/ui_otter_treasure_chest.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },
  ui_illustrated_encyclopedia: { url: './assets/models/ui_icons/ui_illustrated_encyclopedia.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },
  ui_decorator_house_brush: { url: './assets/models/ui_icons/ui_decorator_house_brush.glb', goldenRatio: 0.68, fitMode: 'maxDim', anchorBottom: false },
  ui_compass_gear_menu: { url: './assets/models/ui_icons/ui_compass_gear_menu.glb', goldenRatio: 0.66, fitMode: 'maxDim', anchorBottom: false },

  // ==================== v48 STEP 1~7: 아쿠아 생태 수족관 · 발광 해파리 우산 · 산호 오르간 · 황금 복어 풍선 · 잠수함 티하우스 음료/악기 · 황금 해마 마차 14종 ====================
  aqua_grand_aquarium_dome: { url: './assets/models/social/aqua_grand_aquarium_dome.glb', goldenRatio: 4.85, fitMode: 'height', anchorBottom: true },
  prop_jellyfish_umbrella: { url: './assets/models/social/prop_jellyfish_umbrella.glb', goldenRatio: 0.72, fitMode: 'height', anchorBottom: false },
  stage_coral_pipe_organ: { url: './assets/models/social/stage_coral_pipe_organ.glb', goldenRatio: 3.15, fitMode: 'height', anchorBottom: true },
  table_captain_puffer_bomb: { url: './assets/models/social/table_captain_puffer_bomb.glb', goldenRatio: 1.55, fitMode: 'maxDim', anchorBottom: true },
  prop_golden_puffer_bomb: { url: './assets/models/social/prop_golden_puffer_bomb.glb', goldenRatio: 0.42, fitMode: 'maxDim', anchorBottom: false },
  prop_fashion_mannequin: { url: './assets/models/social/prop_fashion_mannequin.glb', goldenRatio: 0.96, fitMode: 'height', anchorBottom: true },
  drink_matcha_pearl_latte: { url: './assets/models/social/drink_matcha_pearl_latte.glb', goldenRatio: 0.28, fitMode: 'height', anchorBottom: true },
  drink_coral_hibiscus_ade: { url: './assets/models/social/drink_coral_hibiscus_ade.glb', goldenRatio: 0.30, fitMode: 'height', anchorBottom: true },
  drink_yuzu_clam_teapot: { url: './assets/models/social/drink_yuzu_clam_teapot.glb', goldenRatio: 0.28, fitMode: 'maxDim', anchorBottom: true },
  drink_mango_cream_parfait: { url: './assets/models/social/drink_mango_cream_parfait.glb', goldenRatio: 0.32, fitMode: 'height', anchorBottom: true },
  toy_pearl_conch_ocarina: { url: './assets/models/social/toy_pearl_conch_ocarina.glb', goldenRatio: 0.26, fitMode: 'maxDim', anchorBottom: false },
  toy_bubble_clam_tambourine: { url: './assets/models/social/toy_bubble_clam_tambourine.glb', goldenRatio: 0.28, fitMode: 'maxDim', anchorBottom: false },
  toy_baby_otter_plush: { url: './assets/models/social/toy_baby_otter_plush.glb', goldenRatio: 0.34, fitMode: 'height', anchorBottom: false },
  carriage_golden_seahorse_chest: { url: './assets/models/social/carriage_golden_seahorse_chest.glb', goldenRatio: 1.85, fitMode: 'maxDim', anchorBottom: true },

  // ==================== v58 STEP 6: 3시즌 메인 스토리 캠페인 캐릭터 & 소품 .glb 8종 ====================
  npc_shark_tycoon_kang: { url: './assets/models/story_saga/npc_shark_tycoon_kang.glb', goldenRatio: 1.12, fitMode: 'height', anchorBottom: true },
  npc_shark_apron_kang: { url: './assets/models/story_saga/npc_shark_apron_kang.glb', goldenRatio: 1.12, fitMode: 'height', anchorBottom: true },
  npc_beluga_queen_bella: { url: './assets/models/story_saga/npc_beluga_queen_bella.glb', goldenRatio: 1.08, fitMode: 'height', anchorBottom: true },
  npc_octopus_don_octo: { url: './assets/models/story_saga/npc_octopus_don_octo.glb', goldenRatio: 1.10, fitMode: 'height', anchorBottom: true },
  npc_lobster_count_leblanc: { url: './assets/models/story_saga/npc_lobster_count_leblanc.glb', goldenRatio: 1.06, fitMode: 'height', anchorBottom: true },
  prop_shark_repo_sub: { url: './assets/models/story_saga/prop_shark_repo_sub.glb', goldenRatio: 3.40, fitMode: 'maxDim', anchorBottom: true },
  prop_chained_legacy_vault: { url: './assets/models/story_saga/prop_chained_legacy_vault.glb', goldenRatio: 1.95, fitMode: 'height', anchorBottom: true },
  prop_atlantis_seal_monolith: { url: './assets/models/story_saga/prop_atlantis_seal_monolith.glb', goldenRatio: 4.20, fitMode: 'height', anchorBottom: true },

  // ==================== STEP 2 (v59): 3D UI 마감 보완 6종 (.glb) ====================
  ui_starfish_ink_stamp: { url: './assets/models/ui_polish/ui_starfish_ink_stamp.glb', goldenRatio: 0.72, fitMode: 'height', anchorBottom: true },
  ui_golden_ma_stamp: { url: './assets/models/ui_polish/ui_golden_ma_stamp.glb', goldenRatio: 0.78, fitMode: 'height', anchorBottom: true },
  ui_pearl_anvil_hammer: { url: './assets/models/ui_polish/ui_pearl_anvil_hammer.glb', goldenRatio: 0.85, fitMode: 'height', anchorBottom: true },
  ui_trident_vortex_emblem: { url: './assets/models/ui_polish/ui_trident_vortex_emblem.glb', goldenRatio: 0.82, fitMode: 'height', anchorBottom: true },
  ui_golden_shell_trophy: { url: './assets/models/ui_polish/ui_golden_shell_trophy.glb', goldenRatio: 0.82, fitMode: 'height', anchorBottom: true },
  ui_saga_chapter_crest: { url: './assets/models/ui_polish/ui_saga_chapter_crest.glb', goldenRatio: 0.78, fitMode: 'height', anchorBottom: true }
};

const gltfLoader = new GLTFLoader();
const glbRegistry = new Map();
let preloadPromise = null;

export function applyVolumetricGradientAO(mat, opts = {}) {
  if (!mat || mat.userData?.hasVolAO) return mat;
  const minY = opts.minY ?? 0.0;
  const maxY = Math.max(minY + 0.25, opts.maxY ?? 3.0);
  const shadowColor = new THREE.Color(opts.shadowHex || '#133C42');
  const topTint = new THREE.Color(opts.topHex || '#F2FDFF');
  const sssColor = new THREE.Color(opts.sssHex || '#FFCFB8');
  const aoStrength = opts.aoStrength ?? 0.38;
  const topBoost = opts.topBoost ?? 0.16;
  const sssBoost = opts.sssBoost ?? 0.0;

  mat.userData = {
    ...(mat.userData || {}),
    hasVolAO: true,
    aoUniforms: {
      uAoMinY: { value: minY },
      uAoMaxY: { value: maxY },
      uAoShadowCol: { value: shadowColor },
      uAoTopCol: { value: topTint },
      uSssCol: { value: sssColor },
      uAoStrength: { value: aoStrength },
      uAoTopBoost: { value: topBoost },
      uSssBoost: { value: sssBoost },
      uTintColA: { value: new THREE.Color(0xffffff) },
      uTintColB: { value: new THREE.Color(0xffffff) },
      uTintMix: { value: 0.0 },
      uFoliageOnly: { value: 0.0 },
      uRimCol: { value: new THREE.Color('#72EFDD') },
      uRimStrength: { value: 0.0 },
      uUseRegionalDye: { value: 0.0 },
      uObjMinY: { value: opts.objMinY ?? 0.0 },
      uObjMaxY: { value: opts.objMaxY ?? 1.8 },
      uHairColA: { value: new THREE.Color('#C8E7F5') },
      uHairColB: { value: new THREE.Color('#48CAE4') },
      uHairMix: { value: 0.0 },
      uTopColA: { value: new THREE.Color('#1D3557') },
      uTopColB: { value: new THREE.Color('#F4D35E') },
      uTopMix: { value: 0.0 },
      uBottomColA: { value: new THREE.Color('#1D3557') },
      uBottomColB: { value: new THREE.Color('#90E0EF') },
      uBottomMix: { value: 0.0 },
      uShoeColA: { value: new THREE.Color('#0096C7') },
      uShoeColB: { value: new THREE.Color('#FFFFFF') },
      uShoeMix: { value: 0.0 }
    }
  };

  mat.onBeforeCompile = (shader) => {
    const u = mat.userData.aoUniforms;
    Object.assign(shader.uniforms, u);

    shader.vertexShader = `varying float vWorldY;\nvarying float vRestY;\nvarying vec3 vWorldNormalAO;\nvarying vec3 vViewDirAO;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vec4 aoWp = vec4( transformed, 1.0 );
       #ifdef USE_INSTANCING
         aoWp = instanceMatrix * aoWp;
       #endif
       aoWp = modelMatrix * aoWp;
       vWorldY = aoWp.y;
       vRestY = position.y;
       vWorldNormalAO = normalize( mat3( modelMatrix ) * objectNormal );
       vViewDirAO = normalize( cameraPosition - aoWp.xyz );`
    );

    shader.fragmentShader = `
      uniform float uAoMinY;
      uniform float uAoMaxY;
      uniform vec3 uAoShadowCol;
      uniform vec3 uAoTopCol;
      uniform vec3 uSssCol;
      uniform float uAoStrength;
      uniform float uAoTopBoost;
      uniform float uSssBoost;
      uniform vec3 uTintColA;
      uniform vec3 uTintColB;
      uniform float uTintMix;
      uniform vec3 uRimCol;
      uniform float uRimStrength;
      uniform float uFoliageOnly;
      uniform float uUseRegionalDye;
      uniform float uObjMinY;
      uniform float uObjMaxY;
      uniform vec3 uHairColA;
      uniform vec3 uHairColB;
      uniform float uHairMix;
      uniform vec3 uTopColA;
      uniform vec3 uTopColB;
      uniform float uTopMix;
      uniform vec3 uBottomColA;
      uniform vec3 uBottomColB;
      uniform float uBottomMix;
      uniform vec3 uShoeColA;
      uniform vec3 uShoeColB;
      uniform float uShoeMix;
      varying float vWorldY;
      varying float vRestY;
      varying vec3 vWorldNormalAO;
      varying vec3 vViewDirAO;
    \n` + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float hNorm = clamp((vWorldY - uAoMinY) / max(0.20, uAoMaxY - uAoMinY), 0.0, 1.0);
       float upFacing = clamp(vWorldNormalAO.y * 0.5 + 0.5, 0.0, 1.0);

       if (uTintMix > 0.001) {
         float maskFol = uFoliageOnly > 0.5 ? smoothstep(0.26, 0.44, hNorm) : 1.0;
         vec3 gradTint = mix(uTintColB, uTintColA, clamp((hNorm - 0.25) / 0.75, 0.0, 1.0));
         float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
         vec3 vividCol = mix(gradTint * (0.55 + lum * 0.85), gl_FragColor.rgb * gradTint * 1.35, 0.38);
         gl_FragColor.rgb = mix(gl_FragColor.rgb, vividCol, uTintMix * maskFol);
       }

       if (uUseRegionalDye > 0.5) {
         float rY = clamp((vRestY - uObjMinY) / max(0.05, uObjMaxY - uObjMinY), 0.0, 1.0);
         float cMax = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
         float cMin = min(gl_FragColor.r, min(gl_FragColor.g, gl_FragColor.b));
         float sat = (cMax - cMin) / max(0.001, cMax);
         float isWarmSkin = (gl_FragColor.r >= gl_FragColor.g * 0.98 && gl_FragColor.g >= gl_FragColor.b * 0.96 && cMax > 0.52 && sat < 0.28) ? 1.0 : 0.0;
         float clothMask = 1.0 - isWarmSkin * 0.96;
         float lumC = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));

         if (rY < 0.20 && uShoeMix > 0.01) {
           float tS = clamp(rY / 0.20, 0.0, 1.0);
           vec3 dCol = mix(uShoeColB, uShoeColA, tS) * (0.48 + lumC * 0.82);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uShoeMix * clothMask);
         } else if (rY >= 0.34 && rY < 0.49 && uBottomMix > 0.01) {
           float tB = clamp((rY - 0.34) / 0.15, 0.0, 1.0);
           vec3 dCol = mix(uBottomColB, uBottomColA, tB) * (0.48 + lumC * 0.82);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uBottomMix * clothMask);
         } else if (rY >= 0.49 && rY < 0.75 && uTopMix > 0.01) {
           float tT = clamp((rY - 0.49) / 0.26, 0.0, 1.0);
           vec3 dCol = mix(uTopColB, uTopColA, tT) * (0.48 + lumC * 0.82);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uTopMix * clothMask);
         } else if (rY >= 0.77 && uHairMix > 0.01) {
           float tH = clamp((rY - 0.77) / 0.23, 0.0, 1.0);
           vec3 dCol = mix(uHairColB, uHairColA, tH) * (0.50 + lumC * 0.80);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uHairMix * clothMask);
         }
       }

       float creviceAO = smoothstep(0.0, 0.52, hNorm) * mix(0.55, 1.0, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb * uAoShadowCol * 1.45, gl_FragColor.rgb, mix(1.0 - uAoStrength, 1.0, creviceAO));
       float crownSun = smoothstep(0.56, 1.0, hNorm) * smoothstep(0.45, 0.96, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uAoTopCol * 1.15, crownSun * uAoTopBoost);

       if (uRimStrength > 0.001) {
         float fresBase = max(0.0, 1.0 - clamp(abs(dot(normalize(vWorldNormalAO), normalize(vViewDirAO))), 0.0, 1.0));
         float fres = fresBase * fresBase;
         float rimMask = uFoliageOnly > 0.5 ? smoothstep(0.28, 0.50, hNorm) : 1.0;
         gl_FragColor.rgb += uRimCol * fres * uRimStrength * rimMask;
       }

       if (uSssBoost > 0.001) {
         float wrapSide = 1.0 - abs(vWorldNormalAO.y);
         gl_FragColor.rgb += uSssCol * wrapSide * uSssBoost;
       }
       #include <dithering_fragment>`
    );
  };

  mat.customProgramCacheKey = () => 'aquaria_pbr_regional_rim_v16';
  mat.needsUpdate = true;
  return mat;
}

function computeRestPositionBoundsY(rootObj) {
  let minY = Infinity;
  let maxY = -Infinity;
  rootObj.traverse((n) => {
    if (n.isMesh && n.geometry?.attributes?.position) {
      n.geometry.computeBoundingBox();
      if (n.geometry.boundingBox) {
        minY = Math.min(minY, n.geometry.boundingBox.min.y);
        maxY = Math.max(maxY, n.geometry.boundingBox.max.y);
      }
    }
  });
  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return { minY: 0, maxY: 1.8 };
  return { minY, maxY };
}

// ==================== STEP 6.1: 남/여 주인공 얼굴 슬라이스(normY: 0.68 ~ 0.78, z > 0) 및 머리 폭 실측(Head-Slice BBox) ====================
export function measureCharacterHeadSlice(wrapperGroup) {
  wrapperGroup.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(wrapperGroup);
  if (fullBox.isEmpty()) {
    return {
      headTopY: PLAYER_UNIT_HEIGHT,
      faceCenterY: PLAYER_UNIT_HEIGHT * 0.735,
      faceFrontZ: 0.145,
      headWidth: 0.34,
      backTorsoZ: -0.135,
      shoulderY: PLAYER_UNIT_HEIGHT * 0.67
    };
  }
  const totalH = Math.max(0.4, fullBox.max.y - fullBox.min.y);
  const yLow = fullBox.min.y + totalH * 0.68;
  const yHigh = fullBox.min.y + totalH * 0.78;
  const yBackLow = fullBox.min.y + totalH * 0.48;
  const yBackHigh = fullBox.min.y + totalH * 0.68;

  let minFaceX = Infinity;
  let maxFaceX = -Infinity;
  let maxFrontZ = -Infinity;
  let minBackZ = Infinity;
  const v = new THREE.Vector3();

  wrapperGroup.traverse((n) => {
    if (!n.isMesh || !n.geometry?.attributes?.position) return;
    const pos = n.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 900));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(n.matrixWorld);
      if (v.y >= yLow && v.y <= yHigh) {
        minFaceX = Math.min(minFaceX, v.x);
        maxFaceX = Math.max(maxFaceX, v.x);
        if (v.z > 0 && Math.abs(v.x) < 0.24) {
          maxFrontZ = Math.max(maxFrontZ, v.z);
        }
      }
      if (v.y >= yBackLow && v.y <= yBackHigh && Math.abs(v.x) < 0.22) {
        minBackZ = Math.min(minBackZ, v.z);
      }
    }
  });

  const headWidth = Number.isFinite(maxFaceX - minFaceX)
    ? THREE.MathUtils.clamp(maxFaceX - minFaceX, 0.22, 0.46)
    : 0.32;
  const faceFrontZ = Number.isFinite(maxFrontZ)
    ? THREE.MathUtils.clamp(maxFrontZ, 0.08, 0.24)
    : 0.14;
  const backTorsoZ = Number.isFinite(minBackZ)
    ? THREE.MathUtils.clamp(minBackZ, -0.24, -0.07)
    : -0.13;

  return {
    headTopY: fullBox.max.y,
    faceCenterY: fullBox.min.y + totalH * 0.735,
    faceFrontZ,
    headWidth,
    backTorsoZ,
    shoulderY: fullBox.min.y + totalH * 0.665
  };
}

function tuneGLBMaterials(rootObj, assetKey = '') {
  const isFoliage = ['tree', 'kelp_tree', 'world_tree', 'coral_world_tree', 'crop', 'item_sea_flower', 'tree_fruit_jelly_coral', 'worldtree_kawaii_s1', 'worldtree_kawaii_s2', 'worldtree_kawaii_s3', 'worldtree_kawaii_s4', 'worldtree_kawaii_s5', 'tree_stage1_sprout', 'tree_stage2_sapling', 'tree_stage3_young_tree', 'tree_stage4_blooming_tree', 'tree_stage5_grand_sanctuary'].includes(assetKey);
  const isCharacter = ['player', 'player_tpose', 'player_male', 'player_female', 'coco', 'npc_coco_angler', 'npc_popo_otter', 'npc_toto_turtle', 'npc_lulu_octo', 'npc_chief_otter_mungchi', 'npc_helper_bunny_haeri', 'npc_craft_redpanda_dori', 'npc_mungchi_chief', 'npc_haeri_bunny', 'npc_dori_squirrel'].includes(assetKey);
  const maxY = (assetKey === 'world_tree' || assetKey === 'coral_world_tree' || /^worldtree_kawaii_s[45]|tree_stage[45]/.test(assetKey)) ? 9.5
    : (assetKey === 'house' || assetKey === 'shell_house' || assetKey === 'sea_shop' || /^bldg_kawaii_/.test(assetKey)) ? 7.8
      : (assetKey === 'tree' || assetKey === 'kelp_tree' || assetKey === 'tree_fruit_jelly_coral') ? 6.4
        : isCharacter ? 1.8
          : 2.2;

  const restBounds = isCharacter ? computeRestPositionBoundsY(rootObj) : { minY: 0, maxY: 1.8 };

  const isSmallNoShadowProp = /^(crop|fish|item_|fruit_|tool_|hat_|bag_|gear_|seed_)/i.test(assetKey);

  // STEP 1.2: 『비비드 주얼 & 리치 트로피컬 시네마틱 톤』 — 디즈니·픽사 & 닌텐도 스위치(꿈꾸는 섬) 유광 피규어 클레이 질감!
  rootObj.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = !isSmallNoShadowProp;
    node.receiveShadow = !isSmallNoShadowProp;
    node.frustumCulled = !node.isSkinnedMesh;

    const rawMats = Array.isArray(node.material) ? node.material : [node.material];
    const clonedMats = rawMats.map((origMat) => {
      if (!origMat) return origMat;
      const mat = origMat.clone();
      if (mat.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.anisotropy = 4;
        mat.map.needsUpdate = true;
      }
      if (mat.emissiveMap) {
        mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      }
      if (mat.color) {
        const hsl = { h: 0, s: 0, l: 0 };
        mat.color.getHSL(hsl);
        mat.color.setHSL(hsl.h, Math.min(1.0, hsl.s * 1.18), Math.min(0.96, hsl.l * 1.04));
      }
      if (typeof mat.metalness === 'number') {
        mat.metalness = Math.min(mat.metalness, 0.16);
      }
      if (typeof mat.roughness === 'number') {
        const targetRough = isFoliage ? 0.38 : isCharacter ? 0.34 : 0.36;
        mat.roughness = THREE.MathUtils.clamp(Math.min(mat.roughness || targetRough, 0.46), 0.24, 0.46);
      }
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = 1.42;
      }

      applyVolumetricGradientAO(mat, {
        minY: 0.0,
        maxY,
        objMinY: restBounds.minY,
        objMaxY: restBounds.maxY,
        shadowHex: isFoliage ? '#083A36' : isCharacter ? '#1B274D' : '#0A2463',
        topHex: isFoliage ? '#72FFDF' : '#FFF7D6',
        sssHex: '#FFBA92',
        aoStrength: isFoliage ? 0.36 : isCharacter ? 0.18 : 0.26,
        topBoost: isFoliage ? 0.28 : 0.20,
        sssBoost: isCharacter ? 0.075 : 0.03
      });
      return mat;
    });
    node.material = Array.isArray(node.material) ? clonedMats : clonedMats[0];
  });
}

export function normalizeObjectToGoldenRatio(modelScene, goldenRatio = 1.0, fitMode = 'height', anchorBottom = true) {
  const wrapper = new THREE.Group();
  wrapper.add(modelScene);

  modelScene.position.set(0, 0, 0);
  modelScene.rotation.set(0, 0, 0);
  modelScene.scale.set(1, 1, 1);
  wrapper.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(modelScene);
  if (rawBox.isEmpty()) {
    return { wrapper, height: PLAYER_UNIT_HEIGHT * goldenRatio, size: new THREE.Vector3(1, 1, 1) };
  }

  const rawSize = rawBox.getSize(new THREE.Vector3());
  const targetSize = PLAYER_UNIT_HEIGHT * goldenRatio;
  const refExtent = fitMode === 'maxDim'
    ? Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001)
    : Math.max(rawSize.y, 0.001);

  const scaleFactor = targetSize / refExtent;
  modelScene.scale.setScalar(scaleFactor);
  wrapper.updateMatrixWorld(true);

  const normBox = new THREE.Box3().setFromObject(modelScene);
  const normCenter = normBox.getCenter(new THREE.Vector3());
  const normSize = normBox.getSize(new THREE.Vector3());

  modelScene.position.x -= normCenter.x;
  modelScene.position.z -= normCenter.z;
  if (anchorBottom) {
    modelScene.position.y -= normBox.min.y;
  } else {
    modelScene.position.y -= normCenter.y;
  }
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  return { wrapper, height: normSize.y, size: normSize, bounds: finalBox };
}

export function findRigBones(rootObj) {
  const bones = {
    hips: null,
    spine: null,
    neck: null,
    head: null,
    rightShoulder: null,
    leftShoulder: null,
    rightArm: null,
    leftArm: null,
    rightForeArm: null,
    leftForeArm: null,
    rightHand: null,
    leftHand: null,
    rightUpLeg: null,
    leftUpLeg: null,
    rightLeg: null,
    leftLeg: null,
    rightFoot: null,
    leftFoot: null
  };
  rootObj.traverse((n) => {
    if (!n.isBone) return;
    const nm = (n.name || '').toLowerCase();
    if (!bones.hips && /hips|pelvis|^root$/i.test(nm)) bones.hips = n;
    if (!bones.spine && /spine02|spine2|chest|upperchest|spine1|spine/i.test(nm)) bones.spine = n;
    if (!bones.neck && /neck/i.test(nm)) bones.neck = n;
    if (!bones.head && /(^head$|mixamorig.*:head$|mixamorig_head$)/i.test(nm)) bones.head = n;
    if (!bones.rightShoulder && /rightshoulder|shoulder_r|shoulder\.r/i.test(nm)) bones.rightShoulder = n;
    if (!bones.leftShoulder && /leftshoulder|shoulder_l|shoulder\.l/i.test(nm)) bones.leftShoulder = n;
    if (!bones.rightHand && (/righthand$|hand_r$|hand\.r$|r_hand$/i.test(nm))) bones.rightHand = n;
    if (!bones.leftHand && (/lefthand$|hand_l$|hand\.l$|l_hand$/i.test(nm))) bones.leftHand = n;
    if (!bones.rightForeArm && /rightforearm|forearm_r|lowerarm_r/i.test(nm)) bones.rightForeArm = n;
    if (!bones.leftForeArm && /leftforearm|forearm_l|lowerarm_l/i.test(nm)) bones.leftForeArm = n;
    if (!bones.rightArm && (/rightarm|upperarm_r|arm_r/i.test(nm) && !/fore/i.test(nm))) bones.rightArm = n;
    if (!bones.leftArm && (/leftarm|upperarm_l|arm_l/i.test(nm) && !/fore/i.test(nm))) bones.leftArm = n;
    if (!bones.rightUpLeg && /rightupleg|thigh_r|upperleg_r/i.test(nm)) bones.rightUpLeg = n;
    if (!bones.leftUpLeg && /leftupleg|thigh_l|upperleg_l/i.test(nm)) bones.leftUpLeg = n;
    if (!bones.rightLeg && (/rightleg|calf_r|shin_r|lowerleg_r/i.test(nm) && !/up/i.test(nm))) bones.rightLeg = n;
    if (!bones.leftLeg && (/leftleg|calf_l|shin_l|lowerleg_l/i.test(nm) && !/up/i.test(nm))) bones.leftLeg = n;
    if (!bones.rightFoot && (/rightfoot|foot_r|foot\.r/i.test(nm))) bones.rightFoot = n;
    if (!bones.leftFoot && (/leftfoot|foot_l|foot\.l/i.test(nm))) bones.leftFoot = n;
  });
  return bones;
}

function loadSingleGLTF(url, timeoutMs = 4500) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`GLTF load timeout (${timeoutMs}ms): ${url}`));
    }, timeoutMs);
    try {
      gltfLoader.load(
        url,
        (gltf) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(gltf);
        },
        undefined,
        (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      );
    } catch (err) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    }
  });
}

const nextFrameYield = () => new Promise((r) => setTimeout(r, 0));

async function loadOneEntryKey(key, spec, cacheTag, results) {
  try {
    const gltf = await loadSingleGLTF(spec.url + cacheTag);
    const extraClips = [];
    if (spec.walkClipUrl) {
      try {
        const walkGltf = await loadSingleGLTF(spec.walkClipUrl + cacheTag);
        if (walkGltf?.animations?.length) {
          walkGltf.animations.forEach((clip, idx) => {
            const c = clip.clone();
            c.name = `walk_${idx}_${c.name || 'clip'}`;
            extraClips.push(c);
          });
        }
      } catch (_) {}
    }
    if (spec.runClipUrl) {
      try {
        const runGltf = await loadSingleGLTF(spec.runClipUrl + cacheTag);
        if (runGltf?.animations?.length) {
          runGltf.animations.forEach((clip, idx) => {
            const c = clip.clone();
            c.name = `run_${idx}_${c.name || 'clip'}`;
            extraClips.push(c);
          });
        }
      } catch (_) {}
    }
    protectObject3DHierarchy(gltf.scene);
    glbRegistry.set(key, {
      key,
      spec,
      gltf,
      animations: [...(gltf.animations || []), ...extraClips]
    });
    results.push({ key, loaded: true, clipCount: (gltf.animations?.length || 0) + extraClips.length });
  } catch (err) {
    results.push({ key, loaded: false, error: err?.message || String(err) });
  }
}

export function preloadPetitGLBModels(onLoadedCallback = null, forceReload = false) {
  if (preloadPromise && !forceReload) {
    if (typeof onLoadedCallback === 'function') {
      preloadPromise.then((res) => onLoadedCallback(res)).catch(() => onLoadedCallback([]));
    }
    return preloadPromise;
  }

  const cacheTag = '?v=opt28';
  const heroPriorityKeys = [
    'bus_submarine_chibi',
    'seed_jewel_heart',
    'fish_clown_tropical',
    'item_star_berry',
    'player_male',
    'player_female',
    'npc_chief_otter_mungchi',
    'npc_helper_bunny_haeri',
    'npc_craft_redpanda_dori',
    'worldtree_kawaii_s1',
    'worldtree_kawaii_s2',
    'worldtree_kawaii_s3',
    'fish_whale_chibi',
    'fish_manta_vivid',
    'fish_clown_tropical',
    'vehicle_yellow_aqua_van',
    'npc_mungchi_chief',
    'npc_haeri_bunny',
    'npc_dori_squirrel',
    'prop_glowing_aqua_seed'
  ];
  const allEntries = Object.entries(GLB_ASSET_SPECS).filter(([, sp]) => !sp.optionalHotSwap);
  const heroEntries = allEntries.filter(([k]) => heroPriorityKeys.includes(k));
  const restEntries = allEntries.filter(([k]) => !heroPriorityKeys.includes(k));

  preloadPromise = (async () => {
    const results = [];
    // 1단계: 캐릭터 선택 무대 + 오프닝 잠수버스 & 해달 대장 뭉치 일행 최우선 로딩 (첫 프레임부터 리얼 .glb 100%!)
    await Promise.all(heroEntries.map(([k, sp]) => loadOneEntryKey(k, sp, cacheTag, results)));
    await nextFrameYield();

    // 2단계: 나머지 kawaii 건물·자연·아이템 에셋 병렬 스트리밍
    let cursor = 0;
    const CONC = 5;
    async function worker() {
      while (cursor < restEntries.length) {
        const [key, spec] = restEntries[cursor++];
        await loadOneEntryKey(key, spec, cacheTag, results);
        await nextFrameYield();
      }
    }
    await Promise.all(Array.from({ length: CONC }, () => worker()));
    if (typeof onLoadedCallback === 'function') {
      onLoadedCallback(results);
    }
    return results;
  })();

  return preloadPromise;
}

export function isGLBReady(key) {
  return glbRegistry.has(key);
}

export function getLoadedGLBStatus() {
  const status = {};
  for (const key of Object.keys(GLB_ASSET_SPECS)) {
    const item = glbRegistry.get(key);
    status[key] = item ? { loaded: true, animations: item.animations.length } : { loaded: false, animations: 0 };
  }
  return status;
}

export function instantiateGLB(key, customRatioMultiplier = 1.0) {
  const record = glbRegistry.get(key);
  if (!record || !record.gltf?.scene) return null;

  let clonedScene;
  let hasSkinnedMesh = false;
  record.gltf.scene.traverse((n) => {
    if (n.isSkinnedMesh) hasSkinnedMesh = true;
  });

  if (hasSkinnedMesh) {
    clonedScene = SkeletonUtils.clone(record.gltf.scene);
  } else {
    clonedScene = record.gltf.scene.clone(true);
  }

  tuneGLBMaterials(clonedScene, key);
  const effectiveRatio = record.spec.goldenRatio * customRatioMultiplier;
  const { wrapper, height, size, bounds } = normalizeObjectToGoldenRatio(
    clonedScene,
    effectiveRatio,
    record.spec.fitMode,
    record.spec.anchorBottom
  );

  const rigBones = hasSkinnedMesh ? findRigBones(clonedScene) : null;
  // STEP 2 (v29): 1) 먼저 다리·골반·척추·머리가 곧게 선 순수 스탠딩 바인드 본 포즈를 캡처하고,
  // 2) T-Pose로 저장된 양팔(Shoulder/Arm/ForeArm/Hand)만 걷기 클립의 자연스러운 차렷 프레임(t=0)에서 추출해 중립 팔 내림 포즈로 결합!
  const allRestBones = [];
  if (hasSkinnedMesh) {
    clonedScene.traverse((n) => {
      if (n.isBone) {
        allRestBones.push({
          bone: n,
          tPoseQuat: n.quaternion.clone(),
          restQuat: n.quaternion.clone(),
          restPos: n.position.clone()
        });
      }
    });
  }

  let mixer = null;
  let idleAction = null;
  let walkAction = null;
  let runAction = null;

  if (record.animations.length > 0) {
    mixer = new THREE.AnimationMixer(clonedScene);
    const idleClip = record.animations.find((c) => /idle|stand|breath/i.test(c.name)) || null;
    const walkClip = record.animations.find((c) => /walk/i.test(c.name)) || (!idleClip ? record.animations[0] : null);
    const runClip = record.animations.find((c) => /run/i.test(c.name)) || null;

    // 걷기 클립 0.0초에서 자연스럽게 내려온 양팔(Shoulder/Arm/ForeArm/Hand) 쿼터니언만 추출해 T-Pose를 완전히 제거!
    if (walkClip && hasSkinnedMesh) {
      const sampleAct = mixer.clipAction(walkClip);
      sampleAct.play();
      sampleAct.setEffectiveWeight(1.0);
      sampleAct.time = 0.0;
      mixer.update(0.0);
      for (let i = 0; i < allRestBones.length; i++) {
        const rb = allRestBones[i];
        const nm = rb.bone.name || '';
        if (/(shoulder|arm|forearm|hand)/i.test(nm)) {
          rb.restQuat.copy(rb.bone.quaternion);
        }
      }
      sampleAct.stop();
      // 다리·골반은 보폭이 벌어진 0.0초가 아닌 곧게 모아 선 바인드 포즈, 양팔은 방금 추출한 자연스러운 차렷 포즈로 즉시 초기화!
      for (let i = 0; i < allRestBones.length; i++) {
        const rb = allRestBones[i];
        rb.bone.quaternion.copy(rb.restQuat);
        rb.bone.position.copy(rb.restPos);
      }
    }

    if (idleClip) {
      idleAction = mixer.clipAction(idleClip);
      idleAction.play();
      idleAction.setEffectiveWeight(1.0);
      idleAction.setEffectiveTimeScale(1.0);
    }
    if (walkClip && walkClip !== idleClip) {
      walkAction = mixer.clipAction(walkClip);
      walkAction.play();
      walkAction.setEffectiveWeight(0.0);
      walkAction.setEffectiveTimeScale(0.0);
    }
    if (runClip && runClip !== walkClip && runClip !== idleClip) {
      runAction = mixer.clipAction(runClip);
      runAction.play();
      runAction.setEffectiveWeight(0.0);
      runAction.setEffectiveTimeScale(0.0);
    }
    clonedScene.updateMatrixWorld(true);
  }

  return {
    wrapper,
    rawClone: clonedScene,
    height,
    size,
    bounds,
    hasSkinnedMesh,
    rigBones,
    allRestBones,
    handBone: rigBones?.rightHand || null,
    mixer,
    idleAction,
    walkAction,
    runAction,
    animations: record.animations
  };
}

// ==================== STEP 1.2: 온디맨드 1회 촬영 투명 PNG(toDataURL) 스냅샷 캐시 & 캐릭터 선택 전용 2인 무대 ====================
let sharedRendererRef = null;
let snapRenderer = null;
let cardScene = null;
let cardCamera = null;
let cardSubjectHolder = null;
const snapshotPngCache = new Map(); // cacheKey -> png dataURL (평상시 GPU 부하 0%!)

// 캐릭터 선택창 전용 경량 2인 무대 (남/여 주인공 2명만 60FPS 렌더링)
const titleStageActors = { male: null, female: null };
let titleStageSceneMale = null;
let titleStageSceneFemale = null;
let titleStageCam = null;

export function attachSharedRendererFor3DCards(mainRenderer) {
  sharedRendererRef = mainRenderer;
}

function ensureOffscreenSnapshotRig() {
  if (typeof document === 'undefined') return false;
  if (!snapRenderer) {
    const W = 200;
    const H = 230;
    snapRenderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    snapRenderer.setPixelRatio(1);
    snapRenderer.setSize(W, H, false);
    snapRenderer.outputColorSpace = THREE.SRGBColorSpace;
    snapRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    snapRenderer.toneMappingExposure = 1.08;

    cardScene = new THREE.Scene();
    cardScene.add(new THREE.AmbientLight(0xFFFFFF, 0.92));
    const kl = new THREE.DirectionalLight(0xFFFDF2, 2.35);
    kl.position.set(2.8, 4.2, 4.0);
    cardScene.add(kl);
    const rim = new THREE.DirectionalLight(0x72EFDD, 1.15);
    rim.position.set(-2.6, 2.2, -3.0);
    cardScene.add(rim);
    cardScene.add(new THREE.HemisphereLight(0xD8F8FF, 0x2B597A, 0.85));

    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.50, 0.05, 28),
      new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.40, metalness: 0.12 })
    );
    pod.position.y = -0.52;
    cardScene.add(pod);

    cardSubjectHolder = new THREE.Group();
    cardScene.add(cardSubjectHolder);

    cardCamera = new THREE.PerspectiveCamera(34, W / H, 0.05, 30);
    cardCamera.position.set(0, 0.16, 2.35);
    cardCamera.lookAt(0, -0.04, 0);
  }
  return true;
}

const _snapBox = new THREE.Box3();
const _snapCenter = new THREE.Vector3();
const _snapSize = new THREE.Vector3();

export function getGLBSnapshotDataURL(glbKey, tintHex = null) {
  const cacheKey = tintHex ? `${glbKey}:${tintHex}` : glbKey;
  if (snapshotPngCache.has(cacheKey)) return snapshotPngCache.get(cacheKey);
  if (!isGLBReady(glbKey) || !ensureOffscreenSnapshotRig()) return null;

  const inst = instantiateGLB(glbKey, 1.0);
  if (!inst) return null;

  if (tintHex) {
    inst.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        if (m?.userData?.aoUniforms) {
          m.userData.aoUniforms.uTintColA.value.set(tintHex);
          m.userData.aoUniforms.uTintColB.value.set('#FFFFFF');
          m.userData.aoUniforms.uTintMix.value = 0.42;
        }
      });
    });
  }

  while (cardSubjectHolder.children.length) {
    cardSubjectHolder.remove(cardSubjectHolder.children[0]);
  }

  _snapBox.setFromObject(inst.wrapper);
  _snapBox.getCenter(_snapCenter);
  _snapBox.getSize(_snapSize);
  const maxDim = Math.max(_snapSize.x, _snapSize.y, _snapSize.z, 0.25);
  inst.wrapper.position.sub(_snapCenter);

  const normWrap = new THREE.Group();
  normWrap.add(inst.wrapper);
  normWrap.scale.setScalar(1.08 / maxDim);
  cardSubjectHolder.add(normWrap);
  cardSubjectHolder.rotation.set(0.13, -0.46, 0);

  snapRenderer.setClearColor(0x000000, 0);
  snapRenderer.clear(true, true, true);
  snapRenderer.render(cardScene, cardCamera);
  const pngUrl = snapRenderer.domElement.toDataURL('image/png');

  while (cardSubjectHolder.children.length) {
    cardSubjectHolder.remove(cardSubjectHolder.children[0]);
  }
  inst.rawClone.traverse((n) => {
    if (n.isMesh && n.material) {
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => m?.dispose?.());
    }
  });

  snapshotPngCache.set(cacheKey, pngUrl);
  return pngUrl;
}

export function bakeGLBTurntableFrames(glbKey, tintHex = null) {
  const url = getGLBSnapshotDataURL(glbKey, tintHex);
  return url ? [url] : null;
}

export function clear3DCardFramesCache() {
  snapshotPngCache.clear();
}

export function disposeCardRenderTargetRig() {
  if (snapRenderer) {
    snapRenderer.dispose();
    snapRenderer = null;
  }
  snapshotPngCache.clear();
}

function buildMiniHeroScene(glbKey) {
  if (!isGLBReady(glbKey)) return null;
  const inst = instantiateGLB(glbKey, 1.0);
  if (!inst) return null;

  const sc = new THREE.Scene();
  sc.add(new THREE.AmbientLight(0xFFFFFF, 0.95));
  const kl = new THREE.DirectionalLight(0xFFFDF2, 2.25);
  kl.position.set(2.4, 4.0, 3.8);
  sc.add(kl);
  const rl = new THREE.DirectionalLight(0x72EFDD, 1.15);
  rl.position.set(-2.4, 2.0, -2.8);
  sc.add(rl);

  const pod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.50, 0.06, 28),
    new THREE.MeshStandardMaterial({ color: '#E8FCFA', roughness: 0.36, metalness: 0.1 })
  );
  pod.position.y = -0.53;
  sc.add(pod);

  _snapBox.setFromObject(inst.wrapper);
  _snapBox.getCenter(_snapCenter);
  _snapBox.getSize(_snapSize);
  const maxDim = Math.max(_snapSize.x, _snapSize.y, _snapSize.z, 0.25);
  inst.wrapper.position.sub(_snapCenter);

  const holder = new THREE.Group();
  const norm = new THREE.Group();
  norm.add(inst.wrapper);
  norm.scale.setScalar(1.10 / maxDim);
  holder.add(norm);
  sc.add(holder);

  return { scene: sc, holder, inst };
}

export function tickTitleCharacterStage(nowMs = 0) {
  if (typeof document === 'undefined') return;
  const heroCanvases = document.querySelectorAll('canvas.pp-title-hero-cv[data-hero-gender]');
  if (!heroCanvases.length || !ensureOffscreenSnapshotRig()) return;

  if (!titleStageCam) {
    titleStageCam = new THREE.PerspectiveCamera(33, 200 / 230, 0.05, 25);
    titleStageCam.position.set(0, 0.14, 2.32);
    titleStageCam.lookAt(0, -0.04, 0);
  }

  if (!titleStageActors.male && isGLBReady('player_male')) {
    titleStageActors.male = buildMiniHeroScene('player_male');
  }
  if (!titleStageActors.female && isGLBReady('player_female')) {
    titleStageActors.female = buildMiniHeroScene('player_female');
  }

  heroCanvases.forEach((cv) => {
    const g = cv.dataset.heroGender === 'female' ? 'female' : 'male';
    const actor = titleStageActors[g];
    if (!actor) return;

    const card = cv.closest('.pp-gender-stage-card');
    const isSelected = Boolean(card && (card.classList.contains('selected') || card.matches(':hover')));
    actor.holder.rotation.y = isSelected ? Math.sin(nowMs * 0.0022) * 0.62 : -0.24;
    actor.holder.position.y = Math.sin(nowMs * 0.003 + (g === 'female' ? 1.4 : 0)) * 0.025;

    snapRenderer.setClearColor(0x000000, 0);
    snapRenderer.clear(true, true, true);
    snapRenderer.render(actor.scene, titleStageCam);

    const ctx2d = cv.getContext('2d');
    if (ctx2d) {
      ctx2d.clearRect(0, 0, cv.width, cv.height);
      ctx2d.drawImage(snapRenderer.domElement, 0, 0, cv.width, cv.height);
      cv.parentElement?.classList.add('has-3d');
    }
  });
}

// STEP 1.2: 모든 UI 카드의 3D 아이콘을 최초 1회만 투명 PNG로 구워 <img>에 세팅 (이후 매 프레임 GPU 부하 0%!)
export function tickVisible3DCardCanvases() {
  if (typeof document === 'undefined') return;

  let bakedThisFrame = 0;

  // 1) <img> 기반 제로-오버헤드 스냅샷 슬롯 하이드레이션
  const imgs = document.querySelectorAll('img.pp-3d-card-img[data-glb-key]:not([data-hydrated="1"])');
  for (let i = 0; i < imgs.length; i++) {
    const img = imgs[i];
    const glbKey = img.dataset.glbKey;
    const tint = img.dataset.glbTint || '';
    if (!glbKey || !isGLBReady(glbKey)) continue;

    const cacheKey = tint ? `${glbKey}:${tint}` : glbKey;
    let pngUrl = snapshotPngCache.get(cacheKey);
    if (!pngUrl) {
      if (bakedThisFrame >= 3) break;
      pngUrl = getGLBSnapshotDataURL(glbKey, tint || null);
      bakedThisFrame++;
    }
    if (pngUrl) {
      img.src = pngUrl;
      img.dataset.hydrated = '1';
      img.classList.remove('hidden');
      img.parentElement?.classList.add('has-3d');
    }
  }

  // 2) 레거시 <canvas class="pp-3d-card-canvas"> 호환 (1회 드로잉 후 완료 마킹)
  const canvases = document.querySelectorAll('canvas.pp-3d-card-canvas[data-glb-key]:not([data-hydrated="1"])');
  for (let i = 0; i < canvases.length; i++) {
    const cv = canvases[i];
    const glbKey = cv.dataset.glbKey;
    const tint = cv.dataset.glbTint || '';
    if (!glbKey || !isGLBReady(glbKey)) continue;

    const cacheKey = tint ? `${glbKey}:${tint}` : glbKey;
    let pngUrl = snapshotPngCache.get(cacheKey);
    if (!pngUrl) {
      if (bakedThisFrame >= 3) break;
      pngUrl = getGLBSnapshotDataURL(glbKey, tint || null);
      bakedThisFrame++;
    }
    if (pngUrl) {
      cv.dataset.hydrated = '1';
      const im = new Image();
      im.onload = () => {
        const ctx = cv.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, cv.width, cv.height);
          ctx.drawImage(im, 0, 0, cv.width, cv.height);
          cv.parentElement?.classList.add('has-3d');
        }
      };
      im.src = pngUrl;
    }
  }
}
