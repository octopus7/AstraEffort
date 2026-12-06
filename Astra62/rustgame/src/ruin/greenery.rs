use super::*;
use std::f32::consts::{PI, TAU};

fn ivy_leaf(
    g: &mut Geometry,
    root: Vec3,
    aim: Vec3,
    across: Vec3,
    forward: Vec3,
    size: f32,
    tone: Color,
) {
    let aim = aim.normalize();
    let across = (across - aim * across.dot(aim)).normalize_or_zero();
    let p = |x: f32, y: f32, r: f32| root + (across * x + aim * y + forward * r) * size;
    let outline = [
        (-0.019, 0.05),
        (-0.24, -0.06),
        (-0.35, -0.015),
        (-0.29, 0.18),
        (-0.59, 0.35),
        (-0.33, 0.40),
        (-0.23, 0.58),
        (0., 1.),
        (0.23, 0.57),
        (0.33, 0.43),
        (0.55, 0.36),
        (0.28, 0.18),
        (0.30, 0.020),
        (0.21, -0.046),
    ];
    let rib = p(0., 0.40, 0.17);
    for (i, &(x, y)) in outline.iter().enumerate() {
        let (u, v) = outline[(i + 1) % outline.len()];
        let a = p(x, y, 0.035 + 0.086 * y - 0.054 * x);
        let b = p(u, v, 0.035 + 0.086 * v - 0.054 * u);
        let shade = if x + u > 0. { 0.90 } else { 1.02 };
        g.tri([
            vert(rib, tint(tone, shade + 0.04), 0.004),
            vert(a, tint(tone, shade), 0.006),
            vert(b, tint(tone, shade), 0.006),
        ]);
    }
    g.face(
        p(-0.012, 0.07, 0.064),
        rib,
        p(0.013, 0.07, 0.064),
        tint(tone, 1.11),
    );
}

fn runner(g: &mut Geometry, path: &[Vec3], along: Vec3, forward: Vec3, scale: f32, rng: &mut Rng) {
    let mut node = 0;
    for (index, bay) in path.windows(2).enumerate() {
        let a = bay[0];
        let b = bay[1];
        let age = 1. - index as f32 / path.len() as f32;
        g.branch(
            a,
            b,
            0.003 + 0.003 * age,
            0.0023 + 0.002 * age,
            rgb(0x877b56),
        );
        let count = ((b - a).length() / (0.069 * scale)).round().max(1.) as usize;
        for j in 0..count {
            let side = if node % 2 == 0 { -1. } else { 1. };
            let root = a.lerp(b, (j as f32 + 0.4) / count as f32);
            let petiole = root + along * side * rng.range(0.020, 0.044) * scale + forward * 0.021;
            let aim = along * side * rng.range(0.45, 1.) - Vec3::Y * rng.range(0.17, 0.93)
                + forward * rng.range(0.10, 0.59);
            g.branch(root, petiole, 0.0028, 0.0016, rgb(0x8c9158));
            let spread = aim.cross(forward).normalize_or_zero();
            let c = mix(rgb(0x67884e), rgb(0x95a759), rng.unit());
            ivy_leaf(
                g,
                petiole,
                aim,
                spread,
                forward,
                rng.range(0.058, 0.112) * scale * (0.74 + 0.26 * age),
                c,
            );
            node += 1;
        }
    }
}

fn dock(g: &mut Geometry, root: Vec3, scale: f32, rng: &mut Rng) {
    for i in 0..9 {
        let phi = TAU * (i as f32 + rng.range(-0.3, 0.3)) / 9.;
        let direction = vec3(phi.cos(), 0., phi.sin());
        let across = Vec3::Y.cross(direction);
        let size = scale * rng.range(0.12, 0.24);
        let arch = rng.range(0.19, 0.60);
        let blade = |t: f32, edge: f32| {
            let width = (t * PI).sin().max(0.).powf(0.88) * (0.150 + 0.021 * (t * 12.).sin());
            root + (direction * t
                + Vec3::Y * (arch * (t * PI).sin() + 0.35 * t - 0.042 * edge.abs())
                + across * (edge * width + 0.064 * t * t))
                * size
        };
        let c = mix(rgb(0x6e9151), rgb(0x9dad62), rng.unit());
        for k in 0..6 {
            let t = k as f32 / 6.;
            let u = (k + 1) as f32 / 6.;
            for (sign, factor) in [(-1., 0.90), (1., 1.0)] {
                let v = |t, edge| vert(blade(t, edge), tint(c, factor), 0.011 * t * t);
                let [a, b, l, r] = [v(t, 0.), v(u, 0.), v(t, sign), v(u, sign)];
                g.tri([a, b, r]);
                g.tri([a, r, l]);
            }
        }
    }
}

pub(super) fn stonecrop(g: &mut Geometry, root: Vec3) {
    let mut rng = Rng::new(12410);
    for (dx, dz, size) in [
        (-0.046, -0.010, 0.51),
        (0.006, 0.010, 0.62),
        (0.048, -0.014, 0.39),
    ] {
        let p = root + vec3(dx, -0.009, dz);
        dock(g, p, size, &mut rng);
        let tip = p + vec3(0.015, size * 0.195, 0.008);
        g.branch(p, tip, 0.0019, 0.0012, rgb(0x889051));
        for i in 0..5 {
            let a = TAU * i as f32 / 5.;
            let u = vec3(a.cos(), 0., a.sin());
            let v = Vec3::Y.cross(u);
            let end = tip + u * 0.014 + Vec3::Y * 0.005;
            g.face(tip, tip + u * 0.008 + v * 0.004, end, rgb(0xdcc994));
            g.face(tip, end, tip + u * 0.008 - v * 0.004, rgb(0xe8dcb4));
        }
    }
}

pub(super) fn build(g: &mut Geometry, s: Site, rng: &mut Rng) {
    let east = vec3(EAST.x, 0., EAST.y);
    let south = vec3(SOUTH.x, 0., SOUTH.y);
    // One joint on the standing gable catches a little soil and supports
    // trailing shoots. The rooted creek-side runner follows the old render.
    let west = [
        (-1.34, 1.74, 0.11),
        (-1.194, 1.76, 0.11),
        (-1.14, 1.59, 0.16),
        (-1.138, 1.45, 0.19),
        (-1.151, 1.31, 0.15),
        (-1.149, 1.14, 0.21),
        (-1.15, 1.035, 0.20),
    ]
    .map(|(x, y, z)| s.pos(x, y, z));
    runner(g, &west, south, east, 1.04, rng);
    let crown = [
        west[1],
        s.pos(-1.15, 1.66, -0.013),
        s.pos(-1.148, 1.59, -0.11),
        s.pos(-1.148, 1.47, -0.14),
    ];
    runner(g, &crown, south, east, 1.06, rng);
    let crown = [west[2], s.pos(-1.143, 1.58, 0.29), s.pos(-1.14, 1.46, 0.36)];
    runner(g, &crown, south, east, 0.86, rng);
    let fork = [west[3], s.pos(-1.139, 1.37, 0.31), s.pos(-1.13, 1.25, 0.38)];
    runner(g, &fork, south, east, 0.81, rng);
    let back = [
        (-1.12, s.ground(-1.12, -0.994), -0.994),
        (-1.14, 0.24, -0.980),
        (-1.09, 0.43, -0.984),
        (-1.155, 0.64, -0.985),
        (-1.02, 0.81, -0.988),
        (-1.045, 0.98, -0.988),
        (-0.956, 1.12, -0.985),
    ]
    .map(|(x, y, z)| s.pos(x, y, z));
    runner(g, &back, east, -south, 1.06, rng);
    let spur = [
        back[2],
        s.pos(-0.993, 0.54, -0.987),
        s.pos(-0.89, 0.56, -0.985),
        s.pos(-0.847, 0.67, -0.987),
    ];
    runner(g, &spur, east, -south, 0.95, rng);
    let fork = [
        back[3],
        s.pos(-1.22, 0.73, -0.985),
        s.pos(-1.285, 0.92, -0.979),
    ];
    runner(g, &fork, east, -south, 0.78, rng);
    for (x, z, size) in [
        (-1.08, 0.39, 1.33),
        (0.92, -0.25, 1.52),
        (0.60, 0.43, 0.85),
        (-0.83, 0.77, 0.88),
        (-1.18, -0.47, 0.68),
    ] {
        dock(g, s.pos(x, s.floor(x, z) + 0.028, z), size, rng);
    }
    for (x, z, size) in [
        (-1.10, -1.02, 1.24),
        (0.006, -1.22, 0.85),
        (-0.43, -1.23, 0.99),
        (-0.17, -1.69, 0.72),
        (-0.46, 1.02, 0.76),
        (0.61, 1.10, 0.79),
    ] {
        dock(g, s.pos(x, s.ground(x, z) + 0.002, z), size, rng);
    }
}
