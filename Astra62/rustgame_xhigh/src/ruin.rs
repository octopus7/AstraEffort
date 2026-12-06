use crate::{geometry::*, terrain::height};
use macroquad::prelude::*;

pub const SITE: Vec2 = vec2(-7.0, 1.2);
const HALF: Vec2 = vec2(1.38, 0.83);
const COURSE: f32 = 0.205;

pub fn inside(p: Vec2, margin: f32) -> bool {
    (p - SITE).abs().cmple(HALF + Vec2::splat(margin)).all()
}

struct Remnant {
    along: Vec2,
    start: Vec2,
    length: f32,
}
impl Remnant {
    fn crown(&self, g: &mut Geometry, y: f32, range: [f32; 2], rng: &mut Rng) {
        let [start, end] = range;
        let side = vec2(-self.along.y, self.along.x);
        let pos = |t: f32, offset: f32| {
            let flat = SITE + self.start + self.along * t + side * offset;
            vec3(flat.x, y - 0.016, flat.y)
        };
        // The rubble core appears where the facing was lost. Short pinning
        // stones sit in the crumbled bed and vary the stepped silhouette.
        let mut t = start + 0.035;
        while t < end - 0.046 {
            let length = rng.range(0.12, 0.27).min(end - t);
            let scale = rng.range(0.055, 0.108);
            let yaw = self.along.y.atan2(self.along.x) + rng.range(-0.22, 0.22);
            spall(
                g,
                pos(t + length * 0.48, rng.range(-0.04, 0.035)),
                vec3(length * 1.16, scale, 0.23),
                yaw,
                rgb(0xb8a789),
                rng,
            );
            let side_chip = pos(t + length * 0.7, rng.range(0.07, 0.11));
            spall(
                g,
                side_chip,
                vec3(length * 0.43, scale * 0.60, 0.08),
                yaw + 0.31,
                rgb(0xcbbc9e),
                rng,
            );
            t += length;
        }
    }
    // Bed joints share a level across the ruin. Individual footing stones
    // reach down to the sloping bank below it.
    fn course(&self, g: &mut Geometry, y: f32, row: i32, range: [f32; 2], rng: &mut Rng) {
        let mut x = range[0];
        let end = range[1].min(self.length);
        while x + 0.025 < end {
            let mut width = if x == range[0] && row % 2 != 0 {
                rng.range(0.20, 0.32)
            } else {
                rng.range(0.34, 0.54)
            };
            if end - x - width < 0.17 {
                width = end - x;
            }
            let pos = SITE + self.start + self.along * (x + width * 0.5);
            let depth = rng.range(0.24, 0.31);
            let top = y + COURSE * (row + 1) as f32 + rng.range(-0.009, 0.008);
            let bottom = y + COURSE * row as f32 - 0.004;
            let across = vec2(-self.along.y, self.along.x);
            let center = pos + across * rng.range(-0.022, 0.020);
            let size = self.along.abs() * (width - 0.009) + across.abs() * depth;
            let color = tint(
                mix(rgb(0xad9a7d), rgb(0xa4a79b), rng.unit()),
                rng.range(0.87, 1.07),
            );
            g.masonry(
                vec3(center.x, (top + bottom) * 0.5, center.y),
                vec3(size.x, top - bottom, size.y),
                color,
                rng.range(0.025, 0.062),
            );
            x += width;
        }
    }
}

// Sections of the original inner plaster skin survive across multiple joints.
// Each station gives distance along the wall and the lower/upper torn edges.
fn plaster(g: &mut Geometry, origin: Vec3, along: Vec3, outward: Vec3, stations: &[[f32; 3]]) {
    let lip = rgb(0xbcab8b);
    let face = lit(rgb(0xd2c2a1), outward);
    let section = |s: [f32; 3]| {
        let x = s[0];
        let wave = (0.013 * (37. * x).sin() + 0.009 * (81. * x).cos()).min((s[2] - s[1]) * 0.23);
        let inset = 0.009 * (6.6 * x + 0.3).sin();
        let p = origin + along * x + outward * inset;
        [p + Vec3::Y * (s[1] - wave), p + Vec3::Y * (s[2] + wave)]
    };
    g.surfaced(Finish::Limewash, |g| {
        for pair in stations.windows(2) {
            let steps = ((pair[1][0] - pair[0][0]) / 0.037).ceil().max(1.) as usize;
            let mut a = section(pair[0]);
            for i in 1..=steps {
                let t = i as f32 / steps as f32;
                let b = section(std::array::from_fn(|j| {
                    pair[0][j] + t * (pair[1][j] - pair[0][j])
                }));
                g.quad(a[0], b[0], b[1], a[1], face);
                g.quad(
                    a[1],
                    b[1],
                    b[1] - outward * 0.044,
                    a[1] - outward * 0.044,
                    lip,
                );
                g.quad(
                    b[0],
                    a[0],
                    a[0] - outward * 0.044,
                    b[0] - outward * 0.044,
                    tint(lip, 0.81),
                );
                a = b;
            }
        }
    });
}

// A dislodged stone has two uneven rings and a fractured upper face. The
// origin is its contact with the supporting surface.
fn spall(g: &mut Geometry, p: Vec3, size: Vec3, turn: f32, c: Color, rng: &mut Rng) {
    let axial = vec3(turn.cos(), 0., turn.sin());
    let lateral = vec3(-turn.sin(), 0., turn.cos());
    let rings: [[Vec3; 2]; 6] = std::array::from_fn(|i| {
        let a = i as f32 * std::f32::consts::TAU / 6. + rng.range(-0.16, 0.16);
        let d = (axial * size.x * a.cos() + lateral * size.z * a.sin()) * rng.range(0.42, 0.55);
        [
            p + d,
            p + d * rng.range(0.68, 1.03)
                + Vec3::Y * size.y * (0.64 + 0.20 * a.cos() + rng.range(-0.15, 0.10)),
        ]
    });
    let peak = p + axial * size.x * 0.14 + Vec3::Y * size.y;
    g.surfaced(Finish::Stone, |g| {
        for i in 0..6 {
            let a = rings[i];
            let b = rings[(i + 1) % 6];
            let side = (a[0] + b[0]) * 0.5 - p;
            g.quad(a[0], b[0], b[1], a[1], lit(c, side));
            let n = (peak - a[1]).cross(b[1] - a[1]).normalize_or_zero();
            g.face(a[1], b[1], peak, lit(c, if n.y < 0. { -n } else { n }));
        }
    });
}

fn beam(g: &mut Geometry, a: Vec3, b: Vec3, width: f32, depth: f32, tone: u32) {
    g.wood((a + b) * 0.5, b - a, |g| {
        g.timber(a, b, width, depth, rgb(tone))
    });
}

fn snapped_rafter(g: &mut Geometry, a: Vec3, b: Vec3) {
    let axis = (b - a).normalize();
    let side = axis.cross(Vec3::Y).normalize();
    let up = side.cross(axis);
    // Long fibres part at different distances across the face and sides.
    let section = [
        (-0.09, -0.079, 0.06),
        (-0.025, -0.077, -0.12),
        (0.012, -0.077, 0.02),
        (0.057, -0.077, -0.074),
        (0.09, -0.067, 0.09),
        (0.091, 0.012, -0.065),
        (0.086, 0.078, 0.035),
        (0.032, 0.076, -0.18),
        (-0.012, 0.074, 0.034),
        (-0.067, 0.078, -0.09),
        (-0.087, 0.073, 0.14),
        (-0.091, 0.008, -0.10),
    ];
    let center = (a + b) * 0.5;
    g.wood(center, axis, |g| {
        for i in 0..section.len() {
            let (x, y, l) = section[i];
            let (xx, yy, ll) = section[(i + 1) % section.len()];
            let d = side * x + up * y;
            let e = side * xx + up * yy;
            let pa = b + d + axis * l;
            let pb = b + e + axis * ll;
            let aged = mix(
                rgb(0x7d6953),
                rgb(0x9f8970),
                (0.5 + (y + yy) * 2.7).clamp(0., 1.),
            );
            g.quad(a + d, a + e, pb, pa, lit(aged, d + e));
            g.face(
                pa,
                pb,
                b - axis * 0.21,
                lit(rgb(0xb79972), axis + (d + e) * 2.),
            );
            g.face(a, a + e, a + d, lit(aged, -axis));
        }
        // An open drying check tapers out along the crown.
        g.face(
            a.lerp(b, 0.29) + up * 0.079,
            b + up * 0.079 - axis * 0.18 - side * 0.007,
            b + up * 0.079 - axis * 0.18 + side * 0.008,
            rgb(0x615442),
        );
    });
}

// A section of the roof slid down without shedding all its tiles. Missing
// corners expose the laths and the reddish body at the chipped tile noses.
fn roof_fall(g: &mut Geometry, low: Vec3) {
    let across = vec3(0.96, 0., -0.28);
    let uphill = vec3(-0.24, 0.48, -0.82);
    let normal = across.cross(uphill).normalize();
    let at = |x: f32, z: f32| low + across * x + uphill * z;
    for x in [-0.28, 0.20] {
        beam(g, at(x, -0.06), at(x, 0.67), 0.065, 0.073, 0x76654e);
    }
    for z in [0.11, 0.36, 0.61] {
        beam(
            g,
            at(-0.34, z) + normal * 0.045,
            at(0.33, z) + normal * 0.045,
            0.056,
            0.045,
            0x9c8567,
        );
    }
    for (column, row, broken) in [
        (-1, 0, false),
        (0, 0, true),
        (1, 0, false),
        (-1, 1, true),
        (0, 1, false),
    ] {
        let x = column as f32 * 0.213;
        let z = row as f32 * 0.245;
        let base = at(x, z) + normal * 0.072;
        let edge = if broken { 0.035 } else { 0.099 };
        let pts = [
            base - across * 0.101 + uphill * 0.30,
            base + across * 0.101 + uphill * 0.30,
            base + across * 0.101 + uphill * (if broken { 0.17 } else { 0.025 }),
            base + across * edge + normal * 0.012,
            base - across * 0.058 - uphill * 0.012 + normal * 0.011,
            base - across * 0.101 + uphill * 0.024,
        ];
        let tone = tint(rgb(0xbc7b60), 0.97 + 0.07 * (x * 20. + z * 7.).sin());
        g.surfaced(Finish::Tile, |g| {
            for i in 0..pts.len() {
                let a = pts[i];
                let b = pts[(i + 1) % pts.len()];
                g.face(base + uphill * 0.14 + normal * 0.025, a, b, tone);
                g.quad(
                    a,
                    b,
                    b - normal * 0.030,
                    a - normal * 0.030,
                    tint(tone, if i == 2 && broken { 1.13 } else { 0.75 }),
                );
            }
        });
    }
}

// A snapped plane tile has an old fired face and a lighter unweathered break.
fn tile_piece(g: &mut Geometry, p: Vec3, yaw: f32, length: f32, tone: Color, lift: f32) {
    let u = vec3(yaw.cos(), 0., yaw.sin()) * length;
    let v = vec3(-yaw.sin(), lift, yaw.cos()) * length;
    let points = [
        p - u * 0.48 - v * 0.54,
        p + u * 0.46 - v * 0.54,
        p + u * 0.45 + v * 0.14,
        p + v * 0.55 + Vec3::Y * 0.014,
        p - u * 0.41 + v * 0.33,
    ];
    let center = p + Vec3::Y * 0.017;
    g.surfaced(Finish::Tile, |g| {
        for i in 0..points.len() {
            let a = points[i];
            let b = points[(i + 1) % points.len()];
            g.face(center, a, b, tone);
            g.quad(
                a,
                b,
                b - Vec3::Y * 0.029,
                a - Vec3::Y * 0.029,
                tint(tone, if i == 2 { 1.12 } else { 0.72 }),
            );
        }
    });
}

pub fn build(g: &mut Geometry) {
    let mut rng = Rng::new(713429);
    let floor = [
        vec2(-1.35, -0.82),
        vec2(1.35, -0.82),
        vec2(-1.35, 0.82),
        vec2(1.35, 0.82),
    ]
    .map(|p| height(SITE.x + p.x, SITE.y + p.y))
    .into_iter()
    .fold(f32::MIN, f32::max)
        + 0.025;
    let p = |x: f32, y: f32, z: f32| vec3(SITE.x + x, floor + y, SITE.y + z);
    let rear = Remnant {
        start: -HALF,
        along: Vec2::X,
        length: 2. * HALF.x,
    };
    let west = Remnant {
        start: vec2(-HALF.x, -HALF.y + 0.14),
        along: Vec2::Y,
        length: 2. * HALF.y - 0.14,
    };
    let east = Remnant {
        start: vec2(HALF.x, -HALF.y + 0.14),
        along: Vec2::Y,
        length: 2. * HALF.y - 0.14,
    };
    let near = Remnant {
        start: vec2(-HALF.x + 0.16, HALF.y),
        along: Vec2::X,
        length: 2. * HALF.x - 0.32,
    };
    for wall in [&rear, &west, &east, &near] {
        let ground = (0..=12)
            .map(|i| {
                let point = SITE + wall.start + wall.along * wall.length * (i as f32 / 12.);
                height(point.x, point.y)
            })
            .fold(f32::MAX, f32::min);
        let below = ((floor - ground + 0.12) / COURSE).ceil().max(1.) as i32;
        for row in -below..0 {
            wall.course(g, floor, row, [0., wall.length], &mut rng);
        }
    }
    // The passage between the surviving front jambs opens toward the track.
    for (lo, hi) in [(0., 0.60), (1.64, near.length)] {
        near.course(g, floor, 0, [lo, hi], &mut rng);
    }
    near.course(g, floor, 1, [0.05, 0.38], &mut rng);
    for (wall, runs) in [
        (&west, &[1.52, 1.35, 1.13, 0.90, 0.52, 0.32][..]),
        (&east, &[1.52, 0.90, 0.45][..]),
    ] {
        for (row, &run) in runs.iter().enumerate() {
            wall.course(g, floor, row as i32, [0., run], &mut rng);
            let next = runs.get(row + 1).copied().unwrap_or(0.);
            wall.crown(g, floor + COURSE * (row + 1) as f32, [next, run], &mut rng);
        }
    }
    for row in 0..7 {
        // Opening of a small, unglazed window, with half the east cheek gone.
        let end = [2.76, 2.76, 2.46, 2.18, 1.94, 1.77, 0.72][row as usize];
        if (2..=4).contains(&row) {
            rear.course(g, floor, row, [0., 0.84], &mut rng);
            rear.course(g, floor, row, [1.55, end], &mut rng);
        } else if row != 5 {
            rear.course(g, floor, row, [0., end], &mut rng);
        } else {
            rear.course(g, floor, row, [0., 0.62], &mut rng);
            beam(
                g,
                p(-0.78, 1.12, -HALF.y),
                p(0.40, 1.095, -HALF.y),
                0.29,
                0.18,
                0x877059,
            );
        }
    }
    // Small wedges of masonry still load the left side of the lintel.
    g.masonry(
        p(-0.19, 0.418, -HALF.y - 0.012),
        vec3(0.89, 0.085, 0.35),
        rgb(0xb7aa8f),
        0.032,
    );
    g.masonry(
        p(-0.43, 1.274, -HALF.y),
        vec3(0.36, 0.145, 0.23),
        rgb(0xb0a185),
        0.043,
    );
    spall(
        g,
        p(-0.16, 1.186, -HALF.y),
        vec3(0.29, 0.13, 0.24),
        0.14,
        rgb(0xb6aa91),
        &mut rng,
    );
    for (row, start, end) in [
        (6, 0., 0.72),
        (4, 1.77, 1.94),
        (3, 1.96, 2.18),
        (2, 2.20, 2.46),
        (1, 2.48, 2.76),
    ] {
        rear.crown(g, floor + COURSE * (row + 1) as f32, [start, end], &mut rng);
    }
    plaster(
        g,
        p(0., 0., -HALF.y + 0.170),
        Vec3::X,
        Vec3::Z,
        &[
            [-1.32, 0.15, 0.17],
            [-1.24, 0.07, 0.64],
            [-1.13, 0.15, 0.92],
            [-1.03, 0.11, 0.83],
            [-0.89, 0.03, 1.08],
            [-0.77, 0.04, 1.03],
            [-0.69, 0.07, 0.56],
            [-0.59, 0.03, 0.47],
            [-0.52, 0.02, 0.32],
            [-0.37, 0.03, 0.35],
            [-0.25, 0.07, 0.26],
            [-0.12, 0.03, 0.23],
            [0.02, 0.04, 0.12],
            [0.18, 0.03, 0.075],
            [0.29, 0.03, 0.035],
        ],
    );
    plaster(
        g,
        p(0., 0., -HALF.y + 0.170),
        Vec3::X,
        Vec3::Z,
        &[
            [0.26, 0.48, 0.51],
            [0.32, 0.28, 0.66],
            [0.39, 0.20, 0.73],
            [0.47, 0.25, 0.63],
            [0.56, 0.17, 0.52],
            [0.69, 0.12, 0.48],
            [0.81, 0.18, 0.25],
            [0.86, 0.21, 0.22],
        ],
    );
    plaster(
        g,
        p(-HALF.x + 0.169, 0., 0.),
        Vec3::Z,
        Vec3::X,
        &[
            [-0.63, 0.08, 0.76],
            [-0.48, 0.03, 0.91],
            [-0.38, 0.04, 0.72],
            [-0.25, 0.08, 0.69],
            [-0.09, 0.06, 0.57],
            [0.06, 0.10, 0.53],
            [0.18, 0.04, 0.29],
            [0.31, 0.06, 0.17],
            [0.40, 0.08, 0.10],
        ],
    );
    // Fragments of the stream-facing coat descend below the interior floor;
    // rain and rising damp weather the exposed footing at different heights.
    plaster(
        g,
        p(0., 0., -HALF.y - 0.167),
        Vec3::X,
        -Vec3::Z,
        &[
            [-1.28, -0.07, 0.09],
            [-1.19, -0.44, 0.37],
            [-1.06, -0.51, 0.89],
            [-0.96, -0.40, 1.07],
            [-0.83, -0.32, 0.82],
            [-0.73, -0.21, 0.86],
            [-0.67, -0.28, 0.52],
            [-0.58, -0.36, 0.50],
            [-0.49, -0.41, 0.25],
            [-0.31, -0.24, 0.19],
            [-0.14, -0.27, 0.06],
            [0.03, -0.23, -0.11],
            [0.12, -0.19, -0.17],
        ],
    );
    plaster(
        g,
        p(0., 0., -HALF.y - 0.164),
        Vec3::X,
        -Vec3::Z,
        &[
            [0.38, -0.43, -0.41],
            [0.44, -0.55, -0.18],
            [0.61, -0.49, 0.06],
            [0.71, -0.36, 0.18],
            [0.85, -0.31, 0.03],
            [0.98, -0.43, -0.11],
            [1.06, -0.33, -0.22],
            [1.16, -0.27, -0.24],
        ],
    );
    // Exposed beaten-earth floor, supported to the bank at the open threshold.
    g.block(p(0., -0.19, 0.), vec3(2.61, 0.37, 1.58), rgb(0xad9577));
    let floor_vertex = |ix: usize, iz: usize| {
        let pos = p(-1.30 + ix as f32 * 0.26, -0.004, -0.785 + iz as f32 * 0.196);
        let stain =
            0.5 + 0.28 * (pos.x * 7.3 + pos.z * 1.4).sin() + 0.22 * (pos.z * 8.7 - pos.x).cos();
        let mut v = vert(pos, mix(rgb(0xa9967b), rgb(0xc5aa85), stain), 0.);
        v.uv = vec2(pos.x, pos.z);
        v.normal.x = 1.;
        v
    };
    for ix in 0..10 {
        for iz in 0..8 {
            let [a, b, c, d] = [
                floor_vertex(ix, iz),
                floor_vertex(ix + 1, iz),
                floor_vertex(ix + 1, iz + 1),
                floor_vertex(ix, iz + 1),
            ];
            g.tri([a, b, c]);
            g.tri([a, c, d]);
        }
    }
    for (x, z, s) in [
        (-0.88, 0.31, 0.44),
        (-0.39, 0.32, 0.49),
        (-0.12, 0.69, 0.42),
        (0.35, 0.66, 0.46),
        (-0.62, 0.69, 0.46),
    ] {
        g.masonry(p(x, 0.015, z), vec3(s, 0.065, 0.32), rgb(0xb5aa92), 0.05);
    }
    // Both broken roof members fell into the same bay; the high end of the
    // principal rafter still bears on the west return.
    let a = p(-1.32, 0.89, -0.27);
    let b = p(0.93, 0.14, 0.46);
    snapped_rafter(g, a, b);
    beam(
        g,
        p(-0.98, 0.13, -0.68),
        p(0.74, 0.075, 0.52),
        0.095,
        0.11,
        0x756044,
    );
    roof_fall(g, p(0.77, 0.073, 0.0));
    for (x, z, size, base) in [
        (1.00, -0.39, 0.48, 0.),
        (0.71, -0.43, 0.42, 0.),
        (0.45, -0.34, 0.32, 0.),
        (0.93, -0.10, 0.31, 0.),
        (0.77, -0.37, 0.31, 0.13),
        (0.26, -0.29, 0.22, 0.),
        (-1.03, 0.38, 0.31, 0.),
        (-0.87, 0.45, 0.19, 0.),
        (1.13, 0.14, 0.25, 0.),
    ] {
        let color = tint(rgb(0xbbaa91), rng.range(0.91, 1.07));
        spall(
            g,
            p(x, base, z),
            vec3(size, size * 0.50, size * 0.76),
            rng.range(-1.1, 1.8),
            color,
            &mut rng,
        );
    }
    for _ in 0..28 {
        let x = rng.range(0.03, 1.17);
        let z = rng.range(-0.58, 0.27);
        let s = rng.range(0.025, 0.105);
        spall(
            g,
            p(x, 0., z),
            vec3(s, s * 0.39, s * 0.65),
            rng.range(0., 6.2),
            rgb(0xcab99c),
            &mut rng,
        );
    }
    for _ in 0..18 {
        let x = rng.range(-0.93, 0.55);
        let z = rng.range(-0.59, 0.35);
        let tone = tint(rgb(0xbe8468), rng.range(0.78, 1.12));
        tile_piece(
            g,
            p(x, rng.range(0.030, 0.060), z),
            rng.range(-0.75, 1.20),
            rng.range(0.115, 0.27),
            tone,
            rng.range(-0.12, 0.20),
        );
    }
    let mut weeds = Rng::new(47122);
    for (x, y, z, angle, scale) in [
        (-1.18, 0.045, -0.51, 0.63, 0.40),
        (-1.40, 0.39, 0.44, 1.64, 0.19),
        (0.45, 0.40, -0.68, 1.37, 0.17),
        (-0.98, 0.04, 0.81, 1.75, 0.27),
    ] {
        crate::creepers::wall_fern(g, p(x, y, z), angle, scale, &mut weeds);
    }
    for (x, z, size) in [
        (-1.55, 0.67, 0.35),
        (-1.41, 0.97, 0.27),
        (-1.10, 1.03, 0.19),
        (0.81, 1.06, 0.23),
        (0.99, 1.14, 0.15),
        (1.26, 0.97, 0.18),
    ] {
        let mut grounded = p(x, 0., z);
        grounded.y = height(grounded.x, grounded.z) - 0.032;
        spall(
            g,
            grounded,
            vec3(size, size * 0.40, size * 0.77),
            weeds.range(-1., 2.),
            rgb(0xb5a58b),
            &mut weeds,
        );
    }
}
