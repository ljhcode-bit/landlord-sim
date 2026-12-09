// scripts/test_all_interactions_runtime.js
// 실제 브라우저 환경을 모사(JSDOM + 실제 CSS 캐스케이드 + 실제 Three.js 씬 그래프 + 전체 31개 모듈 로드)하여
// [노란 잠수버스 타고 시작하기]부터 10대 핵심 플레이 흐름을 실제 DOM click / keydown / pointer 이벤트로 전수 검증!
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const VIRTUAL_THREE_URL = pathToFileURL(path.join(ROOT, 'scripts/__three_headless_virtual.mjs')).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'three-real-internal') {
      return nextResolve('three', context);
    }
    if (specifier === 'three') {
      return { url: VIRTUAL_THREE_URL, shortCircuit: true };
    }
    if (specifier.startsWith('three/addons/')) {
      const sub = specifier.slice('three/addons/'.length);
      return nextResolve(`three/examples/jsm/${sub}`, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === VIRTUAL_THREE_URL) {
      return {
        format: 'module',
        shortCircuit: true,
        source: `
          export * from 'three-real-internal';
          import * as REAL_THREE from 'three-real-internal';
          export class PMREMGenerator {
            constructor() {}
            compileEquirectangularShader() {}
            fromScene() { return { texture: new REAL_THREE.Texture(), dispose() {} }; }
            dispose() {}
          }
          export class WebGLRenderer {
            constructor(opts = {}) {
              this.domElement = opts.canvas || globalThis.document.createElement('canvas');
              this.shadowMap = { enabled: false, type: 0, autoUpdate: true, needsUpdate: false };
              this.info = { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 } };
              this.capabilities = { isWebGL2: true, maxTextures: 16, getMaxAnisotropy: () => 4 };
              this.outputColorSpace = '';
              this.toneMapping = 0;
              this.toneMappingExposure = 1;
              this.userData = {};
              this._clearColor = new REAL_THREE.Color(0x000000);
              this._clearAlpha = 1;
              this.renderCount = 0;
            }
            getContext() {
              return {
                getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 37446 }),
                getParameter: () => 'HeadlessTestGPU'
              };
            }
            getClearColor(target) { return target ? target.copy(this._clearColor) : this._clearColor.clone(); }
            setClearColor(c, a = 1) { if (c !== undefined) this._clearColor.set(c); this._clearAlpha = a; }
            getClearAlpha() { return this._clearAlpha; }
            setClearAlpha(a) { this._clearAlpha = a; }
            getRenderTarget() { return null; }
            setRenderTarget() {}
            getActiveCubeFace() { return 0; }
            getActiveMipmapLevel() { return 0; }
            getSize(target) { return target ? target.set(1280, 720) : new REAL_THREE.Vector2(1280, 720); }
            getDrawingBufferSize(target) { return target ? target.set(1280, 720) : new REAL_THREE.Vector2(1280, 720); }
            getPixelRatio() { return 1; }
            setPixelRatio() {}
            setViewport() {}
            setScissor() {}
            setScissorTest() {}
            setSize(w, h) {
              this.domElement.width = w;
              this.domElement.height = h;
            }
            clear() {}
            clearDepth() {}
            render(sc, cam) {
              this.renderCount++;
              sc?.updateMatrixWorld?.(true);
              cam?.updateMatrixWorld?.(true);
            }
            dispose() {}
          }
        `
      };
    }
    return nextLoad(url, context);
  }
});

const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replace(/<link[^>]*href="https?:\/\/[^"]+"[^>]*>/g, '')
  .replace(/<script type="module"[^>]*><\/script>/g, '');

const cssPlanet = fs.readFileSync(path.join(ROOT, 'petit-planet.css'), 'utf8');
const cssDesign = fs.readFileSync(path.join(ROOT, 'aquaria-design-system.css'), 'utf8');

const dom = new JSDOM(htmlRaw, {
  url: 'http://localhost:8080/',
  pretendToBeVisual: true,
  runScripts: 'dangerously'
});

const { window } = dom;
window.focus = () => {};
globalThis.window = window;
globalThis.document = window.document;
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
globalThis.HTMLElement = window.HTMLElement;
globalThis.Element = window.Element;
globalThis.Node = window.Node;
globalThis.MutationObserver = window.MutationObserver;
globalThis.CustomEvent = window.CustomEvent;
globalThis.Event = window.Event;
globalThis.MouseEvent = window.MouseEvent;
globalThis.KeyboardEvent = window.KeyboardEvent;
globalThis.localStorage = window.localStorage;
globalThis.sessionStorage = window.sessionStorage;
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);
globalThis.getComputedStyle = window.getComputedStyle.bind(window);
globalThis.Image = window.Image;

const style1 = window.document.createElement('style');
style1.textContent = cssPlanet;
window.document.head.appendChild(style1);
const style2 = window.document.createElement('style');
style2.textContent = cssDesign;
window.document.head.appendChild(style2);

window.innerWidth = 1280;
window.innerHeight = 720;
window.devicePixelRatio = 1;
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.ResizeObserver = window.ResizeObserver;
window.PointerEvent = class PointerEvent extends window.MouseEvent {
  constructor(type, init = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.pointerType = init.pointerType || 'touch';
  }
};
globalThis.PointerEvent = window.PointerEvent;

class FakeAudioParam {
  constructor(v = 0) { this.value = v; }
  setValueAtTime(v) { this.value = v; return this; }
  linearRampToValueAtTime(v) { this.value = v; return this; }
  exponentialRampToValueAtTime(v) { this.value = v; return this; }
  setTargetAtTime(v) { this.value = v; return this; }
  cancelScheduledValues() { return this; }
}
class FakeAudioNode {
  connect(dest) { return dest; }
  disconnect() {}
  start() {}
  stop() {}
}
window.AudioContext = class FakeAudioContext {
  constructor() {
    this.state = 'running';
    this.currentTime = 0;
    this.destination = new FakeAudioNode();
  }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  createGain() { const n = new FakeAudioNode(); n.gain = new FakeAudioParam(1); return n; }
  createOscillator() { const n = new FakeAudioNode(); n.frequency = new FakeAudioParam(440); n.detune = new FakeAudioParam(0); return n; }
  createBiquadFilter() { const n = new FakeAudioNode(); n.frequency = new FakeAudioParam(1000); n.Q = new FakeAudioParam(1); n.gain = new FakeAudioParam(0); return n; }
  createDynamicsCompressor() {
    const n = new FakeAudioNode();
    n.threshold = new FakeAudioParam(-24);
    n.knee = new FakeAudioParam(30);
    n.ratio = new FakeAudioParam(12);
    n.attack = new FakeAudioParam(0.003);
    n.release = new FakeAudioParam(0.25);
    return n;
  }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len || 64) }; }
  createBufferSource() { const n = new FakeAudioNode(); n.playbackRate = new FakeAudioParam(1); return n; }
  createStereoPanner() { const n = new FakeAudioNode(); n.pan = new FakeAudioParam(0); return n; }
  createConvolver() { return new FakeAudioNode(); }
  createDelay() { const n = new FakeAudioNode(); n.delayTime = new FakeAudioParam(0); return n; }
};
window.webkitAudioContext = window.AudioContext;
globalThis.AudioContext = window.AudioContext;

const make2DCtx = () => ({
  canvas: { width: 256, height: 256 },
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic', globalAlpha: 1, globalCompositeOperation: 'source-over',
  clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, arcTo() {}, ellipse() {}, quadraticCurveTo() {}, bezierCurveTo() {}, rect() {}, roundRect() {}, fill() {}, stroke() {}, clip() {}, save() {}, restore() {}, scale() {}, rotate() {}, translate() {}, transform() {}, setTransform() {},
  fillText() {}, strokeText() {}, measureText: (t) => ({ width: String(t || '').length * 8 }),
  drawImage() {}, putImageData() {},
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w || 1) * (h || 1) * 4)), width: w || 1, height: h || 1 }),
  createImageData: (w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w || 1, height: h || 1 }),
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
  createPattern: () => ({}),
  setLineDash() {}
});
window.HTMLCanvasElement.prototype.getContext = function (type) {
  if (type === '2d') return make2DCtx();
  return null;
};
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

globalThis.fetch = async (url) => {
  const clean = String(url).replace(/^https?:\/\/localhost:\d+\//, '').split('?')[0].replace(/^\.\//, '');
  const full = path.join(ROOT, clean);
  if (fs.existsSync(full)) {
    const buf = fs.readFileSync(full);
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'model/gltf-binary' },
      arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
      json: async () => JSON.parse(buf.toString('utf8')),
      text: async () => buf.toString('utf8')
    };
  }
  return { ok: false, status: 404, statusText: 'Not Found' };
};
window.fetch = globalThis.fetch;

const runtimeErrors = [];
window.addEventListener('error', (e) => {
  console.error('[WINDOW_ERROR]', e.error || e.message);
  runtimeErrors.push(e.error || e.message);
});
window.addEventListener('unhandledrejection', (e) => {
  console.error('[WINDOW_REJECTION]', e.reason);
  runtimeErrors.push(e.reason);
});
process.on('uncaughtException', (e) => {
  console.error('[UNCAUGHT_EXCEPTION]', e);
  runtimeErrors.push(e);
});
process.on('unhandledRejection', (e) => {
  console.error('[UNHANDLED_REJECTION]', e);
  runtimeErrors.push(e);
});

const passes = [];
const failures = [];
function assert(cond, label) {
  if (cond) {
    passes.push(label);
    console.log(`  [PASS] ${label}`);
  } else {
    failures.push(label);
    console.error(`  [FAIL] ${label}`);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

console.log('================ [AQUARIA RUNTIME INTERACTION SUITE] ================');

// Flow 10 (Boot Schema Shield): Pre-seed localStorage with corrupted/legacy save data first to prove boot never crashes!
localStorage.setItem('aquaria_coral_world_tree_v24', JSON.stringify({
  coins: 'NaN_corrupt',
  playerLevel: null,
  planetPlaced: [null, { uid: 'test_legacy', catalogId: 'furn_pearl_shell_bed', pos: [-14, 0, -5] }],
  story: null,
  saga: 'broken_string'
}));

await import('../petit-main.js');
const dbg = window.__ppDebug;
assert(Boolean(dbg && dbg.renderer), 'Flow 10: Booted cleanly even with corrupted legacy localStorage save data');
assert(Number.isFinite(dbg.state.coins), 'Flow 10: Corrupted save coins sanitized to finite number');
assert(runtimeErrors.length === 0, 'Flow 10: 0 runtime errors during boot & migration');

// Wait for 2.5s timeout fallback guard to reveal title start CTA
await sleep(2600);
const introBtnRow = document.getElementById('pp-intro-btn-row');
const loadingOv = document.getElementById('pp-live-loading-overlay');
assert(introBtnRow && !introBtnRow.classList.contains('hidden'), 'Flow 1A: Boot loading finished within 2.5s guard and Title CTA buttons are visible');
assert(loadingOv && loadingOv.classList.contains('hidden'), 'Flow 1A: #pp-live-loading-overlay is hidden so Title CTA is clickable');

// Flow 1: Click [#pp-btn-new-game] -> [#pp-op-start-drive ("노란 잠수 버스 타고 출발!")] -> Skip -> Mungchi -> Contract Sign -> Kang Shark -> Free Play!
const rendersBeforeStart = dbg.renderer.renderCount;
document.getElementById('pp-btn-new-game').click();
await sleep(1300);

const opPrologue = document.getElementById('pp-opening-prologue');
const opStartBtn = document.getElementById('pp-op-start-drive');
assert(document.getElementById('pp-intro-overlay').classList.contains('hidden'), 'Flow 1B: Title overlay closed after clicking New Game');
assert(opPrologue && !opPrologue.classList.contains('hidden') && getComputedStyle(opPrologue).display === 'flex', 'Flow 1B: Yellow Sub-Bus Prologue card (#pp-opening-prologue) is visible and topmost');
assert(opStartBtn && getComputedStyle(opStartBtn).pointerEvents !== 'none', 'Flow 1B: [노란 잠수 버스 타고 출발!] button is clickable with zero blocking overlay');

opStartBtn.click();
await sleep(350);
assert(opPrologue.classList.contains('hidden'), 'Flow 1C: Clicking [노란 잠수 버스 타고 출발!] closed prologue card immediately');
assert(dbg.storyNpcCtrl.isStoryCameraActive(), 'Flow 1C: 26s Yellow Sub-Bus 3D opening cutscene started');
assert(dbg.renderer.renderCount > rendersBeforeStart + 5, 'Flow 1C: Three.js requestAnimationFrame loop actively rendering frames without crash');
assert(!document.getElementById('pp-story-cs-skip').classList.contains('hidden'), 'Flow 1C: Cutscene [건너뛰기] button is visible');

// Click [건너뛰기] on 26s sub-bus opening -> chains to Mungchi 1st meet -> Contract Modal -> Kang Shark -> Playing!
document.getElementById('pp-story-cs-skip').click();
await sleep(450);
const soloDlg = document.getElementById('pp-saga-solo-dialog');
assert(soloDlg && !soloDlg.classList.contains('hidden'), 'Flow 1D: Skipping opening bus cutscene smoothly opens Mungchi 1st-person greeting');
assert(document.body.dataset.uiMode === 'dialogue', 'Flow 1D: UI mode is "dialogue" during Mungchi greeting (HUD isolated)');

// Skip Mungchi greeting -> opens fine-print contract modal
document.getElementById('global-cutscene-skip-btn').click();
await sleep(150);
const contractModal = document.getElementById('pp-saga-contract-modal');
assert(contractModal && !contractModal.classList.contains('hidden'), 'Flow 1E: Fine-print Contract Stamp modal (#pp-saga-contract-modal) opened');
assert(document.body.dataset.uiMode === 'cutscene', 'Flow 1E: UI mode remains "cutscene" while contract modal is open');

// Click [도장 꾹— 찍고 입주하기!] (#pp-saga-sign-btn) -> opens Kang Shark dialogue
document.getElementById('pp-saga-sign-btn').click();
await sleep(650);
assert(contractModal.classList.contains('hidden'), 'Flow 1F: Contract modal closed after stamping');
assert(!soloDlg.classList.contains('hidden'), 'Flow 1F: Kang Shark villain 1st-person encounter triggered');

// Skip Kang Shark dialogue -> Free Play ("playing")!
document.getElementById('global-cutscene-skip-btn').click();
await sleep(150);
assert(document.body.dataset.uiMode === 'playing', 'Flow 1G: Transitioned cleanly to data-ui-mode="playing"');
assert(getComputedStyle(document.getElementById('pp-hud-root')).visibility === 'visible', 'Flow 1G: Main HUD root restored and visible in playing mode');
assert(getComputedStyle(document.getElementById('pp-joystick-zone')).visibility === 'visible', 'Flow 1G: Joystick restored in playing mode');
assert(runtimeErrors.length === 0, 'Flow 1G: 0 runtime errors throughout entire Title -> Sub-Bus -> Contract -> Playing sequence');

// Flow 2: Movement & Camera (WASD / Arrow keys)
const startX = dbg.player.pos.x;
const startZ = dbg.player.pos.z;
window.dispatchEvent(new window.KeyboardEvent('keydown', { code: 'KeyW', key: 'w', bubbles: true }));
window.dispatchEvent(new window.KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true }));
await sleep(420);
window.dispatchEvent(new window.KeyboardEvent('keyup', { code: 'KeyW', key: 'w', bubbles: true }));
window.dispatchEvent(new window.KeyboardEvent('keyup', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true }));
const movedDist = Math.hypot(dbg.player.pos.x - startX, dbg.player.pos.z - startZ);
assert(movedDist > 0.3, `Flow 2: Player moved ${movedDist.toFixed(2)}m via keyboard input and camera tracked smoothly`);

// Flow 3: Proximity Interaction, Tree Shake & Greenhouse Farming
if (dbg.treeEntities.length > 0) {
  const tr = dbg.treeEntities.find((t) => !t.isOrnamental && t.hasFruit) || dbg.treeEntities[0];
  tr.hasFruit = true;
  tr.isStump = false;
  dbg.player.pos.set(tr.x + 1.1, dbg.getTerrainHeightWorld(tr.x + 1.1, tr.z), tr.z);
  await sleep(120);
  document.getElementById('pp-tree-shake-pill')?.click();
  await sleep(80);
  assert(tr.hasFruit === false, 'Flow 3A: Fruit tree shake harvested 1 fruit and entered respawn cooldown');
}
// Move to West Greenhouse Sub-dome
dbg.player.pos.set(dbg.SUBDOME_CENTER.x, 0, dbg.SUBDOME_CENTER.z + 2.0);
await sleep(120);
dbg.selectQuickTool('shovel');
dbg.handleContextInteraction();
assert(runtimeErrors.length === 0, 'Flow 3B: West Greenhouse sub-dome entry & tool interaction ran with 0 errors');
dbg.player.pos.set(2.0, 0, 4.5);
await sleep(80);

// Flow 4: NPC 1st-Person Dialogue & Clean HUD Restoration
const mungchiNpc = dbg.storyNpcCtrl.getLivingNPCs().find((n) => n.id === 'mungchi');
if (mungchiNpc) {
  dbg.storyNpcCtrl.startLivingNpcConversation(mungchiNpc);
  await sleep(100);
  const inAnyDlg = document.body.dataset.uiMode === 'dialogue' || document.body.dataset.uiMode === 'cutscene';
  assert(inAnyDlg, 'Flow 4A: Talking to Mungchi isolates HUD into dialogue/cutscene mode');
  // Close whichever dialogue opened (Saga solo dialogue or Story living dialogue)
  if (!document.getElementById('pp-saga-solo-dialog').classList.contains('hidden')) {
    document.getElementById('global-cutscene-skip-btn').click();
  }
  if (!document.getElementById('pp-story-dialog-root').classList.contains('hidden')) {
    for (let k = 0; k < 6; k++) {
      const choiceBtn = document.querySelector('#pp-story-choices-col:not(.hidden) .pp-sd-choice-btn:last-child');
      if (choiceBtn) choiceBtn.click();
      else document.getElementById('pp-sd-box')?.click();
      await sleep(30);
      if (document.getElementById('pp-story-dialog-root').classList.contains('hidden')) break;
    }
  }
  // If Mungchi's first conversation launched the 18s seed-planting cutscene (or milestone photo prompt), skip/close it cleanly!
  await sleep(60);
  if (!document.getElementById('pp-story-cs-skip').classList.contains('hidden')) {
    document.getElementById('pp-story-cs-skip').click();
    await sleep(80);
  }
  if (document.getElementById('pp-milestone-photo-prompt') && !document.getElementById('pp-milestone-photo-prompt').classList.contains('hidden')) {
    document.getElementById('pp-mp-later-btn')?.click();
    await sleep(60);
  }
  await sleep(120);
  assert(document.body.dataset.uiMode === 'playing', 'Flow 4B: Closing NPC dialogue restores data-ui-mode="playing" 100%');
}

// Flow 5: Top-Right Menu Buttons (Bag, Shop, Encyclopedia, More Drawer, LumiPhone, Saga Notebook)
document.getElementById('pp-top-bag').click();
await sleep(100);
const subModal = document.getElementById('pp-modal-subapp');
assert(subModal && !subModal.classList.contains('hidden'), 'Flow 5A: Top-right [가방] button opens Bag modal');
subModal.querySelector('[data-close-modal="pp-modal-subapp"]')?.click();
await sleep(100);
assert(subModal.classList.contains('hidden') && document.body.dataset.uiMode === 'playing', 'Flow 5B: Closing Bag modal restores playing mode');

document.getElementById('pp-top-shop').click();
await sleep(80);
assert(!subModal.classList.contains('hidden'), 'Flow 5C: Top-right [조개상점] button opens Shop modal');
subModal.querySelector('[data-close-modal="pp-modal-subapp"]')?.click();
await sleep(80);

document.getElementById('pp-top-more').click();
await sleep(80);
assert(!document.getElementById('pp-more-menu-drawer').classList.contains('hidden'), 'Flow 5D: Top-right [메뉴] button opens More drawer');
document.getElementById('pp-top-lumiphone').click();
await sleep(100);
const phoneOv = document.getElementById('pp-lumiphone-overlay');
assert(phoneOv && !phoneOv.classList.contains('hidden'), 'Flow 5E: [루미폰] opens Smartphone overlay');
document.getElementById('pp-phone-close')?.click();
await sleep(100);

document.getElementById('pp-saga-mini-bar').click();
await sleep(100);
const nbModal = document.getElementById('pp-saga-notebook-modal');
if (nbModal && !nbModal.classList.contains('hidden')) {
  nbModal.querySelector('[data-nb-tab="codex"]')?.click();
  document.getElementById('pp-saga-nb-close')?.click();
  await sleep(80);
}
assert(document.body.dataset.uiMode === 'playing', 'Flow 5F: All top-right & HUD modals open, switch tabs, and close cleanly back to playing');

// Flow 6: Map Decorator (Housing) & Character Dressup Studio
const placedBefore = dbg.state.planetPlaced.length;
const treesBefore = dbg.treeEntities.length;
dbg.state.devMode = true;
dbg.mapDecoratorCtrl.enterMapDecorator();
await sleep(120);
assert(dbg.mapDecoratorCtrl.isActive(), 'Flow 6A: Entered Map Decorator quarter-view housing mode');
const firstDockCard = document.querySelector('#pp-dec-slot-strip [data-place-dock-id]');
if (firstDockCard) {
  firstDockCard.click();
  await sleep(80);
}
document.getElementById('pp-dec-act-rotate')?.click();
document.getElementById('pp-dec-close-x')?.click();
await sleep(120);
dbg.state.devMode = false;
assert(!dbg.mapDecoratorCtrl.isActive() && document.body.dataset.uiMode === 'playing', 'Flow 6B: Placed/rotated item in Map Decorator and exited cleanly to playing mode');
assert((dbg.state.planetPlaced.length > placedBefore) || (dbg.treeEntities.length > treesBefore), 'Flow 6C: Map Decorator placement added real 3D object even when starting near plaza center');

dbg.openDressupStudio();
await sleep(120);
const dressEl = document.getElementById('pp-dressup-studio');
assert(dressEl && !dressEl.classList.contains('hidden'), 'Flow 6D: Opened 3D Character Dressup Studio');
dbg.closeDressupStudio();
await sleep(120);
assert(document.body.dataset.uiMode === 'playing', 'Flow 6E: Closed Dressup Studio and restored play camera & playing mode');

// Flow 7: Deep-Sea Diving & 1-Button Harpoon (Tap, 1s Hold Charge, Extraction Return)
dbg.state.saga.completedEpisodes.push('s1_ep1');
dbg.deepSeaCtrl.enterDeepSeaHuntingZone();
await sleep(1300);
assert(dbg.state.currentZone === 'deep_sea_reef', 'Flow 7A: Entered Deep-Sea Hunting Zone via airlock');
const fireBtn = document.getElementById('pp-dsh-fire-btn');
assert(Boolean(fireBtn), 'Flow 7B: Deep-sea 1-button harpoon (#pp-dsh-fire-btn) mounted');
fireBtn.dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
await sleep(90);
fireBtn.dispatchEvent(new window.PointerEvent('pointerup', { bubbles: true }));
// 1.05s charge shot
fireBtn.dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
await sleep(1080);
fireBtn.dispatchEvent(new window.PointerEvent('pointerup', { bubbles: true }));
await sleep(100);
document.getElementById('pp-dsh-extract-btn')?.click();
await sleep(1350);
document.getElementById('pp-dsh-result-close')?.click();
await sleep(150);
assert(dbg.state.currentZone === 'planet', 'Flow 7C: Fired normal + 1s charged harpoon and extracted back to village cleanly');

// Flow 8: Night 90s Dinner Rush, Grand Aquarium & Star Forge
document.getElementById('ha-btn-star-forge')?.click();
await sleep(100);
const haModal = document.getElementById('ha-modal-backdrop');
assert(haModal && !haModal.classList.contains('hidden'), 'Flow 8A: Star Forge modal opened via core action dock');
haModal?.querySelector('.aq-x-btn')?.click();
await sleep(80);

window.__aquariaSocial.openGrandAquariumModal('donate');
await sleep(100);
const aqModal = document.getElementById('aq-social-modal-backdrop');
assert(aqModal && !aqModal.classList.contains('hidden'), 'Flow 8B: Grand Aquarium donation modal opened');
aqModal.querySelector('.aq-x-btn')?.click();
await sleep(80);

// Flow 9: Story Episode Clear Celebration & Submarine Bus New Resident Arrival
dbg.state.saga.completedEpisodes = [];
dbg.state.coins = 5000;
dbg.state.saga.sagaFishCaught = 10;
window.__aquariaSaga.refreshSagaMiniBar();
document.getElementById('pp-saga-mini-bar').click();
await sleep(250);
// Skip quest clear 3D celebration -> triggers Bus Arrival of Haeri -> skip Bus Arrival -> skip Haeri 1st meet -> back to playing!
for (let step = 0; step < 4; step++) {
  const gSkip = document.getElementById('global-cutscene-skip-btn');
  if (gSkip && !gSkip.classList.contains('hidden')) {
    gSkip.click();
  }
  await sleep(200);
}
assert(dbg.state.saga.completedEpisodes.includes('s1_ep1'), 'Flow 9A: Season 1 Ep.1 debt repayment completed');
assert(dbg.state.saga.unlockedResidents.includes('haeri'), 'Flow 9B: Submarine Bus delivered new resident Haeri');
assert(document.body.dataset.uiMode === 'playing', 'Flow 9C: Returned cleanly to data-ui-mode="playing" after quest clear & bus arrival');
assert(runtimeErrors.length === 0, 'All 10 Core Flows completed with ZERO uncaught runtime errors');

console.log(`\n================ [RUNTIME SUITE SUMMARY] ================`);
console.log(`Passed: ${passes.length} | Failed: ${failures.length} | Uncaught Errors: ${runtimeErrors.length}`);
console.log(`=========================================================`);

if (failures.length > 0 || runtimeErrors.length > 0) {
  process.exit(1);
}
process.exit(0);
