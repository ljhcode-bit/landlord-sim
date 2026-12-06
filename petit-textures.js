// 쁘띠 플래닛(Petit Planet) — 선명한 리얼 대자연(Lush Nature) 고밀도 프로시저럴 텍스처 & 코발트 스카이 생성기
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

// 생기 있고 진한 리얼 포레스트 그린(#2D7A47 ~ #1E5631) 풀결 텍스처
export function getGrassTexture(baseHex = '#2D7A47', rep = 1) {
  return makeCanvasTex(`lush_grass_v4_${baseHex}`, 256, 256, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, baseHex);
    bg.addColorStop(0.55, '#25693C');
    bg.addColorStop(1, '#1E5631');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 깊이감 있는 잔디 군락 암부·명부 패치
    for (let i = 0; i < 360; i++) {
      const x = (i * 73 + 17) % w;
      const y = (i * 137 + 11) % h;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(76, 168, 92, 0.34)'
        : i % 3 === 1
          ? 'rgba(20, 62, 34, 0.36)'
          : 'rgba(112, 196, 98, 0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y, 8, 4, (i % 5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 세밀한 풀잎 결 스트로크
    ctx.lineWidth = 1.9;
    for (let i = 0; i < 280; i++) {
      const x = (i * 97 + 13) % (w - 8) + 4;
      const y = (i * 53 + 29) % (h - 8) + 4;
      ctx.strokeStyle = i % 3 === 0
        ? 'rgba(128, 214, 106, 0.48)'
        : i % 3 === 1
          ? 'rgba(18, 56, 30, 0.44)'
          : 'rgba(64, 152, 82, 0.42)';
      ctx.beginPath();
      ctx.moveTo(x, y + 5);
      ctx.quadraticCurveTo(x + 1.5, y, x + (i % 3 - 1) * 3.2, y - 6);
      ctx.stroke();
    }
  }, rep, rep);
}

// 드넓은 초원용 클로버·자연 풀결 텍스처
export function getCloverGrassTexture(baseHex = '#2D7A47', rep = 1) {
  return makeCanvasTex(`lush_meadow_v4_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 280; i++) {
      const x = (i * 71 + 19) % w;
      const y = (i * 131 + 13) % h;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(68, 162, 88, 0.35)'
        : i % 3 === 1
          ? 'rgba(22, 68, 38, 0.34)'
          : 'rgba(116, 202, 102, 0.20)';
      ctx.beginPath();
      ctx.ellipse(x, y, 11, 5.5, (i % 6) * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // 풀잎 결
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 220; i++) {
      const x = (i * 89 + 7) % (w - 8) + 4;
      const y = (i * 61 + 19) % (h - 8) + 4;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(124, 212, 104, 0.42)' : 'rgba(18, 58, 31, 0.40)';
      ctx.beginPath();
      ctx.moveTo(x, y + 4);
      ctx.quadraticCurveTo(x + 1, y - 1, x + (i % 3 - 1) * 2.8, y - 5.5);
      ctx.stroke();
    }

    // 자연스러운 토끼풀·작은 흰 들꽃 점묘
    for (let i = 0; i < 12; i++) {
      const fx = (i * 59 + 22) % (w - 16) + 8;
      const fy = (i * 101 + 17) % (h - 16) + 8;
      ctx.fillStyle = i % 4 === 0 ? 'rgba(255, 250, 218, 0.72)' : 'rgba(42, 118, 62, 0.52)';
      ctx.beginPath();
      ctx.arc(fx, fy, i % 4 === 0 ? 2.1 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

export function getFoliageTexture(baseHex = '#266E3E', hiHex = '#66C25E', shadowHex = '#143D22') {
  return makeCanvasTex(`lush_foliage_v4_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) {
      const x = (i * 67 + 15) % w;
      const y = (i * 113 + 9) % h;
      ctx.fillStyle = i % 3 === 0 ? hiHex : i % 3 === 1 ? shadowHex : baseHex;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(x, y, 11 + (i % 4) * 2.5, 7 + (i % 3) * 2, (i % 5) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, 2, 2);
}

export function getWallStuccoTexture(baseHex = '#F5EBDC') {
  return makeCanvasTex(`nat_stucco_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const stoneCols = ['rgba(182, 158, 128, 0.28)', 'rgba(204, 182, 152, 0.30)', 'rgba(154, 130, 102, 0.22)'];
    for (let i = 0; i < 38; i++) {
      ctx.fillStyle = stoneCols[i % 3];
      const bx = (i * 79) % (w - 28);
      const by = (i * 53) % (h - 14);
      ctx.beginPath();
      ctx.roundRect(bx, by, 24, 11, 4);
      ctx.fill();
    }
  }, 2, 2);
}

export function getRoofShingleTexture(mainHex = '#8C4A2F', hiHex = '#B26644', shadowHex = '#592B18') {
  return makeCanvasTex(`nat_roof_${mainHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = mainHex;
    ctx.fillRect(0, 0, w, h);
    const rows = 6;
    const cols = 6;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r <= rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const cx = c * cw + offset + cw * 0.5;
        const cy = r * rh;
        ctx.fillStyle = shadowHex;
        ctx.beginPath();
        ctx.arc(cx, cy + 3, cw * 0.52, 0, Math.PI, false);
        ctx.fill();

        const g = ctx.createLinearGradient(cx, cy - rh * 0.4, cx, cy + rh * 0.6);
        g.addColorStop(0, hiHex);
        g.addColorStop(1, mainHex);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, cw * 0.5, 0, Math.PI, false);
        ctx.fill();
      }
    }
  }, 2, 2);
}

export function getStripedAwningTexture(stripeHex = '#3A7D52', creamHex = '#F7F1E3') {
  return makeCanvasTex(`nat_awning_${stripeHex}`, 256, 128, (ctx, w, h) => {
    const stripes = 8;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeHex : creamHex;
      ctx.fillRect(i * sw, 0, sw + 1, h);
    }
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(255,255,255,0.16)');
    shade.addColorStop(1, 'rgba(32,22,12,0.28)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getWoodPlankTexture(baseHex = '#8A5632', darkHex = '#523018', repX = 1, repY = 1) {
  return makeCanvasTex(`nat_wood_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const planks = 5;
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      ctx.fillStyle = p % 2 === 0 ? 'rgba(255, 224, 180, 0.10)' : 'rgba(42, 20, 8, 0.14)';
      ctx.fillRect(0, y, w, ph);
      ctx.strokeStyle = darkHex;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(58, 30, 12, 0.22)';
      ctx.lineWidth = 1.5;
      for (let g = 1; g <= 3; g++) {
        ctx.beginPath();
        ctx.moveTo(0, y + (ph * g) / 4);
        ctx.bezierCurveTo(w * 0.33, y + (ph * g) / 4 + 4, w * 0.66, y + (ph * g) / 4 - 4, w, y + (ph * g) / 4);
        ctx.stroke();
      }
    }
  }, repX, repY);
}

// 갈색 흙 단면이 노출된 리얼한 계단식 초원 절벽 텍스처 (Terraced Earth Cliff with Grass Top)
export function getCliffStrataTexture(baseHex = '#6E492D', grassTopHex = '#2D7A47') {
  return makeCanvasTex(`earth_cliff_v4_${baseHex}_${grassTopHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5A3A22');
    g.addColorStop(0.30, baseHex);
    g.addColorStop(0.68, '#7C5436');
    g.addColorStop(1, '#432A18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 리얼한 황토·적갈색 토양 지층 레이어
    const strataCols = [
      'rgba(128, 88, 56, 0.55)',
      'rgba(96, 62, 38, 0.58)',
      'rgba(142, 98, 62, 0.48)',
      'rgba(82, 52, 30, 0.62)',
      'rgba(114, 76, 46, 0.52)'
    ];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = strataCols[i];
      ctx.fillRect(0, 22 + i * 46, w, 46);
      ctx.fillStyle = 'rgba(38, 22, 10, 0.28)';
      ctx.fillRect(0, 22 + (i + 1) * 46 - 3, w, 3);
    }

    // 절벽 단면에 박힌 자연 암석·자갈 디테일
    const rockCols = ['#8E7B66', '#756350', '#9E8972', '#5C4B3B'];
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = rockCols[i % rockCols.length];
      ctx.beginPath();
      ctx.ellipse((i * 83 + 19) % w, 38 + ((i * 61) % (h - 52)), 11, 7, (i % 4) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // 잔디 처마 아래 깊은 접촉 그림자(AO) + 진초록 잔디 드리움
    ctx.fillStyle = 'rgba(14, 28, 16, 0.62)';
    ctx.fillRect(0, 14, w, 14);

    ctx.fillStyle = grassTopHex;
    ctx.fillRect(0, 0, w, 17);
    for (let x = 0; x < w; x += 18) {
      ctx.fillStyle = (x / 18) % 2 === 0 ? grassTopHex : '#236338';
      ctx.beginPath();
      ctx.arc(x + 9, 17, 9.5, 0, Math.PI);
      ctx.fill();
    }
  }, 1, 1);
}

export function getWaterCausticsTexture(baseHex = '#228BE6') {
  return makeCanvasTex(`lush_water_v4_${baseHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1D7ED6');
    g.addColorStop(0.5, baseHex);
    g.addColorStop(1, '#1565C0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(220, 246, 255, 0.45)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 26; i++) {
      const cx = (i * 67 + 20) % w;
      const cy = (i * 97 + 14) % h;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18 + (i % 3) * 6, 7 + (i % 2) * 4, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.arc((i * 53 + 9) % w, (i * 89 + 15) % h, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);
}

// 자연스러운 회갈색 강돌 산책로 텍스처 (구 파스텔 타일 완전 대체)
export function getPastelCobbleTexture(rep = 2) {
  return makeCanvasTex('natural_river_cobble_v4', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5D5244';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#9E9282', '#8B7F6F', '#AFA393', '#7A6E5F'];
    const n = 4;
    const cell = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(c * cell + 5, r * cell + 5, cell - 10, cell - 10, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 250, 240, 0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }, rep, rep);
}

// 자연 오솔길 흙길 텍스처
export function getDirtTrailTexture(rep = 1) {
  return makeCanvasTex('natural_dirt_trail_v4', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8B6846';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(162, 126, 88, 0.36)' : 'rgba(92, 64, 38, 0.34)';
      ctx.beginPath();
      ctx.ellipse((i * 79 + 11) % w, (i * 113 + 17) % h, 9, 5, (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

const imgTexCache = new Map();
const texLoader = new THREE.TextureLoader();

export function getImageTexture(url) {
  if (!imgTexCache.has(url)) {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    imgTexCache.set(url, t);
  }
  return imgTexCache.get(url);
}

export function getRepeatingImageTexture(url, repX = 1, repY = 1) {
  const key = `${url}__rep_${repX}_${repY}`;
  if (!imgTexCache.has(key)) {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    t.anisotropy = 4;
    imgTexCache.set(key, t);
  }
  return imgTexCache.get(key);
}

export function getSoftShadowTexture() {
  return makeCanvasTex('soft_contact_shadow_ao_v4', 128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.04, w / 2, h / 2, w * 0.49);
    g.addColorStop(0, 'rgba(10, 26, 16, 0.80)');
    g.addColorStop(0.40, 'rgba(14, 34, 22, 0.52)');
    g.addColorStop(0.74, 'rgba(18, 42, 28, 0.20)');
    g.addColorStop(1, 'rgba(18, 42, 28, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getStardustGlowTexture() {
  return makeCanvasTex('stardust_glow_v4', 64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w * 0.48);
    g.addColorStop(0, 'rgba(255, 254, 238, 1.0)');
    g.addColorStop(0.34, 'rgba(196, 245, 255, 0.82)');
    g.addColorStop(0.70, 'rgba(116, 198, 255, 0.28)');
    g.addColorStop(1, 'rgba(116, 198, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getCheckerTileTexture(c1 = '#EDE3D2', c2 = '#C9B89E', rep = 3) {
  return makeCanvasTex(`nat_checker_${c1}_${c2}`, 128, 128, (ctx, w, h) => {
    const half = w / 2;
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);
    ctx.strokeStyle = 'rgba(110, 90, 68, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, half, half);
    ctx.strokeRect(half, half, half, half);
  }, rep, rep);
}

export function getTerracottaTileTexture(rep = 2) {
  return makeCanvasTex('terracotta_barrel_v4', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#A85232';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#B85E3B', '#9A482A', '#C46A45', '#873D22'];
    const cw = w / 8;
    const rh = h / 5;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(c * cw + 1, r * rh + 2, cw - 2, rh - 3, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(68, 28, 12, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }, rep, rep);
}

// 깊고 청량한 코발트 스카이 블루(#2575FC ~ #5FA8D3) + 은은한 낮별빛 & 구름 결 스카이 돔 텍스처
export function getSkyGradientTexture(mode = 'day', customSky = '#2575FC') {
  return makeCanvasTex(`cobalt_sky_v4_${mode}_${customSky}`, 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'sunset') {
      g.addColorStop(0, '#1D3B8B');
      g.addColorStop(0.42, '#D96B52');
      g.addColorStop(0.76, '#F4AD68');
      g.addColorStop(1, '#FCE0A6');
    } else if (mode === 'night') {
      g.addColorStop(0, '#09142E');
      g.addColorStop(0.50, '#142B5E');
      g.addColorStop(1, '#264E86');
    } else {
      g.addColorStop(0, '#1A5CE0');
      g.addColorStop(0.32, customSky || '#2575FC');
      g.addColorStop(0.68, '#5FA8D3');
      g.addColorStop(0.90, '#96CEEC');
      g.addColorStop(1, '#BCE2F7');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 상공에 은은하게 반짝이는 쁘띠 플래닛 별빛 포인트
    for (let i = 0; i < 75; i++) {
      const sx = (i * 97 + 31) % w;
      const sy = (i * 53 + 11) % Math.floor(h * 0.58);
      const r = (i % 4 === 0) ? 1.8 : 1.1;
      ctx.fillStyle = mode === 'night' ? 'rgba(255, 252, 224, 0.92)' : 'rgba(255, 255, 255, 0.62)';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 지평선 위쪽 부드러운 적운(뭉게구름) 레이어
    if (mode !== 'night') {
      for (let c = 0; c < 8; c++) {
        const cx = (c * 72 + 28) % w;
        const cy = Math.floor(h * 0.62) + (c % 3) * 24;
        const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42);
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 46, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 1, 1);
}

// ==================== STEP 1: Multi-Layer 2048x2048 PBR 지형 텍스처 (Albedo + NormalMap + RoughnessMap) ====================
let cachedPBRTerrainMaps = null;

function hash2D(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, y, period) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2D(x0, y0);
  const b = hash2D(x1, y0);
  const c = hash2D(x0, y1);
  const d = hash2D(x1, y1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbmTileable(u, v) {
  let sum = 0;
  let amp = 0.5;
  let freq = 6;
  for (let o = 0; o < 4; o++) {
    sum += valueNoise2D(u * freq, v * freq, freq) * amp;
    freq *= 2;
    amp *= 0.5;
  }
  return sum;
}

export function getTerrainPBRMaps(repeatX = 16, repeatY = 16) {
  if (cachedPBRTerrainMaps) return cachedPBRTerrainMaps;

  // 1) 타일링 가능한 256x256 하이트필드 계산 후 2048x2048 Albedo + 512x512 Normal/Roughness 생성 (초고속·초선명!)
  const gridS = 256;
  const hField = new Float32Array(gridS * gridS);
  const moistField = new Float32Array(gridS * gridS);
  for (let y = 0; y < gridS; y++) {
    const v = y / gridS;
    for (let x = 0; x < gridS; x++) {
      const u = x / gridS;
      const n1 = fbmTileable(u, v);
      const n2 = fbmTileable(u + 0.37, v + 0.61);
      const grain = hash2D(x, y) * 0.14;
      hField[y * gridS + x] = Math.min(1, Math.max(0, n1 * 0.78 + n2 * 0.12 + grain));
      moistField[y * gridS + x] = n2;
    }
  }

  // 2048x2048 Multi-Layer PBR Albedo Canvas (부엽토 #2B1D12 · 숲 이끼/잔디 #254D27~#3A5F27 · 모래자갈 #6E5A44 혼합)
  const albCanvas = document.createElement('canvas');
  albCanvas.width = 2048;
  albCanvas.height = 2048;
  const actx = albCanvas.getContext('2d');

  // 먼저 256x256 오프스크린에 픽셀 단위 다층 바이오매스 블렌딩 후 2048로 부드럽게 확장
  const baseSmall = document.createElement('canvas');
  baseSmall.width = gridS;
  baseSmall.height = gridS;
  const bctx = baseSmall.getContext('2d');
  const bImg = bctx.createImageData(gridS, gridS);
  const bData = bImg.data;

  // 팔레트: 부엽토(#2B1D12), 진한 숲 이끼(#254D27), 야생 들풀(#3A5F27), 모래 자갈(#6E5A44)
  for (let i = 0; i < gridS * gridS; i++) {
    const h = hField[i];
    const m = moistField[i];
    let r, g, b;
    if (m < 0.34) {
      // 습기 머금은 부엽토 + 모래 자갈 결
      const t = m / 0.34;
      r = 43 + (110 - 43) * t * 0.55;
      g = 29 + (90 - 29) * t * 0.55;
      b = 18 + (68 - 18) * t * 0.55;
    } else if (m < 0.66) {
      // 깊은 숲 이끼 #254D27 -> 야생 잔디 #3A5F27
      const t = (m - 0.34) / 0.32;
      r = 37 + (58 - 37) * t;
      g = 77 + (95 - 77) * t;
      b = 39 + (39 - 39) * t;
    } else {
      // 햇살 받는 이끼풀 + 자갈 하이라이트
      const t = (m - 0.66) / 0.34;
      r = 58 + (92 - 58) * t;
      g = 95 + (126 - 95) * t;
      b = 39 + (44 - 39) * t;
    }
    const shade = 0.78 + h * 0.44;
    const idx = i * 4;
    bData[idx] = Math.min(255, Math.max(0, Math.round(r * shade)));
    bData[idx + 1] = Math.min(255, Math.max(0, Math.round(g * shade)));
    bData[idx + 2] = Math.min(255, Math.max(0, Math.round(b * shade)));
    bData[idx + 3] = 255;
  }
  bctx.putImageData(bImg, 0, 0);
  actx.imageSmoothingEnabled = true;
  actx.drawImage(baseSmall, 0, 0, 2048, 2048);

  // 2048 고해상도 초미세 입자 · 자갈 · 흙결 · 잎맥 디테일 덧그리기
  for (let i = 0; i < 4200; i++) {
    const px = (i * 397 + 53) % 2048;
    const py = (i * 613 + 97) % 2048;
    const kind = i % 5;
    if (kind === 0) {
      actx.fillStyle = 'rgba(43, 29, 18, 0.28)';
      actx.beginPath();
      actx.ellipse(px, py, 14 + (i % 9), 7 + (i % 5), (i % 7) * 0.4, 0, Math.PI * 2);
      actx.fill();
    } else if (kind === 1) {
      actx.fillStyle = 'rgba(124, 181, 24, 0.24)';
      actx.beginPath();
      actx.moveTo(px, py);
      actx.lineTo(px + 3, py - 15);
      actx.lineTo(px + 6, py);
      actx.fill();
    } else if (kind === 2) {
      actx.fillStyle = 'rgba(110, 90, 68, 0.36)';
      actx.beginPath();
      actx.arc(px, py, 3.2 + (i % 4), 0, Math.PI * 2);
      actx.fill();
    } else {
      actx.fillStyle = 'rgba(37, 77, 39, 0.26)';
      actx.fillRect(px, py, 8, 3);
    }
  }

  // Sobel 3x3 기반 탄젠트 NormalMap + RoughnessMap 생성
  const normCanvas = document.createElement('canvas');
  normCanvas.width = gridS;
  normCanvas.height = gridS;
  const nctx = normCanvas.getContext('2d');
  const nImg = nctx.createImageData(gridS, gridS);
  const nData = nImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = gridS;
  roughCanvas.height = gridS;
  const rctx = roughCanvas.getContext('2d');
  const rImg = rctx.createImageData(gridS, gridS);
  const rData = rImg.data;

  const strength = 5.2;
  const sampleH = (x, y) => {
    const sx = ((x % gridS) + gridS) % gridS;
    const sy = ((y % gridS) + gridS) % gridS;
    return hField[sy * gridS + sx];
  };

  for (let y = 0; y < gridS; y++) {
    for (let x = 0; x < gridS; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * gridS + x) * 4;
      nData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;

      // 습한 부엽토/이끼는 거칠기 0.60, 마른 풀/자갈은 0.90
      const mVal = moistField[y * gridS + x];
      const roughByte = Math.round((0.62 + mVal * 0.28 + (1 - hField[y * gridS + x]) * 0.08) * 255);
      const cl = Math.min(242, Math.max(138, roughByte));
      rData[idx] = cl;
      rData[idx + 1] = cl;
      rData[idx + 2] = cl;
      rData[idx + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(albCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeatX, repeatY);
  normalMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  cachedPBRTerrainMaps = { map, normalMap, roughnessMap };
  return cachedPBRTerrainMaps;
}

// ==================== STEP 5: 큼직한 재료 일러스트 카드(160x190px, 그림 비중 80%) 고해상도 아트 생성기 ====================
const matCardArtCache = new Map();

export function getMaterialCardArtUrl(itemId, fallbackEmoji = '✨', accentHex = '#38BDF8') {
  const key = `${itemId}_${accentHex}`;
  if (matCardArtCache.has(key)) return matCardArtCache.get(key);

  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 300;
  const ctx = c.getContext('2d');

  // 배경 아우라 그라데이션 (고급 판타지 카드 일러스트 스타일)
  const bgThemes = {
    fruit_swirl_purple: ['#1B103A', '#4C1D95', '#A855F7'],
    fruit_flame_coral: ['#3B0F1A', '#9A3412', '#FB7185'],
    fruit_crystal_aqua: ['#0A2338', '#0E7490', '#38BDF8'],
    fruit_star_gold: ['#382208', '#B45309', '#FDE047'],
    branch_starwood: ['#0C2824', '#166534', '#2DD4BF'],
    flower_celestial: ['#2B123A', '#9D174D', '#F472B6'],
    seawater: ['#0B2344', '#1D4ED8', '#60A5FA'],
    purified_water: ['#082F49', '#0284C7', '#7DD3FC'],
    refined_plank: ['#2E1A0E', '#78350F', '#F59E0B'],
    fertile_compost: ['#172E14', '#3F6212', '#A3E635'],
    cut_prism_gem: ['#1E1242', '#4F46E5', '#67E8F9'],
    star_crystal: ['#0A2540', '#0284C7', '#7DD3FC'],
    moonstone: ['#1E1B4B', '#4338CA', '#C4B5FD'],
    sun_amber: ['#3B1F06', '#D97706', '#FDE047']
  };
  const pal = bgThemes[itemId] || ['#102238', '#1E3A5F', accentHex || '#4ADE80'];

  const grad = ctx.createRadialGradient(160, 140, 18, 160, 150, 210);
  grad.addColorStop(0, pal[2]);
  grad.addColorStop(0.48, pal[1]);
  grad.addColorStop(1, pal[0]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 300);

  // 방사형 빛줄기 (God-ray shimmer)
  ctx.save();
  ctx.translate(160, 145);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    const rg = ctx.createLinearGradient(0, 0, 0, -170);
    rg.addColorStop(0, 'rgba(255, 252, 224, 0.22)');
    rg.addColorStop(1, 'rgba(255, 252, 224, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(26, -165);
    ctx.lineTo(-26, -165);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 고유 3D 스타일 페인터리 오브젝트 드로잉
  ctx.save();
  ctx.translate(160, 156);

  if (itemId && itemId.startsWith('fruit_')) {
    // 악마의 열매 스타일 소용돌이 양각 + 꼬불꼬불 꼭지!
    const fCol = itemId === 'fruit_swirl_purple' ? ['#D8B4FE', '#7E22CE', '#3B0764']
      : itemId === 'fruit_flame_coral' ? ['#FECDD3', '#F43F5E', '#881337']
      : itemId === 'fruit_crystal_aqua' ? ['#BAE6FD', '#0EA5E9', '#0C4A6E']
      : ['#FEF08A', '#EAB308', '#854D0E'];

    // 꼬불꼬불 나선 꼭지
    ctx.strokeStyle = '#65A30D';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.bezierCurveTo(-4, -108, 34, -124, 42, -96);
    ctx.bezierCurveTo(48, -78, 18, -74, 24, -92);
    ctx.stroke();
    // 꼭지 잎사귀
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(-28, -86, 26, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // 열매 본체 구체 음영
    const fg = ctx.createRadialGradient(-24, -26, 12, 0, 0, 86);
    fg.addColorStop(0, fCol[0]);
    fg.addColorStop(0.52, fCol[1]);
    fg.addColorStop(1, fCol[2]);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 6, 78, 0, Math.PI * 2);
    ctx.fill();

    // 3D 양각 소용돌이 문양 5개
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 4.5;
    const swirlPts = [[-32, -16], [28, -14], [-22, 34], [26, 36], [0, 8]];
    for (const [sx, sy] of swirlPts) {
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 3.1; t += 0.25) {
        const r = t * 2.1;
        const px = sx + Math.cos(t) * r;
        const py = sy + Math.sin(t) * r;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (itemId === 'branch_starwood' || itemId === 'twig') {
    // 뒤틀린 별빛 고목가지 + 형광 청록 이끼 + 황금 버섯 + 호박 수액
    ctx.strokeStyle = '#6B4423';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-88, 52);
    ctx.bezierCurveTo(-30, 12, 20, -28, 86, -54);
    ctx.stroke();
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(-48, -42, -72, -62);
    ctx.stroke();
    // 청록 발광 이끼
    ctx.fillStyle = '#2DD4BF';
    ctx.beginPath();
    ctx.ellipse(-28, 12, 26, 12, -0.45, 0, Math.PI * 2);
    ctx.ellipse(30, -26, 22, 10, -0.35, 0, Math.PI * 2);
    ctx.fill();
    // 황금 미니 버섯 2개
    for (const [mx, my] of [[-4, -14], [18, -32]]) {
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(mx - 4, my, 8, 18);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(mx, my, 16, Math.PI, 0);
      ctx.fill();
    }
    // 영롱한 호박 수액 방울
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(54, -22, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'flower_celestial' || itemId === 'wildflower') {
    // 말린 날개형 오로라 백합 꽃잎
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * Math.PI * 2);
      const pg = ctx.createLinearGradient(0, -10, 0, -96);
      pg.addColorStop(0, '#FDF2F8');
      pg.addColorStop(0.55, '#F472B6');
      pg.addColorStop(1, '#38BDF8');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(32, -46, 0, -96);
      ctx.quadraticCurveTo(-32, -46, 0, -8);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'seawater' || itemId === 'purified_water' || itemId === 'dew_drop') {
    // 유리 플라스크 / 생명수 성배
    const isPure = itemId === 'purified_water';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 18, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-18, -76, 36, 36);
    ctx.strokeRect(-18, -76, 36, 36);
    // 내부 액체
    const lg = ctx.createLinearGradient(0, -24, 0, 84);
    lg.addColorStop(0, isPure ? '#7DD3FC' : '#3B82F6');
    lg.addColorStop(1, isPure ? '#0284C7' : '#1E3A8A');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(0, 20, 56, 0.15, Math.PI - 0.15);
    ctx.closePath();
    ctx.fill();
    if (isPure) {
      ctx.fillStyle = '#FEF08A';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', 0, 32);
    }
  } else {
    // 기타 작물·광물·어류·목재는 대형 입체 엠블럼 + 발광 링
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.arc(0, -4, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = '96px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fallbackEmoji || '✨', 0, 2);
  }

  // 별빛 스파클 5개 오버레이
  ctx.fillStyle = '#FFFBEB';
  for (const [sx, sy, sr] of [[-95, -82, 4], [92, -68, 5], [-84, 72, 3.5], [88, 64, 4.5], [14, -104, 3]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const url = c.toDataURL('image/png');
  matCardArtCache.set(key, url);
  return url;
}
