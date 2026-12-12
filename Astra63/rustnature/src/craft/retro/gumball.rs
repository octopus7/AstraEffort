//! Countertop sweet dispenser with a packed glass globe. Each candy
//! settles on the lowest available contact with the bowl or another sweet.
use super::*;
const CANDY: [u32; 8] = [
    0xffd229, 0xe64235, 0x06b6bc, 0xff7199, 0x7cca49, 0xf18323, 0x7557bb, 0xfff0c4,
];
const RED_COAT: Finish = Finish(0xda362b, Mat::Enamel);
const CENTER: Vec3 = vec3(0., 0.296, 0.);
const R: f32 = 0.125;
const HIDDEN: Vec3 = vec3(0., 0.0595, 0.074);
const KNOB: Vec3 = vec3(0., 0.141, 0.1);
const FLAP: Vec3 = vec3(0., 0.084, 0.101);
fn packed() -> Vec<(Vec3, f32, Finish)> {
    let mut seed = 707_u32;
    let mut rand = || {
        seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
        (seed >> 8) as f32 / 16777216.
    };
    let mut candy: Vec<(Vec3, f32, Finish)> = Vec::new();
    for i in 0..211 {
        let radius = 0.0144 + 0.0031 * rand();
        let limit = R - radius - 0.002;
        let mut best = None;
        let mut low = 0.059;
        for _ in 0..19 {
            let phi = TAU * rand();
            let d = limit * rand().sqrt();
            let mut p = vec3(d * phi.cos(), 0., d * phi.sin());
            let boundary = (limit * limit - d * d).max(0.).sqrt();
            let mut h = (-boundary).max(radius - 0.096);
            for &(q, r, _) in &candy {
                let gap = (radius + r).powi(2) - p.xz().distance_squared(q.xz());
                if gap > 0. {
                    h = h.max(q.y + gap.sqrt());
                }
            }
            if h < low && h < boundary {
                p.y = h;
                best = Some(p);
                low = h;
            }
        }
        if let Some(p) = best {
            let c = Finish(CANDY[(i + ((rand() * 6.) as usize)) % 8], Mat::Enamel);
            candy.push((p, radius, c));
        }
    }
    candy
}
fn globe(b: &mut Bench) {
    for (p, r, c) in packed() {
        b.ball(CENTER + p, Vec3::splat(r), c, 12);
    }
    b.glass(0.19, |b| b.ball(CENTER, Vec3::splat(R), STEEL, 54));
    b.turn(
        CENTER,
        Y,
        &[
            (0., 0.103),
            (0.07, 0.103),
            (0.07, 0.111),
            (0.053, 0.121),
            (0.021, 0.128),
            (0., 0.128),
        ],
        RED_COAT,
        48,
    );
    b.ring(CENTER + Y * 0.107, Y, 0.069, 0.0038, BRASS);
    b.disc(CENTER + Y * 0.131, Y, 0.021, 0.008, STEEL);
    b.ball(CENTER + Y * 0.142, vec3(0.017, 0.014, 0.017), BRASS, 18);
}

pub(super) fn make(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.097, 0.),
            (0.108, 0.007),
            (0.109, 0.021),
            (0.097, 0.032),
            (0.079, 0.171),
            (0.092, 0.185),
            (0.094, 0.197),
            (0., 0.197),
        ],
        RED_COAT,
        52,
    );
    b.ring(Y * 0.188, Y, 0.091, 0.0039, BRASS);
    b.ring(Y * 0.032, Y, 0.097, 0.0033, BRASS);
    b.ring(Y * 0.008, Y, 0.107, 0.0034, PLASTIC);
    b.block(
        vec3(0., 0.114, 0.088),
        vec3(0.102, 0.151, 0.027),
        0.012,
        STEEL,
    );
    b.block(
        vec3(0., 0.107, 0.102),
        vec3(0.088, 0.132, 0.007),
        0.0031,
        CHARCOAL,
    );
    for s in [-1., 1.] {
        for y in [0.048, 0.166] {
            b.pin(vec3(s * 0.037, y, 0.105), Z, 0.0031, STEEL);
        }
    }
    b.disc(KNOB, Z, 0.029, 0.016, BRASS);
    b.ring(KNOB + Z * 0.009, Z, 0.026, 0.0019, LIGHT);
    b.block(
        KNOB + vec3(0., 0.018, 0.009),
        vec3(0.025, 0.0035, 0.003),
        0.001,
        PLASTIC,
    );
    b.joint(0, |b| {
        let p = KNOB + Z * 0.017;
        b.disc(p, Z, 0.012, 0.019, STEEL);
        b.block(p + Z * 0.011, vec3(0.069, 0.015, 0.012), 0.0058, STEEL);
        for s in [-1., 1.] {
            b.pin(p + Z * 0.017 + X * 0.025 * s, Z, 0.0031, BRASS);
        }
    });
    b.label(vec3(0., 0.098, 0.106), "25 C", 0.0107, CREAM);
    b.block(
        FLAP - Y * 0.022 + Z * 0.004,
        vec3(0.061, 0.047, 0.009),
        0.003,
        PLASTIC,
    );
    b.rod(
        FLAP + Z * 0.011 - X * 0.03,
        FLAP + Z * 0.011 + X * 0.03,
        0.0051,
        STEEL,
        12,
    );
    b.joint(1, |b| {
        let p = FLAP + vec3(0., -0.021, 0.012);
        b.block(p, vec3(0.054, 0.043, 0.006), 0.003, BRASS);
        b.star(p + Z * 0.003, 0.013, 5, RED_COAT);
    });
    b.block(
        vec3(0., 0.019, 0.133),
        vec3(0.082, 0.013, 0.087),
        0.006,
        RED_COAT,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(s * 0.037, 0.029, 0.133),
            vec3(0.009, 0.022, 0.079),
            0.004,
            STEEL,
        );
    }
    b.block(
        vec3(0., 0.029, 0.172),
        vec3(0.082, 0.022, 0.009),
        0.004,
        STEEL,
    );
    b.joint(2, |b| {
        b.ball(
            HIDDEN,
            Vec3::splat(0.017),
            Finish(0x38d4d5, Mat::Enamel),
            20,
        )
    });
    globe(b);
}
fn ramp(lo: f32, hi: f32, t: f32) -> f32 {
    let u = ((t - lo) / (hi - lo)).clamp(0., 1.);
    u * u * (3. - 2. * u)
}
pub(super) fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    let rotate = |p: Vec3, q: Quat| Mat4::from_rotation_translation(q, p - q * p);
    out.push(rotate(KNOB, rz(-PI * ramp(0., 0.43, a))));
    out.push(rotate(
        FLAP + Z * 0.011,
        rx(-1.372 * (ramp(0.26, 0.48, a) - ramp(0.719, 0.91, a))),
    ));
    let roll = ramp(0.394, 0.729, a);
    let drop = ((a - 0.497) / 0.206).clamp(0., 1.);
    let bounce = ramp(0.71, 0.82, a) - ramp(0.82, 0.918, a);
    let return_dist = ramp(0.73, 0.95, a) * 0.006;
    out.push(Mat4::from_translation(
        vec3(
            0.,
            0.0425 + 0.017 * (1. - drop * drop) + 0.004 * bounce,
            0.074 + 0.076 * roll - return_dist,
        ) - HIDDEN,
    ));
}
#[test]
fn sweets_are_disjoint_and_inside_the_globe() {
    let pile = packed();
    assert!(pile.len() > 100);
    for (i, &(p, r, _)) in pile.iter().enumerate() {
        assert!(p.length() + r < R && p.y - r >= -0.09601);
        for &(q, s, _) in &pile[..i] {
            assert!(p.distance(q) >= r + s - 1e-6);
        }
    }
}
