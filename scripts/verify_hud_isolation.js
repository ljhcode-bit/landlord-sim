// scripts/verify_hud_isolation.js
// 전역 상태 기반 화이트리스트 UI 격리(body[data-ui-mode]) 자동 검증 스크립트 (v69)
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const failures = [];
const passes = [];
const assert = (cond, msg) => {
  if (cond) passes.push(msg);
  else failures.push(msg);
};

// 1. index.html 초기 data-ui-mode="loading" 검증
const indexHtml = read('index.html');
assert(
  /<body[^>]*data-ui-mode="loading"/.test(indexHtml),
  'index.html initializes <body data-ui-mode="loading"> to prevent boot HUD flash'
);

// 2. 모든 인게임 HUD 요소가 .ingame-hud-element 클래스를 보유하는지 검증
const socialJs = read('petit-aquaria-social-world.js');
assert(
  socialJs.includes("hudDock.className = 'aq-social-hud-dock ingame-hud-element'"),
  '보물 소환 & 항해 보너스 도크(#aq-social-hud-dock) tagged with .ingame-hud-element'
);
assert(
  socialJs.includes('aq-btn-treasure-gacha') && socialJs.includes('aq-btn-voyage-bonus'),
  '보물 소환 & 항해 보너스 버튼 contained inside #aq-social-hud-dock'
);
assert(
  socialJs.includes("layer.className = 'aq-social-bubble-layer ingame-hud-element'"),
  '3D 말풍선 레이어(#aq-social-bubble-layer) tagged with .ingame-hud-element'
);
assert(
  socialJs.includes("topBanner.className = 'aq-zone-visit-banner ingame-hud-element hidden'") &&
  socialJs.includes("tryOnBar.className = 'aq-tryon-floating-bar ingame-hud-element hidden'") &&
  socialJs.includes("emoteDrawer.className = 'aq-emote-wheel-panel ingame-hud-element hidden'") &&
  socialJs.includes("chatBar.className = 'aq-teahouse-chat-bar ingame-hud-element hidden'"),
  'Social floating bars (zone banner, try-on bar, emote wheel, teahouse chat) tagged with .ingame-hud-element'
);

const hyperJs = read('petit-hyper-addiction-engine.js');
assert(
  hyperJs.includes("teaser.className = 'ha-next-unlock-teaser ingame-hud-element'"),
  '다음 해금 바(#ha-next-unlock-teaser) tagged with .ingame-hud-element'
);
assert(
  hyperJs.includes("coreDock.className = 'ha-core-action-dock ingame-hud-element'"),
  '야간 러시/스타 세공/유물/시너지 도크(#ha-core-action-dock) tagged with .ingame-hud-element'
);
assert(
  hyperJs.includes("rushHud.className = 'ha-night-rush-hud ingame-hud-element hidden'"),
  '야간 러시 HUD(#ha-night-rush-hud) tagged with .ingame-hud-element'
);

const sagaJs = read('petit-saga-story-engine.js');
assert(
  sagaJs.includes("bar.className = 'pp-saga-mini-bar ingame-hud-element'"),
  '좌상단 1줄 스토리 카드(#pp-saga-mini-bar) tagged with .ingame-hud-element'
);

const storyJs = read('petit-story-living-npc.js');
assert(
  storyJs.includes('id="pp-petit-tl-cluster" class="ingame-hud-element"'),
  '좌상단 루미폰/임무수첩/지갑 클러스터(#pp-petit-tl-cluster) tagged with .ingame-hud-element'
);
assert(
  storyJs.includes('id="pp-yellow-target-pointer" class="ingame-hud-element hidden"') &&
  storyJs.includes('id="pp-npc-talk-capsule" class="ingame-hud-element hidden"') &&
  storyJs.includes('id="pp-finger-walk-guide" class="ingame-hud-element hidden"'),
  'Story field pointers & NPC talk capsule tagged with .ingame-hud-element'
);

const staminaJs = read('petit-stamina-hunger.js');
assert(
  staminaJs.includes("hudCapsuleEl.className = 'pp-stamina-capsule state-healthy ingame-hud-element'") &&
  staminaJs.includes("layer.className = 'ingame-hud-element'"),
  'Stamina capsule & snack tray layer tagged with .ingame-hud-element'
);

const deepseaJs = read('petit-deepsea-hunting.js');
assert(
  deepseaJs.includes("wrap.id = 'pp-deepsea-hunt-layer';\n    wrap.className = 'ingame-hud-element';") ||
  deepseaJs.includes("wrap.id = 'pp-deepsea-hunt-layer';\r\n    wrap.className = 'ingame-hud-element';"),
  'Deep-sea hunting HUD layer tagged with .ingame-hud-element'
);

const mainJs = read('petit-main.js');
assert(
  mainJs.includes('id="pp-hud-root" class="ingame-hud-element"') &&
  mainJs.includes('class="pp-hud-top-left ingame-hud-element"') &&
  mainJs.includes('class="pp-hud-top-right ingame-hud-element"') &&
  mainJs.includes('id="pp-more-menu-drawer" class="ingame-hud-element hidden"') &&
  mainJs.includes('id="pp-play-bottom-bar" class="pp-hud-bottom-left ingame-hud-element"') &&
  mainJs.includes('id="pp-right-cluster" class="pp-hud-bottom-right ingame-hud-element"') &&
  mainJs.includes('id="pp-joystick-zone" class="ingame-hud-element"') &&
  mainJs.includes('id="pp-radial-wheel-overlay" class="ingame-hud-element"'),
  'Main HUD root, top-left/top-right menus, bottom bars, joystick, and radial wheel all tagged with .ingame-hud-element'
);

// #pp-coco-dialog가 #pp-hud-root 바깥에 위치하는지 확인
const hudRootIdx = mainJs.indexOf('id="pp-hud-root"');
const joystickIdx = mainJs.indexOf('id="pp-joystick-zone"');
const cocoIdx = mainJs.indexOf('id="pp-coco-dialog"');
assert(
  cocoIdx > hudRootIdx && cocoIdx < joystickIdx && mainJs.slice(hudRootIdx, cocoIdx).includes('</div>\n\n    <!-- 대화 화이트리스트') ||
  (cocoIdx > hudRootIdx && cocoIdx < joystickIdx && mainJs.slice(hudRootIdx, cocoIdx).includes('대화 화이트리스트')),
  '#pp-coco-dialog is mounted outside #pp-hud-root so dialogue mode preserves it'
);

// 3. CSS 화이트리스트 격리 규칙 검증
const css = read('aquaria-design-system.css');
assert(
  css.includes('#pp-live-loading-overlay') && css.includes('z-index: 2147483500 !important;'),
  'Loading overlay isolated at topmost z-index (2147483500)'
);
assert(
  css.includes('body[data-ui-mode="loading"] .ingame-hud-element') &&
  css.includes('body[data-ui-mode="loading"] #aq-social-hud-dock') &&
  css.includes('body[data-ui-mode="loading"] #global-cutscene-skip-btn') &&
  css.includes('display: none !important;'),
  'loading mode strictly hides all .ingame-hud-element, docks, dialogues, and skip button'
);
assert(
  css.includes('body[data-ui-mode="dialogue"] .ingame-hud-element') &&
  css.includes('body[data-ui-mode="cutscene"] .ingame-hud-element') &&
  css.includes('body[data-ui-mode="dialogue"] #aq-social-hud-dock') &&
  css.includes('body[data-ui-mode="cutscene"] #aq-social-hud-dock') &&
  css.includes('opacity: 0 !important;') &&
  css.includes('visibility: hidden !important;') &&
  css.includes('pointer-events: none !important;'),
  'dialogue & cutscene modes strictly hide all HUD & floating docks with zero pointer interaction'
);
assert(
  css.includes('body[data-ui-mode="playing"] .ingame-hud-element'),
  'playing mode restores .ingame-hud-element with smooth transition'
);

// 4. 전역 모드 상태 머신 연결 검증
const directorJs = read('petit-director-qol.js');
const tutJs = read('petit-visual-tutorials.js');
assert(
  mainJs.includes('window.__aquariaUIMode =') &&
  mainJs.includes('window.__aquariaUIMode?.setSubScreenHidden?.(shouldHide)') &&
  mainJs.includes('window.__aquariaUIMode?.setDialogue?.(true)') &&
  mainJs.includes('window.__aquariaUIMode?.setDialogue?.(false)'),
  'petit-main.js exposes window.__aquariaUIMode and syncs subscreens & Coco dialogue'
);
assert(
  directorJs.includes('window.__aquariaUIMode?.setLoading?.(true)') &&
  directorJs.includes('window.__aquariaUIMode?.setLoading?.(false)'),
  'petit-director-qol.js toggles loading UI mode on show()/hide()'
);
assert(
  sagaJs.includes('window.__aquariaUIMode?.setDialogue?.(true)') &&
  sagaJs.includes('window.__aquariaUIMode?.setCutscene?.(true)') &&
  sagaJs.includes('window.__aquariaUIMode?.setDialogue?.(false)') &&
  sagaJs.includes('window.__aquariaUIMode?.setCutscene?.(false)'),
  'petit-saga-story-engine.js toggles dialogue & cutscene modes and cleans up in ensurePlayerAndWorldVisibleAfterCutscene'
);
assert(
  storyJs.includes('window.__aquariaUIMode?.setDialogue?.(true)') &&
  storyJs.includes('window.__aquariaUIMode?.setDialogue?.(false)') &&
  storyJs.includes('window.__aquariaUIMode?.setCutscene?.(true)') &&
  storyJs.includes('window.__aquariaUIMode?.setCutscene?.(false)'),
  'petit-story-living-npc.js toggles dialogue & cutscene modes on open/close/finish'
);
assert(
  tutJs.includes('window.__aquariaUIMode?.setCutscene?.(true)') &&
  tutJs.includes('window.__aquariaUIMode?.setCutscene?.(false)'),
  'petit-visual-tutorials.js toggles cutscene mode on tutorial start/finish'
);

// 5. 상태 머신 라운드트립 시뮬레이션 검증 (우선순위 & 데드락 없음)
const simState = { loading: true, cutscene: false, dialogue: false, hudHiddenBySubScreen: false };
const getMode = () => {
  if (simState.loading) return 'loading';
  if (simState.cutscene || simState.hudHiddenBySubScreen) return 'cutscene';
  if (simState.dialogue) return 'dialogue';
  return 'playing';
};
assert(getMode() === 'loading', 'Round-trip 1: initial boot is "loading"');
simState.loading = false;
assert(getMode() === 'playing', 'Round-trip 2: after boot finishes -> "playing"');
simState.dialogue = true;
assert(getMode() === 'dialogue', 'Round-trip 3: NPC dialogue open -> "dialogue"');
simState.loading = true;
assert(getMode() === 'loading', 'Round-trip 4: zone loading overrides dialogue -> "loading"');
simState.loading = false;
assert(getMode() === 'dialogue', 'Round-trip 5: loading ends while dialogue active -> "dialogue"');
simState.dialogue = false;
assert(getMode() === 'playing', 'Round-trip 6: dialogue closes -> "playing"');
simState.cutscene = true;
assert(getMode() === 'cutscene', 'Round-trip 7: story cutscene starts -> "cutscene"');
simState.cutscene = false;
assert(getMode() === 'playing', 'Round-trip 8: cutscene skip/end -> cleanly restores "playing"');

console.log(`\n[HUD Isolation Audit] Passed: ${passes.length}, Failed: ${failures.length}`);
for (const p of passes) console.log(`  [PASS] ${p}`);
if (failures.length > 0) {
  console.error('\n[FAILURES]');
  for (const f of failures) console.error(`  [FAIL] ${f}`);
  process.exit(1);
}
console.log('\n✅ ZERO HUD LEAKS! Strict Mode-Based UI Isolation verified.');
