// petit-decor-synergy-lots.js — v67 STEP 1~2: 부동산 상권 인접 시너지 퍼즐(3.5m) · NPC 반응형 가구 이용료 · 성게 바위 영토 개간
import { BUS_STOP_LANDING_POS, EAST_SPA_DOOR_POS, SOUTH_VIP_DOOR_POS } from './petit-saga-story-data.js';

export const SYNERGY_ADJACENCY_RADIUS = 3.5;

export const ADJACENCY_SYNERGY_RULES = [
  {
    id: 'syn_farm_oasis',
    name: '온실/농장 명당',
    badge: '✨ 명당 시너지! 성장 +25%',
    colorHex: '#3CF0C5',
    isPenalty: false,
    groupA: ['crop_plot', 'furrow', 'farm', 'garden', 'soil'],
    groupB: ['lamp', 'lantern', 'fountain', 'jellyfish_umbrella', 'pond'],
    effect: { cropSpeedBonus: 0.25 }
  },
  {
    id: 'syn_alley_hotspot',
    name: '골목식당 핫플 상권',
    badge: '✨ 핫플 상권! 팁 +30%',
    colorHex: '#FFD86B',
    isPenalty: false,
    groupA: ['cafe', 'kitchen', 'shop', 'teahouse', 'night_rush'],
    groupB: ['table', 'umbrella', 'lantern', 'sign', 'chair', 'counter'],
    effect: { nightTipBonus: 0.30 }
  },
  {
    id: 'syn_landmark_belt',
    name: '관광 랜드마크 벨트',
    badge: '✨ 관광 벨트! 임대 ×1.35배',
    colorHex: '#72EFDD',
    isPenalty: false,
    groupA: ['aquarium', 'bus_stop', 'world_tree', 'spa_dome', 'vip_dome'],
    groupB: ['bench', 'trampoline', 'statue', 'swing', 'organ', 'fountain'],
    effect: { rentMultBonus: 1.35 }
  },
  {
    id: 'syn_noise_clash',
    name: '소음 주의 (휴식·작업 밀착)',
    badge: '💢 소음 주의 -10%',
    colorHex: '#C77DFF',
    isPenalty: true,
    groupA: ['hammock', 'bed', 'canopy', 'lounger', 'spa'],
    groupB: ['anvil', 'forge', 'workbench', 'smith'],
    effect: { noisePenalty: -0.10 }
  }
];

export const DEFAULT_STATIC_SYNERGY_ANCHORS = [
  { uid: 'anchor_world_tree', catalogId: 'world_tree', pos: [0, 0, 0] },
  { uid: 'anchor_bus_stop', catalogId: 'bus_stop', pos: [BUS_STOP_LANDING_POS.x, 0, BUS_STOP_LANDING_POS.z] },
  { uid: 'anchor_west_farm', catalogId: 'crop_plot_farm', pos: [-56.4, 0, 0] },
  { uid: 'anchor_cafe_shop', catalogId: 'cafe_kitchen_shop', pos: [14.0, 0, -10.0] },
  { uid: 'anchor_aquarium', catalogId: 'aquarium_landmark', pos: [-16.0, 0, -14.0] },
  { uid: 'anchor_forge_anvil', catalogId: 'forge_anvil_smith', pos: [16.5, 0, 12.0] },
  { uid: 'anchor_east_spa', catalogId: 'spa_dome', pos: [EAST_SPA_DOOR_POS.x, 0, EAST_SPA_DOOR_POS.z] },
  { uid: 'anchor_south_vip', catalogId: 'vip_dome_cafe', pos: [SOUTH_VIP_DOOR_POS.x, 0, SOUTH_VIP_DOOR_POS.z] }
];

function matchesKeywords(catalogId, keywords) {
  const s = String(catalogId || '').toLowerCase();
  return keywords.some((kw) => s.includes(kw));
}

function getXZ(item) {
  if (Array.isArray(item?.pos)) return { x: Number(item.pos[0]) || 0, z: Number(item.pos[2]) || 0 };
  return { x: Number(item?.x) || 0, z: Number(item?.z) || 0 };
}

/**
 * STEP 1: 배치 가구 + 고정 시설물 간 반경 3.5m 인접 시너지 퍼즐 판정 (중복 중첩 방지 + 소프트캡)
 */
export function evaluateAdjacencySynergies(placedItems = [], staticAnchors = DEFAULT_STATIC_SYNERGY_ANCHORS) {
  const allNodes = [
    ...staticAnchors.map((a) => ({ ...a, isStatic: true })),
    ...placedItems.map((p, i) => ({ ...p, uid: p.uid || `p_${i}`, isStatic: false }))
  ];

  const tethers = [];
  const activatedRuleIds = new Set();
  const seenPairs = new Set();

  let cropSpeedBonus = 0;
  let nightTipBonus = 0;
  let rentMult = 1.0;
  let noisePenalty = 0;

  for (let i = 0; i < allNodes.length; i++) {
    for (let j = i + 1; j < allNodes.length; j++) {
      const a = allNodes[i];
      const b = allNodes[j];
      if (a.isStatic && b.isStatic) continue;

      const pa = getXZ(a);
      const pb = getXZ(b);
      const dist = Math.hypot(pa.x - pb.x, pa.z - pb.z);
      if (dist > SYNERGY_ADJACENCY_RADIUS) continue;

      for (const rule of ADJACENCY_SYNERGY_RULES) {
        const matchAB = matchesKeywords(a.catalogId, rule.groupA) && matchesKeywords(b.catalogId, rule.groupB);
        const matchBA = matchesKeywords(b.catalogId, rule.groupA) && matchesKeywords(a.catalogId, rule.groupB);
        if (!matchAB && !matchBA) continue;

        const pairKey = `${rule.id}:${a.uid}:${b.uid}`;
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);

        tethers.push({
          ruleId: rule.id,
          name: rule.name,
          badge: rule.badge,
          colorHex: rule.colorHex,
          isPenalty: rule.isPenalty,
          from: pa,
          to: pb,
          dist: Number(dist.toFixed(2))
        });

        // 동일 룰의 보너스는 중복 무한 복사를 막기 위해 룰별 상한을 적용
        if (!activatedRuleIds.has(rule.id)) {
          activatedRuleIds.add(rule.id);
          if (rule.effect.cropSpeedBonus) cropSpeedBonus += rule.effect.cropSpeedBonus;
          if (rule.effect.nightTipBonus) nightTipBonus += rule.effect.nightTipBonus;
          if (rule.effect.rentMultBonus) rentMult *= rule.effect.rentMultBonus;
          if (rule.effect.noisePenalty) noisePenalty += rule.effect.noisePenalty;
        }
      }
    }
  }

  const netRentMult = Number(Math.max(0.75, Math.min(2.25, rentMult * (1 + noisePenalty))).toFixed(2));
  return {
    tethers,
    activeRuleIds: [...activatedRuleIds],
    cropSpeedMult: Number((1 + Math.min(0.75, cropSpeedBonus)).toFixed(2)),
    nightTipMult: Number((1 + Math.min(0.90, nightTipBonus)).toFixed(2)),
    rentMult: netRentMult,
    noisePenalty: Number(noisePenalty.toFixed(2))
  };
}

// ==================== STEP 2A: NPC 반응형 가구 이용 & 이용료 코인 드랍 ====================
export const NPC_PLAYGROUND_ACTIONS = [
  { id: 'hammock_nap', keywords: ['hammock', 'bed', 'lounger', 'canopy'], label: '코 골며 낮잠 물방울', tollCoins: 20 },
  { id: 'fountain_dance', keywords: ['fountain', 'organ', 'pond'], label: '분수 앞 박수 댄스', tollCoins: 25 },
  { id: 'tea_table_sip', keywords: ['table', 'chair', 'cafe', 'swing', 'bench'], label: '야외 티타임', tollCoins: 20 },
  { id: 'trampoline_bounce', keywords: ['trampoline', 'jellyfish', 'umbrella'], label: '해파리 통통 점프', tollCoins: 30 }
];

export const MAX_DAILY_MICRO_TOLL_EVENTS = 45; // 30일 경제 밸런스 조화 상한 (~900~1,100G/일)

export function matchInteractiveFurnitureAction(catalogId) {
  const s = String(catalogId || '').toLowerCase();
  return NPC_PLAYGROUND_ACTIONS.find((act) => act.keywords.some((kw) => s.includes(kw))) || null;
}

export function triggerNpcFurnitureToll(state, npcName, placedItem) {
  if (!state || !placedItem) return { paid: false, coins: 0 };
  const act = matchInteractiveFurnitureAction(placedItem.catalogId);
  if (!act) return { paid: false, coins: 0 };

  state.decorPlayground = state.decorPlayground || { dailyTollsCount: 0, totalTollCoins: 0 };
  if (state.decorPlayground.dailyTollsCount >= MAX_DAILY_MICRO_TOLL_EVENTS) {
    return { paid: false, coins: 0, reason: 'daily_cap' };
  }
  state.decorPlayground.dailyTollsCount += 1;
  state.decorPlayground.totalTollCoins += act.tollCoins;
  state.coins = (Number(state.coins) || 0) + act.tollCoins;
  return {
    paid: true,
    coins: act.tollCoins,
    actionId: act.id,
    message: `🪙 ${npcName}이(가) ${act.label}을 즐기고 이용료 +${act.tollCoins} 코인을 짤랑! 남겼어요!`
  };
}

// ==================== STEP 2B: 외곽 성게 바위 영토 개간 (Blocked Reef Lots) ====================
export const BLOCKED_REEF_LOTS = [
  {
    id: 'lot_nw_coral',
    name: '북서쪽 산호 명당 부지',
    x: -28.0,
    z: -24.0,
    radius: 5.5,
    costCoins: 4500,
    costDew: 12,
    treasureCoins: 1800,
    treasureDew: 8,
    goldTileMult: 1.15
  },
  {
    id: 'lot_sw_kelp',
    name: '남서쪽 해초 테라스 부지',
    x: -26.0,
    z: 25.0,
    radius: 5.5,
    costCoins: 14000,
    costDew: 25,
    treasureCoins: 4800,
    treasureDew: 15,
    goldTileMult: 1.20
  },
  {
    id: 'lot_se_pearl',
    name: '남동쪽 진주 별장 부지',
    x: 27.0,
    z: 24.0,
    radius: 5.5,
    costCoins: 38000,
    costDew: 45,
    treasureCoins: 12000,
    treasureDew: 25,
    goldTileMult: 1.25
  },
  {
    id: 'lot_ne_terrace',
    name: '북동쪽 심해 전망 명당 부지',
    x: 22.0,
    z: -26.0,
    radius: 5.5,
    costCoins: 95000,
    costDew: 80,
    treasureCoins: 30000,
    treasureDew: 40,
    goldTileMult: 1.35
  }
];

export function clearBlockedReefLot(state, lotId) {
  const lot = BLOCKED_REEF_LOTS.find((l) => l.id === lotId);
  if (!lot) return { ok: false, reason: '존재하지 않는 부지입니다.' };
  state.clearedReefLots = Array.isArray(state.clearedReefLots) ? state.clearedReefLots : [];
  if (state.clearedReefLots.includes(lotId)) {
    return { ok: false, reason: '이미 개간 완료된 황금 명당 부지입니다.' };
  }
  const curCoins = Number(state.coins) || 0;
  const curDew = Number(state.socialAquaria?.pearlDew) || 0;
  if (!state.devMode) {
    if (curCoins < lot.costCoins) return { ok: false, reason: `코인이 부족해요! (필요 ${lot.costCoins.toLocaleString()}G)` };
    if (curDew < lot.costDew) return { ok: false, reason: `진주 이슬이 부족해요! (필요 ${lot.costDew}개)` };
    state.coins = curCoins - lot.costCoins;
    state.socialAquaria = state.socialAquaria || {};
    state.socialAquaria.pearlDew = curDew - lot.costDew;
  }
  state.clearedReefLots.push(lotId);
  state.coins = (Number(state.coins) || 0) + lot.treasureCoins;
  state.socialAquaria = state.socialAquaria || {};
  state.socialAquaria.pearlDew = (state.socialAquaria.pearlDew || 0) + lot.treasureDew;
  return {
    ok: true,
    lot,
    treasureCoins: lot.treasureCoins,
    treasureDew: lot.treasureDew,
    message: `⛏️ [${lot.name}] 성게 바위 정화 완료! 숨겨진 보물상자 +${lot.treasureCoins.toLocaleString()}G 발견!`
  };
}
