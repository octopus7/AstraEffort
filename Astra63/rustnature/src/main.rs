//! Interactive rendering study of the environment meshes from rustgame.
mod air;
mod brook;
mod buildings;
mod capture;
mod catalog;
mod craft;
mod crops;
mod gallery;
mod hills;
mod index;
mod instances;
mod landmarks;
mod lighting;
mod meadow;
mod mesh;
mod overlay;
mod palette;
mod player;
mod props;
mod render;
mod riverbed;
mod street;
mod terrain;
mod tour;
mod trees;
mod washline;

use glam::*;

pub fn wind(p: Vec3, t: f32) -> Vec3 {
    let phase = p.x * 0.94 + p.z * 0.36 - t * 1.96 + 0.39 * (p.z * 0.83 - t * 0.81).sin();
    let gust = (phase.sin() * 0.5 + 0.5).powi(4);
    let sweep = 0.68
        + 1.56 * gust
        + 0.23 * (p.z * 0.65 - t * 2.1).sin()
        + 0.12 * (p.y * 1.13 + t * 3.7).cos();
    vec3(
        sweep,
        0.06 * (phase * 1.8).sin(),
        sweep * (0.31 + 0.27 * (p.x * 0.26 + t * 1.43).sin()),
    )
}

fn main() {
    let args: Vec<_> = std::env::args().skip(1).collect();
    match args.first().map(String::as_str) {
        None => player::run(false, None),
        Some("--tour") => player::run(false, Some(tour::Program::Classic)),
        Some("--fields") => player::run(false, Some(tour::Program::Fields)),
        Some("--encore") => player::run(false, Some(tour::Program::Encore)),
        Some("--smoke") => player::run(true, None),
        Some(kind @ ("--storyboard" | "--reel")) if args.len() >= 2 => {
            if let Err(e) = capture::reel::run(&args[1], &args[2..], kind == "--storyboard") {
                eprintln!("{e}");
                std::process::exit(2);
            }
        }
        Some("--capture") if args.len() >= 2 => {
            if let Err(e) = capture::run(&args[1], &args[2..]) {
                eprintln!("{e}");
                std::process::exit(2);
            }
        }
        _ => {
            eprintln!(
                "Usage: rustnature [--tour | --encore | --fields | --smoke | --reel FILE.mp4 [--encore | --fields] [--music] [--fps N] [--size WIDTHxHEIGHT] [--samples 1|4|16] [--clean] | --storyboard DIRECTORY [--encore | --fields] [--size WIDTHxHEIGHT] [--samples 1|4|16] [--clean] | --capture DIRECTORY [--all | --atlas] [--index | --find TEXT] [--tab NAME] [--inspect 1,2|all] [--compare] [--clean | --transparent] [--turntable N [--duration SEC]] [--pose 0..1] [--mode NAME] [--light NAME] [--azimuth DEG] [--size WIDTHxHEIGHT] [--samples 1|4|16] [--yaw DEG] [--pitch DEG] [--time SEC] [--zoom FACTOR]]"
            );
            std::process::exit(2);
        }
    }
}
