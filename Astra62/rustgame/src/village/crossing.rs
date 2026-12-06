use super::craft::{deck_plank, hewn, iron};
use crate::geometry::{Finish, Geometry, Rng, lit, mix, rgb};
use crate::terrain::{BRIDGE_X, bank_width, creek, height};
use macroquad::prelude::*;

fn bridge_end(x: f32, side: f32) -> Vec3 {
    let channel = creek(x);
    let z0 = channel + side * bank_width(x, side > 0.);
    let mut z = z0;
    // Walk the actual sloping bank, including any bed widening, to a dry bearing.
    for i in 0..35 {
        z = z0 + side * i as f32 * 0.078;
        if height(x, z) > 0.68 && i >= 6 {
            break;
        }
    }
    vec3(x, height(x, z) + 0.11, z)
}

pub(super) fn bridge(g: &mut Geometry, rng: &mut Rng) {
    let far = bridge_end(BRIDGE_X + 0.85, -1.);
    let near = bridge_end(BRIDGE_X - 0.24, 1.);
    let course = near - far;
    let direction = vec3(course.x, 0., course.z).normalize();
    let transverse = Vec3::Y.cross(direction);
    let deck = |t: f32, side: f32| {
        far.lerp(near, t) + transverse * side + Vec3::Y * (0.215 * (std::f32::consts::PI * t).sin())
    };
    let length = vec2(course.x, course.z).length();
    let segments = (length / 0.213).round() as usize;
    for i in 0..segments {
        let t = (i as f32 + 0.5) / segments as f32;
        let mut mid = deck(t, 0.);
        mid.y += rng.range(-0.008, 0.008);
        let left = 0.707 + rng.range(-0.025, 0.029);
        let right = 0.705 + rng.range(-0.022, 0.021);
        let c = mix(rgb(0xb88b58), rgb(0xd3ab77), rng.range(0.18, 0.91));
        deck_plank(
            g,
            mid - transverse * left + direction * rng.range(-0.012, 0.012),
            mid + transverse * right,
            vec2(length / segments as f32 - 0.010, rng.range(0.095, 0.111)),
            c,
            i,
        );
    }
    let rail_t = [0.025, 0.346, 0.657, 0.971];
    for side in [-1., 1.] {
        for j in 0..6 {
            let t = j as f32 / 6.;
            let next = (j + 1) as f32 / 6.;
            hewn(
                g,
                deck(t, side * 0.471) - Vec3::Y * 0.135,
                deck(next, side * 0.471) - Vec3::Y * 0.135,
                0.142,
                0.197,
                rgb(0x947350),
            );
        }
        let mut previous = None;
        for t in rail_t {
            let foot = deck(t, side * 0.660) - Vec3::Y * 0.206;
            let head = deck(t, side * (0.672 + rng.range(-0.016, 0.017)))
                + Vec3::Y * rng.range(0.690, 0.73);
            let c = mix(rgb(0xb08556), rgb(0xc7a06b), rng.unit());
            hewn(g, foot, head, 0.149, 0.158, c);
            let outside = head + transverse * side * 0.071 - Vec3::Y * 0.154;
            iron(
                g,
                outside,
                outside + transverse * side * 0.009,
                0.022,
                0x89785c,
            );
            for (drop, size) in [(0.245, 0.013), (0.706, 0.019)] {
                let peg = outside - Vec3::Y * drop;
                iron(g, peg, peg + transverse * side * 0.012, size, 0x917650);
            }
            if let Some(a) = previous {
                let inset = transverse * side * 0.032;
                let top = Vec3::Y * 0.125 + inset;
                let lower = Vec3::Y * 0.394 + inset;
                handrail(g, a - top, head - top, rgb(0xc9a372));
                hewn(g, a - lower, head - lower, 0.065, 0.082, rgb(0xb89564));
            }
            previous = Some(head);
        }
    }
    for t in [0.105, 0.888] {
        let pos = deck(t, 0.);
        let bearing = pos.y - 0.224;
        for side in [-1., 1.] {
            let toe = pos + transverse * side * 0.386;
            let ground = height(toe.x, toe.z);
            let mut top = bearing;
            let mut row = 0;
            while top > ground - 0.13 && row < 9 {
                let h = 0.22;
                let spread = row as f32 * 0.031;
                let c = mix(rgb(0xa99e8c), rgb(0xc0b9a3), rng.unit());
                g.masonry(
                    vec3(toe.x + side * spread * 0.28, top - h * 0.5, toe.z),
                    vec3(0.61 + spread, h + 0.02, 0.49 + spread),
                    c,
                    0.069,
                );
                top -= h - 0.014;
                row += 1;
            }
            let toward = if t < 0.5 { 1. } else { -1. };
            hewn(
                g,
                deck(t + toward * 0.035, side * 0.465) - Vec3::Y * 0.45,
                deck(t + toward * 0.139, side * 0.465) - Vec3::Y * 0.214,
                0.105,
                0.111,
                rgb(0xa48358),
            );
        }
        hewn(
            g,
            pos - transverse * 0.698 - Vec3::Y * 0.180,
            pos + transverse * 0.698 - Vec3::Y * 0.180,
            0.175,
            0.112,
            rgb(0x9f8059),
        );
    }
    for (t, sign) in [(0., -1.), (1., 1.)] {
        let mouth = deck(t, 0.);
        let out = direction * sign;
        landing_stone(
            g,
            mouth,
            out,
            transverse,
            [-0.67, 0.67, -0.044, 0.262],
            rgb(0xc5b397),
        );
        landing_stone(
            g,
            mouth,
            out,
            transverse,
            [-0.61, 0.083, 0.264, 0.61],
            rgb(0xc4b097),
        );
        landing_stone(
            g,
            mouth,
            out,
            transverse,
            [0.084, 0.57, 0.268, 0.52],
            rgb(0xd2bda0),
        );
    }
}

fn landing_stone(
    g: &mut Geometry,
    mouth: Vec3,
    out: Vec3,
    across: Vec3,
    extents: [f32; 4],
    color: Color,
) {
    let [x0, x1, z0, z1] = extents;
    let cut = 0.057;
    let outline = [
        (x0 + cut, z0),
        (x1 - cut, z0),
        (x1, z0 + cut),
        (x1, z1 - cut),
        (x1 - cut, z1),
        (x0 + cut, z1),
        (x0, z1 - cut),
        (x0, z0 + cut),
    ];
    let levels = |x: f32, z: f32| {
        let p = mouth + across * x + out * z;
        let soil = height(p.x, p.z);
        let t = (z / 0.61).clamp(0., 1.);
        let top = (mouth.y + 0.016) * (1. - t) + (soil + 0.027) * t;
        [vec3(p.x, top, p.z), vec3(p.x, soil.min(top) - 0.11, p.z)]
    };
    let center = levels((x0 + x1) * 0.5, (z0 + z1) * 0.5)[0] + Vec3::Y * 0.012;
    g.surfaced(Finish::Stone, |g| {
        for i in 0..outline.len() {
            let (x, z) = outline[i];
            let (xx, zz) = outline[(i + 1) % outline.len()];
            let [a, al] = levels(x, z);
            let [b, bl] = levels(xx, zz);
            let normal = (a + b) * 0.5 - center;
            let lip = Vec3::Y * 0.015;
            let inner_a = a.lerp(center, 0.058);
            let inner_b = b.lerp(center, 0.058);
            g.face(center, inner_a, inner_b, lit(color, Vec3::Y));
            g.quad(
                inner_a,
                inner_b,
                b - lip,
                a - lip,
                lit(color, normal + Vec3::Y * 0.66),
            );
            g.quad(a - lip, b - lip, bl, al, lit(color, normal));
        }
    });
}

fn handrail(g: &mut Geometry, a: Vec3, b: Vec3, c: Color) {
    let axis = (b - a).normalize();
    let across = Vec3::Y.cross(axis).normalize();
    let up = axis.cross(across);
    let section = |i: usize| {
        let angle = std::f32::consts::TAU * ((i % 10) as f32 + 0.36) / 10.;
        across * angle.cos() * 0.051 + up * angle.sin() * 0.065
    };
    let p = |i: usize, t: f32| {
        a.lerp(b, t)
            + section(i) * (1. - 0.067 * t)
            + Vec3::Y * (0.012 * (std::f32::consts::PI * t).sin())
    };
    g.wood((a + b) * 0.5, axis, |g| {
        for i in 0..10 {
            let n = section(i) + section(i + 1);
            for (t, nt) in [(0., 0.51), (0.51, 1.)] {
                g.quad(p(i, t), p(i + 1, t), p(i + 1, nt), p(i, nt), lit(c, n));
            }
        }
    });
}

pub(super) fn fences(g: &mut Geometry, rng: &mut Rng) {
    let sections: &[&[(f32, f32)]] = &[
        &[
            (-9.28, -4.55),
            (-8.02, -4.31),
            (-6.64, -4.00),
            (-5.44, -4.14),
        ],
        &[(-5.71, -8.80), (-7.10, -8.32), (-8.68, -7.71)],
        &[
            (-2.47, -7.89),
            (-1.36, -7.71),
            (-0.12, -7.55),
            (1.02, -7.59),
        ],
    ];
    for &row in sections {
        let mut previous = None;
        for &(x, z) in row {
            let ground = height(x, z);
            let base = vec3(x, ground - 0.12, z);
            let top = vec3(
                x + rng.range(-0.026, 0.031),
                ground + rng.range(0.62, 0.74),
                z + rng.range(-0.031, 0.024),
            );
            let c = mix(rgb(0xaa875f), rgb(0xc0a376), rng.range(0.18, 0.83));
            hewn(g, base, top, 0.107, 0.121, c);
            if let Some(last) = previous {
                for (h, thick) in [(0.163, 0.071), (0.395, 0.063)] {
                    let a = last + vec3(0., -h, 0.029);
                    let b = top + vec3(0., -h + rng.range(-0.018, 0.013), 0.029);
                    hewn(g, a, b, 0.052, thick, rgb(0xb49367));
                }
            }
            previous = Some(top);
        }
    }
}
