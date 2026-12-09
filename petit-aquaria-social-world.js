// petit-aquaria-social-world.js — AQUARIA v48 Original Marine Social · Grand Aquarium · Coral Night Market · Bubble Organ & Pufferfish Minigames · Submarine Tea House Engine
// 100% 아쿠아리아 고유 세계관 · 이모지 0% (전면 render3DUIIcon 3D GLB 스튜디오 아이콘) · WebAudio 실시간 마림바/하프/오카리나/탬버린 음향 합성

import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon, bakeAllGLBUIIcons, trigger3DButtonJellyPop } from './petit-glb-icon-studio.js';
import { buildPetitPlanetStylizedAvatar, applyAvatarJointAnimation, detectEquippedMarineSet } from './petit-tools-avatar.js';
import {
  AQUA_GRAND_AQUARIUM_POS,
  VILLAGE_SUBMARINE_BUS_POS,
  AQUA_GRAND_AQUARIUM_EXHIBITS,
  BOUTIQUE_MARINE_OUTFIT_SETS,
  BOUTIQUE_SINGLE_ITEMS,
  SORA_TALK_FRIENDS,
  AQUA_16_EMOTES,
  CORAL_ORGAN_PEDALS,
  CORAL_SYMPHONY_CHART,
  PUFFER_POP_DECK_CARDS,
  SUBMARINE_TEAHOUSE_DRINKS,
  VOYAGE_7DAY_ATTENDANCE,
  CORAL_WORLDTREE_MILESTONES,
  AQUARIA_REDEEM_CODES,
  SHOWCASE_THEME_AQUARIUMS
} from './petit-aquaria-social-data.js';

// ==================== 공유 WebAudio 신디사이저 (단일 컨텍스트 재사용, 자동 재생 정책 준수) ====================
function getSocialAudioCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!window.__aquariaSocialAudioCtx) {
    try {
      window.__aquariaSocialAudioCtx = new AC();
    } catch (_) {
      return null;
    }
  }
  const ctx = window.__aquariaSocialAudioCtx;
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

const _sfxLastPlayedAt = new Map();

export function playAquariaSynthTone(kind = 'marimba', freq = 523.25, harmonyFreq = 0, duration = 0.36) {
  const ctx = getSocialAudioCtx();
  if (!ctx) return;
  // STEP 3 (v64): Polyphony Limiter (55ms Throttle) + 0.94~1.06 유기적 랜덤 피치 변조 (귀 피로도 제거)
  const nowMs = performance.now();
  const minGap = kind === 'fanfare' ? 120 : 55;
  if (nowMs - (_sfxLastPlayedAt.get(kind) || 0) < minGap) return;
  _sfxLastPlayedAt.set(kind, nowMs);

  const pitchVar = 0.94 + Math.random() * 0.12;
  const modFreq = freq * pitchVar;
  const modHarmony = harmonyFreq > 0 ? harmonyFreq * pitchVar : 0;
  const now = ctx.currentTime;

  const playVoice = (f, type, vol, dur, delay = 0) => {
    if (!f || f <= 20) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, now + delay);
    if (kind === 'bubble_pop') {
      osc.frequency.exponentialRampToValueAtTime(f * 1.85, now + delay + dur);
    } else if (kind === 'puffer_boom') {
      osc.frequency.exponentialRampToValueAtTime(42, now + delay + dur);
    }
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(kind === 'puffer_boom' ? 1400 : 3800, now + delay);
    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(vol, now + delay + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.02);
  };

  if (kind === 'marimba') {
    playVoice(modFreq, 'sine', 0.16, duration, 0);
    playVoice(modFreq * 2, 'triangle', 0.05, duration * 0.55, 0);
    if (modHarmony > 0) playVoice(modHarmony, 'sine', 0.09, duration * 0.85, 0.03);
  } else if (kind === 'ocarina') {
    playVoice(modFreq, 'sine', 0.14, 0.48, 0);
    playVoice(modFreq * 1.25, 'sine', 0.10, 0.44, 0.14);
    playVoice(modFreq * 1.5, 'triangle', 0.09, 0.52, 0.28);
  } else if (kind === 'tambourine') {
    playVoice(1320 * pitchVar, 'triangle', 0.09, 0.12, 0);
    playVoice(1760 * pitchVar, 'sine', 0.08, 0.14, 0.03);
    playVoice(2349 * pitchVar, 'sine', 0.07, 0.16, 0.06);
  } else if (kind === 'bubble_pop') {
    playVoice(modFreq, 'sine', 0.13, 0.16, 0);
  } else if (kind === 'puffer_boom') {
    playVoice(190 * pitchVar, 'sawtooth', 0.20, 0.46, 0);
    playVoice(125 * pitchVar, 'triangle', 0.18, 0.52, 0.02);
  } else if (kind === 'fanfare') {
    playVoice(523.25, 'triangle', 0.12, 0.22, 0.00);
    playVoice(659.25, 'triangle', 0.12, 0.22, 0.10);
    playVoice(783.99, 'triangle', 0.13, 0.26, 0.20);
    playVoice(1046.50, 'sine', 0.15, 0.45, 0.32);
  }
}

function generatePersistentAquariumCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let p1 = '';
  let p2 = '';
  for (let i = 0; i < 4; i++) p1 += chars[Math.floor(Math.random() * chars.length)];
  for (let i = 0; i < 4; i++) p2 += chars[Math.floor(Math.random() * chars.length)];
  return `AQUA-${p1}-${p2}`;
}

export function ensureSocialAquariaState(state) {
  if (!state.socialAquaria || typeof state.socialAquaria !== 'object') {
    state.socialAquaria = {};
  }
  const sa = state.socialAquaria;
  if (!Array.isArray(sa.donatedExhibits)) sa.donatedExhibits = ['fish_coral_clown'];
  if (typeof sa.aquaStamps !== 'number') sa.aquaStamps = 6;
  if (typeof sa.pearlDew !== 'number') sa.pearlDew = 160;
  if (typeof sa.soraHorns !== 'number') sa.soraHorns = 3;
  if (typeof sa.seaSilk !== 'number') sa.seaSilk = 25;
  if (typeof sa.coralCrystals !== 'number') sa.coralCrystals = 1;
  if (!Array.isArray(sa.ownedMarineSets)) sa.ownedMarineSets = [];
  if (!Array.isArray(sa.ownedSingleItems)) sa.ownedSingleItems = ['prop_jellyfish_umbrella_item'];
  if (typeof sa.marineWeather !== 'string') sa.marineWeather = 'clear';
  if (!Array.isArray(sa.invitedFriends)) sa.invitedFriends = [];
  if (typeof sa.teahouseRoomMode !== 'string') sa.teahouseRoomMode = 'public';
  if (typeof sa.gatherLuckBuffUntil !== 'number') sa.gatherLuckBuffUntil = 0;
  if (typeof sa.gatherLuckPct !== 'number') sa.gatherLuckPct = 0;
  if (!Array.isArray(sa.attendanceClaimedDays)) sa.attendanceClaimedDays = [];
  if (typeof sa.lastAttendanceDate !== 'string') sa.lastAttendanceDate = '';
  if (!Array.isArray(sa.claimedTreeMilestones)) sa.claimedTreeMilestones = [];
  if (!Array.isArray(sa.redeemedCoupons)) sa.redeemedCoupons = [];
  if (typeof sa.myAquariumCode !== 'string' || !sa.myAquariumCode.startsWith('AQUA-')) {
    sa.myAquariumCode = generatePersistentAquariumCode();
  }
  if (typeof sa.isAquariumPublic !== 'boolean') sa.isAquariumPublic = true;
  if (typeof sa.freeClamDate !== 'string') sa.freeClamDate = '';
  return sa;
}

export function createAquariaOriginalSocialEngine(ctx) {
  const {
    scene,
    camera,
    worldGroup,
    state,
    player,
    getCurrentZone,
    setCurrentZone,
    rebuildWorld,
    saveState,
    updateHUD,
    showToast,
    spawnBurst,
    spawnShockwaveRing,
    refreshAvatarVisuals,
    getPlayerAvatarMesh,
    triggerPlayerAction,
    refillStaminaFull,
    openCommemorativeCamera,
    openWardrobeModal
  } = ctx;

  ensureSocialAquariaState(state);

  // ==================== 런타임 3D 오브젝트 참조 ====================
  let zoneSocialRoot = null;
  let socialInteractables = [];
  let liveTankSwimmers = [];
  let nightMarketLanterns = [];
  let nightMarketTravelers = [];
  let companionFriendActors = [];
  let teahouseOutsideSwimmers = [];
  let servedDrinkMeshes = [];
  let organPedalMeshes = [];
  let organWhaleFeverMesh = null;
  let captainPufferMesh = null;
  let marineWeatherPoints = null;
  let speechBubbles = []; // { id, getWorldPos, text, speaker, remain, el }

  // 시착 프리뷰 백업 상태
  let tryOnBackupAvatar = null;
  let tryOnActiveSetId = null;

  // 10초 실시간 3D 수중 런웨이 PV 상태
  const runwayPV = {
    active: false,
    elapsed: 0,
    duration: 10.0,
    setSpec: null,
    stageGroup: null,
    savedAvatarParts: null,
    savedAvatarDyes: null
  };

  // STEP 4: 산호 파이프 오르간 물방울 합주회 상태
  const organGame = {
    active: false,
    elapsed: 0,
    duration: 21.0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfectCnt: 0,
    goodCnt: 0,
    missCnt: 0,
    notes: [],
    feverActive: false,
    bubbleGroup: null
  };

  // STEP 5: 선장 테이블 황금 복어 풍선 돌리기 상태
  const pufferGame = {
    active: false,
    round: 1,
    maxRounds: 3,
    pressure: 0,
    maxPressure: 10,
    direction: 1, // 1: 시계방향, -1: 반시계방향
    turnIndex: 0,
    extraTurnsRemain: 0,
    seats: [], // [{ id, name, isPlayer, score, outThisRound, hand }]
    waitingForAI: false,
    aiTimer: 0,
    explodingTimer: 0
  };

  // 진주 조개 톡톡 열기 10개 슬롯 상태
  let clamRoundSlots = [];
  let activeShowcaseVisit = null; // SHOWCASE_THEME_AQUARIUMS item or custom code object

  // ==================== 공통 말풍선 (3D 머리 위 투영) ====================
  function ensureSpeechBubbleLayer() {
    let layer = document.getElementById('aq-social-bubble-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'aq-social-bubble-layer';
      layer.className = 'aq-social-bubble-layer ingame-hud-element';
      document.body.appendChild(layer);
    }
    return layer;
  }

  function pushOverheadSpeechBubble(speakerName, text, getWorldPosFn, duration = 4.2, accentHex = '#56CFE1') {
    const layer = ensureSpeechBubbleLayer();
    // 같은 화자의 기존 말풍선 제거
    speechBubbles = speechBubbles.filter((b) => {
      if (b.speaker === speakerName) {
        b.el?.remove();
        return false;
      }
      return true;
    });
    const el = document.createElement('div');
    el.className = 'aq-overhead-bubble';
    el.style.setProperty('--aq-bub-accent', accentHex);
    el.innerHTML = `<span class="spk">${speakerName}</span><span class="txt">${text}</span>`;
    layer.appendChild(el);
    speechBubbles.push({
      speaker: speakerName,
      text,
      getWorldPos: getWorldPosFn,
      remain: duration,
      el
    });
  }

  function clearAllSpeechBubbles() {
    for (const b of speechBubbles) b.el?.remove();
    speechBubbles = [];
  }

  // ==================== STEP 2: 마린 스노우 & 무지개 거품비 3D 날씨 파티클 ====================
  function ensureMarineWeatherParticles() {
    const sa = ensureSocialAquariaState(state);
    if (sa.marineWeather === 'clear') {
      if (marineWeatherPoints) marineWeatherPoints.visible = false;
      return;
    }
    if (!marineWeatherPoints) {
      const count = 260;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 44;
        pos[i * 3 + 1] = Math.random() * 18;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 44;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: new THREE.Color('#90F1EF'),
        size: 0.24,
        transparent: true,
        opacity: 0.82,
        depthWrite: false
      });
      marineWeatherPoints = new THREE.Points(geo, mat);
      marineWeatherPoints.frustumCulled = false;
      scene.add(marineWeatherPoints);
    }
    marineWeatherPoints.visible = true;
    marineWeatherPoints.material.color.set(sa.marineWeather === 'bubble_rain' ? '#FFB3C6' : '#90F1EF');
    marineWeatherPoints.material.size = sa.marineWeather === 'bubble_rain' ? 0.30 : 0.22;
  }

  function cycleMarineWeather(nextMode = null) {
    const sa = ensureSocialAquariaState(state);
    const order = ['clear', 'marine_snow', 'bubble_rain'];
    const curIdx = order.indexOf(sa.marineWeather);
    sa.marineWeather = nextMode || order[(curIdx + 1) % order.length];
    ensureMarineWeatherParticles();
    saveState();
    syncSocialHUDWidgets();
    const labelMap = {
      clear: '맑은 해류 햇살',
      marine_snow: '발광 마린 스노우 (해파리 우산 추천!)',
      bubble_rain: '무지개 진주 거품비 (해파리 우산 추천!)'
    };
    showToast(`어항 해류 날씨 변경: ${labelMap[sa.marineWeather]}`);
  }

  // ==================== STEP 2: [우산 빙글 돌리기 (T)] & 휴대 악기/인형 액션 ====================
  function triggerJellyfishUmbrellaSpin() {
    ensureSocialAquariaState(state);
    // 손 소품이 우산이 아니더라도 즉시 우산을 펼쳐 돌리고 착용!
    if (state.avatar?.parts) {
      state.avatar.parts.hand_prop = 'jellyfish_umbrella';
      refreshAvatarVisuals?.();
    }
    triggerPlayerAction?.('umbrella_spin', 1.25);
    playAquariaSynthTone('ocarina', 659.25, 987.77, 0.45);
    const pPos = player.pos.clone();
    pPos.y += 1.35;
    spawnBurst?.(pPos, '#80FFDB', 26);
    spawnBurst?.(pPos, '#FF9EBB', 16);
    spawnShockwaveRing?.(new THREE.Vector3(player.pos.x, player.pos.y + 0.08, player.pos.z), '#72EFDD', 0.4, 3.2, 0.85, 0.09);
    pushOverheadSpeechBubble('나', '발광 해파리 우산 빙그르르~! 물방울 팡팡!', () => player.pos.clone().add(new THREE.Vector3(0, 2.05, 0)), 3.2, '#80FFDB');
    syncSocialHUDWidgets();
  }

  function triggerHandheldToyAction(propId) {
    if (state.avatar?.parts) {
      state.avatar.parts.hand_prop = propId;
      refreshAvatarVisuals?.();
    }
    const zone = getCurrentZone();
    if (propId === 'pearl_ocarina') {
      triggerPlayerAction?.('play_ocarina', 1.4);
      playAquariaSynthTone('ocarina', 587.33, 880.0, 0.55);
      spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), '#90F1EF', 18);
      pushOverheadSpeechBubble('나', '소라 오카리나로 맑은 바다 선율 연주~', () => player.pos.clone().add(new THREE.Vector3(0, 2.05, 0)), 3.5, '#72EFDD');
      if (zone === 'submarine_teahouse') {
        setTimeout(() => {
          pushOverheadSpeechBubble(
            '티마스터 코코',
            '쉿~! 손님, 잠수함 찻집 안에서 소라 나팔을 그렇게 크게 부시면 창밖 대왕고래가 깜짝 놀라 도망간답니다~!',
            () => new THREE.Vector3(0, 2.15, -6.4),
            5.2,
            '#FFB703'
          );
        }, 450);
      }
    } else if (propId === 'clam_tambourine') {
      triggerPlayerAction?.('shake_tambourine', 1.25);
      playAquariaSynthTone('tambourine', 1320, 1760, 0.25);
      spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.45, 0)), '#FFD166', 20);
      pushOverheadSpeechBubble('나', '찰랑찰랑~! 물방울 조개 탬버린 리듬!', () => player.pos.clone().add(new THREE.Vector3(0, 2.05, 0)), 3.5, '#FF8FA3');
      if (zone === 'submarine_teahouse') {
        setTimeout(() => {
          pushOverheadSpeechBubble(
            '티마스터 코코',
            '어머나~! 티하우스 안에서는 탬버린을 살살 흔들어 주세요! 찻잔 위 진주 거품이 출렁거려요~!',
            () => new THREE.Vector3(0, 2.15, -6.4),
            5.2,
            '#FFB703'
          );
        }, 450);
      }
    } else if (propId === 'baby_otter_plush') {
      triggerPlayerAction?.('hug_plush', 1.45);
      playAquariaSynthTone('marimba', 659.25, 783.99, 0.35);
      spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.35, 0)), '#FF8FA3', 22);
      pushOverheadSpeechBubble('나', '말랑말랑 아기 해달 인형 꼬옥~ (볼 발그레)', () => player.pos.clone().add(new THREE.Vector3(0, 2.05, 0)), 3.6, '#FF8FA3');
      if (zone === 'submarine_teahouse') {
        setTimeout(() => {
          pushOverheadSpeechBubble(
            '티마스터 코코',
            '우와, 아기 해달 인형을 꼭 안아주셨네요! 인형 볼이 발그레해져서 물방울 하트가 퐁퐁 솟아요~',
            () => new THREE.Vector3(0, 2.15, -6.4),
            4.6,
            '#FF9EBB'
          );
        }, 450);
      }
    } else if (propId === 'jellyfish_umbrella') {
      triggerJellyfishUmbrellaSpin();
    }
  }

  // ==================== STEP 1: 메인 마을 북쪽 『아쿠아 생태 수족관 외관 돔』 & 『잠수 버스 정류장』 빌더 ====================
  function buildVillageExteriorLandmarks(parentGroup, getTerrainHeightWorld) {
    // 1) 북쪽 아쿠아 생태 수족관 & 심해 유물 전시돔 외관
    const aqPos = AQUA_GRAND_AQUARIUM_POS;
    const aqY = getTerrainHeightWorld ? getTerrainHeightWorld(aqPos.x, aqPos.z) : 0;
    const aqGroup = new THREE.Group();
    aqGroup.position.set(aqPos.x, aqY, aqPos.z);

    const plazaMat = new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.45, metalness: 0.06 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#FFD166', roughness: 0.24, metalness: 0.56, emissive: '#FFB703', emissiveIntensity: 0.16 });
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.3, 0.26, 36), plazaMat);
    plaza.position.y = 0.12;
    plaza.receiveShadow = true;
    aqGroup.add(plaza);

    const plazaRim = new THREE.Mesh(new THREE.TorusGeometry(6.85, 0.14, 12, 42), goldMat);
    plazaRim.rotation.x = Math.PI * 0.5;
    plazaRim.position.y = 0.26;
    aqGroup.add(plazaRim);

    const domeInst = instantiateGLB('aqua_grand_aquarium_dome', 1.38);
    if (domeInst) {
      domeInst.wrapper.position.y = 0.24;
      aqGroup.add(domeInst.wrapper);
    }

    aqGroup.userData = {
      socialInteract: 'enter_grand_aquarium',
      promptTitle: '아쿠아 생태 수족관 & 심해 유물 전시돔 입장',
      interactRadius: 6.2
    };
    parentGroup.add(aqGroup);
    socialInteractables.push(aqGroup);

    // 2) 마을 남동쪽 노란 잠수 버스 정류장 (등불 야시장 · 잠수함 티하우스 · 해류 병편지 어항 방문 터미널)
    const busPos = VILLAGE_SUBMARINE_BUS_POS;
    const busY = getTerrainHeightWorld ? getTerrainHeightWorld(busPos.x, busPos.z) : 0;
    const busStopGroup = new THREE.Group();
    busStopGroup.position.set(busPos.x, busY, busPos.z);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.9, 0.18, 28),
      new THREE.MeshStandardMaterial({ color: '#E0FBFC', roughness: 0.35, metalness: 0.08 })
    );
    pad.position.y = 0.08;
    busStopGroup.add(pad);

    const busInst = instantiateGLB('bus_submarine_chibi', 0.92);
    if (busInst) {
      busInst.wrapper.position.set(0, 0.18, 0);
      busInst.wrapper.rotation.y = -0.65;
      busStopGroup.add(busInst.wrapper);
    }

    // 산호초 등불 정류장 표지판 폴대
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.35, 14), goldMat);
    pole.position.set(2.05, 1.18, 0.65);
    const lanternOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 14),
      new THREE.MeshStandardMaterial({ color: '#80FFDB', emissive: '#48CAE4', emissiveIntensity: 0.72, roughness: 0.14 })
    );
    lanternOrb.position.set(2.05, 2.38, 0.65);
    busStopGroup.add(pole, lanternOrb);

    busStopGroup.userData = {
      socialInteract: 'open_submarine_bus_terminal',
      promptTitle: '노란 잠수 버스 탑승 (산호초 등불 야시장 · 티하우스 · 테마 어항)',
      interactRadius: 4.5
    };
    parentGroup.add(busStopGroup);
    socialInteractables.push(busStopGroup);

    // 3) 테마 쇼케이스 어항 방문 중일 때 마을 테마 장식 추가!
    if (activeShowcaseVisit) {
      applyShowcaseThemeDecorations(parentGroup, activeShowcaseVisit, getTerrainHeightWorld);
    }
  }

  function applyShowcaseThemeDecorations(parentGroup, themeSpec, getTerrainHeightWorld) {
    const decoGrp = new THREE.Group();
    const glbPool = themeSpec.id === 'aurora_glacier_dome'
      ? ['item_crystal_flower', 'furn_pearl_shell_bed', 'prop_jellyfish_umbrella']
      : themeSpec.id === 'golden_sunflower_dome'
        ? ['flower_sunflower_cluster', 'tree_golden_autumn', 'furn_rattan_egg_swing']
        : ['stage_coral_pipe_organ', 'furn_rattan_egg_swing', 'flower_orange_lily_patch'];

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rad = 11.5 + (i % 2) * 5.0;
      const px = Math.cos(ang) * rad;
      const pz = Math.sin(ang) * rad;
      const py = getTerrainHeightWorld ? getTerrainHeightWorld(px, pz) : 0;
      const key = glbPool[i % glbPool.length];
      const inst = instantiateGLB(key, key === 'stage_coral_pipe_organ' ? 0.55 : 1.15);
      if (inst) {
        inst.wrapper.position.set(px, py, pz);
        inst.wrapper.rotation.y = -ang + Math.PI * 0.5;
        decoGrp.add(inst.wrapper);
      }
    }
    parentGroup.add(decoGrp);
  }

  // ==================== 소라톡 초대 친구 3D 컴패니언 스폰 ====================
  function spawnInvitedCompanionFriends(parentGroup, basePoints = null) {
    companionFriendActors = [];
    const sa = ensureSocialAquariaState(state);
    if (!sa.invitedFriends.length) return;

    sa.invitedFriends.forEach((fid, idx) => {
      const spec = SORA_TALK_FRIENDS.find((f) => f.id === fid);
      if (!spec) return;
      const grp = new THREE.Group();
      const inst = instantiateGLB(spec.glbKey, 1.0) || instantiateGLB('npc_popo_otter', 1.0);
      if (inst) {
        grp.add(inst.wrapper);
      }
      const pt = basePoints && basePoints[idx]
        ? basePoints[idx]
        : { x: player.pos.x + Math.cos(idx * 1.6) * 2.4, y: 0, z: player.pos.z + Math.sin(idx * 1.6) * 2.4 };
      grp.position.set(pt.x, pt.y || 0, pt.z);
      grp.userData = {
        socialInteract: 'friend_companion_talk',
        friendSpec: spec,
        promptTitle: `${spec.name}와 대화 / 꽃게·바위·불가사리 승부`,
        interactRadius: 2.8
      };
      parentGroup.add(grp);
      socialInteractables.push(grp);
      companionFriendActors.push({
        spec,
        group: grp,
        followOffsetAngle: idx * 1.45 + 0.6,
        bobSeed: idx * 1.9,
        pinnedSeat: Boolean(basePoints && basePoints[idx])
      });
    });
  }

  // ==================== STEP 1: 『아쿠아 생태 수족관 & 심해 유물 전시돔 (grand_aquarium)』 실내 3D 월드 ====================
  function buildGrandAquariumInteriorWorld() {
    if (zoneSocialRoot) {
      worldGroup.remove(zoneSocialRoot);
      disposeObject3DTree(zoneSocialRoot);
    }
    zoneSocialRoot = new THREE.Group();
    zoneSocialRoot.name = 'AquaGrandAquariumInterior';
    socialInteractables = [];
    liveTankSwimmers = [];

    scene.background = new THREE.Color('#062438');
    scene.fog = new THREE.FogExp2('#082E47', 0.015);

    // 실내 밝은 아쿠아 스튜디오 조명
    const hemi = new THREE.HemisphereLight('#D8F9FF', '#184E68', 1.35);
    const tankPoint = new THREE.PointLight('#48CAE4', 3.4, 34);
    tankPoint.position.set(0, 5.5, -3.0);
    const warmBoutique = new THREE.PointLight('#FFE5B4', 2.2, 24);
    warmBoutique.position.set(0, 4.5, 7.5);
    zoneSocialRoot.add(hemi, tankPoint, warmBoutique);

    // 1) 대리석 & 아쿠아 글로우 원형 홀 바닥 (반경 22m)
    const floorMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(22.0, 22.4, 0.5, 56),
      new THREE.MeshStandardMaterial({ color: '#E8F7FA', roughness: 0.30, metalness: 0.08 })
    );
    floorMesh.position.y = -0.25;
    floorMesh.receiveShadow = true;
    zoneSocialRoot.add(floorMesh);

    const goldMat = new THREE.MeshStandardMaterial({ color: '#FFD166', roughness: 0.20, metalness: 0.62, emissive: '#FFB703', emissiveIntensity: 0.18 });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(21.6, 0.25, 14, 64), goldMat);
    outerRing.rotation.x = Math.PI * 0.5;
    outerRing.position.y = 0.05;
    zoneSocialRoot.add(outerRing);

    // 천장 거대 크리스탈 돔 쉘
    const ceilingGlass = new THREE.Mesh(
      new THREE.SphereGeometry(21.8, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshPhysicalMaterial({
        color: '#48CAE4',
        emissive: '#0077B6',
        emissiveIntensity: 0.18,
        roughness: 0.10,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    zoneSocialRoot.add(ceilingGlass);

    // 2) 중앙 바닥~천장 『초대형 원통형 크리스탈 메인 수조 (반경 5.5m, 높이 9.2m)』 & 『해저 유리 터널』
    const tankCenterZ = -3.8;
    const tankBase = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 6.1, 0.55, 48),
      new THREE.MeshStandardMaterial({ color: '#1B4965', roughness: 0.35, metalness: 0.2 })
    );
    tankBase.position.set(0, 0.27, tankCenterZ);
    zoneSocialRoot.add(tankBase);

    const tankBaseRim = new THREE.Mesh(new THREE.TorusGeometry(5.85, 0.16, 12, 48), goldMat);
    tankBaseRim.rotation.x = Math.PI * 0.5;
    tankBaseRim.position.set(0, 0.55, tankCenterZ);
    zoneSocialRoot.add(tankBaseRim);

    // 수조 내부 중앙 산호초 암초 타워
    const reefCore = instantiateGLB('worldtree_kawaii_s4', 1.18) || instantiateGLB('coral_world_tree', 0.9);
    if (reefCore) {
      reefCore.wrapper.position.set(0, 0.55, tankCenterZ);
      zoneSocialRoot.add(reefCore.wrapper);
    }

    const tankGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#72EFDD',
      emissive: '#00B4D8',
      emissiveIntensity: 0.22,
      roughness: 0.06,
      metalness: 0.04,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mainTankCyl = new THREE.Mesh(new THREE.CylinderGeometry(5.55, 5.55, 8.8, 48, 1, true), tankGlassMat);
    mainTankCyl.position.set(0, 4.95, tankCenterZ);
    zoneSocialRoot.add(mainTankCyl);

    const topTankRim = new THREE.Mesh(new THREE.TorusGeometry(5.58, 0.18, 12, 48), goldMat);
    topTankRim.rotation.x = Math.PI * 0.5;
    topTankRim.position.set(0, 9.35, tankCenterZ);
    zoneSocialRoot.add(topTankRim);

    // 북쪽 해저 유리 아치 터널 (z = -10.2 ~ -18.5 구간 머리 위를 만타가오리와 어류가 유영!)
    const tunnelGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.2, 8.6, 28, 1, true, 0, Math.PI),
      tankGlassMat
    );
    tunnelGlass.rotation.z = Math.PI * 0.5;
    tunnelGlass.rotation.y = Math.PI * 0.5;
    tunnelGlass.position.set(0, 0.1, -14.2);
    zoneSocialRoot.add(tunnelGlass);
    for (const tz of [-10.2, -14.2, -18.2]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(4.22, 0.14, 12, 32, Math.PI), goldMat);
      arch.position.set(0, 0.1, tz);
      zoneSocialRoot.add(arch);
    }

    // 3) 기증된 살아있는 3D 어류 실시간 수영 스폰!
    const sa = ensureSocialAquariaState(state);
    const donatedSet = new Set(sa.donatedExhibits);
    const fishExhibits = AQUA_GRAND_AQUARIUM_EXHIBITS.filter((e) => e.category === 'fish');

    fishExhibits.forEach((fSpec, idx) => {
      if (!donatedSet.has(fSpec.id) && !state.devMode) return;
      // 각 기증 어종마다 2마리씩 짝지어 유영!
      const pairCount = fSpec.id === 'fish_crystal_jelly' || fSpec.id === 'fish_abyss_lantern' ? 1 : 2;
      for (let c = 0; c < pairCount; c++) {
        const inst = instantiateGLB(fSpec.glbKey, fSpec.swimScale);
        if (!inst) continue;
        if (fSpec.tintHex) {
          inst.rawClone.traverse((n) => {
            if (n.isMesh && n.material) {
              const cloned = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
              const arr = Array.isArray(cloned) ? cloned : [cloned];
              arr.forEach((cm) => { if (cm.color) cm.color.lerp(new THREE.Color(fSpec.tintHex), 0.55); });
              n.material = Array.isArray(cloned) ? cloned : cloned[0];
            }
          });
        }
        const swimmer = new THREE.Group();
        swimmer.add(inst.wrapper);
        const overTunnel = (fSpec.id === 'fish_crystal_jelly' || fSpec.id === 'fish_abyss_lantern') && c === 0;
        zoneSocialRoot.add(swimmer);
        liveTankSwimmers.push({
          mesh: swimmer,
          centerX: 0,
          centerZ: overTunnel ? -13.8 : tankCenterZ,
          radiusX: overTunnel ? 5.8 : fSpec.swimRadius + c * 0.45,
          radiusZ: overTunnel ? 3.2 : fSpec.swimRadius + c * 0.45,
          baseY: overTunnel ? 5.2 : (1.35 + fSpec.swimHeight * 0.72 + c * 0.55),
          speed: fSpec.swimSpeed * (c % 2 === 0 ? 1 : -0.88),
          phase: idx * 1.15 + c * 2.4
        });
      }
    });

    // 수조 앞 기증 큐레이터 데스크
    const deskGrp = new THREE.Group();
    deskGrp.position.set(0, 0, 2.8);
    const deskInst = instantiateGLB('station_workbench', 1.05);
    if (deskInst) deskGrp.add(deskInst.wrapper);
    const curatorNpc = instantiateGLB('npc_toto_turtle', 1.05) || instantiateGLB('npc_coco_angler', 1.0);
    if (curatorNpc) {
      curatorNpc.wrapper.position.set(1.35, 0, -0.2);
      deskGrp.add(curatorNpc.wrapper);
    }
    deskGrp.userData = {
      socialInteract: 'open_aquarium_donation_desk',
      promptTitle: '수족관 큐레이터 데스크 (어류·교배 산호꽃·화석 기증 & 스탬프 교환)',
      interactRadius: 3.4
    };
    zoneSocialRoot.add(deskGrp);
    socialInteractables.push(deskGrp);

    // 4) 서쪽 윙: 온실 교배 희귀 산호꽃 유리돔 전시대 5기
    const flowerExhibits = AQUA_GRAND_AQUARIUM_EXHIBITS.filter((e) => e.category === 'coral_flower');
    flowerExhibits.forEach((fl, i) => {
      const ang = Math.PI * 0.68 + i * 0.22;
      const px = Math.cos(ang) * 13.8;
      const pz = Math.sin(ang) * 13.8 - 2.0;
      const ped = new THREE.Group();
      ped.position.set(px, 0, pz);
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.78, 1.05, 22),
        new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.28 })
      );
      col.position.y = 0.52;
      ped.add(col);
      const isDonated = donatedSet.has(fl.id) || state.devMode;
      if (isDonated) {
        const fInst = instantiateGLB(fl.glbKey, 1.35);
        if (fInst) {
          fInst.wrapper.position.y = 1.06;
          ped.add(fInst.wrapper);
        }
      }
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.05, 20), tankGlassMat);
      bell.position.y = 1.56;
      ped.add(bell);
      ped.userData = {
        socialInteract: 'open_aquarium_donation_desk',
        promptTitle: `${fl.name} 전시대 (${isDonated ? '전시 중' : '미기증 — 클릭해 기증'})`,
        interactRadius: 2.4
      };
      zoneSocialRoot.add(ped);
      socialInteractables.push(ped);
    });

    // 5) 동쪽 윙: 심해 암모나이트 화석 & 고대 진주 유물 홀 전시대 3기
    const relicExhibits = AQUA_GRAND_AQUARIUM_EXHIBITS.filter((e) => e.category === 'relic');
    relicExhibits.forEach((rl, i) => {
      const ang = -0.25 + i * 0.28;
      const px = Math.cos(ang) * 13.8;
      const pz = Math.sin(ang) * 13.8 - 2.0;
      const ped = new THREE.Group();
      ped.position.set(px, 0, pz);
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.86, 1.08, 22),
        new THREE.MeshStandardMaterial({ color: '#2B3A55', roughness: 0.32, metalness: 0.25 })
      );
      col.position.y = 0.54;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 10, 24), goldMat);
      rim.rotation.x = Math.PI * 0.5;
      rim.position.y = 1.08;
      ped.add(col, rim);
      const isDonated = donatedSet.has(rl.id) || state.devMode;
      if (isDonated) {
        const rInst = instantiateGLB(rl.glbKey, 1.28);
        if (rInst) {
          rInst.wrapper.position.y = 1.10;
          ped.add(rInst.wrapper);
        }
      }
      ped.userData = {
        socialInteract: 'open_aquarium_donation_desk',
        promptTitle: `${rl.name} 유물 홀 (${isDonated ? '전시 중' : '미기증 — 클릭해 기증'})`,
        interactRadius: 2.5
      };
      zoneSocialRoot.add(ped);
      socialInteractables.push(ped);
    });

    // 6) 남쪽 기념품 부티크: 5종 오리지널 해양 패션 3D 마네킹 진열대 (실시간 내 캐릭터 시착 지원!)
    BOUTIQUE_MARINE_OUTFIT_SETS.forEach((setSpec) => {
      const mGrp = new THREE.Group();
      mGrp.position.set(setSpec.mannequinPos.x, 0, setSpec.mannequinPos.z + 3.2);
      const stand = instantiateGLB('prop_fashion_mannequin', 0.55);
      if (stand) mGrp.add(stand.wrapper);

      // 실제 3D 의상 착용 마네킹 아바타 전시!
      const modelAvatar = buildPetitPlanetStylizedAvatar({
        gender: state.avatar?.gender || 'female',
        wearOxygenMask: false,
        oxygenMaskTier: 0,
        parts: { ...(state.avatar?.parts || {}), ...setSpec.parts },
        dyes: { ...(state.avatar?.dyes || {}), ...setSpec.dyes },
        customDyedCats: ['dress', 'acc', 'face_acc', 'shoes']
      }, 0.96, false);
      modelAvatar.position.y = 0.16;
      modelAvatar.rotation.y = Math.atan2(-setSpec.mannequinPos.x, -4.0);
      mGrp.add(modelAvatar);

      mGrp.userData = {
        socialInteract: 'open_boutique_mannequin',
        outfitSetId: setSpec.id,
        promptTitle: `[부티크 시착] ${setSpec.name} (3D 입어보기 / 스탬프 교환)`,
        interactRadius: 2.5
      };
      zoneSocialRoot.add(mGrp);
      socialInteractables.push(mGrp);
    });

    // 7) 남쪽 정문 출구 포털
    const exitPad = new THREE.Group();
    exitPad.position.set(0, 0, 17.8);
    const arch = instantiateGLB('bldg_kawaii_airlock_gate', 0.92);
    if (arch) exitPad.add(arch.wrapper);
    exitPad.userData = {
      socialInteract: 'exit_to_village',
      returnPos: { x: AQUA_GRAND_AQUARIUM_POS.x, z: AQUA_GRAND_AQUARIUM_POS.z + 7.5 },
      promptTitle: '어항 마을 광장으로 나가기',
      interactRadius: 3.4
    };
    zoneSocialRoot.add(exitPad);
    socialInteractables.push(exitPad);

    spawnInvitedCompanionFriends(zoneSocialRoot);
    worldGroup.add(zoneSocialRoot);
  }

  // ==================== STEP 3: 『심해 산호초 등불 야시장 (coral_night_market)』 3D 소셜 축제 섬 ====================
  function buildCoralNightMarketWorld() {
    if (zoneSocialRoot) {
      worldGroup.remove(zoneSocialRoot);
      disposeObject3DTree(zoneSocialRoot);
    }
    zoneSocialRoot = new THREE.Group();
    zoneSocialRoot.name = 'CoralLanternNightMarket';
    socialInteractables = [];
    nightMarketLanterns = [];
    nightMarketTravelers = [];
    organPedalMeshes = [];
    captainPufferMesh = null;

    scene.background = new THREE.Color('#07192E');
    scene.fog = new THREE.FogExp2('#0A223D', 0.013);

    const hemi = new THREE.HemisphereLight('#A8F9FF', '#281B48', 1.15);
    const stageSpot = new THREE.PointLight('#FF9EBB', 3.2, 32);
    stageSpot.position.set(0, 7.5, -10.5);
    const tableLight = new THREE.PointLight('#FFD166', 2.6, 22);
    tableLight.position.set(-11.0, 4.5, 2.5);
    const teaLight = new THREE.PointLight('#72EFDD', 2.6, 22);
    teaLight.position.set(12.0, 4.5, 2.0);
    zoneSocialRoot.add(hemi, stageSpot, tableLight, teaLight);

    // 1) 산호초 축제 섬 모래 & 자개 타일 광장 바닥 (반경 30m)
    const islandFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(28.5, 30.5, 1.2, 56),
      new THREE.MeshStandardMaterial({ color: '#1B3B5A', roughness: 0.55, metalness: 0.08 })
    );
    islandFloor.position.y = -0.6;
    islandFloor.receiveShadow = true;
    zoneSocialRoot.add(islandFloor);

    const centerPlaza = new THREE.Mesh(
      new THREE.CylinderGeometry(14.5, 14.8, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: '#274C77', roughness: 0.38, metalness: 0.12 })
    );
    centerPlaza.position.y = 0.05;
    zoneSocialRoot.add(centerPlaza);

    const goldMat = new THREE.MeshStandardMaterial({ color: '#FFD166', roughness: 0.22, metalness: 0.58, emissive: '#FFB703', emissiveIntensity: 0.22 });
    const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(14.6, 0.14, 12, 48), goldMat);
    plazaRing.rotation.x = Math.PI * 0.5;
    plazaRing.position.y = 0.12;
    zoneSocialRoot.add(plazaRing);

    // 2) 공중을 수놓는 수십 개의 발광 해파리 등불(Jellyfish Lanterns)
    const lanternColors = ['#80FFDB', '#FF9EBB', '#FFD166', '#72EFDD', '#C77DFF'];
    for (let i = 0; i < 32; i++) {
      const ang = (i / 32) * Math.PI * 2;
      const ringR = i % 2 === 0 ? 15.5 : 22.0;
      const lx = Math.cos(ang) * ringR;
      const lz = Math.sin(ang) * ringR;
      const ly = 4.2 + (i % 4) * 1.05;
      const colHex = lanternColors[i % lanternColors.length];
      const lGrp = new THREE.Group();
      lGrp.position.set(lx, ly, lz);
      const bell = new THREE.Mesh(
        new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({
          color: colHex,
          emissive: colHex,
          emissiveIntensity: 0.85,
          roughness: 0.15,
          transparent: true,
          opacity: 0.86,
          side: THREE.DoubleSide
        })
      );
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
      );
      core.position.y = -0.05;
      lGrp.add(bell, core);
      zoneSocialRoot.add(lGrp);
      nightMarketLanterns.push({ group: lGrp, baseY: ly, phase: i * 0.65 });
    }

    // 3) 북쪽 중앙: 『산호 파이프 오르간 물방울 합주회 무대 (stage_coral_pipe_organ.glb)』 & 4색 거대 조개 발판
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0, -11.2);
    const organInst = instantiateGLB('stage_coral_pipe_organ', 1.45);
    if (organInst) {
      organInst.wrapper.position.set(0, 0, -1.6);
      stageGroup.add(organInst.wrapper);
    }
    // 지휘자 해달 마에스트로
    const maestro = instantiateGLB('npc_chief_otter_mungchi', 1.05) || instantiateGLB('npc_popo_otter', 1.05);
    if (maestro) {
      maestro.wrapper.position.set(-3.9, 0.35, -0.8);
      maestro.wrapper.rotation.y = 0.55;
      stageGroup.add(maestro.wrapper);
    }
    // 4개 발광 대왕조개 발판 패드 (핑크 도 / 골드 레 / 민트 미 / 사파이어 솔)
    CORAL_ORGAN_PEDALS.forEach((pSpec) => {
      const padGrp = new THREE.Group();
      padGrp.position.set(pSpec.xOffset, 0.12, 2.25);
      const padDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.82, 0.22, 24),
        new THREE.MeshStandardMaterial({
          color: pSpec.hex,
          emissive: pSpec.hex,
          emissiveIntensity: 0.42,
          roughness: 0.22,
          metalness: 0.15
        })
      );
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.055, 10, 24), goldMat);
      rim.rotation.x = Math.PI * 0.5;
      rim.position.y = 0.11;
      padGrp.add(padDisc, rim);
      stageGroup.add(padGrp);
      organPedalMeshes.push({ group: padGrp, disc: padDisc, spec: pSpec, pulse: 0 });
    });

    // 피버 타임 황금 대왕고래 메쉬 (평소 숨김, 8콤보 이상 시 무대 상공 유영!)
    const whaleInst = instantiateGLB('fish_whale_chibi', 0.95);
    if (whaleInst) {
      organWhaleFeverMesh = whaleInst.wrapper;
      organWhaleFeverMesh.visible = false;
      organWhaleFeverMesh.position.set(-14, 7.5, -10);
      zoneSocialRoot.add(organWhaleFeverMesh);
    }

    stageGroup.userData = {
      socialInteract: 'start_coral_organ_symphony',
      promptTitle: '중앙 무대: 산호 파이프 오르간 물방울 합주회 (친구들과 바로 시작!)',
      interactRadius: 5.2
    };
    zoneSocialRoot.add(stageGroup);
    socialInteractables.push(stageGroup);

    // 4) 서쪽 야외 광장: 『선장 테이블 — 아슬아슬 황금 복어 풍선 돌리기 (table_captain_puffer_bomb.glb)』
    const tableGroup = new THREE.Group();
    tableGroup.position.set(-11.2, 0, 2.5);
    const tblInst = instantiateGLB('table_captain_puffer_bomb', 1.45);
    if (tblInst) tableGroup.add(tblInst.wrapper);

    // 4인용 조개 스툴 의자 배치
    for (let s = 0; s < 4; s++) {
      const saAng = s * Math.PI * 0.5;
      const stool = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.36, 0.52, 18),
        new THREE.MeshStandardMaterial({ color: '#FFE5EC', roughness: 0.30 })
      );
      stool.position.set(Math.sin(saAng) * 2.25, 0.26, Math.cos(saAng) * 2.25);
      tableGroup.add(stool);
    }

    const pufInst = instantiateGLB('prop_golden_puffer_bomb', 1.18);
    if (pufInst) {
      captainPufferMesh = pufInst.wrapper;
      captainPufferMesh.position.set(0, 1.55, 0);
      tableGroup.add(captainPufferMesh);
    }

    tableGroup.userData = {
      socialInteract: 'start_puffer_pop_table',
      promptTitle: '선장 테이블: 아슬아슬 황금 복어 풍선 돌리기 (3~4인 서바이벌 카드게임)',
      interactRadius: 4.2
    };
    zoneSocialRoot.add(tableGroup);
    socialInteractables.push(tableGroup);

    // 5) 동쪽 선착장: 『심해 잠수함 전망 티하우스』 입구 파사드
    const teaFacade = new THREE.Group();
    teaFacade.position.set(12.2, 0, 2.0);
    const cafeInst = instantiateGLB('bldg_kawaii_cafe', 1.05);
    if (cafeInst) {
      cafeInst.wrapper.rotation.y = -Math.PI * 0.5;
      teaFacade.add(cafeInst.wrapper);
    }
    teaFacade.userData = {
      socialInteract: 'open_teahouse_room_selector',
      promptTitle: '심해 잠수함 전망 티하우스 입장 (공개 룸 / 비공개 룸 선택)',
      interactRadius: 4.8
    };
    zoneSocialRoot.add(teaFacade);
    socialInteractables.push(teaFacade);

    // 6) 개성 만점 바다 코디를 차려입은 AI 바다 여행자 5명 활보!
    const travelerNames = ['산호 여행자 민트', '심해 악사 루비', '해달 팬클럽 보리', '진주 수집가 아라', '꼬마 항해사 레오'];
    BOUTIQUE_MARINE_OUTFIT_SETS.forEach((setSpec, idx) => {
      const travAvatar = buildPetitPlanetStylizedAvatar({
        gender: idx % 2 === 0 ? 'female' : 'male',
        wearOxygenMask: false,
        oxygenMaskTier: 0,
        parts: {
          dress: setSpec.parts.dress,
          acc: setSpec.parts.acc,
          face_acc: setSpec.parts.face_acc,
          hand_prop: idx === 0 ? 'jellyfish_umbrella' : (idx === 4 ? 'baby_otter_plush' : 'none'),
          hair: idx % 2 === 0 ? 'star_twintail' : 'ponytail_ribbon',
          face: 'starry_lens',
          top: 'vest_shirt',
          bottom: 'denim_mini',
          socks: 'knee_stripe',
          shoes: setSpec.parts.shoes
        },
        dyes: { ...setSpec.dyes },
        customDyedCats: ['dress', 'acc', 'face_acc', 'shoes']
      }, 1.0, true);
      const startAng = (idx / 5) * Math.PI * 2;
      travAvatar.position.set(Math.cos(startAng) * 7.2, 0, Math.sin(startAng) * 7.2 + 2.0);
      travAvatar.userData = {
        ...travAvatar.userData,
        socialInteract: 'traveler_rps_or_greet',
        travelerName: travelerNames[idx],
        outfitName: setSpec.name,
        promptTitle: `${travelerNames[idx]}에게 인사 / 꽃게·바위·불가사리 승부!`,
        interactRadius: 2.6
      };
      zoneSocialRoot.add(travAvatar);
      socialInteractables.push(travAvatar);
      nightMarketTravelers.push({
        name: travelerNames[idx],
        outfitName: setSpec.name,
        mesh: travAvatar,
        orbitAngle: startAng,
        orbitRadius: 6.2 + (idx % 2) * 2.2,
        speed: (idx % 2 === 0 ? 1 : -1) * (0.20 + idx * 0.03)
      });
    });

    // 7) 남쪽 잠수 버스 귀환 정류장
    const returnStop = new THREE.Group();
    returnStop.position.set(0, 0, 19.5);
    const busBack = instantiateGLB('bus_submarine_chibi', 1.05);
    if (busBack) {
      busBack.wrapper.rotation.y = Math.PI * 0.15;
      returnStop.add(busBack.wrapper);
    }
    returnStop.userData = {
      socialInteract: 'open_submarine_bus_terminal',
      promptTitle: '노란 잠수 버스 탑승 (내 어항 마을 귀환 · 다른 구역 이동)',
      interactRadius: 4.5
    };
    zoneSocialRoot.add(returnStop);
    socialInteractables.push(returnStop);

    spawnInvitedCompanionFriends(zoneSocialRoot);
    worldGroup.add(zoneSocialRoot);
  }

  // ==================== STEP 6: 『심해 잠수함 전망 티하우스 (submarine_teahouse)』 실내 라운지 ====================
  function buildSubmarineTeahouseWorld() {
    if (zoneSocialRoot) {
      worldGroup.remove(zoneSocialRoot);
      disposeObject3DTree(zoneSocialRoot);
    }
    zoneSocialRoot = new THREE.Group();
    zoneSocialRoot.name = 'SubmarineObservationTeahouse';
    socialInteractables = [];
    teahouseOutsideSwimmers = [];
    servedDrinkMeshes = [];

    scene.background = new THREE.Color('#041628');
    scene.fog = new THREE.FogExp2('#071D34', 0.014);

    const warmAmb = new THREE.HemisphereLight('#FFF1D6', '#1D3557', 1.28);
    const barGlow = new THREE.PointLight('#FFB703', 2.8, 22);
    barGlow.position.set(0, 3.8, -5.0);
    const abyssBackLight = new THREE.PointLight('#00B4D8', 3.5, 36);
    abyssBackLight.position.set(0, 4.5, -15.5);
    zoneSocialRoot.add(warmAmb, barGlow, abyssBackLight);

    const brassMat = new THREE.MeshStandardMaterial({ color: '#E09F3E', roughness: 0.25, metalness: 0.68, emissive: '#9E6B1E', emissiveIntensity: 0.15 });
    const woodFloorMat = new THREE.MeshStandardMaterial({ color: '#5E3A24', roughness: 0.45, metalness: 0.08 });
    const cabinWallMat = new THREE.MeshStandardMaterial({ color: '#243B55', roughness: 0.42, metalness: 0.22 });

    // 1) 잠수함 원목 라운지 바닥 & 황동 테두리 (반경 13.5m)
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.8, 0.4, 48), woodFloorMat);
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    zoneSocialRoot.add(floor);

    const floorRim = new THREE.Mesh(new THREE.TorusGeometry(13.4, 0.16, 12, 48), brassMat);
    floorRim.rotation.x = Math.PI * 0.5;
    floorRim.position.y = 0.05;
    zoneSocialRoot.add(floorRim);

    const rugInst = instantiateGLB('furn_star_rug_patch', 2.4);
    if (rugInst) {
      rugInst.wrapper.position.set(0, 0.02, 1.2);
      zoneSocialRoot.add(rugInst.wrapper);
    }

    // 2) 북쪽 잠수함 대형 원형 전망 현창 3개 + 창밖 실시간 대왕고래·만타가오리·발광 해파리 유영!
    const backBulkhead = new THREE.Mesh(new THREE.BoxGeometry(22.0, 7.2, 0.45), cabinWallMat);
    backBulkhead.position.set(0, 3.6, -9.6);
    zoneSocialRoot.add(backBulkhead);

    const portholeGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#0077B6',
      emissive: '#00B4D8',
      emissiveIntensity: 0.42,
      roughness: 0.08,
      transparent: true,
      opacity: 0.45
    });
    for (const wx of [-6.2, 0.0, 6.2]) {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.22, 14, 36), brassMat);
      frame.position.set(wx, 3.65, -9.32);
      const pane = new THREE.Mesh(new THREE.CircleGeometry(2.15, 32), portholeGlassMat);
      pane.position.set(wx, 3.65, -9.34);
      zoneSocialRoot.add(frame, pane);
    }
    // 창밖 심해 공간 배경 어류 스폰 (현창 유리 바로 너머 z = -13 ~ -18)
    const whaleOut = instantiateGLB('fish_whale_chibi', 0.85);
    if (whaleOut) {
      whaleOut.wrapper.position.set(-14, 4.2, -15.5);
      zoneSocialRoot.add(whaleOut.wrapper);
      teahouseOutsideSwimmers.push({ mesh: whaleOut.wrapper, speedX: 1.45, spanX: 18, baseY: 4.1, baseZ: -15.5, phase: 0 });
    }
    for (let m = 0; m < 2; m++) {
      const mantaOut = instantiateGLB('fish_manta_vivid', 0.85);
      if (mantaOut) {
        mantaOut.wrapper.position.set(m * 9 - 6, 3.2 + m * 1.3, -13.2 - m * 1.4);
        zoneSocialRoot.add(mantaOut.wrapper);
        teahouseOutsideSwimmers.push({ mesh: mantaOut.wrapper, speedX: m === 0 ? -1.8 : 1.6, spanX: 15, baseY: 3.3 + m * 1.2, baseZ: -13.2 - m * 1.4, phase: m * 2.1 });
      }
    }

    // 3) 티하우스 바 카운터 & AI 티마스터 ‘코코’
    const barGroup = new THREE.Group();
    barGroup.position.set(0, 0, -5.8);
    const barDesk = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 1.12, 1.35),
      new THREE.MeshStandardMaterial({ color: '#7F4F24', roughness: 0.35 })
    );
    barDesk.position.y = 0.56;
    const barTop = new THREE.Mesh(
      new THREE.BoxGeometry(7.9, 0.14, 1.55),
      new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.22 })
    );
    barTop.position.y = 1.16;
    barGroup.add(barDesk, barTop);

    // 카운터 위 4종 3D 음료 샘플 진열
    SUBMARINE_TEAHOUSE_DRINKS.forEach((dr, idx) => {
      const dInst = instantiateGLB(dr.glbKey, 1.1);
      if (dInst) {
        dInst.wrapper.position.set(-2.4 + idx * 1.6, 1.24, 0);
        barGroup.add(dInst.wrapper);
      }
    });

    const cocoMaster = instantiateGLB('npc_coco_angler', 1.08) || instantiateGLB('npc_popo_otter', 1.05);
    if (cocoMaster) {
      cocoMaster.wrapper.position.set(0, 0, -1.25);
      barGroup.add(cocoMaster.wrapper);
    }
    barGroup.userData = {
      socialInteract: 'open_teahouse_order_modal',
      promptTitle: '티마스터 코코의 카운터 (3D 바다 음료 주문 · 친구들에게 한턱내기)',
      interactRadius: 4.0
    };
    zoneSocialRoot.add(barGroup);
    socialInteractables.push(barGroup);

    // 4) 라운지 원탁 티테이블 & 에그 스윙체어 좌석
    for (const tx of [-4.6, 4.6]) {
      const tGrp = new THREE.Group();
      tGrp.position.set(tx, 0, 0.8);
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 0.78, 24), woodFloorMat);
      tbl.position.y = 0.39;
      tGrp.add(tbl);
      const swing = instantiateGLB('furn_rattan_egg_swing', 0.92);
      if (swing) {
        swing.wrapper.position.set(tx > 0 ? 1.7 : -1.7, 0, 0);
        swing.wrapper.rotation.y = tx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        tGrp.add(swing.wrapper);
      }
      tGrp.userData = {
        socialInteract: 'open_teahouse_order_modal',
        promptTitle: '전망 티테이블에 앉아 음료 주문 & 담소 나누기',
        interactRadius: 2.8
      };
      zoneSocialRoot.add(tGrp);
      socialInteractables.push(tGrp);
    }

    // 5) 공개 룸(public)이면 AI 바다 여행자 합석, 비공개 룸(private)이면 초대한 친구들만 오붓하게 배치!
    const sa = ensureSocialAquariaState(state);
    if (sa.teahouseRoomMode === 'public') {
      const guestSpecs = [
        { name: '다이버 소피', x: -4.6, z: -0.6, set: BOUTIQUE_MARINE_OUTFIT_SETS[0] },
        { name: '항해사 노아', x: 4.6, z: -0.6, set: BOUTIQUE_MARINE_OUTFIT_SETS[1] }
      ];
      guestSpecs.forEach((gs, i) => {
        const av = buildPetitPlanetStylizedAvatar({
          gender: i === 0 ? 'female' : 'male',
          wearOxygenMask: false,
          oxygenMaskTier: 0,
          parts: { ...gs.set.parts, hair: i === 0 ? 'star_twintail' : 'ponytail_ribbon', face: 'starry_lens', top: 'vest_shirt', bottom: 'denim_mini', socks: 'knee_stripe' },
          dyes: { ...gs.set.dyes },
          customDyedCats: ['dress', 'acc', 'face_acc', 'shoes']
        }, 0.98, true);
        av.position.set(gs.x, 0, gs.z);
        av.userData = {
          ...av.userData,
          socialInteract: 'traveler_rps_or_greet',
          travelerName: gs.name,
          outfitName: gs.set.name,
          promptTitle: `${gs.name}와 티타임 인사 / 꽃게·바위·불가사리 승부`,
          interactRadius: 2.5
        };
        zoneSocialRoot.add(av);
        socialInteractables.push(av);
      });
    }

    const friendSeats = [
      { x: -2.2, y: 0, z: -2.6 },
      { x: 2.2, y: 0, z: -2.6 },
      { x: -3.2, y: 0, z: 1.6 },
      { x: 3.2, y: 0, z: 1.6 }
    ];
    spawnInvitedCompanionFriends(zoneSocialRoot, friendSeats);

    // 6) 남쪽 출구 (등불 야시장으로 나가기 / 어항 마을로 바로 귀환)
    const exitDoor = new THREE.Group();
    exitDoor.position.set(0, 0, 10.6);
    const doorInst = instantiateGLB('bldg_subdome_connector_door', 0.95);
    if (doorInst) exitDoor.add(doorInst.wrapper);
    exitDoor.userData = {
      socialInteract: 'exit_teahouse',
      promptTitle: '산호초 등불 야시장 광장으로 나가기',
      interactRadius: 3.2
    };
    zoneSocialRoot.add(exitDoor);
    socialInteractables.push(exitDoor);

    worldGroup.add(zoneSocialRoot);

    setTimeout(() => {
      if (getCurrentZone() === 'submarine_teahouse') {
        const roomLabel = sa.teahouseRoomMode === 'private' ? '우리끼리 비공개 룸' : '열린 바다 공개 룸';
        pushOverheadSpeechBubble(
          '티마스터 코코',
          `어서 오세요~! [${roomLabel}]입니다! 현창 밖 대왕고래를 보며 따끈한 바다 차 한 잔 어떠세요?`,
          () => new THREE.Vector3(0, 2.15, -6.8),
          5.5,
          '#FFD166'
        );
      }
    }, 350);
  }

  // ==================== 존 이동 헬퍼 ====================
  function enterGrandAquariumZone() {
    clearAllSpeechBubbles();
    setCurrentZone('grand_aquarium');
    player.pos.set(0, 0, 14.5);
    player.facingYaw = Math.PI;
    rebuildWorld();
    syncSocialHUDWidgets();
    showToast('아쿠아 생태 수족관 & 심해 유물 전시돔에 입장했어요!');
  }

  function enterCoralNightMarketZone() {
    clearAllSpeechBubbles();
    activeShowcaseVisit = null;
    setCurrentZone('coral_night_market');
    player.pos.set(0, 0, 14.2);
    player.facingYaw = Math.PI;
    rebuildWorld();
    syncSocialHUDWidgets();
    playAquariaSynthTone('fanfare');
    showToast('잠수 버스 도착! 심해 산호초 등불 야시장에 오신 것을 환영해요!');
  }

  function enterSubmarineTeahouseZone(roomMode = 'public') {
    const sa = ensureSocialAquariaState(state);
    sa.teahouseRoomMode = roomMode;
    saveState();
    clearAllSpeechBubbles();
    setCurrentZone('submarine_teahouse');
    player.pos.set(0, 0, 7.6);
    player.facingYaw = Math.PI;
    rebuildWorld();
    syncSocialHUDWidgets();
    showToast(`심해 잠수함 전망 티하우스 (${roomMode === 'private' ? '비공개 룸' : '공개 룸'}) 입장!`);
  }

  function returnToMyAquariumVillage(returnPos = null) {
    clearAllSpeechBubbles();
    stopCoralOrganSymphony(false);
    stopPufferPopTable();
    activeShowcaseVisit = null;
    setCurrentZone('planet');
    const rx = returnPos?.x ?? (VILLAGE_SUBMARINE_BUS_POS.x - 2.4);
    const rz = returnPos?.z ?? (VILLAGE_SUBMARINE_BUS_POS.z - 2.4);
    player.pos.set(rx, 0, rz);
    rebuildWorld();
    syncSocialHUDWidgets();
    showToast('내 아쿠아리아 어항 마을로 돌아왔어요!');
  }

  function visitShowcaseThemeAquarium(themeOrCode) {
    let spec = SHOWCASE_THEME_AQUARIUMS.find((s) => s.id === themeOrCode || s.code.toUpperCase() === String(themeOrCode).toUpperCase());
    if (!spec) {
      const cleanCode = String(themeOrCode || '').trim().toUpperCase();
      if (!cleanCode.startsWith('AQUA-') || cleanCode.length < 7) {
        showToast('해류 병편지 어항 코드는 AQUA-XXXX 형식으로 입력해 주세요!');
        return;
      }
      spec = {
        id: 'custom_code_visit',
        code: cleanCode,
        owner: `바다 이웃 (${cleanCode.slice(5, 9)})`,
        title: `${cleanCode} 해류 병편지 어항`,
        badge: '해류 병편지 초대 코드로 연결된 이웃 어항',
        iconKey: 'drift_bottle',
        fogHex: '#10375C',
        waterHex: '#72EFDD',
        groundTint: '#38A395',
        accentHex: '#80FFDB',
        likes: 1280,
        desc: '해류 병편지 코드를 따라 잠수 버스로 찾아온 특별한 이웃 어항이에요!'
      };
    }
    closeSocialModal();
    activeShowcaseVisit = spec;
    setCurrentZone('planet');
    player.pos.set(0, 0, 12.5);
    player.facingYaw = Math.PI;
    rebuildWorld();
    if (scene.fog) scene.fog.color.set(spec.fogHex);
    syncSocialHUDWidgets();
    playAquariaSynthTone('fanfare');
    showToast(`[${spec.title}] 방문 성공! 기념 사진을 찍으며 구경해 보세요!`);
  }

  // ==================== 범용 모달 컨테이너 마운트 ====================
  function ensureSocialDOMOverlays() {
    if (document.getElementById('aq-social-hud-dock')) return;

    // 1) 필드 소셜 퀵 액션 도크 (우산 돌리기 [T] · 날씨 전환 · 16감정표현 [G] · 보물소환 · 항해보너스)
    const hudDock = document.createElement('div');
    hudDock.id = 'aq-social-hud-dock';
    hudDock.className = 'aq-social-hud-dock ingame-hud-element';
    hudDock.innerHTML = `
      <button type="button" id="aq-btn-umbrella-spin" class="aq-quick-pill aq-pill-umbrella" title="발광 해파리 우산 빙글 돌리기 (단축키 T)">
        <span class="ico">${render3DUIIcon('umbrella', 24)}</span>
        <span class="lbl">우산 돌리기 <kbd>T</kbd></span>
      </button>
      <button type="button" id="aq-btn-emote-wheel" class="aq-quick-pill" title="16종 아쿠아 감정표현 & 꽃게·바위·불가사리 (단축키 G)">
        <span class="ico">${render3DUIIcon('crab_claw', 24)}</span>
        <span class="lbl">감정·승부 <kbd>G</kbd></span>
      </button>
      <button type="button" id="aq-btn-weather-cycle" class="aq-quick-pill" title="마린 스노우 / 거품비 날씨 전환">
        <span class="ico">${render3DUIIcon('pearl_dew', 22)}</span>
        <span class="lbl" id="aq-weather-lbl">맑은 해류</span>
      </button>
      <button type="button" id="aq-btn-treasure-gacha" class="aq-quick-pill aq-pill-gold" title="진주 조개 톡톡 & 황금 해마 마차 보물 소환">
        <span class="ico">${render3DUIIcon('seahorse_carriage', 24)}</span>
        <span class="lbl">보물 소환</span>
      </button>
      <button type="button" id="aq-btn-voyage-bonus" class="aq-quick-pill" title="7일 항해 출석부 · 세계수 보상 · 쿠폰 입력">
        <span class="ico">${render3DUIIcon('sora_horn', 24)}</span>
        <span class="lbl">항해 보너스</span>
      </button>
    `;
    document.body.appendChild(hudDock);

    // 2) 상단 구역 / 테마 어항 방문 배너 & 부티크 시착 플로팅 바
    const topBanner = document.createElement('div');
    topBanner.id = 'aq-zone-visit-banner';
    topBanner.className = 'aq-zone-visit-banner ingame-hud-element hidden';
    document.body.appendChild(topBanner);

    const tryOnBar = document.createElement('div');
    tryOnBar.id = 'aq-tryon-floating-bar';
    tryOnBar.className = 'aq-tryon-floating-bar ingame-hud-element hidden';
    document.body.appendChild(tryOnBar);

    // 3) 16칸 아쿠아 감정표현 & 꽃게·바위·불가사리 팝업 휠
    const emoteDrawer = document.createElement('div');
    emoteDrawer.id = 'aq-emote-wheel-panel';
    emoteDrawer.className = 'aq-emote-wheel-panel ingame-hud-element hidden';
    emoteDrawer.innerHTML = `
      <div class="aq-emote-head">
        <strong>${render3DUIIcon('crab_claw', 22)} <span>아쿠아 감정표현 & 꽃게·바위·불가사리 승부</span></strong>
        <button type="button" id="aq-emote-close" class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-emote-grid">
        ${AQUA_16_EMOTES.map((em) => `
          <button type="button" class="aq-emote-cell ${em.isRPS ? 'is-rps' : ''}" data-aq-emote="${em.id}">
            <span class="ico">${render3DUIIcon(em.iconKey, 28)}</span>
            <span class="nm">${em.name}</span>
          </button>
        `).join('')}
      </div>
    `;
    document.body.appendChild(emoteDrawer);

    // 4) 잠수함 전망 티하우스 & 야시장 하단 실시간 자유 채팅 입력 바
    const chatBar = document.createElement('div');
    chatBar.id = 'aq-teahouse-chat-bar';
    chatBar.className = 'aq-teahouse-chat-bar ingame-hud-element hidden';
    chatBar.innerHTML = `
      <div class="aq-chat-props">
        <button type="button" class="aq-toy-chip" data-aq-toy="pearl_ocarina" title="3D 진주 소라 오카리나 불기">${render3DUIIcon('ocarina', 22)} <span>오카리나</span></button>
        <button type="button" class="aq-toy-chip" data-aq-toy="clam_tambourine" title="물방울 조개 탬버린 흔들기">${render3DUIIcon('tambourine', 22)} <span>탬버린</span></button>
        <button type="button" class="aq-toy-chip" data-aq-toy="baby_otter_plush" title="3D 아기 해달 봉제인형 안기">${render3DUIIcon('otter_plush', 22)} <span>해달인형</span></button>
        <button type="button" class="aq-toy-chip" id="aq-chat-treat-btn">${render3DUIIcon('drink_matcha', 22)} <span>한턱내기</span></button>
      </div>
      <form id="aq-chat-form" class="aq-chat-form">
        <input type="text" id="aq-chat-input" maxlength="60" placeholder="티마스터 코코와 친구들에게 말을 걸어보세요! (예: 오늘의 차 추천, 날씨, 고래)" autocomplete="off" />
        <button type="submit" class="aq-chat-send">말풍선 띄우기</button>
      </form>
    `;
    document.body.appendChild(chatBar);

    // 5) 미니게임 1: 산호 파이프 오르간 물방울 합주회 HUD
    const organHUD = document.createElement('div');
    organHUD.id = 'aq-organ-minigame-hud';
    organHUD.className = 'aq-organ-minigame-hud hidden';
    organHUD.innerHTML = `
      <div class="aq-mg-topbar">
        <div class="title">${render3DUIIcon('pipe_organ', 26)} <strong>산호 파이프 오르간 물방울 합주회</strong></div>
        <div class="stats">
          <span id="aq-organ-score">점수 0</span>
          <span id="aq-organ-combo">COMBO 0</span>
          <span id="aq-organ-judge" class="judge">READY!</span>
        </div>
        <button type="button" id="aq-organ-exit" class="aq-x-btn">무대 내려가기</button>
      </div>
      <div class="aq-organ-track-wrap" id="aq-organ-track-wrap">
        <div class="aq-organ-hitline"></div>
        <div id="aq-organ-notes-dom" class="aq-organ-notes-dom"></div>
      </div>
      <div class="aq-organ-pedals-row">
        ${CORAL_ORGAN_PEDALS.map((p) => `
          <button type="button" class="aq-clam-pedal-btn" data-organ-lane="${p.idx}" style="--pedal-col:${p.hex}">
            <span class="ico">${render3DUIIcon('shell', 28)}</span>
            <strong>${p.noteName}</strong>
            <small>${p.keyLabel}</small>
          </button>
        `).join('')}
      </div>
    `;
    document.body.appendChild(organHUD);

    // 6) 미니게임 2: 선장 테이블 아슬아슬 황금 복어 풍선 돌리기 HUD
    const pufferHUD = document.createElement('div');
    pufferHUD.id = 'aq-puffer-minigame-hud';
    pufferHUD.className = 'aq-puffer-minigame-hud hidden';
    document.body.appendChild(pufferHUD);

    // 7) 10초 3D 수중 런웨이 PV 배너
    const pvOverlay = document.createElement('div');
    pvOverlay.id = 'aq-runway-pv-overlay';
    pvOverlay.className = 'aq-runway-pv-overlay hidden';
    document.body.appendChild(pvOverlay);

    // 8) 메인 멀티 모달 (수족관 기증 · 부티크 · 보물 소환 · 소라톡 · 잠수 버스 · 항해 보너스 · 병편지 코드)
    const modalWrap = document.createElement('div');
    modalWrap.id = 'aq-social-modal-backdrop';
    modalWrap.className = 'aq-social-modal-backdrop hidden';
    modalWrap.innerHTML = `<div id="aq-social-modal-card" class="aq-social-modal-card"></div>`;
    document.body.appendChild(modalWrap);

    // 이벤트 연결
    document.getElementById('aq-btn-umbrella-spin')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      triggerJellyfishUmbrellaSpin();
    });
    document.getElementById('aq-btn-emote-wheel')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      toggleEmoteWheelPanel();
    });
    document.getElementById('aq-btn-weather-cycle')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      cycleMarineWeather();
    });
    document.getElementById('aq-btn-treasure-gacha')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      openTreasureSummonModal('clam');
    });
    document.getElementById('aq-btn-voyage-bonus')?.addEventListener('click', (e) => {
      trigger3DButtonJellyPop(e.currentTarget);
      openVoyageBonusModal('attendance');
    });

    document.getElementById('aq-emote-close')?.addEventListener('click', () => {
      document.getElementById('aq-emote-wheel-panel')?.classList.add('hidden');
    });
    emoteDrawer.querySelectorAll('[data-aq-emote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const emId = btn.dataset.aqEmote;
        document.getElementById('aq-emote-wheel-panel')?.classList.add('hidden');
        performAquaEmoteOrRPS(emId);
      });
    });

    chatBar.querySelectorAll('[data-aq-toy]').forEach((btn) => {
      btn.addEventListener('click', () => triggerHandheldToyAction(btn.dataset.aqToy));
    });
    document.getElementById('aq-chat-treat-btn')?.addEventListener('click', () => openTeahouseOrderModal());
    document.getElementById('aq-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('aq-chat-input');
      if (!inp) return;
      const msg = inp.value.trim();
      if (!msg) return;
      inp.value = '';
      handlePlayerFreeChatMessage(msg);
    });

    document.getElementById('aq-organ-exit')?.addEventListener('click', () => stopCoralOrganSymphony(false));
    organHUD.querySelectorAll('[data-organ-lane]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handleOrganPedalInput(Number(btn.dataset.organLane));
      });
    });

    modalWrap.addEventListener('click', (e) => {
      if (e.target === modalWrap) closeSocialModal();
    });

    // 키보드 단축키: [T] 우산 빙글 돌리기, [G] 감정표현 휠, 오르간 미니게임 중 [A/S/D/F] 또는 화살표!
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (organGame.active) {
        const k = e.key.toLowerCase();
        if (k === 'a' || e.key === 'ArrowLeft') { e.preventDefault(); handleOrganPedalInput(0); return; }
        if (k === 's' || e.key === 'ArrowDown') { e.preventDefault(); handleOrganPedalInput(1); return; }
        if (k === 'd' || e.key === 'ArrowUp') { e.preventDefault(); handleOrganPedalInput(2); return; }
        if (k === 'f' || e.key === 'ArrowRight') { e.preventDefault(); handleOrganPedalInput(3); return; }
      }

      if (e.key.toLowerCase() === 't' && !e.repeat) {
        triggerJellyfishUmbrellaSpin();
      } else if (e.key.toLowerCase() === 'g' && !e.repeat) {
        toggleEmoteWheelPanel();
      }
    });

    bakeAllGLBUIIcons(false);
    syncSocialHUDWidgets();
  }

  function closeSocialModal() {
    document.getElementById('aq-social-modal-backdrop')?.classList.add('hidden');
  }

  function openSocialModalHTML(innerHtml) {
    ensureSocialDOMOverlays();
    const wrap = document.getElementById('aq-social-modal-backdrop');
    const card = document.getElementById('aq-social-modal-card');
    if (!wrap || !card) return null;
    card.innerHTML = innerHtml;
    wrap.classList.remove('hidden');
    bakeAllGLBUIIcons(false);
    card.querySelector('[data-aq-modal-close]')?.addEventListener('click', closeSocialModal);
    return card;
  }

  function toggleEmoteWheelPanel() {
    const el = document.getElementById('aq-emote-wheel-panel');
    if (!el) return;
    el.classList.toggle('hidden');
  }

  function syncSocialHUDWidgets() {
    const sa = ensureSocialAquariaState(state);
    const zone = getCurrentZone();

    const wLbl = document.getElementById('aq-weather-lbl');
    if (wLbl) {
      wLbl.textContent = sa.marineWeather === 'marine_snow'
        ? '마린 스노우'
        : (sa.marineWeather === 'bubble_rain' ? '무지개 거품비' : '맑은 해류');
    }

    // 잠수함 티하우스 & 등불 야시장에서는 하단 실시간 채팅 & 악기 바 활성화!
    const chatBar = document.getElementById('aq-teahouse-chat-bar');
    if (chatBar) {
      const showChat = (zone === 'submarine_teahouse' || zone === 'coral_night_market') && !organGame.active && !pufferGame.active && !runwayPV.active;
      chatBar.classList.toggle('hidden', !showChat);
    }

    // 상단 존/방문 배너
    const banner = document.getElementById('aq-zone-visit-banner');
    if (banner) {
      if (zone === 'grand_aquarium') {
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <span>${render3DUIIcon('aquarium', 22)} <strong>아쿠아 생태 수족관</strong> (기증 ${sa.donatedExhibits.length}/${AQUA_GRAND_AQUARIUM_EXHIBITS.length} · 스탬프 ${sa.aquaStamps}개)</span>
          <button type="button" id="aq-bn-donate" class="aq-bn-btn">기증·부티크</button>
          <button type="button" id="aq-bn-home" class="aq-bn-btn ghost">마을로 나가기</button>
        `;
        banner.querySelector('#aq-bn-donate')?.addEventListener('click', () => openGrandAquariumModal('donate'));
        banner.querySelector('#aq-bn-home')?.addEventListener('click', () => returnToMyAquariumVillage({ x: AQUA_GRAND_AQUARIUM_POS.x, z: AQUA_GRAND_AQUARIUM_POS.z + 7.5 }));
      } else if (zone === 'coral_night_market') {
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <span>${render3DUIIcon('pipe_organ', 22)} <strong>심해 산호초 등불 야시장</strong> (동행 친구 ${sa.invitedFriends.length}명)</span>
          <button type="button" id="aq-bn-soratalk" class="aq-bn-btn">소라톡 친구부르기</button>
          <button type="button" id="aq-bn-teahouse" class="aq-bn-btn">잠수함 티하우스</button>
          <button type="button" id="aq-bn-home" class="aq-bn-btn ghost">내 어항 귀환</button>
        `;
        banner.querySelector('#aq-bn-soratalk')?.addEventListener('click', () => openSoraTalkModal());
        banner.querySelector('#aq-bn-teahouse')?.addEventListener('click', () => openTeahouseRoomSelectorModal());
        banner.querySelector('#aq-bn-home')?.addEventListener('click', () => returnToMyAquariumVillage());
      } else if (zone === 'submarine_teahouse') {
        const rmTxt = sa.teahouseRoomMode === 'private' ? '우리끼리 비공개 룸' : '열린 바다 공개 룸';
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <span>${render3DUIIcon('drink_teapot', 22)} <strong>잠수함 전망 티하우스</strong> · ${rmTxt}</span>
          <button type="button" id="aq-bn-order" class="aq-bn-btn">음료 한턱내기</button>
          <button type="button" id="aq-bn-soratalk" class="aq-bn-btn">소라톡 초대</button>
          <button type="button" id="aq-bn-market" class="aq-bn-btn ghost">야시장 광장</button>
        `;
        banner.querySelector('#aq-bn-order')?.addEventListener('click', () => openTeahouseOrderModal());
        banner.querySelector('#aq-bn-soratalk')?.addEventListener('click', () => openSoraTalkModal());
        banner.querySelector('#aq-bn-market')?.addEventListener('click', () => enterCoralNightMarketZone());
      } else if (activeShowcaseVisit && zone === 'planet') {
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <span>${render3DUIIcon(activeShowcaseVisit.iconKey || 'drift_bottle', 22)} <strong>${activeShowcaseVisit.title}</strong> (${activeShowcaseVisit.owner})</span>
          <button type="button" id="aq-bn-snap" class="aq-bn-btn">기념 사진 촬영</button>
          <button type="button" id="aq-bn-home" class="aq-bn-btn ghost">내 어항으로 귀환</button>
        `;
        banner.querySelector('#aq-bn-snap')?.addEventListener('click', () => openCommemorativeCamera?.());
        banner.querySelector('#aq-bn-home')?.addEventListener('click', () => returnToMyAquariumVillage());
      } else {
        banner.classList.add('hidden');
      }
    }
  }

  // ==================== STEP 1: 수족관 기증 & 기념품 부티크 3D 시착 모달 ====================
  function applyOutfitSetToPlayer(setSpec, isTemporaryTryOn = false) {
    if (!state.avatar) return;
    if (isTemporaryTryOn && !tryOnBackupAvatar) {
      tryOnBackupAvatar = JSON.parse(JSON.stringify({
        parts: state.avatar.parts,
        dyes: state.avatar.dyes,
        customDyedCats: state.avatar.customDyedCats || []
      }));
    }
    Object.assign(state.avatar.parts, setSpec.parts);
    for (const [cat, cols] of Object.entries(setSpec.dyes || {})) {
      state.avatar.dyes[cat] = [...cols];
      if (!Array.isArray(state.avatar.customDyedCats)) state.avatar.customDyedCats = [];
      if (!state.avatar.customDyedCats.includes(cat)) state.avatar.customDyedCats.push(cat);
    }
    refreshAvatarVisuals?.();
    triggerPlayerAction?.('hand_wave', 1.15);
    spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), setSpec.auraHex || '#80FFDB', 24);
  }

  function restoreTryOnBackup() {
    if (!tryOnBackupAvatar || !state.avatar) return;
    state.avatar.parts = tryOnBackupAvatar.parts;
    state.avatar.dyes = tryOnBackupAvatar.dyes;
    state.avatar.customDyedCats = tryOnBackupAvatar.customDyedCats;
    tryOnBackupAvatar = null;
    tryOnActiveSetId = null;
    refreshAvatarVisuals?.();
    document.getElementById('aq-tryon-floating-bar')?.classList.add('hidden');
    showToast('원래 입고 있던 코디로 되돌렸어요.');
  }

  function startLiveCharacterTryOn(setId) {
    const setSpec = BOUTIQUE_MARINE_OUTFIT_SETS.find((s) => s.id === setId);
    if (!setSpec) return;
    closeSocialModal();
    tryOnActiveSetId = setId;
    applyOutfitSetToPlayer(setSpec, true);

    const sa = ensureSocialAquariaState(state);
    const owned = sa.ownedMarineSets.includes(setId);
    const bar = document.getElementById('aq-tryon-floating-bar');
    if (bar) {
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <div class="info">
          ${render3DUIIcon(setSpec.iconKey, 28)}
          <div>
            <strong>[실시간 3D 시착 중] ${setSpec.name}</strong>
            <small>걸어 다니거나 회전하며 풀세트 진주 물방울 오라를 직접 확인해 보세요!</small>
          </div>
        </div>
        <div class="btns">
          ${owned
            ? `<button type="button" id="aq-tryon-keep" class="aq-primary-btn">그대로 착용 확정</button>`
            : `<button type="button" id="aq-tryon-buy-stamp" class="aq-primary-btn">스탬프 ${setSpec.stampCost}개 교환</button>
               <button type="button" id="aq-tryon-buy-coin" class="aq-primary-btn gold">${setSpec.coinCost} 코인 구매</button>`}
          <button type="button" id="aq-tryon-revert" class="aq-ghost-btn">원래 옷으로</button>
        </div>
      `;
      bar.querySelector('#aq-tryon-keep')?.addEventListener('click', () => {
        tryOnBackupAvatar = null;
        tryOnActiveSetId = null;
        bar.classList.add('hidden');
        saveState();
        showToast(`[${setSpec.name}] 풀세트 코디 착용 완료!`);
      });
      bar.querySelector('#aq-tryon-buy-stamp')?.addEventListener('click', () => purchaseBoutiqueSet(setSpec.id, 'stamp'));
      bar.querySelector('#aq-tryon-buy-coin')?.addEventListener('click', () => purchaseBoutiqueSet(setSpec.id, 'coin'));
      bar.querySelector('#aq-tryon-revert')?.addEventListener('click', restoreTryOnBackup);
    }
  }

  function purchaseBoutiqueSet(setId, currency = 'stamp') {
    const sa = ensureSocialAquariaState(state);
    const setSpec = BOUTIQUE_MARINE_OUTFIT_SETS.find((s) => s.id === setId);
    if (!setSpec) return;

    if (!sa.ownedMarineSets.includes(setId)) {
      if (currency === 'stamp') {
        if (!state.devMode && sa.aquaStamps < setSpec.stampCost) {
          showToast(`아쿠아 스탬프가 부족해요! (보유 ${sa.aquaStamps}/${setSpec.stampCost} · 수족관에 물고기/꽃/화석을 기증해 보세요)`);
          return;
        }
        if (!state.devMode) sa.aquaStamps -= setSpec.stampCost;
      } else if (currency === 'coin') {
        if (!state.devMode && (state.coins || 0) < setSpec.coinCost) {
          showToast(`진주 코인이 부족해요! (보유 ${state.coins || 0}/${setSpec.coinCost} G)`);
          return;
        }
        if (!state.devMode) state.coins -= setSpec.coinCost;
      } else if (currency === 'silk') {
        if (!state.devMode && sa.seaSilk < setSpec.silkCost) {
          showToast(`바다 비단실이 부족해요! (보유 ${sa.seaSilk}/${setSpec.silkCost})`);
          return;
        }
        if (!state.devMode) sa.seaSilk -= setSpec.silkCost;
      } else if (currency === 'crystal') {
        if (!state.devMode && sa.coralCrystals < setSpec.crystalCost) {
          showToast(`산호 결정이 부족해요! (보유 ${sa.coralCrystals}/${setSpec.crystalCost})`);
          return;
        }
        if (!state.devMode) sa.coralCrystals -= setSpec.crystalCost;
      }
      sa.ownedMarineSets.push(setId);
    }

    tryOnBackupAvatar = null;
    tryOnActiveSetId = null;
    document.getElementById('aq-tryon-floating-bar')?.classList.add('hidden');
    applyOutfitSetToPlayer(setSpec, false);
    playAquariaSynthTone('fanfare');
    saveState();
    updateHUD?.();
    syncSocialHUDWidgets();
    showToast(`[${setSpec.name}] 소장 & 착용 완료! 영롱한 아쿠아 풀세트 오라가 반짝여요!`);
  }

  function openGrandAquariumModal(tab = 'donate', highlightSetId = null) {
    const sa = ensureSocialAquariaState(state);
    const inv = state.inventory || {};
    const activeSetMsg = detectEquippedMarineSet(state.avatar?.parts);

    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('aquarium', 28)} <div><h3>아쿠아 생태 수족관 & 기념품 부티크</h3><small>기증 완료 ${sa.donatedExhibits.length}/${AQUA_GRAND_AQUARIUM_EXHIBITS.length}종 · 보유 스탬프 ${sa.aquaStamps}개 · 코인 ${state.coins || 0}G</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-tab-row">
        <button type="button" class="aq-tab-btn ${tab === 'donate' ? 'active' : ''}" data-aq-tab="donate">${render3DUIIcon('fish', 20)} <span>수족관 생태·유물 기증</span></button>
        <button type="button" class="aq-tab-btn ${tab === 'boutique' ? 'active' : ''}" data-aq-tab="boutique">${render3DUIIcon('mannequin', 20)} <span>기념품 부티크 3D 시착</span></button>
        <button type="button" class="aq-tab-btn" data-aq-open-wardrobe="1">${render3DUIIcon('wardrobe', 20)} <span>파츠별 자유 믹스매치 옷장</span></button>
      </div>
      <div class="aq-modal-body">
        ${tab === 'donate' ? `
          <div class="aq-tip-banner">
            ${render3DUIIcon('whale', 24)}
            <span>심해 사냥터에서 잡은 물고기, 서쪽 온실 교배 산호꽃, 고대 화석을 기증하면 <strong>원통 크리스탈 수조 속에서 3D 물고기가 즉시 살아 헤엄치고</strong> <strong>아쿠아 스탬프</strong>와 <strong>진주 이슬</strong>을 받아요!</span>
          </div>
          <div class="aq-card-grid">
            ${AQUA_GRAND_AQUARIUM_EXHIBITS.map((ex) => {
              const isDonated = sa.donatedExhibits.includes(ex.id);
              const haveCnt = inv[ex.id] || 0;
              const canDonate = !isDonated && (haveCnt > 0 || state.devMode);
              const catLabel = ex.category === 'fish' ? '원통 수조 어류' : (ex.category === 'coral_flower' ? '교배 산호꽃' : '심해 고대 유물');
              return `
                <div class="aq-item-card ${isDonated ? 'is-owned' : ''}">
                  <div class="top">
                    <span class="thumb">${render3DUIIcon(ex.iconKey, 38)}</span>
                    <div class="meta">
                      <span class="cat-pill">${catLabel}</span>
                      <strong>${ex.name}</strong>
                      <small>보상: 스탬프 +${ex.rewardStamps} · 이슬 +${ex.rewardDew} · +${ex.rewardCoins}G</small>
                    </div>
                  </div>
                  <p class="desc">${ex.desc}</p>
                  <div class="foot">
                    <span class="stock">가방 보유: ${haveCnt}개</span>
                    ${isDonated
                      ? `<span class="done-badge">수조 전시 중</span>`
                      : `<button type="button" class="aq-primary-btn" data-donate-ex="${ex.id}" ${canDonate ? '' : 'disabled'}>기증하기</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="aq-tip-banner">
            ${render3DUIIcon('mannequin', 24)}
            <span>구매 전 <strong>[실시간 3D 입어보기]</strong>로 내 캐릭터에 직접 입혀 걸어보고, 풀세트 완성 시 발동하는 <strong>진주 물방울 & 발광 플랑크톤 오라</strong>를 감상하세요! ${activeSetMsg ? `(현재 발동 오라: <strong>${activeSetMsg.name}</strong>)` : ''}</span>
          </div>
          <div class="aq-card-grid">
            ${BOUTIQUE_MARINE_OUTFIT_SETS.map((st) => {
              const owned = sa.ownedMarineSets.includes(st.id);
              const hi = highlightSetId === st.id ? 'highlight-ring' : '';
              return `
                <div class="aq-item-card ${owned ? 'is-owned' : ''} ${hi}">
                  <div class="top">
                    <span class="thumb">${render3DUIIcon(st.iconKey, 40)}</span>
                    <div class="meta">
                      <span class="cat-pill">오리지널 해양 풀세트</span>
                      <strong>${st.name}</strong>
                      <small>${st.badge}</small>
                    </div>
                  </div>
                  <div class="foot wrap-btns">
                    <button type="button" class="aq-ghost-btn" data-tryon-set="${st.id}">3D 입어보기</button>
                    <button type="button" class="aq-ghost-btn" data-pv-set="${st.id}">수중 런웨이 PV</button>
                    ${owned
                      ? `<button type="button" class="aq-primary-btn" data-equip-owned-set="${st.id}">풀세트 바로 착용</button>`
                      : `<button type="button" class="aq-primary-btn" data-buy-set-stamp="${st.id}">스탬프 ${st.stampCost}개</button>
                         <button type="button" class="aq-primary-btn gold" data-buy-set-coin="${st.id}">${st.coinCost} G</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    const card = openSocialModalHTML(html);
    if (!card) return;

    card.querySelectorAll('[data-aq-tab]').forEach((b) => {
      b.addEventListener('click', () => openGrandAquariumModal(b.dataset.aqTab));
    });
    card.querySelector('[data-aq-open-wardrobe]')?.addEventListener('click', () => {
      closeSocialModal();
      openWardrobeModal?.();
    });

    card.querySelectorAll('[data-donate-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.donateEx;
        const spec = AQUA_GRAND_AQUARIUM_EXHIBITS.find((x) => x.id === exId);
        if (!spec || sa.donatedExhibits.includes(exId)) return;
        if (!state.devMode && (state.inventory[exId] || 0) <= 0) return;
        if (!state.devMode) state.inventory[exId]--;
        sa.donatedExhibits.push(exId);
        sa.aquaStamps += spec.rewardStamps;
        sa.pearlDew += spec.rewardDew;
        state.coins = (state.coins || 0) + spec.rewardCoins;
        playAquariaSynthTone('fanfare');
        saveState();
        updateHUD?.();
        if (getCurrentZone() === 'grand_aquarium') {
          buildGrandAquariumInteriorWorld();
        }
        syncSocialHUDWidgets();
        showToast(`[${spec.name}] 수족관 기증 완료! 이제 크리스탈 수조 안에서 실제로 살아 움직여요! (스탬프 +${spec.rewardStamps})`);
        openGrandAquariumModal('donate');
      });
    });

    card.querySelectorAll('[data-tryon-set]').forEach((btn) => {
      btn.addEventListener('click', () => startLiveCharacterTryOn(btn.dataset.tryonSet));
    });
    card.querySelectorAll('[data-pv-set]').forEach((btn) => {
      btn.addEventListener('click', () => startUnderwaterRunwayPV(btn.dataset.pvSet));
    });
    card.querySelectorAll('[data-equip-owned-set]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = BOUTIQUE_MARINE_OUTFIT_SETS.find((s) => s.id === btn.dataset.equipOwnedSet);
        if (st) {
          applyOutfitSetToPlayer(st, false);
          saveState();
          closeSocialModal();
          showToast(`[${st.name}] 착용 완료!`);
        }
      });
    });
    card.querySelectorAll('[data-buy-set-stamp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        purchaseBoutiqueSet(btn.dataset.buySetStamp, 'stamp');
        openGrandAquariumModal('boutique', btn.dataset.buySetStamp);
      });
    });
    card.querySelectorAll('[data-buy-set-coin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        purchaseBoutiqueSet(btn.dataset.buySetCoin, 'coin');
        openGrandAquariumModal('boutique', btn.dataset.buySetCoin);
      });
    });
  }

  // ==================== STEP 2: 10초 실시간 『3D 수중 산호 런웨이 PV』 시네마틱 ====================
  function startUnderwaterRunwayPV(setId = 'set_jellyfish_cape') {
    const setSpec = BOUTIQUE_MARINE_OUTFIT_SETS.find((s) => s.id === setId) || BOUTIQUE_MARINE_OUTFIT_SETS[0];
    closeSocialModal();

    if (runwayPV.active) stopUnderwaterRunwayPV();
    runwayPV.active = true;
    runwayPV.elapsed = 0;
    runwayPV.setSpec = setSpec;
    runwayPV.savedAvatarParts = JSON.parse(JSON.stringify(state.avatar?.parts || {}));
    runwayPV.savedAvatarDyes = JSON.parse(JSON.stringify(state.avatar?.dyes || {}));

    applyOutfitSetToPlayer(setSpec, false);

    // 플레이어 발밑에 임시 산호 런웨이 스포트라이트 단상 생성
    const stage = new THREE.Group();
    stage.position.copy(player.pos);
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 2.15, 0.22, 36),
      new THREE.MeshStandardMaterial({ color: '#FFFDF8', emissive: setSpec.auraHex, emissiveIntensity: 0.28, roughness: 0.18 })
    );
    podium.position.y = 0.08;
    stage.add(podium);
    scene.add(stage);
    runwayPV.stageGroup = stage;

    const pvEl = document.getElementById('aq-runway-pv-overlay');
    if (pvEl) {
      pvEl.classList.remove('hidden');
      pvEl.innerHTML = `
        <div class="pv-badge">${render3DUIIcon(setSpec.iconKey, 28)} <div><strong>AQUARIA 3D 수중 산호 런웨이 PV</strong><span>${setSpec.name} — ${setSpec.badge}</span></div></div>
        <button type="button" id="aq-pv-skip-btn" class="aq-x-btn">런웨이 종료</button>
      `;
      pvEl.querySelector('#aq-pv-skip-btn')?.addEventListener('click', stopUnderwaterRunwayPV);
    }
    playAquariaSynthTone('fanfare');
  }

  function stopUnderwaterRunwayPV() {
    if (!runwayPV.active) return;
    runwayPV.active = false;
    if (runwayPV.stageGroup) {
      scene.remove(runwayPV.stageGroup);
      disposeObject3DTree(runwayPV.stageGroup);
      runwayPV.stageGroup = null;
    }
    const sa = ensureSocialAquariaState(state);
    if (runwayPV.setSpec && !sa.ownedMarineSets.includes(runwayPV.setSpec.id) && runwayPV.savedAvatarParts && state.avatar) {
      state.avatar.parts = runwayPV.savedAvatarParts;
      state.avatar.dyes = runwayPV.savedAvatarDyes;
      refreshAvatarVisuals?.();
    }
    document.getElementById('aq-runway-pv-overlay')?.classList.add('hidden');
  }

  // ==================== STEP 2: 2종 오리지널 해양 보물 소환 (진주 조개 톡톡 & 황금 해마 마차) ====================
  function startNewClamPopRound(useFree = false) {
    const sa = ensureSocialAquariaState(state);
    const todayStr = new Date().toISOString().slice(0, 10);
    if (useFree) {
      sa.freeClamDate = todayStr;
    } else if (!state.devMode) {
      if (sa.soraHorns >= 1) {
        sa.soraHorns -= 1;
      } else if (sa.pearlDew >= 80) {
        sa.pearlDew -= 80;
      } else {
        showToast('소라 나팔(1개) 또는 진주 이슬(80개)이 필요해요! [항해 보너스]에서 출석/쿠폰 보상을 받아보세요!');
        return false;
      }
    }

    clamRoundSlots = [];
    for (let i = 0; i < 10; i++) {
      const roll = Math.random();
      let silk = 6;
      let tier = 'normal';
      if (roll < 0.09) { silk = 100; tier = 'jackpot'; }
      else if (roll < 0.38) { silk = 12; tier = 'rare'; }
      clamRoundSlots.push({ idx: i, opened: false, silk, tier });
    }
    saveState();
    return true;
  }

  function runSeahorseCarriageSummon(count = 1) {
    const sa = ensureSocialAquariaState(state);
    const hornCost = count;
    const dewCost = count * 90;
    if (!state.devMode) {
      if (sa.soraHorns >= hornCost) {
        sa.soraHorns -= hornCost;
      } else if (sa.pearlDew >= dewCost) {
        sa.pearlDew -= dewCost;
      } else {
        showToast(`소라 나팔 ${hornCost}개 또는 진주 이슬 ${dewCost}개가 필요해요! [항해 보너스] 쿠폰을 확인해 보세요!`);
        return [];
      }
    }

    const pool = [
      ...BOUTIQUE_MARINE_OUTFIT_SETS.map((s) => ({ kind: 'set', id: s.id, name: s.name, iconKey: s.iconKey, rarity: 'SSR 해양 풀세트' })),
      ...BOUTIQUE_SINGLE_ITEMS.map((it) => ({ kind: 'single', id: it.id, cat: it.cat, partId: it.partId, name: it.name, iconKey: it.iconKey, rarity: 'SR 해양 소품' }))
    ];

    const results = [];
    for (let i = 0; i < count; i++) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      let isDuplicate = false;
      if (pick.kind === 'set') {
        if (sa.ownedMarineSets.includes(pick.id)) {
          isDuplicate = true;
          sa.coralCrystals += 2;
        } else {
          sa.ownedMarineSets.push(pick.id);
        }
      } else {
        if (sa.ownedSingleItems.includes(pick.id)) {
          isDuplicate = true;
          sa.coralCrystals += 1;
        } else {
          sa.ownedSingleItems.push(pick.id);
        }
      }
      results.push({ ...pick, isDuplicate, convertedCrystal: isDuplicate ? (pick.kind === 'set' ? 2 : 1) : 0 });
    }
    playAquariaSynthTone('fanfare');
    saveState();
    return results;
  }

  function openTreasureSummonModal(tab = 'clam', lastCarriageResults = null) {
    const sa = ensureSocialAquariaState(state);
    const todayStr = new Date().toISOString().slice(0, 10);
    const hasFreeClam = sa.freeClamDate !== todayStr;

    if (tab === 'clam' && clamRoundSlots.length === 0 && hasFreeClam) {
      startNewClamPopRound(true);
    }

    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('seahorse_carriage', 28)} <div><h3>아쿠아 해양 보물 소환 & 비단실 공방</h3><small>소라 나팔 ${sa.soraHorns}개 · 진주 이슬 ${sa.pearlDew} · 바다 비단실 ${sa.seaSilk} · 산호 결정 ${sa.coralCrystals}</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-tab-row">
        <button type="button" class="aq-tab-btn ${tab === 'clam' ? 'active' : ''}" data-gacha-tab="clam">${render3DUIIcon('shell', 20)} <span>진주 조개 톡톡 열기</span></button>
        <button type="button" class="aq-tab-btn ${tab === 'carriage' ? 'active' : ''}" data-gacha-tab="carriage">${render3DUIIcon('seahorse_carriage', 20)} <span>황금 해마 마차 소환</span></button>
        <button type="button" class="aq-tab-btn ${tab === 'exchange' ? 'active' : ''}" data-gacha-tab="exchange">${render3DUIIcon('coral_crystal', 20)} <span>비단실·산호결정 확정 교환</span></button>
      </div>
      <div class="aq-modal-body">
        ${tab === 'clam' ? `
          <div class="aq-tip-banner">
            ${render3DUIIcon('sea_silk', 24)}
            <span>화면에 떠오른 <strong>10개의 영롱한 자개 진주조개</strong>를 톡톡 터치해 열어보세요! 조개마다 <strong>바다 비단실(+6, +12, 황금진주 대박 +100!)</strong>이 쏟아져 원하는 의상을 직접 제작할 수 있어요!</span>
            <button type="button" class="aq-ghost-btn" data-run-pv="set_jellyfish_cape">3D 수중 런웨이 PV</button>
          </div>
          ${clamRoundSlots.length > 0 ? `
            <div class="aq-clam-10-grid">
              ${clamRoundSlots.map((sl) => `
                <button type="button" class="aq-clam-shell-btn ${sl.opened ? `opened tier-${sl.tier}` : ''}" data-pop-clam="${sl.idx}" ${sl.opened ? 'disabled' : ''}>
                  <span class="ico">${render3DUIIcon(sl.opened ? (sl.tier === 'jackpot' ? 'coral_crystal' : 'sea_silk') : 'shell', 38)}</span>
                  <strong>${sl.opened ? (sl.tier === 'jackpot' ? `황금진주 +${sl.silk}!` : `비단실 +${sl.silk}`) : `자개 조개 #${sl.idx + 1}`}</strong>
                </button>
              `).join('')}
            </div>
            <div class="aq-center-actions">
              ${clamRoundSlots.some((s) => !s.opened)
                ? `<button type="button" id="aq-pop-all-clams" class="aq-primary-btn gold">남은 진주조개 한 번에 톡톡 열기!</button>`
                : `<button type="button" id="aq-new-clam-round" class="aq-primary-btn">새 진주조개 10개 소환 (소라 나팔 1개 또는 이슬 80)</button>`}
            </div>
          ` : `
            <div class="aq-center-actions">
              <button type="button" id="aq-new-clam-round" class="aq-primary-btn gold">진주조개 10개 띄우기 (${hasFreeClam ? '오늘 첫 1회 무료!' : '소라 나팔 1개 또는 이슬 80'})</button>
            </div>
          `}
        ` : tab === 'carriage' ? `
          <div class="aq-carriage-hero">
            <div class="hero-ico">${render3DUIIcon('seahorse_carriage', 76)}</div>
            <div class="hero-txt">
              <h4>황금 해마 산호 마차 보물함</h4>
              <p>황금 해마가 등급별 진주 보물상자를 싣고 찾아옵니다! 이미 보유한 의상이 나오면 <strong>산호 결정(+1~+2)</strong>으로 자동 전환되어 미보유 의상을 100% 확정 교환할 수 있어요.</p>
              <div class="btns">
                <button type="button" class="aq-primary-btn" id="aq-carriage-pull-1">1회 보물함 열기 (나팔 1 / 이슬 90)</button>
                <button type="button" class="aq-primary-btn gold" id="aq-carriage-pull-5">5연속 마차 소환 (나팔 5 / 이슬 450)</button>
                <button type="button" class="aq-ghost-btn" data-run-pv="set_pearl_frill">3D 런웨이 PV 보기</button>
              </div>
            </div>
          </div>
          ${Array.isArray(lastCarriageResults) && lastCarriageResults.length ? `
            <div class="aq-pull-results">
              ${lastCarriageResults.map((r) => `
                <div class="aq-pull-card ${r.isDuplicate ? 'is-dup' : 'is-new'}">
                  <span class="ico">${render3DUIIcon(r.iconKey, 36)}</span>
                  <strong>${r.name}</strong>
                  <small>${r.isDuplicate ? `중복 전환 -> 산호 결정 +${r.convertedCrystal}` : `신규 획득! (${r.rarity})`}</small>
                </div>
              `).join('')}
            </div>
          ` : ''}
        ` : `
          <div class="aq-tip-banner">
            ${render3DUIIcon('coral_crystal', 24)}
            <span>모아둔 <strong>바다 비단실(${sa.seaSilk}개)</strong> 또는 중복 천장 재화인 <strong>산호 결정(${sa.coralCrystals}개)</strong>으로 원하는 의상 세트와 휴대 악기·우산·얼굴 장식을 100% 확정 제작/교환하세요!</span>
          </div>
          <div class="aq-card-grid">
            ${BOUTIQUE_MARINE_OUTFIT_SETS.map((st) => {
              const owned = sa.ownedMarineSets.includes(st.id);
              return `
                <div class="aq-item-card ${owned ? 'is-owned' : ''}">
                  <div class="top">
                    <span class="thumb">${render3DUIIcon(st.iconKey, 36)}</span>
                    <div class="meta"><strong>${st.name}</strong><small>${st.badge}</small></div>
                  </div>
                  <div class="foot wrap-btns">
                    ${owned
                      ? `<button type="button" class="aq-primary-btn" data-ex-equip-set="${st.id}">착용하기</button>`
                      : `<button type="button" class="aq-primary-btn" data-ex-silk-set="${st.id}">비단실 ${st.silkCost}</button>
                         <button type="button" class="aq-primary-btn gold" data-ex-crys-set="${st.id}">산호결정 ${st.crystalCost}</button>`}
                  </div>
                </div>
              `;
            }).join('')}
            ${BOUTIQUE_SINGLE_ITEMS.map((it) => {
              const owned = sa.ownedSingleItems.includes(it.id);
              return `
                <div class="aq-item-card ${owned ? 'is-owned' : ''}">
                  <div class="top">
                    <span class="thumb">${render3DUIIcon(it.iconKey, 36)}</span>
                    <div class="meta"><strong>${it.name}</strong><small>${it.desc}</small></div>
                  </div>
                  <div class="foot wrap-btns">
                    ${owned
                      ? `<button type="button" class="aq-primary-btn" data-equip-single="${it.id}">바로 장착</button>`
                      : `<button type="button" class="aq-primary-btn" data-buy-single-silk="${it.id}">비단실 ${it.silkCost}</button>
                         <button type="button" class="aq-primary-btn gold" data-buy-single-crys="${it.id}">결정 ${it.crystalCost}</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    const card = openSocialModalHTML(html);
    if (!card) return;

    card.querySelectorAll('[data-gacha-tab]').forEach((b) => {
      b.addEventListener('click', () => openTreasureSummonModal(b.dataset.gachaTab));
    });
    card.querySelectorAll('[data-run-pv]').forEach((b) => {
      b.addEventListener('click', () => startUnderwaterRunwayPV(b.dataset.runPv));
    });

    card.querySelectorAll('[data-pop-clam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.popClam);
        const slot = clamRoundSlots[idx];
        if (!slot || slot.opened) return;
        slot.opened = true;
        sa.seaSilk += slot.silk;
        playAquariaSynthTone(slot.tier === 'jackpot' ? 'fanfare' : 'bubble_pop', slot.tier === 'jackpot' ? 880 : 660);
        if (slot.tier === 'jackpot') {
          showToast(`황금 진주조개 대박!! 바다 비단실 +${slot.silk}개 획득!`);
        }
        saveState();
        openTreasureSummonModal('clam');
      });
    });

    card.querySelector('#aq-pop-all-clams')?.addEventListener('click', () => {
      let sum = 0;
      clamRoundSlots.forEach((sl) => {
        if (!sl.opened) {
          sl.opened = true;
          sum += sl.silk;
        }
      });
      sa.seaSilk += sum;
      playAquariaSynthTone('fanfare');
      saveState();
      showToast(`진주조개 일괄 오픈! 바다 비단실 총 +${sum}개 획득!`);
      openTreasureSummonModal('clam');
    });

    card.querySelector('#aq-new-clam-round')?.addEventListener('click', () => {
      if (startNewClamPopRound(hasFreeClam)) {
        openTreasureSummonModal('clam');
      }
    });

    card.querySelector('#aq-carriage-pull-1')?.addEventListener('click', () => {
      const res = runSeahorseCarriageSummon(1);
      if (res.length) openTreasureSummonModal('carriage', res);
    });
    card.querySelector('#aq-carriage-pull-5')?.addEventListener('click', () => {
      const res = runSeahorseCarriageSummon(5);
      if (res.length) openTreasureSummonModal('carriage', res);
    });

    card.querySelectorAll('[data-ex-silk-set]').forEach((b) => {
      b.addEventListener('click', () => {
        purchaseBoutiqueSet(b.dataset.exSilkSet, 'silk');
        openTreasureSummonModal('exchange');
      });
    });
    card.querySelectorAll('[data-ex-crys-set]').forEach((b) => {
      b.addEventListener('click', () => {
        purchaseBoutiqueSet(b.dataset.exCrysSet, 'crystal');
        openTreasureSummonModal('exchange');
      });
    });
    card.querySelectorAll('[data-ex-equip-set]').forEach((b) => {
      b.addEventListener('click', () => {
        const st = BOUTIQUE_MARINE_OUTFIT_SETS.find((s) => s.id === b.dataset.exEquipSet);
        if (st) {
          applyOutfitSetToPlayer(st, false);
          saveState();
          closeSocialModal();
        }
      });
    });

    const buyOrEquipSingle = (itemId, mode) => {
      const it = BOUTIQUE_SINGLE_ITEMS.find((x) => x.id === itemId);
      if (!it) return;
      if (!sa.ownedSingleItems.includes(it.id)) {
        if (mode === 'silk') {
          if (!state.devMode && sa.seaSilk < it.silkCost) { showToast('바다 비단실이 부족해요!'); return; }
          if (!state.devMode) sa.seaSilk -= it.silkCost;
        } else if (mode === 'crys') {
          if (!state.devMode && sa.coralCrystals < it.crystalCost) { showToast('산호 결정이 부족해요!'); return; }
          if (!state.devMode) sa.coralCrystals -= it.crystalCost;
        }
        sa.ownedSingleItems.push(it.id);
      }
      if (state.avatar?.parts) {
        state.avatar.parts[it.cat] = it.partId;
        refreshAvatarVisuals?.();
      }
      playAquariaSynthTone('marimba', 783.99, 1046.5);
      saveState();
      showToast(`[${it.name}] 장착 완료!`);
      openTreasureSummonModal('exchange');
    };

    card.querySelectorAll('[data-buy-single-silk]').forEach((b) => b.addEventListener('click', () => buyOrEquipSingle(b.dataset.buySingleSilk, 'silk')));
    card.querySelectorAll('[data-buy-single-crys]').forEach((b) => b.addEventListener('click', () => buyOrEquipSingle(b.dataset.buySingleCrys, 'crys')));
    card.querySelectorAll('[data-equip-single]').forEach((b) => b.addEventListener('click', () => buyOrEquipSingle(b.dataset.equipSingle, 'equip')));
  }

  // ==================== STEP 3: 노란 잠수 버스 터미널 & 『소라톡』 친구 초대 ====================
  function openSubmarineBusTerminalModal() {
    const zone = getCurrentZone();
    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('van', 28)} <div><h3>노란 잠수 버스 해류 정류장</h3><small>원하는 심해 소셜 광장이나 테마 어항으로 즉시 잠수 운행합니다!</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-bus-dest-list">
          <div class="aq-bus-row">
            <span class="ico">${render3DUIIcon('pipe_organ', 42)}</span>
            <div class="info">
              <strong>심해 산호초 등불 야시장 (소셜 축제 광장)</strong>
              <small>발광 해파리 등불 아래 산호 파이프 오르간 합주회 · 황금 복어 테이블 · AI 바다 여행자 광장</small>
            </div>
            <button type="button" class="aq-primary-btn gold" id="aq-bus-go-market">${zone === 'coral_night_market' ? '현재 위치' : '출발하기'}</button>
          </div>
          <div class="aq-bus-row">
            <span class="ico">${render3DUIIcon('drink_teapot', 42)}</span>
            <div class="info">
              <strong>심해 잠수함 전망 티하우스 (공개 룸 / 비공개 룸)</strong>
              <small>현창 밖 대왕고래 뷰 · 3D 바다 음료 한턱내기(기운 100% + 채집 행운) · 티마스터 코코 실시간 대화</small>
            </div>
            <button type="button" class="aq-primary-btn" id="aq-bus-go-tea">룸 선택 입장</button>
          </div>
          <div class="aq-bus-row">
            <span class="ico">${render3DUIIcon('aquarium', 42)}</span>
            <div class="info">
              <strong>아쿠아 생태 수족관 & 기념품 부티크</strong>
              <small>원통 크리스탈 메인 수조 3D 물고기 유영 · 교배 산호꽃/화석 기증 · 5종 해양 패션 시착</small>
            </div>
            <button type="button" class="aq-primary-btn" id="aq-bus-go-aqua">입장하기</button>
          </div>
          <div class="aq-bus-row">
            <span class="ico">${render3DUIIcon('drift_bottle', 42)}</span>
            <div class="info">
              <strong>해류 병편지 어항 코드 방문 & 추천 테마 어항 3선</strong>
              <small>AQUA-XXXX 병편지 코드로 이웃 어항 놀러가기 · 빙하 오로라 / 황금 해바라기 / 심해 네온 리조트</small>
            </div>
            <button type="button" class="aq-primary-btn" id="aq-bus-go-bottle">병편지 열기</button>
          </div>
          ${(zone !== 'planet' || activeShowcaseVisit) ? `
            <div class="aq-bus-row">
              <span class="ico">${render3DUIIcon('house', 42)}</span>
              <div class="info">
                <strong>내 아쿠아리아 어항 마을로 귀환</strong>
                <small>산호 세계수와 서쪽 온실 농장이 있는 내 본가 어항으로 돌아갑니다.</small>
              </div>
              <button type="button" class="aq-ghost-btn" id="aq-bus-go-home">내 어항 귀환</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    const card = openSocialModalHTML(html);
    if (!card) return;
    card.querySelector('#aq-bus-go-market')?.addEventListener('click', () => { closeSocialModal(); enterCoralNightMarketZone(); });
    card.querySelector('#aq-bus-go-tea')?.addEventListener('click', () => { openTeahouseRoomSelectorModal(); });
    card.querySelector('#aq-bus-go-aqua')?.addEventListener('click', () => { closeSocialModal(); enterGrandAquariumZone(); });
    card.querySelector('#aq-bus-go-bottle')?.addEventListener('click', () => { openDriftBottleModal(); });
    card.querySelector('#aq-bus-go-home')?.addEventListener('click', () => { closeSocialModal(); returnToMyAquariumVillage(); });
  }

  function openSoraTalkModal() {
    const sa = ensureSocialAquariaState(state);
    const zone = getCurrentZone();
    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('phone', 28)} <div><h3>소라톡 — 좋아하는 이웃 친구 부르기</h3><small>초대한 이웃이 내 바로 옆으로 찾아와 야시장 산책·오르간 합주·복어 게임·티타임을 함께 즐겨요!</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-bus-dest-list">
          ${SORA_TALK_FRIENDS.map((fr) => {
            const invited = sa.invitedFriends.includes(fr.id);
            return `
              <div class="aq-bus-row ${invited ? 'is-owned' : ''}">
                <span class="ico">${render3DUIIcon(fr.iconKey, 42)}</span>
                <div class="info">
                  <strong>${fr.name} <span class="cat-pill">${fr.title}</span></strong>
                  <small>"${zone === 'submarine_teahouse' ? fr.teahouseLine : fr.greetLine}"</small>
                </div>
                <button type="button" class="${invited ? 'aq-ghost-btn' : 'aq-primary-btn'}" data-sora-invite="${fr.id}">
                  ${invited ? '동행 해제' : '내 옆으로 부르기'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
        <div class="aq-center-actions">
          <button type="button" id="aq-sora-call-all" class="aq-primary-btn gold">이웃 친구 4명 전원 야시장으로 부르기!</button>
        </div>
      </div>
    `;
    const card = openSocialModalHTML(html);
    if (!card) return;

    const respawnCompanions = () => {
      saveState();
      if (zone === 'coral_night_market') buildCoralNightMarketWorld();
      else if (zone === 'submarine_teahouse') buildSubmarineTeahouseWorld();
      else if (zone === 'grand_aquarium') buildGrandAquariumInteriorWorld();
      syncSocialHUDWidgets();
    };

    card.querySelectorAll('[data-sora-invite]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.soraInvite;
        const spec = SORA_TALK_FRIENDS.find((f) => f.id === fid);
        if (!spec) return;
        const idx = sa.invitedFriends.indexOf(fid);
        if (idx >= 0) {
          sa.invitedFriends.splice(idx, 1);
          showToast(`${spec.name}가 마을 집으로 배웅 인사를 하며 돌아갔어요.`);
        } else {
          sa.invitedFriends.push(fid);
          playAquariaSynthTone('marimba', 659.25, 987.77);
          spawnBurst?.(player.pos.clone().add(new THREE.Vector3(1.2, 1.0, 0)), '#80FFDB', 22);
          showToast(`[소라톡] ${spec.name} 도착! "${spec.greetLine}"`);
        }
        respawnCompanions();
        openSoraTalkModal();
      });
    });

    card.querySelector('#aq-sora-call-all')?.addEventListener('click', () => {
      sa.invitedFriends = SORA_TALK_FRIENDS.map((f) => f.id);
      playAquariaSynthTone('fanfare');
      respawnCompanions();
      closeSocialModal();
      if (zone === 'planet') {
        enterCoralNightMarketZone();
      } else {
        showToast('뭉치 대장·해리·도리·포포 4명 전원 합류 완료!');
      }
    });
  }

  // ==================== STEP 3: 16종 아쿠아 감정표현 & 수중 가위바위보 (꽃게 집게 / 소라 바위 / 불가사리) ====================
  function findNearestSocialPartner(maxDist = 6.5) {
    let best = null;
    let bestD = maxDist;
    for (const actor of companionFriendActors) {
      const d = Math.hypot(actor.group.position.x - player.pos.x, actor.group.position.z - player.pos.z);
      if (d < bestD) {
        bestD = d;
        best = { name: actor.spec.name, getPos: () => actor.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), mesh: actor.group };
      }
    }
    for (const tr of nightMarketTravelers) {
      const d = Math.hypot(tr.mesh.position.x - player.pos.x, tr.mesh.position.z - player.pos.z);
      if (d < bestD) {
        bestD = d;
        best = { name: tr.name, getPos: () => tr.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), mesh: tr.mesh };
      }
    }
    if (!best && getCurrentZone() === 'submarine_teahouse') {
      best = { name: '티마스터 코코', getPos: () => new THREE.Vector3(0, 2.15, -6.8), mesh: null };
    }
    return best;
  }

  function performAquaEmoteOrRPS(emoteId, explicitPartner = null) {
    const spec = AQUA_16_EMOTES.find((e) => e.id === emoteId) || AQUA_16_EMOTES[0];
    if (spec.id === 'emote_umbrella_spin') {
      triggerJellyfishUmbrellaSpin();
      return;
    }
    if (spec.id === 'emote_ocarina_song') {
      triggerHandheldToyAction('pearl_ocarina');
      return;
    }
    if (spec.id === 'emote_tambourine_shake') {
      triggerHandheldToyAction('clam_tambourine');
      return;
    }
    if (spec.id === 'emote_otter_hug') {
      triggerHandheldToyAction('baby_otter_plush');
      return;
    }

    triggerPlayerAction?.(spec.action || 'hand_wave', 1.15);
    playAquariaSynthTone('marimba', 587.33, 880.0, 0.30);
    spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), '#80FFDB', 16);
    pushOverheadSpeechBubble('나', spec.bubbleText, () => player.pos.clone().add(new THREE.Vector3(0, 2.05, 0)), 3.6, '#56CFE1');

    const partner = explicitPartner || findNearestSocialPartner(7.2);
    if (spec.isRPS) {
      const rpsChoices = [
        { key: 'scissors', label: '꽃게 집게 (가위)' },
        { key: 'rock', label: '단단 소라 바위 (바위)' },
        { key: 'paper', label: '활짝 불가사리 (보)' }
      ];
      const npcChoice = rpsChoices[Math.floor(Math.random() * rpsChoices.length)];
      const pKey = spec.rpsKey;
      const nKey = npcChoice.key;
      let outcome = 'draw';
      if (
        (pKey === 'scissors' && nKey === 'paper') ||
        (pKey === 'rock' && nKey === 'scissors') ||
        (pKey === 'paper' && nKey === 'rock')
      ) {
        outcome = 'win';
      } else if (pKey !== nKey) {
        outcome = 'lose';
      }

      const partnerName = partner ? partner.name : '이웃 해달 심판';
      const partnerPosFn = partner ? partner.getPos : () => player.pos.clone().add(new THREE.Vector3(1.6, 2.0, 0));

      setTimeout(() => {
        if (outcome === 'win') {
          state.coins = (state.coins || 0) + 35;
          saveState();
          updateHUD?.();
          playAquariaSynthTone('fanfare');
          triggerPlayerAction?.('pickup_celebrate', 1.1);
          pushOverheadSpeechBubble(partnerName, `${npcChoice.label}! 으앗 내가 졌네~! 축하해요! (+35 코인)`, partnerPosFn, 4.2, '#FFD166');
          showToast(`수중 승부 승리! [${spec.name}] vs ${partnerName}[${npcChoice.label}] -> +35 진주 코인!`);
        } else if (outcome === 'draw') {
          playAquariaSynthTone('bubble_pop', 660);
          pushOverheadSpeechBubble(partnerName, `${npcChoice.label}! 오호, 통했네요! 비겼어요 한 판 더!`, partnerPosFn, 4.0, '#72EFDD');
          showToast(`비겼어요! 둘 다 [${npcChoice.label}]!`);
        } else {
          playAquariaSynthTone('bubble_pop', 420);
          pushOverheadSpeechBubble(partnerName, `${npcChoice.label}! 야호~ 이번엔 제가 이겼어요!`, partnerPosFn, 4.0, '#FF8FA3');
          showToast(`아차! ${partnerName}의 [${npcChoice.label}] 승리! 다시 도전해 보세요!`);
        }
      }, 260);
    } else if (partner) {
      setTimeout(() => {
        pushOverheadSpeechBubble(partner.name, '반가워요~! 오늘 바다 코디 정말 반짝거려요!', partner.getPos, 3.6, '#FF9EBB');
      }, 400);
    }
  }

  // ==================== STEP 4: 오리지널 미니게임 1 — 『산호 파이프 오르간 물방울 합주회』 ====================
  function startCoralOrganSymphony() {
    if (getCurrentZone() !== 'coral_night_market') {
      enterCoralNightMarketZone();
    }
    closeSocialModal();
    stopPufferPopTable();

    organGame.active = true;
    organGame.elapsed = 0;
    organGame.score = 0;
    organGame.combo = 0;
    organGame.maxCombo = 0;
    organGame.perfectCnt = 0;
    organGame.goodCnt = 0;
    organGame.missCnt = 0;
    organGame.feverActive = false;

    if (organGame.bubbleGroup) {
      scene.remove(organGame.bubbleGroup);
      disposeObject3DTree(organGame.bubbleGroup);
    }
    organGame.bubbleGroup = new THREE.Group();
    scene.add(organGame.bubbleGroup);

    // 3D 멜로디 방울 & DOM 리듬 노트 생성
    const domContainer = document.getElementById('aq-organ-notes-dom');
    if (domContainer) domContainer.innerHTML = '';

    organGame.notes = CORAL_SYMPHONY_CHART.map((n, idx) => {
      const pSpec = CORAL_ORGAN_PEDALS[n.lane];
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 18, 14),
        new THREE.MeshPhysicalMaterial({
          color: pSpec.hex,
          emissive: pSpec.hex,
          emissiveIntensity: 0.65,
          roughness: 0.1,
          transparent: true,
          opacity: 0.88
        })
      );
      sphere.position.set(pSpec.xOffset, 6.5, -8.95);
      organGame.bubbleGroup.add(sphere);

      let domEl = null;
      if (domContainer) {
        domEl = document.createElement('div');
        domEl.className = 'aq-organ-note-orb';
        domEl.style.left = `${12.5 + n.lane * 25}%`;
        domEl.style.setProperty('--note-col', pSpec.hex);
        domContainer.appendChild(domEl);
      }
      return { id: idx, hitTime: n.beat + 1.2, lane: n.lane, judged: false, mesh: sphere, domEl };
    });

    player.pos.set(CORAL_ORGAN_PEDALS[1].xOffset, 0.2, -8.95);
    player.facingYaw = 0;

    document.getElementById('aq-organ-minigame-hud')?.classList.remove('hidden');
    syncSocialHUDWidgets();
    updateOrganHUDLabels('합주 시작! A·S·D·F 또는 조개 발판 터치!', '#80FFDB');
    playAquariaSynthTone('fanfare');
  }

  function updateOrganHUDLabels(judgeText = null, judgeHex = '#80FFDB') {
    const sEl = document.getElementById('aq-organ-score');
    const cEl = document.getElementById('aq-organ-combo');
    const jEl = document.getElementById('aq-organ-judge');
    if (sEl) sEl.textContent = `점수 ${organGame.score}`;
    if (cEl) cEl.textContent = `${organGame.feverActive ? 'GOLDEN WHALE FEVER! ' : ''}COMBO ${organGame.combo}`;
    if (jEl && judgeText) {
      jEl.textContent = judgeText;
      jEl.style.color = judgeHex;
    }
  }

  function handleOrganPedalInput(laneIdx) {
    if (!organGame.active) return;
    const pedal = CORAL_ORGAN_PEDALS[laneIdx];
    if (!pedal) return;

    // 캐릭터가 해당 3D 조개 발판 위로 폴짝 점프 이동!
    player.pos.set(pedal.xOffset, 0.25, -8.95);
    triggerPlayerAction?.('pickup_celebrate', 0.45);
    if (organPedalMeshes[laneIdx]) {
      organPedalMeshes[laneIdx].pulse = 1.0;
    }

    // 가장 가까운 미판정 노트 탐색
    let target = null;
    let bestDiff = 999;
    for (const nt of organGame.notes) {
      if (nt.judged || nt.lane !== laneIdx) continue;
      const diff = Math.abs(nt.hitTime - organGame.elapsed);
      if (diff < bestDiff) {
        bestDiff = diff;
        target = nt;
      }
    }

    playAquariaSynthTone('marimba', pedal.freq, pedal.harmonyFreq, 0.42);
    const pipeWorldPos = new THREE.Vector3(pedal.xOffset * 0.65, 3.8, -12.6);
    spawnBurst?.(pipeWorldPos, pedal.hex, 18);

    if (target && bestDiff <= 0.48) {
      target.judged = true;
      target.mesh.visible = false;
      if (target.domEl) target.domEl.style.display = 'none';

      if (bestDiff <= 0.22) {
        organGame.perfectCnt++;
        organGame.combo++;
        organGame.maxCombo = Math.max(organGame.maxCombo, organGame.combo);
        const mult = organGame.combo >= 8 ? 2 : 1;
        organGame.score += 150 * mult;
        spawnShockwaveRing?.(new THREE.Vector3(pedal.xOffset, 0.25, -8.95), pedal.hex, 0.4, 2.6, 0.6, 0.1);
        updateOrganHUDLabels('PERFECT HARMONY! ★', '#FFE066');
      } else {
        organGame.goodCnt++;
        organGame.combo++;
        organGame.maxCombo = Math.max(organGame.maxCombo, organGame.combo);
        organGame.score += 90;
        updateOrganHUDLabels('GOOD CHORD!', '#80FFDB');
      }

      if (organGame.combo >= 8 && !organGame.feverActive) {
        organGame.feverActive = true;
        if (organWhaleFeverMesh) {
          organWhaleFeverMesh.visible = true;
          organWhaleFeverMesh.position.set(-16, 7.8, -9.5);
        }
        showToast('8 COMBO 달성! 황금 대왕고래 피버(Golden Whale Fever) 발동!!');
      }
    }
  }

  function stopCoralOrganSymphony(completed = false) {
    if (!organGame.active) return;
    organGame.active = false;
    document.getElementById('aq-organ-minigame-hud')?.classList.add('hidden');
    if (organGame.bubbleGroup) {
      scene.remove(organGame.bubbleGroup);
      disposeObject3DTree(organGame.bubbleGroup);
      organGame.bubbleGroup = null;
    }
    if (organWhaleFeverMesh) organWhaleFeverMesh.visible = false;
    player.pos.set(0, 0, -6.2);
    syncSocialHUDWidgets();

    if (completed) {
      const sa = ensureSocialAquariaState(state);
      const grade = organGame.score >= 2800 ? 'S' : (organGame.score >= 1600 ? 'A' : 'B');
      const rewardCoins = grade === 'S' ? 650 : (grade === 'A' ? 420 : 240);
      const rewardDew = grade === 'S' ? 45 : (grade === 'A' ? 30 : 18);
      state.coins = (state.coins || 0) + rewardCoins;
      sa.pearlDew += rewardDew;
      sa.aquaStamps += grade === 'S' ? 2 : 1;
      playAquariaSynthTone('fanfare');
      saveState();
      updateHUD?.();

      openSocialModalHTML(`
        <div class="aq-modal-header">
          <div class="ttl">${render3DUIIcon('pipe_organ', 28)} <div><h3>산호 파이프 오르간 합주회 결과 [${grade} 등급!]</h3><small>최대 콤보 ${organGame.maxCombo} · PERFECT ${organGame.perfectCnt} · GOOD ${organGame.goodCnt}</small></div></div>
          <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
        </div>
        <div class="aq-modal-body" style="text-align:center;">
          <p style="font-size:1.05rem;margin-bottom:12px;">총 합주 점수 <strong>${organGame.score}점</strong> 달성! 청아한 물방울 화음이 야시장에 울려 퍼졌어요!</p>
          <div class="aq-pull-results" style="justify-content:center;">
            <div class="aq-pull-card is-new">${render3DUIIcon('coin', 34)}<strong>+${rewardCoins} 코인</strong></div>
            <div class="aq-pull-card is-new">${render3DUIIcon('pearl_dew', 34)}<strong>진주 이슬 +${rewardDew}</strong></div>
            <div class="aq-pull-card is-new">${render3DUIIcon('aquarium', 34)}<strong>스탬프 +${grade === 'S' ? 2 : 1}</strong></div>
          </div>
        </div>
      `);
    }
  }

  // ==================== STEP 5: 오리지널 미니게임 2 — 『선장 테이블: 아슬아슬 황금 복어 풍선 돌리기』 ====================
  function drawRandomPufferCard() {
    const totalW = PUFFER_POP_DECK_CARDS.reduce((acc, c) => acc + c.weight, 0);
    let r = Math.random() * totalW;
    for (const c of PUFFER_POP_DECK_CARDS) {
      r -= c.weight;
      if (r <= 0) return { ...c, uid: `${c.id}_${Math.random().toString(36).slice(2, 7)}` };
    }
    return { ...PUFFER_POP_DECK_CARDS[0], uid: `c_${Date.now()}` };
  }

  function startPufferPopTable() {
    if (getCurrentZone() !== 'coral_night_market') {
      enterCoralNightMarketZone();
    }
    closeSocialModal();
    stopCoralOrganSymphony(false);

    const sa = ensureSocialAquariaState(state);
    const friendPool = sa.invitedFriends
      .map((fid) => SORA_TALK_FRIENDS.find((f) => f.id === fid))
      .filter(Boolean)
      .map((f) => ({ id: f.id, name: f.name, iconKey: f.iconKey }));

    const fallbackAI = [
      { id: 'ai_mungchi', name: '뭉치 대장', iconKey: 'npc_mungchi' },
      { id: 'ai_haeri', name: '해리', iconKey: 'npc_haeri' },
      { id: 'ai_popo', name: '포포', iconKey: 'npc_popo' }
    ];
    const opponents = [...friendPool, ...fallbackAI].slice(0, 3);

    pufferGame.active = true;
    pufferGame.round = 1;
    pufferGame.pressure = 0;
    pufferGame.direction = 1;
    pufferGame.turnIndex = 0;
    pufferGame.extraTurnsRemain = 0;
    pufferGame.waitingForAI = false;
    pufferGame.explodingTimer = 0;
    pufferGame.seats = [
      { id: 'player', name: '나 (플레이어)', iconKey: 'hand', isPlayer: true, score: 100, hand: [drawRandomPufferCard(), drawRandomPufferCard(), drawRandomPufferCard(), drawRandomPufferCard()] },
      ...opponents.map((op) => ({
        id: op.id,
        name: op.name,
        iconKey: op.iconKey,
        isPlayer: false,
        score: 100,
        hand: [drawRandomPufferCard(), drawRandomPufferCard(), drawRandomPufferCard(), drawRandomPufferCard()]
      }))
    ];

    player.pos.set(-11.2, 0, 4.8);
    player.facingYaw = Math.PI;

    syncSocialHUDWidgets();
    renderPufferGameHUD('내 차례입니다! 조개 숫자 카드나 전략 특수 카드를 내세요!');
    playAquariaSynthTone('marimba', 523.25, 659.25);
  }

  function advancePufferTurn() {
    if (pufferGame.extraTurnsRemain > 0) {
      pufferGame.extraTurnsRemain--;
    } else {
      const n = pufferGame.seats.length;
      pufferGame.turnIndex = (pufferGame.turnIndex + pufferGame.direction + n) % n;
    }
    const cur = pufferGame.seats[pufferGame.turnIndex];
    if (!cur.isPlayer) {
      pufferGame.waitingForAI = true;
      pufferGame.aiTimer = 1.05;
      renderPufferGameHUD(`${cur.name}가 복어 눈치를 보며 카드를 고르고 있어요...`);
    } else {
      pufferGame.waitingForAI = false;
      renderPufferGameHUD('내 차례! 한계치(10)를 넘기지 않도록 카드를 선택하세요!');
    }
  }

  function playPufferCard(seatIdx, cardUid) {
    if (!pufferGame.active || pufferGame.explodingTimer > 0) return;
    const seat = pufferGame.seats[seatIdx];
    if (!seat) return;
    const cIdx = seat.hand.findIndex((c) => c.uid === cardUid);
    const card = cIdx >= 0 ? seat.hand[cIdx] : seat.hand[0];
    if (!card) return;

    seat.hand.splice(cIdx >= 0 ? cIdx : 0, 1);
    seat.hand.push(drawRandomPufferCard());

    let logMsg = `${seat.name}: [${card.name}] 사용!`;
    if (card.type === 'reverse') {
      pufferGame.direction *= -1;
      playAquariaSynthTone('ocarina', 659.25, 783.99, 0.25);
      logMsg += ` 소용돌이 방향 반전!`;
    } else if (card.type === 'skip') {
      playAquariaSynthTone('bubble_pop', 740);
      logMsg += ` 거품 방패로 안전하게 턴 패스!`;
    } else if (card.type === 'zero') {
      playAquariaSynthTone('bubble_pop', 580);
      logMsg += ` 잔잔한 심해 해류(+0)!`;
    } else if (card.type === 'double_next') {
      pufferGame.pressure += card.add;
      const n = pufferGame.seats.length;
      const nextIdx = (pufferGame.turnIndex + pufferGame.direction + n) % n;
      pufferGame.turnIndex = nextIdx;
      pufferGame.extraTurnsRemain = 1;
      playAquariaSynthTone('tambourine');
      if (pufferGame.pressure > pufferGame.maxPressure) {
        triggerPufferBombExplosion(seat, logMsg);
        return;
      }
      const nextSeat = pufferGame.seats[pufferGame.turnIndex];
      pufferGame.waitingForAI = !nextSeat.isPlayer;
      pufferGame.aiTimer = 1.05;
      renderPufferGameHUD(`${logMsg} -> ${nextSeat.name}에게 2연속 턴 부여!`);
      return;
    } else {
      pufferGame.pressure += card.add;
      playAquariaSynthTone('bubble_pop', 420 + pufferGame.pressure * 45);
    }

    if (pufferGame.pressure > pufferGame.maxPressure) {
      triggerPufferBombExplosion(seat, logMsg);
      return;
    }

    advancePufferTurn();
  }

  function triggerPufferBombExplosion(loserSeat, prevLog) {
    loserSeat.score = Math.max(0, loserSeat.score - 45);
    pufferGame.explodingTimer = 1.65;
    playAquariaSynthTone('puffer_boom');

    const tableCenter = new THREE.Vector3(-11.2, 1.6, 2.5);
    spawnBurst?.(tableCenter, '#9D4EDD', 36);
    spawnBurst?.(tableCenter, '#FFD166', 24);
    spawnShockwaveRing?.(new THREE.Vector3(-11.2, 0.95, 2.5), '#FF6B7A', 0.4, 4.2, 0.85, 0.14);

    renderPufferGameHUD(`${prevLog} -> 한계(10) 초과!! 황금 복어가 '펑~!!' 먹물 구름을 뿜으며 터졌어요! (${loserSeat.name} -45점!)`);

    setTimeout(() => {
      if (!pufferGame.active) return;
      pufferGame.explodingTimer = 0;
      if (pufferGame.round >= pufferGame.maxRounds) {
        finishPufferPopMatch();
      } else {
        pufferGame.round++;
        pufferGame.pressure = 0;
        advancePufferTurn();
      }
    }, 1650);
  }

  function finishPufferPopMatch() {
    const sorted = [...pufferGame.seats].sort((a, b) => b.score - a.score);
    const winner = sorted[0];
    const playerRank = sorted.findIndex((s) => s.isPlayer) + 1;
    stopPufferPopTable();

    const sa = ensureSocialAquariaState(state);
    const rewardCoins = playerRank === 1 ? 580 : (playerRank === 2 ? 360 : 220);
    const rewardSilk = playerRank === 1 ? 18 : 10;
    const rewardDew = playerRank === 1 ? 35 : 20;
    state.coins = (state.coins || 0) + rewardCoins;
    sa.seaSilk += rewardSilk;
    sa.pearlDew += rewardDew;
    playAquariaSynthTone('fanfare');
    saveState();
    updateHUD?.();

    openSocialModalHTML(`
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('puffer_bomb', 28)} <div><h3>황금 복어 풍선 돌리기 최종 순위 (${playerRank}위!)</h3><small>우승자: ${winner.name} (${winner.score}점)</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-bus-dest-list">
          ${sorted.map((s, idx) => `
            <div class="aq-bus-row ${s.isPlayer ? 'is-owned' : ''}">
              <span class="ico">${render3DUIIcon(s.iconKey, 32)}</span>
              <div class="info"><strong>${idx + 1}위 · ${s.name}</strong><small>최종 생존 점수 ${s.score}점</small></div>
            </div>
          `).join('')}
        </div>
        <div class="aq-pull-results" style="justify-content:center;margin-top:12px;">
          <div class="aq-pull-card is-new">${render3DUIIcon('coin', 32)}<strong>+${rewardCoins} 코인</strong></div>
          <div class="aq-pull-card is-new">${render3DUIIcon('sea_silk', 32)}<strong>비단실 +${rewardSilk}</strong></div>
          <div class="aq-pull-card is-new">${render3DUIIcon('pearl_dew', 32)}<strong>진주 이슬 +${rewardDew}</strong></div>
        </div>
      </div>
    `);
  }

  function stopPufferPopTable() {
    if (!pufferGame.active) return;
    pufferGame.active = false;
    document.getElementById('aq-puffer-minigame-hud')?.classList.add('hidden');
    if (captainPufferMesh) {
      captainPufferMesh.scale.setScalar(1.0);
    }
    syncSocialHUDWidgets();
  }

  function renderPufferGameHUD(statusLine = '') {
    const hud = document.getElementById('aq-puffer-minigame-hud');
    if (!hud) return;
    if (!pufferGame.active) {
      hud.classList.add('hidden');
      return;
    }
    hud.classList.remove('hidden');
    const pSeat = pufferGame.seats[0];
    const isMyTurn = pufferGame.turnIndex === 0 && !pufferGame.waitingForAI && pufferGame.explodingTimer <= 0;
    const pct = Math.min(100, (pufferGame.pressure / pufferGame.maxPressure) * 100);
    const danger = pufferGame.pressure >= 8;

    hud.innerHTML = `
      <div class="aq-mg-topbar">
        <div class="title">${render3DUIIcon('puffer_bomb', 26)} <strong>선장 테이블: 황금 복어 풍선 돌리기 (라운드 ${pufferGame.round}/${pufferGame.maxRounds})</strong></div>
        <div class="stats">
          <span>방향: ${pufferGame.direction === 1 ? '시계방향 ↻' : '반시계방향 ↺'}</span>
          <span class="${danger ? 'danger-pulse' : ''}">복어 압력: <strong>${pufferGame.pressure} / ${pufferGame.maxPressure}</strong></span>
        </div>
        <button type="button" id="aq-puffer-exit" class="aq-x-btn">테이블 일어나기</button>
      </div>
      <div class="aq-puffer-gauge"><div class="fill ${danger ? 'danger' : ''}" style="width:${pct}%"></div></div>
      <div class="aq-puffer-seats-bar">
        ${pufferGame.seats.map((s, idx) => `
          <div class="seat-chip ${idx === pufferGame.turnIndex ? 'active-turn' : ''}">
            ${render3DUIIcon(s.iconKey, 22)} <span>${s.name} (${s.score}점)</span>
          </div>
        `).join('')}
      </div>
      <div class="aq-puffer-status">${statusLine}</div>
      <div class="aq-puffer-hand">
        ${pSeat.hand.map((c) => `
          <button type="button" class="aq-puffer-card" data-puffer-card="${c.uid}" style="--card-col:${c.hex}" ${isMyTurn ? '' : 'disabled'}>
            <span class="ico">${render3DUIIcon(c.iconKey, 34)}</span>
            <strong>${c.name}</strong>
            <small>${c.badge}</small>
          </button>
        `).join('')}
      </div>
    `;
    bakeAllGLBUIIcons(false);
    hud.querySelector('#aq-puffer-exit')?.addEventListener('click', stopPufferPopTable);
    hud.querySelectorAll('[data-puffer-card]').forEach((btn) => {
      btn.addEventListener('click', () => playPufferCard(0, btn.dataset.pufferCard));
    });
  }

  // ==================== STEP 6: 잠수함 전망 티하우스 룸 선택 · 한턱내기 · 코코 실시간 AI 대화 ====================
  function openTeahouseRoomSelectorModal() {
    const sa = ensureSocialAquariaState(state);
    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('drink_teapot', 28)} <div><h3>심해 잠수함 전망 티하우스 룸 선택</h3><small>원형 황동 현창 너머 대왕고래가 헤엄치는 아늑한 심해 찻집입니다.</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-bus-dest-list">
          <div class="aq-bus-row">
            <span class="ico">${render3DUIIcon('cafe', 42)}</span>
            <div class="info">
              <strong>열린 바다 공개 룸 (AI 바다 여행자 합석)</strong>
              <small>개성 넘치는 바다 여행자들 및 동행 친구들과 함께 북적북적 대화를 나눠요!</small>
            </div>
            <button type="button" class="aq-primary-btn gold" id="aq-tea-enter-pub">공개 룸 입장</button>
          </div>
          <div class="aq-bus-row">
            <span class="ico">${render3DUIIcon('otter_plush', 42)}</span>
            <div class="info">
              <strong>우리끼리 비공개 룸 (소라톡 초대 친구 전용 · 현재 ${sa.invitedFriends.length}명)</strong>
              <small>내가 소라톡으로 초대한 단짝 이웃들만 입장하는 프라이빗 잠수함 라운지예요!</small>
            </div>
            <button type="button" class="aq-primary-btn" id="aq-tea-enter-priv">비공개 룸 입장</button>
          </div>
        </div>
      </div>
    `;
    const card = openSocialModalHTML(html);
    if (!card) return;
    card.querySelector('#aq-tea-enter-pub')?.addEventListener('click', () => { closeSocialModal(); enterSubmarineTeahouseZone('public'); });
    card.querySelector('#aq-tea-enter-priv')?.addEventListener('click', () => { closeSocialModal(); enterSubmarineTeahouseZone('private'); });
  }

  function openTeahouseOrderModal(selectedHeadcount = null) {
    const sa = ensureSocialAquariaState(state);
    const defaultHeads = selectedHeadcount || Math.max(1, Math.min(4, 1 + sa.invitedFriends.length));

    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('drink_matcha', 28)} <div><h3>티마스터 코코의 바다 음료 & 친구들에게 한턱내기</h3><small>시음 즉시 기운(포만감) 100% 완충 + 채집 행운 버프가 발동합니다! (보유 ${state.coins || 0}G)</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-headcount-bar">
          <span>주문 인원 선택:</span>
          ${[1, 2, 3, 4].map((n) => `
            <button type="button" class="aq-tab-btn ${defaultHeads === n ? 'active' : ''}" data-tea-heads="${n}">
              ${n === 1 ? '나 혼자 (1잔)' : `친구들과 한턱내기 (${n}잔)`}
            </button>
          `).join('')}
        </div>
        <div class="aq-card-grid">
          ${SUBMARINE_TEAHOUSE_DRINKS.map((dr) => {
            const totalCost = dr.priceCoins * defaultHeads;
            return `
              <div class="aq-item-card">
                <div class="top">
                  <span class="thumb">${render3DUIIcon(dr.iconKey, 42)}</span>
                  <div class="meta">
                    <span class="cat-pill">${dr.buffText}</span>
                    <strong>${dr.name}</strong>
                    <small>"${dr.cocoComment}"</small>
                  </div>
                </div>
                <div class="foot">
                  <span class="stock">${defaultHeads}잔 합계: <strong>${totalCost} G</strong></span>
                  <button type="button" class="aq-primary-btn gold" data-order-drink="${dr.id}" data-order-heads="${defaultHeads}">
                    ${defaultHeads > 1 ? `${defaultHeads}잔 한턱내기!` : '주문 & 시음'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    const card = openSocialModalHTML(html);
    if (!card) return;

    card.querySelectorAll('[data-tea-heads]').forEach((b) => {
      b.addEventListener('click', () => openTeahouseOrderModal(Number(b.dataset.teaHeads)));
    });

    card.querySelectorAll('[data-order-drink]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dr = SUBMARINE_TEAHOUSE_DRINKS.find((x) => x.id === btn.dataset.orderDrink);
        const heads = Number(btn.dataset.orderHeads) || 1;
        if (!dr) return;
        const totalCost = dr.priceCoins * heads;
        if (!state.devMode && (state.coins || 0) < totalCost) {
          showToast(`진주 코인이 조금 부족해요! (필요 ${totalCost}G / 보유 ${state.coins || 0}G)`);
          return;
        }
        if (!state.devMode) state.coins -= totalCost;

        // 기운 100% 완충 + 채집 행운 버프!
        refillStaminaFull?.();
        sa.gatherLuckBuffUntil = Date.now() + 12 * 60 * 1000;
        sa.gatherLuckPct = dr.id === 'drink_parfait' ? 45 : (dr.id === 'drink_teapot' ? 40 : 35);
        saveState();
        updateHUD?.();
        closeSocialModal();

        // 테이블/카운터에 실제 3D 음료 잔 서빙 & 플레이어 시음 모션!
        if (zoneSocialRoot && getCurrentZone() === 'submarine_teahouse') {
          servedDrinkMeshes.forEach((m) => { zoneSocialRoot.remove(m); disposeObject3DTree(m); });
          servedDrinkMeshes = [];
          for (let i = 0; i < heads; i++) {
            const dInst = instantiateGLB(dr.glbKey, 1.35);
            if (dInst) {
              dInst.wrapper.position.set(-1.1 + i * 0.75, 1.24, -5.2);
              zoneSocialRoot.add(dInst.wrapper);
              servedDrinkMeshes.push(dInst.wrapper);
            }
          }
        }

        triggerPlayerAction?.('drink_tea', 1.5, dr.id);
        playAquariaSynthTone('fanfare');
        spawnBurst?.(player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), '#FFE066', 24);

        pushOverheadSpeechBubble(
          '티마스터 코코',
          heads > 1
            ? `와아~! [${dr.name}] ${heads}잔 한턱내기 서빙 완료! 다들 따뜻할 때 드세요~`
            : `정성껏 준비한 [${dr.name}] 나왔습니다! 기운이 100% 차오르실 거예요!`,
          () => new THREE.Vector3(0, 2.15, -6.8),
          5.0,
          '#FFD166'
        );
        companionFriendActors.slice(0, heads - 1).forEach((ac, idx) => {
          setTimeout(() => {
            pushOverheadSpeechBubble(ac.spec.name, `우와 잘 마실게! [${dr.name}] 진짜 맛있다~!`, () => ac.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 4.2, '#80FFDB');
          }, 350 + idx * 250);
        });
        showToast(`[${dr.name}] ${heads}잔 시음! 기운 100% 완충 + 채집 행운 +${sa.gatherLuckPct}% 버프 적용!`);
      });
    });
  }

  function buildCocoContextualReply(userText) {
    const t = userText.toLowerCase();
    if (t.includes('추천') || t.includes('메뉴') || t.includes('차') || t.includes('음료') || t.includes('라떼') || t.includes('망고')) {
      return '오늘처럼 해류가 포근한 날엔 [진주 거품 해초 말차 라떼]나 달콤한 [황금 망고 크림 파르페]를 강력 추천드려요! 기운도 100% 차오른답니다~';
    }
    if (t.includes('고래') || t.includes('창문') || t.includes('현창') || t.includes('바다') || t.includes('경치')) {
      return '저기 북쪽 황동 현창 밖을 보세요! 방금 아기 대왕고래랑 은하수 만타가오리가 나란히 유영해 지나갔답니다~';
    }
    if (t.includes('날씨') || t.includes('스노우') || t.includes('우산') || t.includes('비')) {
      return '마린 스노우가 내릴 때 [발광 해파리 투명 우산]을 쓰고 T 키로 빙글 돌리면 플랑크톤 빛방울이 정말 환상적이에요!';
    }
    if (t.includes('수족관') || t.includes('물고기') || t.includes('화석') || t.includes('기증')) {
      return '마을 북쪽 아쿠아 생태 수족관에 루비 해마나 만타가오리를 기증해 보셨나요? 원통 수조 안에서 바로 헤엄친대요!';
    }
    if (t.includes('쿠폰') || t.includes('선물') || t.includes('나팔')) {
      return '소곤소곤~ 항해 보너스 창에 AQUA2026 이나 CORAL777 을 입력하시면 소라 나팔 선물이 쏟아진대요!';
    }
    if (t.includes('피곤') || t.includes('배고') || t.includes('힘들') || t.includes('기운')) {
      return '어머, 농사랑 심해 채집하느라 지치셨군요! 따끈한 유자 조개 티팟 한 잔 드시면 기운이 단번에 100% 회복될 거예요!';
    }
    if (t.includes('안녕') || t.includes('반가') || t.includes('코코')) {
      return '반가워요 손님~! 잠수함 전망 티하우스에서는 언제든 편하게 쉬어가세요. 오늘 코디도 참 멋지시네요!';
    }
    return `호호, "${userText}" 말씀이시군요! 현창 밖 심해 물결 소리를 들으며 도란도란 이야기 나누니 마음이 참 따스해져요~`;
  }

  function handlePlayerFreeChatMessage(msg) {
    pushOverheadSpeechBubble('나', msg, () => player.pos.clone().add(new THREE.Vector3(0, 2.05, 0)), 4.5, '#56CFE1');
    playAquariaSynthTone('bubble_pop', 680);

    const zone = getCurrentZone();
    if (zone === 'submarine_teahouse') {
      const reply = buildCocoContextualReply(msg);
      setTimeout(() => {
        pushOverheadSpeechBubble('티마스터 코코', reply, () => new THREE.Vector3(0, 2.15, -6.8), 5.5, '#FFD166');
      }, 520);
    }
    if (companionFriendActors.length > 0) {
      const pick = companionFriendActors[Math.floor(Math.random() * companionFriendActors.length)];
      setTimeout(() => {
        pushOverheadSpeechBubble(
          pick.spec.name,
          zone === 'submarine_teahouse' ? pick.spec.teahouseLine : pick.spec.greetLine,
          () => pick.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)),
          4.4,
          '#80FFDB'
        );
      }, 900);
    }
  }

  // ==================== STEP 7: 항해 보너스 센터 (7일 출석부 · 세계수 마일스톤 · 교환 쿠폰) & 해류 병편지 어항 코드 ====================
  function redeemAquariaCouponCode(rawInput) {
    const sa = ensureSocialAquariaState(state);
    const code = String(rawInput || '').trim().toUpperCase();
    if (!code) {
      showToast('교환 쿠폰 코드를 입력해 주세요! (예: AQUA2026)');
      return false;
    }
    const spec = AQUARIA_REDEEM_CODES[code];
    if (!spec) {
      showToast(`[${code}] 유효하지 않은 쿠폰 코드예요. (사용 가능: AQUA2026, CORAL777, MUNGCHIGIFT)`);
      return false;
    }
    if (sa.redeemedCoupons.includes(code)) {
      showToast(`[${code}] 이미 수령 완료한 쿠폰 코드입니다!`);
      return false;
    }
    sa.redeemedCoupons.push(code);
    if (spec.horns) sa.soraHorns += spec.horns;
    if (spec.dew) sa.pearlDew += spec.dew;
    if (spec.silk) sa.seaSilk += spec.silk;
    if (spec.crystals) sa.coralCrystals += spec.crystals;
    if (spec.stamps) sa.aquaStamps += spec.stamps;
    if (spec.coins) state.coins = (state.coins || 0) + spec.coins;
    if (spec.grantsHandProp) {
      const singleEntry = BOUTIQUE_SINGLE_ITEMS.find((x) => x.partId === spec.grantsHandProp);
      if (singleEntry && !sa.ownedSingleItems.includes(singleEntry.id)) {
        sa.ownedSingleItems.push(singleEntry.id);
      }
      if (state.avatar?.parts) {
        state.avatar.parts.hand_prop = spec.grantsHandProp;
        refreshAvatarVisuals?.();
      }
    }
    playAquariaSynthTone('fanfare');
    saveState();
    updateHUD?.();
    showToast(`쿠폰 [${code}] 교환 성공! 소라 나팔 +${spec.horns || 0} · 진주 이슬 +${spec.dew || 0} 지급 완료!`);
    return true;
  }

  function openVoyageBonusModal(tab = 'attendance') {
    const sa = ensureSocialAquariaState(state);
    const curTreeLv = Math.max(1, state.worldTree?.level || 1);
    const nextDay = Math.min(7, sa.attendanceClaimedDays.length + 1);
    const todayStr = new Date().toISOString().slice(0, 10);
    const alreadyCheckedToday = sa.lastAttendanceDate === todayStr && !state.devMode;

    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('sora_horn', 28)} <div><h3>아쿠아 항해 보너스 센터 & 쿠폰 교환소</h3><small>소라 나팔 ${sa.soraHorns}개 · 진주 이슬 ${sa.pearlDew} · 산호 세계수 Lv.${curTreeLv}</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-tab-row">
        <button type="button" class="aq-tab-btn ${tab === 'attendance' ? 'active' : ''}" data-bonus-tab="attendance">${render3DUIIcon('sora_horn', 20)} <span>7일 항해 출석부 (10나팔)</span></button>
        <button type="button" class="aq-tab-btn ${tab === 'milestones' ? 'active' : ''}" data-bonus-tab="milestones">${render3DUIIcon('world_tree', 20)} <span>산호 세계수 성장 보상</span></button>
        <button type="button" class="aq-tab-btn ${tab === 'coupon' ? 'active' : ''}" data-bonus-tab="coupon">${render3DUIIcon('gift', 20)} <span>교환 쿠폰 코드 입력</span></button>
      </div>
      <div class="aq-modal-body">
        ${tab === 'attendance' ? `
          <div class="aq-card-grid">
            ${VOYAGE_7DAY_ATTENDANCE.map((d) => {
              const claimed = sa.attendanceClaimedDays.includes(d.day);
              const canClaim = !claimed && d.day === nextDay && (!alreadyCheckedToday || sa.attendanceClaimedDays.length === 0);
              return `
                <div class="aq-item-card ${claimed ? 'is-owned' : ''}">
                  <div class="top">
                    <span class="thumb">${render3DUIIcon(d.iconKey, 36)}</span>
                    <div class="meta">
                      <span class="cat-pill">DAY ${d.day}</span>
                      <strong>${d.title}</strong>
                      <small>소라 나팔 +${d.horns} · 진주 이슬 +${d.dew} · +${d.coins}G ${d.bonusProp ? '· 한정 해파리 우산!' : ''}</small>
                    </div>
                  </div>
                  <div class="foot">
                    ${claimed
                      ? `<span class="done-badge">수령 완료</span>`
                      : `<button type="button" class="aq-primary-btn gold" data-claim-att="${d.day}" ${canClaim ? '' : 'disabled'}>${canClaim ? '오늘 출석 받기' : `${d.day}일차 대기`}</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : tab === 'milestones' ? `
          <div class="aq-card-grid">
            ${CORAL_WORLDTREE_MILESTONES.map((ms) => {
              const claimed = sa.claimedTreeMilestones.includes(ms.lv);
              const reached = curTreeLv >= ms.lv || state.devMode;
              return `
                <div class="aq-item-card ${claimed ? 'is-owned' : ''}">
                  <div class="top">
                    <span class="thumb">${render3DUIIcon(ms.iconKey, 36)}</span>
                    <div class="meta">
                      <span class="cat-pill">세계수 Lv.${ms.lv} 달성</span>
                      <strong>${ms.title}</strong>
                      <small>소라 나팔 +${ms.horns} · 진주 이슬 +${ms.dew} · +${ms.coins}G</small>
                    </div>
                  </div>
                  <div class="foot">
                    ${claimed
                      ? `<span class="done-badge">수령 완료</span>`
                      : `<button type="button" class="aq-primary-btn" data-claim-ms="${ms.lv}" ${reached ? '' : 'disabled'}>${reached ? '보상 받기' : `Lv.${ms.lv} 필요`}</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="aq-coupon-panel">
            <p>아쿠아리아 특별 항해 기념 쿠폰 코드를 입력하면 <strong>소라 나팔 소환권</strong>, <strong>진주 이슬</strong>, <strong>발광 해파리 투명 우산</strong>을 즉시 드립니다!</p>
            <div class="aq-coupon-form">
              <input type="text" id="aq-coupon-input" placeholder="쿠폰 코드 입력 (예: AQUA2026)" maxlength="24" />
              <button type="button" id="aq-coupon-submit" class="aq-primary-btn gold">교환하기</button>
            </div>
            <div class="aq-coupon-hints">
              <span>공식 기념 쿠폰 클릭 입력:</span>
              ${Object.values(AQUARIA_REDEEM_CODES).map((c) => {
                const used = sa.redeemedCoupons.includes(c.code);
                return `<button type="button" class="aq-ghost-btn" data-quick-coupon="${c.code}" ${used ? 'disabled' : ''}>${c.code} ${used ? '(완료)' : ''}</button>`;
              }).join('')}
            </div>
          </div>
        `}
      </div>
    `;

    const card = openSocialModalHTML(html);
    if (!card) return;

    card.querySelectorAll('[data-bonus-tab]').forEach((b) => {
      b.addEventListener('click', () => openVoyageBonusModal(b.dataset.bonusTab));
    });

    card.querySelectorAll('[data-claim-att]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = Number(btn.dataset.claimAtt);
        const spec = VOYAGE_7DAY_ATTENDANCE.find((x) => x.day === day);
        if (!spec || sa.attendanceClaimedDays.includes(day)) return;
        sa.attendanceClaimedDays.push(day);
        sa.lastAttendanceDate = todayStr;
        sa.soraHorns += spec.horns;
        sa.pearlDew += spec.dew;
        if (spec.bonusSilk) sa.seaSilk += spec.bonusSilk;
        if (spec.bonusCrystal) sa.coralCrystals += spec.bonusCrystal;
        state.coins = (state.coins || 0) + spec.coins;
        playAquariaSynthTone('fanfare');
        saveState();
        updateHUD?.();
        showToast(`${day}일차 항해 출석 완료! 소라 나팔 +${spec.horns}, 진주 이슬 +${spec.dew} 획득!`);
        openVoyageBonusModal('attendance');
      });
    });

    card.querySelectorAll('[data-claim-ms]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lv = Number(btn.dataset.claimMs);
        const spec = CORAL_WORLDTREE_MILESTONES.find((x) => x.lv === lv);
        if (!spec || sa.claimedTreeMilestones.includes(lv)) return;
        sa.claimedTreeMilestones.push(lv);
        sa.soraHorns += spec.horns;
        sa.pearlDew += spec.dew;
        state.coins = (state.coins || 0) + spec.coins;
        playAquariaSynthTone('fanfare');
        saveState();
        updateHUD?.();
        showToast(`산호 세계수 Lv.${lv} 마일스톤 달성 보상 수령! (소라 나팔 +${spec.horns})`);
        openVoyageBonusModal('milestones');
      });
    });

    card.querySelector('#aq-coupon-submit')?.addEventListener('click', () => {
      const val = card.querySelector('#aq-coupon-input')?.value;
      if (redeemAquariaCouponCode(val)) openVoyageBonusModal('coupon');
    });
    card.querySelectorAll('[data-quick-coupon]').forEach((b) => {
      b.addEventListener('click', () => {
        if (redeemAquariaCouponCode(b.dataset.quickCoupon)) openVoyageBonusModal('coupon');
      });
    });
  }

  function openDriftBottleModal() {
    const sa = ensureSocialAquariaState(state);
    const html = `
      <div class="aq-modal-header">
        <div class="ttl">${render3DUIIcon('drift_bottle', 28)} <div><h3>해류 병편지 어항 코드 & 테마 쇼케이스 어항 방문</h3><small>내 어항 초대 코드를 공유하거나, 추천 테마 어항 3곳으로 잠수 버스를 타고 놀러 가세요!</small></div></div>
        <button type="button" data-aq-modal-close class="aq-x-btn">닫기</button>
      </div>
      <div class="aq-modal-body">
        <div class="aq-my-bottle-box">
          <div>
            <span>내 해류 병편지 어항 초대 코드</span>
            <strong id="aq-my-code-txt">${sa.myAquariumCode}</strong>
          </div>
          <div class="btns">
            <button type="button" id="aq-copy-code-btn" class="aq-primary-btn">코드 복사</button>
            <button type="button" id="aq-toggle-pub-btn" class="aq-ghost-btn">어항 공개: ${sa.isAquariumPublic ? 'ON (방문 허용)' : 'OFF (비공개)'}</button>
          </div>
        </div>
        <div class="aq-coupon-form" style="margin:12px 0 16px;">
          <input type="text" id="aq-visit-code-inp" placeholder="방문할 어항 코드 입력 (예: AQUA-7721-GLACIER)" maxlength="24" />
          <button type="button" id="aq-visit-code-go" class="aq-primary-btn gold">잠수 버스로 방문</button>
        </div>
        <h4 style="margin:6px 0 10px;">추천 테마 쇼케이스 어항 3선</h4>
        <div class="aq-card-grid">
          ${SHOWCASE_THEME_AQUARIUMS.map((sh) => `
            <div class="aq-item-card">
              <div class="top">
                <span class="thumb">${render3DUIIcon(sh.iconKey, 40)}</span>
                <div class="meta">
                  <span class="cat-pill">${sh.code} · 공감 ${sh.likes}</span>
                  <strong>${sh.title}</strong>
                  <small>${sh.owner} · ${sh.badge}</small>
                </div>
              </div>
              <p class="desc">${sh.desc}</p>
              <div class="foot">
                <button type="button" class="aq-primary-btn gold" data-visit-showcase="${sh.id}">이 테마 어항 방문하기</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const card = openSocialModalHTML(html);
    if (!card) return;

    card.querySelector('#aq-copy-code-btn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText?.(sa.myAquariumCode).catch(() => {});
      showToast(`내 해류 병편지 코드 [${sa.myAquariumCode}]가 복사되었어요!`);
    });
    card.querySelector('#aq-toggle-pub-btn')?.addEventListener('click', () => {
      sa.isAquariumPublic = !sa.isAquariumPublic;
      saveState();
      openDriftBottleModal();
    });
    card.querySelector('#aq-visit-code-go')?.addEventListener('click', () => {
      const codeVal = card.querySelector('#aq-visit-code-inp')?.value;
      visitShowcaseThemeAquarium(codeVal);
    });
    card.querySelectorAll('[data-visit-showcase]').forEach((btn) => {
      btn.addEventListener('click', () => visitShowcaseThemeAquarium(btn.dataset.visitShowcase));
    });
  }

  // ==================== 프레임 틱 업데이트 & 카메라 오버라이드 ====================
  function tickAquariaSocialWorld(dt, tSec) {
    ensureSocialDOMOverlays();
    ensureMarineWeatherParticles();

    // 1) 마린 스노우 / 무지개 거품비 파티클 유영
    if (marineWeatherPoints && marineWeatherPoints.visible) {
      const sa = ensureSocialAquariaState(state);
      const posAttr = marineWeatherPoints.geometry.attributes.position;
      const fallSpeed = sa.marineWeather === 'bubble_rain' ? 2.6 : 1.15;
      for (let i = 0; i < posAttr.count; i++) {
        let x = posAttr.getX(i) + Math.sin(tSec * 1.4 + i) * dt * 0.35;
        let y = posAttr.getY(i) - fallSpeed * dt;
        let z = posAttr.getZ(i) + Math.cos(tSec * 1.2 + i) * dt * 0.35;
        if (y < player.pos.y - 1.0) {
          y = player.pos.y + 15.0;
          x = player.pos.x + (Math.random() - 0.5) * 38;
          z = player.pos.z + (Math.random() - 0.5) * 38;
        }
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }

    // 2) 수족관 원통 메인 수조 & 유리 터널 기증 어류 실시간 3D 유영
    const zone = getCurrentZone();
    if (zone === 'grand_aquarium') {
      for (const sw of liveTankSwimmers) {
        const ang = sw.phase + tSec * sw.speed;
        const nx = sw.centerX + Math.cos(ang) * sw.radiusX;
        const nz = sw.centerZ + Math.sin(ang) * sw.radiusZ;
        const ny = sw.baseY + Math.sin(tSec * 1.8 + sw.phase) * 0.35;
        const dx = -Math.sin(ang) * sw.radiusX * sw.speed;
        const dz = Math.cos(ang) * sw.radiusZ * sw.speed;
        sw.mesh.position.set(nx, ny, nz);
        sw.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }

    // 3) 산호초 등불 야시장: 해파리 등불 둥실거림 & AI 여행자 산책
    if (zone === 'coral_night_market') {
      for (const lt of nightMarketLanterns) {
        lt.group.position.y = lt.baseY + Math.sin(tSec * 1.7 + lt.phase) * 0.24;
      }
      const nowMs = performance.now();
      for (const tr of nightMarketTravelers) {
        tr.orbitAngle += tr.speed * dt;
        const nx = Math.cos(tr.orbitAngle) * tr.orbitRadius;
        const nz = Math.sin(tr.orbitAngle) * tr.orbitRadius + 2.0;
        const dx = nx - tr.mesh.position.x;
        const dz = nz - tr.mesh.position.z;
        tr.mesh.position.set(nx, 0, nz);
        if (Math.hypot(dx, dz) > 0.0005) {
          tr.mesh.rotation.y = Math.atan2(dx, dz);
        }
        applyAvatarJointAnimation(tr.mesh, { moving: true, horizontalSpeed: 2.2, activeTool: 'hand' }, nowMs);
      }
    }

    // 4) 잠수함 전망 티하우스: 현창 밖 대왕고래 & 만타가오리 실시간 유영
    if (zone === 'submarine_teahouse') {
      for (const os of teahouseOutsideSwimmers) {
        os.mesh.position.x += os.speedX * dt;
        if (os.speedX > 0 && os.mesh.position.x > os.spanX) os.mesh.position.x = -os.spanX;
        if (os.speedX < 0 && os.mesh.position.x < -os.spanX) os.mesh.position.x = os.spanX;
        os.mesh.position.y = os.baseY + Math.sin(tSec * 1.4 + os.phase) * 0.42;
        os.mesh.rotation.y = os.speedX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      }
    }

    // 5) 소라톡 초대 동행 친구 플레이어 따라다니기
    for (const ac of companionFriendActors) {
      if (ac.pinnedSeat || organGame.active || pufferGame.active) {
        ac.group.position.y = Math.abs(Math.sin(tSec * 3.8 + ac.bobSeed)) * (organGame.active ? 0.22 : 0.04);
        continue;
      }
      const tx = player.pos.x + Math.cos(ac.followOffsetAngle) * 2.25;
      const tz = player.pos.z + Math.sin(ac.followOffsetAngle) * 2.25;
      const dx = tx - ac.group.position.x;
      const dz = tz - ac.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        const step = Math.min(dist, dt * 4.6);
        ac.group.position.x += (dx / dist) * step;
        ac.group.position.z += (dz / dist) * step;
        ac.group.rotation.y = Math.atan2(dx, dz);
      }
    }

    // 6) 머리 위 3D 말풍선 화면 좌표 투영 업데이트
    if (speechBubbles.length > 0) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      speechBubbles = speechBubbles.filter((b) => {
        b.remain -= dt;
        if (b.remain <= 0) {
          b.el?.remove();
          return false;
        }
        const wp = b.getWorldPos ? b.getWorldPos() : player.pos.clone();
        const proj = wp.clone().project(camera);
        if (proj.z > 1) {
          b.el.style.display = 'none';
        } else {
          b.el.style.display = 'flex';
          const sx = (proj.x * 0.5 + 0.5) * vw;
          const sy = (-proj.y * 0.5 + 0.5) * vh;
          b.el.style.left = `${sx}px`;
          b.el.style.top = `${sy}px`;
        }
        return true;
      });
    }

    // 7) STEP 4: 산호 파이프 오르간 합주 미니게임 진행 & 카메라 연출
    if (organGame.active) {
      organGame.elapsed += dt;
      for (const pm of organPedalMeshes) {
        if (pm.pulse > 0) {
          pm.pulse = Math.max(0, pm.pulse - dt * 4.5);
          pm.group.scale.setScalar(1.0 + pm.pulse * 0.22);
        }
      }

      for (const nt of organGame.notes) {
        if (nt.judged) continue;
        const timeLeft = nt.hitTime - organGame.elapsed;
        if (timeLeft < -0.35) {
          nt.judged = true;
          nt.mesh.visible = false;
          if (nt.domEl) nt.domEl.style.display = 'none';
          organGame.missCnt++;
          organGame.combo = 0;
          updateOrganHUDLabels('MISS...', '#FF8FA3');
          continue;
        }
        const visibleWindow = 2.6;
        if (timeLeft <= visibleWindow) {
          nt.mesh.visible = true;
          const prog = 1 - (timeLeft / visibleWindow);
          nt.mesh.position.y = THREE.MathUtils.lerp(6.4, 0.48, prog);
          if (nt.domEl) {
            nt.domEl.style.display = 'block';
            nt.domEl.style.top = `${Math.min(96, Math.max(2, prog * 86))}%`;
          }
        } else {
          nt.mesh.visible = false;
          if (nt.domEl) nt.domEl.style.display = 'none';
        }
      }

      if (organGame.feverActive && organWhaleFeverMesh) {
        organWhaleFeverMesh.visible = true;
        organWhaleFeverMesh.position.x += dt * 3.8;
        if (organWhaleFeverMesh.position.x > 18) organWhaleFeverMesh.position.x = -18;
        organWhaleFeverMesh.position.y = 7.6 + Math.sin(tSec * 2.2) * 0.55;
        organWhaleFeverMesh.rotation.y = Math.PI * 0.5;
      }

      camera.position.lerp(new THREE.Vector3(0, 4.2, -2.2), Math.min(1, dt * 6));
      camera.lookAt(0, 2.1, -11.6);

      if (organGame.elapsed >= organGame.duration) {
        stopCoralOrganSymphony(true);
      }
      return true;
    }

    // 8) STEP 5: 선장 테이블 황금 복어 풍선 실시간 부풀기(1.0x -> 2.2x) & AI 턴 & 카메라 연출
    if (pufferGame.active) {
      if (captainPufferMesh) {
        const ratio = Math.min(1, pufferGame.pressure / pufferGame.maxPressure);
        const targetScale = 1.0 + Math.pow(ratio, 1.35) * 1.25; // 1.0x -> 2.25x!
        const tremble = ratio >= 0.6 ? Math.sin(tSec * (24 + ratio * 30)) * 0.06 * ratio : 0;
        const curS = THREE.MathUtils.lerp(captainPufferMesh.scale.x, targetScale, Math.min(1, dt * 8));
        captainPufferMesh.scale.set(curS + tremble, curS - tremble * 0.6, curS + tremble);
        captainPufferMesh.position.y = 1.55 + ratio * 0.35 + Math.sin(tSec * 4.5) * 0.05;
        captainPufferMesh.rotation.y += dt * (0.9 + ratio * 2.4);
      }

      if (pufferGame.waitingForAI && pufferGame.explodingTimer <= 0) {
        pufferGame.aiTimer -= dt;
        if (pufferGame.aiTimer <= 0) {
          pufferGame.waitingForAI = false;
          const aiSeat = pufferGame.seats[pufferGame.turnIndex];
          if (aiSeat && !aiSeat.isPlayer) {
            // AI가 한계(10)를 넘지 않는 안전한 카드를 우선 선택!
            const safeCards = aiSeat.hand.filter((c) => pufferGame.pressure + c.add <= pufferGame.maxPressure);
            const chosen = safeCards.length > 0
              ? safeCards[Math.floor(Math.random() * safeCards.length)]
              : aiSeat.hand[0];
            playPufferCard(pufferGame.turnIndex, chosen.uid);
          }
        }
      }

      camera.position.lerp(new THREE.Vector3(-11.2, 4.35, 6.85), Math.min(1, dt * 6));
      camera.lookAt(-11.2, 1.35, 2.5);
      return true;
    }

    // 9) STEP 2: 10초 실시간 3D 수중 런웨이 PV 카메라
    if (runwayPV.active) {
      runwayPV.elapsed += dt;
      const p = runwayPV.elapsed / runwayPV.duration;
      const ang = -0.6 + p * Math.PI * 1.4;
      const dist = THREE.MathUtils.lerp(2.5, 3.3, Math.sin(p * Math.PI));
      camera.position.set(
        player.pos.x + Math.sin(ang) * dist,
        player.pos.y + THREE.MathUtils.lerp(1.05, 1.55, p),
        player.pos.z + Math.cos(ang) * dist
      );
      camera.lookAt(player.pos.x, player.pos.y + 1.05, player.pos.z);
      if (Math.random() < 0.25) {
        spawnBurst?.(player.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.8, 0.2 + Math.random() * 1.6, (Math.random() - 0.5) * 1.8)), runwayPV.setSpec?.auraHex || '#80FFDB', 3);
      }
      if (runwayPV.elapsed >= runwayPV.duration) {
        stopUnderwaterRunwayPV();
      }
      return true;
    }

    return false;
  }

  // ==================== 근접 상호작용 탐색 & 실행 ====================
  function findNearestSocialInteractable(pos, maxExtra = 0) {
    let best = null;
    let bestD = Infinity;
    for (const obj of socialInteractables) {
      if (!obj?.userData?.socialInteract) continue;
      const rad = (obj.userData.interactRadius || 3.2) + maxExtra;
      const d = Math.hypot(pos.x - obj.position.x, pos.z - obj.position.z);
      if (d <= rad && d < bestD) {
        bestD = d;
        best = obj;
      }
    }
    return best;
  }

  function handleSocialInteractable(obj) {
    if (!obj?.userData?.socialInteract) return false;
    const act = obj.userData.socialInteract;

    if (act === 'enter_grand_aquarium') {
      enterGrandAquariumZone();
      return true;
    }
    if (act === 'open_submarine_bus_terminal') {
      openSubmarineBusTerminalModal();
      return true;
    }
    if (act === 'open_aquarium_donation_desk') {
      openGrandAquariumModal('donate');
      return true;
    }
    if (act === 'open_boutique_mannequin') {
      openGrandAquariumModal('boutique', obj.userData.outfitSetId);
      return true;
    }
    if (act === 'exit_to_village') {
      returnToMyAquariumVillage(obj.userData.returnPos);
      return true;
    }
    if (act === 'start_coral_organ_symphony') {
      startCoralOrganSymphony();
      return true;
    }
    if (act === 'start_puffer_pop_table') {
      startPufferPopTable();
      return true;
    }
    if (act === 'open_teahouse_room_selector') {
      openTeahouseRoomSelectorModal();
      return true;
    }
    if (act === 'open_teahouse_order_modal') {
      openTeahouseOrderModal();
      return true;
    }
    if (act === 'exit_teahouse') {
      enterCoralNightMarketZone();
      return true;
    }
    if (act === 'traveler_rps_or_greet') {
      const rpsIds = ['rps_crab', 'rps_shell_rock', 'rps_starfish'];
      const pick = rpsIds[Math.floor(Math.random() * rpsIds.length)];
      performAquaEmoteOrRPS(pick, {
        name: obj.userData.travelerName || '바다 여행자',
        getPos: () => obj.position.clone().add(new THREE.Vector3(0, 2.0, 0)),
        mesh: obj
      });
      return true;
    }
    if (act === 'friend_companion_talk') {
      const fSpec = obj.userData.friendSpec;
      const rpsIds = ['rps_crab', 'rps_shell_rock', 'rps_starfish'];
      performAquaEmoteOrRPS(rpsIds[Math.floor(Math.random() * rpsIds.length)], {
        name: fSpec?.name || '이웃 친구',
        getPos: () => obj.position.clone().add(new THREE.Vector3(0, 2.0, 0)),
        mesh: obj
      });
      return true;
    }
    return false;
  }

  return {
    ensureSocialDOMOverlays,
    syncSocialHUDWidgets,
    buildVillageExteriorLandmarks,
    buildGrandAquariumInteriorWorld,
    buildCoralNightMarketWorld,
    buildSubmarineTeahouseWorld,
    tickAquariaSocialWorld,
    findNearestSocialInteractable,
    handleSocialInteractable,
    enterGrandAquariumZone,
    enterCoralNightMarketZone,
    enterSubmarineTeahouseZone,
    returnToMyAquariumVillage,
    openGrandAquariumModal,
    openTreasureSummonModal,
    openSubmarineBusTerminalModal,
    openSoraTalkModal,
    openTeahouseRoomSelectorModal,
    openTeahouseOrderModal,
    openVoyageBonusModal,
    openDriftBottleModal,
    redeemAquariaCouponCode,
    triggerJellyfishUmbrellaSpin,
    triggerHandheldToyAction,
    cycleMarineWeather,
    startUnderwaterRunwayPV,
    isSocialMinigameOrCutsceneActive: () => organGame.active || pufferGame.active || runwayPV.active,
    getActiveGatherLuckMultiplier: () => {
      const sa = ensureSocialAquariaState(state);
      return sa.gatherLuckBuffUntil > Date.now() ? (1 + (sa.gatherLuckPct || 35) / 100) : 1.0;
    },
    clearVillageSocialInteractables: () => {
      socialInteractables = [];
    }
  };
}
