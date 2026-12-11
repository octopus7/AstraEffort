use super::roofs::Roof;
use super::*;

impl Shop<'_> {
    pub(super) fn well(&mut self) {
        self.at(Vec3::ZERO, 0.336, |s| {
            s.curb();
            let roof = Roof {
                span: 1.031,
                run: 0.744,
                top: 2.439,
                fall: 0.516,
                rows: 3,
                cols: 6,
                clay: 0xce714d,
            };
            roof.pair(s);
            for sign in [-1., 1.] {
                let x = sign * 0.724;
                s.board(vec3(x, 1.487, 0.), vec3(0.152, 1.726, 0.182), 0x986339);
                s.board(vec3(x, 1.976, 0.), vec3(0.134, 0.127, 1.267), BEAM);
                for side in [-1., 1.] {
                    s.beam(
                        vec3(x, 1.547, 0.),
                        vec3(x, 1.947, side * 0.469),
                        0.085,
                        0.095,
                        BEAM,
                    );
                    s.beam(
                        vec3(x, 1.776, side * 0.033),
                        vec3(sign * 0.378, 2.307, side * 0.033),
                        0.072,
                        0.072,
                        BEAM,
                    );
                }
                s.board(vec3(x, 1.411, 0.), vec3(0.202, 0.254, 0.233), OILED);
                s.round(
                    vec3(sign * 0.792, 1.995, 0.),
                    vec3(sign * 0.837, 1.995, 0.),
                    0.037,
                    0x62402b,
                    Mat::Wood,
                );
            }
            s.board(Y * 2.306, vec3(2.066, 0.108, 0.109), BEAM);
            s.windlass();
        });
    }

    /// Three offset rings of shaped voussoirs. The deformation bends each
    /// ashlar about a vertical axis and rotates its bevel normals with it.
    fn curb(&mut self) {
        let mut bottom = -0.068;

        for (row, (n, h, r, b)) in [
            (15, 0.288, 0.691, 0.278),
            (16, 0.237, 0.681, 0.277),
            (14, 0.236, 0.688, 0.319),
        ]
        .into_iter()
        .enumerate()
        {
            let step = TAU / n as f32;
            let mut joint = if row == 1 { step * 0.427 } else { 0. };
            for i in 0..n {
                let a = joint;
                joint = step * (i + 1) as f32 + if row == 1 { step * 0.427 } else { 0. };
                if i + 1 != n {
                    joint += step * self.r(-0.066, 0.066);
                }
                let angle = (a + joint) * 0.5;
                let radial = r + self.r(-0.011, 0.011);

                let c = match row {
                    0 => 0xa89985,
                    1 => 0xbcab94,
                    _ => 0xd3bea1,
                };
                let first = self.m.vertices.len();
                self.ashlar(
                    Vec3::ZERO,
                    vec3(radial * (joint - a) - 0.004, h - 0.004, b),
                    c,
                    Mat::Stone,
                    if row == 0 { 0.682 } else { 0.16 },
                );
                for v in &mut self.m.vertices[first..] {
                    let p = Vec3::from_array(v.p);
                    let yaw = angle + p.x / radial;
                    let q = Quat::from_rotation_y(yaw);
                    let n = q * Vec3::from_array(v.n);
                    let t = (p.y / h + 0.5).clamp(0., 1.);
                    v.p = (q * vec3(0., bottom + h * 0.5 + p.y, radial + p.z)).to_array();
                    v.n = n.to_array();
                    v.data[2] = if p.z < 0. { 0.54 - 0.29 * t } else { 0.089 };
                    v.uv[0] = angle * radial + p.x + p.z * 0.37;
                    if p.z < -0.054 {
                        let dim = if row == 2 { 0.74 + 0.26 * t } else { 0.69 };
                        for channel in &mut v.pigment[..3] {
                            *channel = (*channel as f32 * dim) as u8;
                        }
                    }
                }
            }
            bottom += h;
        }

        // Continuous mortar core with an open bore. A dark horizontal pool
        // sits a third of a metre below the coping, clear of the paving.
        for i in 0..48 {
            let a = TAU * i as f32 / 48.;
            let b = TAU * (i + 1) as f32 / 48.;
            let radial = |t: f32| vec3(t.sin(), 0., t.cos());
            for r in [0.587, 0.786] {
                let p = radial(a) * r;
                let q = radial(b) * r;
                self.m.quad(
                    p,
                    q,
                    q + Y * 0.656,
                    p + Y * 0.656,
                    rgb(0x827362),
                    Mat::Stone,
                );
            }
            let pool = |v: Vec3| V::new(v + Y * 0.388, Y, v.xz(), rgb(0x206463), Mat::WellWater);
            self.m.tri(
                pool(Vec3::ZERO),
                pool(radial(a) * 0.635),
                pool(radial(b) * 0.635),
            );
        }
    }
    fn windlass(&mut self) {
        let axis = Y * 1.423;
        self.round(
            axis - X * 0.938,
            axis + X * 0.953,
            0.075,
            0x795033,
            Mat::Wood,
        );
        let brass = 0xd39d4d;
        for sign in [-1., 1.] {
            let p = axis + X * sign * 0.817;
            self.round(p, p + sign * X * 0.056, 0.102, IRON, Mat::Metal);
            self.round(
                p + X * sign * 0.045,
                p + X * sign * 0.07,
                0.085,
                brass,
                Mat::Metal,
            );
        }
        let drum = axis - X * 0.037;
        self.round(drum - X * 0.23, drum + X * 0.23, 0.119, OILED, Mat::Wood);
        for sign in [-1., 1.] {
            let p = drum + sign * X * 0.215;
            self.round(p, p + X * sign * 0.043, 0.156, 0x744729, Mat::Wood);
            self.ring(
                p + X * sign * 0.033,
                Y * 0.147,
                Z * 0.147,
                0.012,
                brass,
                Mat::Metal,
            );
        }
        // A single continuous helical winding, with a taut lead at each end.
        let n = 10 * 16;
        let turns = (0..=n)
            .map(|k| {
                let t = k as f32 / n as f32;
                let a = TAU * 10. * t;
                drum + vec3((t - 0.5) * 0.396, a.sin() * 0.124, a.cos() * 0.124)
            })
            .collect::<Vec<_>>();
        self.tube(&turns, 0.02, 7, 0xb8894c, Mat::Rope);
        self.round(
            turns[0],
            vec3(-0.232, 0.364, 0.127),
            0.015,
            0xae834e,
            Mat::Rope,
        );

        // Separate crank, bronze spindle washer and revolving grip.
        let c = axis + X * 0.927;
        let e = c + vec3(0., -0.199, 0.19);
        self.tube(
            &[
                c - X * 0.033,
                c + X * 0.014,
                c + vec3(0.041, -0.051, 0.043),
                e + X * 0.041,
                e + X * 0.112,
            ],
            0.026,
            8,
            0x624937,
            Mat::Metal,
        );
        self.round(e + X * 0.061, e + X * 0.243, 0.041, 0xb7804b, Mat::Wood);
        self.round(e + X * 0.238, e + X * 0.256, 0.035, brass, Mat::Metal);

        let first = self.m.vertices.len();
        let bucket = vec3(0.159, 0.665, 0.177);
        self.cooper(bucket, 0.179, 0.298, true, true);
        let mut bail = Vec::new();
        for i in 0..=16 {
            let a = PI * i as f32 / 16.;
            bail.push(bucket + vec3(0.185 * a.cos(), 0.251 + 0.222 * a.sin(), 0.));
        }
        self.tube(&bail, 0.011, 7, IRON, Mat::Metal);
        self.tube(
            &[turns[n], bail[8] + Y * 0.043, bail[8] - Y * 0.011],
            0.016,
            7,
            0xb48a51,
            Mat::Rope,
        );
        for i in 0..3 {
            self.ring(
                bail[8] + Y * (0.017 * i as f32 + 0.012),
                X * 0.019,
                Z * 0.019,
                0.009,
                0xaa804d,
                Mat::Rope,
            );
        }
        for v in &mut self.m.vertices[first..] {
            v.motion = [-5., 0., 0., 0.];
        }
    }
}
