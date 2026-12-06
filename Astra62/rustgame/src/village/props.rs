use super::craft::{Site, hewn, vertical};
use super::roof::{self, Roof};
use crate::geometry::{Finish, Geometry, Rng, lit, mix, rgb, tint};
use crate::terrain::height;
use macroquad::prelude::*;
use std::f32::consts::TAU;

pub(super) fn chimney(g: &mut Geometry, s: Site, rng: &mut Rng) {
    let x = 1.35;
    let z = -0.29;
    let low = 2.83;
    let course = 0.236;
    let cream = rgb(0xcbbb9f);
    g.faced_block(
        s.p(x, low + 0.69, z),
        vec3(0.535, 1.39, 0.48),
        rgb(0xab9a86),
        Finish::Stone,
    );
    for row in 0..6 {
        let y = low + (row as f32 + 0.5) * course;
        let cx = x + 0.036 * row as f32 / 6.;
        let cut = if row % 2 == 0 { 0.09 } else { -0.09 };
        let color = |r: &mut Rng| mix(cream, rgb(0xe0cfb1), r.unit());
        for (a, b) in [(-0.289, cut), (cut + 0.008, 0.289)] {
            g.masonry(
                s.p(cx + (a + b) * 0.5, y, z + 0.134),
                vec3(b - a, course - 0.006, 0.248),
                color(rng),
                0.044,
            );
        }
        for (a, b) in [(-0.289, -cut), (-cut + 0.008, 0.289)] {
            g.masonry(
                s.p(cx + (a + b) * 0.5, y, z - 0.123),
                vec3(b - a, course - 0.004, 0.258),
                color(rng),
                0.042,
            );
        }
    }
    let rim = s.p(x + 0.036, low + course * 6. + 0.061, z);
    for side in [-1., 1.] {
        g.masonry(
            rim + Vec3::X * side * 0.229,
            vec3(0.186, 0.153, 0.603),
            rgb(0xc6ad8e),
            0.043,
        );
        g.masonry(
            rim + Vec3::Z * side * 0.224,
            vec3(0.276, 0.153, 0.154),
            rgb(0xd4be9e),
            0.035,
        );
    }
    g.block(
        rim - Vec3::Y * 0.035,
        vec3(0.34, 0.023, 0.36),
        rgb(0x6c6357),
    );
}

pub(super) fn barrel(g: &mut Geometry, near: Vec3, rng: &mut Rng) {
    let o = vec3(near.x, height(near.x, near.z) - 0.015, near.z);
    let levels = [
        (0., 0.222),
        (0.075, 0.244),
        (0.22, 0.278),
        (0.411, 0.291),
        (0.60, 0.280),
        (0.74, 0.251),
        (0.789, 0.240),
    ];
    let point = |angle: f32, y: f32, r: f32| o + vec3(angle.cos() * r, y, angle.sin() * r);
    const STAVES: usize = 17;
    for i in 0..STAVES {
        let a = TAU * i as f32 / STAVES as f32 + 0.005;
        let b = TAU * (i + 1) as f32 / STAVES as f32 - 0.005;
        let c = mix(rgb(0xb8804b), rgb(0xd3a26b), rng.range(0.1, 0.94));
        let axis_base = point((a + b) * 0.5, 0.42, 0.27);
        g.wood(axis_base, Vec3::Y, |g| {
            for layer in levels.windows(2) {
                let ((y, r), (yy, rr)) = (layer[0], layer[1]);
                let normal = vec3(
                    ((a + b) * 0.5).cos(),
                    -(rr - r) / (yy - y),
                    ((a + b) * 0.5).sin(),
                );
                g.quad(
                    point(a, y, r),
                    point(b, y, r),
                    point(b, yy, rr),
                    point(a, yy, rr),
                    lit(c, normal),
                );
            }
            g.quad(
                point(a, 0.789, 0.240),
                point(b, 0.789, 0.240),
                point(b, 0.789, 0.219),
                point(a, 0.789, 0.219),
                lit(c, Vec3::Y),
            );
            g.quad(
                point(a, 0.789, 0.219),
                point(b, 0.789, 0.219),
                point(b, 0.755, 0.219),
                point(a, 0.755, 0.219),
                tint(c, 0.83),
            );
        });
    }
    let stave_radius = |y: f32| {
        let band = levels
            .windows(2)
            .find(|pair| (pair[0].0..=pair[1].0).contains(&y))
            .unwrap();
        let ((a, r), (b, s)) = (band[0], band[1]);
        r + (s - r) * (y - a) / (b - a)
    };
    for (yc, h) in [(0.137, 0.050), (0.624, 0.057), (0.748, 0.024)] {
        let lo = yc - h * 0.5;
        let hi = yc + h * 0.5;
        let lower = stave_radius(lo) + 0.004;
        let upper = stave_radius(hi) + 0.005;
        for i in 0..STAVES {
            let a = TAU * i as f32 / STAVES as f32;
            let b = TAU * (i + 1) as f32 / STAVES as f32;
            let angle = (a + b) * 0.5;
            let n = vec3(angle.cos(), 0., angle.sin());
            let c = mix(
                rgb(0x798279),
                rgb(0x989b86),
                0.38 + 0.26 * (angle * 2.0 + yc * 4.).cos(),
            );
            g.quad(
                point(a, lo, lower),
                point(b, lo, lower),
                point(b, hi, upper),
                point(a, hi, upper),
                lit(c, n),
            );
            g.quad(
                point(a, hi, upper),
                point(b, hi, upper),
                point(b, hi + 0.004, upper - 0.003),
                point(a, hi + 0.004, upper - 0.003),
                lit(c, n + Vec3::Y),
            );
        }
        if h > 0.035 {
            let angle = 1.73 + yc * 0.45;
            let front = stave_radius(yc) + 0.010;
            let c = rgb(0x8b8e79);
            g.quad(
                point(angle - 0.14, lo + 0.002, lower + 0.005),
                point(angle + 0.14, lo + 0.002, lower + 0.005),
                point(angle + 0.14, hi, upper + 0.005),
                point(angle - 0.14, hi, upper + 0.005),
                lit(c, Vec3::Z),
            );
            for dx in [-0.075, 0.067] {
                let pos = point(angle + dx, yc, front);
                let out = vec3((angle + dx).cos(), 0., (angle + dx).sin());
                g.branch(pos, pos + out * 0.007, 0.009, 0.007, rgb(0x9d9b84));
            }
        }
    } // Fit the lid planks to the circular croze with a bowed polygonal perimeter.
    let r = 0.225;
    let y = 0.762;
    for i in 0..13 {
        let a = -r + 2. * r * i as f32 / 13.;
        let b = -r + 2. * r * (i + 1) as f32 / 13.;
        let za = (r * r - a * a).max(0.).sqrt();
        let zb = (r * r - b * b).max(0.).sqrt();
        let q = |x, z| o + vec3(x, y, z);
        let c = if (i / 3) % 2 == 0 {
            rgb(0xba8e59)
        } else {
            rgb(0xca9d68)
        };
        g.wood(o + vec3((a + b) * 0.5, y, 0.), Vec3::Z, |g| {
            let top = lit(c, Vec3::Y);
            if i == 0 {
                g.face(q(a, 0.), q(b, -zb), q(b, zb), top);
            } else if i == 12 {
                g.face(q(a, -za), q(b, 0.), q(a, za), top);
            } else {
                g.quad(q(a, -za), q(b, -zb), q(b, zb), q(a, za), top);
            }
        });
    }
    g.branch(
        o + vec3(0.094, y, 0.044),
        o + vec3(0.094, y + 0.012, 0.044),
        0.030,
        0.029,
        rgb(0x9b744b),
    );
}

pub(super) fn wood_store(g: &mut Geometry, s: Site, rng: &mut Rng) {
    let back = -0.60;
    let front = 1.12;
    let outer = 3.08;
    for z in [back + 0.04, front - 0.04] {
        let foot = s.p(outer - 0.10, 0., z);
        let base = height(foot.x, foot.z) - 0.04;
        vertical(
            g,
            vec3(foot.x, base, foot.z),
            s.0.y + 1.035 - base,
            0.106,
            0.117,
            0xb18655,
        );
        hewn(
            g,
            s.p(1.91, 1.64, z),
            s.p(outer + 0.015, 1.05, z),
            0.117,
            0.116,
            rgb(0xa77a4d),
        );
        hewn(
            g,
            s.p(outer - 0.10, 0.75, z),
            s.p(outer - 0.39, 1.19, z),
            0.074,
            0.079,
            rgb(0xb68d5c),
        );
    }
    hewn(
        g,
        s.p(outer - 0.1, 1.04, back - 0.08),
        s.p(outer - 0.1, 1.04, front + 0.09),
        0.12,
        0.125,
        rgb(0xb08651),
    );
    let lean = Roof {
        base: s.p(1.85, 1.075, (back + front) * 0.5),
        along: Vec3::Z,
        across: Vec3::X,
        half_length: (front - back) * 0.5 + 0.13,
        run: 1.28,
        rise: 0.69,
    };
    roof::single_slope(g, lean, rng);
    let bearings = [back + 0.17, front - 0.19];
    let mut bed = f32::NEG_INFINITY;
    for z in bearings {
        for x in [2.06, 2.80] {
            let at = s.p(x, 0., z);
            bed = bed.max(height(at.x, at.z) - s.0.y + 0.025);
        }
    }
    for z in bearings {
        for x in [2.08, 2.82] {
            let at = s.p(x, 0., z);
            let low = height(at.x, at.z) - s.0.y - 0.056;
            g.masonry(
                s.p(x, (low + bed) * 0.5, z),
                vec3(0.255, bed - low + 0.016, 0.239),
                rgb(0xb1a38b),
                0.037,
            );
        }
        hewn(
            g,
            s.p(1.99, bed + 0.041, z),
            s.p(outer - 0.11, bed + 0.041, z),
            0.126,
            0.085,
            rgb(0xa78b69),
        );
    }
    for row in 0..3 {
        for k in 0..4 - row {
            let x = 2.056 + k as f32 * 0.247 + row as f32 * 0.127;
            let y = bed + 0.20 + row as f32 * 0.215;
            let r = rng.range(0.117, 0.137);
            let a = s.p(
                x + rng.range(-0.033, 0.032),
                y + rng.range(-0.019, 0.018),
                back + rng.range(0.08, 0.25),
            );
            let b = s.p(x, y, front - rng.range(-0.008, 0.18));
            billet(g, a, b, r, row == 2, rng);
        }
    }
}

fn billet(g: &mut Geometry, a: Vec3, b: Vec3, radius: f32, split: bool, rng: &mut Rng) {
    let axis = (b - a).normalize();
    let right = Vec3::Y.cross(axis).normalize();
    let up = axis.cross(right);
    let phase = rng.range(-0.30, 0.33);
    let seed = rng.unit() * 10.;
    let bark = mix(rgb(0x98764d), rgb(0xb39361), rng.unit());
    let heart = mix(rgb(0xe8bd81), rgb(0xd6ad77), rng.unit());
    let angle = |k: usize| TAU * (k % 11) as f32 / 11. + phase;
    let growth = |k: usize| {
        let t = angle(k);
        let spread = 1. + 0.039 * (k as f32 * 2.3 + seed).sin() + 0.018 * (k as f32 * 4.6).cos();
        let y = if split { t.sin().min(0.29) } else { t.sin() };
        (right * t.cos() + up * y) * spread
    };
    let knot = right * 0.009 * (seed * 1.8).sin() + up * 0.008 * (seed + 0.3).cos();
    let along = |k: usize, t: f32| {
        a.lerp(b, t)
            + growth(k) * radius * (0.91 + 0.09 * t)
            + knot * (std::f32::consts::PI * t).sin()
    };
    g.wood((a + b) * 0.5, axis, |g| {
        for j in 0..11 {
            let c = if split && angle(j).sin() > 0.36 && angle(j + 1).sin() > 0.36 {
                mix(heart, bark, 0.23)
            } else {
                tint(bark, 0.96 + 0.045 * (seed + j as f32 * 2.5).cos())
            };
            let n = ((growth(j + 1) - growth(j)).cross(axis)).normalize_or_zero();
            for (t, nt) in [(0., 0.47), (0.47, 1.)] {
                g.quad(
                    along(j, t),
                    along(j + 1, t),
                    along(j + 1, nt),
                    along(j, nt),
                    lit(c, n),
                );
            }
        }
    });
    // Pith is off centre and the cut slightly slants. Split upper billets have
    // a flat face where the wedge passed through the trunk.
    let pith = b + knot * 0.7 + axis * 0.005;
    for j in 0..11 {
        let rim = |i| b + growth(i) * radius + axis * (0.006 + 0.008 * growth(i).x);
        let inner = |i| pith.lerp(rim(i), 0.865);
        g.quad(rim(j), rim(j + 1), inner(j + 1), inner(j), lit(bark, axis));
        let i0 = inner(j);
        let i1 = inner(j + 1);
        let c = lit(heart, axis + Vec3::Y * 0.24);
        g.face(pith, i0, i1, c);
        // Short dim arcs imply annual rings without a repeated target pattern.
        let angle = angle(j);
        if (angle + seed).sin() > -0.28 {
            for r in [0.43, 0.69] {
                let a = pith.lerp(i0, r) + axis * 0.001;
                let b = pith.lerp(i1, r) + axis * 0.001;
                let a0 = pith.lerp(i0, r + 0.022) + axis * 0.001;
                let b0 = pith.lerp(i1, r + 0.022) + axis * 0.001;
                g.quad(a, b, b0, a0, tint(c, 0.88));
            }
        }
    }
    let radial = right * (0.16 + 0.39 * phase) - up * 0.80;
    g.face(
        pith + radial * radius * 0.19 + axis * 0.002,
        pith + (radial * 0.96 - right * 0.034) * radius + axis * 0.006,
        pith + (radial * 0.98 + right * 0.023) * radius + axis * 0.006,
        rgb(0xac8656),
    );
}
