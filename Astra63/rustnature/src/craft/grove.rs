//! Free-standing tree specimens. Large crowns reuse sprays anchored on real
//! branch tips. Bark, flowers and leaves share one world-space wind field.
use super::*;
use crate::{
    crops::Leaf,
    instances::{Batch, Placement},
};

mod bamboo;
mod banana;
mod baobab;
mod birch;
mod cherry;
mod fir;
mod palm;
mod willow;

pub fn models() -> Vec<Model> {
    vec![
        cherry::bloom(),
        palm::coconut(),
        willow::weeping(),
        fir::snow(),
        birch::silver(),
        bamboo::clump(),
        banana::plantain(),
        baobab::bottle(),
    ]
}

const TIMBER: Finish = Finish(0x805136, Mat::Bark);
const MOSS: Finish = Finish(0x738632, Mat::Moss);
const GREEN: Finish = Finish(0x598831, Mat::Leaf);
const TWIG: Finish = Finish(0x714730, Mat::Bark);

fn dir(angle: f32) -> Vec3 {
    vec3(angle.cos(), 0., angle.sin())
}

/// Transport the section around each bend, keeping the bark grain continuous
/// in metres. A fluted base and asymmetrical ridges avoid a lathed profile.
fn limb(b: &mut Bench, path: &[(Vec3, f32)], c: Finish, sides: usize) {
    let max_r = path.iter().map(|x| x.1).fold(0.0_f32, f32::max);
    let phase = path[0].0.dot(vec3(13.1, 2.9, -7.7));
    let mut up = (path[1].0 - path[0].0).normalize();
    let mut x = up.any_orthonormal_vector();
    let mut dist = 0.;
    let mut previous = Vec::new();
    for (j, &(p, r)) in path.iter().enumerate() {
        let (a, ra) = path[j.saturating_sub(1)];
        let (z, rz) = path[(j + 1).min(path.len() - 1)];
        let next = (z - a).normalize();
        x = Quat::from_rotation_arc(up, next) * x;
        up = next;
        let y = up.cross(x);
        dist += p.distance(a);
        let slope = (ra - rz) / a.distance(z).max(0.001);
        let ring: Vec<_> = (0..=sides)
            .map(|i| {
                let u = i as f32 / sides as f32;
                let a = (i % sides) as f32 / sides as f32 * TAU;
                let f = a * 5. + phase + dist * 1.31;
                let g = a * 3. + phase * 1.141 - dist * 0.73;
                let w = 0.074 * f.sin() + 0.055 * g.cos();
                let radial = x * a.cos() + y * a.sin();
                let tangent = y * a.cos() - x * a.sin();
                let n = (radial + up * slope - tangent * (0.297 * f.cos() - 0.133 * g.sin()))
                    .normalize();
                let paint = c.tint(0.981 + w * 0.913 + 0.047 * (a * 7. + dist).cos());
                paint.vertex(p + radial * r * (1. + w), n, vec2(u * TAU * max_r, dist))
            })
            .collect();
        if j != 0 {
            for i in 0..sides {
                b.m.panel([previous[i], previous[i + 1], ring[i + 1], ring[i]]);
            }
        }
        if j == 0 || j == path.len() - 1 {
            let normal = if j == 0 { -up } else { up };
            let tip = c.vertex(p, normal, Vec2::ZERO);
            for pair in ring.windows(2) {
                let edge = |k: usize| c.vertex(pair[k].p, normal, vec2(k as f32, 1.));
                b.m.tri(tip, edge(0), edge(1));
            }
        }
        previous = ring;
    }
}

fn roots(b: &mut Bench, p: Vec3, r: f32, c: Finish, seed: u32) {
    let mut rng = Rng::new(seed);
    for i in 0..9 {
        let d = dir(i as f32 * TAU / 9. + rng.range(-0.21, 0.21));
        let s = d.cross(Y) * rng.range(-0.69, 0.69);
        let end = d * rng.range(1.91, 3.34) + s;
        limb(
            b,
            &[
                (p + (Y * 1.93 + d * 0.37) * r, r * 0.38),
                (p + (Y * 0.73 + d * 0.747 + s * 0.23) * r, r * 0.63),
                (p + (Y * 0.397 + d * 1.38) * r, r * 0.43),
                (p + (Y * 0.132 + end * 0.76) * r, r * 0.199),
                (p + end * r + Y * r * 0.032, r * 0.032),
            ],
            c.tint(rng.range(0.76, 1.12)),
            11,
        );
        for _ in 0..3 {
            let size = r * rng.range(0.154, 0.61);
            let pt = p + (end * rng.range(0.41, 0.81) + d.cross(Y) * rng.range(-0.78, 0.92)) * r;
            b.ball(
                pt + Y * size * 0.237,
                vec3(1., 0.423, 0.77) * size,
                MOSS.tint(rng.range(0.65, 1.32)),
                8,
            );
        }
    }
}

fn spray(make: impl FnOnce(&mut Bench)) -> Batch {
    let mut b = Bench::default();
    make(&mut b);
    Batch {
        mesh: b.m,
        copies: Vec::new(),
    }
}

fn plant(batch: &mut Batch, p: Vec3, rotation: Quat, scale: f32, tint: Vec3) {
    batch.copies.push(Placement {
        origin_scale: p.extend(scale),
        rotation,
        tint: tint.extend(0.),
    });
}

/// Even very long suspended twigs stay attached. Flex is evaluated at the
/// transformed world point for both sides of every join, including batches.
fn crown(mut m: Model, mut shoots: Vec<Batch>, height: f32, flex: f32) -> Model {
    for mesh in std::iter::once(&mut m.mesh).chain(shoots.iter_mut().map(|s| &mut s.mesh)) {
        for v in &mut mesh.vertices {
            if v.motion[0] != 0. {
                continue;
            }
            let tip = match v.pigment[3] {
                k if k == Mat::Leaf as u8 || k == Mat::Blade as u8 => v.uv[1].clamp(0., 1.),
                _ => 0.,
            };
            v.motion = [-12., height, flex, tip];
        }
    }
    m.batches = shoots;
    m.ground(0.)
}
