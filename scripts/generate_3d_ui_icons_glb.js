// 아쿠아리아 (AQUARIA) — STEP 1: UI 버튼 전용 귀염뽀짝 3D 토이 미니어처 아이콘 .glb 15종 Meshy CLI 생성 스크립트
// 실행: node scripts/generate_3d_ui_icons_glb.js
// 안전 규칙: 실행 전 `meshy balance`로 잔여 크레딧을 먼저 확인하고, 이미 존재하는 .glb 및 기존 월드 .glb(작살총/버블어망 등)는 재활용합니다.

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const OUT_DIR = path.join(__dirname, '..', 'assets', 'models', 'ui_icons');
fs.mkdirSync(OUT_DIR, { recursive: true });

const STYLE_PREFIX = 'cute chunky stylized 3D game UI icon prop, Nintendo Switch Animal Crossing and Petit Planet style, glossy toy-like clay and enamel finish, vivid rich colors, clean distinct silhouette, isolated single object, ';

const UI_ICON_GLB_SPECS = [
  // 1. 좌측 상단 HUD 버튼용 3D 모델 (4종)
  {
    file: 'ui_shell_smartphone.glb',
    prompt: STYLE_PREFIX + 'adorable pastel aqua-mint smartphone in a glossy pink pearl scallop shell case with a dangling golden star charm strap and glowing screen tiles'
  },
  {
    file: 'ui_quest_clipboard.glb',
    prompt: STYLE_PREFIX + 'chunky rounded warm walnut wooden clipboard holding cream paper stamped with a golden star wax seal and a cute glossy coral-red push-pin'
  },
  {
    file: 'ui_pearl_coin_emblem.glb',
    prompt: STYLE_PREFIX + 'plump gleaming golden scallop-shell coin medal embossed with a luminous iridescent pearl star in the center'
  },
  {
    file: 'ui_stamina_berry_bolt.glb',
    prompt: STYLE_PREFIX + 'plump glossy ruby-coral heart berry with fresh mint crown leaves and a cute golden energy lightning charm'
  },

  // 2. 우측 하단 메인 액션 & 도구 슬롯용 3D 모델 (5종 — 사냥 도구는 기존 weapon_aqua_harpoon.glb / weapon_bubble_net_gun.glb 재활용)
  {
    file: 'ui_wooden_toolbox.glb',
    prompt: STYLE_PREFIX + 'chubby carpenter and adventurer wooden toolbox with a glossy coral-red gabled lid, twin golden brass buckles, and chunky carry handle'
  },
  {
    file: 'ui_chibi_glove_hand.glb',
    prompt: STYLE_PREFIX + 'plump fluffy cream and mint-green gathering glove mitten in a friendly open-palm shape with rosy pink heart paw pad on palm and ribbed cuff'
  },
  {
    file: 'ui_shell_watering_can.glb',
    prompt: STYLE_PREFIX + 'pink spiral conch-shell body watering can with a gleaming golden shower rose spout and pastel aqua curved handle'
  },
  {
    file: 'ui_seed_pouch.glb',
    prompt: STYLE_PREFIX + 'plump golden burlap drawstring seed pouch tied with twine bow and embossed with a bright emerald twin-leaf sprout patch'
  },
  {
    file: 'ui_coral_shovel_axe.glb',
    prompt: STYLE_PREFIX + 'cute chunky wooden-handled garden trowel shovel decorated with a glowing pink coral gem collar and turquoise enamel scoop blade'
  },

  // 3. 우측 상단 & 세부 메뉴 전용 3D 모델 (6종)
  {
    file: 'ui_polaroid_camera_album.glb',
    prompt: STYLE_PREFIX + 'chunky pastel cream and turquoise instant toy camera with rainbow front stripe, big glossy dark glass lens, and cute photo print emerging'
  },
  {
    file: 'ui_adventurer_backpack.glb',
    prompt: STYLE_PREFIX + 'plump rounded warm leather and canvas adventurer backpack with twin brass buckles, side pockets, and a cute dangling seashell keyring'
  },
  {
    file: 'ui_otter_treasure_chest.glb',
    prompt: STYLE_PREFIX + 'cute rounded wooden treasure chest with adorable sea-otter ears on the lid, golden trim bands, and glowing pearls and gold coins peeking out'
  },
  {
    file: 'ui_illustrated_encyclopedia.glb',
    prompt: STYLE_PREFIX + 'thick chunky hardcover illustrated encyclopedia book with turquoise and coral cover, golden shell emblem, and dangling golden leaf bookmark'
  },
  {
    file: 'ui_decorator_house_brush.glb',
    prompt: STYLE_PREFIX + 'miniature pastel pink shell-roofed cottage paired with a chunky wooden paintbrush dipped in glossy aqua paint'
  },
  {
    file: 'ui_compass_gear_menu.glb',
    prompt: STYLE_PREFIX + 'gleaming golden explorer compass nested inside a pearl-ivory toothed gear wheel with glowing turquoise dial and coral needle'
  }
];

function checkMeshyBalance() {
  try {
    console.log('[Meshy Balance Check] 남은 크레딧을 확인합니다...');
    const out = execSync('meshy balance', { encoding: 'utf8' });
    console.log(out.trim());
    return true;
  } catch (err) {
    console.warn('[Meshy Balance Check] 현재 PC에 meshy CLI가 없거나 오프라인 상태입니다. 로컬 바이너리 3D .glb 에셋을 유지/사용합니다.');
    return false;
  }
}

function main() {
  const hasCli = checkMeshyBalance();
  console.log(`[3D UI Icon Pack] 총 ${UI_ICON_GLB_SPECS.length}종 점검 -> ${OUT_DIR}`);
  for (const spec of UI_ICON_GLB_SPECS) {
    const outPath = path.join(OUT_DIR, spec.file);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 4096 && !process.argv.includes('--force')) {
      console.log(`  [OK] 준비 완료: ${spec.file} (${fs.statSync(outPath).size} bytes)`);
      continue;
    }
    if (!hasCli) continue;
    try {
      console.log(`  [MESHY] 생성 중: ${spec.file}`);
      const cmd = `meshy text-to-3d --prompt "${spec.prompt.replace(/"/g, '\\"')}" --art-style cartoon --output "${outPath}"`;
      execSync(cmd, { stdio: 'inherit' });
    } catch (err) {
      console.warn(`  [WARN] ${spec.file} 생성 스킵: ${err.message}`);
    }
  }
}

main();
