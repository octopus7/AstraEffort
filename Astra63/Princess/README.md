# 엘리제의 여름

은발 소녀와 여름 응접실을 담은 정적 WebGL 2 게임입니다. 화면을 좌우로 끌거나 방향키를 누르면 인물이 회전합니다. 메인 화면에서 마우스 휠로 확대하거나 축소할 수 있습니다.

## 실행과 조작

정적 호스팅에는 `index.html`, `scene.js`, `hud.js`, `game.js`와 아래 GLB 7개가 필요합니다. 경로와 영문 대소문자를 유지하세요. 외부 라이브러리나 이미지 서버는 필요하지 않습니다. 파일로 직접 열 때는 폴더 선택을 지원하는 브라우저에서 `Princess` 폴더를 선택합니다. 선택한 폴더에서 해당 모델만 로컬로 읽습니다.

- **옷장**에서 의상을 고르고 화살표나 드래그로 돌려 봅니다. **이대로 입기**는 선택한 옷을 적용합니다. 닫기 또는 Esc로 돌아가면 원래 옷이 유지됩니다.
- **대화**에서 옷차림에 따른 대사를 볼 수 있습니다. 친밀도는 하루 한 번, 하트 다섯 개까지 오릅니다.
- **다음 날**을 확정하면 오늘의 옷차림과 대화 여부가 **일기장**에 기록됩니다.
- 우측 상단에서 효과음을 켜거나 메뉴를 숨길 수 있습니다. 메뉴를 숨긴 뒤 화면을 누르면 다시 표시됩니다. **설정**에서 기본·전신 구도와 정면 회전 초기화, 배경 각 부분의 표시 여부를 조절합니다.
- 진행 상황은 브라우저의 로컬 저장소에 기록합니다. 저장소를 이용할 수 없을 때는 현재 창에서만 유지됩니다.

## 구성 파일

| 경로 | 역할 |
| --- | --- |
| Princess.glb | 공통 인물과 기본 의상 물빛 산들바람 |
| outfits/Rose.glb | 장미의 티타임 |
| outfits/Meadow.glb | 데이지 소풍 |
| outfits/Midnight.glb | 별빛 무도회 |
| Architecture.glb | 벽, 프렌치 도어, 커튼, 마루, 러그 |
| Furniture.glb | 서가, 의자, 벽난로, 탁자와 소품 |
| Garden.glb | 테라스, 난간, 수국, 나무, 정원길, 하늘 |

인물 메시 중 17~19번만 교체하며 헤어 리본과 신발은 공통입니다. 웹 옷장의 썸네일은 시작할 때 의상 메시를 한 번씩 그려 메모리에 보관합니다. `PrincessSalon.blend`에서는 뷰 레이어의 Aqua, Rose, Meadow, Midnight 컬렉션 중 한 개만 체크합니다. `PrincessHead` 파일은 두상만 담은 1차 보관본입니다.

## 제작과 검사

Python 3.12, NumPy, Pillow와 Blender 5.2로 제작했습니다. 아래 명령은 각 모델을 별도 프로세스에서 생성하며 같은 이름의 파일을 덮어씁니다. 참고 PNG는 빌드에 필요하지 않습니다.

```sh
python -B tools/figure.py
python -B tools/rose.py
python -B tools/meadow.py
python -B tools/midnight.py
python -B tools/architecture.py
python -B tools/furniture.py
python -B tools/garden.py
node tools/check.cjs
blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/salon.py -- ./preview room wide portrait turn empty final blend
blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/fitting.py -- Rose ./preview final
```

`tools/check.cjs`는 GLB 내부의 메시와 텍스처 참조, 옷 갈아입기와 취소, 저장·복원 및 날짜 진행 로직을 검사합니다. `salon.py`는 지정한 뷰를 렌더링합니다. `final`은 고해상도 출력, `blend`는 통합 장면 저장을 지정합니다. `fitting.py`는 의상 이름 하나를 받아 정면과 사선, 뒷모습을 한 장에 렌더링합니다.

## 현재 범위

- 캐릭터와 의상은 치맛자락을 잡은 고정 자세에 맞췄습니다. 본, 스키닝, 표정과 옷감 시뮬레이션은 없습니다.
- 조명은 정점 색상과 내장 텍스처에 표현했습니다. 인물이나 가구를 이동하거나 숨겨도 바닥 그림자는 원래 위치에 남습니다. 하늘과 먼 숲은 텍스처입니다.
- GLB는 미터 단위, Y축 위쪽, +Z 방향 정면입니다. 렌더러는 이 프로젝트의 변환 없는 메시와 내장 텍스처, 단면 소재에 맞춰져 있습니다.
