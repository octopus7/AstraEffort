//! Bind-pose woodland geometry. Every joint is expressed in the same world
//! space as the terrain and the mesh, including the crotches and root collars.

mod bark;
mod leaves;
mod rig;

use crate::mesh::*;
use crate::terrain;
use bark::{Node, sweep};
use glam::*;
use leaves::{cluster, spray};
pub use rig::Forest;
use rig::Wood;
use std::f32::consts::TAU;

#[derive(Clone, Copy, PartialEq)]
enum Detail {
    Bank,
    Bridge,
    Grove,
    Distant,
}

struct Tree {
    detail: Detail,
    base: Vec3,
    scale: f32,
    spread: f32,
    yaw: f32,
    lean: Vec3,
    bark: Vec3,
    shade: Vec3,
    light: Vec3,
}

fn radial(a: f32) -> Vec3 {
    let (s, c) = a.sin_cos();
    vec3(c, 0.0, s)
}

fn grain(a: usize, b: usize, w: f32) -> Vec4 {
    vec4(a as f32, b as f32, w, 0.0)
}

fn branch(
    m: &mut Mesh,
    rig: &mut Forest,
    tree: &Tree,
    from: Node,
    to: Vec3,
    rng: &mut Rng,
) -> Node {
    let dir = to - from.p;
    let side = dir.cross(Vec3::Y).normalize_or_zero();
    let start = Node {
        radius: tree.scale * rng.range(0.055, 0.084),
        ..from
    };
    let crook = (side * rng.range(-0.19, 0.19) - Vec3::Y * rng.range(0.09, 0.21)) * tree.scale;
    let a = start.grow(
        rig,
        from.p + dir * 0.48 + crook,
        start.radius * 0.68,
        Wood::Bough,
    );
    let b = a.grow(rig, to, start.radius * 0.31, Wood::Shoot);
    let sides = match tree.detail {
        Detail::Bank | Detail::Bridge => 9,
        Detail::Grove => 6,
        Detail::Distant => 4,
    };
    sweep(m, &[start, a, b], tree.bark * 0.95, sides, None);
    b
}

fn grow(m: &mut Mesh, rig: &mut Forest, tree: Tree, rng: &mut Rng) {
    let (fork, collars) = bark::trunk(m, rig, &tree);
    let near = matches!(tree.detail, Detail::Bank | Detail::Bridge);
    let distant = tree.detail == Detail::Distant;
    let scale = tree.scale;
    let phase = rng.range(0.0, TAU);
    for (i, collar) in collars.into_iter().enumerate() {
        let outward = collar.facing;
        let across = outward.cross(Vec3::Y);
        let leader = i == 3;
        let height = [4.51, 4.16, 4.04, 5.27][i] + rng.range(-0.23, 0.24);
        let reach = [1.83, 1.52, 1.71, 0.79][i] * tree.spread * rng.range(0.87, 1.16);
        let turn = rng.range(-0.38, 0.42);
        let elbow = (phase + i as f32 * 1.82).cos() * 0.26;
        let at = |r: f32, h: f32, side: f32| {
            fork.p
                + scale
                    * (outward * (r * reach)
                        + Vec3::Y * (h * (height - 1.83))
                        + across * (turn * r + elbow * side))
        };
        let girth = if leader {
            0.219
        } else {
            rng.range(0.171, 0.202)
        };
        let stem = Node {
            radius: girth * scale,
            ..fork
        };
        let a = stem.grow(rig, at(0.21, 0.19, 0.22), girth * scale * 0.87, Wood::Limb);
        let b = a.grow(rig, at(0.52, 0.38, 0.77), girth * scale * 0.69, Wood::Limb);
        let c = b.grow(rig, at(0.71, 0.60, 0.36), girth * scale * 0.51, Wood::Bough);
        let d = c.grow(
            rig,
            at(0.93, 0.81, -0.26),
            girth * scale * 0.34,
            Wood::Bough,
        );
        let tip = d.grow(rig, at(1.0, 1.0, 0.0), girth * scale * 0.15, Wood::Shoot);
        sweep(m, &[stem, a, b, c, d, tip], tree.bark, 0, Some(collar));
        let size = if leader {
            1.24
        } else if distant {
            1.37
        } else {
            1.10
        };
        cluster(m, &tree, tip, size, rng);

        let side_count = if distant {
            1
        } else if near {
            4
        } else {
            3
        };
        let sign = if i % 2 == 0 { 1.0 } else { -1.0 };
        for j in 0..side_count {
            let side = [sign, -sign, sign, -sign][j];
            let lateral = rng.range(0.80, 1.06) * side;
            let (from, radial_offset, y, width) = match j {
                0 => (b, -0.19, -0.36, 0.94),
                1 => (c, -0.37, 0.03, 0.99),
                2 => (c, -0.96, 0.47, 0.82),
                _ => (b, 0.24, -0.61, 0.68),
            };
            let amount = if j == 3 { 0.55 } else { 1.0 };
            let spread = outward * radial_offset + across * (lateral * amount);
            let anchor =
                tip.p + scale * (spread * tree.spread + Vec3::Y * (y + rng.range(-0.17, 0.15)));
            let end = branch(m, rig, &tree, from, anchor, rng);
            cluster(m, &tree, end, width, rng);
            if near && j != 2 {
                let to = end.p + scale * (outward * 0.48 + across * (0.61 * side) - Vec3::Y * 0.52);
                spray(m, rig, &tree, end, to, rng);
            }
        }
        if !distant {
            for side in [-1.0, 1.0] {
                let offset = outward * rng.range(0.60, 0.95)
                    + across * (side * rng.range(0.42, 0.88))
                    + Vec3::Y * rng.range(0.12, 0.52);
                let from = if side > 0.0 { c } else { b };
                let shoot = branch(m, rig, &tree, from, from.p + offset * scale, rng);
                let to = shoot.p + scale * (outward * 0.39 + across * side * 0.33 - Vec3::Y * 0.14);
                spray(m, rig, &tree, shoot, to, rng);
                if near {
                    spray(
                        m,
                        rig,
                        &tree,
                        shoot,
                        to + scale * (Vec3::Y * 0.34 - across * side * 0.35),
                        rng,
                    );
                }
            }
        }
    }
}

pub fn build(m: &mut Mesh) -> Forest {
    let mut forest = Forest::default();
    let mut plant =
        |pos: Vec2, detail: Detail, scale: f32, spread: f32, yaw: f32, colors: usize| {
            // Each sapling has a stable seed so changes to one tree leave its
            // neighbours' shapes, orientation and colours untouched.
            let seed = pos.x.to_bits().rotate_left(13) ^ pos.y.to_bits() ^ 0x6c8e_9cf5;
            let mut rng = Rng::new(seed);
            let (wood, shade, light) = [
                (0xa97451, 0x397542, 0xb5d54d),
                (0x95664f, 0x397552, 0x91c648),
                (0x9b6b50, 0x517d3d, 0xc9dc4d),
                (0x92664e, 0x327162, 0x88c664),
                (0x90694f, 0x4c814d, 0xadd556),
            ][colors];
            let base = vec3(pos.x, terrain::height(pos.x, pos.y), pos.y);
            let lean = if detail == Detail::Bank {
                vec3(0.28, 0.0, -0.06)
            } else {
                radial(yaw + 0.22) * rng.range(-0.36, 0.34)
            };
            let tree = Tree {
                detail,
                base,
                scale,
                spread,
                yaw,
                lean,
                bark: rgb(wood),
                shade: rgb(shade),
                light: rgb(light),
            };
            grow(m, &mut forest, tree, &mut rng);
        };
    plant(terrain::OAK, Detail::Bank, 1.0, 1.0, 0.0, 0);
    plant(vec2(-7.75, -5.00), Detail::Bridge, 0.89, 0.93, 2.93, 2);
    for (x, z, scale, spread, yaw, colors) in [
        (-6.43, -8.69, 0.58, 0.97, 0.50, 1),
        (-10.77, -7.20, 0.77, 1.12, -0.64, 0),
        (9.10, -6.14, 0.81, 1.07, 0.94, 2),
        (-2.79, -12.08, 0.76, 0.91, 1.38, 0),
        (-10.49, 2.77, 0.85, 1.06, -1.39, 1),
        (4.42, -17.93, 0.78, 0.96, -0.28, 4),
    ] {
        plant(vec2(x, z), Detail::Grove, scale, spread, yaw, colors);
    }
    let mut rng = Rng::new(0x59cd_8ba6);
    for (x, z) in [
        (-16.4, 8.5),
        (-14.1, 6.7),
        (-17.5, 4.5),
        (-12.9, 2.6),
        (-15.8, 0.6),
        (-17.9, -5.5),
        (-14.7, -6.7),
        (-12.8, -8.4),
        (-17.3, -9.1),
        (-12.6, -13.1),
        (-16.9, -14.2),
        (-14.6, -16.9),
        (-11.2, -18.6),
        (-8.3, -19.5),
        (-4.0, -18.7),
        (-16.9, -20.9),
        (-12.4, -22.2),
        (-7.1, -22.8),
        (-3.6, -22.0),
        (-0.5, -22.7),
        (3.4, -21.4),
        (7.6, -19.1),
        (10.4, -20.0),
        (14.6, -19.6),
        (17.1, -21.9),
        (-16.2, -25.6),
        (-10.2, -25.9),
        (-5.0, -25.6),
        (1.8, -25.9),
        (5.3, -24.6),
        (9.2, -25.6),
        (12.3, -23.6),
        (15.7, -25.3),
        (17.6, -17.4),
        (13.6, -15.3),
        (12.1, -12.9),
        (17.2, -12.4),
        (15.0, -10.2),
        (12.5, -6.1),
        (17.1, -5.6),
        (14.6, -3.6),
        (11.8, -1.9),
        (16.8, -1.1),
        (14.2, 7.7),
        (17.7, 8.4),
        (11.1, 8.7),
        (-12.7, 8.3),
    ] {
        if terrain::clearance(x, z) < 1.47
            || terrain::trail(x, z) < 0.86
            || terrain::shore(x, z) < 1.14
        {
            continue;
        }
        let scale = rng.range(0.58, 1.04);
        let colors = [3, 1, 4, 2, 1][(rng.unit() * 5.0) as usize];
        plant(
            vec2(x, z),
            Detail::Distant,
            scale,
            rng.range(0.86, 1.21),
            rng.range(0.0, TAU),
            colors,
        );
    }
    forest
}
