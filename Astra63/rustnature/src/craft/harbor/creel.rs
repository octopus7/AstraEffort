//! A slatted lobster pot. The half-hoops support a separate curved hatch.
//! Each twine funnels inwards from a D-shaped end to the smaller throat.
use super::*;
const TWINE: Finish = Finish(0x406457, Mat::Rope);
const OILED: Finish = Finish(0x77432e, Mat::Wood);
const LATH: Finish = Finish(0xc58549, Mat::Wood);
const SEAL: Finish = Finish(0x1a6969, Mat::Leather);
const SALT: Finish = Finish(0xede4ab, Mat::Cloth);
const FLOAT: Finish = Finish(0xdb4322, Mat::Enamel);
const W: f32 = 0.322;
const RISE: f32 = 0.12;
const LENGTH: f32 = 0.534;
const STEP: f32 = PI / 16.;
const SLOT: f32 = 0.259;
const LIMIT: f32 = STEP * 3.573;

fn arc(x: f32, angle: f32, r: f32) -> Vec3 {
    vec3(x, RISE + r * angle.cos(), r * angle.sin())
}
fn rib(b: &mut Bench, x: f32, r: f32, first: f32, last: f32, depth: f32, c: Finish) {
    let path = (0..=28)
        .map(|j| arc(x, first + (last - first) * j as f32 / 28., r))
        .collect::<Vec<_>>();
    b.band(&path, X, depth, 0.024, c);
}
fn slat(b: &mut Bench, a: f32, d: f32, at: f32, c: Finish) {
    let p = arc(0.5 * (a + d), at, W + 0.013);
    b.at(p, rx(at), |b| {
        b.block(O, vec3(d - a, 0.021, 0.041), 0.005, c)
    });
}
fn shell(b: &mut Bench) {
    for i in -4i32..=4 {
        b.block(
            vec3(0., 0.045, i as f32 * 0.072),
            vec3(1.108, 0.029, 0.061),
            0.004,
            LATH.tint(0.973 + 0.017 * i as f32),
        );
    }
    for x in [-LENGTH, -SLOT, SLOT, LENGTH] {
        b.block(vec3(x, 0.017, 0.), vec3(0.048, 0.034, 0.652), 0.007, OILED);
        rib(b, x, W - 0.006, -FRAC_PI_2, FRAC_PI_2, 0.042, OILED);
        for s in [-1., 1.] {
            b.block(
                vec3(x, 0.081, s * (W - 0.006)),
                vec3(0.042, 0.133, 0.026),
                0.005,
                OILED,
            );
        }
    }
    for s in [-1., 1.] {
        b.block(
            vec3(0., 0.069, W * s),
            vec3(1.132, 0.074, 0.034),
            0.005,
            OILED,
        );
        b.block(
            vec3(0., 0.083, (W + 0.017) * s),
            vec3(1.141, 0.029, 0.016),
            0.004,
            SEAL,
        );
    }
    for i in -8i32..=8 {
        let a = i as f32 * STEP;
        let c = LATH.tint(0.873 + 0.136 * (i as f32 * 2.433).sin());
        if i.abs() <= 3 {
            slat(b, -0.551, -SLOT, a, c);
            slat(b, SLOT, 0.551, a, c);
        } else {
            slat(b, -0.551, 0.551, a, c);
        }
        for x in [-LENGTH, -SLOT, SLOT, LENGTH] {
            if i.abs() <= 3 && x.abs() < 0.3 {
                continue;
            }
            b.pin(arc(x, a, W + 0.024), rx(a) * Y, 0.006, AGED);
        }
    }
    for s in [-1., 1.] {
        rib(b, LENGTH * s, W + 0.034, -FRAC_PI_2, FRAC_PI_2, 0.028, SEAL);
        rib(b, SLOT * s, W + 0.034, LIMIT, FRAC_PI_2, 0.027, SEAL);
        rib(b, SLOT * s, W + 0.034, -FRAC_PI_2, -LIMIT, 0.027, SEAL);
    }
}
fn hatch(b: &mut Bench) {
    let hinge = arc(0., -LIMIT, W + 0.038);
    for x in [-0.199, 0.199] {
        b.disc(hinge + X * x, X, 0.024, 0.086, AGED);
        b.at(hinge + X * x, rx(-LIMIT), |b| {
            b.block(-Z * 0.043, vec3(0.04, 0.016, 0.088), 0.004, AGED)
        });
    }
    b.hinge(hinge, -X, 1.943, |b| {
        for i in -3..=3 {
            let a = i as f32 * STEP;
            slat(
                b,
                -0.255,
                0.255,
                a,
                LATH.tint(if i % 2 == 0 { 1.079 } else { 0.943 }),
            );
            for s in [-1., 1.] {
                b.pin(arc(0.229 * s, a, W + 0.046), rx(a) * Y, 0.006, LIGHT);
            }
        }
        for x in [-0.23, 0.23] {
            rib(b, x, W + 0.033, -LIMIT, LIMIT, 0.035, OILED);
            b.at(hinge + X * x, rx(-LIMIT), |b| {
                b.block(Z * 0.027, vec3(0.03, 0.019, 0.051), 0.005, BRASS)
            });
        }
        let p = arc(0., STEP * 2., W + 0.021);
        b.at(p, rx(STEP * 2.), |b| {
            let line = (0..=12)
                .map(|i| {
                    let t = PI * i as f32 / 12.;
                    vec3(0.077 * t.cos(), 0.052 * t.sin(), 0.)
                })
                .collect::<Vec<_>>();
            b.tube(&line, 0.009, AGED, 9);
            for x in [-0.077, 0.077] {
                b.disc(X * x, Y, 0.017, 0.012, BRASS);
            }
        });
    });
}
const EYE: f32 = 0.218;
const THROAT: f32 = 0.091;
fn rim(a: f32) -> Vec3 {
    let (s, c) = a.sin_cos();
    let d = EYE - RISE;
    let round = -(c * d) + (W * W - d * d * s * s).sqrt();
    let bound = if EYE + c * round >= RISE {
        round
    } else {
        W / s.abs().max(0.0001)
    };
    let r = if c < 0. {
        bound.min((EYE - 0.056) / -c)
    } else {
        bound
    };
    vec3(LENGTH, EYE + r * c, r * s)
}
fn funnel(b: &mut Bench) {
    let eye = vec3(0.307, EYE, 0.);
    b.ring(eye, X, THROAT, 0.0087, TWINE);
    for i in 0..24 {
        let a = TAU * i as f32 / 24.;
        for s in [-1., 1.] {
            let path = (0..=10)
                .map(|j| {
                    let u = j as f32 / 10.;
                    let theta = a + u * s * 0.826;
                    let p = eye + rx(theta) * Y * THROAT;
                    rim(theta).lerp(p, u)
                })
                .collect::<Vec<_>>();
            b.tube(
                &path,
                0.0035,
                TWINE.tint(if s < 0. { 1.28 } else { 0.828 }),
                5,
            );
        }
    }
    for i in [0., 0.5] {
        let line = (0..=72)
            .map(|j| {
                let a = TAU * j as f32 / 72.;
                rim(a).lerp(eye + rx(a) * Y * THROAT, i)
            })
            .collect::<Vec<_>>();
        b.tube(&line, 0.005, TWINE, 6);
    }
}

fn float_line(b: &mut Bench) {
    let label = vec3(-0.321, 0.074, 0.489);
    let q = ry(0.31);
    b.at(label, q, |b| {
        b.turn(
            O,
            X,
            &[
                (0., -0.157),
                (0.027, -0.155),
                (0.062, -0.123),
                (0.074, -0.083),
                (0.074, 0.063),
                (0.064, 0.092),
                (0.039, 0.131),
                (0.011, 0.136),
                (0., 0.139),
            ],
            FLOAT,
            22,
        );
        b.disc(-X * 0.037, X, 0.075, 0.046, SALT);
        b.disc(X * 0.007, X, 0.076, 0.016, TWINE);
        b.disc(X * 0.146, X, 0.018, 0.03, AGED);
    });
    let path = [
        label + q * X * 0.157,
        vec3(-0.119, 0.051, 0.458),
        vec3(0.03, 0.017, 0.556),
        vec3(0.136, 0.017, 0.588),
        vec3(0.218, 0.017, 0.587),
        vec3(0.253, 0.02, 0.551),
        vec3(0.283, 0.04, 0.496),
        vec3(0.28, 0.109, 0.389),
        arc(SLOT, 1.267, 0.358),
    ];
    hawser(b, &path, 0.014, ROPE);
    for i in 0..3 {
        b.ring(
            arc(SLOT, 1.271 + i as f32 * 0.046, 0.351),
            rx(1.27) * Z,
            0.022,
            0.008,
            ROPE,
        );
    }
}
pub(super) fn make(b: &mut Bench) {
    shell(b);
    hatch(b);
    funnel(b);
    b.at(O, ry(PI), funnel);
    float_line(b);
}
