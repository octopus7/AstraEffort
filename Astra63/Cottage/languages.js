import {notes as koNotes} from './surfaces.js';

const en={
  subtitle:'3D Modeling Benchmark',language:'Language',guide:'Metrics',reference:'Reference',
  loadMore:'Load 12 more models',loadInfo:'Textured code and GLB models',retry:'Retry download',downloading:'Loading models',
  download:'Additional download',local:'Local files',
  method:'Modeling method',reset:'Reset all views',home:'Reset view',loading:'Loading 3D viewer…',
  gallery:'3D models by method and reasoning effort',report:'Benchmark report (Korean) ↗',
  detail:'Model viewer',orbit:'Drag to rotate. Scroll or pinch to zoom.',pause:'Pause rotation',play:'Auto-rotate',
  smaller:'Zoom out',larger:'Zoom in',prev:'Previous model',next:'Next model',close:'Close',image:'Image viewer',
  help:[
    'The total on each card covers the model files. It excludes the shared viewer and Three.js. 1 KB equals 1,000 bytes.',
    'Each textured code model uses the geometry of its code-only counterpart. The card combines the time and tokens for both steps. Open it to see the extra work for textures. Separate agents built the GLB models with Blender Python.',
    'Each textured model uses its own image. The report lists image generation and shared work separately.'
  ],
  titles:{all:'All',code:'Code only',textured:'Code + textures',glb:'GLB + textures'},
  legends:{doc:'JavaScript that generates geometry in the browser',check:'PNG file or image embedded in the GLB',triangle:'Vertex attributes and indices stored in the GLB',watch:'Elapsed time from assignment to submission',coins:'Input and output tokens, including cached input'},
  minute:'m ',second:'s',bytes:'bytes',mesh:'Mesh',code:'Code',texture:'Textures',
  expand:'Open model',referenceAlt:'Cottage reference image',glbFile:'GLB file',total:'Total size',metadata:'Structure and metadata',calls:'Triangles / draw calls',
  time:'Creation time',tokens:'Total tokens',cached:'Cached input',output:'Output',base:'Includes the base model.',extra:'Texture work alone',unit:'tokens',
  swatch:'View texture atlas',atlas:'texture atlas',save:format=>'Save '+format,mapping:'Mapping notes ↗',
  glError:'WebGL 2 could not start. Check hardware acceleration in your browser.',localError:'Missing local file. Run npm run build.',renderError:'Rendering failed',cameraError:'Invalid camera size',preparing:'Preparing model…',failed:'Could not load model.',
  notes:{
    low:'Layers of noise at different scales create the wood grain, speckles and patches of worn plaster.',
    medium:'Vertex colors vary the tones of stone and clay. The shader adds wood grain and stains on the plaster.',
    high:'A grid around the model helps calculate shadows in crevices. The shader adds wear to roof tiles and exposed timber.',
    xhigh:'Each material has its own pattern of cracks and wear. Look below the window and along the base of the wall for peeling plaster.',
    max:'Rays cast from each vertex sample the shadows between parts. Wear collects along the base of the wall and the edges of the timber.',
    ultra:'Geometry gives the boards a slight bend and chips their corners. Vertex colors and shader calculations reveal the plaster undercoat and wood grain.',
    'textured/low':'Splitting the atlas into four images prevents color bleeding at smaller sizes. Each tile and stone uses a shifted or mirrored crop.',
    'textured/medium':'The grain follows each plank and arch. Projecting the plaster onto each wall keeps the peeling patches in proportion on sloping surfaces. The lighting also changed.',
    'textured/high':'The grain follows the timber before it bends. Different vertical offsets place worn patches below the front window and near the foot of the back wall.',
    'textured/xhigh':'Each tile pattern continues over its curled lip. Rounded stones blend three projections according to the direction of the surface.',
    'textured/max':'Each piece uses a crop sized to fit it, with coordinates stored at 16-bit precision. The pattern spans both halves of each gable and changes on the opposite wall.',
    'textured/ultra':'One continuous plaster pattern covers each wall, with seams hidden behind posts. Variations in brightness create the appearance of shallow relief.',
    'glb/low':'Wood grain follows the curve of the door frame and the length of each beam. Tiles and stones use different crops from the atlas.',
    'glb/medium':'Broad patches of plaster cover the walls. An earthy tint adapts the same image for the ground. Vertex colors emphasize the overlapping tiles.',
    'glb/high':'Each tile uses a different crop. Stone tops and sides use separate projections. Vertex colors store shading sampled from 24 directions.',
    'glb/xhigh':'Wood grain follows the curved eaves and arch. Vertex colors capture the warm window glow and shadows between parts.',
    'glb/max':'Each face corner has its own texture coordinates. The crop fits the part, with bright streaks along split fibers and worn edges.',
    'glb/ultra':'Stone patterns wrap around the sides of each block, with separate projections for the ends. Raised plaster flakes and uneven tile edges are part of the geometry.'
  }
};

const ko={
  subtitle:'3D 모델링 비교',language:'언어 선택',guide:'측정 기준',reference:'레퍼런스',
  loadMore:'나머지 12개 모델 보기',loadInfo:'텍스처 적용 코드와 GLB 모델',retry:'다시 받기',downloading:'모델 불러오는 중',
  download:'추가 다운로드',local:'로컬 파일',
  method:'제작 방식',reset:'모든 모델을 처음 각도로',home:'처음 각도',loading:'3D 뷰어를 불러오는 중…',
  gallery:'제작 방식과 추론 단계별 3D 모델',report:'실험 기록 ↗',
  detail:'모델 확대',orbit:'마우스나 손가락으로 회전, 휠이나 두 손가락으로 확대',pause:'회전 정지',play:'자동 회전',
  smaller:'축소',larger:'확대',prev:'이전 모델',next:'다음 모델',close:'닫기',image:'이미지 확대',
  help:[
    '카드의 합계는 모델을 불러오는 데 필요한 파일 크기입니다. 공통 뷰어와 Three.js는 제외했습니다. 1 KB는 1,000바이트입니다.',
    '코드 + 텍스처는 같은 단계의 기본 형상을 사용합니다. 카드에는 기본 제작분과 재질 작업의 합을 표시하며, 확대하면 추가 작업량을 볼 수 있습니다. GLB는 Blender Python으로 별도 제작했습니다.',
    '각 단계와 방식에 서로 다른 텍스처를 제공했습니다. 원본 이미지 생성과 공통 작업은 실험 기록에 따로 집계했습니다.'
  ],
  titles:{all:'전체',code:'코드만',textured:'코드 + 텍스처',glb:'GLB + 텍스처'},
  legends:{doc:'브라우저에서 형상을 만드는 JavaScript 소스',check:'표면에 사용한 PNG 또는 GLB 내장 이미지',triangle:'GLB에 저장한 정점 속성과 인덱스 데이터',watch:'작업 시작부터 제출까지 걸린 시간',coins:'캐시된 입력을 포함한 전체 입력과 출력 토큰'},
  minute:'분 ',second:'초',bytes:'바이트',mesh:'메시',code:'코드',texture:'텍스처',
  expand:'모델 확대',referenceAlt:'농가 모델링 레퍼런스',glbFile:'GLB 파일',total:'전체 용량',metadata:'구조 및 메타데이터',calls:'삼각형 / 드로 콜',
  time:'제작 시간',tokens:'전체 토큰',cached:'캐시된 입력',output:'출력',base:'기본 모델 제작분 포함',extra:'텍스처 추가 작업',unit:'토큰',
  swatch:'전용 텍스처 보기',atlas:'전용 텍스처',save:format=>format+' 저장',mapping:'매핑 기록 ↗',
  glError:'WebGL 2를 시작할 수 없습니다. 브라우저의 그래픽 가속 설정을 확인하세요.',localError:'로컬 파일을 찾을 수 없습니다. npm run build를 실행하세요.',renderError:'렌더링 오류',cameraError:'잘못된 카메라 크기',preparing:'모델을 준비하는 중…',failed:'불러오지 못했습니다.',
  notes:koNotes
};

const ja={
  subtitle:'3Dモデリング比較',language:'言語を選択',guide:'測定方法',reference:'参考画像',
  loadMore:'残り12モデルを表示',loadInfo:'テクスチャ付きのコードとGLBモデル',retry:'再試行',downloading:'読み込み中',
  download:'追加ダウンロード',local:'ローカルファイル',
  method:'制作方法',reset:'すべての視点をリセット',home:'視点をリセット',loading:'3Dビューアを読み込み中…',
  gallery:'制作方法と推論レベル別の3Dモデル',report:'実験レポート（韓国語）↗',
  detail:'モデルを拡大',orbit:'ドラッグで回転、ホイールまたはピンチ操作で拡大・縮小',pause:'回転を停止',play:'自動回転',
  smaller:'縮小',larger:'拡大',prev:'前のモデル',next:'次のモデル',close:'閉じる',image:'画像を拡大',
  help:[
    '各カードの合計はモデルの読み込みに必要なファイルのサイズです。共通ビューアとThree.jsは含みません。1 KBは1,000バイトです。',
    '「コード＋テクスチャ」には、同じ推論レベルの「コードのみ」と同じ形状を使っています。カードには両工程の合計を表示し、拡大画面ではテクスチャの追加作業分も確認できます。GLBはBlender Pythonで別途制作しました。',
    'テクスチャを使うモデルにはそれぞれ異なる画像を用意しました。画像生成と共通作業は実験レポートで別に集計しています。'
  ],
  titles:{all:'すべて',code:'コードのみ',textured:'コード＋テクスチャ',glb:'GLB＋テクスチャ'},
  legends:{doc:'ブラウザで形状を生成するJavaScriptのソース',check:'PNGファイルまたはGLBに埋め込んだ画像',triangle:'GLB内の頂点属性とインデックスデータ',watch:'作業開始から提出までの経過時間',coins:'キャッシュ済みの入力を含む入出力の合計トークン数'},
  minute:'分',second:'秒',bytes:'バイト',mesh:'メッシュ',code:'コード',texture:'テクスチャ',
  expand:'モデルを拡大',referenceAlt:'コテージの参考画像',glbFile:'GLBファイル',total:'合計サイズ',metadata:'構造とメタデータ',calls:'三角形数 / ドローコール数',
  time:'制作時間',tokens:'合計トークン数',cached:'キャッシュ済み入力',output:'出力',base:'基本モデルの制作分を含みます。',extra:'テクスチャ追加分',unit:'トークン',
  swatch:'テクスチャアトラスを見る',atlas:'テクスチャアトラス',save:format=>format+'を保存',mapping:'マッピングの記録 ↗',
  glError:'WebGL 2を起動できません。ブラウザのハードウェアアクセラレーション設定を確認してください。',localError:'ローカルファイルが見つかりません。npm run build を実行してください。',renderError:'レンダリングエラー',cameraError:'カメラの表示範囲が無効です',preparing:'モデルを準備中…',failed:'モデルを読み込めませんでした。',
  notes:{
    low:'大きさの異なるノイズを重ねて、木目や漆喰の細かい斑点、剥がれた跡を表現しました。',
    medium:'頂点カラーで石と瓦の色合いに変化をつけ、シェーダーで木目と漆喰の染みを加えました。',
    high:'モデルの周囲を格子状に分け、隙間にできる影を計算しました。瓦の縁や木材の摩耗はシェーダーで表現しています。',
    xhigh:'素材ごとにひび割れと摩耗のパターンを変えました。壁の下部と窓枠の下で漆喰の剥がれがよく見えます。',
    max:'各頂点から複数の方向にレイを飛ばし、部材の間に落ちる影を計算しました。壁の下部と木材の角に摩耗を加えました。',
    ultra:'板のわずかな反りと角の欠けを立体で作り、頂点カラーとシェーダーで漆喰の下地と木目を表現しました。',
    'textured/low':'縮小時の色にじみを防ぐため、アトラスを4枚に分けました。瓦と石は一つずつ模様の位置をずらしたり反転させたりしています。',
    'textured/medium':'板やアーチに沿って木目を配置しました。傾いた壁でも剥がれの形を保てるよう壁面に投影し、照明も調整しました。',
    'textured/high':'木材を曲げる前に木目の向きを合わせました。前後の壁で模様の高さを変え、窓の下と裏壁の下部に剥がれを配置しました。',
    'textured/xhigh':'瓦の斜面から反り返った先端まで模様が続きます。丸い石には3方向から模様を投影し、面の向きに応じて混ぜました。',
    'textured/max':'部材の大きさに合わせて画像を切り出し、座標を16ビットで保存しています。切妻の左右で模様をつなぎ、反対の壁には別の部分を使いました。',
    'textured/ultra':'各壁に連続した漆喰の模様を貼り、柱の裏に継ぎ目を隠しました。画像の明暗差で浅い凹凸も表現しました。',
    'glb/low':'扉の枠はアーチに沿って、木材は長手方向に木目を合わせました。瓦と石にはそれぞれ異なる部分を切り出して使いました。',
    'glb/medium':'壁に漆喰の模様を大きく投影し、同じ画像を土色に染めて地面にも使いました。頂点カラーで瓦の重なりを強調しています。',
    'glb/high':'瓦ごとに違う部分を切り出し、石の上面と側面は別の方向から投影しました。24方向から計算した陰影を頂点カラーに記録しました。',
    'glb/xhigh':'軒とアーチの曲線に沿って木目を配置しました。窓から漏れる暖かな光と部材の間の影は頂点カラーに記録しました。',
    'glb/max':'面の各頂点に座標を割り当て、部材の大きさに合わせて模様を選びました。木の繊維の割れ目や摩耗した縁に明るい筋を加えました。',
    'glb/ultra':'石の周囲を模様で包み、端面は別に投影しました。浮き上がった漆喰の破片や瓦の先端の不ぞろいな形は立体で作りました。'
  }
};

const locales={en,ko,ja};
export let t=en;
export function localize(){
  const hash=location.hash.slice(1);
  const lang=Object.hasOwn(locales,hash)?hash:'en';
  t=locales[lang];
  document.documentElement.lang=lang;
  document.title='Astra 6.3 — '+t.subtitle;
  for(const a of document.querySelectorAll('#languages a')){
    if(a.lang===lang)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  for(const el of document.querySelectorAll('[data-text]'))el.textContent=t[el.dataset.text];
  for(const el of document.querySelectorAll('[data-aria]')){
    el.setAttribute('aria-label',t[el.dataset.aria]);
    if(el.matches('button'))el.title=t[el.dataset.aria];
  }
  document.querySelectorAll('#help p').forEach((p,i)=>p.textContent=t.help[i]);
}
