# 엘리제의 사계절 · PrincessUE

Windows용 Unreal Engine 5.8.4 이식판입니다. 플레이할 때 원본 웹 폴더, Node.js, Blender, 인터넷 연결이 필요하지 않습니다.

## 열기

- 게임은 `Saved/StagedBuilds/Windows/PrincessUE.exe`를 실행합니다. 복사할 때는 Windows 폴더 전체를 가져갑니다.
- 편집은 `OpenEditor.bat`로 시작합니다. Windows에 등록된 엔진 경로와 실제 설치 위치가 달라 기본 경로를 `C:\Program Files\Epic Games\UE_5.8`로 지정했습니다. 설치 폴더를 첫 번째 인수로 지정할 수도 있습니다.
- 기본 레벨은 `/Game/Salon/Maps/Parlor`입니다. 에디터에서는 플레이를 눌러 메뉴를 엽니다. 레벨에 배치된 SalonStage의 구성 요소에서 개별 메시를 확인할 수 있습니다.
- 새 체크아웃에서는 Visual Studio C++ 빌드 도구와 UE 5.8용 NVIDIA DLSS 플러그인이 필요합니다. 에디터 대상은 `./Tools/Build.ps1`, Windows 게임은 `./Tools/Package.ps1`로 빌드합니다. Binaries, Intermediate, Saved는 Git에서 제외합니다.

## 조작

시작 화면에서 한국어나 영어를 선택합니다. Enter로 시작하고, 화면을 드래그하거나 좌우 방향키로 인물을 돌립니다. 휠로 확대합니다. 카메라 버튼을 누르면 UI를 숨기고 구도를 옮길 수 있습니다. 클릭이나 Esc로 돌아갑니다.

날짜판은 계절을 바꿉니다. 옷장과 포즈는 아래쪽 확정 버튼을 누르기 전까지 미리보기 상태입니다. 닫기나 Esc는 취소입니다. 대화로 하루 한 번 하트가 오르고, 다음 날을 확정하면 일기장에 기록됩니다. 설정에서 구도, 표시할 요소, 동작 줄이기, 언어를 바꿀 수 있습니다.

게임 진행과 설정은 UE SaveGame의 `EliseSeasons` 슬롯에 저장됩니다. 웹 브라우저의 기존 localStorage 기록은 자동으로 가져오지 않습니다.

## 에셋 구조

| 경로 | 편집 내용 |
| --- | --- |
| `Content/Salon/Character` | 공통 9본 스켈레톤, 몸과 얼굴, 손, 옷, 표정 모프 |
| `Content/Salon/Scenery` | 응접실, 가구와 사계절 정원 |
| `Content/Salon/Materials`, `Paint` | Unlit 머터리얼과 인스턴스, 원본 GLB 내장 텍스처 |
| `Content/Salon/Interface/GPT6` | UMG 디자이너에서 편집 가능한 화면별 Widget Blueprint 11개 |
| `Content/Salon/Interface/Art` | 원본 캔버스 아이콘, 의상·얼굴 카드, 의상별 기본 포즈 미리보기 |
| `Source/PrincessUE` | 애니메이션, 카메라, 게임 상태, 메뉴 바인딩, 저장과 검증 코드 |
| `Source/SalonEditor` | 에셋과 Widget Blueprint를 처음 제작할 때 사용한 에디터 전용 커맨드릿 |

블루프린트에 저장된 버튼의 `Act_` 이름과 레이블의 `Label_` 이름이 컨트롤러와의 연결 키입니다. 레이아웃을 수정할 때 이름을 유지하세요. 표정이 지정된 경우에는 포즈 카드를 별도 UE SceneCapture로 갱신합니다.

## 렌더링

WebGL의 미터 단위 (x, y, z)를 UE의 센티미터 (-100z, 100x, 100y)로 변환합니다. 조명과 외곽선은 원본 정점 색상, 텍스처와 메시를 사용합니다. 계절 색조와 리본 색상은 동적 머터리얼 파라미터입니다. 눈꺼풀의 두 번째 UV와 시선 보정을 보존했고 특수 눈, 홍조는 `Tools/Eyes.hlsl`에서 가져온 Custom 노드로 구현했습니다.

200%는 가로와 세로가 각각 뷰포트의 두 배인 **DLSS 복원 결과**입니다. DLSS Quality 입력 비율은 약 66.67%이고, `FSalonResolution`이 보조 해상도를 두 배로 지정합니다. 최종 축소 후 UI를 합성합니다. 이 때문에 기본 Screen Percentage 표시만으로는 최종 크기를 확인할 수 없습니다. 실제 크기는 로그의 `Creating   NGX DLSS Feature`에서 SrcRect와 DestRect를 확인하세요. DLSS를 지원하지 않는 장치에서는 엔진의 시간축 업스케일러가 사용될 수 있습니다.

기존 셰이더의 관절별 회전 가중치를 스켈레탈 스키닝으로 변환했으므로 팔꿈치와 어깨처럼 두 뼈가 섞이는 위치가 조금 다를 수 있습니다. 원본처럼 머리카락·천 충돌 시뮬레이션과 실시간 정원 파티클은 없습니다. UI는 가로형 Windows 화면에 맞췄습니다.

에디터에서는 기본 레벨의 원근 뷰포트에서 Lit과 실시간 렌더링을 켜면 적용됩니다. 에디터가 백그라운드에 있으면 실시간 렌더링이 일시 정지될 수 있습니다. 별도 오프스크린 검사에서 798×520 레벨 뷰포트가 1596×1040으로 복원됐습니다. 기록은 `Saved/RealtimeViewport.log`에 있습니다.

## Windows 패키지 검증

2026년 12월 12일 Windows 11, RTX 4060, DX12에서 Development 빌드를 실행했습니다. `./Tools/Review.ps1`로 아래 검사를 반복할 수 있습니다. 프로젝트의 `Saved` 폴더에 각 실행의 로그와 실제 화면을 남깁니다.

| 검사 | 뷰포트 | DLSS Quality 복원 | 확인 결과 |
| --- | --- | --- | --- |
| Game1080 | 1920×1080 | 3840×2160 | 메뉴와 게임 진행 검사 통과, 화면 16장 |
| Game720 | 1280×720 | 2560×1440 | 같은 검사 통과, 화면 16장 |
| GameMatrix | 960×540 | 1920×1080 | 의상 12벌 × 포즈 12종으로 144장 렌더링, 의상과 몸의 본 변환 1,152건 일치 |

버튼 이벤트를 직접 호출해 착용·포즈의 확정과 취소, 계절, 표정, 대화와 친밀도, 일기, 언어, 사진 모드를 검사했습니다. 저장과 복원은 메모리에서 검사했습니다. 실제 마우스 조작과 디스크 저장은 이 테스트 범위에서 제외했습니다.

`node Tools/Verify.cjs Saved/Game720`로 원본 WebGL과 같은 구도의 1280×720 장면을 비교했습니다. UI를 제외한 RGB 채널당 평균 절대 오차는 255 기준으로 여름 기본 자세 2.206, 겨울 손인사 2.121, 겨울 만세 2.275였습니다. 원본 비교 이미지는 아래 제작 도구로 다시 생성할 수 있습니다.

## 에셋 재생성과 개별 검사

이미 생성한 uasset을 그대로 사용할 수 있습니다. 원본이 바뀌어 에셋을 다시 제작할 때만 `Tools/Extract.cjs`와 `Tools/Artwork.cjs`를 사용합니다. 전자는 형제 폴더의 GLB와 포즈·대사 데이터를 읽고 후자는 Playwright와 Chrome에서 원본 캔버스 아트와 비교 이미지를 출력합니다. 생성용 중간 파일은 `Saved/Import`에 있습니다. 커맨드릿은 에셋을 새로 생성하므로 편집 중인 에셋에 덮어쓰지 말고 별도 작업 사본에서 사용합니다. `Tools/Map.py`는 UE Python용 레벨 생성 스크립트입니다.

Development 실행 파일에서 `-SalonReview -windowed -ResX=1280 -ResY=720 -ForceRes`로 실제 UMG 버튼 델리게이트를 사용한 자동 검증을 수행합니다. 검증은 사용자 저장을 읽거나 덮어쓰지 않습니다. `-SalonMatrix`를 함께 주면 의상과 포즈 조합을 렌더링합니다. 결과는 실행한 프로젝트의 Saved 아래 Review 또는 Matrix에 저장합니다. `node Tools/Verify.cjs`는 sharp를 이용해 1280×720 원본과 UE 렌더를 비교하며, 첫 번째 인수로 Review 폴더를 지정할 수 있습니다.
