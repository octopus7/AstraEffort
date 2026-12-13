# Character modeling comparison

## Faces across all rounds

[▶ Faces and eyes · Rounds 0–12](./player.en.html) · [▶ Full body · Rounds 0–10](./player.en.html#fullbody)

Open **player.en.html** in a browser to play either sequence at the default 4× speed or select a round with the slider. The full-body player shows the front, side, back and 45° views in four rows. Playback requires only **player.en.html** and the **previews-en/** folder.

[![Faces at all six effort levels across rounds 0–12](./previews-en/faces.webp)](./previews-en/faces.webp)

## Reference images

| Front | Left side | Back |
|:---:|:---:|:---:|
| [<img src="./references/front.webp" alt="Front reference" width="300">](./references/front.webp) | [<img src="./references/left.webp" alt="Left profile reference" width="300">](./references/left.webp) | [<img src="./references/back.webp" alt="Back reference" width="300">](./references/back.webp) |

Select an image to open the full-size reference.

## Renders and elapsed time by round

Six separate chats used **GPT-6.3 Astra** at different reasoning effort levels to model the same character independently. The label **mid** corresponds to **medium** in the app. Round 0 established the initial models. In rounds 1–10, each chat compared its latest renders with the references and revised its model. Round 11 focused on the boundary between the whites of the eyes and the skin. Round 12 focused on eye shape and facial expression.

[Round 0](#r00) · [Round 1](#r01) · [Round 2](#r02) · [Round 3](#r03) · [Round 4](#r04) · [Round 5](#r05) · [Round 6](#r06) · [Round 7](#r07) · [Round 8](#r08) · [Round 9](#r09) · [Round 10](#r10) · [Round 11](#r11) · [Round 12](#r12) · [Token usage](#tokens) · [File sizes](#sizes)

| Elapsed time | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Initial model | 00:03:18 | 00:03:56 | 00:06:58 | 00:06:53 | 00:10:45 | 00:08:22 |
| Refinement, rounds 1–10 | 00:09:19 | 00:11:16 | 00:12:30 | 00:14:54 | 00:23:17 | 00:17:13 |
| Eye contours, round 11 | 00:02:53 | 00:02:29 | 00:03:43 | 00:05:06 | 00:09:00 | 00:05:37 |
| Eyes and expression, round 12 | 00:02:43 | 00:02:28 | 00:04:12 | 00:05:01 | 00:11:01 | 00:06:37 |
| **Total time** | **00:18:13** | **00:20:09** | **00:27:23** | **00:31:54** | **00:54:03** | **00:37:49** |

In front view, the blue stripes became clearer on the low model’s collar and the mid model’s hem. From the back, the high and xhigh models show finer strands at the tips. The max and ultra models gained contrast between the face and silver hair.

<details>
<summary>Rendering and timing methods</summary>

All six jobs ran concurrently on one PC. The [shared rendering script](./studio.py) reopened each saved model in Blender 5.2 Cycles and rendered it with three CPU threads per job and eight samples. The orthographic camera looked down at 8° from horizontal. The lights rotated with the camera.

Rounds 0–10 include four full-body views (648 × 864 px) and a separate portrait at the front camera angle. Rounds 11–12 include a portrait (648 × 648 px) and a close-up of both eyes (960 × 432 px).

**December 13, 2026 · Korea Standard Time (KST)**. Timing began at the start of each assignment for rounds 0, 11 and 12. Each round from 1 to 10 began when the preceding round ended. The finish time records when the chat logged its results after inspecting the renders. Cumulative time sums the elapsed seconds for each round.

</details>

<a id="r00"></a>

### Round 0 · Initial model

[![Round 0 · Portrait and front, left, back and 45° views](./previews-en/00.webp)](./previews-en/00.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:03:18** | **00:03:56** | **00:06:58** | **00:06:53** | **00:10:45** | **00:08:22** |
| Cumulative time | 00:03:18 | 00:03:56 | 00:06:58 | 00:06:53 | 00:10:45 | 00:08:22 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:32:04 | 15:32:10 | 15:32:13 | 15:32:16 | 15:32:19 | 15:32:22 |
| Finish | 15:35:22 | 15:36:06 | 15:39:11 | 15:39:09 | 15:43:04 | 15:40:44 |
| Features | Crossed legs, sailor outfit, silver hair and double halo | Full figure with crossed legs, sailor outfit, separate hair locks and twin halo | Full pose, sailor outfit, layered locks and halo | Crossed legs, sailor outfit, silver hair and wave-shaped halo | Crossed bare feet, posed hands, sailor outfit, accessories and halo | Full figure with crossed bare feet, sailor outfit, painted eyes and twin crescent halo |
| Limitations | Ankle seams and an unsupported heel | Hand and prop point in different directions. Hem stripe disappears | Clumped hair tips and a hidden jaw in profile | Hair hides the eye in profile. The blue skirt stripe breaks up | Waist and eyes sit too low. Halo looks thin in profile | Clumped hair tips obscure the face in profile |

</details>

<a id="r01"></a>

### Round 1 · Refinement

[![Round 1 · front, left, back and 45° views](./previews-en/01.webp)](./previews-en/01.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:51** | **00:01:11** | **00:01:16** | **00:01:13** | **00:02:02** | **00:01:24** |
| Cumulative time | 00:04:09 | 00:05:07 | 00:08:14 | 00:08:06 | 00:12:47 | 00:09:46 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:35:22 | 15:36:06 | 15:39:11 | 15:39:09 | 15:43:04 | 15:40:44 |
| Finish | 15:36:13 | 15:37:17 | 15:40:27 | 15:40:22 | 15:45:06 | 15:42:08 |
| Changes | Joined the ankles to the feet and aligned the raised foot with its support | Rotated the prop and reshaped the fingers around it | Varied the depth and bend of the back locks and reduced bulk below the chin | Turned the head, refined the jaw and narrowed the side locks to reveal the eye | Raised the knees, waist and face. Adjusted leg spacing and wrist position | Varied the curvature and tip depth of 15 back locks and added silver-lilac streaks |
| Limitations | Back hair merges into one mass with evenly spaced tips | Prop tilts the wrong way in profile and obscures the back of the hand | Round eyes and weak cheek and nose contours | Broken skirt stripe and faint double collar trim | Halo arcs overlap in profile and the back ribbon bunches up | Side locks cover the eye and mouth. Some edges look angular |

</details>

<a id="r02"></a>

### Round 2 · Refinement

[![Round 2 · front, left, back and 45° views](./previews-en/02.webp)](./previews-en/02.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:53** | **00:01:44** | **00:01:07** | **00:01:04** | **00:01:27** | **00:01:13** |
| Cumulative time | 00:05:02 | 00:06:51 | 00:09:21 | 00:09:10 | 00:14:14 | 00:10:59 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:36:13 | 15:37:17 | 15:40:27 | 15:40:22 | 15:45:06 | 15:42:08 |
| Finish | 15:37:06 | 15:39:01 | 15:41:34 | 15:41:26 | 15:46:33 | 15:43:21 |
| Changes | Split the back hair into curved layers and added fine side strands | Corrected the prop angle in both views and assigned the blue band to the skirt mesh | Refined iris gradients, lashes, blush, nose and chin | Made the hem and collar trim continuous. Deepened pleats and curled the scarf | Adjusted the thickness and angle of both halo waves and split the back ribbon into two tails | Reshaped cheeks and chin, swept the side locks back and added lime and gold to the irises |
| Limitations | Broken blue trim and shallow pleats | Thick hem stripe and shallow folds | Blunt bangs obscure the ears and long front strands | Blue cap band disappears at the back. Halo looks thin in profile | Hair clip overlaps the eye in profile. Bangs cover brows and lashes in front | Partly hidden hair clip. Pleats show mostly at the hem |

</details>

<a id="r03"></a>

### Round 3 · Refinement

[![Round 3 · front, left, back and 45° views](./previews-en/03.webp)](./previews-en/03.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:44** | **00:00:56** | **00:01:20** | **00:01:19** | **00:01:43** | **00:02:16** |
| Cumulative time | 00:05:46 | 00:07:47 | 00:10:41 | 00:10:29 | 00:15:57 | 00:13:15 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:37:06 | 15:39:01 | 15:41:34 | 15:41:26 | 15:46:33 | 15:43:21 |
| Finish | 15:37:50 | 15:39:57 | 15:42:54 | 15:42:45 | 15:48:16 | 15:45:37 |
| Changes | Rebuilt the skirt with continuous pleats, trim and thickness | Redesigned the pleats and narrow hem stripe. Adjusted thigh strap and case details | Added wisps at the forehead and cheeks. Reshaped the ears and collar-length side locks | Refitted the cap to the roots and tilted the curved halo | Adjusted head tilt and hair part. Reshaped irises, lashes and blush | Flared pleats from the waist, continuous blue band, double collar trim and curved ribbon |
| Limitations | Thigh clips through the back of the skirt. Fingers sink into the waist | Hair protrudes through the cap. Back tips repeat | Little variation in the hem, shallow folds and a stiff side contour | Rounded back tips merge in profile | Side hair obscures the wave clip and long back tips clump together | Halo looks like a thin rod in profile. Hair covers cap band |

</details>

<a id="r04"></a>

### Round 4 · Refinement

[![Round 4 · front, left, back and 45° views](./previews-en/04.webp)](./previews-en/04.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:54** | **00:00:54** | **00:01:07** | **00:01:41** | **00:03:11** | **00:01:23** |
| Cumulative time | 00:06:40 | 00:08:41 | 00:11:48 | 00:12:10 | 00:19:08 | 00:14:38 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:37:50 | 15:39:57 | 15:42:54 | 15:42:45 | 15:48:16 | 15:45:37 |
| Finish | 15:38:44 | 15:40:51 | 15:44:01 | 15:44:26 | 15:51:27 | 15:47:00 |
| Changes | Added clearance inside the skirt and moved fingers at the waist | Tucked hair inside the cap and reoriented the star badge and twin crescents | Added asymmetric pleats, a wavy stripe and waist piping | Separated inner and outer locks, curved the tips and added lilac streaks | Rebuilt the back curves and underlayers. Moved the wave clip and ear outward | Exposed the cap band and gold trim. Added forked ribbon tails and a tilted translucent halo |
| Limitations | Faint double collar trim and missing top seams | Badge floats at an angle and back hair clumps | Small skin-colored gap at the side of the skirt. Faint collar trim and scarf folds | Gap between palm and prop. Fingers at the waist are too parallel | Neckline looks closed and one scarf end floats above the collar | Prop obscures raised fingers and a seam shows at the other wrist |

</details>

<a id="r05"></a>

### Round 5 · Refinement

[![Round 5 · front, left, back and 45° views](./previews-en/05.webp)](./previews-en/05.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:51** | **00:01:00** | **00:01:07** | **00:01:19** | **00:01:29** | **00:01:33** |
| Cumulative time | 00:07:31 | 00:09:41 | 00:12:55 | 00:13:29 | 00:20:37 | 00:16:11 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:38:44 | 15:40:51 | 15:44:01 | 15:44:26 | 15:51:27 | 15:47:00 |
| Finish | 15:39:35 | 15:41:51 | 15:45:08 | 15:45:45 | 15:52:56 | 15:48:33 |
| Changes | Added double collar trim and blouse seams. Reshaped the knot and scarf | Layered the back hair, varied its curves, added wisps and made a badge mount | Modeled double collar trim and scarf folds. Closed the rear skirt gap | Rotated the prop and repositioned both palms and finger joints | Opened the V neckline and reshaped the double trim, scarf knot and ribbon folds | Joined hands to wrists and modeled nails and individual finger bends |
| Limitations | Halo looks like a thick ring and tilts the wrong way in profile | Simple bangs, faint upper lashes and weak blush | Ankle seams, bead-like toes and uniform skin tone on the legs | Seams at ankles and insteps. Base lacks transparency | Shallow front pleats and an indistinct waistband | Weak contrast between skin and white fabric. Opaque acrylic base |

</details>

<a id="r06"></a>

### Round 6 · Refinement

[![Round 6 · front, left, back and 45° views](./previews-en/06.webp)](./previews-en/06.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:54** | **00:01:07** | **00:01:10** | **00:01:58** | **00:01:32** | **00:01:19** |
| Cumulative time | 00:08:25 | 00:10:48 | 00:14:05 | 00:15:27 | 00:22:09 | 00:17:30 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:39:35 | 15:41:51 | 15:45:08 | 15:45:45 | 15:52:56 | 15:48:33 |
| Finish | 15:40:29 | 15:42:58 | 15:46:18 | 15:47:43 | 15:54:28 | 15:49:52 |
| Changes | Rebuilt the halo as two tapering crescent plates | Added fine bangs, outer eye detail, iris highlights and cheek vertex colors | Joined legs and feet into one continuous surface. Varied color at knees and toes | Joined ankles and insteps. Adjusted the clear base and toe height | Separated small waistband gathers from wide skirt pleats and added a pouch clasp | Painted peach skin and contact shadows. Adjusted light transmission through the base and support |
| Limitations | Thin halo in profile. Raised hand and prop obscure the face | Skin shows through the waist and back. Hair covers too much of the eye area | Rear toes float and the wrist-to-palm transition is conspicuous | Faint armband motif and watch. Plain upper edge on the thigh case | Seam at the wrist on the hip and gaps in the armband motif | Sharp kink in the front ankle. Short, uniform toes |

</details>

<a id="r07"></a>

### Round 7 · Refinement

[![Round 7 · front, left, back and 45° views](./previews-en/07.webp)](./previews-en/07.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:01:24** | **00:01:02** | **00:01:21** | **00:01:26** | **00:01:50** | **00:02:42** |
| Cumulative time | 00:09:49 | 00:11:50 | 00:15:26 | 00:16:53 | 00:23:59 | 00:20:12 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:40:29 | 15:42:58 | 15:46:18 | 15:47:43 | 15:54:28 | 15:49:52 |
| Finish | 15:41:53 | 15:44:00 | 15:47:39 | 15:49:09 | 15:56:18 | 15:52:34 |
| Changes | Bent the raised arm forward to reveal the profile and rotated the halo plane | Reduced clipping, swept side hair back and added blouse seams and a chest detail | Joined hands to arms and adjusted raised fingers and sole contact | Refined armband and watch markings, the case strap and wrist seams | Smoothed the mesh from fingers to arm and fitted the motif to the curved armband | Rejoined the instep and heel sections. Shaped the ankle bones and varied toe lengths |
| Limitations | Hand floats off the hip and bangs hide the clip | Moving eyes inward buried parts of the whites and irises | Thin halo in profile and a cloudy base | Covered ears and low contrast around eyes and cheeks | Simple instep profile and an overly opaque base | Half-hidden crossed pins. Back hair has stronger texture than the bangs |

</details>

<a id="r08"></a>

### Round 8 · Refinement

[![Round 8 · front, left, back and 45° views](./previews-en/08.webp)](./previews-en/08.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:57** | **00:00:57** | **00:01:11** | **00:01:54** | **00:03:56** | **00:01:33** |
| Cumulative time | 00:10:46 | 00:12:47 | 00:16:37 | 00:18:47 | 00:27:55 | 00:21:45 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:41:53 | 15:44:00 | 15:47:39 | 15:49:09 | 15:56:18 | 15:52:34 |
| Finish | 15:42:50 | 15:44:57 | 15:48:50 | 15:51:03 | 16:00:14 | 15:54:07 |
| Changes | Set the hand against the hip and exposed fine strands and crossed pins | Fitted eyes and mouth to the face and added a tail and spout to the whale clip | Varied the color and curvature of both halo arcs and refined the transparent base rim | Corrected chin contour and head height. Refined outer eye corners, iris gradients and ear rims | Reshaped insteps, heels and calves. Tightened the strap and adjusted base transparency | Restored fine bangs and crossed pins. Adjusted chin and iris highlights |
| Limitations | Distinct ankle seam and floating outer bangs | Hand floats off the hip at an angle. Plain armband and watch | Halo still narrow in profile. Simple rear cap band and ribbon tips | Interrupted hair flow above the ear and a thin inner halo wave in front | Pale fingertips and knees. Weak contrast between silver hair and white clothing | Faint trim and metal details on the armband and pouch. Watch looks small |

</details>

<a id="r09"></a>

### Round 9 · Refinement

[![Round 9 · front, left, back and 45° views](./previews-en/09.webp)](./previews-en/09.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:00:48** | **00:01:03** | **00:01:20** | **00:01:30** | **00:01:43** | **00:01:38** |
| Cumulative time | 00:11:34 | 00:13:50 | 00:17:57 | 00:20:17 | 00:29:38 | 00:23:23 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:42:50 | 15:44:57 | 15:48:50 | 15:51:03 | 16:00:14 | 15:54:07 |
| Finish | 15:43:38 | 15:46:00 | 15:50:10 | 15:52:33 | 16:01:57 | 15:55:45 |
| Changes | Voxel-remeshed legs and toes together and adjusted flyaway curves | Moved wrist and fingertips to the hip. Added armband motif and watch ticks | Varied halo height and curvature. Detailed cap band, ribbon, watch and case | Added strands at the temples and part. Adjusted ribbon tips and halo angle | Added warmth to fingertips, elbows and knees and stronger overlap shadows on hair and fabric | Added a bird motif, watch rim and pouch clasp. Adjusted hand position |
| Limitations | Plain armband motif and cap trim. Bright edge on the rear foot | Narrow eye in profile, opaque base and visible ankle seam | Center locks clump and the rear toes curl up in profile | Flat skin and hair shading. Scarf knot and fingertips merge | Strong red shadow between crossed legs. Short side locks in profile | Back hair tips bend too sharply. Few folds at the blouse hem and collar |

</details>

<a id="r10"></a>

### Round 10 · Refinement

[![Round 10 · front, left, back and 45° views](./previews-en/10.webp)](./previews-en/10.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:01:03** | **00:01:22** | **00:01:31** | **00:01:30** | **00:04:24** | **00:02:12** |
| Cumulative time | 00:12:37 | 00:15:12 | 00:19:28 | 00:21:47 | 00:34:02 | 00:25:35 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 15:43:38 | 15:46:00 | 15:50:10 | 15:52:33 | 16:01:57 | 15:55:45 |
| Finish | 15:44:41 | 15:47:22 | 15:51:41 | 15:54:03 | 16:06:21 | 15:57:57 |
| Changes | Added wing motif and cap trim. Adjusted eye shape and highlights | Adjusted face rotation, instep joints, base transparency and hair shading | Refined back hair flow and violet shadows, rear toes and clip | Deepened hair and fabric shading. Warmed skin and separated knot and fingertips | Refined face profile, ears and locks over the collar. Cleaned up cap band and skin shading | Smoothed back hair curves, added wisps and blouse folds and reset part origins |
| Limitations | Bright edge on the rear foot, broken rear cap trim and simplified hands and prop | Cloudy base and some finger and ankle seams | Tightly spaced rear locks and simple fingers and prop | Dense back tips. Prop partly covers the clip at an angle | Thick back tips. Base lacks reflection and transparency | Uniformly spaced hair tips. Prop overlaps whale clip at an angle |

</details>

<a id="r11"></a>

### Round 11 · Where the whites of the eyes meet the skin

In the reference, the dark upper lash line thickens toward the outer corner and tapers inward. The lower edge of the white blends softly into the skin. Compare both edges and the shape of the outer corners in the second row.

[![Round 11 · Face and eyes](./previews-en/11.webp)](./previews-en/11.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:02:53** | **00:02:29** | **00:03:43** | **00:05:06** | **00:09:00** | **00:05:37** |
| Cumulative time | 00:15:30 | 00:17:41 | 00:23:11 | 00:26:53 | 00:43:02 | 00:31:12 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 16:13:52 | 16:13:57 | 16:14:01 | 16:14:03 | 16:14:06 | 16:14:08 |
| Finish | 16:16:45 | 16:16:26 | 16:17:44 | 16:19:09 | 16:23:06 | 16:19:45 |
| Changes | Fitted the whites to the face with plum upper lids, short corners and pale lower edges | Reshaped the whites to follow the lids. Added plum upper lines, short corners and fading lower edges | Narrowed both ends of the whites, thickened plum upper lashes outward and softened the lower edge | Tapered the plum upper line inward and blended the short outer lower line into the skin | Thickened the plum line toward the outer corner. Softened the lower edge and shortened the turn | Removed a sharp step in the whites. Extended the plum lash and faded the short lower line into peach |
| Limitations | Angular corners and a prominent lower edge | Bangs cover part of the left corner. Right corner too angular | Sharp corners and too much hair over the left eye | Forked outer tips stand out and the lower curve is round | Distinct outer tips. Side hair partly covers the lash in profile | Pointed outer tips and a sharp upper edge |

</details>

<a id="r12"></a>

### Round 12 · Eye shape and expression

Compared with round 11, low and mid have smaller white highlights in the irises. In high, shorter bangs reveal more of the outer corner on the viewer’s left. In xhigh and ultra, the mouth line is finer and the corners rise less. In max, the upper iris is a deeper navy and the cheek hatching and mouth line are lighter.

[![Round 12 · Face and eyes](./previews-en/12.webp)](./previews-en/12.webp)

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Round time** | **00:02:43** | **00:02:28** | **00:04:12** | **00:05:01** | **00:11:01** | **00:06:37** |
| Cumulative time | 00:18:13 | 00:20:09 | 00:27:23 | 00:31:54 | 00:54:03 | 00:37:49 |

<details>
<summary>Start and finish times, changes and limitations</summary>

| Metric | low | mid | high | xhigh | max | ultra |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start | 16:45:50 | 16:45:53 | 16:45:57 | 16:46:00 | 16:46:03 | 16:46:07 |
| Finish | 16:48:33 | 16:48:21 | 16:50:09 | 16:51:01 | 16:57:04 | 16:52:44 |
| Changes | Lowered the lids and corners. Added teal gradients and highlights and reshaped nose, blush, brows and smile | Refined lid and sclera curves, iris colors, highlights, nose, jaw, blush and smile | Lowered eye corners, moved bangs and irises, adjusted highlights and reshaped cheeks, nose, chin and smile | Refined the outer corners, whites, gaze, teal iris highlights, cheeks, chin and smile | Adjusted lid curves, visible whites, iris reflections, nose tip, jaw, blush and smile | Rounded the corners, adjusted visible whites and reflections and reshaped nose, cheeks, chin and smile |
| Limitations | Sharp eye corners and little space between brow and lid | Strands cover part of the left corner. Right corner turns too sharply | Distinct outer tips and softer shading at the nose tip | Sharp corners and bright yellow at the bottom of the iris | Strong outer lines and less visible mouth corners in profile | Prominent iris highlights and a rounder lower edge on the right eye |

</details>

<a id="tokens"></a>

## Token usage by round

Each cell shows the increase in the chat’s cumulative token count (total_tokens). The baseline is the start of the chat for round 0, the preceding result for rounds 1–10 and the count just before each new request for rounds 11 and 12. Input totals include cached tokens.

| Round | low | mid | high | xhigh | max | ultra |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Round 0 · Initial model | 237,739 | 334,650 | 745,792 | 508,894 | 1,238,724 | 746,776 |
| Round 1 · Refinement | 92,201 | 118,114 | 161,273 | 213,216 | 491,288 | 298,822 |
| Round 2 · Refinement | 96,579 | 165,029 | 172,257 | 172,051 | 393,217 | 327,815 |
| Round 3 · Refinement | 100,635 | 175,374 | 243,908 | 184,046 | 432,183 | 587,318 |
| Round 4 · Refinement | 140,679 | 138,535 | 193,782 | 269,528 | 882,066 | 323,242 |
| Round 5 · Refinement | 110,280 | 194,485 | 203,820 | 219,345 | 428,137 | 431,134 |
| Round 6 · Refinement | 114,365 | 206,339 | 214,383 | 398,270 | 563,833 | 458,213 |
| Round 7 · Refinement | 199,840 | 217,670 | 226,613 | 347,086 | 602,467 | 889,873 |
| Round 8 · Refinement | 168,653 | 228,724 | 239,433 | 372,347 | 1,579,295 | 534,706 |
| Round 9 · Refinement | 130,685 | 241,367 | 252,891 | 299,071 | 845,142 | 455,221 |
| Round 10 · Refinement | 227,553 | 256,294 | 446,804 | 533,723 | 1,563,704 | 854,326 |
| Round 11 · Where the whites of the eyes meet the skin | 624,311 | 585,898 | 1,046,104 | 1,667,493 | 3,956,763 | 1,883,320 |
| Round 12 · Eye shape and expression | 656,829 | 596,635 | 1,463,904 | 2,308,804 | 4,466,642 | 2,429,654 |
| **Cumulative total** | **2,900,349** | **3,459,114** | **5,610,964** | **7,493,874** | **17,443,461** | **10,220,420** |

<a id="sizes"></a>

## File sizes

**The original Korean GitHub summary totals 7.75 MB**, up 0.79 MB from round 10. The figures below describe that original package, before adding the English edition. One MB equals 1,000,000 bytes.

| GitHub files | Size (MB) |
|:---|---:|
| Face grid | 1.089 |
| 13 round comparisons | 2.654 |
| 3 references | 3.946 |
| Report, player, render script and Git exclusions | 0.057 |

### Blender files and ZIP compression

The median Blender file is **4.270 MB** and the mean is **5.765 MB**. Each ZIP contains only the Blender files for the listed rounds, compressed with DEFLATE at level 9.

| Models | Original (MB) | ZIP(MB) | Savings |
|:---|---:|---:|---:|
| Round 10 · six models | 53.050 | 52.650 | 0.75% |
| Round 11 · six models | 62.876 | 62.221 | 1.04% |
| Round 12 · six models | 72.798 | 71.737 | 1.46% |
| All 78 models, rounds 0–12 | 449.666 | 445.072 | 1.02% |

### Blender file sizes by round (MB)

| Round | low | mid | high | xhigh | max | ultra |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Round 0 | 0.499 | 0.485 | 1.304 | 3.300 | 4.063 | 3.774 |
| Round 1 | 0.487 | 0.481 | 1.457 | 3.322 | 4.064 | 4.677 |
| Round 2 | 0.517 | 0.479 | 1.468 | 3.502 | 4.132 | 4.688 |
| Round 3 | 0.550 | 0.515 | 1.513 | 3.512 | 4.133 | 5.120 |
| Round 4 | 0.540 | 0.524 | 1.532 | 4.853 | 4.408 | 5.173 |
| Round 5 | 0.540 | 0.545 | 1.575 | 4.875 | 4.497 | 5.210 |
| Round 6 | 0.544 | 0.584 | 6.965 | 10.197 | 4.818 | 5.240 |
| Round 7 | 0.549 | 0.593 | 12.553 | 14.832 | 7.339 | 5.288 |
| Round 8 | 0.537 | 0.595 | 12.704 | 14.851 | 12.468 | 5.800 |
| Round 9 | 3.987 | 0.617 | 12.721 | 15.135 | 13.831 | 5.882 |
| Round 10 | 4.055 | 0.623 | 13.005 | 15.158 | 13.915 | 6.293 |
| Round 11 | 4.429 | 0.827 | 13.785 | 16.295 | 18.567 | 8.973 |
| Round 12 | 6.919 | 2.506 | 14.821 | 16.511 | 21.459 | 10.583 |
| **Total** | **24.153** | **9.374** | **95.403** | **126.341** | **117.694** | **76.700** |

The Blender models and original renders are stored locally. The 354 original PNGs total 175.137 MB, comprising 264 full-body views (134.151 MB), 78 portraits (35.567 MB) and 12 eye close-ups (5.418 MB).
