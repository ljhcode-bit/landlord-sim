// 쁘띠 플래닛(Petit Planet) — 리얼 대자연 오픈필드 · 커스텀 소원의 씨앗(세계수) · 퀘스트 도구 · 4탭 조경/지형변형 통합 데이터 모듈

export const CRAFT_MATERIALS = [
  // 숲 · 들판 채집류
  { id: 'twig', name: '나뭇가지', icon: '🌿', group: '숲·목재', dna: 'forest', dnaPts: 8, rarity: 'common', hex: '#6E5034', bgHex: '#F5EFE6', basePrice: 12, source: '맨손 줍기' },
  { id: 'wildflower', name: '들꽃 송이', icon: '🌼', group: '들꽃·작물', dna: 'blossom', dnaPts: 10, rarity: 'common', hex: '#E6A82E', bgHex: '#FFF8E5', basePrice: 16, source: '맨손 채집' },
  { id: 'clover', name: '네잎클로버', icon: '🍀', group: '들꽃·작물', dna: 'blossom', dnaPts: 10, rarity: 'common', hex: '#2D7A47', bgHex: '#E8F6EC', basePrice: 18, source: '초원 채집·수확' },
  { id: 'wood', name: '통나무 원목', icon: '🪵', group: '숲·목재', dna: 'forest', dnaPts: 18, rarity: 'common', hex: '#8A5632', bgHex: '#F9EFE4', basePrice: 24, source: '도끼 벌목' },
  { id: 'acorn', name: '숲속 도토리', icon: '🌰', group: '숲·목재', dna: 'forest', dnaPts: 15, rarity: 'common', hex: '#7A4928', bgHex: '#F6ECE2', basePrice: 22, source: '거목 벌목' },
  { id: 'herb_berry', name: '산딸기 열매', icon: '🍒', group: '들꽃·작물', dna: 'blossom', dnaPts: 14, rarity: 'common', hex: '#D94854', bgHex: '#FFF0F1', basePrice: 26, source: '거목·덤불 채집' },
  { id: 'lavender', name: '고원 라벤더', icon: '🪻', group: '들꽃·작물', dna: 'blossom', dnaPts: 18, rarity: 'uncommon', hex: '#7958D4', bgHex: '#F2EEFF', basePrice: 36, source: '언덕 채집' },
  { id: 'pink_rose', name: '야생 들장미', icon: '🌹', group: '들꽃·작물', dna: 'blossom', dnaPts: 20, rarity: 'uncommon', hex: '#DE5B7B', bgHex: '#FFEFF3', basePrice: 40, source: '화단·밭 교배' },
  // 토양 · 광물류
  { id: 'cream_sand', name: '자연 석재', icon: '🪨', group: '광물', dna: 'mineral', dnaPts: 14, rarity: 'common', hex: '#8A7F72', bgHex: '#F3F0EC', basePrice: 25, source: '곡괭이 채광' },
  { id: 'terracotta', name: '황토 점토', icon: '🧱', group: '광물', dna: 'forest', dnaPts: 10, rarity: 'common', hex: '#B85D38', bgHex: '#FBEFE9', basePrice: 28, source: '삽 경작·채광' },
  { id: 'mint_quartz', name: '에메랄드 쿼츠', icon: '🧪', group: '광물', dna: 'mineral', dnaPts: 22, rarity: 'uncommon', hex: '#289E7E', bgHex: '#E6FAF3', basePrice: 48, source: '절벽 채광' },
  { id: 'star_ore', name: '별빛 원석', icon: '💎', group: '광물', dna: 'mineral', dnaPts: 28, rarity: 'rare', hex: '#4D7CFA', bgHex: '#ECF2FF', basePrice: 76, source: '절벽 광맥' },
  { id: 'gold_flake', name: '사금 조각', icon: '✨', group: '광물', dna: 'mineral', dnaPts: 30, rarity: 'rare', hex: '#D99B1E', bgHex: '#FFF8DF', basePrice: 88, source: '희귀 채광·수확' },
  // 3대 희귀 변이 광물 (보석 곡괭이 채광 ➔ 세계수 크리스탈 진화 & 건물/가구 유니크 변이!)
  { id: 'star_crystal', name: '별빛 수정', icon: '🔮', group: '희귀광물', dna: 'mineral', dnaPts: 45, rarity: 'rare', hex: '#38BDF8', bgHex: '#E6F8FF', basePrice: 150, source: '보석 곡괭이 채광' },
  { id: 'moonstone', name: '문스톤 원석', icon: '🌙', group: '희귀광물', dna: 'mineral', dnaPts: 48, rarity: 'rare', hex: '#818CF8', bgHex: '#EEF0FF', basePrice: 165, source: '보석 곡괭이 채광' },
  { id: 'sun_amber', name: '태양 호박석', icon: '☀️', group: '희귀광물', dna: 'mineral', dnaPts: 52, rarity: 'rare', hex: '#F59E0B', bgHex: '#FFF6E0', basePrice: 190, source: '보석 곡괭이 채광' },
  // 수변 · 어류 재료
  { id: 'dew_drop', name: '맑은 샘물방울', icon: '💧', group: '바다·어류', dna: 'sea', dnaPts: 12, rarity: 'common', hex: '#2589F5', bgHex: '#EAF4FF', basePrice: 20, source: '물뿌리개·시냇물' },
  { id: 'star_shell', name: '해변 조개껍질', icon: '🐚', group: '바다·어류', dna: 'sea', dnaPts: 20, rarity: 'uncommon', hex: '#3AA8C2', bgHex: '#E9FAFD', basePrice: 44, source: '해변 채집·낚시' },
  { id: 'silk_ribbon', name: '천연 아마섬유', icon: '🧶', group: '들꽃·작물', dna: 'blossom', dnaPts: 16, rarity: 'uncommon', hex: '#C88E55', bgHex: '#FBF3E8', basePrice: 42, source: '수확·제작' },
  // STEP 4: 악마의 열매 스타일 독창적 3D 소용돌이 별열매 4종 + 별빛 고목가지 + 천공 오로라 백합
  { id: 'fruit_swirl_purple', name: '보라 소용돌이 별열매', icon: '🍇', group: '신비열매', dna: 'mineral', dnaPts: 38, rarity: 'rare', hex: '#A855F7', bgHex: '#F3E8FF', basePrice: 125, source: '거목·미개척 숲 수확' },
  { id: 'fruit_flame_coral', name: '화염 산호 소용돌이과', icon: '🔥', group: '신비열매', dna: 'blossom', dnaPts: 38, rarity: 'rare', hex: '#FB7185', bgHex: '#FFE4E6', basePrice: 130, source: '거목·고원 절벽 수확' },
  { id: 'fruit_crystal_aqua', name: '아쿠아 크리스탈 열매', icon: '🫧', group: '신비열매', dna: 'sea', dnaPts: 40, rarity: 'rare', hex: '#38BDF8', bgHex: '#E0F2FE', basePrice: 135, source: '해변 곶·시냇가 나무' },
  { id: 'fruit_star_gold', name: '황금 별빛 소용돌이과', icon: '⭐', group: '신비열매', dna: 'forest', dnaPts: 45, rarity: 'rare', hex: '#FACC15', bgHex: '#FEF9C3', basePrice: 165, source: '원시림 희귀 거목' },
  { id: 'branch_starwood', name: '별빛 고목가지', icon: '🌿', group: '숲·목재', dna: 'forest', dnaPts: 22, rarity: 'uncommon', hex: '#2DD4BF', bgHex: '#CCFBF1', basePrice: 48, source: '발광 이끼 고목 채집' },
  { id: 'flower_celestial', name: '천공의 오로라 백합', icon: '🌺', group: '들꽃·작물', dna: 'blossom', dnaPts: 26, rarity: 'uncommon', hex: '#F472B6', bgHex: '#FCE7F3', basePrice: 64, source: '오로라 백합 군락 채집' },
  // STEP 6: 다단계 채집·정제 루프 재료 (해변 바닷물 -> 모래·숯 정제기 -> 맑은 생명수 / 목재판재 / 황금퇴비 / 프리즘 보석)
  { id: 'seawater', name: '해변 바닷물', icon: '🌊', group: '정제재료', dna: 'sea', dnaPts: 10, rarity: 'common', hex: '#2563EB', bgHex: '#DBEAFE', basePrice: 16, source: '남서 해변 곶 채집' },
  { id: 'purified_water', name: '맑은 생명수', icon: '💧', group: '정제완성품', dna: 'sea', dnaPts: 32, rarity: 'rare', hex: '#38BDF8', bgHex: '#E0F2FE', basePrice: 78, source: '모래·숯 정제기 정제' },
  { id: 'refined_plank', name: '제재소 고급 원목판재', icon: '🪵', group: '정제완성품', dna: 'forest', dnaPts: 34, rarity: 'uncommon', hex: '#B45309', bgHex: '#FEF3C7', basePrice: 86, source: '정제기 목재 제재' },
  { id: 'fertile_compost', name: '비옥한 황금 퇴비', icon: '🌱', group: '정제완성품', dna: 'blossom', dnaPts: 34, rarity: 'uncommon', hex: '#65A30D', bgHex: '#ECFCCB', basePrice: 82, source: '정제기 퇴비 숙성' },
  { id: 'cut_prism_gem', name: '연마된 프리즘 보석', icon: '💎', group: '정제완성품', dna: 'mineral', dnaPts: 60, rarity: 'rare', hex: '#818CF8', bgHex: '#EEF2FF', basePrice: 220, source: '정제기 보석 세공' }
];

// STEP 6: 다단계 정제 제작 레시피 (모래·숯 정제기 / 제재·퇴비·보석 가공 루프)
export const REFINING_RECIPES = [
  {
    id: 'refine_life_water',
    name: '맑은 생명수 정제',
    outputId: 'purified_water',
    outputQty: 2,
    inputs: { seawater: 1 },
    icon: '💧',
    accent: '#38BDF8',
    tag: '모래·숯 정수'
  },
  {
    id: 'refine_plank',
    name: '고급 원목판재 제재',
    outputId: 'refined_plank',
    outputQty: 2,
    inputs: { wood: 2 },
    icon: '🪵',
    accent: '#F59E0B',
    tag: '제재소 가공'
  },
  {
    id: 'refine_compost',
    name: '비옥한 황금 퇴비',
    outputId: 'fertile_compost',
    outputQty: 2,
    inputs: { branch_starwood: 1, flower_celestial: 1 },
    icon: '🌱',
    accent: '#84CC16',
    tag: '퇴비 숙성'
  },
  {
    id: 'refine_prism_gem',
    name: '프리즘 보석 세공',
    outputId: 'cut_prism_gem',
    outputQty: 1,
    inputs: { star_crystal: 1, cream_sand: 1 },
    icon: '💎',
    accent: '#A78BFA',
    tag: '보석 연마'
  }
];

// STEP 3: 340m × 340m 광활한 미개척 프론티어 4대 지역 메타데이터
export const FRONTIER_REGIONS = [
  { id: 'center_valley', name: '🌳 소원의 세계수 중앙 계곡', color: '#4ADE80' },
  { id: 'east_plain', name: '🌾 동쪽 야생 억새 대평원', color: '#FACC15' },
  { id: 'north_plateau', name: '⛰️ 북쪽 다단 고원 & 절벽', color: '#FB923C' },
  { id: 'sw_beach', name: '🌊 남서쪽 해안 백사장 & 곶', color: '#38BDF8' },
  { id: 'west_primeval', name: '🪨 서쪽 고대 바위 & 원시림', color: '#A78BFA' }
];

// STEP 6: 중앙 세계수 + 주변 12그루 위성 나무 생태계 공명(Biome Resonance) — 5대 수형 & 5대 생동감 색상
export const SATELLITE_TREE_STYLES = [
  { key: 'umbrella_giant', name: '우산형 거목', hex: '#10B981', accentHex: '#6EE7B7' },
  { key: 'arched_willow', name: '아치형 버드나무', hex: '#2DD4BF', accentHex: '#99F6E4' },
  { key: 'spiral_crystal', name: '나선형 수정수', hex: '#A78BFA', accentHex: '#DDD6FE' },
  { key: 'cherry_blossom', name: '만개 벚꽃나무', hex: '#F472B6', accentHex: '#FBCFE8' },
  { key: 'coral_tree', name: '황금 산호수', hex: '#F59E0B', accentHex: '#FDE68A' }
];

export const RARE_MINERAL_EDITIONS = [
  {
    mineralId: 'star_crystal',
    editionId: 'crystal_prism',
    icon: '🔮',
    mineralName: '별빛 수정',
    editionName: '크리스탈 유리 온실 에디션',
    badgeColor: '#38BDF8',
    bonusMult: 1.5,
    desc: '투명하게 햇살과 하늘빛을 투과·굴절시키는 크리스탈 유리 온실 지붕(transmission 0.9)과 프리즘 가구로 진화합니다.'
  },
  {
    mineralId: 'moonstone',
    editionId: 'moon_starsea',
    icon: '🌙',
    mineralName: '문스톤 원석',
    editionName: '오로라 달빛 하우스 에디션',
    badgeColor: '#818CF8',
    bonusMult: 1.65,
    desc: '오로라 진주 광택(iridescence) 지붕과 반딧불 오라가 상시 맴도는 신비로운 달빛 하우스로 진화합니다.'
  },
  {
    mineralId: 'sun_amber',
    editionId: 'golden_atelier',
    icon: '☀️',
    mineralName: '태양 호박석',
    editionName: '골든 아틀리에 하우스 에디션',
    badgeColor: '#F59E0B',
    bonusMult: 2.0,
    desc: '황금 원목 프레임과 따뜻한 호박석 스테인드글라스 조명이 빛나는 최고급 아틀리에 하우스(보너스 2배!)로 진화합니다.'
  }
];

export const PLANET_ORIGINS = [
  {
    id: 'meadow',
    name: '🌿 푸른 바람 대초원',
    desc: '생생한 포레스트 그린 잔디와 갈색 흙 절벽, 깊고 청량한 코발트 하늘이 펼쳐진 대자연 필드',
    groundHex: '#2D7A47',
    cliffHex: '#6E492D',
    waterHex: '#228BE6',
    skyDay: '#2575FC',
    fogDay: '#88C4EE',
    bonusStat: '농작물·세계수 성장 +20%'
  },
  {
    id: 'highland',
    name: '⛰️ 에메랄드 고원 숲',
    desc: '깊고 진한 침엽수림 녹음과 맑은 계곡 폭포가 어우러진 대자연 고원',
    groundHex: '#23683B',
    cliffHex: '#5E3D24',
    waterHex: '#1C7ED6',
    skyDay: '#1E66E8',
    fogDay: '#82BFE8',
    bonusStat: '거목 목재 수급 +20%'
  },
  {
    id: 'golden_valley',
    name: '🌾 황금 햇살 들녘',
    desc: '따스한 햇살이 내리쬐는 비옥한 다랑논과 황토 언덕의 풍요로운 계곡',
    groundHex: '#3A8442',
    cliffHex: '#7A4F2E',
    waterHex: '#2A95E5',
    skyDay: '#2B7CFA',
    fogDay: '#94CCF0',
    bonusStat: '작물 수확 판매가 +20%'
  }
];

export const SEASONS = [
  { id: 'spring', label: '🌱 봄', foliageHex: '#2D7A47', sakuraHex: '#F6A8BE', particleHex: '#FFFBE0' },
  { id: 'summer', label: '☀️ 여름', foliageHex: '#1F6A39', sakuraHex: '#48A860', particleHex: '#E6FFF0' },
  { id: 'autumn', label: '🍁 가을', foliageHex: '#C96A2B', sakuraHex: '#E69B38', particleHex: '#FFE2B0' },
  { id: 'winter', label: '❄️ 겨울', foliageHex: '#3D7A68', sakuraHex: '#DCEEF8', particleHex: '#FFFFFF' }
];

export const WEATHERS = [
  { id: 'clear', label: '☀️ 쾌청한 대자연', desc: '선명한 코발트 하늘과 따사로운 태양광이 대초원을 비춥니다.' },
  { id: 'rain', label: '🌧️ 단비', desc: '초원의 모든 논밭과 소원의 씨앗에 자동으로 수분이 공급됩니다!' },
  { id: 'meteor', label: '🌠 별똥별 밤바람', desc: '절벽 광맥에서 희귀 광물 출현 확률이 상승합니다!' }
];

// ==================== STEP 3: 『나만의 커스텀 소원의 씨앗 (세계수)』 5단계 성장 & 4대 속성 DNA ====================
export const WISH_SEED_STAGES = [
  { level: 0, reqExp: 0, title: '빈 소원 화단', sub: '나뭇가지와 들꽃을 모아 소원의 씨앗을 심어보세요', scale: 0.0 },
  { level: 1, reqExp: 10, title: 'Lv.1 소원의 새싹', sub: '작은 생명이 대초원 한가운데서 고개를 내밀었어요!', scale: 0.75 },
  { level: 2, reqExp: 45, title: 'Lv.2 푸른 소원 묘목', sub: '영양분을 흡수해 튼튼한 줄기와 어린 수관이 자라났어요!', scale: 1.35 },
  { level: 3, reqExp: 110, title: 'Lv.3 바람의 소원수', sub: '투입한 재료의 DNA 속성이 수관과 기둥에 발현되기 시작합니다!', scale: 2.15 },
  { level: 4, reqExp: 210, title: 'Lv.4 각성한 대자연수', sub: '고유 오라와 신비한 생명체·장식이 세계수 주변에 깃듭니다!', scale: 3.05 },
  { level: 5, reqExp: 350, title: 'Lv.5 신화의 커스텀 세계수', sub: '초원 전체를 수호하는 세상에 단 하나뿐인 거대 세계수 완성!', scale: 4.10 }
];

export const WORLD_TREE_DNA_SPECS = {
  forest: {
    id: 'forest',
    name: '🌲 숲/목재 DNA',
    shortLabel: '숲·목재',
    trunkHex: '#4E321D',
    leafBaseHex: '#1F6B3A',
    leafHiHex: '#63C15A',
    auraHex: '#8CE872',
    titlePrefix: '태고의 거목',
    titleNoun: '숲그네 세계수',
    featureDesc: '굵은 거목 뿌리 기둥 + 다층 에메랄드 수관 + 흔들리는 원목 그네 & 나무 새집 생성'
  },
  sea: {
    id: 'sea',
    name: '🐟 바다/어류 DNA',
    shortLabel: '바다·어류',
    trunkHex: '#1D5E6E',
    leafBaseHex: '#1CA6B8',
    leafHiHex: '#7CF2FF',
    auraHex: '#56E2FF',
    titlePrefix: '푸른 해류의',
    titleNoun: '별바다 유영수',
    featureDesc: '에메랄드 물결 기둥 + 반투명 아쿠아 수관 + 수관 주위를 헤엄치는 3D 빛의 물고기 & 물방울'
  },
  mineral: {
    id: 'mineral',
    name: '🔮 희귀 광물 DNA',
    shortLabel: '희귀 광물',
    trunkHex: '#433878',
    leafBaseHex: '#38BDF8',
    leafHiHex: '#E0C3FC',
    auraHex: '#A78BFA',
    titlePrefix: '영롱한 프리즘',
    titleNoun: '크리스탈 성운수',
    featureDesc: '프리즘 결정 기둥 + 빛 굴절 보석 결정 잎사귀(transmission 0.9) + 부양 코어 보석 & 오로라 빛기둥'
  },
  blossom: {
    id: 'blossom',
    name: '🌸 들꽃/작물 DNA',
    shortLabel: '들꽃·작물',
    trunkHex: '#D8CFC2',
    leafBaseHex: '#EB6B96',
    leafHiHex: '#FFD6E6',
    auraHex: '#FFB3CE',
    titlePrefix: '만개한 봄바람',
    titleNoun: '꽃등 벚꽃세계수',
    featureDesc: '하얀 자작나무 기둥 + 화사한 벚꽃 수관 + 따뜻한 덩굴 꽃등 & 초원에 흩날리는 꽃잎 파티클'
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
    if (secondary) {
      customTitle = `${secondary.spec.titlePrefix} ${primary.spec.titleNoun}`;
    } else {
      customTitle = `${primary.spec.titlePrefix} ${primary.spec.titleNoun}`;
    }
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
    hasForestFeature: lv >= 2 && (ratios.forest >= 0.25 || total === 0),
    hasSeaFeature: lv >= 2 && ratios.sea >= 0.22,
    hasMineralFeature: lv >= 2 && ratios.mineral >= 0.22,
    hasBlossomFeature: lv >= 2 && ratios.blossom >= 0.22,
    customTitle
  };
}

// ==================== STEP 2 & 농사 카탈로그 (벼 모종 / 황금 벼 기본 탑재!) ====================
export const CROPS_CATALOG = [
  { id: 'golden_rice', name: '벼 모종', matureName: '황금 벼', daysLabel: '1일', seedCost: 0, baseSell: 75, color: '#EAB308', stalkHex: '#46B849', growSec: 10, dna: 'blossom', dnaPts: 16 },
  { id: 'honey_carrot', name: '꿀당근 모종', matureName: '꿀당근', daysLabel: '1일', seedCost: 15, baseSell: 90, color: '#F97316', stalkHex: '#3EA346', growSec: 12, dna: 'blossom', dnaPts: 18 },
  { id: 'star_berry', name: '산딸기 모종', matureName: '별빛 산딸기', daysLabel: '2일', seedCost: 25, baseSell: 115, color: '#EF4444', stalkHex: '#2F8F3E', growSec: 14, dna: 'blossom', dnaPts: 22 },
  { id: 'honey_pumpkin', name: '단호박 모종', matureName: '황금 단호박', daysLabel: '2일', seedCost: 35, baseSell: 145, color: '#F59E0B', stalkHex: '#2B7A39', growSec: 16, dna: 'blossom', dnaPts: 26 }
];

// ==================== STEP 4: 메인 퀘스트 단계별 3D 도구 해금 로드맵 ====================
export const RADIAL_TOOLS = [
  { id: 'hand', name: '맨손', sub: '나뭇가지·들꽃 채집 & 작물 수확', icon: '✋', key: '1', accent: '#FBBF24', unlockQuestId: null, unlockHint: '기본 보유' },
  { id: 'watering', name: '3D 물뿌리개', sub: '소원의 씨앗 & 논밭 물주기', icon: '💧', key: '2', accent: '#38BDF8', unlockQuestId: 'quest_1_wish_seed', unlockHint: '🔒 [퀘스트 1: 소원의 씨앗 심기] 클리어 시 해금' },
  { id: 'axe', name: '3D 도끼', sub: '양손 스윙 거목 벌목·통나무', icon: '🪓', key: '3', accent: '#FB923C', unlockQuestId: 'quest_1_wish_seed', unlockHint: '🔒 [퀘스트 1: 소원의 씨앗 심기] 클리어 시 해금' },
  { id: 'shovel', name: '3D 삽', sub: '양손 삽질 · 물 고인 3D 밭고랑', icon: '🚜', key: '4', accent: '#4ADE80', unlockQuestId: 'quest_2_sapling', unlockHint: '🔒 [퀘스트 2: 첫 영양분과 목재 채집] 클리어 시 해금' },
  { id: 'seed_bag', name: '3D 씨앗 주머니', sub: '포물선 씨앗 파종 · 모종 발아', icon: '🌱', key: '5', accent: '#86EFAC', unlockQuestId: 'quest_2_sapling', unlockHint: '🔒 [퀘스트 2: 첫 영양분과 목재 채집] 클리어 시 해금' },
  { id: 'rod', name: '3D 낚싯대', sub: '해변·시냇물 캐스팅 어류 낚시', icon: '🎣', key: '6', accent: '#60A5FA', unlockQuestId: 'quest_3_first_harvest', unlockHint: '🔒 [퀘스트 3: 첫 농사와 수확] 클리어 시 해금' },
  { id: 'hammer', name: '3D 건축 망치', sub: '꾸미기·지형변형·4단계 건축', icon: '🔨', key: '7', accent: '#F59E0B', unlockQuestId: 'quest_3_first_harvest', unlockHint: '🔒 [퀘스트 3: 첫 농사와 수확] 클리어 시 해금' },
  { id: 'pickaxe', name: '3D 보석 곡괭이', sub: '절벽 광맥 3대 희귀 광물 채광', icon: '⛏️', key: '8', accent: '#C084FC', unlockQuestId: 'quest_4_sea_expand', unlockHint: '🔒 [퀘스트 4: 바다의 선물과 마을 확장] 클리어 시 해금' }
];

export const PLANET_MISSIONS = [
  {
    id: 'quest_1_wish_seed',
    stepNum: 1,
    title: '메인 임무 1 · [소원의 씨앗 심기]',
    desc: '🌿 별빛 고목가지 3개 · 🌺 천공 백합 2개 채집 후 중앙 소원 화단에 씨앗 심기',
    targetHint: 'wish_seed',
    unlocksTools: ['watering', 'axe'],
    unlockBannerTitle: '💧 3D 물뿌리개 & 🪓 3D 도끼 해금!',
    unlockBannerDesc: '이제 바닷물을 정제해 생명수를 붓고 거목과 미개척 숲을 개척할 수 있어요!',
    check: (st) => (st.gatherStats?.twigs || 0) >= 3 && (st.gatherStats?.wildflowers || 0) >= 2 && (st.worldTree?.level || 0) >= 1,
    progressText: (st) => `고목가지 ${Math.min(3, st.gatherStats?.twigs || 0)}/3 · 백합 ${Math.min(2, st.gatherStats?.wildflowers || 0)}/2 · 씨앗 ${(st.worldTree?.level || 0) >= 1 ? '완료' : '0/1'}`,
    rewardCoins: 100
  },
  {
    id: 'quest_2_sapling',
    stepNum: 2,
    title: '메인 임무 2 · [바닷물 정제 & 생명수 공급]',
    desc: '🌊 남서 해변 바닷물 채집 ➔ ⚗️ 오두막 옆 모래·숯 정제기에서 맑은 생명수 정제 ➔ 🌱 소원의 씨앗 Lv.2 진화',
    targetHint: 'purifier',
    unlocksTools: ['shovel', 'seed_bag'],
    unlockBannerTitle: '🚜 3D 삽 & 🌱 3D 씨앗 주머니 해금!',
    unlockBannerDesc: '이제 미개척 평원과 밭에 물 고인 3D 밭고랑을 파고 모종을 자유롭게 심어 보세요!',
    check: (st) => (st.worldTree?.level || 0) >= 2,
    progressText: (st) => `바닷물 ${Math.min(1, st.gatherStats?.seawater || 0)}/1 · 정제 ${Math.min(1, st.gatherStats?.refined || 0)}/1 · 세계수 Lv.${st.worldTree?.level || 0}/2`,
    rewardCoins: 160
  },
  {
    id: 'quest_3_first_harvest',
    stepNum: 3,
    title: '메인 임무 3 · [첫 농사와 출하 상자 판매]',
    desc: '🚜 삽 경작 ➔ 🌱 파종 ➔ 💧 물주기 후 작물 3개 수확하여 📦 출하 상자에 판매하기',
    targetHint: 'shipping_box',
    unlocksTools: ['rod', 'hammer'],
    unlockBannerTitle: '🎣 3D 낚싯대 & 🔨 3D 건축 망치 해금!',
    unlockBannerDesc: '남서쪽 해변 곶에서 낚시하고, 340m 미개척 프론티어 전체에 자유롭게 건축·지형변형을 즐겨보세요!',
    check: (st) => (st.gatherStats?.crops || 0) >= 3 && (st.gatherStats?.shipped || 0) >= 1,
    progressText: (st) => `수확 ${Math.min(3, st.gatherStats?.crops || 0)}/3 · 출하 판매 ${Math.min(1, st.gatherStats?.shipped || 0)}/1`,
    rewardCoins: 240
  },
  {
    id: 'quest_4_sea_expand',
    stepNum: 4,
    title: '메인 임무 4 · [바다의 선물과 프론티어 개척]',
    desc: '🎣 물고기 2마리 낚시 & 미개척 야생 바위/덤불 개척 또는 조경 1회 이상 배치하기',
    targetHint: 'fish',
    unlocksTools: ['pickaxe'],
    unlocksNeighborVisit: true,
    unlockBannerTitle: '⛏️ 3D 보석 곡괭이 & 🌐 이웃 마을 해금!',
    unlockBannerDesc: '북쪽 다단 절벽과 서쪽 원시림에서 희귀 광물과 악마의 열매 스타일 별열매를 채집해 보세요!',
    check: (st) => (st.gatherStats?.fish || 0) >= 2 && ((st.gatherStats?.landscaped || 0) >= 1 || (st.gatherStats?.clearedFrontier || 0) >= 1),
    progressText: (st) => `낚시 ${Math.min(2, st.gatherStats?.fish || 0)}/2 · 개척/조경 ${Math.min(1, (st.gatherStats?.landscaped || 0) + (st.gatherStats?.clearedFrontier || 0))}/1`,
    rewardCoins: 350
  },
  {
    id: 'quest_5_world_tree_master',
    stepNum: 5,
    title: '메인 임무 5 · [세계수 생태계 공명 & 대자연 건축가]',
    desc: '🌳 중앙 세계수 Lv.3+ 진화로 주변 12그루 위성 나무 생태계 공명 발동 또는 코티지 완공하기',
    targetHint: 'mineral_vein',
    unlocksTools: [],
    unlockBannerTitle: '🌳 세계수 생태계 공명 마스터!',
    unlockBannerDesc: '12그루의 위성 나무가 5가지 수형과 찬란한 색채로 공명하며 행성이 깨어났어요!',
    check: (st) => (st.worldTree?.level || 0) >= 3 || Boolean(st.cottageBuild?.infusedMineral) || !!st.builtNewCottage,
    progressText: (st) => `세계수 Lv.${st.worldTree?.level || 0}/3 · 오두막 증축 ${st.builtNewCottage ? '100%' : `${Math.round(st.cottageBuild?.progress || 0)}%`}`,
    rewardCoins: 500
  }
];

// ==================== STEP 5: 4탭 [🔨 꾸미기] 시스템 (조경 · 지형변형 · 산책로 · 건물/가구) ====================
export const BUILDER_TABS = [
  { id: 'landscape', icon: '🌱', label: '탭 1 · 조경 (밭 & 나무)' },
  { id: 'terraform', icon: '⛰️', label: '탭 2 · 지형 변형' },
  { id: 'trails', icon: '🌸', label: '탭 3 · 산책로 & 다리' },
  { id: 'structures', icon: '🏡', label: '탭 4 · 건물 & 가구' }
];

export const LANDSCAPE_CATALOG = [
  { id: 'plot_1x1', kind: 'farm_1x1', name: '물 고인 3D 논밭 (1×1)', icon: '🌾', price: 60, desc: '원하는 초원·언덕 위에 즉시 농사 가능한 1×1 밭고랑을 조성합니다.' },
  { id: 'plot_3x3', kind: 'farm_3x3', name: '풍요의 대농장 밭 (3×3)', icon: '🚜', price: 220, desc: '한 번에 9칸의 큼직한 다랑논·텃밭 구획을 시원하게 조성합니다.' },
  { id: 'tree_giant_oak', kind: 'tree', variant: 'oak', name: '겹겹이 풍성한 대자연 거목', icon: '🌳', price: 90, desc: '비늘처럼 층진 진녹색 잎사귀 수관과 도토리가 열리는 거목입니다.' },
  { id: 'tree_orchard', kind: 'tree', variant: 'fruit', name: '탐스러운 산딸기 과실수', icon: '🍎', price: 120, desc: '붉은 열매가 주렁주렁 열리는 싱그러운 과수원 거목입니다.' },
  { id: 'tree_sakura', kind: 'tree', variant: 'sakura', name: '봄바람 왕벚꽃 거목', icon: '🌸', price: 150, desc: '화사한 벚꽃 수관이 초원 위에 아름다운 그늘을 드리웁니다.' },
  { id: 'bush_wildflower', kind: 'bush', variant: 'flower_bush', name: '야생 들꽃 덤불 군락', icon: '🌼', price: 45, desc: '노란·하얀 야생 들꽃이 피어나는 싱그러운 풀숲 덤불입니다.' }
];

export const TERRAFORM_TOOLS = [
  { id: 'raise', icon: '⛰️', name: '언덕 올리기', cost: 0, desc: '갈색 흙 절벽 단면과 초록 잔디 윗면을 가진 계단식 언덕을 높입니다 (언덕 위 이동·배치 가능).' },
  { id: 'lower', icon: '⛏️', name: '땅 낮추기', cost: 0, desc: '솟아오른 언덕을 깎아 완만한 초원 평지로 되돌립니다.' },
  { id: 'water', icon: '💧', name: '물길 파기 / 메우기', cost: 0, desc: '초원에 코발트 하늘이 비치는 맑은 시냇물과 연못을 파거나 메웁니다.' },
  { id: 'waterfall', icon: '🌊', name: '입체 폭포 만들기', cost: 0, desc: '언덕 절벽 경계에 시원한 3D 물줄기와 하얀 물보라가 쏟아지는 폭포를 만듭니다.' }
];

export const TRAIL_TILES = [
  { id: 'stone_path', icon: '🪨', name: '자연 강돌 산책길', cost: 15, desc: '초원과 자연스럽게 어우러지는 둥근 회갈색 강돌 디딤돌 길입니다.' },
  { id: 'dirt_path', icon: '🥾', name: '시골 황토 오솔길', cost: 10, desc: '따뜻한 흙 내음이 느껴지는 자연스러운 오솔길 타일입니다.' },
  { id: 'wood_deck', icon: '🪵', name: '통나무 원목 데크', cost: 25, desc: '깔끔한 천연 원목 널빤지 야외 테라스 데크입니다.' },
  { id: 'flower_path', icon: '🌼', name: '네잎클로버 들꽃길', cost: 20, desc: '향기로운 들꽃과 토끼풀이 피어난 초원 산책길입니다.' },
  { id: 'wood_bridge', icon: '🌉', name: '물길 건너는 나무 다리', cost: 45, desc: '시냇물·연못 위에 놓여 캐릭터가 물 위를 걸어 건널 수 있는 입체 원목 다리입니다.' },
  { id: 'erase_decal', icon: '🧹', name: '산책로 지우기', cost: 0, desc: '바닥 타일이나 다리를 걷어내고 본래의 푸른 잔디로 복원합니다.' }
];

export const SPACE_STAGES = [
  { id: 1, code: 'small', name: '오두막 원목 아틀리에', subtitle: '1층 아늑한 통나무집', cost: 0, reqMats: {}, width: 9.5, depth: 8.5, wallH: 3.6, hasLoft: false, popularityCapBonus: 15, desc: '따뜻한 원목 향기가 가득한 오두막 실내 공간' },
  { id: 2, code: 'medium', name: '확장형 숲속 코티지 홀', subtitle: '넓은 거실', cost: 650, reqMats: { wood: 4, cream_sand: 3 }, width: 12.5, depth: 9.8, wallH: 3.8, hasLoft: false, popularityCapBonus: 35, desc: '넓은 창문으로 초원 바람이 들어오는 중형 코티지' },
  { id: 3, code: 'large_loft', name: '대자연 복층 통나무 별장', subtitle: '2층 다락 로프트', cost: 1400, reqMats: { wood: 6, cream_sand: 5, star_ore: 2 }, width: 14.5, depth: 11.2, wallH: 6.8, hasLoft: true, loftY: 3.45, popularityCapBonus: 70, desc: '2층 다락방이 있는 대형 통나무 별장' }
];

export const ITEM_CATEGORIES = [
  { id: 'all', label: '전체', icon: '✨' },
  { id: 'outdoor', label: '야외 건물·조형물', icon: '🏡' },
  { id: 'signature', label: '실내 원목가구', icon: '🪑' },
  { id: 'clutter', label: '생활 소품', icon: '☕' },
  { id: 'wall_ceiling', label: '창문·조명', icon: '🪟' }
];

export const FURNITURE_CATALOG = [
  // 탭 4: 야외 건물 · 오두막 · 원두막 · 분수대 · 가로등 · 벤치 · 울타리 (4단계 공사 또는 즉시 배치 지원, 캔디 파스텔/자동차 완전 제거!)
  {
    id: 'country_wood_cabin', name: '숲속 통나무 코티지 하우스', category: 'outdoor', mountType: 'outdoor', theme: 'forest', isHouseScale: true, requires4StageBuild: true,
    popularityPct: 150, incomePct: 135, price: 380, materials: { wood: 4, cream_sand: 2 }, load: 48, size: [3.2, 3.4, 3.0],
    icon: '🏡', interactLabel: '통나무 코티지 실내로 들어가기', interactType: 'enter_house'
  },
  {
    id: 'meadow_wood_gazebo', name: '초원 통나무 원두막 정자', category: 'outdoor', mountType: 'outdoor', theme: 'forest', requires4StageBuild: true,
    popularityPct: 115, incomePct: 95, price: 260, materials: { wood: 3, twig: 2 }, load: 34, size: [2.8, 3.0, 2.8],
    icon: '⛺', interactLabel: '원두막 그늘 마루에 앉아 바람 쐬기', interactType: 'sit'
  },
  {
    id: 'natural_stone_fountain', name: '이끼 자연석 시냇물 분수대', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 110, incomePct: 90, price: 240, materials: { cream_sand: 3, dew_drop: 2 }, load: 32, size: [2.0, 1.6, 2.0],
    icon: '⛲', interactLabel: '시원한 자연석 분수 물줄기 감상하기', interactType: 'bath'
  },
  {
    id: 'timber_lantern_post', name: '반딧불 원목 가로등', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 58, incomePct: 45, price: 95, materials: { wood: 1, twig: 1 }, load: 14, size: [0.65, 2.1, 0.65], hasLight: true,
    icon: '🏮', interactLabel: '따뜻한 가로등 불빛 켜기/끄기', interactType: 'toggle_light'
  },
  {
    id: 'oak_garden_bench', name: '참나무 숲속 벤치', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 62, incomePct: 50, price: 110, materials: { wood: 2 }, load: 16, size: [1.65, 0.95, 0.78],
    icon: '🪑', interactLabel: '참나무 벤치에 앉아 지평선 바라보기', interactType: 'sit'
  },
  {
    id: 'rustic_wood_fence', name: '목장 통나무 울타리', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 38, incomePct: 30, price: 55, materials: { wood: 1 }, load: 10, size: [2.2, 0.95, 0.35],
    icon: '🚧', interactLabel: '튼튼한 통나무 울타리 점검하기', interactType: 'sparkle'
  },
  {
    id: 'outdoor_duck_pond', name: '수련 자연석 작은 연못', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 88, incomePct: 76, price: 190, materials: { cream_sand: 2, dew_drop: 2 }, load: 28, size: [2.1, 0.38, 1.8],
    icon: '🦆', interactLabel: '연못 물결 바라보기', interactType: 'bath'
  },
  {
    id: 'outdoor_picnic_set', name: '초원 피크닉 우드 매트 세트', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 68, incomePct: 60, price: 140, materials: { silk_ribbon: 1, herb_berry: 1 }, load: 20, size: [1.7, 0.35, 1.4], topSurfaceY: 0.09,
    icon: '🧺', interactLabel: '피크닉 매트에 앉아 휴식하기', interactType: 'sit'
  },
  // 실내 원목 인테리어 가구
  {
    id: 'forest_sofa', name: '린넨 원목 패브릭 소파', category: 'signature', mountType: 'floor', theme: 'forest',
    popularityPct: 98, incomePct: 82, price: 220, materials: { wood: 2, silk_ribbon: 1 }, load: 30, size: [1.65, 0.95, 0.88], topSurfaceY: 0.42,
    icon: '🛋️', interactLabel: '포근한 린넨 소파에 앉기', interactType: 'sit'
  },
  {
    id: 'cloud_bed', name: '참나무 코지 캐노피 침대', category: 'signature', mountType: 'floor', theme: 'cloud',
    popularityPct: 112, incomePct: 92, price: 280, materials: { wood: 3, silk_ribbon: 2 }, load: 38, size: [1.8, 1.65, 1.9], topSurfaceY: 0.46,
    icon: '🛏️', interactLabel: '침대에서 포근히 쉬기', interactType: 'sit'
  },
  {
    id: 'forest_table', name: '원목 다이닝 테이블 세트', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 90, incomePct: 78, price: 195, materials: { wood: 2 }, load: 28, size: [1.55, 0.72, 0.98], topSurfaceY: 0.68,
    icon: '🍽️', interactLabel: '원목 테이블에 앉아 차 마시기', interactType: 'sit'
  },
  {
    id: 'wood_bookshelf', name: '공방 아치 원목 책장', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 82, incomePct: 68, price: 175, materials: { wood: 2, acorn: 1 }, load: 24, size: [1.22, 1.6, 0.48], topSurfaceY: 1.56,
    icon: '📚', interactLabel: '식물 도감 책장 살펴보기', interactType: 'sparkle'
  },
  {
    id: 'espresso_counter', name: '통나무 화덕 키친 카운터', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 85, incomePct: 75, price: 210, materials: { wood: 2, terracotta: 2 }, load: 30, size: [1.55, 0.85, 0.7], topSurfaceY: 0.84,
    icon: '🍳', interactLabel: '따뜻한 시골 수프 요리하기', interactType: 'tea'
  },
  {
    id: 'moss_rug', name: '포레스트 우븐 러그 & 스탠드', category: 'signature', mountType: 'rug', theme: 'forest',
    popularityPct: 64, incomePct: 52, price: 130, materials: { silk_ribbon: 1, clover: 1 }, load: 14, size: [1.95, 1.1, 1.75], hasLight: true,
    icon: '🧶', interactLabel: '스탠드 조명 토글', interactType: 'toggle_light'
  },
  // 소품 · 창문 · 천장등
  {
    id: 'clutter_latte_tray', name: '허브티 & 다육 원목 트레이', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 38, incomePct: 34, price: 65, materials: { clover: 1 }, load: 8, size: [0.42, 0.28, 0.36],
    icon: '🍵', interactLabel: '따뜻한 허브티 마시기', interactType: 'tea'
  },
  {
    id: 'clutter_herb_pot', name: '테라코타 몬스테라 화분', category: 'clutter', mountType: 'clutter', theme: 'forest',
    popularityPct: 35, incomePct: 28, price: 55, materials: { terracotta: 1 }, load: 8, size: [0.38, 0.52, 0.38],
    icon: '🪴', interactLabel: '몬스테라 잎사귀 닦아주기', interactType: 'sparkle'
  },
  {
    id: 'wall_wood_blind', name: '햇살 원목 블라인드 창문', category: 'wall_ceiling', mountType: 'wall', theme: 'tea',
    popularityPct: 60, incomePct: 48, price: 120, materials: { wood: 1 }, load: 14, size: [1.2, 1.05, 0.14],
    icon: '🪟', interactLabel: '원목 블라인드 열기/닫기', interactType: 'toggle_blind'
  },
  {
    id: 'wall_vine_mirror', name: '담쟁이 원목 전신거울', category: 'wall_ceiling', mountType: 'wall', theme: 'forest',
    popularityPct: 56, incomePct: 44, price: 135, materials: { wood: 1, mint_quartz: 1 }, load: 14, size: [0.8, 1.12, 0.12],
    icon: '🪞', interactLabel: '거울 보며 3D 코디 스튜디오 열기', interactType: 'wardrobe'
  },
  {
    id: 'ceiling_cloud_chandelier', name: '반딧불 원목 샹들리에', category: 'wall_ceiling', mountType: 'ceiling', theme: 'cloud',
    popularityPct: 80, incomePct: 68, price: 185, materials: { wood: 1, star_ore: 1 }, load: 20, size: [1.05, 0.78, 1.05], hasLight: true,
    icon: '🕯️', interactLabel: '샹들리에 조명 켜기/끄기', interactType: 'toggle_light'
  }
];

export const OMNI_GALLERY_CATALOG = [
  // 농작물
  { id: 'golden_rice', group: '농작물', name: '황금 벼', emoji: '🌾' },
  { id: 'honey_carrot', group: '농작물', name: '꿀당근', emoji: '🥕' },
  { id: 'star_berry', group: '농작물', name: '별빛 산딸기', emoji: '🍓' },
  { id: 'honey_pumpkin', group: '농작물', name: '황금 단호박', emoji: '🎃' },
  // 숲·초원 채집
  { id: 'twig', group: '대자연 채집', name: '나뭇가지', emoji: '🌿' },
  { id: 'wildflower', group: '대자연 채집', name: '들꽃 송이', emoji: '🌼' },
  { id: 'wood', group: '대자연 채집', name: '통나무 원목', emoji: '🪵' },
  { id: 'acorn', group: '대자연 채집', name: '숲속 도토리', emoji: '🌰' },
  // 해변·시냇물 어류
  { id: 'fish_cloud_carp', group: '물고기', name: '은빛 강붕어', emoji: '🐟' },
  { id: 'fish_star_koi', group: '물고기', name: '비단 잉어', emoji: '🐠' },
  { id: 'fish_udon_puffer', group: '물고기', name: '복어', emoji: '🐡' },
  { id: 'fish_coral_clown', group: '물고기', name: '산호 흰동가리', emoji: '🐠' },
  // 신비 악마의 열매 & 정제 채집물
  { id: 'fruit_swirl_purple', group: '신비 열매', name: '보라 소용돌이 별열매', emoji: '🍇' },
  { id: 'fruit_flame_coral', group: '신비 열매', name: '화염 산호 소용돌이과', emoji: '🔥' },
  { id: 'fruit_crystal_aqua', group: '신비 열매', name: '아쿠아 크리스탈 열매', emoji: '🫧' },
  { id: 'fruit_star_gold', group: '신비 열매', name: '황금 별빛 소용돌이과', emoji: '⭐' },
  { id: 'branch_starwood', group: '대자연 채집', name: '별빛 고목가지', emoji: '🌿' },
  { id: 'flower_celestial', group: '대자연 채집', name: '천공의 오로라 백합', emoji: '🌺' },
  { id: 'purified_water', group: '정제 생명수', name: '맑은 생명수', emoji: '💧' },
  // 희귀 광물
  { id: 'star_crystal', group: '희귀 광물', name: '별빛 수정', emoji: '🔮' },
  { id: 'moonstone', group: '희귀 광물', name: '문스톤 원석', emoji: '🌙' },
  { id: 'sun_amber', group: '희귀 광물', name: '태양 호박석', emoji: '☀️' },
  { id: 'star_ore', group: '희귀 광물', name: '별빛 원석', emoji: '💎' }
];

export const SYNERGY_SETS = [
  { id: 'lush_forest_set', name: '🌲 대자연 통나무 세트', requiredTheme: 'forest', minCount: 3, bonusPop: 35, bonusInc: 30 },
  { id: 'country_atelier_set', name: '🍵 숲속 아틀리에 세트', requiredTheme: 'tea', minCount: 3, bonusPop: 28, bonusInc: 32 }
];

// ==================== STEP 7.2: 다른 사람 마을 구경가기 ([🌐 이웃 마을] 3대 커스텀 세계수 & 지형 프리셋) ====================
export const NEIGHBOR_VILLAGES = [
  {
    id: 'waterfall_farm',
    ownerName: '카이 (Kai)',
    villageName: '🌊 다단 폭포 다랑논 마을',
    badge: '바다+숲 하이브리드 세계수',
    likes: 1284,
    groundHex: '#2A7844',
    cliffHex: '#684428',
    waterHex: '#1D8CE0',
    houseEdition: null,
    worldTree: {
      level: 5,
      exp: 420,
      dna: { forest: 95, sea: 185, mineral: 20, blossom: 30 }
    },
    recipeHint: '💡 [세계수 DNA 레시피 힌트] 물고기·샘물방울(🐟 바다 DNA 60%) + 통나무(🌲 숲 DNA 30%)를 투입하면 아쿠아 물결 기둥 주위를 빛의 물고기가 유영하는 【태고의 거목 별바다 유영수】가 자라납니다!',
    desc: '3단 계단식 흙 절벽에서 두 줄기 폭포가 쏟아지고, 언덕 아래 물이 고인 다랑논과 아쿠아 세계수가 빛나는 마을입니다.'
  },
  {
    id: 'crystal_beach',
    ownerName: '루나 (Luna)',
    villageName: '🔮 크리스탈 해변 온실 마을',
    badge: '희귀 광물 프리즘 세계수',
    likes: 1940,
    groundHex: '#256F46',
    cliffHex: '#5E4230',
    waterHex: '#22A6E8',
    houseEdition: 'crystal_prism',
    worldTree: {
      level: 5,
      exp: 460,
      dna: { forest: 25, sea: 55, mineral: 220, blossom: 20 }
    },
    recipeHint: '💡 [세계수 DNA 레시피 힌트] 보석 곡괭이로 채광한 🔮별빛 수정·🌙문스톤(희귀 광물 DNA 70%+)을 집중 투입하면 빛을 투과하는 보석 잎사귀와 오로라 기둥을 지닌 【영롱한 프리즘 크리스탈 성운수】로 진화합니다!',
    desc: '투명하게 빛나는 크리스탈 유리 온실 하우스와 오로라 보석 결정 세계수가 해변 절벽 위에서 영롱하게 반짝이는 마을입니다.'
  },
  {
    id: 'sakura_forest',
    ownerName: '유나 (Yuna)',
    villageName: '🌸 봄바람 벚꽃 숲속 마을',
    badge: '들꽃+숲 그네 세계수',
    likes: 1625,
    groundHex: '#318048',
    cliffHex: '#734B2D',
    waterHex: '#2994E2',
    houseEdition: 'golden_atelier',
    worldTree: {
      level: 5,
      exp: 400,
      dna: { forest: 110, sea: 20, mineral: 30, blossom: 190 }
    },
    recipeHint: '💡 [세계수 DNA 레시피 힌트] 들꽃·수확 작물(🌸 들꽃 DNA 55%)과 도토리·통나무(🌲 숲 DNA 35%)를 함께 주면 하얀 자작나무 기둥에 원목 그네와 꽃등이 달린 【태고의 거목 꽃등 벚꽃세계수】가 탄생합니다!',
    desc: '시냇물 위 통나무 다리를 건너면 만개한 벚꽃 거목들과 꽃잎이 흩날리는 자작나무 그네 세계수가 반겨주는 마을입니다.'
  }
];

// ==================== STEP 7.1: 정면 3D 클로즈업 코디 스튜디오 (3.5등신 애니메이션 캐릭터 8부위 + 투톤 염색) ====================
export const DRESSUP_CATEGORIES = [
  { id: 'hair', icon: '💇', label: '헤어', camPreset: 'face' },
  { id: 'face', icon: '👁️', label: '얼굴/눈동자', camPreset: 'face' },
  { id: 'dress', icon: '👗', label: '한벌옷', camPreset: 'body' },
  { id: 'top', icon: '🧥', label: '상의/조끼', camPreset: 'upper' },
  { id: 'bottom', icon: '🩳', label: '하의/반바지', camPreset: 'lower' },
  { id: 'socks', icon: '🧦', label: '양말', camPreset: 'feet' },
  { id: 'shoes', icon: '👟', label: '신발/운동화', camPreset: 'feet' },
  { id: 'acc', icon: '🧢', label: '모자/가방', camPreset: 'full' }
];

export const DRESSUP_PARTS = {
  hair: [
    { id: 'leaf_pixie', name: '산들바람 내추럴 쇼트', baseC1: '#4A3427', baseC2: '#8C6239' },
    { id: 'fluffy_bob', name: '포레스트 소프트 보브', baseC1: '#593E2E', baseC2: '#C89B68' },
    { id: 'star_twintail', name: '모험가 롱 트윈테일', baseC1: '#3F2E3E', baseC2: '#D9829B' },
    { id: 'cloud_wave', name: '햇살 웨이브 롱헤어', baseC1: '#6B4B35', baseC2: '#E5B976' },
    { id: 'braid_crown', name: '들판 땋은머리 보브', baseC1: '#7D583C', baseC2: '#F0D5A8' },
    { id: 'ponytail_ribbon', name: '스포티 하이 포니테일', baseC1: '#352C3F', baseC2: '#6CA6E8' }
  ],
  face: [
    { id: 'emerald_forest', name: '초원 에메랄드 눈동자', eyeShape: 'round', sparkle: 'dew', baseC1: '#1E6B4B', baseC2: '#8CE8B5' },
    { id: 'starry_lens', name: '코발트 스카이 눈동자', eyeShape: 'round', sparkle: 'star', baseC1: '#1D5BD6', baseC2: '#8CE0FF' },
    { id: 'honey_amber', name: '햇살 앰버 눈동자', eyeShape: 'smile', sparkle: 'star', baseC1: '#8C521A', baseC2: '#FFE074' },
    { id: 'cocoa_gentle', name: '다크 브라운 맑은 눈동자', eyeShape: 'round', sparkle: 'dew', baseC1: '#442B1E', baseC2: '#C6936D' },
    { id: 'berry_heart', name: '산딸기 루비 눈동자', eyeShape: 'round', sparkle: 'heart', baseC1: '#9E3252', baseC2: '#FFAEC8' },
    { id: 'moon_violet', name: '문스톤 바이올렛 눈동자', eyeShape: 'cat', sparkle: 'moon', baseC1: '#4B3C96', baseC2: '#C4B5FD' }
  ],
  dress: [
    { id: 'none', name: '조끼·반바지 분리 착용 (기본)', isNone: true, baseC1: '#2D7A47', baseC2: '#F6F1E6' },
    { id: 'overall_jumper', name: '파머스 데님 멜빵 작업복', baseC1: '#3B6E9C', baseC2: '#F7E3A6' },
    { id: 'apron_onepiece', name: '숲속 정원사 에이프런 원피스', baseC1: '#2F7A4F', baseC2: '#FAF3E3' },
    { id: 'sailor_dress', name: '코발트 마린 세일러 원피스', baseC1: '#2A5CAA', baseC2: '#FFFFFF' },
    { id: 'atelier_coatdress', name: '탐험가 케이프 트렌치 코트', baseC1: '#B58B63', baseC2: '#FAF0DF' },
    { id: 'ribbon_ballgown', name: '봄꽃 플레어 원피스', baseC1: '#E06D88', baseC2: '#FFF3F6' }
  ],
  top: [
    { id: 'vest_shirt', name: '필드 아웃도어 조끼 & 셔츠', baseC1: '#2F764A', baseC2: '#FAF5E8' },
    { id: 'hoodie_crop', name: '캠핑 스포티 후드집업', baseC1: '#3574B8', baseC2: '#FFFFFF' },
    { id: 'knit_cardigan', name: '우드버튼 니트 가디건', baseC1: '#C88A4B', baseC2: '#FFF7E8' },
    { id: 'sailor_collar', name: '브리즈 세일러 카라 셔츠', baseC1: '#FFFFFF', baseC2: '#2B6CB0' },
    { id: 'puff_blouse', name: '린넨 퍼프소매 셔츠', baseC1: '#FAF4E8', baseC2: '#7AB88A' },
    { id: 'star_capelet', name: '여행자 판초 케이프', baseC1: '#8A5A3B', baseC2: '#F3D28A' }
  ],
  bottom: [
    { id: 'wide_cargo', name: '아웃도어 롤업 카고 반바지', baseC1: '#C7A982', baseC2: '#EBE0CE' },
    { id: 'denim_mini', name: '청량 데님 반바지/스커트', baseC1: '#3D6B99', baseC2: '#9EC5E8' },
    { id: 'pleated_skirt', name: '포레스트 체크 플리츠', baseC1: '#2B5B44', baseC2: '#D8C3A5' },
    { id: 'pumpkin_shorts', name: '코지 벌룬 숏팬츠', baseC1: '#8C6849', baseC2: '#F5E8D6' },
    { id: 'linen_slacks', name: '화이트 린넨 하프팬츠', baseC1: '#EAE4D8', baseC2: '#FFFFFF' },
    { id: 'tulle_skirt', name: '들꽃 플레어 스커트', baseC1: '#E6859E', baseC2: '#FFF5F8' }
  ],
  socks: [
    { id: 'knee_stripe', name: '스포티 투톤 크루삭스', baseC1: '#FFFFFF', baseC2: '#2D7A47' },
    { id: 'loose_warmers', name: '캠핑 니트 레그워머', baseC1: '#E5D3B8', baseC2: '#FFFFFF' },
    { id: 'frill_ankle', name: '깔끔 화이트 발목양말', baseC1: '#FFFFFF', baseC2: '#60A5FA' },
    { id: 'cozy_leggings', name: '차콜 아웃도어 레깅스', baseC1: '#374151', baseC2: '#6B7280' },
    { id: 'star_tights', name: '네이비 니삭스', baseC1: '#1E3A5F', baseC2: '#93C5FD' },
    { id: 'bare_legs', name: '맨다리 (미착용)', isNone: true, baseC1: '#FFE2CC', baseC2: '#FFE2CC' }
  ],
  shoes: [
    { id: 'chunky_sneakers', name: '액티브 러닝 운동화', baseC1: '#FFFFFF', baseC2: '#2D7A47' },
    { id: 'lace_boots', name: '트레킹 가죽 워커부츠', baseC1: '#7C4D2B', baseC2: '#F5E6D0' },
    { id: 'rain_boots', name: '논밭 옐로우 레인부츠', baseC1: '#EAB308', baseC2: '#FEF9C3' },
    { id: 'mary_jane', name: '클래식 브라운 메리제인', baseC1: '#5C3A28', baseC2: '#F3CE82' },
    { id: 'penny_loafers', name: '우드타운 페니 로퍼', baseC1: '#362C28', baseC2: '#EAB308' },
    { id: 'ribbon_flats', name: '가벼운 캔버스 슬립온', baseC1: '#3B82F6', baseC2: '#FFFFFF' }
  ],
  acc: [
    { id: 'explorer_cap', name: '모험가 필드 캡모자', slot: 'hat', baseC1: '#2D7A47', baseC2: '#F7EFE0' },
    { id: 'straw_bonnet', name: '농부의 밀짚 썬햇', slot: 'hat', baseC1: '#E2C084', baseC2: '#2D7A47' },
    { id: 'sprout_beret', name: '새싹 포레스트 베레모', slot: 'hat', baseC1: '#3B8256', baseC2: '#FDE68A' },
    { id: 'flower_crown', name: '대초원 들꽃 화관', slot: 'hat', baseC1: '#3A9456', baseC2: '#FBBF24' },
    { id: 'star_backpack', name: '탐험가 캔버스 배낭', slot: 'bag', baseC1: '#9C6639', baseC2: '#FDE047' },
    { id: 'none', name: '모자/가방 미착용', isNone: true, slot: 'none', baseC1: '#CCCCCC', baseC2: '#EEEEEE' }
  ]
};

export const DRESSUP_PALETTE = [
  { id: 'forest_green', name: '포레스트 그린', hex: '#2D7A47' },
  { id: 'deep_pine', name: '딥 파인', hex: '#1B4D2E' },
  { id: 'cobalt_blue', name: '코발트 블루', hex: '#2563EB' },
  { id: 'sky_breeze', name: '스카이 브리즈', hex: '#60A5FA' },
  { id: 'earth_oak', name: '참나무 브라운', hex: '#7C4D2B' },
  { id: 'espresso_dark', name: '다크 에스프레소', hex: '#36261E' },
  { id: 'khaki_sand', name: '카키 베이지', hex: '#C7A982' },
  { id: 'warm_cream', name: '내추럴 크림', hex: '#FAF4E6' },
  { id: 'sun_gold', name: '선샤인 골드', hex: '#EAB308' },
  { id: 'sunset_orange', name: '오렌지 코랄', hex: '#EA580C' },
  { id: 'berry_red', name: '산딸기 레드', hex: '#DC2626' },
  { id: 'sakura_rose', name: '들장미 핑크', hex: '#EC4899' },
  { id: 'lavender_hill', name: '고원 바이올렛', hex: '#7C3AED' },
  { id: 'emerald_sea', name: '에메랄드 아쿠아', hex: '#0D9488' },
  { id: 'pure_white', name: '퓨어 화이트', hex: '#FFFFFF' },
  { id: 'charcoal_slate', name: '차콜 슬레이트', hex: '#1F2937' }
];
