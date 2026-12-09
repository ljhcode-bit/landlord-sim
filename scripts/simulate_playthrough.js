// scripts/simulate_playthrough.js — AQUARIA 헤드리스 자율 플레이어 시뮬레이터 (Human-Paced 3-Season + +10강 마스터 완주 실측기)
// 실행: node scripts/simulate_playthrough.js [--label=BASELINE|TUNED] [--json-out=path]
import fs from 'fs';
import {
  SAGA_EPISODES,
  ensureSagaStoryState,
  getSagaPassiveIncomeMultiplier
} from '../petit-saga-story-data.js';
import {
  NIGHT_RUSH_DISH_CATALOG,
  RUSH_MULTIPLIER_TIERS,
  SYNERGY_SET_DEFINITIONS,
  STAR_FORGE_TIER_TABLE,
  DEEP_SEA_BOSS_BOUNTIES,
  applyEconomySoftCap
} from '../petit-hyper-addiction-data.js';

// 결정론적 PRNG (동일 시드로 패치 전/후 공정 비교)
function createRng(seed = 20261209) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 소프트캡 적용 수익 배수 계산기 (실제 엔진 수식 반영)
function computeEffectiveMultiplier(state) {
  const ha = state.hyperAddiction;
  let rawMult = 1.0;
  for (const def of SYNERGY_SET_DEFINITIONS) {
    if (def.evaluate(state).active) {
      rawMult *= def.mult;
    }
  }
  const sagaMult = getSagaPassiveIncomeMultiplier(state);
  rawMult *= sagaMult;

  return applyEconomySoftCap(rawMult);
}

function computeVillageCharmStars(state) {
  const placed = (state.planetPlaced || []).length;
  const treeLv = Math.max(1, state.worldTree?.level || 1);
  const aqSpecies = state.socialAquaria?.donatedExhibits?.length || 0;
  const extraDomes = (state.saga?.eastSpaDomeUnlocked ? 2 : 0) + (state.saga?.southVipDomeUnlocked ? 3 : 0);
  return Math.min(20, Math.floor(treeLv * 0.5 + placed * 0.2 + aqSpecies * 0.35 + extraDomes));
}

function checkEpisodeReadySim(ep, state) {
  const s = state.saga;
  if (ep.targetFishCount && (s.sagaFishCaught || 0) < ep.targetFishCount) return false;
  if (ep.targetCoins && state.coins < ep.targetCoins) return false;
  if (ep.reqCharmStars && computeVillageCharmStars(state) < ep.reqCharmStars) return false;
  const maxForge = Math.max(...Object.values(state.hyperAddiction.starForgeLevels));
  if (ep.reqStarForgeLv && maxForge < ep.reqStarForgeLv) return false;
  if (ep.reqNightRushRevenue && state.hyperAddiction.bestNightRushRevenue < ep.reqNightRushRevenue) return false;
  if (ep.reqAquariumSpecies && (state.socialAquaria.donatedExhibits.length) < ep.reqAquariumSpecies) return false;
  if (ep.reqBossCount && state.hyperAddiction.defeatedBossIds.length < ep.reqBossCount) return false;
  return true;
}

export function runAutonomousPlaythrough(options = {}) {
  const rng = createRng(options.seed || 20261209);
  const DAILY_PLAY_SECONDS = (options.dailyMinutes || 52) * 60; // 하루 평균 52분 (45~60분 중앙값)
  const MAX_DAYS = 120;

  const state = {
    coins: 0,
    energy: 100,
    maxEnergy: 100,
    worldTree: { level: 1, waterCount: 0 },
    planetPlaced: [],
    indoorPlaced: [],
    gatherStats: { fish: 0, fruit: 0, crop: 0 },
    socialAquaria: { pearlDew: 5, donatedExhibits: [] },
    hyperAddiction: {
      starForgeLevels: { harpoon: 0, bubble_net: 0, watering: 0, hand: 0 },
      starForgePity: { harpoon: 0, bubble_net: 0, watering: 0, hand: 0 },
      defeatedBossIds: [],
      bestNightRushRevenue: 0,
      unlockedQuickSets: [],
      unlockedPrestiges: [],
      nightRushCount: 0,
      dailyAttendanceDay: 0
    },
    saga: {}
  };
  ensureSagaStoryState(state);

  const milestones = [];
  const logMilestone = (id, label, day, totalSec) => {
    if (milestones.some((m) => m.id === id)) return;
    const hours = Number((totalSec / 3600).toFixed(2));
    milestones.push({
      id,
      label,
      day,
      totalSec: Math.round(totalSec),
      totalHours: hours,
      coinsAtClear: Math.round(state.coins),
      dewAtClear: Math.round(state.socialAquaria.pearlDew),
      harpoonLv: state.hyperAddiction.starForgeLevels.harpoon,
      charmStars: computeVillageCharmStars(state),
      aquariumCount: state.socialAquaria.donatedExhibits.length,
      effMult: computeEffectiveMultiplier(state)
    });
  };

  let totalSec = 0;
  let day = 0;
  let deadlocks = 0;

  // Day 1 프롤로그: 오프닝 300마리 열대어 잠수 버스 + 계약서 도장 + 강상어 1차 협박 (약 3분 30초)
  totalSec += 210;
  state.saga.prologueContractSigned = true;
  state.saga.kangThreatSeen = true;
  logMilestone('prologue', '프롤로그 (잠수 버스 착륙 & 깨알 계약서 서명)', 1, totalSec);

  while (day < MAX_DAYS) {
    day++;
    state.hyperAddiction.dailyAttendanceDay = day;
    let dayRemainSec = DAILY_PLAY_SECONDS;
    let nightRushesToday = 0;
    const maxNightRushesPerDay = 2; // 현실 유저: 하루 평균 1~2회 야간 90초 영업
    const startCoinsToday = state.coins;

    // 1) 일일 출석 & 세계수 이슬 공명 보너스 (하루 1회, 약 90초)
    if (day >= 2) {
      dayRemainSec -= 90;
      totalSec += 90;
      const dailyDew = 6 + Math.min(20, Math.floor(day * 0.6));
      const dailyCoins = 250 + day * 140;
      state.socialAquaria.pearlDew += dailyDew;
      state.coins += dailyCoins;
      state.worldTree.waterCount += 3;
      if (state.worldTree.level < 30 && state.worldTree.waterCount >= state.worldTree.level * 4) {
        state.worldTree.level += 1;
      }
    }

    while (dayRemainSec > 120) {
      const mult = computeEffectiveMultiplier(state);
      const harpoonLv = state.hyperAddiction.starForgeLevels.harpoon;
      const s = state.saga;

      // A) 완료 가능한 현재 메인 스토리 에피소드 즉시 체크 & 클리어 (대화+컷신 2.5분 소모)
      const activeEp = SAGA_EPISODES.find((ep) => !s.completedEpisodes.includes(ep.id));
      if (activeEp && checkEpisodeReadySim(activeEp, state)) {
        if (activeEp.payCostOnClear > 0) state.coins = Math.max(0, state.coins - activeEp.payCostOnClear);
        s.completedEpisodes.push(activeEp.id);
        state.coins += (activeEp.rewardCoins || 0);
        state.socialAquaria.pearlDew += (activeEp.rewardDew || 0);
        if (activeEp.id === 's1_ep3') { s.villageRemodeled = true; s.season = Math.max(s.season, 2); }
        if (activeEp.id === 's2_ep1') { s.eastSpaDomeUnlocked = true; }
        if (activeEp.id === 's2_ep3') { s.southVipDomeUnlocked = true; s.season = Math.max(s.season, 3); }
        if (activeEp.id === 's3_ep1') { s.atlantisSealOpened = true; }
        dayRemainSec -= 150;
        totalSec += 150;
        logMilestone(activeEp.id, `${activeEp.episodeNo} ${activeEp.title}`, day, totalSec);
        continue;
      }

      // B) 마을 꾸미기 & 가구 배치 투자 (매력도 및 시너지 세트 확보)
      if (state.planetPlaced.length < 36 && state.coins >= 1200 && (activeEp?.reqCharmStars || 0) > computeVillageCharmStars(state)) {
        const itemCost = 900 + state.planetPlaced.length * 180;
        if (state.coins >= itemCost) {
          state.coins -= itemCost;
          const ids = ['furn_golden_canopy_bed', 'furn_rattan_swing_chair', 'furn_star_rug_patch', 'unique_solar_fountain', 'flower_sunflower_cluster', 'tree_golden_autumn', 'fence_coral'];
          state.planetPlaced.push({ catalogId: ids[state.planetPlaced.length % ids.length] });
          dayRemainSec -= 65;
          totalSec += 65;
          continue;
        }
      }

      // C) 진주 대장간 +1강 ~ +10강 스타 세공 시도 (골든존 적중률 65% 가정, 실패 시 천장 +25%)
      const nextTier = STAR_FORGE_TIER_TABLE.find((t) => t.targetLv === harpoonLv + 1);
      const wantForge = nextTier && (
        (activeEp?.reqStarForgeLv && harpoonLv < activeEp.reqStarForgeLv)
        || (s.completedEpisodes.includes('s1_ep2') && harpoonLv < 10 && state.coins >= nextTier.coinCost * 1.35 && state.socialAquaria.pearlDew >= nextTier.dewCost)
      );
      if (wantForge && state.coins >= nextTier.coinCost && state.socialAquaria.pearlDew >= nextTier.dewCost) {
        state.coins -= nextTier.coinCost;
        state.socialAquaria.pearlDew -= nextTier.dewCost;
        dayRemainSec -= 45;
        totalSec += 45;
        const pity = state.hyperAddiction.starForgePity.harpoon || 0;
        const hitGolden = rng() < 0.65;
        const rate = pity >= 100 ? 100 : Math.min(100, nextTier.baseRate + (hitGolden ? 15 : 0));
        if (rng() * 100 < rate) {
          state.hyperAddiction.starForgeLevels.harpoon += 1;
          state.hyperAddiction.starForgePity.harpoon = 0;
          if (state.hyperAddiction.starForgeLevels.harpoon === 10) {
            logMilestone('forge_plus10', '진주 대장간 +10강 신화 작살 완성!', day, totalSec);
          }
        } else {
          state.hyperAddiction.starForgePity.harpoon = Math.min(100, pity + 25);
        }
        continue;
      }

      // D) 야간 90초 황금 식당 피크타임 영업 (하루 최대 2회, 준비+영업+정산 총 210초)
      if (s.completedEpisodes.includes('s1_ep2') && nightRushesToday < maxNightRushesPerDay && dayRemainSec >= 240) {
        nightRushesToday++;
        dayRemainSec -= 210;
        totalSec += 210;

        // 현재 진행도에 맞는 특선 요리 선택
        const dishIdx = s.atlantisSealOpened ? 4 : (s.eastSpaDomeUnlocked ? 3 : (s.completedEpisodes.includes('s1_ep3') ? 2 : 0));
        const dish = NIGHT_RUSH_DISH_CATALOG[dishIdx] || NIGHT_RUSH_DISH_CATALOG[0];
        const servedPlates = 8 + Math.min(8, Math.floor(harpoonLv * 0.7));
        const avgRushMult = s.completedEpisodes.includes('s2_ep3') ? 6.2 : 3.4;
        const rushRevenue = Math.round(dish.basePrice * servedPlates * avgRushMult * mult * 0.36);
        const rushDew = Math.round(dish.dewTip * servedPlates * 0.28);

        state.coins += rushRevenue;
        state.socialAquaria.pearlDew += rushDew;
        state.hyperAddiction.nightRushCount += 1;
        if (rushRevenue > state.hyperAddiction.bestNightRushRevenue) {
          state.hyperAddiction.bestNightRushRevenue = rushRevenue;
        }
        continue;
      }

      // E) 심해 잠수 원정 사냥 (1회 평균 3.8분 = 228초, 산소 0% 블랙아웃 실패율 15% 반영!)
      if (s.completedEpisodes.includes('s1_ep1') && dayRemainSec >= 240) {
        dayRemainSec -= 228;
        totalSec += 228;
        const blackout = rng() < 0.15;
        const caughtCount = blackout ? 1 : (4 + Math.floor(harpoonLv * 0.5) + Math.floor(rng() * 3));
        state.saga.sagaFishCaught += caughtCount;
        state.gatherStats.fish += caughtCount;

        // 아쿠아 수족관 신규 어종 기증 (최대 16종)
        if (!blackout && state.socialAquaria.donatedExhibits.length < 16 && rng() < 0.42) {
          state.socialAquaria.donatedExhibits.push(`fish_species_${state.socialAquaria.donatedExhibits.length + 1}`);
          if (state.socialAquaria.donatedExhibits.length === 16) {
            logMilestone('aquarium_complete', '아쿠아 생태 수족관 16종 도감 완성!', day, totalSec);
          }
        }

        // 심해 3~5층 보스 도전 (장비 +6강 이상일 때 도전 가능, +8강 이상에서 고승률)
        const canFightBoss = s.completedEpisodes.includes('s2_ep2') && harpoonLv >= 6 && !blackout;
        if (canFightBoss && state.hyperAddiction.defeatedBossIds.length < DEEP_SEA_BOSS_BOUNTIES.length) {
          const bossWinChance = harpoonLv >= 9 ? 0.65 : (harpoonLv >= 7 ? 0.35 : 0.15);
          if (rng() < bossWinChance) {
            const nextBoss = DEEP_SEA_BOSS_BOUNTIES[state.hyperAddiction.defeatedBossIds.length];
            if (nextBoss) {
              state.hyperAddiction.defeatedBossIds.push(nextBoss.id);
              state.coins += Math.round(nextBoss.bountyCoins * Math.min(2.5, mult * 0.35));
              state.socialAquaria.pearlDew += Math.round(nextBoss.bountyDew * 0.45);
              logMilestone(`boss_${nextBoss.id}`, `심해 보스 토벌: ${nextBoss.name}`, day, totalSec);
            }
          }
        }

        const fishBaseVal = s.atlantisSealOpened ? 950 : (s.eastSpaDomeUnlocked ? 480 : 185);
        const diveCoins = Math.round(caughtCount * fishBaseVal * mult * (blackout ? 0.35 : 1.0));
        const diveDew = blackout ? 1 : (3 + Math.floor(caughtCount * 0.7));
        state.coins += diveCoins;
        state.socialAquaria.pearlDew += diveDew;
        continue;
      }

      // F) 초반 마을 과일나무·조개 채집 & 온실 텃밭 수확 (1사이클 180초, 기운 소모/침대 휴식 포함)
      dayRemainSec -= 180;
      totalSec += 180;
      const harvestCoins = Math.round((240 + (s.completedEpisodes.includes('s1_ep1') ? 190 : 0)) * mult);
      state.coins += harvestCoins;
      state.socialAquaria.pearlDew += 2;
      state.gatherStats.fruit += 3;
      state.gatherStats.crop += s.completedEpisodes.includes('s1_ep1') ? 4 : 0;
    }

    if (state.coins === startCoinsToday && state.saga.completedEpisodes.length < SAGA_EPISODES.length) {
      deadlocks++;
    }

    // 최종 고수의 경지 달성 여부 체크: 8개 메인 에피소드 완료 + +10강 신화 작살 + 수족관 16종 + 보스 2종 토벌
    const allEpisodesDone = SAGA_EPISODES.every((ep) => state.saga.completedEpisodes.includes(ep.id));
    const masteryDone = allEpisodesDone
      && state.hyperAddiction.starForgeLevels.harpoon >= 10
      && state.socialAquaria.donatedExhibits.length >= 16
      && state.hyperAddiction.defeatedBossIds.length >= DEEP_SEA_BOSS_BOUNTIES.length;

    if (masteryDone) {
      logMilestone('mastery_complete', '👑 고수의 경지 달성 (시즌 3 아틀란티스 마스터 + +10강 신화 장비 + 도감 완성)', day, totalSec);
      break;
    }
  }

  return {
    totalDays: day,
    totalHours: Number((totalSec / 3600).toFixed(2)),
    deadlocks,
    finalState: {
      coins: Math.round(state.coins),
      dew: Math.round(state.socialAquaria.pearlDew),
      harpoonLv: state.hyperAddiction.starForgeLevels.harpoon,
      episodesDone: state.saga.completedEpisodes.length,
      episodesTotal: SAGA_EPISODES.length,
      charmStars: computeVillageCharmStars(state),
      aquariumSpecies: state.socialAquaria.donatedExhibits.length,
      bossesDefeated: state.hyperAddiction.defeatedBossIds.length,
      effMult: computeEffectiveMultiplier(state)
    },
    milestones
  };
}

// CLI 직접 실행 시 콘솔 리포트 출력
const args = process.argv.slice(2);
const labelArg = args.find((a) => a.startsWith('--label='))?.split('=')[1] || 'SIMULATION';
const jsonOutArg = args.find((a) => a.startsWith('--json-out='))?.split('=')[1] || null;

const result = runAutonomousPlaythrough();
console.log(`\n================ [AQUARIA ${labelArg} PLAYTHROUGH REPORT] ================`);
console.log(`총 소요 일수: Day ${result.totalDays} (하루 평균 52분 기준, 누적 ${result.totalHours}시간) | 데드락: ${result.deadlocks}건`);
console.log(`최종 상태: 에피소드 ${result.finalState.episodesDone}/${result.finalState.episodesTotal} | +${result.finalState.harpoonLv}강 | 매력도 ★${result.finalState.charmStars} | 수족관 ${result.finalState.aquariumSpecies}/16종 | 보스 ${result.finalState.bossesDefeated}마리 | 배수 ×${result.finalState.effMult}`);
console.log('------------------------------------------------------------------------');
for (const m of result.milestones) {
  console.log(`Day ${String(m.day).padStart(2, ' ')} (${String(m.totalHours).padStart(5, ' ')}h) | ${m.label} [보유 ${m.coinsAtClear.toLocaleString()}G, +${m.harpoonLv}강, ★${m.charmStars}, 수족관 ${m.aquariumCount}종, ×${m.effMult}]`);
}
console.log('========================================================================\n');

if (jsonOutArg) {
  fs.writeFileSync(jsonOutArg, JSON.stringify(result, null, 2), 'utf8');
}
