//! The airborne details from the meadow, with short paths for inspection.
use crate::mesh::*;
use glam::*;

pub fn butterfly(phase: f32) -> Mesh {
    let mut mesh = Mesh::default();
    let m = &mut mesh;
    let center = Vec3::Y * 0.04;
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
    mesh
}

pub fn drift() -> Mesh {
    let mut r = Rng::new(167352);
    let mut mesh = Mesh::default();
    let m = &mut mesh;
    let root = Vec3::Y * 0.64;
    for _ in 0..14 {
        let rest = root
            + vec3(
                r.range(-0.24, 0.18),
                r.range(-0.06, 0.10),
                r.range(-0.13, 0.20),
            );
        let color = rgb(0xe9c15a).lerp(rgb(0xb6ce41), r.unit());
        let size = r.range(0.025, 0.063);
        let motion = vec4(-3., r.unit(), r.range(0.093, 0.184), r.range(0.16, 0.33));
        let at = |s: f32, t: f32| {
            V::new(
                rest + size * vec3(s, 0.31 * t, t),
                Vec3::Y,
                vec2(s, t) * size,
                color,
                Mat::Leaf,
            )
            .data(vec4(0., 0., 0., 0.54))
            .motion(motion)
        };
        m.panel([at(-0.41, 0.), at(0., 1.), at(0.45, 0.), at(0., -1.)]);
    }
    mesh
}
fn ranged(phase: f32) -> f32 {
    0.8 + phase * 0.061
}
