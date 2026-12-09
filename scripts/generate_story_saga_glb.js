// scripts/generate_story_saga_glb.js — 아쿠아리아 3시즌 메인 스토리 캐릭터·소품 8종 Meshy CLI / PBR 빌더 래퍼
// 실행: node scripts/generate_story_saga_glb.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const OUT_DIR = path.resolve(__dirname, '..', 'assets', 'models', 'story_saga');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SAGA_GLB_SPECS = [
  { file: 'npc_shark_tycoon_kang.glb', prompt: 'cute chibi stylized 3D shark financier character wearing navy suit vest, red tie and golden pocket watch chain, Nintendo Animal Crossing Petit Planet toy art style, clean PBR' },
  { file: 'npc_shark_apron_kang.glb', prompt: 'cute chibi stylized 3D shark waiter character wearing pink polka-dot dishwashing apron and mint rubber gloves, apologetic funny pose, Petit Planet game style, clean PBR' },
  { file: 'npc_beluga_queen_bella.glb', prompt: 'cute chibi stylized 3D beluga whale queen character wearing pearl tiara, rose-gold sunglasses and holding pearl fan, luxury spa resort style, clean PBR' },
  { file: 'npc_octopus_don_octo.glb', prompt: 'cute chibi stylized 3D purple octopus tycoon godfather character wearing silk top hat, golden monocle and black tuxedo, Petit Planet style, clean PBR' },
  { file: 'npc_lobster_count_leblanc.glb', prompt: 'cute chibi stylized 3D ruby lobster gourmet count character wearing white cravat, chef crown and holding golden fork cane, Petit Planet style, clean PBR' },
  { file: 'prop_shark_repo_sub.glb', prompt: 'cute stylized 3D dark navy shark-shaped repo submarine with painted shark teeth, glowing cyan visor and red siren light on conning tower, cozy game vehicle' },
  { file: 'prop_chained_legacy_vault.glb', prompt: 'cute stylized 3D heavy underwater steel treasure vault wrapped in 5 iron chains and glowing golden padlocks with cyan light leaking out, cozy game prop' },
  { file: 'prop_atlantis_seal_monolith.glb', prompt: 'stylized 3D ancient Atlantis marble arch monolith gate with glowing cyan runes, golden ring crown and shimmering aqua portal core, cozy fantasy game landmark' }
];

function main() {
  const missing = SAGA_GLB_SPECS.filter((s) => !fs.existsSync(path.join(OUT_DIR, s.file)));
  if (missing.length === 0) {
    console.log(`[StorySagaGLB] All ${SAGA_GLB_SPECS.length} GLB files already exist in ${OUT_DIR}`);
    return;
  }
  console.log(`[StorySagaGLB] Generating ${missing.length} missing GLB assets via build_story_saga_glb.ps1...`);
  execSync('powershell -ExecutionPolicy Bypass -File scripts/build_story_saga_glb.ps1', { stdio: 'inherit' });
}

main();
