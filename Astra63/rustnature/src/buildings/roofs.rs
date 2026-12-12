use super::*;

/// All dimensions refer to the underside of the battens. span is half the
/// length of the ridge. run is horizontal, measured from ridge to drip edge.
#[derive(Copy, Clone)]
pub(super) struct Roof {
    pub span: f32,
    pub run: f32,
    pub top: f32,
    pub fall: f32,
    pub rows: usize,
    pub cols: usize,
    pub clay: u32,
}
impl Roof {
    fn base(self, x: f32, t: f32) -> Vec3 {
        let s = x / self.span;
        let curl = self.run.min(1.8)
            * (0.034 * s * s - 0.035 * (t * PI).sin()
                + 0.011 * (3.1 * s + 0.7).sin() * (0.3 + 0.7 * t));
        vec3(x, self.top - self.fall * t + curl, t * self.run)
    }
    pub fn eave(self, z: f32) -> f32 {
        self.base(0., z / self.run).y - 0.018
    }
    fn normal(self, t: f32) -> Vec3 {
        vec3(
            0.,
            self.run,
            self.fall + 0.035 * self.run.min(1.8) * PI * (t * PI).cos(),
        )
        .normalize()
    }
    pub fn pair(self, s: &mut Shop) {
        self.pitch(s);
        s.at(Vec3::ZERO, PI, |s| self.pitch(s));
        self.caps(s);
    }
    pub fn shake_pair(self, s: &mut Shop) {
        self.slope(s, true);
        s.at(Vec3::ZERO, PI, |s| self.slope(s, true));
        // The split-oak cap follows the same slight rise as the roof.
        let left = self.base(-self.span - 0.077, 0.) + Y * 0.103;
        let right = self.base(self.span + 0.077, 0.) + Y * 0.103;
        let middle = self.base(0., 0.) + Y * 0.103;
        s.beam(left, middle + X * 0.018, 0.186, 0.126, 0xb38657);
        s.beam(middle - X * 0.009, right, 0.183, 0.128, 0xb28552);
    }
    pub fn pitch(self, s: &mut Shop) {
        self.slope(s, false);
    }
    fn slope(self, s: &mut Shop, shakes: bool) {
        let shallow = self.run < 0.9;
        let timber = if shallow { 0.078 } else { 0.128 };
        let supports = (self.span * 2. / 0.57).round().max(2.) as usize;
        let segments = if shallow { 2 } else { 3 };
        for j in 0..segments {
            let t0 = j as f32 / segments as f32;
            let t1 = (j + 1) as f32 / segments as f32;
            let point = |x, t| {
                let v = self.base(x, t);
                V::new(v, -self.normal(t), vec2(v.z, x), rgb(0x875834), Mat::Wood)
            };
            for i in 0..supports {
                let a = self.span * (2. * i as f32 / supports as f32 - 1.);
                let b = self.span * (2. * (i + 1) as f32 / supports as f32 - 1.);
                s.m.panel([point(a, t0), point(b, t0), point(b, t1), point(a, t1)]);
                if j + 1 == segments {
                    s.beam(
                        self.base(a, 0.99) + Y * timber * 0.006,
                        self.base(b, 0.99) + Y * timber * 0.006,
                        timber * 0.965,
                        timber * if shakes { 0.797 } else { 1.102 },
                        BEAM,
                    );
                }
            }
            for i in 0..=supports {
                let verge = i == 0 || i == supports;
                let x = (self.span - 0.041) * (2. * i as f32 / supports as f32 - 1.);
                let width = timber * if verge { 1.18 } else { 0.71 };
                let drop = if verge {
                    if shakes { 0.456 } else { 0.342 }
                } else {
                    0.487
                };
                let a = self.base(x, t0) - Y * timber * drop;
                let b = self.base(x, t1) - Y * timber * drop;
                let delta = (b - a).normalize();
                s.beam(
                    a - delta * 0.014,
                    b + delta * 0.032,
                    width,
                    if verge { timber * 1.34 } else { timber },
                    if verge { OAK } else { BEAM },
                );
            }
        }
        let step = 1. / self.rows as f32;
        for j in 0..self.rows {
            let t = j as f32 * step;
            let mut x0 = -self.span - 0.039;
            let odd = j % 2 == 1;
            let count = self.cols + usize::from(odd);
            let w = (self.span * 2. + 0.078) / self.cols as f32;
            for k in 0..count {
                let edge = k + 1 == count;
                let x1 = if edge {
                    self.span + 0.039
                } else {
                    -self.span - 0.039
                        + w * (k as f32 + 1. - if odd { 0.50 } else { 0. } + s.r(-0.067, 0.067))
                };
                // The welt projects past both neighbour and lower course. The
                // visible pitch is a shallow arc even on a sloping lean-to.
                self.pan(
                    s,
                    x0..x1,
                    t,
                    step,
                    j + 1 == self.rows || edge || k == 0,
                    shakes,
                );
                x0 = x1;
            }
        }
    }
    fn pan(
        self,
        s: &mut Shop,
        width: std::ops::Range<f32>,
        t: f32,
        step: f32,
        under: bool,
        shakes: bool,
    ) {
        let x = (width.start + width.end) * 0.5;
        let w = (width.end - width.start) * 0.5;
        let pitch = self.run.hypot(self.fall) * step;
        let scale = (pitch / 0.35).clamp(0.66, 1.17);
        let thick = if shakes { 0.031 } else { 0.047 } * scale;
        let base = t - if t <= 0. { 0.008 } else { step * 0.128 };
        let len = t - base
            + step
                * if shakes {
                    s.r(0.952, 1.158)
                } else {
                    s.r(1.032, 1.106)
                };
        let skew = s.r(-0.057, 0.044);
        let wobble = s.r(-0.012, 0.012);
        let lift = s.r(0.0, 0.009);
        let color = if shakes {
            let oak = [
                0xb58655, 0xa8754b, 0xc18d58, 0xae814a, 0xa5855f, 0xbd925d, 0xa67844,
            ];
            let k = (s.rng.unit() * oak.len() as f32) as usize;
            s.patina(oak[k], 0.114)
        } else {
            s.patina(self.clay, 0.071)
        };
        let weather = s.r(0.05, 0.38);
        let moss = if s.rng.unit() < 0.063 { 0.51 } else { 0.024 };
        let uv = vec2(s.r(0., 2.), s.r(0., 2.));
        let mut outline = if shakes {
            let notch = if s.rng.unit() < 0.36 { 0.79 } else { 0.988 };
            [
                (-1., 0.),
                (1., 0.),
                (1., 0.944),
                (0.96, 0.992),
                (0.14, 0.99),
                (0.06, notch),
                (0.02, 0.994),
                (-0.902, 1.),
                (-1., 0.936),
            ]
        } else {
            [
                (-1., 0.),
                (1., 0.),
                (1., 0.801),
                (0.886, 0.918),
                (0.58, 0.975),
                (0.115, 1.),
                (-0.478, 0.984),
                (-0.831, 0.931),
                (-1., 0.819),
            ]
        };
        for (u, v) in outline.iter_mut().skip(3).take(5) {
            *u += s.r(-0.023, 0.023);
            *v += s.r(-0.023, 0.023);
        }
        let vertex = |(u, v): (f32, f32), h: f32| {
            let tile_x = x + u * (w - 0.0015) + skew * w * (v - 0.33);
            let along = base + len * v;
            let curl = if shakes { 0.006 } else { 0.023 };
            let bedding = if shakes { 0.026 } else { 0.019 };
            let height =
                (bedding + 0.047 * v + curl * (1. - u * u) + wobble * u + lift) * scale + thick * h;
            let p = self.base(tile_x, along) + Y * height;
            let slope = if shakes { 0.072 } else { 0.247 };
            let n = (self.normal(along) + X * (u * slope - wobble * 3.) - Z * 0.095).normalize();
            let data = vec4(weather * (0.45 + v * 0.55), moss * (1. - v), 0.02, 0.);
            let pigment = color * (0.899 + 0.119 * v - 0.037 * u * u);
            let material = if shakes { Mat::Wood } else { Mat::Tile };
            V::new(p, n, uv + vec2(w * u, pitch * v), pigment, material).data(data)
        };
        let centre = vertex((0., 0.47), 1.);
        for i in 0..outline.len() {
            let a = outline[i];
            let b = outline[(i + 1) % outline.len()];
            let (va, vb) = (vertex(a, 1.), vertex(b, 1.));
            s.m.tri(centre, vb, va);
            let mut ea = vertex(a, 0.);
            let mut eb = vertex(b, 0.);
            if under {
                ea.n = -ea.n;
                eb.n = -eb.n;
                ea.color *= 0.72;
                eb.color *= 0.72;
                let mut c = vertex((0., 0.47), 0.);
                c.n = -c.n;
                c.color *= 0.72;
                s.m.tri(c, ea, eb);
            }
            let side = Y.cross(vb.p - va.p).normalize_or_zero();
            if i != 0 || under {
                s.m.panel([va, vb, eb, ea].map(|mut v| {
                    v.n = (side + Y * 0.16).normalize_or_zero();
                    v.color *= 0.76;
                    v
                }));
            }
        }
    }
    fn caps(self, s: &mut Shop) {
        let count = (self.span * 2. / 0.44).round().max(3.) as usize;
        let r = (self.run * 0.116).clamp(0.094, 0.151);
        for i in 0..count {
            let x0 = (self.span + 0.083) * (i as f32 * 2. / count as f32 - 1.);
            let x1 = (self.span + 0.083) * ((i + 1) as f32 * 2. / count as f32 - 1.);
            let color = s.patina(self.clay, 0.075) * 1.045;
            for j in 0..6 {
                let cap = |x: f32, k: usize, lip: f32| {
                    let a = -0.13 + (PI + 0.26) * k as f32 / 6.;
                    let n = vec3(0., a.sin(), a.cos());
                    V::new(
                        self.base(x, 0.) + Y * 0.052 + n * (r + lip),
                        n,
                        vec2(x, a * r),
                        color,
                        Mat::Tile,
                    )
                };
                s.m.panel([
                    cap(x0, j, 0.016),
                    cap(x1, j, 0.),
                    cap(x1, j + 1, 0.),
                    cap(x0, j + 1, 0.016),
                ]);
                s.m.panel([
                    cap(x0 - 0.018, j, 0.),
                    cap(x0, j, 0.016),
                    cap(x0, j + 1, 0.016),
                    cap(x0 - 0.018, j + 1, 0.),
                ]);
                for (x, side, lip) in [(x0 - 0.018, -1., 0.), (x1, 1., 0.)] {
                    if (side < 0. && i == 0) || (side > 0. && i + 1 == count) {
                        s.m.face(
                            self.base(x, 0.) + Y * 0.046,
                            cap(x, j, lip).p,
                            cap(x, j + 1, lip).p,
                            color * 0.76,
                            Mat::Tile,
                        );
                    }
                }
            }
        }
    }
}

impl Shop<'_> {
    // Viewed from an end wall. The ridge runs away from the viewer.
    pub(super) fn gable(&mut self, roof: Roof, extent: f32, plaster: u32, decorative: bool) {
        let y = roof.eave(extent);
        let h = roof.top + 0.016;
        for sign in [-1., 1.] {
            let point = |x: f32, b: bool| {
                let height = if b {
                    y - 0.038
                } else {
                    roof.base(roof.span, x / roof.run).y
                };
                V::new(
                    vec3(sign * x, height, 0.),
                    Z,
                    vec2(x, height),
                    rgb(plaster) * if b { 1. } else { 0.88 },
                    Mat::Plaster,
                )
            };
            for k in 0..3 {
                let a = k as f32 * extent / 3.;
                let b = (k + 1) as f32 * extent / 3.;
                self.m.panel([
                    point(a, true),
                    point(b, true),
                    point(b, false),
                    point(a, false),
                ]);
            }
            self.beam(
                vec3(sign * extent, y + 0.016, 0.037),
                vec3(0., h - 0.056, 0.037),
                0.124,
                0.133,
                BEAM,
            );
            if decorative {
                self.beam(
                    vec3(sign * extent * 0.05, y + 0.042, 0.036),
                    vec3(sign * extent * 0.55, (h + y) * 0.5 - 0.057, 0.036),
                    0.128,
                    0.107,
                    OAK,
                );
            }
        }
        self.board(
            vec3(0., y, 0.037),
            vec3(2. * extent + 0.19, 0.153, 0.142),
            OAK,
        );
        if decorative {
            self.board(
                vec3(0., (h + y) * 0.5, 0.032),
                vec3(0.128, h - y, 0.132),
                BEAM,
            );
        }
    }

    pub(super) fn chimney(&mut self, p: Vec3, bottom: f32, top: f32, width: f32, style: u8) {
        self.at(p, 0., |s| {
            let courses = ((top - bottom) / 0.278).round().max(2.) as usize;
            let h = (top - bottom) / courses as f32;
            let c = match style {
                1 => 0xc89979,
                2 => 0xd4b799,
                _ => 0xbca99b,
            };
            s.block(
                Y * ((bottom + top) * 0.5),
                vec3(width - 0.042, top - bottom, width - 0.042),
                0x937f70,
                Mat::Stone,
            );
            for j in 0..courses {
                let y = bottom + h * (j as f32 + 0.5);
                let taper = width * (1. + 0.08 * (1. - j as f32 / courses as f32));
                let yaw = FRAC_PI_2 * (j % 2) as f32 + s.r(-0.029, 0.029);
                s.at(Y * y, yaw, |s| {
                    for sign in [-1., 1.] {
                        s.stone(
                            X * (sign * taper * 0.25),
                            vec3(taper * 0.5 - 0.004, h - 0.003, taper),
                            c,
                        );
                    }
                });
            }
            s.stone(
                Y * (top + 0.056),
                vec3(width + 0.125, 0.127, width + 0.125),
                0xd0b89c,
            );
            s.block(
                Y * (top + 0.123),
                vec3(width - 0.08, 0.019, width - 0.08),
                0x372e27,
                Mat::Stone,
            );
            if style == 2 {
                for j in 0..4 {
                    s.at(Vec3::ZERO, j as f32 * FRAC_PI_2, |s| {
                        s.stone(
                            vec3(width * 0.355, top + 0.228, width * 0.355),
                            vec3(0.129, 0.249, 0.129),
                            0xcbaa91,
                        );
                    });
                }
                let cowl = Roof {
                    span: width * 0.58,
                    run: width * 0.58,
                    top: top + 0.498,
                    fall: 0.151,
                    rows: 1,
                    cols: 3,
                    clay: 0xb45139,
                };
                cowl.pair(s);
            } else {
                for j in 0..4 {
                    s.at(Vec3::ZERO, j as f32 * FRAC_PI_2, |s| {
                        s.ashlar(
                            vec3(-0.04, top + 0.167, width * 0.5 - 0.066),
                            vec3(width - 0.106, 0.108, 0.095),
                            0x947b66,
                            Mat::Stone,
                            0.03,
                        );
                    });
                }
            }
        });
    }
}
