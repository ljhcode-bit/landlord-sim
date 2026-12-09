// petit-production-readiness.js — v64 상용 출시 직전 5대 런타임 사각지대 방어 모듈
// STEP 1: Adaptive Quality Governor (DPR <= 2.0 · 60f FPS < 42 자동 경량화 · 구역별 컬링)
// STEP 2: Tab-Switch Lifecycle & Audio Resume Shield (dt <= 0.05 · document.hidden 자동 일시정지)
// STEP 3: Audio Mastering (55ms Polyphony Limiter · 0.94~1.06 Pitch Variance · 0.6s Spatial Lowpass Crossfade)
// STEP 4: Offline Return Rent Receipt (15m~12h 캡 · 역행 방어) & Lossless Checksum Save Backup Code
// STEP 5: 3D Landmark Floating Signboards & 12s Idle Breadcrumb Guidance

import {
  BUS_STOP_LANDING_POS,
  EAST_SPA_DOOR_POS,
  SOUTH_VIP_DOOR_POS,
  LEGACY_VAULT_POS,
  ATLANTIS_MONOLITH_POS,
  getSagaPassiveIncomeMultiplier
} from './petit-saga-story-data.js';
import { applyEconomySoftCap } from './petit-hyper-addiction-data.js';

// ==================== STEP 1: Adaptive Quality Governor & Zone Isolation Culling ====================
export const MAX_MOBILE_DPR = 2.0;

export function getSafeDevicePixelRatio() {
  const raw = (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1.0;
  return Math.min(Math.max(1.0, raw), MAX_MOBILE_DPR);
}

export function createAdaptiveQualityGovernor() {
  const samples = [];
  let lowPowerMode = false;
  let frameCounter = 0;

  return {
    recordFrameDt(dt) {
      if (!Number.isFinite(dt) || dt <= 0.0005) return;
      const fps = 1 / dt;
      samples.push(Math.min(120, fps));
      if (samples.length > 60) samples.shift();
      frameCounter++;

      if (samples.length >= 60) {
        const avgFps = samples.reduce((a, b) => a + b, 0) / samples.length;
        if (!lowPowerMode && avgFps < 42) lowPowerMode = true;
        else if (lowPowerMode && avgFps >= 52) lowPowerMode = false;
      }
    },
    isLowPowerMode: () => lowPowerMode,
    getParticleDensityScale: () => (lowPowerMode ? 0.5 : 1.0),
    shouldUpdateShadowsThisFrame: () => (!lowPowerMode || (frameCounter % 2 === 0)),
    applyZoneIsolationCulling(currentZone, { worldGroup, deepSeaGroup, indoorGroup }) {
      if (worldGroup) worldGroup.visible = (currentZone === 'planet');
      if (deepSeaGroup) deepSeaGroup.visible = (currentZone === 'deep_sea_reef');
      if (indoorGroup) indoorGroup.visible = (currentZone === 'indoor');
    }
  };
}

// ==================== STEP 2: Lifecycle Tab-Switch Shield & Audio Auto-Resume ====================
export function installLifecycleAndAudioShield({ onPauseChange, resumeAudioFn } = {}) {
  let paused = false;
  let hiddenAtMs = 0;

  const setPaused = (next) => {
    paused = Boolean(next);
    onPauseChange?.(paused);
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenAtMs = Date.now();
        setPaused(true);
      } else {
        const awaySec = hiddenAtMs > 0 ? (Date.now() - hiddenAtMs) * 0.001 : 0;
        hiddenAtMs = 0;
        resumeAudioFn?.();
        // 5초 이상 백그라운드였다가 복귀 시 자동 일시정지 배너 표출 후 클릭으로 재개, 짧으면 즉시 재개
        if (awaySec < 5) {
          setPaused(false);
        } else {
          const ov = document.getElementById('pp-auto-pause-overlay');
          if (ov) ov.classList.remove('hidden');
          else setPaused(false);
        }
      }
    });

    document.addEventListener('pointerdown', () => {
      resumeAudioFn?.();
    }, { passive: true });
  }

  return {
    isPaused: () => paused,
    resumeNow: () => {
      document.getElementById('pp-auto-pause-overlay')?.classList.add('hidden');
      resumeAudioFn?.();
      setPaused(false);
    }
  };
}

// ==================== STEP 3: Audio Polyphony Throttle & Organic Pitch Variance ====================
export function createAudioMasteringGuard(minIntervalMs = 55) {
  const lastPlayedAt = new Map();
  return {
    shouldAllowSfx(sfxId, nowMs = Date.now()) {
      const prev = lastPlayedAt.get(sfxId) || 0;
      if (nowMs - prev < minIntervalMs) return false;
      lastPlayedAt.set(sfxId, nowMs);
      return true;
    },
    getOrganicPitchMult(rng = Math.random) {
      // 0.94 ~ 1.06 유기적 미세 피치 변조
      return Number((0.94 + rng() * 0.12).toFixed(4));
    }
  };
}

// ==================== STEP 4A: Offline Return Rent Summary (15m ~ 12h Cap & Clock-Rollback Guard) ====================
export const OFFLINE_MIN_MINUTES = 15;
export const OFFLINE_MAX_MINUTES = 12 * 60; // 12시간 최대 누적 캡

export function computeOfflineRentSummary(state, nowMs = Date.now()) {
  const lastSavedMs = Number(state?.lastSavedAt || 0);
  if (!Number.isFinite(lastSavedMs) || lastSavedMs <= 0) {
    return { eligible: false, elapsedMin: 0, coins: 0, dew: 0, headline: '' };
  }
  const diffMs = nowMs - lastSavedMs;
  // 시스템 시계 역행 조작 방어 (음수 또는 15분 미만)
  if (diffMs < OFFLINE_MIN_MINUTES * 60 * 1000) {
    return { eligible: false, elapsedMin: Math.max(0, Math.floor(diffMs / 60000)), coins: 0, dew: 0, headline: '' };
  }

  const clampedMin = Math.min(OFFLINE_MAX_MINUTES, Math.floor(diffMs / 60000));
  const hours = clampedMin / 60;
  const placedCount = Array.isArray(state?.planetPlaced) ? state.planetPlaced.length : 0;
  const treeLv = Math.max(1, Number(state?.worldTree?.level) || 1);
  const charmStars = Math.min(20, Math.floor(treeLv * 0.5 + placedCount * 0.25));
  const residents = Array.isArray(state?.saga?.unlockedResidents) ? state.saga.unlockedResidents : ['mungchi'];
  const staffBonus = 1.0 + Math.min(1.5, Math.max(0, residents.length - 1) * 0.25);
  const mult = applyEconomySoftCap(getSagaPassiveIncomeMultiplier(state || {}));

  // 시간당 기본 임대 수익: (140 + 매력도*45 + 가구수*12) × 직원보너스 × 소프트캡 배수
  const hourlyCoins = (140 + charmStars * 45 + placedCount * 12) * staffBonus * Math.min(4.5, mult);
  const earnedCoins = Math.max(50, Math.round(hourlyCoins * hours));
  const earnedDew = Math.max(1, Math.min(45, Math.floor(hours * 2.2)));

  const leadStaff = residents.includes('kang_shark')
    ? '앞치마 입은 강상어'
    : (residents.includes('bella') ? '벨라 총지배인' : '해달 대장 뭉치');
  const hInt = Math.floor(clampedMin / 60);
  const mInt = clampedMin % 60;
  const timeLabel = hInt > 0 ? `${hInt}시간 ${mInt}분` : `${mInt}분`;

  return {
    eligible: true,
    elapsedMin: clampedMin,
    timeLabel,
    coins: earnedCoins,
    dew: earnedDew,
    leadStaff,
    headline: `사장님 안 계신 ${timeLabel} 동안 ${leadStaff}가 접시 닦고 관광객을 받아 ${earnedCoins.toLocaleString('ko-KR')} 코인을 모아뒀습니다요!`
  };
}

// ==================== STEP 4B: Lossless Checksum Save Backup Code (Export / Import) ====================
function fnv1a32Hex(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

function toBase64Utf8(str) {
  if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeSaveBackupCode(stateObj) {
  const json = JSON.stringify(stateObj || {});
  const checksum = fnv1a32Hex(json);
  const b64 = toBase64Utf8(json);
  return `AQUARIA1:${checksum}:${b64}`;
}

export function decodeSaveBackupCode(codeStr) {
  if (typeof codeStr !== 'string') return { ok: false, error: '유효하지 않은 백업 코드 형식입니다.' };
  const trimmed = codeStr.trim();
  const parts = trimmed.split(':');
  if (parts.length !== 3 || parts[0] !== 'AQUARIA1') {
    return { ok: false, error: 'AQUARIA1 백업 코드 헤더가 일치하지 않습니다.' };
  }
  const [, expectedHex, b64] = parts;
  try {
    const json = fromBase64Utf8(b64);
    const actualHex = fnv1a32Hex(json);
    if (actualHex !== expectedHex) {
      return { ok: false, error: '백업 코드가 손상되었거나 일부 글자가 누락되었습니다.' };
    }
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: '복원된 세이브 데이터가 비어 있습니다.' };
    }
    return { ok: true, data: parsed };
  } catch (e) {
    return { ok: false, error: `백업 코드 해석 실패: ${e.message}` };
  }
}

// ==================== STEP 5: 3D Landmark Floating Signboards & 12s Idle Breadcrumb ====================
export const LANDMARK_SIGNBOARD_SPECS = [
  { id: 'west_greenhouse', label: '서쪽 온실 농장', x: -56.4, z: 0.0, unlockEp: 's1_ep1', lockHint: '강상어 1차 이자 상환 시 개방!' },
  { id: 'northeast_airlock', label: '심해 잠수 에어록', x: 39.2, z: -39.2, unlockEp: 's1_ep1', lockHint: '1-1화 완료 후 심해 출항 개방!' },
  { id: 'bus_stop', label: '노란 잠수 버스 정류장', x: BUS_STOP_LANDING_POS.x, z: BUS_STOP_LANDING_POS.z, unlockEp: null, lockHint: '' },
  { id: 'legacy_vault', label: '5중 유산 금고', x: LEGACY_VAULT_POS.x, z: LEGACY_VAULT_POS.z, unlockEp: null, lockHint: '' },
  { id: 'east_spa_dome', label: '2호 네온 스파 돔', x: EAST_SPA_DOOR_POS.x, z: EAST_SPA_DOOR_POS.z, unlockEp: 's2_ep1', lockHint: '시즌 2 벨라 여왕 M&A 승리 시 개방!' },
  { id: 'south_vip_dome', label: '3호 VIP 연회장 돔', x: SOUTH_VIP_DOOR_POS.x, z: SOUTH_VIP_DOOR_POS.z, unlockEp: 's2_ep3', lockHint: '시즌 2 르블랑 백작 M&A 승리 시 개방!' },
  { id: 'atlantis_monolith', label: '아틀란티스 석문', x: ATLANTIS_MONOLITH_POS.x, z: ATLANTIS_MONOLITH_POS.z, unlockEp: 's3_ep1', lockHint: '시즌 3 5중 유산 금고 개방 시 각성!' }
];

export function createIdleBreadcrumbTracker(thresholdSec = 12.0) {
  let idleSec = 0;
  let firedOnce = false;
  return {
    tick(dt, { isMoving, hasOpenModal, isSeason1 }) {
      if (!isSeason1 || isMoving || hasOpenModal) {
        idleSec = 0;
        firedOnce = false;
        return false;
      }
      idleSec += dt;
      if (idleSec >= thresholdSec && !firedOnce) {
        firedOnce = true;
        return true; // 12초 정지 시 은은한 발밑 가이드 라인 자동 발동!
      }
      return false;
    },
    reset() {
      idleSec = 0;
      firedOnce = false;
    }
  };
}
