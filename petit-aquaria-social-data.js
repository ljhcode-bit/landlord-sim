// petit-aquaria-social-data.js — AQUARIA v48 Original Marine Social · Grand Aquarium · Night Market · Minigames · Submarine Tea House Data Catalog
// 100% 아쿠아리아 고유 세계관(바닷속 유리 어항 & 심해 산호초 생태계) 오리지널 명칭 및 데이터

export const AQUA_GRAND_AQUARIUM_POS = { x: -15.5, z: -34.5 };
export const VILLAGE_SUBMARINE_BUS_POS = { x: 16.5, z: 18.2 };

// ==================== STEP 1: 아쿠아 생태 수족관 & 심해 유물 전시돔 기증 카탈로그 ====================
export const AQUA_GRAND_AQUARIUM_EXHIBITS = [
  // [A] 중앙 원통형 크리스탈 메인 수조 & 해저 유리 터널 — 살아 헤엄치는 3D 어류 7종
  {
    id: 'fish_coral_clown',
    category: 'fish',
    name: '산호 흰동가리',
    iconKey: 'fish',
    glbKey: 'fish_clown_tropical',
    swimScale: 0.95,
    swimRadius: 3.1,
    swimHeight: 2.3,
    swimSpeed: 0.85,
    tintHex: null,
    rewardStamps: 3,
    rewardCoins: 240,
    rewardDew: 15,
    desc: '따스한 말미잘 사이를 톡톡 누비는 주황 줄무늬 귀염둥이 물고기예요.'
  },
  {
    id: 'fish_blue_tang',
    category: 'fish',
    name: '사파이어 블루탱',
    iconKey: 'fish',
    glbKey: 'fish',
    swimScale: 1.08,
    swimRadius: 3.8,
    swimHeight: 3.1,
    swimSpeed: 0.95,
    tintHex: '#00B4D8',
    rewardStamps: 4,
    rewardCoins: 310,
    rewardDew: 20,
    desc: '맑은 심해 사파이어 빛깔로 원통 수조를 시원하게 수놓는 열대어예요.'
  },
  {
    id: 'fish_golden_tang',
    category: 'fish',
    name: '황금 나비돔',
    iconKey: 'fish',
    glbKey: 'fish_clown_tropical',
    swimScale: 1.15,
    swimRadius: 4.2,
    swimHeight: 3.8,
    swimSpeed: 0.78,
    tintHex: '#FFD166',
    rewardStamps: 5,
    rewardCoins: 390,
    rewardDew: 25,
    desc: '햇살이 스며든 듯 황금빛 지느러미를 반짝이며 유영하는 희귀 나비돔이에요.'
  },
  {
    id: 'fish_udon_puffer',
    category: 'fish',
    name: '통통 황금복어',
    iconKey: 'puffer_bomb',
    glbKey: 'prop_golden_puffer_bomb',
    swimScale: 0.82,
    swimRadius: 2.7,
    swimHeight: 1.9,
    swimSpeed: 0.62,
    tintHex: null,
    rewardStamps: 5,
    rewardCoins: 420,
    rewardDew: 25,
    desc: '동글동글 볼을 부풀리며 물방울을 뿜는 수족관 최고의 인기 마스코트예요.'
  },
  {
    id: 'fish_ruby_seahorse',
    category: 'fish',
    name: '루비 해마',
    iconKey: 'seahorse_carriage',
    glbKey: 'carriage_golden_seahorse_chest',
    swimScale: 0.42,
    swimRadius: 2.4,
    swimHeight: 2.9,
    swimSpeed: 0.56,
    tintHex: '#FF5C77',
    rewardStamps: 7,
    rewardCoins: 560,
    rewardDew: 35,
    desc: '산호 기둥 주변에서 우아하게 수직 유영하는 루비빛 왕실 해마예요.'
  },
  {
    id: 'fish_crystal_jelly',
    category: 'fish',
    name: '은하수 만타가오리',
    iconKey: 'speed_buff',
    glbKey: 'fish_manta_vivid',
    swimScale: 0.88,
    swimRadius: 4.6,
    swimHeight: 4.8,
    swimSpeed: 0.68,
    tintHex: null,
    rewardStamps: 9,
    rewardCoins: 750,
    rewardDew: 45,
    desc: '해저 유리 터널 머리 위를 거대한 날개처럼 유영하는 환상의 만타가오리예요.'
  },
  {
    id: 'fish_abyss_lantern',
    category: 'fish',
    name: '초롱 심해 대왕어',
    iconKey: 'whale',
    glbKey: 'fish_manta_vivid',
    swimScale: 1.06,
    swimRadius: 4.9,
    swimHeight: 5.4,
    swimSpeed: 0.58,
    tintHex: '#FFD166',
    rewardStamps: 12,
    rewardCoins: 980,
    rewardDew: 60,
    desc: '초심해 해구에서만 발견되는 찬란한 황금 발광 대왕 어류예요.'
  },
  {
    id: 'boss_neon_golden_whale',
    category: 'fish',
    name: '심연의 제왕: 네온 황금 대왕고래 (보스 수조)',
    iconKey: 'boss_bounty',
    glbKey: 'fish_whale_chibi',
    swimScale: 0.42,
    swimRadius: 3.4,
    swimHeight: 6.2,
    swimSpeed: 0.45,
    tintHex: '#FFE66D',
    rewardStamps: 30,
    rewardCoins: 25000,
    rewardDew: 180,
    desc: '심해 3층에서 포획한 현상수배 보스! 중앙 보스 수조에 영구 전시되며 수족관 입장료와 전체 시너지를 ×3.5배 폭증시킵니다!'
  },
  {
    id: 'boss_crystal_kraken_manta',
    category: 'fish',
    name: '심연의 폭군: 크리스탈 크라켄 가오리 (보스 수조)',
    iconKey: 'abyss_core',
    glbKey: 'fish_manta_vivid',
    swimScale: 1.25,
    swimRadius: 4.1,
    swimHeight: 6.6,
    swimSpeed: 0.52,
    tintHex: '#C77DFF',
    rewardStamps: 38,
    rewardCoins: 35000,
    rewardDew: 240,
    desc: '심연의 고대 유적을 지배하던 전설 보스! 수조 천장을 유영하며 압도적인 네온 오라를 내뿜습니다!'
  },

  // [B] 서쪽 온실 교배 희귀 산호꽃 전시관 5종
  {
    id: 'petal_golden_starlight',
    category: 'coral_flower',
    name: '황금 별빛 프리즘 꽃잎',
    iconKey: 'sunflower',
    glbKey: 'flower_sunflower_cluster',
    pedestalIndex: 0,
    tintHex: '#FFE66D',
    rewardStamps: 6,
    rewardCoins: 520,
    rewardDew: 30,
    desc: '서쪽 온실 교차 재배로 피어난 황금 프리즘 산호꽃 표본이에요.'
  },
  {
    id: 'petal_aurora_gradient',
    category: 'coral_flower',
    name: '오로라 그라데이션 유리 꽃잎',
    iconKey: 'flower',
    glbKey: 'item_crystal_flower',
    pedestalIndex: 1,
    tintHex: '#72EFDD',
    rewardStamps: 7,
    rewardCoins: 590,
    rewardDew: 35,
    desc: '청록빛 해류 오로라를 머금은 투명 유리 산호꽃이에요.'
  },
  {
    id: 'petal_nebula_galaxy',
    category: 'coral_flower',
    name: '심연의 은하수 네뷸라 꽃잎',
    iconKey: 'abyss_core',
    glbKey: 'item_crystal_flower',
    pedestalIndex: 2,
    tintHex: '#9D4EDD',
    rewardStamps: 8,
    rewardCoins: 680,
    rewardDew: 40,
    desc: '밤바다 플랑크톤 빛무리가 꽃잎마다 은은히 살아 숨 쉬어요.'
  },
  {
    id: 'petal_pink_diamond',
    category: 'coral_flower',
    name: '핑크 다이아몬드 진주 꽃잎',
    iconKey: 'shell',
    glbKey: 'flower_orange_lily_patch',
    pedestalIndex: 3,
    tintHex: '#FF70A6',
    rewardStamps: 8,
    rewardCoins: 640,
    rewardDew: 40,
    desc: '진주조개 자개빛이 겹겹이 맺힌 사랑스러운 분홍 보석꽃이에요.'
  },
  {
    id: 'petal_queens_rainbow',
    category: 'coral_flower',
    name: '전설의 아쿠아 여왕 크리스탈 꽃잎',
    iconKey: 'coral_crystal',
    glbKey: 'item_crystal_flower',
    pedestalIndex: 4,
    tintHex: '#00F5D4',
    rewardStamps: 14,
    rewardCoins: 1400,
    rewardDew: 80,
    desc: '아쿠아리아 생태계 최상위 교배로만 탄생하는 전설의 여왕 산호꽃이에요!'
  },

  // [C] 심해 고대 화석 & 진주 유물 홀 3종
  {
    id: 'fossil_ammonite',
    category: 'relic',
    name: '심해 암모나이트 화석',
    iconKey: 'rock_shell',
    glbKey: 'item_rainbow_shell',
    pedestalIndex: 0,
    tintHex: '#D4A373',
    rewardStamps: 7,
    rewardCoins: 580,
    rewardDew: 35,
    desc: '태고의 소용돌이 바다가 그대로 굳어진 황금 나선형 화석이에요.'
  },
  {
    id: 'relic_ancient_pearl',
    category: 'relic',
    name: '고대 진주 성배 유물',
    iconKey: 'purifier',
    glbKey: 'pearl_purifier',
    pedestalIndex: 1,
    tintHex: '#90F1EF',
    rewardStamps: 10,
    rewardCoins: 820,
    rewardDew: 50,
    desc: '고대 아쿠아리아 왕국의 맑은 생명수를 담던 영롱한 진주 성배예요.'
  },
  {
    id: 'kraken_black_pearl',
    category: 'relic',
    name: '밤바다 심연 흑진주 보주',
    iconKey: 'abyss_core',
    glbKey: 'item_abyss_core',
    pedestalIndex: 2,
    tintHex: '#7209B7',
    rewardStamps: 12,
    rewardCoins: 960,
    rewardDew: 60,
    desc: '초심해 해구의 압력이 빚어낸 신비로운 보랏빛 흑진주 결정체예요.'
  }
];

// ==================== STEP 1 & STEP 2: 수족관 기념품 부티크 5종 오리지널 해양 패션 세트 ====================
export const BOUTIQUE_MARINE_OUTFIT_SETS = [
  {
    id: 'set_jellyfish_cape',
    name: '둥실 발광 해파리 케이프 세트',
    badge: '발광 해파리 오라 + 투명 해파리 우산 포함',
    iconKey: 'umbrella',
    mannequinPos: { x: -8.2, z: 6.2 },
    stampCost: 8,
    coinCost: 1450,
    silkCost: 60,
    crystalCost: 3,
    auraHex: '#80FFDB',
    parts: {
      dress: 'jellyfish_cape_dress',
      acc: 'jellyfish_hood',
      face_acc: 'clam_cheek_sticker',
      hand_prop: 'jellyfish_umbrella',
      shoes: 'lace_boots'
    },
    dyes: {
      dress: ['#72EFDD', '#FF9EBB'],
      acc: ['#72EFDD', '#FF9EBB'],
      face_acc: ['#FF8FA3', '#90F1EF'],
      shoes: ['#80FFDB', '#FFFDF8']
    }
  },
  {
    id: 'set_brass_diver',
    name: '꼬마 잠수부 황동 고글 세트',
    badge: '클래식 황동 수심계 & 방수 잠수 고글',
    iconKey: 'deepsea',
    mannequinPos: { x: -4.2, z: 7.4 },
    stampCost: 7,
    coinCost: 1280,
    silkCost: 50,
    crystalCost: 2,
    auraHex: '#FFD166',
    parts: {
      dress: 'brass_diver_suit',
      acc: 'brass_captain_cap',
      face_acc: 'brass_diver_goggles',
      hand_prop: 'none',
      shoes: 'rain_boots'
    },
    dyes: {
      dress: ['#1D3557', '#FFD166'],
      acc: ['#1D3557', '#FFD166'],
      face_acc: ['#FFD166', '#48CAE4'],
      shoes: ['#F4D35E', '#1D3557']
    }
  },
  {
    id: 'set_manta_poncho',
    name: '만타가오리 후드 판초',
    badge: '달릴 때 해류를 타고 부드럽게 나부끼는 판초',
    iconKey: 'speed_buff',
    mannequinPos: { x: 0.0, z: 8.0 },
    stampCost: 9,
    coinCost: 1650,
    silkCost: 70,
    crystalCost: 3,
    auraHex: '#48CAE4',
    parts: {
      dress: 'manta_hood_poncho',
      acc: 'manta_starlight_cape',
      face_acc: 'waterproof_bandaid',
      hand_prop: 'pearl_ocarina',
      shoes: 'ribbon_flats'
    },
    dyes: {
      dress: ['#0077B6', '#80FFDB'],
      acc: ['#0077B6', '#90E0EF'],
      face_acc: ['#FFD166', '#FFFDF8'],
      shoes: ['#0096C7', '#FFFFFF']
    }
  },
  {
    id: 'set_pearl_frill',
    name: '진주 조개 프릴 드레스',
    badge: '영롱한 자개빛 프릴 스커트 & 산호 진주 화관',
    iconKey: 'shell',
    mannequinPos: { x: 4.2, z: 7.4 },
    stampCost: 10,
    coinCost: 1850,
    silkCost: 80,
    crystalCost: 4,
    auraHex: '#FFB3C6',
    parts: {
      dress: 'pearl_clam_frill_dress',
      acc: 'flower_crown',
      face_acc: 'clam_cheek_sticker',
      hand_prop: 'clam_tambourine',
      shoes: 'lace_boots'
    },
    dyes: {
      dress: ['#FFB3C6', '#FFFDF8'],
      acc: ['#FF9F9B', '#FFFDF5'],
      face_acc: ['#FF8FA3', '#90F1EF'],
      shoes: ['#FF8FA3', '#FFFDF8']
    }
  },
  {
    id: 'set_baby_otter',
    name: '아기 해달 털모자 멜빵 세트',
    badge: '동글 해달 귀 비니 + 핑크 가리비 포켓 + 해달 인형',
    iconKey: 'otter_plush',
    mannequinPos: { x: 8.2, z: 6.2 },
    stampCost: 9,
    coinCost: 1600,
    silkCost: 65,
    crystalCost: 3,
    auraHex: '#FFD166',
    parts: {
      dress: 'baby_otter_overalls',
      acc: 'otter_fur_beanie',
      face_acc: 'coral_glasses',
      hand_prop: 'baby_otter_plush',
      shoes: 'chunky_sneakers'
    },
    dyes: {
      dress: ['#C68B59', '#FFE5D9'],
      acc: ['#C68B59', '#FFF3E2'],
      face_acc: ['#FF6B7A', '#FFD166'],
      shoes: ['#9C734B', '#FFFDF8']
    }
  }
];

// 개별 소품 & 얼굴 장식 단품 교환 목록 (바다 비단실 / 산호 결정 교환소 겸용)
export const BOUTIQUE_SINGLE_ITEMS = [
  { id: 'prop_jellyfish_umbrella_item', cat: 'hand_prop', partId: 'jellyfish_umbrella', name: '발광 해파리 투명 우산', iconKey: 'umbrella', silkCost: 28, crystalCost: 1, desc: '마린 스노우 날씨에 [T] 키로 빙글 돌리면 물방울과 플랑크톤이 흩날려요!' },
  { id: 'prop_pearl_ocarina_item', cat: 'hand_prop', partId: 'pearl_ocarina', name: '3D 진주 소라 오카리나', iconKey: 'ocarina', silkCost: 24, crystalCost: 1, desc: '맑고 청아한 바다 피리 화음을 연주하는 휴대용 악기 소품이에요.' },
  { id: 'prop_clam_tambourine_item', cat: 'hand_prop', partId: 'clam_tambourine', name: '물방울 조개 탬버린', iconKey: 'tambourine', silkCost: 24, crystalCost: 1, desc: '찰랑찰랑 황금 진주 징글이 울리는 흥겨운 조개 탬버린이에요.' },
  { id: 'prop_baby_otter_plush_item', cat: 'hand_prop', partId: 'baby_otter_plush', name: '3D 아기 해달 봉제인형', iconKey: 'otter_plush', silkCost: 26, crystalCost: 1, desc: '품에 꼭 안으면 볼을 붉히며 물방울 하트를 뿜어내는 애착 인형이에요.' },
  { id: 'face_clam_sticker_item', cat: 'face_acc', partId: 'clam_cheek_sticker', name: '조개 진주 볼 스티커', iconKey: 'shell', silkCost: 16, crystalCost: 1, desc: '양 볼 피부에 1:1 밀착되는 영롱한 조개 진주 포인트 스티커예요.' },
  { id: 'face_bandaid_item', cat: 'face_acc', partId: 'waterproof_bandaid', name: '방수 반창고 밴드', iconKey: 'stamina', silkCost: 14, crystalCost: 1, desc: '콧등에 착 붙는 개구쟁이 바다 탐험가 방수 반창고예요.' },
  { id: 'face_coral_glasses_item', cat: 'face_acc', partId: 'coral_glasses', name: '산호 동글 안경', iconKey: 'encyclopedia', silkCost: 18, crystalCost: 1, desc: '지적인 수족관 큐레이터 감성의 코랄 라운드 안경이에요.' }
];

// ==================== STEP 3: 소라톡 이웃 초대 & 16종 아쿠아 감정표현 + 꽃게·바위·불가사리 승부 ====================
export const SORA_TALK_FRIENDS = [
  {
    id: 'mungchi',
    name: '뭉치 대장',
    title: '든든한 해달 마을 대장',
    iconKey: 'npc_mungchi',
    glbKey: 'npc_chief_otter_mungchi',
    greetLine: '하하! 산호초 등불 야시장이라니, 대장이 빠질 수 없지! 파이프 오르간 무대부터 가 볼까?',
    teahouseLine: '코코 마스터가 우려낸 따끈한 유자 조개 티팟 향기가 기가 막히는구먼!'
  },
  {
    id: 'haeri',
    name: '해리',
    title: '발랄한 바다토끼 안내원',
    iconKey: 'npc_haeri',
    glbKey: 'npc_helper_bunny_haeri',
    greetLine: '우와아~! 해파리 등불이 별무리처럼 반짝여요! 우리 같이 기념사진도 찍고 복어 게임도 해요!',
    teahouseLine: '산호 히비스커스 보석 에이드 한 모금 마시니까 기운이 100% 꽉 차올랐어요!'
  },
  {
    id: 'dori',
    name: '도리',
    title: '손재주꾼 렛서판다 장인',
    iconKey: 'npc_dori',
    glbKey: 'npc_craft_redpanda_dori',
    greetLine: '이 산호 파이프 오르간 공명관 설계 좀 봐! 밟을 때마다 화음 물방울이 터진다니 예술이야!',
    teahouseLine: '잠수함 현창 밖으로 대왕고래 지나가는 거 봤어? 정말 아늑한 아지트다!'
  },
  {
    id: 'popo',
    name: '포포',
    title: '조개상점 보물 감정사',
    iconKey: 'npc_popo',
    glbKey: 'npc_popo_otter',
    greetLine: '불러줘서 고마워요! 선장 테이블 황금 복어 돌리기에서는 제가 조개 카드를 아주 잘 낸답니다~',
    teahouseLine: '친구분이 한턱 쏘신 해초 말차 라떼, 거품 위의 진주 토핑까지 최고예요!'
  }
];

export const AQUA_16_EMOTES = [
  // 1~3번: 수중 실시간 가위바위보 (꽃게 집게 / 소라 바위 / 불가사리)
  { id: 'rps_crab', isRPS: true, rpsKey: 'scissors', name: '꽃게 집게 (가위)', iconKey: 'crab_claw', action: 'hand_wave', bubbleText: '꽃게 집게! (가위)' },
  { id: 'rps_shell_rock', isRPS: true, rpsKey: 'rock', name: '소라 바위 (바위)', iconKey: 'rock_shell', action: 'pickup_celebrate', bubbleText: '단단 소라 바위! (바위)' },
  { id: 'rps_starfish', isRPS: true, rpsKey: 'paper', name: '불가사리 (보)', iconKey: 'starfish_hand', action: 'hand_wave', bubbleText: '활짝 불가사리! (보)' },
  // 4~16번: 아쿠아리아 전용 감정표현 & 소품 액션
  { id: 'emote_umbrella_spin', name: '해파리 우산 빙글', iconKey: 'umbrella', action: 'umbrella_spin', bubbleText: '해파리 우산 빙그르르~!' },
  { id: 'emote_ocarina_song', name: '소라 오카리나 연주', iconKey: 'ocarina', action: 'play_ocarina', bubbleText: '맑은 소라 피리 선율~' },
  { id: 'emote_tambourine_shake', name: '조개 탬버린 흔들기', iconKey: 'tambourine', action: 'shake_tambourine', bubbleText: '찰랑찰랑 물방울 리듬!' },
  { id: 'emote_otter_hug', name: '해달 인형 꼬옥', iconKey: 'otter_plush', action: 'hug_plush', bubbleText: '말랑말랑 아기 해달 꼬옥~' },
  { id: 'emote_hello_wave', name: '물방울 반가워 인사', iconKey: 'hand', action: 'hand_wave', bubbleText: '반가워요~! 오늘 바다 참 맑죠?' },
  { id: 'emote_pearl_heart', name: '진주 하트 뿅뿅', iconKey: 'gift', action: 'pickup_celebrate', bubbleText: '반짝반짝 진주 하트 받으세요!' },
  { id: 'emote_manta_jump', name: '만타 만세 점프', iconKey: 'speed_buff', action: 'pickup_celebrate', bubbleText: '해류를 타고 점프 만세~!' },
  { id: 'emote_otter_clap', name: '조개 짝짝 박수', iconKey: 'shell', action: 'hand_wave', bubbleText: '짝짝짝! 정말 멋져요!' },
  { id: 'emote_jelly_sway', name: '둥실 해파리 웨이브', iconKey: 'music', action: 'play_ocarina', bubbleText: '둥실둥실 해파리 춤~' },
  { id: 'emote_captain_salute', name: '꼬마 선장 경례', iconKey: 'compass', action: 'hand_wave', bubbleText: '이상 무! 심해 항해 준비 완료!' },
  { id: 'emote_sparkle_pose', name: '수중 런웨이 포즈', iconKey: 'mannequin', action: 'pickup_celebrate', bubbleText: '오늘의 바다 코디 어때요?' },
  { id: 'emote_tea_cheers', name: '따끈 티타임 건배', iconKey: 'drink_teapot', action: 'drink_tea', bubbleText: '향긋한 바다 차로 건배~!' },
  { id: 'emote_sleepy_bubble', name: '쿨쿨 물방울 졸음', iconKey: 'bed', action: 'hungry_slump', bubbleText: '보글보글... 조개 침대가 그리워요...' }
];

// ==================== STEP 4: 산호 파이프 오르간 물방울 합주회 (4색 조개 페달 리듬 합주) ====================
export const CORAL_ORGAN_PEDALS = [
  { idx: 0, keyLabel: 'A / ←', noteName: '핑크 도', freq: 523.25, harmonyFreq: 659.25, hex: '#FF758F', xOffset: -2.55 },
  { idx: 1, keyLabel: 'S / ↓', noteName: '골드 레', freq: 587.33, harmonyFreq: 739.99, hex: '#FFD166', xOffset: -0.85 },
  { idx: 2, keyLabel: 'D / ↑', noteName: '민트 미', freq: 659.25, harmonyFreq: 783.99, hex: '#64DFDF', xOffset: 0.85 },
  { idx: 3, keyLabel: 'F / →', noteName: '사파이어 솔', freq: 783.99, harmonyFreq: 1046.50, hex: '#48CAE4', xOffset: 2.55 }
];

export const CORAL_SYMPHONY_CHART = [
  { beat: 1.0, lane: 0 }, { beat: 1.8, lane: 1 }, { beat: 2.6, lane: 2 }, { beat: 3.4, lane: 3 },
  { beat: 4.3, lane: 2 }, { beat: 5.1, lane: 1 }, { beat: 5.9, lane: 0 }, { beat: 6.7, lane: 2 },
  { beat: 7.6, lane: 3 }, { beat: 8.3, lane: 3 }, { beat: 9.1, lane: 2 }, { beat: 9.9, lane: 1 },
  { beat: 10.8, lane: 0 }, { beat: 11.5, lane: 2 }, { beat: 12.2, lane: 1 }, { beat: 12.9, lane: 3 },
  { beat: 13.7, lane: 0 }, { beat: 14.4, lane: 1 }, { beat: 15.1, lane: 2 }, { beat: 15.8, lane: 3 },
  { beat: 16.6, lane: 3 }, { beat: 17.3, lane: 2 }, { beat: 18.0, lane: 1 }, { beat: 18.8, lane: 0 }
];

// ==================== STEP 5: 선장 테이블 — 아슬아슬 황금 복어 풍선 돌리기 카드 스펙 ====================
export const PUFFER_POP_DECK_CARDS = [
  { id: 'clam_1', type: 'number', add: 1, weight: 4, name: '조개 +1', iconKey: 'shell', badge: '압력 +1', hex: '#56CFE1' },
  { id: 'clam_2', type: 'number', add: 2, weight: 4, name: '산호조개 +2', iconKey: 'rock_shell', badge: '압력 +2', hex: '#FFD166' },
  { id: 'clam_3', type: 'number', add: 3, weight: 3, name: '대왕조개 +3', iconKey: 'puffer_bomb', badge: '압력 +3 (위험!)', hex: '#FF6B7A' },
  { id: 'vortex_reverse', type: 'reverse', add: 0, weight: 2, name: '소용돌이 반전', iconKey: 'compass', badge: '진행 방향 반대!', hex: '#9D4EDD' },
  { id: 'bubble_shield', type: 'skip', add: 0, weight: 2, name: '거품 방패', iconKey: 'deepsea', badge: '이번 턴 안전 패스', hex: '#64DFDF' },
  { id: 'calm_current', type: 'zero', add: 0, weight: 2, name: '심해 해류 +0', iconKey: 'watering', badge: '압력 +0 넘기기', hex: '#48CAE4' },
  { id: 'destiny_dice', type: 'double_next', add: 1, weight: 2, name: '운명의 조개 주사위', iconKey: 'star_berry', badge: '+1 & 다음 사람 2연속!', hex: '#FFB703' }
];

// ==================== STEP 6: 심해 잠수함 전망 티하우스 3D 음료 4종 ====================
export const SUBMARINE_TEAHOUSE_DRINKS = [
  {
    id: 'drink_matcha',
    name: '진주 거품 해초 말차 라떼',
    iconKey: 'drink_matcha',
    glbKey: 'drink_matcha_pearl_latte',
    priceCoins: 85,
    buffText: '기운 100% 완충 + 채집 행운 +35% (10분)',
    cocoComment: '곱게 덖은 어린 해초 말차 위에 쫀득한 진주 거품을 듬뿍 올렸답니다!'
  },
  {
    id: 'drink_hibiscus',
    name: '산호 히비스커스 보석 에이드',
    iconKey: 'drink_hibiscus',
    glbKey: 'drink_coral_hibiscus_ade',
    priceCoins: 95,
    buffText: '기운 100% 완충 + 채집 행운 +35% (10분)',
    cocoComment: '톡 쏘는 탄산 물방울 속에 루비 산호꽃 시럽과 별과일을 띄운 시원한 에이드예요!'
  },
  {
    id: 'drink_teapot',
    name: '따끈한 유자 조개 티팟',
    iconKey: 'drink_teapot',
    glbKey: 'drink_yuzu_clam_teapot',
    priceCoins: 110,
    buffText: '기운 100% 완충 + 채집 행운 +40% (12분)',
    cocoComment: '햇살섬 유자청을 자개 다관에 따뜻하게 우려냈어요. 심해 추위가 사르르 녹을 거예요~'
  },
  {
    id: 'drink_parfait',
    name: '황금 망고 크림 파르페',
    iconKey: 'drink_parfait',
    glbKey: 'drink_mango_cream_parfait',
    priceCoins: 130,
    buffText: '기운 100% 완충 + 채집 행운 +45% (15분)',
    cocoComment: '온실 황금 망고와 바다 우유 생크림을 층층이 쌓은 티하우스 시그니처 디저트랍니다!'
  }
];

// ==================== STEP 7: 7일 항해 출석부 · 세계수 마일스톤 · 교환 쿠폰 · 해류 병편지 어항 ====================
export const VOYAGE_7DAY_ATTENDANCE = [
  { day: 1, title: '1일차 출항 선물', iconKey: 'sora_horn', horns: 1, dew: 40, coins: 300 },
  { day: 2, title: '2일차 해류 순항', iconKey: 'pearl_dew', horns: 1, dew: 60, coins: 400 },
  { day: 3, title: '3일차 산호초 발견', iconKey: 'sora_horn', horns: 2, dew: 80, coins: 500 },
  { day: 4, title: '4일차 진주 조개섬', iconKey: 'sea_silk', horns: 1, dew: 90, coins: 600, bonusSilk: 20 },
  { day: 5, title: '5일차 등불 야시장', iconKey: 'sora_horn', horns: 2, dew: 100, coins: 750 },
  { day: 6, title: '6일차 심해 전망대', iconKey: 'coral_crystal', horns: 1, dew: 120, coins: 900, bonusCrystal: 1 },
  { day: 7, title: '7일차 황금 해마 축복', iconKey: 'seahorse_carriage', horns: 2, dew: 200, coins: 1500, bonusProp: 'jellyfish_umbrella' }
];

export const CORAL_WORLDTREE_MILESTONES = [
  { lv: 2, title: '초롱 산호 묘목 개화', iconKey: 'sprout', horns: 1, dew: 50, coins: 450 },
  { lv: 3, title: '방울 산호 젊은 나무', iconKey: 'subdome', horns: 2, dew: 80, coins: 800 },
  { lv: 4, title: '오로라 산호 꽃나무', iconKey: 'world_tree', horns: 2, dew: 120, coins: 1200 },
  { lv: 5, title: '만개한 대산호 성역', iconKey: 'world_tree', horns: 3, dew: 180, coins: 2000 },
  { lv: 8, title: '심해 생태계 수호수', iconKey: 'aquarium', horns: 3, dew: 240, coins: 2800 },
  { lv: 12, title: '은하 해류 공명수', iconKey: 'seahorse_carriage', horns: 4, dew: 320, coins: 3800 },
  { lv: 16, title: '태고의 진주 세계수', iconKey: 'coral_crystal', horns: 5, dew: 420, coins: 5200 },
  { lv: 20, title: '전설의 아쿠아리아 신수', iconKey: 'seahorse_carriage', horns: 8, dew: 650, coins: 8500 }
];

export const AQUARIA_REDEEM_CODES = {
  AQUA2026: {
    code: 'AQUA2026',
    title: '2026 아쿠아리아 그랜드 항해 기념 선물',
    horns: 5,
    dew: 200,
    coins: 1500,
    grantsHandProp: 'jellyfish_umbrella'
  },
  CORAL777: {
    code: 'CORAL777',
    title: '행운의 산호초 등불 축제 쿠폰',
    horns: 4,
    dew: 180,
    silk: 45,
    crystals: 2,
    coins: 1200
  },
  MUNGCHIGIFT: {
    code: 'MUNGCHIGIFT',
    title: '뭉치 대장의 특별 정착 응원 꾸러미',
    horns: 3,
    dew: 150,
    stamps: 10,
    coins: 2000,
    grantsHandProp: 'baby_otter_plush'
  }
};

export const SHOWCASE_THEME_AQUARIUMS = [
  {
    id: 'aurora_glacier_dome',
    code: 'AQUA-7721-GLACIER',
    owner: '큐레이터 셀레네',
    title: '빙하 오로라 수족관 마을',
    badge: '크리스탈 빙하 & 청록 오로라 조명 테마',
    iconKey: 'aquarium',
    fogHex: '#10375C',
    waterHex: '#72EFDD',
    groundTint: '#A8DADC',
    accentHex: '#80FFDB',
    likes: 4180,
    desc: '투명 빙하 결정과 발광 해파리 떼가 어우러진 몽환적인 북극해 어항이에요.'
  },
  {
    id: 'golden_sunflower_dome',
    code: 'AQUA-8840-SUNRISE',
    owner: '원예가 마리골드',
    title: '황금 해바라기 온실 정원',
    badge: '따스한 햇살 호박빛 & 해바라기 산호 군락',
    iconKey: 'sunflower',
    fogHex: '#2B4C3F',
    waterHex: '#FFD166',
    groundTint: '#52B788',
    accentHex: '#FFB703',
    likes: 3890,
    desc: '수면 위 햇살이 가득 쏟아지는 황금빛 해바라기 & 망고 과수원 어항이에요.'
  },
  {
    id: 'neon_coral_resort',
    code: 'AQUA-9905-NEONSEA',
    owner: '선장 루미나',
    title: '심해 네온 산호 리조트',
    badge: '보랏빛 심해 플랑크톤 & 핑크 산호 휴양지',
    iconKey: 'pipe_organ',
    fogHex: '#1D1135',
    waterHex: '#FF758F',
    groundTint: '#2EC4B6',
    accentHex: '#C77DFF',
    likes: 5120,
    desc: '밤바다 네온 산호와 라탄 에그 스윙체어가 가득한 로맨틱 해저 리조트예요.'
  }
];
