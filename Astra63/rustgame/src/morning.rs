//! Morning rounds. The shot clock drives the score, the scene clock drives
//! feet, water, laundry, trees, reflected models, and the two birds together.
use crate::{
    camera::Camera,
    mesh::smooth,
    people::{
        Role::{self, *},
        Village,
    },
};
use glam::*;

pub const CUTS: [f32; 14] = [
    0., 2.50, 5., 7.5, 11., 13.5, 17.5, 20., 24., 26.5, 30.5, 34.5, 38.5, 45.,
];

pub fn shot(v: &Village, t: f32) -> (Camera, f32) {
    let k = CUTS[1..]
        .iter()
        .position(|&x| t < x)
        .unwrap_or(CUTS.len() - 2);
    let a = CUTS[k];
    let u = ((t - a) / (CUTS[k + 1] - a)).clamp(0., 1.);
    let q = smooth(0., 1., u);
    let slide = 0.6 * u + 0.4 * q;
    let dolly = |target: Vec3, r: f32, az: f32, el: f32| Camera::orbit(target, r, az, el);
    let track = |role: Role, s: f32| {
        let p = |time| v.focus(role, time).0;
        (p(s - 0.46) + 2. * p(s - 0.23) + 3. * p(s) + 2. * p(s + 0.23) + p(s + 0.46)) / 9.
    };
    let (mut c, s, blur) = match k {
        // Smoke hanging over the first house, then all three paths at the well.
        0 => (
            dolly(
                crate::terrain::FLUE + Vec3::Y * (0.41 - 0.89 * slide),
                4.72 + 0.59 * slide,
                0.40 - 0.19 * slide,
                0.12 + 0.16 * slide,
            ),
            t,
            0.27,
        ),
        1 => (
            dolly(
                vec3(-0.02, 2.61, -9.22),
                7.73 - 0.61 * slide,
                -0.56 + 0.16 * slide,
                0.37 - 0.095 * slide,
            ),
            t - 0.97,
            0.20,
        ),
        // The carrier leaves the square. Ripples settle behind the departing boot.
        2 => (
            dolly(
                vec3(0.012, 1.354, -4.90 + 0.30 * slide),
                2.09 + 0.14 * slide,
                -1.43 - 0.32 * slide,
                0.49 - 0.096 * slide,
            ),
            t - 0.60,
            0.47,
        ),
        3 => {
            let s = 6.73 + 2.37 * u;
            let p = track(Carrier, s);
            (
                dolly(
                    p + Vec3::Y * (0.078 + 0.31 * slide),
                    3.64 - 1.09 * slide,
                    0.81 - 0.05 * slide,
                    0.16 - 0.065 * slide,
                ),
                s,
                0.38,
            )
        }
        4 => (
            dolly(
                vec3(3.18, 1.90 + q * 0.058, -1.42),
                1.22 - 0.1 * slide,
                -0.45 + 0.38 * slide,
                0.242 - 0.096 * slide,
            ),
            t - 7.98,
            0.33,
        ),
        5 => {
            let s = t + 8.05;
            (
                dolly(
                    track(Carrier, s) - Vec3::Y * 0.123,
                    4.53 + 0.6 * slide,
                    0.47 + 0.69 * slide,
                    0.18 - 0.084 * slide,
                ),
                s,
                0.20,
            )
        }
        6 => (
            Camera::look(
                vec3(-8.62 + 1.19 * slide, 3.28, -3.56),
                vec3(-9.27, 2.53, -7.49),
                37.,
            ),
            t,
            0.21,
        ),
        7 => {
            let s = t + 11.95;
            let p = track(Herbalist, s);
            (
                dolly(
                    p + Vec3::Y * (0.376 - 0.12 * slide),
                    1.88 + 0.42 * slide,
                    0.83 + 0.09 * slide,
                    0.092 + 0.052 * slide,
                ),
                s,
                0.39,
            )
        }
        8 => {
            let s = t + 11.7;
            let p = track(Herbalist, s);
            (
                dolly(
                    p - 0.676 * Vec3::Y,
                    1.74 - 0.11 * slide,
                    -0.06 - 0.35 * slide,
                    0.207,
                ),
                s,
                0.45,
            )
        }
        9 => {
            let s = t - 8.86;
            let p = track(Farmer, s);
            (
                dolly(
                    p + Vec3::Y * (0.034 + 0.145 * slide),
                    3.65 - 0.3 * slide,
                    0.88 - 0.44 * slide,
                    0.31 - 0.155 * slide,
                ),
                s,
                0.34,
            )
        }
        10 => {
            let s = t + 3.89;
            let p = track(Farmer, s);
            (
                dolly(
                    p + Vec3::Y * (0.22 - 0.21 * q),
                    2.37 + 1.35 * slide,
                    -0.71 + 0.42 * slide,
                    0.101 + 0.25 * slide,
                ),
                s,
                0.25,
            )
        }
        11 => {
            let s = t + 12.66;
            (
                dolly(
                    vec3(0.61, 2.58, -8.09 - 0.47 * slide),
                    3.82 - 1.17 * q,
                    -0.19 + 0.25 * slide,
                    0.158 + 0.08 * slide,
                ),
                s,
                0.21,
            )
        }
        _ => {
            let lift = smooth(-0.13, 0.945, u);
            (
                dolly(
                    vec3(0., 2.66, -8.89 + 1.26 * lift),
                    8.5 + 26.1 * lift,
                    -0.31 + 0.415 * lift,
                    0.39 + 0.283 * lift,
                ),
                t - 37.65,
                0.062,
            )
        }
    };
    c.aperture = blur;
    c.fade = smooth(0., 0.62, t) * (1. - smooth(43.0, 45., t));
    (c, s)
}
