//! Alternating ribbon leaves, tassels and exposed sweetcorn. The husk
//! blades open independently about the base of the cob.
use super::*;
const HUSK: Finish = Finish(0x639431, Mat::Blade);
const SILK: Finish = Finish(0xcc8739, Mat::Flower);
const LEN: f32 = 0.218;
fn cob(b: &mut Bench) {
    let mut rng = Rng::new(3985);
    let width = |t: f32| 0.0258 * (1. - 0.123 * t - 0.429 * t.powi(9) - 0.09 * (1. - t).powi(12));
    let corn = Finish(0xffbf21, Mat::Fruit);
    // The soft inner cob shows through the channels between rows.
    b.turn(
        O,
        Y,
        &(0..=32)
            .map(|k| {
                let t = k as f32 / 32.;
                (if k == 32 { 0. } else { width(t) * 0.829 }, t * LEN)
            })
            .collect::<Vec<_>>(),
        Finish(0xe99114, Mat::Petal),
        32,
    );
    for row in 0..31 {
        for file in 0..16 {
            let t = (row as f32 + 0.5 + 0.134 * (file % 2) as f32) / 31.;
            let angle = file as f32 * TAU / 16. + 0.247 * t + 0.012 * (t * 11. + file as f32).cos();
            let r = width(t);
            let tint = corn.mix(0xffee87, rng.range(0.021, 0.438) + 0.493 * t.powi(8));
            let delta = rng.range(-0.00037, 0.00037);
            let center = Y * (t * LEN + delta) + dir(angle) * (r * 0.826);
            b.at(center, ry(-angle) * rz(0.052 + 0.513 * t.powi(7)), |b| {
                // Map the waxy skin across files. A repeated near-zero UV on
                // every kernel would sample only the dark bottom of the rind.
                let start = b.m.vertices.len();
                b.block(O, vec3(r * 0.374, 0.00721, r * 0.369), 0.00267, tint);
                for v in &mut b.m.vertices[start..] {
                    v.uv = [(angle + v.p[2] / r) / TAU, 0.754 + 0.231 * t + v.p[0] * 9.];
                }
            });
        }
    }
    b.rod(-Y * 0.041, Y * 0.012, 0.0127, HUSK, 22);
    b.disc(
        -Y * 0.041,
        Y,
        0.0114,
        0.001,
        Finish(0xe6c972, Mat::EndGrain),
    );
    for (j, bend) in [1.523, 2.83, 2.352, 1.764, 0.451, 0.192, 0.916]
        .into_iter()
        .enumerate()
    {
        let a = (j as f32 + 0.29) * TAU / 7.;
        let outward = dir(a);
        let axis = Y.cross(outward);
        let blade = HUSK.mix(0xc3cf42, if j % 2 == 1 { 0.307 } else { 0.657 });
        let h = rng.range(0.248, 0.262);
        let start = b.m.vertices.len();
        let crease = Y * 0.001 + outward * 0.029;
        b.surface(
            [18, 40],
            Vec2::ONE,
            outward,
            |u, t| {
                let x = u * 2. - 1.;
                let folded = 0.728 * smooth(0.856, 1., t);
                let w = (0.0118 + 0.01685 * smooth(0., 0.061, t) - 0.0024 * t + 0.00047 * j as f32)
                    * (1. - folded);
                let theta = a + x * 0.637 * (1. - t.powi(26)) + 0.166 * t;
                let vein = 0.000219 * (x * 23. + 1.73 * t).cos();
                Y * (t * h - 0.016) + dir(theta) * (w + vein)
            },
            |u, t| blade.tint(0.915 + 0.127 * t + 0.046 * ((u - 0.5) * 46.).cos()),
        );
        // Each transverse rib follows a circular arc at full peel. Solve for
        // the pivot that returns this rib to its original rest position.
        for v in &mut b.m.vertices[start..] {
            let length = v.uv[1] * h - 0.017;
            if length <= 0. {
                continue;
            }
            let radius = (h - 0.017) / bend;
            let angle = length / radius;
            let from = crease + Y * length;
            let to = crease + radius * (outward * (1. - angle.cos()) + Y * angle.sin());
            let pivot = from.lerp(to, 0.5) + axis.cross(to - from) * (0.5 / (angle * 0.5).tan());
            let q = Quat::from_axis_angle(axis, angle);
            v.p = (to + q * (Vec3::from(v.p) - from)).to_array();
            v.n = (q * Vec3::from(v.n)).to_array();
            v.motion = [-7., pivot.x, pivot.y, pivot.z];
            v.data = axis.extend(-angle).to_array();
        }
    }
    for j in 0..48 {
        let a = j as f32 * 2.4;
        let d = dir(a);
        let start = Y * 0.209 + d * rng.range(0.002, 0.007);
        let reach = rng.range(0.0081, 0.022);
        let h = rng.range(0.029, 0.068);
        let path: Vec<_> = (0..=13)
            .map(|k| {
                let t = k as f32 / 13.;
                start
                    + Y * (h * t - 0.018 * t.powi(3))
                    + d * reach * t * t
                    + dir(a + t * 10.) * 0.0019 * t
            })
            .collect();
        b.tube(&path, 0.00045, SILK.mix(0xffd67e, rng.unit()), 5)
    }
}

fn stalk(b: &mut Bench, id: usize) {
    let mut rng = Rng::new(4513 + id as u32 * 253);
    let h = rng.range(1.64, 2.04);
    let path = bend(O, vec3(0.129, h * 0.56, 0.06), vec3(-0.037, h, 0.096));
    b.tube(&path, 0.0182, HUSK.tint(0.943), 7);
    for (i, &p) in path.iter().enumerate().take(14).skip(1) {
        let d = dir(i as f32 * 3.047 + rng.range(-0.4, 0.38));
        let t = i as f32 / 14.;
        let lift = 0.161 + 0.385 * t - 0.478 * (t * PI).sin();
        Leaf {
            base: p,
            span: d * rng.range(0.48, 0.702) * (1. - 0.53 * t) + Y * lift,
            width: 0.052 - 0.021 * t,
            arch: rng.range(0.141, 0.283),
            color: rgb(0x477b25).lerp(rgb(0xbbc838), t * 0.83),
        }
        .blade(&mut b.m, 12);
        if i == 6 || i == 9 {
            let q = Quat::from_rotation_arc(Y, (d * 0.48 + Y).normalize());
            b.at(p, q, |b| {
                b.turn(
                    O,
                    Y,
                    &[
                        (0.008, 0.),
                        (0.046, 0.084),
                        (0.038, 0.229),
                        (0.022, 0.313),
                        (0.003, 0.357),
                    ],
                    HUSK.tint(1.23),
                    11,
                );
                for k in 0..5 {
                    let side = dir(k as f32 * 2.39);
                    b.rod(
                        Y * 0.314,
                        Y * rng.range(0.365, 0.416) + side * 0.018,
                        0.004,
                        SILK,
                        4,
                    );
                }
            });
        }
    }
    let tip = path[14];
    for i in 0..9 {
        let d = dir(2.4 * i as f32);
        let end = if i == 8 {
            tip + Y * 0.291
        } else {
            tip + d * rng.range(0.074, 0.192) + Y * rng.range(0.132, 0.223)
        };
        b.rod(tip, end, 0.004, SILK, 5);
        for j in 2..10 {
            let n = dir(2.4 * j as f32);
            let q = tip.lerp(end, j as f32 * 0.092);
            b.rod(
                q,
                q + n * 0.009 + Y * 0.021,
                0.0042,
                SILK.mix(0xffec83, rng.range(0.158, 0.894)),
                4,
            )
        }
    }
}
pub(super) fn models() -> (Model, Model) {
    let mut rng = Rng::new(8714);
    let plot = Plot::bed(4.6, 3.38, 5, 0.192, 0.308, 0.343);
    let base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut plants: Vec<_> = (0..5)
        .map(|i| seedling(2.3, 0.053, |b| stalk(b, i)))
        .collect();
    for j in 0..5 {
        for k in 0..8 {
            let p = plot.site(
                (k as f32 - 3.5 + rng.range(-0.12, 0.126)) / 8.71,
                (j as f32 - 2.) / 5.,
            );
            plant(
                &mut plants[(j * 7 + k * 3) % 5],
                p - Y * 0.063,
                ry(rng.unit() * TAU),
                rng.range(0.84, 1.081),
                &mut rng,
            );
        }
    }
    (
        bed("Corn rows", base, plants, 0.618, 0.357),
        Bench::exhibit("Sweet corn", 0.25, 0.224, |b| {
            b.at(O, rz(-1.137) * ry(-0.538), cob)
        })
        .interactive(["Wrap husk", "Peel husk"]),
    )
}
