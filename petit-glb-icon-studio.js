// petit-glb-icon-studio.js — AQUARIA v46 STEP 2
// 단일 오프스크린 고해상도(256×256 Retina, alpha:true) 3D 스튜디오 아이콘 베이커 (GLBIconStudio)
// - 3점 토이 조명(따뜻한 Key Light + 아쿠아 Fill Light + 골든 Rim Light + 바닥 컨택트 드롭 섀도우)
// - THREE.Box3 자동 중앙 정렬 & 얼짱 쿼터뷰(pitch 22°, yaw -28°, roll 6°, 여백 12% 자동 줌 피팅)
// - 버튼마다 WebGL 캔버스를 띄우지 않고 DataURL 캐시 + MutationObserver 자동 바인딩으로 메모리·성능 최적화
// - 우하단 메인 도구 & 도구변경 버튼 전용 Squash & Stretch Jelly Pop + 15° Tilt Wobble + 스파클 파티클 연출

import * as THREE from 'three';
import { instantiateGLB, isGLBReady, disposeObject3DTree } from './petit-glb-loader.js';

const DEG = Math.PI / 180;

// 모든 UI 아이콘 시맨틱 키 -> 실제 .glb 모델 키 & 최적 얼짱 각도 매핑
export const UI_ICON_SPECS = {
  // 1. 좌상단 HUD 클러스터
  phone:        { glb: 'ui_shell_smartphone',         pitch: 18, yaw: -24, roll: 6,  tint: '#56CFE1' },
  clipboard:    { glb: 'ui_quest_clipboard',          pitch: 20, yaw: -22, roll: 5,  tint: '#FFD166' },
  pin:          { glb: 'ui_quest_clipboard',          pitch: 26, yaw:  24, roll: -8, tint: '#FF6B7A' },
  coin:         { glb: 'ui_pearl_coin_emblem',        pitch: 20, yaw: -26, roll: 6,  tint: '#FFC43D' },
  stamina:      { glb: 'ui_stamina_berry_bolt',       pitch: 22, yaw: -24, roll: 6,  tint: '#FF5C77' },
  stamina_warn: { glb: 'fruit_golden_mango',          pitch: 22, yaw: -26, roll: 6,  tint: '#FFB703' },
  stamina_low:  { glb: 'fruit_coral_peach',           pitch: 24, yaw: -26, roll: 8,  tint: '#FF6B6B' },
  speed_buff:   { glb: 'fish_manta_vivid',            pitch: 24, yaw: -32, roll: 8,  tint: '#48CAE4' },

  // 2. 우하단 메인 액션 & 도구 슬롯
  toolbox:      { glb: 'ui_wooden_toolbox',           pitch: 24, yaw: -28, roll: 5,  tint: '#FF6B7A' },
  hand:         { glb: 'ui_chibi_glove_hand',         pitch: 16, yaw: -20, roll: 6,  tint: '#64DFDF' },
  watering:     { glb: 'ui_shell_watering_can',       pitch: 22, yaw: -30, roll: 6,  tint: '#FF9EBB' },
  seed_bag:     { glb: 'ui_seed_pouch',               pitch: 22, yaw: -24, roll: 5,  tint: '#80ED99' },
  shovel:       { glb: 'ui_coral_shovel_axe',         pitch: 22, yaw: -26, roll: 6,  tint: '#48CAE4' },
  axe:          { glb: 'tool_axe',                    pitch: 22, yaw: -32, roll: -18, tint: '#FF8FA3' },
  pickaxe:      { glb: 'tool_pickaxe',                pitch: 22, yaw: -32, roll: -18, tint: '#90E0EF' },
  rod:          { glb: 'tool_rod',                    pitch: 20, yaw: -30, roll: -16, tint: '#56CFE1' },
  hammer:       { glb: 'tool_hammer',                 pitch: 22, yaw: -30, roll: -16, tint: '#FFD166' },
  harpoon:      { glb: 'weapon_aqua_harpoon',         pitch: 22, yaw: -34, roll: -14, tint: '#48CAE4' },
  bubble_net:   { glb: 'weapon_bubble_net_gun',       pitch: 22, yaw: -32, roll: 8,  tint: '#80FFDB' },
  bug_net:      { glb: 'weapon_bubble_net_gun',       pitch: 22, yaw: -32, roll: 8,  tint: '#80FFDB' },
  beach_tongs:  { glb: 'item_rainbow_shell',          pitch: 22, yaw: -26, roll: 6,  tint: '#FF9EBB' },
  surfboard:    { glb: 'item_rainbow_shell',          pitch: 22, yaw: -28, roll: 6,  tint: '#00B4D8' },

  // 3. 우상단 바 & 주요 메뉴 메달리온
  camera:       { glb: 'ui_polaroid_camera_album',    pitch: 20, yaw: -26, roll: 5,  tint: '#56CFE1' },
  album:        { glb: 'ui_polaroid_camera_album',    pitch: 22, yaw:  24, roll: -5, tint: '#FF9EBB' },
  bag:          { glb: 'ui_adventurer_backpack',      pitch: 20, yaw: -26, roll: 5,  tint: '#FF8C69' },
  shop:         { glb: 'ui_otter_treasure_chest',     pitch: 22, yaw: -26, roll: 5,  tint: '#FFD166' },
  encyclopedia: { glb: 'ui_illustrated_encyclopedia', pitch: 22, yaw: -26, roll: 6,  tint: '#2EC4B6' },
  decorator:    { glb: 'ui_decorator_house_brush',    pitch: 22, yaw: -26, roll: 5,  tint: '#FF8FA3' },
  menu:         { glb: 'ui_compass_gear_menu',        pitch: 18, yaw: -22, roll: 6,  tint: '#FFC43D' },
  compass:      { glb: 'ui_compass_gear_menu',        pitch: 22, yaw:  22, roll: -6, tint: '#72EFDD' },

  // 4. 세부 메뉴(드로어 서랍 · 루미폰 12앱 · 요리 화덕 · 가방/상점 탭 · 맵 꾸미기 · 심해 사냥)
  subdome:      { glb: 'worldtree_kawaii_s2',         pitch: 20, yaw: -26, roll: 4,  tint: '#52B788' },
  sprout:       { glb: 'worldtree_kawaii_s1',         pitch: 22, yaw: -24, roll: 5,  tint: '#80ED99' },
  world_tree:   { glb: 'worldtree_kawaii_s4',         pitch: 18, yaw: -26, roll: 3,  tint: '#72EFDD' },
  tree_pine:    { glb: 'tree_golden_autumn',          pitch: 18, yaw: -26, roll: 3,  tint: '#FFB703' },
  deepsea:      { glb: 'gear_chibi_oxygen_helmet',    pitch: 18, yaw: -26, roll: 5,  tint: '#48CAE4' },
  oxygen_mask:  { glb: 'gear_oxygen_mask_mk1',        pitch: 18, yaw: -26, roll: 5,  tint: '#90E0EF' },
  cafe:         { glb: 'bldg_kawaii_cafe',            pitch: 20, yaw: -28, roll: 3,  tint: '#FF8FA3' },
  cooking:      { glb: 'bldg_kawaii_cafe',            pitch: 22, yaw:  26, roll: -3, tint: '#FFB703' },
  house:        { glb: 'bldg_kawaii_house',           pitch: 20, yaw: -28, roll: 3,  tint: '#FFD166' },
  broadcast:    { glb: 'bldg_kawaii_shop',            pitch: 20, yaw: -28, roll: 3,  tint: '#90F1EF' },
  van:          { glb: 'bus_submarine_chibi',         pitch: 20, yaw: -32, roll: 4,  tint: '#FFD166' },
  purifier:     { glb: 'pearl_purifier',              pitch: 20, yaw: -26, roll: 4,  tint: '#90F1EF' },
  workbench:    { glb: 'station_workbench',           pitch: 22, yaw: -28, roll: 4,  tint: '#E6B382' },
  compost:      { glb: 'station_compost',             pitch: 22, yaw: -28, roll: 4,  tint: '#80ED99' },
  shipping_box: { glb: 'shipping_box',                pitch: 22, yaw: -28, roll: 4,  tint: '#F4A261' },
  wardrobe:     { glb: 'hat_flower',                  pitch: 22, yaw: -24, roll: 5,  tint: '#FF9EBB' },
  music:        { glb: 'hat_jellyfish',               pitch: 20, yaw: -24, roll: 5,  tint: '#C77DFF' },
  music_mute:   { glb: 'hat_beret',                   pitch: 20, yaw: -24, roll: 5,  tint: '#CFC4B6' },
  gift:         { glb: 'seed_jewel_heart',            pitch: 20, yaw: -24, roll: 6,  tint: '#FF7B8B' },
  shell:        { glb: 'item_rainbow_shell',          pitch: 22, yaw: -26, roll: 6,  tint: '#FF9EBB' },
  star_berry:   { glb: 'item_star_berry',             pitch: 22, yaw: -24, roll: 6,  tint: '#FFD166' },
  flower:       { glb: 'item_crystal_flower',         pitch: 22, yaw: -24, roll: 6,  tint: '#90F1EF' },
  sunflower:    { glb: 'flower_sunflower_cluster',    pitch: 24, yaw: -24, roll: 5,  tint: '#FFD166' },
  mango:        { glb: 'fruit_golden_mango',          pitch: 22, yaw: -26, roll: 6,  tint: '#FFB703' },
  apple:        { glb: 'fruit_ruby_apple',            pitch: 22, yaw: -26, roll: 6,  tint: '#FF5C77' },
  peach:        { glb: 'fruit_coral_peach',           pitch: 22, yaw: -26, roll: 6,  tint: '#FF9EBB' },
  fish:         { glb: 'fish_clown_tropical',         pitch: 18, yaw: -32, roll: 5,  tint: '#FF8C42' },
  whale:        { glb: 'fish_whale_chibi',            pitch: 18, yaw: -32, roll: 5,  tint: '#56CFE1' },
  bed:          { glb: 'furn_pearl_shell_bed',        pitch: 24, yaw: -30, roll: 4,  tint: '#FFD6E0' },
  swing:        { glb: 'furn_rattan_egg_swing',       pitch: 20, yaw: -26, roll: 4,  tint: '#E6CCA3' },
  sun_amber:    { glb: 'item_sun_amber',              pitch: 22, yaw: -26, roll: 6,  tint: '#FFB703' },
  abyss_core:   { glb: 'item_abyss_core',             pitch: 22, yaw: -26, roll: 6,  tint: '#9D4EDD' },
  npc_mungchi:  { glb: 'npc_chief_otter_mungchi',     pitch: 14, yaw: -20, roll: 3,  tint: '#D9A066' },
  npc_haeri:    { glb: 'npc_helper_bunny_haeri',      pitch: 14, yaw: -20, roll: 3,  tint: '#FFC8DD' },
  npc_dori:     { glb: 'npc_craft_redpanda_dori',     pitch: 14, yaw: -20, roll: 3,  tint: '#B87449' },
  npc_popo:     { glb: 'npc_popo_otter',              pitch: 14, yaw: -20, roll: 3,  tint: '#D9A066' },
  npc_coco:     { glb: 'npc_coco_angler',             pitch: 14, yaw: -20, roll: 3,  tint: '#7BDFF2' },

  // 5. v48 아쿠아 오리지널 수족관 · 등불 야시장 · 해파리 우산 · 보물 소환 · 미니게임 · 잠수함 티하우스 3D 아이콘
  aquarium:          { glb: 'aqua_grand_aquarium_dome',       pitch: 20, yaw: -26, roll: 4,  tint: '#48CAE4' },
  umbrella:          { glb: 'prop_jellyfish_umbrella',        pitch: 22, yaw: -26, roll: 12, tint: '#80FFDB' },
  pipe_organ:        { glb: 'stage_coral_pipe_organ',         pitch: 18, yaw: -24, roll: 4,  tint: '#FF8FA3' },
  captain_table:     { glb: 'table_captain_puffer_bomb',      pitch: 24, yaw: -28, roll: 4,  tint: '#C68B59' },
  puffer_bomb:       { glb: 'prop_golden_puffer_bomb',        pitch: 18, yaw: -22, roll: 5,  tint: '#FFC43D' },
  mannequin:         { glb: 'prop_fashion_mannequin',         pitch: 18, yaw: -24, roll: 4,  tint: '#FFE5EC' },
  drink_matcha:      { glb: 'drink_matcha_pearl_latte',       pitch: 22, yaw: -26, roll: 5,  tint: '#52B788' },
  drink_hibiscus:    { glb: 'drink_coral_hibiscus_ade',       pitch: 22, yaw: -26, roll: 5,  tint: '#FF5C77' },
  drink_teapot:      { glb: 'drink_yuzu_clam_teapot',         pitch: 24, yaw: -28, roll: 4,  tint: '#FFD166' },
  drink_parfait:     { glb: 'drink_mango_cream_parfait',      pitch: 22, yaw: -24, roll: 5,  tint: '#FFB703' },
  ocarina:           { glb: 'toy_pearl_conch_ocarina',        pitch: 22, yaw: -28, roll: 8,  tint: '#FFE5EC' },
  tambourine:        { glb: 'toy_bubble_clam_tambourine',     pitch: 20, yaw: -22, roll: 10, tint: '#FF8FA3' },
  otter_plush:       { glb: 'toy_baby_otter_plush',           pitch: 16, yaw: -18, roll: 4,  tint: '#C68B59' },
  seahorse_carriage: { glb: 'carriage_golden_seahorse_chest', pitch: 20, yaw: -32, roll: 4,  tint: '#FFD166' },
  sora_horn:         { glb: 'toy_pearl_conch_ocarina',        pitch: 24, yaw:  28, roll: -10, tint: '#72EFDD' },
  pearl_dew:         { glb: 'seed_jewel_heart',               pitch: 22, yaw: -24, roll: 6,  tint: '#90F1EF' },
  sea_silk:          { glb: 'cape_manta_starlight',           pitch: 22, yaw: -26, roll: 6,  tint: '#80FFDB' },
  coral_crystal:     { glb: 'item_crystal_flower',            pitch: 24, yaw:  26, roll: -6, tint: '#FF758F' },
  crab_claw:         { glb: 'ui_coral_shovel_axe',            pitch: 20, yaw:  28, roll: 14, tint: '#FF6B7A' },
  rock_shell:        { glb: 'item_rainbow_shell',             pitch: 24, yaw: -20, roll: 4,  tint: '#FFD166' },
  starfish_hand:     { glb: 'ui_chibi_glove_hand',            pitch: 18, yaw:  20, roll: -6, tint: '#64DFDF' },
  drift_bottle:      { glb: 'pearl_purifier',                 pitch: 22, yaw: -28, roll: 12, tint: '#72EFDD' },

  // 6. v51 Hyper-Addiction 5대 하드코어 도파민 엔진 전용 3D 스튜디오 아이콘
  star_forge:        { glb: 'ui_pearl_anvil_hammer',          pitch: 24, yaw: -28, roll: -6,  tint: '#FFD166' },
  blessing_tarot:    { glb: 'item_abyss_core',                pitch: 20, yaw: -26, roll: 8,   tint: '#C77DFF' },
  night_rush:        { glb: 'drink_mango_cream_parfait',      pitch: 20, yaw: -24, roll: 6,   tint: '#FFB703' },
  boss_bounty:       { glb: 'fish_whale_chibi',               pitch: 18, yaw: -34, roll: 6,   tint: '#FFE66D' },
  synergy_mult:      { glb: 'unique_solar_fountain',          pitch: 22, yaw: -26, roll: 4,   tint: '#00F5D4' },
  penthouse_2f:      { glb: 'furn_golden_canopy_bed',         pitch: 20, yaw: -28, roll: 4,   tint: '#FFD166' },

  // 7. v58 3시즌 메인 스토리 캠페인 캐릭터 & 소품 3D 아이콘
  npc_kang_shark:    { glb: 'npc_shark_tycoon_kang',          pitch: 14, yaw: -18, roll: 3,   tint: '#4B6B8A' },
  npc_kang_apron:    { glb: 'npc_shark_apron_kang',           pitch: 14, yaw: -18, roll: 3,   tint: '#FF8FAB' },
  npc_bella:         { glb: 'npc_beluga_queen_bella',         pitch: 14, yaw: -18, roll: 3,   tint: '#F472B6' },
  npc_don_octo:      { glb: 'npc_octopus_don_octo',           pitch: 14, yaw: -18, roll: 3,   tint: '#8B5CF6' },
  npc_leblanc:       { glb: 'npc_lobster_count_leblanc',      pitch: 14, yaw: -18, roll: 3,   tint: '#E63946' },
  shark_repo_sub:    { glb: 'prop_shark_repo_sub',            pitch: 18, yaw: -32, roll: 4,   tint: '#E63946' },
  legacy_vault:      { glb: 'prop_chained_legacy_vault',      pitch: 20, yaw: -28, roll: 4,   tint: '#FFD166' },
  atlantis_monolith: { glb: 'prop_atlantis_seal_monolith',    pitch: 18, yaw: -24, roll: 3,   tint: '#00F5D4' },
  vortex_ult:        { glb: 'ui_trident_vortex_emblem',       pitch: 22, yaw: -26, roll: -6,  tint: '#00F5D4' },
  starfish_stamp:    { glb: 'ui_starfish_ink_stamp',          pitch: 24, yaw: -24, roll: 6,   tint: '#FF5D73' },
  ma_stamp:          { glb: 'ui_golden_ma_stamp',             pitch: 22, yaw: -26, roll: -8,  tint: '#FFD166' },
  shell_trophy:      { glb: 'ui_golden_shell_trophy',         pitch: 20, yaw: -22, roll: 4,   tint: '#FFE66D' },
  chapter_crest:     { glb: 'ui_saga_chapter_crest',          pitch: 18, yaw: -22, roll: 3,   tint: '#00B4D8' },
  quest:             { glb: 'ui_quest_clipboard',             pitch: 20, yaw: -22, roll: 5,   tint: '#FFD86B' },
  golden_sub:        { glb: 'bus_submarine_chibi',            pitch: 18, yaw: -36, roll: 5,   tint: '#FFE66D' },
  electric_jelly:    { glb: 'hat_jellyfish',                  pitch: 22, yaw: -22, roll: 8,   tint: '#00F5D4' }
};

// 기존 uiArtIcon 이름 -> 신규 3D GLB 아이콘 키 1:1 호환 별칭
export const LEGACY_ART_TO_3D_KEY = {
  pearl_clam: 'shell',
  sprout_leaf: 'sprout',
  love_letter: 'gift',
  aqua_compass: 'compass',
  golden_starfish: 'star_berry',
  popo_otter: 'shop',
  coco_angler: 'npc_coco',
  pearl_coin: 'coin',
  coral_tree: 'world_tree',
  life_water: 'purifier',
  coral_seed: 'seed_bag',
  shell_can: 'watering',
  coral_axe: 'axe',
  clam_shovel: 'shovel',
  kelp_seed_bag: 'seed_bag',
  coral_rod: 'rod',
  deco_hammer: 'hammer',
  pearl_pickaxe: 'pickaxe',
  hand_palm: 'hand',
  coral_plank: 'workbench',
  flower_potion: 'compost',
  golden_kelp: 'subdome',
  sea_fish: 'fish',
  oxygen_mask: 'deepsea',
  sun_amber: 'sun_amber',
  abyss_pearl: 'abyss_core',
  alchemy_pot: 'purifier',
  music_note: 'music',
  music_mute: 'music_mute',
  island_globe: 'house',
  book_pedia: 'encyclopedia',
  backpack: 'bag',
  wood_gear: 'menu',
  camera_snap: 'camera',
  wardrobe_dress: 'wardrobe'
};

const bakedIconCache = new Map();       // iconKey -> dataUrl
const bakedWithRealGLB = new Set();     // iconKey baked from actual loaded .glb
let domObserverInstalled = false;

export function resolve3DIconKey(rawKey) {
  if (!rawKey) return 'shell';
  if (UI_ICON_SPECS[rawKey]) return rawKey;
  if (LEGACY_ART_TO_3D_KEY[rawKey]) return LEGACY_ART_TO_3D_KEY[rawKey];
  // 직접 GLB 키를 넘긴 경우도 자동 지원!
  return rawKey;
}

// 부드러운 바닥 컨택트 드롭 섀도우 텍스처 (1회 생성 공유)
let contactShadowTex = null;
function getContactShadowTexture() {
  if (contactShadowTex) return contactShadowTex;
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(22, 34, 48, 0.40)');
  grad.addColorStop(0.55, 'rgba(22, 34, 48, 0.16)');
  grad.addColorStop(1, 'rgba(22, 34, 48, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  contactShadowTex = new THREE.CanvasTexture(cv);
  return contactShadowTex;
}

// 네트워크 .glb 로딩 완료 전 첫 프레임용 귀염뽀짝 3D 토이 폴백 메쉬 (절대 이모지나 빈 이미지가 뜨지 않도록 보장!)
function buildInstantToyFallback3DMesh(tintHex = '#56CFE1') {
  const g = new THREE.Group();
  const mainMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(tintHex),
    roughness: 0.24,
    metalness: 0.08
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFFDF8'),
    roughness: 0.26,
    metalness: 0.04
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFD166'),
    roughness: 0.18,
    metalness: 0.48,
    emissive: new THREE.Color('#FFE066'),
    emissiveIntensity: 0.18
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), mainMat);
  body.scale.set(1.06, 0.96, 0.88);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.075, 14, 28), creamMat);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
  star.position.set(0.14, 0.14, 0.34);
  g.add(body, rim, star);
  return g;
}

// 단일 오프스크린 256×256 Retina 스튜디오 렌더러 실행 헬퍼 (베이크 후 즉시 컨텍스트 해제 -> 메모리 누수 0%)
function withStudioBaker(workFn) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  let ren = null;
  try {
    ren = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return;
  }
  ren.setSize(256, 256, false);
  ren.setPixelRatio(1);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.24;
  ren.setClearColor(0x000000, 0);

  const sc = new THREE.Scene();

  // 고급 토이 스튜디오 3점 조명 (Warm Key + Cool Aqua Fill + Golden Back Rim)
  sc.add(new THREE.AmbientLight('#FFFDF9', 1.20));
  sc.add(new THREE.HemisphereLight('#E8FCFF', '#FFE5D9', 0.95));

  const keyLight = new THREE.DirectionalLight('#FFF6E5', 2.45);
  keyLight.position.set(3.2, 4.8, 4.4);
  sc.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#72EFDD', 1.18);
  fillLight.position.set(-3.8, 1.9, 2.5);
  sc.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#FFE066', 1.85);
  rimLight.position.set(0.4, 3.8, -4.6);
  sc.add(rimLight);

  const bottomBounce = new THREE.DirectionalLight('#FFD6E0', 0.68);
  bottomBounce.position.set(0, -3.5, 2.0);
  sc.add(bottomBounce);

  const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 60);

  try {
    workFn(ren, sc, cam, canvas);
  } finally {
    try {
      ren.renderLists?.dispose?.();
      ren.forceContextLoss();
      ren.dispose();
    } catch (_) {}
  }
}

function renderSingleIconInStudio(ren, sc, cam, canvas, key) {
  const resolved = resolve3DIconKey(key);
  const spec = UI_ICON_SPECS[resolved] || { glb: resolved, pitch: 22, yaw: -28, roll: 6, tint: '#56CFE1' };
  const glbReady = isGLBReady(spec.glb);

  let model = null;
  if (glbReady) {
    const inst = instantiateGLB(spec.glb, 1.0);
    if (inst?.wrapper) model = inst.wrapper;
  }
  const usedRealGLB = Boolean(model);
  if (!model) {
    model = buildInstantToyFallback3DMesh(spec.tint);
  }

  // 토이 광택 보강 (너무 거친 매트 재질도 손으로 만지고 싶은 에나멜/클레이 토이 질감으로 보정)
  model.traverse((node) => {
    if (node.isMesh && node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      node.material = mats.map((m) => {
        const cloned = m.clone();
        if (typeof cloned.roughness === 'number') {
          cloned.roughness = Math.min(0.42, Math.max(0.16, cloned.roughness * 0.78));
        }
        return cloned;
      });
      if (node.material.length === 1) node.material = node.material[0];
    }
  });

  const pivot = new THREE.Group();
  const rawBox = new THREE.Box3().setFromObject(model);
  if (!rawBox.isEmpty()) {
    const center = rawBox.getCenter(new THREE.Vector3());
    model.position.sub(center);
  }
  pivot.add(model);

  // 얼짱 쿼터뷰 회전 적용 (기본 pitch 22°, yaw -28°, roll 6°)
  pivot.rotation.order = 'YXZ';
  pivot.rotation.x = (spec.pitch ?? 22) * DEG;
  pivot.rotation.y = (spec.yaw ?? -28) * DEG;
  pivot.rotation.z = (spec.roll ?? 6) * DEG;

  const studioStage = new THREE.Group();
  studioStage.add(pivot);
  studioStage.updateMatrixWorld(true);

  // 회전된 상태에서 다시 바운딩 박스를 측정해 여백 12%만 남기고 정중앙 풀 프레임 피팅!
  const rotBox = new THREE.Box3().setFromObject(pivot);
  const rotCenter = rotBox.getCenter(new THREE.Vector3());
  const rotSize = rotBox.getSize(new THREE.Vector3());
  pivot.position.sub(rotCenter);

  const maxSpan = Math.max(rotSize.x, rotSize.y, 0.25);
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(maxSpan * 0.92, maxSpan * 0.42),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.72
    })
  );
  shadowDisc.position.set(0, -rotSize.y * 0.50 - maxSpan * 0.03, -rotSize.z * 0.25);
  shadowDisc.rotation.x = -Math.PI * 0.36;
  studioStage.add(shadowDisc);

  sc.add(studioStage);

  const halfFovRad = (cam.fov * 0.5) * DEG;
  // 화면의 88%(상하좌우 12% 여백)를 꽉 채우는 카메라 거리 자동 계산
  const fitHalf = (maxSpan * 0.5) / 0.86;
  const camDist = (fitHalf / Math.tan(halfFovRad)) + rotSize.z * 0.55;
  cam.position.set(0, 0.01, Math.max(0.45, camDist));
  cam.lookAt(0, -maxSpan * 0.02, 0);

  ren.render(sc, cam);
  const url = canvas.toDataURL('image/png');

  sc.remove(studioStage);
  disposeObject3DTree(pivot);
  shadowDisc.geometry.dispose();
  shadowDisc.material.dispose();

  bakedIconCache.set(resolved, url);
  if (usedRealGLB) bakedWithRealGLB.add(resolved);
  return url;
}

export function bakeAllGLBUIIcons(forceRealRefresh = false) {
  const keysToBake = [];
  for (const [k, spec] of Object.entries(UI_ICON_SPECS)) {
    const needBake = !bakedIconCache.has(k) || (forceRealRefresh && !bakedWithRealGLB.has(k) && isGLBReady(spec.glb));
    if (needBake) keysToBake.push(k);
  }
  // DOM에 직접 지정된 커스텀 GLB 키도 수집
  if (typeof document !== 'undefined') {
    document.querySelectorAll('img[data-glb-ui-icon]').forEach((img) => {
      const rk = resolve3DIconKey(img.dataset.glbUiIcon);
      const glbName = UI_ICON_SPECS[rk]?.glb || rk;
      const need = !bakedIconCache.has(rk) || (forceRealRefresh && !bakedWithRealGLB.has(rk) && isGLBReady(glbName));
      if (need && !keysToBake.includes(rk)) keysToBake.push(rk);
    });
  }

  if (keysToBake.length > 0) {
    withStudioBaker((ren, sc, cam, canvas) => {
      for (const k of keysToBake) {
        renderSingleIconInStudio(ren, sc, cam, canvas, k);
      }
    });
  }

  hydrateAll3DUIIcons();
}

export function getBaked3DIconUrl(rawKey) {
  const k = resolve3DIconKey(rawKey);
  const glbName = UI_ICON_SPECS[k]?.glb || k;
  if (!bakedIconCache.has(k) || (!bakedWithRealGLB.has(k) && isGLBReady(glbName))) {
    withStudioBaker((ren, sc, cam, canvas) => {
      renderSingleIconInStudio(ren, sc, cam, canvas, k);
    });
  }
  return bakedIconCache.get(k) || '';
}

// STEP 1 (v68): 빈 이미지/깨진 박스 0% 보장 — 카테고리별 즉시 렌더링 듀얼톤 SVG 폴백 & ensureValidThumbnail 재시도
const FALLBACK_CATEGORY_SVG = {
  coin: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE885"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs><circle cx="20" cy="20" r="16" fill="url(#g)" stroke="#8A4B08" stroke-width="2.5"/><circle cx="20" cy="20" r="10" fill="none" stroke="#FFF8DC" stroke-width="1.8"/><circle cx="15" cy="14" r="3" fill="#FFF" opacity="0.8"/></svg>'),
  fish: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#72EFDD"/><stop offset="100%" stop-color="#0096C7"/></linearGradient></defs><ellipse cx="22" cy="20" rx="13" ry="9" fill="url(#g)" stroke="#0B4F6C" stroke-width="2.2"/><polygon points="9,20 3,12 3,28" fill="#FFD86B" stroke="#0B4F6C" stroke-width="2"/><circle cx="28" cy="18" r="2.2" fill="#FFF"/></svg>'),
  plant: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#74C69D"/><stop offset="100%" stop-color="#1B4332"/></linearGradient></defs><circle cx="20" cy="17" r="12" fill="url(#g)" stroke="#1B4332" stroke-width="2"/><rect x="17" y="25" width="6" height="10" rx="3" fill="#8D5524"/><circle cx="16" cy="14" r="3" fill="#FF7E7E"/><circle cx="24" cy="16" r="3" fill="#FFD86B"/></svg>'),
  npc: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFD86B"/><stop offset="100%" stop-color="#F4A261"/></linearGradient></defs><circle cx="20" cy="18" r="12" fill="url(#g)" stroke="#6B3A1E" stroke-width="2.2"/><circle cx="15" cy="17" r="2" fill="#243B53"/><circle cx="25" cy="17" r="2" fill="#243B53"/><path d="M16 23 Q20 26 24 23" fill="none" stroke="#6B3A1E" stroke-width="2" stroke-linecap="round"/></svg>'),
  default: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3CF0C5"/><stop offset="100%" stop-color="#0077B6"/></linearGradient></defs><rect x="5" y="5" width="30" height="30" rx="10" fill="url(#g)" stroke="#0B3B59" stroke-width="2.2"/><circle cx="20" cy="20" r="7" fill="#FFFDF8" opacity="0.9"/></svg>')
};

function getInstantFallbackSvgDataUrl(key = '') {
  const s = String(key || '').toLowerCase();
  if (/coin|gold|shop|chest|stamp|trophy/.test(s)) return FALLBACK_CATEGORY_SVG.coin;
  if (/fish|whale|manta|deepsea|harpoon|boss|aqua/.test(s)) return FALLBACK_CATEGORY_SVG.fish;
  if (/tree|fruit|berry|peach|mango|apple|flower|seed|sprout|farm|crop/.test(s)) return FALLBACK_CATEGORY_SVG.plant;
  if (/npc|mungchi|haeri|coco|dori|bella|octo|leblanc|kang/.test(s)) return FALLBACK_CATEGORY_SVG.npc;
  return FALLBACK_CATEGORY_SVG.default;
}

if (typeof window !== 'undefined') {
  window.__aquariaFallbackIconUrl = FALLBACK_CATEGORY_SVG.default;
}

export function ensureValidThumbnail(imgEl, rawKey) {
  if (!imgEl) return;
  const k = resolve3DIconKey(rawKey || imgEl.dataset?.glbUiIcon);
  const url = bakedIconCache.get(k);
  if (url && url.length > 64) {
    if (imgEl.getAttribute('src') !== url) imgEl.setAttribute('src', url);
  } else {
    const fb = getInstantFallbackSvgDataUrl(k);
    if (!imgEl.getAttribute('src')) imgEl.setAttribute('src', fb);
  }
}

export function render3DUIIcon(rawKey, size = 24, extraClass = '') {
  const k = resolve3DIconKey(rawKey);
  const src = bakedIconCache.get(k) || getInstantFallbackSvgDataUrl(k);
  return `<img class="pp-3d-glb-icon ${extraClass}" data-glb-ui-icon="${k}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;" alt="" draggable="false" aria-hidden="true" src="${src}" onerror="this.onerror=null;this.src=window.__aquariaFallbackIconUrl||''" />`;
}

export function hydrateAll3DUIIcons(root = typeof document !== 'undefined' ? document : null) {
  if (!root?.querySelectorAll) return;
  const imgs = root.querySelectorAll('img[data-glb-ui-icon]');
  const missingKeys = [];
  imgs.forEach((img) => {
    const k = resolve3DIconKey(img.dataset.glbUiIcon);
    const glbName = UI_ICON_SPECS[k]?.glb || k;
    if (!bakedIconCache.has(k) || (!bakedWithRealGLB.has(k) && isGLBReady(glbName))) {
      if (!missingKeys.includes(k)) missingKeys.push(k);
    }
  });
  if (missingKeys.length > 0) {
    withStudioBaker((ren, sc, cam, canvas) => {
      for (const mk of missingKeys) {
        renderSingleIconInStudio(ren, sc, cam, canvas, mk);
      }
    });
  }
  imgs.forEach((img) => {
    ensureValidThumbnail(img, img.dataset.glbUiIcon);
  });
}

export function installGLBIconDOMObserver() {
  if (domObserverInstalled || typeof document === 'undefined') return;
  domObserverInstalled = true;
  let rafPending = false;
  const obs = new MutationObserver((mutations) => {
    let hasAddedNodes = false;
    for (const m of mutations) {
      if (m.addedNodes && m.addedNodes.length > 0) {
        hasAddedNodes = true;
        break;
      }
      if (m.type === 'attributes' && m.attributeName === 'data-glb-ui-icon') {
        hasAddedNodes = true;
        break;
      }
    }
    if (hasAddedNodes && !rafPending) {
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        hydrateAll3DUIIcons();
      });
    }
  });
  obs.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-glb-ui-icon']
  });
  hydrateAll3DUIIcons();
}

// ==================== STEP 2.2: 우하단 메인 도구 & 도구변경 버튼 인터랙티브 3D Jelly Pop + 15° Wobble + 별빛 스파클 ====================
export function trigger3DButtonJellyPop(btnEl) {
  if (!btnEl || typeof document === 'undefined') return;
  btnEl.classList.remove('pp-3d-jelly-active');
  void btnEl.offsetWidth;
  btnEl.classList.add('pp-3d-jelly-active');

  // 4각 황금/아쿠아 벡터 별빛 스파클 6개 방사 (유니코드 이모지 0%)
  for (let i = 0; i < 6; i++) {
    const sp = document.createElement('span');
    sp.className = 'pp-3d-btn-sparkle';
    const ang = (i / 6) * Math.PI * 2 + (Math.random() * 0.35);
    const dist = 28 + Math.random() * 14;
    sp.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
    sp.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
    sp.style.setProperty('--sp-col', i % 2 === 0 ? '#FFE066' : '#72EFDD');
    btnEl.appendChild(sp);
    setTimeout(() => sp.remove(), 520);
  }
}
