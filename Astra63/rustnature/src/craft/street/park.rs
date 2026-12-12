//! A municipal slat bench, scrollwork ends and a folded local paper.
use super::*;
const FRAME: Finish = Finish(0x264e47, Mat::Metal);
const HONEY: Finish = Finish(0xc08043, Mat::Wood);
const LEAF: Finish = Finish(0xede1c0, Mat::Plaster);
const INK: Finish = Finish(0x304350, Mat::Plaster);
const SUN: Finish = Finish(0xe46336, Mat::Plaster);
fn support(b: &mut Bench, s: f32) {
    b.block(
        vec3(0., 0.398, 0.022),
        vec3(0.064, 0.051, 0.544),
        0.018,
        FRAME,
    );
    for d in [-1., 1.] {
        let leg: Vec<_> = (0..=16)
            .map(|i| {
                let t = i as f32 / 16.;
                vec3(
                    0.,
                    0.032 + t * 0.366,
                    0.019 + d * (0.259 - 0.087 * (PI * t * 0.746).sin()),
                )
            })
            .collect();
        b.band(&leg, X, 0.065, 0.041, FRAME);
        b.block(leg[0] - Y * 0.014, vec3(0.093, 0.036, 0.128), 0.014, FRAME);
        b.pin(leg[0] + vec3(0., 0.005, 0.044 * d), Y, 0.009, BRASS);
        let scroll: Vec<_> = (0..=45)
            .map(|i| {
                let t = i as f32 / 45.;
                let a = t * 7.37 - 0.596;
                let radius = 0.113 - 0.095 * t;
                vec3(
                    0.,
                    0.262 + a.sin() * radius,
                    0.016 + d * (0.082 + radius * a.cos()),
                )
            })
            .collect();
        b.band(&scroll, X, 0.024, 0.016, FRAME.tint(1.175));
        b.ball(*scroll.last().unwrap(), Vec3::splat(0.017), FRAME, 10);
        b.pin(*scroll.last().unwrap() + X * 0.015 * s, X * s, 0.011, BRASS);
    }
    let arm = |t: f32| {
        let y = 0.395 + 0.274 * (1. - (1. - t).powi(5));
        let z = 0.263 - 0.542 * t + 0.036 * (t * PI).sin();
        vec3(s * 0.096, y, z)
    };
    b.block(
        vec3(0.049 * s, 0.394, 0.238),
        vec3(0.154, 0.046, 0.084),
        0.016,
        FRAME,
    );
    let path: Vec<_> = (0..=29).map(|i| arm(i as f32 / 29.)).collect();
    b.band(&path, X, 0.059, 0.031, FRAME);
    let pad: Vec<_> = (11..=28).map(|i| arm(i as f32 / 29.) + Y * 0.021).collect();
    b.band(&pad, X, 0.064, 0.021, WALNUT);
    let p = arm(0.967);
    b.rod(p, p - X * s * 0.12, 0.023, FRAME, 10);
    b.pin(p + X * s * 0.029, s * X, 0.014, BRASS);
    let curve: Vec<_> = (0..=19)
        .map(|i| {
            let a = i as f32 / 19. * 2.38;
            vec3(s * 0.096, 0.552 + 0.102 * a.cos(), 0.101 + 0.102 * a.sin())
        })
        .collect();
    b.tube(&curve, 0.012, FRAME, 8);
    b.ball(curve[19], Vec3::splat(0.021), BRASS, 12);
}
fn wood(b: &mut Bench) {
    let end = 0.802;
    for i in 0..5 {
        let z = 0.235 - i as f32 * 0.103;
        b.block(
            vec3(0., 0.444, z),
            vec3(1.71, 0.042, 0.093),
            0.009,
            HONEY.tint(1. - 0.034 * (i % 3) as f32),
        );
        for x in [-end, end] {
            b.pin(vec3(x, 0.464, z), Y, 0.0085, AGED);
        }
    }
    for s in [-1., 1.] {
        b.at(X * s * end, ry(0.), |b| support(b, s));
        let d = vec3(s * end, 0.402, 0.016);
        b.rod(
            d - X * s * 0.023 - Y * 0.134,
            d - X * s * 0.324,
            0.014,
            FRAME,
            10,
        );
        b.disc(d - Y * 0.134, X, 0.039, 0.067, FRAME);
    }
    b.rod(
        vec3(-end, 0.268, 0.016),
        vec3(end, 0.268, 0.016),
        0.022,
        FRAME,
        12,
    );
    b.at(vec3(0., 0.397, -0.208), rx(-0.208), |b| {
        for x in [-end, end] {
            b.block(
                vec3(x, 0.269, -0.016),
                vec3(0.065, 0.594, 0.051),
                0.014,
                FRAME,
            );
            b.disc(vec3(x, 0.571, -0.016), Y, 0.035, 0.028, FRAME);
            b.ball(vec3(x, 0.591, -0.016), Vec3::splat(0.024), BRASS, 14);
        }
        for j in 0..4 {
            let p = vec3(0., 0.182 + 0.098 * j as f32, 0.026);
            b.block(
                p,
                vec3(1.715, 0.085, 0.04),
                0.009,
                HONEY.tint(1.07 - 0.043 * (j % 3) as f32),
            );
            for x in [-end, end] {
                b.pin(p + X * x + Z * 0.019, Z, 0.009, AGED);
            }
            if j == 2 {
                b.block(p + Z * 0.022, vec3(0.286, 0.066, 0.008), 0.004, BRASS);
                b.label(p + Z * 0.027, "WEST PARK", 0.02, BLACK);
                for x in [-0.127, 0.127] {
                    b.pin(p + X * x + Z * 0.027, Z, 0.005, NI);
                }
            }
        }
    });
}

fn print_page(b: &mut Bench, cover: bool, seed: u32) {
    let mut rng = Rng::new(seed);
    let rule = |b: &mut Bench, p: Vec3, w: f32, h: f32, c: Finish| {
        let u = X * (w * 0.5);
        let v = Y * (h * 0.5);
        b.m.quad(p - u - v, p + u - v, p + u + v, p - u + v, c.color(), c.1);
    };
    if cover {
        b.label(Y * 0.134, "DAILY", 0.031, INK);
        for y in [0.106, 0.161] {
            rule(b, Y * y, 0.213, 0.0025, INK);
        }
        rule(b, Y * 0.036, 0.211, 0.119, Finish(0x9fc1c5, Mat::Plaster));
        b.disc(vec3(-0.062, 0.062, 0.0004), Z, 0.019, 0.0006, SUN);
        for i in 0..9 {
            let x = -0.091 + 0.023 * i as f32;
            let h = 0.014 + 0.071 * rng.unit();
            let p = vec3(x, h * 0.5 - 0.023, 0.0008);
            rule(b, p, 0.023, h, INK.tint(rng.range(0.73, 1.27)));
        }
        b.label(vec3(0., -0.047, 0.), "NEW LINE", 0.017, SUN);
    } else {
        b.label(
            Y * 0.143,
            if seed == 36 { "MARKET" } else { "THE BAY" },
            0.02,
            INK,
        );
        rule(b, Y * 0.12, 0.21, 0.002, SUN);
    }
    for col in 0..3 {
        let x = (col as f32 - 1.) * 0.071;
        for j in 0..if cover { 12 } else { 34 } {
            let y = -0.157 + j as f32 * 0.008;
            let w = rng.range(0.042, 0.064);
            rule(
                b,
                vec3(x + (w - 0.064) * 0.5, y, 0.),
                w,
                0.003,
                INK.tint(rng.range(1.14, 2.15)),
            );
        }
    }
}

fn paper(b: &mut Bench) {
    for i in 0..3 {
        b.block(
            vec3(0.121, 0.0015 + 0.003 * i as f32, -0.001 * i as f32),
            vec3(0.242, 0.003, 0.344),
            0.001,
            LEAF.tint(0.86 + 0.063 * i as f32),
        );
    }
    b.at(vec3(0.121, 0.0094, 0.), rx(-FRAC_PI_2), |b| {
        print_page(b, false, 36)
    });
    b.hinge(Y * 0.011, Z, PI, |b| {
        b.block(
            vec3(0.121, 0.012, 0.),
            vec3(0.242, 0.004, 0.344),
            0.001,
            LEAF,
        );
        b.at(vec3(0.121, 0.0144, 0.), rx(-FRAC_PI_2), |b| {
            print_page(b, true, 187)
        });
        b.at(vec3(0.121, 0.0097, 0.), rz(PI) * rx(-FRAC_PI_2), |b| {
            print_page(b, false, 61)
        });
    });
}
pub(super) fn make(b: &mut Bench) {
    wood(b);
    b.at(vec3(0.156, 0.4652, 0.031), ry(-0.177), paper);
}
