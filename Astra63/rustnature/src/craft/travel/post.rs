//! A timber marker with pictograms readable from either side of the track.
use super::*;

const BIRCH: Finish = Finish(0xe1a665, Mat::Wood);
const CHALK: Finish = Finish(0xffe3a1, Mat::Wood);
const BLUE: Finish = Finish(0x24637a, Mat::Wood);
const CORAL: Finish = Finish(0xb54427, Mat::Wood);

#[derive(Clone, Copy)]
enum Route {
    Ridge,
    Grove,
    Lake,
}

fn icon(b: &mut Bench, route: Route, base: Finish) {
    let peak = |b: &mut Bench, x: f32, y: f32, w: f32, h: f32, z: f32, c: Finish| {
        let p = vec3(x, y + h * 0.36, z);
        let triangle = [vec2(-w, -h * 0.36), vec2(w, -h * 0.36), vec2(0., h * 0.64)];
        b.plate(p, &triangle, 0.004, 0.0007, c);
    };
    match route {
        Route::Ridge => {
            peak(b, -0.048, -0.062, 0.109, 0.162, 0., CHALK);
            peak(b, 0.073, -0.062, 0.092, 0.121, 0.003, BIRCH);
            peak(b, -0.046, -0.063, 0.069, 0.094, 0.003, base);
            b.disc(vec3(0.052, 0.076, 0.), Z, 0.027, 0.005, LIGHT);
        }
        Route::Grove => {
            for (j, (x, h)) in [(-0.103, 0.72), (0.093, 0.91), (-0.016, 1.22)]
                .into_iter()
                .enumerate()
            {
                let z = j as f32 * 0.011;
                let color = if j == 0 { BIRCH } else { CHALK };
                b.block(vec3(x, -0.055, z), vec3(0.022, 0.052, 0.009), 0.002, color);
                for i in 0..3 {
                    let t = i as f32;
                    peak(
                        b,
                        x,
                        -0.045 + 0.036 * t * h,
                        (0.073 - 0.013 * t) * h,
                        0.073 * h,
                        z + 0.001 + t * 0.0025,
                        color.tint(0.89 + t * 0.066),
                    );
                }
            }
        }
        Route::Lake => {
            for i in 0..2 {
                let path = (0..=32)
                    .map(|j| {
                        let t = j as f32 / 32.;
                        vec3(
                            (t - 0.5) * 0.278,
                            -0.069 + 0.041 * i as f32 + 0.011 * (t * 3. * TAU).sin(),
                            0.,
                        )
                    })
                    .collect::<Vec<_>>();
                b.tube(&path, 0.009, CHALK, 6);
            }
            b.disc(
                vec3(0., 0.012, 0.),
                Z,
                0.066,
                0.006,
                Finish(0xffad38, Mat::Wood),
            );
            b.block(
                vec3(0., -0.027, 0.005),
                vec3(0.145, 0.076, 0.0016),
                0.0005,
                base,
            );
            for i in -2..=2 {
                let r = rz(0.641 * i as f32) * Y;
                b.rod(r * 0.077, r * 0.105, 0.006, CHALK, 6);
            }
        }
    }
}

fn board(b: &mut Bench, route: Route, s: f32, len: f32, c: Finish) {
    // The nail line is fixed in post space while each head projects beyond it.
    let mid = (len - 0.237) * 0.5;
    let contour = [
        (-0.237, -0.124),
        (-0.176, -0.147),
        (len - 0.193, -0.143),
        (len, -0.008),
        (len - 0.192, 0.144),
        (-0.212, 0.148),
        (-0.251, 0.08),
    ]
    .map(|(x, y)| vec2((x - mid) * s, y));
    b.plate(X * mid * s, &contour, 0.072, 0.012, OAK);
    for face in [-1., 1.] {
        b.at(Z * 0.036 * face, ry(if face > 0. { 0. } else { PI }), |b| {
            let dir = s * face;
            let inner = contour.map(|point| point * vec2(0.961 * face, 0.864));
            b.plate(vec3(mid * dir, 0., 0.), &inner, 0.006, 0.001, c);
            for y in [-0.078, 0.078] {
                b.disc(vec3(0., y, 0.004), Z, 0.027, 0.006, IRON);
                b.pin(vec3(0., y, 0.009), Z, 0.016, BRASS);
                for (x, k) in [(-0.121, 0.53), (0.109, 0.4)] {
                    b.rod(
                        vec3(dir * x, y * k, 0.004),
                        vec3(dir * (x + 0.056), y * k + 0.005, 0.004),
                        0.0026,
                        c.tint(0.64),
                        4,
                    );
                }
            }
            let tip = vec3((len - 0.098) * dir, 0., 0.004);
            for y in [-0.083, 0.083] {
                b.rail(
                    tip,
                    tip + vec3(-dir * 0.112, y, 0.),
                    0.024,
                    0.011,
                    0.003,
                    CHALK,
                );
                b.rail(
                    tip - X * dir * 0.083,
                    tip + vec3(-dir * 0.161, y * 0.73, 0.),
                    0.012,
                    0.011,
                    0.003,
                    BIRCH,
                );
            }
            b.at(
                X * dir * (len - 0.363) * 0.57 + Z * 0.005,
                Quat::IDENTITY,
                |b| icon(b, route, c),
            );
        });
    }
}

fn ivy(b: &mut Bench, base: Vec3, angle: f32, h: f32) {
    let stem = |t: f32| {
        let a = angle + 4.89 * t;
        base + (X * a.cos() + Z * a.sin()) * (0.141 + 0.021 * (7.3 * t).cos()) + Y * h * t
    };
    let path = (0..=24).map(|i| stem(i as f32 / 24.)).collect::<Vec<_>>();
    b.tube(&path, 0.009, Finish(0x846d32, Mat::Bark), 6);
    for i in 1..=10 {
        let t = i as f32 * 0.1;
        let p = stem(t);
        let r = (p - base).with_y(0.).normalize();
        let tangent = r.cross(Y) * (if i % 2 == 0 { 1. } else { -1. });
        let edge = tangent * 0.061 + Y * 0.018;
        let start = p + r * 0.022 + tangent * 0.016;
        b.rod(p, start, 0.0042, TEAL, 6);
        let hue = if i % 2 == 0 { 0x6c963d } else { 0x3c763e };
        b.surface(
            [4, 6],
            Vec2::ONE,
            r,
            |u, v| {
                let vein = Y * (-0.121 * v)
                    + r * (0.099 * v + 0.052 * (v * PI).sin())
                    + tangent * v * 0.071;
                let rim = (2. * u - 1.) * ((v.powf(0.64) * PI).sin() * 0.95 + 0.03);
                start + vein + edge * rim - r * rim.abs() * 0.026
            },
            |u, _| Finish(hue, Mat::Leaf).tint(1. - (u - 0.5).abs() * 0.24),
        );
    }
}

fn foot(b: &mut Bench) {
    let mut rng = Rng::new(74291);
    for j in 0..13 {
        let a = j as f32 * 2.4;
        let scale = if j < 6 { 0.126 } else { 0.069 };
        let r = scale * rng.range(0.75, 1.3);
        let pos = vec3(a.cos(), 0., a.sin()) * if j < 6 { 0.212 } else { 0.363 };
        let color = [0x827167, 0x797e76, 0x978576, 0x706361][j % 4];
        b.m.rock(
            pos + Y * 0.61 * r,
            vec3(1.267, 0.77, 1.118) * r,
            ry(a),
            a,
            rgb(color),
            Mat::Stone,
        );
        for i in 0..5 {
            let h = rng.range(0.159, 0.354);
            let dir = ry(a + 1.45 * i as f32) * Z;
            let root = pos * 0.861 + dir * 0.066;
            let q = vec3(dir.z, 0., -dir.x) * rng.range(0.018, 0.044);
            b.surface(
                [2, 4],
                Vec2::ONE,
                dir,
                |u, t| {
                    root + (Y * (t - 0.216 * t * t) + dir * 0.544 * t * t) * h
                        + q * (u * 2. - 1.) * (1. - t)
                },
                |_, t| Finish(0x7da33d, Mat::Blade).tint(0.64 + 0.39 * t),
            );
        }
    }
    ivy(b, Y * 0.084, 1.626, 0.678);
    ivy(b, Y * 0.097, 2.786, 0.518);
}

pub(super) fn make(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.135, 0.),
            (0.128, 0.54),
            (0.11, 1.21),
            (0.112, 2.144),
            (0.122, 2.196),
            (0.112, 2.222),
            (0., 2.222),
        ],
        OAK,
        10,
    );
    for y in [0.19, 0.726, 2.033, 2.13] {
        b.disc(Y * y, Y, if y < 0.75 { 0.139 } else { 0.126 }, 0.064, IRON);
        for i in 0..6 {
            let r = ry(i as f32 * TAU / 6.) * Z;
            b.pin(
                Y * y + r * if y < 0.75 { 0.138 } else { 0.125 },
                r,
                0.013,
                BRASS,
            );
        }
    }
    for i in 0..4 {
        b.ring(Y * (0.812 + 0.037 * i as f32), Y, 0.12, 0.021, ROPE);
    }
    b.turn(
        Y * 2.217,
        Y,
        &[
            (0.125, 0.),
            (0.149, 0.027),
            (0.147, 0.046),
            (0.081, 0.092),
            (0.045, 0.104),
            (0., 0.128),
        ],
        TEAL,
        12,
    );
    b.ball(Y * 2.355, Vec3::splat(0.062), BRASS, 14);
    for (height, yaw, lean, route, s, len, c) in [
        (1.844, 0.299, 0.064, Route::Ridge, 1., 0.916, CORAL),
        (1.478, -0.215, -0.142, Route::Grove, -1., 0.963, TEAL),
        (1.114, -0.477, -0.093, Route::Lake, 1., 0.827, BLUE),
    ] {
        b.at(Y * height + ry(yaw) * Z * 0.137, ry(yaw) * rz(lean), |b| {
            board(b, route, s, len, c)
        });
    }
    foot(b);
}
