// petit-hyper-addiction-data.js — AQUARIA v51 『극한 중독 5대 하드코어 도파민 루프 (Hyper-Addiction Core Engine)』 통합 데이터 카탈로그
// 1) 심해 3층 수심 익스트랙션 & 거대 현상수배 보스  2) 90초 황금 야간 식당 피크타임 러시  3) 12종 3택 1 해신의 축복 로그라이트 유물
// 4) 발라트로식 가구·수족관 세트 곱연산(×배수) 시너지 도감  5) +10강 진주 스타 세공 & 산호 재련  6) 상단 상시 다음 해금 티저 사슬

// ==================== STEP 1: 심해 3층 수심 존 · 위험 생물 · 거대 현상수배 보스 ====================
export const DEEP_SEA_DEPTH_TIERS = [
  {
    tier: 1,
    minDepthM: 0,
    maxDepthM: 30,
    yTop: 3.0,
    yBottom: -4.5,
    name: '1층 햇살 산호초',
    dangerStars: '★☆☆',
    fogHex: '#0A4F68',
    ambientHex: '#72EFDD',
    drainPerSec: 2.04,
    bubbleRefillPct: 10,
    valueMultLabel: '기본 1x~3x',
    reqStarLevel: 0
  },
  {
    tier: 2,
    minDepthM: 30,
    maxDepthM: 80,
    yTop: -4.5,
    yBottom: -17.5,
    name: '2층 황혼 암초 해구',
    dangerStars: '★★☆',
    fogHex: '#071E4A',
    ambientHex: '#3A86FF',
    drainPerSec: 1.80,
    bubbleRefillPct: 15,
    valueMultLabel: '희귀 5x~15x',
    reqStarLevel: 2
  },
  {
    tier: 3,
    minDepthM: 80,
    maxDepthM: 150,
    yTop: -17.5,
    yBottom: -34.0,
    name: '3층 심연의 고대 유적',
    dangerStars: '★★★',
    fogHex: '#17072E',
    ambientHex: '#C77DFF',
    drainPerSec: 1.70,
    bubbleRefillPct: 16,
    valueMultLabel: '전설 15x~50x & 보스',
    reqStarLevel: 4
  },
  {
    tier: 4,
    minDepthM: 150,
    maxDepthM: 220,
    yTop: -34.0,
    yBottom: -48.0,
    name: '4층 자수정 수정 동굴',
    dangerStars: '★★★★',
    fogHex: '#1B0638',
    ambientHex: '#E0AAFF',
    drainPerSec: 1.56,
    bubbleRefillPct: 23,
    valueMultLabel: '신화 40x~80x & 수정 광맥',
    reqStarLevel: 6
  },
  {
    tier: 5,
    minDepthM: 220,
    maxDepthM: 300,
    yTop: -48.0,
    yBottom: -64.0,
    name: '5층 고대 수도 아틀란티스',
    dangerStars: '★★★★★',
    fogHex: '#041E42',
    ambientHex: '#00F5D4',
    drainPerSec: 1.50,
    bubbleRefillPct: 24,
    valueMultLabel: '태초 80x~150x & 수호신',
    reqStarLevel: 8
  }
];

export const DEEP_SEA_TIER_LOOT_SPECS = [
  // 1층 (0~30m)
  { id: 'fish_coral_clown', tier: 1, name: '산호 흰동가리', iconKey: 'fish', glbKey: 'fish_clown_tropical', scale: 1.05, speed: 2.2, baseValue: 180, tintHex: null },
  { id: 'fish_blue_tang', tier: 1, name: '사파이어 블루탱', iconKey: 'fish', glbKey: 'fish', scale: 1.18, speed: 2.5, baseValue: 260, tintHex: '#00B4D8' },
  { id: 'fish_udon_puffer', tier: 1, name: '통통 황금복어', iconKey: 'puffer_bomb', glbKey: 'prop_golden_puffer_bomb', scale: 0.95, speed: 2.0, baseValue: 340, tintHex: null },

  // 2층 (30~80m)
  { id: 'fish_golden_tang', tier: 2, name: '황금 나비돔', iconKey: 'fish', glbKey: 'fish_clown_tropical', scale: 1.28, speed: 2.9, baseValue: 920, tintHex: '#FFD166' },
  { id: 'fish_ruby_seahorse', tier: 2, name: '루비 해마', iconKey: 'seahorse_carriage', glbKey: 'carriage_golden_seahorse_chest', scale: 0.55, speed: 2.8, baseValue: 1450, tintHex: '#FF5C77' },
  { id: 'fish_crystal_jelly', tier: 2, name: '은하수 만타가오리', iconKey: 'speed_buff', glbKey: 'fish_manta_vivid', scale: 1.08, speed: 3.0, baseValue: 2200, tintHex: '#48CAE4' },

  // 3층 (80~150m — 단가 15배~50배 초고가치 전설 어종 & 고대 황금 보물상자!)
  { id: 'fish_abyssal_coelacanth', tier: 3, name: '황금 심연 실러캔스', iconKey: 'fish', glbKey: 'fish', scale: 1.68, speed: 3.3, baseValue: 3800, tintHex: '#FFD166' },
  { id: 'fish_neon_oarfish', tier: 3, name: '네온 크리스탈 산갈치', iconKey: 'whale', glbKey: 'fish_manta_vivid', scale: 1.38, speed: 3.6, baseValue: 6400, tintHex: '#00F5D4' },
  { id: 'chest_ancient_gold', tier: 3, isChest: true, name: '고대 심연 황금 보물함', iconKey: 'shop', glbKey: 'ui_otter_treasure_chest', scale: 1.75, speed: 0.4, baseValue: 9500, tintHex: '#FFE66D' }
];

export const DEEP_SEA_HAZARD_SPECS = [
  {
    id: 'hazard_electric_jelly',
    tier: 2,
    name: '전기 해파리',
    iconKey: 'electric_jelly',
    glbKey: 'hat_jellyfish',
    scale: 2.1,
    speed: 2.7,
    oxygenDamage: 15,
    tintHex: '#00F5D4'
  },
  {
    id: 'hazard_mine_puffer',
    tier: 2,
    name: '가시 기뢰 복어',
    iconKey: 'puffer_bomb',
    glbKey: 'prop_golden_puffer_bomb',
    scale: 1.85,
    speed: 2.2,
    oxygenDamage: 15,
    tintHex: '#FF4D6D'
  },
  {
    id: 'hazard_shadow_shark',
    tier: 3,
    name: '심연 그림자 상어',
    iconKey: 'whale',
    glbKey: 'fish_whale_chibi',
    scale: 0.42,
    speed: 4.5,
    oxygenDamage: 18,
    tintHex: '#9D4EDD'
  }
];

export const DEEP_SEA_BOSS_BOUNTIES = [
  {
    id: 'boss_neon_golden_whale',
    name: '심연의 제왕: 네온 황금 대왕고래',
    subtitle: '80~150m 심연 유적 지배자 · 현상금 38,000 코인',
    iconKey: 'boss_bounty',
    glbKey: 'fish_whale_chibi',
    scale: 0.88,
    maxHp: 7400,
    recStarLevel: 6,
    fightDrainPerSec: 1.88,
    bountyCoins: 38000,
    bountyDew: 160,
    oxygenHit: 16,
    tintHex: '#FFE66D',
    chargeInterval: 5.2
  },
  {
    id: 'boss_crystal_kraken_manta',
    name: '심연의 폭군: 크리스탈 크라켄 가오리',
    subtitle: '초심해 아틀란티스 수호신 · 현상금 55,000 코인',
    iconKey: 'abyss_core',
    glbKey: 'fish_manta_vivid',
    scale: 2.15,
    maxHp: 11200,
    recStarLevel: 8,
    fightDrainPerSec: 1.82,
    bountyCoins: 55000,
    bountyDew: 240,
    oxygenHit: 18,
    tintHex: '#C77DFF',
    chargeInterval: 4.6
  }
];

// ==================== STEP 2: 90초 황금 야간 피크타임 서빙 러시 특선 메뉴 ====================
export const NIGHT_RUSH_DISH_CATALOG = [
  {
    id: 'rush_berry_tart',
    name: '루비 산호 열매 플래터',
    iconKey: 'peach',
    glbKey: 'drink_coral_hibiscus_ade',
    ingredientIds: ['fruit_golden_mango', 'fruit_ruby_apple', 'fruit_coral_peach', 'herb_berry', 'golden_rice'],
    basePrice: 320,
    dewTip: 4,
    tierBadge: '기본 과일 특선'
  },
  {
    id: 'rush_greenhouse_matcha',
    name: '온실 황금 말차 디저트 코스',
    iconKey: 'drink_matcha',
    glbKey: 'drink_matcha_pearl_latte',
    ingredientIds: ['honey_carrot', 'star_berry', 'honey_pumpkin', 'petal_golden_starlight', 'petal_aurora_gradient'],
    basePrice: 540,
    dewTip: 6,
    tierBadge: '온실 농원 특선'
  },
  {
    id: 'rush_reef_sushi',
    name: '햇살 산호초 모둠 초밥',
    iconKey: 'fish',
    glbKey: 'drink_yuzu_clam_teapot',
    ingredientIds: ['fish_coral_clown', 'fish_blue_tang', 'fish_udon_puffer', 'fish_cloud_carp'],
    basePrice: 780,
    dewTip: 8,
    tierBadge: '심해 1층 특선'
  },
  {
    id: 'rush_twilight_steak',
    name: '황혼 루비해마·나비돔 스테이크',
    iconKey: 'drink_parfait',
    glbKey: 'drink_mango_cream_parfait',
    ingredientIds: ['fish_golden_tang', 'fish_ruby_seahorse', 'fish_crystal_jelly', 'fish_star_koi'],
    basePrice: 1850,
    dewTip: 14,
    tierBadge: '심해 2층 고급 요리'
  },
  {
    id: 'rush_abyss_emperor_feast',
    name: '심연 실러캔스 황제 사시미 만찬',
    iconKey: 'boss_bounty',
    glbKey: 'drink_mango_cream_parfait',
    ingredientIds: ['fish_abyssal_coelacanth', 'fish_neon_oarfish', 'fish_abyss_lantern', 'boss_neon_golden_whale', 'boss_crystal_kraken_manta'],
    basePrice: 5200,
    dewTip: 28,
    tierBadge: '심해 3층 전설 만찬'
  }
];

export const RUSH_MULTIPLIER_TIERS = [1.0, 1.5, 2.0, 3.5, 5.0, 7.5, 10.0];

// ==================== STEP 3: 3택 1 해신의 축복 로그라이트 유물 카드 (12종 사기 시너지 풀) ====================
export const ROGUELITE_BLESSING_RELICS = [
  {
    id: 'relic_chain_lightning_harpoon',
    name: '뇌전 체인 작살',
    tag: '심해 사냥 · 연쇄 번개',
    rarity: 'LEGENDARY',
    iconKey: 'harpoon',
    accentHex: '#00F5D4',
    desc: '작살이 물고기나 보스에 명중하면 반경 4.5m 내 다른 물고기 최대 3마리에게 번개가 튀어 한 방에 연쇄 포획합니다!'
  },
  {
    id: 'relic_blackhole_golden_net',
    name: '블랙홀 황금 어망',
    tag: '심해 사냥 · 중력 흡수',
    rarity: 'LEGENDARY',
    iconKey: 'bubble_net',
    accentHex: '#FFD166',
    desc: '버블 어망 발사 시 2초간 황금 소용돌이가 생성되어 주변 물고기와 황금 보물상자를 그물 중앙으로 강하게 끌어당겨 싹쓸이합니다!'
  },
  {
    id: 'relic_midas_golden_touch',
    name: '미다스의 황금 손길',
    tag: '하이리스크 · 황금 변이 45%',
    rarity: 'MYTHIC',
    iconKey: 'coin',
    accentHex: '#FFB703',
    desc: '행동 기운 소모가 1.5배 늘어나는 대신, 과일나무·온실·심해에서 황금 돌연변이(단가 8배!) 출현 확률이 45%로 폭증합니다!'
  },
  {
    id: 'relic_supersonic_jet_fins',
    name: '초음속 제트 오리발',
    tag: '기동성 · 무적 회피',
    rarity: 'EPIC',
    iconKey: 'speed_buff',
    accentHex: '#48CAE4',
    desc: '수영 및 달리기 속도 +60% 증가! 수중 부스터 대시 쿨타임이 절반으로 줄고 위험 생물 피격 무적 시간이 대폭 증가합니다.'
  },
  {
    id: 'relic_puffer_gambler_dice',
    name: '복어 도박사의 주사위',
    tag: '대박 복제 · ×4배 드랍',
    rarity: 'LEGENDARY',
    iconKey: 'puffer_bomb',
    accentHex: '#FF4D6D',
    desc: '모든 농작물 수확·광석 채굴·심해 어종 포획 시 30% 확률로 획득량이 ×4배로 대박 복제됩니다!'
  },
  {
    id: 'relic_infinite_oxygen_veil',
    name: '무한 산소 방울막',
    tag: '심해 생존 · 산소 흡혈',
    rarity: 'LEGENDARY',
    iconKey: 'deepsea',
    accentHex: '#80FFDB',
    desc: '심해 산소 소모 속도가 40% 감소하고, 물고기를 포획할 때마다 산소를 +6%씩 즉시 흡혈 회복해 무한 잠수 빌드가 가능해집니다!'
  },
  {
    id: 'relic_frenzy_night_chef',
    name: '야간 식당 광란의 셰프',
    tag: '야간 러시 · 시작 x3.0',
    rarity: 'MYTHIC',
    iconKey: 'night_rush',
    accentHex: '#FF9F1C',
    desc: '90초 황금 야간 식당 영업 시 조리가 즉시 완성되며, 시작부터 RUSH MULTIPLIER x3.0 상태로 출발합니다!'
  },
  {
    id: 'relic_giant_slayer_tip',
    name: '거인 사냥꾼의 작살촉',
    tag: '보스 토벌 · 약점 강타',
    rarity: 'EPIC',
    iconKey: 'boss_bounty',
    accentHex: '#C77DFF',
    desc: '심해 현상수배 거대 보스에게 입히는 피해량이 ×2.4배로 증가하고, 명중 시 보스의 돌진을 잠시 경직시킵니다!'
  },
  {
    id: 'relic_magnetic_treasure_eddy',
    name: '해신 보물 자석 소용돌이',
    tag: '익스트랙션 · 생환 보너스 2배',
    rarity: 'EPIC',
    iconKey: 'compass',
    accentHex: '#56CFE1',
    desc: '상승 탈출 기류 포털로 무사 생환할 때 받는 익스트랙션 보너스 코인과 진주 이슬이 ×2.2배로 증폭됩니다!'
  },
  {
    id: 'relic_golden_harvest_cloud',
    name: '대풍년 산호 비구름',
    tag: '온실 농장 · 연쇄 숙성',
    rarity: 'EPIC',
    iconKey: 'watering',
    accentHex: '#80ED99',
    desc: '온실 텃밭에 물을 줄 때 50% 확률로 즉시 열매가 완숙되며 희귀 교배 꽃잎을 추가 획득합니다!'
  },
  {
    id: 'relic_pearl_pinata_bell',
    name: '연쇄 잭팟 진주 종',
    tag: '도파민 폭발 · 5회마다 보너스',
    rarity: 'EPIC',
    iconKey: 'tambourine',
    accentHex: '#FF8FA3',
    desc: '수확·포획·야간 서빙을 5회 달성할 때마다 황금 코인 1,500G와 진주 이슬 +15가 터지는 잭팟 종이 울립니다!'
  },
  {
    id: 'relic_aegis_bubble_armor',
    name: '심연의 방탄 거품갑옷',
    tag: '위험 방어 · 산소 타격 면역',
    rarity: 'EPIC',
    iconKey: 'umbrella',
    accentHex: '#90F1EF',
    desc: '심해 잠수마다 전기 해파리·상어·보스의 충돌 피해를 2회까지 산소 손실 0%로 완벽 방어합니다!'
  }
];

// ==================== STEP 4: 발라트로식 곱연산(×배수) 세트 컬렉션 시너지 도감 & 자본주의 메가 해금 ====================
export const SYNERGY_SET_DEFINITIONS = [
  // [A] 조경 & 인테리어 배치 세트 3종
  {
    id: 'syn_sunflower_farm',
    group: 'landscape',
    name: '황금 해바라기 농원 세트',
    iconKey: 'sunflower',
    mult: 1.5,
    effectTitle: '온실 농작물·과일·요리 수익 영구 × 1.5배',
    reqDesc: '해바라기/들꽃 3개 + 꽃나무/과일나무 2그루 + 울타리/조경 2개 이상 배치',
    evaluate: (state) => {
      const placed = [...(state.planetPlaced || []), ...(state.indoorPlaced || [])];
      const flowers = placed.filter((p) => /flower|monstera/i.test(p.catalogId)).length;
      const trees = (state.plantedTrees || []).length + placed.filter((p) => /tree/i.test(p.catalogId)).length;
      const fences = placed.filter((p) => /fence|rug|fountain|bench|stool/i.test(p.catalogId)).length;
      const score = Math.min(1, (Math.min(3, flowers) + Math.min(2, trees) + Math.min(2, fences)) / 7);
      return { active: (flowers >= 3 && trees >= 2 && fences >= 2) || Boolean(state.hyperAddiction?.unlockedQuickSets?.includes('syn_sunflower_farm')), progress: score, detail: `꽃 ${flowers}/3 · 나무 ${trees}/2 · 울타리/소품 ${fences}/2` };
    },
    quickBuildCost: 2200
  },
  {
    id: 'syn_royal_pearl_bedroom',
    group: 'landscape',
    name: '로열 진주 침실 세트',
    iconKey: 'penthouse_2f',
    mult: 1.8,
    effectTitle: '기운 회복 속도 2배 & 마을 임대 수익 영구 × 1.8배',
    reqDesc: '조개/캐노피 침대 1개 + 스윙체어/소파 1개 + 별 러그/거울 1개 이상 배치',
    evaluate: (state) => {
      const placed = [...(state.planetPlaced || []), ...(state.indoorPlaced || [])];
      const beds = placed.filter((p) => /bed/i.test(p.catalogId)).length;
      const chairs = placed.filter((p) => /swing|sofa|lounger|bench|throne/i.test(p.catalogId)).length;
      const decos = placed.filter((p) => /rug|mirror|table|fountain/i.test(p.catalogId)).length;
      const score = Math.min(1, (Math.min(1, beds) + Math.min(1, chairs) + Math.min(1, decos)) / 3);
      return { active: (beds >= 1 && chairs >= 1 && decos >= 1) || Boolean(state.hyperAddiction?.unlockedQuickSets?.includes('syn_royal_pearl_bedroom')), progress: score, detail: `침대 ${beds}/1 · 스윙체어/소파 ${chairs}/1 · 러그/조명 ${decos}/1` };
    },
    quickBuildCost: 3400
  },
  {
    id: 'syn_luxury_abyss_resort',
    group: 'landscape',
    name: '심해 럭셔리 리조트 세트',
    iconKey: 'synergy_mult',
    mult: 2.2,
    effectTitle: '야간 피크타임 VIP 부호 손님 2배 & 서빙 매출 영구 × 2.2배',
    reqDesc: '분수/정자/별채 중 1개 + 썬베드/스윙체어 2개 이상 배치',
    evaluate: (state) => {
      const placed = [...(state.planetPlaced || []), ...(state.indoorPlaced || [])];
      const landmarks = placed.filter((p) => /fountain|gazebo|cabin|throne/i.test(p.catalogId)).length;
      const loungers = placed.filter((p) => /lounger|swing|sofa/i.test(p.catalogId)).length;
      const score = Math.min(1, (Math.min(1, landmarks) + Math.min(2, loungers)) / 3);
      return { active: (landmarks >= 1 && loungers >= 2) || Boolean(state.hyperAddiction?.unlockedQuickSets?.includes('syn_luxury_abyss_resort')), progress: score, detail: `분수/정자 ${landmarks}/1 · 리조트 베드 ${loungers}/2` };
    },
    quickBuildCost: 5800
  },

  // [B] 아쿠아 생태 수족관 컬렉션 배수 3종
  {
    id: 'syn_aqua_coral_fish',
    group: 'aquarium',
    name: '산호초 열대어 컬렉션',
    iconKey: 'fish',
    mult: 1.4,
    effectTitle: '전체 코인 수익 곱연산 × 1.4배',
    reqDesc: '아쿠아 생태 수족관에 어류 3종 이상 기증',
    evaluate: (state) => {
      const donated = state.socialAquaria?.donatedExhibits || [];
      const fishCnt = donated.filter((id) => id.startsWith('fish_')).length;
      return { active: fishCnt >= 3, progress: Math.min(1, fishCnt / 3), detail: `기증 어류 ${fishCnt}/3종` };
    }
  },
  {
    id: 'syn_aqua_deep_luminous',
    group: 'aquarium',
    name: '심해 발광 생태 & 고대 유물 컬렉션',
    iconKey: 'aquarium',
    mult: 2.0,
    effectTitle: '전체 코인 수익 곱연산 × 2.0배',
    reqDesc: '아쿠아 생태 수족관에 총 8종 이상(어류·교배꽃·화석) 기증',
    evaluate: (state) => {
      const cnt = (state.socialAquaria?.donatedExhibits || []).length;
      return { active: cnt >= 8, progress: Math.min(1, cnt / 8), detail: `총 기증 ${cnt}/8종` };
    }
  },
  {
    id: 'syn_aqua_abyss_boss_tank',
    group: 'aquarium',
    name: '전설의 심연 보스 메인 수조',
    iconKey: 'boss_bounty',
    mult: 3.5,
    effectTitle: '전체 수익 × 3.5배 & 수족관 입장료 수익 3배 폭증!',
    reqDesc: '심해 3층 거대 현상수배 보스(네온 황금 대왕고래 또는 크라켄 가오리) 포획!',
    evaluate: (state) => {
      const bosses = state.hyperAddiction?.defeatedBossIds || [];
      const donated = state.socialAquaria?.donatedExhibits || [];
      const hasBoss = bosses.length >= 1 || donated.some((id) => id.startsWith('boss_'));
      return { active: hasBoss, progress: hasBoss ? 1 : 0, detail: hasBoss ? '보스 메인 수조 영구 가동 중!' : '심해 3층 보스 1종 포획 필요' };
    }
  }
];

export const CAPITALIST_PRESTIGE_UNLOCKS = [
  {
    id: 'prestige_2f_penthouse',
    name: '초호화 2층 크리스탈 펜트하우스 증축',
    iconKey: 'penthouse_2f',
    costCoins: 35000,
    multBonus: 1.6,
    desc: '내 소라 하우스를 2층 크리스탈 펜트하우스로 즉시 승격하고 전체 수익 ×1.6배 위상 보너스를 획득합니다!'
  },
  {
    id: 'prestige_secret_biodome_2',
    name: '제2 비밀 황금 온실 바이오돔 개방',
    iconKey: 'subdome',
    costCoins: 95000,
    multBonus: 2.0,
    desc: '황금 프리즘 작물이 자라나는 비밀 바이오돔 수익권을 개방하여 전체 수익 ×2.0배 및 분당 자동 배당금이 폭증합니다!'
  },
  {
    id: 'prestige_golden_neon_submarine',
    name: '전설의 황금 네온 잠수함 건조',
    iconKey: 'golden_sub',
    costCoins: 250000,
    multBonus: 3.0,
    desc: '아쿠아리아 최고 부호의 상징! 마을 정류장에 황금 네온 오라가 빛나며 전체 수익 ×3.0배 신화 배수가 영구 적용됩니다!'
  }
];

// ==================== STEP 5: 진주 대장간 +1강 ~ +10강 스타 세공 & 산호 재련 ====================
export const STAR_FORGE_GEARS = [
  { id: 'harpoon', name: '아쿠아 로프 작살총', iconKey: 'harpoon', statLabel: '작살 공격력 & 사거리' },
  { id: 'bubble_net', name: '황금 버블 어망', iconKey: 'bubble_net', statLabel: '포획 반경 & 다중 포획' },
  { id: 'watering', name: '소라 물뿌리개', iconKey: 'watering', statLabel: '온실 축복 & 황금 작물 확률' },
  { id: 'hand', name: '만능 진주 채집 장갑', iconKey: 'hand', statLabel: '채집 추가 드랍 & 행운' }
];

export const STAR_FORGE_TIER_TABLE = [
  { targetLv: 1, baseRate: 95, pityStep: 50, coinCost: 350, dewCost: 0, powerMult: 1.18, auraTitle: '진주 연마 (+1)' },
  { targetLv: 2, baseRate: 88, pityStep: 50, coinCost: 900, dewCost: 8, powerMult: 1.38, auraTitle: '해류 각인 (+2)' },
  { targetLv: 3, baseRate: 78, pityStep: 35, coinCost: 2500, dewCost: 24, powerMult: 1.65, auraTitle: '아쿠아 물방울 오라 개방! (+3)' },
  { targetLv: 4, baseRate: 68, pityStep: 35, coinCost: 7000, dewCost: 60, powerMult: 1.95, auraTitle: '심해 파동 증폭 (+4)' },
  { targetLv: 5, baseRate: 56, pityStep: 35, coinCost: 20000, dewCost: 130, powerMult: 2.35, auraTitle: '찬란한 황금 스파크 오라 개방! (+5)' },
  { targetLv: 6, baseRate: 46, pityStep: 35, coinCost: 58000, dewCost: 245, powerMult: 2.80, auraTitle: '황금 번개 공명 (+6)' },
  { targetLv: 7, baseRate: 42, pityStep: 50, coinCost: 155000, dewCost: 480, powerMult: 3.45, auraTitle: '네온 시안-핑크 오로라 검기 개방! (+7)' },
  { targetLv: 8, baseRate: 35, pityStep: 50, coinCost: 410000, dewCost: 760, powerMult: 4.20, auraTitle: '초심해 오로라 폭주 (+8)' },
  { targetLv: 9, baseRate: 30, pityStep: 50, coinCost: 1050000, dewCost: 1220, powerMult: 5.10, auraTitle: '해신의 권능 임계 (+9)' },
  { targetLv: 10, baseRate: 25, pityStep: 50, coinCost: 2400000, dewCost: 1980, powerMult: 6.80, auraTitle: 'MAX 전설의 심해 신화 성운 오라! (+10)' }
];

// STEP 4 (v59): 30일+ 장기 성장 밸런스를 위한 곱연산 수익 체감 소프트캡 (단일 소스)
export function applyEconomySoftCap(rawMult) {
  const v = Number(rawMult);
  if (!Number.isFinite(v) || v <= 1.0) return 1.0;
  if (v <= 2.5) return Number(v.toFixed(2));
  return Number((2.5 + Math.pow(v - 2.5, 0.42) * 0.95).toFixed(2));
}

export const CORAL_REFORGE_POTENTIALS = [
  { id: 'pot_triple_harvest', grade: 'LEGENDARY', hex: '#FFB703', text: '전설: 수확·채집 시 35% 확률로 아이템 +3개 추가 드랍!' },
  { id: 'pot_giant_homing_spear', grade: 'LEGENDARY', hex: '#00F5D4', text: '전설: 작살·어망 발사체 크기 2배 & 강력 자동 유도!' },
  { id: 'pot_boss_executioner', grade: 'LEGENDARY', hex: '#C77DFF', text: '전설: 심해 현상수배 보스 & 전설어 피해량 +75%!' },
  { id: 'pot_golden_mutation', grade: 'LEGENDARY', hex: '#FFE66D', text: '전설: 황금 돌연변이(단가 8배) 발견 확률 +25%!' },
  { id: 'pot_night_vip_tip', grade: 'EPIC', hex: '#FF758F', text: '영웅: 90초 황금 야간 식당 서빙 매출 +45%!' },
  { id: 'pot_oxygen_saver', grade: 'EPIC', hex: '#72EFDD', text: '영웅: 심해 2~3층 산소 소모량 -25% 감소!' }
];
