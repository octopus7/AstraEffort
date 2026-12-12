# 해질녘의 승강장 · 夕凪町

[Subway.html](Subway.html)을 WebGL 2가 켜진 브라우저에서 열면 바로 산책할 수 있습니다. 이 파일에는 Three.js와 화면에 쓰는 모든 재질이 들어 있습니다. 네트워크나 별도 서버 없이 실행할 수 있습니다.

![승강장 중앙에서 찍은 웹 렌더링 화면](Screenshots/overview.png)

[1번 선로](Screenshots/track-1.png) · [2번 선로](Screenshots/track-2.png) · [계단](Screenshots/stairs.png) · [아래층](Screenshots/hall.png) · [모바일 세로 화면](Screenshots/mobile.png)

## 조작

| 동작 | 데스크톱 | 터치 |
|---|---|---|
| 걷기 | W A S D, Shift로 빠르게 | 왼쪽 패드 |
| 둘러보기 | 드래그 또는 방향키 | 화면 드래그 |
| 확대와 축소 | 휠 또는 +와 − | 두 손가락 |
| 장면 이동 | 숫자 1부터 5까지 | 오른쪽 아래 시점 버튼 |
| 처음 위치 | R 또는 1 | 시점 선택에서 승강장 중앙 |
| 환경음 | M | 스피커 버튼 |
| 전체 화면 | F | 지원 기기의 전체 화면 버튼 |
| 화면 정리 | H로 버튼을 감추고 Esc로 복귀 | 대기하면 버튼이 흐려짐 |

선로 가까이에서 상가를 보려면 시점 2 또는 3을 선택하세요. 두 계단을 따라 내려가면 아래층에서 반대편 계단으로 돌아올 수 있습니다. 선로, 개찰구 밖, 주변 상가 안으로는 이동할 수 없습니다.

## Cloudflare

배포 대상은 [dist](dist/)의 정적 파일 5개입니다. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) 대시보드에는 `Subway_Cloudflare.zip` 또는 `dist` 폴더를 올릴 수 있습니다. 압축파일 최상단에 `index.html`이 있습니다. Git 연동 시 프로젝트 루트는 `Astra63/Subway`, 빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`입니다. [Workers Static Assets](https://developers.cloudflare.com/workers/platform/limits/#static-assets)에서도 정적 파일 디렉터리로 `dist`를 지정하면 됩니다.

빌드가 개별 파일을 검사하고 [Pages 파일당 제한인 25 MiB](https://developers.cloudflare.com/pages/platform/limits/#file-size)를 넘으면 실패합니다. 원본 그림과 작업용 파일은 배포에 포함되지 않습니다.

## 소스와 확인 방법

Node.js 22와 Chrome이 있는 환경에서 이 디렉터리를 작업 경로로 사용합니다.

```powershell
npm ci
npm run build
npm test
npm start
```

`npm start`는 [로컬 미리보기](http://127.0.0.1:4173/) 서버를 시작합니다. `npm run build`는 `dist`와 독립 실행 파일 `Subway.html`을 갱신합니다. 변경한 뒤 ZIP을 갱신하려면 PowerShell에서 `Compress-Archive -Path .\dist\* -DestinationPath .\Subway_Cloudflare.zip -Force`를 실행합니다.

- [작업 기준 이미지](Reference/Station_Panorama_NanoBanana3.png)는 사용자가 Nano Banana 3로 생성해 제공한 1408×704 PNG입니다. 원본 바이트 그대로 보관했습니다. SHA-256은 `e946044b89b25492c63c5eff3e0447cd32734ce29c98dc4a0db52a5524cf4a1a`입니다.
- 원근에 맞춰 양쪽 선로를 직선으로 배치했습니다. 중앙에 서면 승강장 끝이 가까운 레일을 가립니다. 가상 역명, 전광판 시각과 노선도, 사진에 보이지 않는 대합실은 장면에 맞춰 구성했습니다. 실시간 열차 정보나 운행 시뮬레이션은 없습니다.
- [재질 원본](SourceArt/)과 [제작 프롬프트](SourceArt/Prompts.md)는 내장 이미지 생성 도구로 만든 바닥, 자갈, 철골, 상가, 자판기용입니다. 브라우저는 `public/assets`의 WebP와 실행 중 그린 표지판을 사용합니다. 기존 시안은 장면에 사용하지 않습니다.
- `src/station.js`와 `src/surroundings.js`가 구조물을 만들고 `src/render.js`와 `src/surface.js`가 석양, 그림자, 안개와 먼지를 그립니다. `src/walk.js`는 이동과 층 전환을 처리합니다. 환경음은 브라우저에서 합성하며 처음에는 꺼져 있습니다.
- `npm test`는 형상과 이동, HTTP 배포본, 파일 직접 실행, 데스크톱 및 Chrome 터치 에뮬레이션을 확인합니다. 실행 결과 이미지는 `.checks`에 저장됩니다.
