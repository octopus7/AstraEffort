//! Portable two-way stereo. The door carries the tape as the cassette lifts
//! clear of the capstans, the level meters relax, and the play key returns.
use super::*;
const CASE: Finish = Finish(0x9fb1bc, Mat::Enamel);
const ACCENT: Finish = Finish(0xf4562d, Mat::Enamel);
const PIVOT: Vec3 = vec3(0., 0.034, 0.082);
const PLAY: Vec3 = vec3(-0.023, 0.128, 0.076);
fn speaker(b: &mut Bench, p: Vec3, r: f32) {
    let point = |x: f32, y: f32| p + vec3(r * x, r * y, 0.);
    b.turn(
        p,
        Z,
        &[
            (0., 0.),
            (r, 0.),
            (r, 0.008),
            (r * 0.865, 0.008),
            (0., 0.003),
        ],
        PLASTIC,
        56,
    );
    b.ring(p + Z * 0.009, Z, 0.954 * r, r * 0.031, STEEL);
    b.ring(p + Z * 0.01, Z, 0.856 * r, r * 0.017, ACCENT);
    b.ring(p + Z * 0.008, Z, 0.751 * r, r * 0.083, DARK);
    b.turn(
        p,
        Z,
        &[(r * 0.72, 0.011), (r * 0.31, 0.008), (0., 0.007)],
        IRON,
        48,
    );
    b.ball(
        p + Z * 0.009,
        vec3(0.302 * r, 0.302 * r, 0.145 * r),
        STEEL,
        20,
    );
    if r > 0.05 {
        for i in 0..4 {
            let a = FRAC_PI_2 * (i as f32 + 0.5);
            b.pin(
                point(0.995 * a.cos(), 0.995 * a.sin()) + Z * 0.004,
                Z,
                r * 0.044,
                PLASTIC,
            );
        }
        for i in -6..=6 {
            let y = i as f32 * 0.117;
            let l = (0.897_f32.powi(2) - y * y).sqrt();
            let end = point(l, y) + Z * 0.013;
            let start = point(-l, y) + Z * 0.013;
            b.tube(
                &[
                    start,
                    start + vec3(0.009, 0., 0.011),
                    end + vec3(-0.009, 0., 0.011),
                    end,
                ],
                0.00112,
                CHARCOAL,
                6,
            );
        }
    }
}
fn tape(b: &mut Bench) {
    let p = PIVOT + Y * 0.036;
    b.block(p - Z * 0.006, vec3(0.117, 0.078, 0.013), 0.004, CHARCOAL);
    b.joint(0, |b| {
        b.block(p, vec3(0.107, 0.067, 0.014), 0.0026, PLASTIC);
        b.block(p + Z * 0.007, vec3(0.096, 0.054, 0.002), 0.0008, CREAM);
        b.block(p + Z * 0.009, vec3(0.09, 0.027, 0.002), 0.0008, PLASTIC);
        b.block(
            p + Z * 0.008 + Y * 0.023,
            vec3(0.094, 0.007, 0.001),
            0.0004,
            ACCENT,
        );
        b.label(p + Z * 0.009 - Y * 0.02, "MIX 01", 0.0051, CHARCOAL);
        let frame = p + Z * 0.013;
        for s in [-1., 1.] {
            b.block(
                frame + X * s * 0.055,
                vec3(0.009, 0.079, 0.012),
                0.0022,
                STEEL,
            );
            b.block(
                frame + Y * s * 0.036,
                vec3(0.113, 0.009, 0.012),
                0.0022,
                STEEL,
            );
        }
        b.glass(0.129, |b| {
            b.block(frame + Z * 0.003, vec3(0.107, 0.069, 0.002), 0.00097, STEEL)
        });
    });
    for i in 0..2 {
        let center = p + Z * 0.011 + X * (i as f32 * 2. - 1.) * 0.021;
        b.joint(i + 1, |b| {
            b.disc(center, Z, 0.0102, 0.002, CREAM);
            b.disc(center + Z * 0.001, Z, 0.0073, 0.002, CHARCOAL);
            for j in 0..6 {
                b.disc(
                    center + Z * 0.0017 + around(Z, j as f32 * TAU / 6.) * 0.0072,
                    Z,
                    0.0019,
                    0.0011,
                    CREAM,
                );
            }
        });
    }
}

fn controls(b: &mut Bench) {
    let scale = vec3(0., 0.205, 0.079);
    b.block(scale, vec3(0.324, 0.042, 0.009), 0.003, PLASTIC);
    for i in 0..77 {
        let c = if i % 10 == 0 { CREAM } else { CASE };
        b.block(
            scale + vec3((i as f32 - 38.) * 0.00392, 0.008, 0.005),
            vec3(0.00083, if i % 5 == 0 { 0.013 } else { 0.007 }, 0.0008),
            0.0003,
            c,
        );
    }
    for i in 0..8 {
        b.label(
            scale + vec3(-0.133 + 0.038 * i as f32, -0.009, 0.005),
            ["88", "91", "94", "96", "99", "101", "104", "108"][i],
            0.0066,
            IVORY,
        );
    }
    b.block(
        scale + vec3(0.013, 0., 0.006),
        vec3(0.0026, 0.036, 0.002),
        0.00086,
        ACCENT,
    );
    b.glass(0.122, |b| {
        b.block(scale + Z * 0.008, vec3(0.317, 0.039, 0.002), 0.00087, STEEL)
    });
    for i in 0..2 {
        let p = vec3(0.208 * (2. * i as f32 - 1.), 0.205, 0.073);
        b.disc(p, Z, 0.033, 0.009, PLASTIC);
        b.disc(p + Z * 0.014, Z, 0.027, 0.023, STEEL);
        b.ring(p + Z * 0.023, Z, 0.025, 0.0021, PLASTIC);
        b.at(p + Z * 0.026, rz(0.75 - i as f32 * 2.46), |b| {
            b.block(Y * 0.018, vec3(0.003, 0.014, 0.002), 0.00074, ACCENT)
        });
        let p = vec3(0.027 * (2. * i as f32 - 1.), 0.16, 0.077);
        b.block(p, vec3(0.053, 0.031, 0.012), 0.005, PLASTIC);
        b.block(p + Z * 0.006, vec3(0.047, 0.024, 0.003), 0.0014, CREAM);
        for k in 0..11 {
            b.block(
                p + Z * 0.008 + Y * 0.007 + X * 0.0036 * (k as f32 - 5.),
                vec3(0.0017, 0.004, 0.001),
                0.00042,
                if k > 7 { RED } else { PLASTIC },
            );
        }
        b.joint(3 + i, |b| {
            b.block(p + Z * 0.009, vec3(0.0018, 0.021, 0.002), 0.0005, RED)
        });
    }
    for i in 0..6 {
        let p = PLAY + X * 0.016 * (i as f32 - 1.);
        let key = |b: &mut Bench| {
            b.block(
                p,
                vec3(0.014, 0.016, 0.015),
                0.002,
                if i == 0 { ACCENT } else { PLASTIC },
            )
        };
        if i == 1 { b.joint(5, key) } else { key(b) }
    }
}
pub(super) fn make(b: &mut Bench) {
    b.block(Y * 0.124, vec3(0.498, 0.244, 0.137), 0.021, PLASTIC);
    b.block(
        vec3(0., 0.122, 0.053),
        vec3(0.492, 0.236, 0.041),
        0.013,
        CASE,
    );
    b.block(
        vec3(0., 0.123, -0.067),
        vec3(0.352, 0.129, 0.017),
        0.006,
        CHARCOAL,
    );
    for i in 0..11 {
        b.block(
            vec3(0., 0.102 + 0.006 * i as f32, -0.075),
            vec3(0.298, 0.003, 0.004),
            0.0011,
            IRON,
        );
    }
    for s in [-1., 1.] {
        speaker(b, vec3(0.149 * s, 0.092, 0.071), 0.081);
        b.block(
            vec3(0.142 * s, 0.003, 0.),
            vec3(0.052, 0.006, 0.099),
            0.003,
            PLASTIC,
        );
        b.block(
            vec3(0.152 * s, 0.273, 0.),
            vec3(0.014, 0.087, 0.022),
            0.006,
            STEEL,
        );
        b.disc(vec3(0.152 * s, 0.249, 0.), X, 0.019, 0.035, CHARCOAL);
        b.pin(vec3(0.17 * s, 0.249, 0.), s * X, 0.006, STEEL);
        b.label(vec3(0.137 * s, 0.176, 0.074), "STEREO", 0.0068, PLASTIC);
    }
    b.block(Y * 0.317, vec3(0.3184, 0.026, 0.03), 0.009, PLASTIC);
    b.block(Y * 0.324, vec3(0.29, 0.014, 0.025), 0.005, STEEL);
    for i in 0..6 {
        let p = vec3(-0.103 + i as f32 * 0.042, 0.247, 0.035);
        b.disc(p, Y, 0.014, 0.018, PLASTIC);
        b.disc(p + Y * 0.009, Y, 0.012, 0.003, STEEL);
    }
    tape(b);
    controls(b);
    b.label(vec3(0., 0.017, 0.074), "FM 808", 0.0086, PLASTIC);
}
fn pivot(p: Vec3, q: Quat) -> Mat4 {
    Mat4::from_rotation_translation(q, p - q * p)
}
pub(super) fn pose(t: f32, a: f32, out: &mut Vec<Mat4>) {
    let lift = pivot(PIVOT, rx(0.771 * a));
    // The spool is invariant under a sixth turn. Ease into the nearest
    // parked orientation without winding backwards through playback time.
    let step = TAU / 6.;
    let phase = (-t * 2.317 + step * 0.5).rem_euclid(step) - step * 0.5;
    let spin = phase * (1. - a);
    out.push(lift);
    for i in [-1., 1.] {
        let p = PIVOT + Y * 0.036 + X * i * 0.021;
        out.push(lift * pivot(p, rz(spin)));
    }
    for i in [-1., 1.] {
        let p = vec3(0.027 * i, 0.15, 0.086);
        let movement = 0.499 * (6.1 * t + i).sin() + 0.37 * (9.8 * t).cos();
        out.push(pivot(p, rz(movement * (1. - a) + a * 0.902)));
    }
    out.push(Mat4::from_translation(Z * (0.0062 * a)));
}
pub(super) fn sweep() -> Vec<Vec3> {
    [-0.061, 0.061]
        .map(|x| PIVOT + vec3(x, 0.053, 0.071))
        .to_vec()
}
