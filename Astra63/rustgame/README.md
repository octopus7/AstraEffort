# Where the Rill Bends

**Astra 6.3** · Windows x64 · Rust 2024 · wgpu

[Morning Rounds · the residents](docs/media/morning-rounds.mp4) · [Original village film](docs/media/where-the-rill-bends.mp4) · [Compare the scenes](docs/compare.html) · [Inspect the models](docs/screens/overview/architecture.png)

[English report](docs/REPORT.md) · [Korean report](docs/REPORT_ko.md) · [Japanese report](docs/REPORT_ja.md) · [Prompt history](docs/PROMPTS.md)

![The opening menu over the live village](docs/screens/playable/title.jpg)

**Start** lets you explore the village as the Herbalist, Water Carrier or Farmer. **Cinematics** opens six films and their 56 individual shots. The film frames contain captures from the same renderer that plays each sequence.

## Run

Build with the Rust MSVC toolchain from this directory on Windows.

```powershell
cargo build --locked --release
.\target\release\rustgame.exe
```

The executable embeds the paintings, shaders, gallery stills and WAV masters. It uses installed Windows fonts and selects a high-performance Vulkan or DirectX 12 adapter. Playback runs in real time without the exported movies. The Windows build was tested with an RTX 4060 on Vulkan.

Click a card or use the arrow keys and **Enter**. **Esc** goes back one level and quits from the opening menu. **M** toggles sound. **F11** toggles borderless fullscreen.

## Explore

| [Choose a villager](docs/screens/playable/cast.jpg) | [Walk into the village](docs/screens/playable/walk.jpg) |
| --- | --- |
| ![Three portrait cards](docs/screens/playable/cast.jpg) | ![The Herbalist on the bridge](docs/screens/playable/walk.jpg) |

Each walk starts on the bridge facing the square. You take over one resident while the other two continue their errands. They pause if you stand in the way. Follow the dirt roads for dusty footsteps, try stepping into a puddle, or cross the bridge toward the ruined arch. This is free exploration with no quest or save system.

| Input | Action |
| --- | --- |
| WASD or arrow keys | Move relative to the camera |
| Hold Shift | Run |
| Drag either mouse button · wheel | Orbit the player · zoom |
| R | Center the camera behind the villager |
| F1 · F2 | Toggle hints · open photo mode |
| Esc or Space | [Pause](docs/screens/playable/pause.jpg), resume, change villager, use photo mode or go to the main menu |

Changing villagers starts a new walk. Backing out of the selection screen keeps the current walk.

## Cinematics

![All six films in the gallery](docs/screens/playable/cinema.jpg)

Select the main image for the whole film. Click **Shots** on a card or press **Tab** to open its shot list. The timestamp on each still marks its start in the edit. Use the arrows to browse or **Page Up** and **Page Down** to change pages. Selecting a shot plays just that interval. When playback ends or you press **Esc**, the gallery returns to the selected card.

| Film | Command name | Length | Shots |
| --- | --- | ---: | ---: |
| Where the Rill Bends | `tour` | 45 s | 7 |
| Morning Rounds | `morning` | 45 s | 13 |
| Motion Studies | `details` | 12 s | 4 |
| One Little Apple · Original Cut | `apple` | 20 s | 8 |
| One Little Apple · Village Cut | `village-cut` | 20 s | 14 |
| One Little Apple · Swallow Cut | `swallow-cut` | 20 s | 10 |

![Individual shots from the Swallow Cut](docs/screens/playable/shots.jpg)

The pointer and interface disappear during playback. The films retain their 16:9 framing. Press **Space** to pause, **Left** or **Right** to jump between shots, and **R** to restart the current selection. **C** and **N** are shortcuts to the tour and Morning Rounds from the title or film gallery. Motion Studies is silent, as in the original export. The three apple edits each have their own audio mix.

Use a command name for direct playback or MP4 export. Shot numbers start at 1. These examples play the full Swallow Cut, play its seventh shot, and export that shot with its matching audio.

```powershell
$game = '.\target\release\rustgame.exe'
& $game --cinematic swallow-cut
& $game --cinematic swallow-cut --shot 7
& $game --reel target/review/splash.mp4 --cut swallow-cut --shot 7 --width 1280 --height 720
```

## Photo mode

Open photo mode from Pause or press **F2** on the title screen for the original free camera. The command-line shortcut is `--free`. Opening it during a walk starts with time frozen.

| Input | Action |
| --- | --- |
| Left drag · right drag · wheel | Orbit · pan · zoom |
| V or Home · P | South panorama · overhead plan |
| 1–9 | Village, shallows, cottage, shed, arch, reverse arch, meadow, falls, brookside |
| 0 · T | The oak's roots · crown |
| W · L · G · H | Well · lane · farm · timber house |
| R | Follow each resident in turn. Pan or choose a preset to leave follow mode. |
| Space | Freeze or resume the scene while music continues |
| F | Cycle through final, wireframe, clay, UV, surface colour, lighting, SSAO and sky visibility |
| F1 · Esc | Toggle hints · return |

## Reproduce the evidence

Run from this directory. The movie options require FFmpeg with libx264 and AAC on PATH. The headless captures render directly to GPU targets and read them back. The movie encoder takes raw pixels over a pipe. No extracted frames are needed. The examples keep reproduced output under the local build tree.

```powershell
cargo test --release --locked
cargo clippy --release --all-targets --locked -- -D warnings
$game = '.\target\release\rustgame.exe'
New-Item -ItemType Directory -Force -Path target\review
& $game --smoke
& $game --menu-preview target/review/menus --width 1440 --height 810 --scale 2
& $game --portraits target/review/portraits --scale 2
& $game --gallery target/review/gallery --scale 2
& $game --shot-sheets target/review/shots --scale 2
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

The ten historical viewpoints are the first ten entries of [camera.rs](src/camera.rs), including the original bank camera in slot 10. Key 0 in photo mode picks the extra close-up specifically framed around the current oak. `--scale 2` doubles each internal axis, then resolves four samples per output pixel. The camera sheet uses orthographic projection and uniform per-item scaling. The southern view is a long-lens perspective.

The earlier captures, tour and performance logs predate the residents. Free-camera captures include the current residents. The tour and motion study keep the original uninhabited framing. For the residents, `--residents` accepts `--time` in seconds, and `--morning-preview` writes four stills per selected shot. Shot numbers start at 1. In the [new film](docs/media/morning-rounds.mp4), check the carrier's puddle at 5 s, the change from dust to stone at 24 s and the grower's reflection at 31 s.

## Sources and review

- [Layout decisions and both generations](docs/design/README.md) and the [individual building reference](docs/design/architecture.png)
- [Paint sources](assets/materials/SOURCES.md), [display LUT](assets/grade/Rill.cube), [procedural models](src) and [WGSL](src/village.wgsl)
- [Score and sound design](tools/music/README.md), [film master](assets/audio/film.wav) and [game loop](assets/audio/village.wav)
- [Motion detail](docs/media/detail-motion.mp4), [validation logs](docs/validation/) and [the preserved first 6.3 model](../preserved/first-model/README.md)

The preservation folder is intentionally separate. Its first player executable is a local-only artifact. For a fresh checkout, copy `test-preview.rs` to `target/trees-work/preview.rs` under that archived project if the old test-only preview is needed. The current project has no dependency on a build cache or 6.2 files.
