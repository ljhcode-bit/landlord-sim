#!/usr/bin/env node
// scripts/generate_aquaria_social_glb.js
// AQUARIA v48 — Original Marine Social / Grand Aquarium / Coral Night Market / Submarine Tea House 3D .glb Asset Generator (meshy-cli)

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'assets/models/social');
fs.mkdirSync(OUT_DIR, { recursive: true });

const AQUARIA_SOCIAL_GLB_JOBS = [
  {
    file: 'aqua_grand_aquarium_dome.glb',
    prompt: 'Stylized cute fantasy underwater grand crystal aquarium dome building, golden brass coral arches, giant glowing cylindrical glass fish tank centerpiece, Nintendo Switch diorama toy aesthetic, PBR glossy materials'
  },
  {
    file: 'prop_jellyfish_umbrella.glb',
    prompt: 'Cute translucent bioluminescent jellyfish umbrella prop, glowing pastel cyan and pink jellyfish bell canopy, pearl droplets, curved golden coral handle, stylized 3D toy prop'
  },
  {
    file: 'stage_coral_pipe_organ.glb',
    prompt: 'Whimsical underwater rainbow coral pipe organ stage centerpiece, glowing pearl organ pipes, golden shell podium and 4 colorful giant clam foot pedals, cute fantasy 3D diorama'
  },
  {
    file: 'table_captain_puffer_bomb.glb',
    prompt: 'Sunken pirate captain round wooden shipwreck game table with brass compass inlay, 4 seashell stools, crystal water bowl centerpiece, stylized 3D toy furniture'
  },
  {
    file: 'prop_golden_puffer_bomb.glb',
    prompt: 'Chibi round golden spiny pufferfish balloon mascot, cute big expressive eyes, puffy cheeks, glowing aqua fins, glossy toy figure 3D model'
  },
  {
    file: 'prop_fashion_mannequin.glb',
    prompt: 'Elegant boutique fashion display mannequin stand on a mother-of-pearl seashell pedestal with golden brass trim, cute stylized chibi proportion 3D prop'
  },
  {
    file: 'drink_matcha_pearl_latte.glb',
    prompt: 'Cute cafe glass cup of emerald seaweed matcha latte topped with fluffy white seafoam cream, glowing white pearl boba and kelp leaf garnish, stylized 3D food miniature'
  },
  {
    file: 'drink_coral_hibiscus_ade.glb',
    prompt: 'Sparkling coral pink hibiscus jewel ade in a crystal goblet with translucent ice cubes, star fruit slice and striped straw, stylized 3D cafe drink miniature'
  },
  {
    file: 'drink_yuzu_clam_teapot.glb',
    prompt: 'Adorable warm golden yuzu tea served in a pastel clam-shaped porcelain teapot with glowing steam pearl and teacup on wooden tray, stylized 3D food miniature'
  },
  {
    file: 'drink_mango_cream_parfait.glb',
    prompt: 'Deluxe golden mango whipped cream parfait in a scalloped shell sundae glass, diced mango cubes, pearl wafer roll and cherry star on top, stylized 3D dessert miniature'
  },
  {
    file: 'toy_pearl_conch_ocarina.glb',
    prompt: 'Iridescent pastel spiral pearl conch shell ocarina musical instrument with golden finger holes and aqua ribbon strap, cute glossy 3D handheld toy prop'
  },
  {
    file: 'toy_bubble_clam_tambourine.glb',
    prompt: 'Cute pastel pink and aqua clam-shaped tambourine with shimmering golden pearl jingles and star emblem, glossy 3D handheld musical toy'
  },
  {
    file: 'toy_baby_otter_plush.glb',
    prompt: 'Super cute chubby baby sea otter plush doll holding a pink scallop shell on its tummy, soft warm brown fur, rosy cheeks, stylized 3D handheld plushie'
  },
  {
    file: 'carriage_golden_seahorse_chest.glb',
    prompt: 'Magical golden seahorse pulling an ornate coral carriage holding a glowing mother-of-pearl treasure chest, whimsical underwater royal fantasy 3D diorama'
  }
];

for (const job of AQUARIA_SOCIAL_GLB_JOBS) {
  const target = path.join(OUT_DIR, job.file);
  if (fs.existsSync(target) && fs.statSync(target).size > 1024) {
    console.log(`[SKIP] ${job.file} already exists.`);
    continue;
  }
  console.log(`[MESHY-CLI] Generating ${job.file}...`);
  try {
    execFileSync('meshy-cli', ['text-to-3d', '--prompt', job.prompt, '--format', 'glb', '--output', target], {
      stdio: 'inherit'
    });
  } catch (err) {
    console.warn(`[FALLBACK] meshy-cli unavailable for ${job.file} (${err.message}). Run scripts/build_aquaria_social_glb.ps1 to build high-detail glTF 2.0 binary models.`);
  }
}
