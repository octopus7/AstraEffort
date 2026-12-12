//! Big top with radial seams, scalloped valances and weighted canvas.
use super::*;
const CARMINE: Finish = Finish(0xc42038, Mat::Canvas);
const LINEN: Finish = Finish(0xffe3ae, Mat::Canvas);
const GOLD: Finish = Finish(0xffba37, Mat::Canvas);
const R: f32 = 2.989;
const HEIGHT: f32 = 2.713;
const PANELS: usize = 20;
fn axis(t: f32) -> Vec3 {
    dir(FRAC_PI_2 + t * TAU / PANELS as f32)
}

fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    out.push(Mat4::IDENTITY);
    for sign in [-1., 1.] {
        let p = X * sign * 0.949;
        let q = Mat4::from_scale(vec3(1. - 0.914 * a, 1., 1.));
        out.push(Mat4::from_translation(p) * q * Mat4::from_translation(-p));
    }
}

fn wall(b: &mut Bench, j: usize) {
    let c = if j.is_multiple_of(2) { CARMINE } else { LINEN };
    let normal = axis(j as f32 + 0.5);
    let point = |u: f32, t: f32| {
        let n = axis(j as f32 + u);
        let pull = 0.061 * (u * PI).sin() + 0.021 * (TAU * 4. * u).sin() * (PI * t).sin();
        n * (R - pull * t - 0.177 * t + 0.057 * t.powi(7)) + Y * (HEIGHT * (1. - t))
    };
    if j != 0 && j != PANELS - 1 {
        b.surface([13, 12], vec2(0.916, HEIGHT), normal, point, |u, t| {
            c.tint(0.879 + 0.097 * (u * PI).sin() + 0.044 * (4. * u * TAU).cos() - 0.089 * t)
        });
        let q = (0..=13)
            .map(|k| point(k as f32 / 13., 0.961))
            .collect::<Vec<_>>();
        b.tube(&q, 0.062, GOLD, 7);
        if j.is_multiple_of(2) {
            let p = axis(j as f32) * 3.098 + Y * HEIGHT;
            let peg = axis(j as f32) * 3.957 + Y * 0.14;
            b.rod(p, peg, 0.026, ROPE, 7);
            b.rod(peg - Y * 0.14, peg + Y * 0.204, 0.058, WALNUT, 8);
            b.ball(p, Vec3::splat(0.083), BRASS, 9);
        }
    }
    let roof = |u: f32, t: f32| {
        let ridge = axis(j as f32 + u);
        let sag = (u * PI).sin() * 0.097 * (PI * t * 0.913).sin();
        let h = HEIGHT + (1. - t).powf(1.64) * 2.494 - sag + 0.061 * t.powi(9);
        ridge * (0.061 + t * 3.104) + Y * h
    };
    b.surface([11, 16], vec2(1., 3.96), Y, roof, |u, t| {
        c.tint(0.913 + 0.136 * (u * PI).sin() - 0.046 * t)
    });
    let edge = (0..=16)
        .map(|i| roof(0., i as f32 / 16.))
        .collect::<Vec<_>>();
    b.tube(&edge, 0.023, GOLD, 6);
    let scallop = |u: f32, t: f32| {
        let d = axis(j as f32 + u);
        d * (3.164 + 0.057 * (t * PI).sin())
            + Y * (HEIGHT + 0.061 - t * (0.164 + 0.201 * (u * PI).sin()))
    };
    b.surface([14, 4], vec2(0.951, 0.341), normal, scallop, |_, _| {
        if j.is_multiple_of(2) { LINEN } else { CARMINE }
    });
    let hem = (0..=14)
        .map(|i| scallop(i as f32 / 14., 1.))
        .collect::<Vec<_>>();
    b.tube(&hem, 0.029, YELLOW, 7);
    bulb(b, scallop(0.5, 1.) + normal * 0.027, 0.079, GOLD_LAMP);
    let a = axis(j as f32);
    if j != 0 {
        b.rod(a * 2.841, a * 2.841 + Y * HEIGHT, 0.057, OAK, 8);
    }
}

fn entrance(b: &mut Bench) {
    for (i, s) in [-1., 1.].into_iter().enumerate() {
        let first = b.m.vertices.len();
        let at = |u: f32, t: f32| {
            let z = 2.961 + 0.071 * (u * PI * 7.7).cos() + 0.042 * (PI * t).sin();
            vec3(s * u * 0.946, 0.029 + 2.501 * t, z - 0.084 * u * u)
        };
        b.surface([41, 19], vec2(0.917, 2.491), Z, at, |u, _| {
            Finish(0x911733, Mat::Cloth).mix(0xdc2549, 0.52 + 0.37 * (u * PI * 7.7).cos())
        });
        let cord = (0..=19).map(|j| at(0., j as f32 / 19.)).collect::<Vec<_>>();
        b.tube(&cord, 0.024, GOLD, 7);
        for v in &mut b.m.vertices[first..] {
            let t = (v.p[1] / 2.53).clamp(0., 1.);
            let gather = (1. - smooth(0.37, 1., t)) * (0.81 + 0.19 * smooth(0., 0.29, t));
            v.motion = [-8., 0., (1 + i) as f32, gather];
        }
        let p = X * s * 1.012 + Z * 3.166;
        b.disc(p + Y * 1.293, Y, 0.094, 2.538, INK);
        b.disc(p + Y * 0.113, Y, 0.166, 0.206, BRASS);
        for j in 0..8 {
            b.disc(p + Y * (0.307 + j as f32 * 0.293), Y, 0.103, 0.05, GOLD);
        }
        b.ball(p + Y * 2.573, Vec3::splat(0.159), BRASS, 10);
    }
    let sign = vec3(0., 2.487, 3.238);
    b.block(sign, vec3(2.466, 0.601, 0.156), 0.077, BRASS);
    b.block(sign + Z * 0.073, vec3(2.36, 0.487, 0.096), 0.039, INK);
    b.label(sign + Z * 0.126, "CIRCUS", 0.242, CREAM);
    for s in [-1., 1.] {
        b.star(sign + Z * 0.133 + X * s * 0.956, 0.132, 5, GOLD_LAMP);
        for j in -6..=6 {
            bulb(
                b,
                sign + vec3(j as f32 * 0.177, s * 0.253, 0.117),
                0.036,
                GOLD_LAMP,
            );
        }
    }
    b.block(
        vec3(0., 0.014, 2.751),
        vec3(1.763, 0.028, 2.774),
        0.013,
        CARMINE,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(s * 0.769, 0.029, 2.751),
            vec3(0.056, 0.013, 2.774),
            0.006,
            GOLD,
        );
    }
}

pub(super) fn model() -> Model {
    Bench::exhibit("Big top", 0.332, 0.184, |b| {
        for j in 0..PANELS {
            wall(b, j);
        }
        // A floor around the central ring remains visible through the tied drapes.
        b.disc(Y * 0.006, Y, 2.748, 0.012, Finish(0x603140, Mat::Wood));
        b.ring(Y * 0.029, Y, 2.492, 0.019, BRASS);
        b.disc(Y * 0.026, Y, 1.796, 0.049, INK);
        b.ring(Y * 0.091, Y, 1.691, 0.087, YELLOW);
        b.rod(O, Y * 6.161, 0.083, BRASS, 9);
        b.ball(Y * 5.182, Vec3::splat(0.178), LIGHT, 12);
        b.ball(Y * 6.151, Vec3::splat(0.106), BRASS, 11);
        b.surface(
            [19, 6],
            vec2(1.358, 0.672),
            Z,
            |u, v| {
                vec3(
                    u * 1.469,
                    6.104 - (1. - u * 0.931) * v * 0.671 - 0.124 * u,
                    0.152 * (TAU * u).sin(),
                )
            },
            |_, _| CARMINE,
        );
        entrance(b);
    })
    .animated(pose, vec![])
    .interactive(["Draw curtains", "Close curtains"])
}
