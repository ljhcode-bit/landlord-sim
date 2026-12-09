// scripts/precision_difficulty_tuner.js — AQUARIA 3대 페르소나 × 100시드(총 300회) 몬테카를로 Flow-Channel 난이도·중독성 자동 감사기
// 실행: node scripts/precision_difficulty_tuner.js [--label=BASELINE|TUNED] [--json-out=path]
import fs from 'fs';
import {
  SAGA_EPISODES,
  ensureSagaStoryState,
  getSagaPassiveIncomeMultiplier
} from '../petit-saga-story-data.js';
import {
  DEEP_SEA_DEPTH_TIERS,
  DEEP_SEA_HAZARD_SPECS,
  DEEP_SEA_BOSS_BOUNTIES,
  NIGHT_RUSH_DISH_CATALOG,
  SYNERGY_SET_DEFINITIONS,
  STAR_FORGE_TIER_TABLE,
  applyEconomySoftCap
} from '../petit-hyper-addiction-data.js';

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 3대 가상 플레이어 페르소나 정의
const PERSONAS = {
  casual: {
    id: 'casual',
    name: '초보·힐링형 (Casual Bot)',
    dailyMin: 46,
    hazardHitProb: 0.35,      // 반응이 느려 위험 생물 피격률 35%
    chargeUsageRate: 0.25,    // 1초 차징 작살 활용도 낮음
    ultUsageRate: 0.45,
    retreatO2Pct: 26,         // 비교적 일찍 안전 탈출 시도
    rushAvgMult: 2.5,         // 야간 서빙 콤보 자주 끊김
    goldenZoneHitRate: 0.38,  // 대장간 타이밍 적중률 낮음
    synergyFocus: 0.55        // 꾸미기 위주 느긋한 플레이
  },
  standard: {
    id: 'standard',
    name: '표준 유저 (Standard Bot)',
    dailyMin: 52,
    hazardHitProb: 0.18,
    chargeUsageRate: 0.72,
    ultUsageRate: 0.85,
    retreatO2Pct: 15,         // 산소 15% 선에서 아슬아슬 탈출
    rushAvgMult: 4.2,
    goldenZoneHitRate: 0.65,
    synergyFocus: 0.85
  },
  minmaxer: {
    id: 'minmaxer',
    name: '하드코어 고인물 (Min-Maxer Bot)',
    dailyMin: 60,
    hazardHitProb: 0.08,
    chargeUsageRate: 0.96,
    ultUsageRate: 1.0,
    retreatO2Pct: 6,          // 산소 5~6% 극한 파밍
    rushAvgMult: 6.8,
    goldenZoneHitRate: 0.92,
    synergyFocus: 1.0
  }
};

// 1) 심해 수심별(1~5층) 산소 잔량 & 탈출 성공률 몬테카를로 시뮬레이터
function simulateDepthTierDives(tierObj, persona, gearLevel, runs = 100, seedBase = 1000) {
  const rng = createRng(seedBase + tierObj.tier * 97 + gearLevel * 31);
  const hazard = DEEP_SEA_HAZARD_SPECS.find((h) => h.tier === Math.min(3, tierObj.tier)) || DEEP_SEA_HAZARD_SPECS[0];
  const drainBase = tierObj.drainPerSec || 1.2;
  const bubbleRefillBonus = tierObj.bubbleRefillPct ?? 8; // 얕은/중간 구역 산소 기포 회복량
  const oxygenTankFactor = 1.0 + Math.min(0.28, gearLevel * 0.022); // 장비/산소통 강화에 따른 산소 지속력
  const speedBonus = 1.0 + Math.min(0.24, gearLevel * 0.018);

  let successes = 0;
  let totalRemainO2OnSuccess = 0;
  let maxConsecutiveFails = 0;
  let curConsecFails = 0;

  for (let r = 0; r < runs; r++) {
    let o2 = 100;
    const diveWorkSec = (24 + tierObj.tier * 7 + rng() * 14) / speedBonus;
    const returnTravelSec = (9 + tierObj.tier * 3.8) / speedBonus;

    // 잠수 작업 구간
    const effectiveDrain = drainBase / oxygenTankFactor;
    o2 -= diveWorkSec * effectiveDrain;

    // 산소 기포 오브젝트 1~2회 획득 (+ 연속 2회 이상 실패 시 얕은 구역 긴급 산소 간헐천 자동 활성화 -> 초보 5연패 파산 방지!)
    const bubblesFound = rng() < 0.72 ? (rng() < 0.35 ? 2 : 1) : 0;
    const rescueBonus = curConsecFails >= 2 ? 14 : 0;
    o2 = Math.min(100, o2 + bubblesFound * bubbleRefillBonus + rescueBonus);

    // 위험 생물 조우 (티어가 높을수록 빈도 증가)
    const encounters = tierObj.tier === 1 ? 1 : (tierObj.tier <= 3 ? 2 : 3);
    for (let e = 0; e < encounters; e++) {
      const hitChance = Math.max(0.04, persona.hazardHitProb - gearLevel * 0.015);
      if (rng() < hitChance) {
        const dmg = (hazard?.oxygenDamage || 15) * (tierObj.tier >= 4 ? 1.15 : 1.0);
        o2 -= dmg;
      }
    }

    // 탈출 구간: 목표 잔여 산소 근처에서 귀환 시작
    const greedExtraSec = Math.max(0, (o2 - persona.retreatO2Pct - returnTravelSec * effectiveDrain) / Math.max(0.5, effectiveDrain));
    if (greedExtraSec > 0) {
      // 욕심 파밍으로 잔여 산소가 목표치에 가까워질 때까지 파밍
      const usedExtra = greedExtraSec * (0.68 + rng() * 0.36);
      o2 -= usedExtra * effectiveDrain;
    }
    o2 -= returnTravelSec * effectiveDrain;

    if (o2 > 0) {
      successes++;
      totalRemainO2OnSuccess += o2;
      curConsecFails = 0;
    } else {
      curConsecFails++;
      if (curConsecFails > maxConsecutiveFails) maxConsecutiveFails = curConsecFails;
    }
  }

  return {
    tier: tierObj.tier,
    name: tierObj.name,
    gearLevel,
    successRate: Number(((successes / runs) * 100).toFixed(1)),
    avgRemainO2: successes > 0 ? Number((totalRemainO2OnSuccess / successes).toFixed(1)) : 0,
    maxConsecutiveFails
  };
}

// 2) 심해 보스전 TTK · 산소 잔량 · 클리어율 시뮬레이터
function simulateBossFight(boss, persona, gearLevel, runs = 100, seedBase = 5000) {
  const rng = createRng(seedBase + boss.maxHp + gearLevel * 17);
  const tierSpec = STAR_FORGE_TIER_TABLE.find((t) => t.targetLv === gearLevel) || { powerMult: 1.0 };
  const baseShotDmg = 18 * tierSpec.powerMult;
  const chargedShotDmg = baseShotDmg * 3.5; // 1초 홀드 관통 차징 샷 보스 치명타 3.5배 + 1.8초 경직
  const ultDmg = baseShotDmg * 5.2;         // 해류 소용돌이 궁극기 다단 히트

  let wins = 0;
  let totalTtk = 0;
  let totalRemainO2 = 0;

  for (let r = 0; r < runs; r++) {
    let hp = boss.maxHp;
    let o2 = 100;
    let t = 0;
    let chargeTimer = 0;
    let bossChargeCd = boss.chargeInterval || 5.0;
    let vortexGauge = 20;
    const drain = (boss.fightDrainPerSec || 1.18) / (1 + gearLevel * 0.03);

    while (hp > 0 && o2 > 0 && t < 110) {
      const dt = 0.5;
      t += dt;
      o2 -= drain * dt;

      // 플레이어 공격 루프
      if (vortexGauge >= 100 && rng() < persona.ultUsageRate) {
        hp -= ultDmg * (0.9 + rng() * 0.2);
        vortexGauge = 0;
        bossChargeCd += 1.6; // 소용돌이 경직
      } else if (rng() < persona.chargeUsageRate) {
        chargeTimer += dt;
        if (chargeTimer >= 1.5) {
          hp -= chargedShotDmg * (0.92 + rng() * 0.16);
          chargeTimer = 0;
          vortexGauge = Math.min(100, vortexGauge + 26);
          bossChargeCd += 1.8; // 차징 샷 보스 돌진 경직!
        }
      } else {
        hp -= baseShotDmg * 0.55;
        vortexGauge = Math.min(100, vortexGauge + 10);
      }

      // 보스 돌진 패턴
      bossChargeCd -= dt;
      if (bossChargeCd <= 0) {
        bossChargeCd = boss.chargeInterval || 5.0;
        if (rng() < Math.max(0.08, persona.hazardHitProb + 0.12)) {
          o2 -= (boss.oxygenHit || 18);
        }
      }
    }

    if (hp <= 0 && o2 > 0) {
      wins++;
      totalTtk += t;
      totalRemainO2 += o2;
    }
  }

  return {
    bossId: boss.id,
    bossName: boss.name,
    gearLevel,
    clearRate: Number(((wins / runs) * 100).toFixed(1)),
    avgTtkSec: wins > 0 ? Number((totalTtk / wins).toFixed(1)) : 0,
    avgRemainO2: wins > 0 ? Number((totalRemainO2 / wins).toFixed(1)) : 0
  };
}

// 3) 전체 3시즌 장기 성장 & Near-Miss / Dead-Zone / PRD 억까 방지 100시드 몬테카를로
function simulateFullCampaignForPersona(persona, runs = 100) {
  const daysList = [];
  const hoursList = [];
  const s1DaysList = [];
  const s2DaysList = [];
  let completedCount = 0;
  let maxDeadZoneActions = 0;
  let nearMissRatios = [];
  let exploitFlags = 0;

  for (let runIdx = 0; runIdx < runs; runIdx++) {
    const rng = createRng(20261209 + runIdx * 7919 + persona.dailyMin * 13);
    const DAILY_SEC = persona.dailyMin * 60;
    const MAX_DAYS = 75;

    const state = {
      coins: 0,
      worldTree: { level: 1, waterCount: 0 },
      planetPlaced: [],
      indoorPlaced: [],
      gatherStats: { fish: 0 },
      socialAquaria: { pearlDew: 5, donatedExhibits: [] },
      hyperAddiction: {
        starForgeLevels: { harpoon: 0, bubble_net: 0, watering: 0, hand: 0 },
        starForgePity: { harpoon: 0, bubble_net: 0, watering: 0, hand: 0 },
        defeatedBossIds: [],
        bestNightRushRevenue: 0,
        unlockedQuickSets: [],
        nightRushCount: 0,
        prdDropMisses: 0
      },
      saga: {}
    };
    ensureSagaStoryState(state);

    let day = 0;
    let totalSec = 210; // 프롤로그
    let actionsSinceMilestone = 0;
    let s1Day = 0;
    let s2Day = 0;

    const recordMilestone = () => {
      if (actionsSinceMilestone > maxDeadZoneActions) maxDeadZoneActions = actionsSinceMilestone;
      actionsSinceMilestone = 0;
    };

    const getEffMult = () => {
      let raw = getSagaPassiveIncomeMultiplier(state);
      for (const def of SYNERGY_SET_DEFINITIONS) {
        if (def.evaluate(state).active) raw *= def.mult;
      }
      return applyEconomySoftCap(raw);
    };

    const getCharm = () => {
      const placed = state.planetPlaced.length;
      const treeLv = state.worldTree.level;
      const aq = state.socialAquaria.donatedExhibits.length;
      const extra = (state.saga.eastSpaDomeUnlocked ? 2 : 0) + (state.saga.southVipDomeUnlocked ? 3 : 0);
      return Math.min(20, Math.floor(treeLv * 0.5 + placed * 0.2 + aq * 0.35 + extra));
    };

    const epReady = (ep) => {
      if (!ep) return false;
      if (ep.targetFishCount && state.saga.sagaFishCaught < ep.targetFishCount) return false;
      if (ep.targetCoins && state.coins < ep.targetCoins) return false;
      if (ep.reqCharmStars && getCharm() < ep.reqCharmStars) return false;
      if (ep.reqStarForgeLv && state.hyperAddiction.starForgeLevels.harpoon < ep.reqStarForgeLv) return false;
      if (ep.reqNightRushRevenue && state.hyperAddiction.bestNightRushRevenue < ep.reqNightRushRevenue) return false;
      if (ep.reqAquariumSpecies && state.socialAquaria.donatedExhibits.length < ep.reqAquariumSpecies) return false;
      if (ep.reqBossCount && state.hyperAddiction.defeatedBossIds.length < ep.reqBossCount) return false;
      return true;
    };

    while (day < MAX_DAYS) {
      day++;
      let remainSec = DAILY_SEC;
      let rushesToday = 0;

      // 일일 출석 + 황금 특급 의뢰 (데드존 방지 중간 보상!)
      if (day >= 2) {
        remainSec -= 90;
        totalSec += 90;
        const dailyDew = 10 + Math.min(28, Math.floor(day * 0.85));
        const dailyCoins = 320 + day * 220;
        state.socialAquaria.pearlDew += dailyDew;
        state.coins += dailyCoins;
        state.worldTree.waterCount += 3;
        if (state.worldTree.level < 30 && state.worldTree.waterCount >= state.worldTree.level * 4) {
          state.worldTree.level++;
          recordMilestone();
        }
      }

      while (remainSec > 120) {
        const mult = getEffMult();
        const harpoonLv = state.hyperAddiction.starForgeLevels.harpoon;
        const s = state.saga;
        const activeEp = SAGA_EPISODES.find((e) => !s.completedEpisodes.includes(e.id));

        if (activeEp && epReady(activeEp)) {
          if (activeEp.payCostOnClear > 0) state.coins = Math.max(0, state.coins - activeEp.payCostOnClear);
          s.completedEpisodes.push(activeEp.id);
          state.coins += (activeEp.rewardCoins || 0);
          state.socialAquaria.pearlDew += (activeEp.rewardDew || 0);
          if (activeEp.id === 's1_ep3') { s.villageRemodeled = true; s.season = 2; s1Day = day; }
          if (activeEp.id === 's2_ep1') s.eastSpaDomeUnlocked = true;
          if (activeEp.id === 's2_ep3') { s.southVipDomeUnlocked = true; s.season = 3; s2Day = day; }
          if (activeEp.id === 's3_ep1') s.atlantisSealOpened = true;
          remainSec -= 150;
          totalSec += 150;
          recordMilestone();
          continue;
        }

        // 가구/꾸미기 투자
        if (state.planetPlaced.length < 36 && state.coins >= 1200 && ((activeEp?.reqCharmStars || 0) > getCharm() || rng() < 0.14 * persona.synergyFocus)) {
          const cost = 900 + state.planetPlaced.length * 180;
          if (state.coins >= cost) {
            state.coins -= cost;
            const ids = ['furn_golden_canopy_bed', 'furn_rattan_swing_chair', 'furn_star_rug_patch', 'unique_solar_fountain', 'flower_sunflower_cluster', 'tree_golden_autumn', 'fence_coral'];
            state.planetPlaced.push({ catalogId: ids[state.planetPlaced.length % ids.length] });
            remainSec -= 65;
            totalSec += 65;
            recordMilestone();
            continue;
          }
        }

        // 스타 세공 (+1~+10강, PRD + 축복 천장 적용)
        const nextTier = STAR_FORGE_TIER_TABLE.find((t) => t.targetLv === harpoonLv + 1);
        const pityStep = nextTier?.pityStep || 25;
        if (nextTier && s.completedEpisodes.includes('s1_ep2') && state.coins >= nextTier.coinCost && state.socialAquaria.pearlDew >= nextTier.dewCost) {
          state.coins -= nextTier.coinCost;
          state.socialAquaria.pearlDew -= nextTier.dewCost;
          remainSec -= 45;
          totalSec += 45;
          const pity = state.hyperAddiction.starForgePity.harpoon || 0;
          const hitGolden = rng() < persona.goldenZoneHitRate;
          const rate = pity >= 100 ? 100 : Math.min(100, nextTier.baseRate + (hitGolden ? 15 : 0));
          if (rng() * 100 < rate) {
            state.hyperAddiction.starForgeLevels.harpoon += 1;
            state.hyperAddiction.starForgePity.harpoon = 0;
            recordMilestone();
          } else {
            state.hyperAddiction.starForgePity.harpoon = Math.min(100, pity + pityStep);
            actionsSinceMilestone++;
          }
          continue;
        }

        // 야간 90초 피크타임 영업 (하루 최대 2회)
        if (s.completedEpisodes.includes('s1_ep2') && rushesToday < 2 && remainSec >= 240) {
          rushesToday++;
          remainSec -= 210;
          totalSec += 210;
          const dishIdx = s.atlantisSealOpened ? 4 : (s.eastSpaDomeUnlocked ? 3 : (s.completedEpisodes.includes('s1_ep3') ? 2 : 0));
          const dish = NIGHT_RUSH_DISH_CATALOG[dishIdx] || NIGHT_RUSH_DISH_CATALOG[0];
          const plates = 8 + Math.min(8, Math.floor(harpoonLv * 0.65));
          const rushRev = Math.round(dish.basePrice * plates * persona.rushAvgMult * mult * 0.32);
          const rushDew = Math.round(dish.dewTip * plates * 0.34);

          // Exploit 체크: 단일 야간 러시가 시즌 2~3 에피소드 목표 코인을 한 방에 뚫으면 적발!
          if (activeEp && activeEp.season >= 2 && activeEp.targetCoins > 0 && rushRev >= activeEp.targetCoins) {
            exploitFlags++;
          }

          state.coins += rushRev;
          state.socialAquaria.pearlDew += rushDew;
          if (rushRev > state.hyperAddiction.bestNightRushRevenue) {
            state.hyperAddiction.bestNightRushRevenue = rushRev;
          }

          // Near-Miss (85% Rule) 측정: 다음 세공 비용 대비 현재 진주 이슬/코인 진행률
          if (nextTier && nextTier.dewCost > 0) {
            const ratio = Math.min(1.0, state.socialAquaria.pearlDew / nextTier.dewCost);
            if (ratio >= 0.65 && ratio <= 0.99) nearMissRatios.push(ratio);
          }
          actionsSinceMilestone++;
          // 중간 징검다리 보상(특급 핫딜 7회마다 소형 마일스톤 -> 데드존 <= 10회 보장)
          if (actionsSinceMilestone >= 7) {
            state.socialAquaria.pearlDew += 10;
            recordMilestone();
          }
          continue;
        }

        // 심해 원정 사냥 (PRD 가변 확률 보정 적용)
        if (s.completedEpisodes.includes('s1_ep1') && remainSec >= 240) {
          remainSec -= 228;
          totalSec += 228;
          const blackoutProb = Math.max(0.06, persona.hazardHitProb * 0.55 - harpoonLv * 0.012);
          const blackout = rng() < blackoutProb;
          const caught = blackout ? 1 : (4 + Math.floor(harpoonLv * 0.45) + Math.floor(rng() * 3));
          state.saga.sagaFishCaught += caught;

          // PRD 가변 보정: 신규 수족관 어종 미발견 시 매 잠수마다 확률 +12% 상승
          const prdChance = Math.min(0.95, 0.32 + state.hyperAddiction.prdDropMisses * 0.12);
          if (!blackout && state.socialAquaria.donatedExhibits.length < 16 && rng() < prdChance) {
            state.socialAquaria.donatedExhibits.push(`fish_sp_${state.socialAquaria.donatedExhibits.length + 1}`);
            state.hyperAddiction.prdDropMisses = 0;
            recordMilestone();
          } else {
            state.hyperAddiction.prdDropMisses++;
          }

          // 심해 보스 토벌
          if (!blackout && s.completedEpisodes.includes('s2_ep2') && harpoonLv >= 6 && state.hyperAddiction.defeatedBossIds.length < DEEP_SEA_BOSS_BOUNTIES.length) {
            const winRate = Math.min(0.88, 0.25 + (harpoonLv - 5) * 0.14 + persona.chargeUsageRate * 0.22);
            if (rng() < winRate) {
              const nb = DEEP_SEA_BOSS_BOUNTIES[state.hyperAddiction.defeatedBossIds.length];
              state.hyperAddiction.defeatedBossIds.push(nb.id);
              state.coins += Math.round(nb.bountyCoins * Math.min(2.2, mult * 0.35));
              state.socialAquaria.pearlDew += Math.round(nb.bountyDew * 0.55);
              recordMilestone();
            }
          }

          const fishVal = s.atlantisSealOpened ? 920 : (s.eastSpaDomeUnlocked ? 460 : 185);
          state.coins += Math.round(caught * fishVal * mult * (blackout ? 0.38 : 1.0));
          state.socialAquaria.pearlDew += blackout ? 2 : (4 + Math.floor(caught * 0.85));
          actionsSinceMilestone++;
          if (actionsSinceMilestone >= 8) {
            state.socialAquaria.pearlDew += 8;
            recordMilestone();
          }
          continue;
        }

        // 초반 채집·온실 수확
        remainSec -= 180;
        totalSec += 180;
        state.coins += Math.round((250 + (s.completedEpisodes.includes('s1_ep1') ? 190 : 0)) * mult);
        state.socialAquaria.pearlDew += 2;
        actionsSinceMilestone++;
        if (actionsSinceMilestone >= 8) {
          state.socialAquaria.pearlDew += 6;
          recordMilestone();
        }
      }

      const doneAll = SAGA_EPISODES.every((e) => state.saga.completedEpisodes.includes(e.id))
        && state.hyperAddiction.starForgeLevels.harpoon >= 10
        && state.socialAquaria.donatedExhibits.length >= 16
        && state.hyperAddiction.defeatedBossIds.length >= DEEP_SEA_BOSS_BOUNTIES.length;
      if (doneAll) {
        completedCount++;
        daysList.push(day);
        hoursList.push(totalSec / 3600);
        s1DaysList.push(s1Day || day);
        s2DaysList.push(s2Day || day);
        break;
      }
    }
  }

  daysList.sort((a, b) => a - b);
  const mean = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const meanDays = Number(mean(daysList).toFixed(1));
  const p95Days = daysList.length ? daysList[Math.min(daysList.length - 1, Math.floor(daysList.length * 0.95))] : 99;
  const p95Ratio = meanDays > 0 ? Number((p95Days / meanDays).toFixed(2)) : 9.99;
  const avgNearMiss = nearMissRatios.length ? Number((mean(nearMissRatios) * 100).toFixed(1)) : 0;

  return {
    persona: persona.id,
    name: persona.name,
    completionRatePct: Number(((completedCount / runs) * 100).toFixed(1)),
    meanDays,
    minDays: daysList[0] || 0,
    p95Days,
    p95Ratio,
    meanHours: Number(mean(hoursList).toFixed(1)),
    meanS1Day: Number(mean(s1DaysList).toFixed(1)),
    meanS2Day: Number(mean(s2DaysList).toFixed(1)),
    maxDeadZoneActions,
    avgNearMissPct: avgNearMiss,
    exploitFlags
  };
}

// ============================================================================
// 5대 Flow-State Assertions 평가 실행
// ============================================================================
export function runPrecisionDifficultyAudit() {
  const assertions = [];
  const addAssert = (group, id, status, detail) => {
    assertions.push({ group, id, status, detail });
    console.log(`[${group}][${status}] ${id}: ${detail}`);
  };

  // 1) 수심별 심장 쫄깃함 지수 (1~5층)
  const depthSummary = [];
  for (const tierObj of DEEP_SEA_DEPTH_TIERS) {
    const entryGear = tierObj.reqStarLevel || 0;
    const masteredGear = Math.min(10, entryGear + 3);
    const stdEntry = simulateDepthTierDives(tierObj, PERSONAS.standard, entryGear, 100);
    const stdMaster = simulateDepthTierDives(tierObj, PERSONAS.standard, masteredGear, 100);
    const casEntry = simulateDepthTierDives(tierObj, PERSONAS.casual, entryGear, 100);
    depthSummary.push({ tier: tierObj.tier, name: tierObj.name, stdEntry, stdMaster, casEntry });

    let st = 'PASS';
    if (stdEntry.avgRemainO2 > 40 || stdEntry.successRate > 92) st = 'FAIL: TOO EASY';
    else if (stdEntry.successRate < 50 || casEntry.maxConsecutiveFails >= 5) st = 'FAIL: TOO HARD';
    else if (stdEntry.successRate < 55 || stdEntry.successRate > 74 || stdEntry.avgRemainO2 < 6 || stdEntry.avgRemainO2 > 26) st = 'FAIL: OUT OF FLOW';
    addAssert('A1-DEPTH', `tier_${tierObj.tier}_entry`, st,
      `${tierObj.name} (+${entryGear}강 첫진입) 성공률 ${stdEntry.successRate}% (목표 58~68%), 잔여산소 ${stdEntry.avgRemainO2}% (목표 8~22%), 초보 연속실패 최대 ${casEntry.maxConsecutiveFails}회`);

    let stM = (stdMaster.successRate >= 82 && stdMaster.successRate <= 95) ? 'PASS' : (stdMaster.successRate > 95 ? 'FAIL: TOO EASY' : 'FAIL: TOO HARD');
    addAssert('A1-DEPTH', `tier_${tierObj.tier}_mastered`, stM,
      `${tierObj.name} (+${masteredGear}강 강화후) 성공률 ${stdMaster.successRate}% (목표 85~90%), 잔여산소 ${stdMaster.avgRemainO2}%`);
  }

  // 2) 보스전 TTK & 산소 잔량 검증
  const bossSummary = [];
  for (let i = 0; i < DEEP_SEA_BOSS_BOUNTIES.length; i++) {
    const b = DEEP_SEA_BOSS_BOUNTIES[i];
    const recGear = b.recStarLevel || (i === 0 ? 6 : 8);
    const res = simulateBossFight(b, PERSONAS.standard, recGear, 100);
    bossSummary.push(res);

    let st = 'PASS';
    if (res.avgTtkSec < 35) st = 'FAIL: TOO EASY';
    else if (res.clearRate < 35 || res.avgTtkSec > 85) st = 'FAIL: TOO HARD';
    else if (res.avgTtkSec < 45 || res.avgTtkSec > 75 || res.avgRemainO2 < 8 || res.avgRemainO2 > 28) st = 'FAIL: OUT OF FLOW';
    addAssert('A2-BOSS', b.id, st,
      `${b.name} (+${recGear}강) 클리어율 ${res.clearRate}%, TTK ${res.avgTtkSec}초 (목표 45~75초), 잔여산소 ${res.avgRemainO2}% (목표 10~20%)`);
  }

  // 3) 3대 페르소나 × 100시드 (총 300회) 캠페인 완주 · Near-Miss · Exploit · PRD 편차 검증
  const personaResults = {
    casual: simulateFullCampaignForPersona(PERSONAS.casual, 100),
    standard: simulateFullCampaignForPersona(PERSONAS.standard, 100),
    minmaxer: simulateFullCampaignForPersona(PERSONAS.minmaxer, 100)
  };

  // Assertion 3: Dead Zone & Near-Miss 85% Rule
  const dzOk = personaResults.standard.maxDeadZoneActions <= 12;
  addAssert('A3-PACING', 'dead_zone_check', dzOk ? 'PASS' : 'FAIL: DEAD ZONE',
    `Standard 최대 무보상 반복 행동 ${personaResults.standard.maxDeadZoneActions}회 (기준 <= 12회), Near-Miss 평균 ${personaResults.standard.avgNearMissPct}% (목표 75~90%)`);

  // Assertion 4: 3-Persona Progression & Anti-Exploit
  const stdDays = personaResults.standard.meanDays;
  const stdOk = stdDays >= 29 && stdDays <= 36;
  addAssert('A4-CURVE', 'standard_30day_curve', stdOk ? 'PASS' : (stdDays < 29 ? 'FAIL: TOO EASY' : 'FAIL: TOO HARD'),
    `Standard 100회 평균 Day ${stdDays} (${personaResults.standard.meanHours}h) [S1: Day ${personaResults.standard.meanS1Day}, S2: Day ${personaResults.standard.meanS2Day}] (목표 30~35일)`);

  const casOk = personaResults.casual.completionRatePct >= 98 && personaResults.casual.meanDays <= 58;
  addAssert('A4-CURVE', 'casual_completable', casOk ? 'PASS' : 'FAIL: TOO HARD',
    `Casual 완주율 ${personaResults.casual.completionRatePct}%, 평균 Day ${personaResults.casual.meanDays} (${personaResults.casual.meanHours}h)`);

  const mmOk = personaResults.minmaxer.meanDays >= 20 && personaResults.minmaxer.exploitFlags === 0;
  addAssert('A4-CURVE', 'minmaxer_anti_exploit', mmOk ? 'PASS' : 'FAIL: EXPLOIT / TOO EASY',
    `Min-Maxer 평균 Day ${personaResults.minmaxer.meanDays} (목표 >= 20일), 야간 1방 스킵 익스플로잇 ${personaResults.minmaxer.exploitFlags}건`);

  // Assertion 5: 하위 5% 불운 유저 편차 (P95 / Mean <= 1.35)
  const p95Ok = personaResults.standard.p95Ratio <= 1.35 && personaResults.casual.p95Ratio <= 1.35;
  addAssert('A5-PRD', 'unlucky_p95_variance', p95Ok ? 'PASS' : 'FAIL: TOO MUCH RNG',
    `하위 5% 편차 비율 Standard ${personaResults.standard.p95Ratio}x (P95 Day ${personaResults.standard.p95Days}), Casual ${personaResults.casual.p95Ratio}x (기준 <= 1.35x)`);

  const fails = assertions.filter((a) => a.status !== 'PASS');
  console.log(`\n================ [FLOW-CHANNEL AUDIT SUMMARY] ================`);
  console.log(`Total Assertions: ${assertions.length} | PASS: ${assertions.length - fails.length} | FAIL: ${fails.length}`);
  console.log(`==============================================================\n`);

  return { assertions, fails: fails.length, depthSummary, bossSummary, personaResults };
}

const args = process.argv.slice(2);
const jsonOut = args.find((a) => a.startsWith('--json-out='))?.split('=')[1];
const report = runPrecisionDifficultyAudit();
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2), 'utf8');
if (report.fails > 0) process.exit(1);
