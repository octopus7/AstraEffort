# 우물가의 주민들 · 복식 시안 01

2026-12-12 KST · Astra 6.3

| 게임에서 직접 촬영한 우물 광장 | 주민을 추가한 이미지 생성 시안 |
| --- | --- |
| [![게임 원본](square-capture.png)](square-capture.png) | [![복식 시안](square-villagers-v1.png)](square-villagers-v1.png) |

왼쪽 주민의 붉은 머릿수건은 기와에서, 청록색 치마는 창유리에서 색을 가져왔다. 물을 길으러 가는 주민은 황토색 조끼와 회청색 셔츠로 구분했다. 농가로 돌아가는 주민은 멀리서도 밀짚모자와 채소 상자로 알아볼 수 있게 했다.

게임에서 촬영한 원본은 1920 × 1080이다. 오른쪽 그림은 이 한 장을 내장 이미지 생성 도구로 편집한 1672 × 941 복식 제안이다. 인물의 크기와 동작, 조명은 미술 검토용이며, 생성 과정에서 배경의 붓터치와 일부 비례도 달라졌다. 이 시안에 맞춰 만든 [게임 속 주민 세 명](../../screens/residents/well.png)은 같은 위치의 카메라로 3초 시점에 다시 촬영했다. [주민 영상](../../media/morning-rounds.mp4)에서 보행과 소품 움직임을 볼 수 있다.

## 촬영 명령

왼쪽 원본은 주민을 추가하기 전의 게임 화면이다. 아래 명령은 현재 빌드에서 주민이 있는 같은 구도를 촬영한다.

```powershell
.\target\release\rustgame.exe --views target/villager-study --only square --time 3 --width 1920 --height 1080 --scale 2
```

## 이미지 생성에 사용한 원문

```text
Use case: compositing. Make ONE finished landscape 16:9 image, a villager costume and scale paintover for an original stylized 3D game.
Image 1 is the actual empty village from the game and the EXACT EDIT TARGET. Treat it as a locked backplate. Keep the SAME camera and framing, aspect ratio, size of the well, architecture, lighting, colours, world geometry, well with its rope and suspended bucket, all foliage, paving and paths. Keep the original visible background everywhere. ONLY insert three different adult local people doing daily errands, their carried items and their ground/contact shadows. Do not redesign, zoom, repaint or beautify the background. There are three discrete open spaces.

1. In the left foreground, feet near 31% across, 84% down the image, an adult woman about 28, walking leftwards and slightly toward camera, caught in an easy natural stride with her head turned a little back toward the square. Full figure roughly 35% of picture height, distinct from well. Sunlit copper-brown hair gathered in one loose low braid under a narrow faded brick-red tied kerchief, a warm expressive face with a small smile. A cream linen blouse with loose elbow sleeves, fitted tobacco-brown buttoned work vest, muted deep peacock teal calf-length skirt with broad sculpted folds and a subtle woven hem stripe, a short warm oatmeal apron tied slightly to the side, scuffed chestnut ankle boots. A handle of a small wicker basket hooked over her forearm, a few sprigs of lavender and herbs inside. Her free arm swings. Give her a beautiful, distinctive silhouette at game distance.
2. Just to the right of the well, feet near 71% across and 89% down, a sturdy male villager in his early forties seen in three-quarter profile walking to the left toward the well; leave a small clear gap between him and stone rim. Full figure around 38% image height. Short tousled wavy dark brown hair, neat short beard, friendly sun-browned face. Washed blue-grey rolled sleeve linen shirt, muted warm ochre waistcoat, narrow russet neckerchief, practical belt and small leather pouch, charcoal brown cuffed breeches, sand stockings and well-worn leather work boots. He carries a modest separate empty wooden pail by its arched handle low at his side. Natural weight shift and relaxed shoulders. Not posing. Preserve the existing bucket hanging at the well as well.
3. Farther away on the upper right dirt path, feet near 81% across, 51% down, a smaller adult farm worker walking AWAY toward the right arched door. Approximately 19% of image height. Rear three-quarter view, soft broad straw hat, faded sage work tunic, dark umber trousers, small slatted wooden produce crate held in front. This person must be smaller by perspective.

Give them a common, understated rural European village workwear language, simple locally dyed matte fabrics, charming details from a working life. A little textile edging, functional closures, softly weathered seams; avoid elaborate decoration. The silhouettes and occupations must read instantly at thumbnail size. Each independent figure should feel like a native realtime stylized game model made by the SAME artists as the existing environment: rounded simplified sculpted planar forms, hand-painted diffuse textures, soft bevels, grouped hair locks, deliberate broad cloth folds, subtle painterly colour variation, NO black outlines. Grown-up appealing character design with slightly enlarged heads, roughly 5.5 to 6 heads tall, clear adult features and lively eyes, beautifully designed hands and sturdy feet. Not chibi. Match the exact elevated camera perspective, warm sun from upper screen right catching shoulders and heads, soft cool shade and yellow-green bounce off the meadow. Strong natural ambient occlusion at soles, convincing cast shadows onto the existing flagstones and dirt in the same direction as the well's shadow toward the left. Each foot sits at the correct depth. Keep casual, asymmetrical, varied walking rhythms with clear space around each figure. Well and winch remain readable. No crowd, no extra characters, no additional scenery, no modern clothing, no costume fantasy armour, no glossy toy look, no photorealism, no anime line art, no HUD, no labels, no text, no border, no inset.
```
