# Where the Rill Bends

**Astra 6.3** · Windows x64 · Rust 2024 · wgpu

[Morning Rounds · the residents](docs/media/morning-rounds.mp4) · [Original village film](docs/media/where-the-rill-bends.mp4) · [Compare the scenes](docs/compare.html) · [Inspect the models](docs/screens/overview/architecture.png)

[English report](docs/REPORT.md) · [한국어 보고서](docs/REPORT_ko.md) · [日本語レポート](docs/REPORT_ja.md) · [Prompt history](docs/PROMPTS.md)

![Three residents passing the well in the Windows game](docs/screens/residents/well.png)

Press **N** to watch the 45-second *Morning Rounds*. Follow the three residents with **R**, or press **W** to watch their paths meet at the well. [See the costume study](docs/design/villagers/README.md) and [the residents in motion](docs/REPORT.md#residents). The [south panorama](docs/screens/overview/village.png) and the original film preserve the earlier village.

## Run

From the project directory on Windows, with the Rust MSVC toolchain installed, run the following commands in PowerShell. The game embeds its source paintings, shader and both WAV masters. The compiled player can run separately from the source directory.

```powershell
cargo build --locked --release
.\target\release\rustgame.exe
```

The renderer selects a high-performance Vulkan or DirectX 12 adapter. The delivery was tested on an RTX 4060 with Vulkan. The game is a camera-controlled environment study. Its paths have no player collision or quest logic.

| Input | Action |
| --- | --- |
| Left drag · right drag · wheel | Orbit · pan · zoom |
| V or Home · P | South panorama · overhead plan |
| 1–9 | Village, shallows, cottage, shed, arch, reverse arch, meadow, falls, brookside |
| 0 · T | The relocated oak's roots · crown |
| W · L · G · H | Well · lane · farm · timber house |
| N · C | Play the residents' film · play the original camera tour. Press the same key again to return. |
| R | Follow the herbalist, water carrier or grower in turn. Pan or choose a preset to leave follow mode. |
| Space | Freeze or resume the scene in manual and follow mode. Music keeps playing. |
| M | Mute or resume music. Resuming during the film restarts the tour to align the soundtrack. |
| F | Cycle through final, wireframe, clay, UV, surface colour, lighting, SSAO and sky visibility |
| Esc | Return from the tour or close the window |

## Reproduce the evidence

Run from this directory. The movie options require FFmpeg with libx264 and AAC on PATH. The headless captures render directly to GPU targets and read them back. The movie encoder takes raw pixels over a pipe. No extracted frames are needed. The examples keep reproduced output under the local build tree.

```powershell
cargo test --release --locked
cargo clippy --release --all-targets --locked -- -D warnings
$game = '.\target\release\rustgame.exe'
New-Item -ItemType Directory -Force -Path target\review
& $game --design target/review/overview --scale 2
& $game --models target/review/overview --scale 2
& $game --views target/review/views --scale 2
& $game --views target/review/bank --only oak,canopy,headwater --time 2.5 --scale 2
& $game --passes target/review/passes --scale 2
& $game --preview target/review/cuts
& $game --film target/review/tour.mp4 --scale 2
& $game --residents target/review/residents --width 1440 --height 960 --scale 2
& $game --life target/review/life --width 1920 --height 1080 --scale 2
& $game --morning-preview target/review/feet --only 3,9,11 --width 1280 --height 720 --scale 2
& $game --morning target/review/morning-rounds.mp4 --scale 2
& $game --motion target/review/detail.mp4 --scale 2
& $game --cube target/review/Rill.cube
& $game --bench target/review --width 1920 --height 1080 --count 240
```

The ten historical viewpoints are the first ten entries of [camera.rs](src/camera.rs), including the original bank camera in slot 10. Key 0 in the interactive player picks the extra close-up specifically framed around the current oak. `--scale 2` doubles each internal axis, then resolves four samples per output pixel. The camera sheet uses orthographic projection and uniform per-item scaling. The southern view is a long-lens perspective.

The earlier captures, tour and performance logs predate the residents. Running those cameras again includes the current village. For the residents, `--residents` accepts `--time` in seconds, and `--morning-preview` writes four stills per selected shot. Shot numbers start at 1. In the [new film](docs/media/morning-rounds.mp4), check the carrier's puddle at 5 s, the change from dust to stone at 24 s and the grower's reflection at 31 s.

## Sources and review

- [Layout decisions and both generations](docs/design/README.md) and the [individual building reference](docs/design/architecture.png)
- [Paint sources](assets/materials/SOURCES.md), [display LUT](assets/grade/Rill.cube), [procedural models](src) and [WGSL](src/village.wgsl)
- [Score and sound design](tools/music/README.md), [film master](assets/audio/film.wav) and [game loop](assets/audio/village.wav)
- [Motion detail](docs/media/detail-motion.mp4), [validation logs](docs/validation/) and [the preserved first 6.3 model](../preserved/first-model/README.md)

The preservation folder is intentionally separate. Its first player executable is a local-only artifact. For a fresh checkout, copy `test-preview.rs` to `target/trees-work/preview.rs` under that archived project if the old test-only preview is needed. The current project has no dependency on a build cache or 6.2 files.
