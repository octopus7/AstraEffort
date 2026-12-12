//! Narrow-gauge tank engine. The crank pins on opposite sides are offset
//! by one quarter turn. Connecting rods meet the sliding crossheads exactly.
use super::*;
const GREEN: Finish = Finish(0x126058, Mat::Enamel);
const FOREST: Finish = Finish(0x143c3b, Mat::Enamel);
const RED: Finish = Finish(0xaf2520, Mat::Enamel);
const TRIM: Finish = Finish(0xedb94c, Mat::Brass);
const GOLD: Finish = Finish(0xffdf82, Mat::Enamel);
const LOCATIONS: [f32; 3] = [-1.665, -0.478, 0.709];
const R: f32 = 0.547;
const THROW: f32 = 0.277;
const LENGTH: f32 = 1.611;
const SIDE: f32 = 0.77;
const BEAM: Vec3 = vec3(0., 2.684, 2.267);
fn hub(s: f32, i: usize) -> Vec3 {
    vec3(SIDE * s, R, LOCATIONS[i])
}
fn offset(angle: f32) -> Vec3 {
    (Y * angle.cos() + Z * angle.sin()) * THROW
}
fn axle(s: f32) -> Vec3 {
    vec3(s * 0.999, R, LOCATIONS[1])
}
fn slider(s: f32, angle: f32) -> Vec3 {
    let crank = offset(angle);
    axle(s) + Z * (crank.z + (LENGTH * LENGTH - crank.y * crank.y).sqrt())
}
fn pose(t: f32, _action: f32, out: &mut Vec<Mat4>) {
    for s in [-1., 1.] {
        let angle = 2.384 * t + if s < 0. { FRAC_PI_2 } else { 0. };
        for j in 0..3 {
            out.push(pivot(hub(s, j), rx(angle)));
        }
        out.push(Mat4::from_translation(offset(angle) - offset(0.)));
        let crank = axle(s) + offset(angle);
        let end = slider(s, angle);
        let direction = (end - crank) / LENGTH;
        out.push(Mat4::from_rotation_translation(
            rx((-direction.y).atan2(direction.z)),
            crank,
        ));
        out.push(Mat4::from_translation(end - axle(s)));
        out.push(pivot(vec3(s * SIDE, 0.339, 2.158), rx(angle * R / 0.339)));
    }
}

fn wheel(b: &mut Bench, p: Vec3, n: Vec3, r: f32) {
    let shape = [
        (0.819, -0.134),
        (1., -0.134),
        (1., 0.134),
        (0.934, 0.161),
        (0.819, 0.161),
        (0.819, -0.134),
    ];
    b.turn(p, n, &shape.map(|(a, t)| (a * r, t * r)), IRON, 44);
    b.ring(p + n * 0.159 * r, n, 0.937 * r, r * 0.026, STEEL);
    b.ring(p + n * 0.14 * r, n, 0.823 * r, r * 0.051, RED);
    for j in 0..14 {
        let axis = around(n, j as f32 * TAU / 14.);
        b.rail(
            p + axis * 0.12 * r,
            p + axis * 0.856 * r,
            r * 0.098,
            r * 0.098,
            r * 0.021,
            RED,
        );
    }
    b.disc(p, n, 0.274 * r, r * 0.374, RED);
    b.disc(p + n * 0.187 * r, n, r * 0.161, r * 0.068, DARK);
    b.pin(p + n * 0.222 * r, n, 0.093 * r, TRIM);
}
fn running_gear(b: &mut Bench) {
    for z in LOCATIONS {
        b.rod(vec3(-SIDE, R, z), vec3(SIDE, R, z), 0.087, IRON, 12);
    }
    b.rod(
        vec3(-SIDE, 0.339, 2.158),
        vec3(SIDE, 0.339, 2.158),
        0.067,
        DARK,
        12,
    );
    b.block(
        vec3(0., 0.812, -0.128),
        vec3(1.207, 0.412, 4.563),
        0.069,
        DARK,
    );
    for (index, s) in [-1., 1.].into_iter().enumerate() {
        let n = X * s;
        let first = index * 7;
        for i in 0..3 {
            let p = hub(s, i);
            b.joint(first + i, |b| {
                wheel(b, p, n, R);
                b.block(
                    p - Y * 0.284 + n * 0.048,
                    vec3(0.072, 0.189, 0.464),
                    0.034,
                    IRON,
                );
                b.rod(p + offset(0.), p + offset(0.) + n * 0.172, 0.074, BRASS, 12);
            });
        }
        b.joint(first + 3, |b| {
            let pt = |i| hub(s, i) + offset(0.) + n * 0.146;
            b.rail(pt(0), pt(2), 0.066, 0.093, 0.014, STEEL);
            for j in 0..3 {
                b.disc(pt(j), n, 0.107, 0.107, STEEL);
                b.disc(pt(j) + n * 0.058, n, 0.073, 0.027, IRON);
                b.pin(pt(j) + n * 0.081, n, 0.042, BRASS);
            }
        });
        b.joint(first + 4, |b| {
            b.block(Z * (LENGTH * 0.5), vec3(0.074, 0.106, LENGTH), 0.02, STEEL);
            b.block(
                Z * (LENGTH * 0.5) + n * 0.038,
                vec3(0.013, 0.038, LENGTH - 0.27),
                0.005,
                RED,
            );
            for p in [O, Z * LENGTH] {
                b.disc(p, n, 0.094, 0.084, BRASS);
                b.pin(p + n * 0.057, n, 0.061, IRON);
            }
        });
        let frame = axle(s);
        b.joint(first + 5, |b| {
            let p = frame - n * 0.091;
            b.block(p, vec3(0.126, 0.252, 0.184), 0.024, AGED);
            b.rod(p, p + Z * 0.779, 0.059, STEEL, 12);
        });
        for sign in [-1., 1.] {
            b.block(
                vec3(0.896 * s, R + 0.149 * sign, 1.182),
                vec3(0.086, 0.056, 0.947),
                0.012,
                IRON,
            );
        }
        let p = vec3(0.904 * s, R, 1.904);
        b.disc(p, Z, 0.236, 0.652, FOREST);
        for sign in [-1., 1.] {
            b.disc(p + sign * Z * 0.286, Z, 0.261, 0.063, BRASS);
        }
        b.disc(p + Z * 0.3187, Z, 0.197, 0.068, IRON);
        b.joint(first + 6, |b| {
            wheel(b, vec3(s * SIDE, 0.339, 2.158), n, 0.339)
        });
    }
}

fn cab(b: &mut Bench) {
    let mid = vec3(0., 1.61, -1.802);
    b.block(mid, vec3(2.031, 0.937, 1.639), 0.066, GREEN);
    b.block(mid + Y * 0.433, vec3(2.091, 0.084, 1.703), 0.021, TRIM);
    for z in [-2.543, -1.052] {
        for x in [-0.963, 0., 0.963] {
            b.block(vec3(x, 2.627, z), vec3(0.113, 1.174, 0.119), 0.023, FOREST);
        }
        for s in [-1., 1.] {
            pane(b, vec3(s * 0.482, 2.627, z), vec3(0.876, 1.102, 0.038));
        }
    }
    for s in [-1., 1.] {
        let side = vec3(s * 1.017, 1.679, -1.733);
        b.at(side, ry(s * FRAC_PI_2), |b| {
            b.block(O, vec3(0.881, 0.431, 0.046), 0.022, TRIM);
            b.block(Z * 0.022, vec3(0.819, 0.368, 0.034), 0.016, FOREST);
            b.label(Z * 0.041, "063", 0.213, GOLD);
            for x in [-0.649, 0.649] {
                b.rod(
                    vec3(x, -0.284, 0.043),
                    vec3(x, 0.301, 0.043),
                    0.023,
                    TRIM,
                    8,
                );
                for sign in [-1., 1.] {
                    b.pin(vec3(x, sign * 0.281, 0.012), Z, 0.049, TRIM);
                }
            }
        });
        pane(b, vec3(s * 0.973, 2.627, -1.562), vec3(0.035, 1.083, 0.933));
        b.block(
            vec3(s * 0.952, 2.63, -2.059),
            vec3(0.094, 1.157, 0.063),
            0.018,
            GREEN,
        );
        b.block(
            vec3(s * 0.968, 2.693, -1.807),
            vec3(0.087, 0.051, 1.457),
            0.013,
            GREEN,
        );
        b.block(
            vec3(s * 0.611, 2.202, -1.93),
            vec3(0.436, 0.299, 0.381),
            0.064,
            LEATHER,
        );
        for j in 0..3 {
            b.block(
                vec3(s * 1.063, 0.537 + 0.21 * j as f32, -2.436),
                vec3(0.323, 0.064, 0.39),
                0.016,
                IRON,
            );
        }
        b.rail(
            vec3(s * 0.971, 0.532, -2.44),
            vec3(s * 0.971, 1.172, -2.44),
            0.06,
            0.26,
            0.013,
            DARK,
        );
        light(
            b,
            vec3(s * 0.843, 1.806, -2.621),
            -Z,
            0.097,
            Finish(0xfe2b14, Mat::Neon),
        );
    }
    // Twin pressure gauges and a small valve stand inside the cab.
    b.block(
        vec3(0., 2.189, -1.282),
        vec3(1.242, 0.248, 0.263),
        0.043,
        FOREST,
    );
    for s in [-1., 1.] {
        let p = vec3(s * 0.312, 2.577, -1.267);
        b.rod(p - Y * 0.403, p, 0.049, BRASS, 8);
        b.disc(p, Z, 0.172, 0.117, AGED);
        b.disc(p - Z * 0.067, Z, 0.149, 0.023, PALE);
        b.rod(
            p - Z * 0.088,
            p - Z * 0.088 + X * 0.093 * s + Y * 0.067,
            0.011,
            RED,
            6,
        );
        b.pin(p - Z * 0.083, -Z, 0.027, IRON);
        let knob = vec3(s * 0.582, 2.394, -1.399);
        b.rod(knob - Y * 0.216, knob, 0.016, BRASS, 7);
        b.ball(knob, Vec3::splat(0.052), RED, 8);
    }
    b.block(
        vec3(0., 3.157, -1.807),
        vec3(2.139, 0.151, 1.827),
        0.047,
        GREEN,
    );
    for sign in [-1., 1.] {
        b.surface(
            [24, 1],
            vec2(2.25, 2.112),
            Y * sign,
            |u, v| {
                let x = u * 2. - 1.;
                vec3(
                    x * 1.218,
                    3.421 - x * x * 0.211 + sign * 0.061,
                    -2.891 + v * 2.143,
                )
            },
            |_, _| DARK,
        );
    }
    for z in [-2.891, -0.748] {
        let e = (0..=24)
            .map(|i| {
                let x = i as f32 / 12. - 1.;
                vec3(x * 1.218, 3.421 - x * x * 0.211, z)
            })
            .collect::<Vec<_>>();
        b.tube(&e, 0.067, IRON, 8);
    }
    for s in [-1., 1.] {
        b.rod(
            vec3(s * 1.217, 3.211, -2.891),
            vec3(s * 1.217, 3.211, -0.748),
            0.069,
            DARK,
            8,
        );
    }
    b.block(
        vec3(0., 3.518, -1.773),
        vec3(1.018, 0.217, 0.77),
        0.069,
        GREEN,
    );
    b.block(
        vec3(0., 3.627, -1.773),
        vec3(1.182, 0.104, 0.891),
        0.046,
        DARK,
    );
    for z in [-1.942, -1.781, -1.621] {
        b.block(vec3(0., 3.686, z), vec3(0.836, 0.062, 0.073), 0.027, IRON);
    }
    b.block(
        vec3(0., 1.643, -2.64),
        vec3(1.142, 0.461, 0.087),
        0.036,
        DARK,
    );
    b.at(vec3(0., 1.623, -2.691), ry(PI), |b| {
        b.label(O, "ALPINE", 0.143, PALE)
    });
}

fn boiler(b: &mut Bench) {
    let p = vec3(0., 1.846, 0.);
    b.disc(p + Z * 0.201, Z, 0.725, 2.693, GREEN);
    b.disc(p + Z * 1.723, Z, 0.739, 0.981, IRON);
    for z in [-0.834, -0.203, 0.414, 1.079, 1.309, 2.151] {
        b.disc(p + Z * z, Z, 0.754, 0.071, BRASS);
        b.ring(p + Z * z, Z, 0.749, 0.018, LIGHT);
    }
    let front = p + Z * 2.247;
    b.disc(front, Z, 0.659, 0.126, DARK);
    b.ring(front + Z * 0.071, Z, 0.619, 0.049, STEEL);
    b.pin(front + Z * 0.032, Z, 0.51, IRON);
    for j in 0..16 {
        b.pin(
            front + around(Z, j as f32 * TAU / 16.) * 0.616 + Z * 0.111,
            Z,
            0.033,
            BRASS,
        );
    }
    b.disc(front + Z * 0.377, Z, 0.242, 0.088, LIGHT);
    b.disc(front + Z * 0.423, Z, 0.211, 0.03, RED);
    b.label(front + Z * 0.442, "63", 0.132, PALE);
    for s in [-1., 1.] {
        let n = s * X;
        for z in [-0.69, 0.22, 1.103, 1.834] {
            let a = p + n * 0.664 + Y * 0.157 + Z * z;
            b.rod(a, a + n * 0.171, 0.032, BRASS, 7);
        }
        b.tube(
            &[
                vec3(s * 0.811, 1.439, -0.834),
                vec3(s * 0.811, 2.014, -0.834),
                vec3(s * 0.811, 2.014, 1.957),
                vec3(s * 0.811, 1.64, 2.036),
            ],
            0.027,
            TRIM,
            9,
        );
        b.rod(
            vec3(s * 0.758, 1.502, -0.964),
            vec3(s * 0.758, 1.502, 1.927),
            0.056,
            AGED,
            11,
        );
        for z in [-0.691, 0.517, 1.682] {
            b.disc(vec3(s * 0.758, 1.502, z), Z, 0.083, 0.083, BRASS);
        }
    }
    for (z, r, h) in [(-0.36, 0.361, 0.462), (0.551, 0.254, 0.386)] {
        let a = vec3(0., 2.458, z);
        b.disc(a + Y * h * 0.5, Y, r, h, BRASS);
        b.ball(a + Y * h, vec3(r, r * 0.551, r), BRASS, 23);
        b.ring(a + Y * 0.106, Y, r, 0.049, TRIM);
        b.ring(a + Y * (h - 0.073), Y, r, 0.036, AGED);
    }
    let stack = vec3(0., 2.444, 1.628);
    b.turn(
        stack,
        Y,
        &[
            (0.324, 0.),
            (0.331, 0.108),
            (0.213, 0.204),
            (0.21, 0.684),
            (0.386, 0.93),
            (0.386, 1.147),
            (0.24, 1.147),
            (0.197, 0.71),
            (0., 0.36),
        ],
        DARK,
        36,
    );
    for (r, h) in [
        (0.312, 0.124),
        (0.209, 0.609),
        (0.392, 0.983),
        (0.391, 1.142),
    ] {
        b.ring(stack + Y * h, Y, r, 0.037, BRASS);
    }
    b.rod(BEAM - Y * 0.323, BEAM, 0.114, IRON, 10);
    b.disc(BEAM, Z, 0.277, 0.385, DARK);
    b.ring(BEAM + Z * 0.189, Z, 0.243, 0.039, BRASS);
    b.pin(BEAM + Z * 0.181, Z, 0.23, LAMP);
}

fn buffers(b: &mut Bench) {
    b.block(
        vec3(0., 1.152, 0.),
        vec3(2.089, 0.158, 5.396),
        0.041,
        FOREST,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(s * 1.033, 1.176, 0.),
            vec3(0.043, 0.056, 5.324),
            0.016,
            TRIM,
        );
        b.block(
            vec3(0., 0.921, s * 2.712),
            vec3(2.144, 0.396, 0.243),
            0.049,
            CHERRY,
        );
        for side in [-1., 1.] {
            let p = vec3(side * 0.729, 0.923, 2.844 * s);
            b.disc(p, Z, 0.193, 0.092, IRON);
            b.disc(p + Z * s * 0.137, Z, 0.117, 0.218, STEEL);
            b.disc(p + Z * s * 0.266, Z, 0.209, 0.11, DARK);
        }
        b.ring(vec3(0., 0.863, s * 2.879), X, 0.133, 0.039, IRON);
    }
    for j in -6..=6 {
        let u = j as f32 / 6.;
        b.rail(
            vec3(0.891 * u, 0.781, 2.692),
            vec3(1.012 * u, 0.158, 3.26 - 0.309 * u.abs()),
            0.086,
            0.098,
            0.017,
            RED,
        );
    }
    for s in [-1., 1.] {
        b.rail(
            vec3(0., 0.157, 3.261),
            vec3(1.036 * s, 0.157, 2.948),
            0.111,
            0.091,
            0.019,
            CHERRY,
        );
    }
}

pub(super) fn model() -> Model {
    Bench::exhibit("Steam engine", 0.963, 0.227, |b| {
        running_gear(b);
        cab(b);
        boiler(b);
        buffers(b);
    })
    .lit(
        BEAM + Z * 0.479,
        2.803,
        vec3(1., 0.623, 0.257) * 1.836,
        0.022,
    )
    .interactive(["Lights off", "Lights on"])
    .animated(pose, vec![])
    .ground(0.)
}

#[test]
fn crank_rods_reach_both_pins_and_sliders_through_two_turns() {
    for step in 0..181 {
        let mut out = Vec::new();
        pose(step as f32 * TAU / (90. * 2.384), 0., &mut out);
        for (j, s) in [-1., 1.].into_iter().enumerate() {
            let slots = &out[j * 7..];
            let shaft = slots[4].transform_point3(O);
            let slide = slots[4].transform_point3(Z * LENGTH);
            let axle_end = slots[5].transform_point3(axle(s));
            assert!((1.578..2.23).contains(&(axle_end.z + 0.779)));
            assert!(slide.distance(axle_end) < 0.00001);
            assert!((slide.y - R).abs() < 0.00001);
            for i in 0..3 {
                let pin = hub(s, i) + offset(0.);
                let crank = slots[i].transform_point3(pin);
                let rod = slots[3].transform_point3(pin);
                assert!(crank.distance(rod) < 0.00001);
                assert!(
                    crank
                        .yz()
                        .distance(shaft.yz() + vec2(0., LOCATIONS[i] - LOCATIONS[1]))
                        < 0.00001
                );
            }
        }
    }
}
