// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 해초 벨벳 해저 바닥(Caustics) · 세로 홈 샌드스톤 절벽 · 악마의 열매 소용돌이 · 심해/육지 섬/초심해 스카이돔 텍스처 모듈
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

// 매끄러운 파스텔 민트·에메랄드 해초 벨벳(#38A395) + 골든 샌드(#F4D35E)·코랄(#FF9F9B) 구름 패치 텍스처
export function getGrassTexture(baseHex = '#38A395', rep = 1) {
  return makeCanvasTex(`aquaria_seabed_velvet_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 84; i++) {
      const x = (i * 73 + 29) % w;
      const y = (i * 137 + 19) % h;
      const rg = ctx.createRadialGradient(x, y, 2, x, y, 38);
      if (i % 5 === 0) {
        rg.addColorStop(0, 'rgba(244, 211, 94, 0.24)');
      } else if (i % 7 === 0) {
        rg.addColorStop(0, 'rgba(255, 159, 155, 0.20)');
      } else {
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(92, 216, 198, 0.22)' : 'rgba(34, 126, 118, 0.20)');
      }
      rg.addColorStop(1, 'rgba(56, 163, 149, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, 38, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

export function getCloverGrassTexture(baseHex = '#38A395', rep = 1) {
  return getGrassTexture(baseHex, rep);
}

export function getFoliageTexture(baseHex = '#2E8B7E', hiHex = '#68D8C6', shadowHex = '#1B5953') {
  return makeCanvasTex(`aquaria_kelp_foliage_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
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

export function getWallStuccoTexture(baseHex = '#F7F5EE') {
  return makeCanvasTex(`pearl_shell_stucco_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const cols = ['rgba(186, 224, 232, 0.22)', 'rgba(242, 214, 196, 0.20)', 'rgba(212, 204, 188, 0.18)'];
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = cols[i % 3];
      const bx = (i * 79) % (w - 30);
      const by = (i * 53) % (h - 16);
      ctx.beginPath();
      ctx.roundRect(bx, by, 26, 12, 6);
      ctx.fill();
    }
  }, 2, 2);
}

export function getWoodPlankTexture(baseHex = '#B89674', darkHex = '#7C5D41', repX = 1, repY = 1) {
  return makeCanvasTex(`driftwood_plank_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const planks = 5;
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      ctx.fillStyle = p % 2 === 0 ? 'rgba(255, 248, 235, 0.14)' : 'rgba(62, 42, 24, 0.10)';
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

// STEP 4.2: 모서리가 둥글게 깎인 세로 홈 샌드스톤 절벽(#D8C8B8) + 상단 도톰한 청록 해초·산호 입술(Overhanging Coral Turf Lip)
export function getCliffStrataTexture(baseHex = '#D8C8B8', turfTopHex = '#38A395') {
  return makeCanvasTex(`sandstone_coral_cliff_v8_${baseHex}_${turfTopHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#EADBC8');
    g.addColorStop(0.22, baseHex);
    g.addColorStop(0.72, '#C7B5A2');
    g.addColorStop(1, '#A69380');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 둥글고 부드러운 세로 플루팅(Vertical Grooves) 샌드스톤 기둥 결
    const cols = 6;
    const cw = w / cols;
    for (let c = 0; c < cols; c++) {
      const gx = c * cw;
      const colGrad = ctx.createLinearGradient(gx, 0, gx + cw, 0);
      colGrad.addColorStop(0.0, 'rgba(138, 116, 96, 0.26)');
      colGrad.addColorStop(0.22, 'rgba(255, 248, 238, 0.30)');
      colGrad.addColorStop(0.55, 'rgba(228, 212, 194, 0.12)');
      colGrad.addColorStop(0.88, 'rgba(156, 134, 114, 0.22)');
      colGrad.addColorStop(1.0, 'rgba(128, 108, 88, 0.28)');
      ctx.fillStyle = colGrad;
      ctx.beginPath();
      ctx.roundRect(gx + 2, 24, cw - 4, h - 28, 14);
      ctx.fill();
    }

    // 상단 도톰하게 부풀어 오른 청록·코랄 터프 입술
    const lipGrad = ctx.createLinearGradient(0, 0, 0, 28);
    lipGrad.addColorStop(0, '#5AD2C2');
    lipGrad.addColorStop(0.65, turfTopHex);
    lipGrad.addColorStop(1, '#24756B');
    ctx.fillStyle = lipGrad;
    ctx.fillRect(0, 0, w, 24);

    for (let s = 0; s < 8; s++) {
      ctx.fillStyle = s % 3 === 0 ? '#FF9F9B' : '#48C2B2';
      ctx.beginPath();
      ctx.arc((s + 0.5) * (w / 8), 23, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);
}

export function getWaterCausticsTexture(baseHex = '#48CAE4') {
  return makeCanvasTex(`aqua_caustics_v8_${baseHex}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#90E0EF');
    g.addColorStop(0.55, baseHex);
    g.addColorStop(1, '#0077B6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const cx = (i * 53 + 20) % w;
      const cy = (i * 89 + 14) % h;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 28 + (i % 3) * 8, 18 + (i % 2) * 7, i * 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, 2, 2);
}

export function getPastelCobbleTexture(rep = 1) {
  return makeCanvasTex('pearl_mosaic_path_v8', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#D8CFC2';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#F7F5EE', '#E4F4F6', '#FCE8E2', '#EFE8D8'];
    const n = 3;
    const cell = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(c * cell + 7, r * cell + 7, cell - 14, cell - 14, 24);
        ctx.fill();
      }
    }
  }, rep, rep);
}

export function getDirtTrailTexture(rep = 1) {
  return makeCanvasTex('golden_sand_trail_v8', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#EED492';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const rg = ctx.createRadialGradient((i * 79) % w, (i * 113) % h, 2, (i * 79) % w, (i * 113) % h, 26);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(255, 244, 204, 0.34)' : 'rgba(255, 168, 160, 0.22)');
      rg.addColorStop(1, 'rgba(238, 212, 146, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc((i * 79) % w, (i * 113) % h, 26, 0, Math.PI * 2);
      ctx.fill();
    }
  }, rep, rep);
}

export function getSoftShadowTexture() {
  return makeCanvasTex('aqua_dappled_shadow_v8', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const baseG = ctx.createRadialGradient(w / 2, h / 2, w * 0.06, w / 2, h / 2, w * 0.48);
    baseG.addColorStop(0, 'rgba(14, 58, 66, 0.46)');
    baseG.addColorStop(0.55, 'rgba(18, 72, 80, 0.28)');
    baseG.addColorStop(0.85, 'rgba(24, 88, 94, 0.10)');
    baseG.addColorStop(1, 'rgba(24, 88, 94, 0)');
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
}

export function getStardustGlowTexture() {
  return makeCanvasTex('aqua_bubble_glow_v8', 64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.42, h * 0.38, 1, w / 2, h / 2, w * 0.46);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    g.addColorStop(0.45, 'rgba(164, 244, 255, 0.62)');
    g.addColorStop(0.82, 'rgba(72, 202, 228, 0.32)');
    g.addColorStop(1, 'rgba(72, 202, 228, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2);
    ctx.stroke();
  }, 1, 1);
}

// 원피스 악마의 열매 스타일 입체 소용돌이(Swirl) 텍스처 (심해 시안·퍼플 / 육지 태양 플레임)
export function getMangoGradientTexture(mode = 'abyss') {
  return makeCanvasTex(`devil_swirl_fruit_v8_${mode}`, 128, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'solar') {
      g.addColorStop(0.0, '#FFF3B0');
      g.addColorStop(0.35, '#FFB703');
      g.addColorStop(0.75, '#FB8500');
      g.addColorStop(1.0, '#E63946');
    } else {
      g.addColorStop(0.0, '#90F1EF');
      g.addColorStop(0.38, '#48CAE4');
      g.addColorStop(0.76, '#7209B7');
      g.addColorStop(1.0, '#480CA8');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = mode === 'solar' ? 'rgba(255, 248, 214, 0.72)' : 'rgba(196, 252, 255, 0.72)';
    ctx.lineWidth = 3.2;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const sx = (c + 0.5) * (w / 3);
        const sy = (r + 0.5) * (h / 3);
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 3.1; a += 0.25) {
          const rad = a * 1.65;
          const px = sx + Math.cos(a) * rad;
          const py = sy + Math.sin(a) * rad;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
  }, 1, 1);
}

// 존(Zone)별 스카이돔 텍스처: 'aquaria'(심해 수중 햇살 빛기둥), 'sky_island'(따사로운 파란 하늘 부유섬), 'abyss_trench'(신비로운 초심해 발광 해구)
export function getSkyGradientTexture(zone = 'aquaria') {
  return makeCanvasTex(`aquaria_zone_sky_v8_${zone}`, 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (zone === 'sky_island') {
      g.addColorStop(0.0, '#3A9BDC');
      g.addColorStop(0.40, '#78C6F8');
      g.addColorStop(0.76, '#CBEBFF');
      g.addColorStop(1.0, '#FFFDF2');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let c = 0; c < 12; c++) {
        const cx = (c * 68 + 24) % w;
        const cy = Math.floor(h * 0.44) + (c % 3) * 26;
        const cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, 60);
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 66, 25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (zone === 'abyss_trench') {
      g.addColorStop(0.0, '#040B1A');
      g.addColorStop(0.42, '#0B1D3A');
      g.addColorStop(0.78, '#172B52');
      g.addColorStop(1.0, '#2A1B4E');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let b = 0; b < 36; b++) {
        const bx = (b * 83 + 17) % w;
        const by = (b * 61 + 31) % h;
        const bg = ctx.createRadialGradient(bx, by, 1, bx, by, 26);
        bg.addColorStop(0, b % 3 === 0 ? 'rgba(255, 114, 92, 0.34)' : 'rgba(72, 202, 228, 0.38)');
        bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    // STEP 1.2: 『비비드 주얼 & 트로피컬 시네마틱 톤』 — 깊고 영롱한 사파이어 코발트 블루 심해 하늘 (#0A2463 ~ #1E56A0) + 골든·터쿼이즈 햇살 빛기둥(God-Rays)
    g.addColorStop(0.0, '#1488CC');
    g.addColorStop(0.16, '#1E56A0');
    g.addColorStop(0.48, '#103778');
    g.addColorStop(0.80, '#0A2463');
    g.addColorStop(1.0, '#06163E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 천장 수면에서 쏟아지는 영롱한 사파이어·골든 햇살 빛기둥 (God-Rays)
    for (let r = 0; r < 12; r++) {
      const rx = (r * 44 + 18) % w;
      const rayGrad = ctx.createLinearGradient(rx, 0, rx + 54, h * 0.78);
      rayGrad.addColorStop(0, r % 3 === 0 ? 'rgba(255, 232, 140, 0.44)' : 'rgba(114, 239, 221, 0.42)');
      rayGrad.addColorStop(0.42, 'rgba(56, 189, 248, 0.18)');
      rayGrad.addColorStop(1, 'rgba(10, 36, 99, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rx - 14, 0);
      ctx.lineTo(rx + 18, 0);
      ctx.lineTo(rx + 84, h * 0.80);
      ctx.lineTo(rx - 30, h * 0.80);
      ctx.closePath();
      ctx.fill();
    }

    // 심해 수평선 산호초 실루엣 & 발광 플랑크톤 별빛
    for (let s = 0; s < 54; s++) {
      const sx = (s * 73 + 11) % w;
      const sy = (s * 47 + 23) % Math.floor(h * 0.72);
      ctx.fillStyle = s % 3 === 0 ? 'rgba(255, 224, 102, 0.65)' : 'rgba(114, 239, 221, 0.58)';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2 + (s % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);
}
