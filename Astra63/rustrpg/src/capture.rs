//! Fixed camera and combat samples for side-by-side graphics checks.
use crate::climate::{Climate, Weather::*};
use crate::{
    STEP,
    game::*,
    render::{self, Renderer},
    replay,
};
use glam::{Vec3, vec3};
use std::path::Path;

/// Render an unaccelerated day at 60 Hz without video compression or desktop VSync.
/// Sample luma on an evenly spaced grid and keep only a few landmark frames.
#[cfg(test)]
#[test]
#[ignore = "GPU visual regression: renders a complete day (43,200 frames)"]
fn natural_day() {
    use std::fs::File;
    use std::io::{BufWriter, Write};
    use std::time::Instant;
    const W: usize = 1280;
    const H: usize = 720;
    const FRAMES: usize = 720 * 60;
    struct Meter {
        previous: Vec<f32>,
        average: f32,
        motion: f32,
        clipped: f32,
        first: bool,
    }
    impl Write for Meter {
        fn write(&mut self, bytes: &[u8]) -> std::io::Result<usize> {
            assert_eq!(bytes.len(), W * H * 4);
            let mut sum = 0.;
            let mut diff = 0.;
            let mut over = 0;
            for (j, y) in (4..H).step_by(8).enumerate() {
                for (i, x) in (4..W).step_by(8).enumerate() {
                    let k = (y * W + x) * 4;
                    let y = 0.2126 * bytes[k] as f32
                        + 0.7152 * bytes[k + 1] as f32
                        + 0.0722 * bytes[k + 2] as f32;
                    let old = &mut self.previous[j * (W / 8) + i];
                    sum += y;
                    diff += (y - *old).abs();
                    *old = y;
                    over += u32::from(y > 252.);
                }
            }
            let n = self.previous.len() as f32;
            self.motion = if self.first { 0. } else { diff / n };
            self.first = false;
            self.clipped = over as f32 / n;
            self.average = sum / n;
            Ok(bytes.len())
        }
        fn flush(&mut self) -> std::io::Result<()> {
            Ok(())
        }
    }
    let dir = std::env::var_os("MEADOW_REVIEW")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| "target/natural-day".into());
    std::fs::create_dir_all(&dir).unwrap();
    let mut log = BufWriter::new(File::create(dir.join("day.csv")).unwrap());
    writeln!(
        log,
        "frame,minute,weather,mean_luma,change,mean_abs_change,near_white_ratio"
    )
    .unwrap();
    let mut meter = Meter {
        previous: vec![0.; W * H / 64],
        average: 0.,
        motion: 0.,
        clipped: 0.,
        first: true,
    };
    let mut renderer = Renderer::new(None, W as u32, H as u32);
    let mut g = Game::new(renderer.obstacles());
    g.yaw = 0.31;
    g.pitch = -0.05;
    let initial = g.climate.minutes();
    let start = Instant::now();
    let mut peak = (0., 0);
    let mut weather_seen = std::collections::BTreeSet::new();
    for frame in 0..FRAMES {
        for _ in 0..2 {
            g.tick(Input::default(), STEP);
        }
        weather_seen.insert(g.climate.current());
        let old = meter.average;
        renderer.draw(
            &g,
            false,
            false,
            true,
            Some(render::Capture::Video(&mut meter)),
        );
        let delta = if frame == 0 {
            0.
        } else {
            (old - meter.average).abs()
        };
        if delta > peak.0 {
            peak = (delta, frame)
        }
        assert!(meter.average.is_finite() && meter.average > 5. && meter.average < 245.);
        writeln!(
            log,
            "{frame},{},{:?},{:.4},{delta:.4},{:.4},{:.6}",
            g.climate.minutes(),
            g.climate.current(),
            meter.average,
            meter.motion,
            meter.clipped
        )
        .unwrap();
        if frame % 1800 == 0 {
            let file = dir.join(format!("sample-{:02}.png", frame / 1800));
            renderer.draw(&g, false, false, true, Some(render::Capture::Image(&file)));
            log.flush().unwrap();
            eprintln!(
                "{frame} frames  {:.1}s  highest delta {:.3} at {}",
                start.elapsed().as_secs_f64(),
                peak.0,
                peak.1
            );
        }
    }
    eprintln!(
        "{FRAMES} frames  {:.1}s  highest delta {:.3} at {}",
        start.elapsed().as_secs_f64(),
        peak.0,
        peak.1
    );
    assert_eq!(initial, g.climate.minutes());
    assert_eq!(weather_seen.len(), 5);
    assert!(!g.started);
    // A still camera with no combat flashes should never change by several
    // full-screen luma levels in one frame, even at the shadow handoff.
    assert!(peak.0 < 3., "Abrupt exposure change {peak:?}");
}

/// Rebuild the full post-processing chain and HUD at odd pixel sizes, including
/// a minimized interval and a return to normal after portrait and ultrawide.
#[cfg(test)]
#[test]
#[ignore = "GPU visual regression: sky panel and weather after resizing"]
fn sky_resizes() {
    let dir = std::env::var_os("MEADOW_REVIEW")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| "target/sky-resizes".into());
    std::fs::create_dir_all(&dir).unwrap();
    let mut renderer = Renderer::new(None, 1440, 810);
    let mut game = Game::new(renderer.obstacles());
    for (w, h, weather, minute) in [
        (960, 540, Rain, 1342),
        (1281, 721, Snow, 740),
        (963, 1201, Clear, 1062),
        (2560, 1080, Mist, 423),
        (1920, 1080, Cloudy, 907),
        (1440, 810, Clear, 1320),
    ] {
        renderer.resize(0, 0);
        assert!(renderer.width != 0 && renderer.height != 0);
        renderer.resize(w, h);
        let preview = Game::showcase(Role::Elf, false);
        renderer.set_language(
            crate::language::Language::Japanese,
            None,
            glam::Vec2::splat(-1.),
        );
        let file = dir.join(format!("{w}x{h}-roster.png"));
        renderer.draw(
            &preview,
            false,
            false,
            false,
            Some(render::Capture::Image(&file)),
        );
        assert_eq!(image::image_dimensions(file).unwrap(), (w, h));
        for (role, action, suffix) in [
            (Role::Elf, None, "closeup"),
            (Role::Knight, Some(Demo::Skill), "sweep"),
        ] {
            let mut demo = Game::showcase(role, false);
            if let Some(action) = action {
                demo.demonstrate(action);
                demo.tick(Input::default(), 32. * STEP);
            } else {
                demo.showcase.zoom_by(1.);
                demo.tick(Input::default(), 1.);
            }
            let path = dir.join(format!("{w}x{h}-{suffix}.png"));
            renderer.draw(
                &demo,
                false,
                false,
                false,
                Some(render::Capture::Image(&path)),
            );
            assert_eq!(image::image_dimensions(path).unwrap(), (w, h));
        }
        renderer.set_language(
            crate::language::Language::default(),
            None,
            glam::Vec2::splat(-1.),
        );
        game.climate = Climate::preset(weather, minute as f64 / 60.);
        game.climate.set_minute(minute);
        for (suffix, mode) in [("settings", Mode::Sky), ("hud", Mode::Play)] {
            let file = dir.join(format!("{w}x{h}-{suffix}.png"));
            game.mode = mode;
            let size = crate::hud::Hud::sky_canvas(w, h);
            let q = if w == 963 {
                glam::vec2(size.x * 0.5 + 315., size.y - 171.)
            } else {
                glam::vec2(size.x * 0.5 - 154., size.y - 79.)
            };
            renderer.sky_hover(q / size * glam::vec2(w as f32, h as f32));
            renderer.draw(
                &game,
                false,
                false,
                false,
                Some(render::Capture::Image(&file)),
            );
            assert_eq!(image::image_dimensions(file).unwrap(), (w, h));
        }
    }
}

/// Compare weather costs with the same camera orbit and no combat variation.
/// Each block ends with a queue drain. Timings include CPU submission, no VSync.
#[cfg(test)]
#[test]
#[ignore = "GPU profile: two full camera turns in every fixed weather and light"]
fn weather_cost() {
    use std::io::Write;
    use std::time::Instant;
    let dir = std::env::var_os("MEADOW_REVIEW")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| "target/weather-cost".into());
    std::fs::create_dir_all(&dir).unwrap();
    let mut csv = std::fs::File::create(dir.join("weather.csv")).unwrap();
    writeln!(
        csv,
        "width,height,hour,weather,first_frame,frames,ms_per_frame"
    )
    .unwrap();
    let mut renderer = Renderer::new(None, 1920, 1080);
    for (w, h) in [(1920, 1080), (3840, 2160)] {
        if renderer.width != w {
            renderer.resize(w, h);
        }
        for hour in [12, 22] {
            for weather in [Clear, Cloudy, Rain, Mist, Snow] {
                let mut game = Game::new(renderer.obstacles());
                game.mode = Mode::Sky;
                game.climate = Climate::preset(weather, f64::from(hour));
                game.climate.set_minute(hour * 60);
                for _ in 0..30 {
                    renderer.draw(&game, false, false, false, None);
                }
                renderer.finish();
                let mut elapsed = 0.;
                for block in 0..24 {
                    let start = Instant::now();
                    for frame in 0..30 {
                        let angle = std::f32::consts::TAU * (block * 30 + frame) as f32 / 360.;
                        game.yaw = angle;
                        game.pitch = 0.045 + 0.16 * (angle * 2.).sin();
                        game.tick(Input::default(), STEP);
                        game.tick(Input::default(), STEP);
                        renderer.draw(&game, false, false, false, None);
                    }
                    renderer.finish();
                    let ms = start.elapsed().as_secs_f64() * 1000.;
                    elapsed += ms;
                    writeln!(
                        csv,
                        "{w},{h},{hour},{weather:?},{},30,{:.4}",
                        block * 30,
                        ms / 30.
                    )
                    .unwrap();
                }
                eprintln!("{w}x{h}  {hour}h  {weather:?}  {:.2} ms", elapsed / 720.);
                assert_eq!(game.climate.minutes(), hour * 60);
                assert_eq!(game.time, 0.);
            }
        }
    }
}

pub fn capture(dir: &Path, shots: &[String]) {
    std::fs::create_dir_all(dir).unwrap();
    let mut renderer = Renderer::new(None, 1600, 900);
    // The shipped portrait PNGs are unedited square captures of this scene.
    for (role, name) in [
        (Role::Knight, "portrait_knight"),
        (Role::Elf, "portrait_elf"),
    ] {
        if shots.is_empty() || shots.iter().any(|s| s == name) {
            renderer.resize(384, 384);
            let file = dir.join(format!("{name}.png"));
            renderer.draw(
                &Game::showcase(role, true),
                false,
                false,
                true,
                Some(render::Capture::Image(&file)),
            );
            renderer.resize(1600, 900);
        }
    }
    let mut g = Game::new(renderer.obstacles());
    use crate::language::{Language, Picker};
    let mut snap = |game: &Game, name: &str, hide: bool| {
        let variants = std::iter::once((name.to_string(), Language::default())).chain(
            Language::ALL
                .into_iter()
                .map(|l| (format!("{name}_{}", l.code()), l)),
        );
        for (shot, lang) in variants {
            if !(if shots.is_empty() {
                shot == name
            } else {
                shots.contains(&shot)
            }) {
                continue;
            }
            let menu = (name == "language").then(|| Picker::new(lang, true));
            renderer.set_language(lang, menu, glam::Vec2::splat(-1.));
            let file = dir.join(format!("{shot}.png"));
            renderer.draw(
                game,
                name.starts_with("help"),
                false,
                hide,
                Some(render::Capture::Image(&file)),
            );
            eprintln!("Rendered {}", file.display());
        }
    };
    snap(&Game::showcase(Role::Knight, false), "preview_knight", true);
    snap(&Game::showcase(Role::Elf, false), "preview_elf", true);
    snap(&Game::showcase(Role::Knight, false), "select_knight", false);
    snap(&Game::showcase(Role::Elf, false), "select_elf", false);
    for (role, key) in [(Role::Knight, "knight"), (Role::Elf, "elf")] {
        let mut preview = Game::showcase(role, false);
        preview.showcase.zoom_by(1.);
        preview.tick(Input::default(), 1.);
        snap(&preview, &format!("zoom_{key}"), false);
        for (action, label) in [
            (Demo::Attack, "attack"),
            (Demo::Skill, "skill"),
            (Demo::Guard, "guard"),
        ] {
            preview = Game::showcase(role, false);
            preview.demonstrate(action);
            for i in 1..=144 {
                preview.tick(Input::default(), STEP);
                if [32, 68, 97, 112, 135].contains(&i) {
                    snap(&preview, &format!("demo_{key}_{label}_{i}"), false);
                }
            }
        }
    }
    let mut elf = Game::new(g.obstacles.clone());
    elf.hero.role = Role::Elf;
    snap(&elf, "elf", false);
    for (name, special) in [("arrow", false), ("volley", true)] {
        elf.restart();
        elf.tick(
            Input {
                attack: !special,
                special,
                ..Input::default()
            },
            STEP,
        );
        for tick in 1..=120 {
            elf.tick(Input::default(), STEP);
            if tick == if special { 34 } else { 23 } {
                snap(&elf, &format!("{name}_draw"), false);
                let camera = (elf.yaw, elf.pitch, elf.distance);
                elf.distance = 3.2;
                elf.yaw = 1.36;
                elf.pitch = 0.08;
                snap(&elf, &format!("{name}_side"), true);
                (elf.yaw, elf.pitch, elf.distance) = camera;
            }
            if tick == if special { 70 } else { 39 } {
                snap(&elf, name, false);
                let camera = (elf.yaw, elf.pitch, elf.distance);
                elf.distance = 4.42;
                elf.yaw = -0.72;
                elf.pitch = 0.085;
                snap(&elf, &format!("{name}_view"), true);
                (elf.yaw, elf.pitch, elf.distance) = camera;
            }
            if tick == if special { 98 } else { 52 } {
                snap(&elf, &format!("{name}_hit"), false);
            }
        }
    }
    elf.mode = Mode::Pause;
    snap(&elf, "elf_pause", false);
    snap(&g, "language", false);
    snap(&g, "meadow", false);
    snap(&g, "help", false);
    g.mode = Mode::Sky;
    snap(&g, "settings", false);
    for (name, minute, weather) in [
        ("settings_night", 1334, Rain),
        ("settings_snow", 1063, Snow),
    ] {
        g.climate.weather = Some(weather);
        g.climate.set_minute(minute);
        for _ in 0..600 {
            g.tick(Input::default(), STEP);
        }
        snap(&g, name, false);
    }
    g.restart();
    g.climate.change_weather();
    g.climate.change_weather();
    g.climate.change_hour();
    g.climate.change_hour();
    for _ in 0..220 {
        g.tick(Input::default(), STEP);
    }
    snap(&g, "manual", false);
    g.climate.toggle_speed();
    snap(&g, "fast", false);
    g.restart();
    snap(&g, "field", true);
    for (idx, seconds) in [0., 0.128, 0.288, 0.5, 1., 2., 3., 5.]
        .into_iter()
        .enumerate()
    {
        g.climate.seconds = seconds;
        snap(&g, &format!("birds_{idx}"), true);
    }
    g.climate.seconds = 0.;
    g.pitch = 0.095;
    snap(&g, "original_angle", true);
    g.pitch = OPENING_PITCH;
    for (name, weather, hour) in [
        ("rain_hud", Rain, 15.75),
        ("moon_hud", Clear, 22.),
        ("snow_hud", Snow, 9.6),
    ] {
        g.climate = Climate::preset(weather, hour);
        snap(&g, name, false);
    }
    for (name, weather, hour) in [
        ("dawn", Clear, 6.12),
        ("midday", Clear, 12.25),
        ("sunset", Clear, 17.52),
        ("night", Clear, 22.),
        ("cloud", Cloudy, 11.2),
        ("rain", Rain, 13.4),
        ("mist", Mist, 8.),
        ("snow", Snow, 13.1),
        ("night_rain", Rain, 22.),
        ("snow_dusk", Snow, 17.65),
    ] {
        g.climate = Climate::preset(weather, hour);
        g.yaw = 0.;
        g.pitch = OPENING_PITCH;
        snap(&g, name, true);
        g.yaw = if name == "dawn" { -2.6 } else { 0.40 };
        g.pitch = -0.115;
        snap(&g, &format!("{name}_sky"), true);
    }
    g.restart();
    for (name, x, z, hour) in [
        ("sunbank", 0., 9., 16.64),
        ("sunleaf", 6.4, -7.9, 16.62),
        ("forest_light", 5.8, -6.8, 16.83),
        ("low_sun", 0., 9., 17.19),
        ("moonleaf", 6.2, -7.7, 22.6),
        ("rise", -1., 4., 7.18),
    ] {
        g.climate = Climate::preset(Clear, hour);
        let key = if hour > 20. {
            g.climate.moon()
        } else {
            g.climate.sun()
        };
        g.yaw = angle(key) - 0.18;
        g.pitch = -0.118;
        g.hero.p = at(x, z);
        snap(&g, name, true);
    }
    g.restart();
    for (name, hour) in [
        ("mist_front", 7.2),
        ("mist_evening", 17.3),
        ("mist_moon", 22.7),
    ] {
        g.climate = Climate::preset(Mist, hour);
        g.yaw = 0.18;
        g.pitch = -0.064;
        snap(&g, name, true);
        for _ in 0..840 {
            g.tick(Input::default(), STEP);
        }
        snap(&g, &format!("{name}_later"), true);
    }
    g.restart();
    g.yaw = -1.40;
    g.pitch = 0.015;
    snap(&g, "gate", true);
    g.yaw = 0.69;
    g.pitch = -0.12;
    snap(&g, "sky", true);
    for (name, x, z, yaw) in [
        ("north", 8.5, -22., 0.26),
        ("east", 23., -5., 1.31),
        ("south", -4., 24., 3.05),
        ("west", -23., 6., -1.43),
    ] {
        g.hero.p = at(x, z);
        g.yaw = yaw;
        g.pitch = 0.;
        snap(&g, name, true);
    }
    g.restart();
    g.yaw = std::f32::consts::PI - 0.38;
    g.distance = 3.3;
    g.pitch = 0.08;
    snap(&g, "knight", true);
    g.yaw = 2.5;
    g.pitch = 0.18;
    g.hero.p = at(9., -14.);
    snap(&g, "shade", true);
    g.yaw = 2.12;
    snap(&g, "branch", true);
    g.yaw = -1.03;
    g.distance = 5.75;
    g.pitch = 0.36;
    snap(&g, "canopy", true);
    g.restart();
    g.yaw = 2.85;
    g.hero.p = at(-19.3, -19.9);
    snap(&g, "wall", true);
    g.restart();
    g.yaw = -0.53;
    g.hero.p = at(-14., -12.);
    g.pitch = 0.03;
    snap(&g, "tower", true);
    g.climate = Climate::preset(Clear, 22.);
    snap(&g, "tower_night", true);
    g.hero.p = at(-22., -2.);
    g.yaw = -std::f32::consts::FRAC_PI_2;
    g.pitch = -0.06;
    snap(&g, "bridge_night", true);
    g.climate = Climate::preset(Clear, 10.);
    snap(&g, "bridge", true);
    g.restart();
    g.yaw = 1.17;
    g.pitch = 0.68;
    g.distance = 7.5;
    snap(&g, "high", true);
    g.restart();
    g.yaw = std::f32::consts::PI - 0.3;
    g.distance = 1.67;
    g.pitch = 0.03;
    snap(&g, "close", true);
    for (name, hour, weather) in [
        ("porcelain", 6.1, Clear),
        ("porcelain_rain", 14., Rain),
        ("porcelain_dusk", 17.5, Clear),
        ("porcelain_moon", 22., Clear),
        ("porcelain_snow", 12., Snow),
    ] {
        g.climate = Climate::preset(weather, hour);
        snap(&g, name, true);
    }
    g.climate = Climate::default();
    g.yaw = std::f32::consts::PI;
    g.distance = 1.08;
    g.pitch = 0.;
    snap(&g, "portrait", true);
    g.time = 2.425;
    snap(&g, "blink_early", true);
    g.time = 2.44;
    snap(&g, "blink_mid", true);
    g.time = 2.458;
    snap(&g, "blink_late", true);
    g.time = 2.49;
    snap(&g, "blink", true);
    g.restart();
    for (name, kind, x, z, zoom) in [
        ("imp", Kind::Goblin, -0.91, 7.86, 2.64),
        ("ogre", Kind::Ogre, -1.21, 6.7, 3.36),
        ("titan", Kind::Golem, -1.96, 4.3, 3.87),
    ] {
        g.restart();
        g.yaw = 0.08;
        g.distance = zoom;
        g.pitch = if kind == Kind::Goblin { 0.19 } else { -0.037 };
        g.enemies = vec![Enemy::new(kind, at(x, z), 3, 1)];
        g.enemies[0].yaw = std::f32::consts::PI - 0.28;
        snap(&g, name, true);
        g.climate = Climate::preset(Clear, 22.);
        snap(&g, &format!("{name}_night"), true);
        g.climate = Climate::preset(Rain, 13.);
        snap(&g, &format!("{name}_rain"), true);
        g.climate = Climate::default();
        g.enemies[0].wind = kind.windup() * 0.18;
        snap(&g, &format!("{name}_tell"), true);
        if kind == Kind::Golem {
            g.distance = 5.65;
            g.pitch = -0.08;
            g.enemies[0].throw = true;
            g.enemies[0].aim = g.hero.p;
            for (i, charge) in [0.03, 0.35, 0.65, 0.92, 0.999].into_iter().enumerate() {
                g.enemies[0].wind = kind.windup() * (1. - charge);
                snap(&g, &format!("cast{i}"), true);
            }
        }
        g.enemies[0].wind = 0.;
        g.enemies[0].throw = false;
        g.enemies[0].hp = 0.;
        for (i, t) in [0.07, 0.21, 0.36, 0.48].into_iter().enumerate() {
            g.enemies[0].dead = t;
            snap(&g, &format!("{name}_fade{i}"), true);
        }
    }
    g.restart();
    g.enemies = vec![Enemy::new(Kind::Ogre, at(0., 7.), 1, 1)];
    g.enemies[0].wind = 0.10;
    g.yaw = 0.64;
    for _ in 0..29 {
        g.tick(
            Input {
                guard: true,
                ..Input::default()
            },
            STEP,
        );
    }
    assert!(g.hero.counter > 0.);
    snap(&g, "parry", false);
    g.restart();
    for _ in 0..12 {
        g.tick(
            Input {
                guard: true,
                ..Input::default()
            },
            STEP,
        );
    }
    snap(&g, "guard", true);
    g.yaw += 2.49;
    g.distance = 3.42;
    snap(&g, "guard_face", true);
    g.yaw -= 2.49;
    g.distance = 5.15;
    for i in 0..16 {
        g.tick(
            Input {
                movement: Vec3::X,
                dash: i == 0,
                ..Input::default()
            },
            STEP,
        );
    }
    snap(&g, "dash", true);
    g.restart();
    // Optional motion strips sample a full running cycle in profile.
    if shots
        .iter()
        .any(|s| s.starts_with("step") || s.starts_with("track"))
    {
        g.yaw = std::f32::consts::FRAC_PI_2;
        g.pitch = 0.14;
        g.distance = 3.05;
        g.climate = Climate::preset(Clear, 10.15);
        for i in 0..120 {
            g.tick(
                Input {
                    movement: Vec3::NEG_Z,
                    ..Input::default()
                },
                STEP,
            );
            if i >= 60 && i % 5 == 0 {
                snap(&g, &format!("step{:02}", (i - 60) / 5), true);
            }
        }
        for (name, weather, hour) in [
            ("track_rain", Rain, 14.),
            ("track_snow", Snow, 10.),
            ("track_dusk", Clear, 17.52),
            ("track_night", Clear, 21.9),
            ("track_sun", Clear, 11.),
        ] {
            g.restart();
            g.yaw = -0.36;
            g.pitch = 0.71;
            g.distance = 4.18;
            g.climate = Climate::preset(weather, hour);
            g.hero.p = at(8., 15.);
            for i in 0..183 {
                g.tick(
                    Input {
                        movement: Vec3::NEG_Z,
                        ..Input::default()
                    },
                    STEP,
                );
                if i == 132 {
                    snap(&g, &format!("{name}_near"), true);
                }
            }
            snap(&g, name, true);
            g.yaw = 2.93;
            g.pitch = 0.61;
            g.distance = 5.12;
            snap(&g, &format!("{name}_front"), true);
        }
        g.restart();
    }
    g.yaw = 0.;
    g.distance = 5.15;
    g.pitch = 0.095;
    for i in 0..452 {
        let input = Input {
            movement: if i < 119 {
                vec3(0., 0., -1.)
            } else {
                Vec3::ZERO
            },
            attack: i >= 78,
            special: false,
            ..Input::default()
        };
        g.tick(input, STEP);
        if shots.iter().any(|s| s.starts_with("cut"))
            && (78..=302).contains(&i)
            && (i - 78) % 5 == 0
        {
            snap(&g, &format!("cut{:02}", (i - 78) / 5), true);
        }
        if i == 99 {
            let climate = g.climate;
            g.climate = Climate::preset(Clear, 22.);
            snap(&g, "slash_night", true);
            g.climate = Climate::preset(Snow, 14.);
            snap(&g, "slash_snow", true);
            g.climate = climate;
        }
        match i {
            52 => snap(&g, "running", true),
            105 => snap(&g, "opening", false),
            99 => snap(&g, "slash", true),
            162 => snap(&g, "lift", true),
            269 => snap(&g, "spin", true),
            215 => {
                snap(&g, "air", false);
                let current = g.climate;
                g.climate = Climate::preset(Snow, 12.);
                snap(&g, "air_snow", false);
                g.climate = Climate::preset(Clear, 22.);
                snap(&g, "air_night", false);
                g.climate = current;
            }
            397 => snap(&g, "combo", false),
            _ => {}
        }
    }
    g.mode = Mode::Pause;
    snap(&g, "pause", false);
    g.restart();
    let mut first_reward = false;
    let mut first_rock = false;
    let mut storm = false;
    let mut boss = false;
    let mut blast = false;
    let mut landing = false;
    let mut charge = false;
    for _ in 0..(150 * 120) {
        if g.mode == Mode::Reward {
            if !first_reward {
                snap(&g, "reward", false);
                first_reward = true
            }
            g.reward(0);
        }
        let input = replay::follow(&mut g);
        g.tick(input, STEP);
        g.cues.clear();
        if !blast
            && g.fx
                .iter()
                .any(|e| e.kind == FxKind::Blast && e.size > 5. && e.time > 0.12)
        {
            blast = true;
            snap(&g, "burst", true);
            snap(&g, "burst_hud", false);
            let (climate, pitch, yaw, zoom) = (g.climate, g.pitch, g.yaw, g.distance);
            g.pitch = 0.74;
            g.yaw -= 0.42;
            g.distance = 8.5;
            snap(&g, "vortex", true);
            g.climate = Climate::preset(Clear, 22.);
            snap(&g, "vortex_night", true);
            g.climate = Climate::preset(Snow, 10.);
            snap(&g, "vortex_snow", true);
            (g.climate, g.pitch, g.yaw, g.distance) = (climate, pitch, yaw, zoom);
        }
        if !landing && g.fx.iter().any(|e| e.kind == FxKind::Dust && e.time > 0.22) {
            landing = true;
            snap(&g, "dust", false);
            let (climate, pitch, yaw, zoom) = (g.climate, g.pitch, g.yaw, g.distance);
            let p = g.fx.iter().find(|e| e.kind == FxKind::Dust).unwrap().p;
            g.yaw = angle(p - g.hero.p) - 0.16;
            g.pitch = 0.42;
            g.distance = 7.82;
            snap(&g, "crater", true);
            g.climate = Climate::preset(Snow, 11.);
            snap(&g, "crater_snow", true);
            (g.climate, g.pitch, g.yaw, g.distance) = (climate, pitch, yaw, zoom);
        }
        if !charge
            && g.enemies
                .iter()
                .any(|e| e.throw && e.wind > 0.1 && e.wind < 0.2)
        {
            charge = true;
            snap(&g, "charge", false);
        }
        if !first_rock && g.rocks.iter().any(|r| r.age > 0.74) {
            first_rock = true;
            snap(&g, "impact", false)
        }
        if !boss
            && g.enemies.iter().any(|e| {
                e.kind == Kind::Golem
                    && e.alive()
                    && planar(e.p - g.hero.p).length() < 8.
                    && forward(g.yaw).dot(planar(e.p - g.hero.p).normalize_or_zero()) > 0.95
            })
        {
            boss = true;
            snap(&g, "golem", false);
            let climate = g.climate;
            g.climate = Climate::preset(Rain, 22.);
            snap(&g, "golem_rain", false);
            g.climate = climate;
        }
        if !storm
            && g.wave == 2
            && g.hero.stage == 4
            && g.hero.swing > 0.
            && g.hero.progress() > 0.56
        {
            storm = true;
            snap(&g, "gale", false)
        }
        if matches!(g.mode, Mode::Defeat | Mode::Victory) {
            eprintln!(
                "Battle {:?} time {:.2} kills {} best {} hp {}",
                g.mode, g.elapsed, g.kills, g.best, g.hero.hp
            );
            snap(&g, "result", false);
            break;
        }
    }
}
