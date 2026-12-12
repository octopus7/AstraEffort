//! Lighting and water regression for --capture <dir> --weather-tour <seconds>.
//! The camera, weather and screenshot times follow the simulation clock.
use super::{
    Camera, Game, Path, Result, Vec3,
    tour::{DECK, LENS, PERIOD, POOL},
};
use crate::{block::Block, game::near_surface};
use anyhow::{Context, ensure};
use std::{fs::File, io::Write};

pub(super) const WIDTH: u32 = 1920;
pub(super) const HEIGHT: u32 = 1080;
pub(super) const VIEWS: [&str; 12] = [
    "start",
    "waterline",
    "falls",
    "lagoon",
    "jetty",
    "grotto",
    "mill",
    "beacon",
    "reef",
    "bell",
    "aerial",
    "shallows",
];

pub(super) fn scale(first: u32, segment: usize) -> u32 {
    let scales = [100, 75, 50];
    let offset = scales.iter().position(|&v| v == first).unwrap();
    // Rotate the starting scale each lap so every scene gets all three.
    scales[(segment + segment / VIEWS.len() + offset) % scales.len()]
}

pub(super) fn shot_time(name: &str, start: u32, end: u32) -> f64 {
    let alternate = start / PERIOD / VIEWS.len() as u32 % 2 == 1;
    // Record both the changed and the restored scene over two laps.
    let restored = alternate && matches!(name, "start" | "beacon" | "falls" | "jetty");
    start as f64 + (end - start) as f64 * if restored { 0.8 } else { 0.4 }
}

fn smooth(t: f32) -> f32 {
    let u = t.clamp(0., 1.);
    u * u * (3. - 2. * u)
}

pub(super) fn animate(game: &Game, cam: &mut Camera, name: &str, start: u32) -> Result<()> {
    let t = cam.seconds;
    let local = t - start as f32;
    let u = local / PERIOD as f32;
    let alternate = start / PERIOD / VIEWS.len() as u32 % 2 == 1;
    // Day, storm and route periods drift relative to one another.
    let storm = t % 132.;
    let s = &mut cam.studio;
    s.time = (0.77 + t / 82.).fract();
    s.rain = smooth((storm - 4.) / 16.) * smooth((50. - storm) / 22.);
    s.wind = 0.39 + 1.38 * s.rain + 0.18 * (t * 0.21).sin();
    s.clouds = 0.32 + 1.58 * s.rain;
    s.mist = 0.48 + 1.32 * s.rain;
    s.clarity = 1.65 - 0.78 * s.rain + 0.13 * (t * 0.12).cos();
    s.exposure = 0.97 + 0.21 * (t * 0.10).sin() + 0.12 * s.rain;
    s.fov = 64. + 7. * (t * 0.055).sin();
    match name {
        "waterline" => {
            cam.eye.x += 0.7 * (local * 0.31).sin();
            cam.eye.z -= 1.4 * u;
            let [_, _, gap, valid] = near_surface(&game.world, cam.eye, t, s.wind);
            ensure!(valid == 1., "missing swell at {t}s");
            // The six-second photograph alternates 12 mm above/below the
            // moving mesh. Traverse the clip plane slowly on the way down.
            cam.eye.y += gap
                + 0.38 * (local * std::f32::consts::PI / 12.).cos()
                + if alternate { -0.012 } else { 0.012 };
        }
        "lagoon" => {
            cam.eye.x += 0.75 * (local * 0.38).sin();
            cam.eye.z -= 4.5 * u;
            cam.eye.y = 31.26 - 2.2 * (u * std::f32::consts::PI).sin();
            // Sweep from the sunlit caustics to the underside of the waves.
            cam.forward = Vec3::new(0.22, -0.64 + 1.45 * smooth((u - 0.42) * 2.), -1.).normalize();
        }
        "jetty" => cam.forward = (DECK.as_vec3() + Vec3::splat(0.5) - cam.eye).normalize(),
        "grotto" | "reef" => {
            cam.held = if local < 3. {
                Block::Air
            } else if (local < 9.) != alternate {
                Block::Lantern
            } else {
                Block::Crystal
            };
        }
        _ => {}
    }
    cam.forward = glam::Quat::from_rotation_y(0.09 * (t * 0.419).sin()) * cam.forward;
    ensure!(
        cam.eye.is_finite()
            && cam.forward.is_normalized()
            && [
                t, s.time, s.rain, s.wind, s.clouds, s.mist, s.clarity, s.exposure, s.fov
            ]
            .into_iter()
            .all(f32::is_finite)
            && !game.world.get(cam.eye.floor().as_ivec3()).is_solid(),
        "invalid camera in {name} at {t}s, eye {:?}",
        cam.eye
    );
    Ok(())
}

pub(super) fn open_log(dir: &Path) -> Result<File> {
    let mut log = File::create(dir.join("captures.csv"))?;
    writeln!(
        log,
        "file,scene,seconds,width,height,scale_pct,eye_x,eye_y,eye_z,dir_x,dir_y,dir_z,time,rain,wind,clouds,mist,clarity,exposure,fov,held,underwater,slope_x,slope_z,surface_gap,near_surface,lens,pool,deck,mean_luma_8bit"
    )?;
    Ok(log)
}

/// Sample a regular grid from the same uncompressed RGBA8 readback used for
/// the PNG. Deep blue night scenes retain colour above the clipping limits.
fn check_pixels(pixels: &[u8]) -> Result<f32> {
    let stride = WIDTH as usize * 4;
    ensure!(
        pixels.len() == stride * HEIGHT as usize,
        "invalid 1080p readback"
    );
    let (mut total, mut clipped, mut count) = (0., 0, 0);
    for row in pixels.chunks_exact(stride).skip(8).step_by(16) {
        for pixel in row.as_chunks::<4>().0.iter().skip(8).step_by(16) {
            let y = (54. * pixel[0] as f32 + 183. * pixel[1] as f32 + 19. * pixel[2] as f32) / 256.;
            total += y;
            clipped += i32::from(!(4.0..=251.).contains(&y));
            count += 1;
        }
    }
    let mean = total / count as f32;
    ensure!(
        mean.is_finite() && (3.0..=252.).contains(&mean) && clipped * 1000 < count * 995,
        "black or white output, mean {mean}, clipped {clipped}/{count}"
    );
    Ok(mean)
}

pub(super) fn save(
    log: &mut File,
    path: &Path,
    pixels: &[u8],
    name: &str,
    game: &Game,
    cam: Camera,
    scale: u32,
) -> Result<()> {
    let t = cam.seconds;
    let s = cam.studio;
    let plane = near_surface(&game.world, cam.eye, t, s.wind);
    ensure!(
        plane.into_iter().all(f32::is_finite),
        "non-finite water plane in {name} at {t}s"
    );
    let mean =
        check_pixels(pixels).with_context(|| format!("rejected {name} at {t}s, {scale}%"))?;
    image::save_buffer(path, pixels, WIDTH, HEIGHT, image::ColorType::Rgba8)?;
    let file = path.file_name().unwrap().to_string_lossy();
    let [x, y, z] = cam.eye.to_array();
    let [dx, dy, dz] = cam.forward.to_array();
    let [sx, sz, gap, near] = plane;
    // Default float formatting round-trips the exact f32 parameters.
    writeln!(
        log,
        "{file},{name},{t},{WIDTH},{HEIGHT},{scale},{x},{y},{z},{dx},{dy},{dz},{},{},{},{},{},{},{},{},{:?},{},{sx},{sz},{gap},{near},{:?},{:?},{:?},{mean}",
        s.time,
        s.rain,
        s.wind,
        s.clouds,
        s.mist,
        s.clarity,
        s.exposure,
        s.fov,
        cam.held,
        cam.underwater,
        game.world.get(LENS),
        game.world.get(POOL),
        game.world.get(DECK)
    )?;
    log.flush()?;
    println!("{file} · {t}s · {scale}% · luma {mean:.1}");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn screenshot_guard_accepts_night_and_rejects_clipping_or_invalid_input() {
        let mut pixels = vec![0; WIDTH as usize * HEIGHT as usize * 4];
        assert!(check_pixels(&pixels).is_err());
        pixels.fill(255);
        assert!(check_pixels(&pixels).is_err());
        pixels.fill(11);
        assert_eq!(check_pixels(&pixels).unwrap(), 11.);
        assert!(check_pixels(&pixels[4..]).is_err());
        let game = Game::new(crate::session::SEED);
        let mut cam = crate::capture::preset("start", &game).unwrap();
        cam.forward = Vec3::NAN;
        assert!(animate(&game, &mut cam, "start", 0).is_err());
    }

    #[test]
    fn close_up_cameras_are_clear() {
        let game = Game::new(crate::session::SEED);
        for name in ["impact", "motes"] {
            crate::capture::preset(name, &game).unwrap();
        }
    }
}
