use crate::geometry::*;
use macroquad::prelude::*;

pub const EDGE: f32 = 10.;
const CELL: f32 = 0.2;
pub const BRIDGE_X: f32 = -4.4;
pub fn stream_rock() -> Vec2 {
    vec2(3.4, creek(3.4) + 0.65)
}
pub fn slope(x: f32, z: f32) -> f32 {
    vec2(
        height(x + 0.10, z) - height(x - 0.10, z),
        height(x, z + 0.10) - height(x, z - 0.10),
    )
    .length()
        / 0.20
}
pub const HOUSE: Vec2 = vec2(2.8, -4.9);
pub const SHED: Vec2 = vec2(-4.0, -7.65);
pub const BANK_TREE: Vec2 = vec2(5.72, 0.05);
pub const TREES: [(f32, f32, f32); 7] = [
    (BANK_TREE.x, BANK_TREE.y, 1.06),
    (-8.2, -3.8, 0.92),
    (-7.3, 5.5, 0.79),
    (7.7, -8.0, 0.82),
    (-8.3, -8.7, 0.72),
    (0.3, -9., 0.78),
    (9.0, 7.4, 0.63),
];

pub fn creek(x: f32) -> f32 {
    0.31 * x + 0.74 * (x * 0.45).sin() + 0.35
}
pub fn bank_width(x: f32, near: bool) -> f32 {
    let original = 1.04 + 0.16 * (x * 0.53).cos() + 0.07 * (x * 1.37).sin();
    let opening = smooth(-5.6, -1.0, x);
    let scallop = 0.13 * (1.42 * x).sin() + 0.07 * (2.51 * x + 0.4).cos();
    original
        + opening
            * (if near {
                1.22 + 0.37 * (x * 0.61).cos()
            } else {
                0.52
            })
        + scallop
}
pub fn smooth(a: f32, b: f32, x: f32) -> f32 {
    let t = ((x - a) / (b - a)).clamp(0., 1.);
    t * t * (3. - 2. * t)
}
fn noise(x: f32, z: f32) -> f32 {
    0.55 * (x * 1.8 + z * 0.67).sin() * (z * 1.29 - x * 0.32).cos()
        + 0.23 * (x * 3.23 - z * 2.4).sin()
        + 0.14 * (z * 5.41 + x * 4.13).cos()
}
// Width of the pockets cut into the toe. Only the far face retreats.
pub fn scour(x: f32) -> f32 {
    [
        (-2.22, 0.91, 0.29),
        (-0.42, 0.72, 0.19),
        (1.75, 1.3, 0.33),
        (4.25, 1.04, 0.26),
    ]
    .into_iter()
    .map(|(center, span, cut)| cut * (1. - smooth(0., span, (x - center).abs())))
    .sum()
}
fn profile(x: f32, z: f32) -> f32 {
    let lateral = z - creek(x);
    let near = lateral > 0.;
    let width = bank_width(x, near);
    let from_edge = lateral.abs() - width;
    if from_edge < 0. {
        let inward = (-from_edge / width).clamp(0., 1.);
        let deep = if near {
            0.17 * inward + 0.83 * smooth(0.30, 0.94, inward)
        } else {
            smooth(0., 0.75, inward)
        };
        return -0.43 * deep;
    }
    let hill = 0.88 + 0.12 * (x * 0.65 + z * 0.19).sin() + 0.13 * (z * 0.55).cos();
    let bank = if lateral < 0. {
        0.62 + 0.19 * (x * 0.93).sin()
    } else {
        2.1 + 0.5 * (x * 0.6).sin()
    };
    let inset = if near {
        0.
    } else {
        scour(x) * (1. - smooth(0.28, 0.78, from_edge))
    };
    let rise = smooth(0., bank, from_edge - inset);
    hill * rise + 0.06 * noise(x, z) * rise + 0.35 * smooth(3., 8., from_edge)
}
// Match the diagonal of the rendered ground triangles for every placed object.
pub fn height(x: f32, z: f32) -> f32 {
    let gx = (x + EDGE) / CELL;
    let gz = (z + EDGE) / CELL;
    let u = gx.fract();
    let v = gz.fract();
    let x0 = gx.floor() * CELL - EDGE;
    let z0 = gz.floor() * CELL - EDGE;
    let a = profile(x0, z0);
    let c = profile(x0 + CELL, z0 + CELL);
    if u > v {
        a * (1. - u) + profile(x0 + CELL, z0) * (u - v) + c * v
    } else {
        a * (1. - v) + profile(x0, z0 + CELL) * (v - u) + c * u
    }
}
fn segment_dist(p: Vec2, a: Vec2, b: Vec2) -> f32 {
    let d = b - a;
    (p - a - d * ((p - a).dot(d) / d.length_squared()).clamp(0., 1.)).length()
}
pub fn path_dist(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    let end = vec2(BRIDGE_X, creek(BRIDGE_X) - 2.0);
    let fork = vec2(-1.8, -3.45);
    segment_dist(p, end, fork)
        .min(segment_dist(p, fork, HOUSE + vec2(-0.65, 1.5)))
        .min(segment_dist(p, fork, SHED + vec2(0., 0.95)))
        .min(segment_dist(
            p,
            vec2(BRIDGE_X, creek(BRIDGE_X) + 2.),
            vec2(-8.8, 5.8),
        ))
}
pub fn grass_cover(x: f32, z: f32) -> f32 {
    let near = z > creek(x);
    let d = (z - creek(x)).abs() - bank_width(x, near);
    let start = if near {
        0.43 + 0.44 * (x * 0.94).cos()
    } else {
        0.47
    };
    smooth(start, start + 0.50, d + noise(x, z) * 0.71)
        * smooth(0.35, 0.72, path_dist(x, z) + 0.11 * noise(x, z))
}
pub fn under_building(x: f32, z: f32) -> bool {
    (x - HOUSE.x).abs() < 2.05 && (z - HOUSE.y).abs() < 1.62
        || (x - SHED.x).abs() < 1.21 && (z - SHED.y).abs() < 1.02
}
fn shade(x: f32, z: f32) -> f32 {
    let mut s = 0.0_f32;
    for (tx, tz, size) in TREES {
        let dx = (x - tx - 0.83 * size) / (1.9 * size);
        let dz = (z - tz + 0.62 * size) / (1.45 * size);
        s = s.max(1. - smooth(0.25, 1., dx * dx + dz * dz));
    }
    let bridge = (1. - smooth(0.45, 0.85, (x - BRIDGE_X - 0.18).abs()))
        * (1. - smooth(1.5, 2.15, (z - creek(BRIDGE_X)).abs()));
    s.max(bridge * 0.85)
}
pub fn build() -> Geometry {
    let mut mesh = Geometry::default();
    let vertex = |i: usize, j: usize| {
        let x = i as f32 * CELL - EDGE;
        let z = j as f32 * CELL - EDGE;
        let h = profile(x, z);
        let n = noise(x, z);
        let grass = mix(
            rgb(0x8da653),
            rgb(0xc1cc69),
            0.48 + 0.35 * n + 0.16 * (x * 0.53 + z * 0.64).sin(),
        );
        let soil = mix(rgb(0xc58e63), rgb(0xffcf92), 0.52 + 0.42 * n);
        let damp = mix(rgb(0xb49b74), soil, smooth(-0.13, 0.21, h + 0.04 * n));
        let scarp = if z < creek(x) {
            smooth(0.05, 0.5, h) * (1. - smooth(0.6, 1.05, h))
        } else {
            0.
        };
        let color = mix(
            mix(damp, rgb(0xa47c5c), 0.48 * scarp),
            grass,
            grass_cover(x, z),
        );
        let normal = vec3(
            profile(x - CELL, z) - profile(x + CELL, z),
            2. * CELL,
            profile(x, z - CELL) - profile(x, z + CELL),
        );
        let c = mix(lit(color, normal), rgb(0x697558), shade(x, z) * 0.46);
        let mut ground = vert(vec3(x, h, z), c, 0.);
        ground.uv = vec2(x, z);
        ground.normal.y = if z < creek(x) {
            scarp * (1. - grass_cover(x, z))
        } else {
            0.
        };
        // Encode gravel coverage with the ground flag for the surface shader.
        let deposits = smooth(0.69, 0.98, normal.normalize().y);
        ground.normal.x =
            1. + deposits * (1. - smooth(0.035, 0.43, h + 0.10 * n)) * (1. - grass_cover(x, z));
        ground
    };
    for j in 0..100 {
        for i in 0..100 {
            let a = vertex(i, j);
            let b = vertex(i + 1, j);
            let c = vertex(i + 1, j + 1);
            let d = vertex(i, j + 1);
            mesh.tri([a, c, b]);
            mesh.tri([a, d, c]);
        }
    }
    for i in 0..100 {
        let a = -EDGE + i as f32 * CELL;
        let b = a + CELL;
        for (p, q) in [
            (vec2(a, EDGE), vec2(b, EDGE)),
            (vec2(a, -EDGE), vec2(b, -EDGE)),
            (vec2(EDGE, a), vec2(EDGE, b)),
            (vec2(-EDGE, a), vec2(-EDGE, b)),
        ] {
            mesh.quad(
                vec3(p.x, profile(p.x, p.y), p.y),
                vec3(q.x, profile(q.x, q.y), q.y),
                vec3(q.x, -0.85, q.y),
                vec3(p.x, -0.85, p.y),
                rgb(0x967e65),
            );
        }
    }
    mesh
}
