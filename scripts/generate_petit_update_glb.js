#!/usr/bin/env node
/**
 * 아쿠아리아 / 쁘띠 플래닛 대확장 — 신규 3D .glb 에셋 18종 Meshy CLI 일괄 생성 배치 스크립트
 * 사용법:
 *   1) 환경변수 MESHY_API_KEY 설정 (또는 meshy-cli 로그인)
 *   2) node scripts/generate_petit_update_glb.js
 * 이미 생성된 파일은 자동으로 SKIP되며, 로드 전에는 고디테일 3D 프로시저럴 Hot-Swap 메쉬가 즉시 작동합니다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT_DIR = process.cwd();

export const PETIT_UPDATE_GLB_SPECS = [
  // 1. 🌱 씨앗 -> 산호 세계수 5단계 진화 3D 모델 (assets/models/tree_stages/)
  {
    key: 'tree_stage1_sprout',
    outPath: 'assets/models/tree_stages/tree_stage1_sprout.glb',
    heightMeters: 0.8,
    prompt: 'cute stylized 3D twin-leaf glowing aqua Luka coral sprout with sparkling cyan dewdrops and pearl roots, Petit Planet cozy game asset'
  },
  {
    key: 'tree_stage2_sapling',
    outPath: 'assets/models/tree_stages/tree_stage2_sapling.glb',
    heightMeters: 2.2,
    prompt: 'stylized 3D spiral twisted turquoise crystal coral sapling rising gracefully with glowing mint buds and golden starlight veins, cozy game tree'
  },
  {
    key: 'tree_stage3_young_tree',
    outPath: 'assets/models/tree_stages/tree_stage3_young_tree.glb',
    heightMeters: 3.8,
    prompt: 'stylized 3D young coral world tree with slender trunk below, graceful turquoise branches high up, and a glowing ecological Luka orb at the crown, Petit Planet style'
  },
  {
    key: 'tree_stage4_blooming_tree',
    outPath: 'assets/models/tree_stages/tree_stage4_blooming_tree.glb',
    heightMeters: 5.2,
    prompt: 'stylized 3D blooming cyan and coral glowing sanctuary tree with slender lower trunk, three orbiting planetary Luka orbs, and starlight halo rings above, cozy fantasy game'
  },
  {
    key: 'tree_stage5_grand_sanctuary',
    outPath: 'assets/models/tree_stages/tree_stage5_grand_sanctuary.glb',
    heightMeters: 6.8,
    prompt: 'legendary stylized 3D grand coral sanctuary world tree with slender trunk below 3.5m, golden crown coral canopy, five prismatic ecological orbs, and rainbow sea current ribbons'
  },

  // 2. 🏄 피지컬 미션 & 액티비티 전용 3D 에셋 (assets/models/missions/)
  {
    key: 'prop_snowball_roll',
    outPath: 'assets/models/missions/prop_snowball_roll.glb',
    heightMeters: 0.6,
    prompt: 'stylized 3D fluffy white snow sphere with subtle pearl sparkles and snow trail texture, cozy game interactive prop'
  },
  {
    key: 'prop_snowman_complete',
    outPath: 'assets/models/missions/prop_snowman_complete.glb',
    heightMeters: 1.5,
    prompt: 'cute stylized 3D chubby snowman giving a thumbs-up, wearing a tiny seashell scarf and coral buttons, Petit Planet style yard furniture'
  },
  {
    key: 'gear_surfboard_aqua',
    outPath: 'assets/models/missions/gear_surfboard_aqua.glb',
    heightMeters: 1.8,
    prompt: 'cute stylized 3D tropical surfboard with glowing cyan wave patterns, coral fins and pearl trim, cozy game sports gear'
  },
  {
    key: 'prop_surfing_wave',
    outPath: 'assets/models/missions/prop_surfing_wave.glb',
    heightMeters: 3.2,
    prompt: 'stylized 3D curling ocean wave crest with white foam and translucent aqua water, game obstacle prop'
  },
  {
    key: 'item_drift_star',
    outPath: 'assets/models/missions/item_drift_star.glb',
    heightMeters: 0.7,
    prompt: 'glowing pastel purple and gold 3D star crystal cluster, floating collectible item'
  },
  {
    key: 'item_luka_bottle',
    outPath: 'assets/models/missions/item_luka_bottle.glb',
    heightMeters: 0.55,
    prompt: 'cute stylized 3D square glass potion bottle filled with glowing blue starlight liquid and a star cork stopper'
  },

  // 3. 🛵 스타 오더 배달 · 원정 보트 · 상점 시세판 · 방송 스튜디오 (assets/models/ux_props/)
  {
    key: 'gear_delivery_helmet',
    outPath: 'assets/models/ux_props/gear_delivery_helmet.glb',
    heightMeters: 0.36,
    prompt: 'cute stylized 3D bright yellow scooter delivery helmet with white star emblem and cyan visor goggles, cozy life sim gear'
  },
  {
    key: 'gear_delivery_backpack',
    outPath: 'assets/models/ux_props/gear_delivery_backpack.glb',
    heightMeters: 0.58,
    prompt: 'cute stylized 3D square yellow insulated food delivery backpack with star patch and cozy clasp, Petit Planet style prop'
  },
  {
    key: 'vehicle_star_boat',
    outPath: 'assets/models/ux_props/vehicle_star_boat.glb',
    heightMeters: 2.2,
    prompt: 'cozy stylized 3D wooden expedition rowboat decorated with pastel star lanterns and turquoise sails for island hopping'
  },
  {
    key: 'building_market_board',
    outPath: 'assets/models/ux_props/building_market_board.glb',
    heightMeters: 2.1,
    prompt: 'cute stylized 3D wooden market chalkboard stand showing vegetable price arrows and colorful produce crates, cozy town shop prop'
  },
  {
    key: 'prop_mannequin_stand',
    outPath: 'assets/models/ux_props/prop_mannequin_stand.glb',
    heightMeters: 1.55,
    prompt: 'cute stylized 3D boutique wooden mannequin dress stand displaying a pastel dinosaur hoodie outfit, cozy shop interior prop'
  },
  {
    key: 'npc_trixie_announcer',
    outPath: 'assets/models/ux_props/npc_trixie_announcer.glb',
    heightMeters: 1.45,
    prompt: 'cute stylized 3D fairy morning news announcer girl Trixie with star headband holding a microphone and a tiny fluffy bird Kuku on her shoulder, Petit Planet chibi character'
  },
  {
    key: 'npc_saphir_lynx',
    outPath: 'assets/models/ux_props/npc_saphir_lynx.glb',
    heightMeters: 1.55,
    prompt: 'cute stylized 3D adventurer lynx villager character Saphir wearing a turquoise explorer scarf and fishing hat, Petit Planet chibi animal villager'
  },

  // 4. ⛰️ 유기적 해저 절벽 & 산호 테라스 언덕 4종 (assets/models/terrain/)
  {
    key: 'terrain_coral_cliff_wall',
    outPath: 'assets/models/terrain/terrain_coral_cliff_wall.glb',
    heightMeters: 3.6,
    prompt: 'stylized 3D organic layered sandstone and pastel coral cliff wall with smooth rounded mossy turquoise overhang cap, Petit Planet cozy terrain rock'
  },
  {
    key: 'terrain_terrace_hill_slope',
    outPath: 'assets/models/terrain/terrain_terrace_hill_slope.glb',
    heightMeters: 2.8,
    prompt: 'stylized 3D gentle terraced hill slope with carved sandstone stepping stairs and soft aqua sea moss edges, cozy game terrain ramp'
  },
  {
    key: 'terrain_layered_plateau',
    outPath: 'assets/models/terrain/terrain_layered_plateau.glb',
    heightMeters: 4.0,
    prompt: 'stylized 3D natural layered pearl sandstone plateau hill with smooth beveled grassy top and warm pebbles, cozy fantasy island terrain'
  },
  {
    key: 'terrain_arch_rock_bridge',
    outPath: 'assets/models/terrain/terrain_arch_rock_bridge.glb',
    heightMeters: 3.4,
    prompt: 'stylized 3D natural curved coral stone arch bridge decorated with glowing sea moss and star shells, cozy underwater fantasy terrain'
  }
];

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function hasMeshyCli() {
  try {
    execSync('meshy --version', { stdio: 'ignore' });
    return 'meshy';
  } catch (_) {
    try {
      execSync('meshy-cli --version', { stdio: 'ignore' });
      return 'meshy-cli';
    } catch (__) {
      return null;
    }
  }
}

async function main() {
  const cliBin = hasMeshyCli();
  console.log(`[Petit-Update-GLB] 총 ${PETIT_UPDATE_GLB_SPECS.length}종 신규 3D 에셋 점검 시작...`);
  if (!cliBin) {
    console.warn('[Petit-Update-GLB] meshy-cli가 PATH에 없어 실생성을 건너뜁니다. (인게임에서는 고디테일 3D 프로시저럴 Hot-Swap 메쉬가 즉시 작동합니다.)');
    process.exit(0);
  }

  for (const spec of PETIT_UPDATE_GLB_SPECS) {
    const absOut = path.join(ROOT_DIR, spec.outPath);
    if (fs.existsSync(absOut) && fs.statSync(absOut).size > 2048) {
      console.log(`  [SKIP] 이미 존재함: ${spec.outPath}`);
      continue;
    }
    ensureDir(absOut);
    console.log(`  [GEN] ${spec.key} -> ${spec.outPath}`);
    try {
      const cmd = `${cliBin} text-to-3d --prompt "${spec.prompt.replace(/"/g, '\\"')}" --art-style cartoon --output "${absOut}"`;
      execSync(cmd, { stdio: 'inherit' });
    } catch (err) {
      console.warn(`  [WARN] ${spec.key} 생성 실패 (프로시저럴 Hot-Swap 폴백 유지):`, err?.message || err);
    }
  }
  console.log('[Petit-Update-GLB] 배치 작업 완료!');
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('generate_petit_update_glb.js')) {
  main();
}
