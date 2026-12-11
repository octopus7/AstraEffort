use super::*;

#[derive(Clone, Copy, PartialEq)]
pub(super) enum Door {
    Cottage,
    Shed,
    Round,
    Barn,
}

impl Shop<'_> {
    // Cut each voussoir as a battered stone then fan it around the intrados.
    // Radial planes meet edge to edge, including through the depth of the arch.
    #[allow(clippy::too_many_arguments)]
    pub(super) fn arch(
        &mut self,
        origin: Vec3,
        r: f32,
        band: f32,
        depth: f32,
        color: u32,
        material: Mat,
        count: usize,
    ) {
        let da = PI / count as f32;
        for i in 0..count {
            let theta = (i as f32 + 0.5) * da;
            let key = i == count / 2;
            let height = band * if key { 1.206 } else { 1. };
            let (sin, cos) = theta.sin_cos();
            let outward = vec3(cos, sin, 0.);
            let tangent = vec3(sin, -cos, 0.);
            let first = self.m.vertices.len();
            self.ashlar(
                Vec3::ZERO,
                vec3(
                    da * (r + height * 0.5) - 0.003,
                    height,
                    depth + if key { 0.038 } else { 0. },
                ),
                if key && material != Mat::Brick {
                    0xd9be9d
                } else {
                    color
                },
                material,
                0.085,
            );
            for v in &mut self.m.vertices[first..] {
                let p = Vec3::from_array(v.p);
                let n = Vec3::from_array(v.n);
                let scale = (p.y + r + height * 0.5) / (r + height * 0.5);
                v.p =
                    (origin + tangent * p.x * scale + outward * (p.y + r + height * 0.5) + Z * p.z)
                        .to_array();
                v.n = (tangent * n.x + outward * n.y + Z * n.z)
                    .normalize()
                    .to_array();
            }
        }
    }

    pub(super) fn pull(&mut self, p: Vec3) {
        let c = rgb(IRON);
        for sign in [-1., 1.] {
            let a = p + Y * (0.101 * sign);
            let b = p + Y * (0.028 * sign) + X * 0.046;
            let d = p + Y * (0.028 * sign) - X * 0.046;
            self.m.face(a, b, d, c, Mat::Metal);
            self.nail(p + Y * (0.063 * sign), 0.008);
        }
        self.block(p, vec3(0.084, 0.071, 0.017), IRON, Mat::Metal);
        self.round(p, p + Z * 0.048, 0.024, RUST, Mat::Metal);
        self.ring(
            p + Z * 0.047 - Y * 0.041,
            X * 0.05,
            Y * 0.063 - Z * 0.009,
            0.0105,
            0x393935,
            Mat::Metal,
        );
    }
    fn strap(&mut self, p: Vec3, side: f32, length: f32) {
        let a = p + side * X * length;
        self.block((p + a) * 0.5, vec3(length, 0.046, 0.013), IRON, Mat::Metal);
        self.m.face(
            a + Y * 0.047,
            a + X * side * 0.065,
            a - Y * 0.047,
            rgb(IRON),
            Mat::Metal,
        );
        self.round(p - Y * 0.073, p + Y * 0.073, 0.018, IRON, Mat::Metal);
        for f in [0.12, 0.77] {
            self.nail(p.lerp(a, f) + Z * 0.006, 0.011);
        }
    }

    /// Door origin is centred on the finished facade, y=0 at the foot of
    /// the foundation. The plinth is proud of the render by about 8 cm.
    pub(super) fn door(&mut self, width: f32, height: f32, kind: Door, color: u32) {
        let arched = matches!(kind, Door::Round | Door::Barn);
        let r = width * 0.5;
        let floor = 0.176;
        let spring = if arched { height - r } else { height };
        let jamb = if arched { 0.21 } else { 0.119 };
        let shadow = 0x503623;
        let z = 0.152;
        self.stone(
            vec3(0., -0.068, 0.339),
            vec3(width + 0.451, 0.328, 0.701),
            0xb9aa98,
        );
        self.stone(
            vec3(0., 0.112, 0.208),
            vec3(width + 0.247, 0.135, 0.454),
            0xcdb59b,
        );
        self.block(
            vec3(0., (spring + floor) * 0.5, 0.102),
            vec3(width + 0.11, spring - floor, 0.127),
            shadow,
            Mat::Wood,
        );
        if arched {
            // Backing board is a semicircle, not a square protruding above the arch.
            let p = vec3(0., spring, 0.162);
            let rim = |i: usize| {
                let a = PI * i as f32 / 20.;
                p + vec3(a.cos(), a.sin(), 0.) * (r + 0.045)
            };
            for i in 0..20 {
                self.m.face(p, rim(i), rim(i + 1), rgb(shadow), Mat::Wood);
            }
        }
        let n = if matches!(kind, Door::Shed | Door::Barn) {
            8
        } else {
            6
        };
        let w = width / n as f32;
        for i in 0..n {
            let x = -r + w * (i as f32 + 0.5);
            let head = if arched {
                spring + ((r + 0.027).powi(2) - x * x).sqrt()
            } else {
                spring
            };
            let depth = self.r(-0.0018, 0.0018);
            let bottom = floor + self.r(0.001, 0.008);
            self.board(
                vec3(x, (head + bottom) * 0.5, z + depth),
                vec3(w - 0.004, head - bottom, 0.072),
                color,
            );
            if arched && (x.abs() > 0.3 * r) {
                // Triangular tongues tuck the short ends under the stone voussoirs.
                let sign = x.signum();
                let edge = x - w * 0.5 * sign;
                let y = spring + ((r + 0.038).powi(2) - edge * edge).sqrt();
                self.m.face(
                    vec3(x, head - 0.019, z + depth + 0.035),
                    vec3(edge, y, z + depth + 0.035),
                    vec3(edge, head - 0.019, z + depth + 0.035),
                    rgb(color),
                    Mat::Wood,
                );
            }
        }
        if arched {
            let masonry = 0xcdb398;
            self.arch(
                vec3(0., spring, 0.139),
                r - 0.017,
                jamb,
                0.229,
                masonry,
                Mat::Stone,
                11,
            );
            for sign in [-1., 1.] {
                let n = ((spring - 0.082) / 0.28).round() as usize;
                let h = (spring - 0.082) / n as f32;
                for i in 0..n {
                    let w = jamb + if i % 2 == 0 { 0.038 } else { 0. };
                    let y = 0.082 + h * (i as f32 + 0.5);
                    self.stone(
                        vec3(sign * (r - 0.016 + w * 0.5), y, 0.139),
                        vec3(w, h - 0.004, 0.226),
                        masonry,
                    );
                }
                self.stone(
                    vec3(sign * (r + 0.078), spring - 0.017, 0.151),
                    vec3(0.258, 0.082, 0.267),
                    0xc6ad91,
                );
            }
        } else {
            for sign in [-1., 1.] {
                let y = (height + 0.117) * 0.5;
                self.board(
                    vec3(sign * (r + 0.038), y, 0.157),
                    vec3(jamb, height - 0.112, 0.177),
                    OAK,
                );
            }
            self.board(
                vec3(0., height + 0.036, 0.154),
                vec3(width + 0.369, 0.17, 0.201),
                BEAM,
            );
            self.board(
                vec3(0., height + 0.132, 0.141),
                vec3(width + 0.422, 0.046, 0.246),
                OAK,
            );
            for sign in [-1., 1.] {
                self.nail(vec3(sign * (r + 0.063), height + 0.035, 0.256), 0.022);
            }
        }
        if kind == Door::Shed {
            let lo = floor + 0.267;
            let hi = spring - 0.271;
            for y in [lo, hi] {
                self.board(
                    vec3(0., y, 0.218),
                    vec3(width - 0.047, 0.117, 0.074),
                    0xac7443,
                );
                self.nail(vec3(-r + 0.109, y, 0.253), 0.017);
                self.strap(vec3(r - 0.017, y, 0.261), -1., width * 0.229);
            }
            self.beam(
                vec3(-r + 0.074, lo + 0.042, 0.215),
                vec3(r - 0.072, hi - 0.042, 0.215),
                0.072,
                0.123,
                HONEY,
            );
            let latch = vec3(-r + 0.119, 1.076, 0.197);
            self.tube(
                &[
                    latch,
                    latch + Z * 0.055,
                    latch + Z * 0.067 - Y * 0.124,
                    latch - Y * 0.146,
                ],
                0.016,
                7,
                IRON,
                Mat::Metal,
            );
            for p in [latch, latch - Y * 0.146] {
                self.round(p - Z * 0.024, p + Z * 0.022, 0.029, IRON, Mat::Metal);
            }
            return;
        }
        self.board(
            vec3(-0.016, (floor + height) * 0.5, 0.186),
            vec3(0.039, height - floor, 0.041),
            BEAM,
        );
        for sign in [-1., 1.] {
            let lower = floor + 0.228;
            let high = spring - 0.169;
            for y in [lower, high] {
                if kind != Door::Round || y == lower {
                    self.board(
                        vec3(sign * (r * 0.5 + 0.009), y, 0.211),
                        vec3(r - 0.054, 0.079, 0.061),
                        OAK,
                    );
                    self.nail(vec3(sign * 0.078, y, 0.242), 0.011);
                }
                if kind == Door::Barn {
                    self.strap(vec3(sign * (r - 0.022), y, 0.248), -sign, r * 0.417);
                } else if y == lower || kind == Door::Cottage {
                    self.nail(vec3(sign * (r - 0.096), y, 0.243), 0.013);
                }
            }
            self.pull(vec3(sign * r * 0.451, 1.053, 0.198));
        }
    }

    /// Centre of the opening in elevation, outside face of plaster in depth.
    pub(super) fn window(
        &mut self,
        p: Vec3,
        w: f32,
        h: f32,
        c: u32,
        shutters: bool,
        flowers: bool,
    ) {
        self.at(p, 0., |s| {
            let x = w * 0.5;
            let y = h * 0.5;
            let timber = if w < 0.67 { 0.063 } else { 0.086 };
            let depth = 0.133;
            s.block(
                Z * 0.035,
                vec3(w + 0.116, h + 0.116, 0.075),
                0x553821,
                Mat::Wood,
            );
            // Four individual recessed blue-green panes, darker under the head.
            for a in [-1., 1.] {
                for b in [-1., 1.] {
                    let pane = if b < 0. { 0x377363 } else { 0x468588 };
                    let p = vec3(a * w * 0.25, b * h * 0.25, 0.081);
                    let u = X * (x * 0.5 - 0.013);
                    let v = Y * (y * 0.5 - 0.013);
                    let vertex = |i: f32, j: f32| {
                        let n = vec3(-0.039 * a, -0.026 * b, 1.).normalize();
                        let glass = rgb(pane) * (0.97 - 0.094 * j);
                        V::new(
                            p + i * u + j * v,
                            n,
                            vec2(i, j) * 0.5 + 0.5,
                            glass,
                            Mat::Glass,
                        )
                    };
                    s.m.panel([
                        vertex(-1., -1.),
                        vertex(1., -1.),
                        vertex(1., 1.),
                        vertex(-1., 1.),
                    ]);
                }
            }
            s.board(Z * 0.103, vec3(0.048, h + 0.046, 0.052), HONEY);
            s.board(Z * 0.106, vec3(w + 0.01, 0.045, 0.055), HONEY);
            for sign in [-1., 1.] {
                s.board(
                    vec3(sign * (x + timber * 0.43), 0., 0.09),
                    vec3(timber, h + 0.031, depth),
                    OAK,
                );
                s.board(
                    vec3(0., sign * (y + 0.029), 0.098),
                    vec3(w + timber * 2.65, timber * 1.24, 0.183),
                    OAK,
                );
            }
            s.board(
                vec3(0., -y - 0.086, 0.116),
                vec3(w + 0.308, 0.054, 0.24),
                HONEY,
            );
            if shutters {
                let sw = (w * 0.405).clamp(0.208, 0.361);
                for sign in [-1., 1.] {
                    let angle = -sign * s.r(0.044, 0.198);
                    s.at(vec3(sign * (x + timber + 0.03), 0., 0.105), angle, |s| {
                        for k in 0..3 {
                            let x = sign * sw * ((k as f32 + 0.5) / 3.);
                            let len = h + s.r(-0.029, 0.01);
                            s.board(vec3(x, 0., 0.), vec3(sw / 3. - 0.004, len, 0.053), c);
                        }
                        for sy in [-1., 1.] {
                            let y = h * 0.321 * sy;
                            s.board(
                                vec3(sw * 0.5 * sign, y, 0.046),
                                vec3(sw + 0.014, 0.062, 0.044),
                                c,
                            );
                            s.round(
                                vec3(0., y - 0.054, 0.055),
                                vec3(0., y + 0.054, 0.055),
                                0.014,
                                IRON,
                                Mat::Metal,
                            );
                            s.nail(vec3(sw * 0.844 * sign, y, 0.068), 0.011);
                        }
                    });
                }
            }
            if flowers {
                s.planter(vec3(0., -y - 0.083, 0.251), w + 0.158);
            } else if w > 0.79 {
                for sign in [-1., 1.] {
                    s.beam(
                        vec3(sign * w * 0.352, -y - 0.192, 0.037),
                        vec3(sign * w * 0.352, -y - 0.117, 0.203),
                        0.08,
                        0.064,
                        BEAM,
                    );
                }
            }
        });
    }

    pub(super) fn leaf(&mut self, root: Vec3, tip: Vec3, broad: f32, color: u32, ivy: bool) {
        let d = tip - root;
        let c = self.patina(color, 0.123);
        let side = if ivy { d.cross(Z) } else { d.cross(Y) }.normalize_or_zero();
        let normal = side.cross(d.normalize()).normalize_or_zero();
        let desc = |t: f32, u: f32, r: f32| {
            let p = root + t * d + side * u * broad + normal * broad * r;
            let n =
                (normal + side * u * 0.52 + d.normalize() * (t - 0.45) * 0.43).normalize_or_zero();
            V::new(
                p,
                n,
                vec2(0.5 + 0.49 * u, t),
                c * (0.79 + 0.31 * t),
                Mat::Leaf,
            )
        };
        let rib = desc(0.395, 0., 0.36);
        if ivy {
            // Overlapping rounded shoulder lobes with a folded midrib.
            for sign in [-1., 1.] {
                let half = [
                    desc(0., 0., 0.),
                    desc(-0.072, sign * 0.534, 0.072),
                    desc(0.021, sign * 0.869, 0.105),
                    desc(0.213, sign * 0.996, 0.061),
                    desc(0.503, sign * 0.855, -0.071),
                    desc(0.768, sign * 0.433, -0.143),
                    desc(1., 0., -0.232),
                ];
                for edge in half.windows(2) {
                    self.m.tri(rib, edge[0], edge[1]);
                }
            }
            return;
        }
        for sign in [-1., 1.] {
            let a = desc(0., 0., 0.);
            let b = desc(0.27, sign * 0.7, 0.11);
            let c = desc(0.432, sign, 0.);
            let e = desc(1., 0., -0.19);
            self.m.tri(a, b, rib);
            self.m.tri(rib, b, c);
            self.m.tri(rib, c, e);
        }
    }

    pub(super) fn ivy(&mut self, root: Vec3, rise: f32, lean: f32, branches: usize) {
        for j in 0..branches {
            let size = 1. - j as f32 * 0.46 / branches as f32;
            let n = (rise.abs() * size * 8.55).ceil().max(4.) as usize;
            let sweep = lean + self.r(-0.299, 0.299);
            let mut prev = root;
            for i in 1..=n {
                let t = i as f32 / n as f32;
                let next = root
                    + vec3(
                        sweep * t + (0.52 * j as f32 + t * 8.).sin() * 0.052,
                        rise * size * t,
                        0.019 * (3.18 * t + j as f32).sin(),
                    );
                self.round(prev, next, 0.01 * (1. - 0.41 * t), 0x5b6832, Mat::Bark);
                for side in [-1., 1.] {
                    let len = self.r(0.089, 0.196) * (1. - 0.34 * t);
                    let tip = next
                        + vec3(
                            side * len * 0.825,
                            self.r(-0.154, 0.037),
                            self.r(0.052, 0.123),
                        );
                    let color = if (i + j) % 3 == 1 { 0x94ae35 } else { 0x5d8930 };
                    self.leaf(next, tip, len * 0.552, color, true);
                }
                prev = next;
            }
        }
    }

    pub(super) fn bloom(&mut self, p: Vec3, r: f32, petals: u32) {
        let n = vec3(self.r(-0.65, 0.65), self.r(0.37, 1.2), self.r(0.63, 1.)).normalize();
        let (u, v) = n.any_orthonormal_pair();
        let button = p + n * r * 0.177;
        for j in 0..6 {
            let angle = TAU * j as f32 / 6.;
            let (a, b) = angle.sin_cos();
            let d = u * a + v * b;
            let w = (u * b - v * a) * r * 0.252;
            let q = p + d * r * 0.67;
            self.m.quad(
                p,
                q + w,
                q + 0.372 * r * d + n * r * 0.246,
                q - w,
                rgb(petals),
                Mat::Flower,
            );
            self.m.face(
                button,
                p + d * r * 0.332 + w * 0.42,
                p + d * r * 0.332 - w * 0.42,
                rgb(0xffb328),
                Mat::Flower,
            );
        }
    }
    pub(super) fn bouquet(&mut self, p: Vec3, w: f32) {
        let n = (w * 12.).round().max(5.) as usize;
        for i in 0..n {
            let x = w * ((i as f32 + 0.5) / n as f32 - 0.5);
            let start = p + X * x;
            for j in 0..5 {
                let end = start
                    + vec3(
                        self.r(-0.134, 0.134),
                        self.r(-0.086, 0.171),
                        self.r(0.058, 0.185),
                    );
                let leaf = if j == 0 { 0x87b83b } else { 0x5f8c2b };
                self.leaf(start, end, 0.047, leaf, false);
            }
            let tip = start
                + vec3(
                    self.r(-0.058, 0.059),
                    self.r(0.064, 0.22),
                    self.r(0.051, 0.219),
                );
            let c = match i % 7 {
                2 | 5 => 0xffcb35,
                0 => 0xe77658,
                _ => 0xfff6d9,
            };
            self.bloom(tip, 0.057, c);
            self.bloom(tip + vec3(0.057, -0.041, 0.021), 0.039, 0xfff8dc);
        }
    }

    pub(super) fn planter(&mut self, p: Vec3, w: f32) {
        self.board(p - Y * 0.103, vec3(w, 0.18, 0.216), OILED);
        for sy in [0., -0.117] {
            self.board(p + vec3(0., sy, 0.112), vec3(w + 0.064, 0.105, 0.056), OAK);
        }
        for sign in [-1., 1.] {
            self.board(
                p + vec3(sign * w * 0.389, -0.063, 0.139),
                vec3(0.036, 0.218, 0.026),
                RUST,
            );
            self.nail(p + vec3(sign * w * 0.389, -0.056, 0.155), 0.013);
        }
        self.bouquet(p + Y * 0.035, w);
    }

    pub(super) fn lantern(&mut self, p: Vec3) {
        self.at(p, 0., |s| {
            s.block(Vec3::ZERO, vec3(0.104, 0.303, 0.066), IRON, Mat::Metal);
            let hook = [
                Z * 0.016,
                Z * 0.196,
                Y * 0.069 + Z * 0.32,
                Y * 0.049 + Z * 0.377,
                -Y * 0.028 + Z * 0.385,
                -Y * 0.046 + Z * 0.34,
            ];
            s.tube(&hook, 0.016, 6, IRON, Mat::Metal);
            s.ring(
                vec3(0., -0.076, 0.356),
                X * 0.045,
                Y * 0.061,
                0.009,
                RUST,
                Mat::Metal,
            );
            let c = vec3(0., -0.331, 0.356);
            s.m.cylinder(
                c + Y * 0.088,
                c + Y * 0.211,
                0.171,
                0.029,
                8,
                rgb(0x4f4540),
                Mat::Metal,
            );
            s.m.cylinder(
                c - Y * 0.126,
                c - Y * 0.211,
                0.149,
                0.061,
                8,
                rgb(IRON),
                Mat::Metal,
            );
            s.m.cylinder(
                c - Y * 0.143,
                c + Y * 0.108,
                0.114,
                0.127,
                8,
                rgb(0xffba55),
                Mat::Glass,
            );
            for j in 0..4 {
                let a = TAU * (j as f32 + 0.5) / 4.;
                let p = c + vec3(a.cos(), 0., a.sin()) * 0.124;
                s.round(p - Y * 0.141, p + Y * 0.096, 0.013, IRON, Mat::Metal);
            }
        });
    }
}

impl Shop<'_> {
    /// Bound staves are convex in elevation. Circumferential variation is
    /// carried on each separate board, and the iron hoops stand above them.
    pub(super) fn cooper(&mut self, p: Vec3, r: f32, h: f32, bucket: bool, open: bool) {
        self.at(p, 0., |s| {
            let radius = |v: f32| {
                if bucket {
                    r * (0.81 + 0.19 * v)
                } else {
                    r * (0.847 + 0.154 * (v * PI).sin())
                }
            };
            let n = if bucket { 13 } else { 18 };
            let rows = if bucket { 1 } else { 4 };
            for i in 0..n {
                let a = TAU * i as f32 / n as f32 + 0.006;
                let b = TAU * (i + 1) as f32 / n as f32 - 0.006;
                let color = s.patina(if bucket { 0xad7346 } else { 0xb87741 }, 0.11);
                let point = |a: f32, t: f32, scale: f32| {
                    let u = vec3(a.cos(), 0., a.sin());
                    let p = u * radius(t) * scale + Y * h * t;
                    let tilt = if bucket {
                        -0.093
                    } else {
                        -0.22 * (t * PI).cos()
                    };
                    let normal = (u + Y * tilt).normalize();
                    V::new(
                        p,
                        normal,
                        vec2(a * r, t * h),
                        color * (0.77 + 0.23 * t),
                        Mat::Wood,
                    )
                    .data(vec4(0.18, 0., (0.33 - t).max(0.), 0.))
                };
                for j in 0..rows {
                    let lo = j as f32 / rows as f32;
                    let hi = (j + 1) as f32 / rows as f32;
                    s.m.panel([
                        point(a, lo, 1.),
                        point(a, hi, 1.),
                        point(b, hi, 1.),
                        point(b, lo, 1.),
                    ]);
                    if open || j == 0 {
                        s.m.panel(
                            [
                                point(a, lo, 0.91),
                                point(b, lo, 0.91),
                                point(b, hi, 0.91),
                                point(a, hi, 0.91),
                            ]
                            .map(|mut v| {
                                v.color *= 0.54;
                                v.n = -v.n;
                                v
                            }),
                        );
                    }
                }
                s.m.quad(
                    point(a, 1., 1.).p,
                    point(a, 1., 0.91).p,
                    point(b, 1., 0.91).p,
                    point(b, 1., 1.).p,
                    color * 1.21,
                    Mat::EndGrain,
                );
            }
            let bands: &[f32] = if bucket {
                &[0.135, 0.814]
            } else {
                &[0.131, 0.703, 0.94]
            };
            for &f in bands {
                let q = if bucket { 0.041 } else { 0.033 };
                let lip = radius(f) * 0.028;
                // A strip with no cap leaves the inside of open buckets clear.
                for i in 0..n {
                    let pick = |i: usize, t: f32| {
                        let a = TAU * i as f32 / n as f32;
                        let n = vec3(a.cos(), 0., a.sin());
                        V::new(
                            n * (radius(t) + lip) + Y * (h * t),
                            n,
                            vec2(a * r, h * t),
                            rgb(0x665e53),
                            Mat::Metal,
                        )
                    };
                    s.m.panel([
                        pick(i, f - q),
                        pick(i, f + q),
                        pick(i + 1, f + q),
                        pick(i + 1, f - q),
                    ]);
                }
                s.ring(
                    Y * (h * (f + q)),
                    X * (radius(f + q) + lip),
                    Z * (radius(f + q) + lip),
                    0.005,
                    0x95856b,
                    Mat::Metal,
                );
                s.nail(vec3(0., h * f, radius(f) + lip), 0.015);
            }
            if open {
                s.m.cylinder(
                    Vec3::ZERO,
                    Y * 0.019,
                    r * 0.781,
                    r * 0.781,
                    16,
                    rgb(0x684029),
                    Mat::Wood,
                );
            } else {
                let top = radius(1.) * 0.927;
                for i in -3..=3 {
                    let x = i as f32 * top / 3.5;
                    let length = 2. * (top * top - x * x).sqrt();
                    s.board(
                        vec3(x, h - 0.039, 0.),
                        vec3(top / 3.5 - 0.005, 0.051, length),
                        HONEY,
                    );
                }
                s.round(
                    vec3(0.061, h - 0.021, 0.088),
                    vec3(0.061, h + 0.006, 0.088),
                    0.026,
                    BEAM,
                    Mat::Wood,
                );
            }
        });
    }
    pub(super) fn tub(&mut self, p: Vec3) {
        self.cooper(p, 0.245, 0.344, true, true);
        self.bouquet(p + Y * 0.337, 0.368);
        for j in 0..13 {
            let a = TAU * (j as f32) / 13.;
            let q = p + Y * 0.308;
            let tip = q + vec3(a.sin() * 0.278, self.r(0.074, 0.329), a.cos() * 0.259);
            self.leaf(q, tip, 0.078, 0x80a631, false);
        }
    }
}
