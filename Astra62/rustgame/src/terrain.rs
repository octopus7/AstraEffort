use crate::geometry::*;
use macroquad::prelude::*;
use std::sync::OnceLock;

pub const EDGE: f32 = 10.;
pub const BRIDGE_X: f32 = -4.4;
pub const HOUSE: Vec2 = vec2(2.8, -4.9);
pub const HOUSE_YAW: f32 = 15_f32.to_radians();
pub fn house_local(p: Vec2) -> Vec2 {
    Mat2::from_angle(-HOUSE_YAW) * (p - HOUSE)
}
pub const SHED: Vec2 = vec2(-4.0, -7.65);
// The material and the rooted plants share these four pockets on the gravel bar.
pub const BAR_IRIS: Vec2 = vec2(1.07, 5.88);
pub const BAR_SEDGE: Vec2 = vec2(-0.34, 4.67);
pub const BAR_DAISY: Vec2 = vec2(1.28, 5.43);
pub const BAR_GRASS: Vec2 = vec2(-0.45, 3.63);
pub const BANK_TREE: Vec2 = vec2(6.48, -0.49);
pub const TREES: [(f32, f32, f32); 7] = [
    (BANK_TREE.x, BANK_TREE.y, 1.06),
    (-8.85, -4.72, 0.92),
    (-8.14, 5.83, 0.75),
    (8.42, -7.35, 0.87),
    (-8.55, -8.93, 0.67),
    (0.16, -9.36, 0.74),
    (9.30, 8.32, 0.63),
];
const N: usize = 160;
const STEP: f32 = 2. * EDGE / N as f32;
static LEVELS: OnceLock<Vec<f32>> = OnceLock::new();

pub fn smooth(lo: f32, hi: f32, x: f32) -> f32 {
    let t = ((x - lo) / (hi - lo)).clamp(0., 1.);
    t * t * (3. - 2. * t)
}
fn lattice(x: i32, z: i32) -> f32 {
    let mut n = (x as u32).wrapping_mul(0x45d9f3b) ^ (z as u32).wrapping_mul(0x119de1f3);
    n ^= n >> 16;
    n = n.wrapping_mul(0x27d4eb2d);
    ((n ^ (n >> 15)) >> 8) as f32 / 16777216.
}
pub fn mottling(p: Vec2) -> f32 {
    let i = p.floor().as_ivec2();
    let u = p - p.floor();
    let s = u * u * (Vec2::splat(3.) - u * 2.);
    let a = lattice(i.x, i.y);
    let b = lattice(i.x + 1, i.y);
    let c = lattice(i.x, i.y + 1);
    let d = lattice(i.x + 1, i.y + 1);
    (a + (b - a) * s.x) * (1. - s.y) + (c + (d - c) * s.x) * s.y
}

// Hermite tangents keep the bank continuous at the spring, bridge and outer bend.
pub fn creek(x: f32) -> f32 {
    const COURSE: [(f32, f32, f32); 7] = [
        (-10., -2.65, -0.13),
        (-7.5, -2.68, 0.14),
        (-4.5, -1.89, 0.26),
        (-1.4, -0.98, 0.48),
        (2.65, 1.81, 0.59),
        (6.0, 2.69, 0.10),
        (10., 2.97, 0.11),
    ];
    let end = COURSE
        .partition_point(|(at, _, _)| *at < x)
        .clamp(1, COURSE.len() - 1);
    let (xa, a, ma) = COURSE[end - 1];
    let (xb, b, mb) = COURSE[end];
    let width = xb - xa;
    let t = ((x - xa) / width).clamp(0., 1.);
    let u = 1. - t;
    a * u * u * (1. + 2. * t) + b * t * t * (3. - 2. * t) + width * t * u * (ma * u - mb * t)
}
pub fn bank_width(x: f32, near: bool) -> f32 {
    let braid = mottling(vec2(x * 0.56, if near { 1.7 } else { 7.2 })) - 0.5;
    let widening = smooth(-4.15, 1.65, x);
    if near {
        1.02 + widening * 1.47
            + 0.26 * braid
            + 0.57 * (-((x - 1.3) / 2.65).powi(2)).exp()
            + 0.67 * smooth(-3.85, 1.80, x)
    } else {
        1.00 + widening * 0.61 + 0.31 * braid + 0.20 * (-((x - 4.8) / 1.48).powi(2)).exp()
    }
}
pub fn stream_rock() -> Vec2 {
    vec2(3.57, creek(3.57) + 0.74)
}
pub fn shore_distance(x: f32, z: f32) -> f32 {
    let lateral = z - creek(x);
    lateral.abs() - bank_width(x, lateral >= 0.)
}
// A point bar grows from the inner bend. The same footprint controls its
// submerged shelf, dry sand terrace and the irregular return of the sward.
pub fn point_bar(x: f32) -> f32 {
    smooth(-5.85, -0.15, x) * (1. - smooth(5.0, 9.3, x))
}
/// Scour takes fine soil out from beneath the far bank's root mat.
pub fn root_hollow(x: f32, z: f32) -> f32 {
    if !(3.65..8.48).contains(&x) {
        return 0.;
    }
    let inset = creek(x) - bank_width(x, false) - z;
    let band = smooth(0.21, 0.44, inset) * (1. - smooth(0.66, 0.94, inset));
    if band <= 0. {
        return 0.;
    }
    let drift = 0.09 * (inset * 7.4 + x * 2.1).sin();
    let lobes = [
        (4.45, 0.45, 0.17),
        (5.35, 0.52, 0.21),
        (6.44, 0.49, 0.23),
        (7.59, 0.60, 0.16),
    ];
    let cut = lobes
        .into_iter()
        .map(|(cx, width, depth)| {
            let u = (x + drift - cx) / width;
            depth * (1. - smooth(0.23, 1., u.abs()))
        })
        .fold(0., f32::max);
    band * cut
}
/// Water and bed use the same folded rock ledges above the bridge.
/// The offsets across the channel break up the lip of each drop.
pub fn spring_course(x: f32, z: f32) -> f32 {
    let cross = z - creek(x);
    x + 0.13 * cross + 0.071 * (cross * 4.8 + 0.6).sin()
}
pub fn water_level(x: f32, z: f32) -> f32 {
    let q = spring_course(x, z);
    0.006
        + 0.13 * smooth(10.0, 11.82, -x)
        + 0.13 * (1. - smooth(-7.88, -7.54, q))
        + 0.31 * (1. - smooth(-8.88, -8.60, q))
        + 0.30 * (1. - smooth(-9.71, -9.47, q))
}
fn surveyed(x: f32, z: f32) -> f32 {
    let base = bank_surface(x, z);
    if x > -7.14 {
        return base;
    }
    let cross = (z - creek(x)).abs();
    let ledge = (water_level(x, z) - 0.006) * (1. - smooth(1.12, 2.85, cross));
    let bed = 0.63 * (-base).max(0.) * (1. - smooth(-8.72, -7.37, x));
    base + ledge + bed
}
fn bank_surface(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    let near = z > creek(x);
    let width = bank_width(x, near);
    let edge = (z - creek(x)).abs() - width;
    let broad = mottling(p * 0.32 + vec2(2.3, -1.6)) - 0.5;
    let fine = mottling(p * 2.85) - 0.5;
    let hills = 0.95 + 0.35 * broad + 0.09 * (z * 0.48 + x * 0.12).cos();
    if edge < 0. {
        let t = (-edge / width).clamp(0., 1.);
        let thalweg = if near {
            let inset = 0.16 * point_bar(x);
            let y = ((t - inset) / (1. - inset)).max(0.);
            0.19 * t + 0.81 * y * y * (1.82 - 0.82 * y)
        } else {
            smooth(0., 0.82, t)
        };
        return -0.43 * thalweg - 0.12 * thalweg * smooth(-4.1, 0., x)
            + fine * 0.06 * smooth(0., 0.35, t);
    }
    let h = if near {
        let bar = point_bar(x);
        let fan = 2.05 + 2.04 * bar + 0.38 * broad;
        0.086 * smooth(0., 0.72, edge)
            + 0.14 * bar * smooth(0.48, 1.72, edge)
            + (hills - 0.12 * bar) * smooth(0.30 + 0.96 * bar, fan, edge)
    } else {
        let notches = 0.21 * (-((x + 1.55) / 0.64).powi(2)).exp()
            + 0.24 * (-((x - 4.95) / 0.92).powi(2)).exp();
        let sill = 0.12 + 0.30 * mottling(vec2(x * 0.93, 2.4)) + notches;
        let upper = sill + 0.54 + 0.14 * (x * 0.95).sin();
        0.12 * smooth(0., sill, edge) + hills * smooth(sill - 0.04, upper, edge)
    };
    let ripple = (0.055 * broad + 0.048 * fine) * smooth(0., 0.41, edge);
    let elevation = (0.42 + 0.28 * mottling(p * 0.19)) * smooth(2.1, 8.4, edge);
    let shoulder = (p - SHED) / vec2(2.82, 2.61);
    let rise = 0.47 * (-0.72 * shoulder.length_squared()).exp() * smooth(0.78, 2.25, edge);
    let zbase = h + ripple + elevation + rise - root_hollow(x, z);
    // Small graded pads where cottage foundations and barn feet meet the meadow.
    let pad =
        |site: Vec2, half: Vec2| 1. - smooth(0., 0.64, ((p - site).abs() - half).max_element());
    let house = 1.
        - smooth(
            0.,
            0.64,
            (house_local(p).abs() - vec2(1.91, 1.38)).max_element(),
        );
    let barn = pad(SHED, vec2(1.08, 0.86));
    zbase + (1.04 - zbase) * house + (1.54 - zbase) * barn
}
fn levels() -> &'static [f32] {
    LEVELS.get_or_init(|| {
        (0..=(N + 1) * (N + 1) - 1)
            .map(|i| {
                surveyed(
                    (i % (N + 1)) as f32 * STEP - EDGE,
                    (i / (N + 1)) as f32 * STEP - EDGE,
                )
            })
            .collect()
    })
}
pub fn height(x: f32, z: f32) -> f32 {
    let p = (vec2(x, z) + EDGE) / STEP;
    if p.min_element() < 0. || p.max_element() > N as f32 {
        return surveyed(x, z);
    }
    let i = p.floor().as_uvec2().min(UVec2::splat(N as u32 - 1));
    let uv = p - i.as_vec2();
    let idx = i.y as usize * (N + 1) + i.x as usize;
    let grid = levels();
    let a = grid[idx];
    let c = grid[idx + N + 2];
    if uv.x > uv.y {
        a * (1. - uv.x) + grid[idx + 1] * (uv.x - uv.y) + c * uv.y
    } else {
        a * (1. - uv.y) + grid[idx + N + 1] * (uv.y - uv.x) + c * uv.x
    }
}
fn gradient(x: f32, z: f32) -> Vec2 {
    vec2(
        height(x + STEP, z) - height(x - STEP, z),
        height(x, z + STEP) - height(x, z - STEP),
    ) / (2. * STEP)
}
pub fn slope(x: f32, z: f32) -> f32 {
    gradient(x, z).length()
}
fn segment(p: Vec2, a: Vec2, b: Vec2) -> f32 {
    let d = b - a;
    (p - a - d * ((p - a).dot(d) / d.length_squared()).clamp(0., 1.)).length()
}
pub fn path_dist(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    const SEGMENTS: [(Vec2, Vec2); 9] = [
        (vec2(-9.87, 7.0), vec2(-6.48, 3.46)),
        (vec2(-6.48, 3.46), vec2(-4.797, 1.251)),
        (vec2(-3.393, -4.034), vec2(-2.52, -4.12)),
        (vec2(-2.52, -4.12), vec2(-1.82, -3.72)),
        (vec2(-1.82, -3.72), vec2(-0.42, -3.13)),
        (vec2(-0.42, -3.13), vec2(1.74, -3.49)),
        (vec2(-2.52, -4.12), vec2(-2.88, -4.89)),
        (vec2(-2.88, -4.89), vec2(-3.77, -5.61)),
        (vec2(-3.77, -5.61), vec2(-3.98, -6.49)),
    ];
    SEGMENTS
        .iter()
        .map(|&(a, b)| segment(p, a, b))
        .fold(f32::MAX, f32::min)
}
pub fn grass_cover(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    let near = z > creek(x);
    let fleck = mottling(p * 2.7) * 0.23 + mottling(p * 0.83 + 3.4) * 0.65 - 0.43;
    let threshold = if near {
        0.82 + 0.34 * (x * 0.81).cos() + 1.24 * point_bar(x)
    } else {
        0.69 + 0.15 * (x * 0.94).sin()
    };
    let distance = shore_distance(x, z);
    let margin = distance - threshold + fleck;
    let mut sward = smooth(-0.13, 0.29, margin);
    if !near {
        sward *= 1. - 0.96 * smooth(0.021, 0.11, root_hollow(x, z));
    }
    // Colonies advance onto the upper point bar around established roots.
    // Their broken edges leave channels of bare sand between the tussocks.
    if near && x > -1.5 && x < 2.1 && distance > 0.35 {
        for (center, radii) in [
            (BAR_IRIS, vec2(0.54, 0.36)),
            (BAR_SEDGE, vec2(0.42, 0.29)),
            (BAR_DAISY, vec2(0.28, 0.19)),
            (BAR_GRASS, vec2(0.24, 0.16)),
        ] {
            let q = (p - center) / radii;
            let rim = q.length() + 0.32 * (mottling(p * 11.7) - 0.5) + 0.16 * q.x * q.y;
            sward = sward.max(0.89 * (1. - smooth(0.24, 1.33, rim)));
        }
    }
    sward * smooth(0.36, 0.69, path_dist(x, z) + 0.44 * fleck)
}
pub fn under_building(x: f32, z: f32) -> bool {
    let p = vec2(x, z);
    house_local(p).abs().cmple(vec2(2.07, 1.65)).all()
        || (p - SHED).abs().cmple(vec2(1.24, 1.00)).all()
}
pub fn build() -> Geometry {
    let mut land = Geometry::default();
    let mut grid = Vec::with_capacity((N + 1) * (N + 1));
    for iz in 0..=N {
        for ix in 0..=N {
            let p = vec2(ix as f32 * STEP - EDGE, iz as f32 * STEP - EDGE);
            let h = levels()[iz * (N + 1) + ix];
            let turf = grass_cover(p.x, p.y);
            let grad = gradient(p.x, p.y);
            let normal = vec3(-grad.x, 1., -grad.y).normalize();
            let stain = mottling(p * 1.71) * 0.33 + mottling(p * 0.43) * 0.67;
            let grass = mix(rgb(0x759849), rgb(0xc4ca65), stain);
            let above_water = h - water_level(p.x, p.y);
            let humid = 1. - smooth(-0.06, 0.26, above_water + 0.05 * (stain - 0.5));
            let sand = mix(rgb(0xc88e60), rgb(0xf7cf90), stain);
            let mut soil = mix(sand, rgb(0xab875d), humid * (0.22 + 0.40 * stain));
            let scarp = smooth(0.28, 1.1, grad.length()) * (1. - turf);
            soil = mix(soil, mix(rgb(0x92644b), rgb(0xbe9167), stain), scarp * 0.82);
            let recess = smooth(0.029, 0.17, root_hollow(p.x, p.y));
            soil = mix(
                soil,
                mix(rgb(0x84614f), rgb(0xac8265), stain),
                0.64 * recess,
            );
            let worn = (1. - smooth(0.16, 0.49, path_dist(p.x, p.y) + 0.12 * (stain - 0.5)))
                * smooth(0.22, 0.61, above_water);
            soil = mix(soil, mix(rgb(0xc79371), rgb(0xe2bc92), stain), worn * 0.74);
            let color = lit(mix(soil, grass, turf), normal);
            let mut v = vert(vec3(p.x, h, p.y), color, 0.);
            let lens = 0.36
                + 0.64
                    * smooth(
                        0.28,
                        0.73,
                        mottling(vec2(p.x * 0.79 - p.y * 0.23, p.y * 1.76)),
                    );
            let shelf = 0.42 + 0.58 * smooth(-0.52, -0.21, above_water);
            let gravel = (1. - smooth(-0.13, 0.28, above_water + 0.13 * (stain - 0.5)))
                * (1. - scarp)
                * lens
                * shelf;
            v.normal.x = 1. + gravel;
            v.normal.y = scarp;
            v.normal.z = turf;
            v.uv = p;
            grid.push(v);
        }
    }
    for iz in 0..N {
        for ix in 0..N {
            let i = iz * (N + 1) + ix;
            let [a, b, c, d] = [grid[i], grid[i + 1], grid[i + N + 2], grid[i + N + 1]];
            land.tri([a, c, b]);
            land.tri([a, d, c]);
        }
    }
    for n in 0..N {
        let i = n * (N + 1);
        for (a, b) in [
            (n, n + 1),
            (N * (N + 1) + n + 1, N * (N + 1) + n),
            (i + N + 1, i),
            (i + N, i + 2 * N + 1),
        ] {
            let a = grid[a].position;
            let b = grid[b].position;
            land.quad(
                a,
                b,
                vec3(b.x, -1.25, b.z),
                vec3(a.x, -1.25, a.z),
                rgb(0x967251),
            );
        }
    }
    land
}
