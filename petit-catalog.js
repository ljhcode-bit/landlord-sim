// 아쿠아리아 — 산호 세계수의 숨결 : 상용 동화풍 감성 카피라이팅 · 3D 스탬프 수첩 · 경제/성장 밸런스 통합 카탈로그

export const PLAYER_GENDERS = [
  {
    id: 'male',
    name: '카이',
    badge: '바다 탐험가',
    glbKey: 'player_male',
    sub: '맑은 은빛 물결 머리카락'
  },
  {
    id: 'female',
    name: '마린',
    badge: '진주 공예가',
    glbKey: 'player_female',
    sub: '따스한 산호빛 머리카락'
  }
];

export const OXYGEN_MASK_TIERS = [
  {
    tier: 1,
    id: 'gear_oxygen_mask_mk1',
    blueprintId: 'blueprint_oxygen_mk1',
    glbKey: 'gear_oxygen_mask_mk1',
    name: '방울 산소마스크',
    shortName: '방울 마스크',
    unlockTitle: '바닷속 숨결, 방울 산소마스크 완성!',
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
    name: '무지개 잠수 헬멧',
    shortName: '잠수 헬멧',
    unlockTitle: '깊은 바다의 별빛, 무지개 잠수 헬멧 완성!',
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
    name: '코코',
    title: '초롱아귀 길잡이',
    pos: { x: 4.5, z: 4.2 },
    rotY: -0.45,
    line: '해변의 바닷물과 고운 모래, 산호 가지를 모아 맑은 생명수를 만들면 소라 물뿌리개를 드릴게요!'
  },
  {
    id: 'popo',
    glbKey: 'npc_popo_otter',
    fallbackGlbKey: 'coco',
    name: '포포',
    title: '조개상점 해달 상인',
    pos: { x: 21.6, z: -11.4 },
    rotY: -0.52,
    isMerchant: true,
    line: '세계수가 무럭무럭 자라고 제 작은 부탁 세 가지를 들어주시면 산소마스크 그림표를 꺼내 드릴게요!'
  },
  {
    id: 'toto',
    glbKey: 'npc_toto_turtle',
    fallbackGlbKey: 'coco',
    name: '토토',
    title: '산호 등껍질 아기거북',
    pos: { x: -9.5, z: 22.0 },
    rotY: 0.65,
    patrolRadius: 3.2,
    line: '먼 섬으로 나들이 갈 땐 보글보글 솟아나는 숨결 샘물 옆에서 숨을 고르면 든든해요!'
  },
  {
    id: 'lulu',
    glbKey: 'npc_lulu_octo',
    fallbackGlbKey: 'coco',
    name: '루루',
    title: '진주 왕관 아기문어',
    pos: { x: 20.4, z: 14.8 },
    rotY: -1.1,
    patrolRadius: 2.8,
    floatBob: true,
    line: '햇살섬과 깊은 바다의 반짝이는 보석을 차곡차곡 모으면 꿈같은 유리 궁전을 지을 수 있답니다~'
  }
];

export const AQUARIA_STAR_ORDERS = [
  {
    id: 'popo_order_1',
    isPopoOrder: true,
    npcId: 'popo',
    npcName: '해달 포포의 첫 부탁',
    glbKey: 'npc_popo_otter',
    artIcon: 'popo_otter',
    title: '가게 선반 고칠 재료',
    inputs: { pure_water: 2, crafted_plank: 2 },
    rewardCoins: 650,
    rewardExp: 45
  },
  {
    id: 'popo_order_2',
    isPopoOrder: true,
    npcId: 'popo',
    npcName: '해달 포포의 둘째 부탁',
    glbKey: 'npc_popo_otter',
    artIcon: 'popo_otter',
    title: '싱싱한 해초 꾸러미',
    inputs: { golden_rice: 3, forest_fertilizer: 2 },
    rewardCoins: 1150,
    rewardExp: 65
  },
  {
    id: 'popo_order_3',
    isPopoOrder: true,
    npcId: 'popo',
    npcName: '해달 포포의 셋째 부탁',
    glbKey: 'npc_popo_otter',
    artIcon: 'popo_otter',
    title: '반짝이는 진주 선물',
    inputs: { deep_pearl: 2, deep_sea_essence: 2 },
    rewardCoins: 1850,
    rewardExp: 90
  },
  {
    id: 'order_coco_stew',
    isPopoOrder: false,
    npcId: 'coco',
    npcName: '초롱아귀 코코',
    glbKey: 'npc_coco_angler',
    artIcon: 'coco_angler',
    title: '따끈한 해초 수프 한 그릇',
    inputs: { sea_kelp_stew: 2, honey_carrot: 2 },
    rewardCoins: 1450,
    rewardExp: 75
  },
  {
    id: 'order_toto_sky',
    isPopoOrder: false,
    npcId: 'toto',
    npcName: '아기거북 토토',
    glbKey: 'npc_toto_turtle',
    artIcon: 'sun_amber',
    title: '햇살섬의 노란 보석',
    inputs: { solar_amber_crystal: 3, windbird_golden_feather: 2 },
    rewardCoins: 3600,
    rewardExp: 130
  },
  {
    id: 'order_lulu_abyss',
    isPopoOrder: false,
    npcId: 'lulu',
    npcName: '아기문어 루루',
    glbKey: 'npc_lulu_octo',
    artIcon: 'abyss_pearl',
    title: '밤바다 흑진주 장식',
    inputs: { kraken_black_pearl: 3, leviathan_glow_scale: 2 },
    rewardCoins: 4800,
    rewardExp: 160
  }
];

export const CRAFT_MATERIALS = [
  { id: 'brine_water', name: '바닷물', icon: '💧', artIcon: 'life_water', glbKey: 'pearl_purifier', group: '바다 재료', dna: 'sea', dnaPts: 4, rarity: 'common', hex: '#3FA2DC', bgHex: '#FBF5EA', basePrice: 5, isRawOnly: true },
  { id: 'fine_sand', name: '고운 모래', icon: '🏖️', artIcon: 'pearl_clam', glbKey: 'item_coral_branch', group: '바다 재료', dna: 'mineral', dnaPts: 5, rarity: 'common', hex: '#E9C46A', bgHex: '#FCF4E3', basePrice: 7, isRawOnly: true },
  { id: 'twig', name: '산호 가지', icon: '🌺', artIcon: 'coral_tree', glbKey: 'item_coral_branch', group: '산호 재료', dna: 'forest', dnaPts: 5, rarity: 'common', hex: '#FF8FA3', bgHex: '#FFF0F3', basePrice: 6, isRawOnly: true },
  { id: 'wildflower', name: '말미잘 꽃', icon: '🌸', artIcon: 'flower_potion', glbKey: 'item_sea_flower', group: '산호 재료', dna: 'blossom', dnaPts: 6, rarity: 'common', hex: '#56CFE1', bgHex: '#FBF5EA', basePrice: 10, isRawOnly: true },
  { id: 'clover', name: '어린 해초잎', icon: '🌿', artIcon: 'sprout_leaf', glbKey: 'crop', group: '산호 재료', dna: 'blossom', dnaPts: 6, rarity: 'common', hex: '#38A395', bgHex: '#F3F8F1', basePrice: 8, isRawOnly: true },
  { id: 'wood', name: '해초 통나무', icon: '🌳', artIcon: 'coral_plank', glbKey: 'kelp_tree', group: '산호 재료', dna: 'forest', dnaPts: 8, rarity: 'common', hex: '#2E8B7E', bgHex: '#F4F7EE', basePrice: 12, isRawOnly: true },
  { id: 'acorn', name: '진주 씨앗', icon: '💧', artIcon: 'coral_seed', glbKey: 'crop', group: '산호 재료', dna: 'forest', dnaPts: 8, rarity: 'common', hex: '#64DFDF', bgHex: '#FBF7EE', basePrice: 9 },
  { id: 'seaweed', name: '푸른 해조', icon: '🌿', artIcon: 'golden_kelp', glbKey: 'kelp_tree', group: '바다 재료', dna: 'sea', dnaPts: 7, rarity: 'common', hex: '#38A395', bgHex: '#F4F8F2', basePrice: 9 },
  { id: 'star_shell', name: '무지개 조개', icon: '🐚', artIcon: 'pearl_clam', glbKey: 'shell_house', group: '바다 재료', dna: 'sea', dnaPts: 10, rarity: 'uncommon', hex: '#FF9F9B', bgHex: '#FFF3F0', basePrice: 12 },
  { id: 'dew_drop', name: '물방울 구슬', icon: '💧', artIcon: 'life_water', glbKey: 'gear_oxygen_mask_mk1', group: '바다 재료', dna: 'sea', dnaPts: 10, rarity: 'common', hex: '#48CAE4', bgHex: '#F5FAFC', basePrice: 10 },
  { id: 'herb_berry', name: '별빛 산호열매', icon: '🍓', artIcon: 'flower_potion', glbKey: 'item_star_berry', group: '바다 열매', dna: 'sea', dnaPts: 16, rarity: 'uncommon', hex: '#FF5A5F', bgHex: '#FFF1F2', basePrice: 28 },
  { id: 'fruit_golden_mango', name: '황금 망고', icon: '🥭', artIcon: 'sun_amber', glbKey: 'fruit_golden_mango', group: '과일나무 열매', dna: 'blossom', dnaPts: 18, rarity: 'uncommon', hex: '#FFB703', bgHex: '#FFF8DB', basePrice: 34 },
  { id: 'fruit_ruby_apple', name: '루비 사과', icon: '🍎', artIcon: 'flower_potion', glbKey: 'fruit_ruby_apple', group: '과일나무 열매', dna: 'forest', dnaPts: 18, rarity: 'uncommon', hex: '#E63946', bgHex: '#FFF1F2', basePrice: 34 },
  { id: 'fruit_coral_peach', name: '코랄 복숭아', icon: '🍑', artIcon: 'flower_potion', glbKey: 'fruit_coral_peach', group: '과일나무 열매', dna: 'blossom', dnaPts: 18, rarity: 'uncommon', hex: '#FF8FA3', bgHex: '#FFF0F5', basePrice: 36 },
  { id: 'food_seaweed_onigiri', name: '따끈한 해초 주먹밥', icon: '🍙', artIcon: 'alchemy_pot', glbKey: 'seed_jewel_heart', group: '따끈한 요리', dna: 'sea', dnaPts: 36, rarity: 'uncommon', hex: '#38A395', bgHex: '#F0FDF4', basePrice: 140, isRefined: true, feedCat: 'crop' },
  { id: 'food_fruit_cream_tart', name: '달콤 과일 생크림 타르트', icon: '🥧', artIcon: 'flower_potion', glbKey: 'fruit_coral_peach', group: '따끈한 요리', dna: 'blossom', dnaPts: 58, rarity: 'rare', hex: '#FF758F', bgHex: '#FFF0F3', basePrice: 290, isRefined: true, feedCat: 'crop' },
  { id: 'food_golden_seafood_porridge', name: '황금 복어 해물 영양죽', icon: '🥘', artIcon: 'alchemy_pot', glbKey: 'fruit_golden_mango', group: '따끈한 요리', dna: 'sea', dnaPts: 85, rarity: 'epic', hex: '#FFB703', bgHex: '#FFFBEB', basePrice: 520, isRefined: true, feedCat: 'fish' },
  { id: 'fish_golden_tang', name: '황금 나비돔', icon: '🐡', artIcon: 'golden_starfish', glbKey: 'fish_clown_tropical', group: '심해 물고기', dna: 'sea', dnaPts: 38, rarity: 'rare', hex: '#FFD166', bgHex: '#FFF8DB', basePrice: 220, feedCat: 'fish' },
  { id: 'fish_crystal_jelly', name: '은하수 만타가오리', icon: '🐟', artIcon: 'abyss_pearl', glbKey: 'fish_manta_vivid', group: '심해 물고기', dna: 'sea', dnaPts: 64, rarity: 'epic', hex: '#48CAE4', bgHex: '#EFF6FF', basePrice: 420, feedCat: 'fish' },
  { id: 'fish_coral_clown', name: '산호 흰동가리', icon: '🐠', artIcon: 'sea_fish', glbKey: 'fish_clown_tropical', group: '심해 물고기', dna: 'sea', dnaPts: 28, rarity: 'common', hex: '#FF8C42', bgHex: '#FFF4EC', basePrice: 150, feedCat: 'fish' },
  { id: 'fish_blue_tang', name: '사파이어 블루탱', icon: '🐟', artIcon: 'sea_fish', glbKey: 'fish', group: '심해 물고기', dna: 'sea', dnaPts: 34, rarity: 'uncommon', hex: '#0096C7', bgHex: '#EEF8FF', basePrice: 195, feedCat: 'fish' },
  { id: 'fish_udon_puffer', name: '통통 황금복어', icon: '🐡', artIcon: 'golden_starfish', glbKey: 'prop_golden_puffer_bomb', group: '심해 물고기', dna: 'sea', dnaPts: 42, rarity: 'rare', hex: '#FFC43D', bgHex: '#FFFBEB', basePrice: 250, feedCat: 'fish' },
  { id: 'fish_ruby_seahorse', name: '루비 해마', icon: '🪸', artIcon: 'coral_tree', glbKey: 'carriage_golden_seahorse_chest', group: '심해 물고기', dna: 'sea', dnaPts: 58, rarity: 'epic', hex: '#FF5C77', bgHex: '#FFF0F3', basePrice: 380, feedCat: 'fish' },
  { id: 'fish_abyss_lantern', name: '초롱 심해 대왕어', icon: '🐟', artIcon: 'abyss_pearl', glbKey: 'fish_manta_vivid', group: '심해 물고기', dna: 'sea', dnaPts: 78, rarity: 'legendary', hex: '#FFD166', bgHex: '#F3EEFF', basePrice: 540, feedCat: 'fish' },
  { id: 'fish_abyssal_coelacanth', name: '황금 심연 실러캔스', icon: '🐟', artIcon: 'golden_starfish', glbKey: 'fish', group: '심해 3층 전설어', dna: 'sea', dnaPts: 140, rarity: 'legendary', hex: '#FFD166', bgHex: '#FFFBEB', basePrice: 3400, feedCat: 'fish' },
  { id: 'fish_neon_oarfish', name: '네온 크리스탈 산갈치', icon: '🐉', artIcon: 'abyss_pearl', glbKey: 'fish_manta_vivid', group: '심해 3층 전설어', dna: 'sea', dnaPts: 185, rarity: 'legendary', hex: '#00F5D4', bgHex: '#EFFCFA', basePrice: 6200, feedCat: 'fish' },
  { id: 'chest_ancient_gold', name: '고대 심연 황금 보물함', icon: '👑', artIcon: 'popo_otter', glbKey: 'ui_otter_treasure_chest', group: '심해 3층 보물', dna: 'mineral', dnaPts: 210, rarity: 'legendary', hex: '#FFB703', bgHex: '#FFF8DB', basePrice: 9500, isRefined: true },
  { id: 'boss_neon_golden_whale', name: '심연의 제왕: 네온 황금 대왕고래', icon: '🐋', artIcon: 'golden_starfish', glbKey: 'fish_whale_chibi', group: '심연 현상수배 보스', dna: 'sea', dnaPts: 450, rarity: 'legendary', hex: '#FFE66D', bgHex: '#FFFBEB', basePrice: 38000, feedCat: 'fish' },
  { id: 'boss_crystal_kraken_manta', name: '심연의 폭군: 크리스탈 크라켄 가오리', icon: '🦑', artIcon: 'abyss_pearl', glbKey: 'fish_manta_vivid', group: '심연 현상수배 보스', dna: 'sea', dnaPts: 520, rarity: 'legendary', hex: '#C77DFF', bgHex: '#F5EEFC', basePrice: 55000, feedCat: 'fish' },
  { id: 'fossil_ammonite', name: '심해 암모나이트 화석', icon: '🐚', artIcon: 'pearl_clam', glbKey: 'item_rainbow_shell', group: '심해 고대 유물', dna: 'mineral', dnaPts: 65, rarity: 'epic', hex: '#D4A373', bgHex: '#FCF4E8', basePrice: 460, isRefined: true },
  { id: 'relic_ancient_pearl', name: '고대 진주 성배 유물', icon: '🏺', artIcon: 'abyss_pearl', glbKey: 'pearl_purifier', group: '심해 고대 유물', dna: 'mineral', dnaPts: 88, rarity: 'legendary', hex: '#90F1EF', bgHex: '#EFFCFA', basePrice: 680, isRefined: true },
  { id: 'cream_sand', name: '모래 벽돌', icon: '💎', artIcon: 'coral_plank', glbKey: 'item_coral_branch', group: '바위 재료', dna: 'mineral', dnaPts: 10, rarity: 'common', hex: '#D8C8B8', bgHex: '#F7F5EE', basePrice: 11 },
  { id: 'terracotta', name: '분홍 산호흙', icon: '🧱', artIcon: 'coral_plank', glbKey: 'item_sea_flower', group: '바위 재료', dna: 'forest', dnaPts: 10, rarity: 'common', hex: '#E07A5F', bgHex: '#FCF0E8', basePrice: 11 },
  { id: 'petal_golden_starlight', name: '황금 별빛 프리즘 꽃잎', icon: '✨', artIcon: 'flower_potion', glbKey: 'item_sea_flower', group: '교배 꽃잎', dna: 'blossom', dnaPts: 45, rarity: 'rare', hex: '#FFE66D', bgHex: '#FFF8DB', basePrice: 480, isRefined: true },
  { id: 'petal_aurora_gradient', name: '오로라 그라데이션 유리 꽃잎', icon: '🌈', artIcon: 'flower_potion', glbKey: 'item_sea_flower', group: '교배 꽃잎', dna: 'sea', dnaPts: 50, rarity: 'rare', hex: '#72EFDD', bgHex: '#ECFDF5', basePrice: 540, isRefined: true },
  { id: 'petal_nebula_galaxy', name: '심연의 은하수 네뷸라 꽃잎', icon: '🔮', artIcon: 'abyss_pearl', glbKey: 'item_sea_flower', group: '교배 꽃잎', dna: 'sea', dnaPts: 58, rarity: 'rare', hex: '#9D4EDD', bgHex: '#F5EEFC', basePrice: 620, isRefined: true },
  { id: 'petal_pink_diamond', name: '핑크 다이아몬드 진주 꽃잎', icon: '💎', artIcon: 'pearl_clam', glbKey: 'item_sea_flower', group: '교배 꽃잎', dna: 'blossom', dnaPts: 55, rarity: 'rare', hex: '#FF70A6', bgHex: '#FFF0F5', basePrice: 580, isRefined: true },
  { id: 'petal_queens_rainbow', name: '전설의 아쿠아 여왕 크리스탈 꽃잎', icon: '👑', artIcon: 'sun_amber', glbKey: 'item_sea_flower', group: '교배 꽃잎', dna: 'blossom', dnaPts: 95, rarity: 'legendary', hex: '#00F5D4', bgHex: '#E0F7FA', basePrice: 1250, isRefined: true },
  { id: 'silk_ribbon', name: '물결 비단실', icon: '🧶', artIcon: 'wardrobe_dress', glbKey: 'cape_manta_starlight', group: '고운 옷감', dna: 'blossom', dnaPts: 14, rarity: 'uncommon', hex: '#90E0EF', bgHex: '#F4FAFC', basePrice: 28 },

  { id: 'pure_water', name: '맑은 생명수', icon: '💧', artIcon: 'life_water', glbKey: 'tool_watering_can', group: '공방 손질품', dna: 'sea', dnaPts: 24, rarity: 'uncommon', hex: '#48CAE4', bgHex: '#F4FAFC', basePrice: 68, isRefined: true, feedCat: 'water' },
  { id: 'crafted_plank', name: '산호 나무판', icon: '⚒️', artIcon: 'coral_plank', glbKey: 'station_workbench', group: '공방 손질품', dna: 'forest', dnaPts: 34, rarity: 'uncommon', hex: '#D4A373', bgHex: '#FCF2E6', basePrice: 115, isRefined: true, feedCat: 'plank_gem' },
  { id: 'deep_pearl', name: '고운 진주알', icon: '⚪', artIcon: 'pearl_clam', glbKey: 'pearl_purifier', group: '공방 보석', dna: 'sea', dnaPts: 42, rarity: 'rare', hex: '#FFFDF8', bgHex: '#FBF7EE', basePrice: 240, isRefined: true, feedCat: 'plank_gem' },
  { id: 'forest_fertilizer', name: '꽃잎 영양제', icon: '✨', artIcon: 'flower_potion', glbKey: 'station_compost', group: '공방 손질품', dna: 'blossom', dnaPts: 38, rarity: 'rare', hex: '#38A395', bgHex: '#F2FAF4', basePrice: 145, isRefined: true, feedCat: 'crop' },
  { id: 'sea_kelp_stew', name: '해초 보양 수프', icon: '🍲', artIcon: 'alchemy_pot', glbKey: 'station_compost', group: '따끈한 요리', dna: 'blossom', dnaPts: 54, rarity: 'rare', hex: '#FFB703', bgHex: '#FFF8E6', basePrice: 340, isRefined: true, feedCat: 'crop' },
  { id: 'deep_sea_essence', name: '바다 향기 물약', icon: '🧪', artIcon: 'alchemy_pot', glbKey: 'station_purifier', group: '공방 손질품', dna: 'sea', dnaPts: 62, rarity: 'rare', hex: '#0096C7', bgHex: '#F2F8FC', basePrice: 390, isRefined: true, feedCat: 'fish' },
  { id: 'oxygen_refill_potion', name: '숨결 방울 물약', icon: '💧', artIcon: 'life_water', glbKey: 'gear_oxygen_mask_mk1', group: '나들이 물약', dna: 'sea', dnaPts: 20, rarity: 'uncommon', hex: '#00F5D4', bgHex: '#F2FCFA', basePrice: 180, isRefined: true },

  { id: 'raw_star_ore', name: '별빛 원석', icon: '💎', artIcon: 'sun_amber', glbKey: 'item_sun_amber', group: '바위 원석', dna: 'mineral', dnaPts: 16, rarity: 'uncommon', hex: '#48CAE4', bgHex: '#F2F8FC', basePrice: 24, isRawOnly: true },
  { id: 'raw_moonstone_ore', name: '달빛 원석', icon: '💎', artIcon: 'abyss_pearl', glbKey: 'item_abyss_core', group: '바위 원석', dna: 'mineral', dnaPts: 18, rarity: 'uncommon', hex: '#9FA8DA', bgHex: '#F4F2FA', basePrice: 28, isRawOnly: true },
  { id: 'raw_amber_ore', name: '노란 호박돌', icon: '🟠', artIcon: 'sun_amber', glbKey: 'item_sun_amber', group: '바위 원석', dna: 'mineral', dnaPts: 20, rarity: 'uncommon', hex: '#F4A261', bgHex: '#FDF6E6', basePrice: 32, isRawOnly: true },

  { id: 'star_crystal', name: '별빛 물방울석', icon: '🔮', artIcon: 'sun_amber', glbKey: 'item_abyss_core', group: '공방 보석', dna: 'mineral', dnaPts: 68, rarity: 'rare', hex: '#48CAE4', bgHex: '#F2F8FE', basePrice: 360, isRefined: true, feedCat: 'plank_gem' },
  { id: 'moonstone', name: '달빛 진주석', icon: '🌙', artIcon: 'abyss_pearl', glbKey: 'item_abyss_core', group: '공방 보석', dna: 'mineral', dnaPts: 74, rarity: 'rare', hex: '#9FA8DA', bgHex: '#F4F2FA', basePrice: 410, isRefined: true, feedCat: 'plank_gem' },
  { id: 'sun_amber', name: '따스한 태양석', icon: '☀️', artIcon: 'sun_amber', glbKey: 'item_sun_amber', group: '공방 보석', dna: 'mineral', dnaPts: 82, rarity: 'rare', hex: '#F4D35E', bgHex: '#FCF8E6', basePrice: 460, isRefined: true, feedCat: 'plank_gem' },

  { id: 'solar_amber_crystal', name: '햇살 호박석', icon: '☀️', artIcon: 'sun_amber', glbKey: 'item_sun_amber', group: '햇살섬 보물', dna: 'mineral', dnaPts: 95, rarity: 'epic', hex: '#FFB703', bgHex: '#FFF8DB', basePrice: 520, isRefined: true, feedCat: 'plank_gem' },
  { id: 'windbird_golden_feather', name: '바람새 금깃털', icon: '✨', artIcon: 'golden_starfish', glbKey: 'item_sun_amber', group: '햇살섬 보물', dna: 'blossom', dnaPts: 95, rarity: 'epic', hex: '#F4D35E', bgHex: '#FFFDF0', basePrice: 560, isRefined: true, feedCat: 'plank_gem' },
  { id: 'solar_devil_fruit', name: '태양 불꽃열매', icon: '🔥', artIcon: 'sun_amber', glbKey: 'fruit_solar_devil', group: '햇살섬 보물', dna: 'blossom', dnaPts: 115, rarity: 'legendary', hex: '#FB8500', bgHex: '#FFF1E0', basePrice: 680, isRefined: true, feedCat: 'crop' },

  { id: 'kraken_black_pearl', name: '밤바다 흑진주', icon: '🔮', artIcon: 'abyss_pearl', glbKey: 'item_abyss_core', group: '깊은바다 보물', dna: 'sea', dnaPts: 125, rarity: 'legendary', hex: '#7209B7', bgHex: '#F5EEFC', basePrice: 780, isRefined: true, feedCat: 'plank_gem' },
  { id: 'leviathan_glow_scale', name: '은하수 비늘', icon: '🐉', artIcon: 'abyss_pearl', glbKey: 'item_abyss_core', group: '깊은바다 보물', dna: 'sea', dnaPts: 130, rarity: 'legendary', hex: '#00F5D4', bgHex: '#EFFCFA', basePrice: 820, isRefined: true, feedCat: 'fish' },
  { id: 'abyss_magma_crystal', name: '붉은 해구석', icon: '🌋', artIcon: 'sun_amber', glbKey: 'item_sun_amber', group: '깊은바다 보물', dna: 'mineral', dnaPts: 140, rarity: 'legendary', hex: '#EF476F', bgHex: '#FCEEF2', basePrice: 880, isRefined: true, feedCat: 'plank_gem' },

  { id: 'blueprint_oxygen_mk1', name: '마스크 그림표', icon: '📜', artIcon: 'oxygen_mask', glbKey: 'gear_oxygen_mask_mk1', group: '만들기 그림표', dna: 'sea', dnaPts: 30, rarity: 'epic', hex: '#48CAE4', bgHex: '#F4FAFC', basePrice: 4500, isRefined: true },
  { id: 'crystal_palace_core', name: '유리 궁전 보주', icon: '🏰', artIcon: 'pearl_clam', glbKey: 'shell_house', group: '전설 보물', dna: 'mineral', dnaPts: 220, rarity: 'legendary', hex: '#48CAE4', bgHex: '#F2FAFE', basePrice: 3500, isRefined: true }
];

export const UNIQUE_ALCHEMY_RECIPES = [
  {
    id: 'unique_solar_fountain_craft',
    uniqueId: 'unique_solar_fountain',
    glbKey: 'unique_solar_fountain',
    name: '무지개 햇살 분수',
    badge: '텃밭 해초가 두 배 빨리 자라요',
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
    name: '산호 오르골 의자',
    badge: '황금 고래가 찾아오는 멜로디',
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
    name: '은하수 날개 옷벌',
    badge: '물살을 가르듯 발걸음이 빨라져요',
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
    name: '유리 돔 해저 궁전',
    badge: '소라집이 2층 궁전으로 커져요',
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

export const POPO_SEA_SHOP_ITEMS = [
  {
    id: 'shop_blueprint_mk1',
    kind: 'oxygen_blueprint',
    tier: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '산소마스크 그림표',
    badge: '포포 부탁 3번 & 세계수 3단계',
    price: 4500
  },
  {
    id: 'shop_oxygen_mk1',
    kind: 'oxygen_gear',
    tier: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '방울 산소마스크',
    badge: '햇살섬 나들이 필수품',
    price: 4500
  },
  {
    id: 'shop_oxygen_mk2',
    kind: 'oxygen_gear',
    tier: 2,
    glbKey: 'gear_abyss_helmet_mk2',
    name: '무지개 잠수 헬멧',
    badge: '깊은 바다도 편안한 숨결',
    price: 18000
  },
  {
    id: 'shop_o2_potion',
    kind: 'item',
    itemId: 'oxygen_refill_potion',
    qty: 1,
    glbKey: 'gear_oxygen_mask_mk1',
    name: '숨결 방울 물약',
    badge: '숨결 절반 이상 회복',
    price: 180
  },
  {
    id: 'shop_hat_jellyfish',
    kind: 'cosmetic',
    accId: 'jellyfish_hood',
    glbKey: 'hat_jellyfish',
    name: '말랑 해파리 모자',
    badge: '통통 튀는 귀여운 모자',
    price: 950
  },
  {
    id: 'shop_hat_coral',
    kind: 'cosmetic',
    accId: 'coral_sprout_hat',
    glbKey: 'hat_sprout_coral',
    name: '아기 산호 모자',
    badge: '살랑살랑 흔들리는 산호',
    price: 820
  },
  {
    id: 'shop_cape_manta',
    kind: 'cosmetic',
    accId: 'manta_starlight_cape',
    glbKey: 'cape_manta_starlight',
    name: '가오리 별빛 망토',
    badge: '물결 따라 일렁이는 망토',
    price: 1650
  },
  {
    id: 'shop_shell_fountain',
    kind: 'furniture',
    furnId: 'natural_stone_fountain',
    glbKey: 'pearl_purifier',
    name: '진주 조개 분수',
    badge: '마당을 밝히는 작은 분수',
    price: 680
  }
];

export const REFINERY_STATIONS = [
  {
    id: 'purifier',
    glbKey: 'pearl_purifier',
    fallbackGlbKey: 'station_purifier',
    name: '진주 샘물 거름대',
    shortTitle: '진주 샘물 거름대',
    artIcon: 'life_water',
    icon: '💧',
    accentHex: '#48CAE4',
    pos: { x: -14.5, z: -3.5 },
    rotY: 0.35
  },
  {
    id: 'compost',
    glbKey: 'station_compost',
    fallbackGlbKey: 'station_compost',
    name: '산호 부엌 가마솥',
    shortTitle: '산호 부엌 가마솥',
    artIcon: 'alchemy_pot',
    icon: '🍲',
    accentHex: '#38A395',
    pos: { x: 15.5, z: 2.0 },
    rotY: -0.42
  },
  {
    id: 'workbench',
    glbKey: 'station_workbench',
    fallbackGlbKey: 'station_workbench',
    name: '조개 목공 작업대',
    shortTitle: '조개 목공 작업대',
    artIcon: 'deco_hammer',
    icon: '⚒️',
    accentHex: '#F4D35E',
    pos: { x: -17.5, z: -16.5 },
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
    name: '맑은 생명수',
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
    name: '숨결 방울 물약',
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
    name: '꽃잎 영양제',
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
    name: '해초 보양 수프',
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
    name: '바다 향기 물약',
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
    name: '산호 나무판',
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
    name: '고운 진주알',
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
    name: '별빛 물방울석',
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
    name: '달빛 진주석',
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
    name: '따스한 태양석',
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
    mineralName: '별빛 물방울석',
    editionName: '별빛 소라 별채',
    badgeColor: '#48CAE4',
    bonusMult: 1.5
  },
  {
    mineralId: 'moonstone',
    editionId: 'moon_starsea',
    icon: '🌙',
    glbKey: 'item_abyss_core',
    mineralName: '달빛 진주석',
    editionName: '달빛 진주 별채',
    badgeColor: '#9FA8DA',
    bonusMult: 1.65
  },
  {
    mineralId: 'sun_amber',
    editionId: 'golden_atelier',
    icon: '☀️',
    glbKey: 'item_sun_amber',
    mineralName: '따스한 태양석',
    editionName: '햇살 산호 별채',
    badgeColor: '#F4D35E',
    bonusMult: 2.0
  },
  {
    mineralId: 'crystal_palace_core',
    editionId: 'crystal_palace_2f',
    icon: '🏰',
    glbKey: 'shell_house',
    mineralName: '유리 궁전 보주',
    editionName: '2층 유리 해저 궁전',
    badgeColor: '#00F5D4',
    bonusMult: 3.0
  }
];

export const PLANET_ORIGINS = [
  {
    id: 'aquaria',
    name: '아쿠아리아 산호 마을',
    groundHex: '#38A395',
    cliffHex: '#D8C8B8',
    waterHex: '#48CAE4',
    skyDay: '#1E96B8',
    fogDay: '#7BDFF2'
  }
];

export const SEASONS = [
  { id: 'spring', label: '따스한 산호철', foliageHex: '#2E8B7E', goldFoliageHex: '#F4D35E' }
];

export const WISH_SEED_STAGES = [
  { level: 0, reqExp: 0, title: '잠든 산호터', scale: 0.0, reqComposite: { water: 0, crop: 0, plank_gem: 0, fish: 0 } },
  { level: 1, reqExp: 20, title: '아기 산호 새싹', scale: 1.0, reqComposite: { water: 0, crop: 0, plank_gem: 0, fish: 0 } },
  { level: 2, reqExp: 60, deltaExp: 40, title: '초롱 산호 묘목', scale: 1.48, reqComposite: { water: 2, crop: 0, plank_gem: 0, fish: 0 } },
  { level: 3, reqExp: 210, deltaExp: 150, title: '숨결 방울 나무', scale: 2.05, reqComposite: { water: 5, crop: 2, plank_gem: 1, fish: 0 } },
  { level: 4, reqExp: 650, deltaExp: 440, title: '무지개 진주 나무', scale: 2.45, reqComposite: { water: 9, crop: 6, plank_gem: 4, fish: 2 } },
  { level: 5, reqExp: 1650, deltaExp: 1000, title: '아쿠아리아 세계수', scale: 2.82, reqComposite: { water: 15, crop: 12, plank_gem: 8, fish: 6 } }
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
    name: '맑은 물결빛',
    shortLabel: '바다·물고기',
    trunkHex: '#5C7C88',
    leafBaseHex: '#2EC4B6',
    leafHiHex: '#90F1EF',
    auraHex: '#80FFDB',
    titlePrefix: '맑은 물결의',
    titleNoun: '산호 세계수'
  },
  forest: {
    id: 'forest',
    name: '푸른 산호빛',
    shortLabel: '산호·나무',
    trunkHex: '#6E5A4F',
    leafBaseHex: '#38A395',
    leafHiHex: '#80ED99',
    auraHex: '#A8F9FF',
    titlePrefix: '푸른 숨결의',
    titleNoun: '진주 세계수'
  },
  mineral: {
    id: 'mineral',
    name: '별빛 보석빛',
    shortLabel: '보석·진주',
    trunkHex: '#6E6888',
    leafBaseHex: '#48CAE4',
    leafHiHex: '#CAF0F8',
    auraHex: '#BDE0FE',
    titlePrefix: '반짝이는',
    titleNoun: '보석 세계수'
  },
  blossom: {
    id: 'blossom',
    name: '분홍 꽃물결',
    shortLabel: '텃밭·요리',
    trunkHex: '#A69088',
    leafBaseHex: '#FF8FA3',
    leafHiHex: '#FFE5EC',
    auraHex: '#FFD6E0',
    titlePrefix: '향기로운',
    titleNoun: '꽃산호 세계수'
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
  { id: 'golden_rice', name: '루비 산호 딸기덩굴', matureName: '🍓 루비 산호 딸기', daysLabel: '하루', seedCost: 20, baseSell: 95, color: '#EF476F', stalkHex: '#2D936C', growSec: 18, dna: 'blossom', dnaPts: 28, cropKind: 'strawberry' },
  { id: 'honey_carrot', name: '황금 진주 옥수수초', matureName: '🌽 황금 진주 옥수수', daysLabel: '하루', seedCost: 35, baseSell: 145, color: '#FFD166', stalkHex: '#1B9AAA', growSec: 22, dna: 'sea', dnaPts: 32, cropKind: 'corn' },
  { id: 'star_berry', name: '태양 불꽃 해저토마토', matureName: '🍅 태양 불꽃 토마토', daysLabel: '이틀', seedCost: 55, baseSell: 215, color: '#FF5A36', stalkHex: '#2E8B57', growSec: 27, dna: 'blossom', dnaPts: 38, cropKind: 'tomato' },
  { id: 'honey_pumpkin', name: '오로라 버블 포도송이', matureName: '🍇 오로라 버블 포도', daysLabel: '이틀', seedCost: 80, baseSell: 295, color: '#9D4EDD', stalkHex: '#38A395', growSec: 32, dna: 'sea', dnaPts: 44, cropKind: 'grape' }
];

// ==================== STEP 3: 아쿠아 산호꽃 교차 교배 시스템 (3대 기본 모체 + 5종 돌연변이 희귀 산호 꽃잎) ====================
export const AQUA_MOTHER_FLOWERS = [
  { id: 'sun_anemone_yellow', species: 'sun_anemone', colorKey: 'yellow', name: '노란 태양 말미잘', budName: '노란 태양말미잘 꽃봉오리', icon: '🌻', petalHex: '#FFD166', coreHex: '#F48C06', stemHex: '#2D936C' },
  { id: 'sun_anemone_orange', species: 'sun_anemone', colorKey: 'orange', name: '주황 태양 말미잘', budName: '주황 태양말미잘 꽃봉오리', icon: '🌻', petalHex: '#FB8500', coreHex: '#FFE66D', stemHex: '#2D936C' },
  { id: 'pearl_lily_white', species: 'pearl_lily', colorKey: 'white', name: '하얀 유리 백합산호', budName: '하얀 유리백합 꽃봉오리', icon: '🌷', petalHex: '#F8FBFF', coreHex: '#90F1EF', stemHex: '#38A395' },
  { id: 'pearl_lily_cream', species: 'pearl_lily', colorKey: 'cream', name: '연노랑 유리 백합산호', budName: '노란 유리백합 꽃봉오리', icon: '🌷', petalHex: '#FFF3B0', coreHex: '#FFD166', stemHex: '#38A395' },
  { id: 'aurora_jelly_pink', species: 'aurora_jelly', colorKey: 'pink', name: '분홍 해파리꽃', budName: '분홍 해파리꽃 꽃봉오리', icon: '🌸', petalHex: '#FF8FA3', coreHex: '#FFF0F3', stemHex: '#2E8B7E' },
  { id: 'aurora_jelly_sky', species: 'aurora_jelly', colorKey: 'sky', name: '하늘 해파리꽃', budName: '하늘 해파리꽃 꽃봉오리', icon: '🌸', petalHex: '#48CAE4', coreHex: '#CAF0F8', stemHex: '#2E8B7E' },
  { id: 'aurora_jelly_purple', species: 'aurora_jelly', colorKey: 'purple', name: '보라 해파리꽃', budName: '보라 해파리꽃 꽃봉오리', icon: '🌸', petalHex: '#B388EB', coreHex: '#E0AAFF', stemHex: '#2E8B7E' }
];

export const MUTANT_CORAL_PETALS = [
  {
    id: 'petal_golden_starlight',
    name: '황금 별빛 프리즘 꽃잎',
    icon: '✨',
    parents: ['sun_anemone_yellow', 'pearl_lily_white'],
    recipeLabel: '노란 태양 말미잘 × 하얀 유리 백합',
    hex: '#FFE66D',
    emiHex: '#72EFDD',
    sellPrice: 480
  },
  {
    id: 'petal_aurora_gradient',
    name: '오로라 그라데이션 유리 꽃잎',
    icon: '🌈',
    parents: ['aurora_jelly_pink', 'aurora_jelly_sky'],
    recipeLabel: '분홍 해파리꽃 × 하늘 해파리꽃',
    hex: '#72EFDD',
    emiHex: '#FF8FA3',
    sellPrice: 540
  },
  {
    id: 'petal_nebula_galaxy',
    name: '심연의 은하수 네뷸라 꽃잎',
    icon: '🔮',
    parents: ['aurora_jelly_purple', 'sun_anemone_yellow'],
    recipeLabel: '보라 해파리꽃 × 노란 태양 말미잘',
    hex: '#9D4EDD',
    emiHex: '#FFE66D',
    sellPrice: 620
  },
  {
    id: 'petal_pink_diamond',
    name: '핑크 다이아몬드 진주 꽃잎',
    icon: '💎',
    parents: ['pearl_lily_white', 'aurora_jelly_pink'],
    recipeLabel: '하얀 유리 백합 × 분홍 해파리꽃',
    hex: '#FF70A6',
    emiHex: '#FFFFFF',
    sellPrice: 580
  },
  {
    id: 'petal_queens_rainbow',
    name: '전설의 아쿠아 여왕 크리스탈 꽃잎',
    icon: '👑',
    parents: ['mutant', 'mutant'],
    recipeLabel: '희귀 돌연변이 꽃잎 2종 재교차',
    hex: '#00F5D4',
    emiHex: '#FFD166',
    sellPrice: 1250
  }
];

// ==================== PHASE 4.1: 방사형 9슬롯 원형 도구 휠 (Radial Tool Wheel HUD) ====================
export const RADIAL_TOOLS = [
  { id: 'hand', name: '맨손', sub: '바닷물·모래·산호 줍기', icon: '✋', artIcon: 'hand_palm', key: '1', accent: '#48CAE4', unlockQuestId: null, unlockHint: '언제든 쓸 수 있어요' },
  { id: 'watering', name: '소라 물뿌리개', sub: '생명수·루카 물주기', icon: '💧', artIcon: 'shell_can', key: '2', accent: '#48CAE4', unlockQuestId: 'quest_1_pure_water', unlockHint: '진주 샘물 거름대에서 맑은 생명수를 만들면 열려요' },
  { id: 'axe', name: '산호 도끼', sub: '해초 나무 베기', icon: '🪓', artIcon: 'coral_axe', key: '3', accent: '#F4A261', unlockQuestId: 'quest_1_pure_water', unlockHint: '수첩의 첫 할 일을 마치면 선물로 받아요' },
  { id: 'shovel', name: '조개 모종삽', sub: '보들보들 텃밭 일구기', icon: '🚜', artIcon: 'clam_shovel', key: '4', accent: '#38A395', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '초롱 산호 묘목이 자라면 선물로 받아요' },
  { id: 'rod', name: '심해 낚싯대', sub: '물고기 낚시하기', icon: '🎣', artIcon: 'coral_rod', key: '5', accent: '#00B4D8', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '초롱 산호 묘목이 자라면 선물로 받아요' },
  { id: 'pickaxe', name: '진주 곡괭이', sub: '반짝이는 보석 캐기', icon: '⛏️', artIcon: 'pearl_pickaxe', key: '6', accent: '#9FA8DA', unlockQuestId: 'quest_3_sea_harvest', unlockHint: '첫 해초 텃밭 수확을 마치면 선물로 받아요' },
  { id: 'bug_net', name: '해양 잠자리채', sub: '빛나비·반딧불 채집', icon: '🦋', artIcon: 'sprout_leaf', key: '7', accent: '#72EFDD', unlockQuestId: null, unlockHint: '언제든 쓸 수 있어요' },
  { id: 'beach_tongs', name: '해변 채집 집게', sub: '꽃게·새우 쏙 잡기', icon: '🦀', artIcon: 'pearl_clam', key: '8', accent: '#FF9F9B', unlockQuestId: null, unlockHint: '언제든 쓸 수 있어요' },
  { id: 'surfboard', name: '아쿠아 서핑보드', sub: '파도타기 챌린지!', icon: '🏄', artIcon: 'aqua_compass', key: '9', accent: '#00F5D4', unlockQuestId: null, unlockHint: '해변 서핑 스팟에서 파도타기!' }
];

// 기존 씨앗 주머니 / 꾸미기 망치 호환 메타
export const EXTRA_TOOL_DEFS = {
  seed_bag: { id: 'seed_bag', name: '씨앗 주머니', sub: '해초 모종 심기', icon: '🌱', artIcon: 'kelp_seed_bag', key: '5', accent: '#72EFDD', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '초롱 산호 묘목이 자라면 선물로 받아요' },
  hammer: { id: 'hammer', name: '꾸미기 망치', sub: '마당 꾸미기와 집 짓기', icon: '🔨', artIcon: 'deco_hammer', key: '7', accent: '#F4D35E', unlockQuestId: 'quest_3_sea_harvest', unlockHint: '첫 해초 텃밭 수확을 마치면 선물로 받아요' }
};

// ==================== PHASE 2.3: 산호 세계수 Lv.1 ~ Lv.20 수직 레벨 타임라인 & 5단계 진화 메타 ====================
export const WORLD_TREE_TIMELINE = [
  { lv: 1, stage: 1, stageName: '1단계 : 아쿠아 루카 새싹', title: '새싹 깨우기', needLuka: 5, icon: '🌱', reward: '기본 수확 · 루카 에너지 개방' },
  { lv: 2, stage: 1, stageName: '1단계 : 아쿠아 루카 새싹', title: '농사 구역 +3', needLuka: 10, icon: '🚜', reward: '해초 텃밭 경작 속도 +20%' },
  { lv: 3, stage: 2, stageName: '2단계 : 청록 크리스탈 묘목', title: '산소마스크 & 서핑 해금', needLuka: 15, icon: '🏄', reward: '해변 서핑 보드 & 방울 산소마스크' },
  { lv: 4, stage: 2, stageName: '2단계 : 청록 크리스탈 묘목', title: '눈송이 진주 해안 & 눈사람', needLuka: 20, icon: '⛄', reward: '진주 눈송이 언덕 · 눈사람 굴리기 미션' },
  { lv: 5, stage: 3, stageName: '3단계 : 개화하는 청록 산호 거목', title: '루카 생태 구슬 슬롯 +1', needLuka: 25, icon: '🔮', reward: '생태 구슬 3슬롯 · 마을 지면 커스텀' },
  { lv: 6, stage: 3, stageName: '3단계 : 개화하는 청록 산호 거목', title: '플래닛 메이커 탑뷰 건설', needLuka: 30, icon: '🗺️', reward: '탑뷰 그리드 섬꾸 & 물길 브러시 해금' },
  { lv: 7, stage: 4, stageName: '4단계 : 별빛 개화 산호수', title: '농사 구역 9칸 마스터', needLuka: 35, icon: '🌾', reward: '9칸 쿠션 밭 수확량 2배 보너스' },
  { lv: 8, stage: 4, stageName: '4단계 : 별빛 개화 산호수', title: '초심해 경사로 & 이웃 입주 +1', needLuka: 40, icon: '🏠', reward: '새 이웃 하우징 계약 & 동행 보트' },
  { lv: 9, stage: 4, stageName: '4단계 : 별빛 개화 산호수', title: '별빛 칼림바 야외 무대', needLuka: 48, icon: '🎵', reward: '광장 7음계 칼림바 리듬 댄스 스테이지' },
  { lv: 10, stage: 5, stageName: '5단계 : 전설의 만개 성소 거목', title: '전설의 5단계 만개 세계수', needLuka: 60, icon: '👑', reward: '프리즘 생태 구슬 5개 & 무지개 해류 아우라' },
  { lv: 12, stage: 5, stageName: '5단계 : 전설의 만개 성소 거목', title: '황금 채소 시세 특권', needLuka: 75, icon: '📈', reward: '채소 시세 폭등 확률 2배' },
  { lv: 15, stage: 5, stageName: '5단계 : 전설의 만개 성소 거목', title: '아틀란티스 별바다 원정', needLuka: 95, icon: '⛵', reward: '이웃 동행 보트 원정 보상 +50%' },
  { lv: 20, stage: 5, stageName: '5단계 : 전설의 만개 성소 거목', title: '영원한 쁘띠 아쿠아리아', needLuka: 140, icon: '✨', reward: '최고 명예 성소 칭호 & 영구 별빛 오라' }
];

// ==================== PHASE 2.3: 세계수 생태 구슬(Luka Orbs) 3종 실시간 지형·날씨 커스텀 ====================
export const LUKA_ECOLOGY_ORBS = [
  {
    id: 'orb_star_kelp',
    name: '별무늬 해초밭 구슬',
    icon: '🌟',
    desc: '바닥이 청록 별무늬 벨벳 잔디로 빛나고 반딧불이 춤춰요',
    groundHex: '#38A395',
    fogHex: '#7BDFF2',
    particleHex: '#72EFDD',
    weather: 'stardust'
  },
  {
    id: 'orb_pink_sand',
    name: '몽글빛 분홍 모래사장 구슬',
    icon: '🌸',
    desc: '마을 전체가 따스한 분홍 코랄 모래와 벚꽃 물결로 물들어요',
    groundHex: '#E8A5B8',
    fogHex: '#FFD6E0',
    particleHex: '#FF9F9B',
    weather: 'petals'
  },
  {
    id: 'orb_pearl_snow',
    name: '눈송이 진주 구슬',
    icon: '❄️',
    desc: '하얀 진주 눈송이가 펑펑 내리고 눈사람 언덕이 활성화돼요',
    groundHex: '#D4F1F9',
    fogHex: '#BDE0FE',
    particleHex: '#FFFFFF',
    weather: 'snow'
  }
];

// ==================== PHASE 3: 소소한 피지컬 메인/서브 미션 10종 카탈로그 ====================
export const PHYSICAL_SIDE_MISSIONS = [
  { id: 'pm_snowman', num: 1, icon: '⛄', title: '대굴대굴 진주 눈사람 만들기', short: '눈덩이 굴려 합체!', rewardCoins: 350, rewardLuka: 15, desc: '눈송이 언덕에서 눈덩이를 직접 밀어 키워 몸통과 머리를 합체시켜 따봉 눈사람을 완성하세요!' },
  { id: 'pm_surfing', num: 2, icon: '🏄', title: '아쿠아 서핑보드 파도타기 챌린지', short: '균형 + 360° 점프 5링!', rewardCoins: 420, rewardLuka: 18, desc: '해변 서핑 스팟에서 서핑보드를 타고 파도 밸런스를 유지하며 별빛 고리 5개를 통과하세요!' },
  { id: 'pm_porridge', num: 3, icon: '🦊', title: '과식해 쓰러진 이웃 영양죽 먹이기', short: '곡물 영양죽 끓여주기', rewardCoins: 280, rewardLuka: 12, desc: '광장에 배를 잡고 쓰러진 이웃을 위해 따끈한 곡물 영양죽을 보글보글 끓여 먹여주세요!' },
  { id: 'pm_saphir', num: 4, icon: '🌲', title: '나무에 끼인 모험가 사피르 구출', short: '나무 3회 흔들기!', rewardCoins: 300, rewardLuka: 14, desc: '나무 꼭대기에 거꾸로 끼인 살쾡이 모험가 사피르를 나무 흔들기 3회로 멋지게 구출하세요!' },
  { id: 'pm_tonic', num: 5, icon: '🍲', title: '감기 걸린 대장 신비의 보라 탕약', short: '보라색 약초 탕약 달이기', rewardCoins: 320, rewardLuka: 14, desc: '어지럼증 별이 뜬 마을 대장에게 약초와 진주 이슬로 달인 신비의 보라색 탕약을 건네주세요!' },
  { id: 'pm_delivery', num: 6, icon: '🛵', title: '노란 헬멧 스타 오더 시간제한 배달', short: '헬멧 착용 · 45초 배달!', rewardCoins: 460, rewardLuka: 16, desc: '노란 배달 헬멧과 보온 가방을 착용하고 제한 시간 안에 이웃 집 문 앞까지 요리를 배달하세요!' },
  { id: 'pm_drift_star', num: 7, icon: '🌟', title: '숨겨진 여행 표류별 수수께끼 풀기', short: '수수께끼 표류별 찾기', rewardCoins: 340, rewardLuka: 20, desc: '여행자의 메아리가 내는 수수께끼를 풀고 섬 곳곳에 숨겨진 보라빛 여행 표류별을 찾아내세요!' },
  { id: 'pm_kalimba', num: 8, icon: '🎵', title: '별빛 무대 1~7 도레미 칼림바 & 댄스', short: '7음계 멜로디 리듬 콤보', rewardCoins: 310, rewardLuka: 15, desc: '별 모양 야외 무대에서 1(도)~7(시) 칼림바 건반 연주와 NPC 리듬 댄스 콤보를 성공시키세요!' },
  { id: 'pm_polaroid', num: 9, icon: '📸', title: '새 코디 입고 이웃과 V포즈 기념사진', short: '이모트 포즈 폴라로이드', rewardCoins: 260, rewardLuka: 12, desc: '사진기 모드에서 이모트(브이·손하트 등)를 고르고 이웃 옆에서 폴라로이드 기념사진을 찍으세요!' },
  { id: 'pm_housing', num: 10, icon: '🏠', title: '새 이웃 정식 초대 & 자재 납품 집짓기', short: '목재20·광석10·수액10', rewardCoins: 650, rewardLuka: 25, desc: '사피르와 두 번째 만남 후 정식 초대하고 자재 슬라이더로 이웃 전용 하우스를 완공하세요!' }
];

// ==================== PHASE 4: 12종 감정표현 이모트 & 마네킹 코디 프리셋 ====================
export const EMOTE_12_LIST = [
  { id: 'wave', icon: '👋', name: '인사' },
  { id: 'clap', icon: '👏', name: '박수' },
  { id: 'vpose', icon: '✌️', name: '브이' },
  { id: 'heart', icon: '🫶', name: '손하트' },
  { id: 'dance', icon: '💃', name: '춤추기' },
  { id: 'cute', icon: '🥰', name: '귀여움' },
  { id: 'cheer', icon: '🎉', name: '환호' },
  { id: 'think', icon: '🤔', name: '고민' },
  { id: 'shy', icon: '😳', name: '수줍음' },
  { id: 'star', icon: '🌟', name: '반짝' },
  { id: 'sleep', icon: '💤', name: '졸림' },
  { id: 'thumbs', icon: '👍', name: '따봉' }
];

export const MANNEQUIN_TRYON_OUTFITS = [
  { id: 'dino_pajama', name: '공룡 잠옷 후드', price: 680, dress: 'sprout_healer', acc: 'coral_sprout_hat', dyes: { dress: ['#72EFDD', '#FFE66D'], acc: ['#52B788', '#F4D35E'] } },
  { id: 'ribbon_star', name: '별빛 리본 드레스', price: 820, dress: 'aqua_alchemist', acc: 'flower_crown', dyes: { dress: ['#FF9F9B', '#FFF0F3'], acc: ['#FFE66D', '#FF8FA3'] } },
  { id: 'legato_cape', name: '레가토 별바다 망토', price: 1150, dress: 'atlantis_royal_wings', acc: 'manta_starlight_cape', dyes: { dress: ['#0077B6', '#FFD166'], acc: ['#00B4D8', '#90E0EF'] } }
];

// 해저 여행 수첩 — 줄글 대신 3D 그림 스탬프 슬롯(88×96)으로 표현되는 5장 이야기
export const PLANET_MISSIONS = [
  {
    id: 'quest_1_pure_water',
    stepNum: 1,
    title: '잠든 산호 새싹 깨우기',
    unlocksTools: ['watering', 'axe'],
    unlockBannerTitle: '소라 물뿌리개와 산호 도끼 선물!',
    rewardCoins: 280,
    getSubSteps: (st) => {
      const purified = Math.min(2, st.craftStats?.purifiedWater || 0);
      const planted = (st.worldTree?.level || 0) >= 1 ? 1 : 0;
      const watered = Math.min(2, st.worldTree?.waterCount || 0);
      return [
        { label: '맑은 생명수', countText: `${purified} / 2`, glbKey: 'pearl_purifier', artIcon: 'life_water', done: purified >= 2, ratio: purified / 2 },
        { label: '세계수 심기', countText: `${planted} / 1`, glbKey: 'coral_world_tree', artIcon: 'coral_seed', done: planted >= 1, ratio: planted },
        { label: '새싹 물주기', countText: `${watered} / 2`, glbKey: 'tool_watering_can', artIcon: 'shell_can', done: watered >= 2, ratio: watered / 2 }
      ];
    },
    check: (st) => (st.craftStats?.purifiedWater || 0) >= 2 && (st.worldTree?.level || 0) >= 1 && (st.worldTree?.waterCount || 0) >= 2,
    progressText: (st) => {
      const purified = Math.min(2, st.craftStats?.purifiedWater || 0);
      const watered = Math.min(2, st.worldTree?.waterCount || 0);
      return `맑은 생명수 ${purified}/2 · 물주기 ${watered}/2`;
    },
    getNavTarget: (st) => {
      if ((st.craftStats?.purifiedWater || 0) < 2 && (st.wateringCanCharges || 0) <= 0) {
        if ((st.inventory?.brine_water || 0) < 2) {
          return { kind: 'seawater_scoop', x: 0.0, z: 22.8, label: '해변 바닷물 뜨기' };
        }
        if ((st.inventory?.fine_sand || 0) < 1) {
          return { kind: 'sand_spot', x: -5.8, z: 18.8, label: '고운 모래 줍기' };
        }
        if ((st.inventory?.twig || 0) < 1) {
          return { kind: 'twig_spot', x: -4.2, z: 4.0, label: '산호 가지 줍기' };
        }
        return { kind: 'station_purifier', x: -6.4, z: 1.6, label: '진주 샘물 거름대' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '가운데 산호 세계수' };
    }
  },
  {
    id: 'quest_2_craft_sapling',
    stepNum: 2,
    title: '작은 공방과 묘목 키우기',
    unlocksTools: ['shovel', 'seed_bag', 'rod'],
    unlockBannerTitle: '조개 모종삽 · 씨앗 주머니 · 바다 낚싯대 선물!',
    rewardCoins: 550,
    getSubSteps: (st) => {
      const pk = Math.min(3, st.craftStats?.craftedPlank || 0);
      const ft = Math.min(2, st.craftStats?.craftedFertilizer || 0);
      const wtLv = Math.min(2, st.worldTree?.level || 0);
      return [
        { label: '산호 나무판', countText: `${pk} / 3`, glbKey: 'station_workbench', artIcon: 'coral_plank', done: pk >= 3, ratio: pk / 3 },
        { label: '꽃잎 영양제', countText: `${ft} / 2`, glbKey: 'item_sea_flower', artIcon: 'flower_potion', done: ft >= 2, ratio: ft / 2 },
        { label: '초롱 묘목', countText: `${wtLv} / 2`, glbKey: 'coral_world_tree', artIcon: 'coral_tree', done: wtLv >= 2, ratio: wtLv / 2 }
      ];
    },
    check: (st) => (st.craftStats?.craftedPlank || 0) >= 3 && (st.craftStats?.craftedFertilizer || 0) >= 2 && (st.worldTree?.level || 0) >= 2,
    progressText: (st) => {
      const pk = Math.min(3, st.craftStats?.craftedPlank || 0);
      const ft = Math.min(2, st.craftStats?.craftedFertilizer || 0);
      return `나무판 ${pk}/3 · 영양제 ${ft}/2`;
    },
    getNavTarget: (st) => {
      if ((st.craftStats?.craftedPlank || 0) < 3) {
        if ((st.inventory?.wood || 0) < 2 || (st.inventory?.twig || 0) < 1) {
          return { kind: 'tree_spot', x: -5.2, z: -9.4, label: '해초 나무 베기' };
        }
        return { kind: 'station_workbench', x: -9.2, z: -2.8, label: '조개 목공 작업대' };
      }
      if ((st.craftStats?.craftedFertilizer || 0) < 2) {
        if ((st.inventory?.wildflower || 0) < 2 || (st.inventory?.twig || 0) < 2) {
          return { kind: 'wildflower_spot', x: 3.4, z: 5.8, label: '말미잘 꽃 줍기' };
        }
        return { kind: 'station_compost', x: 6.2, z: 1.4, label: '산호 부엌 가마솥' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '산호 세계수 돌보기' };
    }
  },
  {
    id: 'quest_3_sea_harvest',
    stepNum: 3,
    title: '첫 해초 텃밭 가꾸기',
    unlocksTools: ['hammer', 'pickaxe'],
    unlocksNeighborVisit: true,
    unlockBannerTitle: '꾸미기 망치와 진주 곡괭이 선물!',
    rewardCoins: 1200,
    getSubSteps: (st) => {
      const shipped = Math.min(6, Math.min(st.gatherStats?.crops || 0, st.gatherStats?.shipped || 0));
      const fish = Math.min(3, st.gatherStats?.fish || 0);
      const wtLv = Math.min(3, st.worldTree?.level || 0);
      return [
        { label: '해초 보내기', countText: `${shipped} / 6`, glbKey: 'crop', artIcon: 'golden_kelp', done: (st.gatherStats?.crops || 0) >= 6 && (st.gatherStats?.shipped || 0) >= 6, ratio: ((Math.min(6, st.gatherStats?.crops || 0) + Math.min(6, st.gatherStats?.shipped || 0)) / 12) },
        { label: '바다 낚시', countText: `${fish} / 3`, glbKey: 'fish', artIcon: 'sea_fish', done: fish >= 3, ratio: fish / 3 },
        { label: '방울 나무', countText: `${wtLv} / 3`, glbKey: 'coral_world_tree', artIcon: 'coral_tree', done: wtLv >= 3, ratio: wtLv / 3 }
      ];
    },
    check: (st) => (st.gatherStats?.crops || 0) >= 6 && (st.gatherStats?.shipped || 0) >= 6 && (st.gatherStats?.fish || 0) >= 3 && (st.worldTree?.level || 0) >= 3,
    progressText: (st) => `해초 ${Math.min(6, st.gatherStats?.shipped || 0)}/6 · 물고기 ${Math.min(3, st.gatherStats?.fish || 0)}/3`,
    getNavTarget: (st) => {
      if ((st.gatherStats?.crops || 0) < 6) {
        if ((st.wateringCanCharges || 0) <= 0 && (st.inventory?.pure_water || 0) <= 0) {
          return (st.inventory?.brine_water || 0) < 2
            ? { kind: 'seawater_scoop', x: 0.0, z: 22.8, label: '해변 바닷물 뜨기' }
            : { kind: 'station_purifier', x: -6.4, z: 1.6, label: '진주 샘물 거름대' };
        }
        return { kind: 'crop_plot', x: -10.4, z: 4.6, label: '해초 텃밭 가꾸기' };
      }
      if ((st.gatherStats?.fish || 0) < 3) {
        return { kind: 'fish_spot', x: 2.2, z: 23.0, label: '남쪽 바닷가 낚시터' };
      }
      if ((st.gatherStats?.shipped || 0) < 6) {
        return { kind: 'shipping_box', x: -10.2, z: 0.4, label: '조개 배송함 넣기' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '산호 세계수 키우기' };
    }
  },
  {
    id: 'quest_4_sky_island',
    stepNum: 4,
    title: '바닷속 숨결, 산소마스크',
    unlocksTools: [],
    unlockBannerTitle: '햇살섬 나들이 성공! 더 깊은 바다가 열려요!',
    rewardCoins: 3200,
    getSubSteps: (st) => {
      const popoDone = Math.min(3, (st.completedStarOrders || []).filter((id) => id.startsWith('popo_order_')).length);
      const hasMask = (st.oxygenMaskTier || 0) >= 1 ? 1 : 0;
      const skyCnt = Math.min(8, st.gatherStats?.skyIslandGathered || 0);
      return [
        { label: '포포의 부탁', countText: `${popoDone} / 3`, glbKey: 'npc_popo_otter', artIcon: 'popo_otter', done: popoDone >= 3, ratio: popoDone / 3 },
        { label: '산소마스크', countText: `${hasMask} / 1`, glbKey: 'gear_oxygen_mask_mk1', artIcon: 'oxygen_mask', done: hasMask >= 1, ratio: hasMask },
        { label: '햇살섬 보물', countText: `${skyCnt} / 8`, glbKey: 'item_sun_amber', artIcon: 'sun_amber', done: skyCnt >= 8, ratio: skyCnt / 8 }
      ];
    },
    check: (st) => (st.oxygenMaskTier || 0) >= 1 && (st.gatherStats?.skyIslandGathered || 0) >= 8,
    progressText: (st) => `포포 부탁 ${Math.min(3, (st.completedStarOrders || []).filter((id) => id.startsWith('popo_order_')).length)}/3 · 햇살섬 ${Math.min(8, st.gatherStats?.skyIslandGathered || 0)}/8`,
    getNavTarget: (st) => {
      if ((st.oxygenMaskTier || 0) < 1) {
        const hasBp = (st.inventory?.blueprint_oxygen_mk1 || 0) >= 1;
        if (!hasBp) {
          return { kind: 'sea_shop', x: 11.4, z: -6.6, label: '포포의 조개상점' };
        }
        if ((st.inventory?.deep_pearl || 0) < 5) {
          return (st.inventory?.star_shell || 0) < 2
            ? { kind: 'sand_spot', x: 5.4, z: 18.8, label: '무지개 조개 줍기' }
            : { kind: 'station_workbench', x: -9.2, z: -2.8, label: '고운 진주알 다듬기' };
        }
        return { kind: 'sea_shop', x: 11.4, z: -6.6, label: '포포의 조개상점' };
      }
      return { kind: 'geyser_portal', x: 0.0, z: -20.8, label: '북쪽 물기둥 샘터' };
    }
  },
  {
    id: 'quest_5_abyss_unique',
    stepNum: 5,
    title: '깊은 바다의 전설 보물',
    unlocksTools: [],
    unlockBannerTitle: '아쿠아리아의 눈부신 바다 궁전 완성!',
    rewardCoins: 8500,
    getSubSteps: (st) => {
      const wtLv = Math.min(5, st.worldTree?.level || 0);
      const abyssCnt = Math.min(10, st.gatherStats?.abyssGathered || 0);
      const uniqueCnt = Math.min(1, (st.craftedUniques || []).length);
      return [
        { label: '큰 세계수', countText: `${wtLv} / 5`, glbKey: 'coral_world_tree', artIcon: 'coral_tree', done: wtLv >= 5, ratio: wtLv / 5 },
        { label: '심해의 보석', countText: `${abyssCnt} / 10`, glbKey: 'item_abyss_core', artIcon: 'abyss_pearl', done: abyssCnt >= 10, ratio: abyssCnt / 10 },
        { label: '전설 보물', countText: `${uniqueCnt} / 1`, glbKey: 'unique_solar_fountain', artIcon: 'golden_starfish', done: uniqueCnt >= 1, ratio: uniqueCnt }
      ];
    },
    check: (st) => (st.gatherStats?.abyssGathered || 0) >= 10 && Array.isArray(st.craftedUniques) && st.craftedUniques.length >= 1,
    progressText: (st) => `심해 보석 ${Math.min(10, st.gatherStats?.abyssGathered || 0)}/10 · 전설 보물 ${(st.craftedUniques || []).length}/4`,
    getNavTarget: (st) => {
      if ((st.gatherStats?.abyssGathered || 0) < 10) {
        return { kind: 'abyss_portal', x: 18.2, z: 15.6, label: '남동쪽 깊은 바다 길' };
      }
      return { kind: 'station_workbench', x: -9.2, z: -2.8, label: '조개 목공 작업대' };
    }
  }
];

export const BUILDER_TABS = [
  { id: 'landscape', icon: '🌺', label: '텃밭과 나무' },
  { id: 'terraform', icon: '⛰️', label: '언덕과 물길' },
  { id: 'trails', icon: '🐚', label: '조개 산책길' },
  { id: 'structures', icon: '🏰', label: '집과 가구' }
];

export const LANDSCAPE_CATALOG = [
  { id: 'plot_1x1', kind: 'farm_1x1', name: '작은 해초 텃밭', icon: '🌾', price: 120 },
  { id: 'plot_3x3', kind: 'farm_3x3', name: '넓은 해초 텃밭', icon: '🚜', price: 780 },
  { id: 'tree_giant_oak', kind: 'tree', variant: 'deep_green', name: '푸른 해초 나무', icon: '🌺', price: 240 },
  { id: 'tree_golden_ginkgo', kind: 'tree', variant: 'sunlit_gold', name: '황금 산호 나무', icon: '✨', price: 320 },
  { id: 'bush_round_clump', kind: 'accent', variant: 'round_bush', name: '동글 해초 수풀', icon: '🌿', price: 85 },
  { id: 'pot_monstera', kind: 'accent', variant: 'monstera_pot', name: '진주 꽃화분', icon: '🌿', price: 140 }
];

export const TERRAFORM_TOOLS = [
  { id: 'raise', icon: '⛰️', name: '산호 언덕 쌓기', cost: 0 },
  { id: 'lower', icon: '⛏️', name: '바닥 평평하게', cost: 0 },
  { id: 'water', icon: '💧', name: '작은 연못 파기', cost: 0 },
  { id: 'waterfall', icon: '🌊', name: '방울 폭포 놓기', cost: 0 }
];

export const TRAIL_TILES = [
  { id: 'dirt_path', icon: '🏖️', name: '고운 모래길', cost: 20 },
  { id: 'stone_path', icon: '🐚', name: '자개 조개길', cost: 35 },
  { id: 'wood_deck', icon: '🌳', name: '산호 나무길', cost: 50 },
  { id: 'wood_bridge', icon: '🌉', name: '작은 나무다리', cost: 90 },
  { id: 'erase_decal', icon: '🧹', name: '원래 풀밭으로', cost: 0 }
];

export const SPACE_STAGES = [
  { id: 1, code: 'small', name: '아담한 소라집', subtitle: '포근한 첫 보금자리', cost: 0, reqMats: {}, width: 9.5, depth: 8.5, wallH: 3.6, hasLoft: false },
  { id: 2, code: 'medium', name: '넓은 자개 거실', subtitle: '햇살 드는 바다 거실', cost: 2400, reqMats: { crafted_plank: 6, cream_sand: 6 }, width: 12.5, depth: 9.8, wallH: 3.8, hasLoft: false },
  { id: 3, code: 'large_loft', name: '2층 유리 해저 궁전', subtitle: '다락방 있는 유리 궁전', cost: 9500, reqMats: { crafted_plank: 12, star_crystal: 4, deep_pearl: 4 }, width: 15.0, depth: 11.8, wallH: 7.2, hasLoft: true, loftY: 3.55 }
];

export const ITEM_CATEGORIES = [
  { id: 'all', label: '모두 보기', icon: '✨' },
  { id: 'unique', label: '전설 보물', icon: '👑' },
  { id: 'outdoor', label: '마당 꾸미기', icon: '🐚' },
  { id: 'signature', label: '방 안 가구', icon: '🛋️' },
  { id: 'clutter', label: '작은 소품', icon: '🌿' },
  { id: 'wall_ceiling', label: '창문과 등불', icon: '🏮' }
];

export const FURNITURE_CATALOG = [
  {
    id: 'unique_solar_fountain', name: '무지개 햇살 분수', category: 'unique', mountType: 'outdoor', theme: 'unique', glbKey: 'unique_solar_fountain',
    price: 0, materials: {}, requiresUniqueUnlock: true, size: [2.8, 2.8, 2.8],
    icon: '☀️', interactLabel: '무지개 햇살 소원 빌기', interactType: 'solar_fountain'
  },
  {
    id: 'unique_abyss_throne', name: '산호 오르골 의자', category: 'unique', mountType: 'outdoor', theme: 'unique', glbKey: 'unique_abyss_throne',
    price: 0, materials: {}, requiresUniqueUnlock: true, size: [2.4, 2.6, 2.2],
    icon: '👑', interactLabel: '오르골 틀고 앉아 쉬기', interactType: 'abyss_throne'
  },
  {
    id: 'country_wood_cabin', name: '소라 산호 별채', category: 'outdoor', mountType: 'outdoor', theme: 'sea', glbKey: 'shell_house', isHouseScale: true, requires4StageBuild: true,
    price: 1400, materials: { crafted_plank: 5, cream_sand: 4 }, size: [3.2, 3.4, 3.0],
    icon: '🐚', interactLabel: '소라집 안으로 들어가기', interactType: 'enter_house'
  },
  {
    id: 'stump_stool_set', name: '산호 통나무 의자', category: 'outdoor', mountType: 'outdoor', theme: 'sea',
    price: 120, materials: { wood: 2 }, size: [0.9, 0.55, 0.9],
    icon: '🌺', interactLabel: '통나무 의자에 앉기', interactType: 'sit'
  },
  {
    id: 'monstera_planter_item', name: '말미잘 꽃화분', category: 'clutter', mountType: 'outdoor', theme: 'sea', glbKey: 'item_sea_flower',
    price: 150, materials: { terracotta: 2 }, size: [0.85, 1.15, 0.85],
    icon: '🌸', interactLabel: '꽃잎 쓰다듬기', interactType: 'sparkle'
  },
  {
    id: 'meadow_wood_gazebo', name: '진주 조개 정자', category: 'outdoor', mountType: 'outdoor', theme: 'sea', requires4StageBuild: true,
    price: 850, materials: { crafted_plank: 3, wood: 4 }, size: [2.8, 3.0, 2.8],
    icon: '🐚', interactLabel: '정자 그늘에서 쉬기', interactType: 'sit'
  },
  {
    id: 'natural_stone_fountain', name: '진주 조개 분수', category: 'outdoor', mountType: 'outdoor', theme: 'sea', glbKey: 'pearl_purifier',
    price: 680, materials: { cream_sand: 3, pure_water: 2 }, size: [2.0, 1.6, 2.0],
    icon: '⛲', interactLabel: '시원한 물방울 구경하기', interactType: 'bath'
  },
  {
    id: 'oak_garden_bench', name: '산호 긴 의자', category: 'outdoor', mountType: 'outdoor', theme: 'sea',
    price: 260, materials: { crafted_plank: 2 }, size: [1.65, 0.95, 0.78],
    icon: '🛋️', interactLabel: '긴 의자에 앉기', interactType: 'sit'
  },
  {
    id: 'rustic_wood_fence', name: '진주 산호 울타리', category: 'outdoor', mountType: 'outdoor', theme: 'sea',
    price: 110, materials: { wood: 2 }, size: [2.2, 0.95, 0.35],
    icon: '🚧', interactLabel: '울타리 살피기', interactType: 'sparkle'
  },
  {
    id: 'forest_sofa', name: '폭신 조개 소파', category: 'signature', mountType: 'floor', theme: 'sea',
    price: 540, materials: { crafted_plank: 2 }, size: [1.65, 0.95, 0.88],
    icon: '🛋️', interactLabel: '소파에 기대어 쉬기', interactType: 'sit'
  },
  {
    id: 'cloud_bed', name: '진주 조개 침대', category: 'signature', mountType: 'floor', theme: 'cloud',
    price: 720, materials: { crafted_plank: 3, deep_pearl: 1 }, size: [1.8, 1.65, 1.9],
    icon: '🛏️', interactLabel: '조개 침대에 눕기', interactType: 'sit'
  },
  {
    id: 'forest_table', name: '자개 찻상', category: 'signature', mountType: 'floor', theme: 'tea',
    price: 420, materials: { crafted_plank: 2 }, size: [1.55, 0.72, 0.98],
    icon: '🍽️', interactLabel: '따뜻한 차 마시기', interactType: 'sit'
  },
  {
    id: 'wall_vine_mirror', name: '진주 옷거울', category: 'wall_ceiling', mountType: 'wall', theme: 'sea',
    price: 340, materials: { crafted_plank: 1 }, size: [0.8, 1.12, 0.12],
    icon: '✨', interactLabel: '바닷속 옷장 열기', interactType: 'wardrobe'
  },
  // ==================== v43 신규 Meshy 3D 침대 · 휴식 의자 · 별 러그 · 다품종 나무 & 꽃밭 ====================
  {
    id: 'furn_pearl_shell_bed', name: '진주 조개 싱글 침대', category: 'signature', decCat: 'basic', mountType: 'outdoor', theme: 'sea', glbKey: 'furn_pearl_shell_bed',
    price: 380, materials: { wood: 2 }, size: [1.5, 1.2, 2.0], starterQty: 3,
    icon: '🛏️', interactLabel: '🛏️ 침대에 누워 눈 붙이기', interactType: 'bed_rest'
  },
  {
    id: 'furn_green_leaf_bed', name: '나뭇잎 퀼트 침대', category: 'signature', decCat: 'basic', mountType: 'outdoor', theme: 'forest', glbKey: 'furn_green_leaf_bed',
    price: 420, materials: { wood: 2 }, size: [1.5, 1.15, 2.0], starterQty: 2,
    icon: '🛏️', interactLabel: '🛏️ 침대에 누워 눈 붙이기', interactType: 'bed_rest'
  },
  {
    id: 'furn_golden_canopy_bed', name: '로열 캐노피 더블 침대', category: 'signature', decCat: 'fixed', mountType: 'outdoor', theme: 'cloud', glbKey: 'furn_golden_canopy_bed',
    price: 980, materials: { crafted_plank: 3 }, size: [2.1, 2.4, 2.2], starterQty: 2,
    icon: '👑', interactLabel: '🛏️ 침대에 누워 눈 붙이기', interactType: 'bed_rest'
  },
  {
    id: 'furn_beach_sun_lounger', name: '하얀 해변 썬베드', category: 'outdoor', decCat: 'outdoor', mountType: 'outdoor', theme: 'sea', glbKey: 'furn_beach_sun_lounger',
    price: 260, materials: { wood: 2 }, size: [1.0, 0.9, 1.9], starterQty: 3,
    icon: '🏖️', interactLabel: '🪑 앉아서 쉬기', interactType: 'chair_rest'
  },
  {
    id: 'furn_rattan_egg_swing', name: '라탄 에그 행잉 스윙체어', category: 'signature', decCat: 'func', mountType: 'outdoor', theme: 'tea', glbKey: 'furn_rattan_egg_swing',
    price: 520, materials: { wood: 3 }, size: [1.3, 2.0, 1.3], starterQty: 3,
    icon: '🪑', interactLabel: '🪑 앉아서 쉬기', interactType: 'chair_rest'
  },
  {
    id: 'furn_star_rug_patch', name: '황금 별 바닥 패치', category: 'clutter', decCat: 'deco', mountType: 'outdoor', theme: 'cloud', glbKey: 'furn_star_rug_patch',
    price: 180, materials: { fine_sand: 2 }, size: [2.0, 0.12, 2.0], starterQty: 4,
    icon: '⭐', interactLabel: '별빛 패치 위에서 반짝이기', interactType: 'sparkle'
  },
  {
    id: 'tree_yellow_blossom_item', name: '노란 꽃나무', category: 'outdoor', decCat: 'plant', mountType: 'outdoor', theme: 'forest', glbKey: 'tree_yellow_blossom',
    price: 220, materials: { wood: 1 }, size: [2.2, 3.6, 2.2], starterQty: 5,
    icon: '🌼', interactLabel: '향기로운 꽃잎 감상하기', interactType: 'sparkle'
  },
  {
    id: 'tree_golden_autumn_item', name: '황금 단풍나무', category: 'outdoor', decCat: 'plant', mountType: 'outdoor', theme: 'forest', glbKey: 'tree_golden_autumn',
    price: 240, materials: { wood: 1 }, size: [2.2, 3.7, 2.2], starterQty: 5,
    icon: '🍁', interactLabel: '황금 단풍 감상하기', interactType: 'sparkle'
  },
  {
    id: 'tree_pine_cone_item', name: '청록 원뿔 침엽수', category: 'outdoor', decCat: 'plant', mountType: 'outdoor', theme: 'forest', glbKey: 'tree_pine_cone_evergreen',
    price: 210, materials: { wood: 1 }, size: [1.9, 4.0, 1.9], starterQty: 5,
    icon: '🌲', interactLabel: '상쾌한 솔향기 맡기', interactType: 'sparkle'
  },
  {
    id: 'flower_sunflower_item', name: '해바라기 군락', category: 'clutter', decCat: 'plant', mountType: 'outdoor', theme: 'forest', glbKey: 'flower_sunflower_cluster',
    price: 110, materials: { wildflower: 1 }, size: [1.1, 1.2, 1.1], starterQty: 8,
    icon: '🌻', interactLabel: '햇살 해바라기 쓰다듬기', interactType: 'sparkle'
  },
  {
    id: 'flower_white_daisy_item', name: '하얀 데이지 들꽃밭', category: 'clutter', decCat: 'plant', mountType: 'outdoor', theme: 'forest', glbKey: 'flower_white_daisy_patch',
    price: 95, materials: { wildflower: 1 }, size: [1.2, 0.8, 1.2], starterQty: 8,
    icon: '🌼', interactLabel: '하얀 데이지 향기 맡기', interactType: 'sparkle'
  },
  {
    id: 'flower_orange_lily_item', name: '주황 나리·튤립 꽃밭', category: 'clutter', decCat: 'plant', mountType: 'outdoor', theme: 'forest', glbKey: 'flower_orange_lily_patch',
    price: 105, materials: { wildflower: 1 }, size: [1.2, 0.9, 1.2], starterQty: 8,
    icon: '🌷', interactLabel: '주황 나리꽃 감상하기', interactType: 'sparkle'
  }
];

export const OMNI_GALLERY_CATALOG = [
  { id: 'gear_oxygen_mask_mk1', group: '잠수 도구', name: '방울 산소마스크', emoji: '🤿', glbKey: 'gear_oxygen_mask_mk1' },
  { id: 'gear_abyss_helmet_mk2', group: '잠수 도구', name: '무지개 잠수 헬멧', emoji: '👑', glbKey: 'gear_abyss_helmet_mk2' },
  { id: 'deep_pearl', group: '공방 보석', name: '고운 진주알', emoji: '⚪', glbKey: 'pearl_purifier' },
  { id: 'sea_kelp_stew', group: '따끈한 요리', name: '해초 보양 수프', emoji: '🍲', glbKey: 'fruit_abyss_swirl' },
  { id: 'solar_amber_crystal', group: '햇살섬 보물', name: '햇살 호박석', emoji: '☀️', glbKey: 'item_sun_amber' },
  { id: 'windbird_golden_feather', group: '햇살섬 보물', name: '바람새 금깃털', emoji: '✨', glbKey: 'item_sun_amber' },
  { id: 'solar_devil_fruit', group: '햇살섬 보물', name: '태양 불꽃열매', emoji: '🔥', glbKey: 'fruit_solar_devil' },
  { id: 'kraken_black_pearl', group: '깊은바다 보물', name: '밤바다 흑진주', emoji: '🔮', glbKey: 'item_abyss_core' },
  { id: 'leviathan_glow_scale', group: '깊은바다 보물', name: '은하수 비늘', emoji: '🐉', glbKey: 'item_abyss_core' },
  { id: 'abyss_magma_crystal', group: '깊은바다 보물', name: '붉은 해구석', emoji: '🌋', glbKey: 'item_sun_amber' },
  { id: 'unique_solar_fountain', group: '전설 보물', name: '무지개 햇살 분수', emoji: '⛲', glbKey: 'unique_solar_fountain' },
  { id: 'unique_abyss_throne', group: '전설 보물', name: '산호 오르골 의자', emoji: '👑', glbKey: 'unique_abyss_throne' },
  { id: 'pure_water', group: '공방 손질품', name: '맑은 생명수', emoji: '💧', glbKey: 'pearl_purifier' },
  { id: 'herb_berry', group: '바다 열매', name: '소용돌이 열매', emoji: '🍇', glbKey: 'fruit_abyss_swirl' },
  { id: 'wildflower', group: '바다 꽃', name: '말미잘 꽃', emoji: '🌸', glbKey: 'item_sea_flower' },
  { id: 'golden_rice', group: '텃밭 작물', name: '황금 진주해초', emoji: '🌾', glbKey: 'crop' },
  { id: 'fish_coral_clown', group: '바다 물고기', name: '산호 흰동가리', emoji: '🐠', glbKey: 'fish' },
  { id: 'fish_abyss_lantern', group: '깊은바다 물고기', name: '초롱 심해어', emoji: '🐟', glbKey: 'fish' }
];

export const NEIGHBOR_VILLAGES = [
  {
    id: 'pearl_lagoon',
    ownerName: '세이렌',
    villageName: '진주빛 산호 마을',
    badge: '맑은 물결 세계수',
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
    villageName: '햇살 산호 정원',
    badge: '향기로운 꽃세계수',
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
    villageName: '은하수 유리 궁전',
    badge: '반짝이는 보석 세계수',
    likes: 3540,
    groundHex: '#349B8E',
    cliffHex: '#D8C8B8',
    waterHex: '#48CAE4',
    houseEdition: 'crystal_palace_2f',
    worldTree: { level: 5, exp: 4200, dna: { forest: 60, sea: 190, mineral: 220, blossom: 80 } }
  }
];

export const DRESSUP_CATEGORIES = [
  { id: 'dress', artIcon: 'wardrobe_dress', label: '한벌옷', camPreset: 'full' },
  { id: 'acc', artIcon: 'pearl_clam', label: '모자·망토', camPreset: 'full' },
  { id: 'hair', artIcon: 'coral_tree', label: '헤어', camPreset: 'face' },
  { id: 'face_acc', artIcon: 'pearl_clam', label: '얼굴 장식', camPreset: 'face' },
  { id: 'top', artIcon: 'wardrobe_dress', label: '상의', camPreset: 'upper' },
  { id: 'bottom', artIcon: 'backpack', label: '하의', camPreset: 'lower' },
  { id: 'shoes', artIcon: 'golden_starfish', label: '신발', camPreset: 'feet' },
  { id: 'hand_prop', artIcon: 'umbrella', label: '손 소품', camPreset: 'full' },
  { id: 'face', artIcon: 'abyss_pearl', label: '눈동자', camPreset: 'face' },
  { id: 'socks', artIcon: 'sprout_leaf', label: '양말', camPreset: 'feet' }
];

export const DRESSUP_PARTS = {
  dress: [
    { id: 'aqua_alchemist', name: '진주 공방 한벌옷', isAquaSignature: true, baseC1: '#38A395', baseC2: '#90F1EF' },
    { id: 'jellyfish_cape_dress', name: '둥실 발광 해파리 케이프', setKey: 'set_jellyfish_cape', baseC1: '#72EFDD', baseC2: '#FF9EBB' },
    { id: 'brass_diver_suit', name: '꼬마 잠수부 황동 슈트', setKey: 'set_brass_diver', baseC1: '#1D3557', baseC2: '#FFD166' },
    { id: 'manta_hood_poncho', name: '만타가오리 후드 판초', setKey: 'set_manta_poncho', baseC1: '#0077B6', baseC2: '#80FFDB' },
    { id: 'pearl_clam_frill_dress', name: '진주 조개 프릴 드레스', setKey: 'set_pearl_frill', baseC1: '#FFB3C6', baseC2: '#FFFDF8' },
    { id: 'baby_otter_overalls', name: '아기 해달 멜빵 세트', setKey: 'set_baby_otter', baseC1: '#C68B59', baseC2: '#FFE5D9' },
    { id: 'atlantis_royal_wings', name: '은하수 날개 예복', isLegendaryUnique: true, baseC1: '#00B4D8', baseC2: '#FFD166' },
    { id: 'sprout_healer', name: '산호 망토 한벌옷', isSproutSignature: true, baseC1: '#48CAE4', baseC2: '#F4D35E' },
    { id: 'none', name: '상·하의 자유 믹스매치', isNone: true, baseC1: '#2B597A', baseC2: '#F7F5EE' },
    { id: 'apron_onepiece', name: '조개 세일러 원피스', baseC1: '#48CAE4', baseC2: '#FFFDF8' },
    { id: 'atelier_coatdress', name: '분홍 산호 코트', baseC1: '#FF8FA3', baseC2: '#FFFBF5' }
  ],
  acc: [
    { id: 'jellyfish_hood', name: '말랑 발광 해파리 후드', slot: 'jelly_hat', glbKey: 'hat_jellyfish', baseC1: '#72EFDD', baseC2: '#FF9F9B' },
    { id: 'otter_fur_beanie', name: '아기 해달 귀 털모자', slot: 'otter_hat', glbKey: 'hat_beret', baseC1: '#C68B59', baseC2: '#FFF3E2' },
    { id: 'brass_captain_cap', name: '꼬마 잠수부 황동 캡', slot: 'hat', glbKey: 'hat_beret', baseC1: '#1D3557', baseC2: '#FFD166' },
    { id: 'coral_sprout_hat', name: '아기 산호 모자', slot: 'coral_hat', glbKey: 'hat_sprout_coral', baseC1: '#FF8FA3', baseC2: '#48CAE4' },
    { id: 'manta_starlight_cape', name: '만타가오리 유체 케이프', slot: 'fluid_cape', glbKey: 'cape_manta_starlight', baseC1: '#0077B6', baseC2: '#90E0EF' },
    { id: 'atlantis_royal_cape', name: '은하수 날개 왕관', slot: 'royal_wings', glbKey: 'cape_manta_starlight', baseC1: '#FFD166', baseC2: '#48CAE4' },
    { id: 'sprout_hood', name: '물방울 산호 후드', slot: 'sprout_hood', glbKey: null, baseC1: '#48CAE4', baseC2: '#F4D35E' },
    { id: 'straw_bonnet', name: '햇살섬 밀짚모자', slot: 'hat', glbKey: 'hat_straw', baseC1: '#E9C46A', baseC2: '#38A395' },
    { id: 'sprout_beret', name: '꼬마 선장 베레모', slot: 'hat', glbKey: 'hat_beret', baseC1: '#2B597A', baseC2: '#F4D35E' },
    { id: 'flower_crown', name: '진주 조개 프릴 화관', slot: 'hat', glbKey: 'hat_flower', baseC1: '#FF9F9B', baseC2: '#FFFDF5' },
    { id: 'star_backpack', name: '조개 탐험 배낭', slot: 'bag', glbKey: 'bag_backpack', baseC1: '#38A395', baseC2: '#F4D35E' },
    { id: 'none', name: '벗기', isNone: true, slot: 'none', glbKey: null, baseC1: '#CCCCCC', baseC2: '#EEEEEE' }
  ],
  face_acc: [
    { id: 'none', name: '없음', isNone: true, baseC1: '#FFE4CE', baseC2: '#FFFFFF' },
    { id: 'clam_cheek_sticker', name: '조개 진주 볼 스티커', baseC1: '#FF8FA3', baseC2: '#90F1EF' },
    { id: 'waterproof_bandaid', name: '방수 반창고 밴드', baseC1: '#FFD166', baseC2: '#FFFDF8' },
    { id: 'coral_glasses', name: '산호 동글 안경', baseC1: '#FF6B7A', baseC2: '#FFD166' },
    { id: 'brass_diver_goggles', name: '황동 잠수 고글', baseC1: '#FFD166', baseC2: '#48CAE4' }
  ],
  hand_prop: [
    { id: 'none', name: '빈손 (기본 도구)', isNone: true, baseC1: '#CCCCCC', baseC2: '#EEEEEE' },
    { id: 'jellyfish_umbrella', name: '발광 해파리 투명 우산', glbKey: 'prop_jellyfish_umbrella', baseC1: '#80FFDB', baseC2: '#FF9EBB' },
    { id: 'pearl_ocarina', name: '3D 진주 소라 오카리나', glbKey: 'toy_pearl_conch_ocarina', baseC1: '#FFE5EC', baseC2: '#72EFDD' },
    { id: 'clam_tambourine', name: '물방울 조개 탬버린', glbKey: 'toy_bubble_clam_tambourine', baseC1: '#FF8FA3', baseC2: '#FFD166' },
    { id: 'baby_otter_plush', name: '3D 아기 해달 봉제인형', glbKey: 'toy_baby_otter_plush', baseC1: '#C68B59', baseC2: '#FF8FA3' }
  ],
  hair: [
    { id: 'ponytail_ribbon', name: '은빛 물결 단발', baseC1: '#C8E7F5', baseC2: '#48CAE4' },
    { id: 'star_twintail', name: '분홍 산호 단발', baseC1: '#FF8FA3', baseC2: '#64DFDF' },
    { id: 'leaf_pixie', name: '밤바다 보라 단발', baseC1: '#6E5A9E', baseC2: '#9E8AC8' },
    { id: 'cloud_wave', name: '햇살 금빛 머리', baseC1: '#D4AF37', baseC2: '#FFF3B0' },
    { id: 'braid_crown', name: '초록 해초 단발', baseC1: '#2E8B7E', baseC2: '#80FFDB' },
    { id: 'fluffy_bob', name: '밀크티 고운 단발', baseC1: '#9C7E68', baseC2: '#F7F5EE' }
  ],
  face: [
    { id: 'starry_lens', name: '맑은 바다 눈동자', baseC1: '#0096C7', baseC2: '#ADE8F4' },
    { id: 'emerald_forest', name: '보랏빛 진주 눈동자', baseC1: '#5C4B8A', baseC2: '#C4B5FD' },
    { id: 'honey_amber', name: '따스한 호박 눈동자', baseC1: '#D97706', baseC2: '#FDE68A' },
    { id: 'cocoa_gentle', name: '분홍 산호 눈동자', baseC1: '#E07A5F', baseC2: '#FFD6E0' }
  ],
  top: [
    { id: 'vest_shirt', name: '바다 공방 조끼', baseC1: '#1D3557', baseC2: '#F4D35E' },
    { id: 'hoodie_crop', name: '물결 세일러 셔츠', baseC1: '#48CAE4', baseC2: '#FFFFFF' },
    { id: 'knit_cardigan', name: '포근 크림 가디건', baseC1: '#F7F5EE', baseC2: '#38A395' },
    { id: 'puff_blouse', name: '분홍 산호 블라우스', baseC1: '#FF9F9B', baseC2: '#FFFDF8' }
  ],
  bottom: [
    { id: 'denim_mini', name: '푸른 바다 반바지', baseC1: '#1D3557', baseC2: '#90E0EF' },
    { id: 'wide_cargo', name: '해초 산책 바지', baseC1: '#38A395', baseC2: '#B8F2E6' },
    { id: 'linen_slacks', name: '하얀 조개 반바지', baseC1: '#F7F5EE', baseC2: '#FFFFFF' },
    { id: 'pumpkin_shorts', name: '리본 산호 치마바지', baseC1: '#FF8FA3', baseC2: '#FFE5EC' }
  ],
  socks: [
    { id: 'knee_stripe', name: '물결 줄무늬 양말', baseC1: '#FFFFFF', baseC2: '#48CAE4' },
    { id: 'loose_warmers', name: '포근 산호 양말', baseC1: '#F7F5EE', baseC2: '#FF9F9B' },
    { id: 'bare_legs', name: '맨발목', isNone: true, baseC1: '#FFE4CE', baseC2: '#FFE4CE' }
  ],
  shoes: [
    { id: 'ribbon_flats', name: '물결 리본 장화', baseC1: '#0096C7', baseC2: '#F7F5EE' },
    { id: 'rain_boots', name: '금빛 나들이 장화', baseC1: '#F4D35E', baseC2: '#FFFDF0' },
    { id: 'chunky_sneakers', name: '초록 산책 구두', baseC1: '#38A395', baseC2: '#FFFFFF' },
    { id: 'lace_boots', name: '분홍 진주 부츠', baseC1: '#FF8FA3', baseC2: '#FFFDF8' }
  ]
};

export const DRESSUP_PALETTE = [
  { id: 'aqua_cyan', name: '맑은 하늘물빛', hex: '#48CAE4' },
  { id: 'kelp_mint', name: '푸른 해초민트', hex: '#38A395' },
  { id: 'biolum_teal', name: '초롱 에메랄드', hex: '#64DFDF' },
  { id: 'deep_navy', name: '깊은 밤바다', hex: '#1D3557' },
  { id: 'champagne_gold', name: '따스한 금빛', hex: '#F4D35E' },
  { id: 'solar_amber', name: '햇살 호박빛', hex: '#FFB703' },
  { id: 'coral_pink', name: '분홍 산호빛', hex: '#FF8FA3' },
  { id: 'peach_shell', name: '살구 조개빛', hex: '#FF9F9B' },
  { id: 'abyss_violet', name: '보라 진주빛', hex: '#7209B7' },
  { id: 'dumbo_lilac', name: '연보라 구름빛', hex: '#9FA8DA' },
  { id: 'pearl_cream', name: '자개 우유빛', hex: '#F7F5EE' },
  { id: 'pure_white', name: '하얀 진주빛', hex: '#FFFFFF' },
  { id: 'sandstone_beige', name: '고운 모래빛', hex: '#D8C8B8' },
  { id: 'otter_caramel', name: '해달 밤나무빛', hex: '#9C734B' },
  { id: 'silver_mist', name: '은빛 물안개', hex: '#C8E7F5' },
  { id: 'abyss_charcoal', name: '먹물 바위빛', hex: '#2B2D42' }
];
