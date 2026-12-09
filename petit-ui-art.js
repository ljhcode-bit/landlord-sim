// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — v46 STEP 2 & STEP 3: 모든 평면 아이콘을 실제 3D .glb 스튜디오 렌더링 아트워크(GLBIconStudio)로 연결 (닫기 인장·완료 스탬프 제외)
import { render3DUIIcon } from './petit-glb-icon-studio.js';

export { render3DUIIcon };

const SVG_ART_BODIES = {
  pearl_clam: `
    <defs>
      <linearGradient id="paClamTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFD6E0"/>
        <stop offset="55%" stop-color="#FF9EBB"/>
        <stop offset="100%" stop-color="#E87A96"/>
      </linearGradient>
      <linearGradient id="paClamBot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF5F7"/>
        <stop offset="100%" stop-color="#F7B2C4"/>
      </linearGradient>
      <radialGradient id="paPearl" cx="35%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="55%" stop-color="#FFF3D6"/>
        <stop offset="100%" stop-color="#90E0EF"/>
      </radialGradient>
    </defs>
    <path d="M8 25 C7 13, 18 6, 24 6 C30 6, 41 13, 40 25 C36 28, 12 28, 8 25 Z" fill="url(#paClamTop)" stroke="#7A4B3A" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M15 9 L18 23 M24 7 L24 24 M33 9 L30 23" stroke="#FFF0F5" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>
    <ellipse cx="24" cy="31" rx="15" ry="8.5" fill="url(#paClamBot)" stroke="#7A4B3A" stroke-width="2.2"/>
    <circle cx="24" cy="27" r="6.8" fill="url(#paPearl)" stroke="#7A4B3A" stroke-width="1.8"/>
    <circle cx="21.8" cy="24.8" r="2.1" fill="#FFFFFF"/>
  `,

  sprout_leaf: `
    <defs>
      <linearGradient id="paLeafA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#B7F498"/>
        <stop offset="100%" stop-color="#48B868"/>
      </linearGradient>
      <linearGradient id="paLeafB" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#98F5E1"/>
        <stop offset="100%" stop-color="#2FA88A"/>
      </linearGradient>
    </defs>
    <ellipse cx="24" cy="39" rx="10" ry="3.5" fill="#D8C3A5" opacity="0.7"/>
    <path d="M24 38 C24 29, 24 23, 24 18" stroke="#6B4C35" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M24 23 C13 23, 7 15, 11 9 C17 8, 24 14, 24 23 Z" fill="url(#paLeafA)" stroke="#5C4030" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M24 21 C34 21, 40 13, 36 8 C30 7, 24 13, 24 21 Z" fill="url(#paLeafB)" stroke="#5C4030" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="15" cy="13" r="1.8" fill="#FFFFFF" opacity="0.85"/>
  `,

  love_letter: `
    <defs>
      <linearGradient id="paEnv" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFDF7"/>
        <stop offset="100%" stop-color="#F6E4C8"/>
      </linearGradient>
    </defs>
    <rect x="6" y="11" width="36" height="26" rx="6" fill="url(#paEnv)" stroke="#7A563E" stroke-width="2.3"/>
    <path d="M8 13 L24 26 L40 13" fill="#FCECD4" stroke="#7A563E" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="24" cy="25.5" r="6" fill="#FF7B8B" stroke="#7A443B" stroke-width="1.9"/>
    <path d="M24 28.4 C21.2 26.4, 20.5 24.4, 21.8 23.3 C22.8 22.5, 24 23.4, 24 24.2 C24 23.4, 25.2 22.5, 26.2 23.3 C27.5 24.4, 26.8 26.4, 24 28.4 Z" fill="#FFF7F8"/>
  `,

  aqua_compass: `
    <defs>
      <linearGradient id="paCompGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFE89E"/>
        <stop offset="100%" stop-color="#E09F3E"/>
      </linearGradient>
      <radialGradient id="paCompDial" cx="45%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#E8FCFF"/>
        <stop offset="100%" stop-color="#7BDFF2"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="25" r="17" fill="url(#paCompGold)" stroke="#6E4B32" stroke-width="2.3"/>
    <circle cx="24" cy="25" r="12.5" fill="url(#paCompDial)" stroke="#8A6240" stroke-width="1.6"/>
    <polygon points="24,14 28,25 24,23 20,25" fill="#FF6B7A" stroke="#6E3B35" stroke-width="1.2" stroke-linejoin="round"/>
    <polygon points="24,36 28,25 24,27 20,25" fill="#FFFDF7" stroke="#6E4B32" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="24" cy="25" r="2.5" fill="#FFE07D" stroke="#6E4B32" stroke-width="1.3"/>
    <circle cx="24" cy="6.5" r="2.6" fill="none" stroke="#6E4B32" stroke-width="2"/>
  `,

  golden_starfish: `
    <defs>
      <linearGradient id="paStarG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF099"/>
        <stop offset="55%" stop-color="#FFC43D"/>
        <stop offset="100%" stop-color="#F08A24"/>
      </linearGradient>
    </defs>
    <path d="M24 5 C26.5 5, 28.5 14, 30.5 15.5 C32.5 17, 42 16.5, 42.5 19 C43 21.5, 35 26.5, 34.5 29 C34 31.5, 37.5 40.5, 35.5 42 C33.5 43.5, 26.5 37.5, 24 37.5 C21.5 37.5, 14.5 43.5, 12.5 42 C10.5 40.5, 14 31.5, 13.5 29 C13 26.5, 5 21.5, 5.5 19 C6 16.5, 15.5 17, 17.5 15.5 C19.5 14, 21.5 5, 24 5 Z" fill="url(#paStarG)" stroke="#754C29" stroke-width="2.3" stroke-linejoin="round"/>
    <circle cx="20.5" cy="23" r="1.7" fill="#5A3921"/>
    <circle cx="27.5" cy="23" r="1.7" fill="#5A3921"/>
    <path d="M21.5 27 C23 28.6, 25 28.6, 26.5 27" fill="none" stroke="#5A3921" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="17.8" cy="25.2" r="1.9" fill="#FF8FA3" opacity="0.75"/>
    <circle cx="30.2" cy="25.2" r="1.9" fill="#FF8FA3" opacity="0.75"/>
  `,

  popo_otter: `
    <defs>
      <linearGradient id="paOtterFur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D9A066"/>
        <stop offset="100%" stop-color="#A87042"/>
      </linearGradient>
    </defs>
    <circle cx="11" cy="14" r="5" fill="#B57B4C" stroke="#5E3D26" stroke-width="2.1"/>
    <circle cx="37" cy="14" r="5" fill="#B57B4C" stroke="#5E3D26" stroke-width="2.1"/>
    <ellipse cx="24" cy="25" rx="16.5" ry="15" fill="url(#paOtterFur)" stroke="#5E3D26" stroke-width="2.3"/>
    <ellipse cx="24" cy="28.5" rx="11" ry="8.5" fill="#FFF3DF"/>
    <circle cx="17.8" cy="22" r="2.2" fill="#3D2618"/>
    <circle cx="30.2" cy="22" r="2.2" fill="#3D2618"/>
    <circle cx="17.1" cy="21.2" r="0.8" fill="#FFFFFF"/>
    <circle cx="29.5" cy="21.2" r="0.8" fill="#FFFFFF"/>
    <ellipse cx="24" cy="26.2" rx="3.2" ry="2.3" fill="#5E3D26"/>
    <path d="M20.5 30 C22 31.8, 24 30.8, 24 29.2 C24 30.8, 26 31.8, 27.5 30" fill="none" stroke="#5E3D26" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="14.5" cy="26.8" r="2.4" fill="#FF9AA2" opacity="0.7"/>
    <circle cx="33.5" cy="26.8" r="2.4" fill="#FF9AA2" opacity="0.7"/>
  `,

  coco_angler: `
    <defs>
      <radialGradient id="paLantern" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFFDF0"/>
        <stop offset="55%" stop-color="#FFE66D"/>
        <stop offset="100%" stop-color="#48CAE4"/>
      </radialGradient>
    </defs>
    <path d="M24 14 C23 7, 33 5, 36 10" fill="none" stroke="#6E4B3A" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="37" cy="11.5" r="4.5" fill="url(#paLantern)" stroke="#6E4B3A" stroke-width="1.6"/>
    <ellipse cx="22.5" cy="27.5" rx="14.5" ry="12.5" fill="#7BDFF2" stroke="#5A4235" stroke-width="2.3"/>
    <ellipse cx="22.5" cy="31" rx="9.5" ry="6.5" fill="#E8FCFF"/>
    <circle cx="17.5" cy="25.5" r="2.3" fill="#3D2B24"/>
    <circle cx="27.5" cy="25.5" r="2.3" fill="#3D2B24"/>
    <circle cx="16.8" cy="24.7" r="0.9" fill="#FFFFFF"/>
    <circle cx="26.8" cy="24.7" r="0.9" fill="#FFFFFF"/>
    <circle cx="14.2" cy="29" r="2.1" fill="#FF9EBB" opacity="0.75"/>
    <circle cx="30.8" cy="29" r="2.1" fill="#FF9EBB" opacity="0.75"/>
  `,

  pearl_coin: `
    <defs>
      <linearGradient id="paCoinG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF3B0"/>
        <stop offset="50%" stop-color="#FFD15C"/>
        <stop offset="100%" stop-color="#E09124"/>
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="17.5" fill="url(#paCoinG)" stroke="#754C24" stroke-width="2.4"/>
    <circle cx="24" cy="24" r="12.8" fill="none" stroke="#FFF8D6" stroke-width="1.8" opacity="0.85"/>
    <path d="M24 14 L26.6 21.2 L34 24 L26.6 26.8 L24 34 L21.4 26.8 L14 24 L21.4 21.2 Z" fill="#FFFDF5" stroke="#9C631E" stroke-width="1.5" stroke-linejoin="round"/>
  `,

  coral_tree: `
    <defs>
      <linearGradient id="paCoralG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFB5C5"/>
        <stop offset="55%" stop-color="#FF7B9C"/>
        <stop offset="100%" stop-color="#56CFE1"/>
      </linearGradient>
    </defs>
    <ellipse cx="24" cy="40" rx="12" ry="3.8" fill="#E6D3B8" stroke="#7A5A40" stroke-width="1.8"/>
    <path d="M24 39 L24 21 M24 30 C16 28, 12 22, 13 15 M24 27 C32 25, 36 20, 35 13 M24 22 C19 17, 19 11, 24 8 C29 11, 29 17, 24 22" fill="none" stroke="url(#paCoralG)" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 39 L24 21 M24 30 C16 28, 12 22, 13 15 M24 27 C32 25, 36 20, 35 13" fill="none" stroke="#7A443B" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>
    <circle cx="13" cy="13" r="3" fill="#FFF3B0"/>
    <circle cx="35" cy="11.5" r="3" fill="#98F5E1"/>
    <circle cx="24" cy="8.5" r="3.4" fill="#FFE5EC"/>
  `,

  life_water: `
    <defs>
      <linearGradient id="paWaterFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#90F1EF"/>
        <stop offset="100%" stop-color="#2BB5D6"/>
      </linearGradient>
    </defs>
    <rect x="19" y="6" width="10" height="5" rx="2" fill="#D49B6A" stroke="#6E4932" stroke-width="2"/>
    <path d="M18 11 L30 11 L31 16 C36 19, 38 25, 37 32 C36 38, 31 42, 24 42 C17 42, 12 38, 11 32 C10 25, 12 19, 17 16 Z" fill="#EBFBFF" stroke="#6E4B3A" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M13 27 C17 25, 22 29, 27 27 C31 25.5, 34 27, 35 29 C35 36, 30.5 40, 24 40 C17.5 40, 13 36, 13 27 Z" fill="url(#paWaterFill)"/>
    <circle cx="18" cy="22" r="2.3" fill="#FFFFFF"/>
    <circle cx="28" cy="33" r="1.8" fill="#FFFFFF" opacity="0.85"/>
  `,

  coral_seed: `
    <defs>
      <radialGradient id="paSeedG" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#FFFDF7"/>
        <stop offset="50%" stop-color="#FFD6E0"/>
        <stop offset="100%" stop-color="#64DFDF"/>
      </radialGradient>
    </defs>
    <ellipse cx="24" cy="39" rx="12" ry="4" fill="#E5D1B5"/>
    <path d="M24 12 C32 18, 35 27, 32 34 C29.5 39, 18.5 39, 16 34 C13 27, 16 18, 24 12 Z" fill="url(#paSeedG)" stroke="#6E4B3A" stroke-width="2.3"/>
    <path d="M24 12 C21 7, 15 7, 15 11 C18 13, 22 13, 24 12 Z" fill="#7AE582" stroke="#5C4030" stroke-width="1.8"/>
    <path d="M24 12 C27 6, 33 7, 33 11 C30 13, 26 13, 24 12 Z" fill="#52B788" stroke="#5C4030" stroke-width="1.8"/>
    <circle cx="20.5" cy="24.5" r="2.4" fill="#FFFFFF"/>
  `,

  shell_can: `
    <defs>
      <linearGradient id="paCanG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#B8F2E6"/>
        <stop offset="100%" stop-color="#48CAE4"/>
      </linearGradient>
    </defs>
    <path d="M29 17 C36 14, 41 19, 38 27 C36 32, 31 34, 28 33" fill="none" stroke="#7A543E" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M16 25 L8 17" stroke="#48CAE4" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="7.5" cy="16.5" rx="3" ry="2.2" fill="#FFE07D" stroke="#6E4B3A" stroke-width="1.8"/>
    <rect x="14" y="17" width="18" height="19" rx="7" fill="url(#paCanG)" stroke="#6E4B3A" stroke-width="2.3"/>
    <circle cx="23" cy="27" r="4.5" fill="#FFE5EC" stroke="#7A543E" stroke-width="1.6"/>
  `,

  coral_axe: `
    <path d="M13 38 L32 13" stroke="#9C6B46" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M25 11 C32 9, 39 14, 38 22 C33 23, 28 20, 24 16 Z" fill="#FF8FA3" stroke="#6E4438" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="32" cy="16.5" r="2" fill="#FFF5F7"/>
  `,

  clam_shovel: `
    <path d="M13 37 L29 21" stroke="#9C6B46" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M26 23 C25 14, 33 9, 38 12 C41 17, 36 25, 26 23 Z" fill="#72EFDD" stroke="#6E4B3A" stroke-width="2.2" stroke-linejoin="round"/>
  `,

  kelp_seed_bag: `
    <path d="M18 13 L30 13 L28 9 L20 9 Z" fill="#E8C598" stroke="#6E4B3A" stroke-width="2"/>
    <rect x="13" y="14" width="22" height="25" rx="9" fill="#F5DEC0" stroke="#6E4B3A" stroke-width="2.3"/>
    <path d="M17 15 L31 15" stroke="#FF8FA3" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="24" cy="27" r="5.5" fill="#80ED99" stroke="#5C4030" stroke-width="1.7"/>
  `,

  coral_rod: `
    <path d="M11 39 C17 26, 25 14, 36 9" fill="none" stroke="#8F5E3C" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M36 9 L36 25" stroke="#7BDFF2" stroke-width="1.8" stroke-dasharray="2 2"/>
    <circle cx="36" cy="28" r="3.6" fill="#FF7B8B" stroke="#6E4438" stroke-width="1.7"/>
  `,

  deco_hammer: `
    <path d="M14 38 L29 20" stroke="#9C6B46" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="20" y="10" width="18" height="11" rx="4" transform="rotate(36 29 15.5)" fill="#FFD15C" stroke="#6E4B32" stroke-width="2.2"/>
  `,

  pearl_pickaxe: `
    <path d="M13 38 L31 16" stroke="#9C6B46" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M19 11 C27 9, 36 14, 39 23 C33 19, 26 16, 19 16 Z" fill="#90E0EF" stroke="#5E4534" stroke-width="2.2" stroke-linejoin="round"/>
  `,

  hand_palm: `
    <path d="M16 26 L16 15 A2.5 2.5 0 0 1 21 15 L21 23 L21 12 A2.5 2.5 0 0 1 26 12 L26 23 L26 14 A2.5 2.5 0 0 1 31 14 L31 25 L33 21 A2.4 2.4 0 0 1 37 23 L34 33 C32.5 37.5, 28.5 40, 23.5 40 C18 40, 14 36, 14 30 L14 21 A2.2 2.2 0 0 1 16 21 Z" fill="#FFE3C8" stroke="#7A523A" stroke-width="2.2" stroke-linejoin="round"/>
  `,

  coral_plank: `
    <rect x="8" y="16" width="32" height="16" rx="4.5" fill="#E6B382" stroke="#6E4830" stroke-width="2.3"/>
    <path d="M13 21 H28 M17 27 H34" stroke="#B87E4E" stroke-width="2" stroke-linecap="round"/>
    <circle cx="13.5" cy="26.5" r="1.7" fill="#8C5934"/>
  `,

  flower_potion: `
    <rect x="20" y="7" width="8" height="5" rx="2" fill="#C98E5B" stroke="#6E4830" stroke-width="1.9"/>
    <circle cx="24" cy="27" r="13" fill="#FFF0F5" stroke="#6E4830" stroke-width="2.3"/>
    <path d="M13 28 C18 26, 29 30, 35 27 C34.5 34.5, 29.8 38.5, 24 38.5 C18.2 38.5, 13.5 34.5, 13 28 Z" fill="#80ED99"/>
    <circle cx="24" cy="25" r="4" fill="#FF8FA3"/>
    <circle cx="24" cy="25" r="1.6" fill="#FFF3B0"/>
  `,

  golden_kelp: `
    <path d="M17 39 C14 30, 20 22, 16 12 C21 15, 23 24, 21 39 Z" fill="#7AE582" stroke="#55402E" stroke-width="2" stroke-linejoin="round"/>
    <path d="M25 39 C23 28, 30 19, 26 9 C32 14, 34 24, 29 39 Z" fill="#FFD15C" stroke="#6E4B32" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="21" cy="18" r="2.5" fill="#FFFDF5" stroke="#7A5A3E" stroke-width="1.4"/>
    <circle cx="29" cy="23" r="2.5" fill="#FFFDF5" stroke="#7A5A3E" stroke-width="1.4"/>
  `,

  sea_fish: `
    <path d="M35 24 L43 17 L42 31 Z" fill="#FFB703" stroke="#6E4830" stroke-width="2.1" stroke-linejoin="round"/>
    <ellipse cx="22.5" cy="24" rx="14" ry="10.5" fill="#56CFE1" stroke="#5E4232" stroke-width="2.3"/>
    <path d="M21 14 C24 20, 24 28, 21 34" fill="none" stroke="#FFF3B0" stroke-width="3" stroke-linecap="round"/>
    <circle cx="15.5" cy="22" r="2.2" fill="#3D281E"/>
    <circle cx="14.9" cy="21.3" r="0.8" fill="#FFFFFF"/>
    <circle cx="13.5" cy="26" r="1.8" fill="#FF8FA3" opacity="0.8"/>
  `,

  oxygen_mask: `
    <defs>
      <linearGradient id="paGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#E0FBFC"/>
        <stop offset="100%" stop-color="#48CAE4"/>
      </linearGradient>
    </defs>
    <path d="M37 30 C41 30, 42 22, 42 12" fill="none" stroke="#FFB703" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="7" y="15" width="30" height="17" rx="8.5" fill="#FFD166" stroke="#6E4932" stroke-width="2.3"/>
    <rect x="10.5" y="18" width="10.5" height="11" rx="4.5" fill="url(#paGlass)" stroke="#6E4932" stroke-width="1.7"/>
    <rect x="23" y="18" width="10.5" height="11" rx="4.5" fill="url(#paGlass)" stroke="#6E4932" stroke-width="1.7"/>
    <circle cx="22" cy="35" r="4" fill="#FF8FA3" stroke="#6E4932" stroke-width="1.9"/>
    <circle cx="14" cy="21.5" r="1.6" fill="#FFFFFF"/>
    <circle cx="26.5" cy="21.5" r="1.6" fill="#FFFFFF"/>
  `,

  sun_amber: `
    <defs>
      <linearGradient id="paAmber" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF3B0"/>
        <stop offset="50%" stop-color="#FFB703"/>
        <stop offset="100%" stop-color="#E85D04"/>
      </linearGradient>
    </defs>
    <polygon points="24,6 37,16 33,38 15,38 11,16" fill="url(#paAmber)" stroke="#6E4228" stroke-width="2.3" stroke-linejoin="round"/>
    <polygon points="24,9 32,17 24,25 16,17" fill="#FFFDF0" opacity="0.55"/>
  `,

  abyss_pearl: `
    <defs>
      <radialGradient id="paAbyssP" cx="35%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#F3E8FF"/>
        <stop offset="48%" stop-color="#9D4EDD"/>
        <stop offset="100%" stop-color="#3C096C"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="15" fill="url(#paAbyssP)" stroke="#5A3938" stroke-width="2.3"/>
    <circle cx="19" cy="18.5" r="3.4" fill="#FFFFFF" opacity="0.88"/>
    <circle cx="29" cy="29" r="1.8" fill="#80FFDB" opacity="0.85"/>
  `,

  alchemy_pot: `
    <path d="M19 8 H29 M21 8 V15 L11 31 C9 35, 12 40, 17 40 H31 C36 40, 39 35, 37 31 L27 15 V8" fill="#E8FCFF" stroke="#6E4932" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M13 31 C18 29, 28 33, 35 30 L36 33 C37 36, 34 38.5, 30.5 38.5 H17.5 C14 38.5, 11.5 36, 12.5 33 Z" fill="#C77DFF"/>
    <circle cx="21" cy="34" r="2" fill="#FFF3B0"/>
    <circle cx="27" cy="27" r="1.8" fill="#72EFDD"/>
  `,

  music_note: `
    <path d="M19 33 V13 L35 10 V30" fill="none" stroke="#6E4932" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M19 18 L35 15" stroke="#FF8FA3" stroke-width="3.5"/>
    <ellipse cx="15.5" cy="34" rx="5" ry="3.8" fill="#56CFE1" stroke="#6E4932" stroke-width="2"/>
    <ellipse cx="31.5" cy="31" rx="5" ry="3.8" fill="#FFD166" stroke="#6E4932" stroke-width="2"/>
  `,

  music_mute: `
    <path d="M19 33 V13 L35 10 V30" fill="none" stroke="#9C8978" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="15.5" cy="34" rx="4.6" ry="3.5" fill="#CFC4B6" stroke="#7A6858" stroke-width="2"/>
    <ellipse cx="31.5" cy="31" rx="4.6" ry="3.5" fill="#CFC4B6" stroke="#7A6858" stroke-width="2"/>
    <path d="M10 10 L38 38" stroke="#E05A68" stroke-width="3.2" stroke-linecap="round"/>
  `,

  island_globe: `
    <ellipse cx="24" cy="34" rx="17" ry="6.5" fill="#7BDFF2" stroke="#6E4B3A" stroke-width="2"/>
    <path d="M12 33 C14 24, 34 24, 36 33 Z" fill="#FFE3A8" stroke="#6E4B3A" stroke-width="2.1"/>
    <path d="M24 25 C24 19, 25 15, 27 12" fill="none" stroke="#8C5A3C" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M27 12 C20 11, 17 15, 19 17 M27 12 C33 10, 37 14, 34 17 M27 12 C25 7, 30 6, 32 9" fill="#65C466" stroke="#5A402E" stroke-width="1.8" stroke-linecap="round"/>
  `,

  book_pedia: `
    <rect x="10" y="8" width="28" height="32" rx="5" fill="#FFD166" stroke="#6E4932" stroke-width="2.3"/>
    <rect x="14" y="8" width="24" height="32" rx="4" fill="#FFFDF6" stroke="#6E4932" stroke-width="2.1"/>
    <circle cx="26" cy="22" r="5.5" fill="#FF9EBB" stroke="#6E4932" stroke-width="1.7"/>
    <path d="M20 32 H32" stroke="#B89F84" stroke-width="2.2" stroke-linecap="round"/>
  `,

  backpack: `
    <path d="M18 13 C18 8, 30 8, 30 13" fill="none" stroke="#7A4E34" stroke-width="2.8" stroke-linecap="round"/>
    <rect x="11" y="13" width="26" height="27" rx="9" fill="#FF9F8E" stroke="#6E4432" stroke-width="2.3"/>
    <path d="M12 23 C18 27, 30 27, 36 23 L36 18 C36 14, 12 14, 12 18 Z" fill="#FFD6BA" stroke="#6E4432" stroke-width="2.1"/>
    <circle cx="24" cy="25" r="3.2" fill="#FFE07D" stroke="#6E4432" stroke-width="1.8"/>
  `,

  wood_gear: `
    <circle cx="24" cy="24" r="14.5" fill="#E6B98A" stroke="#6E4932" stroke-width="2.4" stroke-dasharray="6 3.6"/>
    <circle cx="24" cy="24" r="11" fill="#F5D7B2" stroke="#6E4932" stroke-width="2"/>
    <circle cx="24" cy="24" r="4.5" fill="#FFFDF6" stroke="#6E4932" stroke-width="2"/>
  `,

  camera_snap: `
    <rect x="7" y="14" width="34" height="24" rx="7" fill="#90E0EF" stroke="#6E4B3A" stroke-width="2.3"/>
    <path d="M16 14 L19 10 H29 L32 14 Z" fill="#FFD166" stroke="#6E4B3A" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="24" cy="26" r="7.5" fill="#FFFDF7" stroke="#6E4B3A" stroke-width="2.1"/>
    <circle cx="24" cy="26" r="4.2" fill="#48CAE4"/>
    <circle cx="34.5" cy="19.5" r="2" fill="#FF8FA3"/>
  `,

  wardrobe_dress: `
    <path d="M18 12 L24 9 L30 12 L35 18 L30 21 L28 18 L32 37 H16 L20 18 L18 21 L13 18 Z" fill="#80ED99" stroke="#5E4332" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M20 13 L24 19 L28 13" fill="#FFFDF6" stroke="#5E4332" stroke-width="1.7"/>
  `,

  wood_close_btn: `
    <defs>
      <radialGradient id="paBtnWood" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#FFB3BA"/>
        <stop offset="60%" stop-color="#E87A84"/>
        <stop offset="100%" stop-color="#B8525C"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="19" fill="url(#paBtnWood)" stroke="#6B3E38" stroke-width="2.6"/>
    <circle cx="24" cy="24" r="14.5" fill="none" stroke="#FFDDE1" stroke-width="1.6" stroke-dasharray="3.5 3"/>
    <path d="M17.5 17.5 L30.5 30.5 M30.5 17.5 L17.5 30.5" stroke="#FFFDF8" stroke-width="3.6" stroke-linecap="round"/>
  `,

  red_starfish_stamp: `
    <g transform="rotate(-14 40 40)">
      <circle cx="40" cy="40" r="33" fill="rgba(255, 246, 242, 0.86)" stroke="#E05360" stroke-width="3.2"/>
      <circle cx="40" cy="40" r="27.5" fill="none" stroke="#E05360" stroke-width="1.6" stroke-dasharray="4 3"/>
      <path d="M40 16 L44.2 27.5 L56.5 28 L47 35.5 L50.2 47.5 L40 40.5 L29.8 47.5 L33 35.5 L23.5 28 L35.8 27.5 Z" fill="#FF6B7A" opacity="0.28"/>
      <text x="40" y="45" text-anchor="middle" font-family="'Cafe24Ssurround','Jua',sans-serif" font-size="16" font-weight="900" fill="#D93B4E">완료!</text>
    </g>
  `
};

export function uiArtIcon(name, size = 20, extraClass = '') {
  if (name === 'wood_close_btn' || name === 'red_starfish_stamp') {
    const body = SVG_ART_BODIES[name];
    const vb = name === 'red_starfish_stamp' ? '0 0 80 80' : '0 0 48 48';
    return `<svg class="pp-svg-art ${extraClass}" width="${size}" height="${size}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
  }
  return render3DUIIcon(name, size, extraClass);
}

export function renderClamStampSlotSvg(isLit = false, size = 40) {
  if (!isLit) {
    return `
      <svg class="pp-svg-art pp-clam-slot off" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="#F3EADF" stroke="#D3C1AC" stroke-width="2" stroke-dasharray="3.5 2.5"/>
        <path d="M11 26 C10 16, 18 11, 24 11 C30 11, 38 16, 37 26 C33 29, 15 29, 11 26 Z" fill="#E4D6C5" stroke="#BBA792" stroke-width="1.8"/>
        <ellipse cx="24" cy="31" rx="12" ry="6" fill="#EAE0D2" stroke="#BBA792" stroke-width="1.8"/>
        <circle cx="24" cy="28" r="4.6" fill="#F8F3EC" stroke="#C5B29E" stroke-width="1.4"/>
      </svg>
    `;
  }
  return `
    <svg class="pp-svg-art pp-clam-slot lit" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#FFF7DC" stroke="#F0A830" stroke-width="2.4"/>
      <path d="M10 26 C9 15, 18 9, 24 9 C30 9, 39 15, 38 26 C34 29, 14 29, 10 26 Z" fill="#FF9EBB" stroke="#7A4B3A" stroke-width="2"/>
      <path d="M17 12 L19 24 M24 10 L24 25 M31 12 L29 24" stroke="#FFF3F7" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="24" cy="31.5" rx="13" ry="6.8" fill="#FFD6E0" stroke="#7A4B3A" stroke-width="2"/>
      <circle cx="24" cy="27.5" r="5.8" fill="#FFFDF5" stroke="#D98A2B" stroke-width="1.8"/>
      <circle cx="22.2" cy="25.8" r="2" fill="#90F1EF"/>
      <path d="M24 3 L25.2 6.5 L28.5 7.5 L25.2 8.5 L24 12 L22.8 8.5 L19.5 7.5 L22.8 6.5 Z" fill="#FFB703"/>
    </svg>
  `;
}

export function getToolArtName(toolId) {
  const map = {
    hand: 'hand_palm',
    watering: 'shell_can',
    axe: 'coral_axe',
    shovel: 'clam_shovel',
    seed_bag: 'kelp_seed_bag',
    rod: 'coral_rod',
    hammer: 'deco_hammer',
    pickaxe: 'pearl_pickaxe'
  };
  return map[toolId] || 'pearl_clam';
}


// ==================== v65 STEP 4: 고퀄리티 커스텀 듀얼톤 그라데이션 SVG UI 심볼 세트 (생짜 이모지 퇴출!) ====================
export const UI_ICON_SVGS = {
  coin: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqCoinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE885"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs><circle cx="16" cy="16" r="13" fill="url(#aqCoinG)" stroke="#8A4B08" stroke-width="2.2"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#FFF7D6" stroke-width="1.6"/><circle cx="12" cy="11" r="2.4" fill="#FFFFFF" opacity="0.8"/></svg>`,
  energy: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqEnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#72EFDD"/><stop offset="100%" stop-color="#16B897"/></linearGradient></defs><path d="M18 3 L7 18 H15 L13 29 L25 14 H17 Z" fill="url(#aqEnG)" stroke="#0B4F43" stroke-width="2" stroke-linejoin="round"/></svg>`,
  charm_star: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqStG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE66D"/><stop offset="100%" stop-color="#FF7E7E"/></linearGradient></defs><path d="M16 3 L19.8 11.2 L28.8 12.2 L22.1 18.3 L23.9 27.2 L16 22.7 L8.1 27.2 L9.9 18.3 L3.2 12.2 L12.2 11.2 Z" fill="url(#aqStG)" stroke="#8C3B2B" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  bag: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqBagG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFD86B"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><rect x="6" y="10" width="20" height="17" rx="5" fill="url(#aqBagG)" stroke="#6B3A0E" stroke-width="2"/><path d="M11 10 V7 C11 5, 21 5, 21 7 V10" fill="none" stroke="#6B3A0E" stroke-width="2.4" stroke-linecap="round"/><rect x="13" y="15" width="6" height="4" rx="1.5" fill="#FFFDF8"/></svg>`,
  hammer: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqHamG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3CF0C5"/><stop offset="100%" stop-color="#0E9F82"/></linearGradient></defs><rect x="14" y="12" width="4.5" height="16" rx="2" fill="#D4A373" stroke="#6B3A1E" stroke-width="1.6"/><rect x="6" y="5" width="20" height="9" rx="3.5" fill="url(#aqHamG)" stroke="#0B4F43" stroke-width="2"/></svg>`,
  phone: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqPhG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#90E0EF"/><stop offset="100%" stop-color="#0077B6"/></linearGradient></defs><rect x="8" y="3" width="16" height="26" rx="4.5" fill="url(#aqPhG)" stroke="#0B3B59" stroke-width="2"/><rect x="11" y="7" width="10" height="16" rx="2" fill="#FFFDF8" opacity="0.9"/><circle cx="16" cy="25.5" r="1.4" fill="#FFE66D"/></svg>`,
  harpoon: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><linearGradient id="aqHpG" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#FFD86B"/><stop offset="100%" stop-color="#3CF0C5"/></linearGradient></defs><path d="M5 27 L24 8 M24 8 L16 8 M24 8 L24 16" fill="none" stroke="url(#aqHpG)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  oxygen: `<svg class="aq-svg-ico" viewBox="0 0 32 32" width="22" height="22"><defs><radialGradient id="aqO2G" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="55%" stop-color="#72EFDD"/><stop offset="100%" stop-color="#0096C7"/></radialGradient></defs><circle cx="16" cy="16" r="12" fill="url(#aqO2G)" stroke="#0B4F6C" stroke-width="2"/><circle cx="12" cy="11.5" r="3" fill="#FFFFFF" opacity="0.85"/></svg>`,
  close: `<svg class="aq-svg-ico" viewBox="0 0 24 24" width="18" height="18"><path d="M6 6 L18 18 M18 6 L6 18" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/></svg>`,
  skip: `<svg class="aq-svg-ico" viewBox="0 0 24 24" width="18" height="18"><path d="M4 5 L13 12 L4 19 Z M13 5 L20 12 L13 19 Z M20 5 V19" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  rotate: `<svg class="aq-svg-ico" viewBox="0 0 24 24" width="18" height="18"><path d="M19 12 A7 7 0 1 1 16.5 6.6 M19 4 V9 H14" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  lock: `<svg class="aq-svg-ico" viewBox="0 0 24 24" width="18" height="18"><rect x="5" y="11" width="14" height="10" rx="3" fill="#FFD86B" stroke="#7A4B08" stroke-width="1.8"/><path d="M8 11 V8 A4 4 0 0 1 16 8 V11" fill="none" stroke="#FFFDF8" stroke-width="2.2" stroke-linecap="round"/></svg>`
};

export function renderUIModSvg(key, size = 20) {
  const raw = UI_ICON_SVGS[key] || UI_ICON_SVGS.coin;
  return raw.replace(/width="\d+"/, `width="${size}"`).replace(/height="\d+"/, `height="${size}"`);
}
