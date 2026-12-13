mod buildings;
mod cinema;
mod mesh;
mod morning;
mod orchard;
mod street;
mod swallows;
mod terrain;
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

mod air;
mod brook;
mod camera;
mod export;
mod hills;
mod landmarks;
mod meadow;
mod palette;
mod render;
mod riverbed;

fn world() -> (mesh::Mesh, mesh::Mesh, trees::Forest) {
    let mut m = mesh::Mesh::default();
    let mut last = 0;
    let mut report = |part: &str, m: &mut mesh::Mesh| {
        m.finish_range(last * 3);
        let n = m.vertices.len() / 3;
        println!("{part}: {} triangles", n - last);
        last = n;
    };
    terrain::build(&mut m);
    report("meadow", &mut m);
    landmarks::build(&mut m);
    report("bridge, plaza and fences", &mut m);
    riverbed::build(&mut m);
    report("riverbed", &mut m);
    meadow::build(&mut m);
    report("plants and gardens", &mut m);
    buildings::build(&mut m);
    report("homes", &mut m);
    washline::build(&mut m);
    report("washline", &mut m);
    let forest = trees::build(&mut m);
    report("woodland", &mut m);
    hills::build(&mut m);
    report("hills", &mut m);
    air::build(&mut m);
    report("airborne details", &mut m);
    let mut surface = mesh::Mesh::default();
    brook::build(&mut surface);
    street::build(&mut surface);
    println!(
        "total {} triangles, {:.2} MiB",
        last + surface.vertices.len() / 3,
        ((m.vertices.len() + surface.vertices.len()) * size_of::<mesh::Packed>()) as f32 / 1048576.
    );
    (m, surface, forest)
}

#[cfg(test)]
mod checks;

mod people;
mod player;
mod ui;
fn main() {
    use player::Screen::*;
    let mut args = std::env::args().skip(1);
    match args.next().as_deref() {
        None => player::run(false, Menu(ui::Page::Title)),
        Some("--free") => player::run(false, Photo),
        Some("--play") => player::run(false, Movie(cinema::Reel::Tour, None)),
        Some("--cinematic") => {
            let Some(reel) = args.next().as_deref().and_then(cinema::Reel::find) else {
                eprintln!(
                    "Use --cinematic with one of {}",
                    cinema::REELS.map(|r| r.slug()).join(", ")
                );
                std::process::exit(2);
            };
            let shot = match args.next().as_deref() {
                None => None,
                Some("--shot") => Some(reel.shot_index(args.next().as_deref().unwrap_or(""))),
                _ => {
                    eprintln!("Use --cinematic NAME [--shot NUMBER]");
                    std::process::exit(2);
                }
            };
            player::run(false, Movie(reel, shot))
        }
        Some("--smoke") => player::run(true, Menu(ui::Page::Title)),
        _ => export::run(),
    }
}
