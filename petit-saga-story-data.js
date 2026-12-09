// petit-saga-story-data.js — AQUARIA v58 3시즌 무한 확장 메인 스토리 캠페인 데이터 & 캐릭터 첫 만남 대사 DB
// 시즌 1: 강상어 참교육 & 폐업 어항 기적의 부활 (Ch.1 ~ Ch.3)
// 시즌 2: 심해 부동산 M&A 리그 & 2호 네온 스파 돔 / 3호 VIP 미식 연회장 돔 증축 (Ch.4 ~ Ch.6)
// 시즌 3: 5중 유산 금고 개방 · 고대 아틀란티스 복원 · 제2해역 프랜차이즈 프레스티지 무한 루프 (Ch.7 ~ Ch.8+)

export const EAST_SPA_DOME_CENTER = { x: 84.0, z: 0.0 };
export const EAST_SPA_DOME_RADIUS = 24.0;
export const EAST_SPA_DOOR_POS = { x: 58.2, z: 0.0 };

export const SOUTH_VIP_DOME_CENTER = { x: 0.0, z: 82.0 };
export const SOUTH_VIP_DOME_RADIUS = 24.0;
export const SOUTH_VIP_DOOR_POS = { x: 0.0, z: 58.2 };

export const LEGACY_VAULT_POS = { x: -12.8, z: -13.5 };
export const ATLANTIS_MONOLITH_POS = { x: 0.0, z: -48.5 };
export const BUS_STOP_LANDING_POS = { x: 9.2, z: 3.4 };

// ==================== STEP 1.1: 챕터 연동 3D 라이브 로딩 컨텍스트 ====================
export const STORY_LOADING_CONTEXTS = {
  prologue_ticket: {
    theme: 'prologue_ticket',
    badge: '★ 심해 펜트하우스 평생 무료 숙박권 당첨! ★',
    title: '설레는 무료 해저 휴양지 아쿠아리아로 출발하는 중... (과연 진짜 무료일까요?)',
    tipTag: '프롤로그 특급 티켓',
    tipText: '노란 잠수 버스를 타고 300마리 열대어 원형 군무를 지나 꿈의 해저 휴양지로 이동합니다. 계약서 하단의 작은 글씨를 꼭 확인하세요!'
  },
  season1_vault: {
    theme: 'season1_vault',
    badge: '시즌 1 · 강상어 참교육 & 폐업 어항 부활',
    title: '5중 쇠사슬 비밀 금고와 서쪽 온실의 황금 광맥을 향해 준비하는 중...',
    tipTag: '시즌 1 공략 팁',
    tipText: '서쪽 온실의 황금 광맥과 야간 식당 90초 피크타임 러시 배수를 활용하면 강상어의 이자와 대출을 통쾌하게 일시불 청산할 수 있어요!'
  },
  deep_dive_hunt: {
    theme: 'deep_dive',
    badge: '심해 잠수 · 원버튼 차징 작살 & 해류 소용돌이',
    title: '산소 헬멧과 차징 번개 작살을 점검하며 심해 1~5층으로 잠수하는 중...',
    tipTag: '심해 사냥 손맛 팁',
    tipText: '작살 버튼을 1초간 꾹 누르면 일직선 물고기를 꿰뚫는 관통 레이저 샷! 8~10마리 포획해 황금 게이지를 채우면 화면 싹쓸이 [해류 폭풍] 궁극기로 변신해요!'
  },
  season2_spa_ma: {
    theme: 'season2_spa_ma',
    badge: '시즌 2 · 심해 부동산 M&A 리그 & 2·3호 돔 증축',
    title: '네온 진주 온천 스파 돔과 VIP 미식 연회장의 화려한 문을 여는 중...',
    tipTag: 'M&A 시너지 팁',
    tipText: '라이벌 벨라·돈 옥토·르블랑을 차례로 M&A 영입하면 임대 수익 ×2.5배, 경매 보너스 ×2.0배, 야간 피크타임 MAX ×25.0배까지 폭발합니다!'
  },
  season3_atlantis: {
    theme: 'season3_atlantis',
    badge: '시즌 3 · 고대 아틀란티스 복원 & 프레스티지',
    title: '5중 유산 금고의 비밀과 아틀란티스 심장부 세계수 각성을 불러오는 중...',
    tipTag: '아틀란티스 신화 팁',
    tipText: '전임 문어 촌장이 남긴 금고의 진실을 열고 아틀란티스 수호 보스를 정복하면, 영구 수익 배수(×3배, ×6배...)를 계승하는 제2해역 프랜차이즈 개척이 열려요!'
  }
};

export function resolveStoryLoadingContext(state, overrideKey = null) {
  if (overrideKey && STORY_LOADING_CONTEXTS[overrideKey]) {
    return STORY_LOADING_CONTEXTS[overrideKey];
  }
  const saga = state?.saga;
  if (!saga || !saga.prologueContractSigned) {
    return STORY_LOADING_CONTEXTS.prologue_ticket;
  }
  const s = Number(saga.season || 1);
  if (s >= 3) return STORY_LOADING_CONTEXTS.season3_atlantis;
  if (s === 2) return STORY_LOADING_CONTEXTS.season2_spa_ma;
  return STORY_LOADING_CONTEXTS.season1_vault;
}

// ==================== STEP 2 (v66): 대사 핵심어 컬러 하이라이트 파서 (**골드** / [[아쿠아]]) ====================
export function stripDialogueMarkup(text = '') {
  return String(text || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[\[(.+?)\]\]/g, '$1');
}

export function formatDialogueHighlightHtml(text = '') {
  const escaped = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong class="dlg-hl-gold">$1</strong>')
    .replace(/\[\[(.+?)\]\]/g, '<strong class="dlg-hl-aqua">$1</strong>');
}

// ==================== STEP 2 & STEP 3 (v66): 48자 법칙 & 캐릭터 보이스 바이블 리마스터 DB ====================
export const SAGA_CHARACTER_PROFILES = {
  mungchi: {
    id: 'mungchi',
    name: '해달 대장 뭉치',
    roleTitle: '전임 촌장 대행',
    quote: '"어푸푸, 도장 찍었으니 무르기 없기라구요오!"',
    glbKey: 'npc_chief_otter_mungchi',
    iconKey: 'npc_mungchi',
    accentHex: '#F4A261',
    motionKind: 'hat_bow',
    rimHex: '#FFD166',
    arrivalBadge: '초기 유일 주민',
    passiveBonus: '어항 기본 관리 · 비상 주먹밥 보급',
    firstMeetLines: [
      '어푸푸! 드디어 새 주인님이 오셨다구요오!',
      '저는 전임 촌장 대행, 해달 대장 뭉치라구요오!',
      '유리 천장에 이끼가 좀 꼈지만 [[평생 무료]]예요!',
      '여기 입주 서류에 꾹— 도장만 찍으시면 끝이라구요오!',
      '앗, 하단 **제74조**에 대출 승계가 살짝 적혀 있지만...',
      '어푸푸! 둘이 힘 합치면 금방 갚을 수 있다구요오!'
    ]
  },
  kang_shark: {
    id: 'kang_shark',
    name: '강상어 지점장',
    roleTitle: '메갈로 캐피탈 압류팀',
    roleTitleAfterMA: '아쿠아리아 설거지·배달 수석 알바',
    quote: '"이자는 칼같이, 압류는 자비 없이!"',
    quoteAfterMA: '"사, 사장님! 접시 200장 광택 냈습니다요!"',
    glbKey: 'npc_shark_tycoon_kang',
    glbKeyAfterMA: 'npc_shark_apron_kang',
    iconKey: 'npc_kang_shark',
    iconKeyAfterMA: 'npc_kang_apron',
    accentHex: '#E63946',
    motionKind: 'watch_flick_siren',
    rimHex: '#FF2A55',
    arrivalBadge: '시즌 1 메인 빌런 ➔ M&A 1호 직원',
    passiveBonus: '압류 잠수함 개조 배달 셔틀 (임대 수익 ×1.5배)',
    firstMeetLines: [
      '크하하! 메갈로 캐피탈 지점장 강상어다!',
      '약관 **제74조** 못 봤나? 도장 찍자마자 빚 승계지!',
      '당장 **1,500 코인**, 1차 이자부터 내놔라!',
      '단 1코인이라도 모자라면 [[유리 천장]]부터 뜯어간다!'
    ],
    afterMALines: [
      '사, 사장님! 대출 완납에 지점 역인수까지...!',
      '앞치마 두르고 접시 **200장** 광택 냈습니다요!',
      '압류 잠수함도 개조해 수익 **1.5배** 굴리겠습니다요!',
      '그, 근데 바다 재벌 3인방이 [[진주 광맥]]을 노립니다요!'
    ]
  },
  haeri: {
    id: 'haeri',
    name: '탐험가 해리',
    roleTitle: '해저 지질학 & 심해 다이버',
    quote: '"어항 바닥 밑에 엄청난 게 묻혀 있어요!"',
    glbKey: 'npc_helper_bunny_haeri',
    iconKey: 'npc_haeri',
    accentHex: '#00B4D8',
    motionKind: 'goggles_scroll',
    rimHex: '#72EFDD',
    arrivalBadge: '잠수 버스 1호 입주',
    passiveBonus: '서쪽 온실 광맥 탐사 & 심해 작살 가이드',
    firstMeetLines: [
      '우와, 버스가 딱 맞춰 왔네요! 다이버 해리예요!',
      '대장님, 이것 좀 보세요! [[서쪽 온실]] 밑을 팠더니...',
      '어마어마한 **황금 진주 광맥**이 묻혀 있더라고요!',
      '이제 [[심해 에어록]]으로 나가 물고기 5마리만 잡아요!'
    ]
  },
  coco_chef: {
    id: 'coco_chef',
    name: '티마스터 코코',
    roleTitle: '심야 티하우스 셰프',
    quote: '"오늘 바닷물이 차갑죠? 따뜻한 차 한 잔 드세요♪"',
    glbKey: 'npc_coco_angler',
    iconKey: 'npc_coco',
    accentHex: '#FF8FA3',
    motionKind: 'teapot_heart',
    rimHex: '#FFB703',
    arrivalBadge: '잠수 버스 2호 입주',
    passiveBonus: '90초 황금 야간 식당 러시 & 보양 요리',
    firstMeetLines: [
      '향긋한 바다 유자차 냄새 나죠? 셰프 코코예요♪',
      '오늘 바닷물이 참 차갑죠? 따끈한 차 내어드릴게요.',
      '낮에 잡은 싱싱한 생선만 가져오세요!',
      '밤 [[90초 야간 식당]]에서 **황금 요리**로 튀겨드릴게요♪'
    ]
  },
  cheoli_smith: {
    id: 'cheoli_smith',
    name: '대장장이 철이',
    roleTitle: '진주 모루 스타 세공 장인',
    quote: '"좋은 작살 가져왔구먼! 번쩍이게 벼려주지!"',
    glbKey: 'npc_craft_redpanda_dori',
    iconKey: 'npc_dori',
    accentHex: '#FFB703',
    motionKind: 'hammer_spark',
    rimHex: '#FFD166',
    arrivalBadge: '잠수 버스 2호 동반 입주',
    passiveBonus: '진주 대장간 +10강 스타 세공 & 차징 작살',
    firstMeetLines: [
      '뚝딱뚝딱! 진주 모루 장인 철이라네!',
      '자네 [[아쿠아 작살]]을 화끈하게 손봐 뒀지!',
      '발사 버튼을 **1초 꾹** 누르면 관통 레이저가 나가네!',
      '황금 게이지 차면 **해류 폭풍**까지 터지니 써 보게나!'
    ]
  },
  bella: {
    id: 'bella',
    name: '백고래 여왕 벨라',
    roleTitle: '펄 라군 스파 리조트 회장',
    roleTitleAfterMA: '2호 네온 스파 돔 총지배인',
    quote: '"어머나, 호호! 개구리 밥그릇 같은 어항이네요!"',
    quoteAfterMA: '"호호, 인정할게요! 2호 스파 돔은 제게 맡기세요!"',
    glbKey: 'npc_beluga_queen_bella',
    iconKey: 'npc_bella',
    accentHex: '#F472B6',
    motionKind: 'fan_wink',
    rimHex: '#FF8FAB',
    arrivalBadge: '시즌 2 라이벌 1호 ➔ 2호 스파 돔 총지배인',
    passiveBonus: '동쪽 2호 네온 스파 돔 & 임대 수익 ×1.8배',
    firstMeetLines: [
      '어머나, 호호! 소문의 새 어항이 여기인가요?',
      '개구리 밥그릇처럼 아담해서 깜짝 놀랐지 뭐예요~',
      '**220,000 코인** 자본과 품격을 증명해 보이세요!',
      '그럼 기꺼이 [[동쪽 2호 스파 돔]]을 합병해 드릴게요!'
    ],
    afterMALines: [
      '호호... 완벽하게 졌네요! 대단한 안목이에요!',
      '오늘부터 [[2호 네온 스파 돔]]은 제가 책임질게요!'
    ]
  },
  don_octo: {
    id: 'don_octo',
    name: '문어 대부 돈 옥토',
    roleTitle: '심해 VIP 경매 신디케이트 대부',
    roleTitleAfterMA: 'VIP 경매장 총괄 이사',
    quote: '"껄껄, 비즈니스는 타이밍이지!"',
    quoteAfterMA: '"훌륭한 수완이야! 내 8개 촉수로 경매를 돌리지!"',
    glbKey: 'npc_octopus_don_octo',
    iconKey: 'npc_don_octo',
    accentHex: '#8B5CF6',
    motionKind: 'hat_dice_toss',
    rimHex: '#C77DFF',
    arrivalBadge: '시즌 2 라이벌 2호 ➔ VIP 경매 총괄',
    passiveBonus: '심해 전리품 & 경매 판매가 ×1.7배',
    firstMeetLines: [
      '껄껄! 벨라 여왕까지 인수한 신예가 자네인가?',
      '비즈니스는 다리 여덟 개와 타이밍으로 굴리는 법이지!',
      '**750,000 코인** [[VIP 경매]] 승부에서 나를 이겨 보게!',
      '이기면 내 경매 라인을 통째로 자네 밑에 붙이지!'
    ],
    afterMALines: [
      '껄껄, 전임 문어 촌장이 눈이 정확했구먼!',
      '이제 내 [[VIP 경매 라인]]으로 수익을 뻥튀기해 주지!'
    ]
  },
  leblanc: {
    id: 'leblanc',
    name: '랍스터 백작 르블랑',
    roleTitle: '심해 미슐랭 5성 백작',
    roleTitleAfterMA: '3호 VIP 연회장 수석 셰프',
    quote: '"오, 몽 디외! 이 향기는 심해의 기적이오!"',
    quoteAfterMA: '"오, 몽 디외! 피크타임 MAX ×25배를 선보이죠!"',
    glbKey: 'npc_lobster_count_leblanc',
    iconKey: 'npc_leblanc',
    accentHex: '#E63946',
    motionKind: 'golden_fork_pose',
    rimHex: '#FFD166',
    arrivalBadge: '시즌 2 라이벌 3호 ➔ 3호 VIP 연회장 셰프',
    passiveBonus: '남쪽 3호 VIP 연회장 돔 & 피크타임 ×25배',
    firstMeetLines: [
      '오, 몽 디외! 이 황홀한 진주 버터 향기는 뭐요?!',
      '나는 심해 미식의 정점, 랍스터 백작 르블랑이오!',
      '**2,100,000 코인** 그랑프리에서 날 감동시켜 보시오!',
      '그럼 [[남쪽 3호 VIP 돔]]의 수석 셰프로 합류하겠소!'
    ],
    afterMALines: [
      '오, 몽 디외! 인생 최고의 맛을 보았소!',
      '[[3호 VIP 연회장]]에서 **×25배** 만찬을 열어 봅시다!'
    ]
  }
};

// ==================== 3시즌 무한 확장 메인 스토리 에피소드 (8대 챕터 + 프레스티지 무한 루프) ====================
export const SAGA_EPISODES = [
  {
    id: 's1_ep1',
    season: 1,
    episodeNo: '1-1화',
    title: '강상어의 1차 이자 갚기',
    shortObjective: '강상어의 1차 이자 갚기',
    targetCoins: 1500,
    payCostOnClear: 1500,
    targetKind: 'mungchi',
    clearVariant: 'facility_door', // 서쪽 1호 온실 돔 개방 + 잠수 버스 1호 해리 도착!
    clearDoorPos: { x: -58.2, z: 0.0, label: '서쪽 1호 온실 어항 돔' },
    clearTitle: '1차 이자 상환 & 서쪽 온실 개방!',
    clearSub: '노란 잠수 버스 1호가 도착해 지질학자 「탐험가 해리」가 합류합니다!',
    busArrivalNpcId: 'haeri',
    rewardCoins: 450,
    rewardDew: 6,
    summary: '무료 숙박권에 숨겨진 깨알 약관 때문에 강상어에게 1차 이자 1,500 코인을 갚아야 해요! 과일·조개·물고기 채집으로 자금을 모아 서쪽 온실을 열고 첫 동료를 맞이하세요.'
  },
  {
    id: 's1_ep2',
    season: 1,
    episodeNo: '1-2화',
    title: '해리와 황금 광맥 & 첫 심해 사냥',
    shortObjective: '동북쪽 심해 사냥 물고기 5마리 포획',
    targetFishCount: 5,
    payCostOnClear: 0,
    targetKind: 'dive_airlock',
    clearVariant: 'normal_trophy',
    clearTitle: '첫 심해 원정 대성공 & 2호 버스 입주!',
    clearSub: '티마스터 「코코」와 대장장이 「철이」가 버스를 타고 도착해 식당과 대장간을 엽니다!',
    busArrivalNpcId: 'coco_chef',
    rewardCoins: 1100,
    rewardDew: 10,
    summary: '해리가 발견한 지하 황금 광맥과 동북쪽 심해 사냥터로 출항해 물고기 5마리를 포획하세요! 차징 작살과 해류 소용돌이 궁극기로 시원하게 사냥할 수 있어요.'
  },
  {
    id: 's1_ep3',
    season: 1,
    episodeNo: '1-3화',
    title: '강상어 대출 일시불 청산 & 역인수!',
    shortObjective: '강상어 대출 청산 (35,000G · ★4 · +3강 · 수족관 4종)',
    targetCoins: 35000,
    payCostOnClear: 35000,
    reqCharmStars: 4,
    reqStarForgeLv: 3,
    reqAquariumSpecies: 4,
    targetKind: 'legacy_vault',
    clearVariant: 'debt_ma_stamp',
    clearStampText: '👑 차용증서 소멸 · 강상어 지점 역인수 완료!',
    clearTitle: '시즌 1 피날레! 폐업 어항 기적의 부활!',
    clearSub: '이끼가 걷히고 로즈골드 햇살이 비추며, 앞치마를 두른 강상어가 1호 직원으로 합류합니다! (임대 수익 ×1.5배)',
    busArrivalNpcId: 'kang_shark',
    rewardCoins: 6000,
    rewardDew: 22,
    summary: '35,000 코인과 마을 매력도 ★4, +3강 장비, 수족관 4종 기증을 달성해 강상어의 대출을 일시불 청산하고 지점을 역인수하세요!'
  },
  {
    id: 's2_ep1',
    season: 2,
    episodeNo: '2-1화',
    title: '백고래 여왕 벨라 M&A & 2호 스파 돔',
    shortObjective: '벨라 M&A (220,000G · ★6 · +5강 · 수족관 6종)',
    targetCoins: 220000,
    payCostOnClear: 220000,
    reqCharmStars: 6,
    reqStarForgeLv: 5,
    reqAquariumSpecies: 6,
    reqNightRushRevenue: 14000,
    targetKind: 'east_spa_door',
    clearVariant: 'facility_door',
    clearDoorPos: { x: 58.2, z: 0.0, label: '동쪽 2호 네온 진주 온천 스파 돔' },
    clearTitle: '동쪽 2호 네온 진주 온천 스파 돔 개통!',
    clearSub: '백고래 여왕 「벨라」가 2호 스파 돔 총지배인으로 합류했습니다! (임대 수익 영구 ×1.8배)',
    busArrivalNpcId: 'bella',
    rewardCoins: 24000,
    rewardDew: 38,
    summary: '심해 스파 체인의 여왕 벨라와 165,000 코인 자본 대결 + 매력도 ★6 + +5강 + 야간 러시 14,000G 기록을 달성해 동쪽 2호 네온 진주 온천 스파 돔을 증축하세요!'
  },
  {
    id: 's2_ep2',
    season: 2,
    episodeNo: '2-2화',
    title: '문어 대부 돈 옥토 VIP 경매 승리',
    shortObjective: '돈 옥토 M&A (750,000G · ★9 · +6강 · 수족관 9종)',
    targetCoins: 750000,
    payCostOnClear: 750000,
    reqCharmStars: 9,
    reqStarForgeLv: 6,
    reqAquariumSpecies: 9,
    reqNightRushRevenue: 32000,
    targetKind: 'legacy_vault',
    clearVariant: 'debt_ma_stamp',
    clearStampText: '👑 돈 옥토 VIP 경매장 M&A 인수 완료!',
    clearTitle: 'VIP 경매 신디케이트 합병 성공!',
    clearSub: '문어 대부 「돈 옥토」가 VIP 경매 총괄 이사로 합류했습니다! (판매·경매 수익 영구 ×1.7배)',
    busArrivalNpcId: 'don_octo',
    rewardCoins: 55000,
    rewardDew: 56,
    summary: '돈 옥토와 480,000 코인 VIP 경매 대결 + 매력도 ★9 + +6강 장비 + 수족관 9종 기증 + 야간 러시 32,000G 기록으로 승리하세요!'
  },
  {
    id: 's2_ep3',
    season: 2,
    episodeNo: '2-3화',
    title: '랍스터 백작 르블랑 & 3호 VIP 연회장 돔',
    shortObjective: '르블랑 M&A (2,100,000G · ★12 · +7강 · 수족관 12종)',
    targetCoins: 2100000,
    payCostOnClear: 2100000,
    reqCharmStars: 12,
    reqStarForgeLv: 7,
    reqAquariumSpecies: 12,
    reqNightRushRevenue: 68000,
    targetKind: 'south_vip_door',
    clearVariant: 'facility_door',
    clearDoorPos: { x: 0.0, z: 58.2, label: '남쪽 3호 VIP 미식 연회장 돔' },
    clearTitle: '남쪽 3호 VIP 미식 연회장 돔 개통!',
    clearSub: '랍스터 백작 「르블랑」이 수석 셰프로 합류! 야간 피크타임 배수 MAX ×25.0배 해금!',
    busArrivalNpcId: 'leblanc',
    rewardCoins: 140000,
    rewardDew: 85,
    summary: '1,250,000 코인 미식 그랑프리 + 매력도 ★12 + +7강 장비 + 수족관 12종 + 야간 러시 68,000G 기록으로 남쪽 3호 VIP 미식 연회장 돔을 증축하세요!'
  },
  {
    id: 's3_ep1',
    season: 3,
    episodeNo: '3-1화',
    title: '5중 유산 금고 개방 & 아틀란티스 석문',
    shortObjective: '유산 금고 개방 (5,500,000G · ★15 · +8강 · 보스 1종)',
    targetCoins: 5500000,
    payCostOnClear: 5500000,
    reqCharmStars: 15,
    reqStarForgeLv: 8,
    reqAquariumSpecies: 14,
    reqBossCount: 1,
    targetKind: 'atlantis_monolith',
    clearVariant: 'debt_ma_stamp',
    clearStampText: '✨ 5중 유산 금고 개방 · 아틀란티스 석문 각성!',
    clearTitle: '전임 문어 촌장의 진실 & 아틀란티스 심장부 개방!',
    clearSub: '심해 4층 자수정 동굴 & 5층 고대 수도 아틀란티스 심장부가 완전히 열렸습니다!',
    busArrivalNpcId: null,
    rewardCoins: 320000,
    rewardDew: 130,
    summary: '2,600,000 코인, 매력도 ★15, +8강 오로라 장비, 수족관 14종, 심해 보스 1종 토벌을 달성해 5중 유산 금고를 개방하세요!'
  },
  {
    id: 's3_ep2',
    season: 3,
    episodeNo: '3-2화 (피날레)',
    title: '고대 수호 보스 토벌 & 제2해역 프랜차이즈',
    shortObjective: '아틀란티스 복원 (14,000,000G · ★17 · +9강 · 보스 2종)',
    targetCoins: 14000000,
    payCostOnClear: 0,
    reqCharmStars: 17,
    reqStarForgeLv: 9,
    reqAquariumSpecies: 16,
    reqBossCount: 2,
    reqNightRushRevenue: 140000,
    targetKind: 'dive_airlock',
    clearVariant: 'debt_ma_stamp',
    clearStampText: '👑 고대 아틀란티스 복원 & 제2해역 프레스티지 해금!',
    clearTitle: '시즌 3 그랜드 피날레! 아쿠아리아 신화 완성!',
    clearSub: '이제 [📖 이야기 수첩]에서 영구 수익 배수(×3배, ×6배...)를 계승하는 제2해역 프랜차이즈 개척과 주간 미식 그랑프리를 무한으로 즐길 수 있어요!',
    busArrivalNpcId: null,
    rewardCoins: 650000,
    rewardDew: 240,
    summary: '심해 보스 2종 완전 정복, 5,200,000 코인, 매력도 ★17, +9강 이상, 수족관 16종, 야간 매출 140,000G를 달성해 아틀란티스를 완전 복원하세요!'
  }
];

export function ensureSagaStoryState(state) {
  if (!state.saga || typeof state.saga !== 'object') {
    state.saga = {};
  }
  const s = state.saga;
  if (typeof s.season !== 'number' || !Number.isFinite(s.season)) s.season = 1;
  if (typeof s.episodeIdx !== 'number' || !Number.isFinite(s.episodeIdx)) s.episodeIdx = 0;
  if (!Array.isArray(s.completedEpisodes)) s.completedEpisodes = [];
  if (typeof s.prologueContractSigned !== 'boolean') s.prologueContractSigned = false;
  if (typeof s.kangThreatSeen !== 'boolean') s.kangThreatSeen = false;
  if (!Array.isArray(s.unlockedResidents)) s.unlockedResidents = ['mungchi'];
  if (!s.unlockedResidents.includes('mungchi')) s.unlockedResidents.unshift('mungchi');
  if (!s.firstMetFlags || typeof s.firstMetFlags !== 'object') s.firstMetFlags = {};
  if (typeof s.villageRemodeled !== 'boolean') s.villageRemodeled = false;
  if (typeof s.eastSpaDomeUnlocked !== 'boolean') s.eastSpaDomeUnlocked = false;
  if (typeof s.southVipDomeUnlocked !== 'boolean') s.southVipDomeUnlocked = false;
  if (typeof s.atlantisSealOpened !== 'boolean') s.atlantisSealOpened = false;
  if (typeof s.touristBusUnlocked !== 'boolean') s.touristBusUnlocked = false;
  if (typeof s.prestigeCount !== 'number' || !Number.isFinite(s.prestigeCount)) s.prestigeCount = 0;
  if (typeof s.weeklyGrandPrixRank !== 'number' || !Number.isFinite(s.weeklyGrandPrixRank)) s.weeklyGrandPrixRank = 0;
  if (typeof s.sagaFishCaught !== 'number' || !Number.isFinite(s.sagaFishCaught)) s.sagaFishCaught = 0;

  if (typeof window !== 'undefined') {
    window.__aquariaSagaSubDomes = {
      eastSpa: Boolean(s.eastSpaDomeUnlocked || state.devMode),
      southVip: Boolean(s.southVipDomeUnlocked || state.devMode)
    };
  }
  return s;
}

export function getSagaPassiveIncomeMultiplier(state) {
  const s = ensureSagaStoryState(state);
  let mult = 1.0;
  if (s.completedEpisodes.includes('s1_ep3')) mult *= 1.5; // 앞치마 강상어 배달 셔틀
  if (s.completedEpisodes.includes('s2_ep1')) mult *= 1.8; // 벨라 2호 스파 돔
  if (s.completedEpisodes.includes('s2_ep2')) mult *= 1.7; // 돈 옥토 VIP 경매
  if (s.prestigeCount > 0) mult *= (s.prestigeCount * 3.0); // 제2해역 프랜차이즈 영구 배수 (×3, ×6, ×9...)
  return mult;
}
