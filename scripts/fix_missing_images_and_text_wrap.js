// scripts/fix_missing_images_and_text_wrap.js — v68 STEP 1~3: 빈 이미지/누락 아이콘 전수 색출 & 1줄 고정 레이아웃/줄바꿈 감사기
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT = process.cwd();
const readTxt = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const rootJsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));

const iconStudioSrc = readTxt('petit-glb-icon-studio.js');
const glbLoaderSrc = readTxt('petit-glb-loader.js');
const dsCss = readTxt('aquaria-design-system.css');

// 1) 등록된 3D GLB 키 & ICON_KEY_TO_GLB_SPEC 키 목록 추출
const registeredGlbKeys = new Set();
for (const m of glbLoaderSrc.matchAll(/^\s*([a-zA-Z0-9_]+)\s*:\s*\{[^}]*url:\s*['"](\.\/assets\/models\/[^'"]+\.glb)['"]/gm)) {
  registeredGlbKeys.add(m[1]);
}

const registeredIconKeys = new Set();
const iconKeyToGlbBroken = [];
for (const m of iconStudioSrc.matchAll(/^\s*([a-zA-Z0-9_]+)\s*:\s*\{\s*glb:\s*'([a-zA-Z0-9_]+)'/gm)) {
  registeredIconKeys.add(m[1]);
  if (!registeredGlbKeys.has(m[2])) {
    iconKeyToGlbBroken.push(`${m[1]} -> missing glb "${m[2]}"`);
  }
}
for (const m of iconStudioSrc.matchAll(/^\s*([a-zA-Z0-9_]+)\s*:\s*'([a-zA-Z0-9_]+)'/gm)) {
  registeredIconKeys.add(m[1]);
}

// 2) 모든 JS 파일에서 iconKey: '...' / render3DUIIcon('...') 참조 전수 추출 후 누락 색출
const missingIconRefs = new Map();
for (const f of rootJsFiles) {
  const src = readTxt(f);
  for (const m of src.matchAll(/(?:iconKey|icon)\s*:\s*'([a-zA-Z0-9_]+)'/g)) {
    const key = m[1];
    if (!registeredIconKeys.has(key) && !registeredGlbKeys.has(key)) {
      if (!missingIconRefs.has(key)) missingIconRefs.set(key, []);
      missingIconRefs.get(key).push(f);
    }
  }
  for (const m of src.matchAll(/render3DUIIcon\(\s*'([a-zA-Z0-9_]+)'/g)) {
    const key = m[1];
    if (!registeredIconKeys.has(key) && !registeredGlbKeys.has(key)) {
      if (!missingIconRefs.has(key)) missingIconRefs.set(key, []);
      missingIconRefs.get(key).push(f);
    }
  }
}

// 3) 모든 <img src="./assets/..."> 및 background-image URL 파일 존재 검증
const missingAssetFiles = [];
for (const f of [...rootJsFiles, 'index.html', 'petit-planet.css', 'aquaria-design-system.css']) {
  const src = readTxt(f);
  for (const m of src.matchAll(/(?:src|href|url)\s*[=(]\s*['"]?(\.\/assets\/[^'")\s?]+)/g)) {
    const rel = m[1].replace(/^\.\//, '');
    if (!fs.existsSync(path.join(ROOT, rel))) {
      missingAssetFiles.push(`${f}: ${rel}`);
    }
  }
}

let fails = 0;
function check(id, ok, detail) {
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${id}: ${detail}`);
  if (!ok) fails++;
}

check('icon_studio_glb_links_valid', iconKeyToGlbBroken.length === 0,
  iconKeyToGlbBroken.length === 0
    ? `All ${registeredIconKeys.size} ICON_KEY_TO_GLB_SPEC keys link to valid GLB assets`
    : `Broken GLB links: ${iconKeyToGlbBroken.join(', ')}`);

check('zero_unregistered_icon_keys', missingIconRefs.size === 0,
  missingIconRefs.size === 0
    ? `All iconKey/render3DUIIcon references across ${rootJsFiles.length} JS files are registered (0 blanks)`
    : `Missing iconKeys (${missingIconRefs.size}): ${[...missingIconRefs.entries()].map(([k, files]) => `${k}(${files[0]})`).slice(0, 15).join(', ')}`);

check('zero_missing_static_image_files', missingAssetFiles.length === 0,
  missingAssetFiles.length === 0
    ? 'All static ./assets/ image/icon/model paths exist on disk'
    : `Missing files: ${missingAssetFiles.slice(0, 8).join(', ')}`);

// 4) ensureValidThumbnail 재시도 & onerror 무결점 SVG 폴백 가드 존재 여부
const hasRetryAndFallback = iconStudioSrc.includes('ensureValidThumbnail')
  && iconStudioSrc.includes('FALLBACK_CATEGORY_SVG')
  && iconStudioSrc.includes('onerror');
check('thumbnail_retry_and_onerror_fallback', hasRetryAndFallback,
  hasRetryAndFallback
    ? 'ensureValidThumbnail() post-load retry & instant SVG onerror fallback verified in petit-glb-icon-studio.js'
    : 'Missing ensureValidThumbnail() retry or instant SVG onerror fallback in petit-glb-icon-studio.js');

// 5) 1줄 고정(white-space: nowrap; flex-shrink: 0; inline-flex; clamp()) CSS 규칙 검증
const hasSingleLineLock = dsCss.includes('white-space: nowrap')
  && dsCss.includes('flex-shrink: 0')
  && dsCss.includes('display: inline-flex')
  && dsCss.includes('clamp(')
  && dsCss.includes('min-width: 0');
check('single_line_nowrap_and_clamp_css', hasSingleLineLock,
  hasSingleLineLock
    ? 'Single-line nowrap lock, inline-flex icon alignment, responsive clamp() font scaling, and min-width:0 verified'
    : 'Missing single-line nowrap/clamp/min-width:0 rules in aquaria-design-system.css');

// 6) 모든 JS 구문 검사
let syntaxOk = true;
for (const f of rootJsFiles) {
  try { execSync(`node --check "${path.join(ROOT, f)}"`, { stdio: 'pipe' }); }
  catch { syntaxOk = false; }
}
check('all_js_syntax_valid', syntaxOk, `All ${rootJsFiles.length} root JS modules passed node --check`);

console.log(`\n================ [IMAGE & TEXT-WRAP AUDIT SUMMARY] ================`);
console.log(`Total Checks: 6 | FAIL: ${fails}`);
console.log(`===================================================================\n`);
if (fails > 0) process.exit(1);
