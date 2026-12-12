//! Undershot mill wheel. The current runs along X and the lower paddles
//! sweep with it. One burst of foam leaves the surface per passing bucket.
use super::*;
const CENTER: Vec3 = vec3(0., 1.777, 0.);
const WATER: f32 = 0.465;
const N: usize = 18;
const R: f32 = 1.531;
const OMEGA: f32 = 0.63 / R;
fn rotor(b: &mut Bench) {
    b.disc(CENTER, Z, 0.279, 1.254, WALNUT);
    for z in [-0.539, 0.539] {
        let p = CENTER + Z * z;
        b.ring(p, Z, 1.201, 0.079, IRON);
        b.ring(p, Z, 1.411, 0.068, WALNUT);
        for i in 0..N {
            let theta = i as f32 * TAU / N as f32;
            b.at(p, rz(theta), |b| {
                b.block(Y * 1.317, vec3(0.477, 0.229, 0.119), 0.022, OAK);
                b.rail(Y * 0.174, Y * 1.283, 0.114, 0.092, 0.012, WALNUT);
                b.pin(
                    Y * 1.304 + Z * 0.058 * z.signum(),
                    Z * z.signum(),
                    0.047,
                    AGED,
                );
            });
        }
    }
    for i in 0..N {
        b.at(CENTER, rz(TAU * (i as f32 + 0.5) / N as f32), |b| {
            b.block(
                Y * 1.364,
                vec3(0.092, 0.334, 1.083),
                0.018,
                OAK.tint(if i % 2 == 0 { 0.916 } else { 1.078 }),
            );
            b.block(Y * 1.481, vec3(0.114, 0.048, 1.11), 0.012, IRON);
        });
    }
    b.disc(CENTER, Z, 0.154, 1.904, IRON);
    for s in [-1., 1.] {
        b.disc(CENTER + Z * 0.978 * s, Z, 0.218, 0.092, AGED);
        b.disc(CENTER + Z * 1.032 * s, Z, 0.131, 0.059, IRON);
        for j in 0..6 {
            b.pin(
                CENTER + Z * s * 1.031 + around(Z, j as f32 * TAU / 6.) * 0.169,
                Z * s,
                0.024,
                BRASS,
            );
        }
    }
}
fn channel(b: &mut Bench) {
    let dark = Finish(0x395151, Mat::Stone);
    b.block(Y * 0.106, vec3(4.864, 0.211, 2.159), 0.042, dark);
    for side in [-1., 1.] {
        let q = Z * side * 0.862;
        for row in 0..2 {
            for i in 0..11 {
                let c = Finish(0x958572, Mat::Stone)
                    .tint(0.673 + 0.381 * ((row * 5 + 3 * i) % 7) as f32 / 7.);
                b.block(
                    q + Y * (0.226 + 0.227 * row as f32) + X * (i as f32 - 5.) * 0.438,
                    vec3(0.437, 0.225, 0.421),
                    0.035,
                    c,
                );
            }
        }
        let end = q + Y * 1.729;
        for s in [-1., 1.] {
            let foot = q + X * s * 0.794 + Y * 0.544;
            b.rail(foot, end, 0.191, 0.184, 0.024, OAK);
            b.block(foot + Y * 0.056, vec3(0.378, 0.096, 0.374), 0.022, IRON);
        }
        b.block(q + Y * 1.632, vec3(0.863, 0.151, 0.178), 0.031, OAK);
        b.block(q + Y * 1.806, vec3(0.538, 0.359, 0.156), 0.047, WALNUT);
        let mut rng = Rng::new(if side < 0. { 5482 } else { 89103 });
        for i in 0..6 {
            let x = if i % 2 == 0 { -1. } else { 1. } * rng.range(1.247, 2.207);
            let p = vec3(x, WATER - 0.054, side * 0.583);
            b.m.rock(
                p,
                vec3(0.169, 0.153, 0.116),
                ry(0.11),
                i as f32,
                rgb(0x7a804c),
                Mat::Stone,
            );
            for _ in 0..10 {
                let d = vec3(
                    rng.range(-0.223, 0.223),
                    rng.range(0.112, 0.501),
                    rng.range(-0.109, 0.09),
                );
                crate::crops::Leaf {
                    base: p,
                    span: d,
                    arch: 0.091,
                    width: 0.024,
                    color: rgb(0x80a331),
                }
                .blade(&mut b.m, 6);
            }
        }
    }
}
fn current(b: &mut Bench) {
    let water = Finish(0x6fbdb6, Mat::Water);
    let start = b.m.vertices.len();
    b.surface(
        [96, 27],
        vec2(4.84, 1.34),
        Y,
        |u, v| {
            let x = (u - 0.5) * 4.84;
            let wake = 0.032 * (x * 6.6 + v * 3.).sin() * (-x * x * 0.44).exp();
            vec3(x, WATER + wake, (v - 0.5) * 1.34)
        },
        |_, _| water,
    );
    for v in &mut b.m.vertices[start..] {
        let weight = (-(v.p[0] - 0.123).abs() * 1.194).exp();
        if v.p[0].abs() >= 2.42 {
            v.n = Y.to_array();
        }
        v.data = [weight, weight * 0.743, 0., 0.368];
    }
    for s in [-1., 1.] {
        crate::riverbed::cross_section(&mut b.m, s * 2.42, s * X);
    }
    let mut rng = Rng::new(17511);
    for i in 0..76 {
        let p = vec3(
            rng.range(0.54, 0.893),
            WATER - 0.013,
            rng.range(-0.47, 0.47),
        );
        let start = b.m.vertices.len();
        let r = rng.range(0.012, 0.041);
        b.ball(p, vec3(r * 1.51, r, r), Finish(0xfff1d1, Mat::Foam), 7);
        let phase = if i % 4 == 0 {
            rng.unit()
        } else {
            rng.range(0.027, 0.349)
        };
        let data = [
            phase,
            rng.range(0.289, 0.662),
            rng.range(0.029, 0.181),
            N as f32 * OMEGA / TAU,
        ];
        for v in &mut b.m.vertices[start..] {
            v.data = data;
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    channel(b);
    b.joint(0, rotor);
    current(b);
}
pub(super) fn pose(t: f32, _a: f32, out: &mut Vec<Mat4>) {
    out.push(pivot(CENTER, rz(t * OMEGA)));
}
