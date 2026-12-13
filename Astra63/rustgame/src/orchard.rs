//! The Red Apple. World units are metres. The lane runs from local +X to 0.
use crate::{mesh::*, street, terrain};
use glam::*;
use std::f32::consts::{PI, TAU};
const AZ: f32 = 0.2;
const FLOOR: f32 = 1.783;
pub const RAIL: f32 = FLOOR + 0.325;
const SIDE: f32 = 0.112;
const R: f32 = 0.0835;
pub fn level() -> f32 {
    street::pools()[1].y
}
pub fn local(p: Vec2) -> Vec2 {
    Mat2::from_angle(AZ) * (p - vec2(4.58, -10.36))
}
pub fn world(x: f32, y: f32, z: f32) -> Vec3 {
    vec3(4.58, 0., -10.36) + Quat::from_rotation_y(AZ) * vec3(x, y, z)
}
pub fn road(x: f32, z: f32) -> f32 {
    let p = world(x, 0., z);
    terrain::height(p.x, p.z)
}

// Five gentle lobes, pinched at the calyx, with a broad shoulder and a small hollow under the stalk.
fn skin(a: f32, b: f32) -> Vec3 {
    let (s, c) = a.sin_cos();
    let (h, w) = b.sin_cos();
    let lobe = (5. * a + 0.25 * h).sin();
    let radial = w * (1. + 0.093 * h + 0.023 * lobe * (0.37 + h * h));
    let y = 0.951 * h - 0.263 * (-11. * (1. - h)).exp()
        + 0.179 * (-16. * (1. + h)).exp()
        + 0.035 * lobe * h.powi(3) * w * 2.;
    vec3(s * radial, y, c * radial)
}
fn leaf(m: &mut Mesh, p: Vec3, dir: Vec3, w: f32, vein: bool) {
    let side = Vec3::Y.cross(dir).normalize();
    let up = dir.cross(side).normalize();
    let point = |t: f32, k: f32| {
        let swell = (PI * t).sin().max(0.).powf(0.79);
        let edge = k.abs();
        let q = p
            + dir * t
            + side * ((k * w + 0.01 * t) * swell)
            + Vec3::Y * (0.41 * w * swell - 0.24 * w * edge * swell + 0.34 * k * w * t);
        let n = (up + side * k * 0.52 - vec3(0., 0., 0.16) * t).normalize();
        let tint = rgb(0x54801a).lerp(rgb(0xbcda35), 0.22 + 0.49 * t + 0.15 * k);
        V::new(q, n, vec2(0.5 + 0.5 * k, t), tint, Mat::Leaf)
    };
    for i in 0..10 {
        let a = i as f32 * 0.1;
        let b = a + 0.1;
        for j in 0..4 {
            let k = -1. + j as f32 * 0.5;
            m.panel([
                point(a, k),
                point(b, k),
                point(b, k + 0.5),
                point(a, k + 0.5),
            ]);
        }
        if vein {
            m.cylinder(
                point(a, 0.).p,
                point(b, 0.).p,
                0.0013 * (1. - a),
                0.0012 * (1. - b),
                5,
                rgb(0xd5dc66),
                Mat::Leaf,
            );
        }
    }
}
fn fruit(m: &mut Mesh, p: Vec3, r: f32, q: Quat, hue: u32, detail: bool, has_leaf: bool) {
    let solid = rgb(hue);
    let sides = if detail { 64 } else { 26 };
    let vertex = |i: usize, j: usize| {
        let u = i as f32 / sides as f32;
        let t = j as f32 / (sides / 2) as f32;
        let a = u * TAU;
        let b = (t - 0.5) * PI;
        let here = skin(a, b);
        let da = skin(a + 0.001, b) - skin(a - 0.001, b);
        let db = skin(a, b + 0.001) - skin(a, b - 0.001);
        let n = if j == 0 {
            -Vec3::Y
        } else if j == sides / 2 {
            Vec3::Y
        } else {
            da.cross(db).normalize_or_zero()
        };
        let blush =
            (0.52 * here.z - 0.46 * here.x + 0.23 * here.y + 0.28 * (7. * a + 2. * b).cos())
                .max(0.);
        let shade = 0.76 + 0.25 * smooth(0.12, 0.57, t) - 0.25 * smooth(0.83, 0.99, t);
        let skin = solid.lerp(rgb(0xffb935), 0.27 * blush) * shade;
        V::new(p + q * (here * r), q * n, vec2(u, t), skin, Mat::Apple)
    };
    for i in 0..sides {
        for j in 0..sides / 2 {
            m.panel([
                vertex(i, j),
                vertex(i + 1, j),
                vertex(i + 1, j + 1),
                vertex(i, j + 1),
            ]);
        }
    }
    let at = |x, y, z| p + q * (vec3(x, y, z) * r);
    let a = at(0., 0.65, 0.);
    let b = at(-0.052, 0.96, 0.);
    let c = at(-0.186, 1.25, 0.02);
    m.cylinder(a, b, r * 0.073, r * 0.05, 9, rgb(0x62361d), Mat::Wood);
    m.cylinder(b, c, r * 0.05, r * 0.044, 9, rgb(0x765331), Mat::Wood);
    if has_leaf {
        leaf(m, b, q * vec3(-0.963, 0.368, -0.24) * r, r * 0.357, detail);
    }
}
pub fn hero(m: &mut Mesh, index: usize) {
    fruit(m, Vec3::ZERO, R, Quat::IDENTITY, 0xe31b20, true, true);
    for v in &mut m.vertices {
        v.motion = [index as f32, index as f32, 0., 0.];
    }
    m.finish_range(0);
}

// Harvest crate, seen from less than a metre in the insert.
pub fn crate_and_fruit(m: &mut Mesh) {
    let first = m.vertices.len();
    let plank = |m: &mut Mesh, x, y, z, l, h, d, color| {
        m.block(
            vec3(x, y, z),
            vec3(h, l, d),
            Quat::from_rotation_z(-PI * 0.5),
            rgb(color),
            Mat::Wood,
        );
    };
    let mut rng = Rng::new(5812);
    let pin = |m: &mut Mesh, q: Vec3, axis: Vec3| {
        m.cylinder(
            q,
            q + 0.004 * axis,
            0.0074,
            0.0065,
            8,
            rgb(0x4b3832),
            Mat::Metal,
        );
        m.cylinder(
            q + 0.004 * axis,
            q + 0.005 * axis,
            0.0065,
            0.0047,
            8,
            rgb(0x827566),
            Mat::Metal,
        );
    };
    for i in 0..6 {
        plank(
            m,
            0.,
            0.021,
            (i as f32 - 2.5) * 0.084,
            0.74,
            0.038,
            0.082,
            0x945226,
        );
    }
    for a in [-1., 1.] {
        for b in [-1., 1.] {
            m.block(
                vec3(a * 0.334, 0.157, b * 0.206),
                vec3(0.065, 0.322, 0.067),
                Quat::IDENTITY,
                rgb(0xaa5d2b),
                Mat::Wood,
            );
        }
        for i in 0..3 {
            let y = 0.055 + 0.101 * i as f32;
            let color = [0xae6132, 0xc27b3f, 0xd79251][i];
            plank(m, 0., y, a * 0.248, 0.78, 0.085, 0.026, color);
            m.block(
                vec3(a * 0.375, y, 0.),
                vec3(0.026, 0.085, 0.463),
                Quat::IDENTITY,
                rgb(color) * 0.971,
                Mat::Wood,
            );
            for s in [-1., 1.] {
                pin(m, vec3(0.333 * s, y, a * 0.2605), Vec3::Z * a);
                pin(m, vec3(a * 0.3875, y, 0.206 * s), Vec3::X * a);
            }
        }
        plank(m, 0., 0.308, a * 0.239, 0.784, 0.034, 0.058, 0xe0a465);
        m.block(
            vec3(a * 0.362, 0.308, 0.),
            vec3(0.056, 0.034, 0.425),
            Quat::IDENTITY,
            rgb(0xd19852),
            Mat::Wood,
        );
    }
    for i in 0..5 {
        for j in 0..3 {
            for k in 0..2 {
                let x = (i as f32 - 2.) * 0.132 + rng.range(-0.009, 0.009);
                let z = (j as f32 - 1.) * 0.138 + rng.range(-0.006, 0.006);
                let y = 0.121 + 0.132 * k as f32 + rng.range(-0.005, 0.005);
                let c = [0xd12916, 0xf65424, 0xc42322, 0x95b528, 0xff9d13]
                    [(rng.unit() * 4.91) as usize];
                let q = Quat::from_rotation_y(rng.unit() * TAU)
                    * Quat::from_rotation_z(rng.range(-0.72, 0.73));
                fruit(
                    m,
                    vec3(x, y, z),
                    rng.range(0.068, 0.075),
                    q,
                    c,
                    false,
                    i % 2 == 0 && k == 1,
                );
            }
        }
    }
    for (j, (x, z, y)) in [
        (-0.186, -0.089, 0.375),
        (-0.04, -0.09, 0.381),
        (0.112, -0.075, 0.378),
        (0.248, -0.079, 0.372),
        (-0.047, 0.071, 0.375),
        (0.096, 0.068, 0.361),
        (0.234, 0.076, 0.379),
        (0.038, -0.001, 0.474),
    ]
    .into_iter()
    .enumerate()
    {
        let hue = [
            0xec3924, 0xf4b91a, 0xc61e14, 0x95bd37, 0xdd3221, 0xf25b16, 0xef3823, 0xef9719,
        ][j];
        let q =
            Quat::from_rotation_y(rng.unit() * TAU) * Quat::from_rotation_z(rng.range(-0.6, 0.5));
        fruit(m, vec3(x, y, z), 0.072, q, hue, false, j % 3 != 1);
    }
    // Flax cushioning visible along the boards.
    for _ in 0..178 {
        let a = rng.range(-0.323, 0.329);
        let b = if rng.unit() < 0.5 { 1. } else { -1. };
        let ground = vec3(a, rng.range(0.231, 0.269), b * 0.185);
        let tip = ground
            + vec3(
                rng.range(-0.061, 0.061),
                rng.range(0.031, 0.101),
                b * rng.range(0.025, 0.072),
            );
        let tint = rgb(0xeaba62) * rng.range(0.75, 1.1);
        m.beam(ground, tip, 0.003, 0.006, tint, Mat::Rope);
    }
    // A small woven cloth spilling out over the upper rail.
    let cloth = |u: f32, v: f32| {
        let turn = (v * 0.608 * PI).min(PI * 0.5);
        let x = 0.134 + 0.199 * (u - 0.5) + 0.023 * v;
        let pleat = 0.009 * (17. * u + 1.3 * v).sin() + 0.005 * (38. * u - v).cos();
        let z = 0.124 + 0.169 * turn.sin() + pleat * v;
        let y = 0.343 + 0.018 * (PI * v).sin() + pleat * (1. - v) - 0.212 * smooth(0.54, 1., v)
            + 0.014 * u * v;
        let n = vec3(
            -0.52 * (17. * u + 1.3 * v).cos(),
            1. - smooth(0.42, 0.68, v),
            smooth(0.42, 0.68, v),
        )
        .normalize();
        V::new(vec3(x, y, z), n, vec2(u, v), rgb(0xffefc4), Mat::Gingham)
    };
    for i in 0..38 {
        for j in 0..40 {
            let x = i as f32 / 38.;
            let y = j as f32 / 40.;
            m.panel([
                cloth(x, y),
                cloth(x, y + 0.025),
                cloth(x + 1. / 38., y + 0.025),
                cloth(x + 1. / 38., y),
            ]);
        }
    }
    let origin = world(2.17, FLOOR, -0.127);
    for v in &mut m.vertices[first..] {
        let rot = Quat::from_rotation_y(AZ);
        v.p = (origin + rot * Vec3::from(v.p)).to_array();
        v.n = (rot * Vec3::from(v.n)).to_array();
    }
}

pub fn bell(t: f32, c: f32, w: f32) -> f32 {
    (-((t - c) / w).powi(2)).exp()
}
pub const EDGE: f32 = 6.9;
pub const FIRST: f32 = 7.9;
pub const SECOND: f32 = 8.87;
pub const THIRD: f32 = 9.28;
fn across(s: f32) -> f32 {
    SIDE - 0.06 * smooth(1.39, 0.11, s)
}
fn on_floor(s: f32, theta: f32) -> f32 {
    let profile = R * (0.881 + 0.118 * theta.sin().abs().powi(2) + 0.015 * (theta * 5.).sin());
    road(s, across(s)) + profile - 0.001
}
fn origin() -> f32 {
    1.815
}
pub fn along(t: f32) -> f32 {
    if t < 6.25 {
        origin() - 0.006 * bell(t, 5.369, 0.122) + 0.002 * bell(t, 5.581, 0.105)
    } else if t < EDGE {
        let k = (t - 6.25) / (EDGE - 6.25);
        origin() - 0.075 * (0.29 * k + 0.71 * k * k)
    } else if t < FIRST {
        1.74 - 0.196 * (t - EDGE)
    } else if t < SECOND {
        1.544 - 0.276 * (t - FIRST) / (SECOND - FIRST)
    } else if t < THIRD {
        1.268 - 0.12 * (t - SECOND) / (THIRD - SECOND)
    } else if t < 10.38 {
        1.148 - 0.304 * (t - THIRD)
    } else {
        let u = t - 10.38;
        let x = (u / 3.78).min(1.);
        0.8136 - 0.304 * 3.78 * (x - 0.5 * x * x) - 0.008 * bell(t, 14.23, 0.28)
    }
}
fn spin(t: f32, s: f32) -> f32 {
    let r = if t < 6.25 {
        0.113 * bell(t, 5.372, 0.13) - 0.047 * bell(t, 5.55, 0.14)
    } else if t < EDGE {
        (origin() - s) * 10.4
    } else if t < FIRST {
        0.78 + 1.736 * (t - EDGE)
    } else {
        2.516 + (1.544 - s) * 12.34
    };
    r + 0.119 * bell(t, 14.15, 0.93) * (12.9 * (t - 14.02)).sin()
}
pub fn center(t: f32) -> Vec3 {
    let s = along(t);
    let roll = spin(t, s);
    let deck = RAIL + 0.0715;
    let arc = |a: f32, b: f32, ya: f32, yb: f32, amplitude: f32| {
        let x = (t - a) / (b - a);
        ya.lerp(yb, x) + 4. * amplitude * x * (1. - x)
    };
    let at = |f| {
        let x = along(f);
        on_floor(x, spin(f, x))
    };
    let y = if t < EDGE {
        deck + 0.002 * bell(t, 5.37, 0.14) - 0.009 * smooth(6.674, 6.949, t)
    } else if t < FIRST {
        arc(EDGE, FIRST, deck - 0.008, at(FIRST), 0.077)
    } else if t < SECOND {
        arc(FIRST, SECOND, at(FIRST), at(SECOND), 0.093)
    } else if t < THIRD {
        arc(SECOND, THIRD, at(SECOND), at(THIRD), 0.015)
    } else {
        on_floor(s, roll)
    };
    world(s, y, across(s))
}
pub fn transform(t: f32) -> Mat4 {
    let s = along(t);
    let theta = spin(t, s);
    let swivel = Quat::from_rotation_y(AZ)
        * Quat::from_rotation_z(theta + 0.034)
        * Quat::from_rotation_x(0.095 + 0.144 * (theta * 0.55).sin())
        * Quat::from_rotation_y(0.021 * theta);
    Mat4::from_rotation_translation(swivel, center(t))
}
pub fn wet_time() -> f32 {
    static HIT: std::sync::OnceLock<f32> = std::sync::OnceLock::new();
    *HIT.get_or_init(|| {
        for k in 0..2401 {
            let t = 9.28 + k as f32 * 0.001;
            let s = along(t);
            if road(s, across(s)) < level() {
                return t;
            }
        }
        10.1
    })
}
pub fn impacts(t: f32) -> [Vec4; street::IMPACTS] {
    let mut steps = [Vec4::ZERO; street::IMPACTS];
    let start = wet_time();
    for (i, delay) in [0., 0.31, 0.69, 1.16, 1.72, 2.46, 3.59]
        .into_iter()
        .enumerate()
    {
        let f = start + delay;
        let age = (t - f) * 0.44;
        let p = center(f);
        if (0.0..1.95).contains(&age) {
            steps[i] = vec4(p.x, level(), p.z, 1. + age);
        }
    }
    for (i, hit) in [FIRST, SECOND].into_iter().enumerate() {
        let age = (t - hit) * 0.63;
        if (0.0..1.).contains(&age) {
            let s = along(hit);
            let p = world(s, road(s, across(s)) + 0.003, across(s));
            steps[7 + i] = p.extend(-1. - age);
        }
    }
    steps[10] = center(t).extend(0.);
    steps[11].y = if (2.5..17.5).contains(&t) {
        level()
    } else {
        0.
    };
    steps
}
