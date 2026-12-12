//! Papery overlapping petals, notched foliage and pendant unopened buds.
use super::*;

pub(super) fn plant(m: &mut Mesh, rng: &mut Rng, detail: Detail, variant: usize) -> Bend {
    let h = rng.range(0.49, 0.68);
    let shift = direction(rng.unit() * TAU) * rng.range(0.04, 0.133);
    let lean = direction(rng.unit() * TAU) * 0.064;
    let along = |t: f32| Y * h * t + shift * t + lean * (t * PI).sin();
    let tint = rgb(0x639341).lerp(rgb(0x83ad54), rng.unit());
    let joints = detail.pick(5, 8, 14);
    let path = (0..=joints)
        .map(|j| along(j as f32 / joints as f32))
        .collect::<Vec<_>>();
    stem(m, &path, 0.006, tint, detail.pick(4, 6, 9));
    for j in 0..detail.pick(6, 9, 11) {
        let t = 0.04 + j as f32 * 0.056;
        let p = along(t);
        let d = direction(j as f32 * 2.4 + rng.range(-0.12, 0.18));
        let len = (1. - 0.72 * t) * rng.range(0.13, 0.214);
        let c = tint.lerp(rgb(0x316546), rng.range(0.16, 0.73)) * (0.75 + 0.36 * t);
        Leaf {
            base: p,
            span: (d + Y * (0.38 + 0.55 * t)) * len,
            width: 0.184 * len,
            arch: 0.164 * len,
            color: c,
        }
        .form(
            m,
            detail.pick(4, 9, 14),
            rng.range(-0.4, 0.52),
            0.73,
            Mat::Leaf,
        );
        if detail != Detail::Field {
            for k in 0..3 {
                let f = 0.182 + 0.193 * k as f32;
                let mid = p
                    + (d + Y * (0.38 + 0.55 * t)) * len * f
                    + Y * (4. * f * (1. - f) * 0.164 * len);
                for sign in [-1., 1.] {
                    let side = d.cross(Y) * sign;
                    Leaf {
                        base: mid,
                        span: (side * 0.35 + d * 0.26 + Y * 0.12) * len * (1. - 0.47 * f),
                        width: 0.055 * len,
                        arch: len * 0.055,
                        color: c * 1.09,
                    }
                    .broad(m, 4, 0.4 * sign);
                }
            }
        }
    }
    let bud_only = detail == Detail::Field && variant == 6;
    if variant % 3 == 1 || detail == Detail::Study || bud_only {
        let d = direction(rng.unit() * TAU);
        let start = along(0.38);
        let end = if bud_only {
            along(1.)
        } else {
            along(0.8) + d * 0.114
        };
        let branch = [
            start,
            start.lerp(end, 0.44) + d * 0.033,
            end - Y * 0.012,
            end + d * 0.014 + Y * 0.008,
            end + d * 0.035 + Y * 0.005,
            end + d * 0.045 - Y * 0.008,
        ];
        stem(m, &branch, 0.0043, tint * 1.08, detail.pick(4, 6, 8));
        let axis = (d * 0.33 - Y).normalize();
        let center = branch[5] + axis * 0.023;
        bud(
            m,
            center,
            axis,
            0.017,
            0.026,
            rgb(0x81a33e),
            detail.pick(5, 8, 12),
        );
        if detail != Detail::Field {
            for a in [0., PI] {
                let outward = disk(axis, a);
                let edge = center + outward * 0.017;
                stem(
                    m,
                    &[center - axis * 0.026, edge, center + axis * 0.026],
                    0.0014,
                    rgb(0xc1ca56),
                    4,
                );
            }
        }
    }
    if !bud_only {
        let at = along(1.);
        let axis = if detail == Detail::Study {
            (Y + X * 0.37 + Z * 0.82).normalize()
        } else {
            (Y + direction(rng.unit() * TAU) * rng.range(0.22, 0.92) + Z * 0.48).normalize()
        };
        let size = rng.range(0.069, 0.088);
        let red = rgb([
            0xef3825, 0xd9251a, 0xff5130, 0xf4321a, 0xff7559, 0xe51c22, 0xf5341f, 0xe83624,
        ][variant % 8]);
        let phase = rng.unit() * TAU + 0.39;
        for i in 0..4 {
            let a = i as f32 * 0.5 * PI + phase + rng.range(-0.123, 0.098);
            let direction = disk(axis, a);
            let inner = i % 2 == 0;
            let lift = if inner { 0.59 } else { 0.25 };
            let c = red
                * if inner {
                    rng.range(0.93, 1.09)
                } else {
                    rng.range(0.68, 0.91)
                };
            let dark = rgb(0x33132a).lerp(c, 0.035);
            let lip = c.lerp(rgb(0xffb27e), rng.range(0.13, 0.32));
            let petal = Petal {
                origin: at + axis * (if inner { 0.002 } else { 0. }),
                axis,
                outward: direction,
                length: size * rng.range(0.82, 1.1),
                width: size * rng.range(0.82, 0.94),
                lift: size * (lift + rng.range(-0.09, 0.12)),
                curl: rng.range(0.35, 0.91),
                paint: [dark, c, lip],
            };
            silk(m, &petal, detail, i as f32 * 1.17);
        }
        let heart = at + axis * 0.009;
        bud(
            m,
            heart,
            axis,
            size * 0.252,
            0.010,
            rgb(0x2c1532),
            detail.pick(6, 10, 14),
        );
        bud(
            m,
            heart + axis * 0.007,
            axis,
            size * 0.113,
            0.008,
            rgb(0xa2ac54),
            detail.pick(5, 7, 10),
        );
        if detail == Detail::Field {
            for i in 0..13 {
                let d = disk(axis, TAU * i as f32 / 13.);
                let p = heart + d * rng.range(0.011, 0.018) + axis * rng.range(0.008, 0.012);
                let side = d.cross(axis) * 0.001;
                m.face(heart + side, heart - side, p, rgb(0x371c34), Mat::Flower);
                bud(
                    m,
                    p,
                    d,
                    0.0017,
                    0.0025,
                    rgb(0xcd7932) * rng.range(0.54, 1.13),
                    4,
                );
            }
        } else {
            let n = detail.pick(0, 19, 37);
            for i in 0..n {
                let d = disk(axis, TAU * i as f32 / n as f32);
                let p = heart + d * rng.range(0.011, 0.019) + axis * rng.range(0.007, 0.016);
                stem(m, &[at + d * 0.006, p], 0.00092, rgb(0x542743), 4);
                bud(
                    m,
                    p,
                    d,
                    0.00136,
                    0.00247,
                    rgb(0xf5b142).lerp(rgb(0x342136), rng.range(0.18, 0.87)),
                    5,
                );
            }
            let tip = heart + axis * 0.015;
            for i in 0..9 {
                let d = disk(axis, TAU * i as f32 / 9.);
                m.cylinder(
                    tip,
                    tip + d * 0.007 - axis * 0.002,
                    0.00074,
                    0.00086,
                    4,
                    rgb(0x604635),
                    Mat::Flower,
                );
            }
        }
    }
    Bend {
        height: h,
        amount: 0.127,
    }
}

/// Unlike the small tubular florets, a poppy has four broad, rumpled shells.
/// Evaluate the rim in polar coordinates to keep the large petals rounded.
fn silk(m: &mut Mesh, petal: &Petal, detail: Detail, phase: f32) {
    let outward = petal.outward;
    let up = petal.axis;
    let across = up.cross(outward);
    let steps = detail.pick(5, 7, 13);
    let slices = detail.pick(12, 15, 26);
    let surface = |u: f32, t: f32| {
        let fluting = (u * 9.1 + phase).sin() * 0.058 + (18.5 * u + phase + 0.6 * t).sin() * 0.027;
        let theta = u * (0.97 + petal.width * 1.63 - 0.065 * t) + 0.085 * (phase + t).cos();
        let d = outward * theta.cos() + across * theta.sin();
        let r = t * petal.length * (1. - 0.31 * u.abs().powf(2.26) + fluting * t * 0.76);
        let h = petal.lift * t.powf(1.37) * (1. - 0.39 * u * u)
            + petal.length
                * petal.curl
                * (fluting * t * 2.46 + (t * PI).sin() * 0.094 + u * t * 0.142);
        petal.origin + d * r + up * h
    };
    let point = |j: usize, i: usize| {
        let t = j as f32 / steps as f32;
        let u = i as f32 * 2. / slices as f32 - 1.;
        let p = surface(u, t);
        let n = if j == 0 {
            up
        } else {
            let dv = surface(u, t + 0.004) - surface(u, t - 0.004);
            let du = surface(u + 0.004, t) - surface(u - 0.004, t);
            dv.cross(du).normalize_or_zero().lerp(up, 0.29).normalize()
        };
        let depth = t + 0.143 * u * u + 0.019 * (u * 21. + phase).cos();
        let c = petal.paint[0]
            .lerp(petal.paint[1], smooth(0.21, 0.419, depth))
            .lerp(petal.paint[2], smooth(0.61, 1., t));
        V::new(
            p,
            n,
            vec2(u * 0.5 + 0.5, t),
            c * (1. - 0.16 * u.abs().powi(4)),
            Mat::Petal,
        )
    };
    for j in 0..steps {
        for i in 0..slices {
            m.panel([
                point(j, i),
                point(j + 1, i),
                point(j + 1, i + 1),
                point(j, i + 1),
            ]);
        }
    }
}
