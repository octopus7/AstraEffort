//! A clockwork planetary display. The radii and rates are chosen for a
//! readable tabletop mechanism, independent of astronomical scale.
use super::*;
const SKY: Finish = Finish(0x203252, Mat::Enamel);
const BLUE: Finish = Finish(0x283965, Mat::Wood);
const SUNSTONE: Finish = Finish(0xe97124, Mat::Planet);
const CORAL: Finish = Finish(0xbe4828, Mat::Planet);
const AZURE: Finish = Finish(0x318cbf, Mat::Planet);
const STRIPES: Finish = Finish(0xe2a56d, Mat::Planet);
const PEARL: Finish = Finish(0xe5d9c6, Mat::Planet);
pub(super) const SUN: Vec3 = vec3(0., 0.628, 0.);
const MOON: Vec3 = vec3(0.078, 0.031, -0.04);
// Arm collar, globe position, radius, initial longitude, rate, enamel.
const ARMS: [(f32, Vec3, f32, f32, f32, Finish); 3] = [
    (0.394, vec3(0., 0.55, 0.149), 0.031, 0.018, 0.793, CORAL),
    (0.321, vec3(0., 0.468, 0.272), 0.057, -1.486, 0.345, AZURE),
    (0.25, vec3(0., 0.383, 0.457), 0.073, 1.697, 0.126, STRIPES),
];

fn foot(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.253, 0.),
            (0.276, 0.012),
            (0.287, 0.026),
            (0.286, 0.042),
            (0.263, 0.059),
            (0.242, 0.076),
            (0.241, 0.128),
            (0.254, 0.141),
            (0.275, 0.151),
            (0.275, 0.163),
            (0.261, 0.174),
            (0., 0.174),
        ],
        BLUE,
        64,
    );
    for (y, r, h) in [
        (0.018, 0.282, 0.006),
        (0.044, 0.28, 0.008),
        (0.067, 0.253, 0.005),
        (0.133, 0.247, 0.007),
        (0.151, 0.274, 0.005),
        (0.173, 0.261, 0.006),
        (0.175, 0.224, 0.003),
        (0.175, 0.11, 0.004),
    ] {
        b.ring(Y * y, Y, r, h, BRASS);
    }
    for i in 0..24 {
        let q = ry(TAU * i as f32 / 24.);
        b.at(q * Z * 0.241 + Y * 0.101, q, |b| {
            if i % 2 == 0 {
                b.star(O, 0.023, 4, LIGHT);
            } else {
                b.pin(O, Z, 0.006, AGED);
                for y in [-0.013, 0.013] {
                    b.pin(Y * y, Z, 0.003, BRASS);
                }
            }
        });
        for j in 0..3 {
            b.at(O, q * ry(j as f32 * TAU / 72.), |b| {
                b.rod(
                    vec3(0., 0.175, 0.252),
                    vec3(0., 0.175, if j == 0 { 0.228 } else { 0.241 }),
                    0.0022,
                    LIGHT,
                    5,
                );
            });
        }
        if i % 2 == 0 {
            let p = q * Z * 0.178 + Y * 0.174;
            b.at(p, q * rx(-FRAC_PI_2), |b| {
                b.star(
                    O,
                    if i % 6 == 0 { 0.035 } else { 0.021 },
                    if i % 6 == 0 { 8 } else { 5 },
                    BRASS,
                )
            });
        }
    }
    b.turn(
        O,
        Y,
        &[
            (0.091, 0.173),
            (0.091, 0.19),
            (0.073, 0.203),
            (0.048, 0.215),
            (0.035, 0.234),
            (0.023, 0.237),
            (0.019, 0.449),
            (0.013, 0.463),
            (0.012, 0.565),
        ],
        BRASS,
        28,
    );
    b.ring(Y * 0.187, Y, 0.093, 0.005, LIGHT);
    b.ring(Y * 0.213, Y, 0.051, 0.006, AGED);
    for y in [0.286, 0.358, 0.431, 0.462] {
        b.disc(Y * y, Y, 0.028, 0.012, AGED);
        b.ring(Y * y, Y, 0.028, 0.003, BRASS);
    }
    // The winding key projects from the front of the pedestal.
    let p = vec3(0., 0.1, 0.238);
    b.disc(p, Z, 0.031, 0.022, BRASS);
    b.rod(p, p + Z * 0.081, 0.01, AGED, 16);
    let handle = p + Z * 0.082;
    for sign in [-1., 1.] {
        b.ring(
            handle + vec3(0.033, 0.009, 0.) * sign,
            Z,
            0.031,
            0.008,
            BRASS,
        );
    }
    b.disc(handle, Z, 0.013, 0.019, LIGHT);
}
fn arm(b: &mut Bench, i: usize) {
    let (y, p, r, _, _, _) = ARMS[i];
    let root = Y * y;
    let end = p.with_y(y);
    let counterweight = root - Z * (p.z * 0.32);
    b.disc(root, Y, 0.039, 0.052, SKY);
    for d in [-0.023, 0.023] {
        b.ring(root + Y * d, Y, 0.039, 0.005, BRASS);
    }
    b.rail(root, end, 0.023, 0.019, 0.003, AGED);
    b.rod(root + Y * 0.015, end + Y * 0.015, 0.0047, LIGHT, 10);
    b.tube(&[root - Z * 0.032, counterweight], 0.008, BRASS, 10);
    b.ball(counterweight, vec3(0.024, 0.024, 0.03), BRASS, 16);
    b.disc(end, Y, 0.021, 0.049, BRASS);
    b.pin(end - Y * 0.024, -Y, 0.014, LIGHT);
    b.rod(end, p, 0.0076, BRASS, 12);
    b.disc(p - Y * (r + 0.004), Y, 0.013, 0.022, AGED);
    b.ring(p - Y * (r + 0.004), Y, 0.012, 0.003, LIGHT);
    if i == 2 {
        // Flat annuli with dark gaps, fixed to the polar bearing.
        b.at(p, rz(-0.094) * rx(-0.339), |b| {
            for (r0, r1, c) in [
                (0.081, 0.093, AGED),
                (0.096, 0.11, BRASS),
                (0.114, 0.119, IVORY),
            ] {
                b.turn(
                    O,
                    Y,
                    &[
                        (r0, -0.002),
                        (r1, -0.002),
                        (r1, 0.002),
                        (r0, 0.002),
                        (r0, -0.002),
                    ],
                    c,
                    64,
                );
            }
            for j in 0..3 {
                let radial = ry(j as f32 * TAU / 3.) * Z;
                b.rod(radial * 0.07, radial * 0.117, 0.00165, LIGHT, 6);
            }
        });
    }
}
fn globe(b: &mut Bench, p: Vec3, r: f32, mat: Finish, kind: usize) {
    let from = b.m.vertices.len();
    b.ball(p, Vec3::splat(r), mat, if r < 0.05 { 24 } else { 44 });
    for v in &mut b.m.vertices[from..] {
        v.data = [v.n[0], v.n[1], v.n[2], kind as f32];
    }
}

fn lunar_arm(b: &mut Bench) {
    let p = ARMS[1].1;
    b.disc(p - Y * 0.092, Y, 0.012, 0.015, SKY);
    let close = p - Y * 0.092;
    let far = close + MOON.with_y(0.);
    b.rod(close, far, 0.0035, LIGHT, 8);
    b.rod(far, p + MOON, 0.0035, BRASS, 8);
    b.pin(far, -Y, 0.007, AGED);
    globe(b, p + MOON, 0.016, PEARL, 4);
}

pub(super) fn make(b: &mut Bench) {
    foot(b);
    b.joint(0, |b| globe(b, SUN, 0.104, SUNSTONE, 0));
    b.disc(SUN - Y * 0.105, Y, 0.033, 0.012, AGED);
    b.ring(SUN - Y * 0.101, Y, 0.032, 0.005, BRASS);
    b.pin(SUN + Y * 0.102, Y, 0.018, LIGHT);
    for (i, &(_, p, r, longitude, _, mat)) in ARMS.iter().enumerate() {
        b.at(O, ry(longitude), |b| {
            b.joint(1 + 2 * i, |b| arm(b, i));
            b.joint(2 + 2 * i, |b| globe(b, p, r, mat, i + 1));
            if i == 1 {
                b.joint(7, lunar_arm);
            }
        });
    }
}

fn spin(p: Vec3, a: f32) -> Mat4 {
    let q = ry(a);
    Mat4::from_rotation_translation(q, p - q * p)
}
pub(super) fn pose(t: f32, _: f32, out: &mut Vec<Mat4>) {
    out.push(spin(SUN, t * 0.15));
    for (i, &(_, p, _, a, speed, _)) in ARMS.iter().enumerate() {
        let orbit = Mat4::from_rotation_y(t * speed);
        out.push(orbit);
        out.push(orbit * spin(ry(a) * p, t * (1.3 - 0.29 * i as f32)));
    }
    let (_, p, _, a, speed, _) = ARMS[1];
    out.push(Mat4::from_rotation_y(t * speed) * spin(ry(a) * p, t * 1.4));
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut points = vec![];
    for i in 0..48 {
        let a = ry(TAU * i as f32 / 48.);
        for (r, y) in [
            (0.583, 0.433),
            (0.582, 0.329),
            (0.479, 0.217),
            (0.352, 0.532),
        ] {
            points.push(a * vec3(0., y, r));
        }
    }
    points
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_planets_follow_their_bearings() {
        for j in 0..=250 {
            let mut matrices = vec![];
            pose(j as f32 * 0.25, 0., &mut matrices);
            for (i, (_, p, _, a, _, _)) in ARMS.iter().enumerate() {
                let local = ry(*a) * *p;
                let mount = matrices[1 + 2 * i].transform_point3(local);
                let body = matrices[2 + 2 * i].transform_point3(local);
                assert!(mount.distance(body) < 0.00001);
                if i == 1 {
                    let satellite = matrices[7].transform_point3(ry(*a) * (*p + MOON));
                    assert!(((satellite - mount).length() - MOON.length()).abs() < 0.00001);
                }
            }
        }
    }
}
