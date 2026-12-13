//! Preserved camera edits. Every path returns both the framing and the local animation clock.
use crate::{camera::Camera, mesh::smooth, orchard::*};
use glam::*;
fn orbit(a: Vec3, r: f32, yaw: f32, elev: f32, fov: f32, blur: f32) -> Camera {
    let mut c = Camera::orbit(a, r, yaw, elev);
    c.fov = fov;
    c.aperture = blur;
    c
}
pub(super) const ORIGINAL: [f32; 9] = [0., 2.5, 4.67, 6.83, 9.16, 11.65, 14.70, 17.5, 20.];
pub(super) const SWALLOW: [f32; 11] = [0., 2., 4., 6.5, 8.5, 10.5, 12., 14., 15.5, 18., 20.];
pub(super) const BEATS: [u32; 15] = [
    0, 100, 175, 275, 375, 500, 575, 625, 655, 750, 825, 900, 1000, 1075, 1200,
];

pub fn original(t: f32) -> (Camera, f32) {
    let cuts = ORIGINAL;
    let i = cuts[1..].iter().position(|&end| t < end).unwrap_or(7);
    let u = ((t - cuts[i]) / (cuts[i + 1] - cuts[i])).clamp(0., 1.);
    let q = 0.48 * u + 0.52 * smooth(0., 1., u);
    let mut c = match i {
        0 => {
            let bird = crate::swallows::incoming(t);
            let eye = bird + vec3(-0.52 - 0.57 * q, 0.477 + 0.476 * q, 0.857 + 0.471 * q);
            let point = bird + vec3(0.117 + 0.121 * q, 0.158, 0.006);
            let mut c = Camera::look(eye, point, 53. - 4. * q);
            c.aperture = 0.39;
            c
        }
        1 => orbit(
            world(1.60 + 0.291 * q, 2.26 - 0.157 * q, 0.084),
            2.655 - 1.12 * q,
            -0.568 + 0.296 * q,
            0.235 - 0.087 * q,
            37.,
            0.93,
        ),
        2 => orbit(
            world(1.948 - 0.043 * q, 2.202 - 0.019 * q, 0.12),
            0.856 - 0.108 * q,
            -0.177 + 0.321 * q,
            0.177 - 0.053 * q,
            32.,
            1.67,
        ),
        3 => {
            let k = smooth(6.86, 8.199, t);
            orbit(
                world(1.735 - 0.39 * q, 2.125 - 0.323 * k, 0.11),
                1.13 - 0.251 * q,
                -0.368 + 0.45 * q,
                0.148 + 0.179 * q,
                39.,
                1.26,
            )
        }
        4 => {
            let p = center(t);
            orbit(
                p + vec3(-0.188 + 0.067 * q, -0.026, 0.018),
                0.97 + 0.1 * q,
                -0.244 - 0.408 * q,
                0.322 + 0.298 * q,
                33.,
                1.29,
            )
        }
        5 => orbit(
            world(0.371 - 0.070 * q, level() + 0.07, 0.018 - 0.13 * q),
            1.07 + 0.78 * q,
            -0.27 + 0.60 * q,
            0.679 + 0.269 * q,
            40.,
            0.53,
        ),
        6 => orbit(
            world(0.397, level() + 0.090, -0.182),
            1.24 - 0.201 * q,
            0.315 + 0.31 * q,
            0.212 - 0.054 * q,
            35.,
            1.01,
        ),
        _ => orbit(
            vec3(4.33 - 4.4 * q, 2.42 + 1.65 * q, -10.36 + 2.67 * q),
            8.8 + 24.8 * q,
            -0.85 + 0.87 * q,
            0.574 + 0.057 * q,
            40.,
            0.073,
        ),
    };
    c.fade = 1. - smooth(19.56, 20., t);
    (c, t)
}
fn shore_arc(f: f32) -> Camera {
    let t = if f < 100. { f } else { f - 1200. };
    // Cubic Hermite with the same position and tangent on the return to frame zero.
    let curve = |a: Vec3, b: Vec3, c: Vec3, d: Vec3| {
        let (p, r, s, e, u) = if t <= 0. {
            (a, b, 0.81 * (b - a), 125. * d, 1. + t / 125.)
        } else {
            (b, c, 100. * d, 1.06 * (c - b), t / 100.)
        };
        p.lerp(r, smooth(0., 1., u)) + u * (1. - u) * (s * (1. - u) - e * u)
    };
    let eye = curve(
        vec3(5.02, 7.79, 8.65),
        vec3(-1.26, 16.27, 17.96),
        vec3(-9.37, 10.04, 9.57),
        vec3(-0.086, 0.001, -0.004),
    );
    let target = curve(
        vec3(0.51, 2.35, -5.85),
        vec3(-0.22, 3.02, -7.16),
        vec3(-3.08, 2.18, -5.46),
        vec3(-0.009, -0.001, 0.001),
    );
    let mut c = Camera::look(eye, target, 40.75 + 3.57 * (t.abs() / 118.).powi(2));
    c.aperture = 0.16;
    c
}

pub fn village(t: f32) -> (Camera, f32) {
    let frame = t * 60.;
    let i = BEATS[1..]
        .iter()
        .position(|&end| frame + 0.0002 < end as f32)
        .unwrap_or(13);
    let u = ((frame - BEATS[i] as f32) / ((BEATS[i + 1] - BEATS[i]) as f32)).clamp(0., 1.);
    let q = 0.59 * u + 0.41 * smooth(0., 1., u);
    let dolly = |a: Vec3, b: Vec3, p: Vec3, r: Vec3, fov: f32, blur: f32| {
        let mut c = Camera::look(a.lerp(b, q), p.lerp(r, q), fov);
        c.aperture = blur;
        c
    };
    match i {
        0 | 13 => (shore_arc(frame), if i == 0 { t - 6.25 } else { t - 26.25 }),
        1 => (
            dolly(
                vec3(-6.36, 1.08, -2.33),
                vec3(-5.71, 2.22, -2.62),
                vec3(-8.5, 0.54, -3.04),
                vec3(-9.02, 0.57, -3.16),
                47.,
                0.58,
            ),
            t - 6.25,
        ),
        2 => (
            dolly(
                vec3(-5.81, 2.38, 2.38),
                vec3(-4.02, 2.58, -1.83),
                vec3(-3.39, 2.14, -4.76),
                vec3(-2.07, 2.52, -7.42),
                51.,
                0.54,
            ),
            t - 6.25,
        ),
        3 => (
            orbit(
                vec3(0.17 - 0.34 * q, 2.92 + 0.185 * q, -8.85),
                4.48 + 0.1 * q,
                -0.835 + 0.934 * q,
                0.102 + 0.135 * q,
                51.,
                0.42,
            ),
            t - 6.25,
        ),
        4 => {
            let at = 0.015 + 2.47 * u;
            let bird = crate::swallows::incoming(at);
            let eye = bird + vec3(-0.52 - 0.57 * q, 0.477 + 0.476 * q, 0.857 + 0.471 * q);
            let point = bird + vec3(0.117 + 0.121 * q, 0.158, 0.006);
            let mut c = Camera::look(eye, point, 53. - 4. * q);
            c.aperture = 0.38;
            (c, at)
        }
        5 => (
            orbit(
                world(1.695 + 0.16 * q, 2.56 - 0.39 * q, 0.076),
                4.46 - 2.54 * q,
                -0.744 + 0.451 * q,
                0.251 - 0.09 * q,
                37.,
                0.82,
            ),
            2.51 + 1.69 * u,
        ),
        6 => (
            orbit(
                world(
                    1.946 - 0.047 * q - 0.159 * smooth(0.32, 1.12, u),
                    2.202 - 0.039 * q,
                    0.12,
                ),
                0.898 - 0.122 * q,
                -0.149 + 0.302 * q,
                0.174 - 0.056 * q,
                32.,
                1.58,
            ),
            5.72 + 1.06 * u,
        ),
        7 => {
            let at = 6.78 + 1.19 * u;
            let k = smooth(6.955, 7.994, at);
            (
                orbit(
                    world(1.706 - 0.286 * q, 2.157 - 0.363 * k, 0.11),
                    1.23 - 0.118 * q,
                    -0.32 + 0.207 * q,
                    0.154 + 0.097 * q,
                    40.,
                    1.18,
                ),
                at,
            )
        }
        8 => {
            let at = 9.677 + 1.56 * u + 0.8 * u * u;
            let aim = center(at) + vec3(-0.092 - 0.024 * q, 0.022 - 0.053 * q, 0.018);
            (
                orbit(
                    aim,
                    1.177 + 0.027 * q,
                    -0.244 - 0.37 * q,
                    0.283 + 0.487 * q,
                    33.,
                    0.87,
                ),
                at,
            )
        }
        9 => (
            orbit(
                world(0.397, level() + 0.09, -0.182),
                1.36 - 0.263 * q,
                0.32 + 0.289 * q,
                0.223 - 0.059 * q,
                35.,
                0.98,
            ),
            14.58 + 1.98 * u,
        ),
        10 => (
            dolly(
                vec3(-7.74, 2.73, -4.25),
                vec3(-6.45, 3.47, -4.02),
                vec3(-9.08, 2.54, -7.02),
                vec3(-9.18, 2.99, -7.58),
                43.,
                0.72,
            ),
            17.63 + 1.25 * u,
        ),
        11 => (
            dolly(
                vec3(8.45, 1.12, 4.24),
                vec3(5.58, 2.57, 6.33),
                vec3(6.84, 1.21, -1.62),
                vec3(3.754, 1.97, -3.01),
                46.,
                0.51,
            ),
            18.88 + 1.667 * u,
        ),
        12 => (
            dolly(
                vec3(6.685, 6.15, -1.5),
                vec3(4.45, 6.952, -1.66),
                vec3(5.16, 5.61, -4.65),
                vec3(5.51, 5.54, -4.52),
                46.,
                0.71,
            ),
            20.55 + 1.25 * u,
        ),
        _ => unreachable!(),
    }
}
pub fn swallow(t: f32) -> (Camera, f32) {
    let cuts = SWALLOW;
    let i = cuts[1..].iter().position(|&end| t < end).unwrap_or(9);
    let u = ((t - cuts[i]) / (cuts[i + 1] - cuts[i])).clamp(0., 1.);
    let q = 0.48 * u + 0.52 * smooth(0., 1., u);
    match i {
        0 => {
            let eye = vec3(4.45, 3.86, 8.07).lerp(vec3(0.31, 1.91, 4.095), q);
            let a = vec3(-0.62, 1.99, -3.59).lerp(vec3(-3.22, 1.435, -2.56), q);
            let mut c = Camera::look(eye, a, 45. - 1.65 * q);
            c.aperture = 0.378;
            (c, t - 4.)
        }
        1 => (
            orbit(
                vec3(0.62 - 0.218 * q, 3.105 + 0.032 * q, -9.08),
                5.18 - 0.271 * q,
                -0.392 - 0.48 * q,
                0.246 - 0.118 * q,
                49.,
                0.45,
            ),
            t - 4.,
        ),
        2 => {
            let at = t - 4.;
            let bird = crate::swallows::incoming(at);
            let eye = bird + vec3(-0.52 - 0.57 * q, 0.477 + 0.476 * q, 0.857 + 0.471 * q);
            let point = bird + vec3(0.117 + 0.121 * q, 0.158, 0.006);
            let mut c = Camera::look(eye, point, 53. - 4. * q);
            c.aperture = 0.39;
            (c, at)
        }
        3 => {
            let lift = 1. - smooth(0., 0.54, u);
            (
                orbit(
                    world(1.60 + 0.291 * q, 2.26 - 0.157 * q + 0.36 * lift, 0.084),
                    2.655 - 1.12 * q + 0.39 * lift,
                    -0.568 + 0.296 * q,
                    0.235 - 0.087 * q,
                    37.,
                    0.93,
                ),
                2.5 + 2.17 * u,
            )
        }
        4 => (
            orbit(
                world(
                    1.948 - 0.043 * q - 0.09 * smooth(0.73, 1.02, u),
                    2.202 - 0.019 * q,
                    0.12,
                ),
                0.856 - 0.108 * q,
                -0.177 + 0.321 * q,
                0.177 - 0.053 * q,
                32.,
                1.67,
            ),
            4.67 + 2.16 * u,
        ),
        5 | 6 => {
            let wet = wet_time();
            let flow = (12.67 - wet) * 0.5;
            let at = if i == 5 {
                6.83f32.lerp(wet, smooth(0., 1., u))
                    + u * (1. - u) * (2.65 * (1. - u) - 1.5 * flow * u)
            } else {
                wet + (12.67 - wet) * u
            };
            let lead = vec3(-0.132 + 0.077 * smooth(11.98, 14., t), -0.026, 0.018);
            let point = center(at) + lead;
            let z = smooth(10.5, 12., t);
            let w = smooth(12., 14., t);
            let tracked = world(
                along(at) - 0.027 - 0.111 * z,
                2.126 - 0.248 * smooth(10.55, 11.125, t) - 0.10 * smooth(11.11, 11.702, t),
                0.118 - 0.04 * z,
            );
            let aim = tracked.lerp(point, smooth(11.29, 11.924, t));
            let s = (t - 10.5) / 3.5;
            (
                orbit(
                    aim,
                    1.204 - 0.248 * z + 0.242 * w,
                    -0.195 - 0.385 * s,
                    0.156 + 0.253 * s + 0.303 * w,
                    39. - 6. * z + 2. * w,
                    1.27 - 0.5 * w,
                ),
                at,
            )
        }
        7 => {
            let pan = smooth(0.18, 1.063, u);
            let target = world(
                1.167 - 0.69 * pan,
                2.046 - 0.348 * pan + 0.115 * (u * std::f32::consts::PI).sin(),
                -0.074 - 0.10 * pan,
            );
            (
                orbit(
                    target,
                    2.574 - 0.782 * pan,
                    0.075 + 0.214 * q,
                    0.358 + 0.173 * q,
                    36.8,
                    0.56,
                ),
                12.67 + 2.15 * u,
            )
        }
        8 => (
            orbit(
                world(0.397, level() + 0.09, -0.182),
                1.24 - 0.201 * q,
                0.315 + 0.31 * q,
                0.212 - 0.054 * q,
                35.,
                1.01,
            ),
            14.82 + 2.68 * u,
        ),
        _ => {
            let x = 0.219 * u + 0.781 * smooth(-0.05, 0.986, u);
            (
                orbit(
                    vec3(3.52 - 3.76 * x, 2.77 + 0.32 * x, -10.01 + 2.82 * x),
                    13.28 + 17.68 * x,
                    -0.683 + 0.632 * x,
                    0.545 - 0.066 * x,
                    41.,
                    0.144,
                ),
                17.5 + 2.5 * u,
            )
        }
    }
}
