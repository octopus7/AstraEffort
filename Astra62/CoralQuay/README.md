# 코럴 키 · Coral Quay

청록색 운하를 따라 조성한 102 × 76 m의 미니어처 항구 도시다. 9개 블록에 건물 22동을 배치했다. 계단식 테라스와 수영장이 있는 리도 호텔에서 시계탑 여객 터미널까지 산책로가 이어진다. 리오 극장과 젤라토 가게는 시장 거리에서 볼 수 있다. 선착장에는 보트 4척이 정박해 있고, 도시에는 차량 16대와 가로수 38그루가 있다.

| 용도 | 경로 |
| --- | --- |
| 편집용 Blender 4.5 LTS 씬 | [Scene/CoralQuay.blend](Scene/CoralQuay.blend) |
| 정적 웹 배포 폴더 | [StaticWeb/coral-quay/](StaticWeb/coral-quay/) |
| 웹 시작 페이지 | [StaticWeb/coral-quay/index.html](StaticWeb/coral-quay/index.html) |
| 텍스처 내장 웹용 GLB | [coral-quay.glb](StaticWeb/coral-quay/assets/coral-quay.glb) |
| 1920 × 1200 실제 Blender 렌더 | [전경](Renders/Overview.png) · [시장 거리](Renders/Market.png) · [항구](Renders/Harbor.png) |
| ImageGen 원본과 프롬프트 | [원본 6장](ArtSource/Generated/) · [프롬프트 전문](ArtSource/prompts.json) |
| 편집용 재질 이미지와 측정값 | [Textures/](Textures/) · [재질별 UV 보고서](ArtSource/uv-report.json) |

## 웹 배포

정적 호스트의 공개 디렉터리에 **`StaticWeb/coral-quay/` 폴더 전체**를 복사하면 `/coral-quay/`에서 열린다. 다른 하위 경로에서도 동작하도록 모든 에셋을 상대 경로로 연결했다. 웹 루트에 바로 제공하려면 이 폴더의 내용물을 루트에 복사한다. 별도 빌드나 런타임 CDN이 필요하지 않다.

첫 화면은 Blender에서 렌더한 전경이다. **3D로 둘러보기**를 누르면 약 10.4 MiB의 GLB를 읽는다. 드래그로 회전하고 휠이나 두 손가락으로 확대한다. 화면 아래 시점을 선택하면 같은 카메라 구도를 렌더와 3D에서 비교할 수 있다. 숫자 1~3으로 시점을 선택하고 R로 구도를 복원할 수 있다.

Python이 설치되어 있으면 프로젝트 루트 `Astra62/CoralQuay/`에서 다음 명령으로 로컬 배포 경로를 확인할 수 있다.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory StaticWeb
```

브라우저 주소는 `http://127.0.0.1:8000/coral-quay/`다. HTML 파일을 직접 열어도 세 렌더를 볼 수 있다. 이 경우 3D 탐색 시 파일 선택 창에 동봉한 `assets/coral-quay.glb`와 `assets/cameras.json`을 지정한다. 뷰어는 WebGL 2와 [Three.js r180의 MIT 라이선스](StaticWeb/coral-quay/assets/THREE-LICENSE.txt)를 사용한다.

## 모델과 UV

Blender 파일에는 표면 이미지 41장이 내장되어 있다. 건물은 컬렉션별로 찾을 수 있고, 상가의 저층부·상층부·지붕과 랜드마크의 주요 구조물을 각각 편집할 수 있다. 세 카메라와 조명은 `Studio` 컬렉션에 있다.

창틀과 커튼, 쇼윈도의 빵·꽃·음반, 시계 문자판과 극장 포스터는 생성 이미지에 담았다. 곡면 유리의 반사, 지붕 설비의 팬, 가로수 잎, 데크의 나뭇결도 표면 이미지에 들어 있다. 반면 모서리의 굴곡, 계단식 테라스, 돌출 차양과 다리 난간은 실제 형상을 가진다. 글자가 정확해야 하는 에나멜 간판은 별도 래스터로 조판했다.

| 표면 | 면적 가중 중앙 텍셀 밀도 |
| --- | ---: |
| 도로·지면·지붕 | 47 px/m |
| 가로수 수관 | 91 px/m |
| 반복 상층 창 | 99 px/m |
| 지상층 쇼윈도·출입구 | 122 px/m |
| 에나멜 글자 간판 | 171 px/m |
| 포스터·시계 면 | 244 px/m |

원단과 포장면은 미터 단위로 반복하고, 곡면 유리는 둘레 길이를 따라 U 좌표를 이어 붙였다. 큰 잎 덩어리는 구면 UV를 사용한다. 쇼윈도·포스터는 면 하나에 그림 전체가 대응한다. 원본 시트에서 타일을 잘라 각각 독립 이미지로 저장해 밉맵에서도 이웃 셀의 색이 섞이지 않는다. 표의 수치는 내보내기 직전 각 삼각형의 실제 면적과 UV 면적을 비교한 결과다. 재질별 10·50·90백분위수는 JSON에 기록했다.

웹 모델은 건물·구역 단위의 메시 그룹 38개로 정리했다. 단색 도료에는 작은 공용 팔레트 이미지를 사용한다. 275,049개 삼각형을 내보냈고, 위치 좌표를 그룹별로 양자화했다. 도시 전체 폭에서도 좌표 한 단계는 1.6 mm 이하다.

## 다시 생성하기

완성된 씬을 편집하려면 `.blend`를 바로 연다. 아래 명령은 이 프로젝트 폴더를 기준으로 원본 생성 스크립트를 다시 실행할 때 사용한다. 같은 이름의 생성 결과를 갱신하므로 수동 편집본은 별도 이름으로 보관한다.

```powershell
blender -b --factory-startup --python-exit-code 1 --python Source/build_scene.py
blender -b Scene/CoralQuay.blend --python-exit-code 1 --python Source/render_views.py
```

첫 명령은 동봉한 JPEG로 씬·GLB·카메라 설정·UV 보고서를 생성한다. 둘째 명령은 PNG 세 장과 웹용 WebP 세 장을 저장한다. 원본 시트의 크롭이나 색 변형을 바꾸려면 Pillow와 NumPy가 설치된 Python에서 `python Source/prepare_textures.py`를 먼저 실행한다.
