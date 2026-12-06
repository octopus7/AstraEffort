use super::*;

#[derive(Clone, Copy)]
struct Grass {
    root: Color,
    middle: Color,
    tip: Color,
}

fn grass_paint(p: Vec2, wet: bool) -> Grass {
    let warm =
        (0.51 + 0.24 * (p.x * 0.92 + p.y * 0.61).sin() + 0.22 * (p.y * 1.08 - p.x * 0.35).cos())
            .clamp(0., 1.);
    if wet {
        Grass {
            root: mix(rgb(0x466d37), rgb(0x60843e), warm),
            middle: mix(rgb(0x77a340), rgb(0x9aaf43), warm),
            tip: mix(rgb(0xacbf55), rgb(0xd1cb5d), warm),
        }
    } else {
        Grass {
            root: mix(rgb(0x597c3c), rgb(0x85933d), warm),
            middle: mix(rgb(0x8fad48), rgb(0xb1bf50), warm),
            tip: mix(rgb(0xbbd064), rgb(0xd9d36c), warm),
        }
    }
}

struct Blade {
    height: f32,
    bow: f32,
    width: f32,
    roll: f32,
}

fn ribbon(g: &mut Geometry, base: Vec3, dir: Vec3, blade: Blade, grass: Grass, k: f32) {
    let Blade {
        height: h,
        bow,
        width,
        roll,
    } = blade;
    let side = vec3(-dir.z, 0., dir.x);
    let reach = dir * bow + vec3(0.17, 0., 0.075) * h;
    let point1 = Vec3::Y * (0.59 * h) + reach * 0.050;
    let point2 = Vec3::Y * h * 1.02 + reach * 0.45;
    let point3 = Vec3::Y * (h * 1.15 - bow * 0.39) + reach;
    let curve = |t: f32| {
        let u = 1. - t;
        base + point1 * (3. * u * u * t) + point2 * (3. * u * t * t) + point3 * t.powi(3)
    };
    let ring = |t: f32, w: f32| {
        let p = curve(t);
        let tangent = (curve(t + 0.015) - p).normalize();
        let forward = side.cross(tangent).normalize();
        let twist = roll * (0.36 + 0.85 * t);
        let across = side * twist.cos() + forward * twist.sin();
        let ridge = forward * width * w * 0.36;
        let low = mix(grass.root, grass.middle, smooth(0., 0.54, t));
        let c = mix(low, grass.tip, smooth(0.34, 1., t) * 0.88);
        let sway = h * 0.35 * t * t;
        [
            vert(p - across * (width * w), tint(c, k * 0.94), sway),
            vert(p + ridge, tint(c, k * 1.055), sway),
            vert(p + across * (width * w), tint(c, k), sway),
        ]
    };
    let mut prev = ring(0., 0.49);
    for &(t, w) in &[(0.22, 0.98), (0.48, 0.91), (0.71, 0.61), (0.86, 0.31)] {
        if t > 0.8 && h < 0.29 {
            continue;
        }
        let next = ring(t, w);
        for i in 0..2 {
            g.tri([prev[i], next[i], next[i + 1]]);
            g.tri([prev[i], next[i + 1], prev[i + 1]]);
        }
        prev = next;
    }
    let tip = vert(base + point3, tint(grass.tip, k), h * 0.35);
    for i in 0..2 {
        g.tri([prev[i], tip, prev[i + 1]]);
    }
}

pub(super) fn tussock(g: &mut Geometry, p: Vec2, scale: f32, wet: bool, rng: &mut Rng) {
    let root = soil(p) - Vec3::Y * 0.040;
    let wind = 0.23 + 0.48 * (p.x * 0.53 - p.y * 0.63).sin();
    let grass = grass_paint(p, wet);
    let n = if wet { 13 } else { 8 };
    let turn = rng.range(-PI, PI);
    for i in 0..n {
        let a = turn + i as f32 * 2.40 + rng.range(-0.25, 0.25);
        let d = horizontal(a);
        let lean = (d + horizontal(wind) * rng.range(0.35, 0.92)).normalize_or_zero();
        let h = scale * rng.range(0.55, 1.16);
        let bow = h * rng.range(0.38, 1.05);
        let width = h * if wet {
            rng.range(0.104, 0.166)
        } else {
            rng.range(0.065, 0.12)
        };
        let base = root + d * scale * rng.range(0.012, 0.16);
        let k = 0.93 + 0.11 * rng.unit() + 0.035 * lean.dot(horizontal(2.66));
        ribbon(
            g,
            base,
            lean,
            Blade {
                height: h,
                bow,
                width,
                roll: rng.range(-0.45, 0.45),
            },
            grass,
            k,
        );
    }
}

// Dock and hazel spread on branching petioles. Each leaf hangs from its own
// node, giving shrubs open archways and a softer edge than the grass clumps.
fn shrub(g: &mut Geometry, p: Vec2, scale: f32, rng: &mut Rng) {
    if !open_ground(p, 0.13) {
        return;
    }
    let root = soil(p) - Vec3::Y * 0.035;
    let turn = rng.range(-PI, PI);
    let stem_color = rgb(0x70824c);
    let light = rgb(0x9fb651);
    for i in 0..10 {
        let angle = turn + i as f32 * 2.40;
        let dir = horizontal(angle);
        let side = horizontal(angle + PI * 0.5);
        let h = scale * rng.range(0.57, 1.06);
        let end = root + Vec3::Y * h + dir * scale * rng.range(0.37, 0.82);
        let elbow = root.lerp(end, 0.50) + Vec3::Y * scale * 0.07;
        stem(
            g,
            root,
            elbow,
            vec2(0.026, 0.015) * scale,
            stem_color,
            vec2(0., 0.018),
        );
        stem(
            g,
            elbow,
            end,
            vec2(0.014, 0.006) * scale,
            stem_color,
            vec2(0.018, 0.052),
        );
        for j in 0..5 {
            let f = 0.1 + j as f32 * 0.193;
            let petiole = elbow.lerp(end, f);
            let sign = if j % 2 == 0 { 1. } else { -1. };
            let growth = (dir + side * rng.range(0.65, 1.32) * sign).normalize();
            let length = scale * (0.60 - f * 0.19) * rng.range(0.87, 1.09);
            let tip = petiole + growth * length + Vec3::Y * length * rng.range(-0.42, 0.13);
            let col = mix(
                rgb(0x507d48),
                light,
                (0.25 + 0.32 * f + 0.28 * growth.dot(horizontal(2.4)) + rng.range(-0.12, 0.12))
                    .clamp(0., 1.),
            );
            leaf(
                g,
                petiole,
                tip,
                LeafShape {
                    arch: length * 0.21,
                    half_width: length * 0.213,
                    roll: rng.range(-0.56, 0.56),
                },
                col,
                vec2(0.04, 0.10),
            );
        }
    }
}

fn sedge_bed(g: &mut Geometry, center: Vec2, run: Vec2, depth: f32, size: f32, rng: &mut Rng) {
    let side = run.normalize().perp();
    let count = 6 + (run.length() * 4.) as usize;
    for i in 0..count {
        let u = ((i as f32 + rng.range(-0.30, 0.30)) * 2. / (count - 1) as f32 - 1.).clamp(-1., 1.);
        let full = (1. - u * u).sqrt();
        let curl = (0.7 + u * 2.3).sin() * 0.28;
        let p = center + run * u + side * depth * (curl + rng.range(-0.85, 0.85) * full);
        if open_ground(p, 0.12) && height(p.x, p.y) > 0.23 {
            let h = size * (0.53 + 0.48 * full) * rng.range(0.72, 1.14);
            tussock(g, p, h, true, rng);
        }
    }
}

// Dense shallow roots bind the turf at the cut. Slender blades bend over the
// vertical lip while taller hummocks stand back from the edge on flatter soil.
fn hanging_bank(g: &mut Geometry, rng: &mut Rng) {
    for (x, length) in [
        (-6.32, 0.77),
        (-3.57, 0.83),
        (-2.50, 0.53),
        (-0.82, 0.94),
        (0.80, 0.66),
        (2.52, 0.82),
        (4.07, 0.93),
        (5.31, 0.48),
        (7.14, 1.09),
        (8.82, 0.64),
    ] {
        let n = (length * 12.) as usize;
        for i in 0..n {
            let u = (i as f32 + rng.range(-0.31, 0.31)) / (n - 1) as f32 * 2. - 1.;
            let x = x + u * length;
            let edge = creek(x) - bank_width(x, false);
            let target = 0.79 + 0.075 * (x * 2.45).sin();
            let (mut lo, mut hi) = (0.32, 1.52);
            for _ in 0..8 {
                let m = (lo + hi) * 0.5;
                if height(x, edge - m) < target {
                    lo = m;
                } else {
                    hi = m;
                }
            }
            let p = vec2(x, edge - hi - rng.range(0.00, 0.11));
            if !open_ground(p, 0.10) {
                continue;
            }
            let tone = mix(rgb(0x709c43), rgb(0xaabd50), rng.unit() * 0.8);
            let base = soil(p) - Vec3::Y * 0.018;
            let scale = 0.73 + 0.31 * (1. - u.abs()).max(0.);
            for _ in 0..5 {
                let d = horizontal(rng.range(0.21, 2.34));
                let run = rng.range(0.20, 0.39) * scale;
                let mut end = base + d * run;
                end.y = (base.y - rng.range(0.06, 0.22)).max(height(end.x, end.z) + 0.016);
                leaf(
                    g,
                    base,
                    end,
                    LeafShape {
                        arch: rng.range(0.08, 0.18) * scale,
                        half_width: rng.range(0.034, 0.069) * scale,
                        roll: rng.range(-0.47, 0.47),
                    },
                    tint(tone, rng.range(0.94, 1.04)),
                    vec2(0., 0.084),
                );
            }
        }
    }
}

pub(super) fn build(g: &mut Geometry, rng: &mut Rng) {
    // Jittered meadow cells are thinned by coherent soil patches. Each parent
    // can send out a nearby smaller shoot, so open grass and dense mats coexist.
    for j in 0..42 {
        for i in 0..42 {
            let p = vec2(i as f32 + rng.unit(), j as f32 + rng.unit()) * (19.74 / 42.)
                - Vec2::splat(9.87);
            let cover = grass_cover(p.x, p.y);
            let drift = 0.51
                + 0.23 * (1.47 * p.x + p.y * 0.75).sin()
                + 0.24 * (1.82 * p.y - 0.46 * p.x).cos();
            if !open_ground(p, 0.035)
                || rng.unit() > cover * (0.23 + 0.74 * drift)
                || height(p.x, p.y) < 0.18
            {
                continue;
            }
            let h = rng.range(0.15, 0.36) * (0.80 + 0.34 * drift);
            tussock(g, p, h, false, rng);
            if rng.unit() < drift * 0.55 {
                let dir = horizontal(rng.range(-PI, PI));
                let q = p + vec2(dir.x, dir.z) * h * rng.range(0.47, 1.0);
                if open_ground(q, 0.025) {
                    tussock(g, q, h * 0.75, false, rng);
                }
            }
        }
    }
    for near in [false, true] {
        for i in 0..72 {
            let x = -9.62 + (i as f32 + rng.range(-0.28, 0.28)) * (19.24 / 71.);
            let sign = if near { 1. } else { -1. };
            let d = if near {
                rng.range(0.54, 1.30)
            } else {
                rng.range(0.56, 0.87)
            };
            let p = vec2(x, creek(x) + sign * (bank_width(x, near) + d));
            let drift = (x * 1.45 + sign * 0.92).sin() + 0.48 * (x * 0.78).cos();
            if drift < if near { -0.07 } else { -0.68 }
                || !open_ground(p, 0.09)
                || height(p.x, p.y) < 0.24
            {
                continue;
            }
            tussock(g, p, rng.range(0.33, 0.55), true, rng);
        }
    }
    for (x, z, rx, rz, depth, size) in [
        (-5.70, 2.47, 0.82, 0.28, 0.37, 0.48),
        (-3.32, 2.77, 0.62, 0.24, 0.26, 0.42),
        (-2.81, 4.12, 0.82, 0.36, 0.38, 0.48),
        (-1.08, 4.86, 0.65, 0.40, 0.31, 0.45),
        (0.27, 5.55, 0.65, 0.39, 0.34, 0.46),
        (-0.39, 6.15, 0.76, 0.30, 0.36, 0.59),
        (1.60, 5.70, 0.57, 0.32, 0.27, 0.43),
        (3.94, 7.20, 0.69, 0.16, 0.34, 0.48),
        (5.94, 7.77, 0.84, 0.11, 0.36, 0.51),
        (7.76, 6.82, 0.75, -0.14, 0.27, 0.44),
        (-7.03, -4.63, 0.85, -0.03, 0.26, 0.38),
        (-2.85, -5.30, 0.60, -0.34, 0.25, 0.32),
        (0.61, -4.83, 0.18, 0.64, 0.20, 0.36),
        (3.83, -2.77, 0.63, 0.04, 0.22, 0.33),
        (5.61, -1.04, 0.65, 0.17, 0.25, 0.39),
        (7.06, -0.43, 0.55, 0.20, 0.24, 0.37),
    ] {
        sedge_bed(g, vec2(x, z), vec2(rx, rz), depth, size, rng);
    }
    hanging_bank(g, rng);
    for (p, s) in [
        (HOUSE + vec2(-2.14, 0.64), 0.75),
        (HOUSE + vec2(-1.44, 1.75), 0.49),
        (HOUSE + vec2(1.88, 1.65), 0.46),
        (SHED + vec2(-1.48, 0.36), 0.55),
        (vec2(-7.43, -2.94), 0.48),
        (vec2(-5.61, -3.92), 0.36),
        (vec2(-4.99, 2.62), 0.47),
        (vec2(-2.02, 3.11), 0.32),
        (vec2(0.94, 5.73), 0.46),
        (vec2(4.82, 7.04), 0.52),
        (BANK_TREE + vec2(1.10, -0.62), 0.51),
        (vec2(8.14, -2.09), 0.58),
        (vec2(-8.82, 4.50), 0.61),
        (vec2(-8.75, -6.21), 0.50),
        (vec2(7.73, -7.25), 0.58),
        (vec2(1.00, -9.64), 0.52),
    ] {
        shrub(g, p, s, rng);
    }
}
