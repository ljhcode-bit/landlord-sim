# AQUARIA (아쿠아리아) — 7대 마이크로 디테일 자동 QA 감사 리포트 (`Zero Defects`)

> **감사 도구:** `scripts/deep_qa_audit.js` + `scripts/simulate_playthrough.js` + `node --check`  
> **최종 결과:** **18 / 18 PASS (`FAIL: 0`)** · **153 / 153 `.glb` 바이너리 JSON & 바운딩 박스 검증 통과** · **30일+ 완주 데드락 `0건`**

---

## 1. 감사 중 선제 발굴 및 즉시 수리한 결함 목록

| 영역 | 발굴된 결함 | 원인 & 수리 내용 | 검증 결과 |
| :--- | :--- | :--- | :---: |
| **P1. 3D 에셋 무결성** | `story_saga` 8종 및 `ui_polish` 6종 `.glb` (총 14종) 내장 JSON 청크 파싱 오류 (`"roughnessFactor":F3}`) | C# `string.Format`에서 `{6:F3}}}` 인접 중괄호 이스케이프 충돌로 잘못된 JSON이 출력되던 치명적 버그를 `ToString("F3", ic)` 분리 포맷으로 수리 후 14종 `.glb` 전부 재생성. | **PASS (153/153)** |
| **P2. 1인칭 시야 가림** | 1인칭 단독 대화 시 나무·등불·벽이 카메라와 화자 NPC 사이에 끼어들 여지 | `petit-saga-story-engine.js`에 `THREE.Raycaster` 기반 `resolveUnoccludedSoloCameraPos()` 추가 — 직선 시야에 장애물 감지 시 열린 각도(`±35°~180°`)로 카메라와 NPC를 자동 정렬. | **PASS** |
| **P3. 창 닫기 일관성** | PC `ESC` 키로 열린 팝업 일괄 닫기 누락 | `petit-main.js` 전역 `keydown` 리스너 최상단에 `Escape` → `closeAllExclusiveDrawers()` 연결(우상단 `[✕]`, 바깥 배경 탭, `ESC` 3종 닫기 통일). | **PASS** |
| **P4. 광클 연타 방어** | 에피소드 완료 / 대장간 세공 버튼 `0.05초` 광클 시 이중 차감·중복 지급 위험 | `petit-saga-story-engine.js`에 `episodeCompletingLock`(500ms) 및 `petit-hyper-addiction-engine.js`에 `forgeStrikeCooldownUntil`(350ms) 재진입 락 적용. | **PASS** |
| **P4. 대사 타이프라이터** | 대사 출력 중 빠른 탭 시 문장을 건너뛸 수 있는 UX 불편 | `petit-saga-story-engine.js`에 2-탭 타이프라이터(`typewriterFullText`, `finishTypewriterNow`) 구현 — 첫 탭에서 대사 즉시 완성, 두 번째 탭에서 다음 대사 전환. | **PASS** |

---

## 2. 7대 감사 항목 최종 통과 현황 (`18 / 18 PASS`)

1. **📐 3D 공간 · 바운딩 박스 · 충돌 물리 (3/3 PASS)**
   - 153개 `.glb` 스펙 전수 바이너리 `glTF 2.0` 헤더 + 내장 JSON 청크 + `VEC3` 바운딩 박스 검증 통과
   - `normalizeObjectToGoldenRatio` 기반 `anchorBottom` 지면(`y = 0`) 밀착 확인
   - 8대 주요 랜드마크(세계수·금고·아틀란티스 석문·정류장·서/동/남 서브돔 문·심해 에어록) 상호 최소 간격 `≥ 1.8m` 확보
2. **🎥 카메라 시야 가림 & 1인칭 전환 복구 (2/2 PASS)**
   - `Raycaster` 직선 시야 장애물 회피 로직 + 4대 컷신 종료 경로 `try-finally` 가시성/HUD 복구 가드 검증
3. **📱 해상도별 UI · z-index · 텍스트 · 창 닫기 (3/3 PASS)**
   - `#global-cutscene-skip-btn`(`z-index: 2147483000`) 및 모바일 가로(`max-height: 430px`) 반응형 룰 검증
   - `ESC` / 바깥 탭 / 닫기 버튼 3종 닫기 일관성 및 깨진 문자열(`0건`) 검증
4. **⚡ 가혹 조건 & 연타 스트레스 (3/3 PASS)**
   - 에피소드·계약·대장간 재진입 락, 심해 차징 중 산소 `0%`/탈출 시 즉시 해제, 2-탭 타이프라이터 검증
5. **💾 세이브/로드 왕복 & 손상 복구 (2/2 PASS)**
   - 중후반 세이브(코인·가구 20개·`+7강`·2호 스파 돔·패시브 배수 `×2.7`) 직렬화 왕복 100% 일치
   - `NaN`/문자열 오염/구버전 빈 세이브 입력 시 크래시 `0건` 안전 복구 확인
6. **🔊 타격감 & 메모리/타이머 누수 (2/2 PASS)**
   - `:active` 눌림 피드백, 전 엔진 `disposeObject3DTree()` 정리, 단일 `requestAnimationFrame` 루프 및 `cancelAnimationFrame` 가드 검증
7. **🎨 플레이스홀더 0건 & 3D 아이콘 키 전수 일치 (3/3 PASS)**
   - 25개 루트 JS 모듈 `TODO`/`FIXME`/`HACK` `0건`, 모든 `render3DUIIcon()` 키 100% 등록 일치, `node --check` 100% 통과

---

## 3. 재검증 명령어
```powershell
node scripts/deep_qa_audit.js
node scripts/simulate_playthrough.js --label=VERIFY
```
