// 쁘띠 플래닛(Petit Planet) — 평화로운 벨벳 잔디 · 파스텔 자연석 축대 · 나무 그늘 그림자 · 부드러운 힐링 하늘 텍스처 모듈
import * as THREE from 'three';

const texCache = new Map();

function makeCanvasTex(key, w, h, drawFn, repeatX = 1, repeatY = 1) {
  const fullKey = `${key}_${repeatX}_${repeatY}`;
  if (texCache.has(fullKey)) return texCache.get(fullKey);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(fullKey, tex);
  return tex;
}

// 바둑판 격자 경계선이 전혀 없는 부드러운 벨벳 잔디 텍스처
export function getGrassTexture(baseHex = '#68B842', rep = 1) {
  return makeCanvasTex(`velvet_grass_v6_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = (i * 73 + 29) % w;
      const y = (i * 137 + 19) % h;
      const rg = ctx.createRadialGradient(x, y, 2, x, y, 36);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(138, 214, 88, 0.22)' : 'rgba(66, 138, 58, 0.18)');
      rg.addColorStop(1, 'rgba(104, 184, 66, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, 36, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

export function getCloverGrassTexture(baseHex = '#68B842', rep = 1) {
  return getGrassTexture(baseHex, rep);
}

export function getFoliageTexture(baseHex = '#3D7A47', hiHex = '#74B852', shadowHex = '#234D30') {
  return makeCanvasTex(`soft_foliage_v6_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const x = (i * 67 + 15) % w;
      const y = (i * 113 + 9) % h;
      ctx.fillStyle = i % 3 === 0 ? hiHex : i % 3 === 1 ? shadowHex : baseHex;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(x, y, 12 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, 1, 1);
}

export function getWallStuccoTexture(baseHex = '#F5EFE6') {
  return makeCanvasTex(`cozy_stucco_v6_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const stoneCols = ['rgba(196, 180, 158, 0.24)', 'rgba(214, 198, 176, 0.26)', 'rgba(176, 160, 140, 0.18)'];
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = stoneCols[i % 3];
      const bx = (i * 79) % (w - 30);
      const by = (i * 53) % (h - 16);
      ctx.beginPath();
      ctx.roundRect(bx, by, 26, 12, 6);
      ctx.fill();
    }
  }, 2, 2);
}

export function getWoodPlankTexture(baseHex = '#9E734E', darkHex = '#6E4B2E', repX = 1, repY = 1) {
  return makeCanvasTex(`cozy_wood_v6_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const planks = 5;
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      ctx.fillStyle = p % 2 === 0 ? 'rgba(255, 236, 205, 0.12)' : 'rgba(62, 36, 16, 0.10)';
      ctx.fillRect(0, y, w, ph);
      ctx.strokeStyle = darkHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, repX, repY);
}

// STEP 2.3: 레퍼런스 배경과 동일한 부드러운 파스텔 웜 그레이·베이지 자연석 축대 옹벽(#B8B0A4) 텍스처
export function getCliffStrataTexture(baseHex = '#B8B0A4', grassTopHex = '#74BE46') {
  return makeCanvasTex(`pastel_stone_retaining_v6_${baseHex}_${grassTopHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#C9ADA3');
    g.addColorStop(0.24, '#C4B9AC');
    g.addColorStop(0.68, baseHex);
    g.addColorStop(1, '#9E968B');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 부드럽고 둥근 파스텔 자연석 블록 결
    const rows = 4;
    const cols = 4;
    const rh = (h - 24) / rows;
    const cw = w / cols;
    const blockTones = ['rgba(222, 214, 202, 0.48)', 'rgba(198, 188, 175, 0.45)', 'rgba(210, 192, 182, 0.40)', 'rgba(182, 174, 163, 0.45)'];
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = blockTones[(r * 3 + c + 4) % blockTones.length];
        ctx.beginPath();
        ctx.roundRect(c * cw + off + 4, 22 + r * rh + 3, cw - 8, rh - 6, 10);
        ctx.fill();
      }
    }

    // 상단 포근한 잔디 덮개(Lip)
    ctx.fillStyle = grassTopHex;
    ctx.fillRect(0, 0, w, 20);
    ctx.fillStyle = 'rgba(54, 102, 48, 0.22)';
    ctx.fillRect(0, 20, w, 5);
  }, 1, 1);
}

// 인위적인 동그라미 선을 완전히 없앤 맑고 부드러운 파스텔 아쿠아 물결 텍스처
export function getWaterCausticsTexture(baseHex = '#5CC4D4') {
  return makeCanvasTex(`pastel_aqua_v6_${baseHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#72D3DF');
    g.addColorStop(0.55, baseHex);
    g.addColorStop(1, '#3FA2DC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getPastelCobbleTexture(rep = 1) {
  return makeCanvasTex('cozy_warm_stone_path_v6', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#B8AC9C';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#D6CCC0', '#C8BCB0', '#E2D9CE', '#BEB2A4'];
    const n = 3;
    const cell = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(c * cell + 7, r * cell + 7, cell - 14, cell - 14, 22);
        ctx.fill();
      }
    }
  }, rep, rep);
}

// 따뜻한 코코아 브라운 오솔길(#7A5C43) 텍스처
export function getDirtTrailTexture(rep = 1) {
  return makeCanvasTex('cozy_cocoa_trail_v6', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7A5C43';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const rg = ctx.createRadialGradient((i * 79) % w, (i * 113) % h, 2, (i * 79) % w, (i * 113) % h, 26);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(140, 108, 80, 0.25)' : 'rgba(98, 72, 50, 0.22)');
      rg.addColorStop(1, 'rgba(122, 92, 67, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc((i * 79) % w, (i * 113) % h, 26, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

// 나무 아래 잔디밭에 드리워지는 부드러운 나뭇잎 그림자(Soft Dappled Leaf Shadow) 텍스처!
export function getSoftShadowTexture() {
  return makeCanvasTex('soft_dappled_shadow_v6', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const baseG = ctx.createRadialGradient(w / 2, h / 2, w * 0.06, w / 2, h / 2, w * 0.48);
    baseG.addColorStop(0, 'rgba(26, 68, 38, 0.48)');
    baseG.addColorStop(0.55, 'rgba(32, 78, 42, 0.30)');
    baseG.addColorStop(0.85, 'rgba(38, 88, 46, 0.10)');
    baseG.addColorStop(1, 'rgba(38, 88, 46, 0)');
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 0, w, h);

    // 둥근 나뭇잎 실루엣 얼룩으로 자연스러운 햇살 투과 효과 연출
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = w * (0.14 + (i % 3) * 0.08);
      const lx = w / 2 + Math.cos(a) * r;
      const ly = h / 2 + Math.sin(a) * r;
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, w * 0.13);
      lg.addColorStop(0, 'rgba(22, 62, 34, 0.26)');
      lg.addColorStop(1, 'rgba(22, 62, 34, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, w * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);
}

export function getStardustGlowTexture() {
  return makeCanvasTex('peaceful_glow_v6', 64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w * 0.48);
    g.addColorStop(0, 'rgba(255, 254, 240, 0.95)');
    g.addColorStop(0.42, 'rgba(255, 245, 198, 0.55)');
    g.addColorStop(1, 'rgba(255, 245, 198, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

// 탐스러운 망고 열매 주황·연두 투톤 그라데이션 텍스처
export function getMangoGradientTexture() {
  return makeCanvasTex('mango_fruit_grad_v6', 128, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#78B838');
    g.addColorStop(0.35, '#F2B830');
    g.addColorStop(0.75, '#F27D32');
    g.addColorStop(1.0, '#E85D38');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

// 레퍼런스 상단 하늘처럼 포근하고 밝은 파스텔 스카이 블루(#7EC0F8 ~ #DFF2FF) + 솜사탕 구름
export function getSkyGradientTexture(mode = 'day') {
  return makeCanvasTex(`peaceful_pastel_sky_v6_${mode}`, 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#6AB2F2');
    g.addColorStop(0.38, '#93CCFA');
    g.addColorStop(0.72, '#C5E6FE');
    g.addColorStop(1.0, '#EAF7FF');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let c = 0; c < 10; c++) {
      const cx = (c * 68 + 24) % w;
      const cy = Math.floor(h * 0.48) + (c % 3) * 28;
      const cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, 56);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);
}
