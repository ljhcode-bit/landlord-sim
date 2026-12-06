// 쁘띠 플래닛(Petit Planet): 별바다 & 우동 포레스트 통합 데이터 모듈

export const CRAFT_MATERIALS = [
  // 식물 · 채집류
  { id: 'twig', name: '나뭇가지', icon: '🌿', group: '식물', rarity: 'common', hex: '#7D6043', bgHex: '#F7EFE4', basePrice: 12, source: '맨손 줍기' },
  { id: 'clover', name: '네잎클로버', icon: '🍀', group: '식물', rarity: 'common', hex: '#5E9E7E', bgHex: '#EAF6F0', basePrice: 18, source: '채집·수확' },
  { id: 'wood', name: '통나무원목', icon: '🪵', group: '식물', rarity: 'common', hex: '#9E683B', bgHex: '#FBF0E4', basePrice: 22, source: '도끼 벌목' },
  { id: 'herb_berry', name: '허브열매', icon: '🍒', group: '식물', rarity: 'common', hex: '#E85B6B', bgHex: '#FFF0F2', basePrice: 24, source: '벌목·수확' },
  { id: 'lavender', name: '별라벤더', icon: '🪻', group: '식물', rarity: 'uncommon', hex: '#8E6CE8', bgHex: '#F3EEFF', basePrice: 36, source: '채집·포충망' },
  { id: 'pink_rose', name: '핑크장미', icon: '🌹', group: '식물', rarity: 'uncommon', hex: '#EB6B92', bgHex: '#FFEFF5', basePrice: 40, source: '채집·밭교배' },
  // 광석 · 흙류
  { id: 'cream_sand', name: '밀크티석재', icon: '🏜️', group: '광물', rarity: 'common', hex: '#C9A982', bgHex: '#FDF5E6', basePrice: 25, source: '곡괭이 채광' },
  { id: 'terracotta', name: '테라코타점토', icon: '🧱', group: '광물', rarity: 'common', hex: '#D46E46', bgHex: '#FDEEE7', basePrice: 28, source: '삽 경작·채광' },
  { id: 'mint_quartz', name: '민트쿼츠', icon: '🧪', group: '광물', rarity: 'uncommon', hex: '#38B89A', bgHex: '#E6FBF5', basePrice: 48, source: '곡괭이 채광' },
  { id: 'star_ore', name: '별광석', icon: '💎', group: '광물', rarity: 'rare', hex: '#8E63EB', bgHex: '#F2ECFF', basePrice: 76, source: '채광·항해' },
  { id: 'gold_flake', name: '골드조각', icon: '✨', group: '광물', rarity: 'rare', hex: '#D99B1E', bgHex: '#FFF8DF', basePrice: 88, source: '채광·희귀수확' },
  // 3대 희귀 변이 광물 (보석 곡괭이 전용 채광 -> 건물·가구 유니크 진화!)
  { id: 'star_crystal', name: '별빛 수정', icon: '🔮', group: '희귀광물', rarity: 'rare', hex: '#5AD8FF', bgHex: '#E6FAFF', basePrice: 145, source: '보석 곡괭이 채광' },
  { id: 'moonstone', name: '문스톤 원석', icon: '🌙', group: '희귀광물', rarity: 'rare', hex: '#8FA2FF', bgHex: '#EEF0FF', basePrice: 160, source: '보석 곡괭이 채광' },
  { id: 'sun_amber', name: '태양 호박석', icon: '☀️', group: '희귀광물', rarity: 'rare', hex: '#FFA726', bgHex: '#FFF5E0', basePrice: 185, source: '보석 곡괭이 채광' },
  // 수변 · 특수류
  { id: 'dew_drop', name: '이슬방울', icon: '💧', group: '수변', rarity: 'common', hex: '#4AA8E8', bgHex: '#EAF6FF', basePrice: 20, source: '물뿌리개·비' },
  { id: 'star_shell', name: '별빛조개', icon: '🐚', group: '수변', rarity: 'uncommon', hex: '#E078A8', bgHex: '#FFF0F7', basePrice: 44, source: '낚싯대·해변' },
  { id: 'silk_ribbon', name: '패브릭리본', icon: '🎀', group: '특수', rarity: 'uncommon', hex: '#E86FA0', bgHex: '#FFEFF6', basePrice: 46, source: '잠자리채·해변' },
  { id: 'drift_star', name: '표류별병', icon: '🍾', group: '특수', rarity: 'rare', hex: '#49A6D8', bgHex: '#E8F8FF', basePrice: 95, source: '해변·낚시' }
];

export const RARE_MINERAL_EDITIONS = [
  {
    mineralId: 'star_crystal',
    editionId: 'crystal_prism',
    icon: '🔮',
    mineralName: '별빛 수정',
    editionName: '크리스탈 프리즘 에디션',
    badgeColor: '#56CCF2',
    bonusMult: 1.5,
    desc: '투명하게 빛을 투과·반사하는 크리스탈 유리 온실 지붕(transmission 0.9)과 영롱한 프리즘 가구로 진화합니다.'
  },
  {
    mineralId: 'moonstone',
    editionId: 'moon_starsea',
    icon: '🌙',
    mineralName: '문스톤 원석',
    editionName: '몽환의 별바다 에디션',
    badgeColor: '#8B9EFF',
    bonusMult: 1.65,
    desc: '오로라 진주빛 광택(iridescence) 지붕과 별가루 반딧불 오라가 상시 맴도는 달빛 발광 에디션으로 진화합니다.'
  },
  {
    mineralId: 'sun_amber',
    editionId: 'golden_atelier',
    icon: '☀️',
    mineralName: '태양 호박석',
    editionName: '골든 아틀리에 에디션',
    badgeColor: '#F5A623',
    bonusMult: 2.0,
    desc: '황금 프레임 장식과 따뜻한 호박석 창문 조명이 빛나는 럭셔리 원목·골드 에디션(평판·수익 보너스 2배!)으로 진화합니다.'
  }
];

export const PEER_TRADERS = [
  { id: 'peer_bunny', name: '루루 부티크', img: './assets/ui/cut_char_bunny_rival.png', badge: '부티크' },
  { id: 'peer_poodle', name: '코코 공방', img: './assets/ui/cut_char_poodle_guide.png', badge: '플라워' },
  { id: 'peer_otter', name: '보바 수달상회', img: './assets/ui/cut_char_otter.png', badge: '수변채집' },
  { id: 'peer_alpaca', name: '알파카 목장', img: './assets/ui/cut_char_alpaca.png', badge: '패브릭' },
  { id: 'peer_turtle', name: '분재 석조원', img: './assets/ui/cut_char_turtle_tycoon.png', badge: '광석명가' }
];

export const PLANET_ORIGINS = [
  {
    id: 'meadow',
    name: '🌿 세이지 민트 숲 행성',
    desc: '차분한 세이지 민트 잔디와 밀크티 베이지 오솔길, 몽환적인 라벤더 안개 수평선이 어우러진 행성',
    groundHex: '#74A892',
    cliffHex: '#9C826B',
    waterHex: '#5AA8C7',
    skyDay: '#BDD2EC',
    fogDay: '#BDD2EC',
    bonusStat: '농작물 성장 +15%'
  },
  {
    id: 'sakura',
    name: '🌸 피치 블라썸 행성',
    desc: '분홍 꽃잔디와 복숭아빛 노을, 산호빛 강물이 반짝이는 로맨틱 행성',
    groundHex: '#F5B8C8',
    cliffHex: '#C58B6B',
    waterHex: '#8CE2E8',
    skyDay: '#FFE8EE',
    fogDay: '#FFF0F3',
    bonusStat: '이웃 친밀도·인기 +20%'
  },
  {
    id: 'citrus',
    name: '🍋 허니 시트러스 행성',
    desc: '버터밀크 들판과 꿀빛 햇살, 상큼한 과수원이 풍성한 황금빛 행성',
    groundHex: '#E6D96C',
    cliffHex: '#B87B48',
    waterHex: '#7CE4C8',
    skyDay: '#FFF6D9',
    fogDay: '#FCF5DC',
    bonusStat: 'StarDash 배달 수입 +20%'
  },
  {
    id: 'starsea',
    name: '🔮 스타라이트 라벤더 행성',
    desc: '파스텔 보라빛 대지와 오로라 물결, 유성과 표류별이 자주 찾아오는 신비 행성',
    groundHex: '#B9A7F5',
    cliffHex: '#8E6F9E',
    waterHex: '#7CC6FF',
    skyDay: '#E7E2FF',
    fogDay: '#EFEAFF',
    bonusStat: '별광석·표류별 출현 +25%'
  }
];

export const LUCA_FRUIT_PALETTES = {
  ground: [
    { id: 'moss', name: '소프트 세이지', hex: '#8FB9A8' },
    { id: 'sakura', name: '분홍 꽃잔디', hex: '#E8B4C4' },
    { id: 'butter', name: '허니 버터필드', hex: '#DDD084' },
    { id: 'lavender', name: '별빛 라벤더', hex: '#B2A5E2' },
    { id: 'mint', name: '청록 포레스트', hex: '#6BA092' }
  ],
  water: [
    { id: 'aqua', name: '맑은 시냇물', hex: '#7AD7F0' },
    { id: 'emerald', name: '에메랄드 호수', hex: '#6AE0B8' },
    { id: 'rose', name: '피치 소다물결', hex: '#FFAEC2' },
    { id: 'starlight', name: '은하 오로라수', hex: '#8FA8FF' },
    { id: 'honey', name: '골든 허니스프링', hex: '#FFD678' }
  ],
  sky: [
    { id: 'sunny', name: '맑은 파스텔 하늘', hex: '#D6F0FF' },
    { id: 'peach', name: '복숭아 구름 하늘', hex: '#FFE4EC' },
    { id: 'mint_aurora', name: '민트 오로라 하늘', hex: '#D9FFF2' },
    { id: 'violet_dream', name: '라벤더 꿈하늘', hex: '#E4DCFF' },
    { id: 'starry', name: '깊은 별바다 밤하늘', hex: '#283352' }
  ]
};

export const LUCA_ARBOR_LEVELS = [
  { level: 1, reqLuca: 0, title: 'Lv.1 새싹 루카 행성', areaLoadCap: 600, cliffMax: 2, unlocks: '중앙 광장 · 내 집 · 기본 텃밭 & 낚시 개방' },
  { level: 2, reqLuca: 120, title: 'Lv.2 산들바람 언덕', areaLoadCap: 900, cliffMax: 3, unlocks: 'Planet Maker 절벽 폭포 · 이웃 1호 정착 · 루카 땅 색상 변경' },
  { level: 3, reqLuca: 280, title: 'Lv.3 별모래 해안', areaLoadCap: 1250, cliffMax: 3, unlocks: '별바다 아일랜드 항해 · 표류별 증가 · 루카 물 색상 변경' },
  { level: 4, reqLuca: 500, title: 'Lv.4 오로라 테라스', areaLoadCap: 1650, cliffMax: 4, unlocks: '날씨·계절 자유 제어 · 이웃 2호 정착 · 복층 하우징 할인' },
  { level: 5, reqLuca: 800, title: 'Lv.5 만개한 루카 성운', areaLoadCap: 2400, cliffMax: 4, unlocks: '모든 루카 열매 하늘·물·땅 테마 개방 & 행성 인기 +50%' }
];

export const SEASONS = [
  { id: 'spring', label: '🌱 봄', foliageHex: '#74A892', sakuraHex: '#EBB4C4', particleHex: '#FFF5D6' },
  { id: 'summer', label: '☀️ 여름', foliageHex: '#689E8B', sakuraHex: '#9CC8B6', particleHex: '#E8FFF2' },
  { id: 'autumn', label: '🍁 가을', foliageHex: '#D8925A', sakuraHex: '#E6B46C', particleHex: '#FFE2B0' },
  { id: 'winter', label: '❄️ 겨울', foliageHex: '#B6D4DE', sakuraHex: '#E8F2FA', particleHex: '#FFFFFF' }
];

export const WEATHERS = [
  { id: 'clear', label: '🌤️ 맑음', desc: '따사로운 별햇살이 비추는 쾌청한 날씨' },
  { id: 'rain', label: '🌧️ 보슬비', desc: '행성의 모든 밭 작물에 자동으로 수분이 공급돼요!' },
  { id: 'meteor', label: '🌠 유성우', desc: '별똥별 광석과 표류별이 평소보다 3배 자주 떨어져요!' },
  { id: 'rainbow', label: '🌈 무지개 미스트', desc: '교배 희귀 작물 탄생 확률과 방문 인기가 상승해요!' }
];

export const PLANET_BUILDINGS = [
  { id: 'player_house', name: '프로방스 파스텔 빌라', fixed: false, size: [2, 2], load: 90, basePop: 135, baseInc: 120, upgradeCost: 420, upgradeMats: { wood: 4, cream_sand: 3, terracotta: 2 }, icon: './assets/ui/cut_bldg_provence_villa.png', desc: '내 집 · 실내 꾸미기' },
  { id: 'general_shop', name: '커트어웨이 베이커리 카페', fixed: false, size: [2, 2], load: 85, basePop: 128, baseInc: 132, upgradeCost: 390, upgradeMats: { wood: 3, terracotta: 3, herb_berry: 2 }, icon: './assets/ui/cut_bldg_cutaway_cafe.png', desc: '카페 · 배달 · 상점' },
  { id: 'omni_gallery', name: '어린왕자 별빛 박물관 홀', fixed: false, size: [2, 2], load: 110, basePop: 142, baseInc: 118, upgradeCost: 450, upgradeMats: { cream_sand: 4, mint_quartz: 2, gold_flake: 1 }, icon: './assets/ui/cut_bldg_little_prince_hall.png', desc: '만물 전시 · 도감' },
  { id: 'neighbor_house_1', name: '지중해 테라스 비스트로', fixed: false, size: [2, 2], load: 85, basePop: 125, baseInc: 125, upgradeCost: 360, upgradeMats: { wood: 3, cream_sand: 2, lavender: 2 }, unlockedByNeighbor: 'turtle_npc', icon: './assets/ui/cut_bldg_terrace_bistro.png', desc: '테라스 레스토랑' },
  { id: 'plaza_hq', name: '로얄 크라운 플라자 본관', fixed: true, size: [2, 2], load: 80, basePop: 150, baseInc: 140, upgradeCost: 480, upgradeMats: { cream_sand: 4, pink_rose: 2, gold_flake: 2 }, icon: './assets/ui/cut_royal_hotel.png', desc: '중앙 광장 랜드마크' },
  { id: 'neighbor_house_2', name: '푸들 장미 정원 하우스', fixed: false, size: [2, 2], load: 85, basePop: 118, baseInc: 112, upgradeCost: 350, upgradeMats: { wood: 3, pink_rose: 3, silk_ribbon: 1 }, unlockedByNeighbor: 'bunny_npc', icon: './assets/ui/cut_item_rose_arch.png', desc: '이웃 플라워 하우스' }
];

export const SPACE_STAGES = [
  { id: 1, code: 'small', name: '소형 · 베이커리 스튜디오', subtitle: '1층 원룸', cost: 0, reqMats: {}, width: 9, depth: 8, wallH: 3.6, hasLoft: false, popularityCapBonus: 15, previewImg: './assets/ui/cut_bldg_cutaway_cafe.png', desc: '9×8m 아늑한 스튜디오' },
  { id: 2, code: 'medium', name: '중형 · 테라스 다이닝 홀', subtitle: '확장형 거실', cost: 900, reqMats: { wood: 5, cream_sand: 4, terracotta: 3 }, width: 12.5, depth: 9.5, wallH: 3.8, hasLoft: false, popularityCapBonus: 35, previewImg: './assets/ui/cut_bldg_terrace_bistro.png', desc: '12.5×9.5m 중형 하우스' },
  { id: 3, code: 'large_loft', name: '대형 · 프로방스 복층 빌라', subtitle: '2층 다락 로프트', cost: 2100, reqMats: { wood: 8, cream_sand: 6, mint_quartz: 3, gold_flake: 2 }, width: 14.5, depth: 11, wallH: 6.9, hasLoft: true, loftY: 3.45, popularityCapBonus: 70, previewImg: './assets/ui/cut_bldg_provence_villa.png', desc: '14.5×11m 복층 빌라' }
];

export const ITEM_CATEGORIES = [
  { id: 'all', label: '전체', icon: '✨' },
  { id: 'signature', label: '메인 가구', icon: '🪑' },
  { id: 'clutter', label: '요리·소품', icon: '☕' },
  { id: 'wall_ceiling', label: '벽·블라인드·등', icon: '🪟' },
  { id: 'outdoor', label: '행성·정원', icon: '🌸' },
  { id: 'inspo', label: 'Inspo 제작', icon: '💡' }
];

export const FURNITURE_CATALOG = [
  {
    id: 'provence_villa_mini', name: '프로방스 파스텔 빌라', category: 'outdoor', mountType: 'outdoor', theme: 'forest', isHouseScale: true,
    popularityPct: 155, incomePct: 142, price: 560, materials: { wood: 5, cream_sand: 4, terracotta: 3, gold_flake: 1 }, load: 52, size: [2.5, 3.0, 2.2],
    icon: './assets/ui/cut_bldg_provence_villa.png',
    interactLabel: '프로방스 빌라 발코니 감상하기', interactType: 'sparkle'
  },
  {
    id: 'cutaway_cafe_mini', name: '커트어웨이 베이커리 카페', category: 'outdoor', mountType: 'outdoor', theme: 'tea', isHouseScale: true,
    popularityPct: 148, incomePct: 146, price: 540, materials: { wood: 4, terracotta: 3, mint_quartz: 2, herb_berry: 2 }, load: 48, size: [2.6, 2.5, 2.4], topSurfaceY: 0.85, hasLight: true,
    icon: './assets/ui/cut_bldg_cutaway_cafe.png',
    interactLabel: '갓 구운 크루아상 & 에스프레소 내리기', interactType: 'cook'
  },
  {
    id: 'little_prince_hall_mini', name: '어린왕자 별빛 홀', category: 'outdoor', mountType: 'outdoor', theme: 'cloud', isHouseScale: true,
    popularityPct: 152, incomePct: 136, price: 550, materials: { cream_sand: 4, mint_quartz: 3, star_ore: 2, gold_flake: 1 }, load: 50, size: [2.6, 3.1, 2.4], hasLight: true,
    icon: './assets/ui/cut_bldg_little_prince_hall.png',
    interactLabel: '별빛 황금 돔 홀에서 소원 빌기', interactType: 'sparkle'
  },
  {
    id: 'terrace_bistro_mini', name: '지중해 테라스 비스트로', category: 'outdoor', mountType: 'outdoor', theme: 'tea', isHouseScale: true,
    popularityPct: 140, incomePct: 138, price: 510, materials: { wood: 4, cream_sand: 3, silk_ribbon: 2, lavender: 2 }, load: 46, size: [2.5, 2.8, 2.5], hasLight: true,
    icon: './assets/ui/cut_bldg_terrace_bistro.png',
    interactLabel: '파라솔 야외 테라스석에 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'pastel_rose_arch', name: '파스텔 장미 덩굴 아치', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 96, incomePct: 84, price: 290, materials: { wood: 2, pink_rose: 3, clover: 2 }, load: 22, size: [1.35, 1.65, 0.86],
    icon: './assets/ui/cut_item_rose_arch.png',
    interactLabel: '장미 아치 꽃길 통과하기', interactType: 'sakura'
  },
  {
    id: 'royal_hotel_mini', name: '로얄 크라운 부티크', category: 'outdoor', mountType: 'outdoor', theme: 'cloud', isHouseScale: true,
    popularityPct: 145, incomePct: 135, price: 520, materials: { cream_sand: 4, pink_rose: 3, silk_ribbon: 2, gold_flake: 2 }, load: 50, size: [2.4, 3.2, 2.0],
    icon: './assets/ui/cut_royal_hotel.png',
    interactLabel: '로얄 크라운 부티크 감상하기', interactType: 'sparkle'
  },
  {
    id: 'floral_plaza_fountain', name: '플로럴 3단 광장 분수', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 118, incomePct: 96, price: 430, materials: { cream_sand: 3, dew_drop: 3, star_shell: 2 }, load: 40, size: [1.6, 1.5, 1.6],
    icon: './assets/ui/cut_fountain_plaza.png',
    interactLabel: '꽃분수 물방울에 소원 빌기', interactType: 'bath'
  },
  {
    id: 'pink_cafe_awning', name: '핑크 어닝 플라워 부스', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 92, incomePct: 88, price: 340, materials: { wood: 2, silk_ribbon: 2, pink_rose: 2 }, load: 32, size: [1.4, 1.5, 1.0], topSurfaceY: 0.62,
    icon: './assets/ui/cut_cafe_awning.png',
    interactLabel: '플라워 부스 향기로운 차 내리기', interactType: 'cook'
  },
  {
    id: 'bonsai_turtle_friend', name: '분재 신사 거북이', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 110, incomePct: 95, price: 380, materials: { cream_sand: 2, clover: 3, dew_drop: 2 }, load: 26, size: [1.05, 1.15, 1.05],
    icon: './assets/ui/cut_bonsai_turtle.png',
    interactLabel: '분재 거북이 신사에게 인사하기', interactType: 'pet'
  },
  {
    id: 'red_roadster_car', name: '클래식 레드 로드스터', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 125, incomePct: 110, price: 460, materials: { mint_quartz: 2, gold_flake: 2, silk_ribbon: 1 }, load: 36, size: [1.5, 0.98, 1.1],
    icon: './assets/ui/cut_sports_car.png',
    interactLabel: '클래식 오픈카 시트 앉아보기', interactType: 'sit'
  },
  {
    id: 'pastel_flower_planter', name: '파스텔 돌담 꽃화단', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 64, incomePct: 54, price: 180, materials: { terracotta: 2, clover: 2, pink_rose: 1 }, load: 16, size: [0.9, 0.82, 0.76],
    icon: './assets/ui/cut_flower_planter.png',
    interactLabel: '파스텔 꽃화단 향기 맡기', interactType: 'sakura'
  },
  {
    id: 'lavender_gold_lamp', name: '라벤더 골드 가로등', category: 'outdoor', mountType: 'outdoor', theme: 'cloud',
    popularityPct: 58, incomePct: 49, price: 195, materials: { lavender: 2, mint_quartz: 1, gold_flake: 1 }, load: 16, size: [0.64, 1.6, 0.64], hasLight: true,
    icon: './assets/ui/cut_street_lamp.png',
    interactLabel: '라벤더 가로등 불빛 켜기/끄기', interactType: 'toggle_light'
  },
  {
    id: 'boba_milk_tea_cup', name: '흑당 버블 밀크티', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 48, incomePct: 52, price: 95, materials: { herb_berry: 2, dew_drop: 1 }, load: 8, size: [0.36, 0.46, 0.36],
    icon: './assets/ui/cut_boba_drink.png',
    interactLabel: '달콤쫀득 흑당 버블티 마시기', interactType: 'tea'
  },
  {
    id: 'star_money_cannon', name: '별머니 캐논 파티건', category: 'clutter', mountType: 'clutter', theme: 'cloud',
    popularityPct: 98, incomePct: 128, price: 290, materials: { star_ore: 1, gold_flake: 1, silk_ribbon: 1 }, load: 14, size: [0.5, 0.56, 0.5],
    icon: './assets/ui/cut_money_cannon.png',
    interactLabel: '별머니 파티 축포 터뜨리기!', interactType: 'sparkle'
  },
  {
    id: 'pastel_cobble_tile', name: '파스텔 모자이크 돌길', category: 'outdoor', mountType: 'rug', theme: 'forest',
    popularityPct: 45, incomePct: 40, price: 120, materials: { cream_sand: 2, terracotta: 1 }, load: 10, size: [2.0, 0.05, 2.0],
    icon: './assets/ui/cut_terr_cobble_path.png', interactLabel: '산책하기', interactType: 'sparkle'
  },
  {
    id: 'garden_farm_bed', name: '원목 울타리 텃밭 화단', category: 'outdoor', mountType: 'outdoor', theme: 'forest', isFarmScale: true,
    popularityPct: 72, incomePct: 68, price: 210, materials: { wood: 3, terracotta: 2, dew_drop: 2, clover: 2 }, load: 18, size: [1.6, 0.85, 1.5],
    icon: './assets/ui/cut_terr_farm_plot.png', interactLabel: '작물 돌보기', interactType: 'sakura'
  },
  {
    id: 'forest_sofa', name: '파스텔 핑크 와플 소파', category: 'signature', mountType: 'floor', theme: 'forest',
    popularityPct: 104, incomePct: 86, price: 360, materials: { wood: 2, silk_ribbon: 3, pink_rose: 1 }, load: 36, size: [1.52, 0.96, 0.88], topSurfaceY: 0.42,
    icon: './assets/ui/cut_furn_pastel_sofa.png', interactLabel: '앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'cloud_bed', name: '별빛 민트 캐노피 침대', category: 'signature', mountType: 'floor', theme: 'cloud',
    popularityPct: 112, incomePct: 94, price: 410, materials: { wood: 3, silk_ribbon: 3, mint_quartz: 1, lavender: 2 }, load: 42, size: [1.76, 1.68, 1.84], topSurfaceY: 0.46,
    icon: './assets/ui/cut_furn_canopy_bed.png', interactLabel: '침대 휴식', interactType: 'sit'
  },
  {
    id: 'forest_table', name: '골드 티타임 테이블 세트', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 94, incomePct: 82, price: 320, materials: { wood: 3, cream_sand: 1, gold_flake: 1 }, load: 32, size: [1.52, 0.68, 0.96], topSurfaceY: 0.66,
    icon: './assets/ui/cut_furn_cafe_table_set.png', interactLabel: '티타임 앉기', interactType: 'sit'
  },
  {
    id: 'forest_rack', name: '원목 스터디 데스크 세트', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 88, incomePct: 78, price: 290, materials: { wood: 3, mint_quartz: 1, clover: 2 }, load: 28, size: [1.32, 0.92, 0.92], topSurfaceY: 0.62, hasLight: true,
    icon: './assets/ui/cut_furn_wood_desk.png', interactLabel: '책상 조명 토글', interactType: 'toggle_light'
  },
  {
    id: 'wood_bookshelf', name: '아치 원목 테디 진열장', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 84, incomePct: 72, price: 260, materials: { wood: 3, silk_ribbon: 1, herb_berry: 2 }, load: 28, size: [1.2, 1.56, 0.48], topSurfaceY: 1.56,
    icon: './assets/ui/cut_furn_bookshelf_display.png', interactLabel: '진열장 보기', interactType: 'sparkle'
  },
  {
    id: 'moss_rug', name: '핑크 브레이드 러그 & 램프', category: 'signature', mountType: 'rug', theme: 'cloud',
    popularityPct: 68, incomePct: 58, price: 190, materials: { silk_ribbon: 2, lavender: 2 }, load: 16, size: [1.92, 1.08, 1.76], hasLight: true,
    icon: './assets/ui/cut_furn_rug_floor_lamp.png', interactLabel: '플로어 램프 토글', interactType: 'toggle_light'
  },
  {
    id: 'fantasy_bath', name: '숲속 판타지 욕조', category: 'signature', mountType: 'floor', theme: 'forest',
    popularityPct: 102, incomePct: 98, price: 420, materials: { cream_sand: 3, dew_drop: 3, star_shell: 2, gold_flake: 1 }, load: 45, size: [1.76, 1.48, 1.32],
    icon: './assets/ui/cut_item_bath.png', interactLabel: '거품목욕', interactType: 'bath'
  },
  {
    id: 'espresso_counter', name: '우드 베이커리 키친바', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 78, incomePct: 74, price: 310, materials: { wood: 3, terracotta: 2, herb_berry: 2 }, load: 34, size: [1.52, 0.82, 0.68], topSurfaceY: 0.82,
    icon: './assets/furniture/furn_lp_espresso_bar.png', interactLabel: '요리 조리', interactType: 'cook'
  },
  // 요리·소품 클러터
  {
    id: 'clutter_latte_tray', name: '햇살 라떼 & 다육 트레이', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 38, incomePct: 34, price: 90, materials: { clover: 1, dew_drop: 1, terracotta: 1 }, load: 10, size: [0.42, 0.26, 0.36],
    icon: './assets/ui/cut_item_latte.png', interactLabel: '따뜻한 라떼 마시기', interactType: 'tea'
  },
  {
    id: 'clutter_bread_basket', name: '교배 과일·크루아상 바구니', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 44, incomePct: 42, price: 105, materials: { herb_berry: 2, wood: 1 }, load: 10, size: [0.4, 0.28, 0.34],
    icon: './assets/ui/cut_item_basket.png', fallbackIcon: './assets/ui/cut_item_table.png', interactLabel: '달콤한 과일 향기 맡기', interactType: 'tea'
  },
  {
    id: 'clutter_cloud_lamp', name: '구름 별빛 무드등', category: 'clutter', mountType: 'clutter', theme: 'cloud',
    popularityPct: 44, incomePct: 31, price: 105, materials: { mint_quartz: 1, dew_drop: 2 }, load: 12, size: [0.34, 0.38, 0.3], hasLight: true,
    icon: './assets/furniture/furn_lamp_stool.png', interactLabel: '구름 무드등 조명 켜기/끄기', interactType: 'toggle_light'
  },
  {
    id: 'clutter_herb_pot', name: '테라코타 몬스테라 화분', category: 'clutter', mountType: 'clutter', theme: 'forest',
    popularityPct: 32, incomePct: 28, price: 75, materials: { terracotta: 1, clover: 2 }, load: 8, size: [0.36, 0.5, 0.36],
    icon: './assets/ui/cut_item_latte.png', interactLabel: '반려식물 잎사귀 돌보기', interactType: 'sparkle'
  },
  {
    id: 'clutter_kitty_cushion', name: '낮잠 아기고양이 바구니', category: 'clutter', mountType: 'clutter', theme: 'forest',
    popularityPct: 49, incomePct: 41, price: 125, materials: { silk_ribbon: 2, lavender: 1 }, load: 12, size: [0.44, 0.28, 0.4],
    icon: './assets/ui/cut_item_kitty.png', interactLabel: '아기고양이 쓰다듬기', interactType: 'pet'
  },
  // 벽 · 블라인드 · 천장 조명
  {
    id: 'wall_wood_blind', name: '햇살 원목 블라인드 창문', category: 'wall_ceiling', mountType: 'wall', theme: 'tea',
    popularityPct: 60, incomePct: 48, price: 165, materials: { wood: 2, silk_ribbon: 1 }, load: 16, size: [1.18, 1.02, 0.14],
    icon: './assets/ui/cut_inspo_card.png', fallbackIcon: './assets/ui/cut_item_frame.png',
    interactLabel: '원목 블라인드 열기/닫기 토글', interactType: 'toggle_blind'
  },
  {
    id: 'wall_forest_frame', name: '숲속 수채화 원목 액자', category: 'wall_ceiling', mountType: 'wall', theme: 'forest',
    popularityPct: 46, incomePct: 38, price: 145, materials: { wood: 1, clover: 2, lavender: 1 }, load: 12, size: [1.02, 0.76, 0.1],
    icon: './assets/ui/cut_item_frame.png', interactLabel: '풍경화 감상하기', interactType: 'sparkle'
  },
  {
    id: 'wall_vine_mirror', name: '덩굴 아치 황금 거울', category: 'wall_ceiling', mountType: 'wall', theme: 'cloud',
    popularityPct: 54, incomePct: 45, price: 175, materials: { mint_quartz: 1, gold_flake: 1, clover: 1 }, load: 14, size: [0.78, 1.08, 0.12],
    icon: './assets/ui/cut_item_mirror.png', interactLabel: '거울 보며 외형 스타일링 바꾸기', interactType: 'wardrobe'
  },
  {
    id: 'ceiling_cloud_chandelier', name: '반딧불 구름 샹들리에', category: 'wall_ceiling', mountType: 'ceiling', theme: 'cloud',
    popularityPct: 82, incomePct: 71, price: 295, materials: { star_ore: 1, gold_flake: 1, dew_drop: 2 }, load: 24, size: [1.05, 0.78, 1.05], hasLight: true,
    icon: './assets/ui/cut_item_cloudlamp.png', interactLabel: '구름 샹들리에 불빛 켜기/끄기', interactType: 'toggle_light'
  },
  // 야외 · 행성 정원
  {
    id: 'outdoor_sakura_tree', name: '만개한 봄날 벚꽃나무', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 112, incomePct: 92, price: 450, materials: { wood: 3, pink_rose: 3, dew_drop: 2 }, load: 40, size: [1.75, 2.25, 1.75],
    icon: './assets/ui/cut_item_sakura.png', interactLabel: '벚꽃 꽃비 맞으며 소원 빌기', interactType: 'sakura'
  },
  {
    id: 'outdoor_duck_pond', name: '동동 오리 연못 데크', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 88, incomePct: 81, price: 340, materials: { wood: 2, dew_drop: 3, star_shell: 2 }, load: 36, size: [1.68, 0.34, 1.38],
    icon: './assets/ui/cut_item_sakura.png', interactLabel: '오리 연못가에서 물장구치기', interactType: 'bath'
  },
  {
    id: 'outdoor_picnic_set', name: '체크 피크닉 매트 세트', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 68, incomePct: 64, price: 220, materials: { silk_ribbon: 2, herb_berry: 2, clover: 1 }, load: 26, size: [1.5, 0.32, 1.26], topSurfaceY: 0.09,
    icon: './assets/ui/cut_item_picnic.png', interactLabel: '피크닉 매트에 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'outdoor_cloud_lantern', name: '구름나무 정원 가로등', category: 'outdoor', mountType: 'outdoor', theme: 'cloud',
    popularityPct: 64, incomePct: 59, price: 210, materials: { wood: 2, mint_quartz: 1, dew_drop: 2 }, load: 20, size: [0.76, 1.55, 0.76], hasLight: true,
    icon: './assets/ui/cut_item_cloudlamp.png', interactLabel: '정원 가로등 켜기/끄기', interactType: 'toggle_light'
  },
  // Inspo Card 제작 해금 특별 가구
  {
    id: 'inspo_star_fountain', name: '루카 별빛 분수대', category: 'inspo', mountType: 'outdoor', theme: 'cloud',
    requiresInspo: 'card_star_fountain', popularityPct: 138, incomePct: 120, price: 280, materials: { star_ore: 2, star_shell: 2, dew_drop: 3 }, load: 48, size: [1.72, 1.52, 1.72], hasLight: true,
    icon: './assets/ui/cut_item_meteor.png', fallbackIcon: './assets/ui/cut_item_bath.png',
    interactLabel: '루카 별빛 분수에 소원 동전 던지기', interactType: 'bath'
  },
  {
    id: 'inspo_meteor_lamp', name: '별똥별 크리스탈 스탠드', category: 'inspo', mountType: 'clutter', theme: 'cloud',
    requiresInspo: 'card_meteor_lamp', popularityPct: 76, incomePct: 69, price: 150, materials: { star_ore: 1, mint_quartz: 1, gold_flake: 1 }, load: 14, size: [0.42, 0.54, 0.42], hasLight: true,
    icon: './assets/ui/cut_item_meteor.png', fallbackIcon: './assets/furniture/furn_lamp_stool.png',
    interactLabel: '별똥별 크리스탈 조명 토글', interactType: 'toggle_light'
  },
  {
    id: 'inspo_udon_feast', name: '우동호텔 특선 만찬상', category: 'inspo', mountType: 'clutter', theme: 'tea',
    requiresInspo: 'card_udon_feast', popularityPct: 84, incomePct: 92, price: 160, materials: { terracotta: 2, herb_berry: 2, silk_ribbon: 1 }, load: 14, size: [0.52, 0.3, 0.44],
    icon: './assets/ui/cut_item_stardash.png', fallbackIcon: './assets/ui/cut_item_table.png',
    interactLabel: '특선 우동 만찬 시식하기', interactType: 'tea'
  }
];

export const INSPO_CARDS = [
  {
    id: 'card_meteor_lamp',
    name: '💡 Inspo: 별똥별 크리스탈 스탠드',
    unlockHint: '채광·표류별 수거',
    unlockedDefault: true,
    materials: { star_ore: 2, mint_quartz: 1, wood: 2 },
    unlocksFurnitureId: 'inspo_meteor_lamp',
    lucaReward: 30
  },
  {
    id: 'card_star_fountain',
    name: '💡 Inspo: 루카 별빛 분수대',
    unlockHint: '표류별·별바다 항해',
    unlockedDefault: false,
    materials: { star_ore: 2, drift_star: 1, star_shell: 2, cream_sand: 3 },
    unlocksFurnitureId: 'inspo_star_fountain',
    lucaReward: 55
  },
  {
    id: 'card_udon_feast',
    name: '💡 Inspo: 우동호텔 특선 만찬 소품',
    unlockHint: '요리 1회 완성',
    unlockedDefault: false,
    materials: { terracotta: 2, herb_berry: 2, silk_ribbon: 1 },
    unlocksFurnitureId: 'inspo_udon_feast',
    lucaReward: 40
  }
];

export const CROPS_CATALOG = [
  { id: 'honey_carrot', name: '꿀당근', seedCost: 22, baseSell: 85, color: '#FF8C42', growSec: 12, hybridWith: 'star_berry', hybridResult: 'rainbow_berry' },
  { id: 'star_berry', name: '별빛딸기', seedCost: 30, baseSell: 95, color: '#FF6F91', growSec: 16, hybridWith: 'cloud_wheat', hybridResult: 'rainbow_berry' },
  { id: 'cloud_wheat', name: '구름밀', seedCost: 25, baseSell: 80, color: '#F7E396', growSec: 14, hybridWith: 'star_berry', hybridResult: 'rainbow_berry' },
  { id: 'honey_pumpkin', name: '허니호박', seedCost: 40, baseSell: 125, color: '#FFA94D', growSec: 20, hybridWith: 'star_berry', hybridResult: 'golden_luca_pumpkin' },
  // 교배 희귀종
  { id: 'rainbow_berry', name: '🌈 무지개 별딸기 (교배종)', seedCost: 90, baseSell: 260, color: '#C792FF', growSec: 22, isHybrid: true },
  { id: 'golden_luca_pumpkin', name: '✨ 황금 루카호박 (교배종)', seedCost: 110, baseSell: 320, color: '#FFE055', growSec: 24, isHybrid: true }
];

export const DISH_RECIPES = [
  { id: 'dish_cream_udon', name: '🍲 구름 크림 우동', ingredients: { cloud_wheat: 1 }, sellCoins: 190, lucaGain: 25, popBonus: 8 },
  { id: 'dish_carrot_stew', name: '🥕 허니 당근 포타주', ingredients: { honey_carrot: 1 }, sellCoins: 210, lucaGain: 28, popBonus: 10 },
  { id: 'dish_berry_tart', name: '🥧 별딸기 포레스트 타르트', ingredients: { star_berry: 1, cloud_wheat: 1 }, sellCoins: 310, lucaGain: 40, popBonus: 14 },
  { id: 'dish_golden_soup', name: '🎃 허니 호박 스튜', ingredients: { honey_pumpkin: 1 }, sellCoins: 240, lucaGain: 30, popBonus: 10 },
  { id: 'dish_starsea_parfait', name: '🍧 무지개 은하 파르페', ingredients: { rainbow_berry: 1 }, sellCoins: 520, lucaGain: 65, popBonus: 24 }
];

export const OMNI_GALLERY_CATALOG = [
  // 농작물
  { id: 'honey_carrot', group: '농작물', name: '꿀당근', emoji: '🥕' },
  { id: 'star_berry', group: '농작물', name: '별빛딸기', emoji: '🍓' },
  { id: 'cloud_wheat', group: '농작물', name: '구름밀', emoji: '🌾' },
  { id: 'honey_pumpkin', group: '농작물', name: '허니호박', emoji: '🎃' },
  { id: 'rainbow_berry', group: '농작물', name: '무지개 별딸기', emoji: '🌈' },
  { id: 'golden_luca_pumpkin', group: '농작물', name: '황금 루카호박', emoji: '✨' },
  // 물고기 · 해변 어류
  { id: 'fish_cloud_carp', group: '물고기', name: '구름붕어', emoji: '🐟' },
  { id: 'fish_star_koi', group: '물고기', name: '별빛비단잉어', emoji: '🐠' },
  { id: 'fish_udon_puffer', group: '물고기', name: '통통 우동복어', emoji: '🐡' },
  { id: 'fish_coral_clown', group: '물고기', name: '산호 흰동가리', emoji: '🐠' },
  { id: 'shell_pearl_clam', group: '물고기', name: '진주 별빛조개', emoji: '🐚' },
  // 곤충
  { id: 'bug_sakura_moth', group: '곤충', name: '사쿠라 나비', emoji: '🦋' },
  { id: 'bug_luca_firefly', group: '곤충', name: '루카 반딧불이', emoji: '✨' },
  { id: 'bug_honey_beetle', group: '곤충', name: '허니 사슴벌레', emoji: '🪲' },
  // 별광석·표류별·3대 희귀 광물
  { id: 'star_ore', group: '별바다 광물', name: '별똥별 크리스탈 광석', emoji: '💎' },
  { id: 'star_crystal', group: '별바다 광물', name: '별빛 수정', emoji: '🔮' },
  { id: 'moonstone', group: '별바다 광물', name: '문스톤 원석', emoji: '🌙' },
  { id: 'sun_amber', group: '별바다 광물', name: '태양 호박석', emoji: '☀️' },
  { id: 'drift_star', group: '별바다 광물', name: '표류별 유리병', emoji: '🍾' },
  // 요리
  { id: 'dish_cream_udon', group: '요리', name: '구름 크림 우동', emoji: '🍲' },
  { id: 'dish_carrot_stew', group: '요리', name: '허니 당근 포타주', emoji: '🥕' },
  { id: 'dish_berry_tart', group: '요리', name: '별딸기 포레스트 타르트', emoji: '🥧' },
  { id: 'dish_golden_soup', group: '요리', name: '허니 호박 스튜', emoji: '🎃' }
];

export const NEIGHBORS_DATA = [
  {
    id: 'turtle_npc', name: '분재 거북이 회장님', role: '거목 멘토', favItem: 'dish_cream_udon',
    img: './assets/ui/cut_char_turtle_tycoon.png', species: 'turtle', color: 'sage',
    houseBuildingId: 'neighbor_house_1', inviteCost: 240, inviteMats: { wood: 3, cream_sand: 2, clover: 2 }, greet: '빌라와 카페 배치가 아주 훌륭하구먼!'
  },
  {
    id: 'poodle_npc', name: '푸들 가이드 코코', role: '투어 매니저', favItem: 'star_berry',
    img: './assets/ui/cut_char_poodle_guide.png', species: 'poodle', color: 'peach',
    houseBuildingId: null, greet: '건물 강화로 인기와 수입을 높여보세요!'
  },
  {
    id: 'bunny_npc', name: '라이벌 토끼 루루', role: '부티크 라이벌', favItem: 'star_ore',
    img: './assets/ui/cut_char_bunny_rival.png', species: 'bunny', color: 'lavender',
    houseBuildingId: 'neighbor_house_2', inviteCost: 260, inviteMats: { wood: 3, pink_rose: 2, silk_ribbon: 1 }, greet: '내 별빛 트로피보다 멋진 타운을 만들어 봐!'
  }
];

export const STARSEA_ISLANDS = [
  {
    id: 'crystal_atoll', name: '🏝️ 수정 별모래 아일랜드', costFuel: 80,
    desc: '별광석 · 민트쿼츠 · 별빛조개 · 표류별병',
    rewards: { star_ore: 2, mint_quartz: 2, star_shell: 2, drift_star: 1 }, lucaGain: 45, unlockInspo: 'card_star_fountain'
  },
  {
    id: 'orchard_isle', name: '🍑 꿀구름 과수원 섬', costFuel: 110,
    desc: '핑크장미 · 별라벤더 · 허브열매 · 원목가지',
    rewards: { pink_rose: 3, lavender: 3, herb_berry: 3, wood: 3 }, lucaGain: 55
  },
  {
    id: 'aurora_reef', name: '🌌 오로라 산호초 섬', costFuel: 150,
    desc: '골드조각 · 패브릭리본 · 별광석 · 이슬방울',
    rewards: { gold_flake: 2, silk_ribbon: 2, star_ore: 2, dew_drop: 3 }, lucaGain: 85
  }
];

export const SYNERGY_SETS = [
  { id: 'udon_forest', name: '🌿 우동 포레스트 세트', requiredTheme: 'forest', minCount: 3, bonusPop: 35, bonusInc: 30 },
  { id: 'sunny_bakery', name: '☕ 햇살 베이커리 세트', requiredTheme: 'tea', minCount: 3, bonusPop: 28, bonusInc: 32 },
  { id: 'dreamy_cloud', name: '☁️ 별빛 구름 세트', requiredTheme: 'cloud', minCount: 3, bonusPop: 32, bonusInc: 28 }
];

export const CURATED_BLUEPRINTS = [
  {
    id: 'preset_udon_signature',
    name: '🏡 베이커리 & 파스텔 풀세트',
    badge: '실내',
    scope: 'indoor',
    previewImg: './assets/ui/cut_bldg_cutaway_cafe.png',
    desc: '판타지 욕조 · 티테이블 · 와플소파 · 키친바 · 샹들리에',
    items: [
      { catalogId: 'moss_rug', pos: [-2.1, 0.01, -1.6], rotY: 0 },
      { catalogId: 'forest_sofa', pos: [-2.1, 0, -2.0], rotY: 0 },
      { catalogId: 'fantasy_bath', pos: [2.25, 0, -2.05], rotY: -0.35 },
      { catalogId: 'forest_table', pos: [1.85, 0, 1.2], rotY: 0 },
      { catalogId: 'clutter_latte_tray', pos: [1.85, 0.82, 1.2], rotY: 0.25 },
      { catalogId: 'espresso_counter', pos: [-2.4, 0, 1.55], rotY: 1.57 },
      { catalogId: 'wall_wood_blind', pos: [0, 2.0, -3.84], rotY: 0 },
      { catalogId: 'wall_vine_mirror', pos: [2.4, 1.95, -3.84], rotY: 0 },
      { catalogId: 'ceiling_cloud_chandelier', pos: [0, 3.55, -0.4], rotY: 0 }
    ]
  },
  {
    id: 'preset_planet_plaza',
    name: '🌸 프로방스 장미 아치 & 테라스 세트',
    badge: '야외',
    scope: 'planet',
    previewImg: './assets/ui/cut_bldg_provence_villa.png',
    desc: '장미 아치 · 오리 연못 · 보바 밀크티 · 별머니 캐논',
    items: [
      { catalogId: 'pastel_rose_arch', pos: [0.0, 0.13, 3.55], rotY: 0 },
      { catalogId: 'outdoor_duck_pond', pos: [2.6, 0.13, 8.8], rotY: -0.2 },
      { catalogId: 'boba_milk_tea_cup', pos: [-4.45, 0.14, 2.35], rotY: 0.15 },
      { catalogId: 'star_money_cannon', pos: [3.6, 0.13, 4.5], rotY: -0.45 }
    ]
  }
];

export const AVATAR_SPECIES = [
  { id: 'landlord', name: '별숲 건물주', earStyle: 'human', bodyTint: '#FFE1C9', img: './assets/ui/cut_char_landlord.png' },
  { id: 'poodle', name: '푸들 가이드', earStyle: 'fluffy', bodyTint: '#FFF9F2', img: './assets/ui/cut_char_poodle_guide.png' },
  { id: 'turtle', name: '분재 거북이', earStyle: 'round', bodyTint: '#9EC476', img: './assets/ui/cut_char_turtle_tycoon.png' },
  { id: 'bunny', name: '라이벌 토끼', earStyle: 'bunny', bodyTint: '#FCE9D8', img: './assets/ui/cut_char_bunny_rival.png' },
  { id: 'otter', name: '보바 수달', earStyle: 'round', bodyTint: '#D8A47F', img: './assets/ui/cut_char_otter.png' },
  { id: 'alpaca', name: '구름 알파카', earStyle: 'alpaca', bodyTint: '#F7EEFF', img: './assets/ui/cut_char_alpaca.png' }
];

export const AVATAR_HAIRS = [
  { id: 'bob', name: '포근 보브컷' },
  { id: 'twintail', name: '별빛 트윈테일' },
  { id: 'fluffy_wave', name: '몽글 구름펌' },
  { id: 'sprout_short', name: '새싹 쇼트컷' }
];

export const AVATAR_EYES = [
  { id: 'starry', name: '초롱 별동자', pupilHex: '#4E3629', highlight: true },
  { id: 'emerald', name: '루카 에메랄드', pupilHex: '#2E8B57', highlight: true },
  { id: 'amber', name: '허니 앰버', pupilHex: '#B86B1B', highlight: true },
  { id: 'violet', name: '은하 바이올렛', pupilHex: '#6B4EC7', highlight: true }
];

export const AVATAR_OUTFITS = [
  { id: 'apron', name: '우동호텔 앞치마' },
  { id: 'cardigan', name: '크림 꽈배기 가디건' },
  { id: 'overalls', name: '별숲 멜빵바지' },
  { id: 'cape', name: '항해사 리본 케이프' }
];

export const AVATAR_HATS = [
  { id: 'sprout', name: '새싹 베레모' },
  { id: 'bonnet', name: '밀짚 보닛' },
  { id: 'cloud_pin', name: '구름 머리핀' },
  { id: 'flower_crown', name: '봄꽃 화관' },
  { id: 'none', name: '착용 안 함' }
];

export const AVATAR_COLORS = [
  { id: 'sage', name: '말차 세이지', hex: '#95C66B', accent: '#FFF6D6' },
  { id: 'butter', name: '허니 버터', hex: '#FFD86B', accent: '#FFFDF7' },
  { id: 'peach', name: '피치 코랄', hex: '#FF9E8A', accent: '#FFF5EE' },
  { id: 'lavender', name: '밀크 라벤더', hex: '#BFA8F9', accent: '#FFF9FE' },
  { id: 'sky', name: '소다 스카이', hex: '#8ED2F6', accent: '#F7FCFF' },
  { id: 'cocoa', name: '시나몬 우드', hex: '#B9835A', accent: '#FFF4E4' },
  { id: 'strawberry', name: '딸기우유 핑크', hex: '#FF8FB8', accent: '#FFF0F5' },
  { id: 'mint_cream', name: '민트 크림', hex: '#6FE0BE', accent: '#F0FFF9' },
  { id: 'rose_gold', name: '로즈 골드', hex: '#F3B47C', accent: '#FFF6EC' },
  { id: 'midnight_star', name: '별밤 네이비', hex: '#586BA4', accent: '#FFE680' }
];

// ==================== STEP 6: 『쁘띠 플래닛』 풀 3D 정면 드레스업 & 투톤 염색 스튜디오 카탈로그 ====================
export const DRESSUP_CATEGORIES = [
  { id: 'hair', icon: '💇', label: '헤어스타일', camPreset: 'face' },
  { id: 'face', icon: '👁️', label: '얼굴/렌즈', camPreset: 'face' },
  { id: 'dress', icon: '👗', label: '원피스/한벌', camPreset: 'body' },
  { id: 'top', icon: '👚', label: '상의', camPreset: 'upper' },
  { id: 'bottom', icon: '👖', label: '하의', camPreset: 'lower' },
  { id: 'socks', icon: '🧦', label: '양말/레깅스', camPreset: 'feet' },
  { id: 'shoes', icon: '👟', label: '신발', camPreset: 'feet' },
  { id: 'acc', icon: '👒', label: '모자/가방/장식', camPreset: 'full' }
];

export const DRESSUP_PARTS = {
  hair: [
    { id: 'fluffy_bob', name: '몽글 세이지 보브', badge: 'NEW', baseC1: '#6E4C3B', baseC2: '#F3C98B' },
    { id: 'star_twintail', name: '별빛 롱 트윈테일', badge: 'HOT', baseC1: '#5C435E', baseC2: '#FF9EC4' },
    { id: 'cloud_wave', name: '구름 웨이브 롱', badge: '', baseC1: '#7B5B46', baseC2: '#FFE29A' },
    { id: 'leaf_pixie', name: '새싹 요정 쇼트', badge: '', baseC1: '#5A7D6C', baseC2: '#BCEAD5' },
    { id: 'braid_crown', name: '밀크티 왕관 땋음머리', badge: '', baseC1: '#9C7354', baseC2: '#FFF0D4' },
    { id: 'ponytail_ribbon', name: '하이 포니테일', badge: '', baseC1: '#4C3D54', baseC2: '#9EC9FF' }
  ],
  face: [
    { id: 'starry_lens', name: '초롱 별빛 렌즈', eyeShape: 'round', sparkle: 'star', baseC1: '#4A6FA5', baseC2: '#9EE8FF' },
    { id: 'emerald_forest', name: '세이지 에메랄드 렌즈', eyeShape: 'round', sparkle: 'dew', baseC1: '#2E6F5E', baseC2: '#A8F0D4' },
    { id: 'honey_amber', name: '태양 허니 앰버 렌즈', eyeShape: 'smile', sparkle: 'star', baseC1: '#8C5220', baseC2: '#FFE07D' },
    { id: 'berry_heart', name: '베리 로즈 하트 렌즈', eyeShape: 'round', sparkle: 'heart', baseC1: '#9E3D64', baseC2: '#FFB5D0' },
    { id: 'moon_violet', name: '문스톤 오로라 렌즈', eyeShape: 'cat', sparkle: 'moon', baseC1: '#52459E', baseC2: '#C8B6FF' },
    { id: 'cocoa_gentle', name: '밀크코코아 순둥 렌즈', eyeShape: 'droopy', sparkle: 'dew', baseC1: '#4E3629', baseC2: '#D7A98C' }
  ],
  dress: [
    { id: 'none', name: '상·하의 분리 착용', isNone: true, baseC1: '#E5DDD2', baseC2: '#FFFFFF' },
    { id: 'apron_onepiece', name: '우동 포레스트 에이프런 원피스', baseC1: '#74A892', baseC2: '#FFF6E6' },
    { id: 'sailor_dress', name: '별바다 세일러 마린 원피스', baseC1: '#5E82B8', baseC2: '#FFFDF8' },
    { id: 'overall_jumper', name: '파머스 데님 멜빵 점퍼', baseC1: '#6E92B8', baseC2: '#FFE39E' },
    { id: 'ribbon_ballgown', name: '로즈 벨벳 벌룬 드레스', baseC1: '#E68BA6', baseC2: '#FFF0F5' },
    { id: 'atelier_coatdress', name: '밀크티 케이프 코트원피스', baseC1: '#C9A886', baseC2: '#FFF8EC' }
  ],
  top: [
    { id: 'knit_cardigan', name: '크림 꽈배기 가디건', baseC1: '#74A892', baseC2: '#FFF4DE' },
    { id: 'puff_blouse', name: '구름 퍼프소매 블라우스', baseC1: '#FFF8EE', baseC2: '#F6B8C8' },
    { id: 'hoodie_crop', name: '별숲 포근 후드집업', baseC1: '#8CAEE0', baseC2: '#FFFDF8' },
    { id: 'sailor_collar', name: '민트 세일러 카라 니트', baseC1: '#FFFDF8', baseC2: '#6CA896' },
    { id: 'vest_shirt', name: '아가일 니트 베스트 셔츠', baseC1: '#B88C68', baseC2: '#FFF6E8' },
    { id: 'star_capelet', name: '별빛 리본 숄 케이프', baseC1: '#9E8BE8', baseC2: '#FFE89E' }
  ],
  bottom: [
    { id: 'pleated_skirt', name: '체크 플리츠 미니스커트', baseC1: '#5E786D', baseC2: '#DFCBB2' },
    { id: 'pumpkin_shorts', name: '몽글 호박 벌룬 팬츠', baseC1: '#D9C0A3', baseC2: '#FFF7E8' },
    { id: 'wide_cargo', name: '정원사 롤업 와이드팬츠', baseC1: '#6D859E', baseC2: '#DCE8F5' },
    { id: ' tulle_skirt', idClean: 'tulle_skirt', name: '별가루 샤스커트', baseC1: '#F2B8CC', baseC2: '#FFF8FC' },
    { id: 'denim_mini', name: '스티치 데님 스커트', baseC1: '#5E82AD', baseC2: '#BCE0FF' },
    { id: 'linen_slacks', name: '밀크티 린넨 반바지', baseC1: '#BFA388', baseC2: '#F7EDE2' }
  ],
  socks: [
    { id: 'knee_stripe', name: '투톤 스트라이프 니삭스', baseC1: '#FFFDF8', baseC2: '#74A892' },
    { id: 'frill_ankle', name: '레이스 프릴 발목양말', baseC1: '#FFF8F2', baseC2: '#F5ACC0' },
    { id: 'cozy_leggings', name: '포근 골지 레깅스', baseC1: '#524B5C', baseC2: '#8B7EA0' },
    { id: 'star_tights', name: '별빛 시스루 타이즈', baseC1: '#3D4866', baseC2: '#9BB8FF' },
    { id: 'loose_warmers', name: '루즈핏 레그워머', baseC1: '#EADBC8', baseC2: '#FFFDF9' },
    { id: 'bare_legs', name: '맨다리 (미착용)', isNone: true, baseC1: '#FFE2CC', baseC2: '#FFE2CC' }
  ],
  shoes: [
    { id: 'mary_jane', name: '클래식 버클 메리제인', baseC1: '#6E4534', baseC2: '#F5D492' },
    { id: 'lace_boots', name: '탐험가 레이스업 워커부츠', baseC1: '#8A5D3E', baseC2: '#FFF3DF' },
    { id: 'chunky_sneakers', name: '파스텔 청키 스니커즈', baseC1: '#FFFDF8', baseC2: '#74A892' },
    { id: 'ribbon_flats', name: '발레코어 리본 플랫슈즈', baseC1: '#F29CB4', baseC2: '#FFF5F8' },
    { id: 'rain_boots', name: '보슬비 개구리 레인부츠', baseC1: '#F2C95A', baseC2: '#FFF9E2' },
    { id: 'penny_loafers', name: '골드체인 페니 로퍼', baseC1: '#3C3238', baseC2: '#F0C35A' }
  ],
  acc: [
    { id: 'sprout_beret', name: '새싹 화가 베레모', slot: 'hat', baseC1: '#74A892', baseC2: '#FFF3C4' },
    { id: 'straw_bonnet', name: '리본 밀짚 햇보닛', slot: 'hat', baseC1: '#E8CFA6', baseC2: '#F29BB2' },
    { id: 'flower_crown', name: '세이지 들꽃 화관', slot: 'hat', baseC1: '#88C29E', baseC2: '#FFB2C8' },
    { id: 'star_backpack', name: '별똥별 가죽 미니백팩', slot: 'bag', baseC1: '#B57B50', baseC2: '#FFE074' },
    { id: 'fairy_wings', name: '프리즘 나비 요정날개', slot: 'back', baseC1: '#A8E6FF', baseC2: '#F8B8FF' },
    { id: 'none', name: '장식 미착용', isNone: true, slot: 'none', baseC1: '#CCCCCC', baseC2: '#EEEEEE' }
  ]
};
// 오타 방지 id 보정
DRESSUP_PARTS.bottom[3].id = 'tulle_skirt';

export const DRESSUP_PALETTE = [
  { id: 'sage_mint', name: '세이지 민트', hex: '#74A892' },
  { id: 'deep_teal', name: '포레스트 딥틸', hex: '#385A52' },
  { id: 'milktea_beige', name: '밀크티 베이지', hex: '#D6BEA2' },
  { id: 'warm_cream', name: '바닐라 크림', hex: '#FFF7E8' },
  { id: 'cinnamon_cocoa', name: '시나몬 코코아', hex: '#7A503B' },
  { id: 'espresso_dark', name: '다크 에스프레소', hex: '#3B2B28' },
  { id: 'honey_butter', name: '허니 버터골드', hex: '#F6CF6E' },
  { id: 'peach_coral', name: '피치 코랄', hex: '#F49D8A' },
  { id: 'berry_pink', name: '딸기우유 핑크', hex: '#F299B8' },
  { id: 'rose_burgundy', name: '로즈 버건디', hex: '#9E425E' },
  { id: 'misty_sky', name: '미스티 스카이', hex: '#8EC5F0' },
  { id: 'navy_marine', name: '별밤 네이비', hex: '#3E517A' },
  { id: 'moon_lavender', name: '문스톤 라벤더', hex: '#B39EF2' },
  { id: 'aurora_mint', name: '오로라 아쿠아', hex: '#7CE8D4' },
  { id: 'pure_snow', name: '퓨어 화이트', hex: '#FFFFFF' },
  { id: 'charcoal_ink', name: '차콜 잉크', hex: '#2B2E38' }
];

// ==================== STEP 3: 퀘스트 해금형 원형 도구 링 (Radial Tool Wheel) ====================
export const RADIAL_TOOLS = [
  { id: 'hand', name: '맨손', sub: '나뭇가지 줍기·수확', icon: '✋', key: '1', accent: '#FFCE54', unlockQuestId: null, unlockHint: '기본 보유' },
  { id: 'axe', name: '3D 도끼', sub: '나무 벌목·통나무', icon: '🪓', key: '2', accent: '#FF9F68', unlockQuestId: 'quest_1_settle', unlockHint: '🔒 [퀘스트 1: 정착의 첫걸음] 클리어 시 해금' },
  { id: 'hammer', name: '3D 건축 망치', sub: '4단계 집 공사·꾸미기', icon: '🔨', key: '3', accent: '#F4A261', unlockQuestId: 'quest_1_settle', unlockHint: '🔒 [퀘스트 1: 정착의 첫걸음] 클리어 시 해금' },
  { id: 'shovel', name: '3D 삽', sub: '밭고랑 일구기', icon: '🚜', key: '4', accent: '#A8D870', unlockQuestId: 'quest_2_frame', unlockHint: '🔒 [퀘스트 2: 첫 내 집 착공] 클리어 시 해금' },
  { id: 'seed_bag', name: '3D 씨앗 주머니', sub: '포물선 씨앗 파종', icon: '🌱', key: '5', accent: '#7ED992', unlockQuestId: 'quest_2_frame', unlockHint: '🔒 [퀘스트 2: 첫 내 집 착공] 클리어 시 해금' },
  { id: 'watering', name: '3D 물뿌리개', sub: '밭 물주기·촉촉한 흙', icon: '💧', key: '6', accent: '#64C7FF', unlockQuestId: 'quest_2_frame', unlockHint: '🔒 [퀘스트 2: 첫 내 집 착공] 클리어 시 해금' },
  { id: 'rod', name: '3D 낚싯대', sub: '해변 캐스팅·어류 포획', icon: '🎣', key: '7', accent: '#75CCF5', unlockQuestId: 'quest_3_harvest', unlockHint: '🔒 [퀘스트 3: 풍요로운 첫 수확] 클리어 시 해금' },
  { id: 'net', name: '3D 잠자리채', sub: '나비·반딧불 채집', icon: '🦋', key: '8', accent: '#B9A1FA', unlockQuestId: 'quest_3_harvest', unlockHint: '🔒 [퀘스트 3: 풍요로운 첫 수확] 클리어 시 해금' },
  { id: 'pickaxe', name: '3D 보석 곡괭이', sub: '3대 희귀 광물 채광', icon: '⛏️', key: '9', accent: '#D08BFF', unlockQuestId: 'quest_4_collector', unlockHint: '🔒 [퀘스트 4: 바다와 숲의 수집가] 클리어 시 해금' }
];

// ==================== STEP 3.2: 단계별 퀘스트 진행 및 도구 해금 로드맵 ====================
export const PLANET_MISSIONS = [
  {
    id: 'quest_1_settle',
    stepNum: 1,
    title: '퀘스트 1 · [정착의 첫걸음]',
    desc: '✋ 맨손으로 바닥에 떨어진 나뭇가지 3개 채집하기',
    targetHint: 'twig',
    unlocksTools: ['axe', 'hammer'],
    unlockBannerTitle: '🪓 3D 도끼 & 🔨 3D 건축 망치 해금!',
    unlockBannerDesc: '이제 큰 나무를 베어 통나무를 얻고, 내 집 부지에서 4단계 건축 공사를 진행할 수 있어요!',
    check: (st) => (st.gatherStats?.twigs || 0) >= 3,
    progressText: (st) => `나뭇가지 ${Math.min(3, st.gatherStats?.twigs || 0)}/3`,
    rewardCoins: 120
  },
  {
    id: 'quest_2_frame',
    stepNum: 2,
    title: '퀘스트 2 · [첫 내 집 착공]',
    desc: '🪓 도끼로 나무를 베고, 🔨 건축 망치로 집 공사 Stage 2(골조·비계 25%) 세우기',
    targetHint: 'build_plot',
    unlocksTools: ['shovel', 'seed_bag', 'watering'],
    unlockBannerTitle: '🚜 삽 · 🌱 씨앗 주머니 · 💧 물뿌리개 해금!',
    unlockBannerDesc: '농사 3종 도구가 열렸어요! 밭을 일구고 씨앗을 뿌려 싱그러운 작물을 키워보세요!',
    check: (st) => (st.gatherStats?.trees || 0) >= 1 && ((st.cottageBuild?.progress || 0) >= 25 || !!st.builtNewCottage),
    progressText: (st) => `벌목 ${Math.min(1, st.gatherStats?.trees || 0)}/1 · 집 골조 ${Math.min(25, Math.round(st.cottageBuild?.progress || 0))}/25%`,
    rewardCoins: 180
  },
  {
    id: 'quest_3_harvest',
    stepNum: 3,
    title: '퀘스트 3 · [풍요로운 첫 수확]',
    desc: '🚜 삽 경작 ➔ 🌱 씨앗 심기 ➔ 💧 물주기 후 작물 3개 수확하기',
    targetHint: 'crop',
    unlocksTools: ['rod', 'net'],
    unlockBannerTitle: '🎣 3D 낚싯대 & 🦋 3D 잠자리채 해금!',
    unlockBannerDesc: '해변 물가에서 물고기를 낚고, 숲속 반딧불이와 나비를 채집할 수 있어요!',
    check: (st) => (st.gatherStats?.crops || 0) >= 3,
    progressText: (st) => `작물 수확 ${Math.min(3, st.gatherStats?.crops || 0)}/3`,
    rewardCoins: 240
  },
  {
    id: 'quest_4_collector',
    stepNum: 4,
    title: '퀘스트 4 · [바다와 숲의 수집가]',
    desc: '🎣 해변 물고기 2마리 낚시 & 🔨 집 완공(Stage 4 · 100%) 달성하기',
    targetHint: 'fish',
    unlocksTools: ['pickaxe'],
    unlockBannerTitle: '⛏️ 3D 보석 곡괭이 해금!',
    unlockBannerDesc: '광맥 바위를 채광해 🔮별빛 수정 · 🌙문스톤 · ☀️태양 호박석을 얻고 건물·가구를 유니크 등급으로 진화시키세요!',
    check: (st) => (st.gatherStats?.fish || 0) >= 2 && !!st.builtNewCottage,
    progressText: (st) => `낚시 ${Math.min(2, st.gatherStats?.fish || 0)}/2 · 집 완공 ${st.builtNewCottage ? '100%' : `${Math.round(st.cottageBuild?.progress || 0)}%`}`,
    rewardCoins: 350
  },
  {
    id: 'quest_5_mineral_master',
    stepNum: 5,
    title: '퀘스트 5 · [유니크 광물 건축가]',
    desc: '⛏️ 보석 곡괭이로 희귀 광물을 캐서 내 집 또는 가구에 유니크 변이 주입하기',
    targetHint: 'mineral_vein',
    unlocksTools: [],
    unlockBannerTitle: '💎 전설의 아틀리에 마스터 달성!',
    unlockBannerDesc: '희귀 광물 변이로 행성이 영롱한 빛으로 가득 찼어요!',
    check: (st) => Boolean(st.cottageBuild?.infusedMineral) || [...(st.indoorPlaced || []), ...(st.planetPlaced || [])].some((x) => Boolean(x.edition)),
    progressText: (st) => (Boolean(st.cottageBuild?.infusedMineral) ? '유니크 변이 완료!' : `희귀 광물 채광 ${Math.min(1, st.gatherStats?.minerals || 0)}/1`),
    rewardCoins: 500
  }
];
