use crate::mesh::smooth;
use glam::*;

pub const DURATION: f32 = 45.0;
#[cfg(test)]
pub const FRAMES: u32 = 2700;
pub const SHOTS: [f32; 8] = [0., 5., 11., 18., 24., 31., 38., DURATION];
pub const NAMES: [&str; 19] = [
    "village",
    "shallows",
    "cottage",
    "shed",
    "ruin",
    "ruin-creek",
    "meadow",
    "headwater",
    "brookside",
    "roots",
    "crown",
    "square",
    "lane",
    "hamlet",
    "farm",
    "plan",
    "oak",
    "canopy",
    "timber",
];
#[derive(Clone, Copy, Debug)]
pub struct Camera {
    pub target: Vec3,
    pub radius: f32,
    pub yaw: f32,
    pub elevation: f32,
    pub fov: f32,
    pub focus: f32,
    pub aperture: f32,
    pub ortho_width: Option<f32>,
    pub fade: f32,
}

impl Camera {
    pub fn orbit(target: Vec3, radius: f32, yaw: f32, elevation: f32) -> Self {
        Self {
            target,
            radius,
            yaw,
            elevation,
            fov: 44.,
            focus: radius,
            aperture: 0.,
            ortho_width: None,
            fade: 1.,
        }
    }
    pub fn eye(&self) -> Vec3 {
        let (sy, cy) = self.yaw.sin_cos();
        let (se, ce) = self.elevation.sin_cos();
        self.target + self.radius * vec3(sy * ce, se, cy * ce)
    }
    pub fn vp(&self, aspect: f32) -> Mat4 {
        let projection = if let Some(width) = self.ortho_width {
            let half = width * 0.5;
            glam::camera::rh::proj::directx::orthographic(
                -half,
                half,
                -half / aspect,
                half / aspect,
                0.075,
                180.,
            )
        } else {
            glam::camera::rh::proj::directx::perspective(self.fov.to_radians(), aspect, 0.075, 180.)
        };
        projection * glam::camera::rh::view::look_at_mat4(self.eye(), self.target, Vec3::Y)
    }
    pub fn look(eye: Vec3, target: Vec3, fov: f32) -> Self {
        let d = eye - target;
        let mut c = Self::orbit(
            target,
            d.length(),
            d.x.atan2(d.z),
            (d.y / d.length()).asin(),
        );
        c.fov = fov;
        c
    }
}
// Retain the literal exported 6.2 camera values for comparisons.
#[allow(clippy::excessive_precision)]
pub fn preset(i: usize) -> Camera {
    let (x, y, z, r, a, e) = match i {
        0 => (-0.18, 1.08, -2.15, 14.1, 0.49, 0.29),
        1 => (-1., 0.40, -1.05, 6.5, 0.93, 0.27),
        2 => (2.8, 2.4627809, -3.8, 5.15, -0.28, 0.13),
        3 => (-4., 2.070134, -6.97, 4.2, -0.40, 0.13),
        4 => (-7., 1.5771101, 1.2, 4.65, 0.58, 0.40),
        5 => (-7., 1.5771101, 1.2, 4.65, -2.50, 0.27),
        6 => (1.39, 1.012, 1.83, 11., 0.276, 0.47),
        7 => (-8.64, 0.45, -2.62, 3.63, 1.28, 0.33),
        8 => (1.32, 0.94, -0.83, 10.30376, 0.33663, 0.14021),
        9 => (6.16, 0.60, 0.60, 4.18, -0.21, 0.29),
        10 => (6.94, 4.90, -0.54, 6.20, -0.67, 0.15),
        11 => (0., 2.81, -9.7, 6.65, -0.48, 0.32),
        12 => (0.25, 3.56, -13.79, 13., 0.2, 0.22),
        13 => (-0.20, 1.54, -7.49, 29.7, 0.054, 0.706),
        14 => (9.37, 3.46, -13.26, 10.5, -0.61, 0.286),
        16 => (8.51, 0.60, 1.15, 4.24, -0.21, 0.29),
        17 => (9.66, 4.90, 0.00, 6.20, -0.67, 0.15),
        18 => (-9.61, 4.38, -13.34, 11.45, 0.26, 0.19),
        _ => (0., 1.5, -8.5, 51., 0., 1.569),
    };
    let mut c = Camera::orbit(vec3(x, y, z), r, a, e);
    if i == 13 {
        c = Camera::orbit(vec3(-0.32, 3.15, -7.43), 57.2, 0.06, 0.477);
        c.fov = 19.55;
    }
    c
}

fn spline(p: [Vec3; 3], t: f32) -> Vec3 {
    let u = 1. - t;
    u * u * p[0] + 2. * u * t * p[1] + t * t * p[2]
}

pub fn film(t: f32) -> Camera {
    let cut = SHOTS[1..].iter().position(|&v| t < v).unwrap_or(6);
    let local = ((t - SHOTS[cut]) / (SHOTS[cut + 1] - SHOTS[cut])).clamp(0., 1.);
    let u = if cut == 6 {
        smooth(0., 0.91, local)
    } else {
        local * 0.47 + 0.53 * smooth(0., 1., local)
    };
    let (eye, aim, fov, aperture) = match cut {
        // Open by the sandy bend. The oak frames the original cottage.
        0 => (
            spline(
                [
                    vec3(6.88, 2.32, 8.39),
                    vec3(5.49, 2.58, 9.59),
                    vec3(3.24, 3.77, 9.98),
                ],
                u,
            ),
            spline(
                [
                    vec3(3.61, 1.95, -1.83),
                    vec3(1.98, 1.79, -2.4),
                    vec3(0.46, 1.75, -2.64),
                ],
                u,
            ),
            42.,
            0.58,
        ),
        // The three asymmetric falls from just over a pool.
        1 => (
            spline(
                [
                    vec3(-6.42, 1.09, -2.12),
                    vec3(-5.87, 1.49, -2.52),
                    vec3(-5.57, 2.11, -2.13),
                ],
                u,
            ),
            vec3(-8.12, 0.49, -2.83).lerp(vec3(-8.96, 0.72, -2.94), u),
            42.,
            0.56,
        ),
        2 => (
            spline(
                [
                    vec3(-1.65, 1.19, 0.33),
                    vec3(-1.71, 2.46, 2.61),
                    vec3(-3.33, 2.95, 4.33),
                ],
                u,
            ),
            spline(
                [
                    vec3(-4.44, 0.95, -1.77),
                    vec3(-5.64, 1.27, -0.76),
                    vec3(-6.54, 1.58, 0.82),
                ],
                u,
            ),
            46.,
            0.54,
        ),
        3 => (
            spline(
                [
                    vec3(7.4, 1.11, 4.33),
                    vec3(6.36, 2.03, 5.11),
                    vec3(6.18, 4.38, 5.31),
                ],
                u,
            ),
            spline(
                [
                    vec3(8.56, 0.56, 1.18),
                    vec3(9.08, 0.88, 0.65),
                    vec3(9.62, 5.52, 0.19),
                ],
                u,
            ),
            45.,
            0.58,
        ),
        4 => (
            spline(
                [
                    vec3(-2.29, 4.42, -9.44),
                    vec3(0.07, 5.83, -8.86),
                    vec3(2.02, 4.35, -9.38),
                ],
                u,
            ),
            spline(
                [
                    vec3(-9.59, 4.69, -13.17),
                    vec3(0.06, 5.56, -20.56),
                    vec3(9.37, 3.78, -13.05),
                ],
                u,
            ),
            53.7,
            0.33,
        ),
        5 => {
            let angle = -0.797 + 1.105 * u;
            let target = vec3(0., 2.68 + 0.19 * u, -8.85);
            (
                target + vec3(angle.sin() * 3.93, 0.72 + 1.29 * u, angle.cos() * 3.93),
                target,
                48.,
                0.73,
            )
        }
        _ => (
            spline(
                [
                    vec3(4.65, 8.46, 8.72),
                    vec3(0.6, 13.21, 12.66),
                    vec3(-0.49, 16.8, 17.91),
                ],
                u,
            ),
            vec3(0.03, 1.89, -5.94).lerp(vec3(-0.20, 3.19, -7.63), u),
            44. - 3.7 * u,
            0.19,
        ),
    };
    let mut cam = Camera::look(eye, aim, fov);
    cam.aperture = aperture;
    cam.fade = smooth(0., 0.67, t) * (1. - smooth(43., 44.99, t));
    cam
}

#[test]
fn camera_stays_finite_and_above_ground() {
    assert_eq!(DURATION * 60., FRAMES as f32);
    for i in 0..FRAMES {
        let c = film(i as f32 / 60.);
        let p = c.eye();
        assert!(
            p.y > crate::terrain::height(p.x, p.z) + 0.07,
            "frame {i}: {p:?}"
        );
        assert!(c.vp(16. / 9.).is_finite());
    }
}
