//! Rounded violet drifts with multiple flower spikes per woody crown.
use super::*;

pub(super) fn plant(m: &mut Mesh, rng: &mut Rng, detail: Detail, variant: usize) -> Bend {
    let count = detail.pick(32, 29, 5);
    let phase = rng.unit() * TAU;
    let indigo = rgb(0x473782).lerp(rgb(0x77448f), rng.unit());
    let violet = rgb(0x8364d1).lerp(rgb(0xbd87e4), variant as f32 * 0.091);
    let silver = rgb(0x49795d).lerp(rgb(0xa8c180), rng.range(0.26, 0.68));
    for i in 0..count {
        let t = (i as f32 / count as f32).sqrt();
        let dir = direction(phase + i as f32 * 2.39996 + rng.range(-0.21, 0.18));
        let spread = if detail == Detail::Study {
            0.157
        } else {
            0.349
        };
        let h = rng.range(0.49, 0.57) * (1. - 0.41 * t * t);
        let start = dir * t * 0.055;
        let end = Y * h + dir * t * spread;
        let mid = start.lerp(end, 0.43) + dir * 0.038 * t;
        let slope = (end - mid).normalize();
        let low = rgb(0x485a36).lerp(silver, rng.range(0.25, 0.62));
        stem(m, &[start, mid, end], 0.0049, low, detail.pick(3, 4, 7));
        for k in 0..detail.pick(4, 7, 13) {
            let u = k as f32 / detail.pick(4, 7, 13) as f32;
            let base = if u < 0.52 {
                start.lerp(mid, u * 1.87)
            } else {
                mid.lerp(end, (u - 0.52) * 1.21)
            };
            let d = direction(phase + 1.56 * k as f32 + i as f32);
            for sign in [-1., 1.] {
                let len = rng.range(0.058, 0.123) * (1. - 0.46 * u);
                Leaf {
                    base,
                    span: (d * sign * 0.71 + slope * 0.67) * len,
                    width: 0.124 * len,
                    arch: 0.19 * len,
                    color: silver * rng.range(0.78, 1.2),
                }
                .blade(m, detail.pick(2, 3, 5));
            }
        }
        let size = rng.range(0.114, 0.178);
        let top = end + slope * size;
        let hue = violet * rng.range(0.86, 1.22);
        stem(
            m,
            &[end, top],
            if detail == Detail::Field {
                0.014
            } else {
                0.0041
            },
            indigo,
            detail.pick(4, 5, 7),
        );
        let turns = detail.pick(8, 6, 7);
        for k in 0..turns {
            let u = k as f32 / turns as f32;
            let base = end.lerp(top, 1. - (1. - u).powf(1.27));
            let width = 0.033 * (1. - 0.61 * u * u);
            let d = disk(slope, k as f32 * 2.42 + phase);
            let across = slope.cross(d);
            let ink = indigo.lerp(hue, 0.14 + 0.78 * u);
            if detail == Detail::Field {
                // Two folded calyces at each node form a violet spike.
                // The darker base is tucked into the stem. A pale upper
                // lip turns away from the axis at the end of each calyx.
                for sign in [-1., 1.] {
                    let ray = d * sign;
                    let axis = (slope * 0.88 + ray).normalize();
                    let edge = axis.cross(across).normalize();
                    let mid = base + axis * width * 0.83;
                    let tip = base + axis * width * 1.27 + slope * width * 0.126;
                    let a = V::new(base, ray, vec2(0.5, 0.), ink * 0.67, Mat::Flower);
                    let b = V::new(
                        tip,
                        axis,
                        vec2(0.5, 1.),
                        ink.lerp(hue, 0.53) * 1.28,
                        Mat::Flower,
                    );
                    let rim = [across, edge, -across, -edge].map(|n| {
                        V::new(
                            mid + n * width * 0.369,
                            (n + axis * 0.44).normalize(),
                            vec2(0.5 + 0.5 * n.dot(across), 0.6),
                            ink * 1.046,
                            Mat::Flower,
                        )
                    });
                    for i in 0..4 {
                        let j = (i + 1) % 4;
                        m.tri(a, rim[j], rim[i]);
                        m.tri(b, rim[i], rim[j]);
                    }
                }
            } else {
                // Loose staggered whorls of calyces. The lowest ring has a
                // visible gap, and the tender tip stays closed and pale.
                let pieces = if k + 1 == turns { 4 } else { 6 };
                let spin = phase + 1.15 * k as f32 + rng.range(-0.55, 0.55);
                for side in 0..pieces {
                    let az = spin + TAU * (side as f32 + rng.range(-0.21, 0.21)) / pieces as f32;
                    let d = disk(slope, az);
                    let axis = (slope * rng.range(0.86, 1.71) + d).normalize();
                    let base = base + slope * rng.range(-0.003, 0.006);
                    let length = width * rng.range(0.63, 1.16);
                    let tip = base + axis * length;
                    let c = ink.lerp(hue, rng.range(0., 0.44)) * rng.range(0.83, 1.17);
                    let r = length * 0.25 + 0.0012;
                    bud(
                        m,
                        base.lerp(tip, 0.5),
                        axis,
                        r,
                        length * 0.62,
                        c,
                        detail.pick(0, 4, 7),
                    );
                    if detail == Detail::Study && rng.unit() > 0.20 + 0.56 * u * u {
                        let tone = hue.lerp(rgb(0xffbbef), rng.range(0.07, 0.31));
                        let throat = tip + axis * length * 0.086;
                        let axis = (d + slope * 0.62).normalize();
                        for petal in 0..5 {
                            let outward = disk(axis, spin + TAU * petal as f32 / 5.);
                            let size = r * if petal < 2 { 1.63 } else { 1.08 };
                            Petal {
                                origin: throat,
                                axis,
                                outward,
                                length: size,
                                width: size * 0.62,
                                lift: 0.004,
                                curl: 0.69,
                                paint: [indigo, hue, tone * 1.15],
                            }
                            .draw(m, 3, 4);
                        }
                        bud(
                            m,
                            throat + axis * 0.0021,
                            axis,
                            0.0018,
                            0.0021,
                            rgb(0xf5d5ff),
                            5,
                        );
                    }
                }
            }
        }
    }
    Bend {
        height: 0.46,
        amount: 0.11,
    }
}
