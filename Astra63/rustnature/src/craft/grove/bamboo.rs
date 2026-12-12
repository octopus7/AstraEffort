//! Several culms growing from one rhizome. Nodes have a raised collar,
//! a faded sheath band, and two opposing ranks of small leafy branches.
use super::*;

const COLLAR: Finish = Finish(0xc7c679, Mat::Bark);
const CANE: Finish = Finish(0x678f31, Mat::Enamel);
fn spray_of_leaves(seed: u32) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(seed);
        for j in 0..5 {
            let d = dir(j as f32 * 0.53 - 1.129);
            let peak = rng.range(0.18, 0.671);
            let reach = rng.range(0.53, 0.897);
            let tip = d * reach + Y * peak;
            let at = |t: f32| tip * t + Y * (t * (1. - t) * 0.49);
            let path = (0..=6)
                .map(|k| {
                    let t = k as f32 / 6.;
                    (at(t), 0.014 - 0.012 * t)
                })
                .collect::<Vec<_>>();
            limb(b, &path, CANE.tint(0.71), 5);
            for k in 0..14 {
                let t = 0.329 + 0.67 * (k as f32 + rng.unit()) / 14.;
                let sign = if k % 2 == 0 { 1. } else { -1. };
                let delta = (d + d.cross(Y) * rng.range(0.483, 1.31) * sign
                    - Y * rng.range(0.06, 1.391))
                .normalize();
                let size = rng.range(0.273, 0.452);
                let paint = GREEN
                    .mix(0x125940, rng.range(0.08, 0.82))
                    .mix(0xb4d740, 0.37 * t * rng.unit());
                Leaf {
                    base: at(t),
                    span: delta * size,
                    width: size * 0.138,
                    arch: size * rng.range(0.17, 0.39),
                    color: paint.color(),
                }
                .broad(&mut b.m, 8, sign * rng.range(0.09, 0.93));
            }
        }
    })
}

fn culm(b: &mut Bench, shade: Finish, length: f32, r: f32, r2: f32, cut: bool) {
    let profile = [
        (r * 1.038, 0.),
        (r * 1.102, 0.017),
        (r * 1.089, 0.036),
        (r * 0.976, 0.053),
        (r * 0.931, length * 0.231),
        ((r + r2) * 0.442, length * 0.67),
        (r2, length),
    ];
    b.turn(O, Y, &profile, shade, 17);
    b.turn(
        O,
        Y,
        &[
            (r, 0.),
            (r * 1.126, 0.011),
            (r * 1.137, 0.021),
            (r * 1.12, 0.033),
        ],
        COLLAR,
        17,
    );
    b.turn(
        O,
        Y,
        &[(r * 1.111, 0.031), (r * 1.146, 0.039), (r * 0.98, 0.052)],
        shade.tint(0.517),
        17,
    );
    b.turn(
        O,
        Y,
        &[(r * 0.99, 0.054), (r * 0.941, length * 0.214)],
        shade.mix(0xdce6b2, 0.27),
        17,
    );
    if cut {
        b.turn(
            O,
            Y,
            &[
                (r2, length - 0.012),
                (r2 * 1.03, length),
                (r2 * 0.696, length),
                (r2 * 0.69, length - 0.017),
            ],
            Finish(0xe3bd75, Mat::EndGrain),
            17,
        );
        b.turn(
            O,
            Y,
            &[
                (r2 * 0.69, length - 0.017),
                (r2 * 0.649, length * 0.36),
                (0., length * 0.36),
            ],
            TWIG,
            17,
        );
    }
}

fn shoot(b: &mut Bench, p: Vec3, size: f32) {
    let c = Finish(0x815133, Mat::Bark);
    b.turn(
        p,
        Y,
        &[(0.139, 0.), (0.126, 0.269), (0.047, 0.486), (0., 0.595)]
            .map(|(r, h)| (r * size, h * size)),
        c,
        11,
    );
    for i in 0..14 {
        let d = dir(2.398 * i as f32);
        let t = i as f32 / 14.;
        let z = d.cross(Y);
        let paint = c.mix(0x9aaf3a, t * t);
        b.surface(
            [7, 7],
            vec2(0.17, 0.36),
            d,
            |u, v| {
                let h = 0.42 * t + v * 0.263;
                let w = (1. - v * v).max(0.).sqrt();
                let a = (u - 0.5) * 2.57 * w;
                let rad = (0.166 - 0.146 * t * t - 0.052 * v + v.powi(9) * 0.039).max(0.018);
                p + size * (Y * h + (d * a.cos() + z * a.sin()) * rad)
            },
            |u, v| {
                paint.mix(
                    0xf6d166,
                    (2. * u - 1.).abs().powi(5) * 0.44 + v.powi(5) * 0.43,
                )
            },
        );
    }
}

pub(super) fn clump() -> Model {
    let mut sprays: Vec<_> = (0..3).map(|i| spray_of_leaves(67653 + i * 2347)).collect();
    let model = Bench::exhibit("Bamboo stand", 0.214, 0.176, |b| {
        let mut rng = Rng::new(164885);
        let culms = [
            (-0.772, 0.216, 0.307, 0.093, 8),
            (-0.635, -0.321, 0.089, 0.123, 11),
            (-0.211, 0.124, -0.033, 0.114, 10),
            (0.219, -0.548, 0.112, 0.109, 12),
            (0.292, 0.342, -0.179, 0.132, 9),
            (0.74, 0.119, -0.297, 0.093, 7),
            (0.921, -0.303, -0.189, 0.111, 10),
            (0.116, 0.652, 0.093, 0.109, 2),
            (0.551, 0.687, -0.176, 0.104, 1),
        ];
        for (i, (x, z, lean, r, n)) in culms.into_iter().enumerate() {
            let q = rz(lean) * rx(rng.range(-0.146, 0.112));
            let p = vec3(x, 0., z);
            let color = CANE
                .mix(0x0d5b42, rng.range(0.08, 0.91))
                .mix(0xc1ce52, rng.range(0.0, 0.191));
            let mut y = 0.;
            for j in 0..n {
                let t = j as f32 / n as f32;
                let len = rng.range(0.42, 0.592) * (1. - t * t * 0.166);
                let is_cut = j == n - 1 && n <= 2;
                let rad = if n <= 2 {
                    r * (1. - 0.027 * j as f32)
                } else {
                    r * (1. - 0.632 * t.powf(2.16))
                };
                let top = if n <= 2 {
                    0.973 * rad
                } else {
                    r * (1. - 0.632 * ((j + 1) as f32 / n as f32).powf(2.16))
                };
                b.at(p + q * Y * y, q, |b| {
                    culm(b, color.tint(0.92 + t * 0.26), len, rad, top, is_cut)
                });
                if (j >= 3 && (j % 2 == 1 || j >= n - 2)) || (i == 5 && j == 2) {
                    let a = i as f32 * 2.373 + j as f32 * 2.47;
                    let axis = ry(a) * rz(rng.range(-0.257, 0.22));
                    let root = p + q * Y * y;
                    let gap = axis * X * rad * 1.26;
                    b.rod(root, root + gap, rad * 0.32, color, 6);
                    plant(
                        &mut sprays[(i + j) % 3],
                        root + gap,
                        axis,
                        rng.range(0.711, 1.282),
                        Vec3::splat(rng.range(0.882, 1.131)) * (0.72 + t * 0.51),
                    );
                }
                y += len;
            }
            if n > 2 {
                let pt = p + q * Y * y;
                for (j, batch) in sprays.iter_mut().enumerate() {
                    let axis = ry(i as f32 + 2.09 * j as f32) * rz(0.641);
                    plant(
                        batch,
                        pt,
                        axis,
                        rng.range(0.563, 0.826),
                        vec3(1.231, 1.176, 0.91),
                    );
                }
            }
        }
        for (i, (x, z, r)) in [
            (-1., 0.586, 0.71),
            (-0.65, 0.814, 0.99),
            (1.076, 0.583, 1.18),
            (-0.373, 0.733, 0.532),
        ]
        .into_iter()
        .enumerate()
        {
            let p = vec3(x, 0., z);
            b.at(p, rz(0.13 * (i as f32 - 1.5)), |b| shoot(b, O, r));
        }
        for _ in 0..107 {
            let d = dir(rng.unit() * TAU);
            let p = vec3(rng.range(-1., 1.), 0.007, rng.range(-0.53, 0.62));
            Leaf {
                base: p,
                span: d * rng.range(0.193, 0.441),
                width: 0.039,
                arch: rng.range(0.012, 0.031),
                color: rgb(0xb4903d),
            }
            .broad(&mut b.m, 4, 0.036);
        }
    });
    crown(model, sprays, 6.823, 0.023)
}
