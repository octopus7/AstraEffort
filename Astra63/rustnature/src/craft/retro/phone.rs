//! Rotary telephone with a pierced brass dial, splayed earpieces and
//! a continuous, helical cord. The number plate stays fixed as the dial winds.
use super::*;
const SHELL: Finish = Finish(0xba302b, Mat::Enamel);
const LACQUER: Finish = Finish(0xdf4632, Mat::Enamel);
const CHERRY: Finish = Finish(0x691b26, Mat::Enamel);
const ORIGIN: Vec3 = vec3(0., 0.086, 0.034);
const PITCH: f32 = -1.173;
const OUTER: f32 = 0.067;
const INNER: f32 = 0.037;
const R: f32 = 0.052;
const HOLE: f32 = 0.0111;
const STEP: f32 = 0.511;
fn radial(t: f32) -> Vec3 {
    vec3(t.cos(), t.sin(), 0.)
}
fn theta(i: usize) -> f32 {
    0.204 + STEP * i as f32
}
fn dial(b: &mut Bench) {
    b.disc(O, Z, 0.077, 0.013, CHERRY);
    b.disc(Z * 0.007, Z, 0.071, 0.007, CREAM);
    b.ring(Z * 0.007, Z, 0.073, 0.003, BRASS);
    for i in 0..10 {
        let p = R * radial(theta(i));
        b.label(
            p + Z * 0.011,
            ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"][i],
            0.0083,
            PLASTIC,
        );
    }
    b.disc(Z * 0.013, Z, INNER, 0.008, BRASS);
    b.disc(Z * 0.017, Z, 0.031, 0.005, PLASTIC);
    b.disc(Z * 0.02, Z, 0.026, 0.003, CREAM);
    b.label(Z * 0.022, "052-41", 0.0056, CHERRY);
    for s in [-1., 1.] {
        b.block(
            Z * 0.022 + Y * 0.006 * s,
            vec3(0.037, 0.001, 0.0006),
            0.00022,
            AGED,
        );
    }
    // Map each side of an annular sector to one arc of a round finger
    // hole. Both concentric walls are continuous across sector seams.
    b.joint(0, |b| {
        for i in 0..10 {
            let t = theta(i);
            let center = R * radial(t);
            let outer = |s: f32| {
                if s < 1. {
                    OUTER * radial(t + STEP * (s - 0.5))
                } else if s < 2. {
                    (OUTER + (INNER - OUTER) * (s - 1.)) * radial(t + STEP * 0.5)
                } else if s < 3. {
                    INNER * radial(t + STEP * (2.5 - s))
                } else {
                    (INNER + (OUTER - INNER) * (s - 3.)) * radial(t - STEP * 0.5)
                }
            };
            let hole = |u: f32| center + HOLE * radial(t - FRAC_PI_2 * 0.5 + TAU * u);
            for d in [0.0128, 0.0162] {
                b.surface(
                    [36, 1],
                    vec2(0.097, 0.008),
                    if d > 0.014 { Z } else { -Z },
                    |u, v| outer(4. * u).lerp(hole(u), v) + Z * d,
                    |_, _| BRASS,
                );
            }
            b.surface(
                [36, 1],
                vec2(0.067, 0.0034),
                O,
                |u, v| hole(1. - u) + Z * (0.0128 + v * 0.0034),
                |_, _| AGED,
            );
            b.ring(center + Z * 0.0161, Z, HOLE, 0.00079, LIGHT);
        }
        b.surface(
            [18, 1],
            vec2(0.064, 0.03),
            Z,
            |u, v| {
                radial(theta(0) + STEP * 9.5 + (TAU - 10. * STEP) * u)
                    * (INNER + (OUTER - INNER) * v)
                    + Z * 0.0162
            },
            |_, _| BRASS,
        );
        for r in [INNER, OUTER] {
            b.ring(Z * 0.0145, Z, r, 0.0022, LIGHT);
        }
    });
    let stop = radial(-0.52);
    b.rod(
        stop * 0.073 + Z * 0.007,
        stop * 0.073 + Z * 0.024,
        0.0048,
        STEEL,
        14,
    );
    b.rail(
        stop * 0.077 + Z * 0.024,
        stop * 0.042 + Z * 0.024,
        0.009,
        0.006,
        0.002,
        STEEL,
    );
}

fn base(b: &mut Bench) {
    b.block(Y * 0.014, vec3(0.214, 0.023, 0.235), 0.01, PLASTIC);
    b.block(Y * 0.032, vec3(0.226, 0.037, 0.245), 0.017, SHELL);
    let edge = |u: f32, h: f32| {
        let (x, z) = (TAU * u).sin_cos();
        let shape = |q: f32| q.abs().powf(0.481) * q.signum();
        let front = shape(z) * (0.121 - 0.009 * h);
        let y = 0.086 + (0.034 - front) * 0.419;
        vec3(
            shape(x) * (0.111 - 0.0127 * h),
            0.035 + h * (y - 0.035),
            front,
        )
    };
    b.surface([80, 8], vec2(0.821, 0.107), O, edge, |_, _| SHELL);
    b.surface(
        [80, 1],
        vec2(0.808, 0.1),
        Y,
        |u, v| edge(u, 1.).lerp(ORIGIN, v),
        |_, _| LACQUER,
    );
    let path = (0..=80)
        .map(|i| edge(i as f32 / 80., 1.))
        .collect::<Vec<_>>();
    b.tube(&path, 0.0031, LACQUER, 9);
    for s in [-1., 1.] {
        for z in [-0.094, -0.036] {
            b.block(
                vec3(s * 0.052, 0.151, z),
                vec3(0.029, 0.064, 0.021),
                0.009,
                SHELL,
            );
        }
        b.disc(vec3(s * 0.05, 0.147, -0.066), Y, 0.01, 0.031, PLASTIC);
    }
    b.at(ORIGIN, rx(PITCH), dial);
}
fn handle(b: &mut Bench) {
    let path = (0..=46)
        .map(|j| {
            let u = j as f32 / 23. - 1.;
            vec3(0.133 * u, 0.189 - 0.024 * u * u, -0.064)
        })
        .collect::<Vec<_>>();
    b.tube(&path, 0.02, LACQUER, 18);
    for side in [-1., 1.] {
        let p = vec3(side * 0.129, 0.164, -0.064);
        let n = vec3(-side * 0.332, -0.924, 0.196).normalize();
        b.turn(
            p,
            n,
            &[
                (0., -0.026),
                (0.02, -0.024),
                (0.033, -0.014),
                (0.036, 0.012),
                (0.043, 0.025),
                (0.042, 0.034),
                (0., 0.034),
            ],
            SHELL,
            36,
        );
        b.ring(p + n * 0.024, n, 0.042, 0.0027, CHERRY);
        b.turn(
            p,
            n,
            &[(0.041, 0.032), (0.04, 0.038), (0.031, 0.043), (0., 0.044)],
            LACQUER,
            36,
        );
        for i in 0..12 {
            let q = p + n * 0.044 + around(n, i as f32 * TAU / 12.) * 0.023;
            b.disc(q, n, 0.0036, 0.0017, CHERRY);
        }
    }
}
fn cord(b: &mut Bench) {
    let mut line = vec![
        vec3(-0.139, 0.165, -0.064),
        vec3(-0.169, 0.167, -0.064),
        vec3(-0.19, 0.161, -0.061),
    ];
    for i in 0..=424 {
        let u = i as f32 / 424.;
        let angle = TAU * 26. * u;
        let center = vec3(
            -0.193 - 0.034 * (u * PI).sin(),
            0.149 - 0.135 * (u * FRAC_PI_2).sin(),
            -0.057 + 0.127 * u * u,
        );
        let dir = vec3(0., 0.135 * FRAC_PI_2 * (u * FRAC_PI_2).cos(), -0.254 * u).normalize();
        line.push(center + 0.0095 * (X * angle.cos() + dir.cross(X) * angle.sin()));
    }
    line.extend([
        vec3(-0.177, 0.013, 0.091),
        vec3(-0.16, 0.024, 0.092),
        vec3(-0.146, 0.045, 0.079),
        vec3(-0.123, 0.06, 0.066),
        vec3(-0.099, 0.06, 0.06),
    ]);
    b.tube(&line, 0.0032, CHERRY, 8);
}
pub(super) fn make(b: &mut Bench) {
    base(b);
    handle(b);
    cord(b);
}
pub(super) fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    let u = if a < 0.379 {
        a / 0.379
    } else {
        (1. - a) / 0.621
    };
    let axis = rx(PITCH) * Z;
    let angle = -(theta(6) + 0.248) * u;
    let q = Quat::from_axis_angle(axis, angle);
    out.push(Mat4::from_rotation_translation(q, ORIGIN - q * ORIGIN));
}
