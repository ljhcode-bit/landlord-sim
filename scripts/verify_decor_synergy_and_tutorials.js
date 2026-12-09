// scripts/verify_decor_synergy_and_tutorials.js — v67 STEP 4: 상권 인접 시너지(3.5m) · NPC 이용료 · 영토 개간 · 6종 3D 시범 튜토리얼 검증기
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import {
  SYNERGY_ADJACENCY_RADIUS,
  ADJACENCY_SYNERGY_RULES,
  evaluateAdjacencySynergies,
  triggerNpcFurnitureToll,
  MAX_DAILY_MICRO_TOLL_EVENTS,
  BLOCKED_REEF_LOTS,
  clearBlockedReefLot
} from '../petit-decor-synergy-lots.js';
import { stripDialogueMarkup } from '../petit-saga-story-data.js';

const ROOT = process.cwd();
let fails = 0;

function check(id, ok, detail) {
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${id}: ${detail}`);
  if (!ok) fails++;
}

// 1) 3.5m 인접 시너지 판정 · 재배치/회수 보너스 증감 · 소음 감점(-10%) · 중복 중첩 차단 검증
{
  const placed = [
    { uid: 'f1', catalogId: 'jellyfish_lamp_lantern', pos: [-54.4, 0, 1.0] }, // 서쪽 농장(-56.4, 0)과 거리 2.24m -> 명당 +25%
    { uid: 'f2', catalogId: 'outdoor_coral_table', pos: [15.5, 0, -9.0] },     // 카페(14, -10)와 거리 1.80m -> 핫플 팁 +30%
    { uid: 'f3', catalogId: 'shell_bench_swing', pos: [-14.0, 0, -13.0] },     // 수족관(-16, -14)과 거리 2.24m -> 관광 ×1.35
    { uid: 'f4', catalogId: 'pearl_hammock_bed', pos: [17.5, 0, 11.0] }        // 대장간(16.5, 12)과 거리 1.41m -> 소음 -10%
  ];
  const r1 = evaluateAdjacencySynergies(placed);
  const all4Hit = r1.cropSpeedMult === 1.25 && r1.nightTipMult === 1.30 && r1.noisePenalty === -0.10 && r1.rentMult === 1.22;

  // 소음 유발 침대를 멀리 이동(회수/재배치)하면 감점이 즉시 사라지고 임대 배수가 1.35로 회복되는지 검증
  placed[3].pos = [-4.0, 0, 20.0];
  const r2 = evaluateAdjacencySynergies(placed);
  const noiseCleared = r2.noisePenalty === 0 && r2.rentMult === 1.35;

  // 같은 룰 가구 3개 붙여도 중복 무한 복사가 안 되는지 검증
  placed.push({ uid: 'f5', catalogId: 'coral_fountain_lamp', pos: [-55.0, 0, -1.0] });
  const r3 = evaluateAdjacencySynergies(placed);
  const noDoubleStack = r3.cropSpeedMult === 1.25;

  check('adjacency_synergy_4_rules_and_relocation', all4Hit && noiseCleared && noDoubleStack,
    `Radius=${SYNERGY_ADJACENCY_RADIUS}m, 4 rules verified (crop ×${r1.cropSpeedMult}, tip ×${r1.nightTipMult}, noise ${r1.noisePenalty} -> relocated rent ×${r2.rentMult}), anti-stack=${noDoubleStack}`);
}

// 2) NPC 반응형 가구 이용료 코인 드랍 & 일일 상한(30일 경제 조화) 검증
{
  const mockState = { coins: 1000, socialAquaria: { pearlDew: 20 } };
  let totalPaid = 0;
  let paidEvents = 0;
  for (let i = 0; i < 60; i++) {
    const res = triggerNpcFurnitureToll(mockState, '해달 대장 뭉치', { catalogId: 'pearl_hammock_bed' });
    if (res.paid) { totalPaid += res.coins; paidEvents++; }
  }
  const capOk = paidEvents === MAX_DAILY_MICRO_TOLL_EVENTS && totalPaid === MAX_DAILY_MICRO_TOLL_EVENTS * 20 && mockState.coins === 1000 + totalPaid;
  check('npc_playground_tolls_and_daily_cap', capOk,
    `Paid ${paidEvents}/${MAX_DAILY_MICRO_TOLL_EVENTS} daily cap events (+${totalPaid.toLocaleString()}G, 30-day economy safe)`);
}

// 3) 외곽 성게 바위 영토 개간 & 숨겨진 보물상자 검증 (중복 개간 차단 포함)
{
  const mockState = { coins: 20000, socialAquaria: { pearlDew: 50 }, clearedReefLots: [] };
  const c1 = clearBlockedReefLot(mockState, 'lot_nw_coral');
  const cDup = clearBlockedReefLot(mockState, 'lot_nw_coral');
  const expectedCoins = 20000 - 4500 + 1800;
  check('reef_lot_clearing_and_treasure',
    BLOCKED_REEF_LOTS.length === 4 && c1.ok && !cDup.ok && mockState.coins === expectedCoins,
    `${BLOCKED_REEF_LOTS.length} reef lots defined, cleared lot_nw_coral (+1,800G treasure -> ${mockState.coins.toLocaleString()}G), duplicate blocked`);
}

// 4) 6종 3D 시범 애니메이션 카탈로그 · 55자 이하 한 줄 대사 · try-finally 스킵 복구 가드 검증
{
  const tutSrc = fs.readFileSync(path.join(ROOT, 'petit-visual-tutorials.js'), 'utf8');
  const requiredIds = [
    'tut_decor_synergy', 'tut_reef_clearing', 'tut_deepsea_charge_ult',
    'tut_night_rush_combo', 'tut_star_forge_pity', 'tut_aquarium_set'
  ];
  const allPresent = requiredIds.every((id) => tutSrc.includes(`'${id}'`));
  const hasSkipAndFinally = tutSrc.includes('global-cutscene-skip-btn')
    && tutSrc.includes('finishTutorialNow')
    && tutSrc.includes('finally {')
    && tutSrc.includes('setFieldHUDVisible?.(true)');
  const lineMatches = [...tutSrc.matchAll(/line:\s*'([^']+)'/g)];
  const allShort = lineMatches.length === 6 && lineMatches.every((m) => stripDialogueMarkup(m[1]).length <= 55);

  check('visual_tutorials_6_catalog_and_skip_restore', allPresent && hasSkipAndFinally && allShort,
    `All ${requiredIds.length} 3D visual tutorials verified (<=55 chars=${allShort}, skip & try-finally HUD/avatar restore=${hasSkipAndFinally})`);
}

// 5) 전체 JS 구문 검사 (node --check)
{
  const jsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
  let syntaxOk = true;
  for (const f of jsFiles) {
    try { execSync(`node --check "${path.join(ROOT, f)}"`, { stdio: 'pipe' }); }
    catch { syntaxOk = false; }
  }
  check('all_js_syntax_valid', syntaxOk, `All ${jsFiles.length} root JS files passed node --check`);
}

console.log(`\n================ [DECOR SYNERGY & TUTORIALS SUMMARY] ================`);
console.log(`Total Checks: 5 | FAIL: ${fails}`);
console.log(`=====================================================================\n`);
if (fails > 0) process.exit(1);
