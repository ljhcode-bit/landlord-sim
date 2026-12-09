// scripts/ui_design_system_audit.js — v65 Aquaria Unified Design System 자동 린트 감사 스크립트
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT = process.cwd();
const readTxt = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fails = 0;

function check(step, id, ok, detail) {
  console.log(`[UI-S${step}][${ok ? 'PASS' : 'FAIL'}] ${id}: ${detail}`);
  if (!ok) fails++;
}

const dsCss = readTxt('aquaria-design-system.css');
const html = readTxt('index.html');
const sw = readTxt('sw.js');
const sagaSrc = readTxt('petit-saga-story-engine.js');
const mainSrc = readTxt('petit-main.js');

// STEP 1: Round Korean Web Fonts (Pretendard + Jua + GmarketSansBold) & 4-tier scale + tabular-nums + keep-all
{
  const fontsLoaded = html.includes('pretendard') && html.includes('Jua') && html.includes('GmarketSansBold') && html.includes('aquaria-design-system.css');
  const scaleTokens = ['--fs-hero: 22px', '--fs-title: 17px', '--fs-body: 14px', '--fs-badge: 12px'].every((t) => dsCss.includes(t));
  const tabularAndKeepAll = dsCss.includes('font-variant-numeric: tabular-nums') && dsCss.includes('word-break: keep-all');
  // 11px 미만 폰트 위반 검사
  const tinyFontMatches = [...dsCss.matchAll(/font-size:\s*(\d+)px/g)].filter((m) => Number(m[1]) < 12);
  check(1, 'typography_scale_and_korean_wrap', fontsLoaded && scaleTokens && tabularAndKeepAll && tinyFontMatches.length === 0,
    `Pretendard/Jua/GmarketSansBold loaded, 4-tier scale active, tabular-nums & keep-all enforced, <12px violations=${tinyFontMatches.length}`);
}

// STEP 2: Unified Aqua Resort Color Tokens & Zero Raw Neon Primary Hexes
{
  const requiredTokens = ['--ui-surface-glass', '--ui-card-cream', '--ui-cta-primary', '--ui-cta-gold', '--ui-cta-danger'];
  const allTokens = requiredTokens.every((t) => dsCss.includes(t));
  const rawNeonHits = dsCss.match(/#(00ff00|ff0000|00ffff)\b/gi) || [];
  check(2, 'aqua_resort_color_tokens', allTokens && rawNeonHits.length === 0,
    `All ${requiredTokens.length} core color tokens defined, raw neon violations=${rawNeonHits.length}`);
}

// STEP 3: 3D Tactile Jelly Cushion Buttons (:active translateY(3px)) & Liquid Shimmer Gauges
{
  const has3dButtons = dsCss.includes('--ui-btn-3d-shadow') && dsCss.includes('translateY(3px) scale(0.97)');
  const hasLiquidGauge = dsCss.includes('.aq-pill-gauge') && dsCss.includes('.boss-track .boss-fill::after') && dsCss.includes('0.35s');
  check(3, 'tactile_3d_buttons_and_liquid_gauges', has3dButtons && hasLiquidGauge,
    '3D jelly cushion buttons with physical press feedback & glossy 0.35s liquid shimmer gauges verified');
}

// STEP 4: Custom Dual-Tone SVG Icon Set (12 icons) & Raw Emoji Removal in Skip/Pause UI
{
  const uiArtSrc = readTxt('petit-ui-art.js');
  const requiredIcons = ['coin', 'energy', 'charm_star', 'bag', 'hammer', 'phone', 'harpoon', 'oxygen', 'close', 'skip', 'rotate', 'lock'];
  const allSvgValid = uiArtSrc.includes('export const UI_ICON_SVGS')
    && uiArtSrc.includes('export function renderUIModSvg')
    && requiredIcons.every((k) => new RegExp(`${k}:\\s*\`<svg`).test(uiArtSrc));
  const skipClean = sagaSrc.includes("renderUIModSvg('skip'") && !sagaSrc.includes('⏭');
  const pauseClean = !mainSrc.includes('⏸️');
  check(4, 'custom_dualtone_svg_icons_no_raw_emoji', allSvgValid && skipClean && pauseClean,
    `All ${requiredIcons.length} custom dual-tone SVG symbols valid; skip/pause raw emojis replaced (${skipClean && pauseClean})`);
}

// STEP 5: Cream Pearl Dialogue Box & 8pt HUD Alignment Grid
{
  const hasCreamDialogue = dsCss.includes('.aq-dialogue-box') && dsCss.includes('var(--ui-card-cream)') && dsCss.includes('aqDropletBounce');
  const has8ptGrid = dsCss.includes('--ui-space-1: 8px') && dsCss.includes('--ui-space-2: 16px') && dsCss.includes('min-height: 44px');
  check(5, 'cream_dialogue_and_8pt_hud_grid', hasCreamDialogue && has8ptGrid,
    'Signature cream pearl dialogue box with bouncing indicator & 8pt 44px HUD grid verified');
}

// STEP 6: Service Worker Cache & JS Syntax Check
{
  const swCached = sw.includes('aquaria-cache-v65') && sw.includes('./aquaria-design-system.css');
  const jsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
  let syntaxOk = true;
  for (const f of jsFiles) {
    try { execSync(`node --check "${path.join(ROOT, f)}"`, { stdio: 'pipe' }); }
    catch { syntaxOk = false; }
  }
  check(6, 'sw_v65_and_js_syntax', swCached && syntaxOk,
    `sw.js aquaria-cache-v65 caches aquaria-design-system.css; all ${jsFiles.length} root JS files valid`);
}

console.log(`\n================ [UI DESIGN SYSTEM AUDIT SUMMARY] ================`);
console.log(`Total Checks: 6 | FAIL: ${fails}`);
console.log(`==================================================================\n`);
if (fails > 0) process.exit(1);
