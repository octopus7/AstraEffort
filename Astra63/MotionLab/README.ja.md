# MotionLab

[한국어](README.md) · [English](README.en.md) · **日本語**

[すべて 576種](https://motionlab7.pages.dev/?theme=all&lang=ja) · [共通 90種](https://motionlab7.pages.dev/?theme=shared&lang=ja) · [2人の動き 53種](https://motionlab7.pages.dev/?theme=all&group=duo&lang=ja) · [現代戦の全160種を見る](https://motionlab7.pages.dev/?group=military&shared=1&lang=ja)

[![オリーブ色と青の服を着た2人の隊員が無線機を受け渡すMotionLabのイラスト](public/motionlab-modern.webp)](https://motionlab7.pages.dev/?motion=modern-teamwork-radio&lang=ja)

[無線機の受け渡し](https://motionlab7.pages.dev/?motion=modern-teamwork-radio&lang=ja)を開き、**軌跡 → 無線機**を選んでタイムラインを動かしてみてください。1台の無線機が一方の手からもう一方の手へと渡っていきます。**GLBを保存**ボタンを押すと、2人のキャラクターと無線機の動きが1つのファイルに保存されます。

MotionLabは、ゲーム用の3Dモーションをカードで見比べてダウンロードできるウェブ図鑑です。TypeScriptで記述した動作と装備をThree.jsでリアルタイムに描画します。ループは1周期分、2人が登場するシーンは1つのモーションとして数えると、全モーションの再生時間は約27分55秒です。

| テーマ | 元のコード範囲 | ループ | 単発 | 2人 | 合計 |
| --- | --- | ---: | ---: | ---: | ---: |
| [共通](https://motionlab7.pages.dev/?theme=shared&lang=ja) | 元の番号を維持 | 35 | 55 | 22 | 90 |
| [ファンタジー](https://motionlab7.pages.dev/?theme=fantasy&lang=ja) | M001–M256 | 47 | 179 | 0 | 226 |
| [現代戦](https://motionlab7.pages.dev/?theme=modern&lang=ja) | W001–W160 | 29 | 97 | 17 | 126 |
| [アポカリプス](https://motionlab7.pages.dev/?theme=apocalypse&lang=ja) | A001–A064 | 13 | 42 | 0 | 55 |
| [恋愛シミュレーション](https://motionlab7.pages.dev/?theme=romance&lang=ja) | R009–R040 | 7 | 16 | 6 | 23 |
| [生活シミュレーション](https://motionlab7.pages.dev/?theme=life&lang=ja) | L001–L064 | 19 | 37 | 8 | 56 |
| すべて | | 150 | 426 | 53 | 576 |

**共通**タブでは、複数のテーマで使うモーションをグレーのマネキンで表示します。ほかのテーマで**共通モーションを含む**をオンにすると、そのテーマに合う共通モーションが一覧に加わります。合計を出すときは、各モーションを1回だけ数えます。たとえば、[恋愛モーション32種](https://motionlab7.pages.dev/?theme=all&q=romance&sort=code&lang=ja)のうち、23種は**恋愛**タブに、9種は**共通**タブにあります。**元のキャラクター**をオンにするか、詳細画面で**元のキャラクターを表示**を押すと、元のキャラクターに切り替わります。GLBには選択した姿のキャラクターが保存されます。

[携帯バーナーに点火する](https://motionlab7.pages.dev/?motion=apocalypse-camp-burner&lang=ja)では火をつける手の動きに、[手をつないで歩く](https://motionlab7.pages.dev/?motion=romance-walk-hand-in-hand&lang=ja)と[二人で物干しロープを引く](https://motionlab7.pages.dev/?motion=life-visit-clothesline&lang=ja)では2人が歩幅と手の位置を合わせる様子に注目してください。

## はじめに

[公開版の図鑑](https://motionlab7.pages.dev/)はインストール不要です。WebGL 2とグラフィックアクセラレーションに対応したブラウザが必要です。OSの設定でアニメーションを減らしている場合は、**すべて再生**を押してください。

ブラウザの言語設定で優先順位が最も高い韓国語、英語、日本語のいずれかで表示します。どの言語も設定されていない場合は英語で表示します。画面上部の言語メニューで選んだ言語は、このブラウザに保存されます。**自動**に戻すことも、[한국어](https://motionlab7.pages.dev/?lang=ko) · [English](https://motionlab7.pages.dev/?lang=en) · [日本語](https://motionlab7.pages.dev/?lang=ja)のリンクから言語を指定することもできます。表示言語を変えても、モーションコード、お気に入り、GLBのアニメーションIDは共通です。

名前、カテゴリ、タグ、動作の区間名を3言語で検索できます。[ライフル](https://motionlab7.pages.dev/?group=rifle&lang=ja) · [肩を貸して歩く](https://motionlab7.pages.dev/?motion=modern-rescue-escort&lang=ja) · [蒼月斬り](https://motionlab7.pages.dev/?motion=azure-crescent&lang=ja) · [黄昏の門](https://motionlab7.pages.dev/?motion=vesper-gate&lang=ja)

## 現代戦

[火器](https://motionlab7.pages.dev/?group=firearms&lang=ja) · [機動・格闘](https://motionlab7.pages.dev/?group=maneuver&lang=ja) · [任務・教練](https://motionlab7.pages.dev/?group=duty&lang=ja) · [現場・負傷](https://motionlab7.pages.dev/?group=response&lang=ja)

[2人の連携](https://motionlab7.pages.dev/?group=duo&sort=code&lang=ja)には、現場行動から2種、仲間との連携、仲間の救助、箱の運搬、担架搬送から各8種を収録しています。[負傷者を引きずって搬送](https://motionlab7.pages.dev/?motion=modern-field-drag&lang=ja)では**元のキャラクターを表示**を押して救助者の手と仲間の肩ひもを、[胸骨圧迫](https://motionlab7.pages.dev/?motion=modern-field-cpr&lang=ja)では両手とベストの動きを側面から見比べてみてください。

| 新しいカテゴリ | モーションを見る | 見どころ |
| --- | --- | --- |
| [箱の運搬](https://motionlab7.pages.dev/?group=cargo&lang=ja) | [二人で箱を持ち上げる](https://motionlab7.pages.dev/?motion=modern-cargo-lift&lang=ja) | 2人の隊員がそれぞれ取っ手を握り、同時に立ち上がります。 |
| [担架搬送](https://motionlab7.pages.dev/?group=stretcher&lang=ja) | [担架で狭い角を曲がる](https://motionlab7.pages.dev/?motion=modern-stretcher-corner&lang=ja) | 方向を変えるときの車輪の動きと負傷者の姿勢を見比べます。 |
| [車両の乗降](https://motionlab7.pages.dev/?group=vehicle&lang=ja) | [運転席に乗り込む](https://motionlab7.pages.dev/?motion=modern-vehicle-enter&lang=ja) | 車のドアを開け、ステップから運転席へと体重を移します。 |
| [ドア・ハッチ](https://motionlab7.pages.dev/?group=hatch&lang=ja) | [扉を押し開けて通る](https://motionlab7.pages.dev/?motion=modern-hatch-push&lang=ja) | 手でレバーを押し下げる瞬間と、体が扉を通り抜けるタイミングを確認します。 |

## モーションを比較する

1. 画面上部でテーマを選びます。**詳細カテゴリ**で絞り込むか、名前、コード、英語のID、タグ、区間名で検索します。**現代戦 → 共通モーションを含む → 2人の連携**の順に選ぶと、W031・W032、W065–W080、W129–W144をまとめて表示できます。
2. カードの星を押すと**お気に入り**に追加できます。複数のテーマから選んだモーションを一緒に見るには、テーマを**すべて**にしてお気に入りを開きます。お気に入りは現在のブラウザに保存されます。ブラウザのストレージが制限されている場合は、ウィンドウを閉じると消えることがあります。
3. **モーション比較**をオンにすると、表示中のカードが同じ進行率と視点で再生されます。等速では1周期が3秒です。スライダーを動かすと、その位置で再生が止まります。実際の所要時間を比べるときは、このモードをオフにします。
4. カードを開き、区間名を押すかタイムラインをドラッグします。マウスをドラッグすると視点が回転し、ホイールでズームできます。正面・側面・背面を選んだり、視点をリセットしたりできます。
5. **軌跡**で手、武器の先端、足、骨盤のいずれかを選びます。2人のシーンでは相手の左右の手、骨盤、胸部を選べます。W068では無線機も選べます。点の間隔は再生時間全体の5%で、青緑色の線は直近0.22秒間の軌跡を示します。スケルトンとエフェクトは個別にオン・オフを切り替えられます。

| キー | 操作 |
| --- | --- |
| `/` | 検索欄に移動 |
| `Space` | 再生・一時停止 |
| `←` / `→` | 詳細画面で前・次のモーションに移動。タイムラインにフォーカスがある場合は1フレームずつ移動 |
| `,` / `.` | 1フレーム戻る・進む |
| `Home` / `End` | 最初・最後のポーズに移動 |
| `Esc` | 詳細画面を閉じる |

2人の手や装備が触れるタイミングを確かめるには、W032「胸骨圧迫」やW068「無線機の受け渡し」でタイムラインをゆっくり動かしてみてください。

## モーション一覧

| コード | 見どころ |
| --- | --- |
| M001 蒼月斬り | 斬りつける区間で、武器の先端が描く軌跡とパーティクルを見比べます。 |
| M089–M096 弓術 | 弓のしなり、弦を引く動き、矢を放つ瞬間と連射を確認できます。 |
| M121–M128 闇の君主 | 覚醒から召喚、攻撃を経て敗北に至るまでの流れを続けて見られます。 |
| M175 黄昏の門 | 「星の儀式」で空間を開く動作とポータルのエフェクトに注目してください。 |
| M201–M208 決闘剣術 | 8つの剣術モーションはどれも同じ構えに戻るので、続けて再生できます。 |
| M217–M224 姿勢の切り替え | 身を隠す動作、旋回、加速、停止を移動ループと見比べます。 |
| M225–M232 休息 | 座る、瞑想する、横になる、眠る、目を覚ますといった動作をつなげられます。 |
| M241–M256 魔導書・錬金術 | 本や薬瓶を持つ手と、もう一方の手がどう連動するかに注目してください。 |
| W001–W008 ライフル | ライフルを構えて警戒する動作や射撃、標的の切り替えなど8種です。 |
| W009–W016 拳銃 | 拳銃を構えて警戒する動作や、銃を抜く動作、装填などを確認できます。 |
| W017–W024 戦術移動 | 巡回、疾走、回避、方向転換を見比べます。 |
| W025–W032 現場行動 | 手信号、無線交信、被弾、救助の動作を確認できます。 |
| W033–W040 ライフル操作 | 弾倉、装填レバー、銃床が手の動きに合わせて動きます。 |
| W041–W048 拳銃での機動 | 小走り、低い姿勢での移動、スライディング、方向転換を見られます。 |
| W049–W056 障害物 | はしごを登る、手すりを跳び越える、ほふく前進する、ぶら下がる、着地するといった動作を比べます。 |
| W057–W064 近接戦闘 | ガード、蹴り、回避、投げ技、起き上がりの動作を確認できます。 |
| W065–W072 仲間との連携 | 握手、ハイタッチ、装備の点検、無線機の受け渡し、制止、警戒、押し合い、手を組んで足場を作る動作を収録しています。 |
| W073–W080 仲間の救助 | 肩を貸して歩く、引き起こす、背負う、支えて座らせるといった動作や、負傷者の反応を収録しています。 |
| W081–W088 ほふく・伏せ | ライフルを持ったまま、ほふく前進、横転、姿勢の切り替えを行います。 |
| W089–W096 教練 | 敬礼、行進、隊列を整える動作、黙祷を確認できます。 |
| W097–W104 地上誘導 | 両手に持った誘導灯の動きと、それぞれの先端が描く軌跡を見られます。 |
| W105–W112 観測 | 双眼鏡を手に捜索や追跡を行い、観測地点を移動します。 |
| W113–W120 工兵 | スコップの刃を地面に当てて作業したり、肩に担いで移動したりします。 |
| W121–W128 負傷・反応 | 足を引きずる動作、爆風や閃光への反応、降伏、転倒、疲労で息を整える様子を見られます。 |
| W129–W136 箱の運搬 | 2人で箱を持ち上げて運び、傾いた箱を支えて水平に戻します。 |
| W137–W144 担架搬送 | 負傷者を乗せた担架を押して走ったり、方向を変えて止まったりします。 |
| W145–W152 車両の乗降 | 運転席や荷台に乗り降りするときの手足の位置を見比べます。 |
| W153–W160 ドア・ハッチ | 開き戸や引き戸、施錠ハンドル、床や天井のハッチを操作します。 |

## ゲーム用ファイル

- 1つのモーションだけを使う場合は、詳細画面で**GLBを保存**ボタンを押します。画面上の再生速度や視点は保存するファイルに影響しません。
- `npm run animations`で作成するアニメーションZIPには、キャラクターと装備の組み合わせごとにまとめた**208個のGLB**と、`motions.csv`、`motions.json`が入っています。CSVでカード番号からファイルのパスとアニメーションIDを調べ、BlenderのglTF 2.0インポート機能で開きます。複数のモーションが入ったファイルでは、アクションエディターまたはNLAでIDを指定して選びます。
- JSONには、各モーションの長さ、ループの有無、区間の目印、視覚効果や矢を放つタイミングが記録されています。時間の単位は秒です。GLBには19関節のリグ、キャラクター、装備、モーションが含まれます。IKの結果は毎秒60回を基準に記録し、素早い打撃や正確な接触が必要な箇所には中間キーを追加します。
- 空間の単位はメートルです。上方向は+Y、正面は+Zです。移動ループは主にその場で再生する想定で、一部の姿勢の切り替えや単発モーションには骨盤の移動が含まれます。別のゲームキャラクターやUEのマネキンで使うには、関節のマッピングとリターゲティングが必要です。

### 2人のキャラクターを一緒に読み込む

2人は1つのGLBに収められた同じアニメーションを使います。共通ファイルでは、明るさの異なるグレーのマネキンを2体使います。現代戦の元のキャラクターは、隊員がオリーブ色、相手が青です。Blenderでは`RangerRig`と`PartnerRig`で同じ名前のトラックを選び、開始フレームをそろえます。各リグは19関節で、相手側の関節名には`partner_`という接頭辞が付きます。2つのルートが共有する原点を保ち、シーン全体を一緒に移動してください。

| シーン | ZIP内のファイル | 一緒に再生する要素 |
| --- | --- | --- |
| W031 負傷者を引きずって搬送 · W032 胸骨圧迫 | `Shared/field-pair.glb` · `Modern/field-pair.glb` | 胸骨圧迫では相手のベストのシェイプキーも有効にします。 |
| W065–W067 · W069–W072 | `Shared/teamwork-pair.glb` · `Modern/teamwork-pair.glb` | W065・W066・W072は共通ファイルに入っています。 |
| W068 無線機の受け渡し | `Modern/teamwork-radio-pair.glb` | 2人と同じ原点で`FieldRadio`の移動トラックを再生します。 |
| W073–W080 仲間の救助 | `Shared/rescue-pair.glb` · `Modern/rescue-pair.glb` | W073–W077は共通ファイルに入っています。 |
| W129–W133 · W135–W136 箱の運搬 | `Shared/cargo-pair.glb` | 手と取っ手の位置が合うように、2つのリグと`CargoBox`を一緒に再生します。 |
| W134 箱を持って段差をまたぐ | `Shared/cargo-step-pair.glb` | `CargoPassage`内では箱だけが動き、段差はその場に固定されています。 |
| W137–W141 · W143–W144 担架搬送 | `Modern/stretcher-pair.glb` | 救助者と負傷者の動作に合わせて、`stretcher`、車輪、ブレーキの各トラックを再生します。 |
| W142 担架の揺れを抑える | `Modern/stretcher-bump-pair.glb` | `StretcherPassage`には、担架の車輪が乗り越えるケーブルカバーが含まれています。 |

### 表現の範囲

モーションはゲームの演出用です。救助や地上誘導のシーンは、実際の訓練や手順の説明には使用できません。指の形は固定され、布は関節に合わせて動きます。背景のステージ、照明、魔法や銃口のエフェクト、スケルトン、軌跡はウェブプレビューで描画します。壁、ロープ、金床など一部の環境オブジェクトや、1人で演じる格闘モーションの対戦相手は省略しています。本のページは固定されており、薬瓶の栓や拳銃の弾倉など、一部の小道具の操作は手の動きで表現しています。

## 開発と再ビルド

Node.js 22.18とnpmで動作を確認しました。Windows PowerShellでこのフォルダを作業ディレクトリにします。

```powershell
npm.cmd ci
npm.cmd start
```

[ローカル版の図鑑](http://127.0.0.1:4186/)でブラウザ上の動作と言語の切り替えを確認できます。HTTPで開くと、検索条件、カテゴリ、選択したモーションの詳細がURLに残ります。`?theme=modern`、`?group=duo&sort=code`、`?motion=modern-field-cpr`などのリンクで目的の一覧やシーンを開けます。

### ローカルビルドと検証

`npm run build`の実行後は`dist/index.html`を直接開けます。ウェブ版のZIPを別の場所に移す場合は、すべて展開し、`assets`フォルダをindex.htmlと同じ場所に置いてください。ビルド結果、ZIP、スクリーンショット、動画はローカルに保存します。ウェブ版のZIPは`npm run release`で作成します。公開サイトへのデプロイは別途行います。

| コマンド | 実行内容 |
| --- | --- |
| `npm.cmd test` | 公開カタログ、姿勢の補間、IK、GLB、テーマ別のテスト |
| `npm.cmd run test:authoring` | 公開を保留しているモーションの接触も検証 |
| `npm.cmd run release` | テストとビルドの後にウェブ版のZIPを作成し、圧縮前後のバイト列を比較 |
| `npm.cmd run animations` | 全GLBを生成してKhronosの検証を行い、検索用の一覧と一緒に圧縮 |
| `npm.cmd run check:web` | ウェブ版のZIPを展開し、インストール済みのChromeでファイルを直接開いて検証 |
| `npm.cmd run check:web -- --http` | 一時的なローカルHTTPサーバーのサブパスで同じ検証を実行 |
| `npm.cmd run check:web -- --edge` | Edgeでオフライン検証。`--http`も併用できます。 |
| `npm.cmd run check:languages` | 3言語の画面表示、検索、言語設定の保存、GitHubリンクを検証 |
| `npm.cmd run check:shared` | 共通マネキン、元のキャラクターへの切り替え、2人のシーンのGLBダウンロードを検証 |
| `node --import tsx scripts/check-release.mjs --production` | 公開リスト、対象外のコード、以前のリンクを検証 |
| `npm.cmd run check:gallery` | 全カードをスクロールしながら、2つの時点でピクセルの変化を確認 |
| `npm.cmd run check:modern` | 現代戦の160枚のカードから実際にダウンロードしたGLBを再生し、元のモーションと照合 |
| `node --import tsx scripts/check-pairs.ts` | 2人のメッシュと地面、20通りのカメラ構図を検証 |
| `node --import tsx scripts/check-diversity.ts` | 再生時間と左右反転を考慮して現代戦のモーションの軌跡を比較 |
| `node scripts/check-legacy.mjs` | 初回リリースのZIPのハッシュ、ファンタジーのGLB、既存のIDとモーショントラックを照合。v1.0.0と現行版のZIPがローカルに必要です。 |
| `node --import tsx scripts/check-delivery.mjs` | 2つのZIPをソースと照合し、GLBの規格への適合とトラックの重複を検証 |
| `node scripts/preview.mjs` | ChromeとFFmpegで10種のモーションを再生してプレビュー用のMP4を生成 |
| `node scripts/preview.mjs --modern` | 現代戦で2人が登場する34シーンから音声なしのMP4を生成 |
| `node scripts/contact-sheet.mjs` | Chromeで2つのテーマのカードを並べた一覧画像を生成 |
| `blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/check-blender.py` | アニメーションZIP内のGLBを順に読み込み、スケルトンとモーションを検証 |

[モーション作成ガイド](AUTHORING.md) · [1.1.0の検証記録](VALIDATION.md) · 配布ファイルのオープンソースに関する表示（`dist/licenses.txt`）
