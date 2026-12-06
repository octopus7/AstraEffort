use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;

pub fn build() -> Geometry {
    let mut surface = Geometry::default();
    let mut distance = 0.;
    for i in 0..160 {
        let left = -EDGE + i as f32 * 0.125;
        let right = left + 0.125;
        let length = vec2(right - left, creek(right) - creek(left)).length();
        let vertex = |x: f32, along: f32, j: usize| {
            let side = j as f32 / 12. - 1.;
            let lateral = side * (bank_width(x, side > 0.) + 0.25);
            let z = creek(x) + lateral;
            let y = 0.006;
            let bridge = 1. - smooth(0.1, 1., (x - BRIDGE_X - 0.25).abs());
            let mut v = vert(vec3(x, y, z), Color::new(bridge, 0., 0., 1.), 0.);
            v.uv = vec2(along, lateral);
            v.normal.y = (y - height(x, z)).max(0.);
            v.normal.z = smooth(0.03, 0.23, v.normal.y);
            v
        };
        for j in 0..24 {
            let a = vertex(left, distance, j);
            let b = vertex(right, distance + length, j);
            let c = vertex(right, distance + length, j + 1);
            let d = vertex(left, distance, j + 1);
            surface.tri([a, c, b]);
            surface.tri([a, d, c]);
        }
        distance += length;
    }
    surface
}

// Loose leaves cross the meadow when the same traveling gust reaches their origin.
pub fn wind_leaves(time: f32) -> Geometry {
    let mut g = Geometry::default();
    for i in 0..38 {
        let n = i as f32;
        let x0 = -9. + ((n * 7.27) % 16.);
        let z0 = -8. + ((n * 5.63) % 16.);
        let cycle = (time * 1.55 - x0 * 0.92 - z0 * 0.44 - 0.15).rem_euclid(std::f32::consts::TAU);
        let t = cycle / 2.95;
        if t >= 1. {
            continue;
        }
        let x = x0 + 3.1 * t;
        let z = z0 + 1.03 * t + 0.14 * (t * 7. + n).sin();
        if x.abs() > 9.9 || z.abs() > 9.9 || under_building(x, z) {
            continue;
        }
        let y = height(x, z).max(0.) + 0.30 + 0.70 * (t * std::f32::consts::PI).sin();
        let p = vec3(x, y, z);
        let flutter = (time * 6. + n).sin();
        let size = 0.067 * (t * std::f32::consts::PI).sin();
        let axis = vec3(1., 0.3 * flutter, 0.3) * size;
        let side = vec3(-0.15, flutter, 0.58) * size * 0.43;
        g.quad(p - axis, p + side, p + axis, p - side, rgb(0xd4c66e));
    }
    g
}
