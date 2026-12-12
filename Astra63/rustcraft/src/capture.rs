//! Reproducible screenshots of the same rendering path used by the Windows game.
use crate::{
    game::Game,
    gpu::Gpu,
    render::{Camera, Renderer},
};
use anyhow::Result;
use glam::Vec3;
use std::path::{Path, PathBuf};
use std::time::Instant;

pub fn run() -> Result<()> {
    let start = Instant::now();
    let args: Vec<_> = std::env::args().skip(1).collect();
    let arg = |key: &str| args.windows(2).find(|a| a[0] == key).map(|a| a[1].as_str());
    let dir = PathBuf::from(arg("--capture").unwrap_or("scratch"));
    let weather = args.iter().any(|key| key == "--weather-tour");
    let w = arg("--width")
        .unwrap_or(if weather { "1920" } else { "1440" })
        .parse()?;
    let h = arg("--height")
        .unwrap_or(if weather { "1080" } else { "810" })
        .parse()?;
    if weather {
        anyhow::ensure!(
            arg("--weather-tour")
                .is_some_and(|s| s.parse::<u32>().is_ok_and(|n| (1..=7200).contains(&n))),
            "--weather-tour expects 1–7200 seconds"
        );
        anyhow::ensure!(
            arg("--profile").is_none() && arg("--tour").is_none(),
            "use --weather-tour separately from --profile or --tour"
        );
        anyhow::ensure!(
            (w, h) == (weather_route::WIDTH, weather_route::HEIGHT),
            "--weather-tour outputs 1920x1080"
        );
    }
    anyhow::ensure!(
        (64..=7680).contains(&w) && (64..=4320).contains(&h),
        "invalid capture dimensions"
    );
    let mut game = Game::new(crate::session::SEED);
    let gpu = if arg("--profile").is_some() {
        pollster::block_on(Gpu::timed())?
    } else {
        pollster::block_on(Gpu::open(None))?
    };
    let scale = arg("--scale").unwrap_or("100").parse()?;
    anyhow::ensure!(
        matches!(scale, 50 | 75 | 100),
        "expected --scale 50, 75 or 100"
    );
    let mut renderer = Renderer::new_scaled(&gpu, w, h, scale);
    let mut hud = crate::hud::Hud::new();
    hud.set_korean(!args.iter().any(|key| key == "--english"));
    let views = arg("--views").unwrap_or("overlook,harbor,night");
    println!("Startup {:.3}s", start.elapsed().as_secs_f32());
    if let Some(samples) = arg("--profile") {
        return crate::render::profile::run(&dir, &gpu, &mut renderer, &mut game, samples.parse()?);
    }
    if let Some(length) = arg("--tour").or_else(|| arg("--weather-tour")) {
        return tour::run(
            &dir,
            &gpu,
            &mut renderer,
            &mut game,
            length.parse()?,
            arg("--fps").unwrap_or("24").parse()?,
            weather.then_some(scale),
        );
    }
    for view in views.split(',') {
        let mode = match view {
            "play" => crate::hud::Mode::Play,
            "pause" => crate::hud::Mode::Pause,
            "help" => crate::hud::Mode::Help,
            "chart" => crate::hud::Mode::Chart,
            "studio" => crate::hud::Mode::Studio,
            "palette" => crate::hud::Mode::Palette,
            _ => crate::hud::Mode::Hidden,
        };
        let mut cam = preset(
            if mode == crate::hud::Mode::Hidden {
                view
            } else {
                "start"
            },
            &game,
        )?;
        if let Some(v) = arg("--time") {
            cam.studio.time = v.parse()?;
        }
        if let Some(v) = arg("--seconds") {
            cam.seconds = v.parse()?;
        }
        cam.held = match arg("--held") {
            Some("lantern") => crate::block::Block::Lantern,
            Some("crystal") => crate::block::Block::Crystal,
            None => crate::block::Block::Air,
            Some(_) => anyhow::bail!("--held expects lantern or crystal"),
        };
        if mode == crate::hud::Mode::Chart {
            hud.prepare_chart(&game.world, game.feet, game.yaw, game.discoveries);
        }
        for (name, value, lo, hi) in [
            ("--wind", &mut cam.studio.wind, 0., 2.),
            ("--clarity", &mut cam.studio.clarity, 0.5, 2.),
            ("--clouds", &mut cam.studio.clouds, 0., 2.),
            ("--mist", &mut cam.studio.mist, 0., 2.),
            ("--exposure", &mut cam.studio.exposure, 0.5, 1.65),
            ("--fov", &mut cam.studio.fov, 40., 90.),
            ("--rain", &mut cam.studio.rain, 0., 1.),
        ] {
            if let Some(option) = arg(name) {
                *value = option.parse()?;
                anyhow::ensure!(
                    (lo..=hi).contains(value),
                    "{name} must be between {lo} and {hi}"
                );
            }
        }
        anyhow::ensure!(
            cam.seconds.is_finite() && (0.0..=1.0).contains(&cam.studio.time),
            "invalid capture time"
        );
        cam.underwater =
            crate::game::eye_underwater(&game.world, cam.eye, cam.seconds, cam.studio.wind);
        hud.set_studio(cam.studio);
        let state = crate::hud::HudState {
            hotbar: &game.slots,
            selected: game.selected,
            clock: cam.studio.time * 24.,
            mode,
            flying: game.flying,
            palette: crate::block::Block::PALETTE,
            cursor: None,
            focus: None,
            notice: "",
        };
        renderer.ui(&gpu, hud.draw(&state), state.mode.layout_id());
        snap(
            &gpu,
            &mut renderer,
            &mut game,
            cam,
            &dir.join(format!("{view}.png")),
        )?;
    }
    Ok(())
}

fn snap(
    gpu: &Gpu,
    renderer: &mut Renderer,
    game: &mut Game,
    cam: Camera,
    path: &Path,
) -> Result<()> {
    let start = Instant::now();
    let mut encoder = gpu.encoder();
    renderer.render(gpu, &mut game.world, cam, &Default::default(), &mut encoder);
    gpu.queue.submit([encoder.finish()]);
    gpu.capture(&renderer.output().texture, path)?;
    println!(
        "eye={:.2} dir={:.3} vfov={} clock={} t={} ({:.1}ms incl. PNG)",
        cam.eye,
        cam.forward,
        cam.studio.fov,
        cam.studio.time,
        cam.seconds,
        start.elapsed().as_secs_f64() * 1000.
    );
    Ok(())
}

pub(crate) fn preset(name: &str, game: &Game) -> Result<Camera> {
    let mut cam = Camera {
        eye: game.eye(),
        forward: game.forward(),
        studio: crate::studio::Studio {
            time: game.time,
            ..Default::default()
        },
        seconds: 8.,
        underwater: false,
        selection: None,
        held: crate::block::Block::Air,
    };
    let (eye, look) = match name {
        "overlook" => {
            cam.eye = Vec3::new(0.5, 41.62, 56.5);
            cam.forward = Vec3::new(0., -0.15_f32.sin(), -0.15_f32.cos());
            return Ok(cam);
        }
        "start" => {
            return Ok(cam);
        }
        "noon" => {
            cam.studio.time = 0.50;
            return Ok(cam);
        }
        "night" => {
            cam.studio.time = 0.89;
            return Ok(cam);
        }
        "harbor" => ([-19., 35.3, 25.], [6., 34., 4.]),
        "jetty" => ([-21.5, 36.1, 21.5], [5., 39.7, 3.]),
        "cove" => ([8.5, 33.85, 39.5], [3., 39.3, -2.]),
        "shore" => ([1., 33.25, 28.], [13., 32.8, -1.]),
        "falls" => ([-21., 36., 18.], [-37., 39., 7.]),
        "impact" => ([-33.4, 33.45, 14.5], [-37., 32.45, 10.]),
        "tower" => ([26., 42., 24.], [22., 46., -3.]),
        "arch" => ([-12., 34., 18.], [-22., 34., 0.]),
        "aerial" => ([0., 104., 103.], [0., 23., 7.]),
        "grotto" => ([14.5, 18.25, 80.5], [22., 16.8, 83.]),
        "dial" => ([40.5, 37.6, 103.5], [40.5, 41., 117.]),
        "mill" => ([48., 42.5, 104.], [70., 48., 95.]),
        "bell" => ([71.5, 63.5, -60.], [89., 67.4, -68.]),
        "lagoon" => ([4.5, 29.1, 33.5], [7.5, 28.5, 26.]),
        "motes" => ([4.5, 28.5, 33.5], [6.5, 26.1, 29.5]),
        "reef" => ([-4.5, 29.3, 22.], [-2., 27.7, 14.]),
        "surface" => ([4.5, 29.1, 33.5], [5., 33.5, 30.9]),
        "waterline" => ([4.5, 31.90, 33.5], [4.45, 32.2, 18.5]),
        "beacon" => ([4., 33.6, 23.], [22., 45., -3.]),
        "bay" => ([2., 32.65, 43.], [3., 34., -7.]),
        "shallows" => ([8., 35., 38.], [10., 30., 32.]),
        "dive" => {
            cam.underwater = true;
            ([-13., 29.6, 13.], [-20., 30.8, 0.])
        }
        _ => anyhow::bail!("Unknown camera {name}"),
    };
    cam.eye = Vec3::from_array(eye);
    let eye_block = game.world.get(cam.eye.floor().as_ivec3());
    anyhow::ensure!(
        !eye_block.is_solid(),
        "camera {name} is inside {eye_block:?}"
    );
    cam.underwater = eye_block.is_water() || eye_block == crate::block::Block::Kelp;
    cam.forward = (Vec3::from_array(look) - cam.eye).normalize();
    Ok(cam)
}

mod tour;
mod weather_route;

/// Reproduce a shot from a weather tour without waiting for its wall clock.
pub(crate) fn weather_camera(game: &Game, name: &str, start: u32) -> Result<Camera> {
    let mut cam = preset(name, game)?;
    cam.seconds = weather_route::shot_time(name, start, start + tour::PERIOD) as f32;
    weather_route::animate(game, &mut cam, name, start)?;
    cam.underwater =
        crate::game::eye_underwater(&game.world, cam.eye, cam.seconds, cam.studio.wind);
    Ok(cam)
}
