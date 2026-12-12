//! Cordons on paired trellises and a separately modelled bunch.
use super::*;

fn leaf(b: &mut Bench, base: Vec3, span: Vec3, face: Vec3, paint: Vec3, detail: bool) {
    let len = span.length();
    let mid = span / len;
    let side = mid.cross(face).normalize();
    let n = side.cross(mid);
    let at = |u: f32, v: f32| {
        let t = 2. * u - 1.;
        let lobes = 1. - 0.273 * (v * PI * 2.48 - 0.06).sin().powi(8);
        let teeth = if detail {
            1. - 0.062 * (v * PI * 19.).sin().powi(4)
        } else {
            1.
        };
        let radial = (PI * v).sin().max(0.).powf(0.61) * lobes * teeth;
        let width = (0.995 - 0.644 * v) * 0.784 * radial + 0.008;
        let notch = radial * t.abs() * 0.327 * (1. - v).powi(2);
        let cup = 0.082 * (PI * v).sin() + 0.039 * (1. - t.abs()) - 0.094 * t * t;
        base + len * ((v - notch) * mid + side * t * width + n * radial * cup)
    };
    let (nu, nv) = if detail { (20, 76) } else { (4, 12) };
    let vertex = |i: usize, j: usize| {
        let u = i as f32 / nu as f32;
        let v = j as f32 / nv as f32;
        let p = at(u, v);
        let normal = (n + side * (u - 0.5) * 0.59 + mid * (v - 0.5) * 0.46).normalize();
        let green = paint * (0.786 + 0.28 * v + 0.084 * (1. - (u - 0.5).abs() * 2.));
        V::new(p, normal, vec2(u, v), green, Mat::Leaf)
    };
    for i in 0..nu {
        for j in 0..nv {
            b.m.panel([
                vertex(i, j),
                vertex(i + 1, j),
                vertex(i + 1, j + 1),
                vertex(i, j + 1),
            ]);
        }
    }
    if detail {
        for (u, end) in [
            (0.09, 0.22),
            (0.09, 0.582),
            (0.5, 0.972),
            (0.91, 0.582),
            (0.91, 0.22),
        ] {
            let vein: Vec<_> = (0..=24)
                .map(|k| {
                    let a = k as f32 / 24.;
                    at(0.5 + (u - 0.5) * a, end * a) + 0.00031 * n
                })
                .collect();
            b.tube(&vein, 0.00039, STEM.tint(1.48), 5);
        }
    }
}
fn curl(b: &mut Bench, base: Vec3, dir: Vec3) {
    let q = dir.normalize();
    let axis = q.cross(Y).normalize();
    let path: Vec<_> = (0..=82)
        .map(|i| {
            let a = i as f32 / 82.;
            let phase = a * TAU * 2.71;
            let r = 0.014 * (1. - a * 0.74) * smooth(0., 0.28, a);
            base + dir * (1. - (1. - a).powi(2))
                + r * (axis * phase.cos() + Y * phase.sin())
                + Y * 0.047 * a
        })
        .collect();
    b.tube(&path, 0.0013, STEM.tint(1.26), 6)
}
fn bunch(b: &mut Bench, rng: &mut Rng, detail: bool) {
    let scale = if detail { 1. } else { 1.51 };
    let members: &[_] = if detail {
        &[6, 9, 8, 7, 6, 5, 4, 3, 1]
    } else {
        &[5, 6, 5, 4, 3, 1]
    };
    let low = Y * (-0.0208 * scale * (members.len() as f32 - 1.));
    b.rod(O, low, 0.0028, STEM, 7);
    for (i, &count) in members.iter().enumerate() {
        let origin = -Y * (i as f32 * 0.0208 * scale);
        for j in 0..count {
            let phase = 0.426 * i as f32 + TAU * j as f32 / count as f32;
            let offset = if count > 1 {
                0.0136 / (PI / count as f32).sin()
            } else {
                0.
            };
            let center = origin
                + (dir(phase) * offset * rng.range(0.91, 1.059) + Y * rng.range(-0.0044, 0.0052))
                    * scale;
            let radius = rng.range(0.0131, 0.0151) * scale;
            let finish = Finish(
                [0x604399, 0x3c3177, 0x723d82, 0x4b3a88, 0x343972][(i + 3 * j) % 5],
                Mat::Fruit,
            );
            b.rod(origin + Y * 0.009, center, 0.00127, STEM, 5);
            fruit(
                b,
                center,
                if detail { 22 } else { 7 },
                |angle, v| {
                    let (s, c) = ((v - 0.5) * PI).sin_cos();
                    vec2(
                        c.max(0.) * (1. + 0.014 * (angle * 3. + phase).sin()),
                        s * 1.124,
                    ) * radius
                },
                |_, v| finish.tint(0.757 + 0.305 * v),
            );
        }
    }
}

fn study(b: &mut Bench) {
    let p = vec3(-0.014, 0.049, -0.004);
    b.tube(
        &[
            O,
            vec3(-0.011, 0.022, 0.002),
            p,
            p + vec3(0.033, 0.043, -0.009),
        ],
        0.0042,
        STEM.tint(0.83),
        9,
    );
    let mut rng = Rng::new(2134);
    bunch(b, &mut rng, true);
    for (s, len, t) in [(-1., 0.101, 0.037), (1., 0.083, 0.011)] {
        let base = p + vec3(0.038 * s, 0.007, -0.003);
        b.rod(p, base, 0.0023, STEM, 7);
        leaf(
            b,
            base,
            vec3(s * len, -t, 0.04),
            Z + Y * 0.67,
            rgb(if s > 0. { 0x70942c } else { 0x527721 }),
            true,
        );
    }
    curl(b, p, vec3(0.082, 0., 0.039));
}

fn cane(b: &mut Bench, id: usize) {
    let mut rng = Rng::new(93211 + id as u32 * 829);
    let bark = Finish(0x633320, Mat::Bark);
    let phase = id as f32 * 1.412;
    let stem: Vec<_> = (0..=17)
        .map(|j| {
            let t = j as f32 / 17.;
            let arch = (PI * t).sin();
            let x = 0.037 * (t * 6.2 + phase).sin() + 0.026 * phase.sin() - 0.055 * t;
            let z = 0.047 * arch * (6.12 * t - 1.6 * phase).cos();
            vec3(x, t * 0.818, z)
        })
        .collect();
    b.tube(&stem, 0.033, bark, 9);
    b.tube(&stem[..4], 0.039, bark, 9);
    for i in [6, 11] {
        let center = stem[i];
        let axis = (dir(phase + i as f32) + Y * 0.864).normalize();
        b.rod(center, center + axis * 0.084, 0.018, bark, 8);
        b.pin(center + axis * 0.084, axis, 0.017, OAK);
    }
    let arm = |x: f32| {
        vec3(
            x,
            0.813 + 0.019 * (x * 11.96 + phase).sin(),
            0.014 * (x * 15.6).cos(),
        )
    };
    let path: Vec<_> = (-5..=5).map(|k| arm(k as f32 * 0.056)).collect();
    b.tube(&path, 0.023, bark, 8);
    for j in 0..5 {
        let a = arm(-0.224 + j as f32 * 0.112);
        let side = if (j + id).is_multiple_of(2) { 1. } else { -1. };
        let shoot = vec3(
            rng.range(-0.134, 0.183),
            rng.range(0.366, 0.576),
            side * rng.range(0.063, 0.197),
        );
        b.rod(a, a + shoot, 0.0093, STEM.tint(0.773), 6);
        let q = a + Z * side * rng.range(0.129, 0.198) + Y * rng.range(-0.069, 0.109);
        b.rod(a, q, 0.008, STEM, 6);
        b.at(q, ry(rng.unit() * TAU), |b| bunch(b, &mut rng, false));
        for k in 0..6 {
            let base = a + shoot * ((k + 1) as f32 / 6.);
            let s = if k % 2 == 0 { 1. } else { -1. };
            let span = vec3(
                rng.range(-0.181, 0.162),
                rng.range(-0.124, 0.069),
                s * rng.range(0.091, 0.198),
            );
            let shade = rgb([0x537821, 0x61922e, 0x91ad2f, 0x3f7126][(j + k + id) % 4]);
            leaf(b, base, span, Y, shade, false);
        }
    }
}

pub(super) fn models() -> (Model, Model) {
    let plot = Plot::bed(3.814, 2.114, 2, 0.173, 0.246, 0.618);
    let mut rng = Rng::new(77155);
    let mut b = Bench {
        m: plot.soil(&mut rng),
    };
    let mut samples: Vec<_> = (0..4)
        .map(|id| seedling(1.46, 0.018, |v| cane(v, id)))
        .collect();
    for row in 0..2 {
        let v = row as f32 * 0.5 - 0.25;
        for u in [-0.456, 0., 0.456] {
            let p = plot.site(u, v) - Y * 0.056;
            b.block(p + Y * 0.786, vec3(0.091, 1.572, 0.092), 0.011, OAK);
            b.block(p + Y * 1.535, vec3(0.104, 0.031, 0.104), 0.009, IRON);
            for h in [0.865, 1.248] {
                b.ring(p + Y * h, Y, 0.061, 0.009, IRON);
            }
        }
        for height in [0.795, 1.186] {
            let path: Vec<_> = (0..=28)
                .map(|i| plot.site((i as f32 / 28. - 0.5) * 0.912, v) + vec3(0., height, 0.041))
                .collect();
            b.tube(&path, 0.0047, IRON, 6)
        }
        for i in 0..6 {
            let u = (i as f32 - 2.5) * 0.149;
            let p = plot.site(u, v) - Y * 0.036;
            let q = ry(rng.range(-0.14, 0.14));
            plant(
                &mut samples[(i + row) % 4],
                p,
                q,
                rng.range(0.971, 1.039),
                &mut rng,
            );
        }
    }
    (
        bed("Vineyard", b, samples, 0.451, 0.315),
        Bench::exhibit("Grape cluster", 0.257, 0.226, study),
    )
}
