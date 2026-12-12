//! Two turns and three sectors with a flexible pointer riding over the outer pins.
use super::*;
const HUB: Vec3 = vec3(0., 1.287, 0.);
const POINTER: Vec3 = vec3(0., 2.316, 0.185);
const N: usize = 12;
fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    let spin = 2.25 * TAU * a;
    let phase = (spin * N as f32).cos();
    let bend = -0.618 * smooth(-0.371, 1., -phase);
    out.push(pivot(HUB, rz(spin)));
    out.push(pivot(POINTER, rz(bend)));
}
fn face(b: &mut Bench) {
    b.disc(HUB, Z, 0.929, 0.116, INK);
    b.ring(HUB + Z * 0.056, Z, 0.909, 0.031, BRASS);
    b.ring(HUB - Z * 0.056, Z, 0.872, 0.022, ROSE);
    for j in 0..N {
        let c = [ROSE, BLUE, TURQUOISE, YELLOW][j % 4];
        let mark = if j % 4 == 3 { INK } else { CREAM };
        let edge = PI / N as f32;
        b.at(HUB, rz(j as f32 * 2. * edge), |b| {
            b.surface(
                [10, 3],
                vec2(0.431, 0.779),
                Z,
                |u, v| circle(FRAC_PI_2 + (2. * u - 1.) * edge) * (0.107 + v * 0.773) + Z * 0.061,
                |_, v| c.tint(0.877 + 0.133 * v),
            );
            let d = circle(FRAC_PI_2 + edge);
            b.rod(
                d * 0.119 + Z * 0.062,
                d * 0.874 + Z * 0.062,
                0.012,
                CREAM,
                7,
            );
            b.disc(d * 0.827 + Z * 0.122, Z, 0.024, 0.132, BRASS);
            b.ball(d * 0.827 + Z * 0.19, Vec3::splat(0.031), LIGHT, 8);
            b.disc(Y * 0.79 + Z * 0.067, Z, 0.038, 0.019, INK);
            bulb(b, Y * 0.79 + Z * 0.077, 0.031, GOLD_LAMP);
            b.label(vec3(0., 0.608, 0.066), &(j + 1).to_string(), 0.116, mark);
            b.star(vec3(0., 0.368, 0.071), 0.061, 5, mark);
            b.rail(
                -Z * 0.072 + Y * 0.106,
                -Z * 0.072 + Y * 0.831,
                0.035,
                0.037,
                0.01,
                BLUE,
            );
        });
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Prize wheel", 0.346, 0.127, |b| {
        b.block(Y * 0.061, vec3(1.206, 0.122, 0.664), 0.058, INK);
        b.block(Y * 0.136, vec3(1.11, 0.069, 0.606), 0.033, BRASS);
        b.block(
            vec3(0., 1.237, -0.222),
            vec3(0.186, 2.207, 0.114),
            0.041,
            ROSE,
        );
        for s in [-1., 1.] {
            b.rail(
                vec3(s * 0.408, 0.167, -0.211),
                HUB - Z * 0.198,
                0.129,
                0.109,
                0.027,
                TURQUOISE,
            );
            b.disc(HUB + Z * s * 0.122, Z, 0.186, 0.071, BRASS);
        }
        b.rod(HUB - Z * 0.297, HUB + Z * 0.178, 0.089, STEEL, 18);
        b.disc(HUB + Z * 0.161, Z, 0.157, 0.044, INK);
        b.star(HUB + Z * 0.189, 0.138, 5, YELLOW);
        b.block(
            vec3(0., 2.307, -0.005),
            vec3(0.119, 0.114, 0.415),
            0.041,
            INK,
        );
        b.joint(0, face);
        b.joint(1, |b| {
            b.plate(
                POINTER,
                &[vec2(-0.077, 0.026), vec2(0.077, 0.026), vec2(0., -0.275)],
                0.046,
                0.014,
                ROSE,
            );
            b.disc(POINTER + Z * 0.022, Z, 0.054, 0.083, BRASS);
        });
    })
    .animated(pose, vec![])
    .interactive(["Spin wheel", "Reset wheel"])
    .cycle(2.679)
}
