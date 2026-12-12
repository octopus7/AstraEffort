//! An original two-player cabinet. Its curved CRT draws a moving grid
//! under a striped sunset, including the power-down transition.
use super::*;
const BODY: Finish = Finish(0x36255b, Mat::Enamel);
const VIOLET: Finish = Finish(0x7148a1, Mat::Enamel);
const BLUE: Finish = Finish(0x1579a8, Mat::Enamel);
const CORAL: Finish = Finish(0xfc4666, Mat::Enamel);
pub(super) const LAMP: Vec3 = vec3(0., 1.321, 0.172);
fn side(b: &mut Bench, sign: f32) {
    // Each contour is star-shaped about its local origin.
    let cuts: &[&[(f32, f32)]] = &[
        &[
            (-0.372, 0.064),
            (0.264, 0.064),
            (0.281, 0.698),
            (0.441, 0.807),
            (0.441, 0.932),
            (-0.372, 0.932),
        ],
        &[
            (-0.372, 0.909),
            (0.234, 0.909),
            (0.067, 1.564),
            (-0.372, 1.564),
        ],
        &[
            (-0.372, 1.554),
            (0.053, 1.554),
            (0.25, 1.615),
            (0.197, 1.835),
            (-0.341, 1.763),
            (-0.372, 1.635),
        ],
    ];
    for &shape in cuts {
        let local = shape.iter().map(|&(z, y)| vec2(-z, y)).sum::<Vec2>() / shape.len() as f32;
        let points: Vec<_> = shape.iter().map(|&(z, y)| vec2(-z, y) - local).collect();
        b.at(vec3(sign * 0.346, local.y, -local.x), ry(FRAC_PI_2), |b| {
            b.plate(O, &points, 0.038, 0.008, BODY)
        });
    }
    let border = [
        (-0.372, 0.064),
        (0.264, 0.064),
        (0.281, 0.698),
        (0.441, 0.807),
        (0.441, 0.932),
        (0.234, 0.932),
        (0.067, 1.554),
        (0.25, 1.615),
        (0.197, 1.835),
        (-0.341, 1.763),
        (-0.372, 1.635),
        (-0.372, 0.064),
    ];
    b.tube(
        &border.map(|(z, y)| vec3(sign * 0.355, y, z)),
        0.0106,
        CORAL,
        9,
    );
    b.at(
        vec3(sign * 0.366, 0.466, -0.059),
        ry(FRAC_PI_2 * sign),
        |b| {
            // An orange disk broken into varying strips by the horizon.
            for j in -8..=8 {
                let h = j as f32 * 0.0247;
                let w = (0.218_f32.powi(2) - h * h).sqrt();
                let base = Finish(0xef4c85, Mat::Enamel).mix(0xffd04f, (h + 0.2) * 2.45);
                b.block(
                    Y * h,
                    vec3(2. * w, 0.0184 + 0.019 * h, 0.0041),
                    0.0012,
                    base,
                );
            }
            for k in 0..3 {
                let center = Y * (k as f32 * 0.039 - 0.182) + Z * 0.0039;
                let path = [-0.287, -0.145, 0.067, 0.164, 0.281].map(|x| {
                    center
                        + X * x
                        + Y * if x < -0.06 {
                            0.131 + x * 0.51
                        } else {
                            0.024 + x * 0.37
                        }
                });
                b.band(&path, Z, 0.005, 0.022, [BLUE, VIOLET, PLASTIC][k]);
            }
            for (x, y, r) in [
                (-0.144, 0.291, 0.034),
                (0.179, 0.213, 0.021),
                (-0.214, -0.232, 0.019),
            ] {
                b.star(vec3(x, y, 0.002), r, 4, CREAM)
            }
        },
    );
    for (y, z) in [
        (0.112, 0.217),
        (0.113, -0.324),
        (0.83, 0.37),
        (1.286, -0.321),
        (1.674, 0.172),
    ] {
        b.pin(vec3(sign * 0.364, y, z), X * sign, 0.0083, STEEL)
    }
}
fn cabinet(b: &mut Bench) {
    for s in [-1., 1.] {
        side(b, s);
    }
    b.block(
        vec3(0., 0.05, -0.057),
        vec3(0.698, 0.101, 0.621),
        0.014,
        CHARCOAL,
    );
    b.block(
        vec3(0., 0.451, -0.054),
        vec3(0.667, 0.829, 0.623),
        0.012,
        BODY,
    );
    b.block(
        vec3(0., 1.221, -0.151),
        vec3(0.666, 0.831, 0.433),
        0.016,
        PLASTIC,
    );
    b.at(vec3(0., 1.285, 0.112), rx(-0.239), |b| {
        b.block(-Z * 0.03, vec3(0.679, 0.697, 0.114), 0.026, PLASTIC);
        b.block(Z * 0.032, vec3(0.611, 0.488, 0.041), 0.019, CHARCOAL);
        glass_screen(b, Z * 0.054, 0.539, 0.404, 0.);
        for y in [-0.271, 0.271] {
            for i in 0..3 {
                b.block(
                    vec3(0., y + i as f32 * 0.008, 0.028),
                    vec3(0.558, 0.0032, 0.005),
                    0.001,
                    VIOLET,
                )
            }
        }
    });
    b.at(vec3(0., 1.692, -0.071), rx(-0.135), |b| {
        b.block(O, vec3(0.674, 0.226, 0.579), 0.016, BODY);
        b.block(Z * 0.289, vec3(0.666, 0.184, 0.018), 0.007, PLASTIC);
        for y in [0.076, -0.076] {
            b.block(vec3(0., y, 0.299), vec3(0.641, 0.005, 0.009), 0.002, MINT)
        }
        b.label(Z * 0.302, "NIGHT RUN", 0.048, PINK);
        for s in [-1., 1.] {
            b.star(vec3(s * 0.289, 0., 0.306), 0.026, 4, MINT)
        }
    });
    let slot = vec3(0., 0.494, 0.266);
    b.block(slot, vec3(0.279, 0.319, 0.021), 0.009, CHARCOAL);
    b.block(slot + Z * 0.012, vec3(0.249, 0.287, 0.011), 0.0037, IRON);
    for sign in [-1., 1.] {
        let p = slot + X * 0.064 * sign + Z * 0.023;
        b.block(p + Y * 0.059, vec3(0.078, 0.096, 0.018), 0.007, PLASTIC);
        b.block(
            p + Y * 0.069 + Z * 0.011,
            vec3(0.047, 0.041, 0.018),
            0.004,
            PINK,
        );
        b.block(
            p + Y * 0.071 + Z * 0.021,
            vec3(0.007, 0.031, 0.004),
            0.001,
            CHARCOAL,
        );
        b.block(p - Y * 0.073, vec3(0.082, 0.069, 0.018), 0.008, STEEL);
        b.block(
            p - Y * 0.078 + Z * 0.009,
            vec3(0.065, 0.042, 0.007),
            0.003,
            DARK,
        );
    }
    b.disc(slot + Z * 0.021, Z, 0.014, 0.012, STEEL);
    for i in 0..11 {
        b.block(
            vec3(0., 1.237 + i as f32 * 0.019, -0.369),
            vec3(0.471, 0.012, 0.009),
            0.003,
            IRON,
        );
    }
}
fn controls(b: &mut Bench) {
    b.block(
        vec3(0., 0.852, 0.247),
        vec3(0.666, 0.141, 0.361),
        0.027,
        VIOLET,
    );
    b.block(
        vec3(0., 0.918, 0.281),
        vec3(0.661, 0.036, 0.301),
        0.009,
        PLASTIC,
    );
    b.block(
        vec3(0., 0.862, 0.428),
        vec3(0.664, 0.011, 0.005),
        0.0012,
        MINT,
    );
    for (x, c) in [(-0.161, CORAL), (0.148, BLUE)] {
        let pos = vec3(x - 0.077, 0.936, 0.338);
        b.disc(pos, Y, 0.044, 0.009, CHARCOAL);
        b.ring(pos + Y * 0.006, Y, 0.032, 0.005, IRON);
        b.rod(pos, pos + Y * 0.086, 0.009, STEEL, 12);
        b.ball(pos + Y * 0.09, Vec3::splat(0.0324), c, 23);
        for i in 0..6 {
            let p = vec3(
                x + 0.057 * (i % 3) as f32,
                0.936,
                0.359 - 0.059 * (i / 3) as f32,
            );
            b.disc(p, Y, 0.0254, 0.008, IRON);
            b.disc(p + Y * 0.005, Y, 0.021, 0.014, [c, CREAM, RED][i % 3]);
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    cabinet(b);
    controls(b);
}
