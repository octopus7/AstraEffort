//! Bottle-trunk baobab with spreading fingers, palmate foliage and
//! velvety, pendant fruit. Shoots grow out of the final pair of forks.
use super::*;

const RIND: Finish = Finish(0xb97344, Mat::Bark);
fn fan(seed: u32) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(seed);
        let shade = GREEN.mix(0x387946, rng.range(0.041, 0.891));
        for i in 0..16 {
            let d = dir(2.399 * i as f32);
            let r = (i as f32 / 16.).sqrt();
            let p = d * r * rng.range(0.473, 0.821) + Y * (rng.range(0.38, 0.641) - r * r * 0.33);
            let joint = p * 0.673 - Y * 0.087;
            limb(b, &[(O, 0.021), (joint, 0.014), (p, 0.004)], TWIG, 5);
            for j in 0..7 {
                let side = dir(j as f32 * 2.371 + i as f32);
                let base = joint.lerp(p, j as f32 / 7.);
                let tip = base + side * 0.135 + Y * rng.range(0.04, 0.19);
                b.rod(base, tip, 0.004, TWIG, 3);
                let paint = shade.mix(0xb3c334, rng.range(0., 0.631));
                for k in 0..5 {
                    let a = (k as f32 - 2.) * 0.641;
                    let axis = ry(a) * side;
                    let len = rng.range(0.129, 0.231) * (1. - a.abs() * 0.18);
                    Leaf {
                        base: tip,
                        span: (axis + Y * rng.range(-0.94, 0.19)) * len,
                        width: len * 0.296,
                        arch: len * 0.301,
                        color: paint.color() * rng.range(0.82, 1.19),
                    }
                    .broad(&mut b.m, 4, a * 0.39);
                }
            }
        }
    })
}

fn gourd(b: &mut Bench, from: Vec3, len: f32) {
    let p = from - Y * len;
    b.tube(&[from, from.lerp(p, 0.38) + X * 0.021, p], 0.0089, TWIG, 5);
    b.at(p, rz(0.184), |b| {
        b.ball(
            -Y * 0.181,
            vec3(0.119, 0.207, 0.121),
            Finish(0xbca433, Mat::Fruit),
            11,
        );
        b.ball(O, vec3(0.071, 0.069, 0.081), TIMBER, 7);
    })
}

pub(super) fn bottle() -> Model {
    let mut foliage: Vec<_> = (0..4).map(|i| fan(78623 + i * 9169)).collect();
    let tree = Bench::exhibit("Baobab", 0.611, 0.117, |b| {
        let mut rng = Rng::new(651871);
        roots(b, O, 1.133, RIND, 81821);
        let trunk = [
            (O, 1.638),
            (Y * 0.32, 1.421),
            (Y * 0.78, 1.327),
            (Y * 1.41 - X * 0.087, 1.37),
            (Y * 2.87 - X * 0.142, 1.238),
            (Y * 3.68 - X * 0.124, 1.021),
            (Y * 4.216, 0.913),
            (Y * 4.768 + X * 0.053, 0.943),
            (Y * 5.11 + X * 0.126, 0.713),
            (Y * 5.546 + X * 0.143, 0.388),
            (Y * 6.171 + X * 0.21, 0.098),
        ];
        limb(b, &trunk, RIND, 47);
        // Ribs flare out at the roots and disappear into the barrel.
        for i in 0..11 {
            let d = dir(i as f32 * 2.4);
            let side = d.cross(Y);
            let tilt = rng.range(-0.31, 0.24);
            let color = RIND.tint(rng.range(0.74, 1.18));
            limb(
                b,
                &[
                    (d * 1.426, 0.362),
                    (d * 1.283 + Y * 0.461, 0.316),
                    (trunk[3].0 + d * 1.257 + side * tilt, 0.213),
                    (trunk[4].0 + d * 1.14 + side * tilt, 0.129),
                    (trunk[5].0 + d * 0.899, 0.094),
                ],
                color,
                13,
            );
        }
        for i in 0..12 {
            let d = dir(i as f32 * 2.399);
            let s = d.cross(Y);
            let t = i as f32 / 12.;
            let reach = rng.range(2.48, 3.51) * (1. - t * t * 0.49);
            let start = trunk[6 + i / 3].0 + d * 0.31;
            let elbow = start + d * 0.91 + Y * rng.range(0.412, 0.837);
            let pt = start + d * reach + Y * (0.748 + 1.134 * t) + s * rng.range(-0.361, 0.403);
            let joint = elbow.lerp(pt, 0.461) + s * rng.range(-0.34, 0.46) - Y * 0.251;
            let w = rng.range(0.262, 0.447) * (1. - 0.341 * t);
            let c = RIND.tint(rng.range(0.84, 1.129));
            limb(
                b,
                &[
                    (start, w * 1.261),
                    (elbow, w),
                    (joint, w * 0.622),
                    (pt, 0.085),
                ],
                c,
                17,
            );
            for j in 0..5 {
                let root = match j {
                    0 => elbow,
                    1 | 2 => joint,
                    _ => pt,
                };
                let sign = if j % 2 == 0 { 1. } else { -1. };
                let fork = root
                    + s * sign * rng.range(0.319, 0.943)
                    + Y * rng.range(0.372, 1.04)
                    + d * rng.range(0.091, 0.514);
                let mid = root.lerp(fork, 0.61) + s * sign * 0.214 - Y * 0.129;
                limb(b, &[(root, w * 0.398), (mid, 0.087), (fork, 0.049)], c, 9);
                if j == 3 || (i + j) % 7 == 0 {
                    gourd(b, mid, rng.range(0.324, 0.749));
                }
                for (k, sign) in [-1., 1.].into_iter().enumerate() {
                    let tip =
                        fork + s * sign * rng.range(0.183, 0.567) + Y * rng.range(0.081, 0.479);
                    limb(b, &[(fork, 0.036), (tip, 0.014)], TWIG, 6);
                    let tone = vec3(
                        rng.range(0.849, 1.23),
                        rng.range(0.864, 1.09),
                        rng.range(0.742, 1.209),
                    );
                    plant(
                        &mut foliage[(i + j + k) % 4],
                        tip,
                        ry(rng.unit() * TAU),
                        rng.range(0.68, 1.176),
                        tone,
                    );
                }
            }
        }
    });
    crown(tree, foliage, 8.42, 0.014)
}
