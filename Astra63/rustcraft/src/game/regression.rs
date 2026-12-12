//! Run from the rustcraft directory with
//! `cargo test --release game::regression::island_tour -- --exact --ignored --nocapture`.
//! Uses the test executable directory, never the player's save or audio device.

use super::{Event, Game, Input, backup_path};
use crate::world::{HALF, HEIGHT};
use glam::{IVec3, Vec3};
use std::{fs, path::PathBuf, time::Instant};

struct Snapshot(PathBuf);

impl Drop for Snapshot {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
        let _ = fs::remove_file(backup_path(&self.0));
    }
}

#[test]
#[ignore = "65,000 variable-duration frames and six real disk snapshots"]
fn island_tour() {
    let mut game = Game::new(618);
    let unique = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let name = format!("island-tour-{}-{unique}.rct", std::process::id());
    let save = Snapshot(std::env::current_exe().unwrap().with_file_name(name));
    let mut state = 0x748f_2d38u32;
    let mut rand = || {
        state = state.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        state
    };
    let mut input = Input::default();
    let (mut edits, mut splashes, mut changes, mut peak) = (0, 0, 0u64, 0);
    let begin = Instant::now();
    for frame in 0..65_000 {
        if frame % 36 == 0 {
            let r = rand();
            game.yaw += ((r & 31) as f32 - 15.5) * 0.071;
            game.pitch = ((r >> 20 & 63) as f32 - 36.0) * 0.040;
            input = Input {
                forward: r & 32 != 0 || r & 64 == 0,
                back: r & 512 != 0 && r & 64 != 0,
                left: r & 128 != 0,
                right: r & 256 != 0,
                sprint: r & 16384 != 0,
                jump: r & 1024 != 0,
                descend: r & 2048 != 0,
                mine: r & 4096 != 0,
                place: r & 8192 != 0,
            };
            if r.is_multiple_of(29) {
                game.toggle_flight();
            }
            if r.is_multiple_of(17) {
                game.respawn();
            }
            game.select((r >> 16) as usize % 9);
        }
        let dt = if frame % 500 == 499 {
            0.15
        } else {
            1.0 / (30 + rand() % 121) as f32
        };
        game.update(dt, &input);
        for event in game.events.drain(..) {
            match event {
                Event::Break { .. } | Event::Place { .. } => edits += 1,
                Event::Splash { .. } => splashes += 1,
                _ => {}
            }
        }
        let (delta, pending) = game.fluid_stats();
        changes += delta as u64;
        peak = peak.max(pending);

        // Check the body independently of the movement code's collision helper.
        let feet = game.feet;
        assert!(feet.is_finite() && game.velocity().is_finite());
        assert!(feet.x.abs().max(feet.z.abs()) <= HALF as f32 - 0.3);
        assert!((0.0..=HEIGHT as f32 + 32.0).contains(&feet.y));
        let lo = (feet + Vec3::new(-0.2999, 0.0001, -0.2999))
            .floor()
            .as_ivec3();
        let hi = (feet + Vec3::new(0.2999, 1.7999, 0.2999))
            .floor()
            .as_ivec3();
        for y in lo.y..=hi.y {
            for x in lo.x..=hi.x {
                for z in lo.z..=hi.z {
                    let cell = IVec3::new(x, y, z);
                    assert!(
                        !game.world.get(cell).is_solid(),
                        "frame {frame}, feet {feet}, cell {cell}"
                    );
                }
            }
        }
        if frame % 12_000 == 0 {
            let start = Instant::now();
            game.save(&save.0).unwrap();
            let wrote = start.elapsed();
            let copy = Game::load(&save.0).unwrap();
            let read = start.elapsed() - wrote;
            let size = fs::metadata(&save.0).unwrap().len();
            assert_eq!(copy.feet, game.feet);
            assert_eq!(copy.slots, game.slots);
            assert_eq!(copy.world.blocks(), game.world.blocks());
            assert!(copy.fluids.indices().eq(game.fluids.indices()));
            println!("Frame {frame}: {size} bytes, save {wrote:?}, load {read:?}");
        }
    }
    assert!(edits > 100 && splashes > 0 && changes > 0);
    println!(
        "65,000 frames in {:?}, {edits} edits, {splashes} splashes, {changes} fluid changes, peak queue {peak}",
        begin.elapsed()
    );
}
