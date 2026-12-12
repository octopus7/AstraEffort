//! Fruit and vegetable specimens. Each root has a planted and a picked form.
//! A harvest is modelled independently at inspection density.
use super::*;
use crate::{
    crops::{Leaf, Plot},
    instances::{Batch, Placement},
};

mod carrot;
mod cotton;
mod maize;
mod orchard;
mod pumpkin;
mod rice;
mod strawberry;
pub(super) use strawberry::strawberry as garnish_berry;
mod vineyard;

pub fn models() -> Vec<Model> {
    let (beds, picks): (Vec<_>, Vec<_>) = [
        vineyard::models(),
        strawberry::models(),
        pumpkin::models(),
        orchard::models(),
        maize::models(),
        rice::models(),
        carrot::models(),
        cotton::models(),
    ]
    .into_iter()
    .unzip();
    beds.into_iter().chain(picks).collect()
}

const STEM: Finish = Finish(0x648529, Mat::Blade);
fn dir(t: f32) -> Vec3 {
    vec3(t.cos(), 0., t.sin())
}

/// Bend the whole rooted plant in the common crop shader. Wind weight falls
/// to zero at the soil and leaves the frame of a fruit above the bend rigid.
fn seedling(height: f32, flex: f32, build: impl FnOnce(&mut Bench)) -> Batch {
    let mut b = Bench::default();
    build(&mut b);
    for v in &mut b.m.vertices {
        if flex > 0. {
            v.motion = [-6., height, flex, 0.];
        }
    }
    Batch {
        mesh: b.m,
        copies: Vec::new(),
    }
}
fn plant(batch: &mut Batch, p: Vec3, q: Quat, scale: f32, rng: &mut Rng) {
    let tint = rng.range(0.911, 1.061);
    batch.copies.push(Placement {
        origin_scale: p.extend(scale),
        rotation: q,
        tint: vec4(tint, rng.range(0.927, 1.054), tint, rng.unit() * TAU),
    });
}

fn bed(name: &str, base: Bench, batches: Vec<Batch>, yaw: f32, pitch: f32) -> Model {
    let mut model = Model::new(name, base.m).view(yaw, pitch);
    model.batches = batches;
    model
}

/// Smooth elongated or ribbed produce. Reversing longitude keeps the
/// increasing-latitude surface normal outwards. U wraps once per full turn.
fn fruit(
    b: &mut Bench,
    center: Vec3,
    n: usize,
    shape: impl Fn(f32, f32) -> Vec2,
    paint: impl Fn(f32, f32) -> Finish,
) {
    b.surface(
        [n, (n / 2).max(5)],
        Vec2::ONE,
        O,
        |u, t| {
            let a = -TAU * u;
            let v = shape(a, t);
            center + v.x * dir(a) + Y * v.y
        },
        |u, t| paint(-TAU * u, t),
    )
}

fn bend(a: Vec3, control: Vec3, b: Vec3) -> Vec<Vec3> {
    (0..=14)
        .map(|i| {
            let t = i as f32 / 14.;
            a.lerp(control, t).lerp(control.lerp(b, t), t)
        })
        .collect()
}

/// Three turns of twine, a crossing knot and two cut ends.
fn binding(b: &mut Bench, center: Vec3, r: f32) {
    let path: Vec<_> = (0..=111)
        .map(|i| {
            let t = i as f32 / 111.;
            center + dir(FRAC_PI_2 + TAU * (3.08 * t - 0.04)) * r + Y * r * 0.553 * (t - 0.5)
        })
        .collect();
    let cord = Finish(0x986039, Mat::Rope);
    b.tube(&path, 0.106 * r, cord, 8);
    b.ball(
        center + Z * r,
        vec3(0.198, 0.256, 0.18) * r,
        cord.tint(0.835),
        12,
    );
    for side in [-1., 1.] {
        let q = center + Z * 1.127 * r;
        let end = q + vec3(side * 1.355, side * 0.372 - 1.157, 0.277) * r;
        let end_path = bend(q, q + vec3(0.823 * side, 0.272, 0.16) * r, end);
        b.tube(&end_path, 0.082 * r, cord, 8);
        b.disc(end, end - end_path[13], 0.083 * r, 0.027 * r, THREAD);
    }
}
