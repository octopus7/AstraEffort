# Astra Arcade

Use **`dist/`** as the single Cloudflare upload directory. It contains the collection and all six games, with a download confirmation at every game URL. The source folder `public/` contains the individual development builds, which open directly and bypass that confirmation.

| Slot | Game | Site URL | Development |
| --- | --- | --- | --- |
| 01 | Orbit Rally · alien off-road racing | `/games/01/` | `work/01/` |
| 02 | Xeno Siege · a space marine facing an alien invasion | `/games/02/` | `work/02/` |
| 03 | Skybound · a voxel adventure across floating islands | `/games/03/` | `work/03/` |
| 04 | Neon Walk · an atmospheric nighttime stroll | `/games/04/` | `work/04/` |
| 05 | Prairie Freight · steam railways on the American prairie | `/games/05/` | `work/05/` |
| 06 | Second Hand · a clock tower time-loop puzzle | `/games/06/` | `work/06/` |

Open `dist/index.html` after building or view the [desktop](work/desktop.webp) and [mobile](work/mobile.webp) screenshots. Each of the six cards displays **Play** and the estimated download size. Selecting the cover, title or play area opens the [data warning](work/download.webp). The index loads only its own artwork, styles and font. The game files load after confirmation.

The [57-second trailer](work/promo/README.md) features 15 in-engine shots from games 01–05. Its [final frame](work/promo/lineup.webp) shows all six covers together with Second Hand marked **Coming soon**. Both video exports and all intermediate files stay on the editing machine, outside the site build.

## Prepare a single release

Each game builds into `public/games/NN/` with its own `index.html` and relative asset URLs. After any change, run the following command from this directory with Node.js.

```sh
node check-release.mjs --build
```

The command checks the six card links, game entry points and local HTML resource references, then creates `dist/` from that snapshot. It calculates card labels and warning estimates from the same files and updates the size labels in `public/index.html` when they change. It prints game sizes, the combined size and the largest file. A failed check leaves any earlier release untouched. Only publish after a successful build. Serve `dist/` over local HTTP for testing. The command never uploads anything.

Run `node check-release.mjs` for a read-only check or add `--json` for the size report used by the offline viewer. For local play, run `node check-release.mjs --preview` and open the printed loopback URLs. Some textures and fonts may fail to load from `file://`. The preview serves a snapshot of available games, so restart it after a game changes. Press Ctrl+C to stop.

### Optional local browser verification

With Google Chrome and a local installation of `playwright-core` available to Node, run this command to package and check one consistent snapshot.

```sh
node work/verify-release.mjs --build --record
```

The check compares every file in `dist/` against the loopback preview. It opens each card, checks the estimate against the data warning, returns to the index and starts the game. It covers mouse, keyboard and emulated touch input. It also interrupts the first game request for each title, retries from the keyboard and checks that a fresh visit requires confirmation again.

Omit `--build` to compare an existing build. Omit `--record` to leave the saved evidence unchanged. A successful recording updates the sample warning image, six portrait gameplay captures and `work/release-check.json`. Refresh the progress report after recording. It includes the test results only when the current package has the same SHA-256 digest.

## Download confirmation

Each game URL displays its name, estimated size and a mobile data warning. **Continue and load game** loads the game in a full-window frame. **Back to arcade** returns to the index without requesting game files. Each fresh visit requires confirmation.

The estimate counts the original game document wrapped in `arcade-entry.js` and every other file in that game folder, including licenses, before HTTP compression. Sizes round up to the next KB or 0.01 MB using decimal units. The small confirmation page and shared interface assets are separate. Caching and compression can reduce actual data use.

The covers are concept art. [Generation prompts](work/cover-prompts.md) and the [Jersey 10 font license](public/assets/jersey-10-LICENSE.txt) are included.

## Texture priorities

- **Orbit Rally** should show compacted tire tracks, loose sand, irregular gravel and eroded sandstone. Vary the surface roughness and the scale of the patterns along the course. Check for shimmer in motion and keep the lighting consistent with the car paint and glass.
- **Xeno Siege** should distinguish the rainforest's damp roots, moss and leaf veins from the hive world's fibrous membranes and pulsing veins. Preserve the visibility of characters and warnings on small screens.

Compare the same camera position or input sequence, check performance during play and report changes in download size alongside the images.

## Review progress offline

Open [the latest captures](work/REVIEW.html#all) directly in a browser. Select a game with two or more rounds and drag the divider to compare the screenshots. The material shortcuts open matched views of [the dirt road](work/REVIEW.html#01-38-detail-road), [ancient rainforest](work/REVIEW.html#02-32-detail), [hive world](work/REVIEW.html#02-32-detail-hiveworld) and [locomotive fittings](work/REVIEW.html#05-27-detail). Zoom in and drag the image to pan both views together.

The scene menu also includes [Orbit Rally's paint](work/REVIEW.html#01-19-detail), [Xeno Siege's portrait layout](work/REVIEW.html#02-36-detail-portrait) and [Prairie Freight's metal finish](work/REVIEW.html#05-12-detail). Select a recording to hear game effects. The [progress report](work/PROGRESS.md) links to the individual captures, playtest results and available recordings.

The [December 12 snapshot](work/2026-12-12/overview.webp) marks the end of the first 138 rounds. For a game with later captures, select **추가 작업 전후 비교** to compare that snapshot with the latest round. The download delta uses the unrounded bytes in the packaged game. Each new record includes its local `date` in YYYY-MM-DD format and its `time` in HH:MM (KST). The tracker checks that the original 138 screenshots still match their [saved digest](work/2026-12-12/baseline.json).

Git stores full-resolution WebP copies of the selected frames, the reviewed audio clips and the game reports in `work/records/`. The raw test runs stay on the capture machine. There, use [original PNGs](work/REVIEW.html?originals) for pixel comparisons. The reports label local test artifacts with their paths. The checker verifies each portable file and any available originals by SHA-256. The December 12 batch digest also runs when all of those originals are present.

To add new recordings or screenshots, run `node work/track-progress.mjs --pack` on the capture machine with ImageMagick and FFmpeg installed. The tracker makes compact MP3 previews of selected editing stems. A checkout can refresh the report and the offline viewer with Node alone.

```sh
node work/track-progress.mjs
node work/track-progress.mjs --check
```

Each game appends its results to `work/NN/progress/turns.jsonl`. Put the main PNG beside the log. Optional `detail`, `before`, `after` and `audio` paths are relative to `work/NN/`. For a matched pair, use `before` for the original capture and `detail` for the revised capture at the same camera position and resolution. When `detail` shows a different scene, put the matching revised capture in `after`. Set `sameInput` to true if the same action now moves the camera.

The `materials` section of `work/scene-links.json` lists shortcuts by game, round and label. To show a second location from the same round, include a unique lowercase alphanumeric `key` and the extra pair of `before` and `after` paths. All review material stays outside the release directory.
