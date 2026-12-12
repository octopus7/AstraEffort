//! Three cut roses. Petals unfurl about the receptacle in successive
//! rings, from near-vertical outer guards to tightly rolled inner petals.
use super::*;
fn corolla(b: &mut Bench, p: Vec3, n: Vec3, s: f32, light: bool) {
    let deep = if light { 0xe77963 } else { 0xa4153b };
    let high = if light { 0xffdda0 } else { 0xff6181 };
    let base = Finish(deep, Mat::Petal);
    b.at(p, Quat::from_rotation_arc(Y, n), |b| {
        b.ball(O, vec3(0.016, 0.014, 0.016) * s, STEM, 14);
        for j in 0..5 {
            let d = dir(j as f32 * TAU / 5.);
            leaf(
                b,
                -Y * 0.004,
                d * 0.051 * s - Y * 0.009,
                0.009 * s,
                0.009,
                0x467132,
                0.129,
            );
        }
        for i in 0..32 {
            let t = i as f32 / 31.;
            let a = i as f32 * 2.401;
            let d = dir(a);
            let edge = d.cross(Y);
            let from = d * (0.002 + 0.012 * t) * s + Y * 0.007;
            let radius = (0.012 + 0.027 * t) * s;
            let tilt = 0.021 + 0.791 * t * t;
            let up = (0.061 - 0.016 * t) * s;
            let color = base.mix(high, t * 0.32);
            b.hinge(from, edge, 0.043 + 0.884 * t * t, |b| {
                b.surface(
                    [10, 9],
                    Vec2::ONE,
                    d,
                    |u, v| {
                        let x = 2. * u - 1.;
                        let width = radius * (0.257 + 0.811 * (PI * 0.701 * v).sin());
                        let lip = v.powi(3) * (0.178 + 0.041 * (3. * x + 2. * a).sin());
                        let reach = up * v * (1. - 0.074 * x * x);
                        let bend =
                            width * (0.256 + 0.161 * v - 0.578 * x * x - 0.264 * x) + lip * up;
                        from + Y * (reach * tilt.cos() - lip * 0.53 * up)
                            + d * (reach * tilt.sin() + bend)
                            + edge * x * width
                    },
                    |u, v| {
                        color
                            .mix(high, 0.062 + v.powi(2) * 0.841)
                            .tint(0.828 + 0.131 * u + 0.106 * v)
                    },
                );
            });
        }
    });
}
fn vase(b: &mut Bench) {
    let glaze = Finish(0x477577, Mat::Enamel);
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.054, 0.),
            (0.061, 0.008),
            (0.069, 0.022),
            (0.079, 0.079),
            (0.076, 0.115),
            (0.067, 0.134),
            (0.038, 0.168),
            (0.032, 0.184),
            (0.031, 0.203),
            (0., 0.203),
        ],
        glaze,
        44,
    );
    for i in 0..29 {
        let a = i as f32 * TAU / 29.;
        let panel = [
            (0.061, 0.008),
            (0.069, 0.022),
            (0.079, 0.079),
            (0.076, 0.115),
            (0.067, 0.134),
            (0.038, 0.168),
        ]
        .map(|(r, h)| dir(a) * r + Y * h);
        b.tube(&panel, 0.0037, glaze.mix(0x89c2ab, 0.243), 8);
    }
    b.ring(Y * 0.202, Y, 0.032, 0.0047, BRASS);
    b.ring(Y * 0.017, Y, 0.068, 0.004, BRASS);
    b.disc(Y * 0.204, Y, 0.028, 0.004, Finish(0x242636, Mat::Enamel));
}
pub(super) fn make(b: &mut Bench) {
    vase(b);
    let mut rng = Rng::new(12821);
    for (j, (p, n, s)) in [
        (vec3(-0.095, 0.344, 0.041), vec3(-0.41, 1., 0.912), 0.939),
        (vec3(0.024, 0.448, -0.018), vec3(0.26, 1., 0.552), 1.137),
        (vec3(0.117, 0.319, 0.013), vec3(1.048, 0.888, 0.442), 0.863),
    ]
    .into_iter()
    .enumerate()
    {
        let base = Y * 0.193 + X * 0.014 * (j as f32 - 1.);
        let path = curve(base, base + Y * 0.087, p);
        b.tube(&path, 0.0041, STEM, 8);
        for k in [4, 7, 11] {
            let azimuth = rng.unit() * TAU;
            let d = if j == 1 && k == 11 { -Z } else { dir(azimuth) };
            let end = path[k] + d * 0.062 + Y * 0.022;
            b.rod(path[k], end, 0.0022, STEM, 6);
            for delta in [-1., 0., 1.] {
                let tip = d * 0.069 + d.cross(Y) * delta * 0.077 - Y * 0.035;
                let q = path[k].lerp(end, 1. - delta.abs() * 0.41);
                let color = if k == 7 { 0x25614a } else { 0x468039 };
                Leaf {
                    span: tip,
                    base: q,
                    arch: 0.034,
                    width: 0.026,
                    color: rgb(color),
                }
                .form(&mut b.m, 19, rng.range(-0.763, 0.632), 0.112, Mat::Leaf);
            }
        }
        corolla(b, p, n.normalize(), s, j == 2);
    }
}
