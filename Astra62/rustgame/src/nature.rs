use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;
use std::f32::consts::{PI, TAU};

mod flowers;
mod meadow;
mod trees;

fn horizontal(angle: f32) -> Vec3 {
    vec3(angle.cos(), 0., angle.sin())
}

fn soil(p: Vec2) -> Vec3 {
    vec3(p.x, height(p.x, p.y), p.y)
}

fn open_ground(p: Vec2, margin: f32) -> bool {
    let overlaps =
        |center: Vec2, half: Vec2| (p - center).abs().cmple(half + Vec2::splat(margin)).all();
    p.abs().max_element() < EDGE - 0.13
        && !under_building(p.x, p.y)
        && !overlaps(SHED + vec2(0.02, 1.22), vec2(0.81, 0.34))
        && !overlaps(HOUSE + vec2(-0.72, 1.72), vec2(0.67, 0.44))
        && !overlaps(HOUSE + vec2(2.51, 0.25), vec2(0.64, 0.97))
        && p.distance_squared(HOUSE + vec2(-1.48, 1.73)) > (0.35 + margin).powi(2)
        && !crate::ruin::inside(p, 0.09 + margin)
        && path_dist(p.x, p.y) > 0.42 + margin * 0.35
        && !((p.x - BRIDGE_X).abs() < 0.67 + margin && (p.y - creek(BRIDGE_X)).abs() < 2.25)
        && !TREES.iter().any(|&(x, z, size)| {
            p.distance_squared(vec2(x, z)) < (0.31 * size + margin * 0.4).powi(2)
        })
}

struct LeafShape {
    arch: f32,
    half_width: f32,
    roll: f32,
}

// The blade cross section has two sloping planes meeting along a midrib.
// The UVs follow the living surface so a vein follows the folded midrib.
fn leaf(g: &mut Geometry, start: Vec3, end: Vec3, shape: LeafShape, paint: Color, wind: Vec2) {
    let LeafShape {
        arch,
        half_width,
        roll,
    } = shape;
    let axis = end - start;
    let side = vec3(-axis.z, 0., axis.x).normalize_or_zero();
    let across = side * roll.cos() + Vec3::Y * roll.sin();
    let face = axis.normalize_or_zero().cross(across).normalize_or_zero();
    let upper = if face.y < 0. { -face } else { face };
    let edge_color = tint(paint, 0.94 + 0.025 * roll.sin());
    let spine_color = tint(paint, 1.065);
    let vertex = |p: Vec3, c: Color, sway: f32, u: f32, t: f32| {
        let mut v = vert(p, c, sway);
        v.normal.x = -9.;
        v.uv = vec2(u, t);
        v
    };
    let section = |t: f32, w: f32, bend: f32| {
        let middle = start + axis * t + Vec3::Y * bend * arch;
        let width = half_width * w;
        let flutter = wind.x + (wind.y - wind.x) * t;
        [
            vertex(middle - across * width, edge_color, flutter, -1., t),
            vertex(middle + upper * width * 0.29, spine_color, flutter, 0., t),
            vertex(
                middle + across * width * 0.94,
                tint(paint, 0.99),
                flutter,
                1.,
                t,
            ),
        ]
    };
    let foot = vertex(start, tint(paint, 0.84), wind.x, 0., 0.);
    let a = section(0.24, 0.78, 0.74);
    let b = section(0.52, 1.00, 1.);
    let c = section(0.77, 0.82, 0.74);
    let d = section(0.90, 0.43, 0.36);
    let tip = vertex(end, tint(paint, 1.045), wind.y, 0., 1.);
    for i in 0..2 {
        g.tri([foot, a[i], a[i + 1]]);
        for (left, right) in [(a, b), (b, c), (c, d)] {
            g.tri([left[i], right[i], right[i + 1]]);
            g.tri([left[i], right[i + 1], left[i + 1]]);
        }
        g.tri([d[i], tip, d[i + 1]]);
    }
}

fn stem(g: &mut Geometry, a: Vec3, b: Vec3, r: Vec2, c: Color, wind: Vec2) {
    let axis = (b - a).normalize();
    let side = axis.cross(Vec3::Z).normalize_or_zero();
    let other = side.cross(axis);
    let radial = |i: usize| {
        let t = i as f32 * TAU / 4.;
        side * t.cos() + other * t.sin()
    };
    for i in 0..4 {
        let n = radial(i);
        let m = radial(i + 1);
        let paint = lit(c, n + m);
        let first = vert(a + n * r.x, paint, wind.x);
        let second = vert(a + m * r.x, paint, wind.x);
        let third = vert(b + m * r.y, paint, wind.y);
        let fourth = vert(b + n * r.y, paint, wind.y);
        g.tri([first, second, third]);
        g.tri([first, third, fourth]);
    }
}

pub fn build(g: &mut Geometry, _scene_rng: &mut Rng) {
    // Moving a fence post or changing a roof must not reseed the entire meadow.
    for (i, (x, z, size)) in TREES.into_iter().enumerate() {
        let mut tree_rng = Rng::new(67_201 + i as u32 * 24_991);
        trees::tree(g, vec2(x, z), size, i, &mut tree_rng);
    }
    meadow::build(g, &mut Rng::new(895_441));
    flowers::build(g, &mut Rng::new(163_589));
}
