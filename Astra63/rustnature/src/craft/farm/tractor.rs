//! A narrow-track tractor with chevron treads, enamel body panels and
//! a geared steering wheel. Both front tyres turn around a common centre.
use super::*;
const TIRE: Finish = Finish(0x24222a, Mat::Leather);
const TREAD: Finish = Finish(0x39353d, Mat::Leather);
const PALE: Finish = Finish(0xffdaa1, Mat::Enamel);
const SHADE: Finish = Finish(0x8c2625, Mat::Enamel);
const FRONT: f32 = 1.014;
const REAR: f32 = -0.943;
const TRACK: f32 = 0.721;
const DRIVER: Vec3 = vec3(0., 1.451, -0.347);
fn wheel(b: &mut Bench, p: Vec3, n: Vec3, r: f32, half: f32) {
    let k = r * 0.944;
    let profile = [
        (0.479, -1.),
        (0.702, -1.047),
        (0.894, -0.877),
        (0.961, -0.62),
        (1., 0.),
        (0.961, 0.62),
        (0.894, 0.877),
        (0.702, 1.047),
        (0.479, 1.),
        (0.479, -1.),
    ];
    b.turn(p, n, &profile.map(|(x, y)| (k * x, half * y)), TIRE, 48);
    let count = if r > 0.6 { 22 } else { 17 };
    for i in 0..count {
        for s in [-1., 1.] {
            let d = around(n, TAU * (i as f32 + s * 0.11) / count as f32);
            let start = p + d * (r * 0.962) - n * s * half * 0.042;
            let end = p + d * (r * 0.89) + s * n * half * 0.893 + d.cross(n) * (0.151 * r);
            b.rail(start, end, r * 0.098, r * 0.094, r * 0.019, TREAD);
        }
    }
    let face = p + n * half;
    b.disc(p, n, r * 0.497, half * 1.773, PALE);
    b.ring(face, n, r * 0.474, r * 0.043, PALE);
    b.ring(face, n, r * 0.784, r * 0.016, TIRE);
    b.disc(face - n * half * 0.126, n, r * 0.392, half * 0.233, PAINT);
    b.disc(face, n, r * 0.197, half * 0.572, SHADE);
    for j in 0..8 {
        let h = face + around(n, j as f32 * TAU / 8.) * 0.282 * r;
        b.rod(h, h + n * 0.039, r * 0.037, STEEL, 6);
    }
    b.pin(face + 0.297 * n * half, n, r * 0.082, BRASS);
}
fn wheelbase(b: &mut Bench) {
    b.block(vec3(0., 0.636, 0.), vec3(0.56, 0.25, 2.866), 0.071, IRON);
    b.rod(
        vec3(0., 0.631, FRONT),
        vec3(0., 0.427, FRONT),
        0.176,
        IRON,
        14,
    );
    b.disc(vec3(0., 0.427, FRONT), X, 0.078, 1.478, IRON);
    b.disc(vec3(0., 0.73, REAR), X, 0.146, 1.612, DARK);
    for (j, s) in [-1., 1.].into_iter().enumerate() {
        wheel(b, vec3(s * 0.797, 0.73, REAR), X * s, 0.73, 0.218);
        b.joint(j, |b| {
            wheel(b, vec3(s * TRACK, 0.427, FRONT), X * s, 0.427, 0.124)
        });
        b.block(
            vec3(s * 0.479, 1.147, REAR),
            vec3(0.063, 0.822, 1.142),
            0.03,
            SHADE,
        );
        let path = (0..=23)
            .map(|i| {
                let a = 0.556 + i as f32 * 1.978 / 23.;
                vec3(s * 0.633, 0.731 + 0.856 * a.sin(), REAR + 0.856 * a.cos())
            })
            .collect::<Vec<_>>();
        b.band(&path, X, 0.359, 0.067, PAINT);
        let edge = path.iter().map(|&p| p + X * s * 0.173).collect::<Vec<_>>();
        b.tube(&edge, 0.028, PALE, 9);
        b.block(
            vec3(s * 0.472, 0.463, -0.112),
            vec3(0.431, 0.069, 0.323),
            0.029,
            IRON,
        );
        for i in 0..5 {
            b.block(
                vec3(s * 0.486, 0.502, 0.059 * i as f32 - 0.223),
                vec3(0.369, 0.019, 0.022),
                0.008,
                STEEL,
            );
        }
    }
}
fn bonnet(b: &mut Bench) {
    b.block(
        vec3(0., 0.876, 0.723),
        vec3(0.709, 0.46, 1.566),
        0.076,
        SHADE,
    );
    b.block(
        vec3(0., 1.188, 0.697),
        vec3(0.828, 0.474, 1.681),
        0.148,
        PAINT,
    );
    b.block(
        vec3(0., 1.046, 1.472),
        vec3(0.735, 0.732, 0.158),
        0.076,
        PALE,
    );
    b.block(
        vec3(0., 1.034, 1.545),
        vec3(0.613, 0.581, 0.049),
        0.022,
        DARK,
    );
    for i in 0..12 {
        b.block(
            vec3((i as f32 - 5.5) * 0.047, 1.034, 1.577),
            vec3(0.023, 0.541, 0.028),
            0.01,
            STEEL,
        );
    }
    b.block(vec3(0., 0.641, 1.631), vec3(1.12, 0.16, 0.208), 0.041, IRON);
    b.disc(vec3(0., 1.206, 1.608), Z, 0.111, 0.049, PAINT);
    b.star(vec3(0., 1.206, 1.635), 0.087, 5, BRASS);
    for s in [-1., 1.] {
        let p = vec3(0.446 * s, 1.213, 1.374);
        b.disc(p, Z, 0.127, 0.193, IRON);
        b.ring(p + Z * 0.097, Z, 0.109, 0.017, BRASS);
        b.ball(p + Z * 0.099, vec3(0.099, 0.099, 0.023), PALE, 16);
        b.at(vec3(s * 0.41, 1.234, 0.537), ry(s * FRAC_PI_2), |b| {
            b.block(O, vec3(1.139, 0.081, 0.032), 0.014, PALE);
            b.label(Z * 0.021, "R  36", 0.062, IRON);
            for i in 0..8 {
                b.block(
                    vec3(s * (0.719 - i as f32 * 0.053), -0.133, -0.006),
                    vec3(0.02, 0.118, 0.042),
                    0.009,
                    IRON,
                );
            }
        });
        for i in 0..6 {
            b.disc(
                vec3(s * 0.359, 0.845, 0.214 + i as f32 * 0.172),
                Y,
                0.071,
                0.262,
                IRON,
            );
        }
    }
    let p = vec3(0.206, 1.391, 0.558);
    b.turn(
        p,
        Y,
        &[
            (0.076, 0.),
            (0.076, 0.108),
            (0.053, 0.119),
            (0.053, 0.288),
            (0.081, 0.319),
            (0.081, 0.685),
            (0.049, 0.71),
            (0.049, 0.822),
            (0.037, 0.821),
            (0.037, 0.73),
        ],
        DARK,
        16,
    );
    b.ring(p + Y * 0.652, Y, 0.083, 0.009, IRON);
    b.disc(vec3(-0.193, 1.456, 0.497), Y, 0.069, 0.122, IRON);
}

fn seat(b: &mut Bench) {
    let p = vec3(0., 1.031, -0.966);
    b.disc(p - Y * 0.204, Y, 0.117, 0.431, IRON);
    b.block(p, vec3(0.658, 0.136, 0.566), 0.061, EDGE);
    b.block(p + Y * 0.051, vec3(0.609, 0.112, 0.497), 0.054, LEATHER);
    b.at(p + vec3(0., 0.202, -0.267), rx(-0.291), |b| {
        b.block(O, vec3(0.671, 0.447, 0.109), 0.052, EDGE);
        b.block(Z * 0.033, vec3(0.597, 0.393, 0.116), 0.056, LEATHER);
    });
    let axis = vec3(0., 0.797, -0.604).normalize();
    b.rod(DRIVER - axis * 0.564, DRIVER, 0.028, STEEL, 12);
    b.joint(2, |b| {
        b.ring(DRIVER, axis, 0.249, 0.021, DARK);
        b.disc(DRIVER, axis, 0.059, 0.077, IRON);
        for i in 0..3 {
            b.rod(
                DRIVER,
                DRIVER + around(axis, i as f32 * TAU / 3.) * 0.249,
                0.0131,
                STEEL,
                7,
            );
        }
        b.ball(
            DRIVER + around(axis, 1.29) * 0.242,
            Vec3::splat(0.039),
            DARK,
            12,
        );
    });
    let lever = vec3(0.311, 1.086, -0.443);
    b.rod(lever, vec3(0.191, 0.698, -0.338), 0.021, IRON, 7);
    b.ball(lever, Vec3::splat(0.046), BRASS, 11);
}
pub(super) fn make(b: &mut Bench) {
    wheelbase(b);
    bonnet(b);
    seat(b);
}
fn turn(s: f32, a: f32) -> f32 {
    let curvature = a / 2.753;
    ((FRONT - REAR) * curvature).atan2(1. - s * TRACK * curvature)
}
pub(super) fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    for s in [-1., 1.] {
        out.push(pivot(vec3(s * TRACK, 0.427, FRONT), ry(turn(s, a))));
    }
    let axis = vec3(0., 0.797, -0.604).normalize();
    out.push(pivot(
        DRIVER,
        Quat::from_axis_angle(axis, turn(0., a) * -6.614),
    ));
}
#[test]
fn wheel_normals_intersect_at_the_same_rear_axle_point() {
    for i in 1..101 {
        let a = i as f32 / 100.;
        for s in [-1., 1.] {
            let distance = s * TRACK + (FRONT - REAR) / turn(s, a).tan();
            assert!((distance * a - 2.753).abs() < 1e-5);
        }
    }
}
