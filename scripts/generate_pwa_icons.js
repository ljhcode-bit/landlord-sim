// scripts/generate_pwa_icons.js — 산호 세계수 & 진주 항해 나침반 정식 모바일 앱 아이콘(192x192, 512x512, 180x180) 생성기
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ICONS_DIR = path.resolve(__dirname, '..', 'assets', 'icons');
fs.mkdirSync(ICONS_DIR, { recursive: true });

const ICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bgOcean" cx="50%" cy="32%" r="76%">
      <stop offset="0%" stop-color="#38B6CC"/>
      <stop offset="52%" stop-color="#145C7A"/>
      <stop offset="100%" stop-color="#0A2239"/>
    </radialGradient>
    <linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF3B0"/>
      <stop offset="50%" stop-color="#FFD166"/>
      <stop offset="100%" stop-color="#E08E26"/>
    </linearGradient>
    <linearGradient id="coralBranch" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFD6E0"/>
      <stop offset="48%" stop-color="#FF7B9C"/>
      <stop offset="100%" stop-color="#56CFE1"/>
    </linearGradient>
    <radialGradient id="pearlCore" cx="36%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="55%" stop-color="#FFF5D6"/>
      <stop offset="100%" stop-color="#80FFDB"/>
    </radialGradient>
  </defs>

  <rect x="0" y="0" width="512" height="512" rx="112" fill="url(#bgOcean)"/>
  <circle cx="256" cy="256" r="210" fill="none" stroke="url(#goldRing)" stroke-width="10" stroke-dasharray="22 14" opacity="0.92"/>
  <circle cx="256" cy="256" r="184" fill="rgba(255, 253, 246, 0.08)" stroke="#90F1EF" stroke-width="4" opacity="0.7"/>

  <!-- 나침반 동서남북 별침 -->
  <polygon points="256,30 270,68 256,58 242,68" fill="url(#goldRing)"/>
  <polygon points="256,482 270,444 256,454 242,444" fill="url(#goldRing)"/>
  <polygon points="30,256 68,242 58,256 68,270" fill="url(#goldRing)"/>
  <polygon points="482,256 444,242 454,256 444,270" fill="url(#goldRing)"/>

  <!-- 진주 조개 받침대 -->
  <ellipse cx="256" cy="390" rx="118" ry="38" fill="#F7E6CE" stroke="#6E4B34" stroke-width="8"/>
  <path d="M154 378 C150 326, 206 296, 256 296 C306 296, 362 326, 358 378 C324 396, 188 396, 154 378 Z" fill="#FFB5C5" stroke="#6E4B34" stroke-width="8" stroke-linejoin="round"/>

  <!-- 발광 산호 세계수 -->
  <path d="M256 368 L256 205
           M256 292 C192 276, 156 226, 166 168
           M256 276 C320 260, 356 212, 346 154
           M256 228 C214 188, 212 134, 256 104 C300 134, 298 188, 256 228"
        fill="none" stroke="url(#coralBranch)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- 산호 가지 끝 빛망울 -->
  <circle cx="166" cy="158" r="24" fill="#FFF3B0" stroke="#6E4B34" stroke-width="5"/>
  <circle cx="346" cy="146" r="24" fill="#98F5E1" stroke="#6E4B34" stroke-width="5"/>
  <circle cx="256" cy="102" r="28" fill="#FFE5EC" stroke="#6E4B34" stroke-width="5"/>

  <!-- 중앙 영롱한 진주 코어 -->
  <circle cx="256" cy="356" r="38" fill="url(#pearlCore)" stroke="#6E4B34" stroke-width="7"/>
  <circle cx="243" cy="343" r="11" fill="#FFFFFF"/>
</svg>
`;

async function generate() {
  const buf = Buffer.from(ICON_SVG);
  await sharp(buf).resize(192, 192).png({ compressionLevel: 9 }).toFile(path.join(ICONS_DIR, 'icon-192.png'));
  await sharp(buf).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(ICONS_DIR, 'icon-512.png'));
  await sharp(buf).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(ICONS_DIR, 'apple-touch-icon.png'));
  console.log('Generated PWA icons in assets/icons/: icon-192.png, icon-512.png, apple-touch-icon.png');
}

generate().catch((e) => {
  console.error(e);
  process.exit(1);
});
