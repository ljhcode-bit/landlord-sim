// petit-hyper-addiction-engine.js — AQUARIA v51 『극한 중독 5대 하드코어 도파민 루프 (Hyper-Addiction Core Engine)』 메인 런타임
// 1) 심해 외곽 거대 보스 발광 실루엣 티징 & 초반 30초 쾌속 도파민 온보딩 (첫 황금 잭팟 + 첫 3택 1 유물 드래프트)
// 2) 낮 파밍 -> 밤 90초 『황금 야간 식당 피크타임 서빙 러시 (x1.5 ~ x10.0 팁 배수 & 3D 자석 코인 폭죽)』
// 3) 12종 『3택 1 해신의 축복 로그라이트 유물 카드』 시너지 엔진
// 4) 발라트로식 『가구·수족관 세트 곱연산(×배수) 시너지 도감』 & 2층 펜트하우스/제2 온실/황금 잠수함 해금
// 5) 메이플 스타포스식 『+1강 ~ +10강 진주 대장간 스타 세공 (타이밍 캐치 + 천장 100% + 3D 네온 무기 오라 + 산호 재련)』
// 6) 상단 상시 『다음 해금 마일스톤 프로그레스 바 (Next Big Unlock Teaser)』

import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon, bakeAllGLBUIIcons, trigger3DButtonJellyPop } from './petit-glb-icon-studio.js';
import { playAquariaSynthTone } from './petit-aquaria-social-world.js';
import {
  NIGHT_RUSH_DISH_CATALOG,
  RUSH_MULTIPLIER_TIERS,
  ROGUELITE_BLESSING_RELICS,
  SYNERGY_SET_DEFINITIONS,
  CAPITALIST_PRESTIGE_UNLOCKS,
  STAR_FORGE_GEARS,
  STAR_FORGE_TIER_TABLE,
  CORAL_REFORGE_POTENTIALS,
  applyEconomySoftCap
} from './petit-hyper-addiction-data.js';

export function ensureHyperAddictionState(state) {
  if (!state.hyperAddiction || typeof state.hyperAddiction !== 'object') {
    state.hyperAddiction = {};
  }
  const ha = state.hyperAddiction;
  if (!ha.starForgeLevels || typeof ha.starForgeLevels !== 'object') {
    ha.starForgeLevels = { harpoon: 0, bubble_net: 0, watering: 0, hand: 0 };
  }
  if (!ha.starForgePity || typeof ha.starForgePity !== 'object') {
    ha.starForgePity = { harpoon: 0, bubble_net: 0, watering: 0, hand: 0 };
  }
  if (!ha.starForgePotentials || typeof ha.starForgePotentials !== 'object') {
    ha.starForgePotentials = { harpoon: null, bubble_net: null, watering: null, hand: null };
  }
  if (!Array.isArray(ha.activeRelics)) ha.activeRelics = [];
  if (!Array.isArray(ha.defeatedBossIds)) ha.defeatedBossIds = [];
  if (!Array.isArray(ha.unlockedQuickSets)) ha.unlockedQuickSets = [];
  if (!Array.isArray(ha.unlockedPrestiges)) ha.unlockedPrestiges = [];
  if (typeof ha.bestNightRushRevenue !== 'number') ha.bestNightRushRevenue = 0;
  if (typeof ha.nightRushCount !== 'number') ha.nightRushCount = 0;
  if (typeof ha.selectedRushDishId !== 'string') ha.selectedRushDishId = 'rush_berry_tart';
  if (typeof ha.actionPinataCounter !== 'number') ha.actionPinataCounter = 0;
  if (typeof ha.first30sOnboarded !== 'boolean') ha.first30sOnboarded = false;
  if (typeof ha.bossSilhouetteShown !== 'boolean') ha.bossSilhouetteShown = false;

  if (typeof window !== 'undefined') {
    window.__aquariaStarForgeLevels = ha.starForgeLevels;
  }
  return ha;
}

export function createHyperAddictionCoreEngine(ctx) {
  const {
    scene,
    camera,
    getWorldGroup,
    state,
    player,
    getCurrentZone,
    getTerrainHeightWorld,
    rebuildWorld,
    refreshAvatarVisuals,
    saveState,
    updateHUD,
    showToast,
    spawnBurst,
    spawnShockwaveRing,
    enterDeepSeaDive,
    openGrandAquariumModal,
    openMapDecorator
  } = ctx;

  ensureHyperAddictionState(state);

  // ==================== 런타임 3D 객체 및 타이머 ====================
  let playSessionElapsed = 0;
  let passiveRentTimer = 0;
  let bossSilhouetteGroup = null;
  let bossSilhouetteAngle = -0.75;
  const magnetCoins = []; // { mesh, pos, vel, age, rewardCoins, rewardDew }

  // 스타 세공 타이밍 바 애니메이션
  let forgeAnimReq = 0;
  let forgeNeedlePct = 50;
  let forgeNeedleDir = 1;
  let forgeSelectedGear = 'harpoon';

  // STEP 2: 90초 황금 야간 피크타임 서빙 러시 런타임
  const nightRush = {
    active: false,
    remainSec: 90.0,
    revenueCoins: 0,
    earnedDew: 0,
    servedCount: 0,
    streak: 0,
    multTierIdx: 0,
    peakMult: 1.0,
    dishSpec: NIGHT_RUSH_DISH_CATALOG[0],
    plazaGroup: null,
    otterWaiterMesh: null,
    otterAutoTimer: 0,
    tables: [] // { idx, pos, seatMesh, guestMesh, hasOrder, patience, maxPatience, isVip, labelEl }
  };

  // ==================== 유물 / 시너지 배수 / 강화 스탯 계산기 ====================
  function hasRelic(relicId) {
    return ensureHyperAddictionState(state).activeRelics.includes(relicId);
  }

  function computeTotalMultiplier() {
    const ha = ensureHyperAddictionState(state);
    let totalMult = 1.0;
    let cropMult = 1.0;
    let rentMult = 1.0;
    let nightVipMult = 1.0;
    const activeChips = [];

    for (const def of SYNERGY_SET_DEFINITIONS) {
      const ev = def.evaluate(state);
      if (ev.active) {
        totalMult *= def.mult;
        if (def.id === 'syn_sunflower_farm') cropMult *= def.mult;
        if (def.id === 'syn_royal_pearl_bedroom') rentMult *= def.mult;
        if (def.id === 'syn_luxury_abyss_resort') nightVipMult *= def.mult;
        activeChips.push({ name: def.name, mult: def.mult, iconKey: def.iconKey });
      }
    }

    for (const pr of CAPITALIST_PRESTIGE_UNLOCKS) {
      if (ha.unlockedPrestiges.includes(pr.id)) {
        totalMult *= pr.multBonus;
        activeChips.push({ name: pr.name, mult: pr.multBonus, iconKey: pr.iconKey });
      }
    }

    // 3시즌 집주인 사가 패시브 배수 연동 (×1.5 ~ ×30.0+)
    const sagaMult = window.__aquariaSaga?.getPassiveIncomeMultiplier?.() || 1.0;
    if (sagaMult > 1.0) {
      totalMult *= sagaMult;
      rentMult *= sagaMult;
      activeChips.push({ name: `바다 사가 패시브`, mult: sagaMult, iconKey: 'quest' });
    }
    // 시즌2 에피소드3 (르블랑 미식 연회장 M&A 완료) 시 나이트 러시 피크 배수 최대 ×25.0 확장
    if (state.saga?.completedEpisodes?.includes('s2_ep3')) {
      nightVipMult = Math.min(25.0, nightVipMult * 2.5);
    }

    // STEP 4 (v59): 30일+ 장기 성장 밸런스를 위한 곱연산 수익 체감 소프트캡 (단일 소스)
    const cappedTotal = applyEconomySoftCap(totalMult);
    const cappedRent = applyEconomySoftCap(rentMult);

    return {
      totalMult: cappedTotal,
      rawTotalMult: Number(totalMult.toFixed(2)),
      cropMult: applyEconomySoftCap(cropMult),
      rentMult: cappedRent,
      nightVipMult: Number(nightVipMult.toFixed(2)),
      activeChips
    };
  }

  function getMovementSpeedBonusMultiplier() {
    return hasRelic('relic_supersonic_jet_fins') ? 1.60 : 1.0;
  }

  // 모든 수확·채집·낚시 시 황금 돌연변이(8배) + 복어 주사위(×4배) + 산호 재련(+3개) + 5회 피냐타 종 처리!
  function evaluateHarvestDopamineRoll(baseItemName = '수확물', worldPos = null) {
    const ha = ensureHyperAddictionState(state);
    const pots = Object.values(ha.starForgePotentials || {});
    const waterStar = ha.starForgeLevels?.watering || 0;
    const handStar = ha.starForgeLevels?.hand || 0;

    const goldChance = (hasRelic('relic_midas_golden_touch') ? 0.45 : 0.06)
      + (pots.includes('pot_golden_mutation') ? 0.25 : 0)
      + (waterStar + handStar) * 0.015;
    const isGolden = Math.random() < goldChance;
    const quadProc = hasRelic('relic_puffer_gambler_dice') && Math.random() < 0.30;
    const tripleProc = pots.includes('pot_triple_harvest') && Math.random() < 0.35;

    const extraQty = (quadProc ? 3 : 0) + (tripleProc ? 3 : 0);
    let bonusCoins = 0;
    const { totalMult, cropMult } = computeTotalMultiplier();

    if (isGolden) {
      bonusCoins = Math.round(320 * totalMult * cropMult);
      state.coins = (state.coins || 0) + bonusCoins;
      const p = worldPos || player.pos.clone();
      spawnMagneticCoinExplosion(p, 8, 0, 1);
      playAquariaSynthTone('fanfare');
      showToast(`★ 황금 돌연변이 [${baseItemName}] 잭팟!! (+${bonusCoins.toLocaleString()} 보너스 코인!)`);
    } else if (quadProc || tripleProc) {
      playAquariaSynthTone('marimba', 783.99, 1046.5, 0.3);
      showToast(`대박 복제 발동!! [${baseItemName}] +${extraQty}개 추가 획득!`);
    }

    notifyPlayerActionTick('harvest', worldPos || player.pos);
    return { extraQty, isGolden, bonusCoins };
  }

  function notifyPlayerActionTick(kind = 'action', pos = null) {
    const ha = ensureHyperAddictionState(state);
    // 초반 30초 내 첫 채집/포획 행동 시 즉시 첫 크리티컬 황금 잭팟 + 첫 3택 1 유물 카드 오픈!
    if (!ha.first30sOnboarded) {
      triggerFirst30sDopamineJackpot();
    }

    if (hasRelic('relic_pearl_pinata_bell')) {
      ha.actionPinataCounter = (ha.actionPinataCounter || 0) + 1;
      if (ha.actionPinataCounter >= 5) {
        ha.actionPinataCounter = 0;
        const { totalMult } = computeTotalMultiplier();
        const pinataCoins = Math.round(1500 * totalMult);
        spawnMagneticCoinExplosion(pos || player.pos, 14, pinataCoins, 15);
        playAquariaSynthTone('fanfare');
        showToast(`연쇄 잭팟 진주 종 5회 달성!! +${pinataCoins.toLocaleString()} 코인 & 진주 이슬 +15 폭발!!`);
      }
    }
    syncNextUnlockTeaserBar();
  }

  // ==================== 3D 자석 코인 & 보석 흡수 폭죽 (Magnetic Coin Vacuum) ====================
  function spawnMagneticCoinExplosion(originPos, count = 12, totalRewardCoins = 0, totalRewardDew = 0) {
    const perCoin = count > 0 ? totalRewardCoins / count : 0;
    const perDew = count > 0 ? totalRewardDew / count : 0;

    for (let i = 0; i < count; i++) {
      const isGem = i % 4 === 0 && totalRewardDew > 0;
      const geo = isGem
        ? new THREE.OctahedronGeometry(0.16, 0)
        : new THREE.CylinderGeometry(0.16, 0.16, 0.05, 14);
      const mat = new THREE.MeshStandardMaterial({
        color: isGem ? '#00F5D4' : '#FFD166',
        emissive: isGem ? '#72EFDD' : '#FFB703',
        emissiveIntensity: 0.65,
        metalness: 0.65,
        roughness: 0.18
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(originPos.x, (originPos.y || 0) + 0.9, originPos.z);
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 2.2 + Math.random() * 2.4;
      scene.add(mesh);
      magnetCoins.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 3.6 + Math.random() * 2.2, Math.sin(ang) * spd),
        age: 0,
        rewardCoins: perCoin,
        rewardDew: perDew
      });
    }
  }

  // ==================== STEP 1.3: 어항 유리돔 바깥 거대 발광 심해 보스 실루엣 유영 티징 ====================
  function ensureOutsideDomeBossSilhouette() {
    if (getCurrentZone() !== 'planet') {
      if (bossSilhouetteGroup) bossSilhouetteGroup.visible = false;
      return;
    }
    if (!bossSilhouetteGroup) {
      bossSilhouetteGroup = new THREE.Group();
      bossSilhouetteGroup.name = 'OutsideDomeGiantBossTeaser';
      const whaleInst = instantiateGLB('fish_whale_chibi', 2.65);
      if (whaleInst) {
        whaleInst.rawClone.traverse((n) => {
          if (n.isMesh && n.material) {
            n.material = new THREE.MeshStandardMaterial({
              color: '#1A0B36',
              emissive: '#FFD166',
              emissiveIntensity: 0.85,
              roughness: 0.2,
              transparent: true,
              opacity: 0.88
            });
          }
        });
        bossSilhouetteGroup.add(whaleInst.wrapper);
      }
      const neonRing = new THREE.Mesh(
        new THREE.TorusGeometry(6.8, 0.22, 12, 48),
        new THREE.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.65 })
      );
      neonRing.rotation.x = Math.PI * 0.5;
      bossSilhouetteGroup.add(neonRing);
      scene.add(bossSilhouetteGroup);
    }
    bossSilhouetteGroup.visible = true;
  }

  // ==================== 초반 30초 쾌속 도파민 온보딩 ====================
  function triggerFirst30sDopamineJackpot() {
    const ha = ensureHyperAddictionState(state);
    if (ha.first30sOnboarded) return;
    ha.first30sOnboarded = true;

    spawnMagneticCoinExplosion(player.pos.clone(), 16, 1200, 25);
    playAquariaSynthTone('fanfare');
    showToast('★ 해신의 환영 잭팟 발동!! (+1,200 코인 & 진주 이슬 +25!) 첫 사기 유물 카드를 1장 선택하세요!');
    saveState();

    setTimeout(() => {
      if (ha.activeRelics.length === 0) {
        openBlessingTarotDraft('해신의 첫 축복 — 오늘의 사기 유물 3택 1');
      }
    }, 850);
  }

  // ==================== STEP 6: 상단 중앙 상시 『다음 해금 마일스톤 프로그레스 바 (Next Big Unlock Teaser)』 ====================
  function computeNextBigUnlockGoal() {
    const ha = ensureHyperAddictionState(state);
    const coins = Math.floor(state.coins || 0);
    const maxStar = Math.max(0, ...Object.values(ha.starForgeLevels || {}));
    const { totalMult } = computeTotalMultiplier();

    if (ha.activeRelics.length === 0) {
      return {
        id: 'goal_first_relic',
        iconKey: 'blessing_tarot',
        title: '[3택 1 해신의 축복 사기 유물] 첫 각성 대기 중!',
        pct: 100,
        subText: '지금 클릭해 뇌전 작살·미다스 손길 등 유물 1장을 무료로 뽑으세요!',
        onClick: () => openBlessingTarotDraft()
      };
    }
    if (maxStar < 3) {
      const need = 850;
      const pct = Math.min(100, Math.round(((coins + maxStar * 280) / (need + 560)) * 100));
      const rem = Math.max(0, need - coins);
      return {
        id: 'goal_star_3',
        iconKey: 'star_forge',
        title: `[+3강 아쿠아 발광 무기 오라 & 심해 2층 해구] 해금까지 ${pct}%!`,
        pct,
        subText: rem > 0 ? `앞으로 ${rem.toLocaleString()} 코인! (현재 +${maxStar}강 -> +3강 달성 시 3D 오라 개방)` : '지금 클릭해 진주 대장간에서 +3강 오라를 띄우세요!',
        onClick: () => openStarForgeModal('harpoon')
      };
    }
    if ((ha.nightRushCount || 0) < 1) {
      return {
        id: 'goal_first_rush',
        iconKey: 'night_rush',
        title: '[90초 황금 야간 식당 피크타임 러시 (최대 x10.0배!)] 오픈 준비 완료!',
        pct: 100,
        subText: '클릭해 90초 동안 VIP 손님 코인 폭죽을 쓸어 담으세요!',
        onClick: () => openNightRushPrepModal()
      };
    }
    if (totalMult < 1.5) {
      const need = 2200;
      const pct = Math.min(100, Math.round((coins / need) * 100));
      const rem = Math.max(0, need - coins);
      return {
        id: 'goal_first_synergy',
        iconKey: 'synergy_mult',
        title: `[황금 해바라기 농원 ×1.5배 영구 곱연산 시너지] 달성까지 ${pct}%!`,
        pct,
        subText: rem > 0 ? `앞으로 ${rem.toLocaleString()} 코인 모으면 전체 농장 수익 영구 ×1.5배!` : '클릭해 ×1.5배 세트 시너지를 즉시 개방하세요!',
        onClick: () => openSynergyCodexModal()
      };
    }
    if (maxStar < 7) {
      const need = 6200;
      const pct = Math.min(100, Math.round(((coins + maxStar * 900) / (need + 5400)) * 100));
      const rem = Math.max(0, need - coins);
      return {
        id: 'goal_star_7',
        iconKey: 'harpoon',
        title: `[+7강 네온 시안-핑크 오로라 검기] 각성까지 ${pct}%!`,
        pct,
        subText: rem > 0 ? `현재 +${maxStar}강 · 앞으로 ${rem.toLocaleString()} 코인!` : '클릭해 +7강 네온 오로라 무기를 완성하세요!',
        onClick: () => openStarForgeModal('harpoon')
      };
    }
    if (ha.defeatedBossIds.length === 0) {
      return {
        id: 'goal_abyss_boss',
        iconKey: 'boss_bounty',
        title: '[심해 3층(120m) 심연의 제왕 거대 보스 & ×3.5배 보스 수조] 토벌 출항!',
        pct: 92,
        subText: '현상금 38,000 코인! 클릭해 심해 3층으로 즉시 잠수 출항하세요!',
        onClick: () => enterDeepSeaDive?.()
      };
    }
    for (const pr of CAPITALIST_PRESTIGE_UNLOCKS) {
      if (!ha.unlockedPrestiges.includes(pr.id)) {
        const pct = Math.min(100, Math.round((coins / pr.costCoins) * 100));
        const rem = Math.max(0, pr.costCoins - coins);
        return {
          id: pr.id,
          iconKey: pr.iconKey,
          title: `[${pr.name} (수익 ×${pr.multBonus}배)] 해금까지 ${pct}%!`,
          pct,
          subText: rem > 0 ? `앞으로 ${rem.toLocaleString()} 코인!` : '목표 금액 달성!! 클릭해 즉시 증축/개방하세요!',
          onClick: () => openSynergyCodexModal()
        };
      }
    }
    if (maxStar < 10) {
      const need = 25000;
      const pct = Math.min(100, Math.round((coins / need) * 100));
      const rem = Math.max(0, need - coins);
      return {
        id: 'goal_star_10',
        iconKey: 'star_forge',
        title: `[+10강 MAX 전설의 심해 신화 성운 오라] 완성까지 ${pct}%!`,
        pct,
        subText: rem > 0 ? `현재 +${maxStar}강 · 앞으로 ${rem.toLocaleString()} 코인!` : '클릭해 +10강 신화 무구를 완성하세요!',
        onClick: () => openStarForgeModal('harpoon')
      };
    }
    return {
      id: 'goal_infinite_rush',
      iconKey: 'night_rush',
      title: `[현재 총 수익 배수 ×${totalMult}배!] 야간 식당 최고 매출(${ha.bestNightRushRevenue.toLocaleString()}G) 경신 도전!`,
      pct: 100,
      subText: '클릭해 90초 황금 야간 러시 신기록에 도전하세요!',
      onClick: () => openNightRushPrepModal()
    };
  }

  let currentTeaserGoal = null;
  function syncNextUnlockTeaserBar() {
    const bar = document.getElementById('ha-next-unlock-teaser');
    if (!bar) return;
    currentTeaserGoal = computeNextBigUnlockGoal();
    const icoEl = document.getElementById('ha-teaser-ico');
    const ttlEl = document.getElementById('ha-teaser-ttl');
    const subEl = document.getElementById('ha-teaser-sub');
    const fillEl = document.getElementById('ha-teaser-fill');
    if (icoEl) icoEl.innerHTML = render3DUIIcon(currentTeaserGoal.iconKey, 24);
    if (ttlEl) ttlEl.textContent = currentTeaserGoal.title;
    if (subEl) subEl.textContent = currentTeaserGoal.subText;
    if (fillEl) fillEl.style.width = `${currentTeaserGoal.pct}%`;
    bar.classList.toggle('ready-pulse', currentTeaserGoal.pct >= 100);

    // 좌측 도파민 배수 배지 업데이트
    const multBadge = document.getElementById('ha-hud-mult-val');
    if (multBadge) {
      const { totalMult } = computeTotalMultiplier();
      multBadge.textContent = `×${totalMult.toFixed(2)}배`;
    }
  }

  // ==================== DOM 마운트 ====================
  function ensureHyperDOM() {
    if (document.getElementById('ha-next-unlock-teaser')) return;

    // 1) STEP 6: 화면 상단 중앙 상시 『다음 해금 마일스톤 프로그레스 바』
    const teaser = document.createElement('button');
    teaser.type = 'button';
    teaser.id = 'ha-next-unlock-teaser';
    teaser.className = 'ha-next-unlock-teaser ingame-hud-element';
    teaser.innerHTML = `
      <span class="ico" id="ha-teaser-ico">${render3DUIIcon('star_forge', 24)}</span>
      <div class="col">
        <div class="row1"><strong id="ha-teaser-ttl">다음 해금 목표 계산 중...</strong></div>
        <div class="track"><div class="fill" id="ha-teaser-fill" style="width:45%"></div></div>
        <small id="ha-teaser-sub">클릭하면 해당 해금 창으로 즉시 이동합니다!</small>
      </div>
    `;
    teaser.addEventListener('click', () => {
      trigger3DButtonJellyPop(teaser);
      currentTeaserGoal?.onClick?.();
    });
    document.body.appendChild(teaser);

    // 2) 좌하단(조이스틱 위쪽/측면 비간섭) 또는 우측 도파민 4대 코어 컨트롤 독
    const coreDock = document.createElement('div');
    coreDock.id = 'ha-core-action-dock';
    coreDock.className = 'ha-core-action-dock ingame-hud-element';
    coreDock.innerHTML = `
      <button type="button" id="ha-btn-night-rush" class="ha-core-btn rush" title="낮 파밍 재료로 90초 황금 야간 피크타임 서빙 러시 개막!">
        ${render3DUIIcon('night_rush', 24)}
        <div><strong>90초 야간 러시</strong><small>MAX x10.0 코인폭발</small></div>
      </button>
      <button type="button" id="ha-btn-star-forge" class="ha-core-btn forge" title="+1강 ~ +10강 진주 대장간 스타 세공 & 3D 무기 오라">
        ${render3DUIIcon('star_forge', 24)}
        <div><strong>+10 스타 세공</strong><small>3D 네온 무기오라</small></div>
      </button>
      <button type="button" id="ha-btn-blessing-draft" class="ha-core-btn tarot" title="3택 1 해신의 축복 로그라이트 유물 카드">
        ${render3DUIIcon('blessing_tarot', 24)}
        <div><strong>해신 유물 카드</strong><small>사기 빌드 조합</small></div>
      </button>
      <button type="button" id="ha-btn-synergy-codex" class="ha-core-btn mult" title="가구·수족관 세트 곱연산(×배수) 시너지 도감">
        ${render3DUIIcon('synergy_mult', 24)}
        <div><strong>시너지 <em id="ha-hud-mult-val">×1.00배</em></strong><small>세트 곱연산 도감</small></div>
      </button>
    `;
    document.body.appendChild(coreDock);

    // 3) 90초 황금 야간 식당 러시 전용 상단 HUD & 테이블 주문 오버레이
    const rushHud = document.createElement('div');
    rushHud.id = 'ha-night-rush-hud';
    rushHud.className = 'ha-night-rush-hud ingame-hud-element hidden';
    rushHud.innerHTML = `
      <div class="ha-rush-banner">
        <div class="left">
          ${render3DUIIcon('night_rush', 30)}
          <div>
            <strong>GOLDEN DINNER RUSH!!</strong>
            <small id="ha-rush-dish-lbl">오늘의 특선 서빙 중</small>
          </div>
        </div>
        <div class="mid">
          <span class="timer" id="ha-rush-timer">90.0s</span>
          <span class="mult" id="ha-rush-mult">RUSH x1.0</span>
          <span class="rev" id="ha-rush-rev">매출 0 G</span>
        </div>
        <button type="button" id="ha-rush-finish-early" class="aq-x-btn">영업 마감</button>
      </div>
      <div id="ha-rush-orders-strip" class="ha-rush-orders-strip"></div>
    `;
    document.body.appendChild(rushHud);

    // 4) 모달 컨테이너 & 황금 번개 플래시 레이어
    const modal = document.createElement('div');
    modal.id = 'ha-modal-backdrop';
    modal.className = 'aq-social-modal-backdrop hidden';
    modal.innerHTML = `<div id="ha-modal-card" class="aq-social-modal-card"></div>`;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeHyperModal();
    });
    document.body.appendChild(modal);

    const flash = document.createElement('div');
    flash.id = 'ha-gold-lightning-flash';
    flash.className = 'ha-gold-lightning-flash';
    document.body.appendChild(flash);

    document.getElementById('ha-btn-night-rush')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      openNightRushPrepModal();
    });
    document.getElementById('ha-btn-star-forge')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      openStarForgeModal('harpoon');
    });
    document.getElementById('ha-btn-blessing-draft')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      openBlessingTarotDraft();
    });
    document.getElementById('ha-btn-synergy-codex')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      openSynergyCodexModal();
    });
    document.getElementById('ha-rush-finish-early')?.addEventListener('click', () => finishNightGoldenRush());

    bakeAllGLBUIIcons(false);
    syncNextUnlockTeaserBar();
  }

  function closeHyperModal() {
    if (forgeAnimReq) {
      cancelAnimationFrame(forgeAnimReq);
      forgeAnimReq = 0;
    }
    document.getElementById('ha-modal-backdrop')?.classList.add('hidden');
  }

  function openHyperModalHTML(html, maxWidthPx = 840) {
    ensureHyperDOM();
    if (forgeAnimReq) {
      cancelAnimationFrame(forgeAnimReq);
      forgeAnimReq = 0;
    }
    const wrap = document.getElementById('ha-modal-backdrop');
    const card = document.getElementById('ha-modal-card');
    if (!wrap || !card) return null;
    card.style.maxWidth = `${maxWidthPx}px`;
    card.innerHTML = html;
    wrap.classList.remove('hidden');
    bakeAllGLBUIIcons(false);
    card.querySelector('[data-ha-close]')?.addEventListener('click', closeHyperModal);
    return card;
  }

  // ==================== STEP 3: 『3택 1 해신의 축복 로그라이트 유물 카드 (Roguelite Blessing Draft)』 ====================
  function openBlessingTarotDraft(customTitle = '해신의 축복 — 로그라이트 유물 3택 1') {
    const ha = ensureHyperAddictionState(state);
    const inv = state.inventory || {};

    // 미보유 유물 중 랜덤 3장 셔플 추출 (전부 보유 시 전체에서 3장)
    const unowned = ROGUELITE_BLESSING_RELICS.filter((r) => !ha.activeRelics.includes(r.id));
    const sourcePool = unowned.length >= 3 ? unowned : [...ROGUELITE_BLESSING_RELICS];
    const shuffled = [...sourcePool].sort(() => Math.random() - 0.5).slice(0, 3);

    const activeListHtml = ha.activeRelics.length > 0
      ? ha.activeRelics.map((rid) => {
          const sp = ROGUELITE_BLESSING_RELICS.find((x) => x.id === rid);
          return sp ? `<span class="ha-equipped-relic-chip">${render3DUIIcon(sp.iconKey, 18)} <strong>${sp.name}</strong></span>` : '';
        }).join('')
      : '<small>아직 장착된 축복 유물이 없습니다. 아래 3장 중 1장을 골라 사기 빌드를 시작하세요!</small>';

    const html = `
      <div class="aq-modal-header" style="background:linear-gradient(135deg,#240046,#5A189A);">
        <div class="ttl">
          ${render3DUIIcon('blessing_tarot', 30)}
          <div>
            <h3>${customTitle}</h3>
            <small>최대 5개 중첩 시너지 발동! 잠수·수확·야간 식당의 규칙을 통째로 변조합니다.</small>
          </div>
        </div>
        <button type="button" data-ha-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="ha-active-relics-bar">
          <span>현재 발동 중인 유물 (${ha.activeRelics.length}/5):</span>
          <div class="chips">${activeListHtml}</div>
          ${ha.activeRelics.length > 0 ? `<button type="button" id="ha-reset-relics" class="aq-ghost-btn">빌드 초기화</button>` : ''}
        </div>
        <div class="ha-tarot-3-grid">
          ${shuffled.map((rel) => `
            <button type="button" class="ha-tarot-card" data-pick-relic="${rel.id}" style="--tarot-col:${rel.accentHex}">
              <span class="rarity">${rel.rarity}</span>
              <div class="orb">${render3DUIIcon(rel.iconKey, 54)}</div>
              <h4>${rel.name}</h4>
              <span class="tag">${rel.tag}</span>
              <p>${rel.desc}</p>
              <span class="choose-cta">이 축복 카드 선택!</span>
            </button>
          `).join('')}
        </div>
        <div class="aq-center-actions" style="margin-top:14px;">
          <button type="button" id="ha-reroll-tarot" class="aq-ghost-btn">진주 이슬 15개로 카드 3장 다시 뽑기 (보유 ${state.socialAquaria?.pearlDew ?? 0})</button>
        </div>
      </div>
    `;

    const card = openHyperModalHTML(html, 860);
    if (!card) return;

    card.querySelector('#ha-reset-relics')?.addEventListener('click', () => {
      ha.activeRelics = [];
      saveState();
      openBlessingTarotDraft('유물 빌드 초기화 완료 — 새 유물 3택 1');
    });

    card.querySelector('#ha-reroll-tarot')?.addEventListener('click', () => {
      const sa = state.socialAquaria || {};
      if (!state.devMode && (sa.pearlDew || 0) < 15) {
        showToast('진주 이슬이 15개 필요해요! 야간 식당 러시나 수족관 기증으로 모아보세요.');
        return;
      }
      if (!state.devMode && state.socialAquaria) state.socialAquaria.pearlDew -= 15;
      playAquariaSynthTone('bubble_pop', 760);
      saveState();
      openBlessingTarotDraft('새로운 운명의 해신 타로 3택 1');
    });

    card.querySelectorAll('[data-pick-relic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.dataset.pickRelic;
        const spec = ROGUELITE_BLESSING_RELICS.find((x) => x.id === rid);
        if (!spec) return;
        if (!ha.activeRelics.includes(rid)) {
          if (ha.activeRelics.length >= 5) {
            ha.activeRelics.shift();
          }
          ha.activeRelics.push(rid);
        }
        playAquariaSynthTone('fanfare');
        spawnShockwaveRing?.(player.pos.clone(), spec.accentHex, 0.4, 4.5, 0.9, 0.12);
        spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), spec.accentHex, 28);
        saveState();
        syncNextUnlockTeaserBar();
        closeHyperModal();
        showToast(`해신의 축복 [${spec.name}] 각성 완료!! (${spec.tag})`);
      });
    });
  }

  // ==================== STEP 2: 『90초 황금 야간 피크타임 서빙 러시 (Night Market Golden Rush)』 ====================
  function countDishStock(dishSpec) {
    const inv = state.inventory || {};
    return dishSpec.ingredientIds.reduce((sum, id) => sum + (inv[id] || 0), 0);
  }

  function consumeOneDishIngredient(dishSpec) {
    const inv = state.inventory || {};
    for (const id of dishSpec.ingredientIds) {
      if ((inv[id] || 0) > 0) {
        inv[id]--;
        return true;
      }
    }
    return false;
  }

  function openNightRushPrepModal() {
    if (nightRush.active) return;
    const ha = ensureHyperAddictionState(state);
    const { totalMult, nightVipMult } = computeTotalMultiplier();
    const pots = Object.values(ha.starForgePotentials || {});
    const potBonus = pots.includes('pot_night_vip_tip') ? 1.45 : 1.0;

    // 보유 재료 중 가장 비싼 특선 자동 추천
    let bestAvailId = ha.selectedRushDishId;
    for (let i = NIGHT_RUSH_DISH_CATALOG.length - 1; i >= 0; i--) {
      if (countDishStock(NIGHT_RUSH_DISH_CATALOG[i]) > 0) {
        bestAvailId = NIGHT_RUSH_DISH_CATALOG[i].id;
        break;
      }
    }
    ha.selectedRushDishId = bestAvailId;

    const html = `
      <div class="aq-modal-header" style="background:linear-gradient(135deg,#7F1D1D,#D97706);">
        <div class="ttl">
          ${render3DUIIcon('night_rush', 30)}
          <div>
            <h3>90초 황금 야간 피크타임 서빙 러시 (GOLDEN DINNER RUSH)</h3>
            <small>역대 최고 매출: ${ha.bestNightRushRevenue.toLocaleString()} G · 현재 시너지 배수: ×${(totalMult * potBonus).toFixed(2)}배 · 아기 해달 웨이터 자동 보조!</small>
          </div>
        </div>
        <button type="button" data-ha-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-tip-banner">
          ${render3DUIIcon('otter_plush', 26)}
          <span>낮에 수확한 과일·온실 작물·심해 1~3층 어종을 <strong>오늘 밤 특선 메뉴</strong>로 걸고 영업을 시작하세요! 연속 서빙 시 <strong>x1.5 -> x10.0 JACKPOT 배수</strong>로 코인과 진주 이슬이 폭죽처럼 쏟아집니다! (재료가 다 떨어져도 기본 하우스 티 세트로 끝까지 영업 가능!)</span>
        </div>
        <div class="aq-card-grid">
          ${NIGHT_RUSH_DISH_CATALOG.map((d) => {
            const stock = countDishStock(d);
            const selected = ha.selectedRushDishId === d.id;
            const estMaxPerDish = Math.round(d.basePrice * 10 * totalMult * potBonus);
            return `
              <div class="aq-item-card ${selected ? 'highlight-ring' : ''}">
                <div class="top">
                  <span class="thumb">${render3DUIIcon(d.iconKey, 40)}</span>
                  <div class="meta">
                    <span class="cat-pill">${d.tierBadge} · 재고 ${stock}개</span>
                    <strong>${d.name}</strong>
                    <small>기본 ${d.basePrice.toLocaleString()}G (x10 러시 시 잔당 최대 ${estMaxPerDish.toLocaleString()}G!)</small>
                  </div>
                </div>
                <div class="foot">
                  <button type="button" class="${selected ? 'aq-primary-btn gold' : 'aq-ghost-btn'}" data-sel-rush-dish="${d.id}">
                    ${selected ? '오늘 밤 대표 특선 선택됨' : '이 메뉴로 선택'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="aq-center-actions" style="margin-top:16px;gap:12px;">
          <button type="button" id="ha-start-rush-now" class="aq-primary-btn gold" style="font-size:15px;padding:11px 26px;">
            황금 야간 영업 시작! (90초 코인 대폭발 개막!)
          </button>
          <button type="button" id="ha-dive-for-fish" class="aq-ghost-btn">심해 3층 전설 횟감 잡으러 잠수</button>
        </div>
      </div>
    `;

    const card = openHyperModalHTML(html, 860);
    if (!card) return;

    card.querySelectorAll('[data-sel-rush-dish]').forEach((b) => {
      b.addEventListener('click', () => {
        ha.selectedRushDishId = b.dataset.selRushDish;
        saveState();
        openNightRushPrepModal();
      });
    });
    card.querySelector('#ha-dive-for-fish')?.addEventListener('click', () => {
      closeHyperModal();
      enterDeepSeaDive?.();
    });
    card.querySelector('#ha-start-rush-now')?.addEventListener('click', () => {
      closeHyperModal();
      startNightGoldenRush();
    });
  }

  function startNightGoldenRush() {
    if (nightRush.active) return;
    const ha = ensureHyperAddictionState(state);
    const dish = NIGHT_RUSH_DISH_CATALOG.find((d) => d.id === ha.selectedRushDishId) || NIGHT_RUSH_DISH_CATALOG[0];

    nightRush.active = true;
    nightRush.remainSec = 90.0;
    nightRush.revenueCoins = 0;
    nightRush.earnedDew = 0;
    nightRush.servedCount = 0;
    nightRush.streak = 0;
    const frenzyChef = hasRelic('relic_frenzy_night_chef');
    nightRush.multTierIdx = frenzyChef ? 3 : 0; // 광란의 셰프 유물 시 x3.5부터 출발!
    nightRush.peakMult = RUSH_MULTIPLIER_TIERS[nightRush.multTierIdx];
    nightRush.dishSpec = dish;
    nightRush.otterAutoTimer = 2.4;

    // 밤바다 황금 야시장 조명 연출!
    if (scene.fog) {
      scene.fog.color.set('#140C2E');
    }

    if (nightRush.plazaGroup) {
      scene.remove(nightRush.plazaGroup);
      disposeObject3DTree(nightRush.plazaGroup);
    }
    nightRush.plazaGroup = new THREE.Group();
    nightRush.plazaGroup.name = 'NightGoldenRushPlaza';

    const center = player.pos.clone();
    const rushLight = new THREE.PointLight('#FFB703', 3.6, 28);
    rushLight.position.set(center.x, center.y + 5.0, center.z);
    nightRush.plazaGroup.add(rushLight);

    // 네온 해파리 등불 8개 점등 + VIP 식탁 4개 설치 + 아기 해달 웨이터 펫 스폰!
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 14, 10),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#FFE66D' : '#FF4D6D' })
      );
      lantern.position.set(center.x + Math.cos(ang) * 7.2, center.y + 3.6, center.z + Math.sin(ang) * 7.2);
      nightRush.plazaGroup.add(lantern);
    }

    const otterInst = instantiateGLB('npc_popo_otter', 0.82) || instantiateGLB('toy_baby_otter_plush', 1.4);
    if (otterInst) {
      nightRush.otterWaiterMesh = otterInst.wrapper;
      nightRush.otterWaiterMesh.position.set(center.x + 1.5, center.y, center.z + 1.2);
      nightRush.plazaGroup.add(nightRush.otterWaiterMesh);
    }

    nightRush.tables = [];
    const offsets = [
      { x: -3.6, z: -3.2 },
      { x: 3.6, z: -3.2 },
      { x: -3.8, z: 2.8 },
      { x: 3.8, z: 2.8 }
    ];
    const guestGlbs = ['npc_chief_otter_mungchi', 'npc_helper_bunny_haeri', 'npc_toto_turtle', 'npc_lulu_octo'];

    offsets.forEach((off, idx) => {
      const tx = center.x + off.x;
      const tz = center.z + off.z;
      const ty = getTerrainHeightWorld ? getTerrainHeightWorld(tx, tz) : center.y;
      const tPos = new THREE.Vector3(tx, ty, tz);

      const tblGrp = new THREE.Group();
      tblGrp.position.copy(tPos);
      const tblInst = instantiateGLB('table_captain_puffer_bomb', 0.85);
      if (tblInst) tblGrp.add(tblInst.wrapper);

      const guestInst = instantiateGLB(guestGlbs[idx % guestGlbs.length], 1.0);
      let guestMesh = null;
      if (guestInst) {
        guestMesh = guestInst.wrapper;
        guestMesh.position.set(0, 0, -1.25);
        // VIP 황금 왕관 장식!
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.28, 6),
          new THREE.MeshStandardMaterial({ color: '#FFE66D', emissive: '#FFB703', emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.2 })
        );
        crown.position.set(0, 1.88, 0);
        guestMesh.add(crown);
        tblGrp.add(guestMesh);
      }

      nightRush.plazaGroup.add(tblGrp);
      nightRush.tables.push({
        idx,
        pos: tPos,
        group: tblGrp,
        guestMesh,
        hasOrder: true,
        patience: 8.5,
        maxPatience: 8.5,
        respawnWait: 0,
        isVip: idx % 2 === 0 || computeTotalMultiplier().nightVipMult > 1.0
      });
    });

    scene.add(nightRush.plazaGroup);
    document.getElementById('ha-night-rush-hud')?.classList.remove('hidden');
    playAquariaSynthTone('fanfare');
    renderNightRushOrderButtons();
    showToast('90초 황금 야간 영업 개막!! 주문 카드를 터치하거나 테이블 가까이 다가가 연속 서빙하세요!');
  }

  function renderNightRushOrderButtons() {
    const strip = document.getElementById('ha-rush-orders-strip');
    if (!strip || !nightRush.active) return;

    const stock = countDishStock(nightRush.dishSpec);
    const dishLbl = document.getElementById('ha-rush-dish-lbl');
    if (dishLbl) {
      dishLbl.textContent = `${nightRush.dishSpec.name} (특선 재료 ${stock}개 보유)`;
    }

    strip.innerHTML = nightRush.tables.map((tb) => {
      if (!tb.hasOrder) {
        return `
          <div class="ha-rush-order-card waiting">
            <span>테이블 #${tb.idx + 1}</span>
            <strong>새 VIP 손님 입장 중...</strong>
          </div>
        `;
      }
      const pct = Math.max(0, Math.min(100, (tb.patience / tb.maxPatience) * 100));
      return `
        <button type="button" class="ha-rush-order-card ${tb.isVip ? 'is-vip' : ''}" data-serve-table="${tb.idx}">
          <div class="top">
            <span class="vip-tag">${tb.isVip ? '👑 황금 왕관 VIP' : '바다 미식가'} #${tb.idx + 1}</span>
            <strong>즉시 서빙!</strong>
          </div>
          <div class="dish">${render3DUIIcon(nightRush.dishSpec.iconKey, 24)} <span>${nightRush.dishSpec.name}</span></div>
          <div class="p-bar"><div class="p-fill ${pct < 32 ? 'urgent' : ''}" style="width:${pct}%"></div></div>
        </button>
      `;
    }).join('');
    bakeAllGLBUIIcons(false);
    strip.querySelectorAll('[data-serve-table]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        serveNightRushTable(Number(btn.dataset.serveTable), false);
      });
    });
  }

  function serveNightRushTable(tableIdx, byOtterPet = false) {
    if (!nightRush.active) return;
    const tb = nightRush.tables[tableIdx];
    if (!tb || !tb.hasOrder) return;

    const ha = ensureHyperAddictionState(state);
    const usedPremiumStock = consumeOneDishIngredient(nightRush.dishSpec);
    const baseDishPrice = usedPremiumStock ? nightRush.dishSpec.basePrice : 180;

    tb.hasOrder = false;
    tb.respawnWait = hasRelic('relic_frenzy_night_chef') ? 0.85 : 1.35;

    nightRush.servedCount++;
    nightRush.streak++;
    if (nightRush.streak >= 2 && nightRush.multTierIdx < RUSH_MULTIPLIER_TIERS.length - 1) {
      nightRush.multTierIdx++;
    }
    const rushMult = RUSH_MULTIPLIER_TIERS[nightRush.multTierIdx];
    nightRush.peakMult = Math.max(nightRush.peakMult, rushMult);

    const { totalMult, nightVipMult } = computeTotalMultiplier();
    const pots = Object.values(ha.starForgePotentials || {});
    const potMult = pots.includes('pot_night_vip_tip') ? 1.45 : 1.0;
    const vipBonus = tb.isVip ? (1.45 * (nightVipMult > 1 ? 1.15 : 1.0)) : 1.0;

    const payoutCoins = Math.round(baseDishPrice * rushMult * totalMult * potMult * vipBonus);
    const payoutDew = Math.max(1, Math.round((usedPremiumStock ? nightRush.dishSpec.dewTip : 2) * (tb.isVip ? 1.5 : 1.0)));

    const safePayoutCoins = Number.isFinite(payoutCoins) && payoutCoins > 0 ? Math.min(payoutCoins, 999999999) : 0;
    const safePayoutDew = Number.isFinite(payoutDew) && payoutDew > 0 ? Math.min(payoutDew, 99999) : 1;

    nightRush.revenueCoins = Math.max(0, (Number(nightRush.revenueCoins) || 0) + safePayoutCoins);
    nightRush.earnedDew = Math.max(0, (Number(nightRush.earnedDew) || 0) + safePayoutDew);

    // 테이블에서 황금 코인 산더미 & 진주 이슬이 폭발해 캐릭터에게 자석처럼 흡수!!
    spawnMagneticCoinExplosion(tb.pos, rushMult >= 5 ? 16 : 10, safePayoutCoins, safePayoutDew);
    spawnBurst?.(tb.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), rushMult >= 7.5 ? '#FF4D6D' : '#FFE66D', 18);
    playAquariaSynthTone('marimba', 523.25 + nightRush.multTierIdx * 85, 783.99 + nightRush.multTierIdx * 95, 0.28);

    if (byOtterPet && nightRush.otterWaiterMesh) {
      nightRush.otterWaiterMesh.position.set(tb.pos.x * 0.7 + player.pos.x * 0.3, tb.pos.y, tb.pos.z * 0.7 + player.pos.z * 0.3);
    }
    notifyPlayerActionTick('serve', tb.pos);
    renderNightRushOrderButtons();
  }

  function finishNightGoldenRush() {
    if (!nightRush.active) return;
    const finalRevenue = Math.max(0, Math.floor(Number(nightRush.revenueCoins) || 0));
    const finalDew = Math.max(0, Math.floor(Number(nightRush.earnedDew) || 0));
    const finalServed = Math.max(0, Math.floor(Number(nightRush.servedCount) || 0));
    const finalPeakMult = Math.max(1.0, Number(nightRush.peakMult) || 1.0);

    try {
      nightRush.active = false;
      nightRush.remainSec = 0;
      nightRush.streak = 0;
      nightRush.multTierIdx = 0;
      nightRush.peakMult = 1.0;
      nightRush.tables = [];
      document.getElementById('ha-night-rush-hud')?.classList.add('hidden');

      if (nightRush.plazaGroup) {
        scene.remove(nightRush.plazaGroup);
        disposeObject3DTree(nightRush.plazaGroup);
        nightRush.plazaGroup = null;
        nightRush.otterWaiterMesh = null;
      }
      if (scene.fog && getCurrentZone() === 'planet') {
        scene.fog.color.set('#0A2463');
      }

      if (!Number.isFinite(state.coins) || state.coins < 0) state.coins = 0;
    } catch (_) {
      nightRush.active = false;
      nightRush.tables = [];
    }

    const ha = ensureHyperAddictionState(state);
    ha.nightRushCount = (ha.nightRushCount || 0) + 1;
    const isNewRecord = finalRevenue > (ha.bestNightRushRevenue || 0);
    if (isNewRecord) {
      ha.bestNightRushRevenue = finalRevenue;
    }

    playAquariaSynthTone('fanfare');
    saveState();
    updateHUD?.();
    syncNextUnlockTeaserBar();

    const html = `
      <div class="aq-modal-header" style="background:linear-gradient(135deg,#9A3412,#EA580C);">
        <div class="ttl">
          ${render3DUIIcon('night_rush', 32)}
          <div>
            <h3>황금 야간 영업 정산 영수증 ${isNewRecord ? '(신기록 달성!! 🏆)' : ''}</h3>
            <small>총 서빙 ${finalServed}접시 · 최고 폭주 배수 RUSH x${finalPeakMult.toFixed(1)}</small>
          </div>
        </div>
        <button type="button" data-ha-close class="aq-x-btn">확인</button>
      </div>
      <div class="aq-modal-body" style="text-align:center;">
        <div class="ha-receipt-total">
          <span>오늘 밤 총매출</span>
          <strong>+${finalRevenue.toLocaleString()} 코인!!</strong>
          <small>진주 이슬 팁 +${finalDew}개 · 역대 최고 기록: ${ha.bestNightRushRevenue.toLocaleString()} 코인</small>
        </div>
        <p style="font-size:13px;color:#334155;margin:12px 0;">심해 3층 전설 어종과 세트 시너지 배수를 올리면 다음 밤 매출 <strong>100,000 코인+</strong>에 도전할 수 있습니다!</p>
        <div class="aq-center-actions" style="gap:10px;flex-wrap:wrap;">
          <button type="button" id="ha-rec-next-morning-tarot" class="aq-primary-btn gold">새 아침 해신 유물 3택 1 뽑기</button>
          <button type="button" id="ha-rec-go-forge" class="aq-primary-btn">번 돈으로 +10 스타 세공 가기</button>
          <button type="button" id="ha-rec-go-dive" class="aq-ghost-btn">심해 3층 보스 횟감 사냥 출항</button>
        </div>
      </div>
    `;
    const card = openHyperModalHTML(html, 620);
    if (!card) return;
    card.querySelector('#ha-rec-next-morning-tarot')?.addEventListener('click', () => openBlessingTarotDraft('새벽 출항 전 — 해신의 축복 3택 1'));
    card.querySelector('#ha-rec-go-forge')?.addEventListener('click', () => openStarForgeModal('harpoon'));
    card.querySelector('#ha-rec-go-dive')?.addEventListener('click', () => { closeHyperModal(); enterDeepSeaDive?.(); });
  }

  // ==================== STEP 4: 『발라트로식 세트 컬렉션 곱연산(×배수) 시너지 도감』 ====================
  function openSynergyCodexModal() {
    const ha = ensureHyperAddictionState(state);
    const multInfo = computeTotalMultiplier();

    const chipsEquation = [
      `<span class="ha-mult-chip base">기본 ×1.0</span>`,
      ...multInfo.activeChips.map((c) => `<span class="ha-mult-chip active">× ${c.mult} (${c.name})</span>`)
    ].join(' ');

    const html = `
      <div class="aq-modal-header" style="background:linear-gradient(135deg,#064E3B,#0D9488);">
        <div class="ttl">
          ${render3DUIIcon('synergy_mult', 30)}
          <div>
            <h3>세트 컬렉션 곱연산(×배수) 시너지 도감 & 메가 증축</h3>
            <small>활성화된 모든 세트가 합산(+)이 아닌 곱연산(×)으로 중첩되어 전체 수익을 기하급수적으로 폭발시킵니다!</small>
          </div>
        </div>
        <button type="button" data-ha-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="ha-balatro-equation-box">
          <div class="eq">${chipsEquation}</div>
          <div class="tot">최종 총 수익 증폭 배수: <strong>× ${multInfo.totalMult.toFixed(2)}배!!</strong></div>
        </div>

        <h4 style="margin:12px 0 8px;">조경·인테리어 & 아쿠아 수족관 곱연산 세트 (6종)</h4>
        <div class="aq-card-grid">
          ${SYNERGY_SET_DEFINITIONS.map((def) => {
            const ev = def.evaluate(state);
            return `
              <div class="aq-item-card ${ev.active ? 'is-owned' : ''}">
                <div class="top">
                  <span class="thumb">${render3DUIIcon(def.iconKey, 38)}</span>
                  <div class="meta">
                    <span class="cat-pill">${def.group === 'aquarium' ? '수족관 컬렉션 배수' : '조경·인테리어 배수'}</span>
                    <strong>${def.name} (×${def.mult}배)</strong>
                    <small>${def.effectTitle}</small>
                  </div>
                </div>
                <p class="desc">${def.reqDesc}<br/><strong>현황: ${ev.detail}</strong></p>
                <div class="foot wrap-btns">
                  ${ev.active
                    ? `<span class="done-badge">×${def.mult}배 발동 중!</span>`
                    : def.quickBuildCost
                      ? `<button type="button" class="aq-ghost-btn" data-open-deco="1">직접 배치</button>
                         <button type="button" class="aq-primary-btn gold" data-quick-syn="${def.id}">즉시 세트 시공 (${def.quickBuildCost.toLocaleString()}G)</button>`
                      : `<button type="button" class="aq-primary-btn" data-goto-aqua="1">수족관 기증하러 가기</button>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <h4 style="margin:16px 0 8px;">초호화 자본주의 프레스티지 해금 (펜트하우스 · 제2 온실 · 황금 잠수함)</h4>
        <div class="aq-card-grid">
          ${CAPITALIST_PRESTIGE_UNLOCKS.map((pr) => {
            const owned = ha.unlockedPrestiges.includes(pr.id);
            return `
              <div class="aq-item-card ${owned ? 'is-owned' : ''}">
                <div class="top">
                  <span class="thumb">${render3DUIIcon(pr.iconKey, 40)}</span>
                  <div class="meta">
                    <span class="cat-pill">영구 위상 배수 ×${pr.multBonus}배</span>
                    <strong>${pr.name}</strong>
                    <small>${pr.desc}</small>
                  </div>
                </div>
                <div class="foot">
                  ${owned
                    ? `<span class="done-badge">개방 완료 (×${pr.multBonus}배!)</span>`
                    : `<button type="button" class="aq-primary-btn gold" data-buy-prestige="${pr.id}">${pr.costCoins.toLocaleString()} 코인으로 해금</button>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const card = openHyperModalHTML(html, 880);
    if (!card) return;

    card.querySelectorAll('[data-open-deco]').forEach((b) => {
      b.addEventListener('click', () => { closeHyperModal(); openMapDecorator?.(); });
    });
    card.querySelectorAll('[data-goto-aqua]').forEach((b) => {
      b.addEventListener('click', () => { closeHyperModal(); openGrandAquariumModal?.('donate'); });
    });
    card.querySelectorAll('[data-quick-syn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const def = SYNERGY_SET_DEFINITIONS.find((x) => x.id === btn.dataset.quickSyn);
        if (!def) return;
        if (!state.devMode && (state.coins || 0) < def.quickBuildCost) {
          showToast(`코인이 부족해요! (필요 ${def.quickBuildCost.toLocaleString()}G / 보유 ${Math.floor(state.coins || 0).toLocaleString()}G)`);
          return;
        }
        if (!state.devMode) state.coins -= def.quickBuildCost;
        if (!ha.unlockedQuickSets.includes(def.id)) ha.unlockedQuickSets.push(def.id);
        playAquariaSynthTone('fanfare');
        spawnShockwaveRing?.(player.pos.clone(), '#00F5D4', 0.5, 6.0, 1.0, 0.15);
        saveState();
        updateHUD?.();
        syncNextUnlockTeaserBar();
        showToast(`[${def.name}] 완성!! 영구 곱연산 ×${def.mult}배 시너지가 발동했습니다!`);
        openSynergyCodexModal();
      });
    });

    card.querySelectorAll('[data-buy-prestige]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pr = CAPITALIST_PRESTIGE_UNLOCKS.find((x) => x.id === btn.dataset.buyPrestige);
        if (!pr || ha.unlockedPrestiges.includes(pr.id)) return;
        if (!state.devMode && (state.coins || 0) < pr.costCoins) {
          showToast(`코인이 부족해요! 야간 식당 러시와 심해 3층 사냥으로 ${pr.costCoins.toLocaleString()} 코인을 모아보세요!`);
          return;
        }
        if (!state.devMode) state.coins -= pr.costCoins;
        ha.unlockedPrestiges.push(pr.id);
        if (pr.id === 'prestige_2f_penthouse') {
          state.stageId = 3;
          if (state.cottageBuild) {
            state.cottageBuild.upgraded = true;
            state.cottageBuild.progress = 100;
            state.cottageBuild.infusedMineral = 'crystal_palace_2f';
          }
          rebuildWorld?.();
        }
        playAquariaSynthTone('fanfare');
        spawnMagneticCoinExplosion(player.pos.clone(), 18, 0, 20);
        saveState();
        updateHUD?.();
        syncNextUnlockTeaserBar();
        showToast(`축하합니다!! [${pr.name}] 개방 완료!! 전체 수익 ×${pr.multBonus}배 영구 증폭!`);
        openSynergyCodexModal();
      });
    });
  }

  // ==================== STEP 5: 『+1강 ~ +10강 진주 대장간 스타 세공 & 3D 네온 오라 각성』 ====================
  function triggerGoldenLightningScreenShake() {
    const fl = document.getElementById('ha-gold-lightning-flash');
    if (fl) {
      fl.classList.remove('active');
      void fl.offsetWidth;
      fl.classList.add('active');
    }
    const gc = document.getElementById('game-container');
    if (gc) {
      gc.classList.remove('ha-screen-shake');
      void gc.offsetWidth;
      gc.classList.add('ha-screen-shake');
      setTimeout(() => gc.classList.remove('ha-screen-shake'), 480);
    }
  }

  function openStarForgeModal(gearId = 'harpoon', lastResultBanner = '') {
    const ha = ensureHyperAddictionState(state);
    forgeSelectedGear = STAR_FORGE_GEARS.some((g) => g.id === gearId) ? gearId : 'harpoon';

    const curLv = ha.starForgeLevels[forgeSelectedGear] || 0;
    const pity = Math.min(100, ha.starForgePity[forgeSelectedGear] || 0);
    const curPotId = ha.starForgePotentials[forgeSelectedGear];
    const curPot = CORAL_REFORGE_POTENTIALS.find((p) => p.id === curPotId);
    const nextTier = STAR_FORGE_TIER_TABLE.find((t) => t.targetLv === curLv + 1) || null;
    const gearSpec = STAR_FORGE_GEARS.find((g) => g.id === forgeSelectedGear);

    const starsVisual = Array.from({ length: 10 }, (_, idx) =>
      `<span class="ha-star-pip ${idx < curLv ? 'lit' : ''}">★</span>`
    ).join('');

    const html = `
      <div class="aq-modal-header" style="background:linear-gradient(135deg,#1E1B4B,#4338CA);">
        <div class="ttl">
          ${render3DUIIcon('star_forge', 30)}
          <div>
            <h3>진주 대장간 스타 세공 (+1강 ~ +10강) & 산호 재련</h3>
            <small>보유 코인 ${(state.coins || 0).toLocaleString()} G · 진주 이슬 ${state.socialAquaria?.pearlDew ?? 0}개 · 장비 파괴/하락 패널티 0%!</small>
          </div>
        </div>
        <button type="button" data-ha-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-tab-row" style="margin:-14px -16px 12px;">
          ${STAR_FORGE_GEARS.map((g) => {
            const glv = ha.starForgeLevels[g.id] || 0;
            return `
              <button type="button" class="aq-tab-btn ${g.id === forgeSelectedGear ? 'active' : ''}" data-forge-gear="${g.id}">
                ${render3DUIIcon(g.iconKey, 20)} <span>${g.name} (+${glv}강)</span>
              </button>
            `;
          }).join('')}
        </div>

        ${lastResultBanner ? `<div class="ha-forge-result-banner">${lastResultBanner}</div>` : ''}

        <div class="ha-forge-anvil-box">
          <div class="gear-preview">
            <div class="big-ico lv-${curLv}">${render3DUIIcon(gearSpec.iconKey, 68)}</div>
            <div class="stars-row">${starsVisual}</div>
            <h4>${gearSpec.name} <span style="color:#FFB703;">+${curLv}강</span></h4>
            <small>3D 오라 단계: +3강 아쿠아 물방울 · +5강 황금 스파크 · +7강 네온 오로라 · +10강 신화 회전 성운!</small>
          </div>

          ${nextTier ? `
            <div class="timing-catch-wrap">
              <div class="timing-head">
                <span>★ GOLDEN STAR ZONE 중앙에 맞춰 누르면 <strong>성공률 +15% 보너스!</strong></span>
                <strong>기본 ${pity >= 100 ? '100% (축복 천장 확정!!)' : `${nextTier.baseRate}%`}</strong>
              </div>
              <div class="ha-timing-bar">
                <div class="golden-zone">★ GOLDEN ZONE ★</div>
                <div class="needle" id="ha-forge-needle" style="left:50%"></div>
              </div>
              <div class="pity-row">
                <span>해신의 축복 천장 게이지: <strong>${pity}% / 100%</strong> (100% 도달 시 무조건 확정 대성공!)</span>
              </div>
              <button type="button" id="ha-btn-strike-anvil" class="aq-primary-btn gold" style="width:100%;font-size:15px;padding:12px;">
                캉!! 타이밍 스톱 & +${nextTier.targetLv}강 스타 세공! (${nextTier.coinCost.toLocaleString()} G${nextTier.dewCost ? ` · 이슬 ${nextTier.dewCost}` : ''})
              </button>
            </div>
          ` : `
            <div class="ha-max-mastery-box">
              <strong>★ +10강 MAX 신화 등급 완성!! ★</strong>
              <p>전설의 심해 회전 성운 오라가 캐릭터 손의 3D 무기에서 영구적으로 빛납니다!</p>
            </div>
          `}
        </div>

        <div class="ha-reforge-box">
          <div>
            <strong>산호 잠재 옵션 재련</strong>
            <p style="margin:4px 0 0;font-size:12.5px;color:${curPot ? '#0F766E' : '#64748B'};">
              ${curPot ? `[장착 옵션] ${curPot.text}` : '아직 부여된 잠재 옵션이 없습니다. 산호 재련으로 전설 옵션을 뽑아보세요!'}
            </p>
          </div>
          <button type="button" id="ha-btn-coral-reforge" class="aq-primary-btn">
            산호 재련 돌리기 (600 G · 이슬 10)
          </button>
        </div>
      </div>
    `;

    const card = openHyperModalHTML(html, 780);
    if (!card) return;

    card.querySelectorAll('[data-forge-gear]').forEach((b) => {
      b.addEventListener('click', () => openStarForgeModal(b.dataset.forgeGear));
    });

    // 실시간 왕복 타이밍 바늘 루프 가동
    if (nextTier) {
      let lastTs = performance.now();
      const speed = 105 + curLv * 14; // 고강일수록 쫄깃하게 빨라짐!
      const tickNeedle = (now) => {
        if (!document.getElementById('ha-forge-needle')) return;
        const dt = Math.min(0.05, (now - lastTs) * 0.001);
        lastTs = now;
        forgeNeedlePct += forgeNeedleDir * speed * dt;
        if (forgeNeedlePct >= 96) { forgeNeedlePct = 96; forgeNeedleDir = -1; }
        if (forgeNeedlePct <= 4) { forgeNeedlePct = 4; forgeNeedleDir = 1; }
        const nd = document.getElementById('ha-forge-needle');
        if (nd) nd.style.left = `${forgeNeedlePct}%`;
        forgeAnimReq = requestAnimationFrame(tickNeedle);
      };
      forgeAnimReq = requestAnimationFrame(tickNeedle);
    }

    let forgeStrikeCooldownUntil = 0;
    card.querySelector('#ha-btn-strike-anvil')?.addEventListener('click', () => {
      if (!nextTier) return;
      const nowMs = performance.now();
      if (nowMs < forgeStrikeCooldownUntil) return;
      forgeStrikeCooldownUntil = nowMs + 350;
      const sa = state.socialAquaria || {};
      if (!state.devMode) {
        if ((state.coins || 0) < nextTier.coinCost) {
          showToast(`코인이 부족해요! (필요 ${nextTier.coinCost.toLocaleString()} G)`);
          return;
        }
        if ((sa.pearlDew || 0) < nextTier.dewCost) {
          showToast(`진주 이슬이 부족해요! (필요 ${nextTier.dewCost}개)`);
          return;
        }
        state.coins -= nextTier.coinCost;
        if (state.socialAquaria) state.socialAquaria.pearlDew -= nextTier.dewCost;
      }

      const inGoldenZone = forgeNeedlePct >= 38 && forgeNeedlePct <= 62;
      const bonusRate = inGoldenZone ? 15 : 0;
      const finalRate = pity >= 100 ? 100 : Math.min(100, nextTier.baseRate + bonusRate);
      const success = (Math.random() * 100) < finalRate;

      if (success) {
        ha.starForgeLevels[forgeSelectedGear] = nextTier.targetLv;
        ha.starForgePity[forgeSelectedGear] = 0;
        window.__aquariaStarForgeLevels = ha.starForgeLevels;

        // 강화한 무기를 즉시 손에 들려 3D 오라를 눈으로 확인!
        state.activeTool = forgeSelectedGear;
        refreshAvatarVisuals?.();
        triggerGoldenLightningScreenShake();
        playAquariaSynthTone('fanfare');
        spawnShockwaveRing?.(player.pos.clone(), '#FFE66D', 0.4, 5.5, 1.0, 0.14);
        spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), '#00F5D4', 32);
        saveState();
        updateHUD?.();
        syncNextUnlockTeaserBar();

        const msg = `캉!! ★ +${nextTier.targetLv}강 스타 세공 대성공!! ${inGoldenZone ? '(GOLDEN ZONE +15% 적중!)' : ''} — ${nextTier.auraTitle}`;
        showToast(msg);
        openStarForgeModal(forgeSelectedGear, msg);
      } else {
        const pityGain = nextTier.pityStep || 50;
        ha.starForgePity[forgeSelectedGear] = Math.min(100, pity + pityGain);
        playAquariaSynthTone('puffer_boom');
        saveState();
        updateHUD?.();
        const msg = `아깝다! 세공 미끄러짐 (장비 손상 없음! 해신의 축복 천장 게이지 +${pityGain}% -> 현재 ${ha.starForgePity[forgeSelectedGear]}%)`;
        openStarForgeModal(forgeSelectedGear, msg);
      }
    });

    card.querySelector('#ha-btn-coral-reforge')?.addEventListener('click', () => {
      const sa = state.socialAquaria || {};
      if (!state.devMode) {
        if ((state.coins || 0) < 600 || (sa.pearlDew || 0) < 10) {
          showToast('산호 재련에는 600 코인과 진주 이슬 10개가 필요해요!');
          return;
        }
        state.coins -= 600;
        if (state.socialAquaria) state.socialAquaria.pearlDew -= 10;
      }
      const picked = CORAL_REFORGE_POTENTIALS[Math.floor(Math.random() * CORAL_REFORGE_POTENTIALS.length)];
      ha.starForgePotentials[forgeSelectedGear] = picked.id;
      playAquariaSynthTone('fanfare');
      saveState();
      updateHUD?.();
      openStarForgeModal(forgeSelectedGear, `산호 재련 대성공!! [${picked.text}] 획득!`);
    });
  }

  // ==================== 매 프레임 메인 루프 틱 ====================
  function tickHyperAddictionEngine(dt, tSec, isIntroActive = false) {
    ensureHyperDOM();
    if (isIntroActive) return;

    playSessionElapsed += dt;
    const ha = ensureHyperAddictionState(state);

    // 1) 초반 30초 쾌속 온보딩 & 어항 유리돔 바깥 거대 보스 발광 실루엣 유영 티징!
    if (getCurrentZone() === 'planet') {
      ensureOutsideDomeBossSilhouette();
      if (bossSilhouetteGroup) {
        bossSilhouetteAngle += dt * 0.085;
        const rad = 76.0;
        const bx = Math.cos(bossSilhouetteAngle) * rad;
        const bz = Math.sin(bossSilhouetteAngle) * rad - 8.0;
        bossSilhouetteGroup.position.set(bx, 11.5 + Math.sin(tSec * 1.3) * 2.2, bz);
        bossSilhouetteGroup.rotation.y = -bossSilhouetteAngle;

        if (!ha.bossSilhouetteShown && playSessionElapsed >= 4.0) {
          ha.bossSilhouetteShown = true;
          showToast('유리 어항 바깥 먼 심해에 거대 현상수배 보스 [심연의 제왕: 네온 황금 대왕고래]의 발광 실루엣이 출몰했습니다!');
        }
      }

      if (!ha.first30sOnboarded && playSessionElapsed >= 11.0) {
        triggerFirst30sDopamineJackpot();
      }
    } else if (bossSilhouetteGroup) {
      bossSilhouetteGroup.visible = false;
    }

    // 2) 패시브 임대 배당 수익 (20초마다 세트 곱연산 배수 적용 자동 입금!)
    passiveRentTimer += dt;
    if (passiveRentTimer >= 20.0) {
      passiveRentTimer = 0;
      const { totalMult, rentMult } = computeTotalMultiplier();
      if (totalMult > 1.05) {
        const dividend = Math.round(65 * totalMult * rentMult);
        state.coins = (state.coins || 0) + dividend;
        updateHUD?.();
        syncNextUnlockTeaserBar();
      }
    }

    // 3) 3D 자석 코인 & 진주 이슬 플레이어 몸으로 고속 흡수!
    for (let i = magnetCoins.length - 1; i >= 0; i--) {
      const mc = magnetCoins[i];
      mc.age += dt;
      const targetPos = player.pos.clone().add(new THREE.Vector3(0, 1.0, 0));
      if (mc.age < 0.28) {
        mc.vel.y -= 9.8 * dt;
        mc.mesh.position.addScaledVector(mc.vel, dt);
      } else {
        mc.mesh.position.lerp(targetPos, Math.min(1, dt * (9.0 + mc.age * 16.0)));
      }
      mc.mesh.rotation.y += dt * 12.0;

      if (mc.age > 0.28 && mc.mesh.position.distanceTo(targetPos) < 0.55 || mc.age > 1.6) {
        if (mc.rewardCoins > 0) state.coins = (state.coins || 0) + mc.rewardCoins;
        if (mc.rewardDew > 0 && state.socialAquaria) {
          state.socialAquaria.pearlDew = (state.socialAquaria.pearlDew || 0) + mc.rewardDew;
        }
        scene.remove(mc.mesh);
        mc.mesh.geometry?.dispose?.();
        mc.mesh.material?.dispose?.();
        magnetCoins.splice(i, 1);
        if (magnetCoins.length === 0) {
          state.coins = Math.round(state.coins || 0);
          if (state.socialAquaria) state.socialAquaria.pearlDew = Math.round(state.socialAquaria.pearlDew || 0);
          updateHUD?.();
          syncNextUnlockTeaserBar();
        }
      }
    }

    // 4) STEP 2: 90초 황금 야간 피크타임 서빙 러시 진행 루프
    if (nightRush.active) {
      nightRush.remainSec = Math.max(0, nightRush.remainSec - dt);
      const tEl = document.getElementById('ha-rush-timer');
      const mEl = document.getElementById('ha-rush-mult');
      const rEl = document.getElementById('ha-rush-rev');
      const curMult = RUSH_MULTIPLIER_TIERS[nightRush.multTierIdx];
      if (tEl) tEl.textContent = `${nightRush.remainSec.toFixed(1)}s`;
      if (mEl) {
        mEl.textContent = curMult >= 10 ? 'MAX x10.0 JACKPOT!!' : `RUSH x${curMult.toFixed(1)}`;
        mEl.classList.toggle('jackpot', curMult >= 5.0);
      }
      if (rEl) rEl.textContent = `매출 ${nightRush.revenueCoins.toLocaleString()} G`;

      // 아기 해달 웨이터 펫이 3.6초마다 가장 급한 테이블 1곳을 자동 보조 서빙!
      nightRush.otterAutoTimer -= dt;
      if (nightRush.otterAutoTimer <= 0) {
        nightRush.otterAutoTimer = 3.6;
        const urgent = nightRush.tables
          .filter((tb) => tb.hasOrder)
          .sort((a, b) => a.patience - b.patience)[0];
        if (urgent) {
          serveNightRushTable(urgent.idx, true);
        }
      }

      let needRefreshUI = false;
      for (const tb of nightRush.tables) {
        if (tb.hasOrder) {
          // 플레이어가 테이블 2.7m 이내로 다가가면 자동 근접 서빙!
          if (Math.hypot(player.pos.x - tb.pos.x, player.pos.z - tb.pos.z) < 2.7) {
            serveNightRushTable(tb.idx, false);
            continue;
          }
          tb.patience -= dt;
          if (tb.patience <= 0) {
            // 주문 시간 초과 -> 연속 배수 1단계 하락 & 새 손님 교체
            tb.hasOrder = false;
            tb.respawnWait = 1.2;
            nightRush.streak = 0;
            nightRush.multTierIdx = Math.max(0, nightRush.multTierIdx - 1);
            needRefreshUI = true;
          }
        } else {
          tb.respawnWait -= dt;
          if (tb.respawnWait <= 0) {
            tb.hasOrder = true;
            tb.maxPatience = Math.max(5.5, 8.8 - nightRush.multTierIdx * 0.4);
            tb.patience = tb.maxPatience;
            tb.isVip = Math.random() < (computeTotalMultiplier().nightVipMult > 1 ? 0.72 : 0.42);
            needRefreshUI = true;
          }
        }
      }

      // 게이지 실시간 갱신
      if (needRefreshUI || Math.floor(tSec * 5) !== Math.floor((tSec - dt) * 5)) {
        renderNightRushOrderButtons();
      }

      if (nightRush.remainSec <= 0) {
        finishNightGoldenRush();
      }
    }
  }

  return {
    ensureHyperDOM,
    tickHyperAddictionEngine,
    computeTotalMultiplier,
    getMovementSpeedBonusMultiplier,
    evaluateHarvestDopamineRoll,
    notifyPlayerActionTick,
    spawnMagneticCoinExplosion,
    syncNextUnlockTeaserBar,
    openBlessingTarotDraft,
    openNightRushPrepModal,
    startNightGoldenRush,
    finishNightGoldenRush,
    openSynergyCodexModal,
    openStarForgeModal,
    hasRelic
  };
}
