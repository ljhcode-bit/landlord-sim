// 쁘띠 플래닛(Petit Planet) — 고밀도 캔버스 텍스처 & 스카이 그라데이션 생성기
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
  tex.needsUpdate = true;
  texCache.set(fullKey, tex);
  return tex;
}

export function getGrassTexture(baseHex = '#8FB9A8', rep = 1) {
  return makeCanvasTex(`grass_v3_${baseHex}`, 256, 256, (ctx, w, h) => {
    // 키치한 형광색을 배제한 차분하고 몽환적인 소프트 세이지(#8FB9A8) & 깊은 청록 그늘(#3E635B) 잔디결
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 320; i++) {
      const x = (i * 73 + 17) % w;
      const y = (i * 137 + 11) % h;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(182, 218, 202, 0.36)'
        : i % 3 === 1
          ? 'rgba(62, 99, 91, 0.30)'
          : 'rgba(212, 236, 224, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 3.5, (i % 5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 180; i++) {
      const x = (i * 97 + 13) % (w - 8) + 4;
      const y = (i * 53 + 29) % (h - 8) + 4;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(198, 232, 216, 0.45)' : 'rgba(54, 88, 82, 0.38)';
      ctx.beginPath();
      ctx.moveTo(x, y + 4);
      ctx.quadraticCurveTo(x + 2, y, x + (i % 3 - 1) * 3, y - 5);
      ctx.stroke();
    }
    const flowerDots = ['#FFF8E2', '#F4CED9', '#EBF6F2'];
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = flowerDots[i % 3];
      ctx.beginPath();
      ctx.arc((i * 61 + 24) % (w - 12) + 6, (i * 109 + 18) % (h - 12) + 6, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

export function getCloverGrassTexture(baseHex = '#8FB9A8', rep = 1) {
  return makeCanvasTex(`clover_grass_v3_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    // 소프트 세이지 명부 + 깊은 청록(#3E635B) 암부 붓터치
    for (let i = 0; i < 210; i++) {
      const x = (i * 71 + 19) % w;
      const y = (i * 131 + 13) % h;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(176, 214, 198, 0.34)'
        : i % 3 === 1
          ? 'rgba(62, 99, 91, 0.28)'
          : 'rgba(206, 232, 220, 0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 5, (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const drawCloverPatch = (cx, cy, r, fill) => {
      ctx.fillStyle = fill;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.35;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    };

    const patches = [
      [54, 62, 18, 'rgba(208, 188, 158, 0.36)'],
      [182, 74, 14, 'rgba(198, 178, 148, 0.30)'],
      [118, 168, 20, 'rgba(214, 194, 164, 0.36)'],
      [212, 206, 15, 'rgba(204, 184, 154, 0.30)'],
      [42, 212, 14, 'rgba(62, 99, 91, 0.32)']
    ];
    for (const [cx, cy, r, col] of patches) {
      drawCloverPatch(cx, cy, r, col);
      drawCloverPatch(cx, cy, r * 0.6, 'rgba(236, 222, 196, 0.26)');
    }

    for (let i = 0; i < 16; i++) {
      const fx = (i * 59 + 22) % (w - 16) + 8;
      const fy = (i * 101 + 17) % (h - 16) + 8;
      drawCloverPatch(fx, fy, 4.4, i % 3 === 0 ? 'rgba(252, 246, 224, 0.65)' : 'rgba(62, 99, 91, 0.38)');
    }
  }, rep, rep);
}

export function getFoliageTexture(baseHex = '#56BF42', hiHex = '#A8F070', shadowHex = '#328528') {
  return makeCanvasTex(`foliage_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = (i * 67 + 15) % w;
      const y = (i * 113 + 9) % h;
      ctx.fillStyle = i % 3 === 0 ? hiHex : i % 3 === 1 ? shadowHex : baseHex;
      ctx.globalAlpha = 0.52;
      ctx.beginPath();
      ctx.arc(x, y, 10 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, 2, 2);
}

export function getWallStuccoTexture(baseHex = '#FFF5E0') {
  return makeCanvasTex(`stucco_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const brickCols = ['rgba(232, 198, 158, 0.34)', 'rgba(244, 214, 178, 0.38)', 'rgba(218, 178, 136, 0.28)'];
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = brickCols[i % 3];
      const bx = (i * 79) % (w - 28);
      const by = (i * 53) % (h - 14);
      ctx.beginPath();
      ctx.roundRect(bx, by, 24, 11, 4);
      ctx.fill();
    }
  }, 2, 2);
}

export function getRoofShingleTexture(mainHex = '#EB6B50', hiHex = '#FF9B82', shadowHex = '#B5422B') {
  return makeCanvasTex(`roof_${mainHex}`, 256, 256, (ctx, w, h) => {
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

export function getStripedAwningTexture(stripeHex = '#F26A54', creamHex = '#FFF8E8') {
  return makeCanvasTex(`awning_${stripeHex}`, 256, 128, (ctx, w, h) => {
    const stripes = 8;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeHex : creamHex;
      ctx.fillRect(i * sw, 0, sw + 1, h);
    }
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(255,255,255,0.18)');
    shade.addColorStop(0.82, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(90,42,18,0.24)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getWoodPlankTexture(baseHex = '#B87642', darkHex = '#7D4922', repX = 1, repY = 1) {
  return makeCanvasTex(`wood_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const planks = 5;
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      ctx.fillStyle = p % 2 === 0 ? 'rgba(255, 226, 182, 0.14)' : 'rgba(72, 36, 12, 0.1)';
      ctx.fillRect(0, y, w, ph);
      ctx.strokeStyle = darkHex;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      // 나뭇결 라인
      ctx.strokeStyle = 'rgba(92, 48, 18, 0.18)';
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

export function getCliffStrataTexture(baseHex = '#C27A44') {
  return makeCanvasTex(`cliff_${baseHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#A86434');
    g.addColorStop(0.35, baseHex);
    g.addColorStop(0.75, '#D48C54');
    g.addColorStop(1, '#8E5028');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 파스텔 지층 스트라이프 & 둥근 조약돌 디테일 (terr_cliff_strata 톤 반영)
    const strataCols = ['#F8DFBD', '#F5C69C', '#EEA898', '#E29E6B', '#F2CFA6'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = strataCols[i];
      ctx.fillRect(0, 18 + i * 48, w, 48);
      ctx.fillStyle = 'rgba(132, 72, 42, 0.16)';
      ctx.fillRect(0, 18 + (i + 1) * 48 - 3, w, 3);
    }
    const stoneCols = ['#F6E3C8', '#E5B293', '#D99572'];
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = stoneCols[i % stoneCols.length];
      ctx.beginPath();
      ctx.ellipse((i * 83 + 19) % w, 40 + ((i * 61) % (h - 55)), 9, 6, (i % 4) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    // 상단 처마 아래 깊은 틈새 음영(AO) + 소프트 세이지 잔디 드리움
    ctx.fillStyle = 'rgba(30, 48, 56, 0.42)';
    ctx.fillRect(0, 14, w, 10);
    ctx.fillStyle = '#8FB9A8';
    ctx.fillRect(0, 0, w, 16);
    for (let x = 0; x < w; x += 22) {
      ctx.beginPath();
      ctx.arc(x + 11, 16, 10, 0, Math.PI);
      ctx.fill();
    }
  }, 1, 1);
}

export function getWaterCausticsTexture(baseHex = '#2BC4EB') {
  return makeCanvasTex(`water_${baseHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, baseHex);
    g.addColorStop(0.5, '#47DAFA');
    g.addColorStop(1, '#1CA6D4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(235, 253, 255, 0.52)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 24; i++) {
      const cx = (i * 67 + 20) % w;
      const cy = (i * 97 + 14) % h;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18 + (i % 3) * 6, 8 + (i % 2) * 4, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc((i * 53 + 9) % w, (i * 89 + 15) % h, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);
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
  return makeCanvasTex('soft_contact_shadow_ao_v3', 128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.04, w / 2, h / 2, w * 0.49);
    g.addColorStop(0, 'rgba(18, 32, 44, 0.74)');
    g.addColorStop(0.38, 'rgba(26, 44, 58, 0.46)');
    g.addColorStop(0.72, 'rgba(32, 52, 66, 0.18)');
    g.addColorStop(1, 'rgba(32, 52, 66, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getStardustGlowTexture() {
  return makeCanvasTex('stardust_glow_v1', 64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w * 0.48);
    g.addColorStop(0, 'rgba(255, 253, 232, 1.0)');
    g.addColorStop(0.32, 'rgba(220, 248, 235, 0.78)');
    g.addColorStop(0.68, 'rgba(168, 216, 255, 0.25)');
    g.addColorStop(1, 'rgba(168, 216, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getCheckerTileTexture(c1 = '#FBF2E3', c2 = '#BDD4E6', rep = 3) {
  return makeCanvasTex(`checker_${c1}_${c2}`, 128, 128, (ctx, w, h) => {
    const half = w / 2;
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);
    ctx.strokeStyle = 'rgba(180, 155, 130, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, half, half);
    ctx.strokeRect(half, half, half, half);
  }, rep, rep);
}

export function getTerracottaTileTexture(rep = 2) {
  return makeCanvasTex('terracotta_barrel_v1', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#DF7B52';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#E88A62', '#D97248', '#F09A73', '#C9633B'];
    const cw = w / 8;
    const rh = h / 5;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(c * cw + 1, r * rh + 2, cw - 2, rh - 3, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(122, 50, 24, 0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 225, 198, 0.26)';
        ctx.fillRect(c * cw + 4, r * rh + 4, (cw - 8) * 0.4, rh - 8);
      }
    }
  }, rep, rep);
}

export function getPastelCobbleTexture(rep = 2) {
  return makeCanvasTex('pastel_cobble_v1', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#F6E8D5';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#F7BEC8', '#FCEAC8', '#CBE5C3', '#FAD0B4'];
    const n = 4;
    const cell = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(c * cell + 4, r * cell + 4, cell - 8, cell - 8, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }, rep, rep);
}

export function getSkyGradientTexture(mode = 'day', customSky = '#9CC0E8') {
  return makeCanvasTex(`sky_v3_${mode}_${customSky}`, 32, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'sunset') {
      g.addColorStop(0, '#4A5B9E');
      g.addColorStop(0.45, '#E48B7E');
      g.addColorStop(0.78, '#F6C6A4');
      g.addColorStop(1, '#DEC4CE');
    } else if (mode === 'night') {
      g.addColorStop(0, '#0F1830');
      g.addColorStop(0.55, '#1F3158');
      g.addColorStop(1, '#344B78');
    } else {
      // 몽환적인 스카이 블루·라벤더 천정 ➔ 수평선 안개(#BDD2EC)와 자연스럽게 연결
      g.addColorStop(0, '#789FD6');
      g.addColorStop(0.46, customSky || '#A2C0E4');
      g.addColorStop(0.82, '#C4D6EE');
      g.addColorStop(1, '#BDD2EC');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}
