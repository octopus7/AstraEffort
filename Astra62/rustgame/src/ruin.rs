//! A creekside washhouse. The masonry, roof fall and washing place all use
//! one local survey datum; the footings continue down into the actual bank.
use crate::{geometry::*, terrain::height};
use macroquad::prelude::*;

mod fittings;
mod greenery;
mod pump;
mod wall;

pub const SITE: Vec2 = vec2(-7.0, 1.2);
const EAST: Vec2 = vec2(0.989417, -0.145097);
const SOUTH: Vec2 = vec2(0.145097, 0.989417);

pub fn inside(p: Vec2, margin: f32) -> bool {
    let p = p - SITE;
    let x = p.dot(EAST);
    let z = p.dot(SOUTH);
    let room = x.abs() < 1.53 + margin && z.abs() < 0.95 + margin;
    let rill = z < -0.86
        && z > -3.85 - margin
        && (x - outlet_x(-z - 1.)).abs() < 0.17 + margin
        && -z - 1. < outlet_run() + margin;
    room || rill
}

fn outlet_x(run: f32) -> f32 {
    -0.17 + 0.18 * run + 0.025 * (run * 4.).sin()
}

fn outlet_run() -> f32 {
    // Survey the creek here instead of assuming the waterline belongs at a
    // fixed distance from the old wall when the banks are resculpted.
    static DISTANCE: std::sync::OnceLock<f32> = std::sync::OnceLock::new();
    *DISTANCE.get_or_init(|| {
        (2..94)
            .map(|i| i as f32 * 0.031)
            .find(|&d| {
                let p = SITE + EAST * outlet_x(d) + SOUTH * (-1. - d);
                height(p.x, p.y) < 0.009
            })
            .unwrap_or(2.89)
    })
}

#[derive(Clone, Copy)]
struct Site {
    datum: f32,
}
impl Site {
    fn pos(self, x: f32, y: f32, z: f32) -> Vec3 {
        let p = SITE + EAST * x + SOUTH * z;
        vec3(p.x, self.datum + y, p.y)
    }
    fn ground(self, x: f32, z: f32) -> f32 {
        let p = self.pos(x, 0., z);
        height(p.x, p.z) - self.datum
    }
    fn floor(self, x: f32, z: f32) -> f32 {
        // A gentle fall toward the outlet, merging into the soil at the door.
        (0.029 + 0.056 * z + 0.009 * x).max(self.ground(x, z) + 0.012)
    }
}

pub fn build(g: &mut Geometry) {
    let site = Site {
        datum: height(SITE.x, SITE.y + 0.49),
    };
    let mut rng = Rng::new(460922);
    use wall::Wall;
    // The west gable held the ridge. Most of the path wall and east bay
    // collapsed into the room, leaving a walk-in view of the washing stone.
    let creek = Wall::new(
        site,
        vec2(-1.49, -0.78),
        Vec2::X,
        0.29,
        &[
            (0., 1.36),
            (0.19, 1.45),
            (0.38, 1.44),
            (0.57, 1.58),
            (0.74, 1.52),
            (0.92, 1.64),
            (1.09, 1.56),
            (1.29, 1.53),
            (1.48, 1.42),
            (1.63, 1.40),
            (1.77, 1.18),
            (1.88, 1.21),
            (1.99, 0.88),
            (2.17, 0.81),
            (2.29, 0.79),
            (2.39, 0.42),
            (2.56, 0.37),
            (2.67, 0.20),
            (2.93, 0.19),
        ],
        true,
    );
    creek.build(g, &mut rng);
    Wall::new(
        site,
        vec2(-1.35, -0.66),
        Vec2::Y,
        0.28,
        &[
            (0., 1.37),
            (0.18, 1.48),
            (0.31, 1.48),
            (0.49, 1.67),
            (0.67, 1.74),
            (0.80, 1.89),
            (0.90, 1.87),
            (1.00, 1.59),
            (1.12, 1.55),
            (1.19, 1.15),
            (1.28, 1.08),
            (1.36, 0.70),
            (1.44, 0.64),
            (1.56, 0.61),
        ],
        false,
    )
    .build(g, &mut rng);
    Wall::new(
        site,
        vec2(1.31, -0.65),
        Vec2::Y,
        0.25,
        &[
            (0., 0.22),
            (0.26, 0.24),
            (0.39, 0.34),
            (0.56, 0.29),
            (0.68, 0.15),
            (0.84, 0.17),
            (1.03, 0.11),
            (1.21, 0.19),
            (1.44, 0.17),
        ],
        false,
    )
    .build(g, &mut rng);
    Wall::new(
        site,
        vec2(-1.23, 0.76),
        Vec2::X,
        0.25,
        &[
            (0., 0.64),
            (0.13, 0.62),
            (0.23, 0.33),
            (0.44, 0.31),
            (0.53, 0.18),
            (0.66, 0.16),
        ],
        false,
    )
    .build(g, &mut rng);
    Wall::new(
        site,
        vec2(0.48, 0.75),
        Vec2::X,
        0.24,
        &[
            (0., 0.09),
            (0.17, 0.13),
            (0.25, 0.25),
            (0.39, 0.22),
            (0.53, 0.29),
            (0.71, 0.24),
            (0.86, 0.18),
        ],
        false,
    )
    .build(g, &mut rng);
    fittings::build(g, site, &mut rng);
    pump::build(g, site);
    pump::outfall(g, site, &mut rng);
    greenery::build(g, site, &mut rng);
}
