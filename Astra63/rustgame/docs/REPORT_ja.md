# Where the Rill Bends · 小川の村 6.3 改善レポート

[English](REPORT.md) · [한국어](REPORT_ko.md) · [日本語](REPORT_ja.md)  
[▶ 本編 45 秒](media/where-the-rill-bends.mp4) · [スライダーで比較](compare.html#ja) · [水と木の動き 12 秒](media/detail-motion.mp4) · [起動方法](../README.md)

[▶ 村人たちの朝を見る](media/morning-rounds.mp4) · [住民と足元の表現](#residents)

**橋を渡ると井戸が見え、そこから四軒の玄関へ道が伸びる。** 6.2 で作り込んだ水辺の視点を残し、カメラが上がるにつれて村全体のつながりが見えてくるように設計した。ゲーム画面は Windows 版の Rust レンダラーで撮影した。

## 1 · 原画 → 6.2 → 6.3

### 原画 · 水際の出発点

最初の舞台は一辺 20 m のミニチュアだった。日なたの草から斜面の土を経て青緑の浅瀬まで、素材の違いを感じながら一つの川岸として見渡せることを目指した。下の原画は当初の記録である。

![原画 · 水際の出発点](../../../Astra62/rustgame/docs/reference/creek-village-target.png)

### 6.2 · 前版の川辺

前版では浸食された土手、樹皮、塗り壁の経年変化、色調を順に調整した。村の拡張にあたって、落ち口で水の模様が伸びることと、太い枝と葉が一緒に揺れて見えることが課題に残った。

![6.2 · 前版の川辺](screens/6.2/brookside.png)

### 6.3 · 同じ場所から見た川辺

カメラの位置と画角はそのままにした。左の橋の向こうに木組みの家が立ち、川辺の家の奥に農家が見える。地形、建物、樹木、素材、シェーダーを 6.3 用に一から制作した。

![6.3 · 同じ場所から見た川辺](screens/6.3/brookside.png)

## 2 · 井戸を囲む村

[Nano Banana 3 の配置原画](design/village-ssot.png) · [ユーザー提供の建築資料](design/architecture.png) · [二つの案の生成記録](design/README.md)

配置はユーザーが指定した Nano Banana 3 の鳥瞰図だけを基準にした。制作時に中心部を **40 × 40 m** と定め、その外まで森と丘を延ばした。左手の上流から木橋の下を抜けて右のオークまで小川が流れる。井戸を囲む円形の石畳から四方に道が分かれ、道の間には低い柵、二つの菜園と小さな納屋がある。

![6.3 の南側からの鳥瞰図](screens/overview/village.png)

[平面図](screens/6.3/plan.png) · [村の道](screens/6.3/lane.png) · [井戸](screens/6.3/square.png) · [西の木組みの家](screens/6.3/timber.png) · [東の農家](screens/6.3/farm.png)

### 七つの建築モデル

個別資料に沿って、川辺の家には薪棚と高い煙突、西の家には石造りの一階と上階の木組み、北の家には二つの屋根窓とバルコニーを設けた。東の農家は幅広いアーチ扉と樽を置く下屋で見分けられる。瓦の反り、鎧戸と蝶番、花箱、巻き綱やつるべも立体で作った。壁の下には土汚れと漆喰の剝がれ、角には控えめなツタを添えた。

![七つの建築モデル](screens/overview/architecture.png)

ゲームと同じモデルを正投影で撮影した比較用の一覧。部材が見やすいように一つずつ向きと表示倍率を調整した。建物同士の大きさの比率は上の鳥瞰図で確認できる。

## 3 · 水辺と樹木の変化

| 見どころ | 実装と画面の変化 |
| --- | --- |
| 草と土、水 | 地形と水面が同じ川の断面を参照する。草の下から土がのぞき、水没した小石の上には深さによる色の変化と光の模様が重なる。 |
| 上流の段差 | 三段で傾きと水平距離を変えた。流れに沿う 89 本の線ごとに三次元の距離を積算し、水が垂直に落ちる場所でも模様の伸びを抑えた。着水点に泡としぶきが集まる。 |
| 幹と根 | 水際のオークは幹の下端の頂点列を八本の根と共有し、上端を四本の太い枝につなげた。根を固定し、樹皮の筋は曲面に沿わせた。 |
| 風 | 45 本の木、計 1,746 個の関節が親の回転を引き継ぐ。異なる時点の風を 11 回サンプリングし、枝のしなりと減衰する揺り戻しを表現した。葉先は個別に揺れる。 |

| [三段の流れ](screens/6.3/headwater.png) | [移動後のオークの根](screens/6.3/oak.png) |
| --- | --- |
| ![三段の流れ](screens/6.3/headwater.png) | ![移動後のオークの根](screens/6.3/oak.png) |

[樹冠](screens/6.3/canopy.png) · [浅瀬](screens/6.3/shallows.png) · [川から見た遺構](screens/6.3/ruin-creek.png)

### 光と色

起動時に 16 方向の天空の可視性を計算し、軒下や樹冠の広い陰を作る。毎フレーム、12 サンプルのスクリーン空間遮蔽と動く日影を加える。明るい部分をなだらかに圧縮した後、**33³ の 3D LUT** で暗部の彩度を落とし青みを残した。瓦、草、水の色は個別に調整した。UV 格子は素材の座標を示す。表面色の画像には水面の合成が残る。

[クレイ](screens/passes/clay.png) · [ワイヤーフレーム](screens/passes/wire.png) · [UV 格子](screens/passes/uv.png) · [表面色](screens/passes/albedo.png) · [照明](screens/passes/light.png) · [画面空間 AO](screens/passes/ao.png) · [天空の可視性](screens/passes/sky-visibility.png) · [最終画面](screens/passes/final.png)

## 4 · 7 カットと 18 小節

新曲 *Where the Rill Bends* には 6.2 の柔らかな鍵盤の音色を引き継いだ。ト長調、6/8 拍子、四分音符で毎分 72 拍。1 小節 2.5 秒の全 18 小節に、鍵盤とリード楽器、鳥や葉、水の合成音を配した。ゲームでは **C** キーで同じ映像演出と曲を再生できる。自由視点では終わりの小節が冒頭につながる静かな版を繰り返す。

| 秒 | カメラ | 音楽と環境音 |
| --- | --- | --- |
| 0–5 | 川越しに家を望む | 低い開放五度、シ・ラ・レの動機と左からの鳥の声 |
| 5–11 | 三段の落ち口 | 鍵盤が後ろに下がり、しぶきの音が広がる |
| 11–18 | 橋からツタのアーチへ | 泡の音の合間に柔らかなリードが入る |
| 18–24 | 根元から樹冠へ見上げる | 旋律の上昇に合わせて水音が葉擦れに変わる |
| 24–31 | 三軒を横切る | 冒頭の動機に高い音が応える |
| 31–38 | 井戸を回る | 小さな水音に合わせ一瞬ハ短調へ移る |
| 38–45 | 村を見渡す高さへ | 42.5 秒で主音のソに着地し、43 秒から 2 秒かけて消える |

[カメラ](../src/camera.rs) · [楽譜とミックス](../tools/music/README.md) · [Film WAV](../assets/audio/film.wav) · [Loop WAV](../assets/audio/village.wav)

## 5 · 十の固定視点

6.2 と同じ注視点、距離、方位角、仰角、画角 44° の 1,200 × 800 画像。家、納屋とオークの位置が変わったため、対象が中央から外れる場合がある。下の 0 番は以前の土手に向けたカメラで、ゲームの 0 キーでは移動したオークを中央に収める。

| 番号 | 対象 | 6.2 | 6.3 |
| --- | --- | --- | --- |
| 1 | 村 | [PNG](screens/6.2/village.png) | [PNG](screens/6.3/village.png) |
| 2 | 浅瀬 | [PNG](screens/6.2/shallows.png) | [PNG](screens/6.3/shallows.png) |
| 3 | 川辺の家 | [PNG](screens/6.2/cottage.png) | [PNG](screens/6.3/cottage.png) |
| 4 | 納屋 | [PNG](screens/6.2/shed.png) | [PNG](screens/6.3/shed.png) |
| 5 | 遺構 | [PNG](screens/6.2/ruin.png) | [PNG](screens/6.3/ruin.png) |
| 6 | 対岸の遺構 | [PNG](screens/6.2/ruin-creek.png) | [PNG](screens/6.3/ruin-creek.png) |
| 7 | 草原 | [PNG](screens/6.2/meadow.png) | [PNG](screens/6.3/meadow.png) |
| 8 | 上流 | [PNG](screens/6.2/headwater.png) | [PNG](screens/6.3/headwater.png) |
| 9 | 川辺 | [PNG](screens/6.2/brookside.png) | [PNG](screens/6.3/brookside.png) |
| 0 | 以前の土手 | [PNG](screens/6.2/roots.png) | [PNG](screens/6.3/roots.png) |

[6.3 初期モデルの保存版](../../preserved/first-model/README.md) · 初回撮影の後、保存までにソースへ一部の細部を加えた。スライダーでは初期の 16 視点から画角を変更した鳥瞰図を除き、15 視点を同じカメラで比較できる。

## 6 · 検証結果と残る差

- **10 件のテストがすべて合格**。三角形は 1,700,785 枚で、面積ゼロの面は 0 枚。2,700 フレームで関節の最大の隙間は 0.00964 mm、ボーン長の最大誤差は 0.00462 mm。カメラと地面の最小高低差は 1.193 m だった。
- RTX 4060 と Vulkan、1,920 × 1,080 で画像の読み戻しを含め 240 フレームに 2.702 秒、平均 88.83 fps を記録した。プレイ時の速度は視点とウィンドウの大きさで変わる。Windows の表示テストでは 8 フレームを確認した。
- 本編は 3,840 × 2,160 で描画し 1,920 × 1,080 に縮小した。H.264 の 60 fps 映像と 48 kHz ステレオ AAC 音声はともに 45 秒。エンコード後の音量は −17.6 LUFS。映像ファイルの音を試聴した。Windows の表示テストは消音で行った。12 秒の詳細映像は無音で 4 視点を 3 秒ずつ収録した。

[自動テスト](validation/tests.log) · [性能](validation/benchmark.log) · [Windows](validation/windows.log) · [映像情報](validation/film.json) · [検証資料](validation/)

**原画との差と制約** · 南側から見ると、遺構と土手で段差の一部が隠れる。近景では落ちる水に明るい筋が残る。屈折や水底の集光模様はシェーダーによる近似で、平面反射は上流で弱めた。天空の可視性は固定で遠景の森は簡略化した。細い根や小枝の一部は周りのメッシュと重ねてつないでいる。

## 7 · ユーザーの指示の要約

初めの要望は草と土と水の境界を自然につなげ、明るい色を残しながら暗部の彩度を抑えることだった。続いて幹と根の接続、樹皮、古びた建物、遺構、風、色調整、静かな音楽が加わった。

6.3 では形状、テクスチャ、シェーダーの新規制作と、枝を基準にした揺れ、異なる家をさらに三軒、中央の井戸、段差の水の改善を求められた。その後に 45 秒の演出と作曲、配置原画の指定、建築資料の適用、初期ファイルの保存が追加された。

[依頼の全記録](PROMPTS.md#ja) · [素材生成の指示文](../assets/materials/SOURCES.md) · [建築](../src/buildings.rs) · [枝の制御](../src/trees/rig.rs) · [水の流れ](../src/brook.rs) · [色調整 LUT](../assets/grade/Rill.cube) · [WGSL](../src/village.wgsl)

<a id="residents"></a>

## 8 · 村人たちの朝

[45 秒の映像](media/morning-rounds.mp4) · [衣装案と生成時の指示文](design/villagers/README.md) · [カメラの演出](../src/morning.rs) · [井戸の前で比較](compare.html#ja/residents)

| 住民を加える前のゲーム画面 | 画像生成による衣装案 | 3 人を加えたゲーム画面 |
| --- | --- | --- |
| [![元の広場](design/villagers/square-capture.png)](design/villagers/square-capture.png) | [![衣装案](design/villagers/square-villagers-v1.png)](design/villagers/square-villagers-v1.png) | [![井戸の前を歩く住民](screens/residents/well.png)](screens/residents/well.png) |

左右の画面はゲーム開始から 3 秒後に同じ井戸のカメラで撮影した。中央の案をもとに服の色や輪郭、体の比率を決めた。3 人はそれぞれ専用の 3D モデルと 20 個の関節を持つ。荷物を持つ手は取っ手を追い、靴は描画に使う土の道や石畳、橋板の高さに合わせて動く。

| [薬草売り](screens/residents/herbalist.png) | [水運びの男性](screens/residents/carrier.png) | [農家の若者](screens/residents/farmer.png) |
| --- | --- | --- |
| ![三つ編みと薬草の籠](screens/residents/herbalist.png) | ![木の手桶](screens/residents/carrier.png) | ![麦わら帽子と野菜の木箱](screens/residents/farmer.png) |
| 西の道と北の家、井戸を巡る 60.9 秒 | 川辺の家と橋、廃墟のアーチ、井戸を巡る 55.6 秒 | 東の農家と畑、広場を巡る 46.3 秒 |

それぞれが決められた道を繰り返し歩き、途中で立ち止まったり周囲を見たりする。荷物は手に持ったままにしている。**R** で 1 人ずつ追跡し、**N** で住民を中心にした全 13 カットの映像を再生できる。元の音楽に合わせて各カットで村の時刻を選び、水運びの男性に寄る第 4 カットは少し速度を落とした。

| 5～7.5 秒・川辺へ続く道 | 24～26.5 秒・土から石畳へ | 30.5～34.5 秒・畑のそば |
| --- | --- | --- |
| ![足元に広がる波紋](screens/residents/ripples.png) | ![靴の周りの土ぼこり](screens/residents/dust.png) | ![水面に映る靴](screens/residents/puddle.png) |

乾いた土を踏むと細かい土とほこりが舞う。橋板や石の上では舞わない。道にある 4 か所の水たまりには空が映り、近くの靴や柵は画面の奥行き情報を使って映り込む。画面の外では空の反射に戻る。水を踏むとしぶきが上がり、波紋が広がって消える。右の写真は同じ水たまりを別のカメラで捉えたもの。

[煙突から上る煙](screens/residents/chimney.png) · [風に揺れる洗濯物](screens/residents/washline.png) · [柵にとまったツバメ](screens/residents/swallows.png) · [岸を飛ぶツバメ](screens/residents/flight.png)

155 秒間、毎秒 60 回姿勢を調べたところ、住民どうしの最短距離は 2.00 m だった。左右の靴底で地面に最も近い点の高低差は −7.8～+15.6 mm に収まった。別の 90 秒間の検査では 4 か所すべてで着水を検出した。前節の性能測定と元の映像は住民を加える前の記録。

[歩行と着地のテスト](validation/residents.log) · [Windows 実行記録](validation/residents-windows.log) · [1080p60 の映像とステレオ音声](validation/morning.json) · [経路](../src/people/walk.rs) · [足と地面の接触](../src/people/footing.rs)
