//! A tapered highball with a striped paper straw and rising bubbles.
use super::*;
use crate::crops::Leaf;
const LEVEL: f32 = 0.132;
const BUBBLES: usize = 83;
const COLD: Finish = Finish(0xbde3eb, Mat::ClearGlass);
const PEEL: Finish = Finish(0xffbf0e, Mat::Fruit);
fn width(y: f32) -> f32 {
    0.0319 + y * 0.046
}
fn slice(b: &mut Bench, r: f32, colour: Finish) {
    b.turn(
        O,
        Z,
        &[
            (r * 0.889, -0.0038),
            (r * 0.974, -0.0038),
            (r, -0.0029),
            (r, 0.0031),
            (r * 0.974, 0.0039),
            (r * 0.886, 0.0039),
        ],
        colour,
        60,
    );
    b.disc(O, Z, r * 0.947, 0.00703, Finish(0xffedaa, Mat::Petal));
    for side in [-1., 1.] {
        for i in 0..10 {
            let a = TAU * i as f32 / 10.;
            let tint = colour.mix(0xffed84, 0.453 + 0.14 * a.cos());
            b.surface(
                [12, 8],
                Vec2::ONE,
                Z * side,
                |u, t| {
                    let phi = a + (u - 0.5) * (0.569 - 0.097 * (t * 2. - 1.).powi(6));
                    let x = 0.092 + t * (0.795 - 0.047 * (2. * u - 1.).powi(4));
                    let height =
                        0.0036 + 0.00029 * (t * PI).sin() + 0.00018 * (u * 21.).cos().powi(2);
                    vec3(phi.cos() * x * r, phi.sin() * x * r, height * side)
                },
                |u, t| tint.tint(1.087 + 0.083 * (u * 30. + t).cos()),
            );
        }
    }
}
fn straw(b: &mut Bench) {
    let start = vec3(0.007, 0.016, 0.006);
    let end = vec3(-0.046, 0.218, -0.011);
    let d = end - start;
    let n = d.normalize();
    let x = n.any_orthonormal_vector();
    let z = n.cross(x);
    let r = 0.00309;
    b.turn(
        start,
        n,
        &[
            (r, 0.),
            (r, d.length()),
            (r - 0.00046, d.length()),
            (r - 0.00046, 0.),
        ],
        PORCELAIN,
        22,
    );
    b.surface(
        [9, 371],
        vec2(0.008, 0.258),
        O,
        |u, t| {
            let a = TAU * (t * 13. + u * 0.358);
            start + d * t + (x * a.cos() + z * a.sin()) * (r + 0.000061)
        },
        |_, _| RED,
    )
}

fn ice(b: &mut Bench) {
    let mut rng = Rng::new(247);
    let start = b.m.vertices.len();
    for i in 0..7 {
        let phase = i as f32 * 2.397;
        let p = radial(phase) * 0.0179 + Y * (0.099 + i as f32 * 0.0073);
        b.glass(0.471, |b| {
            b.at(
                p,
                ry(phase) * rx(rng.range(-0.613, 0.571)) * rz(0.277),
                |b| b.block(O, Vec3::splat(0.021), 0.0041, COLD),
            )
        });
    }
    for v in &mut b.m.vertices[start..] {
        v.data[0] = 2.;
    }
}
fn glass(b: &mut Bench) {
    let start = b.m.vertices.len();
    b.glass(0.716, |b| {
        b.turn(
            O,
            Y,
            &[
                (0., 0.009),
                (0.028, 0.009),
                (width(0.013) - 0.002, 0.013),
                (width(LEVEL) - 0.002, LEVEL + 0.0007),
                (0.034, LEVEL),
                (0., LEVEL),
            ],
            COLD,
            60,
        )
    });
    for v in &mut b.m.vertices[start..] {
        v.data[1] = 1.;
    }
    b.glass(0.133, |b| {
        b.turn(
            O,
            Y,
            &[
                (0., 0.),
                (0.029, 0.),
                (width(0.003), 0.003),
                (width(0.156), 0.156),
                (width(0.156) - 0.002, 0.156),
            ],
            COLD,
            64,
        );
        b.ring(Y * 0.156, Y, width(0.156) - 0.00081, 0.00111, COLD);
        b.ring(Y * 0.0088, Y, 0.0316, 0.00118, COLD);
    });
    let start = b.m.vertices.len();
    let mut rng = Rng::new(71153);
    for _ in 0..146 {
        let y = rng.range(0.011, 0.117);
        let center = Y * y + radial(TAU * rng.unit()) * width(y);
        let size = rng.range(0.00031, 0.00126);
        b.glass(0.384, |b| {
            b.ball(center, vec3(1., 1.248, 1.) * size, COLD, 7)
        });
    }
    for v in &mut b.m.vertices[start..] {
        v.data[0] = 1.;
    }
}
fn bead(i: usize) -> (Vec3, f32) {
    let mut rng = Rng::new(84338 + 19357 * i as u32);
    let center = radial(2.399 * i as f32) * rng.range(0.014, 0.0277) + Y * 0.012;
    (center, rng.range(0.00043, 0.00155))
}
pub(super) fn pose(t: f32, _: f32, out: &mut Vec<Mat4>) {
    for i in 0..BUBBLES {
        let (p, r) = bead(i);
        let a = (t * (0.413 + r * 371.) + i as f32 * 0.1547).fract();
        let pulse = (PI * a).sin().max(0.).sqrt() * 0.97 + 0.028;
        let center = p + Y * (LEVEL - 0.013) * a + radial(t * 7.18 + i as f32) * a * 0.00171;
        out.push(Mat4::from_scale_rotation_translation(
            Vec3::splat(pulse),
            Quat::IDENTITY,
            center - p * pulse,
        ));
    }
}
pub(super) fn make(b: &mut Bench) {
    straw(b);
    b.at(vec3(0.036, 0.158, 0.011), ry(0.023) * rx(0.073), |b| {
        slice(b, 0.0364, PEEL)
    });
    b.at(vec3(0.002, 0.073, 0.016), ry(0.148) * rx(0.217), |b| {
        slice(b, 0.023, Finish(0xabcd2b, Mat::Fruit))
    });
    b.at(vec3(-0.001, 0.034, -0.012), ry(-0.25) * rx(-0.356), |b| {
        slice(b, 0.023, PEEL)
    });
    let branch = vec3(0.001, 0.137, -0.009);
    b.rod(
        branch - Y * 0.036,
        branch + Y * 0.026,
        0.0011,
        Finish(0x41752a, Mat::Blade),
        7,
    );
    for i in 0..5 {
        let a = i as f32 * 2.4;
        Leaf {
            base: branch + Y * (0.0043 * i as f32),
            span: radial(a) * 0.022 + Y * (0.017 + 0.0033 * i as f32),
            width: 0.0113,
            arch: 0.0061,
            color: rgb(0x73aa32),
        }
        .form(&mut b.m, 25, 0.337, 0.142, Mat::Leaf);
    }
    for i in 0..BUBBLES {
        let (p, r) = bead(i);
        b.joint(i, |b| {
            b.ball(p, Vec3::splat(r), Finish(0xfffbd2, Mat::Enamel), 7)
        });
    }
    ice(b);
    glass(b);
}
