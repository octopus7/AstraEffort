# Where the Rill Bends · Creek village 6.3

[English](REPORT.md) · [한국어](REPORT_ko.md) · [日本語](REPORT_ja.md)  
[▶ 45-second film](media/where-the-rill-bends.mp4) · [Comparison slider](compare.html#en) · [12-second motion study](media/detail-motion.mp4) · [Run the scene](../README.md)

[▶ See the three residents at work](media/morning-rounds.mp4) · [Residents and footfalls](#residents)

**Across the bridge, a well marks the way to four front doors.** The new layout keeps the low view across the water that framed 6.2. As the camera rises, the paths reveal how the houses fit together. The game images in this report were captured with the Windows Rust renderer.

## 1 · Original art → 6.2 → 6.3

### Original art · At the water’s edge

The first study occupied a 20 × 20 m square. The original painting set an early test. Follow the sunlight from the grass, over bare earth and into the turquoise shallows. Those surfaces should feel like parts of the same bank.

![Original art · At the water’s edge](../../../Astra62/rustgame/docs/reference/creek-village-target.png)

### 6.2 · The previous brookside view

The previous version refined the cut bank, bark, worn plaster and colour grade. Two issues carried into the new brief. Marks stretched where water went over a lip, and broad motion made branches and leaves sway together.

![6.2 · The previous brookside view](screens/6.2/brookside.png)

### 6.3 · Returning to that camera

The eye position and field of view stay fixed. A timber house now rises beyond the bridge on the left, while the farmhouse appears behind the cottage. The terrain, buildings, trees, materials and shaders were rebuilt for 6.3.

![6.3 · Returning to that camera](screens/6.3/brookside.png)

## 2 · A village around a well

[Nano Banana 3 layout](design/village-ssot.png) · [User-supplied architecture sheet](design/architecture.png) · [Records for both design studies](design/README.md)

The user’s Nano Banana 3 painting is the sole layout reference. I chose a **40 × 40 m** central area and extended the hills and woodland beyond it. The brook enters on the left and runs under the bridge to the oak at the right bend. The paths branch from a ring of flagstones around the covered well. Short fences, paired kitchen gardens and a shed occupy the gaps between paths.

![South panorama captured in 6.3](screens/overview/village.png)

[Overhead plan](screens/6.3/plan.png) · [Lane](screens/6.3/lane.png) · [Well](screens/6.3/square.png) · [Western timber house](screens/6.3/timber.png) · [Eastern farmhouse](screens/6.3/farm.png)

### Seven architectural models

The individual building sheet guided the silhouettes. A log stack and tall chimney mark the cottage. The western house has a stone ground floor and a timber frame above. Twin dormers flank the balcony of the northern house. A broad arched door and a covered barrel bay distinguish the farm. Curved tiles, hinges, shutters, window boxes, a coiled rope and the bucket have geometry. Earth stains and chipped plaster collect near grade, with sparse ivy around corners.

![Seven architectural models](screens/overview/architecture.png)

This orthographic inspection sheet uses the same model builders as the game. Each item is rotated and uniformly scaled to fit its space. Use the panorama above to judge relative size.

## 3 · Reading the bank in motion

| Where to look | What changed and why |
| --- | --- |
| Grass, earth and water | Ground and water sample the same channel profile. Exposed soil emerges below tufts of grass. Depth tinting and moving light patterns extend across the submerged stones. |
| The cascades | Each of the three drops has a different skew and run. The mesh accumulates distance in 3D along 89 flow lines so surface marks keep their scale as the water turns down. Foam and spray gather where it lands. |
| The trunk | The bank oak shares its lower ring with eight root collars. Its upper ring divides into four major limbs. The grain follows the curved surface and the roots stay anchored. |
| The breeze | Across 45 trees, 1,746 joints inherit rotation from their parents. Eleven time-offset wind samples drive a damped return for each joint. Leaf tips flutter independently. |

| [Three drops](screens/6.3/headwater.png) | [Roots of the relocated oak](screens/6.3/oak.png) |
| --- | --- |
| ![Three drops](screens/6.3/headwater.png) | ![Roots of the relocated oak](screens/6.3/oak.png) |

[Canopy](screens/6.3/canopy.png) · [Shallows](screens/6.3/shallows.png) · [Arch from the stream](screens/6.3/ruin-creek.png)

### Light and colour

At launch, 16 views measure sky visibility under eaves and broad canopies. Each frame adds 12-sample screen-space occlusion and animated sun shadows. A soft roll-off protects bright areas. A **33³ 3D LUT** then cools and desaturates the shade while adjusting tile, grass and water colours separately. The UV checker shows material coordinates. The surface-colour view retains the water composite.

[Clay](screens/passes/clay.png) · [Wireframe](screens/passes/wire.png) · [UV checker](screens/passes/uv.png) · [Surface colour](screens/passes/albedo.png) · [Lighting](screens/passes/light.png) · [Screen AO](screens/passes/ao.png) · [Sky visibility](screens/passes/sky-visibility.png) · [Final](screens/passes/final.png)

## 4 · Seven shots in eighteen bars

The new piece *Where the Rill Bends* keeps the gentle keyboard tone of 6.2. In G major and 6/8, at 72 quarter notes per minute, each of its 18 bars lasts 2.5 seconds. The keyboard and reed share the mix with synthesized birds, leaves and water. Press **C** for the scored camera sequence. A quieter version loops back to the first bar in free view.

| Seconds | Camera | Music and ambience |
| --- | --- | --- |
| 0–5 | Cottage across the brook | Low open fifth, B–A–D figure and a bird to the left |
| 5–11 | Three small falls | The keyboard recedes as the spray widens |
| 11–18 | Bridge to the ivy arch | A soft reed enters between the bubbles |
| 18–24 | Tilt from roots to crown | The line climbs as leaves take over from water |
| 24–31 | Glide across three houses | A high answer follows the returning opening figure |
| 31–38 | Orbit the well | A quiet trickle accompanies a short turn to C minor |
| 38–45 | Lift above the village | The music resolves to G at 42.5 seconds and fades from 43 to 45 |

[Cameras](../src/camera.rs) · [Score and mix](../tools/music/README.md) · [Film WAV](../assets/audio/film.wav) · [Loop WAV](../assets/audio/village.wav)

## 5 · Ten fixed viewpoints

These 1,200 × 800 frames keep the target, distance, azimuth, elevation and 44° field of view of the 6.2 cameras. The cottage, shed and oak moved. Slot 0 below looks at the original bank position. Key 0 in the player centres the relocated oak.

| Slot | Subject | 6.2 | 6.3 |
| --- | --- | --- | --- |
| 1 | Village | [PNG](screens/6.2/village.png) | [PNG](screens/6.3/village.png) |
| 2 | Shallows | [PNG](screens/6.2/shallows.png) | [PNG](screens/6.3/shallows.png) |
| 3 | Cottage | [PNG](screens/6.2/cottage.png) | [PNG](screens/6.3/cottage.png) |
| 4 | Shed | [PNG](screens/6.2/shed.png) | [PNG](screens/6.3/shed.png) |
| 5 | Arch | [PNG](screens/6.2/ruin.png) | [PNG](screens/6.3/ruin.png) |
| 6 | Reverse arch | [PNG](screens/6.2/ruin-creek.png) | [PNG](screens/6.3/ruin-creek.png) |
| 7 | Meadow | [PNG](screens/6.2/meadow.png) | [PNG](screens/6.3/meadow.png) |
| 8 | Headwater | [PNG](screens/6.2/headwater.png) | [PNG](screens/6.3/headwater.png) |
| 9 | Brookside | [PNG](screens/6.2/brookside.png) | [PNG](screens/6.3/brookside.png) |
| 0 | Former bank position | [PNG](screens/6.2/roots.png) | [PNG](screens/6.3/roots.png) |

[Preserved early 6.3 models](../../preserved/first-model/README.md) · Some details entered the source after the first player captured its images. The slider pairs 15 of the 16 early cameras with current views. The panorama changed lenses and is omitted from that set.

## 6 · Checks and remaining differences

- **All ten tests passed.** The assembled scene has 1,700,785 triangles and zero faces with zero area. Across 2,700 poses the largest joint gap was 0.00964 mm and the largest bone length error was 0.00462 mm. Minimum camera clearance above terrain was 1.193 m.
- An RTX 4060 using Vulkan took 2.702 s for 240 frames at 1,920 × 1,080 including readback, averaging 88.83 fps. Interactive speed depends on view and window size. The Windows presentation test displayed eight frames.
- The film was rendered at 3,840 × 2,160 and resolved to 1,920 × 1,080. The 60 fps H.264 stream and 48 kHz stereo AAC track each run for 45 seconds. The encoded mix measured −17.6 LUFS. I sampled the soundtrack from the film. The Windows presentation test ran muted. The silent 12-second detail reel holds four cameras for three seconds each.

[Tests](validation/tests.log) · [Benchmark](validation/benchmark.log) · [Windows](validation/windows.log) · [Film probe](validation/film.json) · [Validation](validation/)

**Remaining differences** · The arch and bank hide part of the falls from the southern view. Bright streaks remain visible close to the drops. Shaders approximate refraction and caustics. Planar reflections fade upstream. Sky visibility is static, distant woodland is simplified and a few fine roots and twigs intersect adjacent meshes.

## 7 · User brief in production order

The initial requests called for a continuous transition between grass, earth and water, with sunlit colours and restrained saturation in shadow. Follow-ups covered bark and roots, weathering, ruins, wind, colour grading and quiet music.

For 6.3 the user asked for fresh geometry, textures and shaders, branch-based motion, three additional distinct homes, a central well and smoother falls. Subsequent requests set a 45-second score and camera sequence, designated the layout and building references, and asked to keep the first model files.

[Full request history](PROMPTS.md#en) · [Texture prompts](../assets/materials/SOURCES.md) · [Architecture](../src/buildings.rs) · [Tree rig](../src/trees/rig.rs) · [Stream](../src/brook.rs) · [Colour LUT](../assets/grade/Rill.cube) · [WGSL](../src/village.wgsl)

<a id="residents"></a>

## 8 · Morning Rounds

[Watch the 45-second film](media/morning-rounds.mp4) · [Original costume brief](design/villagers/README.md) · [Camera cues](../src/morning.rs) · [Compare at the well](compare.html#en/residents)

| Empty square in the game | Generated costume study | Three models in the game |
| --- | --- | --- |
| [![Earlier capture](design/villagers/square-capture.png)](design/villagers/square-capture.png) | [![Costume study](design/villagers/square-villagers-v1.png)](design/villagers/square-villagers-v1.png) | [![Square at three seconds](screens/residents/well.png)](screens/residents/well.png) |

The two game captures use the same well camera at three seconds. The middle image guided the clothes, silhouettes and proportions. Each resident has a separate 3D mesh and 20 animated joints. The hands follow the load, and the boots use the same terrain, paving and bridge triangles as the renderer.

| [Herbalist](screens/residents/herbalist.png) | [Water carrier](screens/residents/carrier.png) | [Grower](screens/residents/farmer.png) |
| --- | --- | --- |
| ![Herb basket and braid](screens/residents/herbalist.png) | ![Wooden pail](screens/residents/carrier.png) | ![Straw hat and produce crate](screens/residents/farmer.png) |
| West lane, northern house and well · 60.9 s | Cottage, bridge, ruined arch and well · 55.6 s | Eastern farm, beds and square · 46.3 s |

These are independent, repeating errands with stops and glances. Routes are authored, and the residents keep their loads. Press **R** to follow each one or **N** for the 13-shot film. The edit reuses the original score and chooses a moment from the village clock for each shot. The carrier's portrait plays at reduced speed.

| 5–7.5 s · On the cottage road | 24–26.5 s · At the paving | 30.5–34.5 s · Near the garden |
| --- | --- | --- |
| ![The boot disturbs the reflection](screens/residents/ripples.png) | ![Dust under the herbalist's shoe](screens/residents/dust.png) | ![The grower's reflected boot](screens/residents/puddle.png) |

Dry footfalls raise a brief puff with grains of soil. A step on wood or stone stays quiet. The four shallow pools reflect the sky and use screen-space rays for nearby objects. Outside the frame, the reflection falls back to sky. A foot touching water sends out fading rings and a small spray. The right-hand still is a separate close-up of the same pool.

[Smoke above the roofs](screens/residents/chimney.png) · [Laundry in the wind](screens/residents/washline.png) · [Swallows on the fence](screens/residents/swallows.png) · [Flight over the bank](screens/residents/flight.png)

The 155-second walking test sampled 60 poses per second. The closest pair stayed 2.00 m apart. The smallest gap across the two soles ranged from −7.8 to +15.6 mm. All four pools registered steps during a separate 90-second test. The earlier benchmark and tour describe the village before this update.

[Walking and impact tests](validation/residents.log) · [Windows playback](validation/residents-windows.log) · [1080p60 film and stereo audio](validation/morning.json) · [Walking routes](../src/people/walk.rs) · [Ground contact](../src/people/footing.rs)
