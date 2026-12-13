# 雨上がり · Ameagari

**[테스트 페이지](https://ameagari-astra.pages.dev)**

[English](#english) · [한국어](#한국어) · [日本語](#日本語) · [실행 및 조작](#실행-및-조작) · [작업 시간](#작업-시간)

**프롬프트 출처** · [@norio의 X 게시물](https://x.com/norio/status/2132064425373016086)

각 언어의 마지막 Cloudflare Pages 항목은 이 프로젝트에서 추가로 요청한 배포 조건입니다.

각 언어의 코드 블록 오른쪽 위에 있는 복사 버튼으로 프롬프트 전체를 복사할 수 있습니다. 복사 버튼을 지원하는 Markdown 뷰어에서 열어 주세요.

## English

```markdown
# Prompt

Implement a complete, real-time 3D scene in Three.js that runs in a browser. Use **HDR-capable global illumination (GI, including indirect and bounced light)** to make the result as photorealistic and striking as possible.

## Setting and key elements

Set the scene on a **narrow residential lane in Japan just after the rain has stopped**.

Line both sides of the lane with closely spaced, older, two-story Japanese houses with tiled roofs, rendered mortar walls and timber siding.

**Capture the details of everyday life with care.** Include concrete block walls, wooden fences, gateposts with address plates, potted plants and shrubs at the entrances, outdoor air-conditioning units, rain gutters, downpipes and U-shaped roadside drainage channels.

Place concrete utility poles along the lane. Fill the overhead space with a dense network of crossing wires and service drops running to the houses.

Let large garden trees, including pines and broadleaf trees, reach out over the lane from between the houses.

At the far end of the gently curving street, show a single car with its headlights on.

Avoid uniform surfaces. Show **convincing signs of long use** through cracked and worn asphalt, rain streaks and dirt on exterior walls, and moss and weathering on boundary walls.

Give particular prominence to the strong, mirror-like reflections in wet asphalt and scattered puddles after the rain.

**Maximize differences in roughness** by contrasting these reflections with the matte textures of partially dry pavement, mortar and wood. Aim for the credibility of a real photograph.

## Lighting and atmosphere

Set the time at **dusk just after rain**, in the magic hour between golden hour and blue hour.

Create dimensional cumulus clouds catching the sunset, with a gradient from orange and pink through violet to deep blue.

Make the silhouettes of large garden trees, wires and rooftops stand out clearly against the sky.

Create strong color-temperature contrast between the cool, clear evening skylight and the following artificial lights.

- Retro streetlights along the lane
- Warm indoor light spilling from windows and entrances
- The headlights of the car at the end of the street

Show beautiful, elongated reflections and bounced light from the sky, streetlights and windows across the wet road and puddles.

## Camera and experience

Create **a walkable, true first-person experience**.

Aim for the sensation of wearing a body camera while walking down the lane after the rain.

Implement all of the following.

- A camera at a realistic eye height
- Subtle head bob while walking
- Wide-angle perspective
- Automatic exposure adjustment
- Subtle lens distortion
- Film grain

Use camera movement and post-processing to approach the raw, vivid texture of real footage.

## Development workflow and quality standards

### 1. Gather references

Actively collect the reference images you need and use visual understanding tools to study them.

### 2. Run the scene and verify it visually

Do not stop after writing the code.

Run the scene in a real browser, walk through it yourself, take screenshots from several viewpoints and evaluate the results visually.

Look especially for these problems.

- Incorrect scale relationships between objects and the surrounding space
- Blown highlights (white clipping)
- Loss of shadow detail (black crush)
- Objects floating above the ground
- Unnatural, conspicuously computer-generated details

Identify these issues and **iterate on the look development** until the scene approaches the references.

### 3. Use subagents and work in parallel

Make active use of as many subagents as you find useful.

Divide the work appropriately and run the following areas in parallel.

**① Rendering and lighting**

- Core rendering system
- HDR and global illumination
- Sky and cloud shaders

**② Residential architecture and terrain**

- Exterior structures of the houses
- Road surface
- Roadside gutters and drainage

**③ Environmental details and props**

- Utility poles
- Wires
- Streetlights
- Outdoor air-conditioning units
- Potted plants
- A car and other everyday props

**④ Textures and materials**

- Wet asphalt textures
- Original weathered exterior wall textures
- Roughness map generation

Coordinate these parallel tasks effectively to achieve **exceptional detail and visual density**.

## Additional requirements for Cloudflare Pages

- Prepare a web build for Cloudflare Pages and verify each deployed file against the platform's size limit. Keep the self-contained offline HTML out of the upload.
- Show the estimated download size on the welcome screen. Use a small, lossy copy of a pre-rendered view of the alley as a blurred background.
- Wait for the visitor to select “Download and start” before fetching the 3D code, HDR panorama or textures. Check the browser's network requests before and after the click.
```

## 한국어

```markdown
# 프롬프트

Three.js를 사용하고, **HDR을 지원하는 글로벌 일루미네이션(GI, 간접광·바운스 라이트)**을 적용하여 브라우저에서 실시간으로 작동하는, 가능한 한 포토리얼리스틱하고 인상적인 3D 씬을 완전한 코드로 구현해 주세요.

## 【배경 및 주요 요소】

배경은 **비가 갠 직후의 일본 주택가에 있는 좁은 골목길(생활도로)**로 설정해 주세요.

골목 양쪽에는 기와지붕, 모르타르 외벽, 목재 판자 외벽으로 이루어진 오래된 일본식 2층 주택들이 빽빽하게 늘어서 있어야 합니다.

콘크리트 블록 담장, 목재 울타리, 대문 기둥과 주소 표지판, 현관 앞의 화분과 관목, 에어컨 실외기, 빗물받이와 배수관, 측구(U자형 배수로) 등 **일상적인 생활감이 느껴지는 디테일을 철저하게 구현해 주세요.**

머리 위에는 콘크리트 전신주와 복잡하게 교차하는 전선 및 주택으로 연결되는 인입선을 촘촘히 배치해 주세요.

집들 사이에서는 커다란 정원수(소나무와 활엽수)가 골목 쪽으로 가지를 뻗도록 배치해 주세요.

완만하게 휘어지는 골목 끝에는 헤드라이트를 켠 자동차 한 대가 보이도록 구성해 주세요.

공간 전체가 균일하게 보이지 않도록 아스팔트의 균열과 마모, 외벽의 빗물 자국과 오염, 담장에 낀 이끼와 풍화 흔적 등 **실제로 오랜 시간 사용된 듯한 현실적인 흔적**을 표현해 주세요.

특히 비가 갠 뒤 젖은 아스팔트 도로와 곳곳에 생긴 물웅덩이에서 나타나는 강한 거울 반사를 강조해 주세요.

동시에 부분적으로 말라가는 포장도로, 모르타르, 목재 등의 무광택 질감과 대비되도록 **러프니스(Roughness) 차이를 극대화하여 실제 사진 같은 설득력**을 갖추도록 해 주세요.

## 【라이팅 및 대기 표현】

시간대는 **비가 갠 뒤의 해 질 녘**, 즉 골든아워에서 블루아워로 넘어가는 매직아워로 설정해 주세요.

하늘에는 석양빛을 받아 주황색, 분홍색, 보라색에서 짙은 파란색으로 이어지는 그라데이션을 가진 입체적인 적운(뭉게구름)을 배치해 주세요.

커다란 정원수와 전선, 지붕의 실루엣이 하늘을 배경으로 뚜렷하게 드러나도록 해 주세요.

차갑고 맑은 저녁 하늘의 환경광(앰비언트 스카이라이트)과 다음과 같은 인공조명 사이에 강렬한 색온도 대비를 만들어 주세요.

- 골목을 따라 배치된 복고풍 가로등
- 주택의 창문과 현관에서 새어 나오는 따뜻한 실내조명
- 골목 끝 자동차의 헤드라이트

이러한 하늘빛과 가로등, 창문에서 나오는 빛이 젖은 도로와 물웅덩이 위로 길게 뻗어 반사되는 아름다운 리플렉션과 바운스 라이트를 표현해 주세요.

## 【카메라 및 체험 설계】

**실제 1인칭 시점으로 걸어 다닐 수 있는 경험**을 구현해 주세요.

바디캠을 착용하고 비가 갠 골목을 직접 걸어 다니는 듯한 감각을 목표로 합니다.

다음 요소들을 구현해 주세요.

- 적절한 눈높이의 카메라 위치
- 걸을 때 발생하는 미세한 흔들림(헤드밥)
- 광각렌즈 특유의 원근감
- 자동 노출 조절(Auto Exposure)
- 미세한 렌즈 왜곡
- 필름 그레인

이를 통해 **거칠고 생생한 질감이 느껴지는 실제 촬영 영상에 가까운 카메라 움직임과 포스트 프로세싱**을 구현해 주세요.

## 【개발 워크플로 및 품질 기준】

### 1. 레퍼런스 확보

필요한 참고 이미지를 적극적으로 수집하고, 시각적 이해 도구를 활용해 주세요.

### 2. 실제 실행 및 시각적 검증

코드 작성만으로 작업을 끝내지 마세요.

실제로 브라우저에서 씬을 실행하고, 직접 걸어 다니며 여러 시점에서 스크린샷을 촬영해 시각적으로 평가해 주세요.

특히 다음과 같은 문제를 찾아내야 합니다.

- 공간과 오브젝트의 스케일이 맞지 않는 문제
- 라이팅에서 하이라이트가 날아가는 현상(화이트 클리핑)
- 어두운 영역의 디테일이 사라지는 현상(블랙 크러시)
- 오브젝트가 지면에서 떠 있는 현상
- CG 특유의 부자연스러운 표현

이러한 문제를 감지하고, 레퍼런스 이미지에 가까워질 때까지 **반복적으로 개선하는 룩뎁(Look Development) 작업**을 진행해 주세요.

### 3. 서브에이전트 활용 및 병렬 작업

서브에이전트는 원하는 만큼 적극적으로 활용해 주세요.

작업을 다음과 같이 적절히 분담하고 병렬화하세요.

**① 렌더링 및 라이팅**

- 렌더링 기반 시스템
- HDR 및 글로벌 일루미네이션
- 하늘과 구름 셰이더

**② 주택가 및 지형**

- 주택가의 건축물 외형 구조
- 도로 표면
- 측구 및 배수로

**③ 환경 디테일 및 프롭**

- 전신주
- 전선
- 가로등
- 에어컨 실외기
- 화분
- 자동차 등 다양한 소품

**④ 텍스처 및 머티리얼**

- 젖은 아스팔트 텍스처
- 풍화된 외벽의 오리지널 텍스처
- 러프니스 맵 생성

각 작업을 효과적으로 병렬 처리하여 **압도적인 수준의 디테일과 정보 밀도를 구현해 주세요.**

## 【추가 요청 · Cloudflare Pages 배포】

- Cloudflare Pages에 올릴 웹 빌드를 준비하고, 배포 파일 각각이 용량 제한을 충족하는지 확인해 주세요. 오프라인용 단일 HTML은 업로드에서 제외해 주세요.
- 첫 화면에서 예상 다운로드 용량을 알려 주세요. 미리 렌더링한 골목 이미지를 저용량으로 손실 압축하고 흐리게 처리해 배경으로 사용해 주세요.
- 방문자가 ‘다운로드 후 시작’ 버튼을 눌렀을 때 3D 코드, HDR 파노라마, 텍스처 다운로드를 시작해 주세요. 브라우저에서 클릭 전후의 네트워크 요청을 확인해 주세요.
```

## 日本語

```markdown
# プロンプト

Three.js を使用し、**HDR に対応したグローバルイルミネーション（GI、間接光・反射光）**を取り入れて、ブラウザ上でリアルタイムに動作する、可能な限りフォトリアルで印象的な 3D シーンを、完全なコードとして実装してください。

## 【舞台と主な要素】

舞台は、**雨が上がったばかりの日本の住宅街にある細い路地（生活道路）**としてください。

路地の両側には、瓦屋根、モルタルの外壁、木の板張りの外壁を持つ古い日本の二階建て住宅が、軒を連ねるように密集しています。

コンクリートブロック塀、木塀、門柱と住居表示板、玄関先の植木鉢や低木、エアコンの室外機、雨どいと縦どい、側溝（U 字溝）など、**日々の暮らしが感じられる細部まで徹底的に作り込んでください。**

コンクリート製の電柱を立て、頭上には複雑に交差する電線や各住宅へと伸びる引込線を密に張り巡らせてください。

家々の間から、松や広葉樹などの大きな庭木が路地に向かって枝を伸ばすように配置してください。

緩やかにカーブする路地の奥には、ヘッドライトを点けた車が一台見える構図にしてください。

空間全体が均一に見えないように、アスファルトのひび割れや摩耗、外壁の雨だれや汚れ、塀に生えた苔や風化の跡など、**長い年月をかけて実際に使い込まれたような痕跡**を表現してください。

特に、雨上がりの濡れたアスファルトや、ところどころにできた水たまりに映る、強い鏡面反射を強調してください。

同時に、乾き始めた舗装面やモルタル、木材などのマットな質感と対比させ、**ラフネス（粗さ）の差を最大限に引き出し、実写のような説得力**を持たせてください。

## 【ライティングと大気表現】

時間帯は**雨上がりの日暮れ時**、ゴールデンアワーからブルーアワーへと移り変わるマジックアワーに設定してください。

空には、夕日に照らされてオレンジ、ピンク、紫から濃い青へとグラデーションを描く、立体感のある積雲（綿雲）を配置してください。

大きな庭木や電線、屋根のシルエットが空を背景にくっきりと浮かび上がるようにしてください。

冷たく澄んだ夕空の環境光（スカイライト）と、次の人工照明との間に、強い色温度のコントラストを生み出してください。

- 路地に沿って並ぶレトロな街灯
- 住宅の窓や玄関から漏れる暖かな室内灯
- 路地の奥に見える車のヘッドライト

空の光や街灯、窓明かりが濡れた路面や水たまりの上に長く伸びて映り込む、美しい反射とバウンスライトを表現してください。

## 【カメラと体験設計】

**実際に一人称視点で歩き回れる体験**を実装してください。

ボディカメラを身に着けて、雨上がりの路地を自分の足で歩いているような感覚を目指してください。

次の要素を実装してください。

- 自然な目の高さに配置したカメラ
- 歩行時のかすかな揺れ（ヘッドボブ）
- 広角レンズ特有の遠近感
- 自動露出調整（オートエクスポージャー）
- わずかなレンズ歪曲
- フィルムグレイン

カメラの動きとポストプロセスを通じて、実際に撮影した映像のような、ざらつきのある生々しい質感を目指してください。

## 【開発ワークフローと品質基準】

### 1. リファレンスの収集

必要な参考画像を積極的に収集し、画像の内容を視覚的に分析できるツールを活用してください。

### 2. 実行と目視検証

コードを書いただけで作業を終えないでください。

実際にブラウザでシーンを実行し、自分で歩き回りながら、複数の視点からスクリーンショットを撮影し、目視で評価してください。

特に、次のような問題を見つけてください。

- 空間とオブジェクトのスケールが合っていない
- ハイライトが白飛びしている
- 暗部のディテールが黒つぶれで失われている
- オブジェクトが地面から浮いている
- CG 特有の不自然さが残っている

これらの問題を検出し、参考画像に近づくまで**ルックデブ（見た目の調整と改善）を繰り返してください。**

### 3. サブエージェントの活用と並列作業

必要に応じて、サブエージェントを何人でも積極的に活用してください。

次のように作業を適切に分担し、並行して進めてください。

**① レンダリングとライティング**

- レンダリングの基盤
- HDR とグローバルイルミネーション
- 空と雲のシェーダー

**② 住宅街と地形**

- 住宅の外観と構造
- 路面
- 側溝と排水路

**③ 環境のディテールと小物**

- 電柱
- 電線
- 街灯
- エアコンの室外機
- 植木鉢
- 自動車など、さまざまな小物

**④ テクスチャとマテリアル**

- 濡れたアスファルトのテクスチャ
- 風化した外壁のオリジナルテクスチャ
- ラフネスマップの生成

それぞれの作業を効果的に並列化し、**圧倒的なディテールと情報密度を実現してください。**

## 【追加要件 · Cloudflare Pages へのデプロイ】

- Cloudflare Pages 用のウェブ版をビルドし、配信する各ファイルがサイズ制限内に収まっていることを確認してください。オフライン用の単一 HTML ファイルはアップロード対象から除外してください。
- 最初の画面にダウンロード容量の目安を表示してください。事前にレンダリングした路地の画像を非可逆圧縮で軽量化し、ぼかして背景に使ってください。
- 「ダウンロードして開始」ボタンを押した時点で、3D コード、HDR パノラマ、テクスチャのダウンロードを開始してください。クリック前後のネットワークリクエストをブラウザで確認してください。
```

## 실행 및 조작

저장소를 처음 받은 경우 이 폴더에서 `npm ci`를 실행한 뒤 `npm run dev`로 골목을 열 수 있습니다. 오프라인에서는 `npm run build`로 생성한 `dist/Ameagari.html`을 Chrome 또는 Edge에서 열어 주세요. 빌드 결과물인 `dist/`는 Git에서 제외됩니다. WebGL 2와 부동소수점 렌더 타깃을 지원하는 그래픽 장치가 필요합니다.

웹 버전은 첫 화면에서 예상 다운로드 용량을 안내합니다. **다운로드 후 시작**을 누르면 3D 코드와 장면 파일을 받아 골목이 열립니다. 오프라인 HTML은 모든 파일을 포함하므로 바로 실행됩니다.

| 입력 | 동작 |
| --- | --- |
| W · A · S · D | 앞 · 왼쪽 · 뒤 · 오른쪽으로 걷기 |
| Shift | 누른 채 빠르게 걷기 |
| 마우스 드래그 또는 방향키 | 둘러보기 |
| 더블 클릭 · Esc | 마우스 시점 고정 · 해제 |
| B | 걸을 때 몸이 흔들리는 효과 켜기 · 끄기 |
| R · H · F | 출발점으로 돌아가기 · 안내 표시 · 전체 화면 |
| 터치 | 왼쪽을 밀어 이동하며 오른쪽을 밀어 시선 조절 |

조금 뒤로 물러나면 처마와 전선이 화면에 더 들어옵니다. 첫 등롱 아래에서 왼쪽을 보면 대문과 화분이 보이고, 시선을 내리면 맨홀의 벚꽃 문양과 전선이 비치는 물웅덩이가 보입니다. 차 앞에서 왼쪽 가장자리를 따라 지나갈 수 있습니다.

### Cloudflare Pages 배포

루트 디렉터리를 `Astra63/Ameagari`, 빌드 명령을 `npm run build:web`, 출력 디렉터리를 `dist`로 설정합니다. 수동 업로드 시에도 이 명령으로 생성한 웹 빌드를 사용하세요. `npm run build`는 [Pages의 파일당 25 MiB 제한](https://developers.cloudflare.com/pages/platform/limits/#file-size)을 넘는 오프라인 파일도 함께 생성합니다.

웹 빌드의 첫 요청은 약 26 KB의 HTML 한 건입니다. 첫 시점의 렌더를 손실 압축한 [WebP](src/alley.webp)와 [GitHub 공식 로고](https://brand.github.com/foundations/logo) SVG를 HTML에 포함하고, 배경에만 CSS로 흐림 효과를 줍니다. 오른쪽 위의 [octopus7/AstraEffort](https://github.com/octopus7/AstraEffort) 링크는 장면 다운로드를 시작하지 않고 저장소를 새 탭에서 엽니다.

**다운로드 후 시작**을 누른 뒤 받는 26개 파일은 약 42 MB이며 가장 큰 파일은 `dusk.hdr`(22.68 MiB)입니다. 안내 용량은 빌드 시 장면 코드와 리소스 크기를 합산해 표시합니다. 압축과 브라우저 캐시에 따라 실제 전송량은 달라집니다.

### 개발과 재현

이 디렉터리에서 Node.js 22.18과 npm으로 확인했습니다. 처음 한 번 `npm ci`를 실행해 의존성을 설치합니다.

| 명령 | 결과 |
| --- | --- |
| `npm run dev` | 터미널에 표시된 로컬 주소에서 실행 |
| `npm run build:web` | Cloudflare Pages 업로드용 웹 파일만 `dist/`에 생성 |
| `npm run build` | 배포용 `dist/index.html`과 오프라인 단일 파일 `dist/Ameagari.html` 생성 |
| `npm run preview` | 빌드한 웹 버전을 로컬 서버로 확인 |
| `npm run capture -- --web --quick` | 빌드한 웹 버전에서 클릭 전후의 파일 요청과 장면 렌더링 확인 |
| `npm run capture -- --offline` | 빌드한 HTML을 네트워크가 차단된 Chrome에서 열어 동선, 노출, 충돌 검사 및 캡처 재생성 |
| `npm run capture -- --offline --mobile` | 두 손가락 조작과 세로·가로 화면 전환을 Chrome에서 에뮬레이션 |
| `npm run textures` | 자갈, 아스팔트, 웅덩이, 나뭇잎, 표면용 PBR 맵 재생성 |

실행에 필요한 텍스처 24장과 HDR 파노라마는 `public/`에 들어 있습니다. 표면 맵을 다시 만들 때만 ImageMagick 7의 `magick`이 필요합니다. 캡처 도구는 설치된 Chrome 또는 Edge를 사용합니다. 다른 경로에 설치했다면 환경 변수 `CHROME_PATH`로 실행 파일을 지정할 수 있습니다.

### 장면 구성

- `src/core.js`, `houses.js`, `props.js`, `vegetation.js`, `drains.js`에서 굽은 도로 양쪽에 2층 주택 20채, 정원수 17그루, 7개의 전신주와 배선, 대문·표찰, 실외기, 자전거, 자판기, 자동차, 덮개가 있는 U자 측구를 구성합니다. 가상의 동네를 미터 단위로 설계했습니다.
- `src/sky.js`에서 HDR 파노라마와 3차원 밀도장을 통과하는 광선을 합성합니다. 구름의 자체 그림자와 석양 색을 계산해 배경과 환경광에 함께 사용합니다.
- `src/irradiance.js`는 표면색과 점유율을 96 × 288 × 40 격자에 기록합니다. 41개 광원과 하늘에서 들어온 에너지를 주변 셀에 전달하는 계산을 10회 반복해 간접광을 근사합니다. `src/shadows.js`는 조명 방향별로 가림을 계산합니다. 정적인 건물과 조명을 기준으로 시작할 때 한 번 계산하므로 움직이는 물체의 간접광을 실시간으로 재계산하지 않습니다.
- `src/road.js`는 지면을 기준으로 반사한 별도 카메라로 골목을 다시 그립니다. 젖은 막과 고인 물의 거칠기, 미세 요철, 물결, 프레넬 반사, 광원별로 길어지는 하이라이트를 조합합니다. 반사 기준면은 평면이며 물의 깊이나 흐름은 시각적으로 근사했습니다.
- `src/film.js`, `walk.js`에서 눈높이 1.58m, 가로 화면 기준 수직 화각 62°, 미세한 보행 흔들림, 자동 노출, 접촉부 음영, 블룸, 렌즈 왜곡과 입자를 구현했습니다. HDR은 내부 광량 계산에 사용하며 마지막 출력은 일반 디스플레이용으로 톤 매핑합니다.
- 보행은 골목과 차량 옆 통로에 한정됩니다. 주택 내부는 창 너머로 보이는 깊이와 빛을 표현한 구조입니다. 자동차는 정차해 있습니다. 렌더링 부하가 높으면 해상도를 조절하며 `?quality=full`로 이 기능을 끌 수 있습니다.

### 레퍼런스와 사용 리소스

[야나카의 전신주 사진](https://www.dachio.com/?p=4711)에서 배선의 굵기와 교차 방식을, [히토미 가도 산책 기록의 사진 03](https://ameblo.jp/goldentrout/entry-12052014430.html)에서 담장과 측구, 좁은 생활도로의 비례를 확인했습니다. [Lisheng Chang의 비 오는 일본 골목](https://unsplash.com/photos/empty-pathway-between-houses-GhGfjaZyYIs)은 젖은 표면에서 등불이 끊어져 비치는 폭과 색온도를 비교하는 데 사용했습니다.

하늘에는 Greg Zaal의 [The Sky Is On Fire](https://polyhaven.com/a/the_sky_is_on_fire) 4K HDR 파노라마를 사용했습니다. [Poly Haven CC0](https://polyhaven.com/license) 리소스이며 원본은 [public/dusk.hdr](public/dusk.hdr)에 있습니다. 건물·소품·식생과 도로는 코드로 제작했습니다. [Three.js](https://github.com/mrdoob/three.js)는 MIT 라이선스이며 단일 파일에도 라이선스 문구가 들어 있습니다.

### 브라우저 검증

![저녁 골목의 첫 시점](evidence/alley.png)

| 골목에서 확인한 지점 | 실제 Chrome 화면 |
| --- | --- |
| 등롱과 젖은 길 | [가로등 아래](evidence/lanterns.png) · [대문과 화분](evidence/gate.png) · [맨홀과 웅덩이](evidence/rain.png) |
| 주택과 전선 | [적운과 전신주](evidence/sky.png) · [음료 자판기](evidence/drinks.png) |
| 굽은 길과 자동차 | [커브](evidence/bend.png) · [전조등과 앞유리](evidence/headlights.png) · [뒤돌아본 골목](evidence/return.png) · [차량 뒤편](evidence/parked.png) |

Chrome 158.0.8127.108에서 외부 네트워크를 끄고 단일 HTML을 열었습니다. 키 입력과 마우스 드래그로 이동해 1920 × 1080 화면 10장을 촬영했습니다. 처음에는 집 사이 틈 아래로 하늘이 보였고, 차 유리가 편평했으며, 등불이 짧은 점으로 비쳤습니다. 뒷줄 주택과 지면을 보강하고, 차 안쪽에서 촬영한 환경 큐브맵과 실내 구조를 더했습니다. 노면에서는 시점과 광원 위치에 맞춰 하이라이트가 늘어나는 폭을 조정했습니다.

- 최종 화면 10장의 8비트 휘도 하위 1% 경계는 18~24, 상위 1% 경계는 176~234였습니다. RGB 세 채널이 모두 4 이하이거나 모두 251 이상인 픽셀의 비율은 각 화면에서 소수점 넷째 자리까지 0%였습니다. 톤 매핑 이후의 화면 수치이며, 광원 내부의 모든 세부가 보인다는 의미는 아닙니다.
- 자동차 앞에서 이동이 멈추는 지점과 차량 옆을 통과하는 동선, 담장 충돌, 출발점 복귀를 확인했습니다. [위치와 측정값](evidence/inspection.json)에서 `s`는 도로를 따라 증가하는 좌표이며 월드 Z축과 부호가 반대입니다.
- GeForce RTX 4060에서 최종 실행 시 시작 화면의 연속 60프레임에 1.0001초가 걸렸습니다. 고정 해상도에서 잠깐 측정한 결과입니다. 다른 작업으로 GPU 사용률이 높았던 중간 검사에서는 같은 60프레임에 7.45초가 걸렸습니다. 이후 보행 시뮬레이션을 작은 시간 단위로 나누고, 일반 실행에는 자동 해상도 조절을 적용했습니다.
- [모바일 에뮬레이션 측정값](evidence/touch.json)에 두 손가락으로 약 1.92m 전진하며 시선을 회전한 결과와 가로 화면 전환을 기록했습니다. 실제 휴대폰에서는 성능을 측정하지 않았습니다.
- Vite가 단일 JS 번들 크기에 대한 경고를 냅니다. 오프라인 실행본에는 약 56 MB 분량의 코드와 리소스가 포함됩니다. 구름과 간접광, 그림자 지도를 계산하는 동안 처음 몇 초는 로딩 화면이 나타납니다.

## 작업 시간

한국 표준시(KST, UTC+9) 기준입니다. 사용자가 지정한 프롬프트 전달 시각을 시작점으로 삼고 최종 검증과 문서 작성을 포함했습니다. 병렬 작업이 겹친 시간은 한 번만 계산했습니다.

| 구분 | 시각 및 경과 |
| --- | --- |
| 시작 | 2026-12-14 00:16:00 KST |
| 종료 | 2026-12-14 00:53:17 KST |
| **실제 경과 시간** | **37분 17초** (2237초) |
