# Creek village · 제작 지시 기록 · 制作指示の記録

[English](#en) · [한국어](#ko) · [日本語](#ja) · [6.2 production log, requests 01–18](../../../Astra62/rustgame/docs/max/PROMPTS.md)

<a id="en"></a>

## English

These are condensed user instructions in production order. The Korean section retains short quotations. Engineering choices, camera timings and music settings are identified separately in the [report](REPORT.md).

| Stage | Direction from the user |
| --- | --- |
| Origins | Start a Windows Rust 3D project on a square base. Explore a 20 m square miniature and make turf, soil and flowing water meet naturally. |
| Art | Generate a target painting. Keep the bright stylized game look and soften saturation in the shadows so it feels less juvenile. |
| Life and material | Model wind, water, swaying foliage, exposed roots, eroded banks, weathered plaster, moss, sparse climbing plants and the remains of an abandoned building. |
| 6.2 finish | Fix the trunk-to-root transition, carry the bark treatment across the other trees and match the painting. Add calm music. Grade with cool shadows, selective colour accents, a 3D LUT and occlusion where helpful. |
| 6.3 rebuild | Assess the previous result and start a separate version. Rebuild all models, textures and shaders to evaluate modelling quality. Move branches from their joints. Keep the older files available for comparison. |
| Scale | Expand the village with three different additional houses, a well in the centre and a camera scenario. Reduce the conspicuous texture on stepped water. |
| Film and music | Shorten the proposed 90 seconds to 45. Compose to the camera progression while retaining the musical style. |
| Art authority | Save a generated village design. Keep records of both generations. The user's Nano Banana 3 image is the single source of truth. Stop using the earlier study. Use the separate sheet for buildings. |
| Preservation and documentation | Keep the existing model files for a later comparison. Use the spelling `Astra63`. Organize the improvement report as original art → 6.2 → 6.3, include the user's prompts and provide English by default with Korean and Japanese editions. |
| Villagers | Design work clothes over a real capture of the village. Model the three residents from that study in parallel using Astra 6.3 Max. Give each a natural route through the village. |
| Daily life | Add chimney smoke and other signs of daily life, then film the residents. Boots should raise dust on dirt and leave ripples in puddles that mirror the sky. |

<a id="ko"></a>

## 한국어

사용자가 요청한 내용을 제작 순서대로 묶었다. 인용부호 안은 실제 지시의 일부다. 수치와 제작 방식 중 구현 과정에서 정한 사항은 [보고서](REPORT_ko.md)에 따로 적었다.

| 단계 | 사용자 지시와 맥락 |
| --- | --- |
| 출발 | Windows용 Rust 3D 프로젝트를 빈 사각 바닥에서 시작했다. “20mx20m 규모로 일단 미니어쳐 구현해보려하거든”이라는 요청으로 작은 마을의 범위를 정했다. |
| 물가 | “특히 풀이 자란땅 흙땅 물 이어지는 부분이 좀 자연 스러우면 좋겠는데”에서 시작해, 흙둑에 물이 깎은 면과 뿌리, 흙덩이를 보이도록 했다. |
| 그림 | “화사한 스타일라이즈드 게임 색조 원해”, “채도만 좀 암부 누르면 좋겠는데”라는 요청에 따라 밝은 부분의 색은 살리고 그늘의 채도를 낮췄다. |
| 움직임과 노후 | 풀과 잎 덩이의 흔들림, 바람이 지난 흔적, 물결과 물가를 살렸다. 건물은 벽 벗겨짐, 흙때, 이끼, 지나치지 않은 덩굴과 폐허를 요청했다. |
| 6.2 후반 | “나무몸과 뿌리 연결이 부자연스럽다 해결해줘”라는 요청에 이어 다른 나무와 수피의 화풍을 다듬었다. 잔잔한 음악, 푸른 암부, 선택적인 색 강조, 3D 색보정 텍스처와 차폐도 요청했다. |
| 6.3 재제작 | “모델링은 완전히 새로 한다 텍스쳐링이나 셰이더 까지”, “가지기반으로 자연스럽게 흔들리게 잘처리해줘”를 새 버전의 기준으로 삼았다. |
| 마을 확장 | “다른 집 3채로 맵 규모도 키우고”, “중앙에 우물도 있다”, “영상연출용 카메라 시나리오도 추가해”와 함께 계단식 물에서 도드라지는 무늬를 줄이라고 했다. |
| 영상과 음악 | “90초는좀 긴데 45초는 무리인가?”, “음악도 그 흐름에 맞춰 작곡원해 음악풍은 유지”라는 요청으로 길이와 음악의 방향이 정해졌다. |
| 기준 이미지 | 새 마을 조감도를 생성해 저장한 뒤 직접 제공한 나노바나나 3 그림을 “이버전을 SSOT로 사용한다 이전 버전은 보지마”라고 지정했다. 두 생성 이력은 함께 보존하고 “건물은 이거 참고한다”라고 한 별도 시트를 세부 형태에 우선했다. |
| 보존과 문서 | “파일유지하고 나중에 비교할거야”, “A대문자”에 따라 경로를 `Astra63`으로 맞췄다. 보고서에는 “원화 -> 6.2 -> 6.3(현재버전)” 순서와 사용자 지시 요약을 넣는다. 영어를 기본 파일로 두고 한국어와 일본어에는 언어 코드를 붙인다. |
| 주민 | “실제 월드를 캡쳐한 이미지 기반으로” 복식 시안을 만들고 “이 시안대로 주민 3명 모델링하고 실제 마을 안에서 각자 자연스럽게 돌아다니도록 구현해줘”라고 했다. “Astra 6.3 Max 설정으로 병렬 제작”을 지정했다. |
| 생활감과 발걸음 | 굴뚝 등 생활감이 느껴지는 이펙트와 인물 중심 연출을 요청했다. “흙땅을 밟을땐 발걸음 먼지처리도 원해”, “길에는 물웅덩도 있고 하늘이 반사되는 거울같은 느낌 밟으면 파문이 인다”라고 했다. |

<a id="ja"></a>

## 日本語

依頼内容を制作順に要約した。実装時に決めた数値や手法は[レポート](REPORT_ja.md)に記載した。

| 段階 | ユーザーからの指示 |
| --- | --- |
| 出発点 | Windows 向け Rust 3D プロジェクトを四角い床から始める。まず一辺 20 m のミニチュアで草地と土、水の境界を自然につなぐ。 |
| 美術 | 目標の原画を生成する。明るいスタイライズ表現を保ちつつ、影の彩度を落として幼さを抑える。 |
| 動きと経年変化 | 草と葉のまとまりが揺れ、風が抜け、水が流れる村にする。川岸には露出した根と浸食された土塊、建物には剝がれた塗り壁、土汚れ、苔、控えめなつる植物、崩れた遺構を追加する。 |
| 6.2 後半 | 幹と根の接続を直し、ほかの木にも樹皮表現を広げる。穏やかな音楽、青みのある影、特定の色の強調、3D LUT、必要な遮蔽表現を加える。 |
| 6.3 再制作 | 前版を確認し、モデルの制作能力を評価できるように形状、テクスチャ、シェーダーを一から作る。枝の付け根を中心に動かす。 |
| 村の拡張 | 異なる家をさらに 3 軒建てて範囲を拡大する。中央に井戸を置き、映像用のカメラ進行を考える。段差を流れる水で目立っていた模様を改善する。 |
| 映像と音楽 | 当初案の 90 秒を 45 秒にする。曲調を保ちながら映像の流れに合わせて作曲する。 |
| 参照画像 | 新しい村の鳥瞰図を生成して保存する。両方の制作履歴を残し、ユーザー提供の Nano Banana 3 版だけを配置の基準とする。先の案は以降参照しない。建物の形には別の資料を使う。 |
| 保存と記録 | 初期モデルのファイルを後日比較できるよう保管する。表記は大文字 A の `Astra63`。原画 → 6.2 → 6.3 の順で改善内容と依頼文をまとめ、英語を標準にして韓国語版と日本語版を添える。 |
| 住民 | 実際の村の画面に合わせて衣装を提案し、採用した案から住民 3 人を Astra 6.3 Max で並行制作する。それぞれが自然に村を歩くようにする。 |
| 暮らしと足元 | 煙突の煙など暮らしの気配を足してから住民を中心にした映像を撮る。土の道で足元にほこりが舞い、空を映す水たまりを踏むと波紋が広がるようにする。 |

## Source records · 생성 자료 · 生成記録

- [Village studies, current image and provenance](design/README.md)
- [Original texture-generation instructions and source paintings](../assets/materials/SOURCES.md)
- [Composition and camera cues](../tools/music/README.md)
- [Villager costume study, game capture and generation prompt](design/villagers/README.md)

The village generation prompt in the design record belongs to the archived study. The exact prompt used with Nano Banana 3 was not provided.
