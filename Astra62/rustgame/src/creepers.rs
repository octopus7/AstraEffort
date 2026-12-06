use crate::{geometry::*, terrain::height};
use macroquad::prelude::*;

// Paths are in metres in the facade's XY plane; +Z faces the viewer.
// The lower stem steps out over the protruding plinth, then hugs the plaster.
fn on_wall(front: Vec3, xy: Vec2) -> Vec3 {
    let stone = 1. - crate::terrain::smooth(0.23, 0.41, xy.y);
    front + vec3(xy.x, xy.y, 0.018 + 0.097 * stone)
}

fn ivy_leaf(g: &mut Geometry, base: Vec3, along: Vec3, size: f32, tone: Color) {
    let forward = along.normalize();
    let across = vec3(-forward.y, forward.x, 0.).normalize();
    let point = |width: f32, length: f32, lift: f32| {
        base + size * (across * width + forward * length + Vec3::Z * lift)
    };
    // A notched base and two side lobes give the larger leaves a readable ivy outline.
    let outline = [
        (0., 0.),
        (-0.34, -0.12),
        (-0.51, 0.16),
        (-0.40, 0.26),
        (-0.58, 0.48),
        (-0.27, 0.46),
        (0., 1.),
        (0.22, 0.53),
        (0.56, 0.47),
        (0.38, 0.22),
        (0.46, 0.12),
        (0.32, -0.11),
    ];
    let ridge = point(0., 0.34, 0.16);
    for i in 0..outline.len() {
        let (a, b) = outline[i];
        let (c, d) = outline[(i + 1) % outline.len()];
        let shade = if a + c < 0. { 0.87 } else { 1.05 };
        let v = |w: f32, l: f32| {
            vert(
                point(w, l, 0.03 + l * 0.09),
                tint(tone, shade + 0.08 * l),
                0.005 * l.max(0.),
            )
        };
        g.tri([vert(ridge, tint(tone, 1.15), 0.002), v(a, b), v(c, d)]);
    }
    let tip = point(0., 0.82, 0.12);
    g.tri([
        vert(ridge - across * size * 0.014, tint(tone, 1.25), 0.002),
        vert(ridge + across * size * 0.014, tint(tone, 1.18), 0.002),
        vert(tip, tone, 0.004),
    ]);
}

// Stems use a cubic curve so side shoots can start at the exact parent node.
fn at(path: [Vec2; 4], t: f32) -> Vec2 {
    let u = 1. - t;
    path[0] * u * u * u + 3. * path[1] * u * u * t + 3. * path[2] * u * t * t + path[3] * t * t * t
}
fn shoot(g: &mut Geometry, front: Vec3, path: [Vec2; 4], count: usize, scale: f32, rng: &mut Rng) {
    let mut previous = on_wall(front, path[0]);
    for i in 1..=count {
        let t = i as f32 / count as f32;
        let p = on_wall(front, at(path, t));
        let r = scale * (0.010 * (1. - t) + 0.0032);
        g.branch(
            previous,
            p,
            r + 0.0008,
            r,
            mix(rgb(0x765b3e), rgb(0x74864a), t),
        );
        previous = p;
        let side = if i % 2 == 0 { 1. } else { -1. };
        let petiole = p + scale
            * vec3(
                side * rng.range(0.035, 0.065),
                rng.range(-0.015, 0.035),
                rng.range(0.012, 0.032),
            );
        g.branch(p, petiole, r * 0.45, r * 0.20, rgb(0x69724a));
        let dir = vec3(
            side * rng.range(0.37, 0.89),
            rng.range(-0.84, 0.18),
            rng.range(0.09, 0.38),
        );
        let color = mix(rgb(0x496c46), rgb(0x8fa95d), rng.unit() * 0.70 + 0.18 * t);
        ivy_leaf(
            g,
            petiole,
            dir,
            scale * rng.range(0.070, 0.120) * (1. - 0.35 * t),
            color,
        );
    }
}

pub fn facade(g: &mut Geometry, front: Vec3, shed: bool) {
    let front = front + Vec3::Z * if shed { 0.018 } else { -0.020 };
    let mut rng = Rng::new(if shed { 8793 } else { 32151 });
    let (x, top, scale) = if shed {
        (-0.91, 1.08, 0.78)
    } else {
        (-1.58, 1.86, 1.)
    };
    let soil = height(front.x + x, front.z + 0.12) - front.y - 0.035;
    let stem = [
        vec2(x, soil),
        vec2(x + 0.19, top * 0.32),
        vec2(x - 0.24, top * 0.70),
        vec2(x + 0.16, top),
    ];
    shoot(g, front, stem, 15, scale, &mut rng);
    let node = at(stem, 0.40);
    shoot(
        g,
        front,
        [
            node,
            node + vec2(0.13, 0.08),
            node + vec2(0.13, 0.31),
            node + vec2(0.23, 0.41),
        ],
        6,
        scale * 0.7,
        &mut rng,
    );
    let node = at(stem, 0.68);
    shoot(
        g,
        front,
        [
            node,
            node + vec2(-0.12, 0.12),
            node + vec2(-0.10, 0.29),
            node + vec2(-0.18, 0.41),
        ],
        6,
        scale * 0.65,
        &mut rng,
    );
}

pub fn moss_lip(g: &mut Geometry, front_edge: Vec3, width: f32, rng: &mut Rng) {
    let mut last = None;
    for i in 0..13 {
        let t = i as f32 / 12.;
        let lobe = (t * std::f32::consts::PI).sin().max(0.) * rng.range(0.62, 1.22);
        let p = front_edge + Vec3::X * (t - 0.5) * width;
        let row = [
            p + vec3(0., 0.002, -0.050 * lobe),
            p + vec3(0., 0.012 * lobe, 0.002),
            p + vec3(0., -0.046 * lobe, 0.003),
        ];
        if let Some(prev) = last {
            let prev: [Vec3; 3] = prev;
            let shade = rng.range(0.90, 1.08);
            g.quad(prev[0], row[0], row[1], prev[1], tint(rgb(0x89905d), shade));
            g.quad(prev[1], row[1], row[2], prev[2], tint(rgb(0x626f4d), shade));
        }
        last = Some(row);
    }
}

// The frond tips droop out of the joint. Paired leaflets bend about a bright
// central rib and only their tips move in the wind.
pub fn wall_fern(g: &mut Geometry, root: Vec3, facing: f32, scale: f32, rng: &mut Rng) {
    for j in 0..6 {
        let angle = facing + (j as f32 - 2.5) * 0.46 + rng.range(-0.09, 0.09);
        let dir = vec3(angle.cos(), 0., angle.sin());
        let side = vec3(-dir.z, 0., dir.x);
        let length = scale * rng.range(0.57, 1.);
        let point = |t: f32| {
            root + dir * (length * t.powf(1.29)) + Vec3::Y * (length * (1.45 * t - 1.18 * t * t))
        };
        let green = mix(rgb(0x536b43), rgb(0x83a15a), rng.unit());
        for k in 1..=8 {
            let t = k as f32 / 8.;
            let a = point(t - 0.125);
            let b = point(t);
            let wind = 0.024 * t * t;
            g.tri([
                vert(a - side * 0.003, green, wind * 0.8),
                vert(a + side * 0.003, green, wind * 0.8),
                vert(b, green, wind),
            ]);
            for sign in [-1., 1.] {
                let spread =
                    length * (0.06 + 0.22 * (t * std::f32::consts::PI).sin()) * (1. - 0.55 * t);
                let tip = b
                    + side * sign * spread
                    + dir * length * 0.086
                    + Vec3::Y * length * (0.065 - 0.15 * t);
                let ridge = b.lerp(tip, 0.43) + Vec3::Y * 0.012 * scale;
                let width = dir * spread * 0.23;
                let leaf = mix(green, rgb(0x9caf68), 0.32 * t);
                for (flank, s) in [(ridge - width, 0.85), (ridge + width, 1.03)] {
                    g.tri([
                        vert(b, tint(leaf, s), wind),
                        vert(flank, tint(leaf, s), wind + 0.002),
                        vert(tip, tint(leaf, s + 0.05), wind + 0.006),
                    ]);
                }
            }
        }
    }
}
