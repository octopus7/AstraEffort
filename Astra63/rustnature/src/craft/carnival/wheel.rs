//! The wheel and every cabin share pin coordinates. Gravity keeps the
//! cabin floor horizontal throughout each full rotation.
use super::*;
const AXLE: Vec3 = vec3(0., 6.59, 0.);
const R: f32 = 4.483;
const COUNT: usize = 10;
fn radial(i: usize) -> Vec3 {
    circle(TAU * (i % COUNT) as f32 / COUNT as f32)
}

fn pose(t: f32, _a: f32, out: &mut Vec<Mat4>) {
    let rotation = rz(0.251 * t);
    out.push(pivot(AXLE, rotation));

    for i in 0..COUNT {
        let q = AXLE + rotation * radial(i) * R;
        out.push(Mat4::from_translation(q));
    }
}
fn seat(b: &mut Bench, c: Finish) {
    b.rod(-Z * 0.991, Z * 0.991, 0.073, STEEL, 8);
    b.block(-Y * 0.213, vec3(1.44, 0.156, 1.34), 0.076, c);
    b.block(-Y * 0.298, vec3(1.294, 0.073, 1.256), 0.031, CREAM);
    b.block(-Y * 1.186, vec3(1.316, 0.491, 1.206), 0.167, c);
    b.block(-Y * 0.963, vec3(1.338, 0.091, 1.231), 0.043, CREAM);
    b.block(-Y * 1.393, vec3(1.067, 0.213, 1.037), 0.093, INK);
    for s in [-1., 1.] {
        b.rod(s * Z * 0.617, -Y * 0.211 + s * Z * 0.491, 0.068, INK, 7);
        b.block(
            -Y * 0.915 + X * s * 0.409,
            vec3(0.316, 0.204, 0.943),
            0.064,
            INK,
        );
        for v in [-1., 1.] {
            let p = vec3(s * 0.563, 0., v * 0.524);
            b.rod(p - Y * 0.266, p - Y * 1.064, 0.048, INK, 6);
            bulb(b, p - Y * 0.331, 0.071, SUN);
        }
        pane(b, vec3(s * 0.549, -0.617, 0.), vec3(0.037, 0.646, 1.063));
        pane(b, vec3(0., -0.617, s * 0.549), vec3(1.151, 0.646, 0.037));
        b.block(
            vec3(0., -0.693, s * 0.577),
            vec3(1.111, 0.033, 0.036),
            0.016,
            BRASS,
        );
        b.disc(vec3(0., -1.197, s * 0.618), Z, 0.184, 0.059, CREAM);
        b.at(
            vec3(0., -1.197, s * 0.659),
            if s < 0. { ry(PI) } else { Quat::IDENTITY },
            |b| b.star(O, 0.144, 5, c),
        );
    }
}
fn rim(b: &mut Bench) {
    for s in [-1., 1.] {
        let p = AXLE + Z * s * 0.917;
        for (r, w, c) in [
            (R, 0.089, ROSE),
            (R - 0.383, 0.069, CREAM),
            (1.589, 0.063, YELLOW),
        ] {
            b.ring(p, Z, r, w, c);
        }
        for i in 0..COUNT {
            let d = radial(i);
            let next = radial(i + 1);
            b.rod(p, p + d * R, 0.074, BLUE, 7);
            b.rod(p + d * 1.588, p + next * (R - 0.381), 0.038, TURQUOISE, 6);
            b.rod(p + next * 1.588, p + d * (R - 0.381), 0.038, TURQUOISE, 6);
            b.disc(p + d * R, Z, 0.149, 0.267, BRASS);
            bulb(b, p + d * R + Z * s * 0.156, 0.112, SUN);
            for j in 1..7 {
                let f = i as f32 + j as f32 / 7.;
                let q = circle(TAU * f / COUNT as f32);
                b.rod(p + q * (R - 0.38), p + q * R, 0.021, LIGHT, 5);
                bulb(
                    b,
                    p + q * R + Z * s * 0.096,
                    0.063,
                    if j % 2 == 0 { BERRY } else { SUN },
                );
            }
            for j in 0..6 {
                let a = 1.711 + 0.388 * j as f32;
                bulb(b, p + d * a + Z * s * 0.077, 0.054, ICE);
            }
        }
    }
}
fn stand(b: &mut Bench) {
    b.block(Y * 0.141, vec3(6.91, 0.282, 3.717), 0.129, INK);
    b.block(Y * 0.307, vec3(6.926, 0.106, 3.641), 0.047, YELLOW);
    b.block(Y * 0.412, vec3(6.763, 0.116, 3.542), 0.047, TURQUOISE);
    for j in -9..=9 {
        let p = X * 0.337 * j as f32 + Y * 0.146;
        for s in [-1., 1.] {
            bulb(b, p + s * Z * 1.861, 0.067, SUN);
        }
    }
    b.disc(AXLE, Z, 0.403, 3.156, IRON);
    for s in [-1., 1.] {
        let n = Z * s;
        let base = n * 1.384 + Y * 0.492;
        let head = AXLE + n * 1.384;
        for sign in [-1., 1.] {
            let foot = base + X * sign * 2.673;
            b.rail(foot, head, 0.284, 0.289, 0.039, CREAM);
            b.rod(foot + n * 0.153, head + n * 0.153, 0.086, BLUE, 8);
            b.block(foot + Y * 0.164, vec3(0.693, 0.478, 0.592), 0.079, ROSE);
            for i in 0..11 {
                bulb(
                    b,
                    foot.lerp(head, 0.107 + 0.073 * i as f32) + n * 0.243,
                    0.059,
                    SUN,
                );
            }
        }
        b.disc(head, Z, 1.018, 0.391, INK);
        b.ring(head + n * 0.214, Z, 0.971, 0.082, YELLOW);
        b.disc(head + n * 0.196, Z, 0.841, 0.137, ROSE);
        b.at(
            head + n * 0.284,
            if s > 0. { Quat::IDENTITY } else { ry(PI) },
            |b| {
                b.star(O, 0.752, 5, CREAM);
                b.star(Z * 0.043, 0.588, 5, SUN);
                for j in 0..20 {
                    bulb(b, circle(j as f32 * TAU / 20.) * 0.868, 0.061, SUN);
                }
            },
        );
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Ferris wheel", 0.437, 0.144, |b| {
        stand(b);
        b.joint(0, rim);
        for j in 0..COUNT {
            b.joint(j + 1, |b| seat(b, PALETTE[j % PALETTE.len()]));
        }
    })
    .interactive(["Lights off", "Lights on"])
    .lit(
        AXLE + Z * 2.109,
        4.093,
        vec3(0.94, 0.501, 0.187) * 1.659,
        0.,
    )
    .animated(
        pose,
        vec![AXLE + Y * (R + 0.263), AXLE + X * 5.243, AXLE - X * 5.243],
    )
}
#[test]
fn wheel_joins_revolving_pins_with_level_cabins() {
    for i in 0..=100 {
        let mut out = vec![];
        pose(i as f32 * 0.26, 0., &mut out);
        for k in 0..COUNT {
            let pin = out[0].transform_point3(AXLE + radial(k) * R);
            assert!(pin.distance(out[k + 1].transform_point3(O)) < 0.00001);
            assert_eq!(out[k + 1].transform_vector3(Y), Y);
        }
    }
}
