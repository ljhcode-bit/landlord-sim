// 쁘띠 플래닛(Petit Planet) — 평화로운 벨벳 초원 · 2톤 자연 거목 & 햇살 단풍 · 새싹 후드 힐링 코스튬 · 다단계 해수 여과 통합 카탈로그

export const CRAFT_MATERIALS = [
  // 해수 채수 & 여과 정제 체인
  { id: 'brine_water', name: '짠 바닷물', icon: '🌊', group: '수변·정수', dna: 'sea', dnaPts: 6, rarity: 'common', hex: '#3FA2DC', bgHex: '#E6F6FC', basePrice: 8, isRawOnly: true },
  { id: 'fine_sand', name: '고운 모래', icon: '🏖️', group: '수변·정수', dna: 'mineral', dnaPts: 8, rarity: 'common', hex: '#D9A760', bgHex: '#FCF4E3', basePrice: 12, isRawOnly: true },
  { id: 'pure_water', name: '맑은 생명수', icon: '💧', group: '정제 완제품', dna: 'sea', dnaPts: 24, rarity: 'uncommon', hex: '#49B6D6', bgHex: '#E6F8FC', basePrice: 45, isRefined: true },

  // 숲 · 들판 채집 & 가공 완제품
  { id: 'twig', name: '나뭇가지', icon: '🌿', group: '숲·목재', dna: 'forest', dnaPts: 8, rarity: 'common', hex: '#7A5C43', bgHex: '#F5EFE8', basePrice: 12, isRawOnly: true },
  { id: 'wildflower', name: '은방울 백합', icon: '🤍', group: '들꽃·작물', dna: 'blossom', dnaPts: 10, rarity: 'common', hex: '#68B842', bgHex: '#F2F9EC', basePrice: 18, isRawOnly: true },
  { id: 'clover', name: '네잎클로버', icon: '🍀', group: '들꽃·작물', dna: 'blossom', dnaPts: 12, rarity: 'common', hex: '#56A33A', bgHex: '#EAF7E4', basePrice: 18 },
  { id: 'wood', name: '통나무 원목', icon: '🪵', group: '숲·목재', dna: 'forest', dnaPts: 14, rarity: 'common', hex: '#8A6242', bgHex: '#F7EFE6', basePrice: 24, isRawOnly: true },
  { id: 'acorn', name: '숲속 도토리', icon: '🌰', group: '숲·목재', dna: 'forest', dnaPts: 15, rarity: 'common', hex: '#7A4E2D', bgHex: '#F6ECE2', basePrice: 22 },
  { id: 'herb_berry', name: '달콤 망고열매', icon: '🥭', group: '들꽃·작물', dna: 'blossom', dnaPts: 18, rarity: 'common', hex: '#F29A38', bgHex: '#FFF5E6', basePrice: 32 },
  { id: 'crafted_plank', name: '튼튼한 각목', icon: '🪚', group: '정제 완제품', dna: 'forest', dnaPts: 36, rarity: 'uncommon', hex: '#B87D4B', bgHex: '#FCF2E6', basePrice: 68, isRefined: true },
  { id: 'forest_fertilizer', name: '숲의 영양제', icon: '✨', group: '정제 완제품', dna: 'blossom', dnaPts: 42, rarity: 'rare', hex: '#68B842', bgHex: '#ECF9E6', basePrice: 85, isRefined: true },

  // 바다 · 수확 작물 에센스
  { id: 'seaweed', name: '해변 해조류', icon: '🪸', group: '바다·어류', dna: 'sea', dnaPts: 14, rarity: 'common', hex: '#48A89C', bgHex: '#E6F7F5', basePrice: 22 },
  { id: 'star_shell', name: '조개껍질', icon: '🐚', group: '바다·어류', dna: 'sea', dnaPts: 18, rarity: 'uncommon', hex: '#56B8C8', bgHex: '#E8F8FA', basePrice: 40 },
  { id: 'dew_drop', name: '아침 이슬방울', icon: '🫧', group: '바다·어류', dna: 'sea', dnaPts: 14, rarity: 'common', hex: '#64C5D3', bgHex: '#EBF9FB', basePrice: 20 },
  { id: 'deep_sea_essence', name: '바다 활력 에센스', icon: '🧪', group: '정제 완제품', dna: 'sea', dnaPts: 56, rarity: 'rare', hex: '#3A9BDC', bgHex: '#E6F4FC', basePrice: 140, isRefined: true },

  // 자연석 · 원석 & 세공 프리즘 코어
  { id: 'cream_sand', name: '자연 석재', icon: '🪨', group: '광물', dna: 'mineral', dnaPts: 14, rarity: 'common', hex: '#9E968B', bgHex: '#F4F2EF', basePrice: 25 },
  { id: 'terracotta', name: '테라코타 점토', icon: '🧱', group: '광물', dna: 'forest', dnaPts: 12, rarity: 'common', hex: '#C87D55', bgHex: '#FCF0E8', basePrice: 28 },
  { id: 'silk_ribbon', name: '아마 섬유', icon: '🧶', group: '들꽃·작물', dna: 'blossom', dnaPts: 16, rarity: 'uncommon', hex: '#D4A86A', bgHex: '#FCF6EB', basePrice: 42 },
  { id: 'raw_star_ore', name: '별빛 원석', icon: '💎', group: '거친 원석', dna: 'mineral', dnaPts: 18, rarity: 'uncommon', hex: '#5AA9E6', bgHex: '#EBF5FC', basePrice: 65, isRawOnly: true },
  { id: 'raw_moonstone_ore', name: '문스톤 원석', icon: '🪨', group: '거친 원석', dna: 'mineral', dnaPts: 20, rarity: 'uncommon', hex: '#8E9AAF', bgHex: '#F0F2F7', basePrice: 72, isRawOnly: true },
  { id: 'raw_amber_ore', name: '호박석 원석', icon: '🟠', group: '거친 원석', dna: 'mineral', dnaPts: 22, rarity: 'uncommon', hex: '#E8B048', bgHex: '#FDF6E6', basePrice: 80, isRawOnly: true },

  { id: 'star_crystal', name: '별빛 프리즘코어', icon: '🔮', group: '세공 코어', dna: 'mineral', dnaPts: 68, rarity: 'rare', hex: '#64B5F6', bgHex: '#EBF5FE', basePrice: 190, isRefined: true },
  { id: 'moonstone', name: '달빛 프리즘코어', icon: '🌙', group: '세공 코어', dna: 'mineral', dnaPts: 72, rarity: 'rare', hex: '#9FA8DA', bgHex: '#EEF0FA', basePrice: 210, isRefined: true },
  { id: 'sun_amber', name: '햇살 골든코어', icon: '☀️', group: '세공 코어', dna: 'mineral', dnaPts: 78, rarity: 'rare', hex: '#E8C854', bgHex: '#FCF8E6', basePrice: 240, isRefined: true }
];

export const REFINERY_STATIONS = [
  {
    id: 'purifier',
    glbKey: 'station_purifier',
    name: '해수 여과 정수기',
    shortTitle: '💧 해수 여과 정수기',
    icon: '💧',
    accentHex: '#64C5D3',
    pos: { x: -6.4, z: 1.6 },
    rotY: 0.35
  },
  {
    id: 'compost',
    glbKey: 'station_compost',
    name: '발효 영양분 조합대',
    shortTitle: '🧪 영양분 조합대',
    icon: '🧪',
    accentHex: '#78C248',
    pos: { x: 6.2, z: 1.4 },
    rotY: -0.42
  },
  {
    id: 'workbench',
    glbKey: 'station_workbench',
    name: '목재·원석 세공 작업대',
    shortTitle: '⚒️ 목재·세공 작업대',
    icon: '⚒️',
    accentHex: '#E8C854',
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
    name: '맑은 생명수 (5/5 충전)',
    icon: '💧',
    accentHex: '#49B6D6',
    inputs: { brine_water: 1, fine_sand: 1, twig: 1 }
  },
  {
    id: 'ferment_forest_fertilizer',
    stationId: 'compost',
    outputId: 'forest_fertilizer',
    outputQty: 1,
    name: '숲의 영양제',
    icon: '✨',
    accentHex: '#68B842',
    inputs: { wildflower: 2, twig: 1 }
  },
  {
    id: 'brew_berry_fertilizer',
    stationId: 'compost',
    outputId: 'forest_fertilizer',
    outputQty: 2,
    name: '망고 발효 영양제 ×2',
    icon: '🥭',
    accentHex: '#F29A38',
    inputs: { wildflower: 1, herb_berry: 1 }
  },
  {
    id: 'extract_deep_sea_essence',
    stationId: 'compost',
    outputId: 'deep_sea_essence',
    outputQty: 1,
    name: '바다 활력 에센스',
    icon: '🌊',
    accentHex: '#3A9BDC',
    inputs: { golden_rice: 1, seaweed: 1 },
    altFishAny: true
  },
  {
    id: 'mill_sturdy_plank',
    stationId: 'workbench',
    outputId: 'crafted_plank',
    outputQty: 1,
    name: '튼튼한 각목',
    icon: '🪚',
    accentHex: '#C88D55',
    inputs: { wood: 2 }
  },
  {
    id: 'forge_star_prism_core',
    stationId: 'workbench',
    outputId: 'star_crystal',
    outputQty: 1,
    name: '별빛 프리즘코어',
    icon: '🔮',
    accentHex: '#64B5F6',
    inputs: { raw_star_ore: 1, twig: 1 }
  },
  {
    id: 'forge_moon_prism_core',
    stationId: 'workbench',
    outputId: 'moonstone',
    outputQty: 1,
    name: '달빛 프리즘코어',
    icon: '🌙',
    accentHex: '#9FA8DA',
    inputs: { raw_moonstone_ore: 1, twig: 1 }
  },
  {
    id: 'forge_amber_prism_core',
    stationId: 'workbench',
    outputId: 'sun_amber',
    outputQty: 1,
    name: '햇살 골든코어',
    icon: '☀️',
    accentHex: '#E8C854',
    inputs: { raw_amber_ore: 1, twig: 1 }
  }
];

export const RARE_MINERAL_EDITIONS = [
  {
    mineralId: 'star_crystal',
    editionId: 'crystal_prism',
    icon: '🔮',
    mineralName: '별빛 프리즘코어',
    editionName: '유리 온실 코티지',
    badgeColor: '#64B5F6',
    bonusMult: 1.5
  },
  {
    mineralId: 'moonstone',
    editionId: 'moon_starsea',
    icon: '🌙',
    mineralName: '달빛 프리즘코어',
    editionName: '달빛 정원 코티지',
    badgeColor: '#9FA8DA',
    bonusMult: 1.65
  },
  {
    mineralId: 'sun_amber',
    editionId: 'golden_atelier',
    icon: '☀️',
    mineralName: '햇살 골든코어',
    editionName: '햇살 아틀리에 코티지',
    badgeColor: '#E8C854',
    bonusMult: 2.0
  }
];

export const PLANET_ORIGINS = [
  {
    id: 'meadow',
    name: '🌿 포근한 벨벳 초원',
    groundHex: '#68B842',
    cliffHex: '#B8B0A4',
    waterHex: '#64C5D3',
    skyDay: '#93CCFA',
    fogDay: '#D4EEFC'
  }
];

export const SEASONS = [
  { id: 'spring', label: '🌱 봄', foliageHex: '#427E46', goldFoliageHex: '#E8C854' }
];

// 오직 맵 정중앙 주인공 『소원의 세계수』 단 1그루만 2.5배 크기로 우뚝 솟아 은은한 품격 아우라를 발산!
export const WISH_SEED_STAGES = [
  { level: 0, reqExp: 0, title: '빈 소원 화단', scale: 0.0 },
  { level: 1, reqExp: 15, title: '소원의 새싹', scale: 0.85 },
  { level: 2, reqExp: 65, title: '포근한 소원 묘목', scale: 1.35 },
  { level: 3, reqExp: 140, title: '햇살 머금은 소원수', scale: 1.85 },
  { level: 4, reqExp: 235, title: '별빛 품은 대자연수', scale: 2.20 },
  { level: 5, reqExp: 350, title: '평화의 소원 세계수', scale: 2.55 }
];

// STEP 2.2: 주변 일반 나무는 오직 평화로운 2가지 자연 톤(딥 그린 80% & 햇살 골드 단풍 20%)만 사용!
export const NATURAL_TREE_TONES = {
  deep_green: {
    id: 'deep_green',
    mainHex: '#2E5E3E',
    hiHex: '#5E9E47',
    trunkHex: '#634A38'
  },
  sunlit_gold: {
    id: 'sunlit_gold',
    mainHex: '#C5A83E',
    hiHex: '#E8C854',
    trunkHex: '#A69E92'
  }
};

export const WORLD_TREE_DNA_SPECS = {
  forest: {
    id: 'forest',
    name: '🌲 깊은 숲',
    shortLabel: '숲·목재',
    trunkHex: '#5E4634',
    leafBaseHex: '#3B7A42',
    leafHiHex: '#78C248',
    auraHex: '#C8F29B',
    titlePrefix: '포근한 숲결의',
    titleNoun: '그네 세계수'
  },
  sea: {
    id: 'sea',
    name: '🌊 맑은 해류',
    shortLabel: '바다·이슬',
    trunkHex: '#5B6E74',
    leafBaseHex: '#48A89C',
    leafHiHex: '#9CE3DC',
    auraHex: '#BAEBF2',
    titlePrefix: '투명한 물결의',
    titleNoun: '별바다 세계수'
  },
  mineral: {
    id: 'mineral',
    name: '✨ 은은한 별빛',
    shortLabel: '별빛 광물',
    trunkHex: '#7D7888',
    leafBaseHex: '#7DA8D8',
    leafHiHex: '#DCEBFA',
    auraHex: '#E6EEFF',
    titlePrefix: '별빛이 내려앉은',
    titleNoun: '성운 세계수'
  },
  blossom: {
    id: 'blossom',
    name: '🌼 햇살 꽃바람',
    shortLabel: '들꽃·열매',
    trunkHex: '#A69E92',
    leafBaseHex: '#D8B448',
    leafHiHex: '#F4DF82',
    auraHex: '#FFF2B8',
    titlePrefix: '따사로운 햇살의',
    titleNoun: '황금빛 세계수'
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

  const primary = total > 0 ? entries[0] : { key: 'forest', pts: 1, spec: WORLD_TREE_DNA_SPECS.forest };
  const secondary = total > 0 && entries[1].pts >= Math.max(12, total * 0.24) ? entries[1] : null;

  const ratios = {
    forest: total > 0 ? dna.forest / total : 1,
    sea: total > 0 ? dna.sea / total : 0,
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
    hasForestFeature: lv >= 2 && (ratios.forest >= 0.22 || total === 0),
    hasSeaFeature: lv >= 2 && ratios.sea >= 0.20,
    hasMineralFeature: lv >= 2 && ratios.mineral >= 0.20,
    hasBlossomFeature: lv >= 2 && ratios.blossom >= 0.20,
    customTitle
  };
}

export const CROPS_CATALOG = [
  { id: 'golden_rice', name: '벼 모종', matureName: '황금 벼', daysLabel: '1일', seedCost: 0, baseSell: 80, color: '#E8C854', stalkHex: '#68B842', growSec: 8, dna: 'blossom', dnaPts: 18 },
  { id: 'honey_carrot', name: '꿀당근 모종', matureName: '꿀당근', daysLabel: '1일', seedCost: 15, baseSell: 95, color: '#F28B38', stalkHex: '#56A33A', growSec: 10, dna: 'blossom', dnaPts: 20 },
  { id: 'star_berry', name: '산딸기 모종', matureName: '달콤 산딸기', daysLabel: '2일', seedCost: 25, baseSell: 120, color: '#E85D5D', stalkHex: '#48923E', growSec: 12, dna: 'blossom', dnaPts: 24 },
  { id: 'honey_pumpkin', name: '단호박 모종', matureName: '햇살 단호박', daysLabel: '2일', seedCost: 35, baseSell: 150, color: '#E8A838', stalkHex: '#3B7A3E', growSec: 14, dna: 'blossom', dnaPts: 28 }
];

export const RADIAL_TOOLS = [
  { id: 'hand', name: '맨손', sub: '모래·나뭇가지·백합 채집 & 나무 흔들기', icon: '✋', key: '1', accent: '#F2C94C', unlockQuestId: null, unlockHint: '기본 보유' },
  { id: 'watering', name: '3D 물뿌리개', sub: '해변 채수 & 맑은 생명수 관수', icon: '💧', key: '2', accent: '#64C5D3', unlockQuestId: null, unlockHint: '기본 지급 (맑은 물 여과 필요)' },
  { id: 'axe', name: '3D 도끼', sub: '거목 벌목 · 원목 채집', icon: '🪓', key: '3', accent: '#E89B48', unlockQuestId: 'quest_1_pure_water', unlockHint: '🔒 [임무 1: 해수 여과 & 새싹] 완료 시 해금' },
  { id: 'shovel', name: '3D 삽', sub: '텃밭 경작', icon: '🚜', key: '4', accent: '#78C248', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '🔒 [임무 2: 각목 & 숲의 영양제] 완료 시 해금' },
  { id: 'seed_bag', name: '3D 씨앗 주머니', sub: '모종 파종', icon: '🌱', key: '5', accent: '#96D668', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '🔒 [임무 2: 각목 & 숲의 영양제] 완료 시 해금' },
  { id: 'rod', name: '3D 낚싯대', sub: '아쿠아 해변 물고기 낚시', icon: '🎣', key: '6', accent: '#56B8D8', unlockQuestId: 'quest_2_craft_sapling', unlockHint: '🔒 [임무 2: 각목 & 숲의 영양제] 완료 시 해금' },
  { id: 'hammer', name: '3D 건축 망치', sub: '조경 · 지형 · 오두막 증축', icon: '🔨', key: '7', accent: '#E8B848', unlockQuestId: 'quest_3_sea_harvest', unlockHint: '🔒 [임무 3: 출하 & 바다 에센스] 완료 시 해금' },
  { id: 'pickaxe', name: '3D 보석 곡괭이', sub: '언덕 원석 채광', icon: '⛏️', key: '8', accent: '#9BA8D8', unlockQuestId: 'quest_3_sea_harvest', unlockHint: '🔒 [임무 3: 출하 & 바다 에센스] 완료 시 해금' }
];

export const PLANET_MISSIONS = [
  {
    id: 'quest_1_pure_water',
    stepNum: 1,
    title: '해수 여과 & 소원의 새싹 깨우기',
    unlocksTools: ['axe'],
    unlockBannerTitle: '🪓 3D 벌목 도끼 해금!',
    rewardCoins: 150,
    check: (st) => (st.craftStats?.purifiedWater || 0) >= 1 && (st.worldTree?.level || 0) >= 1 && (st.worldTree?.waterCount || 0) >= 1,
    progressText: (st) => {
      if ((st.craftStats?.purifiedWater || 0) < 1) {
        const hasBrine = (st.inventory?.brine_water || 0) >= 1;
        const hasFilter = (st.inventory?.fine_sand || 0) >= 1 && (st.inventory?.twig || 0) >= 1;
        if (!hasBrine) return '해변 아쿠아 물가에서 바닷물 채수 (0/1)';
        if (!hasFilter) return `모래(${Math.min(1, st.inventory?.fine_sand || 0)}/1) · 나뭇가지(${Math.min(1, st.inventory?.twig || 0)}/1) 채집`;
        return '해수 여과 정수기에서 맑은 생명수 정제';
      }
      if ((st.worldTree?.level || 0) < 1) return '중앙 화단에 소원의 씨앗 심기';
      return '소원의 새싹에 맑은 생명수 주기';
    },
    getNavTarget: (st) => {
      if ((st.craftStats?.purifiedWater || 0) < 1 && (st.wateringCanCharges || 0) <= 0) {
        if ((st.inventory?.brine_water || 0) < 1) {
          return { kind: 'seawater_scoop', x: 0.0, z: 22.8, label: '🌊 해변 바닷물 채수' };
        }
        if ((st.inventory?.fine_sand || 0) < 1) {
          return { kind: 'sand_spot', x: -5.8, z: 18.8, label: '🏖️ 모래사장 고운 모래' };
        }
        if ((st.inventory?.twig || 0) < 1) {
          return { kind: 'twig_spot', x: -4.2, z: 4.0, label: '🌿 나뭇가지 줍기' };
        }
        return { kind: 'station_purifier', x: -6.4, z: 1.6, label: '💧 해수 여과 정수기' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌱 중앙 소원 화단' };
    }
  },
  {
    id: 'quest_2_craft_sapling',
    stepNum: 2,
    title: '각목 제재 & 숲의 영양제 숙성',
    unlocksTools: ['shovel', 'seed_bag', 'rod'],
    unlockBannerTitle: '🚜 3D 삽 · 🌱 씨앗 주머니 · 🎣 낚싯대 해금!',
    rewardCoins: 240,
    check: (st) => (st.craftStats?.craftedPlank || 0) >= 1 && (st.craftStats?.craftedFertilizer || 0) >= 1 && (st.worldTree?.level || 0) >= 2,
    progressText: (st) => {
      const pk = Math.min(1, st.craftStats?.craftedPlank || 0);
      const ft = Math.min(1, st.craftStats?.craftedFertilizer || 0);
      return `각목 ${pk}/1 · 숲의 영양제 ${ft}/1 · 세계수 Lv.${st.worldTree?.level || 0}/2`;
    },
    getNavTarget: (st) => {
      if ((st.craftStats?.craftedPlank || 0) < 1 && (st.inventory?.crafted_plank || 0) < 1) {
        if ((st.inventory?.wood || 0) < 2) {
          return { kind: 'tree_spot', x: -7.2, z: -11.5, label: '🪓 거목 원목 채집' };
        }
        return { kind: 'station_workbench', x: -9.2, z: -2.8, label: '🪚 목재 작업대 각목 가공' };
      }
      if ((st.craftStats?.craftedFertilizer || 0) < 1 && (st.inventory?.forest_fertilizer || 0) < 1) {
        if ((st.inventory?.wildflower || 0) < 2) {
          return { kind: 'wildflower_spot', x: 3.4, z: 5.8, label: '🤍 은방울 백합 채집' };
        }
        return { kind: 'station_compost', x: 6.2, z: 1.4, label: '✨ 영양분 조합대 숙성' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌳 세계수 영양제 투입' };
    }
  },
  {
    id: 'quest_3_sea_harvest',
    stepNum: 3,
    title: '수확물 출하 & 바다 활력 에센스',
    unlocksTools: ['hammer', 'pickaxe'],
    unlocksNeighborVisit: true,
    unlockBannerTitle: '🔨 3D 건축 망치 & ⛏️ 보석 곡괭이 해금!',
    rewardCoins: 380,
    check: (st) => (st.gatherStats?.crops || 0) >= 2 && (st.gatherStats?.shipped || 0) >= 1 && (st.craftStats?.craftedSeaEssence || 0) >= 1 && (st.worldTree?.level || 0) >= 3,
    progressText: (st) => `수확 ${Math.min(2, st.gatherStats?.crops || 0)}/2 · 출하 ${Math.min(1, st.gatherStats?.shipped || 0)}/1 · 에센스 ${Math.min(1, st.craftStats?.craftedSeaEssence || 0)}/1`,
    getNavTarget: (st) => {
      if ((st.gatherStats?.crops || 0) < 2) {
        if ((st.wateringCanCharges || 0) <= 0) {
          return (st.inventory?.brine_water || 0) < 1
            ? { kind: 'seawater_scoop', x: 0.0, z: 22.8, label: '🌊 해변 바닷물 채수' }
            : { kind: 'station_purifier', x: -6.4, z: 1.6, label: '💧 맑은 물 여과' };
        }
        return { kind: 'crop_plot', x: -10.5, z: 5.2, label: '🌾 텃밭 경작·수확' };
      }
      if ((st.gatherStats?.shipped || 0) < 1) {
        return { kind: 'shipping_box', x: -10.4, z: 0.8, label: '📦 출하 상자 판매' };
      }
      if ((st.craftStats?.craftedSeaEssence || 0) < 1 && (st.inventory?.deep_sea_essence || 0) < 1) {
        return { kind: 'fish_spot', x: 2.2, z: 25.4, label: '🎣 아쿠아 바다 낚시' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌳 세계수 에센스 투입' };
    }
  },
  {
    id: 'quest_4_sanctuary_prism',
    stepNum: 4,
    title: '프리즘 코어 세공 & 평화의 세계수',
    unlocksTools: [],
    unlockBannerTitle: '🌟 평화의 세계수 마스터!',
    rewardCoins: 600,
    check: (st) => (st.craftStats?.forgedPrismCore || 0) >= 1 && ((st.worldTree?.level || 0) >= 4 || Boolean(st.cottageBuild?.infusedMineral)),
    progressText: (st) => `프리즘 코어 ${Math.min(1, st.craftStats?.forgedPrismCore || 0)}/1 · 세계수 Lv.${st.worldTree?.level || 0}/4`,
    getNavTarget: (st) => {
      const hasRawOre = ['raw_star_ore', 'raw_moonstone_ore', 'raw_amber_ore'].some((k) => (st.inventory?.[k] || 0) > 0);
      const hasCore = ['star_crystal', 'moonstone', 'sun_amber'].some((k) => (st.inventory?.[k] || 0) > 0);
      if ((st.craftStats?.forgedPrismCore || 0) < 1 && !hasCore) {
        return !hasRawOre
          ? { kind: 'mineral_vein', x: -16.5, z: -17.2, label: '⛏️ 언덕 원석 채광' }
          : { kind: 'station_workbench', x: -9.2, z: -2.8, label: '🔮 프리즘 코어 세공' };
      }
      return { kind: 'wish_seed', x: 0.0, z: 0.0, label: '🌳 소원의 세계수 완성' };
    }
  }
];

export const BUILDER_TABS = [
  { id: 'landscape', icon: '🌱', label: '조경 · 화분' },
  { id: 'terraform', icon: '⛰️', label: '언덕 · 물길' },
  { id: 'trails', icon: '🥾', label: '오솔길 · 다리' },
  { id: 'structures', icon: '🏡', label: '건물 · 가구' }
];

export const LANDSCAPE_CATALOG = [
  { id: 'plot_1x1', kind: 'farm_1x1', name: '텃밭 (1×1)', icon: '🌾', price: 60 },
  { id: 'plot_3x3', kind: 'farm_3x3', name: '넓은 텃밭 (3×3)', icon: '🚜', price: 220 },
  { id: 'tree_giant_oak', kind: 'tree', variant: 'deep_green', name: '포근한 초록 망고거목', icon: '🌳', price: 90 },
  { id: 'tree_golden_ginkgo', kind: 'tree', variant: 'sunlit_gold', name: '햇살 골드 단풍나무', icon: '🍂', price: 120 },
  { id: 'bush_round_clump', kind: 'accent', variant: 'round_bush', name: '아기 둥근 수풀', icon: '🌿', price: 35 },
  { id: 'pot_monstera', kind: 'accent', variant: 'monstera_pot', name: '열대 몬스테라 화분', icon: '🪴', price: 55 }
];

export const TERRAFORM_TOOLS = [
  { id: 'raise', icon: '⛰️', name: '자연석 언덕 올리기', cost: 0 },
  { id: 'lower', icon: '⛏️', name: '평지 낮추기', cost: 0 },
  { id: 'water', icon: '💧', name: '아쿠아 연못 파기', cost: 0 },
  { id: 'waterfall', icon: '🌊', name: '시냇물 폭포', cost: 0 }
];

export const TRAIL_TILES = [
  { id: 'dirt_path', icon: '🥾', name: '코코아 오솔길', cost: 10 },
  { id: 'stone_path', icon: '🪨', name: '따뜻한 자연석길', cost: 15 },
  { id: 'wood_deck', icon: '🪵', name: '원목 테라스 데크', cost: 25 },
  { id: 'wood_bridge', icon: '🌉', name: '물길 원목 다리', cost: 45 },
  { id: 'erase_decal', icon: '🧹', name: '잔디로 복원', cost: 0 }
];

export const SPACE_STAGES = [
  { id: 1, code: 'small', name: '원목 아틀리에', subtitle: '1층 코티지', cost: 0, reqMats: {}, width: 9.5, depth: 8.5, wallH: 3.6, hasLoft: false },
  { id: 2, code: 'medium', name: '햇살 코티지 홀', subtitle: '중형 거실', cost: 650, reqMats: { crafted_plank: 2, cream_sand: 2 }, width: 12.5, depth: 9.8, wallH: 3.8, hasLoft: false },
  { id: 3, code: 'large_loft', name: '복층 숲속 별장', subtitle: '2층 로프트', cost: 1400, reqMats: { crafted_plank: 4, star_crystal: 1 }, width: 14.5, depth: 11.2, wallH: 6.8, hasLoft: true, loftY: 3.45 }
];

export const ITEM_CATEGORIES = [
  { id: 'all', label: '전체', icon: '✨' },
  { id: 'outdoor', label: '야외 조형물', icon: '🏡' },
  { id: 'signature', label: '실내 가구', icon: '🪑' },
  { id: 'clutter', label: '화분·소품', icon: '🪴' },
  { id: 'wall_ceiling', label: '창문·조명', icon: '🪟' }
];

export const FURNITURE_CATALOG = [
  {
    id: 'country_wood_cabin', name: '동화풍 코티지', category: 'outdoor', mountType: 'outdoor', theme: 'forest', isHouseScale: true, requires4StageBuild: true,
    price: 380, materials: { crafted_plank: 2, cream_sand: 2 }, size: [3.2, 3.4, 3.0],
    icon: '🏡', interactLabel: '코티지 실내 입장', interactType: 'enter_house'
  },
  {
    id: 'stump_stool_set', name: '나무 그루터기 의자', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    price: 45, materials: { wood: 1 }, size: [0.9, 0.55, 0.9],
    icon: '🪵', interactLabel: '그루터기 의자에 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'monstera_planter_item', name: '몬스테라 테라코타 화분', category: 'clutter', mountType: 'outdoor', theme: 'forest',
    price: 55, materials: { terracotta: 1 }, size: [0.85, 1.15, 0.85],
    icon: '🪴', interactLabel: '넓은 잎 화초 돌보기', interactType: 'sparkle'
  },
  {
    id: 'meadow_wood_gazebo', name: '통나무 원두막', category: 'outdoor', mountType: 'outdoor', theme: 'forest', requires4StageBuild: true,
    price: 260, materials: { crafted_plank: 1, wood: 2 }, size: [2.8, 3.0, 2.8],
    icon: '⛺', interactLabel: '원두막 휴식', interactType: 'sit'
  },
  {
    id: 'natural_stone_fountain', name: '자연석 분수대', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    price: 240, materials: { cream_sand: 2, pure_water: 1 }, size: [2.0, 1.6, 2.0],
    icon: '⛲', interactLabel: '분수 물줄기 감상', interactType: 'bath'
  },
  {
    id: 'oak_garden_bench', name: '참나무 벤치', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    price: 110, materials: { wood: 2 }, size: [1.65, 0.95, 0.78],
    icon: '🪑', interactLabel: '벤치 앉기', interactType: 'sit'
  },
  {
    id: 'rustic_wood_fence', name: '통나무 울타리', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    price: 55, materials: { wood: 1 }, size: [2.2, 0.95, 0.35],
    icon: '🚧', interactLabel: '울타리 점검', interactType: 'sparkle'
  },
  {
    id: 'forest_sofa', name: '린넨 원목 소파', category: 'signature', mountType: 'floor', theme: 'forest',
    price: 220, materials: { wood: 2 }, size: [1.65, 0.95, 0.88],
    icon: '🛋️', interactLabel: '소파 앉기', interactType: 'sit'
  },
  {
    id: 'cloud_bed', name: '코지 캐노피 침대', category: 'signature', mountType: 'floor', theme: 'cloud',
    price: 280, materials: { crafted_plank: 1, wood: 2 }, size: [1.8, 1.65, 1.9],
    icon: '🛏️', interactLabel: '침대 휴식', interactType: 'sit'
  },
  {
    id: 'forest_table', name: '원목 테이블', category: 'signature', mountType: 'floor', theme: 'tea',
    price: 195, materials: { wood: 2 }, size: [1.55, 0.72, 0.98],
    icon: '🍽️', interactLabel: '티타임', interactType: 'sit'
  },
  {
    id: 'wall_vine_mirror', name: '전신 코디 거울', category: 'wall_ceiling', mountType: 'wall', theme: 'forest',
    price: 135, materials: { wood: 1 }, size: [0.8, 1.12, 0.12],
    icon: '🪞', interactLabel: '3D 코디 열기', interactType: 'wardrobe'
  }
];

export const OMNI_GALLERY_CATALOG = [
  { id: 'pure_water', group: '정제 완제품', name: '맑은 생명수', emoji: '💧' },
  { id: 'crafted_plank', group: '정제 완제품', name: '튼튼한 각목', emoji: '🪚' },
  { id: 'forest_fertilizer', group: '정제 완제품', name: '숲의 영양제', emoji: '✨' },
  { id: 'deep_sea_essence', group: '정제 완제품', name: '바다 활력 에센스', emoji: '🧪' },
  { id: 'herb_berry', group: '숲 열매', name: '달콤 망고열매', emoji: '🥭' },
  { id: 'wildflower', group: '초원 식물', name: '은방울 백합', emoji: '🤍' },
  { id: 'golden_rice', group: '농작물', name: '황금 벼', emoji: '🌾' },
  { id: 'honey_carrot', group: '농작물', name: '꿀당근', emoji: '🥕' },
  { id: 'star_berry', group: '농작물', name: '달콤 산딸기', emoji: '🍓' },
  { id: 'honey_pumpkin', group: '농작물', name: '햇살 단호박', emoji: '🎃' },
  { id: 'fish_cloud_carp', group: '물고기', name: '은빛 강붕어', emoji: '🐟' },
  { id: 'fish_star_koi', group: '물고기', name: '비단 잉어', emoji: '🐠' },
  { id: 'fish_udon_puffer', group: '물고기', name: '통통 복어', emoji: '🐡' },
  { id: 'fish_coral_clown', group: '물고기', name: '산호 흰동가리', emoji: '🐠' },
  { id: 'star_crystal', group: '프리즘 코어', name: '별빛 프리즘코어', emoji: '🔮' },
  { id: 'sun_amber', group: '프리즘 코어', name: '햇살 골든코어', emoji: '☀️' }
];

export const NEIGHBOR_VILLAGES = [
  {
    id: 'waterfall_farm',
    ownerName: '시노부',
    villageName: '🌿 새싹 바람의 힐링 초원',
    badge: '포근한 숲결 세계수',
    likes: 1620,
    groundHex: '#68B842',
    cliffHex: '#B8B0A4',
    waterHex: '#64C5D3',
    houseEdition: null,
    worldTree: { level: 5, exp: 420, dna: { forest: 210, sea: 80, mineral: 30, blossom: 90 } }
  },
  {
    id: 'sakura_forest',
    ownerName: '유나',
    villageName: '🍂 햇살 은행나무 언덕 마을',
    badge: '따사로운 황금 세계수',
    likes: 1890,
    groundHex: '#70BE46',
    cliffHex: '#C2B8AC',
    waterHex: '#64C5D3',
    houseEdition: 'golden_atelier',
    worldTree: { level: 5, exp: 410, dna: { forest: 110, sea: 40, mineral: 40, blossom: 230 } }
  },
  {
    id: 'crystal_beach',
    ownerName: '루나',
    villageName: '🌊 아쿠아 모래해변 코티지',
    badge: '투명한 별바다 세계수',
    likes: 2140,
    groundHex: '#64B440',
    cliffHex: '#B8B0A4',
    waterHex: '#5CC4D4',
    houseEdition: 'crystal_prism',
    worldTree: { level: 5, exp: 460, dna: { forest: 60, sea: 230, mineral: 110, blossom: 50 } }
  }
];

// ==================== STEP 4.2: 『🌱 새싹 후드 & 스타 스카프 힐링 코스튬』 시그니처 프리셋 탑재! ====================
export const DRESSUP_CATEGORIES = [
  { id: 'dress', icon: '🌱', label: '힐링 한벌옷', camPreset: 'full' },
  { id: 'acc', icon: '🧢', label: '새싹후드·모자', camPreset: 'full' },
  { id: 'hair', icon: '💇', label: '헤어', camPreset: 'face' },
  { id: 'face', icon: '👁️', label: '얼굴', camPreset: 'face' },
  { id: 'top', icon: '🧥', label: '상의', camPreset: 'upper' },
  { id: 'bottom', icon: '🩳', label: '하의', camPreset: 'lower' },
  { id: 'socks', icon: '🧦', label: '양말', camPreset: 'feet' },
  { id: 'shoes', icon: '👟', label: '신발', camPreset: 'feet' }
];

export const DRESSUP_PARTS = {
  dress: [
    { id: 'sprout_healer', name: '🌱 새싹 후드 & 스타 스카프 세트', isSproutSignature: true, baseC1: '#78C248', baseC2: '#F6E58D' },
    { id: 'none', name: '모험가 조끼·반바지 (기본)', isNone: true, baseC1: '#4A7C59', baseC2: '#FAF6EE' },
    { id: 'apron_onepiece', name: '정원사 린넨 원피스', baseC1: '#68B842', baseC2: '#FFFDF5' },
    { id: 'overall_jumper', name: '코지 데님 멜빵', baseC1: '#5C8AB8', baseC2: '#FAF0D8' },
    { id: 'atelier_coatdress', name: '포근 베이지 케이프', baseC1: '#C4A482', baseC2: '#FFFBF2' },
    { id: 'ribbon_ballgown', name: '햇살 플레어 튜닉', baseC1: '#E8C854', baseC2: '#FFFDF5' }
  ],
  acc: [
    { id: 'sprout_hood', name: '🌱 두잎 새싹 방울 후드 & 별스카프', slot: 'sprout_hood', glbKey: null, baseC1: '#78C248', baseC2: '#F5C842' },
    { id: 'straw_bonnet', name: '3D 밀짚 썬햇', slot: 'hat', glbKey: 'hat_straw', baseC1: '#E2C084', baseC2: '#488E42' },
    { id: 'sprout_beret', name: '3D 새싹 베레모', slot: 'hat', glbKey: 'hat_beret', baseC1: '#56A33A', baseC2: '#A8E068' },
    { id: 'flower_crown', name: '3D 은방울 들꽃 화관', slot: 'hat', glbKey: 'hat_flower', baseC1: '#78C248', baseC2: '#FFFDF5' },
    { id: 'star_backpack', name: '3D 캔버스 탐험 배낭', slot: 'bag', glbKey: 'bag_backpack', baseC1: '#9C734B', baseC2: '#F2C94C' },
    { id: 'explorer_cap', name: '기본 모험가 캡모자', slot: 'hat', glbKey: null, baseC1: '#3B6E9C', baseC2: '#F8FAFC' },
    { id: 'none', name: '미착용', isNone: true, slot: 'none', glbKey: null, baseC1: '#CCCCCC', baseC2: '#EEEEEE' }
  ],
  hair: [
    { id: 'leaf_pixie', name: '포근 바이올렛 보브', baseC1: '#6E5A9E', baseC2: '#9E8AC8' },
    { id: 'fluffy_bob', name: '코코아 소프트 보브', baseC1: '#6E4E3A', baseC2: '#B88E68' },
    { id: 'cloud_wave', name: '햇살 골드 웨이브', baseC1: '#B89248', baseC2: '#F0D888' },
    { id: 'braid_crown', name: '초원 올리브 보브', baseC1: '#4E7A48', baseC2: '#98C878' },
    { id: 'star_twintail', name: '밀크티 트윈테일', baseC1: '#8C6E58', baseC2: '#DFC4A8' },
    { id: 'ponytail_ribbon', name: '스카이 실버 쇼트', baseC1: '#7A8CA8', baseC2: '#C8D8EC' }
  ],
  face: [
    { id: 'emerald_forest', name: '초롱 바이올렛 눈동자', baseC1: '#5C4B8A', baseC2: '#C4B5FD' },
    { id: 'honey_amber', name: '따스한 헤이즐 눈동자', baseC1: '#7A5230', baseC2: '#F2D088' },
    { id: 'starry_lens', name: '맑은 아쿠아 눈동자', baseC1: '#3A8AB8', baseC2: '#A8E6FA' },
    { id: 'cocoa_gentle', name: '다정한 코코아 눈동자', baseC1: '#4A3326', baseC2: '#B88C6E' }
  ],
  top: [
    { id: 'vest_shirt', name: '새싹 그린 튜닉', baseC1: '#78C248', baseC2: '#EAF7D8' },
    { id: 'knit_cardigan', name: '크림 니트 가디건', baseC1: '#E8DFC8', baseC2: '#98C868' },
    { id: 'hoodie_crop', name: '스카이 코지 후드', baseC1: '#6CA8D8', baseC2: '#FFFFFF' },
    { id: 'puff_blouse', name: '린넨 내추럴 셔츠', baseC1: '#FAF4E8', baseC2: '#78B852' }
  ],
  bottom: [
    { id: 'wide_cargo', name: '파스텔 그린 호박바지', baseC1: '#8FD158', baseC2: '#D8F2B8' },
    { id: 'linen_slacks', name: '크림 베이지 쇼츠', baseC1: '#EAE0CE', baseC2: '#FFFFFF' },
    { id: 'pumpkin_shorts', name: '코코아 벌룬 쇼츠', baseC1: '#8A6A4E', baseC2: '#F2E6D6' },
    { id: 'denim_mini', name: '소프트 데님 반바지', baseC1: '#5C88B2', baseC2: '#B8D4EC' }
  ],
  socks: [
    { id: 'knee_stripe', name: '크림 그린 크루삭스', baseC1: '#FFFDF8', baseC2: '#78C248' },
    { id: 'loose_warmers', name: '포근 니트 워머', baseC1: '#EFE4CE', baseC2: '#FFFFFF' },
    { id: 'bare_legs', name: '맨다리', isNone: true, baseC1: '#FFE4CE', baseC2: '#FFE4CE' }
  ],
  shoes: [
    { id: 'chunky_sneakers', name: '새싹 방울 로퍼', baseC1: '#78C248', baseC2: '#8C6239' },
    { id: 'lace_boots', name: '코코아 가죽 부츠', baseC1: '#7C5436', baseC2: '#F5E8D4' },
    { id: 'rain_boots', name: '햇살 옐로우 부츠', baseC1: '#E8C854', baseC2: '#FFF9DC' },
    { id: 'ribbon_flats', name: '아쿠아 캔버스화', baseC1: '#64C5D3', baseC2: '#FFFFFF' }
  ]
};

export const DRESSUP_PALETTE = [
  { id: 'sprout_apple', name: '애플 새싹 그린', hex: '#78C248' },
  { id: 'meadow_sage', name: '초원 세이지', hex: '#56A33A' },
  { id: 'deep_forest', name: '포레스트 그린', hex: '#2E5E3E' },
  { id: 'sunlit_gold', name: '햇살 골드', hex: '#E8C854' },
  { id: 'star_butter', name: '스타 버터 옐로우', hex: '#F6E58D' },
  { id: 'mango_coral', name: '망고 코랄', hex: '#F28B38' },
  { id: 'pastel_aqua', name: '파스텔 아쿠아', hex: '#64C5D3' },
  { id: 'soft_sky', name: '소프트 스카이', hex: '#78B4E8' },
  { id: 'lilac_purple', name: '은방울 라일락', hex: '#8E7CC3' },
  { id: 'peach_blossom', name: '피치 블라썸', hex: '#F4A6A6' },
  { id: 'cocoa_brown', name: '코코아 브라운', hex: '#7A5C43' },
  { id: 'warm_sand', name: '모래사장 베이지', hex: '#E6D4B8' },
  { id: 'cream_ivory', name: '크림 아이보리', hex: '#FFFDF5' },
  { id: 'pure_white', name: '퓨어 화이트', hex: '#FFFFFF' },
  { id: 'warm_grey', name: '내추럴 웜그레이', hex: '#9E968B' },
  { id: 'soft_charcoal', name: '소프트 차콜', hex: '#3E4652' }
];
