//! Reproducible motion evidence. The same in-game renderer and audio mixer
//! drive the film. FFmpeg only accepts final RGBA / PCM, without overlays,
//! interpolated frames or prerecorded media. It is never used during play.
use crate::{
    audio::{SAMPLE_RATE, Soundtrack},
    capture::preset,
    effects::Effects,
    game::{Event, Game},
    gpu::Gpu,
    hud::{Hud, Mode},
    render::{Camera, Renderer},
    session::{SEED, Session},
};
use anyhow::{Context, Result, ensure};
use glam::Vec3;
use std::{
    fs::{self, File},
    io::{BufWriter, Write},
    path::{Path, PathBuf},
    process::{Command, Stdio},
};

mod fieldwork;

const FPS: u32 = 60;
const WIDTH: u32 = 1920;
const HEIGHT: u32 = 1080;

#[derive(Clone, Copy)]
struct Shot {
    name: &'static str,
    seconds: u32,
}

const SCRIPT: [Shot; 11] = [
    Shot {
        name: "start",
        seconds: 5,
    },
    Shot {
        name: "cove",
        seconds: 5,
    },
    Shot {
        name: "falls",
        seconds: 5,
    },
    Shot {
        name: "splash",
        seconds: 3,
    },
    Shot {
        name: "lagoon",
        seconds: 4,
    },
    Shot {
        name: "surface",
        seconds: 3,
    },
    Shot {
        name: "grotto",
        seconds: 4,
    },
    Shot {
        name: "rain",
        seconds: 5,
    },
    Shot {
        name: "jetty",
        seconds: 5,
    },
    Shot {
        name: "night",
        seconds: 7,
    },
    Shot {
        name: "glow",
        seconds: 3,
    },
];

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Reel {
    Islands,
    Fieldwork,
}

impl Reel {
    fn shots(self) -> Vec<Shot> {
        match self {
            Self::Islands => SCRIPT.to_vec(),
            Self::Fieldwork => fieldwork::SCENES
                .iter()
                .map(|&(name, seconds)| Shot { name, seconds })
                .collect(),
        }
    }

    fn session(self) -> Session {
        match self {
            Self::Islands => Session::from_game(Game::new(SEED), PathBuf::new()),
            Self::Fieldwork => fieldwork::initial(),
        }
    }

    fn advance(self, s: &mut Session, shot: &Shot, i: u32) -> Result<Camera> {
        match self {
            Self::Islands => {
                simulate(&mut s.game, &mut s.effects, shot, i);
                camera(&s.game, shot, i)
            }
            Self::Fieldwork => {
                fieldwork::frame(s, shot.name, i)?;
                let cam = s.camera();
                ensure!(
                    cam.eye.is_finite() && cam.forward.is_normalized(),
                    "invalid pose at {} {i}",
                    shot.name
                );
                Ok(cam)
            }
        }
    }
}

fn camera(game: &Game, shot: &Shot, frame: u32) -> Result<Camera> {
    let t = frame as f32 / FPS as f32;
    let u = t / shot.seconds as f32;
    // Smooth start / stop without stepping the sun or water clocks.
    let f = u * u * (3. - 2. * u);
    let v = |a: [f32; 3], b: [f32; 3]| Vec3::from_array(a).lerp(Vec3::from_array(b), f);
    let name = match shot.name {
        "splash" | "glow" => "shallows",
        "rain" => "cove",
        other => other,
    };
    let mut cam = preset(name, game)?;
    cam.seconds = 6. + t;
    let (eye, look, day, fov) = match shot.name {
        "start" => (
            v([0.5, 41.62, 56.5], [0.9, 42.5, 53.]),
            v([0.5, 38., 8.], [2.5, 38., 8.]),
            0.682 + 0.033 * u,
            62.,
        ),
        "cove" => (
            v([9.4, 33.48, 40.], [7.7, 33.83, 38.5]),
            v([5., 39.5, 0.], [3.5, 40.55, 1.]),
            0.69,
            66.,
        ),
        "falls" => (
            v([-21., 36., 18.], [-23.5, 35.6, 17.4]),
            v([-37., 39.8, 7.], [-37., 39.2, 8.]),
            0.52,
            66.,
        ),
        "splash" | "glow" => {
            let night = shot.name == "glow";
            if night {
                cam.seconds = 7.9 + t;
            }
            cam.studio.wind = 0.23;
            (
                Vec3::new(2.5, 34.5, 36.5),
                Vec3::new(4.5, 31.9, 33.5),
                if night { 0.86 } else { 0.62 },
                65.,
            )
        }
        "lagoon" => (
            v([4.5, 29.1, 33.5], [5.3, 29.05, 31.8]),
            v([7.5, 28.5, 26.], [8., 28.9, 25.]),
            0.55,
            68.,
        ),
        "surface" => (
            v([4.5, 29.1, 33.5], [4.6, 29.65, 32.4]),
            v([5., 33.6, 30.6], [5.2, 33.9, 30.7]),
            0.53,
            76.,
        ),
        "grotto" => (
            v([14.5, 18.25, 80.5], [15.8, 18.8, 81.2]),
            v([22., 16.8, 83.], [22., 17.25, 82.8]),
            0.71,
            65.,
        ),
        "rain" => {
            cam.studio.rain = 0.87;
            cam.studio.wind = 0.43;
            (
                v([7.4, 33.27, 39.5], [7., 33.42, 38.]),
                v([5., 37.6, -1.], [4., 38.8, -1.]),
                0.722,
                72.,
            )
        }
        "jetty" => (
            v([-21.5, 36.1, 21.5], [-20.6, 35.75, 20.4]),
            v([5., 39.7, 3.], [4., 40., 2.]),
            0.651 + 0.081 * u,
            66.,
        ),
        "night" => {
            cam.seconds = 0.9 + t;
            (
                v([0.75, 41.62, 55.5], [0.5, 42.6, 58.6]),
                v([2., 38.6, 8.], [0.5, 38.1, 8.]),
                0.719 + 0.141 * f,
                64.,
            )
        }
        _ => unreachable!(),
    };
    let block = game.world.get(eye.floor().as_ivec3());
    ensure!(
        !block.is_solid(),
        "{} {frame} enters {block:?} at {eye}",
        shot.name
    );
    cam.underwater = crate::game::eye_underwater(&game.world, eye, cam.seconds, cam.studio.wind);
    cam.eye = eye;
    cam.forward = (look - eye).normalize();
    cam.studio.time = day;
    cam.studio.fov = fov;
    Ok(cam)
}

// The only scripted action in the sequence is a real fall into the shallows.
// Both passes run the same fixed step so even an offline encode has exact A/V.
fn simulate(game: &mut Game, fx: &mut Effects, shot: &Shot, index: u32) {
    game.events.clear();
    if index == 0 {
        *fx = Effects::default();
        game.respawn();
        if matches!(shot.name, "splash" | "glow") {
            game.feet = Vec3::new(4.5, 35.5, 33.5);
        }
    }
    if matches!(shot.name, "splash" | "glow") {
        game.update(1. / FPS as f32, &Default::default());
        fx.update(game, 1. / FPS as f32);
    }
}

struct TempPcm(PathBuf);
impl Drop for TempPcm {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

fn soundtrack(dir: &Path, reel: Reel) -> Result<TempPcm> {
    let path = dir.join(format!("sound-{}.s16le", std::process::id()));
    let file = File::create_new(&path)?;
    let tmp = TempPcm(path);
    let mut out = BufWriter::new(file);
    let mut sound = Soundtrack::new();
    let mut s = reel.session();
    for shot in &reel.shots() {
        for index in 0..shot.seconds * FPS {
            let c = reel.advance(&mut s, shot, index)?;
            for &event in &s.game.events {
                if reel == Reel::Fieldwork || matches!(event, Event::Splash { .. }) {
                    sound.trigger(event);
                }
            }
            sound.set_rain(c.studio.rain);
            let pcm = sound.frame(
                &s.game.world,
                c.eye,
                c.forward,
                c.underwater,
                (SAMPLE_RATE / FPS) as usize,
            );
            out.write_all(bytemuck::cast_slice(&pcm))?;
        }
    }
    out.flush()?;
    Ok(tmp)
}

fn render(gpu: &Gpu, dir: &Path, reel: Reel, mut pipe: Option<&mut dyn Write>) -> Result<()> {
    let storyboard = pipe.is_none();
    let mut s = reel.session();
    let gameplay = reel == Reel::Fieldwork;
    let mut hud = Hud::new();
    let mut chart = false;
    let (w, h) = if storyboard {
        (832, 468)
    } else {
        (WIDTH, HEIGHT)
    };
    let mut renderer = Renderer::new(gpu, w, h);
    let mut shot_list = File::create(dir.join(if gameplay {
        "fieldwork.csv"
    } else {
        "shots.csv"
    }))?;
    writeln!(shot_list, "camera,start_s,end_s,width,height,fps")?;
    let mut actions = if gameplay {
        let mut f = File::create(dir.join("controls.csv"))?;
        writeln!(f, "time_s,scene,frame,mode,event,material,x,y,z")?;
        Some(f)
    } else {
        None
    };
    let mut start = 0;
    for shot in &reel.shots() {
        let frames = shot.seconds * FPS;
        println!("{} – {}s", shot.name, shot.seconds);
        writeln!(
            shot_list,
            "{},{start},{},{w},{h},{FPS}",
            shot.name,
            start + shot.seconds
        )?;
        for i in 0..frames {
            let cam = reel.advance(&mut s, shot, i)?;
            if let Some(log) = actions.as_mut() {
                let t = start as f32 + i as f32 / FPS as f32;
                let mode = s.state().mode;
                let label = shot.name;
                if i.is_multiple_of(FPS) {
                    let feet = s.game.feet;
                    let held = s.game.selected_block();
                    writeln!(
                        log,
                        "{t:.4},{label},{i},{mode:?},pose,{held:?},{:.3},{:.3},{:.3}",
                        feet.x, feet.y, feet.z
                    )?;
                }
                for &event in &s.game.events {
                    let (what, pos, material) = match event {
                        Event::Place { pos, block } => ("place", pos.as_vec3(), Some(block)),
                        Event::Break { pos, block } => ("break", pos.as_vec3(), Some(block)),
                        Event::Jump { pos } => ("jump", pos, None),
                        Event::Splash { pos, .. } => ("splash", pos, None),
                        _ => continue,
                    };
                    let material = material.map(|m| format!("{m:?}")).unwrap_or_default();
                    writeln!(
                        log,
                        "{t:.4},{label},{i},{mode:?},{what},{material},{:.3},{:.3},{:.3}",
                        pos.x, pos.y, pos.z
                    )?;
                }
            }
            let marker = if matches!(shot.name, "splash" | "glow") {
                44
            } else {
                frames / 2
            };
            let preview = if gameplay {
                let cues: &[u32] = match shot.name {
                    "studio" => &[25, 110, 180, 265, 365, 455],
                    "crystal" => &[150, 206, 249, 312, 378],
                    "spring" => &[112, 175, 240, 365],
                    "bridge" => &[90, 156, 222, 275, 348, 389],
                    "lagoon" => &[61, 84, 135, 230, 310, 430],
                    "chart" => &[90],
                    _ => &[],
                };
                // The lagoon starts at 31s. Contact is frame 83, the eye
                // crosses on 90–91 and clears the surface again on 258.
                let crossing = shot.name == "lagoon" && matches!(i, 80..=94 | 254..=262);
                cues.contains(&i) || crossing
            } else {
                i == marker
            };
            if storyboard && i != 0 && !preview && i + 1 != frames {
                continue;
            }
            let mut enc = gpu.encoder();
            if gameplay {
                if s.mode == Mode::Chart && !chart {
                    let g = &s.game;
                    hud.prepare_chart(&g.world, g.feet, g.yaw, g.discoveries);
                }
                chart = s.mode == Mode::Chart;
                hud.set_korean(s.korean);
                hud.set_studio(s.studio);
                let state = s.state();
                renderer.ui(gpu, hud.draw(&state), state.mode.layout_id());
            }
            renderer.render(gpu, &mut s.game.world, cam, &s.effects, &mut enc);
            gpu.queue.submit([enc.finish()]);
            let tex = &renderer.output().texture;
            if let Some(writer) = pipe.as_mut() {
                writer.write_all(&gpu.readback(tex)?)?;
            } else {
                gpu.capture(
                    tex,
                    &dir.join(format!("{start:02}-{}-{i:03}.png", shot.name)),
                )?;
            }
        }
        start += shot.seconds;
    }
    Ok(())
}

pub fn run(dir: &Path, storyboard: bool, reel: Reel) -> Result<()> {
    fs::create_dir_all(dir)?;
    let dir = dir.canonicalize()?;
    let gpu = pollster::block_on(Gpu::open(None))?;
    if storyboard {
        return render(&gpu, &dir, reel, None);
    }
    let movie = dir.join(if reel == Reel::Islands {
        "tideglass.mp4"
    } else {
        "fieldwork.mp4"
    });
    let duration: u32 = reel.shots().iter().map(|s| s.seconds).sum();
    ensure!(
        !movie.exists(),
        "Choose a fresh output folder to avoid overwriting the film"
    );
    let pcm = soundtrack(&dir, reel)?;
    // Leave headroom for peaks reconstructed by AAC. Trim after limiting
    // so the splash envelope and the live game mix remain unchanged.
    let gain = format!(
        "volume=12dB,afade=t=in:d=0.45,afade=t=out:st={}:d=1.0,alimiter=limit=0.93:level=0:latency=1,volume=-1.6dB",
        duration - 1
    );
    let mut command = Command::new("ffmpeg");
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    let mut child = command
        .args([
            "-nostdin",
            "-hide_banner",
            "-v",
            "error",
            "-n",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgba",
            "-video_size",
            &format!("{WIDTH}x{HEIGHT}"),
            "-framerate",
            &FPS.to_string(),
            "-i",
            "pipe:0",
            "-f",
            "s16le",
            "-ar",
            &SAMPLE_RATE.to_string(),
            "-ac",
            "2",
            "-i",
        ])
        .arg(&pcm.0)
        .args([
            "-vf",
            "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv",
            "-c:v",
            "libx264",
            "-threads",
            "6",
            "-crf",
            "18.5",
            "-maxrate",
            "14200k",
            "-bufsize",
            "18400k",
            "-preset",
            "medium",
            "-g",
            "120",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-af",
            &gain,
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
        ])
        .arg(&movie)
        .stdin(Stdio::piped())
        .spawn()
        .context("To export a film, make FFmpeg available on PATH")?;
    let mut sink = child.stdin.take().context("FFmpeg stdin")?;
    let result = render(&gpu, &dir, reel, Some(&mut sink));
    drop(sink);
    let status = child.wait()?;
    result?;
    ensure!(status.success(), "FFmpeg failed: {status}");
    println!("{} s at {FPS} Hz, {}", duration, movie.display());
    Ok(())
}

#[test]
fn every_frame_is_clear_and_the_splash_is_a_contact_event() {
    let mut game = Game::new(SEED);
    let mut fx = Effects::default();
    let mut contacts = 0;
    let mut sound = Soundtrack::new();
    assert!(SAMPLE_RATE.is_multiple_of(FPS));
    for shot in &SCRIPT {
        for i in 0..shot.seconds * FPS {
            simulate(&mut game, &mut fx, shot, i);
            let c = camera(&game, shot, i).unwrap();
            assert_eq!(c.underwater, matches!(shot.name, "lagoon" | "surface"));
            assert!(c.forward.is_normalized());
            for &event in &game.events {
                if matches!(event, Event::Splash { .. }) {
                    sound.trigger(event);
                    println!("Splash at frame {i} of {}", shot.name);
                    contacts += 1;
                }
            }
        }
    }
    assert_eq!(contacts, 2);
}
