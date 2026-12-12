//! A stacked wooden hive. The roof tilts clear before a honey frame
//! comes up. Tiny wing beats and flight paths share the viewer's clock.
use super::*;
const HONEY: Finish = Finish(0xf5a138, Mat::Enamel);
const PALE: Finish = Finish(0xffe3ae, Mat::Wood);
const WAX: Finish = Finish(0xe68a20, Mat::Fruit);
const BEES: usize = 8;
const HINGE: Vec3 = vec3(0., 0.689, -0.239);
fn roof(b: &mut Bench) {
    b.block(Y * 0.706, vec3(0.666, 0.043, 0.526), 0.009, PALE);
    for s in [-1., 1.] {
        b.plate(
            vec3(0., 0.719, s * 0.226),
            &[vec2(-0.321, 0.), vec2(0.321, 0.), vec2(0., 0.163)],
            0.019,
            0.004,
            HONEY,
        );
        b.at(vec3(0.183 * s, 0.79, 0.), rz(-s * 0.445), |b| {
            for k in 0..8 {
                let p = vec3(0., 0., -0.252 + 0.072 * k as f32);
                b.block(
                    p,
                    vec3(0.419, 0.044, 0.071),
                    0.007,
                    BLUE.tint(0.821 + 0.121 * (k % 4) as f32),
                );
            }
        });
    }
    b.block(Y * 0.882, vec3(0.065, 0.04, 0.596), 0.014, TEAL);
}
fn frame(b: &mut Bench) {
    let p = vec3(0., 0.561, 0.092);
    b.block(p, vec3(0.486, 0.223, 0.024), 0.003, WAX);
    for s in [-1., 1.] {
        b.block(p + Y * 0.113 * s, vec3(0.521, 0.029, 0.056), 0.004, OAK);
        b.block(p + X * 0.244 * s, vec3(0.021, 0.227, 0.046), 0.004, OAK);
        for j in 0..6 {
            for i in 0..14 {
                let x = 0.032 * (i as f32 - 6.752 + 0.5 * (j % 2) as f32);
                let q = p + vec3(x, 0.0277 * (j as f32 - 2.5), 0.014 * s);
                let c = if (i + 17 * j * j) % 11 < 3 {
                    WAX.tint(0.689)
                } else {
                    HONEY
                };
                b.turn(
                    q,
                    Z * s,
                    &[
                        (0.0182, -0.004),
                        (0.0182, 0.005),
                        (0.0152, 0.005),
                        (0.0152, -0.001),
                        (0., -0.001),
                    ],
                    c,
                    6,
                );
            }
        }
    }
}
fn swarm(b: &mut Bench) {
    for i in 0..BEES {
        b.joint(2 + 3 * i, |b| {
            b.ball(O, vec3(0.012, 0.011, 0.02), HONEY, 10);
            b.ball(Z * 0.018, Vec3::splat(0.009), DARK, 9);
            for z in [-0.011, 0.001] {
                b.ring(Z * z, Z, 0.011 - 1.497 * z * z, 0.0027, DARK);
            }
        });
        for (j, s) in [-1., 1.].into_iter().enumerate() {
            b.joint(3 + i * 3 + j, |b| {
                b.glass(0.67, |b| {
                    b.ball(
                        vec3(s * 0.014, 0.009, 0.002),
                        vec3(0.016, 0.0026, 0.009),
                        LINEN,
                        8,
                    )
                })
            });
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    for x in [-0.223, 0.223] {
        for z in [-0.171, 0.171] {
            b.block(vec3(x, 0.069, z), vec3(0.069, 0.138, 0.066), 0.008, WALNUT);
        }
    }
    b.block(
        Y * 0.142 + Z * 0.031,
        vec3(0.651, 0.046, 0.557),
        0.009,
        TEAL,
    );
    b.block(Y * 0.181, vec3(0.551, 0.035, 0.412), 0.003, DARK);
    for j in 0..3 {
        let c = [
            PALE,
            Finish(0xe29932, Mat::Wood),
            Finish(0x72aa99, Mat::Wood),
        ][j];
        let p = Y * (0.273 + 0.165 * j as f32);
        if j == 0 {
            b.block(p, vec3(0.564, 0.161, 0.419), 0.006, c);
        }
        for sign in [-1., 1.] {
            b.block(p + Z * sign * 0.222, vec3(0.584, 0.161, 0.027), 0.005, c);
            b.block(p + X * sign * 0.278, vec3(0.027, 0.16, 0.433), 0.004, c);
            b.block(p + X * sign * 0.294, vec3(0.031, 0.029, 0.162), 0.007, OAK);
            b.block(
                p + X * sign * 0.221 + Z * 0.236,
                vec3(0.017, 0.076, 0.009),
                0.004,
                AGED,
            );
        }
        b.label(
            p + Z * 0.237,
            ["APIARY", "GOLD", "07"][j],
            0.041,
            if j == 0 { TEAL } else { PALE },
        );
    }
    for i in 0..6 {
        if i != 4 {
            b.block(
                vec3(0., 0.656, -0.168 + 0.066 * i as f32),
                vec3(0.509, 0.034, 0.057),
                0.006,
                OAK,
            );
        }
    }
    b.joint(0, roof);
    b.joint(1, frame);
    swarm(b);
}
fn by(t: f32, i: usize) -> Vec3 {
    let u = i as f32 * 3.731;
    let a = t * 1.707 + u;
    vec3(
        0.421 * a.sin(),
        0.319 + 0.18 * (a * 1.61 + u).sin() + 0.016 * (a * 11.).cos(),
        0.381 + 0.093 * (2. * a + u).cos(),
    )
}
pub(super) fn pose(t: f32, a: f32, out: &mut Vec<Mat4>) {
    out.push(pivot(HINGE, rx(-1.34 * smooth(0., 0.58, a))));
    out.push(Mat4::from_translation(Y * (0.334 * smooth(0.42, 1., a))));
    for i in 0..BEES {
        let p = by(t, i);
        let d = (by(t + 0.011, i) - by(t - 0.011, i)).normalize();
        let q = ry(d.x.atan2(d.z)) * rx(-0.267 * d.y);
        out.push(Mat4::from_rotation_translation(q, p));
        for s in [-1., 1.] {
            let wing = rz(s * (0.273 + 0.741 * (66. * t + i as f32).sin()));
            out.push(Mat4::from_rotation_translation(q * wing, p));
        }
    }
}
pub(super) fn sweep() -> Vec<Vec3> {
    vec![
        vec3(-0.463, 0.135, 0.489),
        vec3(0.463, 0.52, 0.489),
        vec3(-0.36, 1.254, -0.343),
        vec3(0.36, 1.254, -0.343),
    ]
}
