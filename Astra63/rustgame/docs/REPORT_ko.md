# Where the Rill Bends · 개울 마을 6.3 개선 보고서

[English](REPORT.md) · [한국어](REPORT_ko.md) · [日本語](REPORT_ja.md)  
[▶ 45초 본편](media/where-the-rill-bends.mp4) · [비교 슬라이더](compare.html#ko) · [물과 나무의 움직임 12초](media/detail-motion.mp4) · [실행 방법](../README.md)

[▶ 세 주민의 아침 보기](media/morning-rounds.mp4) · [주민 모델과 발걸음](#residents)

**다리를 건너면 우물이 보이고, 우물에서 네 집의 현관까지 길이 이어진다.** 6.2에서 다듬은 개울가의 눈높이를 지키면서, 카메라를 들어 올리면 마을 전체의 관계가 읽히도록 다시 설계했다. 이 문서의 게임 화면은 Windows용 Rust 렌더러에서 촬영했다.

## 1 · 원화 → 6.2 → 6.3

### 원화 · 개울가의 기준

시작점은 20 × 20 m 미니어처였다. 밝은 풀밭에서 드러난 흙을 지나 얕은 청록색 물로 내려갈 때, 세 가지 재질이 한 지형의 일부로 읽히는 것이 첫 목표였다. 아래 원화는 이 출발점을 기록한다.

![원화 · 개울가의 기준](../../../Astra62/rustgame/docs/reference/creek-village-target.png)

### 6.2 · 이전 버전의 물가

직전 버전은 맞은편 흙둑의 침식과 나무껍질, 벽의 노후감과 색보정을 차례로 다듬었다. 마을을 넓히면서 다시 풀 문제는 물이 꺾이는 곳의 늘어진 무늬와, 큰 가지와 잎이 한 덩어리처럼 움직이는 현상이었다.

![6.2 · 이전 버전의 물가](screens/6.2/brookside.png)

### 6.3 · 같은 자리에서 다시 본 물가

이전 카메라의 위치와 화각을 유지했다. 왼쪽 다리 너머로 목골조 집이 올라오고, 개울가 집 뒤로 농가가 보인다. 지형, 건물, 수목, 재질과 셰이더는 6.3에서 새로 만들었다.

![6.3 · 같은 자리에서 다시 본 물가](screens/6.3/brookside.png)

## 2 · 우물을 중심으로 한 마을

[나노바나나 3 배치 원화](design/village-ssot.png) · [사용자 제공 건물 시트](design/architecture.png) · [두 구상안의 생성 기록](design/README.md)

배치는 사용자가 지정한 나노바나나 3 조감도만 기준으로 삼았다. 구현 단계에서 중심 구역을 **40 × 40 m**로 정하고 경계 밖까지 숲과 언덕을 이었다. 왼쪽 상류에서 나무다리를 지나 오른쪽 참나무까지 물이 흐른다. 원형 돌바닥을 두른 우물에서 네 방향으로 갈라지는 흙길 사이에 울타리, 텃밭 두 곳과 작은 창고를 두었다.

![6.3 남쪽 조감도](screens/overview/village.png)

[평면](screens/6.3/plan.png) · [마을길](screens/6.3/lane.png) · [우물](screens/6.3/square.png) · [서쪽 목골조 집](screens/6.3/timber.png) · [동쪽 농가](screens/6.3/farm.png)

### 건물 일곱 개를 따로 보면

개별 시트를 따라 개울가 집은 장작더미와 긴 굴뚝, 서쪽 집은 석조 1층과 목골조, 북쪽 집은 쌍지붕창과 발코니, 동쪽 농가는 넓은 아치문과 통을 보관하는 차양으로 구별했다. 굽은 기와의 단면, 셔터와 경첩, 창가 화분, 우물의 밧줄과 두레박도 입체로 만들었다. 벽 하단에는 흙때와 벗겨진 회벽을 두고 덩굴은 모서리 위주로 제한했다.

![건물 일곱 개를 따로 보면](screens/overview/architecture.png)

같은 모델을 정투영으로 촬영한 검토용 시트다. 부재가 잘 보이게 항목별 방향과 화면에 맞춘 배율을 조정했다. 건물 사이의 실제 크기 비율은 위 조감도에서 확인할 수 있다.

## 3 · 물가와 나무에서 바뀐 점

| 관찰 지점 | 구현과 화면에서 확인할 점 |
| --- | --- |
| 풀과 흙, 물 | 지형과 수면이 같은 하천 단면을 사용한다. 풀숲 아래로 흙이 드러나고, 물에 잠긴 자갈 위로 깊이에 따른 색과 빛무늬가 이어진다. |
| 상류의 낙차 | 세 단의 기울기와 수평 길이를 다르게 만들었다. 물길을 따라 89개 선의 실제 3차원 거리를 각각 누적해 수직면에서 무늬가 늘어나는 문제를 줄였다. 포말과 물방울은 물이 부딪히는 지점에서 생긴다. |
| 몸통과 뿌리 | 물가 참나무의 몸통 아래쪽 단면을 여덟 뿌리와 공유하고 위쪽은 큰 가지 네 갈래로 이었다. 뿌리는 고정하고 수피 결은 굽은 표면을 따라 돌렸다. |
| 바람 | 나무 45그루의 관절 1,746개가 부모 가지의 회전을 물려받는다. 서로 다른 시차의 바람을 11번 샘플링해 가지가 휘었다 돌아오게 했다. 잎 끝의 떨림은 따로 더했다. |

| [세 단의 물길](screens/6.3/headwater.png) | [지금의 참나무 뿌리](screens/6.3/oak.png) |
| --- | --- |
| ![세 단의 물길](screens/6.3/headwater.png) | ![지금의 참나무 뿌리](screens/6.3/oak.png) |

[수관](screens/6.3/canopy.png) · [얕은 물](screens/6.3/shallows.png) · [물에서 본 폐허](screens/6.3/ruin-creek.png)

### 빛과 색

시작할 때 16방향에서 계산한 하늘 가시성으로 처마 밑과 수관 아래의 넓은 그늘을 잡았다. 매 프레임 12개 표본의 화면 공간 차폐와 움직이는 햇빛 그림자를 더한다. 밝은 부분을 부드럽게 압축한 뒤 **33³ 3D LUT**로 그늘의 채도를 낮추고 푸른 기를 남겼다. 기와색, 풀빛과 물빛은 각각 조정했다. 아래 UV 격자는 재질의 좌표를 보여 주며 표면색 단계에는 수면 합성이 남아 있다.

[무채색](screens/passes/clay.png) · [와이어프레임](screens/passes/wire.png) · [UV 격자](screens/passes/uv.png) · [표면색](screens/passes/albedo.png) · [조명](screens/passes/light.png) · [화면 차폐](screens/passes/ao.png) · [하늘 가시성](screens/passes/sky-visibility.png) · [최종](screens/passes/final.png)

## 4 · 일곱 컷에 맞춘 음악

6.2의 부드러운 건반 음색을 이어 새 곡 *Where the Rill Bends*를 썼다. 사장조 6/8박자, 4분음표 기준 분당 72박으로 한 마디가 2.5초다. 18마디에 건반, 리드 악기, 새소리, 나뭇잎과 물소리를 함께 배치했다. 게임에서는 **C** 키로 같은 카메라 연출과 음악을 재생한다. 자유 시점에서는 마지막 마디가 첫 마디로 이어지는 조용한 버전을 반복한다.

| 초 | 카메라 | 음악과 환경음 |
| --- | --- | --- |
| 0–5 | 물 건너 개울가 집 | 낮은 완전5도와 시–라–레 동기, 왼쪽의 새소리 |
| 5–11 | 세 단의 물길 | 건반이 물러나고 물보라 소리가 넓어진다 |
| 11–18 | 다리에서 덩굴이 덮인 아치로 | 물방울 사이로 리드 악기가 들어온다 |
| 18–24 | 뿌리에서 수관까지 | 올라가는 선율을 따라 물소리가 잎 소리로 바뀐다 |
| 24–31 | 세 집을 가로지르는 이동 | 도입부 동기가 돌아오고 높은 음이 답한다 |
| 31–38 | 우물 둘레를 도는 장면 | 두레박 아래 물소리와 잠시 스치는 다단조 |
| 38–45 | 마을 전경으로 상승 | 42.5초에 으뜸음 솔에 도착하고 43초부터 2초간 소리가 잦아든다 |

[카메라](../src/camera.rs) · [악보와 믹스](../tools/music/README.md) · [Film WAV](../assets/audio/film.wav) · [Loop WAV](../assets/audio/village.wav)

## 5 · 같은 카메라로 보는 열 장면

6.2의 초점 위치, 거리, 방위와 고도, 44° 화각을 유지한 1,200 × 800 화면이다. 집과 창고, 참나무가 이동했기 때문에 같은 물체가 중앙에 오지 않을 수 있다. 표의 0번은 예전 흙둑이다. 게임의 0 키는 옮긴 참나무를 중심에 놓는다.

| 번호 | 시점 | 6.2 | 6.3 |
| --- | --- | --- | --- |
| 1 | 마을 | [PNG](screens/6.2/village.png) | [PNG](screens/6.3/village.png) |
| 2 | 얕은 물 | [PNG](screens/6.2/shallows.png) | [PNG](screens/6.3/shallows.png) |
| 3 | 개울가 집 | [PNG](screens/6.2/cottage.png) | [PNG](screens/6.3/cottage.png) |
| 4 | 창고 | [PNG](screens/6.2/shed.png) | [PNG](screens/6.3/shed.png) |
| 5 | 폐허 | [PNG](screens/6.2/ruin.png) | [PNG](screens/6.3/ruin.png) |
| 6 | 건너편 폐허 | [PNG](screens/6.2/ruin-creek.png) | [PNG](screens/6.3/ruin-creek.png) |
| 7 | 초원 | [PNG](screens/6.2/meadow.png) | [PNG](screens/6.3/meadow.png) |
| 8 | 상류 | [PNG](screens/6.2/headwater.png) | [PNG](screens/6.3/headwater.png) |
| 9 | 물가 | [PNG](screens/6.2/brookside.png) | [PNG](screens/6.3/brookside.png) |
| 0 | 옛 흙둑 | [PNG](screens/6.2/roots.png) | [PNG](screens/6.3/roots.png) |

[초기 6.3 모델 보존본](../../preserved/first-model/README.md) · 첫 실행 파일로 촬영한 뒤 소스에 일부 세부 모델을 더한 상태로 보존했다. 비교 화면에서는 초기 촬영 16장 중 구도를 바꾼 조감도를 빼고 15장을 같은 카메라로 대조할 수 있다.

## 6 · 검증과 남은 차이

- **테스트 10개 통과**. 전체 삼각형 1,700,785개 중 면적이 0인 면은 0개였다. 2,700프레임에서 관절 접점의 최대 간격은 0.00964 mm, 가지 길이 오차는 최대 0.00462 mm였다. 촬영 중 카메라와 지면의 최소 높이 차는 1.193 m였다.
- RTX 4060, Vulkan, 1,920 × 1,080에서 프레임 회수까지 포함한 240프레임 측정은 2.702초, 평균 88.83 fps였다. 실제 플레이 성능은 화면 크기와 시점에 따라 달라진다. Windows 창에서 8프레임 표시를 확인했다.
- 본편은 3,840 × 2,160에서 그린 뒤 1,920 × 1,080으로 축소했다. H.264 60 fps와 48 kHz 스테레오 AAC가 각각 45초다. 인코딩한 영상의 음량은 −17.6 LUFS다. 본편의 소리는 직접 확인했고 Windows 창 테스트는 음소거 상태였다. 12초 세부 영상은 고정 시점 네 곳을 3초씩 담은 무음 영상이다.

[자동 검사](validation/tests.log) · [성능](validation/benchmark.log) · [Windows](validation/windows.log) · [영상 정보](validation/film.json) · [검증 자료](validation/)

**남은 차이** · 남쪽 조감도에서는 실제 지형과 아치가 낙차 일부를 가린다. 가까운 폭포에는 밝은 띠가 남는다. 굴절과 수중 빛무늬는 셰이더로 근사했고 평면 반사는 상류에서 약해진다. 하늘 차폐는 고정이며 먼 숲은 단순화했다. 잔뿌리와 잔가지 일부는 주변 메시와 겹쳐 연결된다.

## 7 · 사용자 프롬프트 요약

사용자는 풀과 흙이 물에 닿는 부분을 자연스럽게 만들고, 화사한 색은 살리되 암부 채도를 낮춰 달라고 했다. 이어 뿌리 연결과 수피, 노후한 건물, 폐허, 바람, 색보정과 잔잔한 음악을 요청했다.

6.3의 핵심 지시는 “모델링은 완전히 새로 한다 텍스쳐링이나 셰이더 까지”, “가지기반으로 자연스럽게 흔들리게”, “다른 집 3채”, “중앙에 우물”이었다. 이후 45초에 맞춘 작곡과 연출, 배치 원화 지정, 건물 시트 적용, 초기 파일 보존을 요청했다.

[사용자 지시 전체 흐름](PROMPTS.md#ko) · [텍스처 생성문](../assets/materials/SOURCES.md) · [건물](../src/buildings.rs) · [나뭇가지](../src/trees/rig.rs) · [물길](../src/brook.rs) · [색보정 LUT](../assets/grade/Rill.cube) · [WGSL](../src/village.wgsl)

<a id="residents"></a>

## 8 · 마을 사람들의 아침

[45초 영상 보기](media/morning-rounds.mp4) · [복식 시안과 생성문](design/villagers/README.md) · [카메라 연출](../src/morning.rs) · [우물 광장 전후 슬라이더](compare.html#ko/residents)

| 주민을 넣기 전 게임 화면 | 복식 시안으로 생성한 이미지 | 주민을 넣은 게임 화면 |
| --- | --- | --- |
| [![이전 광장](design/villagers/square-capture.png)](design/villagers/square-capture.png) | [![복식 시안](design/villagers/square-villagers-v1.png)](design/villagers/square-villagers-v1.png) | [![주민이 있는 광장](screens/residents/well.png)](screens/residents/well.png) |

양쪽은 우물 카메라로 게임 시작 3초 시점에 촬영했다. 가운데 시안에서 옷 색과 실루엣, 인물의 비례를 가져왔다. 세 사람은 각각 고유한 3D 모델과 관절 20개를 쓴다. 짐을 든 손은 손잡이를 따라가고, 발은 화면에 보이는 흙길과 돌바닥, 다리의 실제 높이를 따라간다.

| [약초상](screens/residents/herbalist.png) | [물 운반인](screens/residents/carrier.png) | [농부](screens/residents/farmer.png) |
| --- | --- | --- |
| ![땋은 머리와 약초 바구니](screens/residents/herbalist.png) | ![한 손에 든 나무 물통](screens/residents/carrier.png) | ![밀짚모자와 채소 상자](screens/residents/farmer.png) |
| 서쪽 길과 북쪽 집, 우물 · 60.9초 | 개울가 집과 다리, 폐허의 아치, 우물 · 55.6초 | 동쪽 농가와 텃밭, 광장 · 46.3초 |

세 사람은 각자 정해진 경로를 반복하면서 중간에 멈추고 주변을 돌아본다. 물건은 계속 들고 다닌다. **R**로 한 명씩 따라가거나 **N**으로 주민 중심의 13컷 영상을 볼 수 있다. 기존 음악에 맞춰 컷마다 마을의 시점을 골랐다. 운반인을 가까이 보여주는 네 번째 컷은 조금 느리게 재생한다.

| 5~7.5초 · 개울가로 가는 길 | 24~26.5초 · 흙길에서 돌바닥으로 | 30.5~34.5초 · 텃밭 옆 |
| --- | --- | --- |
| ![물에 비친 장화와 파문](screens/residents/ripples.png) | ![약초상 발밑의 흙먼지](screens/residents/dust.png) | ![농부가 지나는 웅덩이](screens/residents/puddle.png) |

마른 흙을 디디면 먼지와 작은 흙 알갱이가 잠깐 떠오른다. 나무판자와 돌에는 먼지가 생기지 않는다. 길 위 웅덩이 네 곳은 하늘을 비추고, 화면 안에 보이는 장화나 울타리는 화면의 깊이 정보를 이용해 반사한다. 화면 밖으로 나간 물체의 반사는 하늘로 이어진다. 발이 물에 닿으면 물방울이 튀고 잔물결이 퍼지다 사라진다. 오른쪽 사진은 같은 웅덩이를 별도 카메라로 가까이 찍었다.

[지붕 위 굴뚝 연기](screens/residents/chimney.png) · [바람에 흔들리는 빨래](screens/residents/washline.png) · [울타리에 앉은 제비](screens/residents/swallows.png) · [물가를 나는 제비](screens/residents/flight.png)

155초 동안 초당 60회 보행 자세를 검사했다. 두 주민이 가장 가까워진 거리는 2.00m였다. 양쪽 신발에서 지면과 가장 가까운 지점의 높이 차는 −7.8~+15.6mm였다. 별도로 90초 동안 확인한 결과 웅덩이 네 곳 모두에서 발 디딤을 감지했다. 앞 절의 성능 측정과 기존 영상은 주민을 추가하기 전의 기록이다.

[보행과 지면 반응 테스트](validation/residents.log) · [Windows 실행 확인](validation/residents-windows.log) · [1080p 60fps 영상과 스테레오 오디오](validation/morning.json) · [동선](../src/people/walk.rs) · [발과 지면의 접촉](../src/people/footing.rs)
