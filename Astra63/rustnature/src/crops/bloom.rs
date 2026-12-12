//! The two small-flowered crops use different branching, leaf shape, stem
//! pigment, flower placement and petal counts.
use super::*;

/// A shallow cup made from four facets per petal. Both edges sweep
/// inwards before the tip, keeping gaps between the adjacent petals.
fn tiny_bloom(m: &mut Mesh, base: Vec3, axis: Vec3, r: f32, c: Vec3, white: bool) {
    let lobes = if white { 5 } else { 4 };
    let side_width = if white { 0.423 } else { 0.486 };
    let core = rgb(if white { 0xe87567 } else { 0xec7a08 });
    let grain = rgb(if white { 0xffc498 } else { 0xffbd17 });
    let angle = (base.x * 173.41 + base.z * 320.72 + base.y * 39.51).sin() * PI;
    let cap = V::new(
        base + axis * (0.267 * r),
        axis,
        vec2(0.5, 0.5),
        grain,
        Mat::Flower,
    );
    for i in 0..lobes {
        let step = TAU / lobes as f32;
        let a = angle + i as f32 * step;
        let d = disk(axis, a);
        let across = axis.cross(d);
        let lift = 0.28 + 0.092 * (a * 1.87 + 116. * r).sin();
        let stretch = 0.949 + 0.083 * (a + angle).cos();
        let v = |t: f32, u: f32| {
            let front = t * stretch;
            let rise = t * lift + u * u * 0.057 + (1. - t) * t * 0.08;
            let n = (axis - d * (lift + 0.069 * (1. - 2. * t)) - across * u * 0.213).normalize();
            let col = core
                .lerp(c, smooth(0.03, 0.54, t))
                .lerp(Vec3::ONE, 0.159 * t * t);
            V::new(
                base + (d * front + across * (u * side_width) + axis * rise) * r,
                n,
                vec2(u * 0.5 + 0.5, t),
                col,
                Mat::Petal,
            )
        };
        let left = v(0.486, -0.902);
        let right = v(0.486, 0.902);
        let lip_l = v(0.851, -0.823);
        let lip_r = v(0.851, 0.823);
        m.tri(v(0., 0.), left, right);
        m.panel([left, lip_l, lip_r, right]);
        m.tri(lip_l, v(1., 0.), lip_r);
        let rim = |dir: Vec3| {
            V::new(
                base + (dir * 0.216 + axis * 0.06) * r,
                (dir * 0.52 + axis).normalize(),
                vec2(0., 0.),
                core,
                Mat::Flower,
            )
        };
        m.tri(cap, rim(d), rim(disk(axis, a + step)));
    }
}

fn floret(m: &mut Mesh, base: Vec3, axis: Vec3, r: f32, c: Vec3, detail: Detail, white: bool) {
    let count = if white { 5 } else { 4 };
    let center = if white { rgb(0xffaa86) } else { rgb(0xff9412) };
    if detail == Detail::Field {
        tiny_bloom(m, base, axis, r, c, white);
    } else {
        for j in 0..count {
            let d = disk(axis, j as f32 * TAU / count as f32);
            Petal {
                origin: base,
                axis,
                outward: d,
                length: r,
                width: r * 0.52,
                lift: r * 0.29,
                curl: 0.46,
                paint: [center, c, c.lerp(Vec3::ONE, 0.31)],
            }
            .draw(m, detail.pick(0, 2, 4), detail.pick(0, 2, 4));
        }
        bud(
            m,
            base + axis * r * 0.14,
            axis,
            r * 0.21,
            r * 0.19,
            center,
            detail.pick(0, 4, 6),
        );
        if detail == Detail::Study {
            for j in 0..6 {
                let d = disk(axis, TAU * j as f32 / 6.);
                let tip = base + axis * r * 0.39 + d * r * 0.26;
                m.cylinder(base, tip, 0.00046, 0.00035, 3, center, Mat::Flower);
                bud(m, tip, axis, 0.00088, 0.00108, center * 0.91, 4);
            }
        }
    }
}

fn foliage(m: &mut Mesh, start: Vec3, d: Vec3, len: f32, c: Vec3, detail: Detail, white: bool) {
    let span = d * len + Y * len * 0.17;
    if white {
        let across = d.cross(Y);
        let tilt = 0.17 + 0.24 * d.x;
        let droop = len * (0.11 + 0.18 * d.z);
        let steps = detail.pick(4, 8, 14);
        let at = |t: f32, u: f32| {
            let lobe = (PI * t).sin().max(0.).powf(0.63) * (1. - t * 0.737);
            let width = lobe * len * 0.649;
            let crease = u.abs() * width;
            let depth = t * len - 0.31 * crease * (1. - t);
            let lift = len * t * (1. - t) * 0.97 - droop * t * t;
            let p = start
                + depth * d
                + u * width * across
                + Y * (lift - 0.23 * crease + tilt * width * u);
            let n = (Y + d * (2. * droop / len * t - 0.97 + 1.94 * t) + across * (0.41 * u - tilt))
                .normalize();
            V::new(
                p,
                n,
                vec2(0.5 + u * 0.5, t),
                c * (0.68 + 0.35 * t + 0.13 * (1. - u.abs())),
                Mat::Leaf,
            )
        };
        for i in 0..steps {
            let a = i as f32 / steps as f32;
            let b = (i + 1) as f32 / steps as f32;
            for s in [-1., 1.] {
                m.panel([at(a, 0.), at(a, s), at(b, s), at(b, 0.)]);
            }
        }
        if detail != Detail::Field {
            let path = (0..=steps)
                .map(|j| at(j as f32 / steps as f32, 0.).p + Y * 0.00045)
                .collect::<Vec<_>>();
            stem(m, &path, 0.00124, c * 1.26, 4);
        }
    } else {
        Leaf {
            base: start,
            span,
            width: len * 0.238,
            arch: len * 0.243,
            color: c,
        }
        .form(m, detail.pick(4, 7, 10), 0.49, 0.48, Mat::Leaf);
    }
}

pub(super) fn plant(
    m: &mut Mesh,
    rng: &mut Rng,
    detail: Detail,
    variant: usize,
    white: bool,
) -> Bend {
    let h = if white {
        rng.range(0.49, 0.63)
    } else {
        rng.range(0.67, 0.85)
    };
    let shift = direction(rng.unit() * TAU) * 0.095;
    let base = if white { rgb(0xb44a38) } else { rgb(0x79a540) };
    let blade = if white { rgb(0x5b953f) } else { rgb(0x478150) };
    let tint = if white {
        rgb(0xfffcf4).lerp(rgb(0xffb7af), 0.061 * variant as f32)
    } else {
        rgb(0xffdc1f).lerp(rgb(0xffed43), rng.unit())
    };
    let stalk = |t: f32| (Y * h + shift) * t + Z * (0.025 * (5.2 * t).sin());
    let path = (0..=6).map(|j| stalk(j as f32 / 6.)).collect::<Vec<_>>();
    stem(m, &path, 0.0072, base, detail.pick(4, 6, 9));
    let phase = TAU * rng.unit();
    for i in 0..8 {
        let d = direction(phase + 2.39 * i as f32);
        let t = 0.07 + 0.081 * i as f32;
        let len = if white { 0.142 } else { 0.209 } * (1. - 0.74 * t);
        let point = stalk(t);
        let start = point + (d + Y * 0.74) * 0.043;
        stem(m, &[point, start], 0.0029, base, detail.pick(3, 4, 6));
        foliage(
            m,
            start,
            d,
            len,
            blade * rng.range(0.82, 1.21),
            detail,
            white,
        );
    }
    let branches = detail.pick(4, 5, 7);
    for j in 0..branches {
        let d = direction(phase + 2.39 * j as f32);
        let t = 0.39 + 0.36 * j as f32 / branches as f32;
        let start = stalk(t);
        let end = if j == 0 {
            stalk(1.)
        } else {
            stalk(rng.range(0.66, 0.99)) + d * rng.range(0.084, 0.169)
        };
        let bend = start.lerp(end, 0.47) + d * 0.025;
        let ink = base.lerp(rgb(0x939d42), if white { 0.21 } else { 0.68 });
        if j != 0 {
            stem(m, &[start, bend, end], 0.0047, ink, detail.pick(3, 5, 6));
        }
        if white {
            let n = detail.pick(11, 16, 21);
            for k in 0..n {
                let a = direction(2.39996 * k as f32 + phase);
                let spread = (k as f32 / n as f32).sqrt();
                let tip = end
                    + Y * (rng.range(0.061, 0.094) - 0.053 * spread * spread)
                    + a * (rng.range(0.042, 0.067) * spread);
                let normal = (Y + a * spread * 1.54).normalize();
                if detail != Detail::Field {
                    stem(m, &[end, tip], 0.00109, ink, 4);
                } else {
                    let side = normal.cross(a) * 0.0024;
                    m.face(end - side, end + side, tip, ink, Mat::Blade);
                }
                let shade = tint.lerp(rgb(0xffbea8), rng.range(0., 0.37));
                if detail != Detail::Field && (k + 2 * j) % 4 == 0 {
                    bud(m, tip, normal, 0.0062, 0.010, rgb(0xff8d87), 6);
                } else {
                    floret(m, tip, normal, rng.range(0.012, 0.020), shade, detail, true);
                }
            }
        } else {
            let n = detail.pick(9, 13, 16);
            for k in 0..n {
                let a = direction(2.4 * k as f32 + phase);
                let t = k as f32 / n as f32;
                let level = 1. - (1. - t) * 0.092 / h;
                let p = if j == 0 {
                    stalk(level)
                } else {
                    end.lerp(bend, (1. - t) * 0.69)
                };
                let tip = p + a * (0.063 - 0.044 * t) + Y * (0.024 + t * 0.028);
                let normal = (Y * (0.38 + 1.8 * t) + a).normalize();
                if detail != Detail::Field {
                    stem(m, &[p, tip], 0.00152, ink, 4);
                } else {
                    let side = normal.cross(a) * 0.0036;
                    m.face(p - side, p + side, tip, ink, Mat::Blade);
                }
                floret(m, tip, normal, rng.range(0.023, 0.033), tint, detail, false);
            }
            if detail != Detail::Field {
                for k in 0..9 {
                    let d = direction(2.4 * k as f32);
                    let top = end + 0.066 * Y + 0.018 * d;
                    let p = end + d * 0.008;
                    stem(m, &[p, top], 0.00187, ink * 1.16, 4);
                    bud(m, top, Y, 0.0053, 0.009, rgb(0xc1c333), 5);
                }
            }
        }
    }
    Bend {
        height: h * 0.89,
        amount: 0.121,
    }
}
