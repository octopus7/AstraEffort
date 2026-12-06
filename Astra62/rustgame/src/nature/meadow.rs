use super::*;

#[derive(Clone, Copy)]
struct Grass {
    root: Color,
    middle: Color,
    tip: Color,
}

fn grass_paint(p: Vec2, wet: bool) -> Grass {
    let warmth =
        0.62 * mottling(p * 0.47 + vec2(2.6, -1.4)) + 0.38 * mottling(p * 0.98 - vec2(1.1, 3.5));
    let warm = smooth(0.32, 0.72, warmth);
    if wet {
        Grass {
            root: mix(rgb(0x376c4b), rgb(0x63813b), warm),
            middle: mix(rgb(0x5e984b), rgb(0xa1b642), warm),
            tip: mix(rgb(0x99bd5c), rgb(0xd7cf55), warm),
        }
    } else {
        Grass {
            root: mix(rgb(0x557c47), rgb(0x808a3c), warm),
            middle: mix(rgb(0x7caa55), rgb(0xb4b94e), warm),
            tip: mix(rgb(0xadcb6b), rgb(0xd7cf6a), warm),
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
    if !open_ground(vec2(base.x + point3.x, base.z + point3.z), 0.012) {
        return;
    }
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
    let wind = 0.23 + 0.48 * (p.x * 0.53 - p.y * 0.63).sin();
    let grass = grass_paint(p, wet);
    let n = if wet { 13 } else { 8 };
    let turn = rng.range(-PI, PI);
    let posture = 0.69 + 0.56 * mottling(p * 0.83 + 4.2);
    for i in 0..n {
        let a = turn + i as f32 * 2.40 + rng.range(-0.25, 0.25);
        let d = horizontal(a);
        let lean = (d + horizontal(wind) * rng.range(0.60, 1.38)).normalize_or_zero();
        let h = scale * rng.range(0.55, 1.16) * posture;
        let bow = (scale * rng.range(0.25, 0.98) / posture).min(h * 1.87);
        let width = h * if wet {
            rng.range(0.104, 0.166)
        } else {
            rng.range(0.065, 0.12)
        };
        let foot = p + vec2(d.x, d.z) * scale * rng.range(0.012, 0.16);
        let base = soil(foot) - Vec3::Y * (0.025 + width * 0.44);
        let sheltered = (0.50 - 0.50 * d.dot(horizontal(2.61))).powi(2);
        let blade_tones = Grass {
            root: grass.root,
            middle: mix(grass.middle, grass.root, 0.40 * sheltered),
            tip: mix(grass.tip, grass.middle, 0.50 * sheltered),
        };
        let k = 0.95 + 0.085 * rng.unit();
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
            blade_tones,
            k,
        );
    }
}

// Dock and hazel spread on branching petioles. Each leaf hangs from its own
// node, giving shrubs open archways and a softer edge than the grass clumps.
fn shrub(g: &mut Geometry, p: Vec2, scale: f32, rng: &mut Rng) {
    if !open_ground(p, 0.13) || height(p.x, p.y) < 0.24 || grass_cover(p.x, p.y) < 0.16 {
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
        if !open_ground(vec2(end.x, end.z), 0.03) {
            continue;
        }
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
            if !open_ground(vec2(tip.x, tip.z), 0.02) {
                continue;
            }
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

fn fern(g: &mut Geometry, p: Vec2, span: f32, rng: &mut Rng) {
    if !open_ground(p, 0.17) || grass_cover(p.x, p.y) < 0.32 {
        return;
    }
    let root = soil(p) - Vec3::Y * 0.021;
    let angle = rng.range(-PI, PI);
    let shaded = rgb(0x40784c);
    let lime = rgb(0x94b366);
    for i in 0..7 {
        let a = angle + i as f32 * 2.40 + rng.range(-0.25, 0.25);
        let d = horizontal(a);
        let cross = horizontal(a + PI * 0.5);
        let l = span * rng.range(0.70, 1.12);
        let h = span * rng.range(0.44, 0.73);
        let arc = |t: f32| {
            root + d * l * (0.38 * t + 0.62 * t * t) + Vec3::Y * h * (2.25 * t - 1.50 * t * t)
        };
        let sun = 0.39 + 0.25 * d.dot(horizontal(2.64));
        let mut previous = root;
        for j in 1..=6 {
            let t = j as f32 / 6.;
            let node = arc(t);
            let penult = (j - 1) as f32 / 6.;
            stem(
                g,
                previous,
                node,
                vec2(0.009 - 0.004 * penult, 0.009 - 0.004 * t) * span,
                mix(shaded, lime, 0.64),
                vec2(0.09 * penult, 0.09 * t),
            );
            previous = node;
            for sign in [-1., 1.] {
                let loc = (t - 0.095 + 0.024 * sign).max(0.);
                let palm = arc(loc);
                let finger = (cross * sign + d * (0.27 + 0.63 * loc)).normalize();
                let len = l * (0.081 + 0.23 * (PI * loc).sin()) * (1. - 0.57 * loc);
                let end = palm + (finger - Vec3::Y * 0.37) * len;
                leaf(
                    g,
                    palm,
                    end,
                    LeafShape {
                        arch: len * 0.15,
                        half_width: len * 0.173,
                        roll: sign * rng.range(0.12, 0.52),
                    },
                    mix(
                        shaded,
                        lime,
                        (sun + 0.23 * loc + rng.range(-0.08, 0.08)).clamp(0., 1.),
                    ),
                    vec2(0.09 * loc, 0.10 * loc + 0.015),
                );
            }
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
        if open_ground(p, 0.12) && grass_cover(p.x, p.y) > 0.32 && height(p.x, p.y) > 0.23 {
            let h = size * (0.53 + 0.48 * full) * rng.range(0.72, 1.14);
            tussock(g, p, h, true, rng);
        }
    }
}

// Creeping fescue grows from spaced nodes along a rhizome. It fills the gaps
// between the large sedges with low parallel sweeps. Its narrow leaves need
// two curved spans and a pointed tip at this scale.
fn fine_blade(g: &mut Geometry, root: Vec3, dir: Vec3, h: f32, tones: Grass, rng: &mut Rng) {
    let across = vec3(-dir.z, rng.range(-0.29, 0.29), dir.x).normalize();
    let reach = dir * rng.range(0.69, 1.29) * h;
    let width = h * rng.range(0.057, 0.094);
    let knee = root + Vec3::Y * h * 0.53 + reach * 0.22;
    let arch = root + Vec3::Y * h * 0.79 + reach * 0.62;
    let tip = vert(root + Vec3::Y * h * 0.73 + reach, tones.tip, h * 0.31);
    let ring = |p, w, color, sway| {
        let c: Color = color;
        [
            vert(p - across * w, tint(c, 0.96), sway),
            vert(p + across * w, c, sway),
        ]
    };
    let a = ring(root, width * 0.40, tones.root, 0.);
    let b = ring(knee, width, tones.middle, h * 0.064);
    let c = ring(
        arch,
        width * 0.52,
        mix(tones.middle, tones.tip, 0.62),
        h * 0.18,
    );
    g.tri([a[0], a[1], b[1]]);
    g.tri([a[0], b[1], b[0]]);
    g.tri([b[0], b[1], c[1]]);
    g.tri([b[0], c[1], c[0]]);
    g.tri([c[0], c[1], tip]);
}

// Sword leaves are two-ranked. Each leaf opens in the plane of a flat fan,
// with the longest blades inside and shorter arcing blades on the outside.
fn iris_fan(g: &mut Geometry, p: Vec2, angle: f32, size: f32, sweep: f32, rng: &mut Rng) {
    if !open_ground(p, 0.11) || grass_cover(p.x, p.y) < 0.34 {
        return;
    }
    let fan = horizontal(angle);
    let front = horizontal(angle + PI * 0.5);
    let sun = grass_paint(p, true);
    for i in 0..9 {
        let hand = (i as f32 - 4.) / 4.;
        let flank = hand.abs();
        let row = if i % 2 == 0 { 1. } else { -1. };
        let h = size * (1.05 - 0.46 * flank) * rng.range(0.89, 1.08);
        let span = size * (hand * 0.74 + 0.22 + 0.40 * sweep + rng.range(-0.08, 0.08));
        let push = size * (rng.range(-0.09, 0.15) + row * 0.11);
        let foot_at = p
            + vec2(fan.x, fan.z) * hand * size * 0.105
            + vec2(front.x, front.z) * row * size * 0.027;
        let root = soil(foot_at) - Vec3::Y * 0.048;
        let p1 = root + Vec3::Y * h * 0.50 + fan * span * (0.035 + 0.11 * sweep);
        let p2 = root
            + Vec3::Y * h * (1.08 + flank * 0.095 - 0.070 * sweep)
            + fan * span * 0.54
            + front * push * 0.58;
        let end =
            root + Vec3::Y * h * (1.13 - (0.45 - 0.13 * sweep) * flank) + fan * span + front * push;
        let curve = |t: f32| {
            let u = 1. - t;
            root * u.powi(3) + p1 * (3. * u * u * t) + p2 * (3. * u * t * t) + end * t.powi(3)
        };
        let width = size * rng.range(0.058, 0.089) * (1. - 0.18 * flank);
        let light = 0.30 + 0.54 * rng.unit() + 0.16 * (1. - flank);
        let gold = mix(sun.middle, rgb(0xc7cc53), light);
        let cool = mix(rgb(0x528842), sun.middle, 0.46 + 0.21 * row);
        let mut prev = [vert(root, sun.root, 0.); 3];
        let sections: &[(f32, f32)] = if size > 0.62 {
            &[
                (0., 0.39),
                (0.12, 0.75),
                (0.25, 0.96),
                (0.39, 1.),
                (0.51, 0.96),
                (0.63, 0.82),
                (0.74, 0.64),
                (0.83, 0.44),
                (0.90, 0.26),
                (0.96, 0.12),
            ]
        } else {
            &[
                (0., 0.39),
                (0.17, 0.86),
                (0.39, 1.),
                (0.61, 0.89),
                (0.79, 0.57),
                (0.91, 0.28),
            ]
        };
        for &(t, w) in sections {
            let axis = (curve(t + 0.009) - curve(t)).normalize();
            let side = front.cross(axis).normalize();
            let twist = row * (0.07 + 0.28 * t * t);
            let across = side * twist.cos() + front * twist.sin();
            let center = curve(t);
            let sway = h * 0.32 * t * t;
            let dark = mix(sun.root, cool, smooth(0., 0.73, t));
            let face = mix(sun.root, gold, smooth(0., 0.79, t));
            let verts = [
                vert(center - across * (width * w), dark, sway),
                vert(center + front * (width * w * 0.31), tint(face, 1.06), sway),
                vert(center + across * (width * w), face, sway),
            ];
            if t > 0. {
                for k in 0..2 {
                    g.tri([prev[k], verts[k], verts[k + 1]]);
                    g.tri([prev[k], verts[k + 1], prev[k + 1]]);
                }
            }
            prev = verts;
        }
        let tip = vert(end, mix(gold, sun.tip, 0.60), h * 0.32);
        g.tri([prev[0], tip, prev[1]]);
        g.tri([prev[1], tip, prev[2]]);
    }
}

fn trailing_blade(g: &mut Geometry, root: Vec3, end: Vec3, shape: LeafShape, c: Color) {
    let axis = end - root;
    let side = vec3(-axis.z, 0., axis.x).normalize_or_zero();
    let across = side * shape.roll.cos() + Vec3::Y * shape.roll.sin();
    let reach = vec3(axis.x, 0., axis.z);
    let first = root + reach * 0.19 + Vec3::Y * shape.arch;
    let second = root + reach * 0.68 + Vec3::Y * shape.arch * 0.69;
    let mut last = [vert(root, c, 0.); 3];
    for &(t, w) in &[
        (0., 0.63),
        (0.25, 1.),
        (0.52, 0.86),
        (0.77, 0.54),
        (0.91, 0.24),
    ] {
        let u: f32 = 1. - t;
        let mid = root * u.powi(3)
            + first * (3. * u * u * t)
            + second * (3. * u * t * t)
            + end * t * t * t;
        let h = shape.half_width * w;
        let sway = 0.096 * t * t;
        let shade = tint(c, 0.83 + 0.19 * t);
        let next = [
            vert(mid - across * h, shade, sway),
            vert(mid + Vec3::Y * h * 0.46, tint(c, 1.045), sway),
            vert(mid + across * h, c, sway),
        ];
        if t > 0. {
            for k in 0..2 {
                g.tri([last[k], next[k], next[k + 1]]);
                g.tri([last[k], next[k + 1], last[k + 1]]);
            }
        }
        last = next;
    }
    let tip = vert(end, tint(c, 1.015), 0.10);
    g.tri([last[0], tip, last[1]]);
    g.tri([last[1], tip, last[2]]);
}

// Three narrow seed spikes hang from one arched sedge culm. They show above
// the sword leaves along the gravel bar and bend with the finer grass blades.
fn sedge_culm(g: &mut Geometry, root: Vec3, heading: f32, h: f32, rng: &mut Rng) {
    let dir = horizontal(heading);
    let side = horizontal(heading + PI * 0.5);
    let shoulder = root + (Vec3::Y * 0.63 + dir * 0.09) * h;
    let bow = root + (Vec3::Y * 0.93 + dir * 0.29) * h;
    let tip = root + (Vec3::Y * 0.98 + dir * 0.53) * h;
    let greens = grass_paint(vec2(root.x, root.z), true);
    let culm = mix(greens.middle, rgb(0xc5ba68), 0.45);
    let ripple = h * 0.26;
    for (a, b, r, w) in [
        (root, shoulder, vec2(0.0074, 0.0065), vec2(0., 0.27)),
        (shoulder, bow, vec2(0.0065, 0.0045), vec2(0.27, 0.77)),
        (bow, tip, vec2(0.0045, 0.0028), vec2(0.77, 1.)),
    ] {
        stem(g, a, b, r, culm, w * ripple);
    }
    let chaff = mix(greens.middle, rgb(0xc5a566), rng.range(0.40, 0.72));
    for j in 0..3 {
        let loc = 0.04 + j as f32 * 0.46;
        let start = bow.lerp(tip, loc);
        let sign = if j == 1 { -1. } else { 1. };
        let lateral = dir * (0.42 + 0.39 * loc) + side * sign * (0.51 - 0.27 * loc);
        let throat = start + (lateral - Vec3::Y * 0.21) * h * 0.10;
        let end = throat + (lateral * 0.32 - Vec3::Y) * h * (0.15 - 0.05 * loc);
        let middle = throat.lerp(end, 0.39);
        let w = ripple * (0.77 + 0.23 * loc);
        stem(
            g,
            start,
            throat,
            vec2(0.0037, 0.0027),
            culm,
            vec2(w, w + 0.003),
        );
        stem(
            g,
            throat,
            middle,
            vec2(0.0027, 0.012) * h,
            chaff,
            vec2(w + 0.003, w + 0.007),
        );
        stem(
            g,
            middle,
            end,
            vec2(0.012, 0.0014) * h,
            tint(chaff, 0.95),
            vec2(w + 0.007, w + 0.011),
        );
    }
}

fn bar_plants(g: &mut Geometry) {
    let mut rng = Rng::new(470_231);
    for (p, angle, size, sweep) in [
        (BAR_IRIS + vec2(-0.14, 0.07), -0.06, 0.92, 0.76),
        (BAR_IRIS + vec2(0.050, 0.031), 0.49, 0.72, 0.68),
        (BAR_IRIS + vec2(-0.012, -0.068), -0.44, 0.54, 0.38),
        (BAR_DAISY + vec2(-0.127, -0.10), 0.26, 0.38, 0.42),
        (BAR_SEDGE + vec2(-0.17, 0.04), 0.68, 0.45, 0.19),
    ] {
        if rooted_bar(p) {
            iris_fan(g, p, angle, size, sweep, &mut rng);
        }
    }
    for (p, size, culms) in [
        (BAR_IRIS + vec2(0.21, -0.015), 0.34, 3),
        (BAR_DAISY + vec2(0.079, -0.018), 0.29, 1),
        (BAR_SEDGE + vec2(0.092, 0.043), 0.39, 4),
        (BAR_SEDGE + vec2(-0.087, -0.10), 0.27, 2),
        (BAR_GRASS + vec2(0.035, -0.015), 0.26, 2),
        (vec2(-2.14, 2.96), 0.25, 3),
    ] {
        if !rooted_bar(p) {
            continue;
        }
        tussock(g, p, size, false, &mut rng);
        let turn = rng.range(-PI, PI);
        for j in 0..culms {
            let dir = turn + j as f32 * 2.40;
            let foot = soil(p + vec2(dir.cos(), dir.sin()) * size * 0.11) - Vec3::Y * 0.017;
            sedge_culm(g, foot, dir, size * rng.range(1.34, 1.94), &mut rng);
        }
    }
    for (p, extent, count) in [
        (BAR_IRIS, vec2(0.48, 0.30), 32),
        (BAR_DAISY, vec2(0.25, 0.16), 13),
        (BAR_SEDGE, vec2(0.37, 0.25), 21),
        (BAR_GRASS, vec2(0.21, 0.13), 9),
    ] {
        let paint = grass_paint(p, true);
        for i in 0..count {
            let a = i as f32 * 2.40 + rng.range(-0.28, 0.28);
            let node = p + vec2(a.cos(), a.sin()) * extent * rng.unit().sqrt();
            if !rooted_bar(node) {
                continue;
            }
            let radius = (node - p).length();
            let h = rng.range(0.10, 0.20) * (1.08 - radius * 0.65);
            let colors = Grass {
                root: mix(paint.root, rgb(0x596647), 0.22),
                middle: mix(paint.root, paint.middle, rng.range(0.42, 0.86)),
                tip: mix(paint.middle, paint.tip, 0.51),
            };
            let ground = soil(node) - Vec3::Y * 0.013;
            for j in 0..4 {
                let axis = horizontal(a + j as f32 * 1.61 + rng.range(-0.26, 0.26));
                fine_blade(g, ground, axis, h * rng.range(0.69, 1.24), colors, &mut rng);
            }
        }
    }
}

fn low_meadow(g: &mut Geometry, rng: &mut Rng) {
    for iz in 0..39 {
        for ix in 0..39 {
            let cell = vec2(ix as f32 + rng.unit(), iz as f32 + rng.unit()) * (19.6 / 39.) - 9.8;
            let cover = grass_cover(cell.x, cell.y);
            if cover < 0.55 || !open_ground(cell, 0.065) {
                continue;
            }
            let pock = mottling(cell * 0.76 + vec2(7.1, -1.4));
            let creekward = cell.y > creek(cell.x) && shore_distance(cell.x, cell.y) < 7.1;
            let occupancy = if creekward { 0.52 } else { 0.20 } + 0.39 * smooth(0.31, 0.70, pock);
            if rng.unit() > occupancy {
                continue;
            }
            let heading = 0.20 + 1.13 * (mottling(cell * 0.45) - 0.5);
            let aim = horizontal(heading);
            let run = vec2(aim.x, aim.z);
            let side = run.perp();
            let tones = grass_paint(cell, creekward && pock < 0.48);
            let m = if creekward { 17 } else { 11 };
            let size = rng.range(0.12, 0.23) * (0.89 + 0.38 * pock);
            for _ in 0..m {
                let u = rng.range(-1., 1.);
                let q = cell + run * u * 0.37 + side * rng.range(-0.21, 0.21) * (1. - u * u).sqrt();
                if !open_ground(q, 0.035) || grass_cover(q.x, q.y) < 0.49 {
                    continue;
                }
                let d = horizontal(heading + rng.range(-1.45, 1.36));
                let h = size * rng.range(0.64, 1.20);
                let soft = Grass {
                    root: mix(tones.root, tones.middle, 0.38),
                    ..tones
                };
                fine_blade(g, soil(q) - Vec3::Y * 0.024, d, h, soft, rng);
            }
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
            let target = 0.765 + 0.087 * (x * 2.45).sin() + 0.07 * mottling(vec2(3. * x, 4.1));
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
            let grass = grass_paint(p, true);
            let tone = mix(grass.root, grass.middle, rng.range(0.62, 1.));
            let base = soil(p) - Vec3::Y * 0.018;
            let scale = 0.73 + 0.31 * (1. - u.abs()).max(0.);
            let leaves = 5 + (rng.unit() * 4.) as usize;
            for j in 0..leaves {
                let d = horizontal(rng.range(0.10, 2.52));
                if j == 0 {
                    fine_blade(g, base, -d, rng.range(0.16, 0.30) * scale, grass, rng);
                    continue;
                }
                let run = rng.range(0.19, 0.45) * scale;
                let mut end = base + d * run;
                end.y = (base.y - rng.range(0.10, 0.39)).max(height(end.x, end.z) + 0.018);
                trailing_blade(
                    g,
                    base,
                    end,
                    LeafShape {
                        arch: rng.range(0.055, 0.145) * scale,
                        half_width: rng.range(0.016, 0.039) * scale,
                        roll: rng.range(-0.47, 0.47),
                    },
                    tint(tone, rng.range(0.94, 1.04)),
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
                || (near && grass_cover(p.x, p.y) < 0.32)
            {
                continue;
            }
            tussock(g, p, rng.range(0.33, 0.55), true, rng);
        }
    }
    for (x, z, rx, rz, depth, size) in [
        (-5.70, 2.47, 0.82, 0.28, 0.37, 0.48),
        (-3.45, 3.10, 0.30, 0.13, 0.15, 0.30),
        (-2.77, 4.06, 0.44, 0.20, 0.19, 0.34),
        (-1.08, 4.86, 0.65, 0.40, 0.31, 0.45),
        (0.27, 5.55, 0.65, 0.39, 0.34, 0.46),
        (-0.39, 6.15, 0.76, 0.30, 0.36, 0.59),
        (1.60, 5.70, 0.57, 0.32, 0.27, 0.43),
        (3.94, 7.20, 0.69, 0.16, 0.34, 0.48),
        (5.94, 7.77, 0.84, 0.11, 0.36, 0.51),
        (7.76, 6.82, 0.75, -0.14, 0.27, 0.44),
        (1.17, 7.38, 0.40, -0.18, 0.20, 0.32),
        (2.83, 6.98, 0.86, -0.14, 0.27, 0.41),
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
    low_meadow(g, &mut Rng::new(604_027));
    for (x, z, a, s) in [
        (-0.61, 7.96, 0.17, 1.09),
        (-0.99, 7.62, 0.49, 0.79),
        (-0.19, 7.99, -0.26, 0.79),
        (-0.96, 7.98, -0.63, 0.68),
        (0.26, 8.06, 0.51, 0.67),
        (-0.01, 8.43, -0.08, 1.31),
        (-2.84, 4.65, -0.21, 0.44),
        (-3.15, 4.74, 0.61, 0.31),
        (3.92, 7.47, 0.22, 0.61),
        (4.19, 7.38, 0.73, 0.43),
    ] {
        iris_fan(g, vec2(x, z), a, s, 0., rng);
    }
    // Isolated early colonists anchor on the dry upper part of the point bar.
    // The surrounding gravel stays visible between their widely spaced roots.
    let mut pioneers = Rng::new(348_532);
    for (x, z, size) in [
        (-1.40, 2.69, 0.26),
        (-0.70, 3.41, 0.31),
        (0.24, 4.74, 0.37),
        (1.14, 6.11, 0.24),
        (1.86, 6.56, 0.36),
        (4.19, 6.18, 0.23),
        (5.96, 6.41, 0.27),
    ] {
        let foot = vec2(x, z);
        if !open_ground(foot, 0.08)
            || height(x, z) < 0.14
            || shore_distance(x, z) < 0.78
            || grass_cover(x, z) > 0.38
        {
            continue;
        }
        for j in 0..13 {
            let angle = j as f32 * 2.40 + pioneers.range(-0.28, 0.28);
            let axis = horizontal(angle);
            let step = vec2(axis.x, axis.z) * size * pioneers.range(0.0, 0.12);
            let h = size * pioneers.range(0.58, 1.16);
            ribbon(
                g,
                soil(foot + step) - Vec3::Y * 0.014,
                axis,
                Blade {
                    height: h,
                    bow: size * pioneers.range(0.35, 0.97),
                    width: h * pioneers.range(0.065, 0.108),
                    roll: pioneers.range(-0.48, 0.52),
                },
                Grass {
                    root: rgb(0x69824a),
                    middle: rgb(0x9bb04c),
                    tip: rgb(0xcccc62),
                },
                pioneers.range(0.86, 1.05),
            );
        }
    }
    for x in [
        -5.60, -3.63, -2.17, -1.81, -0.97, 0.24, 1.34, 2.21, 3.44, 3.79, 5.05, 6.79, 7.28, 8.52,
    ] {
        let Some(edge) = grass_margin(x, true, 0.19) else {
            continue;
        };
        if !open_ground(edge, 0.06) || grass_cover(edge.x, edge.y) > 0.72 {
            continue;
        }
        let tones = grass_paint(edge, false);
        for _ in 0..8 {
            let foot = edge + vec2(rng.range(-0.09, 0.09), rng.range(-0.06, 0.08));
            let aim = horizontal(rng.range(-1.72, 2.08));
            fine_blade(
                g,
                soil(foot) - Vec3::Y * 0.019,
                aim,
                rng.range(0.115, 0.225),
                tones,
                rng,
            );
        }
    }
    for (x, z, spread) in [
        (-5.39, 2.61, 0.49),
        (-7.48, -4.71, 0.62),
        (4.69, -3.16, 0.46),
        (6.82, -1.41, 0.67),
        (7.52, 0.10, 0.54),
        (-8.65, 4.39, 0.56),
    ] {
        fern(g, vec2(x, z), spread, rng);
    }
    for (p, s) in [
        (by_house(vec2(-2.14, 0.64)), 0.75),
        (by_house(vec2(-2.08, 1.79)), 0.47),
        (by_house(vec2(1.88, 1.65)), 0.46),
        (SHED + vec2(-1.48, 0.36), 0.55),
        (vec2(-7.43, -4.66), 0.48),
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
    bar_plants(g);
}
