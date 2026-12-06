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
