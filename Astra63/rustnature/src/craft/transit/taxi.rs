//! A two-tone street cab. Both front doors swing clear of the dash and
//! carry their own glazing, checker band, mirrors and trim.
use super::*;
const LEMON: Finish = Finish(0xffad0a, Mat::Enamel);
const HONEY: Finish = Finish(0xe77d0b, Mat::Enamel);
const NAVY: Finish = Finish(0x142532, Mat::Enamel);
const HIDE: Finish = Finish(0x734735, Mat::Leather);
const BASE: f32 = 0.927;
const FRONT: f32 = 0.693;
const POST: f32 = -0.218;
const BACK: f32 = -1.269;

fn glass_panel(b: &mut Bench, points: [Vec3; 4]) {
    let n = (points[1] - points[0])
        .cross(points[3] - points[0])
        .normalize();
    let uv = [Vec2::ZERO, Vec2::Y, Vec2::ONE, Vec2::X];
    b.glass(0.398, |b| {
        b.m.panel(std::array::from_fn(|i| WINDOW.vertex(points[i], n, uv[i])));
    });
    for j in 0..4 {
        let p = points[j];
        let q = points[(j + 1) % 4];
        b.rod(p, q, 0.029, NAVY, 8);
        b.rod(p + n * 0.023, q + n * 0.023, 0.014, STEEL, 7);
    }
}

fn band(b: &mut Bench, p: Vec3, n: Vec3, len: f32, count: i32) {
    let w = len / count as f32;
    let h = 0.123;
    b.block(p, vec3(0.017, h + 0.023, len), 0.007, NAVY);
    for j in 0..count {
        let k = if j % 2 == 0 { 1. } else { -1. };
        let mid = p + Z * (w * (j as f32 + 0.5) - len * 0.5) + n * 0.011 + Y * (h * 0.248 * k);
        b.m.quad(
            mid - Y * 0.031 - Z * w * 0.5,
            mid - Y * 0.031 + Z * w * 0.5,
            mid + Y * 0.031 + Z * w * 0.5,
            mid + Y * 0.031 - Z * w * 0.5,
            PALE.color(),
            PALE.1,
        );
    }
}

fn front_door(b: &mut Bench, s: f32) {
    let n = X * s;
    let c = vec3(s * 0.829, 0.648, (FRONT + POST) * 0.5);
    let len = FRONT - POST - 0.028;
    b.block(c, vec3(0.117, 0.617, len), 0.048, LEMON);
    b.block(c - n * 0.051, vec3(0.043, 0.507, len - 0.088), 0.019, HIDE);
    b.block(
        c - n * 0.088 + Y * 0.038,
        vec3(0.084, 0.068, 0.457),
        0.028,
        EDGE,
    );
    b.block(
        c - Y * 0.183 + n * 0.059,
        vec3(0.023, 0.042, len),
        0.009,
        STEEL,
    );
    band(b, c + n * 0.061 + Y * 0.108, n, len, 13);
    b.block(
        c + n * 0.084 + vec3(0., 0.231, -0.298),
        vec3(0.063, 0.037, 0.177),
        0.017,
        STEEL,
    );
    let a = vec3(s * 0.846, BASE, POST + 0.031);
    let z = vec3(s * 0.841, BASE, FRONT - 0.013);
    let top = vec3(s * 0.724, 1.508, 0.297);
    let rear = vec3(s * 0.724, 1.508, POST + 0.031);
    glass_panel(b, [a, rear, top, z]);
    b.rod(a, z, 0.038, LEMON, 9);
    b.rod(rear, a, 0.038, LEMON, 8);
    let mirror = z + 0.218 * n + Y * 0.063 - Z * 0.059;
    b.rod(z - Z * 0.07, mirror, 0.023, NAVY, 8);
    b.at(mirror, ry(-s * 0.327), |b| {
        b.block(O, vec3(0.189, 0.127, 0.094), 0.041, NAVY);
        b.block(
            -Z * 0.046,
            vec3(0.157, 0.099, 0.014),
            0.006,
            Finish(0x89b6c9, Mat::Optic),
        );
    });
}
fn wheelset(b: &mut Bench, s: f32, z: f32) {
    let n = X * s;
    let p = vec3(s * 0.774, 0.334, z);
    tyre(b, p, n, 0.333, 0.119, NAVY);
    b.pin(p + n * 0.123, n, 0.119, STEEL);
    b.ring(p + n * 0.126, n, 0.219, 0.019, PALE);
    let point = |u: f32, v: f32| {
        let a = (1.018 * u - 0.009) * PI;
        let d = Y * a.sin() + Z * a.cos();
        let prof = FRAC_PI_2 * v;
        p + n * (0.183 * prof.cos() - 0.021) + d * (0.369 + 0.174 * prof.sin())
    };
    b.surface([28, 8], vec2(1.47, 0.3), n, point, |_, v| {
        LEMON.mix(0xe48713, 0.23 * (1. - v))
    });
    let arc = (0..=28)
        .map(|i| point(i as f32 / 28., 0.041))
        .collect::<Vec<_>>();
    b.tube(&arc, 0.019, STEEL, 7);
}

fn chassis(b: &mut Bench) {
    b.block(vec3(0., 0.349, 0.), vec3(1.512, 0.228, 3.994), 0.093, IRON);
    b.block(Y * 0.337, vec3(1.772, 0.112, 1.757), 0.051, HONEY);
    b.block(
        vec3(0., 0.714, 1.404),
        vec3(1.719, 0.491, 1.427),
        0.229,
        LEMON,
    );
    b.block(
        vec3(0., 0.628, -1.167),
        vec3(1.723, 0.626, 1.871),
        0.196,
        LEMON,
    );
    b.block(
        vec3(0., 0.91, -1.248),
        vec3(1.686, 0.137, 1.432),
        0.062,
        LEMON,
    );
    b.block(
        vec3(0., 0.846, -0.72),
        vec3(1.718, 0.269, 1.017),
        0.122,
        LEMON,
    );
    b.block(
        vec3(0., 0.946, 1.321),
        vec3(1.361, 0.114, 1.231),
        0.055,
        LEMON,
    );
    b.block(
        vec3(0., 1.012, 1.401),
        vec3(0.043, 0.036, 0.998),
        0.016,
        STEEL,
    );
    for z in [-1.31, 1.32] {
        b.rod(
            vec3(-0.821, 0.334, z),
            vec3(0.821, 0.334, z),
            0.055,
            DARK,
            8,
        );
    }
    for s in [-1., 1.] {
        let n = X * s;
        wheelset(b, s, -1.31);
        wheelset(b, s, 1.32);
        b.block(
            vec3(s * 0.81, 0.644, -0.592),
            vec3(0.146, 0.582, 0.714),
            0.061,
            LEMON,
        );
        b.block(
            vec3(s * 0.803, 0.782, 1.34),
            vec3(0.157, 0.301, 1.36),
            0.074,
            LEMON,
        );
        b.block(
            vec3(s * 0.81, 0.781, -1.438),
            vec3(0.147, 0.282, 1.146),
            0.071,
            LEMON,
        );
        for z in [-1.869, 1.86] {
            b.block(
                vec3(s * 0.766, 0.519, z),
                vec3(0.162, 0.372, 0.38),
                0.077,
                LEMON,
            );
        }
        b.block(
            vec3(s * 0.811, 0.58, 0.773),
            vec3(0.134, 0.502, 0.14),
            0.041,
            LEMON,
        );
        b.block(
            vec3(s * 0.891, 0.459, -0.564),
            vec3(0.019, 0.039, 0.658),
            0.009,
            STEEL,
        );
        band(b, vec3(s * 0.886, 0.756, -0.727), n, 0.972, 14);
        b.block(
            vec3(s * 0.898, 0.878, -1.041),
            vec3(0.062, 0.039, 0.163),
            0.014,
            STEEL,
        );
        b.hinge(vec3(s * 0.869, BASE, FRONT), Y, -s * 1.091, |b| {
            front_door(b, s)
        });
    }
    for s in [-1., 1.] {
        let z = 2.08 * s;
        b.block(vec3(0., 0.372, z), vec3(1.797, 0.177, 0.213), 0.078, NAVY);
        b.block(
            vec3(0., 0.413, z + s * 0.087),
            vec3(1.774, 0.083, 0.083),
            0.037,
            STEEL,
        );
        b.at(
            vec3(0., 0.359, s * 2.207),
            if s < 0. { ry(PI) } else { Quat::IDENTITY },
            |b| {
                b.block(O, vec3(0.434, 0.139, 0.048), 0.017, PALE);
                b.label(Z * 0.027, "CAB 7", 0.064, NAVY);
            },
        );
    }
    b.block(
        vec3(0., 0.671, 2.122),
        vec3(0.98, 0.384, 0.091),
        0.044,
        STEEL,
    );
    b.block(
        vec3(0., 0.672, 2.161),
        vec3(0.896, 0.306, 0.047),
        0.022,
        NAVY,
    );
    for j in -6..=6 {
        b.block(
            vec3(j as f32 * 0.064, 0.674, 2.194),
            vec3(0.021, 0.267, 0.022),
            0.009,
            STEEL,
        );
    }
    for s in [-1., 1.] {
        light(b, vec3(s * 0.665, 0.727, 2.062), Z, 0.143, PALE);
        light(b, vec3(s * 0.772, 0.519, 2.091), Z, 0.051, HONEY);
        b.block(
            vec3(s * 0.631, 0.621, -2.076),
            vec3(0.376, 0.164, 0.088),
            0.044,
            CHERRY,
        );
        b.block(
            vec3(s * 0.521, 0.619, -2.124),
            vec3(0.103, 0.106, 0.032),
            0.013,
            PALE,
        );
    }
    b.pin(vec3(0., 0.669, 2.19), Z, 0.103, BRASS);
    b.block(
        vec3(0., 0.676, -2.114),
        vec3(0.453, 0.061, 0.056),
        0.026,
        STEEL,
    );
}

fn windows(b: &mut Bench) {
    let left = vec3(-0.841, BASE, FRONT);
    let right = vec3(0.841, BASE, FRONT);
    let top = vec3(0.724, 1.508, 0.297);
    let other = vec3(-0.724, 1.508, 0.297);
    glass_panel(b, [right, top, other, left]);
    let rear = vec3(0.843, BASE, BACK);
    let crown = vec3(0.724, 1.508, -0.924);
    glass_panel(
        b,
        [
            vec3(-0.843, BASE, BACK),
            vec3(-0.724, 1.508, -0.924),
            crown,
            rear,
        ],
    );
    for s in [-1., 1.] {
        let mirror = vec3(s, 1., 1.);
        let lo = vec3(s * 0.841, BASE, POST - 0.041);
        let hi = vec3(s * 0.724, 1.508, POST - 0.041);
        glass_panel(b, [lo, hi, crown * mirror, rear * mirror]);
        b.rod(lo, hi, 0.049, LEMON, 9);
        b.rod(top * mirror, right * mirror, 0.042, LEMON, 9);
        b.rod(crown * mirror, rear * mirror, 0.076, LEMON, 10);
        b.rod(lo, rear * mirror, 0.039, LEMON, 9);
        b.rod(
            vec3(0.571 * s, 0.979, 0.686),
            vec3(0.223 * s, 1.089, 0.607),
            0.012,
            NAVY,
            6,
        );
        b.rod(
            vec3(0.077 * s, 1.109, 0.591),
            vec3(0.531 * s, 1.071, 0.627),
            0.016,
            NAVY,
            6,
        );
    }
    b.block(
        vec3(0., 1.533, -0.316),
        vec3(1.569, 0.147, 1.461),
        0.069,
        LEMON,
    );
    b.block(
        vec3(0., 1.592, -0.325),
        vec3(1.386, 0.114, 1.283),
        0.053,
        LEMON,
    );
    let sign = vec3(0., 1.746, -0.174);
    b.block(sign - Y * 0.091, vec3(0.797, 0.086, 0.331), 0.039, NAVY);
    b.block(sign, vec3(0.721, 0.243, 0.253), 0.064, PALE);
    for s in [-1., 1.] {
        b.at(
            sign + Z * 0.129 * s,
            if s > 0. { Quat::IDENTITY } else { ry(PI) },
            |b| b.label(O, "TAXI", 0.121, NAVY),
        );
    }
}
fn cabin(b: &mut Bench) {
    b.block(
        vec3(0., 0.972, -0.677),
        vec3(1.492, 0.081, 0.764),
        0.039,
        HIDE,
    );
    b.block(
        vec3(0., 1.006, -0.937),
        vec3(1.456, 0.127, 0.219),
        0.061,
        HIDE,
    );
    for s in [-1., 1.] {
        let p = X * s * 0.413;
        b.block(
            p + Y * 0.473 + Z * 0.107,
            vec3(0.619, 0.221, 0.497),
            0.081,
            HIDE,
        );
        b.at(p + Y * 0.823 - Z * 0.099, rx(-0.091), |b| {
            b.block(O, vec3(0.621, 0.594, 0.19), 0.077, HIDE);
            for j in -2..=2 {
                b.block(
                    X * 0.091 * j as f32 + Z * 0.091,
                    vec3(0.081, 0.473, 0.039),
                    0.019,
                    LEATHER,
                );
            }
            b.block(Y * 0.379, vec3(0.358, 0.18, 0.143), 0.059, HIDE);
        });
        b.block(
            p + Y * 1.059 - Z * 0.913,
            vec3(0.563, 0.319, 0.204),
            0.082,
            HIDE,
        );
    }
    b.block(
        vec3(0., 0.817, 0.697),
        vec3(1.543, 0.256, 0.324),
        0.084,
        NAVY,
    );
    steering(b, vec3(-0.408, 0.913, 0.386), 0.166);
    b.block(
        vec3(0., 0.918, 0.522),
        vec3(0.247, 0.117, 0.094),
        0.041,
        IRON,
    );
    b.rod(
        vec3(0., 0.461, 0.211),
        vec3(0., 0.674, 0.169),
        0.017,
        DARK,
        8,
    );
    b.ball(vec3(0., 0.674, 0.169), Vec3::splat(0.041), HONEY, 9);
    b.rod(
        vec3(0., 1.507, 0.226),
        vec3(0., 1.388, 0.226),
        0.016,
        IRON,
        6,
    );
    b.block(
        vec3(0., 1.364, 0.226),
        vec3(0.246, 0.082, 0.068),
        0.027,
        DARK,
    );
}
pub(super) fn model() -> Model {
    Bench::exhibit("Yellow cab", 0.828, 0.206, |b| {
        chassis(b);
        windows(b);
        cabin(b);
    })
    .interactive(["Open doors", "Close doors"])
}
