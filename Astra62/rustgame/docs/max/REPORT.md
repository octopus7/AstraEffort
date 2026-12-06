# Rebuilding the creek village

[English](REPORT.md) · [한국어](REPORT_ko.md) · [日本語](REPORT_ja.md)

## Daylight colour grade

The brookside camera provided the reference frame. The generated look cools shaded stone toward slate blue, brings out coral in the roof and jade in the deeper current, and keeps the shallows sandy. The game applies the grade once after water, refraction and reflections are composed. Near-white glints and flower petals have a separate highlight roll-off.

![Original game, generated colour target and final game, left to right](color-grade/comparison.jpg)

Camera 9, 44° vertical field of view, 1.333 seconds. Both game captures are 1200 × 800. The 1536 × 1024 generated target repainted some branches and the earth visible behind the bridge. That earth remains brighter in the game. After area-resampling the target to game resolution, the median CIELAB ΔE76 across 15,000 eight-by-eight-pixel RGB averages fell from **9.71 to 6.01**. [Original capture](color-grade/before.png) · [Generated target](color-grade/target.png) · [Final Windows capture](color-grade/after.png)

The grading asset is a **33 × 33 × 33 DDS Texture3D** in RGBA8 UNORM. Red runs along X, green along Y and blue along Z. The game embeds the DDS and places its slices in a 1089 × 33 atlas for trilinear sampling in Macroquad. All 35,937 texels survived a Direct3D 11 volume upload and readback byte for byte. The Python baker contains the editable palette. [3D LUT](../../assets/grading/creek-daylight.dds) · [Palette and baker](../../tools/bake_daylight_lut.py)

The Windows framebuffer was also compared with an independent trilinear lookup of the DDS. Across the ten original views and after resizing the window to 960 × 540, the mean absolute channel difference was at most 0.26 on the 0–255 scale.

For the eaves and bridge abutments, the renderer bakes nearby opaque triangles in 12 upward directions into a world-space volume at 15 cm spacing. The surface normal selects the incoming directions, with a 1.75 m reach. Moving leaves and water are excluded as blockers. All ten preset cameras were captured. **G** toggles the grade and **O** toggles the added sky occlusion. Captures accept `--no-grade` and `--no-local-ao`. [Matched crops with the same grade, sky occlusion off on the left and on at right](color-grade/occlusion.png)

## Joining the bank oak to its roots

The five main roots now emerge lower and turn outward from inside the trunk. Around their junction, both meshes sample the same bark coordinates and shading. The painted bank texture returns gradually farther down each root. [Same-camera crop, before on the left and after on the right](root-collar-comparison.png)

## Bark on trunks and branches

Using the village render as the painting reference, we redrew the bark with broad gray-brown washes, a few shallow fissures and traces of lichen. The village trees and background groves share the texture. Its length follows each branch, and the bank oak’s projected root color fades up the lower trunk. [Original village](05-brookside/village.png) · [Updated Windows render](village-bark.png) · [Bark texture](../../assets/materials/living-oak-bark.png)

## Root texture refinement

The long parallel bands on the exposed oak roots were especially visible from camera 0. We used its original capture to paint a single reference image for bark and eroded soil, then projected it onto the roots, lower trunk and exposed bank using the fixed camera. The bark now breaks into short plates and knots. Root tips sink farther into the soil. Grass, loose river stones and water retain their own materials and motion. The projection fades at its edges and at oblique viewing angles. Both frames below are Windows game captures at 1200 × 800 and simulation time 3.000 s. [Projection texture](../../assets/materials/root-bank-projection.png)

| Before | After |
|---|---|
| ![Before](05-brookside/roots.png) | ![After](roots-projected.png) |

Work began on 6 December 2026 at 20:58:22 KST. We rebuilt the cottage, shed, footbridge, ruined washhouse, vegetation, channel and banks of the 20 × 20 m village. The approved illustration guided the palette and composition. All comparison stills are 1200 × 800 Windows game renders. [Target illustration](../reference/creek-village-target.png) · [Final game view](05-brookside/brookside.png) · [12-second film](05-brookside/creek-motion.mp4)

[Production prompts in Korean, English and Japanese](PROMPTS.md) · [UE5 porting guide in Korean](UE5_PORTING.md)

## Preserving the original

We restored revision `c154753` to [rustgame_xhigh](../../../rustgame_xhigh/) in a dedicated commit, `1e376dd`. Both source trees had the hash `2a77ddf747b7b790fdb671a29ed027dc5c9bfd93`, with matching Git objects for all 50 tracked files. A separate build reproduced five final screenshots with identical SHA-256 hashes. The same run produced the [baseline shallows view](baseline/shallows.png).

## Fixed-camera comparisons

The [22-second comparison film](xhigh-to-final.mp4) follows the first xhigh village through to the final build. Each of the 11 views lasts two seconds and dissolves through intermediate stages before a hard cut to the next angle. The village and shallows open with their original captures. For the other nine, we rendered the earliest scene at the final camera position, field of view and simulation time. Output is 1200 × 800 at 30 fps.

| Start | View | Start | View |
|---|---|---|---|
| 0 s | Village overview | 12 s | Meadow |
| 2 s | Shallows | 14 s | Headwaters |
| 4 s | Cottage | 16 s | Bank at eye level |
| 6 s | Shed | 18 s | Roots on the far bank |
| 8 s | Inside the ruin | 20 s | Oak canopy |
| 10 s | Ruined wall facing the creek | | |

![Archived scene and five iterations from the same viewpoint](iterations.jpg)

We fixed the world coordinates, field of view and capture time for the six original cameras. Odd keys (1, 3, 5) use 1.333 seconds and even keys (2, 4, 6) use 3.000 seconds. Open a thumbnail or view name for the full-resolution capture.

| Stage | Village overview | Five other views |
|---|---|---|
| Archived xhigh build | ![xhigh village](../../../rustgame_xhigh/docs/buildings/ruin/village.png) | [Shallows](baseline/shallows.png) · [Cottage](../../../rustgame_xhigh/docs/buildings/ruin/cottage.png) · [Shed](../../../rustgame_xhigh/docs/buildings/ruin/shed.png) · [Inside the ruin](../../../rustgame_xhigh/docs/buildings/ruin/ruin.png) · [Creek-facing wall](../../../rustgame_xhigh/docs/buildings/ruin/ruin-creek.png) |
| Channel and terrain | ![Village overview](01-channel/village.png) | [Shallows](01-channel/shallows.png) · [Cottage](01-channel/cottage.png) · [Shed](01-channel/shed.png) · [Inside the ruin](01-channel/ruin.png) · [Creek-facing wall](01-channel/ruin-creek.png) |
| New buildings, ruin and trees | ![Village overview](02-models/village.png) | [Shallows](02-models/shallows.png) · [Cottage](02-models/cottage.png) · [Shed](02-models/shed.png) · [Inside the ruin](02-models/ruin.png) · [Creek-facing wall](02-models/ruin-creek.png) |
| Gravel bar, cut bank and weathering | ![Village overview](03-banks-and-patina/village.png) | [Shallows](03-banks-and-patina/shallows.png) · [Cottage](03-banks-and-patina/cottage.png) · [Shed](03-banks-and-patina/shed.png) · [Inside the ruin](03-banks-and-patina/ruin.png) · [Creek-facing wall](03-banks-and-patina/ruin-creek.png) |
| Three cascades, building surfaces and distant trees | ![Village overview](04-spring/village.png) | [Shallows](04-spring/shallows.png) · [Cottage](04-spring/cottage.png) · [Shed](04-spring/shed.png) · [Inside the ruin](04-spring/ruin.png) · [Creek-facing wall](04-spring/ruin-creek.png) |
| Final bank, roots and wind | ![Village overview](05-brookside/village.png) | [Shallows](05-brookside/shallows.png) · [Cottage](05-brookside/cottage.png) · [Shed](05-brookside/shed.png) · [Inside the ruin](05-brookside/ruin.png) · [Creek-facing wall](05-brookside/ruin-creek.png) |

## Channel and terrain

For the first comparison we kept the buildings as landmarks and replaced the terrain, water, river stones, banks, roots and distant landscape. The shallows rise from the bed into a long gravel bar opposite a short, steep cut bank. Terrain samples are 12.5 cm apart. Roots and ground props query the height of the same terrain triangles. Root tips enter the soil and erosion exposes the underside of the bank. Hills and stands of trees sit at several distances behind the village.

Water coordinates follow the bend. The shader combines refraction of the submerged scene, depth-dependent absorption, reflections, sunlight patterns and a split wake behind the rock. Travelling waveforms approximate the flow. We used the built-in image generator for the [fine ochre soil texture](../../assets/materials/creek-loam.png), requesting sandy loam with faint brushwork, muted ochre, sparse mineral chips and even lighting.

Dry sand and wet gravel were distinguishable at this stage. A large canopy obscured the cottage and the shed blended into shadow. We revisited both after replacing the buildings and trees.

## Bringing buildings and vegetation together

Rounded tiles overlap individually at the cottage eaves, with rafter ends visible underneath. The front has a plank door with hinges and a handle, a lifted shutter, a mud-spattered plinth and patches of lifting plaster. We built the barrel from curved staves and riveted hoops and exposed the split ends of the firewood. The shed has double doors and angled ventilation slats in its gable. Bridge planks rest on beams and stone abutments on both banks, meeting the dirt path at the end.

The ruin beside the bridge was a small washhouse. A window arch and broken gable survive. Beneath the arch stand a stone trough and an iron pump. The broken wall exposes its rubble core and part of the roof frame. From the creek, the drain and the footing embedded in soil are visible. [Bridge side](02-models/ruin.png) · [Creek side](02-models/ruin-creek.png)

Leaf clusters of different heights and widths grow around the forks of curved branches. Folded blades sway among white flowers and violet flower spikes. In the first combined view, the far oak’s trunk obscured the slope. Moving the tree up the bank revealed roots branching from beneath the turf down to the water.

Key 7 adds a view over the foreground shallows toward the village. We also captured the archived scene from this camera.

| Archived xhigh view, key 7 | New models together |
|---|---|
| ![Original shallows and village](baseline/meadow.png) | ![Rebuilt shallows and village](02-models/meadow.png) |

The view in the cottage window is painted and static. The close camera retains its earlier position to compare the window and foundation, cropping part of the roof peak. From the meadow, the water looked cloudier than the target. The exposed sandbar and long reflections were still narrow, which guided the next pass.

The 1536 × 1536 shadow map stores height in two bytes and blends nearby samples after testing occlusion. Static meshes merge vertices only when position, color, material coordinates and wind values match. Off-camera regions are culled. Zero-area triangles, including those at roof tips, are discarded before computing material coordinates. Two tests passed for finite vertices and preservation of material and wind boundaries. In an intermediate build, four cameras were measured for 18 seconds each at rest and in motion. All median frame times were 16.67 ms. Moving 95th percentiles ranged from 16.76 to 16.86 ms.

## Sandbar, eroded bank and weathered buildings

We widened the narrow bar in the [previous meadow view](02-models/meadow.png) into the inside bend. Groups of flat, rounded stones vary in size. Their colors show through shallow water until the bed emerges as dry sand. Flow around the exposed rock splits into two downstream foam trails. On the outside bend, roots cross the cut turf and descend between erosion hollows. Tilted clods sit directly below, some still carrying grass.

![Exposed sandbar, eroded bank and diagonal footbridge](03-banks-and-patina/meadow.png)

We turned the cottage 15 degrees to show its base, front wall and woodshed together. Contact shadows near the ground use actual surrounding surface heights. We joined the shed and bridge approaches to the terrain and opened a gap between the end of the bridge and the rubble. Broken plaster has visible thickness around the ruined sill, cracks and scattered leaves. Sedges, broad leaves and flowers of different sizes and values break up the ferns. [Cottage wall](03-banks-and-patina/cottage.png) · [Creek-facing ruin](03-banks-and-patina/ruin-creek.png)

The foreground sand now read clearly. Beside the target, the stream’s point of entry and the depth of the trees behind the village were still indistinct. The next pass addressed the upstream terrain, its junction with the main channel and the silhouettes of distant trees.

## Headwaters and trees behind the village

Above the bridge, three rock ledges have drops of 30 cm, 31 cm and 13 cm. The flow narrows between rocks, splits into white strands over each lip and rejoins in the pool below. The headwaters share a water mesh and bed heights with the main channel. Sedges root directly in soil and on some rock shelves. We recaptured the third revision with camera 8 to show the same ground before the change.

| Original headwaters | Rebuilt headwaters |
|---|---|
| ![Headwaters at stage three](baseline/headwater-before.png) | ![Three cascades among rocks and sedges](04-spring/headwater.png) |

We rebuilt the distant groves with crooked, branching limbs and layers of drooping foliage. Color separates the near woods from distant mountains. In the [shallows and village view](04-spring/meadow.png), broad iris-like leaves fan out in two ranks in the foreground. Small tufts dot the sandbar and thin grasses hang over the far bank.

The cottage gained ivory plaster and rain streaks beneath the sills, the bridge planks individual end-grain rings, and the lower shed boards a silvery gray patina. Damp remains in the ruin’s low stones and wall joints, while broken tiles and beams expose their cross sections. The drain runs 1.735 m with a 1.016 m drop. [Cottage](04-spring/cottage.png) · [Shed](04-spring/shed.png) · [Ruin](04-spring/ruin.png)

Between 0.18 and 2.49 seconds in the fixed canopy close-up, 69.3% of green canopy pixels changed by at least 4/255. All 9,844 sampled pixels on the lower trunk stayed identical. Three regression tests passed, including checks that the bed stays below the centerline water level from the headwaters to the main stream and that the water renders in one batch.

In this intermediate Windows build the terrain and village contained 538,831 triangles, the background 291,494, and the water 9,912 in a single batch. We sampled the same four views for 18 seconds stationary and 18 moving. The median was 16.67 ms in all eight intervals. Moving 95th percentiles ranged from 16.85 to 16.99 ms.

## Final scene from the water’s edge

| Approved target illustration | Windows scene using the target palette and composition |
|---|---|
| ![Color reference](../reference/creek-village-target.png) | ![Default game view](05-brookside/brookside.png) |

| Camera | Archived xhigh build | Previous stage | Final |
|---|---|---|---|
| Bank at eye level · 9 | ![Original bank](baseline/brookside-xhigh.png) | ![Bank at the previous stage](baseline/brookside-before.png) | ![Final bank](05-brookside/brookside.png) |
| Roots on the far bank · 0 | ![Original roots view](baseline/roots-xhigh.png) | ![Roots at the previous stage](baseline/roots-before.png) | ![Final roots](05-brookside/roots.png) |

All three columns use identical camera positions, fields of view and capture times for both views. We added only camera coordinates to temporary builds of xhigh and the preceding stage to capture them.

- Beneath the foreground **iris leaves and daisies**, small islands of turf extend into the sand, leaving open patches between clumps. The largest leaves reach about 18% across the frame from the left in view 9. We moved plants that overlapped rocks so all 20 stem bases meet soil.
- **Thick oak roots** bridge erosion hollows. Fine lateral roots trail down exposed earth and gravel. Wet tips are dark and dry upper surfaces warm. Small stones in the exposed layers and fallen clods still bearing grass mark where the bank gave way.
- **Dry sand and submerged gravel** share one terrain surface. Looking into deeper water from a low angle increases the optical path and deepens the teal. Two foam trails extend downstream of a low exposed rock. Upstream, droplets lift off the rock ledges.
- We raised the **shed site** by 46 cm and curved the dirt path gently from the bridge to both doorsteps. Tiles overlap at the eaves and ridge, and the chimney opens into a soot-darkened flue. Fixed views show mud stains and peeling low on the plaster, sparse vines, twisted beams and broken roof tiles in the ruin.

## Movement and running the game

The [12-second game film (1200 × 800, 24 fps)](05-brookside/creek-motion.mp4) holds four fixed shots for three seconds each: the bank, roots, headwaters and oak canopy. A gust travels across the ground, moving grass, branch tips and ripples in sequence. All four shots are game frames. Each of the 288 source frames had a unique hash. The H.264 decoded to 288 frames with mean SSIM of 0.9937 against the uncompressed source. Comparing each shot’s first frame with the frame two seconds later, at least one RGB channel changed by 4/255 or more in 72.82% of bank sample pixels, 59.91% upstream and 55.98% in the canopy. The reference still and first source video frame differed in 28 of 960,000 pixels by at most 1/255 per channel.

On Windows, open the project directory and run the following command. Hold the right mouse button and drag to orbit. Use the wheel to zoom.

```powershell
cargo run --release --locked
```

| Key | Camera | Key | Camera |
|---|---|---|---|
| 1 | Village overview | 6 | Creek-facing ruin exterior |
| 2 | Shallows below the bridge | 7 | Village from the meadow |
| 3 | Cottage front | 8 | Three upstream ledges |
| 4 | Shed entrance | 9 | Bank at eye level · Default view |
| 5 | Ruined washhouse | 0 | Roots on the far bank |

To reproduce the captures, set `RUSTGAME_CAPTURE_DIR` to the output directory and pass `--all-views` to the release executable. With `--motion` it writes 288 source PNGs at fixed time intervals. Final checks covered the overview, [shallows and meadow](05-brookside/meadow.png), [roots close-up](05-brookside/roots.png) and [headwaters close-up](05-brookside/headwater.png).

Rust generates the rebuilt cottage, shed, bridge, ruin, trees, grass, rocks, banks and channel. We reused camera input, the Macroquad rendering base and four surface images for oak, plaster, flaking paint and stone. The main channel uses a planar reflection at the lower water level. Drops and foam are procedural. Sun occlusion and contact shadows are calculated with models in their rest pose.

## Final validation

All archived and five-stage fixed-camera PNGs opened at native resolution. A fresh process recaptured the ten final views. Six files matched their hashes exactly. In the other four, 3–78 of 960,000 pixels differed by at most 1/255 per channel.

We copied the standalone 4,357,120-byte Windows x64 executable into a separate directory and recaptured all ten views. The default interactive window responded and returned exit code 0 when closed. The Windows x64 MSVC release build, `cargo fmt --check`, Clippy with warnings treated as errors across all targets, and three release tests passed. The final village and terrain contain 568,342 triangles, sky and distant scenery 292,406, and water 9,912. On this Windows run, model generation, shadow preparation, render targets and material setup took 469 ms in total.

At each camera we recorded 18 seconds at rest and 18 seconds orbiting. Frame intervals exclude the first two seconds of each run. Vertical sync was enabled on the test machine.

| View | Stationary median / 95th percentile | Moving median / 95th percentile |
|---|---:|---:|
| Bank overview | 16.67 / 16.79ms | 16.67 / 16.78ms |
| Headwaters | 16.67 / 16.88ms | 16.67 / 16.74ms |
| Roots | 16.67 / 16.86ms | 16.67 / 16.78ms |
| Oak canopy | 16.67 / 16.90ms | 16.67 / 16.76ms |

| KST | Git history |
|---|---|
| 20:59:59 | `1e376dd` · Archive of xhigh |
| 21:13:34 | `93db381` · Channel and terrain |
| 21:27:29 | `1b7f359` · Rebuilt village, ruin and vegetation |
| 21:41:41 | `2df5713` · Gravel bar, eroded bank and aged surfaces |
| 21:56:27 | `3bf2aa9` · Headwaters, distant scenery and building finishes |
| 22:18:31 | Final checks complete · Foreground meadow, roots, current and wind, ten views and film |

Production and runtime validation lasted 80 minutes 9 seconds, from 20:58:22 to 22:18:31 KST. The final delivery includes this report and the final captures.
