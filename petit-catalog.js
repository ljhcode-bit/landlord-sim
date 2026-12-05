// 쁘띠 플래닛(Petit Planet): 별바다 & 우동 포레스트 통합 데이터 모듈

export const PLANET_ORIGINS = [
  {
    id: 'meadow',
    name: '🌿 에메랄드 우동 숲 행성',
    desc: '따뜻한 통나무와 연두빛 풀밭, 맑은 시냇물이 흐르는 가장 포근한 기본 행성',
    groundHex: '#9ED370',
    cliffHex: '#B68352',
    waterHex: '#7AD7F0',
    skyDay: '#D6F0FF',
    fogDay: '#E6F6DF',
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
    { id: 'moss', name: '연두 풀밭', hex: '#9ED370' },
    { id: 'sakura', name: '분홍 꽃잔디', hex: '#F5B8C8' },
    { id: 'butter', name: '허니 버터필드', hex: '#E8DA74' },
    { id: 'lavender', name: '별빛 라벤더', hex: '#B9A7F5' },
    { id: 'mint', name: '민트 클로버', hex: '#88DFB8' }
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
  { id: 'spring', label: '🌱 봄', foliageHex: '#98D46E', sakuraHex: '#FFB9CE', particleHex: '#FFC6D9' },
  { id: 'summer', label: '☀️ 여름', foliageHex: '#6EC25A', sakuraHex: '#8AD96C', particleHex: '#E6FF99' },
  { id: 'autumn', label: '🍁 가을', foliageHex: '#E8964B', sakuraHex: '#F2B857', particleHex: '#F09A48' },
  { id: 'winter', label: '❄️ 겨울', foliageHex: '#BCE0E8', sakuraHex: '#EAF6FF', particleHex: '#FFFFFF' }
];

export const WEATHERS = [
  { id: 'clear', label: '🌤️ 맑음', desc: '따사로운 별햇살이 비추는 쾌청한 날씨' },
  { id: 'rain', label: '🌧️ 보슬비', desc: '행성의 모든 밭 작물에 자동으로 수분이 공급돼요!' },
  { id: 'meteor', label: '🌠 유성우', desc: '별똥별 광석과 표류별이 평소보다 3배 자주 떨어져요!' },
  { id: 'rainbow', label: '🌈 무지개 미스트', desc: '교배 희귀 작물 탄생 확률과 방문 인기가 상승해요!' }
];

export const PLANET_BUILDINGS = [
  { id: 'player_house', name: '프로방스 파스텔 빌라', fixed: false, size: [2, 2], load: 90, basePop: 135, baseInc: 120, upgradeCost: 420, icon: './assets/ui/cut_bldg_provence_villa.png', desc: '살구·크림 회반죽 외벽과 테라코타 기와, 철제 발코니·라벤더 화분이 어우러진 내 집 빌라 (실내 입장·이동·업그레이드 가능)' },
  { id: 'general_shop', name: '커트어웨이 베이커리 카페', fixed: false, size: [2, 2], load: 85, basePop: 128, baseInc: 132, upgradeCost: 390, icon: './assets/ui/cut_bldg_cutaway_cafe.png', desc: '민트 외벽과 핑크 스트라이프 어닝, 갓 구운 크루아상 진열대와 원목 테이블이 들여다보이는 커트어웨이 카페 상가' },
  { id: 'omni_gallery', name: '어린왕자 별빛 박물관 홀', fixed: false, size: [2, 2], load: 110, basePop: 142, baseInc: 118, upgradeCost: 450, icon: './assets/ui/cut_bldg_little_prince_hall.png', desc: '황금 별 돔과 파우더블루 아치 창문, 전구 가랜드가 빛나는 만물 투어 박물관 홀' },
  { id: 'neighbor_house_1', name: '지중해 테라스 비스트로', fixed: false, size: [2, 2], load: 85, basePop: 125, baseInc: 125, upgradeCost: 360, unlockedByNeighbor: 'turtle_npc', icon: './assets/ui/cut_bldg_terrace_bistro.png', desc: '버터크림 외벽과 테라코타 지붕, 핑크 파라솔 야외 테라스석이 있는 이웃 비스트로' },
  { id: 'plaza_hq', name: '로얄 크라운 플라자 본관', fixed: true, size: [2, 2], load: 80, basePop: 150, baseInc: 140, upgradeCost: 480, icon: './assets/ui/cut_royal_hotel.png', desc: '행성의 중심 랜드마크 3층 로얄 부티크 타워 (위치 고정 · 업그레이드 가능)' },
  { id: 'neighbor_house_2', name: '푸들 가이드의 장미 빌라', fixed: false, size: [2, 2], load: 85, basePop: 118, baseInc: 112, upgradeCost: 350, unlockedByNeighbor: 'bunny_npc', icon: './assets/ui/cut_item_rose_arch.png', desc: '라이벌 토끼와 푸들 프렌즈가 머무는 파스텔 플라워 하우스' }
];

export const SPACE_STAGES = [
  { id: 1, code: 'small', name: '소형 · 커트어웨이 베이커리 원룸', subtitle: '따뜻한 민트·원목 1층 카페형 스튜디오', cost: 0, width: 9, depth: 8, wallH: 3.6, hasLoft: false, popularityCapBonus: 15, previewImg: './assets/ui/cut_bldg_cutaway_cafe.png', desc: '아늑한 원목 대들보와 펜던트 조명, 햇살 창문이 있는 첫 실내 공간' },
  { id: 2, code: 'medium', name: '중형 · 지중해 테라스 하우스', subtitle: '넓어진 거실과 다이닝 비스트로 홀 확장', cost: 900, width: 12.5, depth: 9.5, wallH: 3.8, hasLoft: false, popularityCapBonus: 35, previewImg: './assets/ui/cut_bldg_terrace_bistro.png', desc: '베이커리 키친·식탁·휴식존을 여유롭게 분리할 수 있는 중형 하우스' },
  { id: 3, code: 'large_loft', name: '대형 · 프로방스 2층 복층 빌라', subtitle: '통나무 계단 & 2층 발코니 다락 로프트 확장', cost: 2100, width: 14.5, depth: 11, wallH: 6.9, hasLoft: true, loftY: 3.45, popularityCapBonus: 70, previewImg: './assets/ui/cut_bldg_provence_villa.png', desc: '계단으로 걸어 올라가 2층 다락방까지 자유롭게 꾸미는 프로방스 복층 빌라' }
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
    id: 'provence_villa_mini', name: '프로방스 파스텔 빌라', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 155, incomePct: 142, price: 560, load: 52, size: [2.5, 3.0, 2.2],
    icon: './assets/ui/cut_bldg_provence_villa.png',
    interactLabel: '프로방스 빌라 발코니 감상하기', interactType: 'sparkle'
  },
  {
    id: 'cutaway_cafe_mini', name: '커트어웨이 베이커리 카페', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 148, incomePct: 146, price: 540, load: 48, size: [2.6, 2.5, 2.4], topSurfaceY: 0.85, hasLight: true,
    icon: './assets/ui/cut_bldg_cutaway_cafe.png',
    interactLabel: '갓 구운 크루아상 & 에스프레소 내리기', interactType: 'cook'
  },
  {
    id: 'little_prince_hall_mini', name: '어린왕자 별빛 홀', category: 'outdoor', mountType: 'outdoor', theme: 'cloud',
    popularityPct: 152, incomePct: 136, price: 550, load: 50, size: [2.6, 3.1, 2.4], hasLight: true,
    icon: './assets/ui/cut_bldg_little_prince_hall.png',
    interactLabel: '별빛 황금 돔 홀에서 소원 빌기', interactType: 'sparkle'
  },
  {
    id: 'terrace_bistro_mini', name: '지중해 테라스 비스트로', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 140, incomePct: 138, price: 510, load: 46, size: [2.5, 2.8, 2.5], hasLight: true,
    icon: './assets/ui/cut_bldg_terrace_bistro.png',
    interactLabel: '파라솔 야외 테라스석에 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'pastel_rose_arch', name: '파스텔 장미 덩굴 아치', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 96, incomePct: 84, price: 290, load: 22, size: [1.9, 2.3, 1.2],
    icon: './assets/ui/cut_item_rose_arch.png',
    interactLabel: '장미 아치 꽃길 통과하기', interactType: 'sakura'
  },
  {
    id: 'royal_hotel_mini', name: '로얄 크라운 부티크', category: 'outdoor', mountType: 'outdoor', theme: 'cloud',
    popularityPct: 145, incomePct: 135, price: 520, load: 50, size: [2.4, 3.2, 2.0],
    icon: './assets/ui/cut_royal_hotel.png',
    interactLabel: '로얄 크라운 부티크 감상하기', interactType: 'sparkle'
  },
  {
    id: 'floral_plaza_fountain', name: '플로럴 3단 광장 분수', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 118, incomePct: 96, price: 430, load: 40, size: [2.3, 2.2, 2.3],
    icon: './assets/ui/cut_fountain_plaza.png',
    interactLabel: '꽃분수 물방울에 소원 빌기', interactType: 'bath'
  },
  {
    id: 'pink_cafe_awning', name: '핑크 어닝 플라워 부스', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 92, incomePct: 88, price: 340, load: 32, size: [2.0, 2.1, 1.4], topSurfaceY: 0.9,
    icon: './assets/ui/cut_cafe_awning.png',
    interactLabel: '플라워 부스 향기로운 차 내리기', interactType: 'cook'
  },
  {
    id: 'bonsai_turtle_friend', name: '분재 신사 거북이', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 110, incomePct: 95, price: 380, load: 26, size: [1.5, 1.6, 1.5],
    icon: './assets/ui/cut_bonsai_turtle.png',
    interactLabel: '분재 거북이 신사에게 인사하기', interactType: 'pet'
  },
  {
    id: 'red_roadster_car', name: '클래식 레드 로드스터', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 125, incomePct: 110, price: 460, load: 36, size: [2.2, 1.4, 1.6],
    icon: './assets/ui/cut_sports_car.png',
    interactLabel: '클래식 오픈카 시트 앉아보기', interactType: 'sit'
  },
  {
    id: 'pastel_flower_planter', name: '파스텔 돌담 꽃화단', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 64, incomePct: 54, price: 180, load: 16, size: [1.3, 1.2, 1.1],
    icon: './assets/ui/cut_flower_planter.png',
    interactLabel: '파스텔 꽃화단 향기 맡기', interactType: 'sakura'
  },
  {
    id: 'lavender_gold_lamp', name: '라벤더 골드 가로등', category: 'outdoor', mountType: 'outdoor', theme: 'cloud',
    popularityPct: 58, incomePct: 49, price: 195, load: 16, size: [0.9, 2.3, 0.9], hasLight: true,
    icon: './assets/ui/cut_street_lamp.png',
    interactLabel: '라벤더 가로등 불빛 켜기/끄기', interactType: 'toggle_light'
  },
  {
    id: 'boba_milk_tea_cup', name: '흑당 버블 밀크티', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 48, incomePct: 52, price: 95, load: 8, size: [0.5, 0.65, 0.5],
    icon: './assets/ui/cut_boba_drink.png',
    interactLabel: '달콤쫀득 흑당 버블티 마시기', interactType: 'tea'
  },
  {
    id: 'star_money_cannon', name: '별머니 캐논 파티건', category: 'clutter', mountType: 'clutter', theme: 'cloud',
    popularityPct: 98, incomePct: 128, price: 290, load: 14, size: [0.7, 0.8, 0.7],
    icon: './assets/ui/cut_money_cannon.png',
    interactLabel: '별머니 파티 축포 터뜨리기!', interactType: 'sparkle'
  },
  {
    id: 'pastel_cobble_tile', name: '파스텔 모자이크 돌길', category: 'outdoor', mountType: 'rug', theme: 'forest',
    popularityPct: 45, incomePct: 40, price: 120, load: 10, size: [2.2, 0.05, 2.2],
    icon: './assets/ui/cut_pastel_cobble.png', interactLabel: '파스텔 돌길 산책하기', interactType: 'sparkle'
  },
  {
    id: 'fantasy_bath', name: '숲속 판타지 욕조', category: 'signature', mountType: 'floor', theme: 'forest',
    popularityPct: 102, incomePct: 98, price: 420, load: 45, size: [2.2, 1.85, 1.65],
    icon: './assets/ui/cut_item_bath.png', interactLabel: '구름 거품목욕 즐기기', interactType: 'bath'
  },
  {
    id: 'forest_table', name: '숲속 식탁', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 86, incomePct: 53, price: 300, load: 35, size: [2.1, 0.82, 1.3], topSurfaceY: 0.82,
    icon: './assets/ui/cut_item_table.png', interactLabel: '식탁 의자에 앉아 브런치 즐기기', interactType: 'sit'
  },
  {
    id: 'forest_rack', name: '숲속 옷걸이', category: 'signature', mountType: 'floor', theme: 'forest',
    popularityPct: 56, incomePct: 68, price: 240, load: 25, size: [1.45, 1.75, 1.15],
    icon: './assets/ui/cut_item_rack.png', interactLabel: '아바타 스타일링 거울 열기', interactType: 'wardrobe'
  },
  {
    id: 'forest_sofa', name: '숲속 소파', category: 'signature', mountType: 'floor', theme: 'forest',
    popularityPct: 96, incomePct: 79, price: 360, load: 38, size: [2.25, 1.65, 1.15], topSurfaceY: 0.52, hasLight: true,
    icon: './assets/ui/cut_item_sofa.png', interactLabel: '소파에 폭신하게 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'cloud_bed', name: '구름 캐노피 침대', category: 'signature', mountType: 'floor', theme: 'cloud',
    popularityPct: 94, incomePct: 84, price: 390, load: 42, size: [2.3, 1.55, 2.5], topSurfaceY: 0.58,
    icon: './assets/ui/cut_item_bed.png', interactLabel: '구름 침대에 누워 낮잠 자기', interactType: 'sit'
  },
  {
    id: 'espresso_counter', name: '우드 베이커리 키친바', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 78, incomePct: 74, price: 310, load: 34, size: [1.9, 1.02, 0.85], topSurfaceY: 1.02,
    icon: './assets/furniture/furn_lp_espresso_bar.png', interactLabel: '향긋한 요리 & StarDash 메뉴 조리하기', interactType: 'cook'
  },
  {
    id: 'wood_bookshelf', name: '도토리 원목 책장', category: 'signature', mountType: 'floor', theme: 'tea',
    popularityPct: 62, incomePct: 58, price: 220, load: 28, size: [1.6, 1.95, 0.58], topSurfaceY: 1.95,
    icon: './assets/furniture/furn_wood_bookshelf.png', interactLabel: '별바다 동화책 읽기', interactType: 'sparkle'
  },
  {
    id: 'moss_rug', name: '보들 이끼꽃 러그', category: 'signature', mountType: 'rug', theme: 'forest',
    popularityPct: 42, incomePct: 36, price: 130, load: 12, size: [2.8, 0.04, 2.1],
    icon: './assets/furniture/furn_butter_beanbag.png', interactLabel: '러그 위에서 기지개 켜기', interactType: 'sparkle'
  },
  // 요리·소품 클러터
  {
    id: 'clutter_latte_tray', name: '햇살 라떼 & 다육 트레이', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 38, incomePct: 34, price: 90, load: 10, size: [0.56, 0.34, 0.46],
    icon: './assets/ui/cut_item_latte.png', interactLabel: '따뜻한 라떼 마시기', interactType: 'tea'
  },
  {
    id: 'clutter_bread_basket', name: '교배 과일·크루아상 바구니', category: 'clutter', mountType: 'clutter', theme: 'tea',
    popularityPct: 44, incomePct: 42, price: 105, load: 10, size: [0.52, 0.36, 0.44],
    icon: './assets/ui/cut_item_basket.png', fallbackIcon: './assets/ui/cut_item_table.png', interactLabel: '달콤한 과일 향기 맡기', interactType: 'tea'
  },
  {
    id: 'clutter_cloud_lamp', name: '구름 별빛 무드등', category: 'clutter', mountType: 'clutter', theme: 'cloud',
    popularityPct: 44, incomePct: 31, price: 105, load: 12, size: [0.42, 0.48, 0.38], hasLight: true,
    icon: './assets/furniture/furn_lamp_stool.png', interactLabel: '구름 무드등 조명 켜기/끄기', interactType: 'toggle_light'
  },
  {
    id: 'clutter_herb_pot', name: '테라코타 몬스테라 화분', category: 'clutter', mountType: 'clutter', theme: 'forest',
    popularityPct: 32, incomePct: 28, price: 75, load: 8, size: [0.48, 0.65, 0.48],
    icon: './assets/ui/cut_item_latte.png', interactLabel: '반려식물 잎사귀 돌보기', interactType: 'sparkle'
  },
  {
    id: 'clutter_kitty_cushion', name: '낮잠 아기고양이 바구니', category: 'clutter', mountType: 'clutter', theme: 'forest',
    popularityPct: 49, incomePct: 41, price: 125, load: 12, size: [0.58, 0.35, 0.52],
    icon: './assets/ui/cut_item_kitty.png', interactLabel: '아기고양이 쓰다듬기', interactType: 'pet'
  },
  // 벽 · 블라인드 · 천장 조명
  {
    id: 'wall_wood_blind', name: '햇살 원목 블라인드 창문', category: 'wall_ceiling', mountType: 'wall', theme: 'tea',
    popularityPct: 60, incomePct: 48, price: 165, load: 16, size: [1.45, 1.25, 0.16],
    icon: './assets/ui/cut_inspo_card.png', fallbackIcon: './assets/ui/cut_item_frame.png',
    interactLabel: '원목 블라인드 열기/닫기 토글', interactType: 'toggle_blind'
  },
  {
    id: 'wall_forest_frame', name: '숲속 수채화 원목 액자', category: 'wall_ceiling', mountType: 'wall', theme: 'forest',
    popularityPct: 46, incomePct: 38, price: 145, load: 12, size: [1.25, 0.92, 0.12],
    icon: './assets/ui/cut_item_frame.png', interactLabel: '풍경화 감상하기', interactType: 'sparkle'
  },
  {
    id: 'wall_vine_mirror', name: '덩굴 아치 황금 거울', category: 'wall_ceiling', mountType: 'wall', theme: 'cloud',
    popularityPct: 54, incomePct: 45, price: 175, load: 14, size: [0.95, 1.32, 0.14],
    icon: './assets/ui/cut_item_mirror.png', interactLabel: '거울 보며 외형 스타일링 바꾸기', interactType: 'wardrobe'
  },
  {
    id: 'ceiling_cloud_chandelier', name: '반딧불 구름 샹들리에', category: 'wall_ceiling', mountType: 'ceiling', theme: 'cloud',
    popularityPct: 82, incomePct: 71, price: 295, load: 24, size: [1.3, 0.95, 1.3], hasLight: true,
    icon: './assets/ui/cut_item_cloudlamp.png', interactLabel: '구름 샹들리에 불빛 켜기/끄기', interactType: 'toggle_light'
  },
  // 야외 · 행성 정원
  {
    id: 'outdoor_sakura_tree', name: '만개한 봄날 벚꽃나무', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 112, incomePct: 92, price: 450, load: 40, size: [2.4, 3.1, 2.4],
    icon: './assets/ui/cut_item_sakura.png', interactLabel: '벚꽃 꽃비 맞으며 소원 빌기', interactType: 'sakura'
  },
  {
    id: 'outdoor_duck_pond', name: '동동 오리 연못 데크', category: 'outdoor', mountType: 'outdoor', theme: 'forest',
    popularityPct: 88, incomePct: 81, price: 340, load: 36, size: [2.35, 0.45, 1.9],
    icon: './assets/ui/cut_item_sakura.png', interactLabel: '오리 연못가에서 물장구치기', interactType: 'bath'
  },
  {
    id: 'outdoor_picnic_set', name: '체크 피크닉 매트 세트', category: 'outdoor', mountType: 'outdoor', theme: 'tea',
    popularityPct: 68, incomePct: 64, price: 220, load: 26, size: [2.1, 0.42, 1.75], topSurfaceY: 0.12,
    icon: './assets/ui/cut_item_picnic.png', interactLabel: '피크닉 매트에 앉아 쉬기', interactType: 'sit'
  },
  {
    id: 'outdoor_cloud_lantern', name: '구름나무 정원 가로등', category: 'outdoor', mountType: 'outdoor', theme: 'cloud',
    popularityPct: 64, incomePct: 59, price: 210, load: 20, size: [1.05, 2.15, 1.05], hasLight: true,
    icon: './assets/ui/cut_item_cloudlamp.png', interactLabel: '정원 가로등 켜기/끄기', interactType: 'toggle_light'
  },
  // Inspo Card 제작 해금 특별 가구
  {
    id: 'inspo_star_fountain', name: '루카 별빛 분수대', category: 'inspo', mountType: 'outdoor', theme: 'cloud',
    requiresInspo: 'card_star_fountain', popularityPct: 138, incomePct: 120, price: 280, load: 48, size: [2.4, 2.1, 2.4], hasLight: true,
    icon: './assets/ui/cut_item_meteor.png', fallbackIcon: './assets/ui/cut_item_bath.png',
    interactLabel: '루카 별빛 분수에 소원 동전 던지기', interactType: 'bath'
  },
  {
    id: 'inspo_meteor_lamp', name: '별똥별 크리스탈 스탠드', category: 'inspo', mountType: 'clutter', theme: 'cloud',
    requiresInspo: 'card_meteor_lamp', popularityPct: 76, incomePct: 69, price: 150, load: 14, size: [0.55, 0.72, 0.55], hasLight: true,
    icon: './assets/ui/cut_item_meteor.png', fallbackIcon: './assets/furniture/furn_lamp_stool.png',
    interactLabel: '별똥별 크리스탈 조명 토글', interactType: 'toggle_light'
  },
  {
    id: 'inspo_udon_feast', name: '우동호텔 특선 만찬상', category: 'inspo', mountType: 'clutter', theme: 'tea',
    requiresInspo: 'card_udon_feast', popularityPct: 84, incomePct: 92, price: 160, load: 14, size: [0.68, 0.38, 0.56],
    icon: './assets/ui/cut_item_stardash.png', fallbackIcon: './assets/ui/cut_item_table.png',
    interactLabel: '특선 우동 만찬 시식하기', interactType: 'tea'
  }
];

export const INSPO_CARDS = [
  {
    id: 'card_meteor_lamp',
    name: '💡 Inspo: 별똥별 크리스탈 스탠드',
    unlockHint: '별똥별 광석 채집 또는 표류별 수거 시 영감 획득',
    unlockedDefault: true,
    materials: { star_ore: 2, wood: 2 },
    unlocksFurnitureId: 'inspo_meteor_lamp',
    lucaReward: 30
  },
  {
    id: 'card_star_fountain',
    name: '💡 Inspo: 루카 별빛 분수대',
    unlockHint: '표류별 유리병 발견 또는 별바다 항해 시 해금',
    unlockedDefault: false,
    materials: { star_ore: 3, drift_star: 1, wood: 3 },
    unlocksFurnitureId: 'inspo_star_fountain',
    lucaReward: 55
  },
  {
    id: 'card_udon_feast',
    name: '💡 Inspo: 우동호텔 특선 만찬 소품',
    unlockHint: '요리 1회 이상 완성 시 영감 해금',
    unlockedDefault: false,
    materials: { cloud_wheat: 2, star_berry: 1 },
    unlocksFurnitureId: 'inspo_udon_feast',
    lucaReward: 40
  }
];

export const CROPS_CATALOG = [
  { id: 'star_berry', name: '별빛딸기', seedCost: 30, baseSell: 95, color: '#FF6F91', growSec: 16, hybridWith: 'cloud_wheat', hybridResult: 'rainbow_berry' },
  { id: 'cloud_wheat', name: '구름밀', seedCost: 25, baseSell: 80, color: '#F7E396', growSec: 14, hybridWith: 'star_berry', hybridResult: 'rainbow_berry' },
  { id: 'honey_pumpkin', name: '허니호박', seedCost: 40, baseSell: 125, color: '#FFA94D', growSec: 20, hybridWith: 'star_berry', hybridResult: 'golden_luca_pumpkin' },
  // 교배 희귀종
  { id: 'rainbow_berry', name: '🌈 무지개 별딸기 (교배종)', seedCost: 90, baseSell: 260, color: '#C792FF', growSec: 22, isHybrid: true },
  { id: 'golden_luca_pumpkin', name: '✨ 황금 루카호박 (교배종)', seedCost: 110, baseSell: 320, color: '#FFE055', growSec: 24, isHybrid: true }
];

export const DISH_RECIPES = [
  { id: 'dish_cream_udon', name: '🍲 구름 크림 우동', ingredients: { cloud_wheat: 1 }, sellCoins: 190, lucaGain: 25, popBonus: 8 },
  { id: 'dish_berry_tart', name: '🥧 별딸기 포레스트 타르트', ingredients: { star_berry: 1, cloud_wheat: 1 }, sellCoins: 310, lucaGain: 40, popBonus: 14 },
  { id: 'dish_golden_soup', name: '🎃 허니 호박 스튜', ingredients: { honey_pumpkin: 1 }, sellCoins: 240, lucaGain: 30, popBonus: 10 },
  { id: 'dish_starsea_parfait', name: '🍧 무지개 은하 파르페', ingredients: { rainbow_berry: 1 }, sellCoins: 520, lucaGain: 65, popBonus: 24 }
];

export const OMNI_GALLERY_CATALOG = [
  // 농작물
  { id: 'star_berry', group: '농작물', name: '별빛딸기', emoji: '🍓' },
  { id: 'cloud_wheat', group: '농작물', name: '구름밀', emoji: '🌾' },
  { id: 'honey_pumpkin', group: '농작물', name: '허니호박', emoji: '🎃' },
  { id: 'rainbow_berry', group: '농작물', name: '무지개 별딸기', emoji: '🌈' },
  { id: 'golden_luca_pumpkin', group: '농작물', name: '황금 루카호박', emoji: '✨' },
  // 물고기
  { id: 'fish_cloud_carp', group: '물고기', name: '구름붕어', emoji: '🐟' },
  { id: 'fish_star_koi', group: '물고기', name: '별빛비단잉어', emoji: '🐠' },
  { id: 'fish_udon_puffer', group: '물고기', name: '통통 우동복어', emoji: '🐡' },
  // 곤충
  { id: 'bug_sakura_moth', group: '곤충', name: '사쿠라 나비', emoji: '🦋' },
  { id: 'bug_luca_firefly', group: '곤충', name: '루카 반딧불이', emoji: '✨' },
  { id: 'bug_honey_beetle', group: '곤충', name: '허니 사슴벌레', emoji: '🪲' },
  // 별광석·표류별
  { id: 'star_ore', group: '별바다 광물', name: '별똥별 크리스탈 광석', emoji: '💎' },
  { id: 'drift_star', group: '별바다 광물', name: '표류별 유리병', emoji: '🍾' },
  // 요리
  { id: 'dish_cream_udon', group: '요리', name: '구름 크림 우동', emoji: '🍲' },
  { id: 'dish_berry_tart', group: '요리', name: '별딸기 포레스트 타르트', emoji: '🥧' },
  { id: 'dish_golden_soup', group: '요리', name: '허니 호박 스튜', emoji: '🎃' }
];

export const NEIGHBORS_DATA = [
  {
    id: 'turtle_npc', name: '분재 거북이 회장님', role: '부동산 거목 멘토', favItem: 'dish_cream_udon',
    img: './assets/ui/cut_char_turtle_tycoon.png', species: 'turtle', color: 'sage',
    houseBuildingId: 'neighbor_house_1', greet: '허허, 프로방스 빌라와 커트어웨이 카페 배치가 아주 훌륭하구먼!'
  },
  {
    id: 'poodle_npc', name: '푸들 가이드 코코', role: '거리 투어 매니저', favItem: 'star_berry',
    img: './assets/ui/cut_char_poodle_guide.png', species: 'poodle', color: 'peach',
    houseBuildingId: null, greet: '건물 상점에서 건물을 업그레이드하면 행성 인기와 임대 보너스가 쑥쑥 올라가요!'
  },
  {
    id: 'bunny_npc', name: '라이벌 토끼 루루', role: '별빛 부티크 라이벌', favItem: 'star_ore',
    img: './assets/ui/cut_char_bunny_rival.png', species: 'bunny', color: 'lavender',
    houseBuildingId: 'neighbor_house_2', greet: '흥, 내 별빛 트로피보다 더 예쁜 타운을 꾸밀 수 있는지 지켜볼 거야!'
  }
];

export const STARSEA_ISLANDS = [
  {
    id: 'crystal_atoll', name: '🏝️ 수정 별모래 아일랜드', costFuel: 80,
    desc: '반짝이는 별똥별 광석과 표류별 유리병이 해변 가득 밀려오는 신비의 섬',
    rewards: { star_ore: 3, drift_star: 2, wood: 3 }, lucaGain: 45, unlockInspo: 'card_star_fountain'
  },
  {
    id: 'orchard_isle', name: '🍑 꿀구름 과수원 섬', costFuel: 110,
    desc: '희귀 허니호박과 무지개 별딸기 씨앗, 비료를 한아름 채집할 수 있는 풍요의 섬',
    rewards: { honey_pumpkin: 2, rainbow_berry: 1, fertilizer: 3 }, lucaGain: 55
  },
  {
    id: 'aurora_reef', name: '🌌 오로라 산호초 섬', costFuel: 150,
    desc: '별빛비단잉어와 루카 반딧불이, 황금 루카 열매 에너지가 잠든 전설의 섬',
    rewards: { fish_star_koi: 2, bug_luca_firefly: 2, star_ore: 3 }, lucaGain: 85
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
    name: '🏡 커트어웨이 카페 & 숲속 풀세트 (실내)',
    badge: '시그니처',
    scope: 'indoor',
    previewImg: './assets/ui/cut_bldg_cutaway_cafe.png',
    desc: '판타지 욕조·숲속 식탁·소파·베이커리 키친바·블라인드 창문이 조화로운 실내 정석 배치',
    items: [
      { catalogId: 'moss_rug', pos: [-2.1, 0.01, -1.6], rotY: 0 },
      { catalogId: 'forest_sofa', pos: [-2.1, 0, -2.0], rotY: 0 },
      { catalogId: 'fantasy_bath', pos: [2.25, 0, -2.05], rotY: -0.35 },
      { catalogId: 'forest_table', pos: [1.85, 0, 1.2], rotY: 0 },
      { catalogId: 'clutter_latte_tray', pos: [1.65, 0.82, 1.15], rotY: 0.25 },
      { catalogId: 'espresso_counter', pos: [-2.4, 0, 1.55], rotY: 1.57 },
      { catalogId: 'wall_wood_blind', pos: [0, 2.0, -3.84], rotY: 0 },
      { catalogId: 'wall_vine_mirror', pos: [2.4, 1.95, -3.84], rotY: 0 },
      { catalogId: 'ceiling_cloud_chandelier', pos: [0, 3.55, -0.4], rotY: 0 }
    ]
  },
  {
    id: 'preset_planet_plaza',
    name: '🌸 프로방스 장미 아치 & 테라스 세트 (야외)',
    badge: '행성 야외',
    scope: 'planet',
    previewImg: './assets/ui/cut_bldg_provence_villa.png',
    desc: '장미 덩굴 아치, 플라워 화단, 보바 밀크티와 오리 연못을 한 번에 꾸미는 야외 프리셋',
    items: [
      { catalogId: 'pastel_rose_arch', pos: [0.0, 0, 4.9], rotY: 0 },
      { catalogId: 'pastel_flower_planter', pos: [-5.4, 0, 1.8], rotY: 0.2 },
      { catalogId: 'outdoor_duck_pond', pos: [5.4, 0, 7.8], rotY: -0.25 },
      { catalogId: 'boba_milk_tea_cup', pos: [-5.8, 0.16, 7.6], rotY: 0.15 },
      { catalogId: 'star_money_cannon', pos: [4.2, 0, 5.8], rotY: -0.45 }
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
  { id: 'cocoa', name: '시나몬 우드', hex: '#B9835A', accent: '#FFF4E4' }
];
