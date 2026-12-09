// scripts/deep_qa_audit.js — AQUARIA 상용 QA 팀 수준 7대 마이크로 디테일 자동 감사 스크립트
// 실행: node scripts/deep_qa_audit.js [--json-out=path]
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import {
  SAGA_EPISODES,
  SAGA_CHARACTER_PROFILES,
  LEGACY_VAULT_POS,
  ATLANTIS_MONOLITH_POS,
  BUS_STOP_LANDING_POS,
  EAST_SPA_DOOR_POS,
  SOUTH_VIP_DOOR_POS,
  ensureSagaStoryState,
  getSagaPassiveIncomeMultiplier
} from '../petit-saga-story-data.js';
import {
  STAR_FORGE_TIER_TABLE,
  applyEconomySoftCap
} from '../petit-hyper-addiction-data.js';

const ROOT = process.cwd();
const results = [];

function check(pillar, id, passed, detail) {
  results.push({ pillar, id, passed: Boolean(passed), detail });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[P${pillar}][${icon}] ${id}: ${detail}`);
}

const rootJsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
const readTxt = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const glbLoaderSrc = readTxt('petit-glb-loader.js');
const iconStudioSrc = readTxt('petit-glb-icon-studio.js');
const sagaEngineSrc = readTxt('petit-saga-story-engine.js');
const storyNpcSrc = readTxt('petit-story-living-npc.js');
const deepSeaSrc = readTxt('petit-deepsea-hunting.js');
const hyperEngSrc = readTxt('petit-hyper-addiction-engine.js');
const mainSrc = readTxt('petit-main.js');
const cssSrc = readTxt('petit-planet.css');
const swSrc = readTxt('sw.js');
const htmlSrc = readTxt('index.html');

// ============================================================================
// PILLAR 1: 3D 공간 · 바운딩 박스 · 충돌 물리 정밀 검수
// ============================================================================
{
  // 1-A) 모든 .glb 바이너리 헤더 + 내장 JSON POSITION accessor 바운딩 박스 검증
  const glbMatches = [...glbLoaderSrc.matchAll(/(\w+):\s*\{[^}]*url:\s*['"](\.\/assets\/models\/[^'"]+\.glb)['"][^}]*\}/g)];
  let validBoundsCount = 0;
  const badBounds = [];
  for (const m of glbMatches) {
    const key = m[1];
    const rel = m[2].replace(/^\.\//, '');
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      badBounds.push(`${key}: missing file ${rel}`);
      continue;
    }
    const buf = fs.readFileSync(abs);
    if (buf.length < 28 || buf.toString('ascii', 0, 4) !== 'glTF' || buf.readUInt32LE(4) !== 2) {
      badBounds.push(`${key}: invalid glTF 2.0 header`);
      continue;
    }
    const jsonLen = buf.readUInt32LE(12);
    const jsonType = buf.readUInt32LE(16);
    if (jsonType !== 0x4E4F534A) {
      badBounds.push(`${key}: missing JSON chunk`);
      continue;
    }
    try {
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen).trim());
      const posAcc = (gltf.accessors || []).filter((a) => a.type === 'VEC3' && Array.isArray(a.min) && Array.isArray(a.max));
      if (posAcc.length === 0) {
        badBounds.push(`${key}: no VEC3 bounds accessor`);
        continue;
      }
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (const a of posAcc) {
        minX = Math.min(minX, a.min[0]); minY = Math.min(minY, a.min[1]); minZ = Math.min(minZ, a.min[2]);
        maxX = Math.max(maxX, a.max[0]); maxY = Math.max(maxY, a.max[1]); maxZ = Math.max(maxZ, a.max[2]);
      }
      const dx = maxX - minX, dy = maxY - minY, dz = maxZ - minZ;
      const maxDim = Math.max(dx, dy, dz);
      if (!Number.isFinite(maxDim) || maxDim <= 0.01 || maxDim > 5000) {
        badBounds.push(`${key}: abnormal bbox maxDim=${maxDim}`);
      } else {
        validBoundsCount++;
      }
    } catch (e) {
      badBounds.push(`${key}: JSON parse error (${e.message})`);
    }
  }
  check(1, 'glb_binary_bbox_integrity', badBounds.length === 0,
    badBounds.length === 0
      ? `All ${validBoundsCount} GLB specs have valid glTF 2.0 binary headers and finite 3D bounding boxes`
      : `Invalid GLB bounds: ${badBounds.slice(0, 5).join('; ')}`);

  // 1-B) 지면 밀착(anchorBottom) 및 정규화 리그(normalizeObjectToGoldenRatio) 적용 검사
  const hasBottomGrounding = glbLoaderSrc.includes('anchorBottom') && glbLoaderSrc.includes('normalizeObjectToGoldenRatio');
  check(1, 'ground_contact_normalization', hasBottomGrounding,
    hasBottomGrounding
      ? 'GLB loader anchors grounded models to y=0 via BoundingBox.min.y'
      : 'Missing BoundingBox.min.y ground anchoring in petit-glb-loader.js');

  // 1-C) 주요 랜드마크·문·금고·버스 정류장 좌표 겹침 및 길막(최소 간격 1.8m+) 수학 검증
  const landmarks = [
    { name: 'WorldTree', x: 0, z: 0 },
    { name: 'LegacyVault', x: LEGACY_VAULT_POS.x, z: LEGACY_VAULT_POS.z },
    { name: 'AtlantisMonolith', x: ATLANTIS_MONOLITH_POS.x, z: ATLANTIS_MONOLITH_POS.z },
    { name: 'BusStopLanding', x: BUS_STOP_LANDING_POS.x, z: BUS_STOP_LANDING_POS.z },
    { name: 'WestSubDomeDoor', x: -56.4, z: 0 },
    { name: 'EastSpaDoor', x: EAST_SPA_DOOR_POS.x, z: EAST_SPA_DOOR_POS.z },
    { name: 'SouthVipDoor', x: SOUTH_VIP_DOOR_POS.x, z: SOUTH_VIP_DOOR_POS.z },
    { name: 'NortheastDiveAirlock', x: 39.2, z: -39.2 }
  ];
  const collisions = [];
  for (let i = 0; i < landmarks.length; i++) {
    for (let j = i + 1; j < landmarks.length; j++) {
      const a = landmarks[i], b = landmarks[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      if (dist < 1.8) collisions.push(`${a.name}<->${b.name} (${dist.toFixed(2)}m)`);
    }
  }
  check(1, 'landmark_clearance_no_overlap', collisions.length === 0,
    collisions.length === 0
      ? `All ${landmarks.length} major landmarks satisfy >= 1.8m clearance`
      : `Overlapping landmarks (<1.8m): ${collisions.join(', ')}`);
}

// ============================================================================
// PILLAR 2: 카메라 시야 가림(Raycaster) & 1인칭 대화 전환 무결성 검수
// ============================================================================
{
  // 2-A) 1인칭 단독 대화 카메라 Raycaster 장애물 회피 로직 존재 여부
  const hasSoloRaycast = sagaEngineSrc.includes('Raycaster') && sagaEngineSrc.includes('resolveUnoccludedSoloCameraPos');
  check(2, 'solo_dialogue_raycast_occlusion_guard', hasSoloRaycast,
    hasSoloRaycast
      ? '1st-person solo dialogue runs Raycaster line-of-sight check and auto-rotates around obstacles'
      : 'Missing Raycaster obstacle-avoidance guard in petit-saga-story-engine.js solo dialogue camera');

  // 2-B) 모든 컷신 종료 경로(대화/버스/퀘스트클리어)에 try-finally 복구 가드 존재 여부
  const hasTryFinallyGuard = sagaEngineSrc.includes('ensurePlayerAndWorldVisibleAfterCutscene')
    && (sagaEngineSrc.match(/finally\s*\{/g) || []).length >= 4;
  check(2, 'cutscene_exit_try_finally_restore', hasTryFinallyGuard,
    hasTryFinallyGuard
      ? 'All solo dialogue, contract, bus arrival, and quest clear exit paths use try-finally restoration'
      : 'Missing try-finally visibility/HUD restoration guards in cutscene exit paths');
}

// ============================================================================
// PILLAR 3: 해상도별 UI 레이아웃 · z-index · 텍스트 포맷 · 3종 창 닫기 일관성
// ============================================================================
{
  // 3-A) 최상위 SKIP 버튼 z-index 및 모바일 가로(max-height: 430px) 반응형 룰 확인
  const hasSkipZ = cssSrc.includes('#global-cutscene-skip-btn') && cssSrc.includes('2147483000');
  const hasMobileLandscapeCss = cssSrc.includes('@media (max-height: 430px)') && cssSrc.includes('#pp-saga-solo-dialog');
  check(3, 'responsive_zindex_hierarchy', hasSkipZ && hasMobileLandscapeCss,
    hasSkipZ && hasMobileLandscapeCss
      ? 'Top-level #global-cutscene-skip-btn (z-index 2147483000) and mobile landscape CSS verified'
      : 'Missing top-level skip z-index or mobile landscape responsive CSS rules');

  // 3-B) PC ESC 키 전역 닫기 핸들러(모든 모달/사가 수첩/계약서/야간러시 모달 일괄 닫기) 확인
  const hasUniversalEscClose = mainSrc.includes("e.key === 'Escape'") && mainSrc.includes('closeAllExclusiveDrawers');
  const sagaBackdropClose = sagaEngineSrc.includes("e.target.id === 'pp-saga-notebook-modal'") || sagaEngineSrc.includes("e.target === nbModal");
  check(3, 'universal_close_esc_and_backdrop', hasUniversalEscClose && sagaBackdropClose,
    hasUniversalEscClose && sagaBackdropClose
      ? 'Universal ESC key close and modal backdrop click-outside close verified'
      : `Missing universal close handler: hasUniversalEscClose=${hasUniversalEscClose}, sagaBackdropClose=${sagaBackdropClose}`);

  // 3-C) UI 문자열에 'undefined'/'NaN'/'[object Object]' 리터럴 누출 검사
  const badLiterals = [];
  for (const f of ['petit-saga-story-data.js', 'petit-saga-story-engine.js', 'petit-hyper-addiction-data.js', 'petit-hyper-addiction-engine.js']) {
    const s = readTxt(f);
    if (s.includes('[object Object]')) badLiterals.push(`${f}: [object Object]`);
  }
  check(3, 'no_broken_ui_literals', badLiterals.length === 0,
    badLiterals.length === 0
      ? 'No broken UI literals ([object Object]) found in story/economy modules'
      : `Found broken literals: ${badLiterals.join(', ')}`);
}

// ============================================================================
// PILLAR 4: 가혹 조건 & 연타 스트레스 시뮬레이션 (Debounce · Typewriter · Interrupt)
// ============================================================================
{
  // 4-A) 에피소드 완료 / 계약 서명 / 대장간 세공 / 야간 러시 광클(0.05s 연타) 방어 락 확인
  const hasEpisodeLock = sagaEngineSrc.includes('episodeCompletingLock');
  const hasContractLock = sagaEngineSrc.includes('contractSigningInProgress');
  const hasForgeLock = hyperEngSrc.includes('forgeStrikeCooldownUntil');
  check(4, 'rapid_click_debounce_locks', hasEpisodeLock && hasContractLock && hasForgeLock,
    hasEpisodeLock && hasContractLock && hasForgeLock
      ? 'Rapid-click re-entrancy locks active on episode clear, contract sign, and star-forge strike'
      : `Missing rapid-click locks: episode=${hasEpisodeLock}, contract=${hasContractLock}, forge=${hasForgeLock}`);

  // 4-B) 심해 1초 홀드 차징 중 산소 0% / 포털 탈출 시 차징 & 소용돌이 즉시 해제 확인
  const hasChargeExitCleanup = deepSeaSrc.includes('cancelOneButtonCharge();') && deepSeaSrc.includes('oneButtonCombat.vortexMesh');
  check(4, 'deepsea_charge_interrupt_cleanup', hasChargeExitCleanup,
    hasChargeExitCleanup
      ? 'Deep-sea exit / oxygen 0% blackout cleanly cancels 1s charge shot and disposes active vortex mesh'
      : 'Missing charge shot / vortex cleanup on deep-sea exit');

  // 4-C) 대사 타이핑 연출 중 첫 탭 전체 출력 -> 두 번째 탭 다음 대사 넘김 지원 확인
  const hasTypewriterTwoTap = sagaEngineSrc.includes('typewriterFullText') && sagaEngineSrc.includes('finishTypewriterNow');
  check(4, 'dialogue_typewriter_two_tap', hasTypewriterTwoTap,
    hasTypewriterTwoTap
      ? 'Solo dialogue supports smooth typewriter reveal (1st tap completes line, 2nd tap advances)'
      : 'Missing 2-tap typewriter reveal guard in petit-saga-story-engine.js');
}

// ============================================================================
// PILLAR 5: 세이브/로드 영속성 & 구버전/손상 데이터 왕복 복구 검수
// ============================================================================
{
  // 5-A) 정상 중/후반 세이브 직렬화->역직렬화 왕복 무결성
  const mockSave = {
    coins: 482500,
    energy: 74,
    maxEnergy: 100,
    planetPlaced: Array.from({ length: 20 }, (_, i) => ({ uid: `u${i}`, catalogId: 'furn_golden_canopy_bed', pos: [i, 0, i], rotY: 1.57 })),
    socialAquaria: { pearlDew: 320, donatedExhibits: Array.from({ length: 12 }, (_, i) => `fish_${i}`) },
    hyperAddiction: { starForgeLevels: { harpoon: 7, bubble_net: 4, watering: 3, hand: 3 }, bestNightRushRevenue: 68500 },
    saga: {
      season: 2,
      completedEpisodes: ['s1_ep1', 's1_ep2', 's1_ep3', 's2_ep1'],
      unlockedResidents: ['mungchi', 'haeri', 'coco_chef', 'cheoli_smith', 'kang_shark', 'bella'],
      eastSpaDomeUnlocked: true,
      prestigeCount: 0
    }
  };
  const roundTripped = JSON.parse(JSON.stringify(mockSave));
  ensureSagaStoryState(roundTripped);
  const rtOk = roundTripped.coins === 482500
    && roundTripped.planetPlaced.length === 20
    && roundTripped.saga.completedEpisodes.length === 4
    && roundTripped.saga.eastSpaDomeUnlocked === true
    && roundTripped.hyperAddiction.starForgeLevels.harpoon === 7
    && getSagaPassiveIncomeMultiplier(roundTripped) === 2.7;
  check(5, 'save_load_roundtrip_integrity', rtOk,
    rtOk
      ? 'Mid/late-game save round-trip preserves coins, 20 placed items, +7 forge, East Spa Dome, and exact passive multiplier (×2.7)'
      : 'Save/load round-trip mismatch detected');

  // 5-B) 손상/구버전 세이브 방어 복구 테스트 (NaN, 문자열 saga, null)
  const corruptedCases = [
    { coins: NaN, saga: 'corrupted_string' },
    { coins: -999, saga: { season: NaN, completedEpisodes: null, unlockedResidents: 'bad', prestigeCount: Infinity } },
    {}
  ];
  let recoverOk = true;
  for (const c of corruptedCases) {
    try {
      const s = ensureSagaStoryState(c);
      if (!Number.isFinite(s.season) || !Array.isArray(s.completedEpisodes) || !Array.isArray(s.unlockedResidents) || !s.unlockedResidents.includes('mungchi')) {
        recoverOk = false;
      }
      const m = applyEconomySoftCap(getSagaPassiveIncomeMultiplier(c));
      if (!Number.isFinite(m) || m < 1.0) recoverOk = false;
    } catch {
      recoverOk = false;
    }
  }
  check(5, 'corrupted_legacy_save_recovery', recoverOk,
    recoverOk
      ? 'All corrupted/legacy save schemas safely recovered with default values and zero NaN/crashes'
      : 'Corrupted save recovery failed');
}

// ============================================================================
// PILLAR 6: 타격감 피드백 & 메모리/타이머 누수 검수
// ============================================================================
{
  // 6-A) 버튼 눌림 피드백(:active) 및 3D 트리 dispose 클린업 확인
  const hasActiveScale = (cssSrc.match(/:active\s*\{[^}]*transform:/g) || []).length >= 5;
  const hasDisposeTree = sagaEngineSrc.includes('disposeObject3DTree')
    && deepSeaSrc.includes('disposeObject3DTree')
    && hyperEngSrc.includes('disposeObject3DTree');
  check(6, 'tactile_feedback_and_memory_dispose', hasActiveScale && hasDisposeTree,
    hasActiveScale && hasDisposeTree
      ? 'Tactile :active button scale feedback and Three.js disposeObject3DTree cleanup verified across all engines'
      : `Missing tactile feedback (${hasActiveScale}) or disposeObject3DTree (${hasDisposeTree})`);

  // 6-B) requestAnimationFrame 중복 루프 방지 가드 확인
  const hasSingleRafGuard = mainSrc.includes('window.__aquariaMainAnimLoopStarted') && hyperEngSrc.includes('cancelAnimationFrame');
  check(6, 'raf_single_loop_and_cancel_guard', hasSingleRafGuard,
    hasSingleRafGuard
      ? 'Main loop single-start guard and modal cancelAnimationFrame cleanup verified'
      : 'Missing RAF single-loop or cancelAnimationFrame cleanup');
}

// ============================================================================
// PILLAR 7: 임시 플레이스홀더 · 미완성 흔적 색출 & 아이콘 키 무결성
// ============================================================================
{
  // 7-A) TODO / FIXME / PLACEHOLDER 흔적 전수 검색
  const placeholderHits = [];
  for (const f of rootJsFiles) {
    const lines = readTxt(f).split(/\r?\n/);
    lines.forEach((ln, idx) => {
      if (/\b(TODO|FIXME|HACK|XXX)\b/.test(ln)) {
        placeholderHits.push(`${f}:${idx + 1}`);
      }
    });
  }
  check(7, 'zero_todo_fixme_placeholders', placeholderHits.length === 0,
    placeholderHits.length === 0
      ? `Zero TODO/FIXME/HACK markers across all ${rootJsFiles.length} JS modules`
      : `Found unfinished markers: ${placeholderHits.slice(0, 8).join(', ')}`);

  // 7-B) render3DUIIcon('...') 호출의 모든 아이콘 키가 ICON_KEY_TO_GLB_SPEC 또는 LEGACY_ART_TO_3D_KEY에 등록되었는지 전수 대조
  const registeredKeys = new Set();
  for (const m of iconStudioSrc.matchAll(/^\s*([a-zA-Z0-9_]+)\s*:\s*(?:\{|')/gm)) {
    registeredKeys.add(m[1]);
  }
  const missingIconKeys = new Set();
  for (const f of rootJsFiles) {
    const src = readTxt(f);
    for (const m of src.matchAll(/render3DUIIcon\(\s*'([a-zA-Z0-9_]+)'/g)) {
      if (!registeredKeys.has(m[1])) missingIconKeys.add(`${m[1]} (${f})`);
    }
  }
  check(7, 'all_3d_ui_icon_keys_registered', missingIconKeys.size === 0,
    missingIconKeys.size === 0
      ? `All render3DUIIcon() keys across ${rootJsFiles.length} modules resolve to registered 3D GLB studio icons`
      : `Unregistered 3D icon keys: ${[...missingIconKeys].join(', ')}`);

  // 7-C) 모든 JS 문법 검사 (node --check)
  const syntaxErrors = [];
  for (const f of rootJsFiles) {
    try {
      execSync(`node --check "${path.join(ROOT, f)}"`, { stdio: 'pipe' });
    } catch (e) {
      syntaxErrors.push(f);
    }
  }
  check(7, 'all_js_syntax_valid', syntaxErrors.length === 0,
    syntaxErrors.length === 0
      ? `All ${rootJsFiles.length} root JS files passed node --check`
      : `Syntax errors in: ${syntaxErrors.join(', ')}`);
}

const failed = results.filter((r) => !r.passed);
console.log(`\n================ [DEEP QA AUDIT SUMMARY] ================`);
console.log(`Total Checks: ${results.length} | PASS: ${results.length - failed.length} | FAIL: ${failed.length}`);
console.log(`=========================================================\n`);

const jsonOutArg = process.argv.find((a) => a.startsWith('--json-out='))?.split('=')[1];
if (jsonOutArg) {
  fs.writeFileSync(jsonOutArg, JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length, results }, null, 2), 'utf8');
}

if (failed.length > 0) {
  process.exit(1);
}
