//! Flowering cherry. Each twig carries clusters of five-petal flowers at
//! different stages. The loose petals share the simulated leaf fall path.
use super::*;

const BARK: Finish = Finish(0x5a383c, Mat::Bark);

fn blossom(b: &mut Bench, p: Vec3, axis: Vec3, r: f32, phase: f32, color: Finish) {
    let (x, z) = axis.any_orthonormal_pair();
    let heart = color.mix(0xcb2147, 0.72);
    for i in 0..5 {
        let a = phase + TAU * i as f32 / 5.;
        let d = (x * a.cos() + z * a.sin()) * r;
        let side = axis.cross(d);
        let petal = |u: f32, t: f32| {
            let pm = p
                + d * t
                + side * u
                + axis * r * (0.27 * t + 0.32 * u * u + 0.087 * (a * 2.).cos() * t);
            let n = (axis - 0.35 * t * d / r - side * 0.81 * u / r).normalize();
            heart
                .mix(color.0, (t * 1.41).min(1.))
                .mix(0xfff0df, 0.43 * t * t)
                .vertex(pm, n, vec2(u + 0.5, t))
        };
        let ridge = petal(0., 0.57);
        let contour = [
            petal(0., 0.),
            petal(-0.375, 0.39),
            petal(-0.44, 0.76),
            petal(-0.21, 1.045),
            petal(0., 0.917),
            petal(0.21, 1.045),
            petal(0.44, 0.76),
            petal(0.375, 0.39),
        ];
        for j in 0..contour.len() {
            b.m.tri(ridge, contour[j], contour[(j + 1) % contour.len()]);
        }
    }
    let pollen = Finish(0xffcc60, Mat::Flower);
    let tip = p + axis * r * 0.235;
    let mut old = p + x * 0.23 * r;
    for i in 1..=6 {
        let a = TAU * i as f32 / 6.;
        let pt = p + (x * a.cos() + z * a.sin()) * 0.23 * r;
        b.m.face(tip, old, pt, pollen.color(), pollen.1);
        old = pt;
    }
}

fn bouquet(index: usize) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(34353 + 2911 * index as u32);
        let hue = [0xff99ad, 0xfa87a5, 0xffb2bf, 0xfca5c4][index];
        for i in 0..14 {
            let d = dir(2.4 * i as f32);
            let f = (i as f32 / 14.).sqrt();
            let end =
                d * f * rng.range(0.329, 0.562) + Y * (rng.range(0.381, 0.583) - 0.372 * f * f);
            let elbow = end * 0.52 - Y * 0.071;
            let offset = d.cross(Y) * 0.095;
            limb(b, &[(O, 0.014), (elbow, 0.0093), (end, 0.0031)], BARK, 5);
            for j in 0..11 {
                let q = dir(2.4 * j as f32 + f);
                let base = elbow.lerp(end, 0.27 + 0.073 * j as f32);
                let scale = rng.range(0.061, 0.119);
                let bud = base + q * scale + Y * rng.range(-0.054, 0.103);
                b.rod(base, bud, 0.0029, TWIG, 3);
                let c = Finish(hue, Mat::Petal)
                    .mix(0xffebec, rng.range(0., 0.46))
                    .mix(0xee497f, rng.range(0.0, 0.38));
                if j == 4 || (i + j) % 19 == 0 {
                    b.ball(bud, vec3(0.027, 0.043, 0.026), c.mix(0xb72353, 0.59), 5);
                } else {
                    let axis = ((bud - base).normalize() + Y * 0.23 + d * 0.16).normalize();
                    blossom(b, bud, axis, rng.range(0.051, 0.092), rng.unit() * TAU, c);
                }
            }
            for sign in [-1., 1.] {
                Leaf {
                    base: elbow,
                    span: d * 0.091 + sign * offset + Y * 0.043,
                    width: 0.034,
                    arch: 0.034,
                    color: rgb(0x99613e),
                }
                .broad(&mut b.m, 4, sign * 0.48);
            }
        }
    })
}

fn flutter(b: &mut Bench, p: Vec3, rng: &mut Rng) {
    let angle = rng.unit() * TAU;
    let q = Mat2::from_angle(angle);
    let motion = vec4(
        -3.,
        rng.unit(),
        rng.range(0.114, 0.232),
        rng.range(0.26, 1.083),
    );
    let data = Vec4::W * (p.y - 0.038).max(0.02);
    let size = rng.range(0.029, 0.058);
    let color = Finish(0xee669a, Mat::Flower).mix(0xffcbcd, rng.unit());
    let v = |u: f32, t: f32| {
        let uv = q * vec2(u, t) * size;
        color
            .tint(1. + 0.119 * t)
            .vertex(p + vec3(uv.x, uv.y * 0.31, uv.y), Y, uv)
            .data(data)
            .motion(motion)
    };
    let ring = [
        v(0., -1.),
        v(-0.63, 0.),
        v(-0.42, 0.73),
        v(0., 0.53),
        v(0.42, 0.73),
        v(0.63, 0.),
    ];
    for j in 0..6 {
        b.m.tri(v(0., 0.), ring[j], ring[(j + 1) % 6]);
    }
}

pub(super) fn bloom() -> Model {
    let mut sprays: Vec<_> = (0..4).map(bouquet).collect();
    let tree = Bench::exhibit("Cherry blossom", 0.367, 0.162, |b| {
        let mut rng = Rng::new(713533);
        let p = vec3(-0.45, 0., 0.);
        roots(b, p, 0.319, BARK, 934);
        let trunk = [
            (p, 0.52),
            (p + Y * 0.282, 0.439),
            (vec3(-0.346, 0.701, 0.043), 0.311),
            (vec3(-0.127, 1.031, 0.127), 0.289),
            (vec3(-0.081, 1.53, 0.161), 0.26),
            (vec3(-0.24, 1.881, 0.096), 0.213),
            (vec3(-0.182, 2.34, -0.117), 0.166),
            (vec3(0.136, 2.73, -0.211), 0.113),
            (vec3(0.188, 3.23, -0.264), 0.083),
            (vec3(0.447, 3.83, -0.19), 0.037),
        ];
        limb(b, &trunk, BARK, 24);
        for i in 0..12 {
            let a = i as f32 * 2.399 + 0.281;
            let d = dir(a);
            let side = d.cross(Y);
            let t = i as f32 / 12.;
            let base = trunk[3 + i / 2].0;
            let span = (2.3 - 1.45 * t.powf(1.54)) * rng.range(0.88, 1.24);
            let rise = rng.range(0.42, 1.026);
            let end = base + d * span + Y * rise + side * rng.range(-0.49, 0.49);
            let joint = base.lerp(end, 0.33) + Y * 0.261 + side * rng.range(-0.27, 0.29);
            let knee = base.lerp(end, 0.679) + Y * rng.range(-0.01, 0.29);
            let w = 0.164 - 0.092 * t;
            limb(
                b,
                &[
                    (base, w),
                    (joint, w * 0.762),
                    (knee, w * 0.471),
                    (end, 0.023),
                ],
                BARK,
                12,
            );
            for j in 0..6 {
                let root = match j {
                    0 | 1 => joint,
                    2 | 3 => knee,
                    _ => end,
                };
                let sign = if j % 2 == 0 { -1. } else { 1. };
                let offset = (side * sign * rng.range(0.292, 0.756)
                    + Y * rng.range(0.162, 0.743)
                    + d * rng.range(0.021, 0.53))
                    * (1. - 0.364 * t);
                let twig = root + offset;
                let mid = root.lerp(twig, 0.46) + d * rng.range(-0.124, 0.153) - Y * 0.127;
                limb(
                    b,
                    &[(root, w * 0.273), (mid, 0.023), (twig, 0.009)],
                    BARK,
                    7,
                );
                for (k, pt) in [mid, twig].into_iter().enumerate() {
                    let axis = (d * 0.263 + Y + side * sign * rng.range(0.1, 0.672)).normalize();
                    let q = Quat::from_rotation_arc(Y, axis) * ry(rng.unit() * TAU);
                    let tone = rng.range(0.89, 1.08);
                    let size = rng.range(0.754, 1.219);
                    plant(
                        &mut sprays[(i + j + k) % 4],
                        pt,
                        q,
                        size,
                        vec3(tone, tone * 0.974, tone),
                    );
                    if rng.unit() < 0.456 {
                        flutter(b, pt, &mut rng);
                    }
                }
            }
        }
        // Old pruning scar on the side of the trunk.
        let axis = (Z * 0.957 + Y * 0.42 - X * 0.28).normalize();
        let at = trunk[4].0;
        limb(b, &[(at, 0.141), (at + axis * 0.338, 0.111)], BARK, 13);
        b.disc(
            at + axis * 0.342,
            axis,
            0.088,
            0.013,
            Finish(0xb4784b, Mat::EndGrain),
        );
        for _ in 0..181 {
            let d = dir(rng.unit() * TAU);
            let pt = p + d * rng.range(0.709, 2.362) + Y * rng.range(0.005, 0.015);
            let s = 0.034 * rng.range(0.4, 1.47);
            let w = d.cross(Y) * s * 0.623;
            let color = rgb(0xff95af).lerp(rgb(0xf65882), rng.unit());
            b.m.quad(
                pt - d * s,
                pt - w,
                pt + d * s + Y * 0.007,
                pt + w,
                color,
                Mat::Flower,
            );
        }
    });
    crown(tree, sprays, 4.86, 0.018)
}
