//! One 3.6 m pier section. The piles, braces, fender, ladder and every
//! end of the suspended rope stay inside its two longitudinal seams.
use super::*;
const PILE_X: f32 = 1.417;
const PILE_Z: f32 = 1.129;
const DECK: f32 = 1.163;
const EYE: Vec3 = vec3(-0.661, 1.113, 1.169);
const WEATHERED: Finish = Finish(0x955e39, Mat::Wood);
const TIMBER: Finish = Finish(0xbb8251, Mat::Wood);
const WET: Finish = Finish(0x544b3b, Mat::Wood);
const GREEN: Finish = Finish(0x64653d, Mat::Moss);
const SALT: Finish = Finish(0xd6bea4, Mat::Stone);
const ROAST: Finish = Finish(0x523328, Mat::Wood);
const STEEL: Finish = Finish(0x7b8685, Mat::Metal);
const PAINT: Finish = Finish(0xd1482b, Mat::Enamel);
const RUBBER: Finish = Finish(0x343139, Mat::Canvas);
const COVER: Finish = Finish(0xf4debf, Mat::Canvas);
fn pile(b: &mut Bench, origin: Vec3, seed: u32) {
    let mut rng = Rng::new(seed);
    b.at(origin, Quat::IDENTITY, |b| {
        let h = rng.range(1.58, 1.707);
        let r = rng.range(0.138, 0.155);
        for (lo, hi, c) in [
            (0., 0.216, WET),
            (0.216, 0.384, GREEN),
            (0.384, 0.511, WET.tint(1.18)),
            (0.511, h - 0.09, WEATHERED),
        ] {
            b.turn(O, Y, &[(r, lo), (r, hi)], c, 16);
        }
        b.disc(Y * 0.012, Y, r, 0.023, WET);
        b.disc(Y * (h - 0.075), Y, r + 0.008, 0.074, IRON);
        b.disc(Y * (h - 0.028), Y, r + 0.016, 0.061, PAINT);
        b.disc(Y * h, Y, r + 0.011, 0.017, COVER);
        b.disc(Y * (h + 0.011), Y, r * 0.549, 0.013, PAINT);
        for i in 0..7 {
            let u = ry(i as f32 * TAU / 7.) * Z;
            b.pin(Y * (h - 0.08) + u * (r + 0.006), u, 0.0141, AGED);
        }
        for (y, c) in [(0.641, IRON), (1.224, AGED)] {
            b.disc(Y * y, Y, r + 0.008, 0.057, c);
        }
        // Barnacles leave a pale, broken intertidal band.
        for _ in 0..29 {
            let u = ry(rng.range(-PI, PI)) * Z;
            let p = Y * rng.range(0.176, 0.408) + u * (r - 0.004);
            let rad = rng.range(0.012, 0.041);
            let top = rng.range(0.017, 0.036);
            b.turn(
                p,
                u,
                &[
                    (rad, 0.),
                    (0.63 * rad, top),
                    (0.34 * rad, top),
                    (0.194 * rad, 0.),
                ],
                SALT.tint(rng.range(0.707, 1.05)),
                6,
            );
        }
        if origin.z > 0. {
            let rope = (0..=78)
                .map(|i| {
                    let t = i as f32 / 78.;
                    ry(TAU * t * 3.16) * Z * (r + 0.021) + Y * (1.308 + t * 0.139)
                })
                .collect::<Vec<_>>();
            b.tube(&rope, 0.024, ROPE, 9);
        }
    });
}
fn deck(b: &mut Bench) {
    let mut rng = Rng::new(9274);
    for sign in [-1., 1.] {
        let z = sign * 0.901;
        b.block(vec3(0., 0.98, z), vec3(3.6, 0.209, 0.173), 0.014, ROAST);
        for side in [-1., 1.] {
            let x = side * PILE_X;
            let p = vec3(x, 0., sign * PILE_Z);
            pile(b, p, rng.unit().to_bits());
            let a = vec3(x, 0.402, z);
            let d = vec3(0.43 * side, 0.971, z);
            b.rail(a, d, 0.108, 0.164, 0.01, WEATHERED);
            b.rod(a, p + Y * 0.402, 0.055, IRON, 10);
            b.pin(p + vec3(0., 0.433, sign * 0.146), Z * sign, 0.031, IRON);
            if sign < 0. {
                b.block(
                    vec3(x, 0.843, 0.),
                    vec3(0.157, 0.188, 2.26),
                    0.013,
                    WEATHERED,
                );
            }
        }
    }
    b.block(Y * 0.981, vec3(3.6, 0.206, 0.15), 0.012, ROAST);
    for i in 0..18 {
        let x = -1.7 + i as f32 * 0.2;
        let h = rng.range(-0.004, 0.003);
        let end = if (x.abs() - PILE_X).abs() < 0.23 {
            0.967
        } else {
            rng.range(1.039, 1.101)
        };
        let p = vec3(x, DECK + h - 0.042, 0.);
        b.block(
            p,
            vec3(0.19, 0.084, 2. * end),
            0.013,
            TIMBER.tint(rng.range(0.853, 1.149)),
        );
        for z in [-0.898, 0., 0.898] {
            for d in [-0.048, 0.048] {
                b.pin(p + vec3(d, 0.041, z), Y, 0.0118, IRON);
            }
        }
    }
    // One sagging back rope, secured by turns on both piles.
    let mut rope = Vec::new();
    for i in 0..=24 {
        let a = i as f32 * TAU / 18. - 1.42;
        rope.push(vec3(-PILE_X, 1.341 + a * 0.01, -PILE_Z) + ry(a) * Z * 0.167);
    }
    let left = vec3(-PILE_X + 0.117, 1.412, -PILE_Z + 0.128);
    let right = vec3(PILE_X - 0.125, 1.436, -PILE_Z + 0.127);
    let a = 5.82f32;
    for i in 0..=48 {
        let t = i as f32 / 48.;
        let x = left.lerp(right, t);
        let h = a * ((x.x / a).cosh() - (left.x / a).cosh());
        rope.push(x + Y * h);
    }
    for i in 0..=28 {
        let a = i as f32 * TAU / 18. - 0.719;
        rope.push(vec3(PILE_X, 1.438 - a * 0.008, -PILE_Z) + ry(a) * Z * 0.157);
    }
    hawser(b, &rope, 0.026, ROPE);
}
fn ladder(b: &mut Bench) {
    let x = 0.636;
    let z = 1.371;
    for sign in [-1., 1.] {
        let u = x + sign * 0.243;
        let leg = vec3(u, DECK, 0.866);
        b.disc(leg, Y, 0.092, 0.046, IRON);
        b.disc(leg + Y * 0.032, Y, 0.055, 0.089, STEEL);
        let mut pipe = vec![leg];
        for i in 0..=18 {
            let t = i as f32 * PI / 18.;
            pipe.push(vec3(
                u,
                1.398 + 0.2525 * t.sin(),
                z - 0.2525 - 0.2525 * t.cos(),
            ));
        }
        pipe.push(vec3(u, 0.187, z));
        b.tube(&pipe, 0.036, STEEL, 12);
        for h in [0.296, 0.55, 0.804, 1.058] {
            b.disc(vec3(u, h, z), Y, 0.048, 0.063, IRON);
        }
        b.rod(vec3(u, 1., z), vec3(u, 1., 0.955), 0.032, IRON, 9);
        b.disc(vec3(u, 0.185, z), Y, 0.041, 0.048, RUBBER);
    }
    for h in [0.296, 0.55, 0.804, 1.058] {
        b.block(vec3(x, h, z), vec3(0.525, 0.049, 0.12), 0.016, STEEL);
        for j in -2..=2 {
            b.rod(
                vec3(x - 0.188, h + 0.023, z + j as f32 * 0.019),
                vec3(x + 0.188, h + 0.023, z + j as f32 * 0.019),
                0.005,
                IRON,
                5,
            );
        }
    }
}
fn bumper(b: &mut Bench) {
    let p = EYE + vec3(0., -0.436, 0.099);
    b.turn(
        p,
        Z,
        &[
            (0.178, -0.078),
            (0.196, -0.101),
            (0.275, -0.113),
            (0.324, -0.096),
            (0.346, -0.072),
            (0.346, 0.072),
            (0.324, 0.096),
            (0.275, 0.113),
            (0.196, 0.101),
            (0.178, 0.078),
            (0.178, -0.078),
        ],
        RUBBER,
        52,
    );
    for s in [-1., 1.] {
        for (r, d) in [(0.201, 0.103), (0.288, 0.109), (0.313, 0.102)] {
            b.ring(p + Z * s * d, Z, r, 0.006, RUBBER.tint(1.32));
        }
        let line = [
            EYE + X * s * 0.025,
            p + vec3(0.071 * s, 0.348, -0.083),
            p + vec3(0.058 * s, 0.274, -0.126),
            p + vec3(0.048 * s, 0.156, -0.127),
            p + vec3(0.04 * s, 0.152, 0.082),
            p + vec3(0.03 * s, 0.204, 0.143),
            p + vec3(0.029 * s, 0.301, 0.147),
            p + vec3(0.022 * s, 0.36, 0.112),
            EYE + X * s * 0.026,
        ];
        b.tube(&line, 0.022, ROPE, 9);
    }
    for i in 0..40 {
        b.at(p, rz(i as f32 * TAU / 40.), |b| {
            b.rail(
                vec3(-0.015, 0.347, -0.069),
                vec3(0.015, 0.347, 0.069),
                0.033,
                0.012,
                0.004,
                RUBBER,
            );
        });
    }
}
pub(super) fn pose(t: f32, _: f32, out: &mut Vec<Mat4>) {
    let q = rz(0.083 * (t * 1.82).sin() + 0.028 * (t * 3.19 + 0.165).cos());
    out.push(Mat4::from_rotation_translation(q, EYE - q * EYE));
}
pub(super) fn make(b: &mut Bench) {
    deck(b);
    ladder(b);
    b.rod(EYE - Z * 0.27, EYE, 0.048, IRON, 12);
    b.ring(EYE, Z, 0.063, 0.014, AGED);
    b.joint(0, bumper);
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn repeated_sections_clear_both_seams() {
        let mut b = Bench::default();
        make(&mut b);
        for v in &b.m.vertices {
            assert!(v.p[0].abs() <= 1.80001);
        }
        let moving =
            b.m.vertices
                .iter()
                .filter(|v| v.motion[0] == -8.)
                .map(|v| Vec3::from(v.p))
                .collect::<Vec<_>>();
        assert!(!moving.is_empty());
        for i in 0..48 {
            let mut joints = vec![];
            pose(i as f32 / 8., 0., &mut joints);
            assert!(
                moving
                    .iter()
                    .all(|&p| joints[0].transform_point3(p).x.abs() <= 1.8)
            );
        }
    }
}
