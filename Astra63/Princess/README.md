# 엘리제의 사계절

은발 소녀가 지내는 응접실과 사계절 정원을 담은 정적 WebGL 2 게임입니다. 옷장에는 기본 드레스 4벌과 겨울 의상 8벌이 있습니다.

## Cloudflare에 올릴 폴더

`Astra63/Princess`에서 Node.js 18 이상으로 아래 명령을 실행합니다. 별도의 패키지 설치는 필요 없습니다.

```sh
node tools/site.cjs
node tools/check.cjs
```

**배포 폴더는 `dist`입니다.** Git 연동 방식이면 루트 디렉터리를 `Astra63/Princess`, 빌드 명령을 `node tools/site.cjs`, 출력 디렉터리를 `dist`로 지정합니다. 직접 업로드할 때는 `dist` 안의 파일과 하위 경로를 그대로 사용합니다.

빌드 스크립트는 GLB 파일 크기를 측정해 `sizes.js`를 갱신합니다. HTML 2개, JS 9개와 GLB 18개를 복사하고 각 파일의 크기가 25MiB 이내인지 확인합니다. 예상 밖의 파일이 배포 폴더에 있으면 복사를 중단합니다. Blender 작업 원본, 참고 PNG, 제작 스크립트와 프리뷰는 배포 목록에서 제외합니다. 크기 기준은 [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/)와 [Workers](https://developers.cloudflare.com/workers/platform/limits/) 문서에서 확인할 수 있습니다.

## 언어 선택과 데이터 사용량

첫 방문 시 브라우저의 선호 언어 목록에서 처음 지원하는 언어를 찾아 **한국어** 또는 **English**를 선택하고 키보드 포커스를 둡니다. 둘 다 없으면 영어로 표시합니다. 방향키나 클릭으로 언어를 바꾸면 안내 화면이 즉시 전환됩니다. 직접 고른 언어는 게임 진행과 별도로 이 기기에 기억합니다.

게임을 시작할 때 주소에 `?lang=ko` 또는 `?lang=en`을 전달합니다. 저장소를 사용할 수 없는 환경에서도 이번에 선택한 언어로 플레이할 수 있습니다. `play.html`로 직접 들어오면 주소의 언어, 저장해 둔 언어, 브라우저 언어 순으로 적용합니다. 의상, 계절, 포즈와 일기 기록은 두 언어가 공유합니다.

`index.html`을 첫 화면으로 사용합니다. 안내 화면에서는 약 25KB의 HTML과 스크립트만 읽습니다. 저장된 계절과 옷차림에 맞는 모델 용량을 계산하며, 모델 파일에 크기를 조회하는 요청도 보내지 않습니다. **게임 시작**을 누르면 `play.html`로 이동해 렌더러와 모델을 불러옵니다. `play.html`로 직접 접속하면 바로 로딩됩니다.

- 기본 여름 정원과 물빛 산들바람으로 시작하면 약 23.6MB입니다. 저장된 계절과 의상에 따라 최대 약 28.0MB입니다.
- 다른 의상은 한 벌에 약 2.1~3.7MB이며, 옷장과 일기장은 현재 페이지에 보일 의상을 함께 불러옵니다. 안내 화면에서 옷장 탭을 처음 열 때 필요한 추가 용량을 펼쳐 볼 수 있습니다.
- 다른 정원은 계절마다 약 3.3~3.9MB입니다. 같은 게임 세션에서 불러온 모델은 재사용합니다.
- 표시는 모델 원본 크기 기준입니다. 1MB는 1,000,000바이트이며 실제 전송량은 압축과 캐시에 따라 달라집니다. 모델을 교체한 뒤에는 빌드 명령을 다시 실행하세요.

파일로 직접 열 때는 폴더 선택을 지원하는 브라우저에서 `index.html`이 있는 폴더를 고릅니다. 파일 내용은 기기에서만 읽습니다. 게임은 처음에 인물, 건물, 가구, 해당 계절의 정원과 착용 중인 의상만 불러옵니다. 옷장과 일기장에서는 현재 펼친 페이지에 있는 모델을 추가로 불러와 메모리에서 썸네일을 만듭니다.

## 조작과 저장

- **왼쪽 위 날짜판**에서 봄·여름·가을·겨울을 고릅니다. 계절에 맞춰 정원과 실내의 빛이 바뀝니다. 날짜와 옷은 유지되고 계절은 직접 다시 바꿀 때까지 그대로입니다.
- **옷장**에서 기본, 겨울 1–4, 겨울 5–8 중 한 탭을 열고 원하는 의상을 고릅니다. 좌우로 끌거나 화살표로 돌려 볼 수 있습니다. **이대로 입기**로 확정하며, 닫기나 Esc를 누르면 이전 옷으로 돌아갑니다.
- 오른쪽 위 **포즈**를 누르면 지금 입은 옷으로 기본, 손인사, 설렘, 생각 중, 환영, 목례를 미리 볼 수 있습니다. **이 포즈로 선택**을 누르면 옷이나 계절을 바꿔도 유지됩니다. 닫기나 Esc를 누르면 적용 전 자세로 돌아갑니다.
- 포즈와 함께 표정도 바뀝니다. 손인사에는 윙크, 설렘에는 홍조, 생각 중에는 옆을 보는 시선, 환영에는 눈웃음, 목례에는 살짝 감은 눈을 적용합니다. 기본은 정면을 보는 미소입니다.
- **대화**는 옷차림과 계절에 맞게 바뀝니다. 친밀도는 하루 한 번, 하트 다섯 개까지 오릅니다. **다음 날**을 확정하면 계절과 의상, 대화 여부를 **일기장**에 기록합니다.
- 오른쪽 위 **카메라**는 메뉴를 숨깁니다. 이때 화면을 끌면 구도가 이동하고 휠을 돌리면 확대·축소됩니다. 화면을 한 번 누르거나 Esc를 누르면 기존 구도와 메뉴가 돌아옵니다.
- 오른쪽 위에서 효과음을 켤 수 있습니다. **설정**에서 기본·전신 구도와 정면 회전 초기화, 인물과 배경의 표시 여부를 조절합니다. 메인 화면에서도 휠로 확대하거나 축소할 수 있습니다.
- 진행 상황은 브라우저 로컬 저장소에 자동으로 기록합니다. 기존 기록에서 계절이나 포즈가 빠져 있으면 각각 여름과 기본 자세로 복원합니다. 저장소를 이용할 수 없을 때는 현재 창에서만 유지됩니다.

## 의상과 모델

| 번호 | 의상 | 모델 키 | 생성 스크립트 |
| --- | --- | --- | --- |
| 1 | 베리 레드 코트 | Cranberry | winter_rose.py |
| 2 | 서재의 오후 | Library | winter_meadow.py |
| 3 | 눈꽃 왈츠 | Frost | winter_midnight.py |
| 4 | 전나무 숲길 | Pine | winter_meadow.py |
| 5 | 딸기 밀크 | Blush | winter_rose.py |
| 6 | 겨울 아카데미 | Academy | winter_rose.py |
| 7 | 꿀빛 더플코트 | Alpine | winter_meadow.py |
| 8 | 자수정의 밤 | Amethyst | winter_midnight.py |

`Princess.glb`는 공통 인물과 물빛 산들바람(Aqua)을 포함합니다. `outfits`에는 나머지 기본 의상(Rose, Meadow, Midnight)과 위 겨울옷이 한 벌씩 들어 있습니다. 기본 의상을 교체할 땐 17~19번 메시를 바꿉니다. 겨울 의상은 기존 다리와 샌들(15~16번)도 각 의상에 포함된 하의와 신발로 바꾸며 머리 리본 색을 맞춥니다.

`Architecture.glb`와 `Furniture.glb`는 모든 계절에 공통입니다. 여름은 `Garden.glb`, 나머지 계절은 `seasons`의 Spring, Autumn, Winter 모델을 사용합니다. `PrincessSalon.blend`는 기본 드레스 네 벌과 여름 정원이 있는 작업 원본입니다. `PrincessHead`는 두상만 담은 1차 보관본입니다.

## 모델 제작과 프리뷰

Python 3.12, NumPy, Pillow와 Blender 5.2로 제작했습니다. 아래 생성 명령은 같은 이름의 모델을 덮어씁니다. 겨울 의상은 표의 스크립트에 모델 키를 하나씩 넘깁니다. 캐릭터를 다시 생성할 때는 `tools/EliseSmiles.png`가 필요합니다. 정적 사이트 빌드는 완성된 GLB를 사용합니다.

```sh
python -B tools/figure.py
python -B tools/rose.py
python -B tools/meadow.py
python -B tools/midnight.py
python -B tools/architecture.py
python -B tools/furniture.py
python -B tools/garden.py
python -B tools/seasons.py
python -B tools/winter_rose.py Cranberry
python -B tools/winter_meadow.py Library
python -B tools/winter_midnight.py Frost
node tools/site.cjs
node tools/check.cjs
blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/salon.py -- ./preview season=Winter suit=Cranberry prefix=Winter room final
blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/salon.py -- ./preview winter wardrobe
blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/fitting.py -- Rose ./preview final
```

`tools/check.cjs`는 GLB 메시와 내장 텍스처, 언어 감지와 선택, 한·영 저장 호환성, 포즈 전환과 손 모양, 계절과 의상 선택·취소, 불러올 파일 목록, 저장·복원 및 날짜 진행을 검사합니다. `salon.py`는 지정한 장면이나 의상 카드와 착용 모습을 렌더링합니다. `final`은 고해상도 출력, `blend`는 기본 여름 장면 저장을 지정합니다. `fitting.py`는 정면과 사선, 뒷모습을 한 장에 렌더링합니다.

## 표현 범위

- `pose.js`가 상체, 머리와 양쪽 어깨·팔꿈치·손목의 회전값을 계산합니다. `scene.js`에서 인물과 소매, 모자, 장갑에 같은 관절 변환을 적용합니다. 손인사와 환영은 손과 장갑의 GLB 모프 타깃으로 손가락을 폅니다. 벙어리장갑은 쥔 손 모양을 유지합니다.
- 눈과 속눈썹에 눈을 감는 모양과 웃는 모양을 모프 타깃으로 넣었습니다. 눈꺼풀의 위치에 맞춰 눈의 UV를 보정해 홍채가 늘어나지 않도록 했습니다. 눈을 깜빡이는 한 주기는 0.25초입니다. 게임은 다음 깜빡임까지 2.4~5.3초 동안 대기하며 가끔 두 번 연속 깜빡입니다. 동작 줄이기 설정을 켜면 자동 깜빡임과 포즈 전환 애니메이션을 생략합니다.
- 손인사·설렘·환영에서는 이미지 생성으로 제작한 세 가지 입 그림을 사용합니다. `tools/portrait.py`가 `tools/EliseSmiles.png`의 각 그림을 얼굴 곡면에 맞춘 뒤 `Princess.glb`에 포함합니다. 포즈 전환 중간에 그림을 교체해 두 입이 겹치지 않습니다. 기본·생각 중·목례는 기존 입술 선을 유지합니다.
- 포즈 미리보기 카드는 현재 착용한 모델로 게임에서 그립니다. 포즈별 추가 파일은 없습니다. 옷감과 머리카락은 별도의 충돌 시뮬레이션이 없어 각도에 따라 조금 겹칠 수 있습니다.
- 조명은 정점 색상과 내장 텍스처, 계절별 실내 색조로 표현했습니다. 바닥 그림자는 인물이나 가구를 숨겨도 남습니다. 하늘과 먼 숲은 텍스처이며 꽃잎과 낙엽, 눈송이는 정지된 메시입니다.
- GLB는 미터 단위, Y축 위쪽, +Z 방향 정면입니다. 렌더러는 이 프로젝트의 변환 없는 메시와 내장 텍스처, 단면 소재에 맞춰져 있습니다.
