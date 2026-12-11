//! Small airborne details. Fixed centres are local to a flower patch or a
//! single branch. Wind and wing beats are evaluated in all three views.
use crate::{mesh::*, terrain::*};
use glam::*;
use std::f32::consts::TAU;
pub fn build(m: &mut Mesh) {
    let mut r = Rng::new(167352);
    for (x, z) in [
        (-4.3, -5.),
        (-2.52, 0.84),
        (2.74, -1.46),
        (7.45, 1.09),
        (-2.93, -10.6),
        (7.11, -9.46),
        (-8.41, 2.17),
    ] {
        let center = ground(vec2(x, z)) + Vec3::Y * 0.62;
        let phase = r.range(0., TAU);
        let color = if phase > 2.5 {
            rgb(0xffd261)
        } else {
            rgb(0xfff6c2)
        };
        for s in [-1., 1.] {
            let wing = |x: f32, z: f32, c: Vec3| {
                V::new(
                    center + vec3(s * x, 0., z),
                    Vec3::Y,
                    vec2(s * x, z),
                    c,
                    Mat::Fabric,
                )
                .motion(vec4(-2., phase, s, ranged(phase)))
            };
            let frame = [
                (0., -0.013),
                (0.009, -0.024),
                (0.036, -0.028),
                (0.041, -0.011),
                (0.024, -0.002),
                (0.034, 0.012),
                (0.023, 0.027),
                (0., 0.019),
                (0., -0.013),
            ];
            for edge in frame.windows(2) {
                let [(x, z), (u, v)] = [edge[0], edge[1]];
                m.tri(
                    wing(0.012, 0., color * 0.94),
                    wing(x, z, color),
                    wing(u, v, color),
                );
            }
        }
    }
    for root in [
        vec3(8.49, 3.74, 0.61),
        vec3(-12.9, 3.74, -5.2),
        vec3(-3.41, 4.18, -12.17),
        vec3(-6.4, 4.61, -12.7),
        vec3(5.7, 4.6, -17.75),
        vec3(12.51, 5.82, -9.79),
    ] {
        for _ in 0..14 {
            let rest = root
                + vec3(
                    r.range(-1.14, 0.8),
                    r.range(-0.32, 0.48),
                    r.range(-0.6, 0.94),
                );
            let color = rgb(0xe9c15a).lerp(rgb(0xb6ce41), r.unit());
            let size = r.range(0.025, 0.063);
            let motion = vec4(-3., r.unit(), r.range(0.093, 0.184), r.range(1.1, 2.43));
            let at = |s: f32, t: f32| {
                V::new(
                    rest + size * vec3(s, 0.31 * t, t),
                    Vec3::Y,
                    vec2(s, t) * size,
                    color,
                    Mat::Leaf,
                )
                .motion(motion)
            };
            m.panel([at(-0.41, 0.), at(0., 1.), at(0.45, 0.), at(0., -1.)]);
        }
    }
}
fn ranged(phase: f32) -> f32 {
    0.8 + phase * 0.061
}
