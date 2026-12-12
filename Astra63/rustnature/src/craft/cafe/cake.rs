//! A slice with two layers of berries, piped cream and glazed fruit.
use super::*;
use crate::crops::Leaf;
const CREAM: Finish = Finish(0xffedd5, Mat::Petal);
const SPONGE: Finish = Finish(0xe6ab60, Mat::Pastry);
const JAM: Finish = Finish(0xc9153a, Mat::Fruit);
const START: f32 = -0.076;
const ANGLE: f32 = 0.48;
fn layer(b: &mut Bench, y: f32, h: f32, r: f32, icing: Finish) {
    let mut rim = vec![vec2(START, 0.)];
    for j in 0..=38 {
        let theta = ANGLE * (j as f32 / 19. - 1.);
        rim.push(vec2(START + r * theta.cos(), r * theta.sin()));
    }
    let start = b.m.vertices.len();
    b.at(Y * (y + h * 0.5), rx(-FRAC_PI_2), |b| {
        b.plate(O, &rim, h, (h * 0.21).min(0.00098), icing);
    });
    // Vertical faces carry a separate crumb pattern across their thickness.
    for v in &mut b.m.vertices[start..] {
        if v.n[1].abs() < 0.983 {
            v.uv = [v.p[0] + 0.42 * v.p[2], v.p[1]];
        }
    }
}
fn slice(b: &mut Bench, width: f32, height: f32) {
    // Cut berries with cream-coloured centres and a red outer skin.
    let at = |u: f32, t: f32| {
        let a = TAU * u;
        let x = width * a.cos() * (0.772 + 0.234 * a.sin());
        vec3(x * t, height * a.sin() * t, 0.00095 - 0.00092 * t.powi(7))
    };
    b.surface([36, 14], Vec2::ONE, Z, at, |u, t| {
        let core = smooth(0.09, 0.94, t + 0.117 * (u * TAU * 12.).sin());
        CREAM
            .mix(0xff6751, 0.181 + core * 0.819)
            .mix(0xc5062c, smooth(0.631, 0.937, t))
    });
    for i in 0..13 {
        let u = (i as f32 + 0.53) / 13.;
        b.ball(at(u, 0.92), vec3(0.000214, 0.000397, 0.000221), THREAD, 6)
    }
}
fn rosette(b: &mut Bench, p: Vec3, r: f32, seed: f32) {
    b.surface(
        [48, 21],
        Vec2::ONE,
        O,
        |u, t| {
            let a = -TAU * u;
            let ribs = 1. + 0.152 * (6. * a + seed + t * 7.41).cos();
            let width = (1. - t).powf(0.657) * (0.715 + 0.459 * (4.1 * t).sin());
            let rise = 1.461 * t;
            let curl = 0.47 * t.powi(3) * radial(seed + 1.27 * t);
            p + (curl + radial(a) * ribs * width + Y * rise) * r
        },
        |u, t| CREAM.tint(0.976 + 0.055 * (-TAU * u * 6. + seed + t * 7.41).cos()),
    )
}
fn filling(b: &mut Bench, y: f32, offset: f32) {
    layer(b, y, 0.0151, 0.1391, CREAM);
    let mut rng = Rng::new(179 + offset.to_bits());
    let count = if offset > 0. { 4 } else { 5 };
    for sign in [-1., 1.] {
        let d = radial(ANGLE * sign);
        for k in 0..count {
            let pos = vec3(START, y + 0.0077, 0.)
                + d * (0.022
                    + k as f32 * (0.093 / (count - 1) as f32)
                    + offset
                    + rng.range(-0.0021, 0.0024));
            let q = if sign > 0. {
                ry(-ANGLE)
            } else {
                ry(PI + ANGLE)
            };
            let w = rng.range(0.0104, 0.0129) + offset * 0.44;
            let h = rng.range(0.0051, 0.00699);
            b.at(pos, q * rz(rng.range(-0.363, 0.347)), |b| slice(b, w, h));
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    plate(b, 0.113, Finish(0xe9a690, Mat::Enamel));
    let root = 0.00771;
    layer(b, root, 0.0099, 0.139, SPONGE);
    filling(b, root + 0.0097, 0.);
    layer(b, root + 0.0247, 0.0111, 0.138, SPONGE.tint(1.051));
    layer(b, root + 0.0357, 0.0019, 0.1392, JAM);
    filling(b, root + 0.0374, 0.0031);
    layer(b, root + 0.0524, 0.0107, 0.1389, SPONGE);
    layer(b, root + 0.0629, 0.0075, 0.141, CREAM);
    let top = Y * (root + 0.0692);
    // Scalloped glaze pours over the outside of the slice.
    b.surface(
        [106, 14],
        vec2(0.137, 0.023),
        O,
        |u, t| {
            let a = ANGLE * (0.972 - 1.944 * u);
            let mid = top + X * START + radial(a) * 0.141;
            let drips = (0.5 + 0.5 * (32.8 * u + 0.407 * (21. * u).sin()).cos()).powi(4);
            let depth = (0.0047 + drips * (0.0154 + 0.0073 * (14.6 * u).sin()))
                * smooth(0., 0.042, u.min(1. - u));
            mid + Y * (0.0021 - depth * (1. - t))
                - radial(a) * (0.015 * t.powi(8) + 0.0038 * (1. - t).powi(10) - 0.0013)
        },
        |_, t| Finish(0xca1736, Mat::Enamel).mix(0xff3349, 0.47 * t),
    );
    for i in 0..6 {
        let a = 0.144 * (i as f32 - 2.5);
        let p = top + X * START + radial(a) * 0.1268;
        rosette(b, p, 0.01031, 2.72 * i as f32);
    }
    for i in 0..3 {
        rosette(
            b,
            top + X * (-0.053 + 0.014 * i as f32),
            0.0069 + 0.0012 * i as f32,
            i as f32,
        )
    }
    for a in [4.15, 4.883, 5.77] {
        Leaf {
            base: top + X * 0.012,
            span: radial(a) * 0.042 + Y * 0.013,
            width: 0.0124,
            arch: 0.0064,
            color: rgb(0x569237),
        }
        .form(&mut b.m, 19, -0.21, 0.171, Mat::Leaf)
    }
    for (p, r, angle) in [
        (vec3(0.014, 0.0171, 0.003), 0.0183, -0.272),
        (vec3(0.032, 0.0132, 0.028), 0.0139, 0.53),
    ] {
        b.at(top + p, rz(angle) * rx(-0.267), |b| {
            harvest::garnish_berry(b, r, true, true)
        })
    }
    let mut rng = Rng::new(1692);
    for sign in [-1., 1.] {
        for _ in 0..23 {
            let x = rng.range(-0.06, 0.017);
            let z = sign * rng.range(0.032, 0.061);
            let y = 0.008 + smooth(0.062, 0.091, x.hypot(z)) * 0.004;
            let size = rng.range(0.00051, 0.00132);
            b.ball(
                vec3(x, y, z),
                vec3(1., 0.733, 1.19) * size,
                SPONGE.tint(rng.range(0.81, 1.056)),
                7,
            )
        }
    }
}
