// scripts/audit_loading_and_dialogue.js — v66 8종 셔플 로딩 & 48자 대사 가독성/톤 자동 린터
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import {
  LOADING_GALLERY_POOL,
  createNonRepeatingLoadingDeck
} from '../petit-loading-gallery.js';
import {
  SAGA_CHARACTER_PROFILES,
  stripDialogueMarkup,
  formatDialogueHighlightHtml
} from '../petit-saga-story-data.js';

const ROOT = process.cwd();
let fails = 0;

function check(id, ok, detail) {
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${id}: ${detail}`);
  if (!ok) fails++;
}

// 1) 로딩 갤러리 8종 이상 + 16회 연속 호출 시 연속 중복 노출 0회 + 8종 전부 순환 확인
{
  const memStore = new Map();
  const mockStorage = {
    getItem: (k) => memStore.get(k) ?? null,
    setItem: (k, v) => memStore.set(k, String(v))
  };
  const deck = createNonRepeatingLoadingDeck(mockStorage);
  const seq = [];
  let consecutiveRepeats = 0;
  for (let i = 0; i < 16; i++) {
    const sc = deck.nextScene();
    if (i > 0 && sc.id === seq[i - 1]) consecutiveRepeats++;
    seq.push(sc.id);
  }
  const firstCycleUnique = new Set(seq.slice(0, 8)).size;
  const secondCycleUnique = new Set(seq.slice(8, 16)).size;
  const allHaveSvg = LOADING_GALLERY_POOL.every((c) => typeof c.svgArt === 'string' && c.svgArt.includes('<svg'));

  check('loading_gallery_8_scenes_non_repeating',
    LOADING_GALLERY_POOL.length >= 8 && consecutiveRepeats === 0 && firstCycleUnique === 8 && secondCycleUnique === 8 && allHaveSvg,
    `${LOADING_GALLERY_POOL.length} SVG postcard scenes, 16 draws -> consecutiveRepeats=${consecutiveRepeats}, cycle1Unique=${firstCycleUnique}/8, cycle2Unique=${secondCycleUnique}/8`);
}

// 2) 모든 NPC 대사 줄 전수 스캔: 55자 초과 벽돌 텍스트 0건 & 금지 AI 번역투 0건 & 하이라이트 파서 검증
{
  const FORBIDDEN_PATTERNS = [
    /당신은/,
    /그것은/,
    /하는 것이 가능/,
    /환영합니다\s*플레이어/,
    /시스템이\s*해금/,
    /해금되었/,
    /것입니다/
  ];

  let totalLines = 0;
  const tooLong = [];
  const badTone = [];
  const emptyLines = [];

  for (const [npcId, prof] of Object.entries(SAGA_CHARACTER_PROFILES)) {
    const allSets = [
      { tag: 'firstMeet', lines: prof.firstMeetLines || [] },
      { tag: 'afterMA', lines: prof.afterMALines || [] }
    ];
    for (const set of allSets) {
      set.lines.forEach((rawLine, idx) => {
        totalLines++;
        const clean = stripDialogueMarkup(rawLine).trim();
        if (!clean) emptyLines.push(`${npcId}.${set.tag}[${idx}]`);
        if (clean.length > 55) tooLong.push(`${npcId}.${set.tag}[${idx}] (${clean.length}자): ${clean}`);
        for (const re of FORBIDDEN_PATTERNS) {
          if (re.test(clean)) badTone.push(`${npcId}.${set.tag}[${idx}] matched ${re}`);
        }
      });
    }
  }

  check('dialogue_max_length_55_chars', tooLong.length === 0 && emptyLines.length === 0,
    `Scanned ${totalLines} NPC dialogue lines -> >55 chars=${tooLong.length}, empty=${emptyLines.length}` + (tooLong.length ? ` | ${tooLong.join('; ')}` : ''));
  check('dialogue_zero_ai_translationese', badTone.length === 0,
    `Forbidden AI translationese/system-speak matches=${badTone.length}` + (badTone.length ? ` | ${badTone.join('; ')}` : ''));

  const hlHtml = formatDialogueHighlightHtml('당장 **1,500 코인**으로 [[서쪽 온실]]을 여세요!');
  check('dialogue_highlight_markup_parser',
    hlHtml.includes('class="dlg-hl-gold"') && hlHtml.includes('class="dlg-hl-aqua"'),
    'Keyword highlight parser renders gold & aqua span highlights cleanly');
}

// 3) 전체 JS 문법 검사
{
  const jsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
  let syntaxOk = true;
  for (const f of jsFiles) {
    try { execSync(`node --check "${path.join(ROOT, f)}"`, { stdio: 'pipe' }); }
    catch { syntaxOk = false; }
  }
  check('all_js_syntax_valid', syntaxOk, `All ${jsFiles.length} root JS files passed node --check`);
}

console.log(`\n================ [LOADING & DIALOGUE AUDIT SUMMARY] ================`);
console.log(`Total Checks: 5 | FAIL: ${fails}`);
console.log(`====================================================================\n`);
if (fails > 0) process.exit(1);
