//! Garden specimens with individual shapes, planters and growth habits.
use super::*;
mod bonsai;
mod citrus;
mod flytrap;
mod hydrangea;
mod koi;
mod rose;
mod toadstool;
mod wisteria;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Potted lemon", 0.55, 0.198, citrus::make),
        Bench::exhibit("Mushroom log", 0.49, 0.297, toadstool::make),
        Bench::exhibit("Water lilies", 0.349, 0.842, koi::make)
            .interactive(["Fold petals", "Open petals"])
            .animated(koi::pose, vec![]),
        wisteria::flowered(Bench::exhibit(
            "Wisteria arch",
            0.561,
            0.236,
            wisteria::make,
        )),
        Bench::exhibit("Rose vase", 0.363, 0.376, rose::make)
            .interactive(["Fold petals", "Unfurl roses"]),
        Bench::exhibit("Venus flytrap", 0.367, 0.541, flytrap::make)
            .interactive(["Close traps", "Open traps"]),
        Bench::exhibit("Maple bonsai", 0.436, 0.291, bonsai::make),
        hydrangea::topped(Bench::exhibit("Hydrangeas", 0.641, 0.316, hydrangea::make)),
    ]
}

use crate::crops::Leaf;
const BARK: Finish = Finish(0x77503a, Mat::Bark);
const STEM: Finish = Finish(0x658537, Mat::Blade);
const EARTH: Finish = Finish(0x76523e, Mat::Soil);
const MOSS: Finish = Finish(0x7f9b39, Mat::Moss);
const CHINA: Finish = Finish(0xffecc2, Mat::Enamel);
fn dir(angle: f32) -> Vec3 {
    vec3(angle.cos(), 0., angle.sin())
}
fn leaf(b: &mut Bench, p: Vec3, d: Vec3, width: f32, arch: f32, c: u32, roll: f32) {
    Leaf {
        base: p,
        span: d,
        width,
        arch,
        color: rgb(c),
    }
    .broad(&mut b.m, 7, roll);
}
fn curve(p: Vec3, m: Vec3, end: Vec3) -> Vec<Vec3> {
    (0..=14)
        .map(|i| {
            let t = i as f32 / 14.;
            p.lerp(m, t).lerp(m.lerp(end, t), t)
        })
        .collect()
}
/// The topsoil is exactly level with y=h. All radii use the same scale as
/// the ceramic profile, including the decorative slip band under the lip.
fn planter(b: &mut Bench, h: f32, r: f32, c: Finish, detail: Finish) {
    let profile = [
        (0., 0.),
        (0.67, 0.),
        (0.69, 0.043),
        (0.65, 0.073),
        (0.72, 0.133),
        (0.87, 0.719),
        (0.881, 0.891),
        (0.96, 0.93),
        (0.986, 0.948),
        (0.986, 1.06),
        (0.969, 1.093),
        (0.844, 1.093),
        (0.83, 1.064),
        (0.83, 0.932),
        (0., 0.931),
    ];
    b.turn(O, Y, &profile.map(|(x, y)| (r * x, h * y)), c, 52);
    b.disc(Y * h * 0.969, Y, 0.839 * r, h * 0.062, EARTH);
    for (w, y) in [
        (0.978, 0.964),
        (0.978, 1.052),
        (0.876, 0.833),
        (0.732, 0.207),
    ] {
        b.ring(Y * h * y, Y, w * r, 0.018 * r, detail);
    }
}
fn windy(b: &mut Bench, start: usize, h: f32, flex: f32, phase: f32) {
    for v in &mut b.m.vertices[start..] {
        v.motion = [-6., h, flex, phase];
    }
}
