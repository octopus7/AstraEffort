//! Repeatable playthrough on the real island, using the live Session controls.
//! Runs against a disposable world, never the player's save. Only the starting
//! marks, the dam and the lighthouse test fixtures are arranged programmatically.
use std::path::Path;
mod check;
use crate::{
    block::Block,
    game::Game,
    gpu::Gpu,
    hud::{Hud, Mode},
    render::{Camera, Renderer},
    session::{SEED, Session},
};
use anyhow::{Result, ensure};
use glam::{IVec3, Vec3};
use winit::{event::MouseButton, keyboard::KeyCode};

type Shot<'a> = dyn FnMut(&str, &mut Session, Camera) -> Result<()> + 'a;

pub fn run(dir: &Path) -> Result<()> {
    std::fs::create_dir_all(dir)?;
    let gpu = pollster::block_on(Gpu::open(None))?;
    let mut renderer = Renderer::new(&gpu, 1440, 810);
    let mut hud = Hud::new();
    let mut writer = |name: &str, s: &mut Session, camera: Camera| -> Result<()> {
        hud.set_korean(s.korean);
        hud.set_studio(s.studio);
        if s.mode == Mode::Chart {
            let g = &s.game;
            hud.prepare_chart(&g.world, g.feet, g.yaw, g.discoveries);
        }
        renderer.ui(&gpu, hud.draw(&s.state()), s.mode.layout_id());
        let mut enc = gpu.encoder();
        renderer.render(&gpu, &mut s.game.world, camera, &s.effects, &mut enc);
        gpu.queue.submit([enc.finish()]);
        gpu.capture(&renderer.output().texture, &dir.join(format!("{name}.png")))
    };
    exercise(dir, &mut writer)?;
    check::verify(dir)
}

fn tap(s: &mut Session, key: KeyCode) {
    s.key(key, true, false);
    s.key(key, false, false);
}

fn tick(s: &mut Session, count: usize) {
    for _ in 0..count {
        s.tick(1. / 60.);
        s.game.events.clear();
    }
}
fn click(s: &mut Session, button: MouseButton) {
    // A press shorter than a display frame must still perform exactly one action.
    s.button(button, true);
    s.button(button, false);
    tick(s, 1);
    tick(s, 1);
}

fn aim(s: &mut Session, mark: Vec3) {
    let d = (mark - s.game.eye()).normalize();
    s.game.yaw = d.x.atan2(-d.z);
    s.game.pitch = d.y.asin();
}

fn exercise(dir: &Path, shot: &mut Shot) -> Result<()> {
    use KeyCode::*;
    let filename = format!(
        "playback-{}-{}.rct",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)?
            .as_nanos()
    );
    let mut s = Session::from_game(Game::new(SEED), dir.join(filename));
    tap(&mut s, KeyP);
    let before = s.game.feet;
    s.key(KeyW, true, false);
    tick(&mut s, 12);
    s.key(KeyW, false, false);
    ensure!(s.game.feet.z < before.z - 0.3);
    tap(&mut s, Space);
    tick(&mut s, 10);
    ensure!(s.game.feet.y > before.y + 0.5);
    tap(&mut s, Escape);
    let still = s.game.feet;
    tick(&mut s, 30);
    ensure!(s.game.feet == still && s.mode == Mode::Pause);
    tap(&mut s, KeyH);
    ensure!(s.mode == Mode::Help);
    tap(&mut s, Escape);
    ensure!(s.mode == Mode::Pause);
    tap(&mut s, Escape);
    tap(&mut s, KeyR);
    ensure!(s.game.feet == before && s.active());
    tap(&mut s, KeyE);
    tap(&mut s, Digit2);
    s.cursor = Some([339., 153.]);
    click(&mut s, MouseButton::Left);
    ensure!(
        s.active() && s.game.selected == 1 && s.game.selected_block() == Block::Sand,
        "palette click did not assign the second slot"
    );
    tap(&mut s, KeyL);
    ensure!(!s.korean);
    tap(&mut s, KeyL);
    ensure!(s.korean);
    tap(&mut s, KeyG);
    ensure!(s.mode == Mode::Studio);
    tap(&mut s, ArrowDown);
    tap(&mut s, ArrowLeft);
    ensure!(s.studio.wind == 0.95);
    s.pointer([498., 134.]);
    s.button(MouseButton::Left, true);
    s.pointer([666., 161.]);
    s.button(MouseButton::Left, false);
    s.pointer([498., 159.]);
    ensure!(s.studio.wind == 1.75 && s.studio.clarity == 1.);
    s.scroll(1);
    ensure!(s.studio.wind == 1.8);
    tick(&mut s, 30);
    let cam = s.camera();
    shot("00-studio", &mut s, cam)?;
    tap(&mut s, KeyR);
    s.pointer([662., 37.]);
    click(&mut s, MouseButton::Left);
    ensure!(s.active() && s.studio == Default::default());

    // Stand on the actual jetty. Place, undo, redo, save, mine and reload.
    s.game.feet = Vec3::new(-8.5, 34., 30.5);
    s.game.time = 0.832;
    tick(&mut s, 12);
    let cell = IVec3::new(-9, 34, 27);
    let base = cell.as_vec3() + Vec3::new(0.5, 0., 0.5);
    aim(&mut s, base);
    let on_deck = s.game.target().map(|h| h.pos);
    ensure!(
        on_deck == Some(cell - IVec3::Y),
        "unexpected dock cell {on_deck:?}"
    );
    tap(&mut s, Digit1);
    let cam = s.camera();
    shot("01-deck", &mut s, cam)?;
    tap(&mut s, Digit8);
    click(&mut s, MouseButton::Right);
    ensure!(s.game.world.get(cell) == Block::Lantern);
    let cam = s.camera();
    shot("02-lamp", &mut s, cam)?;
    s.key(ControlLeft, true, false);
    tap(&mut s, KeyZ);
    ensure!(s.game.world.get(cell) == Block::Air);
    tap(&mut s, KeyY);
    s.key(ControlLeft, false, false);
    ensure!(s.game.world.get(cell) == Block::Lantern);
    ensure!(s.game.discoveries & 1 == 1);
    tap(&mut s, F5);
    ensure!(s.save_path.is_file());
    click(&mut s, MouseButton::Left);
    ensure!(s.game.world.get(cell) == Block::Air);
    tick(&mut s, 7);
    let cam = s.camera();
    shot("02-fragments", &mut s, cam)?;
    tap(&mut s, F9);
    ensure!(s.game.world.get(cell) == Block::Lantern && s.game.discoveries & 1 == 1);
    std::fs::remove_file(&s.save_path)?;
    tap(&mut s, KeyM);
    let cam = s.camera();
    shot("03-visit", &mut s, cam)?;
    tap(&mut s, KeyM);
    click(&mut s, MouseButton::Left);
    ensure!(s.game.world.get(cell) == Block::Air);

    // One click places a spring. The same source drains after being mined.
    tap(&mut s, KeyF);
    tap(&mut s, Digit9);
    s.game.time = 0.54;
    aim(&mut s, base);
    click(&mut s, MouseButton::Right);
    ensure!(s.game.world.get(cell) == Block::Water);
    s.menu(Mode::Play);
    let cam = s.camera();
    shot("04-spring", &mut s, cam)?;
    tick(&mut s, 40);
    let adjacent = cell + IVec3::Z;
    ensure!(s.game.world.get(adjacent).is_water());
    let motion = s.game.flow(adjacent.as_vec3() + Vec3::new(0.5, 0.08, 0.5));
    ensure!(motion.length_squared() > 0.01, "no lateral current");
    let cam = s.camera();
    shot("05-flow", &mut s, cam)?;
    aim(&mut s, base + Vec3::Y * 0.82);
    click(&mut s, MouseButton::Left);
    ensure!(s.game.world.get(cell) != Block::Water);
    tick(&mut s, 180);
    ensure!(
        !s.game.world.get(adjacent).is_water(),
        "the deck did not drain"
    );
    aim(&mut s, base);
    let cam = s.camera();
    shot("06-drained", &mut s, cam)?;

    // At Splitwater Falls: edit only the lip, then let the water solver work.
    let mut s = Session::from_game(Game::new(SEED), s.save_path);
    s.frozen = true;
    s.hidden = true;
    s.game.time = 0.50;
    let p = IVec3::new(-37, 48, 7);
    let probe = IVec3::new(-37, 36, 10);
    let view = |s: &Session| Camera {
        eye: Vec3::new(-21., 36., 18.),
        forward: Vec3::new(-16., 3., -11.).normalize(),
        ..s.camera()
    };
    for (label, add) in [("07-dam", true), ("08-released", false)] {
        for x in -1..=1 {
            ensure!(s.game.set_block(
                p + IVec3::X * x,
                if add { Block::Slate } else { Block::Air }
            ));
        }
        let mut steps = 0;
        while s.game.fluid_stats().1 > 0 && steps < 600 {
            tick(&mut s, 1);
            steps += 1;
        }
        ensure!(
            s.game.fluid_stats().1 == 0 && s.game.world.get(probe).is_water() != add,
            "unexpected settled state at {label}, {:?}",
            s.game.world.get(probe)
        );
        println!("{label} settled in {steps} simulation frames");
        let cam = view(&s);
        shot(label, &mut s, cam)?;
    }
    // Fall into open water. Retain the actual input-driven contact location
    // and use a stationary side camera to see what happens behind the player.
    let mut s = Session::from_game(Game::new(SEED), s.save_path);
    s.frozen = true;
    s.hidden = true;
    s.game.feet = Vec3::new(4.5, 35.5, 33.5);
    s.game.time = 0.62;
    s.studio.wind = 0.23;
    let view = |s: &Session| Camera {
        eye: Vec3::new(2.5, 34.5, 36.5),
        forward: Vec3::new(2., -2.6, -3.).normalize(),
        underwater: false,
        ..s.camera()
    };
    let cam = view(&s);
    shot("09-before", &mut s, cam)?;
    for _ in 0..65 {
        tick(&mut s, 1);
        if s.effects.waves()[0][3] >= 0. {
            break;
        }
    }
    let wave = s.effects.waves()[0];
    ensure!(
        wave[3] >= 0. && (wave[1] - 31.9).abs() < 0.15,
        "player missed the sea {wave:?}"
    );
    for (advance, label) in [(9, "10-splash"), (24, "11-rings"), (75, "12-calm")] {
        tick(&mut s, advance);
        let cam = view(&s);
        shot(label, &mut s, cam)?;
        if label == "11-rings" {
            let mut night = cam;
            night.studio.time = 0.855;
            shot("29-night-rings", &mut s, night)?;
            let waves = std::mem::take(&mut s.effects);
            shot("28-still-night", &mut s, night)?;
            s.effects = waves;
        }
    }
    ensure!(s.effects.waves()[0][3] < 0.);
    let mut night = view(&s);
    night.studio.time = 0.855;
    shot("30-night-calm", &mut s, night)?;
    s.game.respawn();
    s.game.time = 0.83;
    s.studio.wind = 1.;
    s.seconds = 8.;
    let heart = IVec3::new(22, 57, -3);
    ensure!(s.game.world.get(heart) == Block::Lantern);
    let cam = s.camera();
    shot("13-gold", &mut s, cam)?;
    ensure!(s.game.set_block(heart, Block::Air));
    shot("14-off", &mut s, cam)?;
    ensure!(s.game.set_block(heart, Block::Crystal));
    shot("15-blue", &mut s, cam)?;
    for z in -4..=0 {
        for y in 55..=58 {
            s.game.set_block(IVec3::new(18, y, z), Block::Slate);
        }
    }
    shot("16-blocked", &mut s, cam)?;
    // The same first-person view with different materials selected.
    s.game.respawn();
    s.game.time = 0.89;
    s.game.pitch = -0.72;
    let cam = s.camera();
    shot("17-unlit", &mut s, cam)?;
    tap(&mut s, Digit8);
    let cam = s.camera();
    shot("18-carried-lamp", &mut s, cam)?;
    s.game.assign(Block::Crystal);
    let cam = s.camera();
    shot("19-carried-crystal", &mut s, cam)?;
    tap(&mut s, Digit1);
    let mut cam = crate::capture::preset("shallows", &s.game)?;
    cam.studio.time = 0.60;
    cam.studio.wind = 0.21;
    shot("20-sun", &mut s, cam)?;
    cam.studio.rain = 1.;
    shot("21-rain", &mut s, cam)?;
    cam.seconds += 0.42;
    shot("22-rain-later", &mut s, cam)?;
    // Cross the mesh at a fixed point by changing only the phase of the swell.
    let mut cam = crate::capture::preset("waterline", &s.game)?;
    cam.studio.time = 0.52;
    let mut found = [false; 2];
    for frame in 0..600 {
        cam.seconds = frame as f32 / 60.;
        cam.underwater =
            crate::game::eye_underwater(&s.game.world, cam.eye, cam.seconds, cam.studio.wind);
        let i = cam.underwater as usize;
        if !found[i] {
            shot(["23-above", "24-below"][i], &mut s, cam)?;
            println!(
                "Waterline at t={:.3}, underwater={}",
                cam.seconds, cam.underwater
            );
            found[i] = true;
        }
        if found == [true, true] {
            break;
        }
    }
    ensure!(found == [true, true]);

    // Swim up in the lagoon with Space held. Compare three stages with the
    // same camera and simulation time to isolate the short-lived lens beads.
    let mut s = Session::from_game(Game::new(SEED), s.save_path);
    s.hidden = true;
    s.frozen = true;
    s.game.time = 0.62;
    s.studio.wind = 0.23;
    s.game.feet = Vec3::new(4.5, 28., 33.5);
    s.game.yaw = 0.14;
    s.game.pitch = 0.16;
    tick(&mut s, 30);
    s.key(Space, true, false);
    tick(&mut s, 34);
    ensure!(s.camera().underwater && s.effects.lens_water() == 0.);
    tick(&mut s, 1);
    ensure!(!s.camera().underwater && s.effects.lens_water() == 1.);
    tick(&mut s, 6);
    let cam = s.camera();
    shot("25-surfaced", &mut s, cam)?;
    tick(&mut s, 51);
    ensure!((s.effects.lens_water() - 0.5).abs() < 0.001);
    shot("26-drying", &mut s, cam)?;
    tick(&mut s, 57);
    ensure!(s.effects.lens_water() == 0.);
    shot("27-dry", &mut s, cam)?;
    s.key(Space, false, false);

    // Watch a player-placed spring from the seaward side of the jetty. Keep
    // the same close camera and wave phase for the lamp and drainage probes.
    let mut s = Session::from_game(Game::new(SEED), s.save_path);
    s.hidden = true;
    s.frozen = true;
    s.game.time = 0.94;
    s.game.feet = Vec3::new(-8.5, 34., 30.5);
    tap(&mut s, KeyF);
    tap(&mut s, Digit9);
    aim(&mut s, base);
    click(&mut s, MouseButton::Right);
    tick(&mut s, 180);
    let curtain = cell - IVec3::X * 2 - IVec3::Y;
    ensure!(s.game.world.get(cell) == Block::Water);
    ensure!(
        s.game.world.get(curtain) == Block::Falling,
        "no jetty sheet"
    );
    let mut side = crate::capture::preset("jetty", &s.game)?;
    let center = base + Vec3::Y * 0.5;
    side.forward = (center - side.eye).normalize();
    shot("31-sheet", &mut s, side)?;
    // At 426 s the scrolling cascade crosses lattice rows 3284 and
    // 3286. A floating-point corner mismatch once produced two seams.
    let storm = crate::capture::weather_camera(&s.game, "jetty", 420)?;
    shot("36-sheet-storm", &mut s, storm)?;
    // Within the carried lantern's seven-block radius.
    side.eye = Vec3::new(-15.25, 34.95, 24.5);
    side.forward = (center - side.eye).normalize();
    ensure!(s.game.world.get(side.eye.floor().as_ivec3()) == Block::Air);
    shot("32-sheet-close", &mut s, side)?;
    let mut later = side;
    later.seconds += 0.45;
    shot("33-sheet-later", &mut s, later)?;
    tap(&mut s, Digit8);
    let lit = Camera {
        held: s.game.selected_block(),
        ..side
    };
    ensure!(lit.held == Block::Lantern);
    shot("34-sheet-lamp", &mut s, lit)?;
    tap(&mut s, Digit9);
    aim(&mut s, base + Vec3::Y * 0.82);
    click(&mut s, MouseButton::Left);
    tick(&mut s, 180);
    ensure!(
        s.game.world.get(cell) == Block::Air && s.game.world.get(curtain) == Block::Air,
        "jetty sheet did not drain"
    );
    shot("35-sheet-drained", &mut s, side)?;
    println!(
        "PASS input, collisions, menus, studio, assignment, undo/redo, save, reload, source, drainage, dam, splash, surfacing"
    );
    Ok(())
}

#[test]
fn controls_and_reservoir() {
    let dir = std::env::current_exe().unwrap();
    exercise(dir.parent().unwrap(), &mut |_, _, _| Ok(())).unwrap();
}
