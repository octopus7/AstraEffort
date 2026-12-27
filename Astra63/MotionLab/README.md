# MotionLab

**한국어** · [English](README.en.md) · [日本語](README.ja.md)

[전체 576종](https://motionlab7.pages.dev/?theme=all&lang=ko) · [공용 90종](https://motionlab7.pages.dev/?theme=shared&lang=ko) · [2인 동작 53종](https://motionlab7.pages.dev/?theme=all&group=duo&lang=ko) · [현대전 160종 모아 보기](https://motionlab7.pages.dev/?group=military&shared=1&lang=ko)

[![올리브색과 푸른색 복장의 두 대원이 무전기를 건네는 MotionLab 대표 일러스트](public/motionlab-modern.webp)](https://motionlab7.pages.dev/?motion=modern-teamwork-radio&lang=ko)

[무전기 인계](https://motionlab7.pages.dev/?motion=modern-teamwork-radio&lang=ko)를 열고 **궤적 → 무전기**를 선택한 뒤 타임라인을 움직여 보세요. 무전기 한 대가 두 사람의 손 사이를 지나갑니다. **GLB 저장**을 누르면 두 인물과 무전기의 움직임이 같은 파일에 담깁니다.

MotionLab은 게임용 3D 모션을 카드로 비교하고 내려받는 웹 도감입니다. TypeScript로 작성한 동작과 장비를 Three.js로 실시간 렌더링합니다. 반복 동작은 한 주기, 두 사람이 나오는 장면은 한 동작으로 계산하면 전체 재생 시간은 약 27분 55초입니다.

| 테마 | 원본 코드 범위 | 반복 | 단발 | 2인 | 합계 |
| --- | --- | ---: | ---: | ---: | ---: |
| [공용](https://motionlab7.pages.dev/?theme=shared&lang=ko) | 원본 번호 유지 | 35 | 55 | 22 | 90 |
| [판타지](https://motionlab7.pages.dev/?theme=fantasy&lang=ko) | M001–M256 | 47 | 179 | 0 | 226 |
| [현대전](https://motionlab7.pages.dev/?theme=modern&lang=ko) | W001–W160 | 29 | 97 | 17 | 126 |
| [아포칼립스](https://motionlab7.pages.dev/?theme=apocalypse&lang=ko) | A001–A064 | 13 | 42 | 0 | 55 |
| [연애 시뮬레이션](https://motionlab7.pages.dev/?theme=romance&lang=ko) | R009–R040 | 7 | 16 | 6 | 23 |
| [생활 시뮬레이션](https://motionlab7.pages.dev/?theme=life&lang=ko) | L001–L064 | 19 | 37 | 8 | 56 |
| 전체 | | 150 | 426 | 53 | 576 |

**공용** 탭은 여러 테마에 쓰이는 동작을 회색 마네킹으로 보여 줍니다. 다른 테마에서 **공용 포함**을 켜면 그 테마에 어울리는 공용 동작이 목록에 추가됩니다. 각 동작은 전체 수량에 한 번만 포함됩니다. 예를 들어 [연애 모션 32종](https://motionlab7.pages.dev/?theme=all&q=romance&sort=code&lang=ko) 가운데 23종은 연애 탭에, 9종은 공용 탭에 있습니다. **원본 캐릭터**를 켜거나 상세 화면에서 **원본 보기**를 누르면 원래 인물로 전환됩니다. GLB는 선택한 모습으로 저장됩니다.

[휴대용 버너 점화](https://motionlab7.pages.dev/?motion=apocalypse-camp-burner&lang=ko)에서 불을 붙이는 손을, [손잡고 걷기](https://motionlab7.pages.dev/?motion=romance-walk-hand-in-hand&lang=ko)와 [빨랫줄 함께 당기기](https://motionlab7.pages.dev/?motion=life-visit-clothesline&lang=ko)에서 두 사람이 보폭과 손의 위치를 맞추는 과정을 살펴보세요.

## 시작하기

[공개 도감](https://motionlab7.pages.dev/)은 설치 없이 열 수 있습니다. WebGL 2와 그래픽 가속을 지원하는 브라우저가 필요합니다. 운영체제에서 동작 줄이기를 사용한다면 **전체 재생**을 누르세요.

브라우저의 선호 언어 중 한국어·영어·일본어에 처음 일치하는 언어로 표시하고, 일치하는 언어가 없으면 영어를 사용합니다. 상단의 언어 선택에서 직접 고르면 이 브라우저에 저장됩니다. **자동**으로 되돌리거나 [한국어](https://motionlab7.pages.dev/?lang=ko) · [English](https://motionlab7.pages.dev/?lang=en) · [日本語](https://motionlab7.pages.dev/?lang=ja) 링크로 언어를 지정할 수도 있습니다. 어떤 언어로 보든 모션 코드, 즐겨찾기와 GLB 애니메이션 ID는 같습니다.

세 언어의 이름과 분류, 태그, 동작 구간을 검색할 수 있습니다. [소총](https://motionlab7.pages.dev/?group=rifle&lang=ko) · [어깨 부축 걷기](https://motionlab7.pages.dev/?motion=modern-rescue-escort&lang=ko) · [청월 가르기](https://motionlab7.pages.dev/?motion=azure-crescent&lang=ko) · [황혼의 문](https://motionlab7.pages.dev/?motion=vesper-gate&lang=ko)

## 현대전

[화기](https://motionlab7.pages.dev/?group=firearms&lang=ko) · [기동·격투](https://motionlab7.pages.dev/?group=maneuver&lang=ko) · [임무·제식](https://motionlab7.pages.dev/?group=duty&lang=ko) · [현장·부상](https://motionlab7.pages.dev/?group=response&lang=ko)

[2인 협동](https://motionlab7.pages.dev/?group=duo&sort=code&lang=ko)에는 현장 행동 2종, 전우 협동과 동료 구조 각 8종, 상자 운반과 들것 이송 각 8종이 들어 있습니다. [부상자 후송](https://motionlab7.pages.dev/?motion=modern-field-drag&lang=ko)에서는 **원본 보기**를 눌러 구조자의 손과 동료의 어깨끈을, [흉부 압박](https://motionlab7.pages.dev/?motion=modern-field-cpr&lang=ko)에서는 두 손과 조끼의 움직임을 측면에서 비교해 보세요.

| 새 분류 | 바로 보기 | 살펴볼 부분 |
| --- | --- | --- |
| [상자 운반](https://motionlab7.pages.dev/?group=cargo&lang=ko) | [상자 함께 들기](https://motionlab7.pages.dev/?motion=modern-cargo-lift&lang=ko) | 두 인물이 각자 손잡이를 잡고 함께 일어섭니다. |
| [들것 이송](https://motionlab7.pages.dev/?group=stretcher&lang=ko) | [들것 좁은 선회](https://motionlab7.pages.dev/?motion=modern-stretcher-corner&lang=ko) | 방향을 바꿀 때의 바퀴 움직임과 부상자의 자세를 비교합니다. |
| [차량 승하차](https://motionlab7.pages.dev/?group=vehicle&lang=ko) | [운전석 오르기](https://motionlab7.pages.dev/?motion=modern-vehicle-enter&lang=ko) | 차문을 열고 발판과 운전석으로 체중을 옮깁니다. |
| [문·해치](https://motionlab7.pages.dev/?group=hatch&lang=ko) | [문 밀고 통과](https://motionlab7.pages.dev/?motion=modern-hatch-push&lang=ko) | 손이 레버를 누르고 몸이 문을 지나가는 시점을 살펴봅니다. |

## 비교해 보기

1. 상단에서 테마를 고릅니다. **세부 분류**에서 개별 분야를 선택하거나 이름, 코드, 영문 ID, 태그, 동작 구간을 검색하세요. **현대전 → 공용 포함 → 2인 협동**으로 W031·W032, W065–W080, W129–W144를 모아 볼 수 있습니다.
2. 카드의 별을 눌러 **즐겨찾기**에 담습니다. 여러 테마를 섞을 때는 **전체** 테마에서 즐겨찾기를 여세요. 선택은 현재 브라우저에 저장되고, 저장소 사용이 제한된 환경에서는 창을 닫으면 사라질 수 있습니다.
3. **모션 비교**를 켜면 표시된 카드가 같은 진행률과 시점으로 재생됩니다. 1배속일 때 한 주기는 3초입니다. 슬라이더를 움직이면 해당 지점에서 멈춥니다. 실제 소요 시간 비교는 이 모드를 끄고 진행하세요.
4. 카드를 열어 구간 이름을 누르거나 타임라인을 드래그합니다. 마우스로 회전하고 휠로 확대합니다. 정면·측면·후면을 고르거나 시점을 초기화할 수 있습니다.
5. **궤적**에서 손, 무기 끝, 발, 골반 중 하나를 선택합니다. 2인 장면에서는 상대의 양손·골반·흉부를, W068에서는 무전기도 선택할 수 있습니다. 점은 전체 시간의 5% 간격이며 청록색 선은 최근 0.22초입니다. 뼈대와 이펙트도 각각 켜고 끌 수 있습니다.

| 키 | 동작 |
| --- | --- |
| `/` | 검색창으로 이동 |
| `Space` | 재생·일시정지 |
| `←` / `→` | 상세 화면에서 이전·다음 모션. 타임라인에 포커스가 있으면 한 프레임 이동 |
| `,` / `.` | 한 프레임 뒤로·앞으로 |
| `Home` / `End` | 처음·마지막 자세 |
| `Esc` | 상세 화면 닫기 |

두 역할의 접촉을 확인하려면 W032 흉부 압박이나 W068 무전기 인계에서 타임라인을 천천히 움직여 보세요.

## 모션 목록

| 코드 | 볼거리 |
| --- | --- |
| M001 청월 가르기 | 베기 구간에서 무기 끝 궤적과 파티클을 비교합니다. |
| M089–M096 궁술 | 활의 휨, 시위 당기기와 화살 발사, 연사를 확인합니다. |
| M121–M128 어둠의 군주 | 각성, 소환, 공격, 패배를 이어서 봅니다. |
| M175 황혼의 문 | 별의 의식에서 공간을 여는 동작과 포털 효과를 확인합니다. |
| M201–M208 결투 검술 | 같은 경계 자세로 돌아오는 8개 검술 동작을 연결할 수 있습니다. |
| M217–M224 자세 전환 | 은신, 선회, 가속과 정지를 이동 루프와 비교합니다. |
| M225–M232 휴식 | 착석, 명상, 눕기, 수면과 기상을 연계합니다. |
| M241–M256 마법서·연금술 | 책과 물약병을 쥔 손과 반대쪽 손의 상호작용을 봅니다. |
| W001–W008 소총 | 소총 경계, 사격과 표적 전환 등 여덟 동작입니다. |
| W009–W016 권총 | 권총 경계와 발도, 장전 동작 등을 확인합니다. |
| W017–W024 전술 이동 | 순찰, 질주, 회피와 방향 전환을 비교합니다. |
| W025–W032 현장 행동 | 수신호, 교신, 피격과 구조 동작을 확인합니다. |
| W033–W040 소총 조작 | 탄창, 장전 손잡이와 개머리판이 손을 따라 움직입니다. |
| W041–W048 권총 기동 | 구보, 몸을 낮춘 이동, 슬라이딩과 방향 전환을 봅니다. |
| W049–W056 장애물 | 사다리, 난간, 포복, 매달리기와 착지를 비교합니다. |
| W057–W064 근접 대응 | 가드, 발차기, 회피, 메치기와 기상을 확인합니다. |
| W065–W072 전우 협동 | 악수, 하이파이브, 군장 점검, 무전기 인계, 제지, 경계, 맞밀기, 발판을 담았습니다. |
| W073–W080 동료 구조 | 부축 걷기, 일으키기, 업기, 받쳐 앉히기와 부상자 반응을 담았습니다. |
| W081–W088 포복·엎드림 | 소총을 들고 포복, 구르기, 자세 전환을 합니다. |
| W089–W096 제식 | 경례, 행진, 대열 정렬과 묵념을 확인합니다. |
| W097–W104 지상 유도 | 양손의 유도봉과 각각의 끝 궤적을 봅니다. |
| W105–W112 관측 | 쌍안경을 들고 수색, 추적, 관측점 이동을 합니다. |
| W113–W120 공병 | 삽의 날을 지면에 대고 작업하거나 어깨에 메고 이동합니다. |
| W121–W128 부상·반응 | 절뚝이기, 폭발과 섬광 반응, 항복, 쓰러짐과 탈진을 봅니다. |
| W129–W136 상자 운반 | 함께 상자를 들어 옮기고, 기울어진 상자를 잡아 수평을 맞춥니다. |
| W137–W144 들것 이송 | 부상자가 탄 들것을 밀고 달리거나, 방향을 틀고 멈춥니다. |
| W145–W152 차량 승하차 | 운전석과 적재함에 오르내릴 때의 손과 발 위치를 비교합니다. |
| W153–W160 문·해치 | 여닫이문과 미닫이문, 잠금 휠, 바닥과 천장의 해치를 조작합니다. |

## 게임용 파일

- 한 동작만 쓰려면 상세 화면의 **GLB 저장**을 누르세요. 현재 화면의 재생 속도나 시점은 파일에 영향을 주지 않습니다.
- `npm run animations`로 만드는 애니메이션 ZIP은 캐릭터·장비 조합별로 묶은 **GLB 208개**와 `motions.csv`, `motions.json`을 포함합니다. CSV에서 카드 번호로 파일 경로와 애니메이션 ID를 찾고 Blender의 glTF 2.0 가져오기로 열 수 있습니다. 여러 동작이 들어 있는 파일은 Action Editor 또는 NLA에서 ID로 선택합니다.
- JSON에는 각 동작의 길이, 반복 여부, 구간 표시, 시각 효과와 활 발사 시점이 초 단위로 기록됩니다. GLB는 19관절 리그, 캐릭터, 장비 및 동작을 포함합니다. IK 결과는 초당 60회 기준으로 기록하고 빠른 타격과 정밀한 접촉에는 중간 키를 추가합니다.
- 공간 단위는 미터이며 위쪽은 +Y, 정면은 +Z입니다. 이동 루프는 주로 제자리 재생용이며 일부 전환과 단발 동작에는 골반 이동이 있습니다. 다른 게임 캐릭터나 UE 마네킹에 쓰려면 관절 매핑과 리타기팅이 필요합니다.

### 두 인물을 함께 가져오기

두 역할은 한 GLB의 같은 애니메이션을 사용합니다. 공용 파일은 밝기가 다른 회색 마네킹 두 개를 사용합니다. 현대전 원본에서는 대원이 올리브색, 상대가 파란색입니다. Blender에서는 `RangerRig`와 `PartnerRig`에 같은 이름의 트랙을 선택하고 시작 프레임을 맞춥니다. 각각 19관절이며 상대역 관절에는 `partner_` 접두사가 붙습니다. 두 루트가 공유하는 원점을 유지하고 장면 전체를 함께 이동하세요.

| 장면 | 묶음 안의 파일 | 같이 재생할 요소 |
| --- | --- | --- |
| W031 후송 · W032 흉부 압박 | `Shared/field-pair.glb` · `Modern/field-pair.glb` | 흉부 압박에서는 상대 조끼의 셰이프 키도 활성화합니다. |
| W065–W067 · W069–W072 | `Shared/teamwork-pair.glb` · `Modern/teamwork-pair.glb` | W065·W066·W072는 공용 파일에 있습니다. |
| W068 무전기 인계 | `Modern/teamwork-radio-pair.glb` | 두 인물과 같은 원점에서 `FieldRadio`의 이동 트랙을 재생합니다. |
| W073–W080 동료 구조 | `Shared/rescue-pair.glb` · `Modern/rescue-pair.glb` | W073–W077은 공용 파일에 있습니다. |
| W129–W133 · W135–W136 상자 운반 | `Shared/cargo-pair.glb` | 두 리그와 `CargoBox`를 함께 재생해야 손과 손잡이가 맞습니다. |
| W134 짐 들고 턱 넘기 | `Shared/cargo-step-pair.glb` | `CargoPassage` 안에서 상자만 움직이고 턱은 제자리에 남습니다. |
| W137–W141 · W143–W144 들것 이송 | `Modern/stretcher-pair.glb` | 구조자와 부상자에 맞춰 `stretcher`와 바퀴, 브레이크 트랙을 재생합니다. |
| W142 들것 충격 완화 | `Modern/stretcher-bump-pair.glb` | `StretcherPassage` 안에 바퀴가 넘어가는 케이블 덮개가 들어 있습니다. |

### 표현 범위

모션은 게임 연출용입니다. 구조·지상 유도 장면을 실제 교육이나 절차 안내에 사용할 수 없습니다. 손가락 자세는 고정되며 천은 관절을 따라 움직입니다. 배경 무대, 조명, 마법·총구 효과, 뼈대 표시와 궤적은 웹 미리보기에서 렌더링합니다. 벽·밧줄·모루 등 일부 환경 오브젝트와 1인 격투의 상대는 생략했습니다. 책장은 고정되어 있고 물약 마개와 권총 탄창 등 일부 소품 조작은 손동작으로 표현합니다.

## 개발 및 재빌드

Node.js 22.18과 npm으로 검증했습니다. Windows PowerShell에서 이 폴더를 작업 경로로 사용합니다.

```powershell
npm.cmd ci
npm.cmd start
```

[로컬 도감](http://127.0.0.1:4186/)에서 브라우저 실행과 언어 전환을 확인할 수 있습니다. HTTP로 실행하면 검색·분류·상세 선택이 URL에 남습니다. `?theme=modern`, `?group=duo&sort=code`, `?motion=modern-field-cpr` 같은 링크로 원하는 목록이나 장면을 엽니다.

### 로컬 빌드와 검사

`npm run build` 후 `dist/index.html`을 직접 열 수 있습니다. 웹 ZIP을 옮길 때는 모두 압축 해제하고 `assets` 폴더를 같은 위치에 두세요. 빌드 결과, ZIP, 스크린샷과 영상은 로컬에 보관합니다. 웹 ZIP은 `npm run release`로 만들며 공개 사이트 배포는 별도 단계입니다.

| 명령 | 결과 |
| --- | --- |
| `npm.cmd test` | 공개 카탈로그, 자세 보간, IK, GLB 및 테마별 검사 |
| `npm.cmd run test:authoring` | 배포 보류 중인 동작의 접촉 검사까지 포함 |
| `npm.cmd run release` | 테스트와 빌드 후 웹 ZIP 생성 및 압축 전후 바이트 비교 |
| `npm.cmd run animations` | 전체 GLB 생성, Khronos 검사, 검색용 목록과 함께 압축 |
| `npm.cmd run check:web` | 웹 ZIP을 푼 뒤 설치된 Chrome으로 파일 직접 열기 검사 |
| `npm.cmd run check:web -- --http` | 같은 검사를 임시 로컬 HTTP 하위 경로에서 수행 |
| `npm.cmd run check:web -- --edge` | Edge 오프라인 검사. `--http`도 함께 지정할 수 있습니다. |
| `npm.cmd run check:languages` | 세 언어의 화면, 검색, 언어 저장과 GitHub 링크 검사 |
| `npm.cmd run check:shared` | 공용 마네킹, 원본 전환 및 2인 GLB 다운로드 검사 |
| `node --import tsx scripts/check-release.mjs --production` | 공개 목록과 제외 코드, 이전 링크 검사 |
| `npm.cmd run check:gallery` | 모든 카드를 스크롤하며 두 시점의 픽셀 변화를 확인 |
| `npm.cmd run check:modern` | 실제 현대전 160개 카드에서 다운로드한 GLB를 재생하고 원본과 대조 |
| `node --import tsx scripts/check-pairs.ts` | 두 사람의 메시와 지면, 20개 카메라 구도를 검사 |
| `node --import tsx scripts/check-diversity.ts` | 재생 길이와 좌우 반전을 고려해 현대전 동작 궤적 비교 |
| `node scripts/check-legacy.mjs` | 첫 배포 ZIP 해시, 판타지 GLB, 기존 ID 및 동작 트랙 대조. v1.0.0과 현재 버전의 ZIP이 로컬에 필요합니다. |
| `node --import tsx scripts/check-delivery.mjs` | 두 ZIP 파일을 소스와 대조하고 GLB 규격 및 중복 트랙 검사 |
| `node scripts/preview.mjs` | Chrome과 FFmpeg로 10개 동작을 재생해 미리보기 MP4 생성 |
| `node scripts/preview.mjs --modern` | 두 인물이 등장하는 34개 장면으로 무음 MP4 생성 |
| `node scripts/contact-sheet.mjs` | Chrome에서 두 테마의 카드 모음 이미지 생성 |
| `blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/check-blender.py` | 애니메이션 ZIP의 GLB를 차례로 가져와 뼈대와 동작을 검사 |

[모션 작성 가이드](AUTHORING.md) · [1.1.0 검증 기록](VALIDATION.md) · 배포 파일의 오픈소스 고지(`dist/licenses.txt`)
