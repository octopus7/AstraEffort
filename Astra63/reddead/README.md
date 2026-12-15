# MERCY CREEK — 비가 지운 길

**데스크톱 브라우저용 3인칭 서부극** · 한국어 · Three.js / WebGL 2

1894년 늦여름, 밤새 비 한 방울 내리지 않았는데 마른 개울에 물이 흐른다. 물 위에 번지는 건 붉은 인쇄 잉크다. 보안관은 우편 기수 넬에게 사라진 인쇄공 토비를 데려오면 빚 48달러를 없애 주겠다고 약속한다.

![붉은 잉크가 번진 개울 앞에 멈춘 넬과 클로버, 멀리 철교를 건너는 증기기관차](evidence/02/creek.jpg)

[시작 화면](evidence/02/entry.jpg) · [마을 거리](evidence/02/town.jpg) · [빗속의 제재소](evidence/02/mill.jpg) · [철교 위 추격](evidence/02/bridge.jpg)

《레드 데드 리뎀션 2》에서 말과 기수의 움직임, 날씨에 따라 달라지는 거리 풍경에 영감을 받았다. 머시 크리크의 인물과 사건, 지형과 대사는 이 게임을 위해 새로 만들었다.

## 첫 여정

**여정 시작하기**를 누르면 본편을 내려받는다. 2차 빌드의 예상 다운로드는 **6.92 MiB**다. 처음에는 실제 게임에서 촬영한 비 내리는 초원과 용량 안내만 보인다. 마우스와 키보드, WebGL 2를 지원하는 데스크톱 브라우저가 필요하다.

- **첫 단서** — 개울에서 `E`로 잉크를 조사하거나, 말을 돌려 남쪽 마을의 보안관을 먼저 만난다. 조사 순서에 따라 대사와 목표가 달라진다.
- **추적** — 비에 편자 자국이 씻겨 나가면 철조망에 걸린 붉은 천을 찾고 물레방아 소리를 따라간다. `M`으로 여는 지도는 북쪽이 위다.
- **귀환** — 추격을 피해 빠르지만 노출된 철교를 건너거나, 버드나무가 시야를 가려 주는 여울을 지난다. 어느 길로 돌아와도 두 결말 중 하나를 선택할 수 있다. 다음 날 마을에 들르면 선택의 결과를 확인할 수 있다.

같은 브라우저에서 같은 주소를 열어 **여정 이어가기**를 누르면 최근 체크포인트부터 시작한다. 저장 기록은 브라우저의 `localStorage`에 남는다. 사이트 데이터를 삭제하거나 시크릿 창을 닫으면 사라진다. 처음부터 다시 하려면 `Esc` 메뉴에서 **새로운 여정 → 저장 덮어쓰고 시작**을 누른다.

## 조작

| 키 | 동작 |
|---|---|
| `W` / `S` · `A` / `D` | 전진 / 제동 후 후진 · 좌회전 / 우회전. 방향키로도 이동 가능 |
| `Shift` / `C` / `X` | 이동 중 누르고 있으면 질주 / 평보 / 속보 |
| 마우스 드래그 / 휠 | 둘러보기 / 카메라 거리 조절 |
| `E` | 조사, 대화, 다음 문장, 마지막 선택 확정 |
| `F` / `H` | 말 타기와 내리기 / 말 부르기 |
| `M` / `J` | 지도 / 수첩과 문서 |
| `Space` / `Enter` | 수첩에서 두 서명 대조 / 수첩 닫기 또는 추격 재시도 |
| `Esc` | 대화 취소, 수첩 닫기, 일시정지와 감도·음량 설정 |
| `V` / `P` | 화면 정보 표시 전환 / 기수와 화면 정보를 숨기는 풍경 모드 |

## 제작 시간

**구현부터 2차 검증까지 약 36분**, 제작 프롬프트를 저장한 시점부터는 **약 41분**이 걸렸다.

| 2026년 12월 15일 한국 시각 | 작업 기록 |
|---|---|
| 10시 57분 38초 | [1차 제작](01_BUILD.md)과 [2차 개선](02_REFINE.md) 프롬프트 최초 저장 |
| 11시 02분 02초 | `src/`, `art/`, `public/` 생성 |
| 11시 20분 40초 | [1차 플레이 검증 보고서](evidence/01/REPORT.md) 작성 |
| 11시 38분 18초 | [2차 검증 보고서와 전후 비교](evidence/02/REPORT.md) 작성 |

작업 폴더와 파일의 생성·수정 시각으로 추정한 경과 시간이다. 병렬 작업 시간은 중복해서 더하지 않았으며 이후의 배포와 문서 보완 시간은 제외했다.

## 로컬 실행

Node.js 22.18과 데스크톱 Chrome에서 검증했다. 저장소 루트에서 다음 명령을 실행한다.

```sh
cd Astra63/reddead
npm ci
npm run build
npm run preview
```

터미널에 표시되는 주소를 연다. 기본 주소는 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)다. 개발 중에는 `npm run dev`를 쓴다. 게임에 필요한 모델과 텍스처는 [public/](public/)에 있어 실행할 때 Blender가 필요 없다.

## Cloudflare Pages 배포

`npm run build`가 시작 화면에 예상 용량을 기록하고 `npm run check:assets`로 파일 개수와 크기를 검사한다. **배포 대상은 `dist/` 안의 정적 파일**이다.

### Pages 업로드용 ZIP

빌드 후 프로젝트 폴더에서 PowerShell로 실행한다. ZIP 최상위에 `index.html`이 들어가며 생성한 ZIP은 Git에서 제외된다.

```powershell
Compress-Archive -Path .\dist\* -DestinationPath .\Mercy-Creek-Cloudflare.zip -Force
```

| 항목 | 2차 빌드 측정값 |
|---|---:|
| [정적 파일](evidence/02/size.json) | 13개, 총 7,439,601바이트 |
| 가장 큰 파일 `models/horse.glb` | 2.32 MiB |
| [시작 전 전송량](evidence/02/gate.json) | 4개 파일, 약 171 KiB |
| 버튼을 누른 뒤 필요한 파일의 원본 크기 | 9개 파일, 6.92 MiB |
| 첫 화면부터 조작 가능 시점까지의 실제 전송량 | 약 6.58 MiB |

브라우저 캐시가 빈 상태에서 압축을 지원하는 로컬 서버로 전송량을 측정했다. 공개 사이트에서는 캐시와 압축 방식에 따라 달라진다. 프로젝트의 파일당 경고 기준은 20 MiB, 오류 기준은 25 MiB다. 첫 조작까지의 전송량 목표는 12 MiB 이하다.

## 검증과 한계

- [규칙 테스트 22개](evidence/02/tests.txt)가 통과했다. 두 귀환 경로와 두 결말의 네 가지 조합을 검사했다.
- Chrome에서 [개울 출발과 철교 귀환](evidence/02/bridge-run.json), [마을 우선 조사와 여울 귀환](evidence/02/ford-run.json)을 실제 키 입력으로 끝까지 진행했다. 추격 실패 후 재시도, [이전 저장 불러오기](evidence/02/compatibility.json), 모델 다운로드 실패 후 복구도 확인했다.
- [성능 측정](evidence/02/bench.json)에서 RTX 4060, 1920 × 1080 기준으로 개울에서 약 68m를 달리는 구간의 평균은 59.78fps였다. 다른 GPU와 모바일 플레이는 검증하지 않았다.
- 마을은 건물 외관 위주다. 지형과 자세에 따라 의상과 마구가 겹칠 수 있다. 말이 장애물에 막혀 오지 않으면 길이 트인 곳에서 다시 부른다.

<details>
<summary>테스트와 장면 촬영 재현하기</summary>

빌드 후 프로젝트 폴더에서 실행한다. 브라우저 검사는 설치된 Chrome을 쓰고 결과를 `.cache/`에 저장한다. 첫 번째 주행 검사가 출력 폴더를 만든다.

```sh
npm test
npm run check:assets
node scripts/ride.mjs bridge .cache
node scripts/ride.mjs ford .cache
node scripts/gate-test.mjs .cache
node scripts/saves.mjs .cache
node scripts/views.mjs .cache
node scripts/bench.mjs .cache
```

`?measure`에서 게임 상태와 프레임 측정 기능을 제공한다. 주행 검사는 실시간으로 키를 누르고 놓는다. 장면 촬영은 체크포인트와 브라우저 시각을 고정해 날씨와 구도를 재현한다. 프레임 성능은 별도 실시간 세션에서 측정한다.

</details>

<details>
<summary>코드와 원본 에셋</summary>

- [src/](src/)에 게임 규칙, WebGL 2 렌더링, 브라우저에서 합성하는 음향, 수첩과 지도 코드가 있다.
- [source-art/](source-art/)에는 원본 Blender 프로젝트가 있다. [말](art/horse.py), [인물](art/person.py), [마을](art/town.py) 생성 스크립트 상단에 실행 명령을 기록했다. `node art/horse_contact.mjs`로 합성 경사면에서 말의 발굽 접지를 검사한다. 하늘을 생성하는 `node art/sky-bake.mjs`에는 ImageMagick이 필요하다.
- `node scripts/meadow.mjs`는 네 구도의 초원을 `.cache/`에 JPEG로 촬영한다. 시작 화면에는 [네 번째 구도](evidence/02/prairie.json)의 [원본 JPEG](public/prairie.jpg)를 넣고 CSS로 3px 블러를 적용했다.

</details>
