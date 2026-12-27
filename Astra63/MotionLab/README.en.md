# MotionLab

[한국어](README.md) · **English** · [日本語](README.ja.md)

[All 576 motions](https://motionlab7.pages.dev/?theme=all&lang=en) · [90 shared motions](https://motionlab7.pages.dev/?theme=shared&lang=en) · [53 Duo Moves](https://motionlab7.pages.dev/?theme=all&group=duo&lang=en) · [All 160 Modern Warfare motions](https://motionlab7.pages.dev/?group=military&shared=1&lang=en)

[![MotionLab cover illustration of two soldiers in olive and blue uniforms passing a radio](public/motionlab-modern.webp)](https://motionlab7.pages.dev/?motion=modern-teamwork-radio&lang=en)

Open [Radio Handoff](https://motionlab7.pages.dev/?motion=modern-teamwork-radio&lang=en), select **Path → Radio**, and drag the timeline. Watch the radio pass from one soldier’s hand to the other. Select **Save GLB** to export the animation of both characters and the radio in one file.

MotionLab is a web library where you can compare 3D game motions on cards and download the animations. The motions and gear are defined in TypeScript and rendered in real time with Three.js. The full library runs for about 27 minutes and 55 seconds if you play each loop once and count each two-character scene as one motion.

| Theme | Original code range | Loops | One-shots | Duo | Total |
| --- | --- | ---: | ---: | ---: | ---: |
| [Shared](https://motionlab7.pages.dev/?theme=shared&lang=en) | Original codes retained | 35 | 55 | 22 | 90 |
| [Fantasy](https://motionlab7.pages.dev/?theme=fantasy&lang=en) | M001–M256 | 47 | 179 | 0 | 226 |
| [Modern Warfare](https://motionlab7.pages.dev/?theme=modern&lang=en) | W001–W160 | 29 | 97 | 17 | 126 |
| [Apocalypse](https://motionlab7.pages.dev/?theme=apocalypse&lang=en) | A001–A064 | 13 | 42 | 0 | 55 |
| [Dating Sim](https://motionlab7.pages.dev/?theme=romance&lang=en) | R009–R040 | 7 | 16 | 6 | 23 |
| [Life Sim](https://motionlab7.pages.dev/?theme=life&lang=en) | L001–L064 | 19 | 37 | 8 | 56 |
| All | | 150 | 426 | 53 | 576 |

The **Shared** tab shows motions used across themes on gray mannequins. In another theme, turn on **Include shared motions** to add the shared motions that fit that theme. Each motion counts once toward the total. For example, of the [32 romance motions](https://motionlab7.pages.dev/?theme=all&q=romance&sort=code&lang=en), 23 appear in **Dating Sim** and 9 in **Shared**. Turn on **Original character** or select **Show original** in the detail view to switch to the original character. The GLB uses the appearance you select.

Watch the hand that lights the burner in [Light a Portable Burner](https://motionlab7.pages.dev/?motion=apocalypse-camp-burner&lang=en). In [Walk Hand in Hand](https://motionlab7.pages.dev/?motion=romance-walk-hand-in-hand&lang=en) and [Tugging a Clothesline](https://motionlab7.pages.dev/?motion=life-visit-clothesline&lang=en), look at how the two characters coordinate their steps and hand positions.

## Getting started

Open the [online library](https://motionlab7.pages.dev/) in a browser that supports WebGL 2 and graphics acceleration. No installation is required. If you’ve enabled reduced motion in your operating system, select **Play all** to start playback.

MotionLab checks your browser’s preferred languages in order and uses the first match for Korean, English, or Japanese. It defaults to English if none match. Choose a language from the **Language** menu at the top of the page to save your preference in this browser. You can switch back to **Auto** or use these links to choose a language directly. [한국어](https://motionlab7.pages.dev/?lang=ko) · [English](https://motionlab7.pages.dev/?lang=en) · [日本語](https://motionlab7.pages.dev/?lang=ja)

Motion codes, favorites, and GLB animation IDs stay the same across languages. You can search for names, categories, tags, and motion segments in any of the three languages. Try [Rifle](https://motionlab7.pages.dev/?group=rifle&lang=en), [Shoulder Assist](https://motionlab7.pages.dev/?motion=modern-rescue-escort&lang=en), [Azure Crescent](https://motionlab7.pages.dev/?motion=azure-crescent&lang=en), or [Vesper Gate](https://motionlab7.pages.dev/?motion=vesper-gate&lang=en).

## Modern Warfare

[Firearms](https://motionlab7.pages.dev/?group=firearms&lang=en) · [Move & Fight](https://motionlab7.pages.dev/?group=maneuver&lang=en) · [Duty & Drill](https://motionlab7.pages.dev/?group=duty&lang=en) · [Field & Hits](https://motionlab7.pages.dev/?group=response&lang=en)

[Duo Moves](https://motionlab7.pages.dev/?group=duo&sort=code&lang=en) includes two motions from **Field Actions** and eight each from **Teamwork**, **Ally Rescue**, **Crate Carry**, and **Stretcher**. In [Casualty Drag](https://motionlab7.pages.dev/?motion=modern-field-drag&lang=en), select **Show original** to see how the rescuer’s hands grip the teammate’s shoulder straps. In [Chest Compressions](https://motionlab7.pages.dev/?motion=modern-field-cpr&lang=en), switch to **Side** view to compare the movement of both hands with the movement of the vest.

| New subcategory | Example motion | What to watch for |
| --- | --- | --- |
| [Crate Carry](https://motionlab7.pages.dev/?group=cargo&lang=en) | [Two-Person Lift](https://motionlab7.pages.dev/?motion=modern-cargo-lift&lang=en) | Each soldier grips a handle and they stand up together. |
| [Stretcher](https://motionlab7.pages.dev/?group=stretcher&lang=en) | [Tight Gurney Turn](https://motionlab7.pages.dev/?motion=modern-stretcher-corner&lang=en) | Compare the movement of the wheels with the casualty’s posture as the stretcher turns. |
| [Vehicle Access](https://motionlab7.pages.dev/?group=vehicle&lang=en) | [Enter Driver Seat](https://motionlab7.pages.dev/?motion=modern-vehicle-enter&lang=en) | Watch the driver open the door and shift their weight onto the running board, then into the seat. |
| [Doors & Hatches](https://motionlab7.pages.dev/?group=hatch&lang=en) | [Push Through Door](https://motionlab7.pages.dev/?motion=modern-hatch-push&lang=en) | Watch when the hand presses down on the lever and when the character steps through the doorway. |

## Comparing motions

1. Select a theme at the top of the page. Choose a **Subcategory** or search by name, code, English ID, tag, or motion segment. Select **Modern Warfare → Include shared motions → Duo Moves** to see W031, W032, W065–W080, and W129–W144 together.
2. Select the star on a card to add it to **Favorites**. To compare motions from different themes, select **All** and open **Favorites**. MotionLab saves your choices in the current browser. If the browser restricts local storage, you may lose your favorites when you close the window.
3. Turn on **Compare motions** to play the visible cards at the same point in each animation and from the same camera angle. At normal speed, each cycle takes three seconds. Drag the slider to pause all motions at the selected point. Turn off **Compare motions** to compare their original durations.
4. Open a card and select a segment name or drag the timeline. Drag the preview to rotate the view and scroll to zoom. Choose **Front**, **Side**, or **Back**, or select **Reset view**.
5. Under **Path**, select a hand, the weapon tip, a foot, or the pelvis. In duo scenes, you can also track either of the partner’s hands, their pelvis, or their chest. W068 also lets you track the radio. Dots mark 5% intervals of the animation. The teal line traces the last 0.22 seconds of movement. You can toggle **Skeleton** and **Effects** independently.

| Key | Action |
| --- | --- |
| `/` | Focus the search box. |
| `Space` | Play or pause. |
| `←` / `→` | Open the previous or next motion in the detail view. When the timeline has focus, step back or forward one frame. |
| `,` / `.` | Step back or forward one frame. |
| `Home` / `End` | Jump to the first or last pose. |
| `Esc` | Close the detail view. |

To see exactly when the two characters make contact, slowly drag the timeline in W032 Chest Compressions or W068 Radio Handoff.

## Motion list

| Code and name | What to watch for |
| --- | --- |
| M001 Azure Crescent | Compare the path of the weapon tip with the particle effects during the slash. |
| M089–M096 Archery | Watch the bow bend as the archer draws the string. Compare a single arrow release with rapid shots. |
| M121–M128 Dark Lord | Play the awakening, summoning, attacks, and defeat in sequence. |
| M175 Vesper Gate | In **Astral Rites**, watch the gesture that opens the portal and the effects that appear around it. |
| M201–M208 Fencing | Chain eight sword moves that all return to the same guard stance. |
| M217–M224 Transitions | Compare stealth, turns, acceleration, and stops with the locomotion loops. |
| M225–M232 Rest | Link the motions for sitting, meditating, lying down, sleeping, and waking up. |
| M241–M256 Spellbook & Alchemy | Watch how the free hand interacts with the book or potion bottle held in the other hand. |
| W001–W008 Rifle | Explore eight motions, including holding a rifle at the ready, firing, and switching targets. |
| W009–W016 Pistol | Watch the character hold a pistol at the ready, draw it, and reload. |
| W017–W024 Tactics | Compare patrols, sprints, evasive moves, and changes of direction. |
| W025–W032 Field Actions | Watch hand signals, radio calls, hit reactions, and rescues. |
| W033–W040 Rifle Handling | Follow the magazine, charging handle, and stock as the hands move them. |
| W041–W048 Pistol Moves | Watch the character jog, move in a crouch, slide, and change direction. |
| W049–W056 Obstacles | Compare ladder climbs, vaults over railings, crawls, hangs, and landings. |
| W057–W064 Close Combat | Watch the fighter guard, kick, dodge, throw an opponent, and get back to their feet. |
| W065–W072 Teamwork | Watch the teammates shake hands, high-five, check a pack, and pass a radio. They also stop each other, stand watch back to back, practice pushing against each other, and give a boost. |
| W073–W080 Ally Rescue | Watch the rescuer support a teammate while walking, pull them to their feet, carry them piggyback, and help them sit down. See how the injured teammate responds. |
| W081–W088 Prone | Watch the character crawl, roll, and change position while carrying a rifle. |
| W089–W096 Drill | Watch salutes, marching, formation alignment, and a moment of silence. |
| W097–W104 Marshalling | Track the wand in each hand and compare the paths of their tips. |
| W105–W112 Observation | Watch the scout scan the horizon, track a target, and move to another observation post with binoculars. |
| W113–W120 Engineer | Watch the shovel blade meet the ground during digging and see how the engineer carries the shovel over one shoulder. |
| W121–W128 Injuries | See the character limp, react to a blast or a flash, surrender, collapse, and catch their breath. |
| W129–W136 Crate Carry | Watch the soldiers lift and carry a crate together, then catch it as it tips and level it again. |
| W137–W144 Stretcher | Watch the rescuer run while pushing a stretcher with a casualty on board, turn a corner, and stop. |
| W145–W152 Vehicle Access | Compare hand and foot placement as the character climbs in and out of the driver’s seat and the truck bed. |
| W153–W160 Doors & Hatches | Watch the character operate hinged and sliding doors, a locking handwheel, and floor and overhead hatches. |

## Animation files for games

- To export a single motion, select **Save GLB** in the detail view. The current playback speed and camera angle have no effect on the exported file.
- Run `npm run animations` to create a ZIP archive with **208 GLB files** grouped by character and gear combination, plus `motions.csv` and `motions.json`. Look up the card number in the CSV to find the file path and animation ID. Open the GLB with Blender’s glTF 2.0 importer. If the file contains multiple motions, select the animation by ID in the Action Editor or NLA Editor.
- The JSON records each motion’s duration, loop setting, segment markers, and the timing of visual effects and arrow releases. Times are in seconds. Each GLB includes the character, gear, a 19-joint rig, and the animation. MotionLab samples the inverse kinematics (IK) solution at 60 Hz and adds intermediate keyframes for fast strikes and precise contact.
- The files use meters, with +Y up and +Z forward. Most locomotion loops play in place. Some transitions and one-shots include pelvis translation. To use the animations on another game character or an Unreal Engine mannequin, map the joints and retarget the animations.

### Importing both characters together

Both characters use the same animation in a single GLB. Shared files use two mannequins in different shades of gray. In the original Modern Warfare scenes, the lead character wears olive and the partner wears blue. In Blender, select tracks with the same name on `RangerRig` and `PartnerRig` and align their start frames. Each rig has 19 joints. The partner’s joint names start with `partner_`. Keep the two roots at their shared origin and move the whole scene as a unit.

| Scene | File in the animation ZIP | What to play together |
| --- | --- | --- |
| W031 Casualty Drag · W032 Chest Compressions | `Shared/field-pair.glb` · `Modern/field-pair.glb` | For Chest Compressions, also enable the shape key on the partner’s vest. |
| W065–W067 · W069–W072 | `Shared/teamwork-pair.glb` · `Modern/teamwork-pair.glb` | W065, W066, and W072 are in the shared file. |
| W068 Radio Handoff | `Modern/teamwork-radio-pair.glb` | Play the `FieldRadio` translation track with both characters at the same origin. |
| W073–W080 Ally Rescue | `Shared/rescue-pair.glb` · `Modern/rescue-pair.glb` | W073–W077 are in the shared file. |
| W129–W133 · W135–W136 Crate Carry | `Shared/cargo-pair.glb` | Play both rigs and `CargoBox` together to keep the hands aligned with the handles. |
| W134 Loaded Step Over | `Shared/cargo-step-pair.glb` | Within `CargoPassage`, the crate moves while the raised threshold stays in place. |
| W137–W141 · W143–W144 Stretcher | `Modern/stretcher-pair.glb` | Sync the `stretcher`, wheel, and brake tracks with the rescuer and casualty. |
| W142 Gurney Bump Recovery | `Modern/stretcher-bump-pair.glb` | `StretcherPassage` includes the cable cover that the wheels roll over. |

### Animation limitations

These motions are for game animation. Do not use the rescue or marshalling scenes for real-world training or procedural guidance. Finger poses are fixed, and cloth follows the joints.

The web preview renders the stage, lighting, magic effects, muzzle flashes, skeleton overlay, and motion paths. Some environmental objects, including walls, ropes, and anvils, are omitted, as are opponents in solo combat scenes. Book pages stay fixed. Hand gestures suggest interactions with props such as potion stoppers and pistol magazines.

## Development and rebuilding

The project was tested with Node.js 22.18 and npm. Run these commands in Windows PowerShell from this directory.

```powershell
npm.cmd ci
npm.cmd start
```

Open the [local library](http://127.0.0.1:4186/) to check playback and language switching in your browser. When served over HTTP, the URL keeps your search, category, and selected motion. Use links such as `?theme=modern`, `?group=duo&sort=code`, or `?motion=modern-field-cpr` to open a specific list or scene.

### Local builds and checks

After running `npm run build`, you can open `dist/index.html` directly. When moving the web ZIP to another computer, extract the entire archive and keep the `assets` folder beside `index.html`. Keep builds, ZIP archives, screenshots, and videos locally. Run `npm run release` to create the web ZIP. Deploying the public site is a separate step.

| Command | Result |
| --- | --- |
| `npm.cmd test` | Tests the public catalog, pose interpolation, IK, GLB export, and individual themes. |
| `npm.cmd run test:authoring` | Also checks contact points in motions held back from release. |
| `npm.cmd run release` | Runs the tests, builds the site, creates the web ZIP, and compares the files byte for byte before and after compression. |
| `npm.cmd run animations` | Generates all GLB files, validates them with the Khronos validator, and packages them with the searchable index. |
| `npm.cmd run check:web` | Extracts the web ZIP and checks that the site opens directly from disk in the installed copy of Chrome. |
| `npm.cmd run check:web -- --http` | Runs the same checks under a temporary subpath on a local HTTP server. |
| `npm.cmd run check:web -- --edge` | Runs offline checks in Edge. You can also pass `--http`. |
| `npm.cmd run check:languages` | Checks the interface, search, saved language preferences, and GitHub links in all three languages. |
| `npm.cmd run check:shared` | Checks shared mannequins, switching to original characters, and duo GLB downloads. |
| `node --import tsx scripts/check-release.mjs --production` | Checks the public catalog, excluded codes, and legacy links. |
| `npm.cmd run check:gallery` | Scrolls through every card and checks for pixel changes between two points in time. |
| `npm.cmd run check:modern` | Plays the GLB downloaded from each of the 160 Modern Warfare cards and compares it with the original motion. |
| `node --import tsx scripts/check-pairs.ts` | Checks both characters’ meshes, ground contact, and 20 camera views. |
| `node --import tsx scripts/check-diversity.ts` | Compares Modern Warfare motion paths while accounting for duration and left-right mirroring. |
| `node scripts/check-legacy.mjs` | Compares the first release’s ZIP hashes, Fantasy GLB files, existing IDs, and animation tracks. You need local copies of the v1.0.0 and current ZIP archives. |
| `node --import tsx scripts/check-delivery.mjs` | Compares both ZIP archives with the source, checks GLB compliance, and looks for duplicate tracks. |
| `node scripts/preview.mjs` | Uses Chrome and FFmpeg to create an MP4 preview of ten motions. |
| `node scripts/preview.mjs --modern` | Creates a silent MP4 of the 34 Modern Warfare duo scenes. |
| `node scripts/contact-sheet.mjs` | Uses Chrome to create a contact sheet of cards from two themes. |
| `blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/check-blender.py` | Imports each GLB from the animation ZIP into Blender and checks its skeleton and animations. |

[Motion authoring guide](AUTHORING.md) · [1.1.0 validation report](VALIDATION.md) · Open-source notices for the distribution (`dist/licenses.txt`)
