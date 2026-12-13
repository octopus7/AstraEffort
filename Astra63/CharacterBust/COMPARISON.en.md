# Modeling the same bust five times at six reasoning effort levels

[![Thirty head close-ups, with one run per row and one effort level per column](./grid.en.webp)](./grid.en.webp)

**Read across** to compare reasoning effort levels. **Read down** to see how much the same setting varied across five fresh builds. [Korean edition](./COMPARISON.md)

How much does a character change when the model starts over each time? We asked **GPT-6.3 Astra** to build the same bust five times at each of six effort levels. Look at the tilt of the face, the shape of the eyes, and where the fringe and accessories sit.

## References

| Original front view · Runs 1–5 | Generated straight-on view · Runs 2–5 | Generated hairless profile · Runs 2–5 |
|:---:|:---:|:---:|
| [<img src="./front.webp" alt="Original front view" height="280">](./front.webp) | [<img src="./from-02/straight.webp" alt="Estimated front view with the head upright" height="280">](./from-02/straight.webp) | [<img src="./from-02/profile.webp" alt="Estimated profile without hair or accessories" height="280">](./from-02/profile.webp) |

**Run 1** used only the original front view. For **Runs 2–5**, the coordinating chat [generated two additional views](./from-02/REFERENCES.en.md) from that image to help estimate facial proportions and depth. The original remained the guide for the eyes, expression and framing.

The change in references could explain some differences between Run 1 and later runs. We therefore measured variation across Runs 2–5, which shared the same images.

## Method

- **Fresh builds.** Each of the six existing chats received instructions to start with an empty Blender scene and new code, without consulting earlier models, scripts, renders or other chats’ work. The chats retained their conversation histories.
- **One request per build.** Each chat produced five separate builds, for 30 in total. The tables use **mid** for the app’s **medium** setting.
- **Framing.** Each bust extends through the neck, shoulders and clothed upper chest so the cut edge stays outside the head close-up.
- **Rendering.** A [shared capture script](./capture.py) fixed the front orthographic camera and lighting. Each 896 × 896 px image corresponds to a 320 × 320 px square starting 272 px from the left and 32 px from the top of the original. Blender 5.2 Cycles used three CPU threads and 12 samples.

## Results and elapsed time

**5 of 5 runs complete.** Each strip starts with the same crop of the original. Click any image to enlarge it.

Timing covers each request from the start of the turn through render review and recording the result. Start and finish times use Korea Standard Time, rounded to the nearest second. Several jobs shared one PC, so concurrent workloads may have affected the timings.

We asked all six chats to pay particular attention to iris texture while **max** was working on Run 1 and the other five were working on Run 2. All subsequent requests included that instruction.

### Run 1 · Original front view only

[![Run 1 head close-ups with the reference on the left](./heads-01.en.webp)](./heads-01.en.webp)

| Timing | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Elapsed** | **00:04:15** | **00:06:40** | **00:09:21** | **00:11:46** | **00:20:23** | **00:12:10** |
| Start | 18:59:55 | 18:59:59 | 19:00:02 | 19:00:05 | 19:00:08 | 19:00:13 |
| Finish | 19:04:10 | 19:06:39 | 19:09:23 | 19:11:51 | 19:20:31 | 19:12:23 |

At low and mid, broad locks frame the cheeks. Finer strands stand out in the fringe at high and xhigh. Max casts a deeper shadow over the eyes, while the central lock at ultra splits into two tips. One build per setting is too little to tell which differences will recur.

<details>
<summary>Modeling choices and remaining differences</summary>

| Effort | Modeling choices | Differences from the original |
|:---|:---|:---|
| low | Tilted eyes with teal irises, a faint smile, layered silver hair, cap ornaments and a blue halo. | Sharper eye corners and thicker side locks. A single front view left the depth of the hair at the back uncertain. |
| mid | Slanted eyes and a small smile follow the curves of the cheeks and nose. Silver hair, cap ornaments, a double halo and a sailor collar complete the bust. | Thicker bangs, sharper eye corners and a more defined jaw. Hair depth at the back was estimated. |
| high | The eyes differ in height and width. Teal irises, a slight smile and layered silver hair sit below the cap and halo. | Stronger shadows along the upper lids and between strands. The back of the head and hair required estimates. |
| xhigh | Uneven eye heights, teal irises, a soft smile, parted silver hair and a wave-shaped halo above a sailor outfit. | Deeper grooves in the fringe and sharper eye corners. The rear contours of the head and cap were inferred from the silhouette. |
| max | Small catchlights sit under the upper lids. The irises shift from navy to teal and lime, framed by silver hair and a blue halo. | Crisper eye corners and fringe edges. Less teal along the halo rim. |
| ultra | Silver bangs, a double blue halo, teal-to-lime irises and a faint smile above a sailor collar. | More distinct eye corners and hair texture. The front view left the back of the head and hair open to interpretation. |

</details>

### Run 2 · Original front view and two generated views

[![Run 2 head close-ups with the reference on the left](./heads-02.en.webp)](./heads-02.en.webp)

| Timing | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Elapsed** | **00:03:38** | **00:05:08** | **00:11:38** | **00:11:25** | **00:16:27** | **00:17:07** |
| Start | 19:13:06 | 19:13:09 | 19:13:12 | 19:13:14 | 19:20:44 | 19:13:18 |
| Finish | 19:16:44 | 19:18:17 | 19:24:50 | 19:24:39 | 19:37:11 | 19:30:25 |

In the first run with both additional views, the fringe between the eyes is broad at low and mid. High and xhigh show several layers of hair beneath the cap. At max and ultra, the lime lower irises contrast strongly with the upper lids.

<details>
<summary>Modeling choices and remaining differences</summary>

| Effort | Modeling choices | Differences from the original |
|:---|:---|:---|
| low | The tilted eyes have navy, teal and lime irises, defined pupils, catchlights and lid shadows. Silver hair surrounds a whale ornament. | Darker shadow on the left cheek, thicker side locks and heavier ribbon tips at the back. |
| mid | Slanted eyes and a small smile echo the original. Iris colors shift from navy shadow to teal and lime around defined pupils and small catchlights. | Thicker fringe, sharper eye corners and a paler blue halo. |
| high | The eyes follow the head tilt. Navy, teal and lime layers surround the pupils beneath lid shadows and small catchlights. | Sharper eye corners and strand boundaries, with a paler blue halo. |
| xhigh | Radial fibers run through the navy, teal and lime irises. Pupil rims, catchlights and shadows follow the slant of the eyes. | Sharper eye corners and fringe tips, with less blue along the halo rim. |
| max | The head tilts slightly above a small smile. Fine fibers and catchlights cross the navy-to-lime gradient beneath each lid. | More distinct eye corners and fringe tips, with a paler teal halo edge. |
| ultra | A tilted face, navy-to-lime irises, small catchlights, layered silver hair and a wave ornament. | Sharper eye corners and softer shading on the cheeks and bridge of the nose. |

</details>

### Run 3 · Original front view and two generated views

[![Run 3 head close-ups with the reference on the left](./heads-03.en.webp)](./heads-03.en.webp)

| Timing | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Elapsed** | **00:03:31** | **00:04:24** | **00:11:14** | **00:13:01** | **00:24:08** | **00:14:16** |
| Start | 19:16:57 | 19:18:29 | 19:25:01 | 19:24:51 | 19:37:25 | 19:30:55 |
| Finish | 19:20:28 | 19:22:53 | 19:36:15 | 19:37:52 | 20:01:33 | 19:45:11 |

Compared with Run 2, xhigh has a darker shadow inside the right side of the cap and max separates the hair into finer strands. At mid, the side locks extend below the eye corners and curve around both cheeks. At low, the fringe hides more of the blue band on the left.

<details>
<summary>Modeling choices and remaining differences</summary>

| Effort | Modeling choices | Differences from the original |
|:---|:---|:---|
| low | Tilted eyes with navy-to-teal and lime irises, catchlights and lid shadows, framed by silver hair and a whale ornament. | Sharper eye corners, fuller side locks and more evenly spaced hair tips at the back. |
| mid | A tilted face with a smile and asymmetric eyes. The irises combine layered navy, teal and lime with lid shadows, pupil rims and catchlights. | More angular eye corners, thicker fringe tips and a slightly paler halo. |
| high | Asymmetric eyes follow the head tilt. The irises include three color layers, defined pupils, lid shadows and small highlights. | A slightly pointier chin, crisper eye corners and more distinct strands. |
| xhigh | The head tilt and gaze follow the original. Navy, teal and lime surround the pupils beneath lid shadows and catchlights. | Sharper eye corners and fringe tips, subtler cap folds and less blue at the halo rim. |
| max | A tilted head and smile, with layered navy, teal and lime irises and small highlights around the pupils. | Sharper eye corners and fringe tips. The blue glow spreads less around the halo. |
| ultra | The eyes differ in width on the tilted face. Three iris colors surround defined pupils and small catchlights. | Stronger upper lid lines and eye corners, softer cap folds and lighter shading along the nose. |

</details>

### Run 4 · Original front view and two generated views

[![Run 4 head close-ups with the reference on the left](./heads-04.en.webp)](./heads-04.en.webp)

| Timing | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Elapsed** | **00:03:24** | **00:04:58** | **00:12:45** | **00:11:21** | **00:20:52** | **00:13:55** |
| Start | 19:20:40 | 19:23:05 | 19:36:26 | 19:38:07 | 20:01:44 | 19:45:22 |
| Finish | 19:24:04 | 19:28:03 | 19:49:11 | 19:49:28 | 20:22:36 | 19:59:17 |

Compared with Run 3, high has a longer strand over the left eye and xhigh casts a wider shadow under both sides of the cap band. Low shows soft shading beneath the chin. At max, the fringe stands out against the eyelids.

<details>
<summary>Modeling choices and remaining differences</summary>

| Effort | Modeling choices | Differences from the original |
|:---|:---|:---|
| low | A tilted head and smile, with curved irises carrying navy, teal and lime layers, pupil rims, catchlights and lid shadows. | Darker eye corners and thicker ribbon ends and hair at the back. |
| mid | Layered silver hair frames a tilted, smiling face. The irises have deep upper shadows, radial teal and lime fibers, defined pupils and glints. | More distinct eye corners, simpler side locks and fewer cap folds. |
| high | Layered silver hair and a wave halo follow the tilt of the head. Three iris colors, defined pupils and small glints sit under the upper lids. | The fringe covers more of the outer eye corner on the viewer’s left. The sky-blue halo rim is paler. |
| xhigh | Radial fibers cross three iris colors beneath the lid shadows. Pupil rims and small highlights follow the gaze. | Crisper eye corners and fringe tips, with a subtler nose highlight and softer cap folds. |
| max | The eyes follow the head tilt and gaze. Navy lid shadows sit above teal and lime fibers and small highlights around each pupil. | A sharper boundary between lashes and silver bangs and a deeper blue cap band. |
| ultra | The eyes differ in width on the tilted face. Fine fibers and glints run through a navy-to-teal and lime gradient. | Sharper eye corners, darker shadows between the bangs and lighter shading along the nose. |

</details>

### Run 5 · Original front view and two generated views

[![Run 5 head close-ups with the reference on the left](./heads-05.en.webp)](./heads-05.en.webp)

| Timing | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Elapsed** | **00:04:01** | **00:05:00** | **00:08:50** | **00:11:43** | **00:24:01** | **00:20:51** |
| Start | 19:24:16 | 19:28:16 | 19:49:24 | 19:49:41 | 20:22:48 | 19:59:32 |
| Finish | 19:28:17 | 19:33:16 | 19:58:14 | 20:01:24 | 20:46:49 | 20:20:23 |

Low and mid show a broad white section of the cap. At high, a fine strand inside the central lock reaches down between the eyes. Xhigh and max have deep shadows under the cap band. Ultra exposes more forehead above the eye on the viewer’s right than in Run 4.

<details>
<summary>Modeling choices and remaining differences</summary>

| Effort | Modeling choices | Differences from the original |
|:---|:---|:---|
| low | Slanted eyes with navy, teal and lime irises, highlights, defined pupils and lid shadows, framed by silver hair and a whale ornament. | Stronger eye corners, thicker locks at the back and a heavier collar over the shoulders. |
| mid | Silver hair follows the tilt of the face. Deep navy shadows give way to teal and lime around defined pupils and small glints. | Greater contrast between eye corners and irises, thicker bangs and a paler halo. |
| high | Layered silver hair and a wave halo frame the tilted face. Both irises shift from navy to teal and lime beneath lid shadows, with defined pupils and catchlights. | More vivid purple at the eye corners and lighter blue shadows beneath the cap. |
| xhigh | Radial fibers and three color layers follow the gaze, with defined pupils, upper lid shadows and small catchlights. | Sharper eye corners and fringe tips, with a softer highlight on the nose and gentler folds in the cap. |
| max | The tilted face has shaded upper lids, navy-to-teal and lime irises and small highlights. | Sharper pupil rims and fringe tips. The eye corner on the viewer’s right is slightly redder. |
| ultra | Upper lid shadows follow the tilt of the eyes. Navy, teal and lime irises surround tiny catchlights at the pupil edges. | A more pronounced right eye corner and a deeper shadow beneath the cap band. |

</details>

## Variation across fresh builds

The time ranges below cover Runs 2–5, which used the same three reference images.

| Elapsed | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Fastest | 00:03:24 | 00:04:24 | 00:08:50 | 00:11:21 | 00:16:27 | 00:13:55 |
| Slowest | 00:04:01 | 00:05:08 | 00:12:45 | 00:13:01 | 00:24:08 | 00:20:51 |

We compared all six pairs of renders from Runs 2–5 at each effort level. For each pair we took the absolute difference in each RGB channel at matching pixels, then averaged across channels, pixels and pairs. Larger values indicate more variation. Shape, position, lighting and color all affect this measure. It cannot tell us which build looks best or most closely matches the original.

| Mean absolute difference · 0~255 | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Full frame | 3.98 | 4.47 | 5.94 | 5.45 | 4.74 | 6.29 |
| Eye region | 9.64 | 12.82 | 11.59 | 8.93 | 12.29 | 13.11 |

The full frame includes the background and measures 896 × 896 px. The eye region is a fixed 291 × 129 px rectangle starting at (314, 543) from the top left. It also includes some fringe and skin.

Across Runs 2–5, **low (3.98)** varied least over the full frame and **xhigh (8.93)** varied least around the eyes. The outlines of the cap and halo stayed similar at low. At xhigh, the shadow under the cap band deepened after Run 2 while the eye shape changed little. At ultra, the way the central fringe splits and the shading around the eyes changed between Runs 2 and 5.

The choice of crop affects which setting looks most consistent. With only four builds per setting using the same images, and with conversation history retained, these results cannot establish a general relationship between reasoning effort and consistency.

## File sizes

The Blender files and individual renders stay local. Each cell gives the size of one model in decimal megabytes (1 MB = 1,000,000 bytes).

| Run · MB | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Run 1 | 3.293 | 3.874 | 5.426 | 8.476 | 29.626 | 9.979 |
| Run 2 | 6.845 | 6.626 | 10.538 | 18.315 | 36.530 | 13.133 |
| Run 3 | 4.906 | 5.159 | 11.643 | 24.787 | 39.983 | 18.027 |
| Run 4 | 7.135 | 7.420 | 12.331 | 26.184 | 51.806 | 18.810 |
| Run 5 | 4.714 | 7.853 | 15.373 | 28.650 | 51.630 | 18.951 |

The 30 models total 508.025 MB, or 487.374 MB compressed as a ZIP. The GitHub summary for both languages totals 4.639 MB, including the reports, comparison images, references and capture script.

## Token usage by run

Each cell shows the increase in the chat’s token count from just before the request through recording the result. Counts include cached input. Image generation and reporting in the coordinating chat are excluded.

| Run | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Run 1 | 637,646 | 1,557,699 | 2,496,095 | 4,399,318 | 4,168,256 | 5,593,326 |
| Run 2 | 887,155 | 1,411,874 | 4,123,094 | 3,413,611 | 5,897,475 | 3,111,277 |
| Run 3 | 813,914 | 1,200,436 | 4,210,200 | 2,756,421 | 6,208,603 | 4,133,465 |
| Run 4 | 939,563 | 1,723,430 | 3,809,117 | 3,262,856 | 6,664,334 | 5,704,826 |
| Run 5 | 1,379,933 | 1,956,625 | 1,484,885 | 3,898,150 | 7,165,380 | 3,811,432 |
| **Total** | **4,658,211** | **7,850,064** | **16,123,391** | **17,730,356** | **30,104,048** | **22,354,326** |
