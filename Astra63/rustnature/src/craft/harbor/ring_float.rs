//! Cork life ring. The grab line has four independent scallops and
//! passes through the leather loops on top of the reflective strips.
use super::*;
const ORANGE: Finish = Finish(0xf0572a, Mat::Canvas);
const ECRU: Finish = Finish(0xfff4d1, Mat::Cloth);
const DARK_RED: Finish = Finish(0xaf321f, Mat::Leather);
const CORD: Finish = Finish(0xffd491, Mat::Rope);
const R: f32 = 0.306;
const T: f32 = 0.098;

fn rim(turn: f32, cross: f32, extra: f32) -> Vec3 {
    let (s, d) = cross.sin_cos();
    let r = R + (T + extra) * d;
    let z = (0.858 * T + extra) * s;
    rz(turn) * vec3(0., r, z)
}

fn strip(b: &mut Bench, angle: f32, span: f32, offset: f32, c: Finish) {
    let segments = ((span / TAU * 112.).ceil() as usize).max(2);
    let at = |u: f32, v: f32| rim(angle + (u - 0.5) * span, v * TAU, offset);
    b.surface([segments, 22], vec2(span * R, TAU * T), O, at, |_, _| c);
    if offset > 0. {
        for side in [-1., 1.] {
            let a = angle + side * span * 0.5;
            b.surface(
                [1, 22],
                vec2(offset, TAU * T),
                rz(a) * -X * side,
                |u, v| rim(a, v * TAU, u * offset),
                |_, _| c.tint(0.82),
            );
        }
    }
}

fn loop_strap(b: &mut Bench) {
    for s in [-1., 1.] {
        let points = (0..=18)
            .map(|i| {
                let t = i as f32 / 18.;
                let p = rim(0., s * (1.354 - 1.354 * t), 0.009);
                p + Y * 0.038 * t.powi(6)
            })
            .collect::<Vec<_>>();
        b.band(&points, X, 0.069, 0.007, DARK_RED);
        for x in [-0.022, 0.022] {
            b.pin(
                points[1] + vec3(x, 0., s * 0.003),
                vec3(0., 0.302, s).normalize(),
                0.0068,
                LIGHT,
            );
        }
        b.rod(
            points[0] + X * 0.032,
            points[0] - X * 0.032,
            0.0035,
            LEATHER,
            6,
        );
    }
}
pub(super) fn make(b: &mut Bench) {
    strip(b, 0., TAU, 0., ORANGE);
    for (r, d) in [(R - T, 0.0036), (R + T, 0.0038)] {
        b.ring(O, Z, r, d, DARK_RED);
    }
    for j in 0..4 {
        let a = PI * 0.25 + j as f32 * FRAC_PI_2;
        strip(b, a, 0.448, 0.0049, ECRU);
        for s in [-1., 1.] {
            strip(
                b,
                a + s * 0.187,
                0.016,
                0.0066,
                Finish(0xd9bd92, Mat::Cloth),
            );
        }
        b.at(O, rz(a), loop_strap);
        let rope = (0..=48)
            .map(|k| {
                let u = k as f32 / 48.;
                let t = (u * PI).sin().powi(2);
                let radius = R + T + 0.024 + (0.060 + 0.008 * j as f32) * t;
                let dir = rz(a + u * FRAC_PI_2);
                dir * Y * radius + Z * (0.022 * t * (j as f32 * 1.772 + u).sin())
            })
            .collect::<Vec<_>>();
        hawser(b, &rope, 0.014, CORD);
        for side in [-1., 1.] {
            for i in 0..4 {
                let an = a + side * (0.106 + 0.0124 * i as f32);
                b.at(O, rz(an), |b| {
                    let r = 0.428 + (0.06 + 0.008 * j as f32) * (2. * (an - a)).sin().powi(2);
                    b.disc(
                        Y * r,
                        X,
                        0.0162,
                        0.0059,
                        if i % 2 == 0 { LEATHER } else { EDGE },
                    );
                });
            }
        }
    }
    for s in [-1., 1.] {
        let mark = vec3(0., -R, s * 0.083);
        b.disc(mark, Z * s, 0.052, 0.009, Finish(0x153b4b, Mat::Canvas));
        b.ring(mark + Z * s * 0.004, Z, 0.048, 0.0025, ECRU);
        let origin = mark + Z * s * 0.006;
        b.ring(origin + Y * 0.026, Z, 0.008, 0.0029, ECRU);
        b.rod(origin + Y * 0.02, origin - Y * 0.03, 0.0036, ECRU, 7);
        b.rod(
            origin + vec3(-0.017, 0.008, 0.),
            origin + vec3(0.017, 0.008, 0.),
            0.0027,
            ECRU,
            7,
        );
        let curve = (0..=18)
            .map(|i| origin - rz(1.2 * (i as f32 / 9. - 1.)) * Y * 0.03)
            .collect::<Vec<_>>();
        b.tube(&curve, 0.0034, ECRU, 7);
        for tip in [curve[0], curve[18]] {
            b.pin(tip, Z * s, 0.0058, ECRU);
        }
    }
}
