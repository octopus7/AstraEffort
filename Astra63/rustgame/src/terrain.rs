use crate::mesh::*;
use glam::*;

pub const WELL: Vec2 = vec2(0., -8.85);
pub const FLUE: Vec3 = vec3(5.9846, 5.582, -4.5198);
pub const OAK: Vec2 = vec2(8.83, 0.068);
pub const SPAN: [Vec2; 2] = [vec2(-3.18, -3.78), vec2(-4.91, 0.34)];
const SITES: [(Vec2, Vec2, f32, f32); 8] = [
    (vec2(3.96, -4.86), vec2(2.1, 1.52), -0.265, 1.05),
    (vec2(-5.21, -7.61), vec2(1.19, 1.06), 0.415, 1.54),
    (vec2(-7.25, 1.4), vec2(1.64, 1.36), 0., 1.02),
    (vec2(-9.61, -13.34), vec2(2.36, 1.93), 0.59, 1.94),
    (vec2(9.37, -13.26), vec2(2.80, 1.98), -0.73, 1.90),
    (vec2(0.5, -17.35), vec2(2.29, 1.83), -0.12, 2.32),
    (vec2(6.45, -4.18), vec2(0.78, 1.12), -0.265, 1.05),
    (vec2(12.365, -11.61), vec2(0.78, 1.18), -0.73, 1.90),
];
pub fn noise(p: Vec2) -> f32 {
    fn at(x: i32, y: i32) -> f32 {
        let k = (x as u32).wrapping_mul(0x95b42b73) ^ (y as u32).wrapping_mul(0x74c9d117);
        let j = (k ^ (k >> 15)).wrapping_mul(0x85ebca6b);
        (j ^ (j >> 16)) as f32 / u32::MAX as f32
    }
    let k = p.floor().as_ivec2();
    let t = p - p.floor();
    let t = t * t * (3. - 2. * t);
    let row = |y| at(k.x, y).lerp(at(k.x + 1, y), t.x);
    row(k.y).lerp(row(k.y + 1), t.y)
}

pub fn river(x: f32) -> f32 {
    let sigmoid = |v: f32| v / (1. + v * v).sqrt();
    0.24 + 3.19 * sigmoid((x - 0.5) * 0.27) + 0.13 * (x * 0.78).sin()
        - 0.38 * (-((x + 8.55) * 0.62).powi(2)).exp()
        + smooth(9., 21., x.abs()) * (x * 0.43).cos() * 1.32
}

pub fn width(x: f32, near: bool) -> f32 {
    let wide = smooth(-4.7, 1.9, x);
    let island = ((-0.045 * (x - 2.1).powi(2)).exp()) * wide;
    let p = vec2(x * 0.72, if near { 11.7 } else { 7.34 });
    let curve = 0.26 * (noise(p) - 0.5) + 0.115 * (x * 1.68 + 3. * p.y).cos();
    if near {
        1.01 + wide * 1.24 + 1.18 * island + curve + 0.24 * (x * 0.23).sin()
    } else {
        1.01 + wide * 0.49 + 0.23 * island + curve + 0.18 * ((x - 4.8) * 0.59).cos()
    }
}

// Every sill has its own skew, span, rounding and uneven crest. The water and
// the bed evaluate the same profile, including through the S bend.
pub const FALLS: [(f32, f32, f32, f32); 3] = [
    (-7.48, 0.42, 0.30, -0.24),
    (-8.63, 0.30, 0.43, 0.19),
    (-9.65, 0.33, 0.25, -0.10),
];
pub fn lip(x: f32, z: f32, i: usize) -> f32 {
    let (at, _, _, tilt) = FALLS[i];
    let across = z - river(x);
    x - at + across * tilt + 0.055 * (across * 5. + i as f32 * 1.87).sin()
}
pub fn level(x: f32, z: f32) -> f32 {
    if x > -6.7 {
        return 0.0;
    }
    let mut y = (-x - 9.95).max(0.) * 0.041;
    for (i, (_, drop, run, _)) in FALLS.iter().enumerate() {
        let s = lip(x, z, i);
        y += drop * (1. - smooth(-run * 0.64, run * 0.55, s));
    }
    y
}

fn site_dist(p: Vec2, site: (Vec2, Vec2, f32, f32)) -> f32 {
    let (base, radii, yaw, _) = site;
    let delta = (Mat2::from_angle(yaw) * (p - base)).abs() - radii;
    delta.max(Vec2::ZERO).length() + delta.max_element().min(0.)
}
pub fn clearance(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    SITES
        .iter()
        .fold(p.distance(WELL) - 1., |d, s| d.min(site_dist(p, *s)))
}

pub fn line_distance(p: Vec2, a: Vec2, b: Vec2) -> f32 {
    let ab = b - a;
    p.distance(a + ab * ((p - a).dot(ab) / ab.length_squared()).clamp(0., 1.))
}
const LANES: &[(Vec2, Vec2, f32)] = &[
    (SPAN[0], vec2(-2.86, -4.54), 0.62),
    (vec2(-2.86, -4.54), vec2(-1.73, -5.92), 0.60),
    (vec2(-1.73, -5.92), vec2(-0.35, -8.92), 0.72),
    (vec2(-1.73, -5.92), vec2(-4.74, -6.59), 0.46),
    (vec2(-2.86, -4.54), vec2(-1.29, -3.35), 0.51),
    (vec2(-1.29, -3.35), vec2(0.64, -2.79), 0.51),
    (vec2(0.64, -2.79), vec2(2.77, -3.5), 0.57),
    (vec2(0.64, -2.79), vec2(-0.26, -6.22), 0.46),
    (vec2(-0.26, -6.22), WELL, 0.51),
    (WELL, vec2(-4.34, -10.11), 0.73),
    (vec2(-4.34, -10.11), vec2(-8.60, -11.83), 0.65),
    (WELL, vec2(5.34, -10.47), 0.80),
    (vec2(5.34, -10.47), vec2(8.18, -11.91), 0.68),
    (WELL, vec2(1.35, -12.86), 0.65),
    (vec2(1.35, -12.86), vec2(0.20, -15.9), 0.62),
    (SPAN[1], vec2(-5.03, 1.95), 0.59),
    (vec2(-5.03, 1.95), vec2(-6.72, 3.06), 0.56),
    (vec2(-5.03, 1.95), vec2(-4.05, 3.79), 0.54),
    (vec2(-4.05, 3.79), vec2(-6.45, 7.40), 0.50),
    (vec2(-6.45, 7.40), vec2(-11.64, 10.47), 0.51),
    (vec2(-4.34, -10.11), vec2(-11.39, -9.86), 0.43),
    (vec2(-11.39, -9.86), vec2(-15.16, -12.02), 0.42),
    (vec2(5.34, -10.47), vec2(6.22, -8.02), 0.40),
    (vec2(6.22, -8.02), vec2(11.42, -7.92), 0.38),
];
pub fn trail(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    let mut d = p.distance(WELL) - 2.54;
    for &(a, b, r) in LANES {
        d = d.min(line_distance(p, a, b) - r);
    }
    d + 0.21 * (noise(p * 1.32) - 0.5) + 0.069 * (noise(p * 4.2) - 0.5)
}
pub fn shore(x: f32, z: f32) -> f32 {
    let off = z - river(x);
    off.abs() - width(x, off > 0.)
}
pub fn height(x: f32, z: f32) -> f32 {
    crate::street::surface(vec2(x, z), dry_height(x, z))
}
pub fn dry_height(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    let r = river(x);
    let near = z > r;
    let w = width(x, near);
    let edge = (z - r).abs() - w;
    let low = level(x, z);
    let fine = noise(p * 3.5) - 0.5;
    let lump = noise(p * 0.94) - 0.5;
    let long = noise(p * 0.19 + 3.72);
    let fan = smooth(-5., 0.2, x) * smooth(11., 4., x);
    let mut ground = if edge < 0. {
        let deep = 1. - (1. + edge / w).max(0.);
        let shoal = if near { 0.38 * fan } else { 0. };
        low - (0.52 - 0.32 * smooth(-5.9, -9.6, x))
            * (0.29 * deep + 0.71 * smooth(shoal, 0.94, deep))
            + (0.082 * lump + 0.028 * fine) * smooth(0., 0.55, deep)
    } else {
        let bar = 0.33 + 0.10 * (x * 2.35 + 0.77).sin() + 0.19 * lump;
        let rise = if near {
            1.68 + 1.59 * fan
        } else {
            0.64 + 0.17 * (x * 1.91).sin() + 0.22 * lump
        };
        let edge0 = if near { 0.2 + 0.64 * fan } else { bar };
        let cut = if near {
            smooth(-6.04, -8.32, x) * smooth(-13.5, -10.53, x)
        } else {
            0.
        };
        let bank = 0.98 - 0.59 * cut + 0.19 * lump + 0.26 * (long - 0.5) + 0.094 * (x * 1.47).cos();
        let erosion = if near {
            0.
        } else {
            let fx = x - OAK.x;
            (-fx * fx * 0.32).exp()
                * (0.08 + 0.13 * (x * 6.55 + z * 1.2).sin())
                * smooth(0.05, 0.62, edge)
                * smooth(1.68, 0.9, edge)
        };
        let slope = smooth(edge0 * 0.68, edge0 + rise, edge);
        let bank = low * (1. - 0.3 * cut * slope)
            + 0.116 * smooth(0., edge0 + 0.17, edge)
            + (bank - 0.116) * slope
            - erosion;
        let hillside = 0.92
            + 1.22 * smooth(1., 18., -z)
            + 0.64 * (long - 0.39)
            + 0.26 * (x * 0.52 + z * 0.31).sin()
            + 0.2 * lump;
        let upland = hillside
            + smooth(7., 19., x.abs()) * (0.75 + 1.48 * long)
            + smooth(15., 29., -z) * (1.35 + 2.3 * long)
            + smooth(5.5, 13., z) * (0.80 + 1.55 * long);
        bank.lerp(
            upland.max(low + 0.25),
            smooth(edge0 + rise, edge0 + rise + 3.4, edge),
        ) + (0.045 * fine + 0.043 * lump) * smooth(0., 0.34, edge)
    };
    if edge > 0.0 {
        for s in SITES {
            if (p - s.0).abs().max_element() > 5. {
                continue;
            }
            let blend = smooth(1.06, -0.03, site_dist(p, s)) * smooth(0., 0.53, edge);
            ground = ground.lerp(s.3, blend);
        }
        ground = ground.lerp(1.45, smooth(4.48, 2.51, p.distance(WELL)));
        let garden = (p - vec2(8.50, -9.42)).abs() - vec2(1.87, 0.97);
        ground = ground.lerp(1.769, smooth(0.625, 0., garden.max(Vec2::ZERO).length()));
        for end in SPAN {
            ground = ground.lerp(0.935, smooth(1.05, 0.29, p.distance(end)));
        }
    }
    let radius = (p - vec2(0., -8.5)).abs().max_element();
    let outer = 2.7
        + 3.4 * noise(p * 0.091)
        + 0.74 * (x * 0.46 + z * 0.33).sin()
        + smooth(29., 61., radius) * (5.8 + 17. * noise(p * 0.040));
    ground.lerp(
        outer,
        smooth(18.5, 36., radius) * smooth(0., 3., edge)
            + smooth(36., 41., radius) * (1. - smooth(0., 3., edge)),
    )
}
pub fn ground(q: Vec2) -> Vec3 {
    vec3(q.x, height(q.x, q.y), q.y)
}
pub fn normal(x: f32, z: f32) -> Vec3 {
    let e = 0.05;
    vec3(
        height(x - e, z) - height(x + e, z),
        2. * e,
        height(x, z - e) - height(x, z + e),
    )
    .normalize()
}
pub fn turf(x: f32, z: f32) -> f32 {
    let p = vec2(x, z);
    let far = z < river(x);
    let d = shore(x, z);
    let cut = if far {
        0.726 + 0.13 * (x * 1.91).sin()
    } else {
        0.85 + 0.65 * smooth(-5., 0.2, x) * smooth(11., 4., x)
    };
    let edge = d - cut + (noise(p * 1.58) - 0.5) * 0.65 + 0.16 * (noise(p * 5.) - 0.5);
    smooth(-0.24, 0.23, edge) * smooth(-0.12, 0.29, trail(x, z))
}
pub fn build(m: &mut Mesh) {
    fn ticks(nodes: &[(f32, usize)]) -> Vec<f32> {
        let mut values = vec![nodes[0].0];
        for pair in nodes.windows(2) {
            let (a, _) = pair[0];
            let (b, n) = pair[1];
            values.extend((1..=n).map(|i| a.lerp(b, i as f32 / n as f32)));
        }
        values
    }
    let mut xs = ticks(&[
        (-94., 0),
        (-25., 34),
        (-12., 42),
        (10., 228),
        (24., 42),
        (94., 34),
    ]);
    let mut zs = ticks(&[
        (-98., 0),
        (-28., 42),
        (-6., 81),
        (6., 142),
        (14., 27),
        (90., 46),
    ]);
    xs.retain(|x| *x < 3.28 || *x > 7.38);
    xs.extend((0..=164).map(|i| 3.28 + 0.025 * i as f32));
    xs.sort_by(f32::total_cmp);
    zs.retain(|z| *z < -11.46 || *z > -9.45);
    zs.extend((0..=87).map(|i| -11.46 + 0.023 * i as f32));
    zs.sort_by(f32::total_cmp);
    let row = |z: f32| {
        xs.iter()
            .map(|&x| {
                let q = vec2(x, z);
                let p = ground(q);
                let n = normal(x, z);
                let far = smooth(17., 42., (q - vec2(0., -8.5)).abs().max_element());
                let variation = 0.65 * noise(q * 0.51) + 0.35 * noise(q * 0.163 + 5.5);
                let grass = rgb(0x699044).lerp(rgb(0xc3ce65), smooth(0.13, 0.81, variation));
                let c = grass.lerp(rgb(0x769d74), far * 0.79);
                let t = turf(x, z) * smooth(0.33, 0.74, n.y);
                let bank = (p.y - level(x, z)).clamp(-0.75, 2.5);
                let path = smooth(0.14, -0.23, trail(x, z));
                V::new(p, n, q, c, Mat::Grass).data(vec4(t, bank, path, far))
            })
            .collect::<Vec<_>>()
    };
    let mut prev = row(zs[0]);
    for &z in &zs[1..] {
        let next = row(z);
        for i in 1..xs.len() {
            m.panel([prev[i - 1], next[i - 1], next[i], prev[i]]);
        }
        prev = next;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn water_follows_the_channel_and_the_well_is_level() {
        for k in -190..190 {
            let x = k as f32 * 0.1;
            let z = river(x);
            assert!(height(x, z) < level(x, z));
            assert!(level(x, z) >= level(x + 0.1, river(x + 0.1)) - 0.0001);
        }
        assert!((height(WELL.x, WELL.y) - 1.45).abs() < 0.001);
    }
}
