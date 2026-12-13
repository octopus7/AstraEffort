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
    let near = dir.length() < 1.86 + e.kind.radius();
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

pub fn record(dir: &std::path::Path) {
    use crate::render::{Capture, Renderer};
    use std::io::Write;
    use std::process::{Command, Stdio};
    const FPS: usize = 60;
    std::fs::create_dir_all(dir).unwrap();
    let video = dir.join("frames.mp4");
    let audio = dir.join("sound.pcm");
    let mut audio_out = std::io::BufWriter::new(
        std::fs::File::create_new(&audio).expect("Use a new recording directory"),
    );
    let mut synth = crate::sound::Synth::new();
    let mut renderer = Renderer::new(None, 1280, 720);
    let mut g = Game::new(renderer.obstacles());
    let mut encoder = Command::new("ffmpeg")
        .args([
            "-v", "error", "-n", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "1280x720", "-r",
            "60", "-i", "pipe:0", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
            "-pix_fmt", "yuv420p",
        ])
        .arg(&video)
        .stdin(Stdio::piped())
        .spawn()
        .expect("FFmpeg required");
    let mut stream = encoder.stdin.take().unwrap();
    let mut hold = 0;
    for frame in 0..FPS * 160 {
        if g.mode == Mode::Play {
            for _ in 0..120 / FPS {
                let input = if frame < FPS {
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
        let samples: [i16; 44100 / FPS] = std::array::from_fn(|_| synth.sample());
        audio_out.write_all(bytemuck::cast_slice(&samples)).unwrap();
        renderer.draw(&g, false, false, false, Some(Capture::Video(&mut stream)));
    }
    drop(stream);
    drop(audio_out);
    assert!(encoder.wait().unwrap().success());
    eprintln!(
        "Final state {:?}, {} kills, {} best, {:.2}s",
        g.mode, g.kills, g.best, g.elapsed
    );
    assert!(
        Command::new("ffmpeg")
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
            .arg(dir.join("playthrough.mp4"))
            .status()
            .unwrap()
            .success()
    );
}

#[cfg(test)]
mod tests {
    use super::*;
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
