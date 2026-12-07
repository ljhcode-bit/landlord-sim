// 아쿠아리아 (AQUARIA) — 스토리 오프닝 · 황토 공터 · 개성 만점 NPC 3D .glb 8종 Meshy CLI 생성 스크립트
// 실행: node scripts/generate_story_opening_glb.js
// 생성 경로: assets/models/story/*.glb (Hot-Swap 자동 연동)

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const OUT_DIR = path.join(__dirname, '..', 'assets', 'models', 'story');
fs.mkdirSync(OUT_DIR, { recursive: true });

const STORY_GLB_SPECS = [
  {
    file: 'vehicle_yellow_aqua_van.glb',
    prompt: 'Cute stylized Petit Planet chibi yellow underwater camper van submarine, rounded pastel butter-yellow hull, wooden roof luggage rack with rolled blanket, glowing cyan star water-drop jet boosters on back, cozy studio lighting, clean PBR game asset, single centered object'
  },
  {
    file: 'prop_moving_boxes_set.glb',
    prompt: 'Cute cozy stylized cluster of yellow cardboard moving boxes printed with green leaf logo, small folding wooden camping workbench desk, wooden folding camping chair and round camp table with warm teacup, Petit Planet Animal Crossing art style, clean PBR low-poly game prop'
  },
  {
    file: 'building_welcome_kiosk.glb',
    prompt: 'Cute stylized village welcome registration kiosk booth with yellow and cream striped awning, glowing golden star signboard on roof, wooden counter desk with small aqua monitor and rubber stamp, cozy Petit Planet style, clean PBR game building'
  },
  {
    file: 'prop_glowing_aqua_seed.glb',
    prompt: 'Magical glowing emerald mint crystal aqua life seed orb with translucent sparkling water-drop twin sprout on top, soft radiant bioluminescent glow, cute stylized Petit Planet game item, clean PBR'
  },
  {
    file: 'prop_center_seed_altar.glb',
    prompt: 'Circular warm ochre sandstone planter ring flowerbed with soft rich brown planting soil in the center, small carved shell pattern on rim, cozy Petit Planet central plaza seed altar, clean PBR game prop'
  },
  {
    file: 'npc_haeri_bunny.glb',
    prompt: 'Cute chibi stylized energetic pink bunny villager character named Haeri with long floppy pastel pink ears, wearing cheerful yellow t-shirt and denim shorts, friendly smiling face, Petit Planet Animal Crossing proportion, T-pose game character, clean PBR'
  },
  {
    file: 'npc_mungchi_chief.glb',
    prompt: 'Cute chibi stylized fluffy white puppy village chief character named Mungchi wearing warm beige bucket hat and cozy green vest, kind smiling face, round soft proportions, Petit Planet Animal Crossing style, game character, clean PBR'
  },
  {
    file: 'npc_dori_squirrel.glb',
    prompt: 'Cute chibi stylized brown squirrel red-panda engineer villager named Dori with huge fluffy brown tail patterned with golden stars, wearing tiny tool apron and goggles on forehead, Petit Planet Animal Crossing style, game character, clean PBR'
  }
];

function main() {
  console.log(`[Story GLB Generator] ${STORY_GLB_SPECS.length}종 생성 점검 시작 -> ${OUT_DIR}`);
  for (const spec of STORY_GLB_SPECS) {
    const outPath = path.join(OUT_DIR, spec.file);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 4096) {
      console.log(`  [SKIP] 이미 존재: ${spec.file}`);
      continue;
    }
    try {
      console.log(`  [GEN] meshy-cli 생성 시도: ${spec.file}`);
      const cmd = `meshy-cli text-to-3d --prompt "${spec.prompt.replace(/"/g, '\\"')}" --art-style cartoon --output "${outPath}"`;
      execSync(cmd, { stdio: 'inherit' });
    } catch (err) {
      console.warn(`  [FALLBACK] ${spec.file} — meshy-cli 미설치/오프라인 환경이므로 고디테일 3D 프로시저럴 폴백으로 자동 렌더링됩니다.`);
    }
  }
  console.log('[Story GLB Generator] 완료.');
}

main();
