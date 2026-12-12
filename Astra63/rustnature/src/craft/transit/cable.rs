//! A suspended alpine gondola. Two doors ride on separate runners. The
//! complete cabin, doors and hanger swing about the same support pin.
use super::*;
const AZURE: Finish = Finish(0x1279a4, Mat::Enamel);
const INK: Finish = Finish(0x143959, Mat::Enamel);
const CREAM: Finish = Finish(0xffefd1, Mat::Enamel);
const OCHRE: Finish = Finish(0xff922b, Mat::Enamel);
const AXLE: Vec3 = vec3(0., 3.817, 0.);
const TRACK: f32 = 0.473;
fn pose(t: f32, a: f32, out: &mut Vec<Mat4>) {
    let roll = 0.049 * (t * 1.874).sin() + 0.012 * (t * 3.472).cos();
    let sway = pivot(AXLE, rz(roll) * rx(0.018 * (t * 1.641).sin()));
    out.push(sway);
    for s in [-1., 1.] {
        out.push(sway * Mat4::from_translation(X * (s * a * TRACK)));
    }
}
fn cabin(b: &mut Bench) {
    b.block(Y * 0.231, vec3(2.356, 0.286, 1.841), 0.132, INK);
    b.block(Y * 0.369, vec3(2.484, 0.149, 1.906), 0.072, AZURE);
    b.block(
        Y * 0.441,
        vec3(2.276, 0.057, 1.701),
        0.024,
        Finish(0x645144, Mat::Wood),
    );
    for i in -4..=4 {
        b.block(
            vec3(0., 0.476, 0.182 * i as f32),
            vec3(2.139, 0.039, 0.17),
            0.017,
            WALNUT,
        );
    }
    b.block(
        vec3(0., 0.808, -0.882),
        vec3(2.254, 0.863, 0.129),
        0.061,
        AZURE,
    );
    pane(b, vec3(0., 1.758, -0.884), vec3(2.313, 1.134, 0.032));
    b.block(
        vec3(0., 1.246, -0.891),
        vec3(2.379, 0.079, 0.174),
        0.018,
        CREAM,
    );
    b.block(
        vec3(0., 1.78, -0.886),
        vec3(0.078, 1.086, 0.058),
        0.016,
        INK,
    );
    for s in [-1., 1.] {
        let edge = X * s * 1.161;
        b.block(edge + Y * 0.801, vec3(0.183, 0.882, 1.844), 0.086, AZURE);
        b.block(edge + Y * 1.247, vec3(0.193, 0.071, 1.864), 0.027, CREAM);
        b.block(edge + Y * 0.519, vec3(0.196, 0.068, 1.831), 0.026, OCHRE);
        pane(b, edge + Y * 1.779, vec3(0.043, 1.108, 1.726));
        b.block(edge + Y * 1.811, vec3(0.088, 1.143, 0.061), 0.023, INK);
        for t in [-1., 1.] {
            let p = edge + Z * 0.846 * t;
            b.block(p + Y * 1.739, vec3(0.154, 1.169, 0.166), 0.059, INK);
            b.block(p + Y * 1.782, vec3(0.165, 0.176, 0.164), 0.044, CREAM);
        }
        b.at(edge + X * s * 0.097 + Y * 0.881, ry(s * FRAC_PI_2), |b| {
            b.disc(X * 0.466, Z, 0.249, 0.029, CREAM);
            b.label(X * 0.466 + Z * 0.019, "12", 0.159, INK);
            let point = |x, y| vec3(x, y, 0.006);
            let snow = CREAM.color();
            for (x, w, h) in [
                (-0.51, 0.291, 0.12),
                (-0.207, 0.377, 0.288),
                (0.031, 0.173, 0.052),
            ] {
                b.m.face(
                    point(x - w, -0.207),
                    point(x, h),
                    point(x + w, -0.207),
                    snow,
                    CREAM.1,
                );
                b.m.face(
                    vec3(x, -0.192, 0.012),
                    vec3(x, h - 0.103, 0.012),
                    vec3(x + w * 0.742, -0.192, 0.012),
                    INK.color(),
                    INK.1,
                );
            }
            b.disc(vec3(-0.586, 0.203, 0.014), Z, 0.092, 0.017, OCHRE);
        });
        let end = vec3(s * 0.846, 0.803, 0.882);
        b.block(end, vec3(0.723, 0.869, 0.147), 0.069, AZURE);
        b.block(end + Y * 0.436, vec3(0.751, 0.079, 0.164), 0.028, CREAM);
        b.block(end - Y * 0.283, vec3(0.746, 0.061, 0.161), 0.023, OCHRE);
        pane(b, end + Y * 0.949, vec3(0.691, 1.077, 0.048));
        b.block(
            vec3(s * 0.511, 1.333, 0.886),
            vec3(0.083, 1.913, 0.163),
            0.023,
            INK,
        );
        let seat = vec3(s * 0.798, 0.839, -0.037);
        b.block(seat - Y * 0.197, vec3(0.426, 0.391, 1.433), 0.049, IRON);
        b.block(seat, vec3(0.476, 0.161, 1.447), 0.067, LEATHER);
        for j in 0..5 {
            b.block(
                seat + X * s * 0.194 + Y * (0.147 + j as f32 * 0.08),
                vec3(0.082, 0.069, 1.408),
                0.024,
                OAK,
            );
        }
        b.rod(
            vec3(s * 0.482, 0.454, 0.713),
            vec3(s * 0.482, 2.331, 0.713),
            0.031,
            BRASS,
            9,
        );
    }
    let roof = Y * 2.349;
    b.block(roof, vec3(2.523, 0.168, 1.934), 0.078, INK);
    b.block(roof + Y * 0.097, vec3(2.571, 0.207, 1.978), 0.103, CREAM);
    b.block(roof + Y * 0.177, vec3(2.378, 0.144, 1.863), 0.069, CREAM);
    for j in -4..=4 {
        b.block(
            roof + Y * 0.249 + Z * 0.173 * j as f32,
            vec3(2.12, 0.042, 0.058),
            0.02,
            STEEL,
        );
    }
    b.block(
        vec3(0., 2.361, 0.992),
        vec3(2.281, 0.152, 0.119),
        0.041,
        INK,
    );
    b.block(
        vec3(0., 0.374, 0.994),
        vec3(2.221, 0.108, 0.136),
        0.036,
        INK,
    );
    b.at(vec3(0., 0.873, -0.952), ry(PI), |b| {
        b.label(O, "R I D G E", 0.187, CREAM)
    });
}
fn door(b: &mut Bench, s: f32) {
    let center = vec3(s * 0.245, 1.343, 0.994);
    for x in [-0.219, 0.219] {
        b.block(center + X * x, vec3(0.059, 1.921, 0.069), 0.021, INK);
    }
    b.block(center - Y * 0.529, vec3(0.423, 0.759, 0.05), 0.018, AZURE);
    pane(b, center + Y * 0.412, vec3(0.444, 1.173, 0.029));
    b.block(center - Y * 0.11, vec3(0.456, 0.077, 0.071), 0.012, CREAM);
    b.block(center + Y * 0.947, vec3(0.473, 0.076, 0.064), 0.013, INK);
    b.block(center - Y * 0.823, vec3(0.458, 0.058, 0.068), 0.018, OCHRE);
    b.block(
        center - Y * 0.289 - X * s * 0.159 + Z * 0.059,
        vec3(0.037, 0.199, 0.044),
        0.013,
        STEEL,
    );
    b.at(center - Y * 0.495 + Z * 0.043, rz(s * 0.49), |b| {
        b.block(O, vec3(0.177, 0.048, 0.013), 0.006, CREAM);
    });
}
fn support(b: &mut Bench) {
    let base = vec3(0., 2.671, 0.);
    b.block(base, vec3(1.261, 0.168, 0.656), 0.061, INK);
    for s in [-1., 1.] {
        b.rail(base + X * 0.527 * s, AXLE, 0.109, 0.172, 0.029, IRON);
        b.pin(base + X * 0.519 * s + Z * 0.324, Z, 0.058, STEEL);
    }
    b.rod(base, AXLE, 0.107, STEEL, 12);
    b.disc(AXLE, Z, 0.207, 0.345, INK);
    b.disc(AXLE, Z, 0.124, 0.386, OCHRE);
    b.pin(AXLE + Z * 0.194, Z, 0.067, STEEL);
}
fn cable(b: &mut Bench) {
    b.at(AXLE, rz(0.134), |b| {
        b.rod(
            vec3(-2.361, 0.397, 0.),
            vec3(2.361, 0.397, 0.),
            0.044,
            IRON,
            12,
        );
        b.block(Y * 0.176, vec3(1.781, 0.158, 0.223), 0.042, IRON);
        for s in [-1., 1.] {
            for j in 0..2 {
                let p = X * s * (0.528 + 0.384 * j as f32) + Y * 0.199;
                b.disc(p, Z, 0.178, 0.193, INK);
                b.ring(p + Z * 0.106, Z, 0.154, 0.026, STEEL);
                b.disc(p, Z, 0.113, 0.244, STEEL);
                b.pin(p + Z * 0.137, Z, 0.061, DARK);
            }
            b.block(
                X * 0.233 * s + Y * 0.332,
                vec3(0.134, 0.358, 0.281),
                0.046,
                OCHRE,
            );
        }
    });
}
pub(super) fn model() -> Model {
    Bench::exhibit("Cable car", 0.561, 0.147, |b| {
        cable(b);
        b.joint(0, |b| {
            cabin(b);
            support(b);
        });
        b.joint(1, |b| door(b, -1.));
        b.joint(2, |b| door(b, 1.));
    })
    .animated(pose, vec![vec3(-1.511, 0., 0.), vec3(1.511, 0., 0.)])
    .ground(-0.098)
    .interactive(["Slide doors", "Shut doors"])
}
