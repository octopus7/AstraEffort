use super::*;

impl Shop<'_> {
    /// Only the portal and a few courses of the spring house have survived.
    /// Keep the sightline open from both the footbridge and the creek.
    pub(super) fn washhouse(&mut self) {
        let spring = 1.136;
        let r = 0.619;
        let band = 0.326;
        let z = -1.048;
        let old = 0xc3ac8c;
        self.arch(
            vec3(-0.085, spring, z),
            r,
            band,
            0.411,
            0xd4b794,
            Mat::Stone,
            9,
        );
        for sign in [-1., 1.] {
            let x = -0.085 + sign * (r + band * 0.5);
            let mut y = -0.087;
            for (i, h) in [0.348, 0.305, 0.276, 0.294].into_iter().enumerate() {
                let w = band + if i == 0 { 0.091 } else { self.r(-0.006, 0.021) };
                let d = if i == 0 { 0.483 } else { 0.412 };
                let p = vec3(
                    x + self.r(-0.011, 0.011),
                    y + h * 0.5,
                    z + self.r(-0.009, 0.009),
                );
                self.ashlar(
                    p,
                    vec3(w, h - 0.005, d),
                    old,
                    Mat::Stone,
                    0.74 - i as f32 * 0.181,
                );
                y += h;
            }
            let x0 = x + sign * (band * 0.5 + 0.017);
            let x1 = sign * 1.538;
            self.at(Z * z, 0., |s| {
                s.course(
                    x0.min(x1),
                    x0.max(x1),
                    0.32,
                    0.046,
                    0.291,
                    0.331,
                    false,
                    old,
                )
            });
        }
        // Partial return walls. The change in course heights is intentional:
        // the sill is broken down to foundation level on the path side.
        for sign in [-1., 1.] {
            let center = vec3(1.368 * sign, 0., 0.);
            self.at(center, FRAC_PI_2, |s| {
                for (x, w) in s.joints(-1.175, 0.879, 0.409, sign < 0.) {
                    let h = s.r(0.222, 0.413);
                    let z = s.r(-0.038, 0.023);
                    let p = vec3(x, h * 0.5 - 0.105, z);
                    let yaw = s.r(-0.057, 0.057);
                    s.at(p, yaw, |s| {
                        s.ashlar(
                            Vec3::ZERO,
                            vec3(w - 0.012, h, 0.307),
                            old,
                            Mat::Stone,
                            0.721,
                        )
                    });
                }
            });
        }
        self.at(Z * 1.143, 0., |s| {
            s.course(-1.219, -0.251, 0.36, 0.052, 0.306, 0.302, false, old);
            s.course(0.886, 1.222, 0.36, 0.048, 0.258, 0.29, true, old);
            s.stone(vec3(-1.037, 0.325, 0.009), vec3(0.321, 0.248, 0.309), old);
        });
        self.stone(vec3(-0.061, -0.006, z), vec3(1.239, 0.086, 0.373), 0xa8947a);
        for (x, z, w, d) in [
            (-0.117, -0.692, 0.56, 0.279),
            (-0.353, -0.316, 0.377, 0.328),
            (0.133, -0.337, 0.435, 0.359),
            (0.012, 0.043, 0.55, 0.289),
            (-0.378, 0.512, 0.341, 0.357),
            (0.328, 0.891, 0.494, 0.316),
            (0.309, 1.232, 0.606, 0.361),
            (0.534, 1.58, 0.49, 0.368),
        ] {
            let yaw = self.r(-0.17, 0.17);
            self.at(vec3(x, -0.024, z), yaw, |s| {
                s.ashlar(Vec3::ZERO, vec3(w, 0.09, d), 0xa69273, Mat::Stone, 0.541)
            });
        }
        for (x, z, r) in [
            (-1.413, 0.934, 0.156),
            (-1.16, 1.357, 0.163),
            (-0.743, 1.383, 0.077),
            (0.968, -0.667, 0.119),
            (0.803, -0.636, 0.127),
            (1.069, -0.442, 0.156),
            (0.783, -0.222, 0.068),
            (1.134, 1.139, 0.121),
            (1.257, 1.263, 0.106),
            (1.426, 0.251, 0.088),
        ] {
            let yaw = self.r(-0.4, 0.4);
            let seed = self.r(5., 73.);
            let c = self.patina(0xa49172, 0.129);
            self.m.rock(
                vec3(x, 0.051, z),
                vec3(r * 1.33, r, r * 0.861),
                Quat::from_rotation_y(yaw),
                seed,
                c,
                Mat::Stone,
            );
        }
        self.ivy(vec3(-0.724, 1.812, z + 0.246), -1.389, -0.19, 6);
        self.ivy(vec3(-0.799, 1.734, z + 0.267), -0.652, 0.21, 3);
        self.at(vec3(-0.832, 1.716, z - 0.232), PI, |s| {
            s.ivy(Vec3::ZERO, -1.065, 0.131, 4)
        });
        self.at(vec3(-1.032, 1.571, z), -FRAC_PI_2, |s| {
            s.ivy(Vec3::ZERO, -1.023, -0.136, 3)
        });
        self.ivy(vec3(-1.025, 0.474, 1.359), -0.464, 0.123, 4);
        self.ivy(vec3(1.208, 0.268, 0.577), -0.229, -0.127, 3);
        self.stone(
            vec3(-0.321, 2.083, z - 0.037),
            vec3(0.212, 0.112, 0.22),
            0x9f985f,
        );

        self.sill_garden();
    }

    // The dry stone wall interrupts the main grass scatter. Small shoots
    // bridge the low joints at the feet of the arch and between its flags.
    fn sill_garden(&mut self) {
        for (x, z, radius) in [
            (-0.727, -0.527, 0.312),
            (-1.226, -0.227, 0.179),
            (-0.724, 0.639, 0.246),
            (-1.129, 0.621, 0.273),
            (0.627, 0.371, 0.301),
            (0.851, -0.827, 0.189),
            (1.032, 0.867, 0.206),
            (0.575, -1.269, 0.22),
            (-0.851, -1.284, 0.199),
        ] {
            for j in 0..13 {
                let root = vec3(
                    x + self.r(-radius, radius),
                    -0.031,
                    z + self.r(-radius, radius),
                );
                let green = if j % 3 == 0 { 0x86aa37 } else { 0x789633 };
                for _ in 0..5 {
                    let tip = root
                        + vec3(
                            self.r(-0.132, 0.137),
                            self.r(0.069, 0.244),
                            self.r(-0.171, 0.163),
                        );
                    self.leaf(root, tip, 0.027, green, false);
                }
                if j % 4 == 0 {
                    let tip = root + vec3(0.043, self.r(0.132, 0.235), 0.036);
                    self.round(root, tip, 0.004, 0x68751d, Mat::Bark);
                    self.bloom(tip, 0.053, if j == 4 { 0xfbe358 } else { 0xfffae3 });
                }
            }
        }
    }
}
