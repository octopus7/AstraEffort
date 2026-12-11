use super::detail::Door;
use super::roofs::Roof;
use super::*;

impl Shop<'_> {
    pub(super) fn cottage(&mut self) {
        let (w, d) = (1.95, 1.40);
        let roof = Roof {
            span: 2.217,
            run: 1.738,
            top: 3.548,
            fall: 1.452,
            rows: 5,
            cols: 11,
            clay: CLAY,
        };
        self.plinth(w, d, 0.367, 2, 0xb9a697);
        self.walls(w, d, 0.307, roof.eave(d), LIME);
        roof.pair(self);
        for sign in [-1., 1.] {
            self.at(X * w * sign, sign * FRAC_PI_2, |s| {
                s.gable(roof, d, LIME, true);
                if sign < 0. {
                    s.window(vec3(0., 1.301, 0.), 0.83, 0.793, 0xb47740, true, true);
                    s.chips(-1.18, 1.18, 0.49, 8);
                } else {
                    s.chips(-1.31, -0.67, 0.872, 3);
                }
            });
        }
        self.at(Z * d, 0., |s| {
            s.at(-X * 0.732, 0., |s| {
                s.door(0.951, 1.974, Door::Cottage, 0xb57843)
            });
            s.window(vec3(0.818, 1.238, 0.), 0.893, 0.79, 0xbb814a, true, false);
            s.chips(-0.01, 1.73, 0.501, 8);
            s.chips(-1.85, -1.31, 0.578, 3);
            s.chips(1.39, 1.75, 1.832, 2);
            s.ivy(vec3(-1.788, 0.22, 0.139), 1.064, 0.127, 2);
            s.ivy(vec3(1.772, 0.311, 0.12), 0.493, -0.145, 1);
            s.cooper(vec3(-1.646, -0.044, 0.439), 0.309, 0.806, false, false);
        });
        self.at(-Z * d, PI, |s| {
            s.window(vec3(-0.838, 1.264, 0.), 0.652, 0.699, 0xb5804b, true, false);
            s.window(vec3(0.854, 1.264, 0.), 0.652, 0.699, 0xb5804b, true, false);
            s.chips(-1.74, 1.74, 0.463, 11);
            s.ivy(vec3(1.792, 0.147, 0.135), 1.621, -0.33, 3);
        });
        self.chimney(vec3(2.043, 0., -0.202), -0.124, 4.311, 0.559, 0);
        self.stack();
    }
    fn stack(&mut self) {
        let roof = Roof {
            span: 1.169,
            run: 1.338,
            top: 1.557,
            fall: 0.433,
            rows: 4,
            cols: 6,
            clay: 0xce6946,
        };
        self.at(X * 1.921, FRAC_PI_2, |s| roof.pitch(s));
        for z in [-1.024, 1.024] {
            self.board(vec3(3.091, 0.513, z), vec3(0.111, 1.247, 0.122), OAK);
            self.beam(
                vec3(3.071, 0.75, z),
                vec3(2.713, 1.164, z),
                0.084,
                0.094,
                BEAM,
            );
            self.board(vec3(2.55, 0.112, z * 0.79), vec3(1.129, 0.109, 0.118), BEAM);
        }
        self.board(vec3(3.102, 1.029, 0.), vec3(0.109, 0.12, 2.24), OAK);
        for x in [2.145, 2.449, 2.726, 2.933] {
            self.board(vec3(x, 0.158, 0.), vec3(0.116, 0.081, 2.017), BEAM);
        }
        // Stack the back crib crosswise. The side opening and the front
        // opening both show a split-end stack, with clearance for the flue.
        for row in 0..4 {
            let odd = row % 2;
            let n = if row == 3 { 2 } else { 4 - odd };
            for j in 0..n {
                let x = 2.132 + 0.226 * (j as f32 + 0.5 * odd as f32);
                let y = 0.303 + 0.195 * row as f32 + self.r(-0.013, 0.013);
                let z = self.r(0.937, 1.038);
                self.log(vec3(x, y, 0.416), vec3(x, y, z), 0.113);
            }
            let n = if row == 3 { 4 } else { 6 - odd };
            for j in 0..n {
                let z = -0.849 + 0.221 * (j as f32 + 0.5 * odd as f32);
                let y = 0.302 + 0.189 * row as f32 + self.r(-0.008, 0.008);
                let x0 = if (-0.575..=0.175).contains(&z) {
                    2.356
                } else {
                    2.087
                };
                let x1 = self.r(2.944, 3.086);
                self.log(vec3(x0, y, z), vec3(x1, y, z), 0.108);
            }
        }
    }
    fn log(&mut self, a: Vec3, b: Vec3, r: f32) {
        let n = (b - a).normalize();
        let (u, v) = n.any_orthonormal_pair();
        let r = r * self.r(0.965, 1.076);
        let bark = self.patina(0x714a2d, 0.13);
        self.m.cylinder(a, b, r, r * 0.987, 9, bark, Mat::Bark);
        let center = b + n * 0.004;
        let c = self.patina(0xe8b77a, 0.103);
        let offset = vec2(self.r(-0.019, 0.019), self.r(-0.019, 0.019));
        let point = |angle: f32, size: f32| {
            let uv = vec2(angle.cos(), angle.sin()) * size * r;
            V::new(
                center + u * uv.x + v * uv.y,
                n,
                uv + offset,
                c,
                Mat::EndGrain,
            )
        };
        for k in 0..9 {
            let theta = TAU * k as f32 / 9.;
            self.m.tri(
                point(0., 0.),
                point(theta, 0.856),
                point(theta + TAU / 9., 0.856),
            );
        }
        let angle = self.r(0., TAU);
        self.m.face(
            point(angle, 0.19).p + n * 0.002,
            point(angle + 0.041, 0.81).p + n * 0.002,
            point(angle - 0.042, 0.79).p + n * 0.002,
            rgb(0x93603b),
            Mat::EndGrain,
        );
    }

    pub(super) fn shed(&mut self) {
        let (w, d) = (1.125, 0.975);
        let roof = Roof {
            span: 1.207,
            run: 1.373,
            top: 3.051,
            fall: 1.013,
            rows: 5,
            cols: 9,
            clay: 0xb08051,
        };
        let y = roof.eave(w);
        self.plinth(w, d, 0.269, 2, FIELD);
        self.block(
            Y * (y * 0.5),
            vec3(2. * w - 0.047, y, 2. * d - 0.047),
            0x63442e,
            Mat::Wood,
        );
        for side in [-1., 1.] {
            for z in [-d, d] {
                self.board(
                    vec3(w * side, (y + 0.217) * 0.5, z),
                    vec3(0.137, y - 0.125, 0.141),
                    BEAM,
                );
            }
            self.at(X * w * side, FRAC_PI_2 * side, |s| {
                s.siding(d, y, false);
                s.board(vec3(0., y - 0.05, 0.053), vec3(2. * d, 0.13, 0.105), BEAM);
                if side < 0. {
                    s.window(vec3(0.017, 1.284, 0.), 0.57, 0.632, HONEY, false, false);
                } else {
                    s.beam(
                        vec3(-0.901, 0.44, 0.05),
                        vec3(0.901, y - 0.155, 0.05),
                        0.078,
                        0.12,
                        OAK,
                    );
                }
            });
        }
        self.at(Z * d, 0., |s| {
            s.siding(w, y, true);
            s.door(1.132, 1.889, Door::Shed, 0xbb8051);
            s.ivy(vec3(-0.978, 0.134, 0.125), 0.992, 0.082, 2);
            s.hay_tools();
            s.produce_crate(vec3(1.503, -0.076, 0.077));
        });
        self.at(-Z * d, PI, |s| {
            s.siding(w, y, true);
            s.beam(
                vec3(-1.017, 0.38, 0.067),
                vec3(1.009, y - 0.184, 0.067),
                0.081,
                0.119,
                BEAM,
            );
            s.beam(
                vec3(1.018, 0.38, 0.077),
                vec3(-1.006, y - 0.18, 0.078),
                0.079,
                0.118,
                OAK,
            );
            s.ivy(vec3(-1.004, 0.132, 0.119), 1.475, 0.33, 3);
        });
        self.at(Vec3::ZERO, FRAC_PI_2, |s| roof.shake_pair(s));
    }
    fn siding(&mut self, w: f32, top: f32, gable: bool) {
        let n = (w * 2. / 0.164).round() as usize;
        let width = 2. * w / n as f32;
        for i in 0..n {
            let x = -w + width * (i as f32 + 0.5);
            let y = top
                + if gable {
                    0.836 * (1. - x.abs() / w)
                } else {
                    0.
                };
            let z = self.r(-0.009, 0.007);
            let c = [0xb58556, 0xbe8b59, 0xa7784c, 0xb9804b, 0xc3905d][i % 5];
            self.board(
                vec3(x, (y + 0.224) * 0.5, z),
                vec3(width - 0.005, y - 0.224, 0.085),
                c,
            );
        }
        self.board(vec3(0., 0.263, 0.036), vec3(w * 2., 0.111, 0.113), OAK);
        if gable {
            self.board(
                vec3(0., top, 0.063),
                vec3(w * 2. + 0.107, 0.144, 0.136),
                OAK,
            );
            for sign in [-1., 1.] {
                self.beam(
                    vec3(w * sign, top, 0.064),
                    vec3(0., top + 0.812, 0.064),
                    0.108,
                    0.145,
                    BEAM,
                );
            }
            // A louvred opening under the ridge.
            self.block(
                vec3(0., top + 0.289, 0.061),
                vec3(0.445, 0.283, 0.045),
                0x49351f,
                Mat::Wood,
            );
            for k in 0..3 {
                self.m.block(
                    vec3(0., top + 0.197 + k as f32 * 0.089, 0.11),
                    vec3(0.401, 0.061, 0.085),
                    Quat::from_rotation_x(0.39),
                    rgb(OAK),
                    Mat::Wood,
                );
            }
            for sign in [-1., 1.] {
                self.board(
                    vec3(sign * 0.231, top + 0.285, 0.09),
                    vec3(0.043, 0.317, 0.071),
                    BEAM,
                );
            }
        }
    }
    fn hay_tools(&mut self) {
        self.at(vec3(-1.176, 0., -0.533), -FRAC_PI_2, |s| {
            for sign in [-1., 1.] {
                let foot = vec3(sign * 0.237, 0.065, 0.338);
                let handle = vec3(sign * 0.262, 1.31, 0.092);
                s.round(foot + Y * 0.047, handle, 0.021, 0xbc8756, Mat::Wood);
                if sign < 0. {
                    let c = rgb(0x77776b);
                    let mid = foot + Y * 0.172 - Z * 0.047;
                    let a = mid - X * 0.118;
                    let b = mid + X * 0.118;
                    s.m.quad(
                        a,
                        b,
                        b - Y * 0.154 - Z * 0.026,
                        a - Y * 0.154 - Z * 0.026,
                        c,
                        Mat::Metal,
                    );
                    s.m.face(
                        a - Y * 0.154 - Z * 0.026,
                        b - Y * 0.154 - Z * 0.026,
                        foot - Y * 0.087,
                        c,
                        Mat::Metal,
                    );
                    s.round(
                        handle - X * 0.104,
                        handle + X * 0.104,
                        0.023,
                        BEAM,
                        Mat::Wood,
                    );
                } else {
                    s.board(foot + Y * 0.066, vec3(0.398, 0.059, 0.074), HONEY);
                    for j in -3..=3 {
                        let p = foot + X * (0.055 * j as f32);
                        s.round(
                            p + Y * 0.065,
                            p - Y * 0.089 + Z * 0.019,
                            0.009,
                            0x79624a,
                            Mat::Metal,
                        );
                    }
                }
            }
        });
    }
    fn produce_crate(&mut self, p: Vec3) {
        self.at(p, -0.163, |s| {
            for side in 0..4 {
                s.at(Vec3::ZERO, side as f32 * FRAC_PI_2, |s| {
                    s.board(vec3(-0.242, 0.221, 0.242), vec3(0.075, 0.449, 0.075), OAK);
                    s.board(vec3(0.024, 0.442, 0.279), vec3(0.561, 0.041, 0.07), OAK);
                    for i in 0..3 {
                        let y = 0.076 + 0.143 * i as f32;
                        s.board(vec3(0., y, 0.289), vec3(0.573, 0.121, 0.049), HONEY);
                        for sign in [-1., 1.] {
                            s.nail(vec3(0.241 * sign, y, 0.314), 0.011);
                        }
                    }
                });
            }
            s.board(Y * 0.028, vec3(0.516, 0.062, 0.512), BEAM);
        });
    }
}

impl Shop<'_> {
    /// Complete lower storey in masonry, stiff upper box tenoned into the
    /// continuous sill. The joists project beyond the stonework.
    pub(super) fn guildhall(&mut self) {
        let (w, d) = (2.25, 1.775);
        let roof = Roof {
            span: d + 0.337,
            run: w + 0.342,
            top: 5.779,
            fall: 1.787,
            rows: 7,
            cols: 11,
            clay: 0xc36a4b,
        };
        let eave = roof.eave(w);
        let sill = 2.344;
        let lime = 0xf0cea0;
        self.plinth(w - 0.095, d - 0.095, sill - 0.022, 8, 0xc9b29a);
        self.walls(w, d, sill - 0.032, eave, lime);
        for sign in [-1., 1.] {
            let back = if sign > 0. { 0. } else { PI };
            self.at(Z * d * sign, back, |s| {
                s.gable(roof, w, lime, true);
                s.timber_box(w, sill, eave);
                s.window(vec3(0., 3.314, 0.), 0.815, 0.838, 0xb27445, true, true);
                if sign > 0. {
                    s.door(1.054, 2.034, Door::Round, 0xac683a);
                    s.lantern(vec3(1.379, 2.023, 0.047));
                    s.tub(vec3(-1.307, -0.071, 0.404));
                    s.tub(vec3(1.476, -0.053, 0.367));
                } else {
                    s.window(vec3(-0.876, 1.289, 0.), 0.758, 0.824, 0x668370, true, false);
                    s.window(vec3(0.876, 1.289, 0.), 0.758, 0.824, 0x668370, true, false);
                    s.ivy(vec3(1.871, 0.103, 0.113), 2.415, -0.312, 3);
                }
            });
            self.at(X * w * sign, FRAC_PI_2 * sign, |s| {
                s.timber_box(d, sill, eave);
                s.window(vec3(0., 3.322, 0.), 0.759, 0.839, 0x946341, true, sign < 0.);
                s.window(vec3(0., 1.275, 0.), 0.791, 0.881, 0xab7547, true, true);
                if sign > 0. {
                    s.ivy(vec3(1.457, 0.09, 0.113), 1.702, -0.285, 2);
                }
            });
        }
        self.at(Vec3::ZERO, FRAC_PI_2, |s| roof.pair(s));
        self.chimney(vec3(-1.342, 0., -0.679), 4.138, 5.926, 0.551, 0);
    }
    fn timber_box(&mut self, w: f32, sill: f32, high: f32) {
        self.board(
            vec3(0., sill, 0.036),
            vec3(w * 2. + 0.177, 0.183, 0.172),
            BEAM,
        );
        self.board(
            vec3(0., sill + 0.102, 0.072),
            vec3(w * 2. + 0.192, 0.048, 0.145),
            OAK,
        );
        let height = high - sill;
        for sign in [-1., 1.] {
            let x = sign * 0.934;
            self.board(
                vec3(x, (sill + high) * 0.5, 0.035),
                vec3(0.119, height - 0.033, 0.132),
                OAK,
            );
            self.beam(
                vec3(x, sill + 0.081, 0.041),
                vec3(sign * (w - 0.035), high - 0.092, 0.041),
                0.111,
                0.139,
                BEAM,
            );
            for k in [x, sign * (w - 0.143)] {
                self.board(
                    vec3(k, sill - 0.108, 0.054),
                    vec3(0.139, 0.226, 0.191),
                    BEAM,
                );
                self.nail(vec3(k, sill, 0.161), 0.024);
            }
        }
    }

    /// A broader, lower gable, barn doors and the attached pottery bay. The
    /// half-depth side roof leaves a clear view of the pair of kitchen windows.
    pub(super) fn farm(&mut self) {
        let (w, d) = (2.675, 1.825);
        let roof = Roof {
            span: d + 0.359,
            run: w + 0.353,
            top: 4.219,
            fall: 1.839,
            rows: 8,
            cols: 12,
            clay: 0xdb8058,
        };
        let y = roof.eave(w);
        let lime = 0xf6dfb6;
        self.plinth(w, d, 0.376, 2, 0xbda795);
        self.walls(w, d, 0.311, y, lime);
        self.quoins(w, d, 0.388, y, 7);
        for sign in [-1., 1.] {
            self.at(Z * d * sign, if sign > 0. { 0. } else { PI }, |s| {
                s.gable(roof, w, lime, false);
                for side in [-1., 1.] {
                    s.board(
                        vec3(side * 0.543, y + 0.589, 0.034),
                        vec3(0.101, 1.256, 0.116),
                        OAK,
                    );
                    s.beam(
                        vec3(side * 1.381, y + 0.04, 0.032),
                        vec3(side * 0.569, y + 0.702, 0.032),
                        0.085,
                        0.084,
                        OAK,
                    );
                }
                s.window(
                    vec3(0., y + 0.461, 0.),
                    0.472,
                    0.542,
                    0xbb7949,
                    false,
                    false,
                );
                if sign > 0. {
                    s.door(1.612, 2.223, Door::Barn, 0xb7783f);
                    s.ivy(vec3(-2.311, y + 0.044, 0.148), -0.863, 0.134, 2);
                    s.window(vec3(-1.779, 1.291, 0.), 0.623, 0.713, 0xab6a3b, true, false);
                    s.tub(vec3(-1.917, -0.096, 0.459));
                    s.window(vec3(1.777, 1.266, 0.), 0.639, 0.736, 0xb27645, true, true);
                } else {
                    for side in [-1., 1.] {
                        s.window(
                            vec3(side * 1.152, 1.333, 0.),
                            0.883,
                            0.894,
                            0xaf7745,
                            true,
                            false,
                        );
                    }
                }
                s.chips(-2.09, -1.221, 0.552, 6);
                s.chips(1.089, 2.306, 0.522, 5);
            });
            self.at(X * w * sign, FRAC_PI_2 * sign, |s| {
                s.board(vec3(0., y - 0.082, 0.028), vec3(2. * d, 0.124, 0.142), OAK);
                if sign > 0. {
                    s.window(vec3(-1.022, 1.316, 0.), 0.596, 0.672, 0xa87347, true, false);

                    s.pottery_bay();
                } else {
                    for x in [-0.796, 0.796] {
                        s.window(vec3(x, 1.278, 0.), 0.621, 0.776, 0xab6841, true, false);
                    }
                    s.ivy(vec3(1.523, 0.203, 0.102), 1.911, -0.271, 2);
                }
                s.chips(-1.381, 1.506, 0.482, 8);
            });
        }
        self.at(Vec3::ZERO, FRAC_PI_2, |s| roof.pair(s));
        self.chimney(vec3(0.971, 0., -0.737), 3.192, 4.256, 0.544, 2);
    }

    fn quoins(&mut self, w: f32, d: f32, bottom: f32, top: f32, n: usize) {
        let h = (top - bottom) / n as f32;
        for sx in [-1., 1.] {
            for sz in [-1., 1.] {
                for i in 0..n {
                    let (a, b) = if i % 2 == 0 {
                        (0.355, 0.252)
                    } else {
                        (0.252, 0.355)
                    };
                    let p = vec3(
                        sx * (w + 0.096 - a * 0.5),
                        bottom + h * (i as f32 + 0.5),
                        sz * (d + 0.096 - b * 0.5),
                    );
                    self.stone(p, vec3(a, h - 0.005, b), 0xd3bca1);
                }
            }
        }
    }
    fn pottery_bay(&mut self) {
        self.at(X * 0.772, 0., |s| {
            let roof = Roof {
                span: 1.138,
                run: 1.291,
                top: 2.054,
                fall: 0.499,
                rows: 4,
                cols: 7,
                clay: 0xca6340,
            };
            roof.pitch(s);
            s.board(vec3(0., 1.515, 1.106), vec3(2.184, 0.129, 0.133), OAK);
            for sign in [-1., 1.] {
                let x = sign * 0.983;
                s.board(vec3(x, 0.722, 1.116), vec3(0.138, 1.711, 0.131), OAK);
                s.beam(
                    vec3(x, 1.112, 1.114),
                    vec3(x, 1.708, 0.598),
                    0.092,
                    0.099,
                    OAK,
                );
                s.beam(
                    vec3(x, 1.141, 1.113),
                    vec3(x * 0.66, 1.503, 1.113),
                    0.095,
                    0.097,
                    BEAM,
                );
            }
            s.cooper(vec3(-0.562, -0.022, 0.511), 0.301, 0.827, false, false);
            s.cooper(vec3(0.554, -0.041, 0.707), 0.283, 0.698, false, false);
            let p = vec3(-0.021, -0.067, 0.732);
            let profile = [
                (0., 0.14),
                (0.106, 0.179),
                (0.306, 0.216),
                (0.438, 0.175),
                (0.534, 0.082),
                (0.587, 0.105),
            ];
            for pair in profile.windows(2) {
                let (a, r) = pair[0];
                let (b, t) = pair[1];
                s.m.cylinder(p + Y * a, p + Y * b, r, t, 16, rgb(0xbc7549), Mat::Tile);
            }
            s.ring(
                p + Y * 0.586,
                X * 0.101,
                Z * 0.101,
                0.018,
                0xdba473,
                Mat::Tile,
            );
            s.round(p + Y * 0.586, p + Y * 0.59, 0.088, 0x503024, Mat::Tile);
            s.ring(
                p + vec3(0.132, 0.455, 0.),
                X * 0.092,
                Y * 0.114,
                0.022,
                0xb6633a,
                Mat::Tile,
            );
        });
    }
}

impl Shop<'_> {
    pub(super) fn loft_house(&mut self) {
        let (w, d) = (2.15, 1.71);
        let roof = Roof {
            span: w + 0.302,
            run: d + 0.319,
            top: 5.681,
            fall: 1.714,
            rows: 7,
            cols: 13,
            clay: 0xc96c49,
        };
        let eave = roof.eave(d);
        let lime = 0xf4d5aa;
        self.plinth(w, d, 0.466, 2, 0xc8b59f);
        self.walls(w, d, 0.396, eave, lime);
        self.quoins(w, d, 0.456, eave, 11);
        for sign in [-1., 1.] {
            self.at(X * w * sign, FRAC_PI_2 * sign, |s| {
                s.gable(roof, d, lime, true);
                s.board(
                    vec3(0., 2.267, 0.031),
                    vec3(d * 2. + 0.215, 0.122, 0.171),
                    OAK,
                );
                for y in [1.273, 3.274] {
                    s.window(
                        vec3(0., y, 0.),
                        0.81,
                        0.835,
                        0xb87945,
                        true,
                        sign > 0. && y < 2.,
                    );
                }
                s.chips(-1.271, 1.258, 0.591, 7);
            });
        }
        self.at(Z * d, 0., |s| {
            s.door(0.958, 2.038, Door::Round, 0xaa6a3d);
            s.tub(vec3(-1.131, -0.068, 0.543));
            for sign in [-1., 1.] {
                s.window(
                    vec3(sign * 1.333, 1.334, 0.),
                    0.58,
                    0.766,
                    0xad7541,
                    true,
                    true,
                );
                s.window(
                    vec3(sign * 1.463, 3.291, 0.),
                    0.591,
                    0.747,
                    0xab7548,
                    false,
                    true,
                );
                s.chips(sign * 1.307, sign * 1.673, 0.569, 4);
            }
            s.balcony();
        });
        self.at(-Z * d, PI, |s| {
            s.board(
                vec3(0., 2.267, 0.031),
                vec3(w * 2. + 0.215, 0.122, 0.171),
                OAK,
            );
            for x in [-0.924, 0.924] {
                s.window(vec3(x, 1.313, 0.), 0.743, 0.842, 0xa86a3d, true, false);
                s.window(vec3(x, 3.284, 0.), 0.771, 0.782, 0xb7754b, true, false);
            }
            s.ivy(vec3(-1.817, 0.182, 0.124), 2.307, 0.288, 3);
        });
        roof.pair(self);
        self.chimney(vec3(1.499, 0., -0.659), 4.299, 5.893, 0.571, 1);
        for x in [-1.106, 1.106] {
            self.at(X * x, 0., |s| s.dormer());
        }
    }
    fn dormer(&mut self) {
        let roof = Roof {
            span: 0.656,
            run: 0.513,
            top: 5.466,
            fall: 0.377,
            rows: 3,
            cols: 6,
            clay: 0xc4593e,
        };
        let y = roof.eave(0.392);
        for side in [-1., 1.] {
            let x = 0.397 * side;
            self.m.quad(
                vec3(x, 4.347, 1.527),
                vec3(x, y, 1.527),
                vec3(x, y, 0.602),
                vec3(x, 4.347, 0.602),
                rgb(0xab7142),
                Mat::Wood,
            );
            self.board(vec3(x, 4.744, 1.529), vec3(0.074, 0.798, 0.084), OILED);
        }
        self.at(vec3(0., 0., 1.517), 0., |s| {
            s.render(0.394, 4.33, y, 0xe0be88);
            s.gable(roof, 0.395, 0xc68a58, false);
            s.window(vec3(0., 4.841, 0.), 0.427, 0.425, HONEY, false, false);
        });
        self.at(Z * 1.021, FRAC_PI_2, |s| roof.pair(s));
    }
    fn balcony(&mut self) {
        let h = 2.381;
        // Glazed upper door and projecting floor joists.
        self.board(vec3(0., h + 0.781, 0.033), vec3(0.801, 1.533, 0.088), OILED);
        for i in -2..=2 {
            self.board(
                vec3(i as f32 * 0.137, h + 0.769, 0.083),
                vec3(0.132, 1.503, 0.054),
                0xb27642,
            );
        }
        self.window(vec3(0., h + 0.973, 0.092), 0.551, 0.711, OAK, false, false);
        self.pull(vec3(0.236, h + 0.492, 0.118));
        self.board(vec3(0., h - 0.102, 0.041), vec3(4.5, 0.142, 0.152), BEAM);
        for i in -3..=3 {
            self.board(
                vec3(0., h - 0.047, 0.476 + i as f32 * 0.129),
                vec3(2.011, 0.089, 0.124),
                0xb07440,
            );
        }
        for sign in [-1., 1.] {
            let x = sign * 0.866;
            self.board(vec3(x, h - 0.121, 0.472), vec3(0.142, 0.14, 1.021), OAK);
            self.beam(
                vec3(x, h - 0.649, 0.051),
                vec3(x, h - 0.137, 0.731),
                0.115,
                0.142,
                BEAM,
            );
            self.board(vec3(x, h + 0.704, 0.849), vec3(0.112, 1.535, 0.119), OAK);
            for k in 1..=3 {
                self.board(
                    vec3(x, h + 0.379, 0.206 * k as f32),
                    vec3(0.058, 0.754, 0.059),
                    OAK,
                );
            }
            self.board(vec3(x, h + 0.692, 0.449), vec3(0.103, 0.101, 0.913), HONEY);
        }
        self.board(vec3(0., h - 0.042, 0.957), vec3(2.048, 0.148, 0.098), OAK);
        for j in -4..=4 {
            let p = vec3(j as f32 * 0.178, h + 0.37, 0.867);
            self.board(p, vec3(0.058, 0.656, 0.059), OAK);
            self.board(p + Y * 0.152, vec3(0.083, 0.071, 0.079), HONEY);
        }
        self.board(vec3(0., h + 0.702, 0.866), vec3(1.944, 0.105, 0.119), HONEY);
        self.board(vec3(0., h + 0.077, 0.866), vec3(1.898, 0.081, 0.073), OAK);
        let roof = Roof {
            span: 0.802,
            run: 1.033,
            top: 4.685,
            fall: 0.811,
            rows: 5,
            cols: 6,
            clay: 0xc1613d,
        };
        self.at(Z * 0.372, FRAC_PI_2, |s| roof.pair(s));
        let y = roof.eave(0.862);
        self.board(vec3(0., y, 0.869), vec3(1.887, 0.151, 0.132), OAK);
        for sign in [-1., 1.] {
            self.beam(
                vec3(sign * 0.871, y - 0.388, 0.857),
                vec3(sign * 0.468, y - 0.011, 0.851),
                0.085,
                0.096,
                OAK,
            );
            self.beam(
                vec3(sign * 0.903, y, 0.869),
                vec3(0., 4.568, 0.869),
                0.116,
                0.126,
                BEAM,
            );
        }
        self.board(
            vec3(0., (4.568 + y) * 0.5, 0.877),
            vec3(0.115, 4.56 - y, 0.108),
            OAK,
        );
        for sign in [-1., 1.] {
            self.beam(
                vec3(0., y - 0.003, 0.866),
                vec3(sign * 0.429, 4.288, 0.866),
                0.085,
                0.073,
                OAK,
            );
        }
    }
}
