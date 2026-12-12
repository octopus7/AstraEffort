//! Deterministic first-person takes. The island, edits and discovery record
//! persist across cuts. Both the sound and picture passes replay these inputs.
use crate::{
    block::Block,
    game::{Event, Game},
    hud::Mode,
    session::{SEED, Session},
};
use anyhow::{Result, bail, ensure};
use glam::{IVec3, Vec3};
use std::f32::consts::{PI, TAU};
use winit::{event::MouseButton, keyboard::KeyCode};

pub(super) const SCENES: &[(&str, u32)] = &[
    ("studio", 8),
    ("crystal", 8),
    ("spring", 7),
    ("bridge", 8),
    ("lagoon", 8),
    ("chart", 3),
];

pub(super) fn initial() -> Session {
    Session::from_game(Game::new(SEED), Default::default())
}

fn tap(s: &mut Session, key: KeyCode) {
    s.key(key, true, false);
    s.key(key, false, false);
}

fn click(s: &mut Session, button: MouseButton) {
    s.button(button, true);
    s.button(button, false);
}

// Each pair of stops describes a mouse turn in yaw and pitch. Derive angles
// for close edits from the center of the face under the crosshair.
fn pan(s: &mut Session, i: u32, stops: &[(u32, [f32; 2])]) {
    for pair in stops.windows(2) {
        let ((start, a), (end, b)) = (pair[0], pair[1]);
        if (start..=end).contains(&i) {
            let u = (i - start) as f32 / (end - start) as f32;
            let f = u * u * (3. - 2. * u);
            let yaw = a[0] + (b[0] - a[0]) * f;
            let pitch = a[1] + (b[1] - a[1]) * f;
            let dx = (yaw - s.game.yaw + PI).rem_euclid(TAU) - PI;
            let dy = s.game.pitch - pitch;
            s.look(f64::from(dx / 0.00235), f64::from(dy / 0.00235));
            return;
        }
    }
}

fn aim(eye: Vec3, point: [f32; 3]) -> [f32; 2] {
    let d = (Vec3::from_array(point) - eye).normalize();
    [d.x.atan2(-d.z), d.y.asin()]
}

pub(super) fn frame(s: &mut Session, scene: &str, i: u32) -> Result<()> {
    use KeyCode::*;
    s.game.events.clear();
    // The only moves between takes. All three cuts start on existing deck
    // timbers. From the last post onward the player walks, jumps and swims.
    match (scene, i) {
        ("crystal", 0) => s.game.feet = Vec3::new(-8.5, 34., 30.5),
        ("spring", 0) => s.game.feet = Vec3::new(-10.5, 35., 28.5),
        ("bridge", 0) => s.game.feet = Vec3::new(-3.5, 35., 21.5),
        _ => {}
    }
    let eye = s.game.eye();
    let mut edit = None;
    match scene {
        "studio" => {
            // Frame the falls and tower together left of the Studio panel.
            pan(
                s,
                i,
                &[
                    (0, [0., -0.075]),
                    (45, [0.12, -0.085]),
                    (400, [0.12, -0.085]),
                    (476, [0.08, -0.13]),
                ],
            );
            match i {
                46 | 397 => tap(s, KeyG),
                76 => tap(s, Digit1),
                150 => tap(s, Digit2),
                220 => tap(s, Digit3),
                316 => tap(s, Digit4),
                _ => {}
            }
        }
        "crystal" => {
            let deck = aim(eye, [-8.5, 34., 27.5]);
            let light = aim(eye, [-8.5, 34.5, 27.5]);
            pan(
                s,
                i,
                &[
                    (0, [0.32, -0.11]),
                    (68, deck),
                    (245, deck),
                    (281, light),
                    (407, light),
                    (479, [0.46, -0.15]),
                ],
            );
            match i {
                70 => tap(s, KeyE),
                92 | 111 | 130 => tap(s, ArrowDown),
                178 => tap(s, Enter),
                236 | 372 => edit = Some((IVec3::new(-9, 34, 27), Block::Crystal, i == 236)),
                // Put the carried light away to isolate the placed light.
                284 => tap(s, Digit4),
                _ => {}
            }
        }
        "spring" => {
            let deck = aim(eye, [-8.5, 34., 26.5]);
            let source = aim(eye, [-8.5, 34.8, 26.5]);
            pan(
                s,
                i,
                &[
                    (0, [0.76, -0.23]),
                    (58, [0.76, -0.23]),
                    (100, deck),
                    (123, deck),
                    (161, source),
                    (275, source),
                    (407, [0.73, -0.31]),
                ],
            );
            match i {
                0 | 58 => tap(s, KeyG),
                22 => tap(s, Digit1),
                75 => tap(s, Digit9),
                108 | 221 => edit = Some((IVec3::new(-9, 34, 26), Block::Water, i == 108)),
                _ => {}
            }
        }
        "bridge" => {
            // Reach the exposed west face of the bow first. The other
            // planks attach to the south face of the last one laid.
            let bow = aim(eye, [-3., 33.6, 17.5]);
            let face = |z| aim(eye, [-3.5, 33.55, z]);
            pan(
                s,
                i,
                &[
                    (0, [0.45, -0.12]),
                    (67, bow),
                    (94, bow),
                    (133, face(18.)),
                    (156, face(18.)),
                    (191, face(19.)),
                    (214, face(19.)),
                    (247, face(20.)),
                    (281, face(20.)),
                    (350, [0., -0.49]),
                    (394, [0., -0.49]),
                    (474, [-0.61, -0.045]),
                ],
            );
            for (frame, z) in [(82, 17), (146, 18), (204, 19), (262, 20)] {
                if i == frame {
                    edit = Some((IVec3::new(-4, 33, z), Block::Planks, true));
                }
            }
            match i {
                22 => tap(s, Digit4),
                354 | 390 => {
                    s.key(KeyW, i == 354, false);
                }
                _ => {}
            }
        }
        "lagoon" => {
            pan(
                s,
                i,
                &[
                    (0, [-0.61, -0.045]),
                    (73, [-0.76, -0.33]),
                    (167, [-0.77, -0.09]),
                    (255, [-0.68, 0.185]),
                    (365, [-0.12, 0.135]),
                    (462, [0.09, 0.06]),
                ],
            );
            match i {
                22 => {
                    s.key(KeyW, true, false);
                    s.key(ShiftLeft, true, false);
                }
                31 => tap(s, Space),
                91 => {
                    s.key(ShiftLeft, false, false);
                }
                215 => {
                    s.key(Space, true, false);
                }
                410 => {
                    s.key(KeyW, false, false);
                }
                _ => {}
            }
        }
        "chart" => {
            if i == 0 {
                tap(s, KeyM);
            }
        }
        _ => bail!("unknown fieldwork take {scene}"),
    }
    if let Some((_, _, place)) = edit {
        click(
            s,
            if place {
                MouseButton::Right
            } else {
                MouseButton::Left
            },
        );
    }
    s.tick(1. / 60.);
    if let Some((pos, block, place)) = edit {
        let event = if place {
            Event::Place { pos, block }
        } else {
            Event::Break { pos, block }
        };
        ensure!(
            s.game.events.contains(&event),
            "{scene} frame {i}: expected {event:?}, saw {:?}",
            s.game.events
        );
    }
    match (scene, i) {
        ("studio", 250) => ensure!(s.mode == Mode::Studio && s.studio.rain > 0.8),
        ("studio", 479) => ensure!(s.active() && s.game.time > 0.85 && s.studio.rain == 0.),
        ("crystal", 178) => ensure!(s.active() && s.game.slots[0] == Block::Crystal),
        ("spring", 175) => ensure!(s.game.world.get(IVec3::new(-9, 34, 27)).is_water()),
        ("spring", 410) => ensure!(
            s.game.world.get(IVec3::new(-9, 34, 27)) == Block::Air && s.game.fluid_stats().1 == 0
        ),
        ("bridge", 470) => {
            ensure!(s.game.grounded() && s.game.feet.z < 20. && s.game.feet.y == 34.)
        }
        ("lagoon", 31) => ensure!(s.game.velocity().y > 6.),
        ("lagoon", 167) => ensure!(s.camera().underwater),
        ("lagoon", 479) => {
            const QUAY_AND_GATE: u32 = (1 << 0) | (1 << 3);
            ensure!(!s.camera().underwater && s.game.discoveries & QUAY_AND_GATE == QUAY_AND_GATE);
        }
        ("chart", 0) => ensure!(s.mode == Mode::Chart && s.korean),
        _ => {}
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn picture_and_sound_takes_share_the_same_actions() -> Result<()> {
        let mut a = initial();
        let mut b = initial();
        let mut actions = [0; 4];
        for &(name, seconds) in SCENES {
            for i in 0..seconds * 60 {
                let view = a.game.forward();
                frame(&mut a, name, i)?;
                frame(&mut b, name, i)?;
                assert!(a.korean && !a.game.flying);
                assert_eq!(a.game.events, b.game.events);
                assert_eq!(a.game.feet, b.game.feet);
                assert_eq!(a.effects.waves(), b.effects.waves());
                assert_eq!(a.seconds, b.seconds);
                if i > 0 {
                    assert!(view.dot(a.game.forward()) > 0.999, "{name} frame {i}");
                }
                for event in &a.game.events {
                    match event {
                        Event::Place { .. } => actions[0] += 1,
                        Event::Break { .. } => actions[1] += 1,
                        Event::Jump { .. } => actions[2] += 1,
                        Event::Splash { .. } => actions[3] += 1,
                        _ => {}
                    }
                }
            }
        }
        assert_eq!(actions, [6, 2, 1, 1]);
        for z in 17..=20 {
            assert_eq!(a.game.world.get(IVec3::new(-4, 33, z)), Block::Planks);
        }
        assert_eq!(a.mode, Mode::Chart);
        assert_eq!(a.game.discoveries.count_ones(), 2);
        assert!(a.game.world.blocks() == b.game.world.blocks());
        Ok(())
    }
}
