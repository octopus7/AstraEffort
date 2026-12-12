# Rust Nature

[`rustgame`](../rustgame)의 환경 메시를 한 화면에 여덟 개씩 펼쳐 보는 Rust 렌더링 쇼케이스입니다. 첫 화면에서 모델을 클릭하면 삼각형 수와 재질 수, 미터 단위의 크기를 확인할 수 있습니다.

![Rust Nature 첫 화면](docs/selection.png)

## 실행

Windows에서 Vulkan 또는 DirectX 12를 지원하는 GPU와 Rust 2024 에디션을 지원하는 도구 모음을 사용합니다. 이 폴더에서 실행합니다.

```powershell
cargo run --release --locked
```

같은 장면을 두 그래픽 API에서 대조하려면 실행 전에 PowerShell에서 `$env:WGPU_BACKEND = "dx12"` 또는 `$env:WGPU_BACKEND = "vulkan"`을 지정합니다. 환경 변수를 지정하지 않으면 자동으로 선택합니다.

빌드 후에는 `target\release\rustnature.exe`를 바로 실행할 수 있습니다. 절차적 메시 생성 코드와 [재질 텍스처 두 장](assets/materials/SOURCES.md)을 포함하고 있어 실행 시 원본 프로젝트가 필요하지 않습니다.

## 1분 자동 전시

[Classic 20장면](docs/reel.png) · [Encore 20장면](docs/encore.png) · [Fields 20장면](docs/fields.png)

왼쪽 위 로고 옆의 재생 삼각형이나 `D`로 시작합니다. 낮의 참나무와 꽃양귀비밭에서 달빛 아래의 등대까지 20개 모델을 3초씩 보여 줍니다. 전시 중 클릭이나 `Enter`로 조명과 각도를 유지한 채 해당 모델을 살펴볼 수 있습니다. `Space`는 일시정지, `←`와 `→`는 장면 이동입니다. 감상 중 `Esc`를 누르면 재생 전에 보던 화면으로 돌아갑니다.

`E`는 벚꽃, 꽃양귀비와 녹차밭에서 출발해 교통수단을 거쳐 야간 관람차로 끝나는 **Encore**를 재생합니다. `D`로 시작하는 **Classic**과 재생 중에도 서로 전환할 수 있습니다. 재생 중인 코스의 키를 다시 누르면 원래 화면으로 돌아갑니다.

작물 전시 **Fields**는 `G`로 시작합니다. 여덟 가지 밭에서 전체 모양과 식물의 세부를 번갈아 보여 줍니다. 근접 화면에서는 글자를 숨깁니다. 클릭하거나 `Enter`를 누르면 같은 밭을 개별 보기 배율로 엽니다. **Index** 상단의 재생 버튼 세 개로도 코스를 고를 수 있습니다.

`--tour`, `--encore`, `--fields`는 각 코스를 바로 시작합니다. 실시간 재생과 장면별 PNG에는 FFmpeg가 필요 없습니다. `--reel`은 같은 3D 장면을 화면 밖에서 한 프레임씩 렌더링하고 장면 사이를 0.25초 동안 겹쳐 전환합니다. MP4 인코딩에는 PATH에서 실행 가능한 FFmpeg와 libx264가 필요합니다. 이미 있는 동영상은 덮어쓰지 않습니다.

```powershell
cargo run --release --locked -- --tour
cargo run --release --locked -- --encore
cargo run --release --locked -- --reel target/Fields.mp4 --fields --music --size 3840x2160
cargo run --release --locked -- --reel target/Encore.mp4 --encore --music
cargo run --release --locked -- --storyboard target/board --size 960x540
cargo run --release --locked -- --reel target/RustNature.mp4 --music --size 1920x1080 --fps 30
cargo run --release --locked -- --reel target/clean.mp4 --clean --size 1280x720 --fps 24
```

기본 출력은 1920 × 1080, 초당 30프레임입니다. 영상과 장면별 PNG는 640 × 360부터 3840 × 2160까지 짝수 변의 16대9 해상도를 지원합니다. `--clean`은 제목과 캡션을 빼고 모델을 가운데에 둡니다. 영상의 프레임 수는 초당 12~60으로 지정할 수 있습니다.

기본 영상은 무음입니다. `--music`을 덧붙이면 [20마디의 오리지널 연주곡과 편곡](src/capture/reel/score.rs)을 Rust에서 48 kHz 스테레오로 합성하고 FFmpeg로 AAC 인코딩합니다. 장면마다 한 마디씩 진행합니다. Fields는 Classic의 선율을 다르게 편곡했습니다. 재생 중인 앱의 소리나 별도 음원 파일은 사용하지 않습니다. 인코딩 중 출력 폴더에 생성하는 약 22 MiB의 임시 오디오는 인코더가 닫히면 삭제합니다.

## 전시 구성

[전시별 첫 페이지를 한 장에서 보기](docs/overview.png) · [전체 224점 아이콘](docs/icons.png)

| 탭 | 수량 | 주요 항목 |
| --- | ---: | --- |
| Trees | 48 | 바람에 반응하는 나무 45개, 원경용 나무 3개 |
| Meadow | 8 | 풀, 루핀, 데이지, 관목, 텃밭 |
| River | 8 | 여울과 낙차 구간, 물웅덩이, 둑, 바위와 자갈 |
| Structures | 8 | 건물과 유적, 우물, 다리 |
| Objects | 16 | 나무통, 등불, 빨랫줄, 바구니, 물통, 채소 상자, 건축 부품 |
| Details | 8 | 잎 무리와 잔가지, 꽃, 양배추, 토마토, 금빛·상아색 나비, 흩날리는 잎 |
| Crops | 24 | 꽃양귀비, 녹차, 밀, 라벤더, 해바라기, 청보리, 유채, 메밀의 밭·군락·개별 식물 |
| Travel | 8 | 보물 상자, 손수레, 배낭, 텐트, 이정표, 나침반, 랜턴, 지도 수첩 |
| Workshop | 8 | 물약, 수정, 모래시계, 망원경, 무쇠 솥, 양팔저울, 축음기, 천체 모형 |
| Harbor | 8 | 목선, 등대, 구명환, 조타륜, 통발, 부두, 종 부표, 범선 |
| Street | 8 | 음료 자판기, 바구니 자전거, 신호등, 공원 벤치, 공중전화 부스, 가로등, 소화전, 우편함 |
| Harvest | 16 | 포도, 딸기, 호박, 사과, 옥수수, 벼, 당근, 목화의 재배지와 수확물 |
| Cafe | 8 | 라테, 크루아상, 레버식 에스프레소 머신, 딸기 케이크, 와플, 시트러스 에이드, 수동 그라인더, 아이스크림 콘 |
| Retro | 8 | 아케이드 게임기, 목재 TV, 카세트 데크, 즉석카메라, 롤러스케이트, 캔디 자판기, 선풍기, 다이얼 전화기 |
| Garden | 8 | 레몬나무, 버섯이 핀 통나무, 수련 수반과 비단잉어, 등나무 아치, 장미 화병, 파리지옥, 단풍 분재, 수국 |
| Farm | 8 | 풍차, 물뿌리개, 벌통, 원형 볏짚 단, 물레방아, 과수원 트랙터, 우유통, 유리 온실 |
| Grove | 8 | 벚나무, 코코넛야자, 수양버들, 눈 덮인 전나무, 자작나무, 대나무, 바나나, 바오바브 |
| Transit | 8 | 증기기관차, 지게차, 우편 스쿠터, 케이블카, 열기구, 2층 버스, 택시, 캠핑카 |
| Carnival | 8 | 관람차, 팝콘 수레, 인형 뽑기, 서커스 천막, 회전 그네, 경품 돌림판, 매표소, 범퍼카 |

총 224개 항목에 같은 생성기에서 만든 변형과 식물의 일부를 분리한 표본도 포함합니다. 첫 탭인 **Selection**은 이 중 여덟 개를 다시 보여 줍니다. 사람과 새의 메시, 애니메이션 및 마을 전체 배치는 제외했습니다.

각 칸에 독립적인 직교 카메라와 그림자를 사용합니다. 모델별로 화면을 채우는 배율이 달라 실제 크기는 [개별 보기](docs/oak.png)의 수치로 비교할 수 있습니다. 물은 원본의 유속과 파도, 거품을 활용하며 수심과 하늘색으로 물빛을 근사합니다. 주변 장면의 반사와 굴절은 계산하지 않습니다.

## 전시 찾기

상단의 **Index** 또는 `/`로 목록을 열고 한국어 검색어나 영어 모델명, 탭 이름을 입력합니다. [놀이공원 검색 화면](docs/index-ko.png)처럼 한국어 검색 결과에는 한글 이름도 함께 나옵니다. `양귀비밭`, `녹차 군락`, `인형 뽑기` 등을 입력해 보세요. 한글 표시에는 Windows에 설치된 맑은 고딕을 사용합니다. **65 interactive**를 누르거나 `조작`을 검색하면 조작 가능한 65점이 나옵니다. `tea`는 차밭, 차나무, 차꽃을 모두 찾고 `tea plant`는 개별 표본을 찾습니다. `interactive`를 입력하면 조작 가능한 소품만 보입니다. 방향키로 결과를 고르고 `Enter`로 엽니다. `Delete`는 검색어를 지우고 `Esc`는 보던 화면으로 돌아갑니다.

화면 폭에 따라 일부 탭만 표시됩니다. 상단 꺾쇠를 누르면 숨겨진 탭으로 이동합니다. **Selection**에서 개별 보기를 연 뒤 **View in** 링크를 누르면 원래 탭에서 해당 모델을 이어서 살펴볼 수 있습니다.

## 경작지

![작물 8종의 실제 밭 렌더링](docs/crops.png)

**Crops**에서 작물을 클릭한 뒤 왼쪽의 **Field**, **Cluster**, **Plant**를 눌러 같은 종류를 세 가지 크기로 비교합니다. 단계마다 별도의 메시를 사용합니다. 한 포기에서는 꽃술이나 낟알을 살펴볼 수 있고 밭에서는 바람이 이랑을 따라 지나가는 모습을 볼 수 있습니다. 같은 형태의 식물은 GPU가 메시 한 개를 크기, 색, 방향을 바꿔 여러 번 그립니다.

치수는 바람이 불기 전 메시의 X·Y·Z축 최소·최대 좌표로 측정합니다. 밭에서는 흙 단면과 식물을 모두 포함합니다. 표시되는 삼각형 수는 반복 배치한 개체까지 합친 값입니다.

[4K 원본에서 잘라 본 작물 8종의 중앙 부분](docs/pixels.png)에서 꽃양귀비의 꽃술, 녹차 새순, 밀과 청보리의 겹쳐진 낟알, 라벤더의 꽃받침, 해바라기 씨앗의 나선, 유채와 메밀의 꽃잎을 확인할 수 있습니다. 각 부분은 448 × 336픽셀로 확대나 축소 없이 배치했습니다.

### 영화와 광고용 작물 추천

![꽃양귀비, 녹차, 밀, 라벤더, 해바라기, 청보리, 유채, 메밀의 조명별 렌더](docs/fieldguide.png)

이미지 순서는 위에서 아래로, 각 줄의 왼쪽부터입니다. 밭 전체의 리듬을 살릴 때는 녹차와 라벤더를, 가까이에서 바람과 질감을 보여 줄 때는 꽃양귀비와 밀을 추천합니다.

| 작물 | 어울리는 장면과 이유 | Crops 번호 | 조명 | 좌우 회전 / 고도 변화 |
| --- | --- | ---: | --- | --- |
| 꽃양귀비 | 회상 장면에서 역광을 받은 얇은 꽃잎과 고개를 숙인 봉오리를 번갈아 강조 | 9 | Sunset | −18° / +1° |
| 녹차 | 음료 광고의 첫 장면에서 굽은 차나무 이랑을 위에서 내려다보며 이동 | 2 | Daylight | −6° / +14° |
| 밀 | 제빵 광고나 수확 장면에서 따뜻한 빛에 겹쳐 보이는 이삭을 근접 촬영 | 11 | Sunset | +10° / −7° |
| 라벤더 | 향수 광고에서 부드러운 그림자와 보랏빛 고랑으로 시선을 안쪽으로 유도 | 4 | Overcast | −12° / +8° |
| 해바라기 | 여름 장면에서 한 송이의 짙은 꽃심과 노란 꽃잎을 화면 중심에 배치 | 21 | Daylight | −15° / +3° |
| 청보리 | 바람을 보여 주는 전환 장면에서 낮은 시선으로 잎이 기우는 방향을 따라가기 | 6 | Daylight | −22° / −9° |
| 유채 | 봄 여행 광고에서 노란 꽃 무리 사이로 초록 줄기가 드러나는 구도 | 15 | Daylight | +7° / −2° |
| 메밀 | 밤 풍경에서 흰 꽃이 푸른 달빛을 받는 부분과 짙은 잎의 명암 대비 | 8 | Moonlight | +15° / +8° |

표의 번호는 `--inspect`, 조명은 `--light`, 두 각도는 각각 `--yaw`와 `--pitch`에 넣습니다. 녹차밭은 다음과 같이 재현합니다.

```powershell
cargo run --release --locked -- --capture target/crop-study --tab Crops --inspect 2 --light Daylight --yaw -6 --pitch 14 --size 1280x800 --clean
```

## 수확물

![재배지 여덟 곳](docs/harvest.png)

![수확물 여덟 점](docs/harvest-2.png)

**Harvest**에서 한 항목을 선택하고 **Plot**과 **Picked**로 재배지와 수확물을 오갑니다. 예를 들어 사과 과수원에서 **Picked**를 누르고 `O`를 누르면 사과 단면과 씨를 볼 수 있습니다. 옥수수는 껍질 일곱 장을 오므렸다 펼 수 있습니다. 검색창에서 `harvest picked`를 입력하면 수확물만 모아 볼 수 있습니다.

논은 모종과 푸른 벼, 익은 벼를 세 단에 나눠 전시합니다. 물높이는 각 논둑 안에서 일정하고 일렁이는 하늘빛과 물속의 빛무늬는 셰이더로 표현합니다. 당근은 흙 단면에도 뿌리를 보여 줍니다. 목화의 잔섬유는 개별 표본에서만 그립니다.

```powershell
cargo run --release --locked -- --capture target/harvest --tab Harvest --all --inspect 6,12,13 --pose 1
```

## 여행 소품

![여행 소품 여덟 점](docs/travel.png)

**Travel**에서 보물 상자, 손수레, 나침반, 랜턴, 지도 수첩을 개별 보기로 열면 왼쪽에 조작 버튼이 나타납니다. 버튼이나 `O` 키로 상자 뚜껑, 수레 뒤판, 나침반 덮개, 랜턴 불빛, 수첩 표지를 조작합니다. 움직이는 동안에도 해당 부품을 포함한 현재 크기로 구도와 치수를 계산합니다.

랜턴은 불꽃과 유리의 광택을 시선 방향에 맞춰 셰이더로 그립니다. 주변 부품에 비치는 빛은 거리와 각도에 따라 감쇠합니다. 이 작은 광원에는 별도 그림자나 유리 굴절 계산이 없습니다. 지도는 두 페이지의 UV를 이어 해안선과 등고선, 이동 경로를 그렸습니다.

## 공방

![공방의 도구와 기계 여덟 점](docs/workshop.png)

**Workshop**에서는 `O`로 물약의 수위, 수정과 태양의 밝기, 망원경 각도, 솥의 열기, 저울추 위치, 축음기 바늘을 조절합니다. 음반은 바늘을 들어도 회전합니다. 소리는 재생하지 않습니다. 모래시계는 18초마다 자동으로 뒤집힙니다.

유리의 반사와 약병 속 액체의 수면은 셰이더로 근사합니다. 투명 부품은 앞면을 별도로 그리며 여러 겹의 굴절과 증기 속 빛의 산란은 계산하지 않습니다. 모래는 위아래 부피에 맞춰 표면 높이를 구합니다. 천체 모형의 크기와 공전 속도는 전시용으로 조정했습니다. 복잡한 관절을 사용하는 소품은 정지 상태를 기준으로 치수를 표시합니다.

```powershell
cargo run --release --locked -- --capture target/workshop --tab Workshop --all --inspect 3,5,6,8 --time 8
```

## 항구

![항구 소품과 배 여덟 점](docs/harbor.png)

**Harbor**에서 목선의 노를 펼치거나 등대와 부표의 신호등을 끄고 켤 수 있습니다. 조타륜을 돌릴 때 흰 줄을 감은 손잡이와 뒤쪽 계기판을 비교해 보세요. 통발은 덮개를 열면 안쪽 그물이 드러납니다. 범선의 큰돛은 아래쪽 가로대와 함께 돌아가고, 삼각형의 세 변은 고정된 채 안쪽 천이 바람에 부풀어 오릅니다.

부두는 양쪽을 이어 붙일 수 있는 3.6 m 구간입니다. 부표에는 수면 단면이 포함됩니다. 물결과 부표가 파장과 속도를 공유하며, 부표는 중앙의 높이와 둘레 여덟 지점의 평균 기울기를 따릅니다. 거품과 물속의 빛은 표면 무늬로 표현합니다. 유체와 물체 사이의 힘이나 수중 굴절은 계산하지 않습니다.

```powershell
cargo run --release --locked -- --capture target/harbor --tab Harbor --all --inspect 1,4,5,7,8 --pose 1
cargo run --release --locked -- --capture target/keel --tab Harbor --inspect 1 --pitch -85 --clean
```

## 거리 소품

![거리 소품 여덟 점](docs/street.png)

**Street**에서는 `O`로 자판기의 캔을 꺼내거나, 자전거의 페달을 돌리거나, 신호등을 바꿀 수 있습니다. 벤치에 놓인 신문을 펼치고, 전화 부스의 문을 열고, 가로등을 끄고, 우편함에서 편지를 꺼내 보세요. 소화전은 고정된 형태입니다.

자전거의 체인 82마디는 두 톱니의 공통 접선과 원호를 따라 움직입니다. 뒷바퀴의 회전각은 페달 회전각의 2.5배입니다. 신호등의 조명은 노란 렌즈를 거쳐 이동합니다. 작은 글자와 표시는 메시로 직접 그린 장식이며 신문 본문은 줄무늬로 표현했습니다.

```powershell
cargo run --release --locked -- --capture target/street --tab Street --all --inspect 1,2,4,5,8 --pose 1
cargo run --release --locked -- --capture target/signal --tab Street --inspect 3 --pose 0.5 --light Moonlight
```

## 카페

![카페 소품과 디저트 여덟 점](docs/cafe.png)

**Cafe**에서 `O`를 누르면 라테의 우유 무늬가 바뀝니다. 에스프레소 머신은 레버를 내리고 추출한 커피로 잔을 채웁니다. 수동 그라인더는 손잡이가 돈 다음 서랍을 엽니다. 이 두 소품에서는 다시 누르면 즉시 처음 상태로 돌아갑니다.

에스프레소의 두 줄기는 잔의 수면을 따라 짧아집니다. 탄산음료에서는 얼음과 액체, 외벽, 물방울을 차례로 그려 투명도를 근사합니다. 실제 물이나 얼음에 의한 굴절은 없습니다. 와플의 홈, 말린 반죽, 아이스크림 콘의 격자는 메시로 만들어 점토 모드에서도 확인할 수 있습니다.

```powershell
cargo run --release --locked -- --capture target/cafe --tab Cafe --all --inspect 1,3,7 --pose 0.6
```

## 레트로 소품

![레트로 소품 여덟 점](docs/retro.png)

**Retro**의 여덟 소품은 모두 `O`로 조작합니다. 게임기의 전원을 끄거나 TV 다이얼을 돌려 시험 화면으로 바꿀 수 있습니다. 굽은 화면에 보이는 석양과 도로, 해안 풍경은 셰이더로 그립니다. 즉석카메라는 플래시가 한 번 터지고 사진이 천천히 나타납니다. 카세트 데크는 테이프를 꺼내면 릴이 멎습니다. 오디오는 재생하지 않습니다.

롤러스케이트의 네 바퀴는 각각의 차축을 따라 회전합니다. 캔디 자판기의 손잡이를 돌리면 덮개가 열리고 사탕이 받침대에 떨어집니다. 선풍기는 좌우 회전 중에도 각도를 올릴 수 있습니다. 전화기는 다이얼이 돌아가도 아래쪽 숫자판이 고정됩니다. 사탕 배출과 다이얼의 복귀는 미리 정한 궤적을 따릅니다.

```powershell
cargo run --release --locked -- --capture target/retro --tab Retro --all --inspect 1,2,4,6 --pose 1
cargo run --release --locked -- --capture target/flash --tab Retro --inspect 4 --pose 0.169 --light Moonlight
```

## 정원

![정원 표본 여덟 점](docs/garden.png)

**Garden**의 수련과 장미는 `O`로 꽃잎을 접고 펼 수 있습니다. 파리지옥은 좌우 잎이 접히며 가장자리 돌기가 엇갈립니다. 등나무의 늘어진 꽃송이와 수국의 꽃차례는 여러 번 배치한 작은 메시로 그립니다.

수반에는 비단잉어 세 마리가 헤엄칩니다. 머리부터 꼬리까지 관절 열 개씩을 두고 꼭짓점마다 인접한 두 관절의 움직임을 섞었습니다. 물결은 반사 방향과 빛무늬에 반영합니다. 물고기는 정해진 경로를 따라 움직이며 수면 굴절은 계산하지 않습니다.

```powershell
cargo run --release --locked -- --capture target/garden --tab Garden --inspect 3,5,6 --pose 1
cargo run --release --locked -- --capture target/lilies --tab Garden --inspect 3 --clean --time 7 --pitch 33
```

## 농장

![농기계와 농장 소품 여덟 점](docs/farm.png)

**Farm**의 풍차와 물레방아는 자동으로 돌아갑니다. `O`로 풍차의 돛을 걷거나 물뿌리개를 기울입니다. 벌통은 뚜껑이 올라간 뒤 벌집 틀이 드러납니다. 트랙터의 앞바퀴는 두 차축의 연장선이 같은 회전 중심을 지나도록 각도가 달라집니다. 우유통의 뚜껑과 온실의 양쪽 환기창도 열 수 있습니다.

물레방아의 날개 끝 속도는 수면의 기준 유속에 맞췄습니다. 수면과 양쪽 단면은 경계 꼭짓점과 파도 계수를 공유합니다. 물뿌리개의 물방울은 중력 가속도를 적용해 바닥까지 움직이며 공기 저항이나 바닥에 고이는 물은 계산하지 않습니다.

```powershell
cargo run --release --locked -- --capture target/farm --tab Farm --all --inspect 2,3,6,8 --pose 1
```

## 수목과 열대 식물

![벚나무, 야자수, 수양버들, 눈 덮인 전나무, 자작나무, 대나무, 바나나와 바오바브](docs/grove.png)

**Grove**는 나무의 전체 형태를 비교하는 전시입니다. 벚꽃이 떨어지고 수양버들의 가지 끝이 바람에 흔들립니다. 확대하면 야자나무의 갈라진 잎과 열매, 대나무의 마디와 죽순, 바오바브의 주름진 밑동을 볼 수 있습니다. **Silver birch**를 열고 `O`를 누르면 단풍에서 여름 잎으로 바뀝니다. **Banana plant**에서는 익은 열매와 초록색 열매를 전환합니다.

```powershell
cargo run --release --locked -- --capture target/grove --tab Grove --all --inspect 1,5,7 --size 1920x1080
cargo run --release --locked -- --capture target/green --tab Grove --inspect 5,7 --pose 1 --size 1920x1080
```

## 교통수단

![교통수단 여덟 점](docs/transit.png)

**Transit**에서 한 대를 열고 `O`를 누릅니다. 기관차는 전조등과 후미등이 꺼지고, 지게차는 팔레트를 들어 올립니다. 스쿠터의 우편함, 케이블카의 미닫이문, 버스의 접이문과 택시 앞문을 열 수 있습니다. 열기구는 불꽃이 사라지면서 착륙합니다. 캠핑카 지붕은 창이 달린 천막과 함께 올라갑니다.

기관차의 바퀴와 연결봉은 전시 위치에서 계속 움직입니다. 지게차는 팔레트가 올라간 높이의 절반만큼 도르래가 올라갑니다. 움직임은 렌더링을 위해 계산한 기구 동작입니다. 운전이나 충돌 물리는 포함하지 않습니다.

```powershell
cargo run --release --locked -- --capture target/transit --tab Transit --inspect 1,5 --light Moonlight --time 1.3 --clean
cargo run --release --locked -- --capture target/actions --tab Transit --inspect 2,3,4,6,7,8 --pose 1 --pitch 9
```

## 놀이공원

![놀이공원 기구와 소품 여덟 점](docs/carnival.png)

[야간 조명으로 본 모습](docs/carnival-night.png)

**Carnival**에서는 관람차의 좌석이 수평을 유지하고 회전 그네의 의자가 바깥으로 기울어지는 모습을 비교할 수 있습니다. 그네는 일정한 속도로 회전할 때의 각도를 줄 길이, 회전 반경, 중력 가속도로 계산합니다. 두 기구와 범퍼카의 조명은 `O`로 켜고 끕니다.

같은 키로 팝콘 수레의 유리문, 큰 천막의 커튼, 매표소의 셔터를 여닫습니다. 인형 뽑기는 집게를 내리고 곰 인형을 들어 올립니다. 경품 돌림판은 두 바퀴와 세 칸을 돌고 10번에 멈춥니다. `O`로 초기화한 뒤 같은 동작을 다시 볼 수 있습니다.

```powershell
cargo run --release --locked -- --capture target/fair --tab Carnival --light Moonlight --time 2.41
cargo run --release --locked -- --capture target/open --tab Carnival --inspect 2,3,4,7 --pose 1 --clean
```

## 스튜디오 조명

![달빛에서 본 공방 소품](docs/night.png)

하단의 조명 이름 또는 `L`로 맑은 낮 **Daylight**, 흐린 날 **Overcast**, 노을 **Sunset**, 달빛 **Moonlight**을 순환합니다. `,`와 `.`로 카메라를 고정한 채 광원과 그림자를 15°씩 회전합니다. `Space`로 시간을 멈추면 시점과 물체의 자세를 유지하며 조명을 비교할 수 있습니다.

일반·점토·조명 모드에서 조명을 적용합니다. 재질 색, UV, 와이어프레임, 차폐 검사는 동일한 조건을 유지하며 이때 조명을 조작하면 일반 모드로 돌아갑니다. 노을과 달빛에서는 켜진 소형 광원 근처의 밝은 부분을 화면에서 흐려 빛 번짐을 표현합니다. 바닥의 반사광과 가장자리의 푸른빛은 연출 효과입니다.

```powershell
cargo run --release --locked -- --capture target/night --tab Workshop --light Moonlight
cargo run --release --locked -- --capture target/dusk --tab Crops --inspect 1,4 --light Sunset --azimuth -30 --clean
```

### 조명 나란히 보기

![네 가지 조명으로 동시에 본 꽃양귀비밭](docs/compare.png)

개별 보기에서 **Compare lights** 또는 `C`를 누르면 같은 모델의 시점, 시간과 동작을 맞춘 네 칸이 열립니다. 끌어서 회전하거나 `O`로 조작하면 네 칸 모두에 반영됩니다. 조명을 하나 클릭하면 그 조명으로 돌아옵니다. `Esc`나 `C`는 표시된 조명을 유지하며 한 칸으로 돌아갑니다. 비교 중 `F`는 조명에 반응하는 일반·점토·조명 모드를 순환합니다.

`--compare`는 `--inspect`와 함께 사용합니다. 파일 이름에 `-lights`가 붙습니다. 네 칸은 각각 독립적인 1024 × 1024 그림자를 사용하므로 한 칸으로 볼 때와 그림자 가장자리가 조금 다릅니다.

```powershell
cargo run --release --locked -- --capture target/light-study --tab Crops --inspect 1,2 --compare
cargo run --release --locked -- --capture target/light-study --tab Travel --inspect 7 --compare --clean --size 1920x1080
```

## 조작

조작 가능한 모델을 열면 `O` 버튼 아래에 [동작 진행 막대](docs/pose.png)가 나타납니다. 막대를 클릭하거나 끌면 해당 시점의 동작만 멈춥니다. 바람이나 바퀴 회전까지 멈추려면 `Space`를 누릅니다. 중간 위치에서 `O`를 누르면 끝까지 이어 재생합니다. 표시되는 백분율은 시간 기준입니다. 46%는 `--pose 0.46`으로 지정합니다.

[지게차 동작을 46%로 고정한 네 조명 비교](docs/pose-lights.png)


| 입력 | 동작 |
| --- | --- |
| 모델 클릭 또는 휠 위로 | 개별 보기 |
| 왼쪽 드래그 | 목록 전체 또는 선택한 모델 회전. 아래쪽에서 바라보면 그림자를 받는 바닥이 숨겨짐 |
| 휠 / 오른쪽 드래그 | 개별 보기에서 확대·축소 / 화면 이동 |
| `1` – `9` / `Tab` | 앞쪽 탭 바로 선택 / 다음 탭 |
| `[` / `]` | 이전 탭 / 다음 탭 |
| `D` / `E` / `G` | 1분 자동 전시 Classic / Encore / Fields 시작 또는 이전 화면으로 복귀 |
| `I` 또는 `/` | 모든 탭과 모델을 검색하는 색인 열기 |
| `←` / `→` | 개별 보기에서 모델 이동, 목록에서 페이지 또는 탭 이동 |
| `↑` / `↓` | 같은 위치를 유지하며 페이지 전환. Crops는 밭·군락·한 포기를, Harvest는 재배지와 수확물을 전환 |
| `C` | 개별 보기에서 네 조명 비교 / 한 칸으로 복귀 |
| `O` | 조작 버튼이 있는 소품의 상태 전환 |
| `F` | 일반, 와이어프레임, 점토, UV 격자, 기본색, 조명, 차폐 순으로 전환 |
| `L` / `,` / `.` | 조명 전환 / 광원 왼쪽·오른쪽 회전 |
| `A` / `Space` | 자동 회전 전환 / 애니메이션 일시정지·재생 |
| `R` / `H` | 카메라와 광원 회전각 초기화 / 인터페이스 숨기기·표시 |
| `Esc` | 인터페이스 복원, 조명 비교 닫기, 목록 복귀, 프로그램 종료 순으로 동작 |

## 렌더링 확인

[Windows에서 검사한 범위와 결과](docs/validation.md)

아래 명령은 순서대로 GPU 검사를 포함한 테스트, 숨겨진 창에서 입력과 화면 출력 검사, 전체 목록과 개별 보기 및 렌더링 모드의 PNG 저장을 실행합니다. 캡처는 실시간 뷰어와 같은 렌더러로 1680 × 1050 해상도에서 생성합니다.

```powershell
cargo test --release --locked -- --include-ignored --nocapture
cargo run --release --locked -- --smoke
cargo run --release --locked -- --capture target/previews --all
```

특정 전시를 저장할 때는 탭 이름과 캡션의 번호를 지정합니다. 다음 명령은 첫 번째 작물의 밭, 군락, 한 포기를 저장합니다. `--clean`은 조작 UI를 감추며 `--yaw`와 `--pitch`는 기본 시점에서 회전할 각도(도), `--time`은 애니메이션 시각(초), `--zoom`은 배율입니다.

```powershell
cargo run --release --locked -- --capture target/poppy --tab Crops --inspect 1,9,17 --clean --yaw 20 --time 1.5
```

`--index`로 색인 첫 화면을, `--find 녹차` 또는 `--find tea`로 검색한 목록을 캡처할 수 있습니다. `--pose`는 소품 동작의 진행률입니다. 기본 상태가 0, 동작을 마친 상태가 1입니다. `--mode`로 화면 상단의 렌더링 모드 이름을 지정할 수 있습니다. `--size`에는 가로·세로를 각각 320~4096 픽셀로 지정합니다.

```powershell
cargo run --release --locked -- --capture target/travel --tab Travel --inspect 1,2,6,7,8 --pose 1 --size 1920x1080
cargo run --release --locked -- --capture target/journal --tab Travel --inspect 8 --pose 0.5 --mode Clay --clean
```

### 출력 화질

`--capture`, `--storyboard`, `--reel`은 기본적으로 출력 픽셀마다 네 곳에서 3D 장면의 색과 윤곽을 계산합니다. 4K에서도 같은 설정이 적용됩니다. `--samples 1`은 메모리 사용량을 줄이며 `--samples 16`은 얇은 풀잎과 금속선 등의 윤곽을 더 세밀하게 만듭니다. 16샘플은 긴 쪽이 2048픽셀 이하인 화면에 쓸 수 있습니다. 실시간 뷰어는 화면 크기에 맞춰 1샘플과 4샘플을 자동 선택합니다.

```powershell
cargo run --release --locked -- --capture target/uhd --tab Crops --inspect 1,2 --clean --size 3840x2160
cargo run --release --locked -- --capture target/fine --tab Crops --inspect 14,22 --clean --size 1920x1080 --samples 16
```

## 개별 PNG와 회전 촬영

`--transparent`는 UI와 배경, 바닥 그림자, 화면에 번지는 빛을 뺀 RGBA PNG를 만듭니다. 유리와 증기의 반투명도, 가느다란 식물의 가장자리를 유지합니다. 투명도와 곱하지 않은 RGB를 저장하므로 일반 이미지 편집기에서 바로 합성할 수 있습니다. `--inspect all`은 지정한 탭의 모든 개별 모델을 저장하며, 탭을 생략하면 대표 전시를 중복 처리하지 않고 모든 모델을 한 번씩 저장합니다.

```powershell
cargo run --release --locked -- --capture target/props --tab Street --inspect all --transparent --size 1024x1024
cargo run --release --locked -- --capture target/icons --inspect all --transparent --size 512x512
```

`A`로 돌리면 한 바퀴 전체에 들어맞는 일정한 배율을 유지합니다. 개별 모델에 `--turntable N`을 지정하면 같은 방식으로 한 바퀴를 N장으로 나눠 저장합니다. 각 프레임은 `0000`부터 시작하며 끝에서 첫 각도를 다시 찍지 않습니다. 기본은 촬영 시각 고정이며 `--duration 6`은 회전 중 애니메이션을 6초만큼 진행합니다. 애니메이션 주기가 회전 시간과 다르면 동작이 이음새에서 이어지지 않습니다.

```powershell
cargo run --release --locked -- --capture target/turn --tab Street --inspect 2 --turntable 96 --size 1200x800
cargo run --release --locked -- --capture target/sand --tab Workshop --inspect 3 --turntable 144 --duration 6 --transparent
```

## 게임용 아이콘 시트

[`--atlas`로 내보낼 수 있는 전시 224점](docs/icons.png)을 개별 투명 PNG와 동일한 픽셀로 묶습니다. 새 폴더에 저장하면 이전 내보내기와 섞이지 않습니다.

```powershell
cargo run --release --locked -- --capture target/sprites --atlas
cargo run --release --locked -- --capture target/cafe-icons --atlas --tab Cafe --size 1024x1024
```

- 기본 크기는 512 × 512입니다. 한 줄에 8개, 한 장에 최대 64개를 담습니다. 1024 × 1024를 지정하면 한 줄에 4개, 한 장에 최대 16개입니다. 마지막 시트의 빈 행은 저장하지 않습니다.
- `catalog.csv`의 `collection`, `figure`, `name`은 전시의 탭, 해당 탭에서 1부터 매긴 번호, 이름입니다. `icon`은 개별 파일명이며 `atlas`는 시트 파일명입니다.
- `left_px`, `top_px`는 시트 왼쪽 위에서 오른쪽과 아래로 잰 픽셀 거리입니다. 첫 칸은 (0, 0)에서 시작합니다. `width_px`, `height_px`에는 투명 여백이 포함됩니다.
- `rest_width_m`, `rest_height_m`, `rest_depth_m`은 회전과 애니메이션을 적용하기 전 모델의 X, Y, Z 길이입니다. `triangles`는 인스턴스를 포함한 삼각형 수, `materials`는 모델에 사용한 재질 수, `action`은 첫 동작의 이름입니다. 아이콘에서 보이는 크기는 개별 카메라의 배율에 따라 달라집니다.
