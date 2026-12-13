//! A deterministic controller for repeatable captures and full battles.
//! Gameplay still goes through the same fixed update as keyboard and mouse input.
use crate::{STEP, game::*};
use glam::Vec3;

pub fn follow(g: &mut Game) -> Input {
    let mut input = Input::default();
    let closest = g.enemies.iter().filter(|e| e.alive()).min_by(|a, b| {
        a.p.distance_squared(g.hero.p)
            .total_cmp(&b.p.distance_squared(g.hero.p))
    });
    let Some(e) = closest else { return input };
    let dir = planar(e.p - g.hero.p);
    let near = dir.length()
        < if g.hero.role == Role::Elf {
            18.
        } else {
            1.86 + e.kind.radius()
        };
    g.yaw = turn(g.yaw, angle(dir), STEP * 5.5);
    let danger = g.enemies.iter().any(|m| {
        m.alive()
            && m.wind > 0.
            && m.wind < 0.19
            && !m.throw
            && planar(m.p - g.hero.p).length() <= m.kind.reach() + 0.3
    });
    let hazard = g
        .rocks
        .iter()
        .any(|r| r.age > 0.78 && planar(r.to - g.hero.p).length() < 3.5);
    if hazard && g.hero.dash_cd == 0. {
        input.dash = true;
        input.movement = forward(g.yaw).cross(Vec3::Y)
    } else if danger && g.hero.swing == 0. {
        input.guard = true;
    } else if near {
        input.attack = true;
        input.special = g.hero.ult_cd <= 0. && g.hero.swing <= 0. && g.elapsed > 1.;
    } else {
        input.movement = dir.normalize_or_zero();
    }
    input
}

/// A fixed 60 Hz input stream. Each measurement drains the GPU after 30 frames.
/// This measures end-to-end offscreen throughput, not display FPS or GPU-only time.
pub fn benchmark(csv: &std::path::Path, width: u32) {
    use std::{io::Write, time::Instant};
    assert!((640..=3840).contains(&width));
    let height = width * 9 / 16;
    if let Some(dir) = csv.parent() {
        std::fs::create_dir_all(dir).unwrap();
    }
    let mut file = std::fs::File::create_new(csv).expect("Choose a new benchmark path");
    writeln!(file, "width,height,first_frame,wave,frames,ms_per_frame").unwrap();
    let mut renderer = crate::render::Renderer::new(None, width, height);
    let mut g = Game::new(renderer.obstacles());
    for _ in 0..60 {
        renderer.draw(&g, false, false, false, None);
    }
    renderer.finish();
    let mut frames = 0;
    let mut times = vec![];
    let mut total = 0.;
    let mut rewards = 0;
    for _ in 0..240 {
        let wave = g.wave;
        let start = Instant::now();
        for _ in 0..30 {
            if g.mode == Mode::Reward {
                rewards += 1;
                if rewards == 60 {
                    g.reward(0);
                    rewards = 0;
                }
            } else if g.mode == Mode::Play {
                for _ in 0..2 {
                    let input = if frames < 60 {
                        Input::default()
                    } else {
                        follow(&mut g)
                    };
                    g.tick(input, STEP);
                }
            }
            g.cues.clear();
            renderer.draw(&g, false, false, false, None);
            frames += 1;
        }
        renderer.finish();
        let dt = start.elapsed().as_secs_f64() * 1000.;
        times.push(dt / 30.);
        total += dt;
        writeln!(
            file,
            "{width},{height},{},{wave},30,{:.4}",
            frames - 30,
            dt / 30.
        )
        .unwrap();
        if matches!(g.mode, Mode::Defeat | Mode::Victory) {
            break;
        }
    }
    times.sort_by(f64::total_cmp);
    eprintln!(
        "{width}×{height}  {:?}  {} kills  {frames} frames  mean {:.2} ms  median {:.2} ms  p95 {:.2} ms (30-frame blocks)",
        g.mode,
        g.kills,
        total / frames as f64,
        times[times.len() / 2],
        times[times.len() * 95 / 100]
    );
    assert_eq!(g.mode, Mode::Victory);
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Recording {
    Battle,
    Motion,
    Combat,
    Elf,
    Sky,
    WeatherBattle,
}

impl Recording {
    fn file(self) -> &'static str {
        match self {
            Self::Battle => "playthrough.mp4",
            Self::Combat => "combat.mp4",
            Self::Motion => "motion.mp4",
            Self::Sky => "weather.mp4",
            Self::Elf => "elf.mp4",
            Self::WeatherBattle => "weather-battle.mp4",
        }
    }
}

// Two takes with reproducible player inputs, sampled at the simulation rate.
// Start each from the same meadow and leave targeting and hits to the game.
const KNIGHT_TICKS: usize = 6 * 120;
fn combat_take(g: &mut Game, tick: usize) -> Input {
    if tick < KNIGHT_TICKS {
        g.distance = 5.4;
        g.pitch = 0.105;
        return Input {
            movement: if (30..149).contains(&tick) {
                Vec3::NEG_Z
            } else {
                Vec3::ZERO
            },
            attack: tick >= 108,
            ..Input::default()
        };
    }
    let t = tick - KNIGHT_TICKS;
    if t == 0 {
        g.restart();
        g.hero.role = Role::Elf;
        g.distance = 3.85;
        g.pitch = 0.074;
    }
    let movement = match t {
        26..116 => Vec3::X,
        116..305 => Vec3::NEG_X,
        305..424 => Vec3::Z,
        424..606 => Vec3::X,
        606..751 => Vec3::NEG_Z,
        751..902 => Vec3::NEG_X,
        _ => Vec3::ZERO,
    };
    let toward = angle(planar(at(0., 0.) - g.hero.p));
    g.yaw = turn(g.yaw, toward, 5. * STEP);
    Input {
        movement,
        attack: (68..835).contains(&t),
        special: t == 762,
        ..Input::default()
    }
}

// Eight four-second shots. Camera and controller both use integer ticks
// so two builds can be compared frame-for-frame without a saved run.
const MOTION_TAKE: usize = 4 * 120;
const MOTION_VIEWS: [(f32, f32); 8] = [
    (2.42, 3.74),
    (1.57, 4.18),
    (0.53, 3.90),
    (2.30, 4.55),
    (-0.17, 3.84),
    (-1.56, 4.12),
    (2.22, 4.18),
    (-2.77, 3.65),
];

fn motion_take(g: &mut Game, tick: usize) -> Input {
    let take = tick / MOTION_TAKE;
    let t = tick % MOTION_TAKE;
    if t == 0 {
        *g = Game::new(Vec::new());
        g.hero.role = if take < 4 { Role::Knight } else { Role::Elf };
        g.hero.p = at(0., 8.);
        g.enemies.clear();
        if take == 7 {
            g.climate = crate::climate::Climate::preset(crate::climate::Weather::Cloudy, 15.3);
        }
    }
    // Rehearsal without enemies, rewards or target-dependent hit stops.
    g.clear_time = 0.;
    let mut input = Input::default();
    match take {
        0 => {
            input.movement = match t {
                100..240 => Vec3::NEG_Z * 0.4,
                240..385 => Vec3::NEG_Z,
                _ => Vec3::ZERO,
            }
        }
        1 => {
            if (30..373).contains(&t) {
                input.movement = Vec3::NEG_Z;
            }
            input.jump = t == 153;
        }
        2 => {
            input.movement = match t {
                25..128 => Vec3::NEG_Z,
                128..246 => Vec3::X,
                246..362 => Vec3::NEG_X,
                _ => Vec3::ZERO,
            };
            input.dash = t == 298;
        }
        3 => {
            input.guard = (15..76).contains(&t);
            input.attack = (89..275).contains(&t);
            input.special = t == 338;
        }
        4 => {
            input.movement = match t {
                26..143 => Vec3::X,
                143..324 => Vec3::NEG_X,
                324..414 => Vec3::X,
                _ => Vec3::ZERO,
            };
            input.attack = (57..377).contains(&t);
        }
        5 => {
            if (20..367).contains(&t) {
                input.movement = Vec3::NEG_Z;
            }
            input.jump = t == 134;
            input.attack = (135..317).contains(&t);
        }
        6 => {
            input.guard = (20..85).contains(&t);
            input.attack = (98..210).contains(&t);
            input.special = t == 271;
            if (110..324).contains(&t) {
                input.movement = Vec3::Z;
            }
        }
        _ => {
            input.movement = match t {
                144..220 => Vec3::X,
                220..315 => Vec3::NEG_Z,
                _ => Vec3::ZERO,
            };
        }
    }
    input
}

fn ffmpeg() -> std::process::Command {
    #[allow(unused_mut)]
    let mut cmd = std::process::Command::new("ffmpeg");
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW
    }
    cmd
}

pub fn record(dir: &std::path::Path, scene: Recording, width: u32) {
    use crate::render::{Capture, Renderer};
    use std::io::Write;
    use std::process::Stdio;
    const FPS: usize = 60;
    let height = width * 9 / 16;
    let weather_film = scene == Recording::Sky;
    std::fs::create_dir_all(dir).unwrap();
    let video = dir.join("frames.mp4");
    let audio = dir.join("sound.pcm");
    let mut audio_out = std::io::BufWriter::new(
        std::fs::File::create_new(&audio).expect("Use a new recording directory"),
    );
    let mut synth = crate::sound::Synth::new();
    let mut renderer = Renderer::new(None, width, height);
    let mut g = Game::new(renderer.obstacles());
    let intro = if scene == Recording::Elf { 14 * FPS } else { 0 };
    if scene == Recording::Elf {
        g = Game::showcase(Role::Knight, false);
    }
    if matches!(scene, Recording::Sky | Recording::WeatherBattle) {
        g.climate.toggle_speed();
    }
    let mut encoder = ffmpeg()
        .args([
            "-v",
            "error",
            "-n",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgba",
            "-s",
            &format!("{width}x{height}"),
            "-r",
            &FPS.to_string(),
            "-i",
            "pipe:0",
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "16",
            "-pix_fmt",
            "yuv420p",
        ])
        .arg(&video)
        .stdin(Stdio::piped())
        .spawn()
        .expect("FFmpeg required");
    let mut stream = encoder.stdin.take().unwrap();
    let mut hold = 0;
    let seconds = match scene {
        Recording::Sky => 60,
        Recording::Combat => 14,
        Recording::Motion => MOTION_TAKE * MOTION_VIEWS.len() / 120,
        _ => 160,
    };
    for frame in 0..FPS * seconds {
        if scene == Recording::Elf && frame <= intro {
            // Use the same selection controls as the live window. Let the
            // camera settle before starting each new demonstration.
            if frame == FPS {
                g.demonstrate(Demo::Attack);
            } else if frame == 4 * FPS {
                g.select_role(Role::Elf);
            } else if frame == 5 * FPS {
                g.showcase.zoom_by(1.);
            } else if frame == 13 * FPS / 2 {
                g.showcase.reset_view();
            } else if (7 * FPS..10 * FPS).contains(&frame) {
                let turn = |i: usize| {
                    let t = (i - 7 * FPS) as f32 / (3 * FPS) as f32;
                    std::f32::consts::TAU * t * t * (3. - 2. * t)
                };
                g.showcase.rotate(turn(frame + 1) - turn(frame));
            } else if frame == 10 * FPS + FPS / 5 {
                g.demonstrate(Demo::Guard);
            } else if frame == 12 * FPS {
                g.demonstrate(Demo::Skill);
            } else if frame == intro {
                g = Game::new(renderer.obstacles());
                g.hero.role = Role::Elf;
            }
        }
        if weather_film {
            let phase = std::f32::consts::TAU * frame as f32 / (60 * FPS) as f32;
            g.yaw = 0.30 + 0.26 * phase.sin();
            g.pitch = -0.054 - 0.062 * (phase - 2.42).cos();
            g.distance = 5.24 + 0.46 * phase.sin();
        }
        if matches!(g.mode, Mode::Play | Mode::Select) {
            for substep in 0..120 / FPS {
                let tick = frame * (120 / FPS) + substep;
                let input = if scene == Recording::Motion {
                    motion_take(&mut g, tick)
                } else if scene == Recording::Combat {
                    combat_take(&mut g, tick)
                } else if weather_film || frame < intro + FPS {
                    Input::default()
                } else {
                    follow(&mut g)
                };
                g.tick(input, STEP);
            }
        } else {
            hold += 1;
            if g.mode == Mode::Reward && hold >= FPS {
                g.reward(0);
                hold = 0;
            } else if hold > 2 * FPS {
                break;
            }
        }
        for c in g.cues.drain(..) {
            synth.cue(c)
        }
        synth.rain(g.climate.sky.y);
        let samples: [i16; 44100 / FPS] = std::array::from_fn(|_| synth.sample());
        audio_out.write_all(bytemuck::cast_slice(&samples)).unwrap();
        let motion = scene == Recording::Motion;
        let shot = if motion {
            let (yaw, distance) = MOTION_VIEWS[frame * (120 / FPS) / MOTION_TAKE];
            Capture::Motion(&mut stream, yaw, distance)
        } else {
            Capture::Video(&mut stream)
        };
        renderer.draw(&g, false, false, weather_film || motion, Some(shot));
    }
    drop(stream);
    drop(audio_out);
    assert!(encoder.wait().unwrap().success());
    eprintln!(
        "Final state {:?}, {} kills, {} best, {:.2}s",
        g.mode, g.kills, g.best, g.elapsed
    );
    if scene == Recording::Combat {
        assert_eq!(g.hero.role, Role::Elf);
        assert!(g.kills > 0);
    } else if scene == Recording::Motion {
        assert!(g.mode == Mode::Play && g.hero.role == Role::Elf);
    } else if !weather_film {
        assert_eq!(g.mode, Mode::Victory);
        assert_eq!(g.kills, 28);
    }
    assert!(
        ffmpeg()
            .args(["-v", "error", "-n", "-i"])
            .arg(&video)
            .args(["-f", "s16le", "-ar", "44100", "-ac", "1", "-i"])
            .arg(&audio)
            .args([
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "128k",
                "-movflags",
                "+faststart",
                "-shortest"
            ])
            .arg(dir.join(scene.file()))
            .status()
            .unwrap()
            .success()
    );
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn motion_reel_keeps_bones_connected_through_jumps_turns_and_attacks() {
        let mut world = crate::world::World::new();
        let mut g = Game::new(Vec::new());
        let mut weight = 0_f32;
        let mut bend = 0_f32;
        let mut lag = 0_f32;
        let mut jump_height = 0_f32;
        let mut land = 0_f32;
        let mut knee = f32::MAX;
        for tick in 0..MOTION_TAKE * MOTION_VIEWS.len() {
            let input = motion_take(&mut g, tick);
            g.tick(input, STEP);
            let pose = world.update(&g);
            let model = &world.actors[if g.hero.role == Role::Elf { 4 } else { 0 }];
            let belt = model["body"].pivot;
            let head = model["head"].pivot;
            let hips = (model["thigh_l"].pivot + model["thigh_r"].pivot) * 0.5;
            for m in pose.skin {
                assert!(m.is_finite() && (m.determinant() - 1.).abs() < 0.0001);
            }
            assert!(pose.ends.iter().all(|m| m.is_finite()));
            assert!(pose.crystal.is_finite() && pose.feet.iter().all(|p| p.is_finite()));
            let waist = pose.skin[0].transform_point3(hips);
            let neck = pose.skin[3].transform_point3(head);
            assert!(
                (0.29..0.43).contains(&neck.distance(waist)),
                "tick {tick} {:?}",
                neck - waist
            );
            for &[hip, joint] in pose.legs.as_chunks::<2>().0 {
                let d = hip.distance(joint);
                assert!((0.33..0.37).contains(&d));
                let depth = hip.y - joint.y;
                knee = knee.min(depth);
            }
            let m = &g.hero.motion;
            if !g.started {
                weight = weight.max(planar(waist - g.hero.p).length());
            }
            jump_height = jump_height.max(g.hero.air);
            land = land.max(m.compression);
            lag = lag.max(m.tails[0].tip.angle.length());
            let top = pose.skin[2].transform_point3(belt);
            bend = bend.max(top.distance(pose.skin[0].transform_point3(belt)));
        }
        eprintln!(
            "Idle transfer {weight:.3} m, spine {bend:.3} m, jump {jump_height:.2} m, landing {land:.2}, cloth {lag:.3} rad, minimum knee drop {knee:.3} m"
        );
        assert!(weight > 0.025 && bend > 0.01 && jump_height > 1.);
        assert!(land > 0.3 && lag > 0.1 && lag <= 0.65);
        assert!(knee > 0.05, "raised knee passed the belt during recovery");
    }

    #[test]
    fn combat_take_includes_finishers_and_moving_shots() {
        let mut g = Game::new(crate::world::World::new().trees);
        let mut finishers = vec![];
        let mut moving = 0;
        for tick in 0..14 * 120 {
            let input = combat_take(&mut g, tick);
            g.tick(input, STEP);
            for cue in g.cues.drain(..) {
                match cue {
                    crate::sound::Cue::Finisher => {
                        assert_eq!((g.hero.role, g.hero.stage), (Role::Knight, 3));
                        finishers.push(tick);
                    }
                    crate::sound::Cue::Spirit if g.hero.run > 0.35 => moving += 1,
                    _ => {}
                }
            }
        }
        eprintln!("Fourth contacts at ticks {finishers:?}, {moving} moving releases");
        assert!(!finishers.is_empty() && moving > 8);
    }

    #[test]
    fn all_three_waves() {
        let world = crate::world::World::new();
        let mut game = Game::new(world.trees);
        let mut saw_projectile = false;
        for _ in 0..120 * 150 {
            if game.mode == Mode::Reward {
                eprintln!(
                    "Wave {} cleared after {:.2}s, {} kills, {} HP",
                    game.wave, game.elapsed, game.kills, game.hero.hp
                );
                game.reward(0);
            }
            let input = follow(&mut game);
            game.tick(input, STEP);
            game.cues.clear();
            assert!(game.hero.p.is_finite() && game.enemies.iter().all(|e| e.p.is_finite()));
            saw_projectile |= !game.rocks.is_empty();
            if game.mode != Mode::Play && game.mode != Mode::Reward {
                break;
            }
        }
        eprintln!(
            "{:?} {:.2}s, {} kills, best {} combo, {} hp, {} crystals",
            game.mode, game.elapsed, game.kills, game.best, game.hero.hp, game.coins
        );
        assert_eq!(game.mode, Mode::Victory);
        assert!(saw_projectile);
        assert_eq!(game.hero.level, 3);
        assert_eq!(game.kills, 28);
        assert_eq!(game.coins, game.earned);
    }
    #[test]
    fn fast_weather_and_frozen_previews_preserve_battle_results() {
        let trees = crate::world::World::new().trees;
        let mut normal = Game::new(trees.clone());
        let mut preview = Game::new(trees);
        preview.climate.toggle_speed();
        let mut weather = std::collections::BTreeSet::new();
        for frame in 0..120 * 90 {
            if normal.mode == Mode::Reward {
                normal.reward(0);
                preview.reward(0);
            }
            let input = follow(&mut normal);
            preview.yaw = normal.yaw;
            if frame % 217 == 79 {
                preview.mode = Mode::Sky;
                for _ in 0..71 {
                    preview.tick(Input::default(), STEP);
                }
                preview.mode = Mode::Play;
            }
            normal.tick(input, STEP);
            preview.tick(input, STEP);
            weather.insert(preview.climate.current());
            assert_eq!(normal.mode, preview.mode);
            assert_eq!(normal.hero.p, preview.hero.p);
            assert_eq!(normal.hero.hp, preview.hero.hp);
            assert_eq!(normal.elapsed, preview.elapsed);
            assert_eq!(normal.kills, preview.kills);
            assert_eq!(normal.best, preview.best);
            if normal.mode == Mode::Victory {
                break;
            }
        }
        assert_eq!(normal.mode, Mode::Victory);
        assert_eq!(preview.kills, 28);
        assert_eq!(weather.len(), 5);
    }
    #[test]
    fn defeat_and_restart() {
        let mut g = Game::new(vec![]);
        g.tick(
            Input {
                jump: true,
                ..Input::default()
            },
            STEP,
        );
        for _ in 0..120 * 60 {
            g.tick(Input::default(), STEP)
        }
        assert_eq!(g.mode, Mode::Defeat);
        assert_eq!(g.hero.hp, 0.);
        g.restart();
        assert_eq!(g.alive(), 8);
        assert!(!g.started && g.hero.hp == g.hero.max_hp && g.elapsed == 0.);
    }
    #[test]
    fn input_required_and_pause_freezes_game() {
        let mut g = Game::new(vec![]);
        for _ in 0..120 * 10 {
            g.tick(Input::default(), STEP)
        }
        assert_eq!(g.elapsed, 0.);
        let input = Input {
            movement: -Vec3::Z,
            ..Input::default()
        };
        g.tick(input, STEP);
        let t = g.elapsed;
        let pos = g.hero.p;
        g.mode = Mode::Pause;
        for _ in 0..120 {
            g.tick(input, STEP)
        }
        assert_eq!(g.elapsed, t);
        assert_eq!(g.hero.p, pos);
    }
    #[test]
    fn award_options() {
        for id in 0..3 {
            let mut g = Game::new(vec![]);
            g.mode = Mode::Reward;
            g.hero.hp = 40.;
            g.reward(id);
            assert_eq!(g.hero.level, 2);
            assert!(g.hero.hp > 40.);
            match id {
                0 => assert!(g.hero.attack_scale > 1.),
                1 => assert_eq!(g.hero.max_hp, 370.),
                _ => assert!(g.hero.power_cd() < 5.5),
            }
            g.reward(id);
            assert_eq!(g.hero.level, 2);
        }
    }
}
