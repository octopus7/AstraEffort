//! Silver birch stool. Three separate leaders, paper bark and a second
//! pigment on each leaf to follow the seasonal control without a mesh swap.
use super::*;

const PAPER: Finish = Finish(0xf5e3c8, Mat::Bark);
const SCAR: Finish = Finish(0x473737, Mat::Bark);

fn fan(seed: u32) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(seed);
        let amber = Finish(0xf58116, Mat::Leaf).mix(0xffda26, rng.unit());
        for i in 0..9 {
            let d = dir(i as f32 * 2.399);
            let r = (i as f32 / 9.).sqrt();
            let span =
                d * (r * rng.range(0.342, 0.582)) + Y * (rng.range(0.57, 0.813) - r * r * 0.861);
            let point = |t: f32| span * t + Y * (t * (1. - t) * 0.692);
            let path = (0..=5)
                .map(|j| {
                    let t = j as f32 / 5.;
                    (point(t), 0.011 - 0.009 * t)
                })
                .collect::<Vec<_>>();
            limb(b, &path, SCAR, 4);
            for j in 0..24 {
                let t = 0.124 + 0.853 * (j as f32 + rng.unit()) / 24.;
                let q = dir(2.378 * j as f32 + i as f32);
                let u = t * 5.;
                let k = (u as usize).min(4);
                let p = path[k].0.lerp(path[k + 1].0, u - k as f32);
                let leaf = (q + Y * rng.range(-1.26, 0.981) + d * 0.381).normalize();
                let c = amber
                    .mix(0xffdd37, t * 0.47)
                    .mix(0xde4f08, rng.range(0., 0.401));
                let c2 = GREEN
                    .mix(0xc1d839, t * 0.481)
                    .mix(0x1c6533, rng.range(0.02, 0.71));
                let len = rng.range(0.094, 0.191);
                let first = b.m.vertices.len();
                Leaf {
                    base: p,
                    span: leaf * len,
                    width: len * rng.range(0.32, 0.411),
                    arch: len * 0.229,
                    color: c.color(),
                }
                .form(&mut b.m, 5, rng.range(-1.37, 1.12), 0.091, Mat::Leaf);
                for v in &mut b.m.vertices[first..] {
                    let gain = f32::from(v.pigment[0]) / (255. * c.color().x);
                    v.data = (c2.color() * gain).extend(1.).to_array();
                }
            }
        }
    })
}

fn trunk(b: &mut Bench, k: usize, rng: &mut Rng, out: &mut [Batch]) {
    let d = [-X, Z * 0.376 - X * 0.608, X][k];
    let h = [5.197, 7.171, 5.831][k];
    let p = [
        vec3(-0.41, 0., -0.11),
        vec3(0., 0., 0.37),
        vec3(0.436, 0., 0.176),
    ][k];
    let drift = [1.562, 0.741, 1.963][k];
    let point = |t: f32| {
        p + Y * h * t
            + d * t * drift
            + X * t * (0.152 * (t * 9.13 + k as f32).sin())
            + Z * (0.174 * (t * 5.24).sin())
    };
    let r = |t: f32| (1. - t).powf(0.741) * (0.132 + 0.066 * (-12. * t).exp()) + 0.018;
    roots(b, p, r(0.) * 0.697, SCAR, 41358 + k as u32);
    let path = (0..=37)
        .map(|j| {
            let t = j as f32 / 37.;
            (point(t), r(t))
        })
        .collect::<Vec<_>>();
    let start = b.m.vertices.len();
    limb(b, &path, PAPER, 20);
    for v in &mut b.m.vertices[start..] {
        v.data = [v.uv[0] / (TAU * r(0.)), v.uv[1] + 31.47 * k as f32, 0., -1.];
    }
    for i in 0..24 {
        let t = 0.289 + i as f32 * 0.029;
        let root = point(t);
        let axis = dir(i as f32 * 2.399 + k as f32);
        let side = axis.cross(Y);
        let reach = (1.61 - 1.23 * t.powf(1.93)) * rng.range(0.783, 1.097);
        let end = root + axis * reach + Y * rng.range(0.21, 0.963);
        let knee = root.lerp(end, 0.48) + Y * 0.128 + side * rng.range(-0.262, 0.133);
        let elbow = knee.lerp(end, 0.56) + side * 0.137 + Y * 0.096;
        let tint = PAPER.mix(0x50423b, rng.range(0.43, 0.96));
        limb(
            b,
            &[
                (root, r(t) * 0.44),
                (knee, 0.031),
                (elbow, 0.017),
                (end, 0.008),
            ],
            tint,
            8,
        );
        for j in 0..4 {
            let base = match j {
                0 => knee,
                1 => elbow,
                _ => end,
            };
            let pt =
                base + side * rng.range(-0.449, 0.396) + Y * rng.range(0.071, 0.46) + axis * 0.14;
            b.rod(base, pt, 0.009, TWIG, 5);
            let q = ry(rng.unit() * TAU) * rz(rng.range(-0.58, 0.61));
            let tone = vec3(1., rng.range(0.77, 1.29), 1.) * rng.range(0.76, 1.139);
            let size = rng.range(0.642, 1.158) * (1.12 - t * 0.25);
            plant(&mut out[(i + j + k) % 4], pt, q, size, tone);
        }
    }
}

pub(super) fn silver() -> Model {
    let mut out: Vec<_> = (0..4).map(|i| fan(34752 + i * 1318)).collect();
    let model = Bench::exhibit("Silver birch", 0.416, 0.114, |b| {
        let mut rng = Rng::new(481999);
        for k in 0..3 {
            trunk(b, k, &mut rng, &mut out);
        }
    });
    crown(model, out, 8.23, 0.031).interactive(["Summer foliage", "Autumn foliage"])
}
