// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 하드코어 성취감 밸런싱 · 기하급수 세계수 성장 · 산소마스크 도면/제작 2단계 · 5~8회 원정 엔드콘텐츠 유니크 레시피 · 마일스톤 체크리스트 통합 카탈로그

export const PLAYER_GENDERS = [
  {
    id: 'male',
    name: '카이 (Kai)',
    badge: '🌊 남자 개척자',
    glbKey: 'player_male',
    sub: '실버·아쿠아 투톤 헤어 · 연금술 잠수 탐험가'
  },
  {
    id: 'female',
    name: '마린 (Marine)',
    badge: '🌺 여자 개척자',
    glbKey: 'player_female',
    sub: '코랄핑크·시안 진주 헤어 · 심해 진주 연금술사'
  }
];

// ==================== STEP 1.3: 산소마스크 1단계 & 2단계 강화 해금 조건 & 산소 소모율 ====================
export const OXYGEN_MASK_TIERS = [
  {
    tier: 1,
    id: 'gear_oxygen_mask_mk1',
    blueprintId: 'blueprint_oxygen_mk1',
    glbKey: 'gear_oxygen_mask_mk1',
    name: '버블 테더 산소마스크',
    shortName: '1단계 산소마스크',
    unlockTitle: '✨ NEW GEAR UNLOCKED : 아쿠아 브리더 산소마스크',
    reqWorldTreeLevel: 3,
    reqMissionIds: ['quest_1_pure_water', 'quest_2_craft_sapling', 'quest_3_sea_harvest'],
    reqPopoStarOrders: 3,
    blueprintPriceCoins: 4500,
    craftMaterials: {
      pure_water: 5,
      crafted_plank: 10,
      deep_pearl: 5
    },
    maxOxygen: 100,
    drainSkyIslandPerSec: 1.2,
    drainAbyssPerSec: 1.65,
    actionOxygenCost: 3.0,
    allowsAbyssSafe: false,
    accentHex: '#48CAE4'
  },
  {
    tier: 2,
    id: 'gear_abyss_helmet_mk2',
    blueprintId: 'blueprint_oxygen_mk2',
    glbKey: 'gear_abyss_helmet_mk2',
    name: '심해 프리즘 잠수 헬멧',
    shortName: '2단계 프리즘 헬멧',
    unlockTitle: '👑 LEGENDARY GEAR : 심해 프리즘 잠수 헬멧',
    reqWorldTreeLevel: 5,
    reqMissionIds: ['quest_1_pure_water', 'quest_2_craft_sapling', 'quest_3_sea_harvest', 'quest_4_sky_island'],
    reqPopoStarOrders: 3,
    blueprintPriceCoins: 18000,
    craftMaterials: {
      solar_amber_crystal: 8,
      solar_devil_fruit: 5
    },
    maxOxygen: 100,
    drainSkyIslandPerSec: 0.28,
    drainAbyssPerSec: 0.38,
    actionOxygenCost: 0.8,
    allowsAbyssSafe: true,
    accentHex: '#F4D35E'
  }
];

export const ABYSSAL_NPCS = [
  {
    id: 'coco',
    glbKey: 'npc_coco_angler',
    fallbackGlbKey: 'coco',
    name: '코코 (Coco)',
    title: '초롱아귀 정령 가이드',
    pos: { x: 2.8, z: 2.4 },
    rotY: -0.45,
    line: '맨손으로 해류 원수와 모래·산호 가지를 모아 생명수를 여과하면 소라 물뿌리개와 도끼를 얻을 수 있어요!'
  },
  {
    id: 'popo',
    glbKey: 'npc_popo_otter',
    fallbackGlbKey: 'coco',
    name: '포포 (Popo)',
    title: '심해 마켓 해달 상인',
    pos: { x: 9.8, z: -5.4 },
    rotY: -0.52,
    isMerchant: true,
    line: '산호 세계수 Lv.3과 제 스타 오더 의뢰 3회를 완수하시면 [산소마스크 도면(4,500 G)]을 내어드릴게요!'
  },
  {
    id: 'toto',
    glbKey: 'npc_toto_turtle',
    fallbackGlbKey: 'coco',
    name: '토토 (Toto)',
    title: '산호 등껍질 아기 바다거북',
    pos: { x: -5.8, z: 8.6 },
    rotY: 0.65,
    patrolRadius: 2.8,
    line: '결계 밖 원정지에서는 산소가 1.2%/초씩 줄어들어요! 곳곳의 [산소 간헐천]이나 [산소 리필 포션]을 꼭 활용하세요!'
  },
  {
    id: 'lulu',
    glbKey: 'npc_lulu_octo',
    fallbackGlbKey: 'coco',
    name: '루루 (Lulu)',
    title: '진주 왕관 분홍 덤보문어',
    pos: { x: 11.4, z: 9.2 },
    rotY: -1.1,
    patrolRadius: 2.4,
    floatBob: true,
    line: '햇살 부유섬과 초심해 해구를 여러 번 왕복해 재료를 모아야 4대 전설 유니크와 2층 크리스탈 궁전을 완성할 수 있답니다~'
  }
];

// 해달 포포의 스타 오더 3단계 연속 의뢰 + 주민 의뢰 (산소마스크 1단계 해금 필수 요건!)
export const AQUARIA_STAR_ORDERS = [
  {
    id: 'popo_order_1',
    isPopoOrder: true,
    npcId: 'popo',
    npcName: '포포 의뢰 1차 (해달 상인)',
    glbKey: 'npc_popo_otter',
    title: '⭐ 포포 스타 오더 1 : 정제 생명수 & 산호 판재 조달',
    inputs: { pure_water: 2, crafted_plank: 2 },
    rewardCoins: 650,
    rewardExp: 45
  },
  {
    id: 'popo_order_2',
    isPopoOrder: true,
    npcId: 'popo',
    npcName: '포포 의뢰 2차 (해달 상인)',
    glbKey: 'npc_popo_otter',
    title: '⭐ 포포 스타 오더 2 : 황금 진주해초 & 발광 영양제 납품',
    inputs: { golden_rice: 3, forest_fertilizer: 2 },
    rewardCoins: 1150,
    rewardExp: 65
  },
  {
    id: 'popo_order_3',
    isPopoOrder: true,
    npcId: 'popo',
    npcName: '포포 의뢰 3차 (해달 상인)',
    glbKey: 'npc_popo_otter',
    title: '⭐ 포포 스타 오더 3 : 심해 진주 & 아쿠아 활력 에센스',
    inputs: { deep_pearl: 2, deep_sea_essence: 2 },
    rewardCoins: 1850,
    rewardExp: 90
  },
  {
    id: 'order_coco_stew',
    isPopoOrder: false,
    npcId: 'coco',
    npcName: '코코 (초롱아귀 정령)',
    glbKey: 'npc_coco_angler',
    title: '⭐ 스타 오더 : 진주 해초 보양 수프 & 코랄초',
    inputs: { sea_kelp_stew: 2, honey_carrot: 2 },
    rewardCoins: 1450,
    rewardExp: 75
  },
  {
    id: 'order_toto_sky',
    isPopoOrder: false,
    npcId: 'toto',
    npcName: '토토 (아기 바다거북)',
    glbKey: 'npc_toto_turtle',
    title: '⭐ 스타 오더 : 햇살 부유섬의 호박석 & 황금 깃털',
    inputs: { solar_amber_crystal: 3, windbird_golden_feather: 2 },
    rewardCoins: 3600,
    rewardExp: 130
  },
  {
    id: 'order_lulu_abyss',
    isPopoOrder: false,
    npcId: 'lulu',
    npcName: '루루 (분홍 덤보문어)',
    glbKey: 'npc_lulu_octo',
    title: '⭐ 스타 오더 : 심연 흑진주 & 리바이어던 비늘',
    inputs: { kraken_black_pearl: 3, leviathan_glow_scale: 2 },
    rewardCoins: 4800,
    rewardExp: 160
  }
];

// ==================== STEP 1.1: 경제 밸런싱 (단순 채집물 5~12 G 하향 vs 다단계 정제/요리/세공품 고부가가치화) ====================
export const CRAFT_MATERIALS = [
  // 기본 해수·해변 원자재 (단순 줍기 판매가 5~12 G)
  { id: 'brine_water', name: '심해 원수', icon: '🌊', glbKey: 'pearl_purifier', group: '해수·원자재', dna: 'sea', dnaPts: 4, rarity: 'common', hex: '#3FA2DC', bgHex: '#E6F6FC', basePrice: 5, isRawOnly: true },
  { id: 'fine_sand', name: '진주 고운 모래', icon: '🏖️', glbKey: 'item_coral_branch', group: '해수·원자재', dna: 'mineral', dnaPts: 5, rarity: 'common', hex: '#E9C46A', bgHex: '#FCF4E3', basePrice: 7, isRawOnly: true },
  { id: 'twig', name: '발광 산호 가지', icon: '🌺', glbKey: 'item_coral_branch', group: '산호·원자재', dna: 'forest', dnaPts: 5, rarity: 'common', hex: '#FF8FA3', bgHex: '#FFF0F3', basePrice: 6, isRawOnly: true },
  { id: 'wildflower', name: '유리 말미잘 꽃', icon: '🌸', glbKey: 'item_sea_flower', group: '산호·원자재', dna: 'blossom', dnaPts: 6, rarity: 'common', hex: '#56CFE1', bgHex: '#E8FBF8', basePrice: 10, isRawOnly: true },
  { id: 'clover', name: '진주 해초 잎', icon: '🌿', glbKey: 'crop', group: '산호·원자재', dna: 'blossom', dnaPts: 6, rarity: 'common', hex: '#38A395', bgHex: '#E6F7F5', basePrice: 8, isRawOnly: true },
  { id: 'wood', name: '해초 거목 원목', icon: '🌳', glbKey: 'kelp_tree', group: '산호·원자재', dna: 'forest', dnaPts: 8, rarity: 'common', hex: '#2E8B7E', bgHex: '#E8F6F3', basePrice: 12, isRawOnly: true },
  { id: 'acorn', name: '진주 씨앗방울', icon: '💧', glbKey: 'crop', group: '산호·원자재', dna: 'forest', dnaPts: 8, rarity: 'common', hex: '#64DFDF', bgHex: '#EBF9FB', basePrice: 9 },
  { id: 'seaweed', name: '에메랄드 해조류', icon: '🌿', glbKey: 'kelp_tree', group: '바다·원자재', dna: 'sea', dnaPts: 7, rarity: 'common', hex: '#38A395', bgHex: '#E6F7F5', basePrice: 9 },
  { id: 'star_shell', name: '무지개 진주조개', icon: '🐚', glbKey: 'shell_house', group: '바다·원자재', dna: 'sea', dnaPts: 10, rarity: 'uncommon', hex: '#FF9F9B', bgHex: '#FFF1F0', basePrice: 12 },
  { id: 'dew_drop', name: '산소 진주방울', icon: '💧', glbKey: 'gear_oxygen_mask_mk1', group: '바다·원자재', dna: 'sea', dnaPts: 10, rarity: 'common', hex: '#48CAE4', bgHex: '#EBF9FB', basePrice: 10 },
  { id: 'herb_berry', name: '심해 소용돌이 열매', icon: '🍇', glbKey: 'fruit_abyss_swirl', group: '산호·열매', dna: 'sea', dnaPts: 14, rarity: 'uncommon', hex: '#7209B7', bgHex: '#F3E8FF', basePrice: 16 },
  { id: 'cream_sand', name: '해저 샌드스톤', icon: '💎', glbKey: 'item_coral_branch', group: '광물·원자재', dna: 'mineral', dnaPts: 10, rarity: 'common', hex: '#D8C8B8', bgHex: '#F7F5EE', basePrice: 11 },
  { id: 'terracotta', name: '산호 점토', icon: '🧱', glbKey: 'item_sea_flower', group: '광물·원자재', dna: 'forest', dnaPts: 10, rarity: 'common', hex: '#E07A5F', bgHex: '#FCF0E8', basePrice: 11 },
  { id: 'silk_ribbon', name: '해류 비단 섬유', icon: '🧶', glbKey: 'cape_manta_starlight', group: '산호·섬유', dna: 'blossom', dnaPts: 14, rarity: 'uncommon', hex: '#90E0EF', bgHex: '#ECF9FC', basePrice: 28 },

  // 다단계 정제 · 요리 · 세공 고부가가치 완제품!
  { id: 'pure_water', name: '정제된 생명수', icon: '💧', glbKey: 'tool_watering_can', group: '정제 완제품', dna: 'sea', dnaPts: 24, rarity: 'uncommon', hex: '#48CAE4', bgHex: '#E6F8FC', basePrice: 68, isRefined: true, feedCat: 'water' },
  { id: 'crafted_plank', name: '발광 산호 각목', icon: '⚒️', glbKey: 'station_workbench', group: '정제 완제품', dna: 'forest', dnaPts: 34, rarity: 'uncommon', hex: '#D4A373', bgHex: '#FCF2E6', basePrice: 115, isRefined: true, feedCat: 'plank_gem' },
  { id: 'deep_pearl', name: '심해 진주', icon: '⚪', glbKey: 'pearl_purifier', group: '세공 보석', dna: 'sea', dnaPts: 42, rarity: 'rare', hex: '#FFFDF8', bgHex: '#F0F9FF', basePrice: 240, isRefined: true, feedCat: 'plank_gem' },
  { id: 'forest_fertilizer', name: '산호 발광 영양제', icon: '✨', glbKey: 'station_compost', group: '정제 완제품', dna: 'blossom', dnaPts: 38, rarity: 'rare', hex: '#38A395', bgHex: '#E6FAF5', basePrice: 145, isRefined: true, feedCat: 'crop' },
  { id: 'sea_kelp_stew', name: '진주 해초 보양 수프', icon: '🍲', glbKey: 'station_compost', group: '해저 요리', dna: 'blossom', dnaPts: 54, rarity: 'rare', hex: '#FFB703', bgHex: '#FFF8E6', basePrice: 340, isRefined: true, feedCat: 'crop' },
  { id: 'deep_sea_essence', name: '아쿠아 활력 에센스', icon: '🧪', glbKey: 'station_purifier', group: '정제 완제품', dna: 'sea', dnaPts: 62, rarity: 'rare', hex: '#0096C7', bgHex: '#E6F4FC', basePrice: 390, isRefined: true, feedCat: 'fish' },
  { id: 'oxygen_refill_potion', name: '산소 리필 포션 (+55%)', icon: '💧', glbKey: 'gear_oxygen_mask_mk1', group: '원정 소모품', dna: 'sea', dnaPts: 20, rarity: 'uncommon', hex: '#00F5D4', bgHex: '#E6FFFA', basePrice: 180, isRefined: true },

  // 거친 원석 & 세공 프리즘 코어
  { id: 'raw_star_ore', name: '아쿠아 별빛 원석', icon: '💎', glbKey: 'item_sun_amber', group: '거친 원석', dna: 'mineral', dnaPts: 16, rarity: 'uncommon', hex: '#48CAE4', bgHex: '#EBF8FC', basePrice: 24, isRawOnly: true },
  { id: 'raw_moonstone_ore', name: '심해 문스톤 원석', icon: '💎', glbKey: 'item_abyss_core', group: '거친 원석', dna: 'mineral', dnaPts: 18, rarity: 'uncommon', hex: '#9FA8DA', bgHex: '#F0F2FA', basePrice: 28, isRawOnly: true },
  { id: 'raw_amber_ore', name: '산호 호박 원석', icon: '🟠', glbKey: 'item_sun_amber', group: '거친 원석', dna: 'mineral', dnaPts: 20, rarity: 'uncommon', hex: '#F4A261', bgHex: '#FDF6E6', basePrice: 32, isRawOnly: true },

  { id: 'star_crystal', name: '아쿠아 프리즘코어', icon: '🔮', glbKey: 'item_abyss_core', group: '세공 보석', dna: 'mineral', dnaPts: 68, rarity: 'rare', hex: '#48CAE4', bgHex: '#EBF8FE', basePrice: 360, isRefined: true, feedCat: 'plank_gem' },
  { id: 'moonstone', name: '달빛 진주코어', icon: '🌙', glbKey: 'item_abyss_core', group: '세공 보석', dna: 'mineral', dnaPts: 74, rarity: 'rare', hex: '#9FA8DA', bgHex: '#EEF0FA', basePrice: 410, isRefined: true, feedCat: 'plank_gem' },
  { id: 'sun_amber', name: '태양 프리즘코어', icon: '☀️', glbKey: 'item_sun_amber', group: '세공 보석', dna: 'mineral', dnaPts: 82, rarity: 'rare', hex: '#F4D35E', bgHex: '#FCF8E6', basePrice: 460, isRefined: true, feedCat: 'plank_gem' },

  // 🏝️ 원정지 1 『햇살 부유섬 (Sky-Surface Island)』 전용 희귀 재료 3종
  { id: 'solar_amber_crystal', name: '태양 호박석 결정', icon: '☀️', glbKey: 'item_sun_amber', group: '육지 부유섬 희귀', dna: 'mineral', dnaPts: 95, rarity: 'epic', hex: '#FFB703', bgHex: '#FFF8DB', basePrice: 520, isRefined: true, feedCat: 'plank_gem' },
  { id: 'windbird_golden_feather', name: '바람새의 황금 깃털', icon: '✨', glbKey: 'item_sun_amber', group: '육지 부유섬 희귀', dna: 'blossom', dnaPts: 95, rarity: 'epic', hex: '#F4D35E', bgHex: '#FFFDF0', basePrice: 560, isRefined: true, feedCat: 'plank_gem' },
  { id: 'solar_devil_fruit', name: '태양 불꽃 소용돌이 열매', icon: '🔥', glbKey: 'fruit_solar_devil', group: '육지 부유섬 희귀', dna: 'blossom', dnaPts: 115, rarity: 'legendary', hex: '#FB8500', bgHex: '#FFF1E0', basePrice: 680, isRefined: true, feedCat: 'crop' },

  // 🌋 원정지 2 『심연의 열수 해구 (Abyssal Trench)』 전용 전설 재료 3종
  { id: 'kraken_black_pearl', name: '크라켄의 심연 흑진주', icon: '🔮', glbKey: 'item_abyss_core', group: '초심해 해구 전설', dna: 'sea', dnaPts: 125, rarity: 'legendary', hex: '#7209B7', bgHex: '#F3E8FF', basePrice: 780, isRefined: true, feedCat: 'plank_gem' },
  { id: 'leviathan_glow_scale', name: '리바이어던 발광 비늘', icon: '🐉', glbKey: 'item_abyss_core', group: '초심해 해구 전설', dna: 'sea', dnaPts: 130, rarity: 'legendary', hex: '#00F5D4', bgHex: '#E6FFFA', basePrice: 820, isRefined: true, feedCat: 'fish' },
  { id: 'abyss_magma_crystal', name: '해저 마그마 크리스탈', icon: '🌋', glbKey: 'item_sun_amber', group: '초심해 해구 전설', dna: 'mineral', dnaPts: 140, rarity: 'legendary', hex: '#EF476F', bgHex: '#FFE8EE', basePrice: 880, isRefined: true, feedCat: 'plank_gem' },

  // 도면 & 4대 전설 유니크 완성 토큰
  { id: 'blueprint_oxygen_mk1', name: '1단계 산소마스크 도면', icon: '📜', glbKey: 'gear_oxygen_mask_mk1', group: '설계 도면', dna: 'sea', dnaPts: 30, rarity: 'epic', hex: '#48CAE4', bgHex: '#E6F8FC', basePrice: 4500, isRefined: true },
  { id: 'crystal_palace_core', name: '2층 크리스탈 궁전 코어', icon: '🏰', glbKey: 'shell_house', group: '전설 유니크', dna: 'mineral', dnaPts: 220, rarity: 'legendary', hex: '#48CAE4', bgHex: '#E8FAFF', basePrice: 3500, isRefined: true }
];

// ==================== STEP 1.4: 5~8회 이상 부유섬·초심해 원정 & 다단계 정제를 요구하는 엔드콘텐츠 4대 전설 유니크 레시피 ====================
export const UNIQUE_ALCHEMY_RECIPES = [
  {
    id: 'unique_solar_fountain_craft',
    uniqueId: 'unique_solar_fountain',
    glbKey: 'unique_solar_fountain',
    name: '태양광 오로라 분수대',
    badge: '엔드 랜드마크 · 작물 성장 2배',
    accentHex: '#FFB703',
    grantsFurnitureId: 'unique_solar_fountain',
    inputs: {
      solar_amber_crystal: 10,
      windbird_golden_feather: 6,
      kraken_black_pearl: 6,
      star_crystal: 4,
      pure_water: 8
    }
  },
  {
    id: 'unique_abyss_throne_craft',
    uniqueId: 'unique_abyss_throne',
    glbKey: 'unique_abyss_throne',
    name: '심해 군주의 산호 왕좌',
    badge: '전설 오르골 · 황금 대왕고래 소환',
    accentHex: '#7209B7',
    grantsFurnitureId: 'unique_abyss_throne',
    inputs: {
      kraken_black_pearl: 10,
      leviathan_glow_scale: 8,
      solar_devil_fruit: 6,
      crafted_plank: 12,
      moonstone: 4
    }
  },
  {
    id: 'unique_atlantis_wings_craft',
    uniqueId: 'atlantis_royal_wings',
    glbKey: 'cape_manta_starlight',
    name: '아틀란티스 로열 윙 세트',
    badge: '전설 코스튬 · 이속 +30% & 황금 깃털',
    accentHex: '#00B4D8',
    unlocksCostumeId: 'atlantis_royal_wings',
    inputs: {
      windbird_golden_feather: 12,
      leviathan_glow_scale: 10,
      abyss_magma_crystal: 6,
      deep_sea_essence: 6,
      sun_amber: 4
    }
  },
  {
    id: 'unique_crystal_palace_craft',
    uniqueId: 'crystal_palace_core',
    glbKey: 'shell_house',
    name: '2층 크리스탈 해저 궁전 코어',
    badge: '최종 진화 · 2층 유리 돔 해저 궁전',
    accentHex: '#48CAE4',
    evolvesCrystalPalace: true,
    inputs: {
      solar_amber_crystal: 12,
      abyss_magma_crystal: 12,
      kraken_black_pearl: 8,
      leviathan_glow_scale: 8,
      crafted_plank: 15
    }
  }
];

// 포포(해달 상인)의 심해 마켓 상품 목록 (도면 · 산소 포션 · 씨앗 · 수중 코스튬)
export const POPO_SEA_SHOP_ITEMS = [
  {
    id: 'shop_blueprint_mk1',
    kind: 'oxygen_blueprint',
    tier: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '1단계 산소마스크 도면',
    badge: '세계수 Lv.3 + 임무1~3 + 포포의뢰 3회',
    price: 4500
  },
  {
    id: 'shop_oxygen_mk1',
    kind: 'oxygen_gear',
    tier: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '버블 테더 산소마스크 제작',
    badge: '도면 + 생명수5 · 산호각목10 · 심해진주5',
    price: 4500
  },
  {
    id: 'shop_oxygen_mk2',
    kind: 'oxygen_gear',
    tier: 2,
    glbKey: 'gear_abyss_helmet_mk2',
    name: '2단계 프리즘 잠수 헬멧',
    badge: '세계수 Lv.5 + 18,000G + 호박석8 · 불꽃열매5',
    price: 18000
  },
  {
    id: 'shop_o2_potion',
    kind: 'item',
    itemId: 'oxygen_refill_potion',
    qty: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '산소 리필 포션 (+55% O₂)',
    badge: '원정 중 즉시 산소 보충',
    price: 180
  },
  {
    id: 'shop_hat_jellyfish',
    kind: 'cosmetic',
    accId: 'jellyfish_hood',
    glbKey: 'hat_jellyfish',
    name: '퐁퐁 발광 해파리 모자',
    badge: '수중 젤리 스쿼시 모자',
    price: 950
  },
  {
    id: 'shop_hat_coral',
    kind: 'cosmetic',
    accId: 'coral_sprout_hat',
    glbKey: 'hat_sprout_coral',
    name: '아기 산호 스프링 모자',
    badge: '통통 용수철 산호 모자',
    price: 820
  },
  {
    id: 'shop_cape_manta',
    kind: 'cosmetic',
    accId: 'manta_starlight_cape',
    glbKey: 'cape_manta_starlight',
    name: '만타가오리 은하수 망토',
    badge: '수중 유체 사인파 망토',
    price: 1650
  },
  {
    id: 'shop_shell_fountain',
    kind: 'furniture',
    furnId: 'natural_stone_fountain',
    glbKey: 'pearl_purifier',
    name: '진주 조개 분수대',
    badge: '마당 조경 가구',
    price: 680
  }
];

export const REFINERY_STATIONS = [
  {
    id: 'purifier',
    glbKey: 'pearl_purifier',
    fallbackGlbKey: 'station_purifier',
    name: '산호 진주 해수 정제기',
    shortTitle: '💧 진주 해수 정제기',
    icon: '💧',
    accentHex: '#48CAE4',
    pos: { x: -6.4, z: 1.6 },
    rotY: 0.35
  },
  {
    id: 'compost',
    glbKey: 'station_compost',
    fallbackGlbKey: 'station_compost',
    name: '발광 산호 영양·요리 조합대',
    shortTitle: '🧪 산호 영양·요리 조합대',
    icon: '🧪',
    accentHex: '#38A395',
    pos: { x: 6.2, z: 1.4 },
    rotY: -0.42
  },
  {
    id: 'workbench',
    glbKey: 'station_workbench',
    fallbackGlbKey: 'station_workbench',
    name: '3D 연금술 세공 작업대',
    shortTitle: '⚒️ 연금술 세공 작업대',
    icon: '⚒️',
    accentHex: '#F4D35E',
    pos: { x: -9.2, z: -2.8 },
    rotY: 0.48
  }
];

export const REFINERY_RECIPES = [
  {
    id: 'purify_life_water',
    stationId: 'purifier',
    outputId: 'pure_water',
    outputQty: 1,
    refillWaterCan: 5,
    glbKey: 'pearl_purifier',
    name: '정제된 생명수 (물뿌리개 충전)',
    icon: '💧',
    accentHex: '#48CAE4',
    inputs: { brine_water: 2, fine_sand: 1, twig: 1 }
  },
  {
    id: 'brew_o2_potion',
    stationId: 'purifier',
    outputId: 'oxygen_refill_potion',
    outputQty: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '산소 리필 포션 (+55% O₂)',
    icon: '💧',
    accentHex: '#00F5D4',
    inputs: { pure_water: 1, seaweed: 2 }
  },
  {
    id: 'ferment_forest_fertilizer',
    stationId: 'compost',
    outputId: 'forest_fertilizer',
    outputQty: 1,
    glbKey: 'item_sea_flower',
    name: '산호 발광 영양제',
    icon: '✨',
    accentHex: '#38A395',
    inputs: { wildflower: 2, twig: 2 }
  },
  {
    id: 'cook_sea_kelp_stew',
    stationId: 'compost',
    outputId: 'sea_kelp_stew',
    outputQty: 1,
    glbKey: 'fruit_abyss_swirl',
    name: '진주 해초 보양 수프 (고가 요리)',
    icon: '🍲',
    accentHex: '#FFB703',
    inputs: { golden_rice: 1, herb_berry: 1, pure_water: 1 }
  },
  {
    id: 'extract_deep_sea_essence',
    stationId: 'compost',
    outputId: 'deep_sea_essence',
    outputQty: 1,
    glbKey: 'fish',
    name: '아쿠아 활력 에센스 (어류 DNA)',
    icon: '🌊',
    accentHex: '#0096C7',
    inputs: { golden_rice: 1, seaweed: 1 },
    altFishAny: true
  },
  {
    id: 'mill_sturdy_plank',
    stationId: 'workbench',
    outputId: 'crafted_plank',
    outputQty: 1,
    glbKey: 'kelp_tree',
    name: '발광 산호 각목',
    icon: '⚒️',
    accentHex: '#D4A373',
    inputs: { wood: 2, twig: 1 }
  },
  {
    id: 'polish_deep_pearl',
    stationId: 'workbench',
    outputId: 'deep_pearl',
    outputQty: 1,
    glbKey: 'pearl_purifier',
    name: '심해 진주 세공 (마스크 핵심 재료)',
    icon: '⚪',
    accentHex: '#90E0EF',
    inputs: { star_shell: 2, pure_water: 1 }
  },
  {
    id: 'forge_star_prism_core',
    stationId: 'workbench',
    outputId: 'star_crystal',
    outputQty: 1,
    glbKey: 'item_abyss_core',
    name: '아쿠아 프리즘코어',
    icon: '🔮',
    accentHex: '#48CAE4',
    inputs: { raw_star_ore: 2, pure_water: 1 }
  },
  {
    id: 'forge_moon_prism_core',
    stationId: 'workbench',
    outputId: 'moonstone',
    outputQty: 1,
    glbKey: 'item_abyss_core',
    name: '달빛 진주코어',
    icon: '🌙',
    accentHex: '#9FA8DA',
    inputs: { raw_moonstone_ore: 2, pure_water: 1 }
  },
  {
    id: 'forge_amber_prism_core',
    stationId: 'workbench',
    outputId: 'sun_amber',
    outputQty: 1,
    glbKey: 'item_sun_amber',
    name: '태양 프리즘코어',
    icon: '☀️',
    accentHex: '#F4D35E',
    inputs: { raw_amber_ore: 2, pure_water: 1 }
  }
];

export const RARE_MINERAL_EDITIONS = [
  {
    mineralId: 'star_crystal',
    editionId: 'crystal_prism',
    icon: '🔮',
    glbKey: 'item_abyss_core',
    mineralName: '아쿠아 프리즘코어',
    editionName: '크리스탈 산호 소라채',
    badgeColor: '#48CAE4',
    bonusMult: 1.5
  },
  {
    mineralId: 'moonstone',
    editionId: 'moon_starsea',
    icon: '🌙',
    glbKey: 'item_abyss_core',
    mineralName: '달빛 진주코어',
    editionName: '진주 달빛 소라채',
    badgeColor: '#9FA8DA',
    bonusMult: 1.65
  },
  {
    mineralId: 'sun_amber',
    editionId: 'golden_atelier',
    icon: '☀️',
    glbKey: 'item_sun_amber',
    mineralName: '태양 프리즘코어',
    editionName: '황금 산호 아틀리에',
    badgeColor: '#F4D35E',
    bonusMult: 2.0
  },
  {
    mineralId: 'crystal_palace_core',
    editionId: 'crystal_palace_2f',
    icon: '🏰',
    glbKey: 'shell_house',
    mineralName: '2층 크리스탈 궁전 코어',
    editionName: '2층 크리스탈 해저 궁전',
    badgeColor: '#00F5D4',
    bonusMult: 3.0
  }
];

export const PLANET_ORIGINS = [
  {
    id: 'aquaria',
    name: '🌺 발광 심해 산호 왕국 · 아쿠아리아',
    groundHex: '#38A395',
    cliffHex: '#D8C8B8',
    waterHex: '#48CAE4',
    skyDay: '#1E96B8',
    fogDay: '#7BDFF2'
  }
];

export const SEASONS = [
  { id: 'spring', label: '💧 산호 개화기', foliageHex: '#2E8B7E', goldFoliageHex: '#F4D35E' }
];

// ==================== STEP 1.2: 『산호 세계수』 기하급수 EXP (100 ➔ 350 ➔ 900 ➔ 2,200) & 복합 재료 투입 요건 ====================
// 각 단계는 reqExp + 누적 복합 투입(급수 waterCount, 농작물 cropFed, 각목/세공보석 plankGemFed, 심해어류 fishFed)을 모두 충족해야 진화!
export const WISH_SEED_STAGES = [
  { level: 0, reqExp: 0, title: '빈 산호 제단', scale: 0.0, reqComposite: { water: 0, crop: 0, plank_gem: 0, fish: 0 } },
  { level: 1, reqExp: 20, title: '진주 산호 새싹', scale: 0.92, reqComposite: { water: 0, crop: 0, plank_gem: 0, fish: 0 } },
  { level: 2, reqExp: 120, deltaExp: 100, title: '발광 아쿠아 묘목', scale: 1.48, reqComposite: { water: 3, crop: 1, plank_gem: 2, fish: 0 } },
  { level: 3, reqExp: 470, deltaExp: 350, title: '산소 방울 결계수', scale: 2.05, reqComposite: { water: 7, crop: 4, plank_gem: 5, fish: 2 } },
  { level: 4, reqExp: 1370, deltaExp: 900, title: '심해 프리즘 성소수', scale: 2.45, reqComposite: { water: 12, crop: 8, plank_gem: 9, fish: 5 } },
  { level: 5, reqExp: 3570, deltaExp: 2200, title: '아쿠아리아 산호 세계수', scale: 2.82, reqComposite: { water: 18, crop: 14, plank_gem: 15, fish: 9 } }
];

export const NATURAL_TREE_TONES = {
  deep_green: {
    id: 'deep_green',
    mainHex: '#277A6E',
    hiHex: '#52B6A6',
    trunkHex: '#7A6352'
  },
  sunlit_gold: {
    id: 'sunlit_gold',
    mainHex: '#C9A842',
    hiHex: '#F4D35E',
    trunkHex: '#B5A898'
  }
};

export const WORLD_TREE_DNA_SPECS = {
  sea: {
    id: 'sea',
    name: '🌊 아쿠아 해류',
    shortLabel: '해류·어류',
    trunkHex: '#5C7C88',
    leafBaseHex: '#2EC4B6',
    leafHiHex: '#90F1EF',
    auraHex: '#80FFDB',
    titlePrefix: '청아한 해류의',
    titleNoun: '산호 세계수'
  },
  forest: {
    id: 'forest',
    name: '🌺 에메랄드 산호',
    shortLabel: '산호·각목',
    trunkHex: '#6E5A4F',
    leafBaseHex: '#38A395',
    leafHiHex: '#80ED99',
    auraHex: '#A8F9FF',
    titlePrefix: '생명이 숨쉬는',
    titleNoun: '진주 세계수'
  },
  mineral: {
    id: 'mineral',
    name: '💎 심해 프리즘',
    shortLabel: '보석·진주',
    trunkHex: '#6E6888',
    leafBaseHex: '#48CAE4',
    leafHiHex: '#CAF0F8',
    auraHex: '#BDE0FE',
    titlePrefix: '프리즘 빛결의',
    titleNoun: '크리스탈 세계수'
  },
  blossom: {
    id: 'blossom',
    name: '🌸 코랄 오로라',
    shortLabel: '작물·요리',
    trunkHex: '#A69088',
    leafBaseHex: '#FF8FA3',
    leafHiHex: '#FFE5EC',
    auraHex: '#FFD6E0',
    titlePrefix: '찬란한 코랄빛',
    titleNoun: '오로라 세계수'
  }
};

export function computeWorldTreeProfile(wtState) {
  const dna = wtState?.dna || { forest: 0, sea: 0, mineral: 0, blossom: 0 };
  const entries = Object.entries(WORLD_TREE_DNA_SPECS).map(([k, spec]) => ({
    key: k,
    pts: Math.max(0, Number(dna[k] || 0)),
    spec
  }));
  const total = entries.reduce((acc, e) => acc + e.pts, 0);
  entries.sort((a, b) => b.pts - a.pts);

  const primary = total > 0 ? entries[0] : { key: 'sea', pts: 1, spec: WORLD_TREE_DNA_SPECS.sea };
  const secondary = total > 0 && entries[1].pts >= Math.max(12, total * 0.24) ? entries[1] : null;

  const ratios = {
    forest: total > 0 ? dna.forest / total : 0.25,
    sea: total > 0 ? dna.sea / total : 0.75,
    mineral: total > 0 ? dna.mineral / total : 0,
    blossom: total > 0 ? dna.blossom / total : 0
  };

  const lv = wtState?.level || 0;
  const stageMeta = WISH_SEED_STAGES.find((s) => s.level === lv) || WISH_SEED_STAGES[0];
  let customTitle = stageMeta.title;
  if (lv >= 2) {
    customTitle = secondary
      ? `${secondary.spec.titlePrefix} ${primary.spec.titleNoun}`
      : `${primary.spec.titlePrefix} ${primary.spec.titleNoun}`;
  }

  return {
    level: lv,
    exp: wtState?.exp || 0,
    stageMeta,
    totalDna: total,
    ratios,
    primaryKey: primary.key,
    primarySpec: primary.spec,
    secondaryKey: secondary ? secondary.key : null,
    secondarySpec: secondary ? secondary.spec : null,
    hasForestFeature: lv >= 2 && ratios.forest >= 0.20,
    hasSeaFeature: lv >= 2 && (ratios.sea >= 0.18 || total === 0),
    hasMineralFeature: lv >= 2 && ratios.mineral >= 0.20,
    hasBlossomFeature: lv >= 2 && ratios.blossom >= 0.20,
    customTitle
  };
}

export const CROPS_CATALOG = [
  { id: 'golden_rice', name: '진주 해초 모종', matureName: '황금 진주해초', daysLabel: '1일', seedCost: 15, baseSell: 115, color: '#48CAE4', stalkHex: '#38A395', growSec: 10, dna: 'sea', dnaPts: 26 },
  { id: 'honey_carrot', name: '코랄 당근초 모종', matureName: '발광 코랄초', daysLabel: '1일', seedCost: 25, baseSell: 155, color: '#FF9F9B', stalkHex: '#38A395', growSec: 12, dna: 'blossom', dnaPts: 30 },
  { id: 'star_berry', name: '방울 바다포도 모종', matureName: '별빛 바다포도', daysLabel: '2일', seedCost: 40, baseSell: 220, color: '#72EFDD', stalkHex: '#2E8B7E', growSec: 15, dna: 'sea', dnaPts: 36 },
  { id: 'honey_pumpkin', name: '호박 등불초 모종', matureName: '심해 등불호박', daysLabel: '2일', seedCost: 60, baseSell: 310, color: '#F4D35E', stalkHex: '#2E8B7E', growSec: 18, dna: 'blossom', dnaPts: 42 }
];

// STEP 1.1: 초기 시작은 오직 '✋ 맨손'만 보유! 해수 정제 및 세계수 성장에 따라 도구가 순차 해금됨
export const RADIAL_TOOLS = [
  { id: 'hand', name: '맨손', sub: '원수·모래·산호 채집 & 나무 흔들기', icon: '✋', key: '1', accent: '#48CAE4', unlockQuestId: null, unlockHint: '기본 보유 (언제나 맨손 채집 가능)' },
  { id: 'watering', name: '소라 물뿌리개', sub: '정제 생명수 급수 & 관수', icon: '💧', key: '2', accent: '#48CAE4', unlockQuestId: 'quest_1_pure_water', unlockHint: '🔒 [진주 해수 정제기] 첫 생명수 여과 시 즉시 해금' },
  { id: 'axe', name: '산호 도끼', sub: '해초 거목 벌목 · 원목 채집', icon: '🪓', key: '3', accent: '#F4A261', unlockQuestId: 'quest_1_pure_water', unlockHint: '🔒 [임무 1: 생명수 여과 2회 & 산호 새싹 급수] 완료 시 해금' },
  { id: 'shovel', name: '조개 모종삽', sub: '해저 쿠션 밭 경작', icon: '🚜', key: '4', accent: '#38A395', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '🔒 [임무 2: 세계수 Lv.2 & 산호 각목/영양제] 완료 시 해금' },
  { id: 'seed_bag', name: '해초 씨앗 주머니', sub: '진주 해초 모종 파종', icon: '🌱', key: '5', accent: '#72EFDD', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '🔒 [임무 2: 세계수 Lv.2 & 산호 각목/영양제] 완료 시 해금' },
  { id: 'rod', name: '심해 낚싯대', sub: '등급별 반항 텐션 심해어 낚시', icon: '🎣', key: '6', accent: '#00B4D8', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '🔒 [임무 2: 세계수 Lv.2 & 산호 각목/영양제] 완료 시 해금' },
  { id: 'hammer', name: '작업 망치', sub: '조경 · 지형 · 소라 하우스 증축', icon: '🔨', key: '7', accent: '#F4D35E', unlockQuestId: 'quest_3_sea_harvest', unlockHint: '🔒 [임무 3: 해초 농사·어류 수확 & 세계수 Lv.3] 완료 시 해금' },
  { id: 'pickaxe', name: '진주 곡괭이', sub: '산호 절벽 & 부유섬/초심해 채광', icon: '⛏️', key: '8', accent: '#9FA8DA', unlockQuestId: 'quest_3_sea_harvest', unlockHint: '🔒 [임무 3: 해초 농사·어류 수확 & 세계수 Lv.3] 완료 시 해금' }
];

// ==================== STEP 2.2: 마일스톤 단계별 체크리스트(① · ② · ③) & 진행률(%) 스마트 내비게이션 임무 ====================
export const PLANET_MISSIONS = [
  {
    id: 'quest_1_pure_water',
    stepNum: 1,
    title: '해수 여과 & 진주 산호 새싹 깨우기',
    unlocksTools: ['watering', 'axe'],
    unlockBannerTitle: '💧 소라 물뿌리개 & 🪓 산호 도끼 해금!',
    rewardCoins: 280,
    getSubSteps: (st) => {
      const purified = Math.min(2, st.craftStats?.purifiedWater || 0);
      const planted = (st.worldTree?.level || 0) >= 1 ? 1 : 0;
      const watered = Math.min(2, st.worldTree?.waterCount || 0);
      return [
        { label: `① 해수 채수 및 정제 생명수 여과 (${purified}/2)`, done: purified >= 2, ratio: purified / 2 },
        { label: `② 중앙 제단에 산호 세계수 씨앗 식재 (${planted}/1)`, done: planted >= 1, ratio: planted },
        { label: `③ 소라 물뿌리개로 새싹 급수 (${watered}/2)`, done: watered >= 2, ratio: watered / 2 }
      ];
    },
    check: (st) => (st.craftStats?.purifiedWater || 0) >= 2 && (st.worldTree?.level || 0) >= 1 && (st.worldTree?.waterCount || 0) >= 2,
    progressText: (st) => {
      const purified = Math.min(2, st.craftStats?.purifiedWater || 0);
      const watered = Math.min(2, st.worldTree?.waterCount || 0);
      return `생명수 여과 ${purified}/2 · 새싹 급수 ${watered}/2`;
    },
    getNavTarget: (st) => {
      if ((st.craftStats?.purifiedWater || 0) < 2 && (st.wateringCanCharges || 0) <= 0) {
        if ((st.inventory?.brine_water || 0) < 2) {
          return { kind: 'seawater_scoop', x: 0.0, z: 22.8, label: '🌊 심해 원수 맨손 채수 (2개)' };
        }
        if ((st.inventory?.fine_sand || 0) < 1) {
          return { kind: 'sand_spot', x: -5.8, z: 18.8, label: '🏖️ 진주 고운 모래 채집' };
        }
        if ((st.inventory?.twig || 0) < 1) {
          return { kind: 'twig_spot', x: -4.2, z: 4.0, label: '🌺 발광 산호 가지 채집' };
        }
        return { kind: 'station_purifier', x: -6.4, z: 1.6, label: '💧 진주 해수 정제기 여과' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌺 중앙 산호 세계수 식재·급수' };
    }
  },
  {
    id: 'quest_2_craft_sapling',
    stepNum: 2,
    title: '산호 각목·영양제 가공 & 발광 묘목(Lv.2) 달성',
    unlocksTools: ['shovel', 'seed_bag', 'rod'],
    unlockBannerTitle: '🚜 조개삽 · 🌱 해초 씨앗 · 🎣 심해 낚싯대 해금!',
    rewardCoins: 550,
    getSubSteps: (st) => {
      const pk = Math.min(3, st.craftStats?.craftedPlank || 0);
      const ft = Math.min(2, st.craftStats?.craftedFertilizer || 0);
      const wtLv = Math.min(2, st.worldTree?.level || 0);
      return [
        { label: `① 도끼 벌목 후 발광 산호 각목 제재 (${pk}/3)`, done: pk >= 3, ratio: pk / 3 },
        { label: `② 말미잘 꽃 채집 후 산호 영양제 숙성 (${ft}/2)`, done: ft >= 2, ratio: ft / 2 },
        { label: `③ 세계수 복합 투입으로 Lv.2 달성 (Lv.${wtLv}/2)`, done: wtLv >= 2, ratio: wtLv / 2 }
      ];
    },
    check: (st) => (st.craftStats?.craftedPlank || 0) >= 3 && (st.craftStats?.craftedFertilizer || 0) >= 2 && (st.worldTree?.level || 0) >= 2,
    progressText: (st) => {
      const pk = Math.min(3, st.craftStats?.craftedPlank || 0);
      const ft = Math.min(2, st.craftStats?.craftedFertilizer || 0);
      return `산호 각목 ${pk}/3 · 발광 영양제 ${ft}/2 · 세계수 Lv.${st.worldTree?.level || 0}/2`;
    },
    getNavTarget: (st) => {
      if ((st.craftStats?.craftedPlank || 0) < 3) {
        if ((st.inventory?.wood || 0) < 2 || (st.inventory?.twig || 0) < 1) {
          return { kind: 'tree_spot', x: -5.2, z: -9.4, label: '🪓 해초 거목 벌목 (원목·가지)' };
        }
        return { kind: 'station_workbench', x: -9.2, z: -2.8, label: '⚒️ 작업대에서 산호 각목 제재' };
      }
      if ((st.craftStats?.craftedFertilizer || 0) < 2) {
        if ((st.inventory?.wildflower || 0) < 2 || (st.inventory?.twig || 0) < 2) {
          return { kind: 'wildflower_spot', x: 3.4, z: 5.8, label: '🌸 유리 말미잘 꽃 채집' };
        }
        return { kind: 'station_compost', x: 6.2, z: 1.4, label: '✨ 영양 조합대 숙성' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌺 산호 세계수 복합 영양 투입' };
    }
  },
  {
    id: 'quest_3_sea_harvest',
    stepNum: 3,
    title: '해초 농사·심해 낚시 순환 & 산소 결계수(Lv.3) 성장',
    unlocksTools: ['hammer', 'pickaxe'],
    unlocksNeighborVisit: true,
    unlockBannerTitle: '🔨 작업 망치 & ⛏️ 진주 곡괭이 해금! (포포 스타 오더 & 도면 도전 개방!)',
    rewardCoins: 1200,
    getSubSteps: (st) => {
      const crops = Math.min(6, st.gatherStats?.crops || 0);
      const shipped = Math.min(6, st.gatherStats?.shipped || 0);
      const fish = Math.min(3, st.gatherStats?.fish || 0);
      const wtLv = Math.min(3, st.worldTree?.level || 0);
      return [
        { label: `① 해초 농사 수확 (${crops}/6) 및 출하 (${shipped}/6)`, done: crops >= 6 && shipped >= 6, ratio: (crops + shipped) / 12 },
        { label: `② 해류 텐션 낚시로 심해어 포획 (${fish}/3)`, done: fish >= 3, ratio: fish / 3 },
        { label: `③ 복합 재료 투입으로 산호 세계수 Lv.3 달성 (Lv.${wtLv}/3)`, done: wtLv >= 3, ratio: wtLv / 3 }
      ];
    },
    check: (st) => (st.gatherStats?.crops || 0) >= 6 && (st.gatherStats?.shipped || 0) >= 6 && (st.gatherStats?.fish || 0) >= 3 && (st.worldTree?.level || 0) >= 3,
    progressText: (st) => `농사출하 ${Math.min(6, st.gatherStats?.shipped || 0)}/6 · 심해어 ${Math.min(3, st.gatherStats?.fish || 0)}/3 · 세계수 Lv.${st.worldTree?.level || 0}/3`,
    getNavTarget: (st) => {
      if ((st.gatherStats?.crops || 0) < 6) {
        if ((st.wateringCanCharges || 0) <= 0 && (st.inventory?.pure_water || 0) <= 0) {
          return (st.inventory?.brine_water || 0) < 2
            ? { kind: 'seawater_scoop', x: 0.0, z: 22.8, label: '🌊 심해 원수 채수' }
            : { kind: 'station_purifier', x: -6.4, z: 1.6, label: '💧 정제 생명수 여과' };
        }
        return { kind: 'crop_plot', x: -10.4, z: 4.6, label: '🌾 해저 쿠션 밭 1-2-3 경작' };
      }
      if ((st.gatherStats?.fish || 0) < 3) {
        return { kind: 'fish_spot', x: 2.2, z: 23.0, label: '🎣 남쪽 해류 심해어 낚시' };
      }
      if ((st.gatherStats?.shipped || 0) < 6) {
        return { kind: 'shipping_box', x: -10.2, z: 0.4, label: '📦 진주 출하 상자 납품' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌺 산호 세계수 Lv.3 진화' };
    }
  },
  {
    id: 'quest_4_sky_island',
    stepNum: 4,
    title: '아쿠아 브리더 산소마스크 제작 & 햇살 부유섬 원정',
    unlocksTools: [],
    unlockBannerTitle: '🏝️ 햇살 부유섬 정복! (세계수 Lv.5 달성 시 2단계 프리즘 잠수 헬멧 개방!)',
    rewardCoins: 3200,
    getSubSteps: (st) => {
      const popoDone = Math.min(3, (st.completedStarOrders || []).filter((id) => id.startsWith('popo_order_')).length);
      const hasBp = (st.oxygenMaskTier || 0) >= 1 || (st.inventory?.blueprint_oxygen_mk1 || 0) >= 1 ? 1 : 0;
      const hasMask = (st.oxygenMaskTier || 0) >= 1 ? 1 : 0;
      const skyCnt = Math.min(8, st.gatherStats?.skyIslandGathered || 0);
      return [
        { label: `① 포포 스타 오더 완수 (${popoDone}/3) & 도면 구매 (${Math.min(4500, Math.floor(st.coins)).toLocaleString()}/4,500 G)`, done: popoDone >= 3 && hasBp >= 1, ratio: (popoDone / 3) * 0.5 + hasBp * 0.5 },
        { label: `② 1단계 산소마스크 제작 [생명수5·각목10·진주5] (${hasMask}/1)`, done: hasMask >= 1, ratio: hasMask },
        { label: `③ 북쪽 물기둥 게이저 ➔ 햇살 부유섬 희귀 재료 채집 (${skyCnt}/8)`, done: skyCnt >= 8, ratio: skyCnt / 8 }
      ];
    },
    check: (st) => (st.oxygenMaskTier || 0) >= 1 && (st.gatherStats?.skyIslandGathered || 0) >= 8,
    progressText: (st) => {
      const popoDone = Math.min(3, (st.completedStarOrders || []).filter((id) => id.startsWith('popo_order_')).length);
      if ((st.oxygenMaskTier || 0) < 1) {
        return `포포의뢰 ${popoDone}/3 · 도면(4,500G) & 마스크 제작(생명수5·각목10·진주5)`;
      }
      return `햇살 부유섬 희귀 채집 (${Math.min(8, st.gatherStats?.skyIslandGathered || 0)}/8)`;
    },
    getNavTarget: (st) => {
      if ((st.oxygenMaskTier || 0) < 1) {
        const hasBp = (st.inventory?.blueprint_oxygen_mk1 || 0) >= 1;
        if (!hasBp) {
          return { kind: 'sea_shop', x: 11.4, z: -6.6, label: '🐚 포포 심해 마켓 (스타오더·도면)' };
        }
        if ((st.inventory?.deep_pearl || 0) < 5) {
          return (st.inventory?.star_shell || 0) < 2
            ? { kind: 'sand_spot', x: 5.4, z: 18.8, label: '🐚 해변 무지개 진주조개 채집' }
            : { kind: 'station_workbench', x: -9.2, z: -2.8, label: '⚪ 작업대에서 심해 진주 세공' };
        }
        return { kind: 'sea_shop', x: 11.4, z: -6.6, label: '🤿 포포 마켓에서 산소마스크 제작' };
      }
      return { kind: 'geyser_portal', x: 0.0, z: -20.8, label: '🌪️ 북쪽 수면 상승 물기둥 게이저' };
    }
  },
  {
    id: 'quest_5_abyss_unique',
    stepNum: 5,
    title: '2단계 프리즘 헬멧 · 초심해 해구 원정 & 전설 유니크 융합',
    unlocksTools: [],
    unlockBannerTitle: '👑 아쿠아리아 전설의 심해 대연금술사 & 크리스탈 궁전주 등극!',
    rewardCoins: 8500,
    getSubSteps: (st) => {
      const wtLv = Math.min(5, st.worldTree?.level || 0);
      const abyssCnt = Math.min(10, st.gatherStats?.abyssGathered || 0);
      const uniqueCnt = Math.min(1, (st.craftedUniques || []).length);
      return [
        { label: `① 산호 세계수 Lv.5 성장 (Lv.${wtLv}/5) & 2단계 프리즘 헬멧 도전`, done: wtLv >= 5, ratio: wtLv / 5 },
        { label: `② 남동쪽 초심해 열수 해구 전설 재료 채집 (${abyssCnt}/10)`, done: abyssCnt >= 10, ratio: abyssCnt / 10 },
        { label: `③ 연금술 세공 작업대에서 4대 전설 유니크 융합 (${uniqueCnt}/1)`, done: uniqueCnt >= 1, ratio: uniqueCnt }
      ];
    },
    check: (st) => (st.gatherStats?.abyssGathered || 0) >= 10 && Array.isArray(st.craftedUniques) && st.craftedUniques.length >= 1,
    progressText: (st) => {
      const abyssCnt = Math.min(10, st.gatherStats?.abyssGathered || 0);
      const uniqueCnt = (st.craftedUniques || []).length;
      return `초심해 채집 ${abyssCnt}/10 · 전설 유니크 융합 ${uniqueCnt}/4`;
    },
    getNavTarget: (st) => {
      if ((st.gatherStats?.abyssGathered || 0) < 10) {
        return { kind: 'abyss_portal', x: 18.2, z: 15.6, label: '🕳️ 남동쪽 초심해 열수 해구 입구' };
      }
      return { kind: 'station_workbench', x: -9.2, z: -2.8, label: '⚒️ 3D 연금술 세공 작업대 (유니크 융합)' };
    }
  }
];

export const BUILDER_TABS = [
  { id: 'landscape', icon: '🌺', label: '산호 조경 · 해저밭' },
  { id: 'terraform', icon: '⛰️', label: '산호 절벽 · 해류길' },
  { id: 'trails', icon: '🐚', label: '진주 산책로 · 다리' },
  { id: 'structures', icon: '🏰', label: '건물 · 유니크 조형물' }
];

export const LANDSCAPE_CATALOG = [
  { id: 'plot_1x1', kind: 'farm_1x1', name: '해저 쿠션 밭 (1×1)', icon: '🌾', price: 120 },
  { id: 'plot_3x3', kind: 'farm_3x3', name: '해저 쿠션 밭 (3×3)', icon: '🚜', price: 780 },
  { id: 'tree_giant_oak', kind: 'tree', variant: 'deep_green', name: '말미잘 해초 거목', icon: '🌺', price: 240 },
  { id: 'tree_golden_ginkgo', kind: 'tree', variant: 'sunlit_gold', name: '황금 산호 해초목', icon: '✨', price: 320 },
  { id: 'bush_round_clump', kind: 'accent', variant: 'round_bush', name: '둥근 민트 해초수풀', icon: '🌿', price: 85 },
  { id: 'pot_monstera', kind: 'accent', variant: 'monstera_pot', name: '진주 말미잘 화분', icon: '🌿', price: 140 }
];

export const TERRAFORM_TOOLS = [
  { id: 'raise', icon: '⛰️', name: '샌드스톤 산호절벽 올리기', cost: 0 },
  { id: 'lower', icon: '⛏️', name: '해저 평지 낮추기', cost: 0 },
  { id: 'water', icon: '💧', name: '발광 해류 연못 파기', cost: 0 },
  { id: 'waterfall', icon: '🌊', name: '심해 물방울 폭포', cost: 0 }
];

export const TRAIL_TILES = [
  { id: 'dirt_path', icon: '🏖️', name: '골든 샌드 산책길', cost: 20 },
  { id: 'stone_path', icon: '🐚', name: '진주 자개 모자이크길', cost: 35 },
  { id: 'wood_deck', icon: '🌳', name: '산호 원목 데크', cost: 50 },
  { id: 'wood_bridge', icon: '🌉', name: '해류 아치 다리', cost: 90 },
  { id: 'erase_decal', icon: '🧹', name: '해초 벨벳 복원', cost: 0 }
];

export const SPACE_STAGES = [
  { id: 1, code: 'small', name: '소라 산호 아틀리에', subtitle: '1층 소라 하우스', cost: 0, reqMats: {}, width: 9.5, depth: 8.5, wallH: 3.6, hasLoft: false },
  { id: 2, code: 'medium', name: '진주 자개 살롱', subtitle: '중형 아쿠아 홀', cost: 2400, reqMats: { crafted_plank: 6, cream_sand: 6 }, width: 12.5, depth: 9.8, wallH: 3.8, hasLoft: false },
  { id: 3, code: 'large_loft', name: '2층 크리스탈 해저 궁전', subtitle: '2층 유리 돔 로프트', cost: 9500, reqMats: { crafted_plank: 12, star_crystal: 4, deep_pearl: 4 }, width: 15.0, depth: 11.8, wallH: 7.2, hasLoft: true, loftY: 3.55 }
];

export const ITEM_CATEGORIES = [
  { id: 'all', label: '전체', icon: '✨' },
  { id: 'unique', label: '전설 유니크', icon: '👑' },
  { id: 'outdoor', label: '해저 조형물', icon: '🐚' },
  { id: 'signature', label: '실내 가구', icon: '🛋️' },
  { id: 'clutter', label: '산호·소품', icon: '🌿' },
  { id: 'wall_ceiling', label: '창문·조명', icon: '🏮' }
];

export const FURNITURE_CATALOG = [
  {
    id: 'unique_solar_fountain', name: '태양광 오로라 분수대', category: 'unique', mountType: 'outdoor', theme: 'unique', glbKey: 'unique_solar_fountain',
    price: 0, materials: {}, requiresUniqueUnlock: true, size: [2.8, 2.8, 2.8],
    icon: '☀️', interactLabel: '무지개 햇살 기둥 기원 (주변 작물 성장 2배!)', interactType: 'solar_fountain'
  },
  {
    id: 'unique_abyss_throne', name: '심해 군주의 산호 왕좌 & 오르골', category: 'unique', mountType: 'outdoor', theme: 'unique', glbKey: 'unique_abyss_throne',
    price: 0, materials: {}, requiresUniqueUnlock: true, size: [2.4, 2.6, 2.2],
    icon: '👑', interactLabel: '산호 왕좌 착석 & 황금 대왕고래 오르골 연주!', interactType: 'abyss_throne'
  },
  {
    id: 'country_wood_cabin', name: '소라 산호 아치 별채', category: 'outdoor', mountType: 'outdoor', theme: 'sea', glbKey: 'shell_house', isHouseScale: true, requires4StageBuild: true,
    price: 1400, materials: { crafted_plank: 5, cream_sand: 4 }, size: [3.2, 3.4, 3.0],
    icon: '🐚', interactLabel: '소라 아틀리에 실내 입장', interactType: 'enter_house'
  },
  {
    id: 'stump_stool_set', name: '산호 그루터기 스툴', category: 'outdoor', mountType: 'outdoor', theme: 'sea',
    price: 120, materials: { wood: 2 }, size: [0.9, 0.55, 0.9],
    icon: '🌺', interactLabel: '산호 스툴에 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'monstera_planter_item', name: '발광 말미잘 화분', category: 'clutter', mountType: 'outdoor', theme: 'sea', glbKey: 'item_sea_flower',
    price: 150, materials: { terracotta: 2 }, size: [0.85, 1.15, 0.85],
    icon: '🌸', interactLabel: '발광 말미잘 돌보기', interactType: 'sparkle'
  },
  {
    id: 'meadow_wood_gazebo', name: '진주 조개 정자', category: 'outdoor', mountType: 'outdoor', theme: 'sea', requires4StageBuild: true,
    price: 850, materials: { crafted_plank: 3, wood: 4 }, size: [2.8, 3.0, 2.8],
    icon: '🐚', interactLabel: '진주 정자 휴식', interactType: 'sit'
  },
  {
    id: 'natural_stone_fountain', name: '진주 물방울 분수대', category: 'outdoor', mountType: 'outdoor', theme: 'sea', glbKey: 'pearl_purifier',
    price: 680, materials: { cream_sand: 3, pure_water: 2 }, size: [2.0, 1.6, 2.0],
    icon: '⛲', interactLabel: '진주 분수 물방울 감상', interactType: 'bath'
  },
  {
    id: 'oak_garden_bench', name: '산호초 벤치', category: 'outdoor', mountType: 'outdoor', theme: 'sea',
    price: 260, materials: { crafted_plank: 2 }, size: [1.65, 0.95, 0.78],
    icon: '🛋️', interactLabel: '벤치에 앉기', interactType: 'sit'
  },
  {
    id: 'rustic_wood_fence', name: '진주 산호 울타리', category: 'outdoor', mountType: 'outdoor', theme: 'sea',
    price: 110, materials: { wood: 2 }, size: [2.2, 0.95, 0.35],
    icon: '🚧', interactLabel: '울타리 점검', interactType: 'sparkle'
  },
  {
    id: 'forest_sofa', name: '진주 벨벳 소파', category: 'signature', mountType: 'floor', theme: 'sea',
    price: 540, materials: { crafted_plank: 2 }, size: [1.65, 0.95, 0.88],
    icon: '🛋️', interactLabel: '소파 앉기', interactType: 'sit'
  },
  {
    id: 'cloud_bed', name: '대합조개 진주 침대', category: 'signature', mountType: 'floor', theme: 'cloud',
    price: 720, materials: { crafted_plank: 3, deep_pearl: 1 }, size: [1.8, 1.65, 1.9],
    icon: '🛏️', interactLabel: '조개 침대 휴식', interactType: 'sit'
  },
  {
    id: 'forest_table', name: '자개 티 테이블', category: 'signature', mountType: 'floor', theme: 'tea',
    price: 420, materials: { crafted_plank: 2 }, size: [1.55, 0.72, 0.98],
    icon: '🍽️', interactLabel: '심해 티타임', interactType: 'sit'
  },
  {
    id: 'wall_vine_mirror', name: '진주 전신 피팅 거울', category: 'wall_ceiling', mountType: 'wall', theme: 'sea',
    price: 340, materials: { crafted_plank: 1 }, size: [0.8, 1.12, 0.12],
    icon: '✨', interactLabel: '수중 해류 피팅룸 열기', interactType: 'wardrobe'
  }
];

export const OMNI_GALLERY_CATALOG = [
  { id: 'gear_oxygen_mask_mk1', group: '산소 장비', name: '버블 테더 산소마스크', emoji: '🤿', glbKey: 'gear_oxygen_mask_mk1' },
  { id: 'gear_abyss_helmet_mk2', group: '산소 장비', name: '심해 프리즘 잠수 헬멧', emoji: '👑', glbKey: 'gear_abyss_helmet_mk2' },
  { id: 'deep_pearl', group: '세공 보석', name: '심해 진주', emoji: '⚪', glbKey: 'pearl_purifier' },
  { id: 'sea_kelp_stew', group: '해저 요리', name: '진주 해초 보양 수프', emoji: '🍲', glbKey: 'fruit_abyss_swirl' },
  { id: 'solar_amber_crystal', group: '육지 부유섬', name: '태양 호박석 결정', emoji: '☀️', glbKey: 'item_sun_amber' },
  { id: 'windbird_golden_feather', group: '육지 부유섬', name: '바람새의 황금 깃털', emoji: '✨', glbKey: 'item_sun_amber' },
  { id: 'solar_devil_fruit', group: '육지 부유섬', name: '태양 불꽃 소용돌이 열매', emoji: '🔥', glbKey: 'fruit_solar_devil' },
  { id: 'kraken_black_pearl', group: '초심해 해구', name: '크라켄의 심연 흑진주', emoji: '🔮', glbKey: 'item_abyss_core' },
  { id: 'leviathan_glow_scale', group: '초심해 해구', name: '리바이어던 발광 비늘', emoji: '🐉', glbKey: 'item_abyss_core' },
  { id: 'abyss_magma_crystal', group: '초심해 해구', name: '해저 마그마 크리스탈', emoji: '🌋', glbKey: 'item_sun_amber' },
  { id: 'unique_solar_fountain', group: '전설 유니크', name: '태양광 오로라 분수대', emoji: '⛲', glbKey: 'unique_solar_fountain' },
  { id: 'unique_abyss_throne', group: '전설 유니크', name: '심해 군주의 산호 왕좌', emoji: '👑', glbKey: 'unique_abyss_throne' },
  { id: 'pure_water', group: '정제 완제품', name: '정제된 생명수', emoji: '💧', glbKey: 'pearl_purifier' },
  { id: 'herb_berry', group: '산호 열매', name: '심해 소용돌이 열매', emoji: '🍇', glbKey: 'fruit_abyss_swirl' },
  { id: 'wildflower', group: '심해 식물', name: '유리 말미잘 꽃', emoji: '🌸', glbKey: 'item_sea_flower' },
  { id: 'golden_rice', group: '해저 작물', name: '황금 진주해초', emoji: '🌾', glbKey: 'crop' },
  { id: 'fish_coral_clown', group: '희귀 발광어', name: '산호 흰동가리', emoji: '🐠', glbKey: 'fish' },
  { id: 'fish_abyss_lantern', group: '전설 심해어', name: '심연 초롱심해어', emoji: '🐟', glbKey: 'fish' }
];

export const NEIGHBOR_VILLAGES = [
  {
    id: 'pearl_lagoon',
    ownerName: '세이렌',
    villageName: '🌺 진주빛 산호 라군 왕국',
    badge: '청아한 산호 세계수',
    likes: 2420,
    groundHex: '#38A395',
    cliffHex: '#D8C8B8',
    waterHex: '#48CAE4',
    houseEdition: 'crystal_prism',
    worldTree: { level: 5, exp: 3600, dna: { forest: 90, sea: 240, mineral: 80, blossom: 60 } }
  },
  {
    id: 'golden_atoll',
    ownerName: '네로',
    villageName: '☀️ 햇살 오로라 해저 아틀리에',
    badge: '황금 오로라 세계수',
    likes: 2890,
    groundHex: '#3DA89A',
    cliffHex: '#DFD0C0',
    waterHex: '#56CFE1',
    houseEdition: 'golden_atelier',
    worldTree: { level: 5, exp: 3800, dna: { forest: 70, sea: 110, mineral: 90, blossom: 230 } }
  },
  {
    id: 'atlantis_palace',
    ownerName: '아리아',
    villageName: '🏰 아틀란티스 크리스탈 궁전',
    badge: '프리즘 크리스탈 세계수',
    likes: 3540,
    groundHex: '#349B8E',
    cliffHex: '#D8C8B8',
    waterHex: '#48CAE4',
    houseEdition: 'crystal_palace_2f',
    worldTree: { level: 5, exp: 4200, dna: { forest: 60, sea: 190, mineral: 220, blossom: 80 } }
  }
];

export const DRESSUP_CATEGORIES = [
  { id: 'dress', icon: '🌊', label: '심해 한벌옷', camPreset: 'full' },
  { id: 'acc', icon: '🎐', label: '해파리모자·망토', camPreset: 'full' },
  { id: 'hair', icon: '💇', label: '헤어', camPreset: 'face' },
  { id: 'face', icon: '👁️', label: '얼굴', camPreset: 'face' },
  { id: 'top', icon: '🧥', label: '상의', camPreset: 'upper' },
  { id: 'bottom', icon: '👖', label: '하의', camPreset: 'lower' },
  { id: 'socks', icon: '🧦', label: '양말', camPreset: 'feet' },
  { id: 'shoes', icon: '👟', label: '신발', camPreset: 'feet' }
];

export const DRESSUP_PARTS = {
  dress: [
    { id: 'aqua_alchemist', name: '💧 아쿠아 진주 연금술사 세트', isAquaSignature: true, baseC1: '#38A395', baseC2: '#90F1EF' },
    { id: 'atlantis_royal_wings', name: '✨ 아틀란티스 로열 윙 아머 & 크라운', isLegendaryUnique: true, baseC1: '#00B4D8', baseC2: '#FFD166' },
    { id: 'sprout_healer', name: '🌺 산호 후드 & 별 스카프 세트', isSproutSignature: true, baseC1: '#48CAE4', baseC2: '#F4D35E' },
    { id: 'none', name: '개척자 조끼·튜닉 (기본)', isNone: true, baseC1: '#2B597A', baseC2: '#F7F5EE' },
    { id: 'apron_onepiece', name: '진주 조개 세일러 원피스', baseC1: '#48CAE4', baseC2: '#FFFDF8' },
    { id: 'atelier_coatdress', name: '산호 케이프 코트', baseC1: '#FF8FA3', baseC2: '#FFFBF5' }
  ],
  acc: [
    { id: 'jellyfish_hood', name: '🎐 퐁퐁 발광 해파리 모자', slot: 'jelly_hat', glbKey: 'hat_jellyfish', baseC1: '#72EFDD', baseC2: '#FF9F9B' },
    { id: 'coral_sprout_hat', name: '🌺 아기 산호 스프링 모자', slot: 'coral_hat', glbKey: 'hat_sprout_coral', baseC1: '#FF8FA3', baseC2: '#48CAE4' },
    { id: 'manta_starlight_cape', name: '🌌 만타가오리 은하수 망토', slot: 'fluid_cape', glbKey: 'cape_manta_starlight', baseC1: '#0077B6', baseC2: '#90E0EF' },
    { id: 'atlantis_royal_cape', name: '✨ 아틀란티스 로열 윙 & 크라운', slot: 'royal_wings', glbKey: 'cape_manta_starlight', baseC1: '#FFD166', baseC2: '#48CAE4' },
    { id: 'sprout_hood', name: '💧 진주 산호 방울 후드 & 스카프', slot: 'sprout_hood', glbKey: null, baseC1: '#48CAE4', baseC2: '#F4D35E' },
    { id: 'straw_bonnet', name: '3D 부유섬 밀짚 썬햇', slot: 'hat', glbKey: 'hat_straw', baseC1: '#E9C46A', baseC2: '#38A395' },
    { id: 'sprout_beret', name: '3D 항해사 베레모', slot: 'hat', glbKey: 'hat_beret', baseC1: '#2B597A', baseC2: '#F4D35E' },
    { id: 'flower_crown', name: '3D 산호 진주 화관', slot: 'hat', glbKey: 'hat_flower', baseC1: '#FF9F9B', baseC2: '#FFFDF5' },
    { id: 'star_backpack', name: '3D 심해 탐험 배낭', slot: 'bag', glbKey: 'bag_backpack', baseC1: '#38A395', baseC2: '#F4D35E' },
    { id: 'none', name: '미착용', isNone: true, slot: 'none', glbKey: null, baseC1: '#CCCCCC', baseC2: '#EEEEEE' }
  ],
  hair: [
    { id: 'ponytail_ribbon', name: '실버·아쿠아 투톤 쇼트', baseC1: '#C8E7F5', baseC2: '#48CAE4' },
    { id: 'star_twintail', name: '코랄핑크·시안 그라데이션', baseC1: '#FF8FA3', baseC2: '#64DFDF' },
    { id: 'leaf_pixie', name: '심해 바이올렛 보브', baseC1: '#6E5A9E', baseC2: '#9E8AC8' },
    { id: 'cloud_wave', name: '샴페인 골드 웨이브', baseC1: '#D4AF37', baseC2: '#FFF3B0' },
    { id: 'braid_crown', name: '에메랄드 해초 보브', baseC1: '#2E8B7E', baseC2: '#80FFDB' },
    { id: 'fluffy_bob', name: '진주 밀크티 보브', baseC1: '#9C7E68', baseC2: '#F7F5EE' }
  ],
  face: [
    { id: 'starry_lens', name: '맑은 아쿠아 진주 눈동자', baseC1: '#0096C7', baseC2: '#ADE8F4' },
    { id: 'emerald_forest', name: '심해 아메시스트 눈동자', baseC1: '#5C4B8A', baseC2: '#C4B5FD' },
    { id: 'honey_amber', name: '태양 호박석 눈동자', baseC1: '#D97706', baseC2: '#FDE68A' },
    { id: 'cocoa_gentle', name: '산호 로즈 눈동자', baseC1: '#E07A5F', baseC2: '#FFD6E0' }
  ],
  top: [
    { id: 'vest_shirt', name: '네이비·골드 연금술 조끼', baseC1: '#1D3557', baseC2: '#F4D35E' },
    { id: 'hoodie_crop', name: '세일러 아쿠아 케이프릿', baseC1: '#48CAE4', baseC2: '#FFFFFF' },
    { id: 'knit_cardigan', name: '진주 크림 가디건', baseC1: '#F7F5EE', baseC2: '#38A395' },
    { id: 'puff_blouse', name: '코랄 실크 튜닉', baseC1: '#FF9F9B', baseC2: '#FFFDF8' }
  ],
  bottom: [
    { id: 'denim_mini', name: '딥씨 네이비 쇼츠', baseC1: '#1D3557', baseC2: '#90E0EF' },
    { id: 'wide_cargo', name: '에메랄드 해류 팬츠', baseC1: '#38A395', baseC2: '#B8F2E6' },
    { id: 'linen_slacks', name: '진주 화이트 쇼츠', baseC1: '#F7F5EE', baseC2: '#FFFFFF' },
    { id: 'pumpkin_shorts', name: '코랄 리본 스커트쇼츠', baseC1: '#FF8FA3', baseC2: '#FFE5EC' }
  ],
  socks: [
    { id: 'knee_stripe', name: '진주 아쿠아 스트라이프', baseC1: '#FFFFFF', baseC2: '#48CAE4' },
    { id: 'loose_warmers', name: '크림 산호 워머', baseC1: '#F7F5EE', baseC2: '#FF9F9B' },
    { id: 'bare_legs', name: '맨다리', isNone: true, baseC1: '#FFE4CE', baseC2: '#FFE4CE' }
  ],
  shoes: [
    { id: 'ribbon_flats', name: '아쿠아 방수 리본 부츠', baseC1: '#0096C7', baseC2: '#F7F5EE' },
    { id: 'rain_boots', name: '샴페인 골드 다이버 부츠', baseC1: '#F4D35E', baseC2: '#FFFDF0' },
    { id: 'chunky_sneakers', name: '민트 산호 워커', baseC1: '#38A395', baseC2: '#FFFFFF' },
    { id: 'lace_boots', name: '코랄 펄 부츠', baseC1: '#FF8FA3', baseC2: '#FFFDF8' }
  ]
};

export const DRESSUP_PALETTE = [
  { id: 'aqua_cyan', name: '아쿠아 시안', hex: '#48CAE4' },
  { id: 'kelp_mint', name: '해초 벨벳 민트', hex: '#38A395' },
  { id: 'biolum_teal', name: '발광 터콰이즈', hex: '#64DFDF' },
  { id: 'deep_navy', name: '심해 네이비', hex: '#1D3557' },
  { id: 'champagne_gold', name: '샴페인 골드', hex: '#F4D35E' },
  { id: 'solar_amber', name: '태양 호박 오렌지', hex: '#FFB703' },
  { id: 'coral_pink', name: '파스텔 코랄 핑크', hex: '#FF8FA3' },
  { id: 'peach_shell', name: '진주 피치 코랄', hex: '#FF9F9B' },
  { id: 'abyss_violet', name: '심연 바이올렛', hex: '#7209B7' },
  { id: 'dumbo_lilac', name: '덤보 라일락', hex: '#9FA8DA' },
  { id: 'pearl_cream', name: '진주 자개 크림', hex: '#F7F5EE' },
  { id: 'pure_white', name: '퓨어 화이트', hex: '#FFFFFF' },
  { id: 'sandstone_beige', name: '샌드스톤 베이지', hex: '#D8C8B8' },
  { id: 'otter_caramel', name: '해달 카라멜', hex: '#9C734B' },
  { id: 'silver_mist', name: '아쿠아 실버', hex: '#C8E7F5' },
  { id: 'abyss_charcoal', name: '크라켄 차콜', hex: '#2B2D42' }
];
