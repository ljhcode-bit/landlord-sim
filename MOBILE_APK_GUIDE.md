# 아쿠아리아 (AQUARIA) — 모바일 풀스크린 PWA 설치 & 안드로이드 `.APK` 패키징 가이드

## 1. 1초 만에 스마트폰 풀스크린 앱으로 설치하기 (PWA)
1. **같은 와이파이(공유기) 접속 시**:
   - PC에서 `npm start` (`node scripts/mobile_server.js`) 실행 후 휴대폰 카메라로 터미널 또는 인게임 **`[모바일QR]`** 창의 QR코드를 스캔합니다.
2. **외부 네트워크(LTE/5G) 접속 시**:
   - 휴대폰 크롬(Android) 또는 사파리(iOS)에서 `https://ljhcode-bit.github.io/landlord-sim/` 에 접속합니다.
3. **주소창 없는 정식 풀스크린 앱 설치**:
   - **안드로이드 (Chrome)**: 우상단 메뉴(`⋮`) ➔ **`홈 화면에 추가`** 또는 **`앱 설치`** 선택
   - **아이폰 (Safari)**: 하단 공유 버튼(`□↑`) ➔ **`홈 화면에 추가`** 선택
   - 홈 화면에 생성된 **『아쿠아리아』** 아이콘을 터치하면 주소창 없이 **가로 풀스크린(`display: fullscreen`, `orientation: landscape`)** 네이티브 게임 모드로 즉시 실행됩니다!

---

## 2. 안드로이드 네이티브 `.APK` 빌드 방법 (Capacitor)
프로젝트 루트에 `capacitor.config.json` (`appId: "com.starseed.aquaria"`, `appName: "Aquaria"`) 및 `package.json` 빌드 스크립트가 구성되어 있습니다.

1. Android Studio(JDK 17+ & Android SDK)가 설치된 환경에서 아래 명령을 순서대로 실행합니다:
   ```bash
   npm install
   npm run cap:add:android
   npm run cap:sync
   ```
2. `android/app/src/main/AndroidManifest.xml`의 `<activity>` 태그에 가로 고정 속성을 확인/추가합니다:
   ```xml
   android:screenOrientation="sensorLandscape"
   ```
3. 디버그 `.apk` 즉시 추출:
   ```bash
   npm run build:apk:debug
   ```
   생성 위치: `android/app/build/outputs/apk/debug/app-debug.apk`
