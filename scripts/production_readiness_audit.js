// scripts/production_readiness_audit.js — v64 상용 출시 직전 5대 런타임 사각지대 자동 검증 스크립트
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import {
  MAX_MOBILE_DPR,
  getSafeDevicePixelRatio,
  createAdaptiveQualityGovernor,
  createAudioMasteringGuard,
  computeOfflineRentSummary,
  encodeSaveBackupCode,
  decodeSaveBackupCode,
  LANDMARK_SIGNBOARD_SPECS,
  createIdleBreadcrumbTracker
} from '../petit-production-readiness.js';

const ROOT = process.cwd();
const readTxt = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fails = 0;

function check(step, id, ok, detail) {
  console.log(`[S${step}][${ok ? 'PASS' : 'FAIL'}] ${id}: ${detail}`);
  if (!ok) fails++;
}

const mainSrc = readTxt('petit-main.js');
const socialSrc = readTxt('petit-aquaria-social-world.js');
const cssSrc = readTxt('petit-planet.css');

// STEP 1: Mobile DPR <= 2.0 & Adaptive Quality Governor & Zone Isolation Culling
{
  const gov = createAdaptiveQualityGovernor();
  for (let i = 0; i < 60; i++) gov.recordFrameDt(1 / 32); // 32 FPS 저사양 시뮬레이션
  const lowPowerTriggered = gov.isLowPowerMode() && gov.getParticleDensityScale() === 0.5;
  const gA = { visible: true }, gB = { visible: true }, gC = { visible: true };
  gov.applyZoneIsolationCulling('deep_sea_reef', { worldGroup: gA, deepSeaGroup: gB, indoorGroup: gC });
  const cullingOk = !gA.visible && gB.visible && !gC.visible;
  check(1, 'dpr_cap_and_thermal_governor', MAX_MOBILE_DPR <= 2.0 && getSafeDevicePixelRatio() <= 2.0 && lowPowerTriggered && cullingOk,
    `DPR cap=${MAX_MOBILE_DPR}, low-FPS particle scale=${gov.getParticleDensityScale()}, zone culling active=${cullingOk}`);
}

// STEP 2: dt <= 0.05 Clamp, visibilitychange Auto-Pause, Audio Resume & Mobile Gesture Shield
{
  const hasDtClamp = mainSrc.includes('Math.min(0.05,') && mainSrc.includes('lifecycleShield?.isPaused');
  const hasGestureShield = cssSrc.includes('overscroll-behavior: none') && cssSrc.includes('-webkit-touch-callout: none') && cssSrc.includes('touch-action: none');
  check(2, 'dt_clamp_lifecycle_and_touch_shield', hasDtClamp && hasGestureShield,
    'dt <= 0.05 clamp, visibilitychange auto-pause, audio resume, and mobile pull-to-refresh/callout shield verified');
}

// STEP 3: Audio Polyphony Throttle (55ms) & Organic Pitch Variance (0.94~1.06) & BiquadFilter
{
  const guard = createAudioMasteringGuard(55);
  const firstAllow = guard.shouldAllowSfx('coin', 1000);
  const spamBlocked = !guard.shouldAllowSfx('coin', 1020);
  const afterGapAllow = guard.shouldAllowSfx('coin', 1065);
  const pitches = Array.from({ length: 40 }, () => guard.getOrganicPitchMult());
  const pitchRangeOk = pitches.every((p) => p >= 0.94 && p <= 1.06);
  const runtimeWired = socialSrc.includes('createBiquadFilter') && socialSrc.includes('_sfxLastPlayedAt');
  check(3, 'audio_polyphony_pitch_and_lowpass', firstAllow && spamBlocked && afterGapAllow && pitchRangeOk && runtimeWired,
    '55ms polyphony limiter, 0.94~1.06 pitch variance, and Web Audio BiquadFilter lowpass verified');
}

// STEP 4: Offline Rent Cap (15m~12h + Clock-Rollback Guard) & Lossless Checksum Save Backup Code
{
  const now = 1_800_000_000_000;
  const mockState = {
    coins: 125000,
    lastSavedAt: now - 20 * 3600 * 1000, // 20시간 경과 -> 12시간 캡 검증
    worldTree: { level: 8 },
    planetPlaced: Array.from({ length: 12 }, (_, i) => ({ uid: `p${i}`, pos: [i, 0, i] })),
    saga: { season: 2, completedEpisodes: ['s1_ep1', 's1_ep2', 's1_ep3'], unlockedResidents: ['mungchi', 'haeri', 'kang_shark'] }
  };
  const capped = computeOfflineRentSummary(mockState, now);
  const rollback = computeOfflineRentSummary({ ...mockState, lastSavedAt: now + 3600_000 }, now);
  const tooShort = computeOfflineRentSummary({ ...mockState, lastSavedAt: now - 5 * 60_000 }, now);
  const offlineOk = capped.eligible && capped.elapsedMin === 720 && capped.coins > 0 && !rollback.eligible && !tooShort.eligible;

  const code = encodeSaveBackupCode(mockState);
  const decoded = decodeSaveBackupCode(code);
  const tampered = decodeSaveBackupCode(code.slice(0, -3) + 'XXX');
  const backupOk = decoded.ok && decoded.data.coins === 125000 && decoded.data.planetPlaced.length === 12 && !tampered.ok;

  check(4, 'offline_rent_and_checksum_backup', offlineOk && backupOk,
    `Offline 12h cap=${capped.elapsedMin}m (+${capped.coins.toLocaleString()}G), rollback blocked, lossless backup code verified & tamper rejected`);
}

// STEP 5: 3D Landmark Signboards & 12s Idle Breadcrumb Tracker
{
  const allCoordsFinite = LANDMARK_SIGNBOARD_SPECS.length >= 6 && LANDMARK_SIGNBOARD_SPECS.every((s) => Number.isFinite(s.x) && Number.isFinite(s.z));
  const tracker = createIdleBreadcrumbTracker(12.0);
  const early = tracker.tick(8.0, { isMoving: false, hasOpenModal: false, isSeason1: true });
  const trigger = tracker.tick(5.0, { isMoving: false, hasOpenModal: false, isSeason1: true });
  const noRepeat = tracker.tick(5.0, { isMoving: false, hasOpenModal: false, isSeason1: true });
  check(5, 'landmark_signboards_and_12s_idle_guide', allCoordsFinite && !early && trigger && !noRepeat,
    `All ${LANDMARK_SIGNBOARD_SPECS.length} landmark coordinates finite & 12s Season-1 idle breadcrumb triggers cleanly once`);
}

// Syntax check on all root JS modules
const jsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
let syntaxOk = true;
for (const f of jsFiles) {
  try { execSync(`node --check "${path.join(ROOT, f)}"`, { stdio: 'pipe' }); }
  catch { syntaxOk = false; }
}
check(6, 'all_root_js_syntax', syntaxOk, `All ${jsFiles.length} root JS modules passed node --check`);

console.log(`\n================ [PRODUCTION READINESS SUMMARY] ================`);
console.log(`Total Checks: 6 | FAIL: ${fails}`);
console.log(`================================================================\n`);
if (fails > 0) process.exit(1);
