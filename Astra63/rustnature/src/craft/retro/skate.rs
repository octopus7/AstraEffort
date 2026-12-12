//! High-top quad skate with a shaped vamp, patterned side panels,
//! individual eyelets and a continuous lace over the tongue.
use super::*;
const ROSE: Finish = Finish(0xf05874, Mat::Leather);
const PLUM: Finish = Finish(0x6a315b, Mat::Leather);
const FOAM: Finish = Finish(0xffeccc, Mat::Leather);
const SEA: Finish = Finish(0x2fbab8, Mat::Enamel);
const RUBBER: Finish = Finish(0xed5b68, Mat::Enamel);
const R: f32 = 0.032;
const TRUCKS: [f32; 2] = [-0.079, 0.085];
/// (height, half width, front, back) at each break in the silhouette.
const FORM: [[f32; 4]; 14] = [
    [0.076, 0.046, 0.155, -0.118],
    [0.081, 0.051, 0.159, -0.122],
    [0.089, 0.055, 0.161, -0.122],
    [0.099, 0.056, 0.163, -0.123],
    [0.118, 0.056, 0.159, -0.124],
    [0.132, 0.055, 0.145, -0.125],
    [0.14, 0.054, 0.11, -0.125],
    [0.154, 0.053, 0.069, -0.123],
    [0.172, 0.051, 0.028, -0.12],
    [0.193, 0.049, 0.003, -0.118],
    [0.219, 0.049, -0.003, -0.119],
    [0.257, 0.052, 0.001, -0.124],
    [0.278, 0.054, 0.004, -0.126],
    [0.287, 0.052, 0.002, -0.124],
];
fn form(t: f32) -> Vec4 {
    let k = t.clamp(0., 13.).floor() as usize;
    let u = t - k as f32;
    let p = |i: usize| Vec4::from_array(FORM[i.min(13)]);
    let a = p(k);
    let b = p(k + 1);
    let m0 = (b - p(k.saturating_sub(1))) * 0.5;
    let m1 = (p(k + 2) - a) * 0.5;
    a + u * (m0 + u * (3. * (b - a) - 2. * m0 - m1 + u * (2. * (a - b) + m0 + m1)))
}
fn boot(angle: f32, t: f32, offset: f32) -> Vec3 {
    let v = form(t);
    let (x, z) = angle.sin_cos();
    let power = |v: f32| v.signum() * v.abs().powf(0.808);
    let w = (v.y + offset) * (1. + 0.071 * z * (1. - (t / 10.).min(1.)));
    let depth = (v.z - v.w) * 0.5;
    let toe = 0.0089 * z.max(0.).powi(4) * (1. - (t / 4.).min(1.));
    vec3(
        w * power(x),
        v.x + toe,
        (depth + offset) * power(z) + (v.z + v.w) * 0.5,
    )
}
fn waist(b: &mut Bench, t0: f32, t1: f32, offset: f32, c: Finish) {
    b.surface(
        [52, ((t1 - t0) * 4.).ceil() as usize],
        vec2(0.417, 0.021 * (t1 - t0)),
        O,
        |u, v| boot(u * TAU, t0 + (t1 - t0) * v, offset),
        |_, _| c,
    );
}

fn shell(b: &mut Bench) {
    waist(b, 0., 2., 0., PLUM);
    waist(b, 1.11, 2.29, 0.0012, FOAM);
    waist(b, 2., 13., 0., ROSE);
    waist(b, 11.31, 12.52, 0.0013, SEA);
    waist(b, 12.52, 13., 0.00071, FOAM);
    for (t, r, c) in [
        (0., 0., PLUM),
        (13., 0., PLUM),
        (12.61, 0.001, FOAM),
        (2.1, 0.0015, FOAM),
    ] {
        let path: Vec<_> = (0..=72).map(|i| boot(TAU * i as f32 / 72., t, r)).collect();
        b.tube(&path, if t == 13. { 0.005 } else { 0.0019 }, c, 10);
        if t == 0. {
            b.surface(
                [52, 1],
                vec2(0.551, 0.067),
                -Y,
                |u, v| boot(TAU * u, t, 0.).lerp(Y * 0.076, v),
                |_, _| c,
            );
        }
    }
    b.surface(
        [52, 8],
        vec2(0.336, 0.115),
        O,
        |u, v| boot((1. - u) * TAU, 9. + 4. * v, -0.004),
        |_, v| PLUM.tint(0.22 + v * 0.74),
    );
    b.ball(vec3(0., 0.201, -0.059), vec3(0.045, 0.021, 0.056), DARK, 18);
    for side in [-1., 1.] {
        for (i, c) in [CREAM, SEA, PLUM].into_iter().enumerate() {
            b.surface(
                [32, 3],
                vec2(0.189, 0.012),
                X * side,
                |u, v| {
                    let s = u * u * (3. - 2. * u);
                    let t = 4.11 + 4.32 * s + 0.73 * i as f32 + v * 0.61;
                    boot(side * (0.621 + 1.829 * u), t, 0.00131)
                },
                |_, _| c,
            );
        }
        let p = boot(side * FRAC_PI_2, 10.39, 0.00191);
        b.at(p, ry(side * FRAC_PI_2), |b| {
            b.disc(O, Z, 0.0171, 0.0051, PLUM);
            b.star(0.003 * Z, 0.014, 5, CREAM);
        });
    }
}
fn lace(b: &mut Bench) {
    let row = |i: usize| 6.097 + i as f32 * 0.836;
    let edge = |s: f32, t: f32| boot(s * 0.463, t, 0.002);
    b.surface(
        [12, 32],
        vec2(0.048, 0.184),
        Z,
        |u, v| boot((u - 0.5) * 0.94, 5.901 + 7.02 * v, 0.00111),
        |_, _| PLUM,
    );
    for sign in [-1., 1.] {
        let seam = (0..=50)
            .map(|j| edge(sign, 5.919 + 7. * j as f32 / 50.))
            .collect::<Vec<_>>();
        b.tube(&seam, 0.0027, PLUM, 8);
        for i in 0..=7 {
            let t = row(i);
            let a = edge(sign, t);
            let outward = (edge(sign, t + 0.02) - edge(sign, t - 0.02))
                .normalize()
                .cross(-X);
            b.ring(a + outward * 0.002, outward, 0.0044, 0.0017, BRASS);
            if i == 7 {
                continue;
            }
            let path = (0..=16)
                .map(|j| {
                    let v = j as f32 / 16.;
                    let s = sign * (1. - 2. * v);
                    let u = t + v * 0.836;
                    let gap = (0.008 + sign * 0.0026) * (PI * v).sin();
                    edge(s, u) + outward * 0.003 + Z * gap + Y * gap * 0.69
                })
                .collect::<Vec<_>>();
            b.tube(&path, 0.00256, FOAM, 8);
        }
        let p = edge(0., row(7)) + Z * 0.009;
        let mut path = vec![edge(sign, row(7)), p];
        for i in 1..=30 {
            let u = i as f32 / 30.;
            path.push(
                p + vec3(
                    sign * 0.062 * (PI * u).sin(),
                    0.014 * (u * TAU).sin() + 0.01 * (u * PI).sin(),
                    0.014 * (u * PI).sin(),
                ),
            );
        }
        path.extend([
            p + vec3(0.031 * sign, -0.024, 0.016),
            p + vec3(0.052 * sign, -0.055, 0.011),
        ]);
        b.tube(&path, 0.00231, FOAM, 8);
        b.ball(p, Vec3::splat(0.005), FOAM, 10);
    }
}

fn wheel(b: &mut Bench, p: Vec3, n: Vec3) {
    b.turn(
        p,
        n,
        &[
            (0., -0.017),
            (0.026, -0.017),
            (R, -0.012),
            (R, 0.012),
            (0.028, 0.017),
            (0.017, 0.017),
            (0.016, 0.011),
            (0., 0.011),
        ],
        SEA,
        40,
    );
    b.ring(p + n * 0.017, n, 0.0237, 0.0014, CREAM);
    // Off-centre sidewall marks reveal spin even in a small preview.
    for (start, end, color) in [
        (0.239, 1.89, CREAM),
        (2.21, 2.738, RUBBER),
        (3.29, 3.66, PLUM),
    ] {
        let stripe = (0..=17)
            .map(|i| {
                let t = start + (end - start) * i as f32 / 17.;
                p + n * 0.0167 + around(n, t) * 0.0197
            })
            .collect::<Vec<_>>();
        b.tube(&stripe, 0.00184, color, 8);
    }
    b.disc(p + n * 0.013, n, 0.015, 0.006, PLASTIC);
    for i in 0..5 {
        b.disc(
            p + n * 0.016 + around(n, TAU * i as f32 / 5.) * 0.011,
            n,
            0.0026,
            0.0015,
            RUBBER,
        );
    }
    b.disc(p + n * 0.017, n, 0.0086, 0.004, STEEL);
    b.rod(p + n * 0.018, p + n * 0.021, 0.0061, BRASS, 6);
}
pub(super) fn make(b: &mut Bench) {
    shell(b);
    lace(b);
    b.block(
        vec3(0., 0.073, 0.006),
        vec3(0.07, 0.011, 0.224),
        0.005,
        STEEL,
    );
    for z in TRUCKS {
        let p = vec3(0., R, z);
        b.rod(p - X * 0.063, p + X * 0.063, 0.0076, STEEL, 12);
        b.disc(p + Y * 0.009, Y, 0.016, 0.027, PLASTIC);
        b.disc(p + Y * 0.028, Y, 0.019, 0.017, BRASS);
        b.rod(p, p + Y * 0.04 - Z * 0.028 * z.signum(), 0.009, IRON, 10);
        b.hinge(p, X, TAU * 0.739, |b| {
            for n in [-X, X] {
                wheel(b, p + n * 0.057, n)
            }
        });
    }
    let p = vec3(0., 0.078, 0.121);
    let n = vec3(0., -0.882, 0.472).normalize();
    b.rod(p, p + n * 0.044, 0.01, PLASTIC, 10);
    b.turn(
        p,
        n,
        &[
            (0., 0.035),
            (0.017, 0.035),
            (0.026, 0.054),
            (0.024, 0.061),
            (0., 0.061),
        ],
        RUBBER,
        26,
    );
    b.ring(p + n * 0.06, n, 0.016, 0.0023, PLUM);
}
