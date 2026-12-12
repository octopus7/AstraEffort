//! A tapered masonry lighthouse with a rotating double lens. The glass
//! cage, lantern and balcony are separate shells with real gaps in the rail.
use super::*;
const LIME: Finish = Finish(0xffebcb, Mat::Plaster);
const BAND: Finish = Finish(0xc43424, Mat::Plaster);
const CAP: Finish = Finish(0xa52d20, Mat::Enamel);
const NAVY: Finish = Finish(0x232e40, Mat::Metal);
const ASH: Finish = Finish(0x836f65, Mat::Stone);
const DOOR: Finish = Finish(0x1a4f58, Mat::Wood);
const LENS: Finish = Finish(0xffd986, Mat::Beacon);
const PANE: Finish = Finish(0x76acbe, Mat::ClearGlass);
pub(super) const SOURCE: Vec3 = vec3(0., 11.533, 0.);

fn width(h: f32) -> f32 {
    2.66 - 0.12 * h
}
fn round_wall(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (2.848, 0.),
            (2.881, 0.049),
            (2.88, 0.277),
            (2.795, 0.335),
            (2.776, 0.519),
            (2.74, 0.577),
            (2.723, 0.784),
            (2.597, 0.944),
            (2.466, 0.984),
        ],
        ASH,
        64,
    );
    for row in 0..3 {
        let level = 0.142 + row as f32 * 0.27;
        let mut rng = Rng::new(920 + row);
        for i in 0..31 {
            let rot = ry(TAU * (i as f32 + row as f32 * 0.5) / 31.);
            b.at(
                rot * Z * (2.804 - row as f32 * 0.066) + Y * level,
                rot,
                |b| {
                    b.block(
                        O,
                        vec3(0.568 - row as f32 * 0.015, 0.258, 0.223),
                        0.042,
                        ASH.tint(rng.range(0.89, 1.15)),
                    );
                },
            );
        }
    }
    for (a, h, c) in [
        (0.824, 3.276, LIME),
        (3.276, 4.911, BAND),
        (4.911, 6.525, LIME),
        (6.525, 8.161, BAND),
        (8.161, 9.566, LIME),
    ] {
        b.turn(O, Y, &[(width(a), a), (width(h), h)], c, 64);
    }
    b.ring(Y * 0.965, Y, width(0.965), 0.091, LIME.tint(0.81));
    b.ring(Y * 9.155, Y, width(9.155), 0.115, LIME.tint(0.77));
    b.disc(Y * 9.546, Y, 1.629, 0.254, LIME);
}

fn entry(b: &mut Bench) {
    for i in 0..5 {
        let d = 1.91 - 0.319 * i as f32;
        let h = 0.201 * (i + 1) as f32;
        b.block(
            vec3(0., 0.5 * h, 2.39 + 0.5 * d),
            vec3(1.805, h, d),
            0.038,
            ASH.tint(1.11),
        );
        b.block(
            vec3(0., h - 0.037, 2.29 + d),
            vec3(1.86, 0.079, 0.332),
            0.026,
            LIME.tint(0.748),
        );
    }
    for s in [-1., 1.] {
        let a = vec3(0.896 * s, 1.137, 4.076);
        let end = vec3(0.896 * s, 1.933, 2.801);
        b.rod(a, end, 0.048, NAVY, 10);
        for i in 0..3 {
            let top = a.lerp(end, i as f32 / 2.);
            b.rod(top - Y * 0.997, top + Y * 0.026, 0.04, NAVY, 10);
            b.ball(top + Y * 0.041, Vec3::splat(0.077), BRASS, 12);
        }
    }
    b.at(vec3(0., 1.776, width(1.776)), rx(-0.1194), |b| {
        b.block(Z * 0.035, vec3(1.201, 1.72, 0.186), 0.033, NAVY);
        let arch = Y * 0.847;
        b.disc(arch, Z, 0.601, 0.246, NAVY);
        for j in -3i32..=3 {
            let x = j as f32 * 0.147;
            let h = 1.652 + (0.508f32.powi(2) - x * x).sqrt();
            b.block(
                vec3(x, 0.5 * h - 0.822, 0.126),
                vec3(0.142, h, 0.051),
                0.011,
                DOOR.tint(0.974 + 0.013 * j as f32),
            );
        }
        for s in [-1., 1.] {
            b.block(
                vec3(0.614 * s, -0.016, 0.061),
                vec3(0.151, 1.708, 0.246),
                0.029,
                ASH.tint(1.25),
            );
        }
        for j in -5..=5 {
            let q = rz(j as f32 * PI / 11.);
            b.at(arch + q * Y * 0.611 + Z * 0.065, q, |b| {
                b.block(O, vec3(0.179, 0.179, 0.233), 0.024, ASH.tint(1.31));
            });
        }
        b.disc(arch + Z * 0.153, Z, 0.247, 0.062, BRASS);
        b.disc(arch + Z * 0.187, Z, 0.19, 0.031, NAVY);
        for y in [-0.563, 0.394] {
            b.block(
                vec3(-0.324, y, 0.162),
                vec3(0.477, 0.085, 0.044),
                0.017,
                NAVY,
            );
            b.pin(vec3(-0.171, y, 0.184), Z, 0.026, BRASS);
        }
        b.ball(vec3(0.373, 0., 0.198), Vec3::splat(0.067), BRASS, 10);
    });
}
fn apertures(b: &mut Bench) {
    for i in 0..6 {
        let a = i as f32 * FRAC_PI_2;
        let h = 4.161 + 0.806 * i as f32;
        let frame = ry(a);
        b.at(frame * Z * width(h) + Y * h, frame * rx(-0.1194), |b| {
            b.block(O, vec3(0.741, 1.038, 0.18), 0.047, LIME.tint(0.822));
            b.block(Z * 0.082, vec3(0.591, 0.889, 0.091), 0.022, NAVY);
            b.block(
                Z * 0.128,
                vec3(0.473, 0.77, 0.05),
                0.012,
                Finish(0x274256, Mat::Glass),
            );
            b.block(Z * 0.162, vec3(0.051, 0.806, 0.051), 0.008, LIME);
            b.block(Z * 0.162, vec3(0.534, 0.051, 0.054), 0.008, LIME);
            b.block(
                -Y * 0.483 + Z * 0.061,
                vec3(0.864, 0.12, 0.383),
                0.025,
                LIME,
            );
        });
    }
}

fn deck(b: &mut Bench) {
    for i in 0..16 {
        b.at(O, ry(i as f32 * TAU / 16.), |b| {
            b.rail(
                vec3(0., 8.998, 1.49),
                vec3(0., 9.807, 2.144),
                0.131,
                0.145,
                0.026,
                NAVY,
            );
            b.block(
                vec3(0., 9.747, 1.863),
                vec3(0.184, 0.145, 0.865),
                0.024,
                NAVY,
            );
            b.disc(vec3(0., 10.427, 2.122), Y, 0.046, 1.131, NAVY);
            b.disc(vec3(0., 9.999, 2.122), Y, 0.071, 0.154, NAVY);
            if i % 2 == 0 {
                b.pin(vec3(0., 10.997, 2.122), Y, 0.069, BRASS);
            }
        });
    }
    b.disc(Y * 9.854, Y, 2.285, 0.238, NAVY);
    b.ring(Y * 9.926, Y, 2.274, 0.049, AGED);
    for h in [10.274, 10.654, 10.966] {
        b.ring(Y * h, Y, 2.122, 0.043, NAVY);
    }
    b.disc(Y * 10.27, Y, 1.434, 0.737, LIME);
    b.disc(Y * 10.575, Y, 1.531, 0.152, NAVY);
}
fn lantern(b: &mut Bench) {
    b.at(O, ry(0.241), |b| {
        b.glass(0.154, |b| {
            b.turn(O, Y, &[(1.331, 10.581), (1.331, 12.347)], PANE, 12)
        });
        for i in 0..12 {
            let p = around(Y, TAU * i as f32 / 12.) * 1.33;
            b.rod(p + Y * 10.625, p + Y * 12.39, 0.055, NAVY, 9);
        }
    });
    b.turn(
        O,
        Y,
        &[
            (0.327, 10.606),
            (0.327, 10.771),
            (0.242, 10.913),
            (0.131, 11.05),
            (0.13, 11.579),
        ],
        AGED,
        20,
    );
    b.joint(0, |b| {
        // Opposing stepped lenses share a single vertical shaft.
        b.disc(SOURCE, Y, 0.602, 1.298, LENS);
        for h in [-0.646, 0.646] {
            b.disc(SOURCE + Y * h, Y, 0.728, 0.102, BRASS);
        }
        for i in -4..=4 {
            b.ring(SOURCE + Y * 0.127 * i as f32, Y, 0.608, 0.033, LENS);
        }
        for s in [-1., 1.] {
            b.rod(
                SOURCE + X * s * 0.62 + Y * 0.655,
                SOURCE + X * s * 0.62 - Y * 0.655,
                0.06,
                AGED,
                12,
            );
            let p = SOURCE + Z * s * 0.564;
            b.disc(p, Z, 0.594, 0.241, AGED);
            b.ball(p + Z * s * 0.115, vec3(0.577, 0.577, 0.176), LENS, 28);
            for (r, d) in [(0.19, 0.274), (0.331, 0.26), (0.43, 0.23), (0.524, 0.186)] {
                b.ring(p + Z * s * d, Z, r, 0.022, LENS);
            }
        }
    });
    b.disc(Y * 12.37, Y, 1.501, 0.18, NAVY);
    b.turn(
        O,
        Y,
        &[
            (0., 12.44),
            (1.672, 12.44),
            (1.672, 12.556),
            (1.611, 12.615),
            (1.324, 12.704),
            (0.719, 13.183),
            (0.403, 13.303),
            (0.267, 13.319),
            (0.203, 13.388),
            (0., 13.388),
        ],
        CAP,
        48,
    );
    for i in 0..12 {
        let z = around(Y, TAU * i as f32 / 12.);
        b.tube(
            &[
                (1.634, 12.579),
                (1.329, 12.71),
                (0.724, 13.19),
                (0.401, 13.308),
            ]
            .map(|(r, h)| z * r + Y * h),
            0.029,
            CAP.tint(1.22),
            6,
        );
    }
    b.ring(Y * 12.504, Y, 1.673, 0.04, CAP.tint(0.63));
    b.disc(Y * 13.495, Y, 0.204, 0.343, NAVY);
    b.disc(Y * 13.644, Y, 0.267, 0.094, CAP);
    b.rod(Y * 13.627, Y * 14.362, 0.041, AGED, 9);
    b.ball(Y * 13.821, Vec3::splat(0.137), BRASS, 16);
    b.ball(Y * 14.372, Vec3::splat(0.076), LIGHT, 12);
}

pub(super) fn make(b: &mut Bench) {
    round_wall(b);
    entry(b);
    apertures(b);
    deck(b);
    lantern(b);
}
pub(super) fn pose(t: f32, _: f32, out: &mut Vec<Mat4>) {
    out.push(Mat4::from_rotation_y(1.097 * t - 0.759));
}
