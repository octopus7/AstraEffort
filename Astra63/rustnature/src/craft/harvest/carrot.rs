//! The last row cuts through the edge of the bed to expose the taproots.
use super::*;
const ROOTS: [u32; 4] = [0xf67311, 0xffb62c, 0xf95909, 0x863052];
fn root(b: &mut Bench, id: usize, detail: bool) {
    let len = [0.208, 0.173, 0.176, 0.196][id];
    let width = [0.0272, 0.0241, 0.0292, 0.0231][id];
    let color = Finish(ROOTS[id], Mat::Fruit);
    let axis = |t: f32| {
        vec3(
            0.004 * (6.2 * t + id as f32).sin() * (1. - t),
            len * (t - 0.906),
            0.006 * (1. - t).powi(2),
        )
    };
    let scar = |a: f32, t: f32| {
        let ridges = (67.93 * t
            + 1.689 * (t * 33. + 0.54 * a.cos()).sin()
            + 0.3187 * (3. * a + 2.88 * t).sin())
        .cos();
        let patch = smooth(0.168, 0.948, (4. * a + 26.8 * t).sin());
        patch * smooth(0.722, 1., ridges)
    };
    let radius = |a: f32, t: f32| {
        let rib = 1. + 0.021 * (5. * a + 1.21 * t).sin() + 0.017 * (3. * a - t).cos();
        let end = (1. - t.powi(13)).max(0.).sqrt();
        width
            * (0.069 + 1.097 * t.powf(0.763))
            * end
            * if detail {
                rib - 0.049 * scar(a, t)
            } else {
                rib
            }
    };
    let at = |a: f32, t: f32| axis(t) + dir(a) * radius(a, t);
    b.surface(
        if detail { [38, 120] } else { [14, 23] },
        Vec2::ONE,
        O,
        |u, t| at(-u * TAU, t),
        |u, t| {
            color
                .mix(0xb4481b, 0.729 * scar(-TAU * u, t))
                .mix(0x83872a, 0.831 * smooth(0.946, 1., t))
                .tint(1.12)
        },
    );
    let tip = axis(0.);
    b.tube(
        &bend(
            tip,
            tip + vec3(0.007, -0.014, 0.003),
            tip + vec3(-0.003, -0.028, -0.002),
        ),
        0.000843,
        color,
        6,
    );
    if detail {
        let mut rng = Rng::new(3571 + id as u32);
        for i in 0..21 {
            let a = 2.4 * i as f32;
            let t = rng.range(0.09, 0.88);
            let p = at(a, t);
            let q = p + dir(a) * rng.range(0.0019, 0.0047) - Y * rng.range(0.0043, 0.012);
            b.tube(
                &[p - dir(a) * 0.0007, p.lerp(q, 0.4) + dir(a) * 0.0014, q],
                0.000287,
                color.mix(0xffdf85, 0.58),
                5,
            )
        }
    }
}
fn greens(b: &mut Bench, id: usize, detail: bool) {
    let mut rng = Rng::new(3367 + id as u32 * 133);
    let n = if detail { 8 } else { 6 };
    for k in 0..n {
        let d = dir(2.399 * k as f32 + id as f32);
        let side = d.cross(Y);
        let tip = d * rng.range(0.052, 0.156) + Y * rng.range(0.12, 0.252);
        let start = d * 0.004 + Y * 0.008;
        let path = bend(start, d * 0.011 + Y * 0.167, tip);
        b.tube(&path, 0.00184, STEM, if detail { 8 } else { 4 });
        let paint = rgb([0x669634, 0x33723a, 0x489027, 0x86ae26][(k + id) % 4]);
        for j in 0..7 {
            let p = path[8 + j];
            let t = j as f32 / 7.;
            let tangent = (path[8 + j] - path[7 + j]).normalize();
            for s in [-1., 1.] {
                let span = (tangent * (0.48 + 0.315 * t) + side * s * (1. - t * 0.916))
                    * 0.037
                    * (1.23 - t * 0.576);
                let color = paint * rng.range(0.913, 1.139);
                Leaf {
                    base: p,
                    span,
                    width: 0.0088 - 0.0024 * t,
                    arch: 0.006,
                    color,
                }
                .form(
                    &mut b.m,
                    if detail { 12 } else { 4 },
                    s * 0.473,
                    0.371,
                    Mat::Leaf,
                );
                if detail && j < 5 {
                    for sign in [-1., 1.] {
                        let q = p + 0.544 * span + Y * 0.004;
                        Leaf {
                            base: q,
                            span: span * 0.39 + d * sign * 0.016,
                            width: 0.00473,
                            arch: 0.0014,
                            color,
                        }
                        .form(&mut b.m, 7, 0.346, 0.256, Mat::Leaf)
                    }
                }
            }
        }
    }
}
fn bundle(b: &mut Bench) {
    for (i, id) in [0, 3, 1].into_iter().enumerate() {
        let d = dir((i as f32 + 0.516) * TAU / 3.);
        let q = Quat::from_axis_angle(Y.cross(d), -0.302);
        b.at(d * 0.033, q, |b| {
            root(b, id, true);
            greens(b, id, true)
        });
    }
    binding(b, Y * 0.053, 0.0271)
}
pub(super) fn models() -> (Model, Model) {
    let mut rng = Rng::new(3853);
    let plot = Plot::bed(1.691, 1.139, 4, 0.051, 0.258, 0.103);
    let base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut plants: Vec<_> = (0..4)
        .map(|i| seedling(0.3, 0., |b| root(b, i, false)))
        .collect();
    plants.extend((0..4).map(|i| seedling(0.243, 0.132, |b| greens(b, i, false))));
    for j in 0..5 {
        for k in 0..10 {
            let u = (k as f32 - 4.5 + rng.range(-0.183, 0.165)) * 0.089;
            let id = match (j * 5 + k * 3) % 13 {
                2 | 4 => 3,
                1 | 8 => 1,
                6 | 7 | 12 => 2,
                _ => 0,
            };
            let v = if j == 4 {
                0.498
            } else {
                j as f32 * 0.232 - 0.367
            };
            let p = plot.site(u, v) + Y * rng.range(-0.012, 0.009);
            let scale = rng.range(0.855, 1.118);
            let angle = ry(rng.unit() * TAU);
            for slot in [id, 4 + (j + 3 * k) % 4] {
                plant(&mut plants[slot], p, angle, scale, &mut rng);
            }
        }
    }
    (
        bed("Carrot bed", base, plants, 0.39, 0.409),
        Bench::exhibit("Carrot bunch", 0.617, 0.045, |b| {
            b.at(O, rz(-0.615), bundle)
        }),
    )
}
