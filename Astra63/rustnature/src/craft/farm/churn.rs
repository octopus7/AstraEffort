//! Milk churn and a pair of returnable bottles. The domed lid slides
//! up the neck before swinging away to reveal the enamel-lined rim.
use super::*;
const TIN: Finish = Finish(0x9eaab6, Mat::Metal);
const MILK: Finish = Finish(0xfff5d6, Mat::Enamel);
const LINING: Finish = Finish(0x61788d, Mat::Metal);
const SEAL: Vec3 = vec3(0., 0.541, 0.);
fn bottle(b: &mut Bench, p: Vec3, c: Finish, amount: f32) {
    let profile = [
        (0., 0.),
        (0.042, 0.),
        (0.047, 0.009),
        (0.047, 0.135),
        (0.045, 0.157),
        (0.029, 0.188),
        (0.023, 0.197),
        (0.022, 0.232),
        (0., 0.232),
    ];
    b.glass(0.176, |b| {
        b.turn(p, Y, &profile, Finish(0xbedbd9, Mat::Enamel), 32)
    });
    let h = amount * 0.181;
    let mut body = vec![
        (0., 0.006),
        (0.041, 0.006),
        (0.043, 0.013),
        (0.043, 0.136_f32.min(h)),
    ];
    if h > 0.157 {
        body.extend([(0.041, 0.157), (0.033, h)]);
    }
    body.push((0., h));
    b.turn(p, Y, &body, MILK, 32);
    b.disc(p + Y * 0.233, Y, 0.028, 0.014, c);
    b.ring(p + Y * 0.227, Y, 0.029, 0.00198, STEEL);
    b.disc(p + vec3(0., 0.092, 0.046), Z, 0.029, 0.004, c);
    b.star(p + vec3(0., 0.092, 0.049), 0.019, 6, MILK);
}
fn cover(b: &mut Bench) {
    b.turn(
        SEAL,
        Y,
        &[
            (0., -0.034),
            (0.087, -0.034),
            (0.087, 0.003),
            (0.119, 0.005),
            (0.118, 0.016),
            (0.103, 0.029),
            (0.067, 0.038),
            (0., 0.039),
        ],
        TIN,
        36,
    );
    b.ring(SEAL + 0.012 * Y, Y, 0.119, 0.0041, LINING);
    b.tube(
        &[
            SEAL + vec3(-0.042, 0.033, 0.),
            SEAL + vec3(-0.04, 0.064, 0.),
            SEAL + vec3(0.04, 0.064, 0.),
            SEAL + vec3(0.042, 0.033, 0.),
        ],
        0.0067,
        IRON,
        9,
    );
}
pub(super) fn make(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.167, 0.),
            (0.171, 0.019),
            (0.169, 0.379),
            (0.166, 0.408),
            (0.151, 0.43),
            (0.104, 0.472),
            (0.101, 0.502),
            (0.117, 0.533),
            (0.116, 0.545),
            (0.101, 0.545),
            (0.092, 0.504),
            (0.093, 0.464),
            (0.154, 0.401),
            (0.159, 0.028),
            (0., 0.028),
        ],
        TIN,
        52,
    );
    b.disc(Y * 0.348, Y, 0.161, 0.009, MILK);
    for (r, y) in [
        (0.169, 0.024),
        (0.167, 0.083),
        (0.169, 0.357),
        (0.164, 0.406),
        (0.114, 0.54),
    ] {
        b.ring(Y * y, Y, r, 0.0064, if y < 0.11 { LINING } else { STEEL });
    }
    for n in [-X, X] {
        let p = Y * 0.395 + n * 0.166;
        b.block(p, vec3(0.013, 0.059, 0.117), 0.006, LINING);
        b.tube(
            &[
                p + Z * 0.049,
                p + Z * 0.044 + n * 0.045 + Y * 0.052,
                p - Z * 0.044 + n * 0.045 + Y * 0.052,
                p - Z * 0.049,
            ],
            0.0092,
            TIN,
            12,
        );
        for s in [-1., 1.] {
            b.pin(p + Z * 0.042 * s + n * 0.008 - Y * 0.016, n, 0.009, BRASS);
        }
    }
    let p = vec3(0., 0.223, 0.167);
    b.disc(p, Z, 0.086, 0.017, LINING);
    b.ring(p + Z * 0.009, Z, 0.08, 0.0041, MILK);
    b.label(p + Z * 0.011 + Y * 0.013, "DAIRY", 0.022, MILK);
    b.label(p + Z * 0.011 - Y * 0.031, "20 L", 0.014, MILK);
    b.joint(0, cover);
    bottle(b, vec3(0.212, 0., 0.163), PAINT, 0.97);
    bottle(b, vec3(0.306, 0., 0.071), BLUE, 0.632);
}
pub(super) fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    let u = smooth(0.28, 1., a);
    let rise = 0.093 * smooth(0., 0.396, a) + 0.109 * (PI * u).sin();
    out.push(Mat4::from_translation(vec3(-0.233 * u, rise, 0.)) * pivot(SEAL, rz(0.978 * u)));
}
pub(super) fn sweep() -> Vec<Vec3> {
    vec![vec3(-0.348, 0.711, 0.), vec3(-0.181, 0.829, 0.)]
}
