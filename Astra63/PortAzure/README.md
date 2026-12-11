# 포트 아주르 · Port Azure

트램이 운하 옆을 달리는 130 × 103 m의 미니어처 도시다. 12개 블록에 옥상 수영장이 있는 호텔, 젤라토 가게, 시계탑 시장, 로켓 간판이 회전하는 오르비트 극장, 해양 미술관을 배치했다. 처음 열리는 상점가에서 시계탑 왼쪽으로 시점을 돌리면 두 보행교와 수상 교통을 볼 수 있다.

| 용도 | 파일 |
| --- | --- |
| 블렌더 편집 원본 | [Scene/PortAzure.blend](Scene/PortAzure.blend) |
| 웹 뷰어 | [StaticWeb/port-azure/index.html](StaticWeb/port-azure/index.html) |
| 정적 호스팅 배포 폴더 | [StaticWeb/port-azure/](StaticWeb/port-azure/) |
| 텍스처와 애니메이션을 포함한 glTF 2 모델 | [port-azure.glb](StaticWeb/port-azure/assets/port-azure.glb) |
| 웹 렌더러로 촬영한 12초 미리보기 | [Renders/PortAzure.mp4](Renders/PortAzure.mp4) |
| 블렌더 Cycles 렌더 2160 × 1350 | [전경](Renders/overview.png) · [상점가](Renders/market.png) · [수변](Renders/canal.png) · [광장](Renders/square.png) |

## 재생과 배포

블렌더 4.5 LTS에서 씬을 열고 스페이스바로 재생한다. 24fps로 1~576프레임을 반복하며 577프레임에는 시작 자세를 한 번 더 기록했다. 장면에 재질 이미지 67개를 내장했다. `Old Port`, `Landmarks`, `New Town`에서 건물을 찾을 수 있다. 인물의 관절, 새의 날개와 차량 이동은 오브젝트 단위의 키프레임으로 편집할 수 있다.

웹에서는 **index.html을 더블클릭**한다. 배포할 때는 **`StaticWeb/port-azure/` 폴더 전체**를 서버의 공개 디렉터리에 복사한다. URL은 해당 사이트의 `/port-azure/`가 된다. 사이트 루트나 다른 하위 경로에 넣어도 모든 파일을 상대 경로로 읽는다. 브라우저는 HTTP에서 GLB와 카메라 JSON을, 로컬 파일에서는 같은 내용을 압축한 `assets/offline.js`를 읽는다. [Three.js 라이선스](StaticWeb/port-azure/vendor/THREE-LICENSE.txt)

- 숫자 1~4로 전경·상점가·수변·광장을 선택한다. 드래그로 회전하고, 오른쪽 버튼으로 끌어 이동하고, 휠로 줌을 조절한다. 터치에서는 한 손가락으로 회전하고 두 손가락으로 이동하거나 확대한다.
- 스페이스바로 재생을 전환한다. R은 구도 복원, M은 드래그 방식 전환, F는 전체 화면, H는 조작 안내다. 동작 줄이기가 켜져 있으면 재생 버튼을 눌러 시작한다.
- 3D 탐색에는 WebGL 2가 필요하다. 사용할 수 없는 환경에서는 같은 카메라로 렌더한 이미지 네 장을 전환할 수 있다.

## 거리와 수로

주민 50명 중 32명이 걷고, 나머지는 서로 대화하거나 전차를 기다리고 벤치에 앉아 쉰다. 강아지 핍은 산책로에서 고개와 꼬리를 움직인다. 갈매기 7마리는 두 무리로 수로를 선회한다. 전차는 양쪽 정류장에서 잠시 멈춘 뒤 출발한다. 차 19대가 주행하고 14대가 주차돼 있다. 운하에는 배 5척이 다니고 4척이 정박해 있다. 운하 양쪽 나무 28그루가 서로 다른 타이밍으로 흔들린다.

선체의 흔들림과 물결, 분수 물줄기는 24초 주기로 조율한 연출이다. 수면의 색과 빛무늬는 이미지에 담고 반짝임과 물살은 별도 형상에 움직임을 줬다. 웹에서는 움직이는 동안 수면의 UV에도 잔물결을 더한다.

## 텍스처와 UV

메인 대화에서 ImageGen으로 [원화 9장](Materials/Originals/)을 만들었다. [생성 프롬프트](Materials/prompts.json)와 [머티리얼 맵 67개](Materials/Maps/)를 함께 제공한다. 진열품과 실내 풍경, 창틀, 간판 글자, 극장 포스터, 시계 문자판, 실외기 팬은 표면 그림으로 표현했다. 차양과 발코니, 둥근 난간, 지붕 조형물에는 실제 깊이가 있다.

각 시트의 경계에서 3픽셀을 덜어 내고 개별 맵으로 분리해 작은 밉맵에서도 옆 칸의 그림이 섞이지 않도록 했다. 지면은 미터 단위로 반복한다. 곡면 유리는 호의 길이에 비례해 U 좌표를 배분하며, 점포와 간판은 한 면에 그림 한 장을 대응시킨다. 동일한 창이나 타일에 UV를 공유한다.

| 표면 | 재질별 면적 가중 중앙값 |
| --- | ---: |
| 아스팔트 | 59 px/m |
| 보도 | 82 px/m |
| 운하 | 85 px/m |
| 점포 전면 | 114~128 px/m |
| 가로 간판 | 206~223 px/m |

[UV 측정 보고서](Materials/uv-report.json)는 텍스처가 적용된 삼각형의 픽셀 면적을 실제 면적으로 나눈 뒤 제곱근을 구해 집계한 결과다. 웹 모델은 삼각형 273,859개, 드로우 단위인 프리미티브 189개, 애니메이션 채널 750개다. 정적 구조물은 재질별로 묶고 관절이 있는 개체의 각 꼭짓점은 한 관절에 연결했다.

## 생성과 검증

`Astra63/PortAzure`에서 다음 명령을 실행한다. 재생성하면 같은 이름의 씬과 배포 파일이 갱신되므로 직접 수정한 씬은 별도 파일로 저장한다. 첫째와 셋째 명령은 ImageMagick 7의 `magick`을 사용한다. 이미 들어 있는 JPEG를 쓸 때는 둘째 명령부터 실행해도 된다.

```powershell
python Source/package_maps.py
blender -b --factory-startup --python-exit-code 1 --python Source/assemble.py
blender -b Scene/PortAzure.blend --python-exit-code 1 --python Source/film.py
blender -b Scene/PortAzure.blend --python-exit-code 1 --python Source/check_delivery.py
```

`film.py`는 PNG와 웹용 대형·축소 WebP를 생성한다. 명령 끝에 `-- --cpu`를 붙이면 CPU로 렌더한다. `-- --movie`를 붙이면 블렌더 시점 세 개를 연결한 별도 영상 `Renders/PortAzure-Cycles.mp4`를 생성한다.

`check_delivery.py`는 저장한 씬과 GLB의 동작을 11개 시점에서 비교하고, 루프 연결·관절 바인딩·텍스처·오프라인 모델·카메라가 일치하는지 검사한다.
