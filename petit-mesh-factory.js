// 쁘띠 플래닛 3D 공간 · 가구 · 클러터 · 아바타 프로시저럴 미니어처 클레이 메쉬 팩토리
import * as THREE from 'three';

const matCache = new Map();
function toonMat(hex, rough = 0.72, metal = 0.04, emissive = 0x000000, emissiveIntensity = 0) {
  const key = `${hex}_${rough}_${metal}_${emissive}_${emissiveIntensity}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(emissive),
      emissiveIntensity
    }));
  }
  return matCache.get(key);
}

function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

const sphereGeo = new THREE.SphereGeometry(0.5, 20, 16);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const coneGeo = new THREE.ConeGeometry(0.5, 1, 18);
const torusGeo = new THREE.TorusGeometry(0.4, 0.12, 12, 24);

function buildFluffyCloud(parent, x, y, z, scale = 1, color = '#FFFDF8') {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const m = toonMat(color, 0.85);
  addPart(g, sphereGeo, m, 0, 0, 0, 0, 0, 0, 0.95 * scale, 0.72 * scale, 0.75 * scale);
  addPart(g, sphereGeo, m, -0.38 * scale, -0.06 * scale, 0.04 * scale, 0, 0, 0, 0.68 * scale, 0.56 * scale, 0.62 * scale);
  addPart(g, sphereGeo, m, 0.4 * scale, -0.05 * scale, -0.03 * scale, 0, 0, 0, 0.7 * scale, 0.58 * scale, 0.62 * scale);
  addPart(g, sphereGeo, m, 0.12 * scale, 0.22 * scale, 0, 0, 0, 0, 0.65 * scale, 0.55 * scale, 0.58 * scale);
  parent.add(g);
  return g;
}

function buildRubberDuck(parent, x, y, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const yellow = toonMat('#FFE055', 0.55);
  const orange = toonMat('#FF8D47', 0.55);
  const dark = toonMat('#3D2B1F', 0.4);
  addPart(g, sphereGeo, yellow, 0, 0.1 * s, 0, 0, 0, 0, 0.28 * s, 0.22 * s, 0.32 * s);
  addPart(g, sphereGeo, yellow, 0, 0.26 * s, 0.08 * s, 0, 0, 0, 0.2 * s, 0.2 * s, 0.2 * s);
  addPart(g, sphereGeo, orange, 0, 0.25 * s, 0.2 * s, 0, 0, 0, 0.1 * s, 0.05 * s, 0.1 * s);
  addPart(g, sphereGeo, dark, -0.06 * s, 0.29 * s, 0.16 * s, 0, 0, 0, 0.03 * s, 0.03 * s, 0.03 * s);
  addPart(g, sphereGeo, dark, 0.06 * s, 0.29 * s, 0.16 * s, 0, 0, 0, 0.03 * s, 0.03 * s, 0.03 * s);
  parent.add(g);
  return g;
}

/**
 * 카탈로그 아이템별 풍부한 아기자기 3D 미니어처 메쉬 생성
 */
export function buildFurnitureMesh(item) {
  const root = new THREE.Group();
  root.name = `furn_${item.id}`;
  const lights = [];

  const woodWarm = toonMat('#B88252', 0.68);
  const woodDark = toonMat('#8C5A35', 0.72);
  const woodCream = toonMat('#E8CBA8', 0.65);
  const sage = toonMat('#95C86B', 0.78);
  const sageDark = toonMat('#6FA448', 0.8);
  const pink = toonMat('#FFB7C5', 0.7);
  const cream = toonMat('#FFF9ED', 0.76);
  const sky = toonMat('#A9E2FA', 0.42);
  const butter = toonMat('#FFE27A', 0.65);
  const peach = toonMat('#FF9E84', 0.68);
  const bulbMat = toonMat('#FFF5C0', 0.3, 0, 0xFFCF6B, 1.35);

  switch (item.id) {
    case 'fantasy_bath': {
      // 이끼 잔디 베이스 + 파스텔 핑크·스카이 욕조 + 몽글 구름 & 무지개 + 오리 & 스툴
      addPart(root, cylGeo, sage, 0, 0.05, 0, 0, 0, 0, 2.15, 0.1, 1.6);
      addPart(root, cylGeo, pink, 0.22, 0.42, 0.08, 0, 0, 0, 1.35, 0.68, 0.98);
      addPart(root, cylGeo, cream, 0.22, 0.75, 0.08, 0, 0, 0, 1.44, 0.12, 1.06);
      addPart(root, cylGeo, sky, 0.22, 0.69, 0.08, 0, 0, 0, 1.24, 0.08, 0.86);
      // 거품
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        addPart(root, sphereGeo, cream, 0.22 + Math.cos(ang) * 0.36, 0.76, 0.08 + Math.sin(ang) * 0.22, 0, 0, 0, 0.26, 0.2, 0.26);
      }
      buildRubberDuck(root, 0.42, 0.72, 0.16, 0.9);
      // 구름 백월 & 무지개 아치
      buildFluffyCloud(root, -0.52, 1.08, -0.25, 1.12, '#FFFDF7');
      const rb1 = addPart(root, torusGeo, peach, -0.35, 1.52, -0.28, 0, 0, 0, 0.75, 0.75, 0.4);
      rb1.geometry = new THREE.TorusGeometry(0.34, 0.055, 10, 20, Math.PI);
      const rb2 = addPart(root, torusGeo, butter, -0.35, 1.52, -0.27, 0, 0, 0, 0.75, 0.75, 0.4);
      rb2.geometry = new THREE.TorusGeometry(0.26, 0.05, 10, 20, Math.PI);
      // 미니 원목 스툴 & 배스 바틀
      addPart(root, cylGeo, woodWarm, 0.68, 0.18, 0.56, 0, 0, 0, 0.34, 0.26, 0.34);
      addPart(root, cylGeo, peach, 0.64, 0.38, 0.54, 0, 0, 0, 0.09, 0.16, 0.09);
      addPart(root, cylGeo, butter, 0.74, 0.36, 0.59, 0, 0, 0, 0.08, 0.13, 0.08);
      break;
    }

    case 'forest_table': {
      // 따뜻한 통나무 식탁 + 핑크 테이블 러너 + 과일 바구니 + 빵 보드 + 찻잔
      addPart(root, boxGeo, woodWarm, 0, 0.76, 0, 0, 0, 0, 2.02, 0.12, 1.22);
      for (const [lx, lz] of [[-0.82, -0.45], [0.82, -0.45], [-0.82, 0.45], [0.82, 0.45]]) {
        addPart(root, cylGeo, woodDark, lx, 0.38, lz, 0, 0, 0, 0.14, 0.76, 0.14);
      }
      // 핑크 테이블 러너
      addPart(root, boxGeo, pink, 0, 0.825, 0, 0, 0, 0, 1.55, 0.02, 1.25);
      // 보조 원목 스툴 2개
      addPart(root, cylGeo, woodCream, -0.52, 0.24, 0.78, 0, 0, 0, 0.42, 0.48, 0.42);
      addPart(root, cylGeo, woodCream, 0.52, 0.24, 0.78, 0, 0, 0, 0.42, 0.48, 0.42);
      // 기본 과일 바구니 & 찻잔 디테일
      addPart(root, cylGeo, woodDark, 0.32, 0.92, -0.15, 0, 0, 0, 0.42, 0.18, 0.36);
      addPart(root, sphereGeo, peach, 0.26, 1.03, -0.15, 0, 0, 0, 0.15, 0.15, 0.15);
      addPart(root, sphereGeo, butter, 0.39, 1.03, -0.12, 0, 0, 0, 0.14, 0.14, 0.14);
      addPart(root, cylGeo, sage, -0.45, 0.89, 0.18, 0, 0, 0, 0.13, 0.12, 0.13);
      addPart(root, cylGeo, sage, 0.55, 0.89, 0.24, 0, 0, 0, 0.13, 0.12, 0.13);
      break;
    }

    case 'forest_rack': {
      // 이끼 베이스 + 마네킹 드레스 + 원목 사다리 선반 + 아기고양이 + 화분
      addPart(root, cylGeo, sage, 0, 0.04, 0, 0, 0, 0, 1.4, 0.08, 1.1);
      // 마네킹 폴 & 크림 원피스
      addPart(root, cylGeo, woodDark, -0.25, 0.75, -0.05, 0, 0, 0, 0.08, 1.35, 0.08);
      addPart(root, coneGeo, cream, -0.25, 0.95, -0.05, 0, 0, 0, 0.58, 0.72, 0.48);
      addPart(root, sphereGeo, butter, -0.25, 1.24, 0.12, 0, 0, 0, 0.22, 0.12, 0.1);
      // 우측 사다리 선반
      addPart(root, boxGeo, woodDark, 0.34, 0.82, -0.16, -0.1, 0, 0, 0.08, 1.55, 0.08);
      addPart(root, boxGeo, woodDark, 0.56, 0.82, -0.16, -0.1, 0, 0, 0.08, 1.55, 0.08);
      addPart(root, boxGeo, woodWarm, 0.45, 0.5, -0.12, 0, 0, 0, 0.36, 0.06, 0.28);
      addPart(root, boxGeo, woodWarm, 0.45, 1.05, -0.18, 0, 0, 0, 0.36, 0.06, 0.26);
      addPart(root, sphereGeo, pink, 0.45, 1.2, -0.18, 0, 0, 0, 0.24, 0.22, 0.24);
      // 낮잠 하얀 고양이
      addPart(root, sphereGeo, toonMat('#FFFFFF', 0.8), -0.28, 0.16, 0.26, 0, 0, 0, 0.34, 0.2, 0.28);
      addPart(root, sphereGeo, toonMat('#FFFFFF', 0.8), -0.14, 0.22, 0.32, 0, 0, 0, 0.2, 0.18, 0.2);
      break;
    }

    case 'forest_sofa': {
      // 세이지 그린 2인용 폭신 소파 + 핑크 담요 + 하트·오렌지 쿠션 + 꽃나무 스탠드 조명
      addPart(root, boxGeo, woodDark, -0.2, 0.1, 0, 0, 0, 0, 1.75, 0.12, 0.92);
      addPart(root, boxGeo, sage, -0.2, 0.34, 0.04, 0, 0, 0, 1.68, 0.36, 0.84);
      addPart(root, boxGeo, sageDark, -0.2, 0.72, -0.32, 0, 0, 0, 1.68, 0.62, 0.26);
      addPart(root, boxGeo, sageDark, -0.98, 0.52, 0.02, 0, 0, 0, 0.24, 0.48, 0.88);
      addPart(root, boxGeo, sageDark, 0.58, 0.52, 0.02, 0, 0, 0, 0.24, 0.48, 0.88);
      // 핑크 블랭킷 & 쿠션들
      addPart(root, boxGeo, pink, -0.99, 0.56, 0.12, 0, 0, 0.08, 0.28, 0.44, 0.52);
      addPart(root, sphereGeo, butter, -0.52, 0.62, -0.08, 0, 0, 0, 0.36, 0.32, 0.22);
      addPart(root, sphereGeo, peach, 0.18, 0.62, -0.08, 0, 0, 0, 0.36, 0.32, 0.22);
      // 우측 꽃나무 플로어 스탠드
      addPart(root, cylGeo, woodDark, 0.92, 0.06, -0.15, 0, 0, 0, 0.38, 0.12, 0.38);
      addPart(root, cylGeo, woodWarm, 0.92, 0.85, -0.15, 0, 0, 0, 0.09, 1.55, 0.09);
      addPart(root, sphereGeo, sage, 0.92, 1.56, -0.15, 0, 0, 0, 0.52, 0.44, 0.52);
      addPart(root, sphereGeo, bulbMat, 0.78, 1.44, 0.04, 0, 0, 0, 0.18, 0.18, 0.18);
      addPart(root, sphereGeo, bulbMat, 1.06, 1.58, 0.02, 0, 0, 0, 0.16, 0.16, 0.16);
      const pl = new THREE.PointLight(0xFFD584, 1.25, 6.5, 1.8);
      pl.position.set(0.92, 1.55, 0.05);
      root.add(pl);
      lights.push(pl);
      break;
    }

    case 'cloud_bed': {
      // 원목 프레임 + 구름 헤드보드 + 핑크·세이지 퀼트 이불 + 별 베개
      addPart(root, boxGeo, woodWarm, 0, 0.24, 0, 0, 0, 0, 2.15, 0.36, 2.35);
      addPart(root, boxGeo, cream, 0, 0.5, 0.05, 0, 0, 0, 2.0, 0.24, 2.15);
      addPart(root, boxGeo, pink, 0, 0.55, 0.32, 0, 0, 0, 2.04, 0.2, 1.52);
      addPart(root, boxGeo, sage, 0, 0.57, 0.75, 0, 0, 0, 2.05, 0.19, 0.62);
      buildFluffyCloud(root, 0, 1.05, -1.02, 1.45, '#FFFDF9');
      addPart(root, sphereGeo, butter, -0.45, 0.72, -0.68, 0, 0, 0, 0.48, 0.22, 0.36);
      addPart(root, sphereGeo, butter, 0.45, 0.72, -0.68, 0, 0, 0, 0.48, 0.22, 0.36);
      break;
    }

    case 'wood_bookshelf': {
      addPart(root, boxGeo, woodWarm, 0, 0.97, 0, 0, 0, 0, 1.56, 1.94, 0.52);
      for (const sy of [0.48, 0.98, 1.48]) {
        addPart(root, boxGeo, woodDark, 0, sy, 0.03, 0, 0, 0, 1.44, 0.07, 0.48);
      }
      const colors = [peach, sage, butter, sky, pink];
      for (let i = 0; i < 8; i++) {
        addPart(root, boxGeo, colors[i % colors.length], -0.52 + i * 0.14, 1.16, 0.05, 0, 0, (i % 3 === 0 ? 0.08 : 0), 0.1, 0.28, 0.32);
      }
      addPart(root, cylGeo, peach, 0.38, 0.64, 0.06, 0, 0, 0, 0.22, 0.22, 0.22);
      addPart(root, sphereGeo, sage, 0.38, 0.84, 0.06, 0, 0, 0, 0.32, 0.28, 0.32);
      break;
    }

    case 'espresso_counter': {
      addPart(root, boxGeo, cream, 0, 0.48, 0, 0, 0, 0, 1.82, 0.96, 0.78);
      addPart(root, boxGeo, woodWarm, 0, 0.99, 0, 0, 0, 0, 1.92, 0.08, 0.86);
      // 에스프레소 머신
      addPart(root, boxGeo, sage, -0.48, 1.24, -0.1, 0, 0, 0, 0.48, 0.42, 0.38);
      addPart(root, cylGeo, woodDark, -0.48, 1.18, 0.14, Math.PI / 2, 0, 0, 0.08, 0.18, 0.08);
      // 유리 쇼케이스
      addPart(root, boxGeo, sky, 0.42, 1.18, 0, 0, 0, 0, 0.62, 0.3, 0.46);
      addPart(root, sphereGeo, peach, 0.32, 1.12, 0, 0, 0, 0, 0.16, 0.12, 0.16);
      addPart(root, sphereGeo, butter, 0.52, 1.12, 0, 0, 0, 0, 0.16, 0.12, 0.16);
      break;
    }

    case 'moss_rug': {
      addPart(root, cylGeo, sage, 0, 0.02, 0, 0, 0, 0, 2.75, 0.04, 2.05);
      addPart(root, cylGeo, cream, 0, 0.026, 0, 0, 0, 0, 2.25, 0.035, 1.62);
      for (const [fx, fz] of [[-1.05, 0.58], [1.05, -0.55], [-0.95, -0.62], [0.98, 0.6]]) {
        addPart(root, sphereGeo, butter, fx, 0.045, fz, 0, 0, 0, 0.18, 0.05, 0.18);
      }
      break;
    }

    case 'clutter_latte_tray': {
      addPart(root, cylGeo, woodWarm, 0, 0.025, 0, 0, 0, 0, 0.54, 0.05, 0.44);
      addPart(root, cylGeo, cream, -0.11, 0.12, 0.04, 0, 0, 0, 0.15, 0.15, 0.15);
      addPart(root, cylGeo, toonMat('#C68B59', 0.5), -0.11, 0.19, 0.04, 0, 0, 0, 0.13, 0.02, 0.13);
      addPart(root, cylGeo, peach, 0.12, 0.1, -0.05, 0, 0, 0, 0.14, 0.13, 0.14);
      addPart(root, sphereGeo, sage, 0.12, 0.21, -0.05, 0, 0, 0, 0.18, 0.16, 0.18);
      break;
    }

    case 'clutter_bread_basket': {
      addPart(root, cylGeo, woodWarm, 0, 0.11, 0, 0, 0, 0, 0.48, 0.18, 0.4);
      addPart(root, sphereGeo, toonMat('#E39A4C', 0.6), -0.08, 0.22, 0.02, 0, 0.3, 0, 0.22, 0.12, 0.13);
      addPart(root, sphereGeo, toonMat('#E39A4C', 0.6), 0.09, 0.23, -0.03, 0, -0.3, 0, 0.2, 0.12, 0.13);
      addPart(root, sphereGeo, peach, 0.02, 0.24, 0.09, 0, 0, 0, 0.12, 0.12, 0.12);
      break;
    }

    case 'clutter_cloud_lamp': {
      addPart(root, cylGeo, woodWarm, 0, 0.05, 0, 0, 0, 0, 0.24, 0.1, 0.24);
      buildFluffyCloud(root, 0, 0.28, 0, 0.42, '#FFFDF5');
      addPart(root, sphereGeo, bulbMat, 0, 0.28, 0.06, 0, 0, 0, 0.16, 0.16, 0.16);
      const pl = new THREE.PointLight(0xFFE09E, 0.95, 4.8, 1.8);
      pl.position.set(0, 0.34, 0);
      root.add(pl);
      lights.push(pl);
      break;
    }

    case 'clutter_herb_pot': {
      addPart(root, cylGeo, peach, 0, 0.16, 0, 0, 0, 0, 0.32, 0.32, 0.32);
      addPart(root, sphereGeo, sage, 0, 0.42, 0, 0, 0, 0, 0.42, 0.38, 0.42);
      addPart(root, sphereGeo, sageDark, -0.12, 0.52, 0.06, 0, 0, 0.3, 0.24, 0.28, 0.18);
      addPart(root, sphereGeo, sageDark, 0.13, 0.5, -0.05, 0, 0, -0.3, 0.24, 0.28, 0.18);
      break;
    }

    case 'clutter_kitty_cushion': {
      addPart(root, cylGeo, woodWarm, 0, 0.08, 0, 0, 0, 0, 0.54, 0.15, 0.48);
      addPart(root, cylGeo, pink, 0, 0.14, 0, 0, 0, 0, 0.46, 0.09, 0.4);
      const white = toonMat('#FFFFFF', 0.8);
      addPart(root, sphereGeo, white, -0.03, 0.22, 0, 0, 0, 0, 0.32, 0.18, 0.26);
      addPart(root, sphereGeo, white, 0.1, 0.26, 0.05, 0, 0, 0, 0.18, 0.16, 0.18);
      break;
    }

    case 'clutter_storybook_candle': {
      addPart(root, boxGeo, sage, -0.05, 0.04, 0, 0, 0.15, 0, 0.32, 0.07, 0.24);
      addPart(root, boxGeo, pink, -0.04, 0.1, 0, 0, -0.08, 0, 0.29, 0.06, 0.22);
      addPart(root, cylGeo, cream, 0.12, 0.11, 0.04, 0, 0, 0, 0.11, 0.18, 0.11);
      addPart(root, sphereGeo, bulbMat, 0.12, 0.23, 0.04, 0, 0, 0, 0.06, 0.1, 0.06);
      const pl = new THREE.PointLight(0xFFC978, 0.65, 3.6, 2);
      pl.position.set(0.12, 0.28, 0.04);
      root.add(pl);
      lights.push(pl);
      break;
    }

    case 'wall_forest_frame': {
      addPart(root, boxGeo, woodDark, 0, 0, 0.04, 0, 0, 0, 1.22, 0.9, 0.08);
      addPart(root, boxGeo, sky, 0, 0, 0.085, 0, 0, 0, 1.04, 0.72, 0.02);
      addPart(root, sphereGeo, sage, -0.22, -0.16, 0.095, 0, 0, 0, 0.52, 0.34, 0.04);
      addPart(root, sphereGeo, sageDark, 0.25, -0.14, 0.098, 0, 0, 0, 0.48, 0.38, 0.04);
      addPart(root, sphereGeo, butter, 0.3, 0.18, 0.098, 0, 0, 0, 0.16, 0.16, 0.04);
      break;
    }

    case 'wall_vine_mirror': {
      addPart(root, cylGeo, toonMat('#E5B85B', 0.38, 0.35), 0, 0, 0.04, Math.PI / 2, 0, 0, 0.92, 0.08, 1.26);
      addPart(root, cylGeo, toonMat('#D9F2FF', 0.14, 0.55), 0, 0, 0.085, Math.PI / 2, 0, 0, 0.76, 0.02, 1.08);
      for (let i = 0; i < 5; i++) {
        const a = -0.8 + i * 0.42;
        addPart(root, sphereGeo, sage, Math.cos(a) * 0.42, Math.sin(a) * 0.52, 0.1, 0, 0, 0, 0.16, 0.12, 0.08);
      }
      break;
    }

    case 'wall_ fairy_sconce': {
      addPart(root, boxGeo, woodWarm, 0, 0.08, 0.12, 0, 0, 0, 1.3, 0.08, 0.24);
      for (let i = -2; i <= 2; i++) {
        addPart(root, sphereGeo, bulbMat, i * 0.24, -0.06 - Math.abs(i) * 0.02, 0.18, 0, 0, 0, 0.1, 0.1, 0.1);
      }
      addPart(root, cylGeo, pink, -0.35, 0.2, 0.12, 0, 0, 0, 0.14, 0.18, 0.14);
      addPart(root, sphereGeo, sage, 0.32, 0.22, 0.12, 0, 0, 0, 0.24, 0.2, 0.2);
      const pl = new THREE.PointLight(0xFFD98E, 0.95, 5.2, 1.8);
      pl.position.set(0, 0, 0.32);
      root.add(pl);
      lights.push(pl);
      break;
    }

    case 'ceiling_cloud_chandelier': {
      // 천장 부착 기준 y=0에서 아래(-y)로 매달림
      addPart(root, cylGeo, woodWarm, 0, -0.18, 0, 0, 0, 0, 0.06, 0.36, 0.06);
      buildFluffyCloud(root, 0, -0.42, 0, 0.95, '#FFFDF9');
      for (const [lx, lz, ly] of [[-0.32, 0.18, -0.78], [0.34, -0.14, -0.84], [0.02, -0.28, -0.72]]) {
        addPart(root, cylGeo, woodWarm, lx, (ly - 0.42) / 2 - 0.2, lz, 0, 0, 0, 0.02, 0.35, 0.02);
        addPart(root, sphereGeo, bulbMat, lx, ly, lz, 0, 0, 0, 0.2, 0.2, 0.2);
      }
      const pl = new THREE.PointLight(0xFFE3A3, 1.6, 10.5, 1.6);
      pl.position.set(0, -0.85, 0);
      root.add(pl);
      lights.push(pl);
      break;
    }

    case 'ceiling_hanging_ivy': {
      addPart(root, cylGeo, woodDark, 0, -0.22, 0, 0, 0, 0, 0.04, 0.44, 0.04);
      addPart(root, coneGeo, woodCream, 0, -0.52, 0, 0, 0, 0, 0.85, 0.42, 0.85);
      addPart(root, sphereGeo, bulbMat, 0, -0.64, 0, 0, 0, 0, 0.22, 0.22, 0.22);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        addPart(root, sphereGeo, sage, Math.cos(a) * 0.32, -0.7, Math.sin(a) * 0.32, 0, 0, 0, 0.16, 0.26, 0.16);
      }
      const pl = new THREE.PointLight(0xFFD88A, 1.35, 8.5, 1.7);
      pl.position.set(0, -0.75, 0);
      root.add(pl);
      lights.push(pl);
      break;
    }

    case 'outdoor_sakura_tree': {
      addPart(root, cylGeo, sage, 0, 0.06, 0, 0, 0, 0, 1.65, 0.12, 1.65);
      addPart(root, cylGeo, woodDark, 0, 0.95, 0, 0, 0, 0.06, 0.36, 1.75, 0.36);
      const sakuraPink = toonMat('#FFC2D4', 0.78);
      const sakuraLight = toonMat('#FFE1EB', 0.8);
      addPart(root, sphereGeo, sakuraPink, 0, 2.15, 0, 0, 0, 0, 1.85, 1.35, 1.85);
      addPart(root, sphereGeo, sakuraLight, -0.65, 1.95, 0.35, 0, 0, 0, 1.15, 0.95, 1.15);
      addPart(root, sphereGeo, sakuraLight, 0.68, 2.02, -0.25, 0, 0, 0, 1.2, 0.98, 1.2);
      addPart(root, sphereGeo, sakuraPink, 0.15, 2.58, 0.2, 0, 0, 0, 1.1, 0.85, 1.1);
      break;
    }

    case 'outdoor_duck_pond': {
      addPart(root, cylGeo, woodWarm, 0, 0.12, 0, 0, 0, 0, 2.3, 0.24, 1.85);
      addPart(root, cylGeo, sky, 0, 0.23, 0, 0, 0, 0, 1.98, 0.06, 1.54);
      buildRubberDuck(root, -0.22, 0.22, 0.1, 1.25);
      addPart(root, sphereGeo, sage, 0.65, 0.27, -0.32, 0, 0, 0, 0.38, 0.04, 0.38);
      addPart(root, sphereGeo, pink, 0.68, 0.32, -0.32, 0, 0, 0, 0.16, 0.12, 0.16);
      break;
    }

    case 'outdoor_picnic_set': {
      addPart(root, boxGeo, pink, 0, 0.02, 0, 0, 0, 0, 2.0, 0.04, 1.65);
      addPart(root, boxGeo, cream, 0, 0.03, 0, 0, 0, 0, 1.65, 0.03, 1.3);
      addPart(root, boxGeo, woodWarm, -0.35, 0.2, -0.22, 0, 0.2, 0, 0.48, 0.32, 0.36);
      addPart(root, sphereGeo, butter, 0.48, 0.12, 0.28, 0, 0, 0, 0.45, 0.16, 0.45);
      addPart(root, sphereGeo, sage, -0.45, 0.12, 0.38, 0, 0, 0, 0.45, 0.16, 0.45);
      break;
    }

    case 'outdoor_cloud_lantern': {
      addPart(root, cylGeo, sage, 0, 0.06, 0, 0, 0, 0, 0.72, 0.12, 0.72);
      addPart(root, cylGeo, woodDark, 0, 0.95, 0, 0, 0, 0, 0.14, 1.75, 0.14);
      buildFluffyCloud(root, 0, 1.85, 0, 0.75, '#FFFDF9');
      addPart(root, sphereGeo, bulbMat, 0, 1.62, 0.16, 0, 0, 0, 0.24, 0.24, 0.24);
      const pl = new THREE.PointLight(0xFFD98A, 1.35, 8, 1.7);
      pl.position.set(0, 1.65, 0.2);
      root.add(pl);
      lights.push(pl);
      break;
    }

    default: {
      addPart(root, boxGeo, woodWarm, 0, 0.4, 0, 0, 0, 0, 0.8, 0.8, 0.8);
      break;
    }
  }

  root.userData.lights = lights;
  return root;
}

/**
 * 우동호텔 레퍼런스 감성의 통나무 코티지 & 확장형 복층 빌라 + 숲속 정원 생성
 */
export function buildCottageEnvironment(stageCfg) {
  const envGroup = new THREE.Group();
  const placementTargets = {
    floors: [],
    walls: [],
    ceilings: []
  };
  const walkColliders = []; // { minX, maxX, minZ, maxZ }

  const W = stageCfg.width;
  const D = stageCfg.depth;
  const H = stageCfg.wallH;
  const halfW = W / 2;
  const halfD = D / 2;

  const grassMat = toonMat('#A8D67C', 0.88);
  const meadowMat = toonMat('#95C86B', 0.9);
  const woodFloorMat = toonMat('#DEB382', 0.66);
  const deckMat = toonMat('#C68E59', 0.72);
  const logMat = toonMat('#B67D4E', 0.72);
  const logDarkMat = toonMat('#8E5B34', 0.76);
  const trimSageMat = toonMat('#8FC265', 0.78);
  const creamWallMat = toonMat('#FFF6E3', 0.82);

  // 1. 드넓은 쁘띠 플래닛 초원 아일랜드 바닥
  const island = addPart(envGroup, cylGeo, meadowMat, 0, -0.36, 2.5, 0, 0, 0, 52, 0.7, 52);
  island.receiveShadow = true;
  const yard = addPart(envGroup, cylGeo, grassMat, 0, -0.02, 2.8, 0, 0, 0, stageCfg.yardWidth * 1.65, 0.06, (D + stageCfg.yardDepth) * 1.55);
  yard.userData.surfaceZone = 'outdoor';
  placementTargets.floors.push(yard);

  // 주변 배경 숲 나무 & 구름 장식
  const treeRing = [
    [-11, -7], [11.5, -6.5], [-12.5, 4], [12.5, 4.5], [-9.5, 12.5], [10, 12], [0, -10.5]
  ];
  for (const [tx, tz] of treeRing) {
    if (Math.abs(tx) < halfW + 2.2 && Math.abs(tz) < halfD + 2.2) continue;
    addPart(envGroup, cylGeo, logDarkMat, tx, 1.2, tz, 0, 0, 0, 0.55, 2.4, 0.55);
    addPart(envGroup, sphereGeo, grassMat, tx, 2.9, tz, 0, 0, 0, 2.5, 2.2, 2.5);
    addPart(envGroup, sphereGeo, trimSageMat, tx + 0.5, 3.6, tz - 0.3, 0, 0, 0, 1.8, 1.6, 1.8);
  }
  buildFluffyCloud(envGroup, -9, 10.5, -11, 2.8, '#FFFFFF');
  buildFluffyCloud(envGroup, 10, 11.5, -9, 2.4, '#FFFFFF');
  buildFluffyCloud(envGroup, 2, 12.5, 13, 2.6, '#FFFFFF');

  // 2. 실내 원목 마루 바닥 & 야외 통나무 포치 데크
  const indoorFloor = addPart(envGroup, boxGeo, woodFloorMat, 0, 0.02, 0, 0, 0, 0, W, 0.08, D);
  indoorFloor.userData.surfaceZone = 'floor';
  placementTargets.floors.push(indoorFloor);

  // 나무 판자 결 디테일
  for (let x = -halfW + 0.9; x < halfW; x += 0.95) {
    addPart(envGroup, boxGeo, toonMat('#CFA06E', 0.7), x, 0.062, 0, 0, 0, 0, 0.03, 0.005, D - 0.2);
  }

  // 앞마당 우드 테라스 데크 (+z 방향)
  const deckDepth = 3.2;
  const frontDeck = addPart(envGroup, boxGeo, deckMat, 0, 0.015, halfD + deckDepth / 2, 0, 0, 0, W + 1.2, 0.07, deckDepth);
  frontDeck.userData.surfaceZone = 'outdoor';
  placementTargets.floors.push(frontDeck);

  // 세이지 그린 몰딩 테두리 (우동호텔 시그니처 초록 띠)
  addPart(envGroup, boxGeo, trimSageMat, 0, 0.08, halfD + deckDepth, 0, 0, 0, W + 1.4, 0.14, 0.22);

  // 3. 통나무 벽체 (뒷벽 -z, 좌벽 -x, 우벽 +x, 앞벽 아치 출입구 +z)
  const wallT = 0.28;
  const backWall = addPart(envGroup, boxGeo, creamWallMat, 0, H / 2, -halfD, 0, 0, 0, W, H, wallT);
  const leftWall = addPart(envGroup, boxGeo, creamWallMat, -halfW, H / 2, 0, 0, 0, 0, wallT, H, D);
  const rightWall = addPart(envGroup, boxGeo, creamWallMat, halfW, H / 2, 0, 0, 0, 0, wallT, H, D);
  placementTargets.walls.push(backWall, leftWall, rightWall);

  // 실내 따뜻한 원목 웨인스코팅(하단 허리몰딩) & 상단 초록/원목 보더 + 햇살 격자 창문
  addPart(envGroup, boxGeo, woodFloorMat, 0, 0.52, -halfD + 0.15, 0, 0, 0, W - 0.2, 1.04, 0.05);
  addPart(envGroup, boxGeo, logDarkMat, 0, 1.06, -halfD + 0.16, 0, 0, 0, W - 0.15, 0.08, 0.08);
  addPart(envGroup, boxGeo, woodFloorMat, -halfW + 0.15, 0.52, 0, 0, 0, 0, 0.05, 1.04, D - 0.2);
  addPart(envGroup, boxGeo, logDarkMat, -halfW + 0.16, 1.06, 0, 0, 0, 0, 0.08, 0.08, D - 0.15);
  addPart(envGroup, boxGeo, woodFloorMat, halfW - 0.15, 0.52, 0, 0, 0, 0, 0.05, 1.04, D - 0.2);
  addPart(envGroup, boxGeo, logDarkMat, halfW - 0.16, 1.06, 0, 0, 0, 0, 0.08, 0.08, D - 0.15);

  // 좌·우 벽 햇살 아치 창문 디테일
  const glassMat = toonMat('#D6F3FF', 0.2, 0.1, 0xBCEBFF, 0.35);
  for (const side of [-1, 1]) {
    const wx = side * (halfW - 0.15);
    addPart(envGroup, boxGeo, logDarkMat, wx, 2.05, -0.4, 0, 0, 0, 0.08, 1.25, 1.55);
    addPart(envGroup, boxGeo, glassMat, wx, 2.05, -0.4, 0, 0, 0, 0.1, 1.05, 1.35);
    addPart(envGroup, boxGeo, logMat, wx, 2.05, -0.4, 0, 0, 0, 0.12, 1.1, 0.07);
    addPart(envGroup, boxGeo, logMat, wx, 2.05, -0.4, 0, 0, 0, 0.12, 0.07, 1.4);
  }

  // 통나무 가로 환봉 디테일 (외벽 & 코너 기둥)
  const logCount = Math.floor(H / 0.48);
  for (let i = 0; i < logCount; i++) {
    const ly = 0.26 + i * 0.48;
    addPart(envGroup, cylGeo, logMat, 0, ly, -halfD - 0.1, 0, 0, Math.PI / 2, 0.36, W + 0.4, 0.36);
    addPart(envGroup, cylGeo, logMat, -halfW - 0.1, ly, 0, Math.PI / 2, 0, 0, 0.36, D + 0.4, 0.36);
    addPart(envGroup, cylGeo, logMat, halfW + 0.1, ly, 0, Math.PI / 2, 0, 0, 0.36, D + 0.4, 0.36);
  }
  for (const [cx, cz] of [[-halfW, -halfD], [halfW, -halfD], [-halfW, halfD], [halfW, halfD]]) {
    addPart(envGroup, cylGeo, logDarkMat, cx, H / 2, cz, 0, 0, 0, 0.44, H + 0.2, 0.44);
  }

  // 앞면 개방형 통창 & 핑크 아치 도어 프레임 (+z 벽: 중앙 2.6m 출입문 열림)
  const doorHalf = 1.35;
  const sideSegW = (W - doorHalf * 2) / 2;
  // 좌·우 하단 허리벽 + 상단 인방보 (큰 창문으로 햇살 유입)
  const frontLeftLow = addPart(envGroup, boxGeo, logMat, -halfW + sideSegW / 2, 0.55, halfD, 0, 0, 0, sideSegW, 1.1, wallT);
  const frontRightLow = addPart(envGroup, boxGeo, logMat, halfW - sideSegW / 2, 0.55, halfD, 0, 0, 0, sideSegW, 1.1, wallT);
  addPart(envGroup, boxGeo, logDarkMat, 0, H - 0.35, halfD, 0, 0, 0, W + 0.3, 0.7, wallT + 0.08);
  // 아치형 핑크 문틀
  addPart(envGroup, cylGeo, toonMat('#F3A6B8', 0.65), -doorHalf, 1.35, halfD, 0, 0, 0, 0.22, 2.7, 0.26);
  addPart(envGroup, cylGeo, toonMat('#F3A6B8', 0.65), doorHalf, 1.35, halfD, 0, 0, 0, 0.22, 2.7, 0.26);
  addPart(envGroup, boxGeo, toonMat('#F3A6B8', 0.65), 0, 2.72, halfD, 0, 0, 0, doorHalf * 2 + 0.3, 0.26, 0.3);

  // 벽 충돌 박스 등록 (문 구간 제외)
  walkColliders.push(
    { minX: -halfW - 0.3, maxX: halfW + 0.3, minZ: -halfD - 0.35, maxZ: -halfD + 0.22 },
    { minX: -halfW - 0.35, maxX: -halfW + 0.22, minZ: -halfD, maxZ: halfD },
    { minX: halfW - 0.22, maxX: halfW + 0.35, minZ: -halfD, maxZ: halfD },
    { minX: -halfW, maxX: -doorHalf, minZ: halfD - 0.22, maxZ: halfD + 0.22 },
    { minX: doorHalf, maxX: halfW, minZ: halfD - 0.22, maxZ: halfD + 0.22 }
  );

  // 4. 천장 슬래브 (내부에서 올려다볼 때 따뜻한 서까래 천장 & 천장 조명 부착 타겟)
  const mainCeiling = addPart(envGroup, boxGeo, woodFloorMat, 0, H + 0.08, 0, 0, 0, 0, W + 0.6, 0.18, D + 0.6);
  placementTargets.ceilings.push(mainCeiling);
  for (let z = -halfD + 1.4; z < halfD; z += 2.0) {
    addPart(envGroup, boxGeo, logDarkMat, 0, H - 0.08, z, 0, 0, 0, W - 0.2, 0.18, 0.22);
  }

  // 기본 따뜻한 실내 벽 랜턴 2개
  for (const lx of [-halfW + 0.35, halfW - 0.35]) {
    const sconceBulb = addPart(envGroup, sphereGeo, toonMat('#FFF4BE', 0.3, 0, 0xFFCE70, 1.2), lx, 2.45, -halfD + 0.32, 0, 0, 0, 0.22, 0.22, 0.22);
    sconceBulb.castShadow = false;
    const wLight = new THREE.PointLight(0xFFD996, 0.85, 9, 1.7);
    wLight.position.set(lx * 0.85, 2.4, -halfD + 0.8);
    envGroup.add(wLight);
  }

  // 5. 대형 Stage 3: 복층 로프트 + 통나무 계단 + 야외 2층 발코니!
  let stairZone = null;
  let loftBounds = null;
  if (stageCfg.hasLoft) {
    const loftY = stageCfg.loftY || 3.45;
    const loftDepth = D * 0.52;
    const loftZ = -halfD + loftDepth / 2;

    const loftSlab = addPart(envGroup, boxGeo, woodFloorMat, 0, loftY, loftZ, 0, 0, 0, W - 0.2, 0.18, loftDepth);
    loftSlab.userData.surfaceZone = 'floor';
    placementTargets.floors.push(loftSlab);
    placementTargets.ceilings.push(loftSlab); // 1층 안쪽 천장으로도 활용 가능

    // 2층 세이지 그린 띠 & 원목 난간 (계단 진입부 우측 2.2m 개방)
    addPart(envGroup, boxGeo, trimSageMat, 0, loftY, loftZ + loftDepth / 2 + 0.06, 0, 0, 0, W - 0.1, 0.22, 0.16);
    const railSpanW = W - 2.9;
    addPart(envGroup, boxGeo, logDarkMat, -1.35, loftY + 0.88, loftZ + loftDepth / 2, 0, 0, 0, railSpanW, 0.1, 0.1);
    for (let rx = -halfW + 0.6; rx < halfW - 2.8; rx += 0.75) {
      addPart(envGroup, cylGeo, logMat, rx, loftY + 0.45, loftZ + loftDepth / 2, 0, 0, 0, 0.09, 0.88, 0.09);
    }

    // 야외 2층 테라스 발코니 (+z 전면 돌출)
    const balcZ = halfD + 1.3;
    const balcSlab = addPart(envGroup, boxGeo, deckMat, -2.6, loftY, balcZ, 0, 0, 0, 6.4, 0.16, 2.4);
    balcSlab.userData.surfaceZone = 'outdoor';
    placementTargets.floors.push(balcSlab);
    addPart(envGroup, boxGeo, trimSageMat, -2.6, loftY, balcZ + 1.2, 0, 0, 0, 6.5, 0.2, 0.16);

    // 우측 벽을 따라 올라가는 걸어 올라갈 수 있는 통나무 계단
    const stairX = halfW - 1.25;
    const stairStartZ = loftZ + loftDepth / 2 + 3.4;
    const stairEndZ = loftZ + loftDepth / 2 - 0.1;
    const steps = 12;
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const sy = t * loftY;
      const sz = THREE.MathUtils.lerp(stairStartZ, stairEndZ, t);
      addPart(envGroup, boxGeo, deckMat, stairX, sy, sz, 0, 0, 0, 1.9, 0.16, 0.38);
    }
    stairZone = {
      minX: stairX - 1.05,
      maxX: stairX + 1.05,
      startZ: stairStartZ + 0.25,
      endZ: stairEndZ - 0.15,
      loftY
    };
    loftBounds = {
      minX: -halfW + 0.35,
      maxX: halfW - 0.35,
      minZ: -halfD + 0.35,
      maxZ: loftZ + loftDepth / 2 + 0.15,
      loftY
    };
  }

  return { envGroup, placementTargets, walkColliders, stairZone, loftBounds };
}

/**
 * 플레이어 커스터마이징 3D 치비 아바타 생성 (스타일링 프리뷰 & 실내 거울/3인칭 보기용)
 */
export function buildAvatarMesh(avatarCfg, speciesCatalog, colorsCatalog) {
  const sp = speciesCatalog.find((s) => s.id === avatarCfg.species) || speciesCatalog[0];
  const col = colorsCatalog.find((c) => c.id === avatarCfg.color) || colorsCatalog[0];

  const g = new THREE.Group();
  const furMat = toonMat(sp.bodyTint, 0.78);
  const outfitMat = toonMat(col.hex, 0.72);
  const accentMat = toonMat(col.accent, 0.75);
  const darkMat = toonMat('#3B281E', 0.4);
  const blushMat = toonMat('#FF9AA8', 0.8);

  // 다리
  addPart(g, cylGeo, furMat, -0.14, 0.18, 0, 0, 0, 0, 0.16, 0.36, 0.16);
  addPart(g, cylGeo, furMat, 0.14, 0.18, 0, 0, 0, 0, 0.16, 0.36, 0.16);

  // 의상 몸통
  if (avatarCfg.outfit === 'apron') {
    addPart(g, coneGeo, outfitMat, 0, 0.56, 0, 0, 0, 0, 0.66, 0.58, 0.56);
    addPart(g, boxGeo, accentMat, 0, 0.54, 0.22, -0.12, 0, 0, 0.34, 0.42, 0.08);
  } else if (avatarCfg.outfit === 'overalls') {
    addPart(g, cylGeo, accentMat, 0, 0.56, 0, 0, 0, 0, 0.54, 0.52, 0.48);
    addPart(g, cylGeo, outfitMat, 0, 0.48, 0, 0, 0, 0, 0.57, 0.38, 0.5);
  } else if (avatarCfg.outfit === 'cape') {
    addPart(g, cylGeo, accentMat, 0, 0.54, 0, 0, 0, 0, 0.52, 0.52, 0.46);
    addPart(g, coneGeo, outfitMat, 0, 0.66, 0, 0, 0, 0, 0.74, 0.36, 0.66);
  } else {
    addPart(g, sphereGeo, outfitMat, 0, 0.56, 0, 0, 0, 0, 0.62, 0.56, 0.54);
  }

  // 양팔
  addPart(g, sphereGeo, outfitMat, -0.34, 0.58, 0.04, 0, 0, 0.35, 0.18, 0.34, 0.18);
  addPart(g, sphereGeo, outfitMat, 0.34, 0.58, 0.04, 0, 0, -0.35, 0.18, 0.34, 0.18);

  // 머리 & 볼터치 & 눈
  addPart(g, sphereGeo, furMat, 0, 1.04, 0, 0, 0, 0, 0.66, 0.58, 0.62);
  addPart(g, sphereGeo, darkMat, -0.13, 1.06, 0.28, 0, 0, 0, 0.065, 0.08, 0.05);
  addPart(g, sphereGeo, darkMat, 0.13, 1.06, 0.28, 0, 0, 0, 0.065, 0.08, 0.05);
  addPart(g, sphereGeo, blushMat, -0.21, 0.99, 0.25, 0, 0, 0, 0.1, 0.06, 0.04);
  addPart(g, sphereGeo, blushMat, 0.21, 0.99, 0.25, 0, 0, 0, 0.1, 0.06, 0.04);

  // 동물 귀 디테일
  if (sp.earStyle === 'bunny') {
    addPart(g, sphereGeo, furMat, -0.15, 1.44, 0, 0, 0, 0.1, 0.14, 0.42, 0.1);
    addPart(g, sphereGeo, furMat, 0.15, 1.44, 0, 0, 0, -0.1, 0.14, 0.42, 0.1);
  } else if (sp.earStyle === 'pointed') {
    addPart(g, coneGeo, furMat, -0.2, 1.34, 0, 0, 0, 0.25, 0.18, 0.24, 0.14);
    addPart(g, coneGeo, furMat, 0.2, 1.34, 0, 0, 0, -0.25, 0.18, 0.24, 0.14);
  } else if (sp.earStyle === 'fluffy' || sp.earStyle === 'alpaca') {
    addPart(g, sphereGeo, toonMat('#FFFFFF', 0.85), 0, 1.32, 0.04, 0, 0, 0, 0.38, 0.22, 0.34);
    addPart(g, sphereGeo, furMat, -0.28, 1.18, 0, 0, 0, 0, 0.18, 0.14, 0.14);
    addPart(g, sphereGeo, furMat, 0.28, 1.18, 0, 0, 0, 0, 0.18, 0.14, 0.14);
  } else {
    addPart(g, sphereGeo, furMat, -0.24, 1.26, 0, 0, 0, 0, 0.18, 0.18, 0.14);
    addPart(g, sphereGeo, furMat, 0.24, 1.26, 0, 0, 0, 0, 0.18, 0.18, 0.14);
  }

  // 모자 / 헤어 악세서리
  if (avatarCfg.hat === 'sprout') {
    addPart(g, sphereGeo, outfitMat, 0, 1.31, -0.02, 0, 0, 0, 0.44, 0.16, 0.44);
    addPart(g, sphereGeo, toonMat('#7AC143', 0.7), 0.05, 1.44, 0, 0, 0, -0.3, 0.14, 0.08, 0.08);
  } else if (avatarCfg.hat === 'bonnet') {
    addPart(g, cylGeo, toonMat('#F3D59B', 0.75), 0, 1.3, -0.02, 0.2, 0, 0, 0.62, 0.1, 0.58);
  } else if (avatarCfg.hat === 'cloud_pin') {
    buildFluffyCloud(g, 0.22, 1.26, 0.16, 0.22, '#FFFFFF');
  } else if (avatarCfg.hat === 'flower_crown') {
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45;
      addPart(g, sphereGeo, i % 2 === 0 ? blushMat : outfitMat, Math.sin(a) * 0.26, 1.28, Math.cos(a) * 0.26, 0, 0, 0, 0.11, 0.11, 0.11);
    }
  }

  return g;
}

/**
 * 1인칭 시점 하단에 살짝 보이는 귀여운 동물 손·소매 & 꾸미기 나무 요술봉
 */
export function buildFirstPersonHands(avatarCfg, speciesCatalog, colorsCatalog) {
  const sp = speciesCatalog.find((s) => s.id === avatarCfg.species) || speciesCatalog[0];
  const col = colorsCatalog.find((c) => c.id === avatarCfg.color) || colorsCatalog[0];

  const root = new THREE.Group();
  const sleeveMat = toonMat(col.hex, 0.72);
  const pawMat = toonMat(sp.bodyTint, 0.78);

  const leftArm = new THREE.Group();
  addPart(leftArm, cylGeo, sleeveMat, -0.32, -0.34, -0.48, 0.9, 0, -0.25, 0.13, 0.34, 0.13);
  addPart(leftArm, sphereGeo, pawMat, -0.28, -0.23, -0.37, 0, 0, 0, 0.13, 0.11, 0.14);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  addPart(rightArm, cylGeo, sleeveMat, 0.34, -0.34, -0.48, 0.9, 0, 0.25, 0.13, 0.34, 0.13);
  addPart(rightArm, sphereGeo, pawMat, 0.29, -0.23, -0.37, 0, 0, 0, 0.13, 0.11, 0.14);

  // 꾸미기 모드 전용 나뭇잎 별 요술봉
  const wand = new THREE.Group();
  wand.name = 'decorator_wand';
  addPart(wand, cylGeo, toonMat('#9E6B40', 0.65), 0.28, -0.14, -0.42, 0.35, 0, 0.18, 0.03, 0.28, 0.03);
  addPart(wand, sphereGeo, toonMat('#FFE478', 0.35, 0, 0xFFC94D, 0.8), 0.25, -0.01, -0.47, 0, 0, 0, 0.1, 0.1, 0.06);
  rightArm.add(wand);
  root.add(rightArm);

  root.userData.wand = wand;
  return root;
}
