//! Layered ray florets, spiralling seeds, and a ring of pointed bracts.
use super::*;

pub(super) fn plant(m: &mut Mesh, rng: &mut Rng, detail: Detail, variant: usize) -> Bend {
    let h = rng.range(1.25, 1.53);
    let leaf = rgb(0x447421).lerp(rgb(0x85a631), rng.unit() * 0.62);
    let stalk = rgb(0x84a63b);
    let shift = direction(rng.unit() * TAU) * 0.114;
    let face = (Z + X * rng.range(-0.56, 0.44) + Y * rng.range(0.17, 0.83)).normalize();
    let at = |t: f32| Y * h * t + shift * t + face * (0.179 * t.powi(12));
    let n = detail.pick(7, 12, 20);
    let path = (0..=n).map(|j| at(j as f32 / n as f32)).collect::<Vec<_>>();
    stem(m, &path, 0.025, stalk, detail.pick(6, 9, 12));
    for j in 0..detail.pick(9, 12, 15) {
        let t = 0.087 + 0.846 * j as f32 / detail.pick(9, 12, 15) as f32;
        let az = j as f32 * 2.4 + variant as f32 * 0.71;
        let d = direction(az);
        let base = at(t);
        let len = rng.range(0.254, 0.393) * (1. - t.powi(3) * 0.57);
        let delta = (d * 0.37 + Y * 0.257) * len;
        stem(m, &[base, base + delta], 0.0097, stalk, 4);
        let span = (d + Y * rng.range(-0.55, -0.08)) * len;
        let c = leaf.lerp(rgb(0xb8c149), rng.range(0.04, 0.43) * t) * rng.range(0.82, 1.16);
        let arch = len * 0.28;
        Leaf {
            base: base + delta,
            span,
            width: len * 0.382,
            arch,
            color: c,
        }
        .form(
            m,
            detail.pick(4, 8, 20),
            rng.range(-0.69, 0.63),
            0.093,
            Mat::Leaf,
        );
        if detail != Detail::Field {
            let vein = (0..=8)
                .map(|i| {
                    let v = i as f32 / 8.;
                    base + delta + span * v + Y * (arch * 4. * v * (1. - v) + 0.0017)
                })
                .collect::<Vec<_>>();
            stem(m, &vein, 0.0034, c * 1.41, 5);
        }
    }
    let center = at(1.) + face * 0.045;
    let r = rng.range(0.105, 0.143);
    bud(
        m,
        at(1.),
        face,
        r * 1.11,
        0.063,
        leaf,
        detail.pick(10, 16, 24),
    );
    let count = detail.pick(21, 31, 37);
    for j in 0..count {
        let phase = j as f32 * TAU / count as f32;
        let d = disk(face, phase);
        if j % 2 == 0 {
            let start = center - face * 0.064 + d * r * 0.43;
            Leaf {
                base: start,
                span: (d - face * 0.49) * r,
                width: r * 0.29,
                arch: 0.011,
                color: leaf * 1.16,
            }
            .broad(m, detail.pick(2, 4, 7), 0.32);
        }
        let length = r * rng.range(0.81, 1.28);
        let up = rng.range(-0.23, 0.31);
        let gold = rgb(0xffad0e).lerp(rgb(0xffdf30), rng.unit());
        let side = face.cross(d);
        let steps = detail.pick(3, 6, 10);
        let section = |i: usize| {
            let t = i as f32 / steps as f32;
            let w = (PI * t).sin().max(0.).powf(0.73) * r * 0.252;
            let base =
                center + d * (r * 0.81 + length * t) + face * r * (up * t + 0.14 * (PI * t).sin());
            let c = rgb(0xc66708)
                .lerp(gold, smooth(0., 0.49, t))
                .lerp(rgb(0xffeb80), 0.56 * t * t);
            [-1.0_f32, 0., 1.].map(|u| {
                let p = base + (side * u + face * 0.287 * u * u) * w;
                let normal = (face - side * u * 0.46 + d * (0.65 * t - up - 0.37)).normalize();
                V::new(
                    p,
                    normal,
                    vec2(u * 0.5 + 0.5, t),
                    c * (1. - 0.029 * u),
                    Mat::Petal,
                )
            })
        };
        let mut a = section(0);
        for k in 1..=steps {
            let b = section(k);
            for i in 0..2 {
                m.panel([a[i], a[i + 1], b[i + 1], b[i]]);
            }
            a = b;
        }
    }
    bud(
        m,
        center,
        face,
        r,
        0.042,
        rgb(0x512619),
        detail.pick(22, 26, 32),
    );
    let seeds = detail.pick(223, 349, 648);
    for j in 0..seeds {
        let t = (j as f32 / seeds as f32).sqrt();
        let d = disk(face, j as f32 * 2.399963);
        let point = center + d * (t * r) + face * (0.042 * (1. - t * t).sqrt());
        let color = rgb(0x573522)
            .lerp(rgb(0x91461e), 0.75 * t)
            .lerp(rgb(0xe69823), smooth(0.72, 1., t))
            * rng.range(0.77, 1.26);
        // Each floret sinks partway into the underlying disc, even along
        // the sloped rim. Size follows the area available for this spiral.
        let normal = (face * (1. - t * t).sqrt() + d * (0.042 * t / r)).normalize();
        let scale = r / (seeds as f32).sqrt();
        let radius = scale * (0.86 + t * t * 0.13);
        bud(
            m,
            point - normal * scale * 0.18,
            normal,
            radius,
            scale * (1.05 + 0.33 * t),
            color * (1.32 + t * t * 0.38),
            detail.pick(4, 5, 6),
        );
    }
    Bend {
        height: h,
        amount: 0.076,
    }
}
