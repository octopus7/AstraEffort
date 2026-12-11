//! Portraits are sculpted in millimetres about the eye line. The conversion
//! to the common bind space happens once, as each patch is tessellated.
use super::*;

const SIDES: [f32; 2] = [-1., 1.];

fn bind_space(p: Vec3) -> Vec3 {
    Vec3::Y * 1.54 + p * 0.001
}

pub(super) fn build(m: &mut Mesh, role: Role) {
    let start = m.vertices.len();
    let face = Face(role);
    face.sculpt(m);
    face.smile(m);
    for sign in SIDES {
        face.ear(m, sign);
        face.brow(m, sign);
    }
    hair(m, role);
    match role {
        Role::Carrier => beard(m, &face),
        Role::Herbalist => kerchief(m),
        Role::Farmer => straw_hat(m),
    }
    bind(m, start, Bone::Head);

    let eyes = m.vertices.len();
    for sign in SIDES {
        face.eye(m, sign);
    }
    bind(m, eyes, Bone::Blink);

    if role == Role::Herbalist {
        let start = m.vertices.len();
        plait(m);
        blend(m, start, Bone::Head, Bone::Braid, |p| {
            smooth(1.47, 1.32, p.y)
        });
    }
}

// Smooth normals on swept patches. A bevel or cut has its own patch.
// In particular the rims of the eyes and the smile follow the skull.
fn patch(
    m: &mut Mesh,
    cols: usize,
    rows: usize,
    mat: Mat,
    eval: impl Fn(f32, f32) -> (Vec3, Vec3),
) {
    let mut verts = Vec::with_capacity((cols + 1) * (rows + 1));
    for j in 0..=rows {
        let v = j as f32 / rows as f32;
        for i in 0..=cols {
            let u = i as f32 / cols as f32;
            let (p, color) = eval(u, v);
            let du = 0.24 / cols as f32;
            let dv = 0.24 / rows as f32;
            let dx = eval((u + du).min(1.), v).0 - eval((u - du).max(0.), v).0;
            let dy = eval(u, (v + dv).min(1.)).0 - eval(u, (v - dv).max(0.)).0;
            let n = dx.cross(dy).normalize_or_zero();
            let p = bind_space(p);
            verts.push(V::new(
                p,
                n,
                vec2(u * cols as f32, v * rows as f32) * 0.012,
                color,
                mat,
            ));
        }
    }
    for j in 0..rows {
        for i in 0..cols {
            let k = j * (cols + 1) + i;
            m.panel([
                verts[k],
                verts[k + 1],
                verts[k + cols + 2],
                verts[k + cols + 1],
            ]);
        }
    }
}

fn oval(m: &mut Mesh, p: Vec3, r: Vec3, hue: u32, mat: Mat) {
    let sides = if r.max_element() >= 16. { 16 } else { 8 };
    patch(m, sides, sides / 2, mat, |u, v| {
        let (s, c) = (u * TAU).sin_cos();
        let (y, h) = ((v - 0.5) * PI).sin_cos();
        let h = h.max(0.);
        (p + r * vec3(s * h, y, c * h), rgb(hue))
    });
}

// Interpolate the centre line and the section width together. The
// guide vector keeps the broad face of a lock turned outwards.
fn path(pts: &[Vec4], t: f32) -> Vec4 {
    let last = pts.len() - 1;
    let k = t.clamp(0., 1.) * last as f32;
    let i = (k as usize).min(last - 1);
    let u = k - i as f32;
    let (a, b, c, d) = (
        pts[i.saturating_sub(1)],
        pts[i],
        pts[i + 1],
        pts[(i + 2).min(last)],
    );
    b + 0.5 * u * ((c - a) + u * ((2. * a - 5. * b + 4. * c - d) + u * (3. * (b - c) + d - a)))
}

fn sweep(
    m: &mut Mesh,
    line: impl Fn(f32) -> Vec4,
    guide: Vec3,
    depth: f32,
    hue: u32,
    mat: Mat,
    grid: [usize; 2],
) {
    let lock = mat == Mat::Hair && grid[0] >= 10;
    patch(m, grid[0], grid[1], mat, |u, t| {
        let p = line(t);
        let tangent =
            (line((t + 0.002).min(1.)).xyz() - line((t - 0.002).max(0.)).xyz()).normalize_or_zero();
        let side = tangent
            .cross(guide)
            .try_normalize()
            .unwrap_or_else(|| tangent.any_orthonormal_vector());
        let up = side.cross(tangent);
        let a = TAU * u;
        let (s, c) = a.sin_cos();
        let ridge = if lock {
            (a * 4.0 + 0.65 * (t * TAU).sin()).cos()
        } else {
            0.
        };
        let width = p.w.max(0.03) * (1. + 0.046 * ridge);
        let shine = if lock {
            0.86 + 0.16 * c + 0.104 * ridge + 0.09 * (PI * t).sin()
        } else {
            1.
        };
        (
            p.xyz() + width * (side * s + depth * up * c),
            rgb(hue) * shine,
        )
    });
}

fn cord(m: &mut Mesh, pts: &[Vec4], guide: Vec3, depth: f32, hue: u32, mat: Mat) {
    let hair = mat == Mat::Hair && pts.iter().any(|p| p.w >= 9.);
    let grid = if hair {
        [12, (pts.len() - 1) * 3]
    } else {
        [6, (pts.len() - 1) * 3]
    };
    sweep(m, |t| path(pts, t), guide, depth, hue, mat, grid);
}

fn spot(x: f32, y: f32, w: f32, h: f32) -> f32 {
    (-((x / w).powi(2) + (y / h).powi(2))).exp()
}

struct Face(Role);
impl Face {
    fn style(&self, her: f32, his: f32, farmer: f32) -> f32 {
        match self.0 {
            Role::Herbalist => her,
            Role::Carrier => his,
            Role::Farmer => farmer,
        }
    }
    // Height, half-width, front and rear planes. The chin tucks well
    // forward of the neck and broadens into the angular jaw of the men.
    fn section(&self, y: f32) -> Vec3 {
        const SECTIONS: [[f32; 4]; 21] = [
            [-142., 0., 81., 81.],
            [-138., 30., 103., 56.],
            [-127., 51., 112., 19.],
            [-114., 65., 112., -19.],
            [-100., 78., 111., -47.],
            [-83., 92., 115., -72.],
            [-66., 102., 117., -95.],
            [-44., 113., 117., -117.],
            [-23., 120., 118., -130.],
            [0., 121., 117., -139.],
            [18., 121., 119., -144.],
            [38., 122., 121., -147.],
            [62., 123., 119., -146.],
            [85., 121., 113., -140.],
            [100., 116., 104., -133.],
            [120., 106., 91., -122.],
            [138., 91., 70., -107.],
            [152., 74., 54., -91.],
            [164., 50., 32., -67.],
            [170., 28., 10., -43.],
            [173., 0., -16., -16.],
        ];
        let i = (SECTIONS.partition_point(|p| p[0] < y)).clamp(1, SECTIONS.len() - 1);
        let [a, x, z, r] = SECTIONS[i - 1];
        let [b, x1, z1, r1] = SECTIONS[i];
        let mut shape = vec3(x, z, r).lerp(vec3(x1, z1, r1), ((y - a) / (b - a)).clamp(0., 1.));
        shape.x *=
            self.style(1., 1.065, 1.03) + self.style(0., 0.19, 0.21) * smooth(-35., -122., y);
        shape
    }

    // Facial landmarks, kept continuous under the eyelids and lips.
    fn relief(&self, x: f32, y: f32) -> f32 {
        let a = x.abs();
        let cheek = 9. * spot(a - 63., y + 31., 39., 26.);
        let orbit = -7.5 * spot(a - 48., y - 2., 33., 18.) + 5. * spot(a - 47., y - 29., 35., 14.);
        let muzzle = 6. * spot(a, y + 76., 40., 24.) - 4. * spot(a - 51., y + 66., 10., 13.);
        let ridge = self.style(14., 25., 21.) * spot(a, y + 11., self.style(13., 18., 18.), 40.);
        let tip = self.style(21., 34., 28.)
            * spot(
                a,
                y + self.style(35., 40., 38.),
                self.style(16., 24., 23.),
                16.,
            );
        let ala = self.style(9., 14., 14.) * spot(a - self.style(16., 22., 20.), y + 43., 9.5, 9.);
        cheek + orbit + muzzle + ridge + tip + ala
    }
    fn z(&self, x: f32, y: f32) -> f32 {
        let Vec3 {
            x: w,
            y: front,
            z: back,
        } = self.section(y);
        let d = (1. - (x / w.max(0.01)).powi(2)).max(0.).powf(0.41);
        (back + front) * 0.5 * (1. - d) + front * d + self.relief(x, y)
    }
    fn at(&self, x: f32, y: f32, z: f32) -> Vec3 {
        vec3(x, y, self.z(x, y) + z)
    }
    fn tint(&self, x: f32, y: f32) -> Vec3 {
        let a = x.abs();
        let cheek = spot(a - 69., y + 32., 36., 22.);
        let nose = spot(a, y + 40., 24., 17.);
        let brow = spot(a - 47., y - 10., 37., 24.);
        let cheek_color = rgb(if self.0 == Role::Herbalist {
            0xe56b58
        } else {
            0xb84c30
        });
        let mut c = skin(self.0).lerp(
            cheek_color,
            (cheek * self.style(0.74, 0.50, 0.52) + nose * 0.61).min(0.9),
        );
        c = c.lerp(rgb(0xa44734), 0.42 * brow);
        c *= 1. - 0.24 * spot(a - 49., y + 68., 9., 9.) - 0.21 * spot(a, y + 99., 26., 7.);
        // A little warmth along the bridge and a penumbra below the
        // nose keep the profile legible in the shade of the wide brim.
        let bridge = spot(a, y + 13., 11., 35.);
        let tip = spot(a, y + self.style(33., 36., 35.), 14., 9.);
        c = c.lerp(
            rgb(0xffc490),
            self.style(0.15, 0.26, 0.45) * (0.67 * bridge + tip),
        );
        c *= 1. - self.style(0.07, 0.13, 0.22) * spot(a, y + 51., 24., 7.);
        if self.0 == Role::Farmer {
            c *= 1. - 0.1 * spot(a - 21., y + 18., 10., 25.);
            c = c.lerp(rgb(0x715846), 0.46 * smooth(-54., -102., y));
        } else if self.0 == Role::Carrier {
            let border = -97. + 34. * smooth(31., 85., a) + 34. * smooth(90., 123., a);
            c = c.lerp(rgb(0x654235), 0.62 * smooth(border + 10., border - 8., y));
        }
        c
    }
    fn sculpt(&self, m: &mut Mesh) {
        // Spend more of the rings and meridians around the features.
        const Y: [f32; 35] = [
            -142., -138., -127., -114., -100., -92., -83., -76., -70., -66., -59., -54., -49.,
            -44., -40., -36., -31., -23., -15., -9., 0., 9., 18., 27., 38., 50., 62., 85., 100.,
            120., 138., 152., 164., 170., 173.,
        ];
        patch(m, 68, 34, Mat::Skin, |u, v| {
            let k = 34. * v;
            let j = (k as usize).min(33);
            let y = Y[j].lerp(Y[j + 1], k - j as f32);
            let t = (u - 0.5) * 68. / 26.;
            let angle = if t.abs() <= 1. {
                (0.63 * t + 0.37 * t.powi(3)) * PI * 0.5
            } else {
                t.signum() * (1. + (t.abs() - 1.) * 26. / 8.) * PI * 0.5
            };
            let section = self.section(y);
            let x = angle.sin() * section.x;
            let (z, color) = if angle.abs() <= PI * 0.5 {
                (self.z(x, y), self.tint(x, y))
            } else {
                (
                    (section.y + section.z) * 0.5 + (section.y - section.z) * 0.5 * angle.cos(),
                    skin(self.0),
                )
            };
            (vec3(x, y, z), color)
        });
        for s in SIDES {
            let x = s * self.style(13., 18., 17.);
            let y = -self.style(46., 51., 49.);
            self.mark(m, x, y, self.style(4.8, 6.4, 6.), 2.5, 0x783122);
            if self.0 == Role::Farmer {
                // Short sun creases, tapered at both ends.
                for line in [
                    [(61., -14.), (76., -11.), (89., -4.)],
                    [(77., -4.), (86., -5.), (94., -9.)],
                    [(32., -51.), (44., -58.), (53., -78.)],
                ] {
                    let fold = std::array::from_fn::<_, 3, _>(|i| {
                        let (x, y) = line[i];
                        self.at(s * x, y, 1.5)
                            .extend(if i == 1 { 1.2 } else { 0.1 })
                    });
                    cord(m, &fold, Vec3::Z, 0.66, 0x975335, Mat::Skin);
                }
            }
            if self.0 == Role::Herbalist {
                for (k, (a, b)) in [
                    (46., -28.),
                    (57., -32.),
                    (67., -28.),
                    (74., -37.),
                    (63., -41.),
                ]
                .into_iter()
                .enumerate()
                {
                    self.mark(
                        m,
                        s * a,
                        b + 1.6 * s * (k as f32).sin(),
                        1.46,
                        1.18,
                        0xb15b36,
                    );
                }
            }
        }
    }
    fn mark(&self, m: &mut Mesh, x: f32, y: f32, rx: f32, ry: f32, hue: u32) {
        patch(m, 8, 1, Mat::Skin, |u, v| {
            let (s, c) = (TAU * u).sin_cos();
            (self.at(x + s * rx * v, y + c * ry * v, 1.15), rgb(hue))
        });
    }
    fn ear(&self, m: &mut Mesh, s: f32) {
        let x = s * self.style(120., 130., 126.);
        let c = vec3(x, -18., 4.);
        let base = match self.0 {
            Role::Herbalist => 0xe98861,
            Role::Carrier => 0xc4714f,
            Role::Farmer => 0xc17a4f,
        };
        oval(m, c, vec3(25., 39., 19.), base, Mat::Skin);
        oval(
            m,
            c + vec3(9. * s, 3., 11.),
            vec3(12., 22., 9.),
            0xad5337,
            Mat::Skin,
        );
        let rim = [
            (0., 16., 5.),
            (9., 27., 6.),
            (20., 15., 6.),
            (18., -6., 4.),
            (6., -17., 2.),
        ]
        .map(|(a, b, r)| (c + vec3(s * a, b, 12.)).extend(r));
        cord(m, &rim, Vec3::Z, 1., base, Mat::Skin);
        if self.0 == Role::Herbalist {
            oval(
                m,
                c + vec3(8. * s, -28., 11.),
                Vec3::splat(6.),
                0xffcf63,
                Mat::Metal,
            );
        }
    }
    fn eye(&self, m: &mut Mesh, s: f32) {
        let x0 = s * self.style(48., 51., 49.);
        let w = self.style(31., 28., 27.);
        let high = self.style(20., 16., 13.);
        let low = self.style(10.8, 8.5, 8.);
        let bounds = |u: f32| {
            let shape = (1. - u * u).max(0.).powf(0.69);
            let h = u * s * self.style(3., 1., -1.) + 1.;
            (h - low * shape, h + high * shape * (1. - 0.14 * s * u))
        };
        let globe = |x: f32, y: f32, depth: f32| {
            let u = (x - x0) / w;
            let b = (1. - u * u).max(0.);
            let z = 1.9 + 8.8 * b - 6.8 * ((y - 3.) / high).powi(2);
            self.at(x, y, z + depth)
        };
        patch(m, 16, 6, Mat::Skin, |u, v| {
            let k = 2. * u - 1.;
            let (a, b) = bounds(k);
            (
                globe(x0 + k * w, a.lerp(b, v), 0.),
                rgb(0xfff7e5) * (1. - 0.15 * v.powi(4) - 0.21 * k.powi(4)),
            )
        });
        let center = vec2(x0 - s * self.style(4.2, 5.1, 4.6), self.style(6., 5.1, 3.6));
        let radius = self.style(16.8, 14.7, 12.8);
        let iris = rgb(match self.0 {
            Role::Herbalist => 0xb5692f,
            Role::Carrier => 0x946035,
            Role::Farmer => 0x83915b,
        });
        // Clip the cornea to the lids. The dark limbal ring, honey
        // crescents and two catchlights share the same curvature.
        let disc = |m: &mut Mesh, c: Vec2, r: f32, z: f32, hue: Vec3, detail: bool| {
            patch(
                m,
                if detail { 20 } else { 10 },
                if detail { 4 } else { 2 },
                Mat::Skin,
                |u, v| {
                    let (sin, cos) = (u * TAU).sin_cos();
                    let x = c.x + r * v * sin;
                    let (a, b) = bounds((x - x0) / w);
                    let y = (c.y + r * v * cos).clamp(a, b);
                    let color = if detail {
                        rgb(0x321d24).lerp(hue, (1. - smooth(0.71, 1., v)) * (0.54 - 0.4 * cos))
                    } else {
                        hue
                    };
                    (globe(x, y, z), color)
                },
            );
        };
        disc(m, center, radius, 1.1, iris, true);
        disc(
            m,
            center + Vec2::Y * 1.4,
            radius * 0.68,
            2.,
            rgb(0x211622),
            false,
        );
        disc(
            m,
            center + vec2(-4.5, 5.2),
            radius * 0.257,
            2.9,
            rgb(0xfffff5),
            false,
        );
        disc(
            m,
            center + vec2(4.3, -4.),
            radius * 0.106,
            2.9,
            rgb(0xffdaa1),
            false,
        );
        for top in [false, true] {
            let color = if top { 0x361920 } else { 0x9b4736 };
            sweep(
                m,
                |t| {
                    let k = 2. * t - 1.;
                    let (a, b) = bounds(k);
                    let r = if top {
                        self.style(3.4, 3., 2.5) + 1. * s * k
                    } else {
                        1.52
                    };
                    globe(x0 + k * w, if top { b } else { a }, 2.1).extend(r * (1. - k * k * 0.6))
                },
                Vec3::Z,
                1.,
                color,
                Mat::Hair,
                [6, 16],
            );
        }
        if self.0 == Role::Herbalist {
            let lash = [
                (0.6, 0., 3.),
                (0.86, 0., 3.5),
                (1., 6., 2.7),
                (1.22, 11., 0.1),
            ]
            .map(|(k, h, r)| globe(x0 + k * w * s, bounds(k * s).1 + h, 3.).extend(r));
            cord(m, &lash, Vec3::Z, 1., 0x361920, Mat::Hair);
        }
    }
    fn brow(&self, m: &mut Mesh, s: f32) {
        let h = self.style(6.4, 10.8, 8.3);
        let color = match self.0 {
            Role::Herbalist => 0x642a20,
            Role::Carrier => 0x41231b,
            Role::Farmer => 0x6e4932,
        };
        let inner = self.style(39., 40., 34.) + s * 3.;
        let edge = self.style(32., 31., 25.) + s * 0.5;
        let profile = [
            (15., inner, 0.12),
            (27., inner + 5., 0.92),
            (51., inner + self.style(8., 6., 7.) - s * 2., 1.),
            (72., edge + 10., 0.68),
            (92., edge - 3., 0.05),
        ]
        .map(|(x, y, r)| self.at(x * s, y, 3.7).extend(r * h));
        cord(m, &profile, Vec3::Z, 0.72, color, Mat::Hair);
    }
    fn smile(&self, m: &mut Mesh) {
        let w = self.style(43., 51., 44.);
        let y0 = -self.style(78., 83., 79.);
        let lip = if self.0 == Role::Herbalist {
            0xc14c3b
        } else {
            0x9b4432
        };
        let gap = self.style(11., 13., 3.2);
        let edges = |t: f32| {
            let y = y0 + self.style(9., 13., 8.) * t * t + 2.6 * t;
            let f = (1. - t * t).max(0.);
            (y - gap * 0.69 * f, y + gap * 0.31 * f)
        };
        patch(m, 24, 4, Mat::Skin, |u, v| {
            let k = 2. * u - 1.;
            let (a, b) = edges(k);
            (self.at(k * w, a.lerp(b, v), 2.5), rgb(0x5b2020))
        });
        if self.0 != Role::Farmer {
            patch(m, 20, 2, Mat::Skin, |u, v| {
                let k = 1.58 * (u - 0.5);
                let (a, b) = edges(k);
                let h = (b - a) * (1. - (k / 0.79).powi(4)) * 0.58;
                (
                    self.at(k * w, b - h * (1. - v) - 0.6, 3.65),
                    rgb(0xffe6bc) * (1. - 0.31 * k * k),
                )
            });
        }
        for top in [true, false] {
            patch(m, 24, 5, Mat::Skin, |u, v| {
                let k = 2. * u - 1.;
                let (a, b) = edges(k);
                let thickness = if top {
                    5. + 2.4 * spot(k.abs() - 0.25, 0., 0.2, 1.)
                } else {
                    self.style(9., 8., 7.)
                };
                let f = (1. - k * k).max(0.);
                let y = if top {
                    b + v * thickness * f
                } else {
                    a - (1. - v) * thickness * f
                };
                let c = if top {
                    rgb(lip) * 0.91
                } else {
                    rgb(lip).lerp(skin(self.0), 0.32)
                };
                let z = 3.1 + 2.6 * f * (v * PI).sin() - 3.7 * if top { v } else { 1. - v };
                (self.at(k * w, y, z), c)
            });
        }
        for s in SIDES {
            let d = edges(s).0;
            let crease = [(-6., -1., 1.45), (0., 0., 2.6), (4., 5., 0.15)]
                .map(|(x, y, r)| self.at(s * (w + x), d + y, 2.65).extend(r));
            cord(m, &crease, Vec3::Z, 0.75, 0x7d3928, Mat::Skin);
        }
    }
}

// A dark undercoat carries the mass. Independent tapered tufts track
// the parting over the brow, sweep past the ears and kick up at the nape.
fn hair(m: &mut Mesh, role: Role) {
    let colors = match role {
        Role::Herbalist => [0x562721, 0x8a3e23, 0x9a4929, 0x70301f, 0xab542b],
        Role::Carrier => [0x362322, 0x523027, 0x704630, 0x4b2d25, 0x805235],
        Role::Farmer => [0x553b2c, 0x81593e, 0x946d4d, 0x71513d, 0xb69069],
    };
    let undercoat = |a: f32, t: f32| {
        let (s, c) = a.sin_cos();
        let bottom = -95. + 190. * smooth(-0.76, 0.95, c) + 12. * c + 5. * (5. * a).sin();
        let phi = ((bottom - 11.) / 170.).asin().lerp(PI * 0.5, t);
        let (h, r) = phi.sin_cos();
        let r = r.max(0.);
        vec3(141. * s * r, 11. + 170. * h, -14. + 151. * c * r)
    };
    patch(m, 36, 10, Mat::Hair, |u, v| {
        (undercoat(TAU * u, v), rgb(colors[0]))
    });
    if role != Role::Herbalist {
        for j in 0..15 {
            let a = 1.39 + j as f32 * 0.25;
            let n = vec3(a.sin(), 0., a.cos());
            let flip = if a < PI { 1. } else { -1. };
            let len = (j as f32 * 2.23).sin();
            let top = if role == Role::Carrier { 0.75 } else { 0.43 };
            let pts = [
                undercoat(a - 0.34 * flip, top).extend(2.),
                (undercoat(a - (0.19 + 0.08 * len) * flip, top * 0.60) + n * 5.).extend(31.),
                (undercoat(a + 0.06 * len, 0.17) + n * 5.).extend(26.),
                (undercoat(a + flip * 0.13, 0.05) + n * 7.).extend(17.),
                (undercoat(a + flip * 0.27, 0.) + n * (17. + 11. * len)
                    - Vec3::Y * (10. + 18. * len))
                    .extend(0.1),
            ];
            sweep(
                m,
                |t| path(&pts, t),
                n,
                0.59,
                colors[1 + j % 3],
                Mat::Hair,
                [10, 9],
            );
        }
    }
    for s in SIDES {
        let n = vec3(s * 0.9, 0., 0.44);
        let lock = |m: &mut Mesh, line: &[(f32, f32, f32, f32)], hue, depth| {
            let pts: Vec<_> = line
                .iter()
                .map(|&(x, y, z, r)| vec4(s * x, y, z, r))
                .collect();
            cord(m, &pts, n, depth, hue, Mat::Hair);
        };
        lock(
            m,
            &[
                (85., 93., 62., 12.),
                (109., 66., 65., 26.),
                (124., 24., 51., 21.),
                (122., -4., 43., 14.),
                (119., -34., 39., 1.),
            ],
            colors[3],
            0.66,
        );
        if role == Role::Herbalist {
            let shift = if s > 0. { 12. } else { -12. };
            // Two sides of the centre part are deliberately unequal.
            let front = [
                (shift, 114., 85., 10.),
                (shift + 21., 117., 96., 24.),
                (65., 88. + 7. * s, 103., 23.),
                (102., 52. + 6. * s, 75., 19.),
                (130., 31., 26., 17.),
                (135., 18., -26., 0.3),
            ]
            .map(|(x, y, z, r)| vec4(s * x, y, z, r));
            cord(
                m,
                &front,
                vec3(0.29 * s, 0.26, 1.),
                0.79,
                colors[1],
                Mat::Hair,
            );
            let accent = [
                (shift, 109., 101., 1.),
                (shift + 26., 109., 117., 9.),
                (67., 76., 117., 8.),
                (100., 50., 89., 6.),
                (120., 39., 62., 0.2),
            ]
            .map(|(x, y, z, r)| vec4(s * x, y, z, r));
            cord(
                m,
                &accent,
                vec3(s * 0.31, 0., 1.),
                0.61,
                colors[4],
                Mat::Hair,
            );
            lock(
                m,
                &[
                    (46., 122., 67., 10.),
                    (83., 99., 76., 21.),
                    (114., 65., 56., 20.),
                    (138., 37., 12., 17.),
                    (137., 8., -40., 2.),
                ],
                colors[2],
                0.67,
            );
            lock(
                m,
                &[
                    (85., 74., 92., 1.),
                    (109., 44., 83., 8.),
                    (123., 12., 70., 7.),
                    (111., -16., 77., 5.6),
                    (115., -40., 84., 3.),
                    (120., -47., 77., 0.1),
                ],
                colors[1],
                0.87,
            );
            lock(
                m,
                &[
                    (104., 53., 88., 2.),
                    (123., 37., 66., 5.),
                    (134., 23., 44., 2.),
                    (151., 29., 23., 0.3),
                ],
                colors[4],
                0.74,
            );
        } else {
            for k in 0..3 {
                let d = k as f32;
                let y = if role == Role::Farmer {
                    76. - d * 19.
                } else {
                    104. - d * 29.
                };
                lock(
                    m,
                    &[
                        (83. + d * 9., y + 24., 77., 7.),
                        (116. + d * 7., y, 62., 22.),
                        (144., y - 27., 22., 23.),
                        (148., y - 36., -39., 20.),
                        (142., y - 14. + 3. * s, -92., 1.),
                    ],
                    colors[1 + k],
                    0.69,
                );
            }
            if role == Role::Farmer {
                lock(
                    m,
                    &[
                        (111., 51., 53., 5.),
                        (127., 19., 47., 10.),
                        (130., -7., 40., 9.),
                        (121., -30., 42., 0.1),
                    ],
                    colors[4],
                    0.68,
                );
            }
        }
    }
    match role {
        Role::Herbalist => {
            // Sweep the loose hair across the nape and tuck it
            // underneath the scarf knot and the first plait.
            for j in 0..5 {
                let k = j as f32;
                let strand = [
                    vec4(129. - k * 13., 14. - 17. * k, -30., 0.2),
                    vec4(119. - k * 13., -48. - 10. * k, -77., 19.),
                    vec4(55. - k * 11., -72. - 8. * k, -126. + 9. * k, 23.),
                    vec4(-31. - k * 10., -78. - 7. * k, -136. + 8. * k, 21.),
                    vec4(-111., -91., -87., 1.),
                ];
                sweep(
                    m,
                    |t| path(&strand, t),
                    -Vec3::Z,
                    0.63,
                    colors[1 + j % 3],
                    Mat::Hair,
                    [10, 10],
                );
            }
        }
        Role::Carrier => {
            // The hair fans out from a cowlick at the crown.
            for j in 0..7 {
                let k = j as f32 - 3.;
                let curl = [
                    vec4(k * 21. + 19., 147. - 1.8 * k * k, 67., 6.),
                    vec4(k * 28. + 12., 178. - 3.1 * k * k, 14., 25.),
                    vec4(k * 31. - 6., 172. - 4.2 * k * k, -54., 24.),
                    vec4(k * 29. - 3., 142. - 3.3 * k * k, -99., 20.),
                    vec4(k * 31. + 14., 117. - 4.5 * k * k, -126., 0.2),
                ];
                sweep(
                    m,
                    |t| path(&curl, t),
                    Vec3::Y,
                    0.61,
                    colors[1 + j % 3],
                    Mat::Hair,
                    [10, 10],
                );
            }
            // High rolled forelock with a lower hook above the left temple.
            for i in 0..5 {
                let k = i as f32;
                let x = -107. + k * 37.;
                let y = 135. + 17. * (k * 1.17).sin() - 2. * k;
                let z = 77. + 34. * (k * 0.73).sin();
                let tuft = [
                    vec4(x + 54., 127., -64., 8.),
                    vec4(x + 47., 165., 7., 28.),
                    vec4(x + 23., y + 17., z - 25., 32.),
                    vec4(x - 8., y - 1., z, 31.),
                    vec4(x - 17., y - 33., z + 12., 19.),
                    vec4(x + 1., y - 55. + 10. * (k * 2.8).cos(), z - 5., 0.15),
                ];
                cord(m, &tuft, Vec3::Z, 0.89, colors[1 + i % 3], Mat::Hair);
                let edge = [
                    tuft[1] + vec4(8., 18., -4., -27.),
                    tuft[2] + vec4(5., 24., 15., -26.),
                    tuft[3] + vec4(4., 12., 25., -25.),
                    tuft[4] + vec4(3., -1., 16., -16.),
                    tuft[5] + vec4(0., 3., 2., 0.),
                ];
                cord(m, &edge, Vec3::X, 0.79, colors[4], Mat::Hair);
            }
            let wave = [
                vec4(25., 108., 95., 5.),
                vec4(64., 129., 95., 23.),
                vec4(93., 103., 86., 26.),
                vec4(114., 71., 73., 18.),
                vec4(137., 56., 56., 10.),
                vec4(154., 73., 35., 0.1),
            ];
            cord(m, &wave, Vec3::Z, 0.78, colors[2], Mat::Hair);
        }
        Role::Farmer => {
            let strand = [
                vec4(46., 109., 69., 8.),
                vec4(1., 98., 117., 21.),
                vec4(-49., 83., 102., 19.),
                vec4(-83., 87., 77., 14.),
                vec4(-109., 58., 66., 0.1),
            ];
            cord(m, &strand, Vec3::Z, 0.66, colors[1], Mat::Hair);
        }
    }
}

fn beard(m: &mut Mesh, face: &Face) {
    // A low line under the mouth, climbing to meet both sideburns.
    let fur = |u: f32, t: f32| {
        let jaw = smooth(0.20, 1., u.abs());
        let top = -103.
            + 37. * smooth(0.12, 0.47, u.abs())
            + 68. * smooth(0.46, 0.92, u.abs())
            + 4. * spot(u, 0., 0.19, 1.);
        let y = (-141.0_f32).lerp(top, t);
        let section = face.section(y);
        let x = section.x * (u * 1.84).sin();
        let a = 1.84 * u;
        let z = if a.abs() <= PI * 0.5 {
            face.z(x, y)
        } else {
            (section.y + section.z) * 0.5 + (section.y - section.z) * 0.5 * a.cos()
        };
        let n = vec3(a.sin(), 0., a.cos());
        let amount = (13. + 7. * (1. - jaw))
            * (1. - 0.91 * t.powi(3))
            * (0.94 + 0.06 * (a * 23. + 4. * t).cos());
        vec3(x, y - 17. * (1. - t), z) + n * amount
    };
    patch(m, 36, 12, Mat::Hair, |u, t| {
        let a = u * 2. - 1.;
        (
            fur(a, t),
            rgb(0x513328) * (0.91 + 0.09 * t + 0.07 * (a * 44. - t * 3.).cos()),
        )
    });
    oval(
        m,
        vec3(0., -126., 47.),
        vec3(77., 35., 66.),
        0x442922,
        Mat::Hair,
    );
    for j in 0..23 {
        let k = j as f32 / 11. - 1.;
        let dir = vec3((k * 1.84).sin(), 0., (k * 1.84).cos());
        let len = (j as f32 * 1.81).cos();
        let strand = [
            (fur(k, 1.) + Vec3::Y * (2.5 + 2. * len)).extend(0.1),
            (fur(k * 0.98, 0.79) + dir * 2.).extend(5.5),
            (fur(k * 0.91, 0.43) + dir * 0.5).extend(8.8),
            (fur(k * 0.81, 0.21) + dir * 3.).extend(6.9),
            (fur(k * 0.70, 0.15) - Vec3::Y * (6. + 5. * len) + dir * 4.).extend(0.2),
        ];
        sweep(
            m,
            |t| path(&strand, t),
            dir,
            0.81,
            [0x5f392c, 0x53352c, 0x603f30, 0x6d4834][j % 4],
            Mat::Hair,
            [6, 8],
        );
    }
    for s in SIDES {
        let whiskers = [
            (0., -65., 3.),
            (14., -65., 11.),
            (34., -66., 9.5),
            (54., -63., 8.5),
            (68., -55., 0.2),
        ]
        .map(|(x, y, r)| face.at(x * s, y, 10.).extend(r));
        cord(m, &whiskers, Vec3::Z, 1.08, 0x45241c, Mat::Hair);
        let glint = [
            (7., -65., 0.2),
            (21., -63., 2.7),
            (42., -64., 2.4),
            (54., -62., 1.),
            (62., -58., 0.1),
        ]
        .map(|(x, y, r)| face.at(x * s, y, 21.).extend(r));
        cord(m, &glint, Vec3::Z, 0.72, 0x73422a, Mat::Hair);
    }
}

fn kerchief(m: &mut Mesh) {
    // The gathered cloth is fuller at the back and cut high over
    // the temples. A hand-rolled edge, piping and cross stitches.
    let bonnet = |a: f32, v: f32| {
        let (s, c) = a.sin_cos();
        let bottom = -61. + 202. * smooth(-0.84, 1., c) + 6. * s;
        let angle = ((bottom - 12.) / 183.).asin().lerp(PI * 0.5, v);
        let (h, r) = angle.sin_cos();
        let r = r.max(0.);
        let pleat = (12. * a - 1.3 * v + 1.1 * (a * 3.).sin()).cos();
        let gather = (1. - v) * (3.2 - 2.7 * c) * pleat;
        let p = vec3(
            (158. + gather) * s * r,
            12. + 183. * h,
            -19. + (186. + gather) * c * r,
        );
        let n = vec3(s * r, h, c * r);
        (p, n, pleat)
    };
    patch(m, 60, 14, Mat::Cloth, |u, v| {
        let (p, n, fold) = bonnet(u * TAU, v);
        (
            p,
            rgb(0xb74536) * (0.95 + 0.09 * fold * (1. - v) + 0.055 * n.y),
        )
    });
    for (v, r, c) in [(0., 5.7, 0xd6684e), (0.046, 1.9, 0xf09366)] {
        sweep(
            m,
            |u| bonnet(u * TAU, v).0.extend(r),
            Vec3::Y,
            1.,
            c,
            Mat::Cloth,
            [6, 58],
        );
    }
    for j in 0..32 {
        let a = j as f32 * TAU / 32.;
        let (p, n, _) = bonnet(a, 0.12);
        let l = vec3(a.cos(), 0., -a.sin());
        let d = n.cross(l);
        let p = p + n * 1.2;
        for angle in [0.52, -0.52] {
            let axis = (d + angle * l).normalize() * 5.4;
            let side = n.cross(axis) * 0.34;
            m.quad(
                bind_space(p - axis),
                bind_space(p - side),
                bind_space(p + axis),
                bind_space(p + side),
                rgb(0xffab76),
                Mat::Cloth,
            );
        }
    }
    // The knot sits behind the right ear. Twisted ties sweep back
    // independently to keep the bow legible in silhouette.
    let knot = vec3(-105., -55., -143.);
    oval(m, knot, vec3(40., 34., 36.), 0xb03a2c, Mat::Cloth);
    let twist = [
        (-20., 23., 17.),
        (-4., 10., 30.),
        (21., -7., 22.),
        (33., -15., 4.),
    ]
    .map(|(x, y, z)| (knot + vec3(x, y, z)).extend(10.));
    cord(m, &twist, Vec3::Z, 0.6, 0xd85a3a, Mat::Cloth);
    let tails = [
        [
            vec4(-108., -58., -144., 9.),
            vec4(-140., -67., -178., 23.),
            vec4(-164., -55., -218., 31.),
            vec4(-190., -62., -257., 18.),
            vec4(-203., -77., -285., 0.2),
        ],
        [
            vec4(-110., -55., -145., 13.),
            vec4(-141., -90., -167., 21.),
            vec4(-148., -132., -191., 32.),
            vec4(-167., -156., -203., 20.),
            vec4(-181., -176., -223., 0.1),
        ],
    ];
    for (i, tail) in tails.iter().enumerate() {
        sweep(
            m,
            |t| path(tail, t),
            vec3(-1., 0., 0.16),
            0.23,
            [0xc34a37, 0xb9412e][i],
            Mat::Cloth,
            [8, 16],
        );
    }
}

fn plait(m: &mut Mesh) {
    // An actual three-strand plait. The depth oscillates twice per
    // lateral cycle so the over/under alternation repeats down the braid.
    let spine = [
        vec4(-91., -66., -108., 36.),
        vec4(-118., -126., -62., 33.),
        vec4(-126., -162., 25., 31.),
        vec4(-133., -209., 117., 30.),
        vec4(-128., -269., 154., 27.),
        vec4(-139., -334., 173., 24.),
        vec4(-147., -400., 172., 15.),
    ];
    sweep(
        m,
        |t| path(&spine, t) * vec4(1., 1., 1., 0.8),
        Vec3::X,
        1.,
        0x4c241b,
        Mat::Hair,
        [8, 22],
    );
    for strand in 0..3 {
        let line = |t: f32| {
            let p = path(&spine, t);
            let tangent =
                (path(&spine, t + 0.003).xyz() - path(&spine, t - 0.003).xyz()).normalize();
            let up = tangent.cross(Vec3::X).normalize();
            let a = (t * 3.5 + strand as f32 / 3.) * TAU;
            let offset = p.w * (Vec3::X * a.sin() * 0.79 + up * (a * 2.).sin() * 0.37);
            (p.xyz() + offset).extend(p.w * 0.68)
        };
        sweep(
            m,
            line,
            Vec3::Z,
            1.,
            [0x783623, 0x984427, 0x83371e][strand],
            Mat::Hair,
            [10, 64],
        );
    }
    for (i, (x, y, z)) in [
        (-168., -490., 164.),
        (-142., -482., 173.),
        (-121., -471., 181.),
    ]
    .into_iter()
    .enumerate()
    {
        let tip = [
            spine[6],
            vec4(-150. + i as f32 * 9., -427., 173., 16.),
            vec4((x - 153.) * 0.5, -450., 180., 13.),
            vec4(x, y, z, 0.2),
        ];
        cord(
            m,
            &tip,
            Vec3::Z,
            0.89,
            [0x75301d, 0x924628, 0x853824][i],
            Mat::Hair,
        );
    }
    oval(m, spine[6].xyz(), vec3(24., 17., 23.), 0x3a6560, Mat::Cloth);
    oval(
        m,
        vec3(-149., -401., 195.),
        Vec3::splat(7.),
        0xd5a65a,
        Mat::Metal,
    );
}

fn straw_hat(m: &mut Mesh) {
    // A low-crowned sun hat worn at a slight angle, with a lifted
    // front brim and a rolled plait around the irregular edge.
    let point = |angle: f32, r: f32, y: f32| {
        let (s, c) = angle.sin_cos();
        let edge = smooth(154., 286., r);
        let lift = 12. * (angle * 2. - 0.32).sin() + 6. * (angle * 3. + 0.6).cos() + 19. * c;
        let r = r + edge * 3. * (5. * angle).sin();
        vec3(
            r * s,
            88. + y + 0.038 * r * s + 0.032 * r * c + lift * edge,
            -12. + r * c * 1.04,
        )
    };
    let weave = |u: f32, v: f32| {
        let a = (u * TAU * 24. + v * PI).cos();
        let b = (v * TAU * 0.5).cos();
        rgb(0xe5aa51) * (0.98 + 0.075 * a * b + 0.05 * b)
    };
    // From the centre of the underside, around the rim and across
    // the crown. Following the section gives clean hard turned edges.
    let section: [(f32, f32); 24] = [
        (1., -9.),
        (140., -9.),
        (191., -15.),
        (235., -24.),
        (269., -32.),
        (285., -30.),
        (288., -24.),
        (285., -18.),
        (264., -19.),
        (242., -15.),
        (220., -10.),
        (195., -6.),
        (170., -1.),
        (155., 2.),
        (150., 43.),
        (148., 54.),
        (145., 67.),
        (143., 79.),
        (140., 91.),
        (138., 102.),
        (128., 115.),
        (112., 121.),
        (75., 122.),
        (0., 120.),
    ];
    patch(m, 72, section.len() - 1, Mat::Cloth, |u, v| {
        let k = v * (section.len() - 1) as f32;
        let i = (k as usize).min(section.len() - 2);
        let t = k - i as f32;
        let (r0, y0) = section[i];
        let (r1, y1) = section[i + 1];
        let p = point(TAU * u, r0.lerp(r1, t), y0.lerp(y1, t));
        (p, weave(u, k) * if k < 6. { 0.88 } else { 1. })
    });
    for (r, y, w, hue) in [
        (287., -21., 5.3, 0xf3bd67),
        (268., -18., 2.5, 0xcb8635),
        (237., -12., 2., 0xfac874),
        (206., -6., 2.5, 0xcd8b3f),
        (146., 67., 2.6, 0xfac874),
        (141., 91., 2.7, 0xce8d3b),
        (119., 120., 2.6, 0xf5bd69),
        (83., 122., 2.3, 0xe29d49),
        (48., 122., 2.6, 0xebac53),
    ] {
        sweep(
            m,
            |u| point(TAU * u, r, y).extend(w),
            Vec3::Y,
            1.,
            hue,
            Mat::Cloth,
            [5, 48],
        );
    }
    // A russet grosgrain ribbon with contrasting braid along both selvedges.
    patch(m, 48, 3, Mat::Cloth, |u, v| {
        (
            point(TAU * u, 159. - 7. * v, 2. + 40. * v),
            rgb(0x8c4627) * (0.92 + 0.12 * (v * PI).sin()),
        )
    });
    for v in [0., 1.] {
        sweep(
            m,
            |u| point(TAU * u, 160. - 7. * v, 4. + 36. * v).extend(2.6),
            Vec3::Y,
            1.,
            0xc17033,
            Mat::Cloth,
            [6, 46],
        );
    }
    // Each turn of straw overlaps the previous one at an angle.
    // Paint alternating slants into short bands of relief on the crown.
    for row in 0..4 {
        let sign = if row % 2 == 0 { 1. } else { -1. };
        let y = 48. + row as f32 * 12.;
        for i in 0..68 {
            let a = i as f32 * TAU / 68.;
            let p = |x: f32, h: f32| {
                let r = 151.5 - (y + h - 43.) * 0.2;
                bind_space(point(a + sign * h * 0.005 + x, r, y + h))
            };
            let hue = if (row + i) % 2 == 0 {
                0xf6c674
            } else {
                0xc78736
            };
            m.quad(
                p(-0.018, -5.),
                p(0.014, -5.),
                p(0.018, 5.),
                p(-0.014, 5.),
                rgb(hue),
                Mat::Cloth,
            );
        }
    }
    // Raised diagonal stitches follow the turned outer roll.
    for k in 0..92 {
        let a = k as f32 / 92. * TAU;
        let p = |du: f32, dr: f32| point(a + du, 282. + dr, -16.7 + dr * 0.14);
        m.quad(
            bind_space(p(-0.021, -5.)),
            bind_space(p(-0.006, -5.)),
            bind_space(p(0.024, 5.)),
            bind_space(p(0.009, 5.)),
            rgb(0xc08033),
            Mat::Cloth,
        );
    }
}
