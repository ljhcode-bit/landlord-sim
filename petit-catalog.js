// 쁘띠 플래닛: 우동 포레스트 하우스 — 가구·소품 카탈로그, 공간 확장, 블루프린트 & 아바타 데이터

export const SPACE_STAGES = [
  {
    id: 1,
    code: 'small',
    name: '소형 · 아늑한 통나무 스튜디오',
    subtitle: '따뜻한 통나무 원룸과 작은 앞마당 데크',
    cost: 0,
    width: 9,
    depth: 8,
    wallH: 3.6,
    hasLoft: false,
    yardWidth: 13,
    yardDepth: 6,
    popularityCapBonus: 0,
    desc: '아담하고 포근한 첫 숲속 보금자리예요.'
  },
  {
    id: 2,
    code: 'medium',
    name: '중형 · 햇살 테라스 코티지',
    subtitle: '넓어진 원목 거실과 통창 정원 테라스 확장',
    cost: 1200,
    width: 12.5,
    depth: 9.5,
    wallH: 3.8,
    hasLoft: false,
    yardWidth: 17,
    yardDepth: 7.5,
    popularityCapBonus: 25,
    desc: '식탁과 휴식 공간을 여유롭게 나눌 수 있는 테라스 하우스예요.'
  },
  {
    id: 3,
    code: 'large_loft',
    name: '대형 · 우동 포레스트 복층 빌라',
    subtitle: '통나무 계단으로 올라가는 2층 다락방 & 발코니·벚꽃 정원',
    cost: 2800,
    width: 14.5,
    depth: 11,
    wallH: 6.9,
    hasLoft: true,
    loftY: 3.45,
    yardWidth: 20,
    yardDepth: 9,
    popularityCapBonus: 60,
    desc: '우동호텔 감성의 복층 통나무 별장! 2층 다락과 야외 발코니까지 자유롭게 꾸며보세요.'
  }
];

export const ITEM_CATEGORIES = [
  { id: 'all', label: '전체', icon: '✨' },
  { id: 'signature', label: '숲속 메인', icon: '🌿' },
  { id: 'clutter', label: '소품·클러터', icon: '☕' },
  { id: 'wall_ceiling', label: '벽·천장', icon: '🖼️' },
  { id: 'outdoor', label: '정원·테라스', icon: '🌸' }
];

/**
 * mountType:
 *  - 'floor': 바닥/2층 로프트/러그 위 배치 (supportsTopSurface가 있으면 소품을 위에 올릴 수 있음)
 *  - 'rug': 바닥 가장 아래 레이어에 깔리는 러그 (다른 가구와 겹침 허용)
 *  - 'clutter': 가구 윗면(식탁/선반/협탁 등) 또는 바닥 어디든 자유 배치
 *  - 'wall': 실내/외 벽면에 법선 방향으로 부착
 *  - 'ceiling': 1층/2층 천장에 매달림
 *  - 'outdoor': 정원 잔디/우드 데크 및 실내 바닥 모두 배치 가능
 */
export const FURNITURE_CATALOG = [
  // ==================== 1. 우동호텔 시그니처 & 메인 가구 ====================
  {
    id: 'fantasy_bath',
    name: '숲속 판타지 욕조',
    category: 'signature',
    mountType: 'floor',
    theme: 'forest',
    popularityPct: 102,
    incomePct: 98,
    price: 450,
    size: [2.2, 1.85, 1.65],
    icon: './assets/petit_planet/item_fantasy_bath.jpg',
    fallbackIcon: './assets/furniture/furn_spa_jacuzzi.png',
    interactLabel: '따뜻한 구름 거품목욕 즐기기',
    interactType: 'bath',
    desc: '무지개 구름 아래 포근한 파스텔 욕조와 오리 친구가 반겨주는 힐링 스파 공간'
  },
  {
    id: 'forest_table',
    name: '숲속 식탁',
    category: 'signature',
    mountType: 'floor',
    theme: 'tea',
    popularityPct: 86,
    incomePct: 53,
    price: 320,
    size: [2.1, 0.82, 1.3],
    topSurfaceY: 0.82,
    icon: './assets/petit_planet/item_forest_table.jpg',
    fallbackIcon: './assets/furniture/furn_wood_rocker_tea.png',
    interactLabel: '갓 구운 빵과 말차 티타임 갖기',
    interactType: 'tea',
    desc: '핑크 러너 위에 과일 바구니와 갓 구운 빵이 차려진 원목 다이닝 테이블 (소품 올리기 가능)'
  },
  {
    id: 'forest_rack',
    name: '숲속 옷걸이',
    category: 'signature',
    mountType: 'floor',
    theme: 'forest',
    popularityPct: 56,
    incomePct: 68,
    price: 260,
    size: [1.45, 1.75, 1.15],
    icon: './assets/petit_planet/item_forest_rack.jpg',
    fallbackIcon: './assets/furniture/furn_wood_bookshelf.png',
    interactLabel: '오늘의 산책 코디 살펴보기',
    interactType: 'wardrobe',
    desc: '리본 원피스 마네킹과 화분 사다리, 하얀 아기고양이가 낮잠 자는 포근한 행거'
  },
  {
    id: 'forest_sofa',
    name: '숲속 소파',
    category: 'signature',
    mountType: 'floor',
    theme: 'forest',
    popularityPct: 96,
    incomePct: 79,
    price: 390,
    size: [2.25, 1.65, 1.15],
    topSurfaceY: 0.52,
    icon: './assets/petit_planet/item_forest_sofa.jpg',
    fallbackIcon: './assets/furniture/furn_mint_loveseat.png',
    interactLabel: '포근한 숲속 소파에 앉아 쉬기',
    interactType: 'sit',
    hasLight: true,
    desc: '세이지 그린 패브릭 소파와 은은하게 빛나는 꽃나무 플로어 스탠드 세트'
  },
  {
    id: 'cloud_bed',
    name: '구름 캐노피 침대',
    category: 'signature',
    mountType: 'floor',
    theme: 'cloud',
    popularityPct: 94,
    incomePct: 84,
    price: 420,
    size: [2.3, 1.55, 2.5],
    topSurfaceY: 0.58,
    icon: './assets/petit_planet/item_cloud_bed.jpg',
    fallbackIcon: './assets/furniture/bed_tier3_canopy.png',
    interactLabel: '구름 이불 속에서 포근히 쉬기',
    interactType: 'sit',
    desc: '몽글몽글 구름 헤드보드와 파스텔 패치워크 이불이 깔린 꿈나라 원목 침대'
  },
  {
    id: 'wood_bookshelf',
    name: '도토리 원목 책장',
    category: 'signature',
    mountType: 'floor',
    theme: 'tea',
    popularityPct: 62,
    incomePct: 58,
    price: 240,
    size: [1.6, 1.95, 0.58],
    topSurfaceY: 1.95,
    icon: './assets/furniture/furn_wood_bookshelf.png',
    interactLabel: '숲속 그림책 꺼내 읽기',
    interactType: 'sparkle',
    desc: '동화책과 작은 화분이 가득 꽂힌 따뜻한 통나무 선반장 (상단 소품 배치 가능)'
  },
  {
    id: 'espresso_counter',
    name: '우드 베이커리 홈바',
    category: 'signature',
    mountType: 'floor',
    theme: 'tea',
    popularityPct: 78,
    incomePct: 74,
    price: 340,
    size: [1.9, 1.02, 0.85],
    topSurfaceY: 1.02,
    icon: './assets/furniture/furn_lp_espresso_bar.png',
    interactLabel: '고소한 핸드드립 커피 내리기',
    interactType: 'tea',
    desc: '원목 상판 위에 에스프레소 머신과 소품을 자유롭게 올려 꾸미는 홈카페 카운터'
  },
  {
    id: 'moss_rug',
    name: '보들 이끼꽃 러그',
    category: 'signature',
    mountType: 'rug',
    theme: 'forest',
    popularityPct: 42,
    incomePct: 36,
    price: 140,
    size: [2.8, 0.04, 2.1],
    icon: './assets/furniture/furn_butter_beanbag.png',
    interactLabel: '보들보들 러그 감촉 느끼기',
    interactType: 'sparkle',
    desc: '침대나 소파, 식탁 아래에 자유롭게 깔아 공간의 따뜻함을 더해주는 파스텔 러그'
  },

  // ==================== 2. 작은 소품 · 클러터 (테이블/선반 위 착! 스냅 가능) ====================
  {
    id: 'clutter_latte_tray',
    name: '햇살 라떼 & 다육 트레이',
    category: 'clutter',
    mountType: 'clutter',
    theme: 'tea',
    popularityPct: 38,
    incomePct: 34,
    price: 95,
    size: [0.56, 0.34, 0.46],
    icon: './assets/petit_planet/item_clutter_latte_tray.jpg',
    fallbackIcon: './assets/furniture/furn_wood_rocker_tea.png',
    interactLabel: '따뜻한 라떼 한 모금 마시기',
    interactType: 'tea',
    desc: '식탁이나 홈바 위에 얹기 좋은 라떼아트 머그컵·미니 다육화분·마카롱 원목 트레이'
  },
  {
    id: 'clutter_bread_basket',
    name: '크루아상 과일 바구니',
    category: 'clutter',
    mountType: 'clutter',
    theme: 'tea',
    popularityPct: 34,
    incomePct: 39,
    price: 90,
    size: [0.52, 0.36, 0.44],
    icon: './assets/petit_planet/item_forest_table.jpg',
    interactLabel: '달콤한 브런치 향기 맡기',
    interactType: 'tea',
    desc: '라탄 바구니 가득 담긴 오렌지·사과와 갓 구운 버터 크루아상 소품'
  },
  {
    id: 'clutter_cloud_lamp',
    name: '구름 별빛 무드등',
    category: 'clutter',
    mountType: 'clutter',
    theme: 'cloud',
    popularityPct: 44,
    incomePct: 31,
    price: 110,
    size: [0.42, 0.48, 0.38],
    icon: './assets/furniture/furn_lamp_stool.png',
    interactLabel: '무드등 불빛 켜기/끄기',
    interactType: 'toggle_light',
    hasLight: true,
    desc: '협탁이나 선반 위에서 따뜻한 크림빛 조명을 비춰주는 몽글몽글 구름 램프'
  },
  {
    id: 'clutter_herb_pot',
    name: '테라코타 몬스테라 화분',
    category: 'clutter',
    mountType: 'clutter',
    theme: 'forest',
    popularityPct: 32,
    incomePct: 28,
    price: 80,
    size: [0.48, 0.65, 0.48],
    icon: './assets/petit_planet/item_clutter_latte_tray.jpg',
    interactLabel: '초록 잎사귀에 분무기 뿌리기',
    interactType: 'sparkle',
    desc: '방 구석이나 선반 위에 싱그러운 초록 생명력을 불어넣는 반려식물 화분'
  },
  {
    id: 'clutter_kitty_cushion',
    name: '낮잠 아기고양이 바구니',
    category: 'clutter',
    mountType: 'clutter',
    theme: 'forest',
    popularityPct: 49,
    incomePct: 41,
    price: 130,
    size: [0.58, 0.35, 0.52],
    icon: './assets/petit_planet/item_clutter_kitty_basket.jpg',
    fallbackIcon: './assets/characters/char_07_cat_rich.png',
    interactLabel: '고양이 쓰다듬기 (골골송)',
    interactType: 'pet',
    desc: '새근새근 잠든 하얀 고양이가 담요 바구니에 쏙 들어가 있는 힐링 소품'
  },
  {
    id: 'clutter_storybook_candle',
    name: '동화책 & 아로마 캔들',
    category: 'clutter',
    mountType: 'clutter',
    theme: 'cloud',
    popularityPct: 29,
    incomePct: 27,
    price: 75,
    size: [0.45, 0.32, 0.38],
    icon: './assets/ui_icons_3d/icon_3d_star_sparkle.png',
    interactLabel: '캔들 불꽃 켜기/끄기',
    interactType: 'toggle_light',
    hasLight: true,
    desc: '파스텔 표지의 동화책 더미와 은은하게 흔들리는 허니 바닐라 캔들'
  },

  // ==================== 3. 벽걸이 & 천장 장식 ====================
  {
    id: 'wall_forest_frame',
    name: '숲속 수채화 원목 액자',
    category: 'wall_ceiling',
    mountType: 'wall',
    theme: 'forest',
    popularityPct: 46,
    incomePct: 38,
    price: 150,
    size: [1.25, 0.92, 0.12],
    icon: './assets/petit_planet/item_wall_forest_frame.jpg',
    fallbackIcon: './assets/ui_illustrations/illust_penthouse_myroom.png',
    interactLabel: '따뜻한 숲속 풍경화 감상하기',
    interactType: 'sparkle',
    desc: '허전한 통나무 벽면에 걸면 순식간에 갤러리가 되는 파스텔 풍경화 액자'
  },
  {
    id: 'wall_vine_mirror',
    name: '덩굴 아치 황금 거울',
    category: 'wall_ceiling',
    mountType: 'wall',
    theme: 'cloud',
    popularityPct: 54,
    incomePct: 45,
    price: 180,
    size: [0.95, 1.32, 0.14],
    icon: './assets/petit_planet/item_wall_vine_mirror.jpg',
    fallbackIcon: './assets/ui_icons_3d/icon_3d_crown.png',
    interactLabel: '거울 보며 내 아바타 옷매무새 정돈하기',
    interactType: 'wardrobe',
    desc: '초록 담쟁이 덩굴과 작은 꽃이 감싸고 있는 우동호텔 감성 아치형 벽거울'
  },
  {
    id: 'wall_ fairy_sconce',
    name: '별빛 가랜드 벽선반',
    category: 'wall_ceiling',
    mountType: 'wall',
    theme: 'tea',
    popularityPct: 51,
    incomePct: 43,
    price: 165,
    size: [1.35, 0.55, 0.28],
    icon: './assets/ui_icons_3d/icon_3d_bell.png',
    interactLabel: '가랜드 꼬마전구 켜기/끄기',
    interactType: 'toggle_light',
    hasLight: true,
    desc: '미니 잼병과 초록 덩굴, 반짝이는 꼬마전구가 매달린 원목 벽선반'
  },
  {
    id: 'ceiling_cloud_chandelier',
    name: '반딧불 구름 샹들리에',
    category: 'wall_ceiling',
    mountType: 'ceiling',
    theme: 'cloud',
    popularityPct: 82,
    incomePct: 71,
    price: 310,
    size: [1.3, 0.95, 1.3],
    icon: './assets/petit_planet/item_ceiling_cloud_lamp.jpg',
    fallbackIcon: './assets/furniture/furn_chandelier.png',
    interactLabel: '반딧불 천장 조명 켜기/끄기',
    interactType: 'toggle_light',
    hasLight: true,
    desc: '천장에 둥둥 떠 있는 구름과 도토리·별 랜턴이 방 전체를 포근하게 감싸는 조명'
  },
  {
    id: 'ceiling_hanging_ivy',
    name: '행잉 보태니컬 라탄등',
    category: 'wall_ceiling',
    mountType: 'ceiling',
    theme: 'forest',
    popularityPct: 58,
    incomePct: 52,
    price: 210,
    size: [0.95, 0.88, 0.95],
    icon: './assets/furniture/furn_chandelier.png',
    interactLabel: '라탄 팬던트 조명 켜기/끄기',
    interactType: 'toggle_light',
    hasLight: true,
    desc: '따뜻한 라탄 갓 사이로 초록 덩굴이 늘어지는 자연주의 천장 팬던트'
  },

  // ==================== 4. 외부 정원 · 테라스 가구 ====================
  {
    id: 'outdoor_sakura_tree',
    name: '만개한 봄날 벚꽃나무',
    category: 'outdoor',
    mountType: 'outdoor',
    theme: 'forest',
    popularityPct: 112,
    incomePct: 92,
    price: 480,
    size: [2.4, 3.1, 2.4],
    icon: './assets/petit_planet/item_outdoor_sakura_pond.jpg',
    fallbackIcon: './assets/ui_icons_3d/icon_3d_star_sparkle.png',
    interactLabel: '살랑이는 분홍 꽃잎 맞이하기',
    interactType: 'sakura',
    desc: '우동호텔 테라스처럼 분홍빛 꽃구름이 풍성하게 피어난 시그니처 벚꽃나무'
  },
  {
    id: 'outdoor_duck_pond',
    name: '동동 오리 연못 데크',
    category: 'outdoor',
    mountType: 'outdoor',
    theme: 'forest',
    popularityPct: 88,
    incomePct: 81,
    price: 360,
    size: [2.35, 0.45, 1.9],
    icon: './assets/petit_planet/item_outdoor_sakura_pond.jpg',
    fallbackIcon: './assets/characters/char_04_duck.png',
    interactLabel: '노랑 오리 친구와 물장구치기',
    interactType: 'bath',
    desc: '맑은 하늘빛 수면 위에 귀여운 오리가 둥실 떠다니는 통나무 테두리 미니 연못'
  },
  {
    id: 'outdoor_picnic_set',
    name: '체크 피크닉 매트 세트',
    category: 'outdoor',
    mountType: 'outdoor',
    theme: 'tea',
    popularityPct: 68,
    incomePct: 64,
    price: 230,
    size: [2.1, 0.42, 1.75],
    topSurfaceY: 0.12,
    icon: './assets/petit_planet/item_outdoor_picnic_set.jpg',
    fallbackIcon: './assets/petit_planet/item_forest_table.jpg',
    interactLabel: '정원 돗자리에 앉아 소풍 즐기기',
    interactType: 'sit',
    desc: '체크무늬 매트 위에 샌드위치 바구니와 꽃다발, 쿠션이 놓인 야외 피크닉 세트'
  },
  {
    id: 'outdoor_cloud_lantern',
    name: '구름나무 정원 가로등',
    category: 'outdoor',
    mountType: 'outdoor',
    theme: 'cloud',
    popularityPct: 64,
    incomePct: 59,
    price: 220,
    size: [1.05, 2.15, 1.05],
    icon: './assets/petit_planet/item_ceiling_cloud_lamp.jpg',
    interactLabel: '정원 구름 가로등 켜기/끄기',
    interactType: 'toggle_light',
    hasLight: true,
    desc: '밤이 되면 마당과 테라스를 동화 속처럼 밝혀주는 몽글 구름 정원등'
  }
];

export const SYNERGY_SETS = [
  {
    id: 'udon_forest_signature',
    name: '🌿 우동 포레스트 시그니처',
    requiredTheme: 'forest',
    minCount: 4,
    bonusPop: 35,
    bonusInc: 30,
    desc: '숲속 테마 가구·소품 4개 이상 배치'
  },
  {
    id: 'sunny_bakery_tea',
    name: '☕ 햇살 베이커리 티룸',
    requiredTheme: 'tea',
    minCount: 3,
    bonusPop: 24,
    bonusInc: 28,
    desc: '티타임·베이커리 소품 3개 이상 배치'
  },
  {
    id: 'dreamy_cloud_night',
    name: '☁️ 구름 별빛 힐링룸',
    requiredTheme: 'cloud',
    minCount: 3,
    bonusPop: 28,
    bonusInc: 25,
    desc: '구름·별빛 조명 아이템 3개 이상 배치'
  }
];

export const CURATED_BLUEPRINTS = [
  {
    id: 'preset_udon_signature',
    name: '🏡 우동호텔 숲속 풀세트',
    badge: '추천 프리셋',
    minStage: 1,
    desc: '판타지 욕조·숲속 식탁·숲속 소파·옷걸이와 정원 연못까지 조화롭게 배치한 대표 스타일',
    items: [
      { catalogId: 'moss_rug', pos: [-2.1, 0.01, -1.6], rotY: 0 },
      { catalogId: 'forest_sofa', pos: [-2.1, 0, -2.0], rotY: 0 },
      { catalogId: 'fantasy_bath', pos: [2.25, 0, -2.05], rotY: -0.35 },
      { catalogId: 'forest_table', pos: [1.85, 0, 1.2], rotY: 0 },
      { catalogId: 'clutter_latte_tray', pos: [1.65, 0.82, 1.15], rotY: 0.25 },
      { catalogId: 'forest_rack', pos: [-2.85, 0, 1.45], rotY: 0.65 },
      { catalogId: 'clutter_kitty_cushion', pos: [-1.45, 0.02, -0.95], rotY: 0.4 },
      { catalogId: 'wall_forest_frame', pos: [-2.1, 2.05, -3.86], rotY: 0 },
      { catalogId: 'wall_vine_mirror', pos: [2.2, 1.95, -3.86], rotY: 0 },
      { catalogId: 'ceiling_cloud_chandelier', pos: [0, 3.55, -0.4], rotY: 0 },
      { catalogId: 'outdoor_sakura_tree', pos: [-4.2, 0, 6.4], rotY: 0.3 },
      { catalogId: 'outdoor_duck_pond', pos: [3.6, 0, 6.2], rotY: -0.2 },
      { catalogId: 'outdoor_cloud_lantern', pos: [1.65, 0, 4.9], rotY: 0 }
    ]
  },
  {
    id: 'preset_bakery_cafe',
    name: '🥐 햇살 가득 홈베이커리',
    badge: '감성 카페',
    minStage: 1,
    desc: '향긋한 에스프레소 홈바와 원목 식탁, 라떼 소품이 어우러진 따뜻한 브런치 하우스',
    items: [
      { catalogId: 'espresso_counter', pos: [-2.2, 0, -2.5], rotY: 0 },
      { catalogId: 'clutter_cloud_lamp', pos: [-2.65, 1.02, -2.5], rotY: 0 },
      { catalogId: 'wood_bookshelf', pos: [2.4, 0, -2.85], rotY: 0 },
      { catalogId: 'forest_table', pos: [0, 0, -0.5], rotY: 0 },
      { catalogId: 'clutter_latte_tray', pos: [-0.35, 0.82, -0.48], rotY: 0.15 },
      { catalogId: 'clutter_bread_basket', pos: [0.42, 0.82, -0.52], rotY: -0.2 },
      { catalogId: 'moss_rug', pos: [0, 0.01, -0.5], rotY: 0 },
      { catalogId: 'clutter_herb_pot', pos: [-3.3, 0, 1.8], rotY: 0 },
      { catalogId: 'wall_ fairy_sconce', pos: [-2.2, 2.15, -3.86], rotY: 0 },
      { catalogId: 'ceiling_hanging_ivy', pos: [0, 3.55, -0.5], rotY: 0 },
      { catalogId: 'outdoor_picnic_set', pos: [-2.8, 0, 6.1], rotY: 0.2 }
    ]
  },
  {
    id: 'preset_dreamy_loft',
    name: '🌙 별빛 구름 코지 침실',
    badge: '포근 휴식',
    minStage: 1,
    desc: '구름 캐노피 침대와 보들 이끼꽃 러그, 무드등이 어우러진 포근한 힐링 침실',
    items: [
      { catalogId: 'moss_rug', pos: [-1.6, 0.01, -1.5], rotY: 0 },
      { catalogId: 'cloud_bed', pos: [-1.8, 0, -1.75], rotY: 0 },
      { catalogId: 'forest_sofa', pos: [2.1, 0, -1.8], rotY: -0.45 },
      { catalogId: 'forest_rack', pos: [2.5, 0, 1.35], rotY: -0.7 },
      { catalogId: 'clutter_storybook_candle', pos: [-0.3, 0, -2.5], rotY: 0.2 },
      { catalogId: 'clutter_kitty_cushion', pos: [1.3, 0.02, -0.8], rotY: -0.4 },
      { catalogId: 'wall_vine_mirror', pos: [0.2, 1.95, -3.86], rotY: 0 },
      { catalogId: 'ceiling_cloud_chandelier', pos: [-0.4, 3.55, -1.2], rotY: 0 },
      { catalogId: 'outdoor_sakura_tree', pos: [3.8, 0, 6.5], rotY: -0.4 }
    ]
  }
];

export const AVATAR_SPECIES = [
  { id: 'otter', name: '보바 수달', earStyle: 'round', bodyTint: '#D8A47F', img: './assets/characters/char_01_boba_otter.png' },
  { id: 'bunny', name: '밀크 토끼', earStyle: 'bunny', bodyTint: '#FFF5EB', img: './assets/characters/char_01_bunny.png' },
  { id: 'sheep', name: '포근 양', earStyle: 'fluffy', bodyTint: '#FAF0E4', img: './assets/characters/char_02_sheep.png' },
  { id: 'shiba', name: '콩가루 시바', earStyle: 'pointed', bodyTint: '#F2B872', img: './assets/characters/char_03_shiba.png' },
  { id: 'duck', name: '유자 오리', earStyle: 'tuft', bodyTint: '#FFE26A', img: './assets/characters/char_04_duck.png' },
  { id: 'alpaca', name: '구름 알파카', earStyle: 'alpaca', bodyTint: '#F7EEFF', img: './assets/characters/char_08_cloud_alpaca.png' }
];

export const AVATAR_OUTFITS = [
  { id: 'apron', name: '우동호텔 앞치마', desc: '포근한 레이스 원목지기 앞치마' },
  { id: 'cardigan', name: '크림 꽈배기 가디건', desc: '따뜻한 울 니트와 목도리 핏' },
  { id: 'overalls', name: '정원사 멜빵바지', desc: '화분 가꾸기 좋은 활동성 멜빵룩' },
  { id: 'cape', name: '숲속 리본 케이프', desc: '동화 속 주인공 같은 둥근 망토' }
];

export const AVATAR_HATS = [
  { id: 'sprout', name: '새싹 베레모' },
  { id: 'bonnet', name: '밀짚 레이스 보닛' },
  { id: 'cloud_pin', name: '몽글 구름 머리핀' },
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
