//! Merchant's balance. The beam, its sliding poise and both hanging pans
//! share fixture positions, while the chains always fall under gravity.
use super::*;
const P: Vec3 = vec3(0., 0.542, 0.);
const ARM: f32 = 0.322;
const DROP: f32 = 0.324;
const EBONY: Finish = Finish(0x322c34, Mat::Wood);
const VERDIGRIS: Finish = Finish(0x236a5b, Mat::Enamel);
const WINE: Finish = Finish(0x792934, Mat::Enamel);
const SILVER: Finish = Finish(0xb7c3c4, Mat::Metal);

fn pin_at(s: f32) -> Vec3 {
    P + X * s * ARM
}
fn tray_at(s: f32) -> Vec3 {
    pin_at(s) - Y * DROP
}
pub(super) fn pose(time: f32, action: f32, out: &mut Vec<Mat4>) {
    let shift = action * 2. - 1.;
    let angle = -0.168 * shift + 0.013 * (time * 2.037).sin();
    let q = rz(angle);
    let beam = Mat4::from_rotation_translation(q, P - q * P);
    out.push(beam);
    for s in [-1., 1.] {
        let end = pin_at(s);
        let swing = rz(0.018 * (2.31 * time + 0.8 * s).sin());
        out.push(Mat4::from_rotation_translation(
            swing,
            beam.transform_point3(end) - swing * end,
        ));
    }
    out.push(beam * Mat4::from_translation(X * (0.201 * shift)));
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut bounds = vec![];
    for s in [-1., 1.] {
        for height in [-0.095, 0.095] {
            let a = Y * height;
            bounds.push(pin_at(s) + a);
            bounds.push(tray_at(s) + a + X * 0.141 * s);
        }
    }
    bounds
}

fn pillar(b: &mut Bench) {
    b.at(O, ry(PI * 0.25), |b| {
        b.block(Y * 0.016, vec3(0.263, 0.032, 0.263), 0.011, EBONY);
        b.block(Y * 0.034, vec3(0.251, 0.011, 0.251), 0.004, AGED);
        b.block(Y * 0.045, vec3(0.232, 0.017, 0.232), 0.006, EBONY);
        for x in [-0.092, 0.092] {
            for z in [-0.092, 0.092] {
                b.pin(vec3(x, 0.054, z), Y, 0.008, LIGHT);
            }
        }
    });
    b.turn(
        O,
        Y,
        &[
            (0.101, 0.053),
            (0.101, 0.065),
            (0.076, 0.081),
            (0.067, 0.087),
            (0.044, 0.09),
            (0.034, 0.106),
            (0.044, 0.123),
            (0.029, 0.135),
            (0.018, 0.251),
            (0.02, 0.347),
            (0.028, 0.363),
            (0.024, 0.469),
            (0.037, 0.488),
            (0.037, 0.511),
            (0.018, 0.53),
        ],
        BRASS,
        28,
    );
    b.turn(
        O,
        Y,
        &[
            (0.034, 0.131),
            (0.039, 0.142),
            (0.026, 0.251),
            (0.023, 0.346),
            (0.027, 0.366),
        ],
        VERDIGRIS,
        24,
    );
    for (y, r, c) in [
        (0.06, 0.101, LIGHT),
        (0.092, 0.046, AGED),
        (0.121, 0.044, AGED),
        (0.145, 0.038, LIGHT),
        (0.35, 0.026, BRASS),
        (0.363, 0.029, AGED),
        (0.474, 0.028, AGED),
        (0.49, 0.039, LIGHT),
    ] {
        b.ring(Y * y, Y, r, 0.004, c);
    }
    for side in [-1., 1.] {
        let z = 0.049 * side;
        b.rail(
            vec3(0., 0.467, 0.011 * side),
            vec3(0., 0.506, z),
            0.029,
            0.027,
            0.004,
            AGED,
        );
        b.block(vec3(0., 0.537, z), vec3(0.036, 0.076, 0.021), 0.005, AGED);
        b.pin(P + Z * side * 0.067, Z * side, 0.014, LIGHT);
    }
    b.disc(P, Z, 0.019, 0.133, IRON);
    // Enamel arc and fine graduation marks behind the red pointer.
    let at = |a: f32| P + rz(a) * Y * 0.148 - Z * 0.026;
    let path = (0..=28)
        .map(|i| at(-0.48 + i as f32 * 0.96 / 28.))
        .collect::<Vec<_>>();
    b.band(&path, Z, 0.019, 0.047, VERDIGRIS);
    for sign in [-1., 1.] {
        let border = path
            .clone()
            .into_iter()
            .map(|p| p + (p - P).with_z(0.).normalize() * sign * 0.023)
            .collect::<Vec<_>>();
        b.tube(&border, 0.0035, BRASS, 6);
    }
    for i in -8..=8 {
        let a = i as f32 * 0.052;
        let pos = at(a) + 0.011 * Z;
        let dir = rz(a) * Y;
        b.rod(
            pos - dir * 0.017,
            pos + dir * if i % 4 == 0 { 0.016 } else { -0.002 },
            0.00156,
            IVORY,
            5,
        );
    }
    for side in [-1., 1.] {
        b.rail(
            at(0.411 * side) - Y * 0.012,
            P - Z * 0.05,
            0.009,
            0.01,
            0.002,
            AGED,
        );
    }
}

fn beam(b: &mut Bench) {
    b.block(P, vec3(0.663, 0.026, 0.041), 0.006, BRASS);
    b.block(
        P + Y * 0.071 + Z * 0.065,
        vec3(0.481, 0.012, 0.015),
        0.0021,
        AGED,
    );
    for s in [-1., 1.] {
        let anchor = P + vec3(0.232 * s, 0.071, 0.);
        b.rod(anchor, anchor + Z * 0.07, 0.007, LIGHT, 10);
        let line = [
            (0., 0.017),
            (0.055, 0.074),
            (0.108, 0.075),
            (0.237, 0.071),
            (0.276, 0.056),
            (0.316, 0.012),
        ]
        .map(|(x, y)| P + vec3(x * s, y, 0.));
        b.tube(&line, 0.0079, BRASS, 9);
        for i in 1..=13 {
            let p = P + vec3(s * 0.021 * i as f32, 0.011, 0.021);
            b.rod(
                p,
                p - Y * if i % 3 == 0 { 0.022 } else { 0.011 },
                0.00153,
                EDGE,
                4,
            );
        }
        b.disc(pin_at(s), Z, 0.032, 0.043, AGED);
        b.disc(pin_at(s) + Z * 0.021, Z, 0.022, 0.011, VERDIGRIS);
        b.pin(pin_at(s) + Z * 0.027, Z, 0.013, BRASS);
        b.ring(pin_at(s) - Y * 0.027, X, 0.023, 0.0057, BRASS);
    }
    b.disc(P, Z, 0.042, 0.064, VERDIGRIS);
    b.at(P + Y * 0.086 + Z * 0.002, Quat::IDENTITY, |b| {
        let points = [(0.012, -0.067), (0., 0.083), (-0.012, -0.067)].map(|(x, y)| vec2(x, y));
        b.plate(O, &points, 0.009, 0.002, WINE);
        b.pin(Y * 0.053 + Z * 0.006, Z, 0.0065, LIGHT);
    });
}

fn chain(b: &mut Bench, a: Vec3, d: Vec3) {
    // Paired brass cables with contrasting barrel crimps.
    b.rod(a, d, 0.0029, BRASS, 7);
    let axis = (d - a).normalize();
    for t in [0.118, 0.31, 0.729, 0.923] {
        b.disc(a.lerp(d, t), axis, 0.0049, 0.014, AGED);
    }
}
fn pan(b: &mut Bench, s: f32) {
    let p = tray_at(s);
    b.at(p, Quat::IDENTITY, |b| {
        b.turn(
            O,
            Y,
            &[
                (0., -0.028),
                (0.064, -0.028),
                (0.102, -0.016),
                (0.129, 0.008),
                (0.136, 0.026),
                (0.133, 0.031),
                (0.126, 0.026),
                (0.101, 0.001),
                (0.067, -0.016),
                (0., -0.016),
            ],
            BRASS,
            44,
        );
        b.ring(Y * 0.029, Y, 0.132, 0.005, LIGHT);
        b.ring(-Y * 0.027, Y, 0.065, 0.006, AGED);
        b.disc(-Y * 0.009, Y, 0.092, 0.013, WINE);
        let link = Y * (DROP - 0.054);
        b.ring(link, Z, 0.014, 0.0037, AGED);
        for j in 0..3 {
            let u = ry(PI + 0.092 + s * 0.121 + TAU * j as f32 / 3.) * Z;
            let end = u * 0.132 + Y * 0.028;
            chain(b, link - Y * 0.01, end);
            b.pin(end, Y, 0.0079, AGED);
        }
        if s < 0. {
            for (x, z, r) in [
                (-0.038, -0.026, 0.045),
                (0.041, 0.019, 0.036),
                (-0.011, 0.058, 0.021),
            ] {
                b.at(vec3(x, -0.003, z), Quat::IDENTITY, |b| {
                    b.turn(
                        O,
                        Y,
                        &[
                            (0., 0.),
                            (r, 0.),
                            (r, 0.24 * r),
                            (0.83 * r, 0.38 * r),
                            (0.83 * r, 1.13 * r),
                            (0.36 * r, 1.21 * r),
                            (0.36 * r, 1.55 * r),
                            (0., 1.55 * r),
                        ],
                        IRON,
                        18,
                    );
                    b.disc(Y * (1.57 * r), Y, r * 0.47, r * 0.29, BRASS);
                    b.ring(Y * r * 0.887, Y, r * 0.825, r * 0.057, AGED);
                });
            }
        } else {
            let mut rng = Rng::new(51127);
            for (x, z, count, c) in [
                (-0.038, -0.028, 8, LIGHT),
                (0.026, -0.04, 5, BRASS),
                (-0.024, 0.034, 4, BRASS),
                (0.044, 0.017, 6, SILVER),
            ] {
                for i in 0..count {
                    let pos = vec3(
                        x + rng.range(-0.003, 0.003),
                        0.001 + 0.0077 * i as f32,
                        z + rng.range(-0.003, 0.003),
                    );
                    b.disc(pos, Y, 0.029, 0.0078, c.tint(rng.range(0.937, 1.031)));
                    if i + 1 == count {
                        b.ring(pos + Y * 0.0039, Y, 0.023, 0.0016, AGED);
                        b.at(pos + Y * 0.004, rx(-FRAC_PI_2), |b| {
                            b.star(O, 0.017, 5, AGED)
                        });
                    }
                }
            }
        }
    });
}
pub(super) fn make(b: &mut Bench) {
    pillar(b);
    b.joint(0, beam);
    b.joint(1, |b| pan(b, -1.));
    b.joint(2, |b| pan(b, 1.));
    b.joint(3, |b| {
        let p = P + Y * 0.071 + Z * 0.065;
        b.disc(p, X, 0.023, 0.047, WINE);
        for x in [-0.021, 0.021] {
            b.disc(p + X * x, X, 0.024, 0.006, BRASS);
        }
        b.pin(p + Z * 0.023, Z, 0.012, BRASS);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn hooks_track_the_beam() {
        for step in 0..=40 {
            let mut joints = Vec::new();
            pose(step as f32 * 0.17, step as f32 / 40., &mut joints);
            for (i, s) in [-1., 1.].into_iter().enumerate() {
                let end = pin_at(s);
                let hook = joints[i + 1].transform_point3(end);
                let center = joints[i + 1].transform_point3(tray_at(s));
                assert!(hook.distance(joints[0].transform_point3(end)) < 1e-6);
                assert!(((center - hook).length() - DROP).abs() < 1e-6);
            }
        }
    }
}
