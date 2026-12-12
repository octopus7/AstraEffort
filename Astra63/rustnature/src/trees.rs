//! Bind-pose woodland geometry. Every joint is expressed in the same world
//! space as the terrain and the mesh, including the crotches and root collars.

mod bark;
mod leaves;
mod rig;

use crate::catalog::Model;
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

// The water oak carries a low, nearly horizontal right bough, a crooked
// left shelf, a forward fork and a taller leader. Keep the windows between
// them open when seen from the opposite bank. Coordinates are local to the Y.
fn bank_oak(
    m: &mut Mesh,
    rig: &mut Forest,
    tree: &Tree,
    fork: Node,
    collars: Vec<bark::Collar>,
    rng: &mut Rng,
    details: &mut Vec<Model>,
) {
    let arms = [
        [
            vec3(0.42, 0.29, 0.07),
            vec3(0.88, 0.47, 0.12),
            vec3(1.40, 0.64, 0.03),
            vec3(1.83, 0.96, -0.06),
            vec3(2.24, 1.72, 0.07),
        ],
        [
            vec3(-0.05, 0.45, 0.37),
            vec3(-0.24, 0.84, 0.68),
            vec3(0.03, 1.39, 1.09),
            vec3(0.25, 1.89, 1.39),
            vec3(0.04, 2.49, 1.51),
        ],
        [
            vec3(-0.35, 0.39, 0.02),
            vec3(-0.69, 0.71, -0.10),
            vec3(-1.08, 0.95, -0.18),
            vec3(-1.27, 1.49, -0.36),
            vec3(-1.34, 2.60, -0.42),
        ],
        [
            vec3(0.12, 0.59, -0.32),
            vec3(0.35, 1.34, -0.46),
            vec3(0.19, 2.09, -0.64),
            vec3(0.27, 2.76, -0.74),
            vec3(0.21, 3.46, -0.65),
        ],
    ];
    // Attachment index, terminal crown center and size of the leaf spray.
    let laterals = [
        [
            (2, vec3(2.66, 1.44, 0.64), 0.54),
            (3, vec3(2.14, 1.73, 0.95), 0.64),
            (2, vec3(1.65, 2.33, 0.55), 0.81),
            (1, vec3(1.69, 1.42, -0.73), 0.78),
            (3, vec3(2.52, 2.36, -0.36), 0.53),
            (2, vec3(1.46, 2.20, -0.53), 0.81),
            (2, vec3(2.89, 1.61, -0.18), 0.45),
        ],
        [
            (1, vec3(-0.75, 1.98, 1.01), 0.59),
            (2, vec3(-0.32, 2.32, 1.83), 0.48),
            (2, vec3(0.61, 2.06, 1.48), 0.56),
            (1, vec3(1.13, 2.05, 0.89), 0.63),
            (3, vec3(0.84, 2.78, 0.89), 0.77),
            (2, vec3(-0.68, 2.47, 0.69), 0.82),
            (3, vec3(0.16, 2.08, 2.04), 0.50),
        ],
        [
            (2, vec3(-1.12, 1.77, 0.31), 0.43),
            (3, vec3(-1.59, 2.67, 0.04), 0.46),
            (2, vec3(-1.26, 2.39, 0.82), 0.54),
            (1, vec3(-0.84, 1.86, -1.13), 0.71),
            (3, vec3(-1.07, 2.74, -0.18), 0.57),
            (2, vec3(-1.12, 2.06, -1.09), 0.37),
            (3, vec3(-1.54, 2.88, -0.72), 0.43),
        ],
        [
            (1, vec3(-0.51, 2.47, -1.29), 0.83),
            (3, vec3(0.14, 3.29, 0.30), 0.68),
            (2, vec3(0.79, 2.59, -1.39), 0.78),
            (3, vec3(0.91, 3.09, -0.27), 0.76),
            (3, vec3(-0.70, 3.04, -0.32), 0.78),
            (2, vec3(-1.06, 2.55, -0.62), 0.69),
            (3, vec3(-0.39, 3.51, -0.99), 0.48),
        ],
    ];
    for (i, collar) in collars.into_iter().enumerate() {
        let stem = Node {
            radius: [0.232, 0.194, 0.228, 0.238][i],
            ..fork
        };
        let [p, q, r, s, t] = arms[i].map(|d| fork.p + d);
        let a = stem.grow(rig, p, stem.radius * 0.89, Wood::Limb);
        let b = a.grow(rig, q, stem.radius * 0.72, Wood::Limb);
        let c = b.grow(rig, r, stem.radius * 0.54, Wood::Bough);
        let d = c.grow(rig, s, stem.radius * 0.36, Wood::Bough);
        let tip = d.grow(rig, t, stem.radius * 0.16, Wood::Shoot);
        sweep(m, &[stem, a, b, c, d, tip], tree.bark, 0, Some(collar));
        let crown = m.vertices.len();
        cluster(m, tree, tip, [0.78, 0.74, 0.64, 0.84][i], rng);
        if i == 0 {
            details.push(Model::sample("Leaf cluster", m, crown).view(-0.37, 0.36));
        }
        for (j, (joint, off, size)) in laterals[i].into_iter().enumerate() {
            let from = [a, b, c, d][joint];
            let end = branch(m, rig, tree, from, fork.p + off, rng);
            cluster(m, tree, end, size, rng);
            let dir = vec3(off.x, 0., off.z).normalize();
            if (j < 5 || i != 3) && (i != 2 || j == 1 || j == 2) {
                let outward = (dir + dir.cross(Vec3::Y) * rng.range(-0.7, 0.7)).normalize();
                let to = end.p + (outward * 0.94 - Vec3::Y * 0.41) * size;
                let sprig = m.vertices.len();
                spray(m, rig, tree, end, to, rng);
                if i == 0 && j == 0 {
                    details.push(Model::sample("Oak sprig", m, sprig).view(0.3, 0.82));
                }
                if i != 2 {
                    let lip = (outward + dir.cross(Vec3::Y) * 0.6).normalize();
                    spray(
                        m,
                        rig,
                        tree,
                        end,
                        end.p + (lip * 0.81 - Vec3::Y * 0.59) * size,
                        rng,
                    );
                }
            }
        }
    }
}

fn grow(m: &mut Mesh, rig: &mut Forest, tree: Tree, rng: &mut Rng, details: &mut Vec<Model>) {
    let (fork, collars) = bark::trunk(m, rig, &tree);
    if tree.detail == Detail::Bank {
        bank_oak(m, rig, &tree, fork, collars, rng, details);
        return;
    }
    let near = tree.detail == Detail::Bridge;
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
            1.10
        } else if distant {
            1.20
        } else {
            0.94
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

/// Keep the original seeds, root surfaces and joint coordinates. Each tree
/// gets a separate draw range, with the pose palette shared by all views.
pub fn build(items: &mut Vec<Model>, details: &mut Vec<Model>) -> Forest {
    let mut number = 0;
    let mut forest = Forest::default();
    let mut plant =
        |pos: Vec2, detail: Detail, scale: f32, spread: f32, yaw: f32, colors: usize| {
            // Each sapling has a stable seed so changes to one tree leave its
            // neighbours' shapes, orientation and colours untouched.
            let seed = pos.x.to_bits().rotate_left(13) ^ pos.y.to_bits() ^ 0x6c8e_9cf5;
            let mut rng = Rng::new(seed);
            let (wood, shade, light) = [
                (0x975f43, 0x2c603c, 0x86b53b),
                (0x895b44, 0x2d6142, 0x77ad40),
                (0x905e43, 0x416632, 0x99be3a),
                (0x835940, 0x275952, 0x63a152),
                (0x906449, 0x356b45, 0x7eb542),
            ][colors];
            let base = vec3(pos.x, terrain::height(pos.x, pos.y), pos.y);
            let lean = if detail == Detail::Bank {
                vec3(0.68, 0.0, -0.15)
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
            let mut m = Mesh::default();
            grow(&mut m, &mut forest, tree, &mut rng, details);
            let name = match detail {
                Detail::Bank => "River oak".into(),
                Detail::Bridge => "Bridge oak".into(),
                Detail::Grove => format!("Grove oak {:02}", number - 1),
                Detail::Distant => format!("Woodland {:02}", number - 7),
            };
            let mut item = Model::new(name, m);
            item.floor = Some(base.y - 0.035 * scale);
            item.pitch = 0.21;
            items.push(item);
            number += 1;
        };
    plant(terrain::OAK, Detail::Bank, 1.0, 1.0, 0.0, 0);
    plant(vec2(-13.37, -5.61), Detail::Bridge, 0.582, 0.93, 2.93, 0);
    for (x, z, scale, spread, yaw, colors) in [
        (-5.77, -13.22, 0.491, 0.953, -0.64, 1),
        (15.27, -10.43, 0.72, 1.03, 0.94, 1),
        (-3.26, -12.96, 0.512, 0.863, 1.38, 0),
        (-16.78, 1.22, 0.57, 0.94, -1.39, 1),
        (9.50, 7.39, 0.527, 1.24, 0.422, 3),
        (4.42, -17.93, 0.78, 0.96, -0.28, 4),
    ] {
        plant(vec2(x, z), Detail::Grove, scale, spread, yaw, colors);
    }
    let mut rng = Rng::new(0x59cd_8ba6);
    for (x, z) in [
        (-20.4, 8.5),
        (-20.32, 6.7),
        (-17.5, 4.5),
        (-17.9, -5.5),
        (-14.7, -6.7),
        (-17.3, -9.1),
        (-14.1, -12.8),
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
        (14.5, -16.5),
        (17.2, -12.4),
        (15.0, -10.2),
        (17.1, -5.6),
        (16.8, -1.1),
        (14.2, 7.7),
        (17.7, 8.4),
    ] {
        if terrain::clearance(x, z) < 1.47
            || terrain::trail(x, z) < 0.86
            || terrain::shore(x, z) < 1.14
        {
            continue;
        }
        let scale = rng.range(0.57, 0.93);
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
