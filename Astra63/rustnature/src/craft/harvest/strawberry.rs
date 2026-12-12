//! Strawberries. Achene rows are staggered around the neck; the same
//! sample positions drive the pits in the receptacle and the separate seeds.
use super::*;
const ROWS: [(f32, usize); 9] = [
    (0.127, 5),
    (0.215, 8),
    (0.307, 12),
    (0.396, 15),
    (0.478, 17),
    (0.561, 18),
    (0.648, 17),
    (0.729, 14),
    (0.802, 10),
];
fn berry(a: f32, v: f32, size: f32, detail: bool) -> Vec2 {
    let (s, c) = ((v - 0.5) * PI).sin_cos();
    let mut r = c.max(0.) * (0.857 + 0.286 * s);
    r *= 1. + 0.021 * (a * 4. + 3.2 * v).cos() + 0.015 * (a * 7. - 2. * v).sin();
    if detail {
        for (i, &(t, count)) in ROWS.iter().enumerate() {
            if (v - t).abs() > 0.053 {
                continue;
            }
            let step = TAU / count as f32;
            let u = (a / step - i as f32 * 0.467 + 0.5).rem_euclid(1.) - 0.5;
            let span = u * step * r * 10.67;
            let height = (v - t) * 33.;
            r -= 0.068 * (-span * span - height * height).exp();
        }
    }
    vec2(r, s * 1.249) * size
}
pub(in crate::craft) fn strawberry(b: &mut Bench, r: f32, detail: bool, red: bool) {
    let pigment = if red {
        Finish(0xf42722, Mat::Fruit)
    } else {
        Finish(0xb1c544, Mat::Fruit)
    };
    fruit(
        b,
        O,
        if detail { 124 } else { 11 },
        |a, v| berry(a, v, r, detail),
        |_, v| {
            let yellow = if red { 0xefa044 } else { 0xeae787 };
            pigment.mix(yellow, smooth(0.796, 0.944, v))
        },
    );
    if detail {
        for (i, &(t, count)) in ROWS.iter().enumerate() {
            for j in 0..count {
                let a = TAU * (j as f32 + i as f32 * 0.467) / count as f32;
                let pt = |v| {
                    let q = berry(a, v, r, false);
                    dir(a) * q.x + Y * q.y
                };
                let tangent = (pt(t + 0.001) - pt(t - 0.001)).normalize();
                let normal = dir(a) * tangent.y - Y * tangent.dot(dir(a));
                let p = pt(t) - 0.042 * r * normal;
                b.at(p, Quat::from_rotation_arc(Y, tangent), |b| {
                    b.ball(
                        O,
                        vec3(0.031, 0.062, 0.031) * r,
                        Finish(0xffcd65, Mat::Flower),
                        9,
                    );
                });
            }
        }
    }
    for i in 0..9 {
        let span = dir(TAU * i as f32 / 9.) * r * (0.729 + 0.147 * (1.71 * i as f32).sin());
        Leaf {
            base: Y * r * 1.23,
            span: span - Y * r * (0.233 + 0.181 * (i as f32 * 2.3).cos()),
            width: r * 0.203,
            arch: r * 0.119,
            color: rgb(0x7e9a31),
        }
        .broad(&mut b.m, if detail { 9 } else { 3 }, 0.126);
    }
    b.rod(Y * r * 1.144, Y * r * 1.548, r * 0.079, STEM, 7);
}

fn bloom(b: &mut Bench, r: f32, detail: bool) {
    for i in 0..5 {
        let q = ry(TAU * i as f32 / 5.) * rz(0.19);
        b.at(O, q, |b| {
            b.ball(
                X * r * 0.582,
                vec3(0.539, 0.106, 0.383) * r,
                Finish(0xefe2cc, Mat::Petal),
                if detail { 16 } else { 7 },
            );
        })
    }
    b.ball(
        Y * r * 0.192,
        vec3(0.356, 0.236, 0.356) * r,
        Finish(0xffb31a, Mat::Flower),
        12,
    );
    if detail {
        for i in 0..18 {
            let d = dir(TAU * i as f32 / 18.);
            b.rod(
                d * r * 0.27 + Y * r * 0.189,
                d * r * 0.332 + Y * r * 0.394,
                r * 0.021,
                STEM.tint(1.273),
                6,
            );
            b.ball(
                (d * 0.332 + Y * 0.401) * r,
                Vec3::splat(0.046 * r),
                Finish(0xf89623, Mat::Flower),
                8,
            );
        }
    }
}

fn trifoliate(b: &mut Bench, base: Vec3, angle: f32, r: f32, detail: bool) {
    for side in [-1., 0., 1.] {
        let outward = dir(angle + 0.964 * side);
        let span = (outward - Y * (0.14 + 0.18 * side)) * r * (1. - 0.172 * side.abs());
        Leaf {
            base,
            span,
            width: r * 0.408,
            arch: r * 0.216,
            color: rgb(if side < 0. { 0x458322 } else { 0x5f972a }),
        }
        .form(
            &mut b.m,
            if detail { 29 } else { 6 },
            side * 0.275,
            0.129,
            Mat::Leaf,
        );
    }
}

fn shoot(b: &mut Bench, id: usize) {
    let mut rng = Rng::new(1848 + 423 * id as u32);
    for k in 0..7 {
        let a = k as f32 * 2.41 + id as f32;
        let base = if k > 4 {
            Y * rng.range(0.132, 0.18) + dir(a) * 0.026
        } else {
            Y * rng.range(0.071, 0.13) + dir(a) * 0.067
        };
        b.rod(O, base, 0.003, STEM, 6);
        trifoliate(b, base, a, rng.range(0.069, 0.096), false)
    }
    for k in 0..6 {
        let a = k as f32 * TAU / 6. + rng.range(-0.3, 0.3);
        let d = dir(a);
        let fruit = k < 4;
        let r = rng.range(0.019, 0.028);
        let at = if fruit {
            d * 0.149 + Y * rng.range(0.057, 0.091)
        } else {
            d * 0.096 + Y * rng.range(0.157, 0.213)
        };
        let tilt = Quat::from_rotation_arc(Y, (Y - d * 0.479).normalize());
        let stem = if fruit { at + tilt * Y * r * 1.502 } else { at };
        b.tube(
            &[O, Y * 0.078 + d * 0.034, (stem + Y * 0.03) * 0.79, stem],
            0.0028,
            STEM,
            6,
        );
        if fruit {
            b.at(at, tilt, |b| strawberry(b, r, false, k < 3 || id == 1));
        } else {
            b.at(at, ry(-a) * rz(-0.57), |b| bloom(b, 0.024, false));
        }
    }
}
fn study(b: &mut Bench) {
    let axis = rz(-0.219);
    b.at(O, axis, |b| strawberry(b, 0.034, true, true));
    let stem = axis * Y * 0.052;
    let p = vec3(-0.016, 0.074, -0.011);
    let path: Vec<_> = (0..=23)
        .map(|i| {
            let t = i as f32 / 23.;
            let u = 1. - t;
            let first = stem + axis * Y * 0.016;
            let last = p + vec3(0.014, -0.003, 0.003);
            u * u * u * stem + 3. * u * u * t * first + 3. * u * t * t * last + t * t * t * p
        })
        .collect();
    b.tube(&path, 0.0022, STEM, 10);
    b.tube(
        &bend(p, p - X * 0.021, p + vec3(-0.029, 0.009, 0.002)),
        0.0021,
        STEM,
        9,
    );
    let q = p + vec3(-0.031, -0.012, -0.004);
    b.rod(p, q, 0.0014, STEM, 6);
    b.at(q, rx(0.861) * rz(0.29), |b| {
        trifoliate(b, O, PI, 0.044, true)
    });
    let petal = vec3(0.052, 0.072, 0.003);
    b.tube(&bend(p, p + Y * 0.016 + X * 0.039, petal), 0.0014, STEM, 6);
    b.at(petal, rx(0.97) * ry(0.285), |b| bloom(b, 0.022, true));
}
pub(super) fn models() -> (Model, Model) {
    let plot = Plot::bed(1.94, 1.387, 4, 0.064, 0.159, 0.211);
    let mut rng = Rng::new(44563);
    let base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut crops: Vec<_> = (0..4)
        .map(|i| seedling(0.29, 0.042, |b| shoot(b, i)))
        .collect();
    for j in 0..4 {
        for i in 0..6 {
            let p = plot.site(
                (i as f32 - 2.5 + rng.range(-0.043, 0.043)) / 6.,
                (j as f32 - 1.5) * 0.25,
            );
            let index = (6 * i + j * 13) % 4;
            plant(
                &mut crops[index],
                p - Y * 0.012,
                ry(rng.unit() * TAU),
                rng.range(0.936, 1.109),
                &mut rng,
            )
        }
    }
    (
        bed("Strawberry bed", base, crops, -0.591, 0.553),
        Bench::exhibit("Strawberry", 0.137, 0.269, study),
    )
}
