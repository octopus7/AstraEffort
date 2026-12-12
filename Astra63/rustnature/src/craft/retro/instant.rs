//! Square instant-film camera. The print slides along a shallow ramp,
//! maintaining contact with the rollers until the shot has developed.
use super::*;
const AQUA: Finish = Finish(0x208585, Mat::Enamel);
const BUTTON: Vec3 = vec3(-0.052, 0.067, 0.069);
const FLASH: Vec3 = vec3(-0.05, 0.092, 0.065);
const SLOT: Vec3 = vec3(0., 0.021, 0.077);
const ANGLE: f32 = 0.087;
const HALF: f32 = 0.0525;
fn lens(b: &mut Bench) {
    let p = vec3(0., 0.069, 0.061);
    b.turn(
        p,
        Z,
        &[
            (0., 0.),
            (0.0354, 0.),
            (0.035, 0.006),
            (0.032, 0.012),
            (0.032, 0.023),
            (0.0263, 0.026),
            (0., 0.025),
        ],
        PLASTIC,
        56,
    );
    b.ring(p + Z * 0.011, Z, 0.032, 0.00146, STEEL);
    for i in 0..51 {
        let q = p + around(Z, TAU * i as f32 / 51.) * 0.0317;
        b.rod(q + 0.012 * Z, q + 0.021 * Z, 0.00127, DARK, 6);
    }
    for (r, depth, c) in [
        (0.028, 0.0248, BRASS),
        (0.023, 0.0251, IRON),
        (0.019, 0.0256, CHARCOAL),
    ] {
        b.ring(p + depth * Z, Z, r, 0.00114, c);
    }
    b.ball(
        p + 0.0251 * Z,
        vec3(0.018, 0.018, 0.0049),
        Finish(0x192844, Mat::Enamel),
        32,
    );
    b.ball(
        p + vec3(0.005, 0.006, 0.0294),
        vec3(0.0031, 0.0021, 0.00047),
        STEEL,
        12,
    );
    b.glass(0.27, |b| {
        b.ball(p + Z * 0.025, vec3(0.0187, 0.0187, 0.0063), STEEL, 28)
    });
}
fn body(b: &mut Bench) {
    b.block(
        vec3(0., 0.026, 0.),
        vec3(0.153, 0.051, 0.147),
        0.012,
        PLASTIC,
    );
    b.block(vec3(0., 0.038, 0.), vec3(0.157, 0.017, 0.153), 0.007, AQUA);
    b.block(vec3(0., 0.071, 0.), vec3(0.154, 0.078, 0.125), 0.014, CREAM);
    b.block(
        vec3(0., 0.073, -0.055),
        vec3(0.141, 0.069, 0.023),
        0.009,
        AQUA,
    );
    b.block(
        vec3(0., 0.061, -0.067),
        vec3(0.108, 0.037, 0.005),
        0.002,
        PLASTIC,
    );
    b.label(vec3(0.049, 0.063, 0.063), "IRIS", 0.0059, PLASTIC);
    b.block(
        SLOT - Z * 0.004,
        vec3(0.128, 0.021, 0.008),
        0.0038,
        CHARCOAL,
    );
    b.block(
        SLOT,
        vec3(0.11, 0.007, 0.0018),
        0.0008,
        Finish(0x0d0c11, Mat::Enamel),
    );
    for (i, c) in [0xde4b34, 0xfb8327, 0xfaca42, 0x87c041, 0x1094ad]
        .into_iter()
        .enumerate()
    {
        let x = (i as f32 - 2.) * 0.004;
        let stripe = Finish(c, Mat::Enamel);
        b.block(
            vec3(x, 0.11, 0.),
            vec3(0.004, 0.0006, 0.098),
            0.00022,
            stripe,
        );
        let path = (0..=12)
            .map(|j| {
                let a = FRAC_PI_2 * j as f32 / 12.;
                vec3(x, 0.096 + 0.014 * a.cos(), 0.0485 + 0.014 * a.sin())
            })
            .collect::<Vec<_>>();
        b.band(&path, X, 0.004, 0.00058, stripe);
        b.block(
            vec3(x, 0.068, 0.0625),
            vec3(0.004, 0.059, 0.00058),
            0.00021,
            stripe,
        );
        b.block(
            vec3(x, 0.038, 0.0765),
            vec3(0.004, 0.006, 0.00063),
            0.00025,
            stripe,
        );
    }
    for s in [-1., 1.] {
        let view = vec3(0.051, 0.09, 0.065 * s);
        b.block(view, vec3(0.034, 0.023, 0.011), 0.005, PLASTIC);
        b.block(view + s * Z * 0.005, vec3(0.026, 0.016, 0.004), 0.002, IRON);
        b.block(
            view + s * Z * 0.007,
            vec3(0.021, 0.013, 0.002),
            0.0008,
            Finish(0x273654, Mat::Enamel),
        );
        b.ring(vec3(s * 0.078, 0.08, -0.022), X, 0.007, 0.0016, STEEL);
    }
    b.block(FLASH - Z * 0.003, vec3(0.033, 0.018, 0.008), 0.0037, STEEL);
    b.block(
        FLASH + Z * 0.001,
        vec3(0.03, 0.014, 0.002),
        0.0009,
        Finish(0xffe8d4, Mat::Flash),
    );
    for j in -6..=6 {
        b.block(
            FLASH + vec3(j as f32 * 0.0021, 0., 0.002),
            vec3(0.00054, 0.013, 0.0004),
            0.00015,
            STEEL,
        );
    }
    b.disc(BUTTON - 0.004 * Z, Z, 0.012, 0.009, PLASTIC);
    b.joint(0, |b| {
        b.disc(BUTTON, Z, 0.009, 0.009, Finish(0xef4325, Mat::Enamel))
    });
}

const TRAVEL: f32 = 0.102;
fn direction() -> Vec3 {
    rx(ANGLE) * Z
}
fn progress(a: f32) -> f32 {
    let u = ((a - 0.104) / 0.578).clamp(0., 1.);
    u * u * (3. - 2. * u)
}
fn pulse(a: f32) -> f32 {
    (1. - ((a - 0.076) / 0.056).abs()).max(0.).powi(2)
}
pub(super) fn make(b: &mut Bench) {
    body(b);
    lens(b);
    b.joint(1, |b| {
        b.at(SLOT - direction() * HALF, rx(ANGLE), |b| {
            b.block(
                O,
                vec3(0.089, 0.0013, HALF * 2.),
                0.00062,
                Finish(0xfffbeb, Mat::Enamel),
            );
            b.surface(
                [1, 1],
                Vec2::ONE,
                Y,
                |u, v| vec3((u - 0.5) * 0.079, 0.00071, (0.5 - v) * 0.079 - 0.007),
                |_, _| Finish(0xf8ebe6, Mat::Photo),
            );
            b.at(vec3(0., 0.00068, 0.042), rx(-FRAC_PI_2), |b| {
                b.label(O, "COAST  01", 0.0046, PLASTIC)
            });
        })
    });
}
pub(super) fn light(_t: f32, a: f32) -> (Vec4, Vec4) {
    (
        (FLASH + Z * 0.011).extend(0.191),
        (pulse(a) * vec3(1.11, 1.21, 1.53)).extend(0.),
    )
}
pub(super) fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    out.push(Mat4::from_translation(
        -Z * 0.0039 * (1. - ((a - 0.076) / 0.079).abs()).max(0.),
    ));
    out.push(Mat4::from_translation(direction() * TRAVEL * progress(a)));
}
pub(super) fn sweep() -> Vec<Vec3> {
    [-0.046, 0.046]
        .map(|x| SLOT + X * x + direction() * TRAVEL)
        .to_vec()
}
#[test]
fn film_never_hits_the_floor_and_trailing_edge_stays_in_the_slot() {
    let mut previous = 0.;
    for k in 0..101 {
        let d = TRAVEL * progress(k as f32 * 0.01);
        assert!(d >= previous && d < 2. * HALF);
        assert!((SLOT + d * direction()).y > 0.001);
        previous = d;
    }
    assert_eq!(pulse(0.), 0.);
    assert_eq!(pulse(1.), 0.);
    assert_eq!(pulse(0.076), 1.);
}
