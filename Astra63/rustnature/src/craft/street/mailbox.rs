//! Rolled steel mailbox with a hinged front, delivery flag and outgoing mail.
use super::*;
const AZURE: Finish = Finish(0x3a729d, Mat::Enamel);
const LAPIS: Finish = Finish(0x244970, Mat::Enamel);
const POST: Finish = Finish(0xf2d9af, Mat::Wood);
const LEVEL: f32 = 0.847;
const FLOOR: Vec3 = vec3(0., LEVEL, 0.);
const FRONT: Vec3 = vec3(0., LEVEL + 0.014, 0.312);
const FLAG: Vec3 = vec3(0.189, LEVEL + 0.113, 0.158);
const R: f32 = 0.166;
const H: f32 = 0.176;
fn hoop(r: f32) -> Vec<Vec2> {
    let mut edge = vec![vec2(-r, 0.)];
    edge.extend((0..=24).map(|j| {
        let t = PI * j as f32 / 24.;
        vec2(-t.cos() * r, H + t.sin() * r)
    }));
    edge.push(vec2(r, 0.));
    edge
}
pub(super) fn pose(_: f32, a: f32, out: &mut Vec<Mat4>) {
    let slide = smooth(0.791, 1., a);
    // Maintain clearance at the leading corner as the flap approaches
    // horizontal. The envelope's projected half-depth includes its yaw.
    let dz = 0.276 * slide;
    let (sin, cos) = (a * FRAC_PI_2).sin_cos();
    let leading = 0.162 + 0.082 + dz - FRONT.z;
    let rise = ((0.014 + leading * cos) / sin.max(0.1) - 0.0155).max(0.);
    out.push(Mat4::from_translation(dz * Z + rise * Y));
}

fn support(b: &mut Bench) {
    let post = vec3(0., 0.39, -0.123);
    b.block(post, vec3(0.136, 0.78, 0.136), 0.012, POST);
    b.block(post.with_y(0.039), vec3(0.187, 0.078, 0.187), 0.014, CAST);
    b.block(post.with_y(0.102), vec3(0.154, 0.065, 0.154), 0.01, CAST);
    b.block(
        post.with_y(0.157),
        vec3(0.161, 0.051, 0.161),
        0.009,
        POST.tint(0.774),
    );
    b.block(
        vec3(0., 0.763, 0.044),
        vec3(0.121, 0.096, 0.471),
        0.013,
        POST,
    );
    b.rail(
        vec3(0., 0.474, -0.105),
        vec3(0., 0.726, 0.194),
        0.086,
        0.076,
        0.01,
        POST.tint(0.88),
    );
    b.block(FLOOR - Y * 0.021, vec3(0.341, 0.053, 0.563), 0.009, OAK);
    for s in [-1., 1.] {
        b.pin(vec3(0.068 * s, 0.76, -0.117), X * s, 0.016, CAST);
        b.pin(vec3(0.068 * s, 0.521, -0.093), X * s, 0.013, CAST);
        b.pin(vec3(0.061 * s, 0.755, 0.187), X * s, 0.011, CAST);
    }
}
fn housing(b: &mut Bench) {
    let path: Vec<_> = hoop(R).iter().map(|p| FLOOR + p.extend(0.)).collect();
    b.band(&path, Z, 0.59, 0.012, AZURE);
    for (z, c) in [(-0.287, LAPIS), (0.218, MILK), (0.283, LAPIS)] {
        let band: Vec<_> = path.iter().map(|p| *p + Z * z).collect();
        b.band(&band, Z, 0.017, 0.021, c);
    }
    b.block(FLOOR, vec3(0.348, 0.026, 0.597), 0.009, LAPIS);
    let end: Vec<_> = hoop(R).iter().map(|p| *p - Vec2::Y * H).collect();
    b.plate(FLOOR + Y * H - Z * 0.288, &end, 0.021, 0.005, LAPIS);
    for s in [-1., 1.] {
        b.at(
            FLOOR + vec3(s * 0.174, 0.052, -0.092),
            ry(s * FRAC_PI_2),
            |b| {
                b.block(O, vec3(0.274, 0.079, 0.013), 0.005, LAPIS);
                b.label(Z * 0.007, "POST", 0.042, MILK);
                for x in [-0.122, 0.122] {
                    b.pin(X * x + Z * 0.006, Z, 0.007, BRASS);
                }
            },
        );
    }
    b.disc(FLAG - X * 0.009, X, 0.036, 0.021, BRASS);
    b.hinge(FLAG, X, -FRAC_PI_2, |b| {
        b.block(
            FLAG + Y * 0.173,
            vec3(0.013, 0.364, 0.032),
            0.006,
            VERMILION,
        );
        b.block(
            FLAG + vec3(0., 0.309, 0.047),
            vec3(0.019, 0.094, 0.126),
            0.008,
            VERMILION,
        );
        b.block(
            FLAG + vec3(0., 0.309, 0.092),
            vec3(0.022, 0.089, 0.008),
            0.003,
            MILK,
        );
    });
    b.pin(FLAG + X * 0.01, X, 0.016, NI);
}

fn door(b: &mut Bench) {
    let outline: Vec<_> = hoop(R + 0.004).iter().map(|v| *v - Vec2::Y * H).collect();
    let lid: Vec<_> = hoop(R - 0.008).iter().map(|v| *v - Vec2::Y * H).collect();
    b.rod(FRONT - X * 0.176, FRONT + X * 0.176, 0.015, BRASS, 14);
    for s in [-1., 1.] {
        b.pin(FRONT + s * X * 0.177, s * X, 0.012, LIGHT);
    }
    b.hinge(FRONT, X, FRAC_PI_2, |b| {
        let mid = FRONT + Y * H;
        b.plate(mid, &outline, 0.024, 0.006, LAPIS);
        b.plate(mid + Z * 0.012, &lid, 0.013, 0.005, AZURE);
        b.block(mid + Z * 0.019, vec3(0.196, 0.123, 0.014), 0.006, MILK);
        let mark = mid + Z * 0.027;
        for s in [-1., 1.] {
            b.rod(
                mark - Y * 0.011,
                mark + vec3(0.091 * s, 0.051, 0.),
                0.004,
                LAPIS,
                7,
            );
            b.rod(
                mark + X * s * 0.029,
                mark + vec3(0.091 * s, -0.053, 0.),
                0.003,
                LAPIS,
                7,
            );
        }
        b.disc(mark - Y * 0.007 + Z * 0.004, Z, 0.021, 0.008, VERMILION);
        let p = mid + Y * 0.097 + Z * 0.021;
        b.tube(
            &[
                p - X * 0.058,
                p - X * 0.051 + Z * 0.029,
                p + X * 0.051 + Z * 0.029,
                p + X * 0.058,
            ],
            0.008,
            BRASS,
            10,
        );
        b.label(mid - Y * 0.102 + Z * 0.019, "24", 0.052, MILK);
    });
}
fn envelope(b: &mut Bench) {
    b.block(O, vec3(0.239, 0.005, 0.147), 0.002, IVORY);
    b.block(
        vec3(0.087, 0.003, -0.041),
        vec3(0.041, 0.002, 0.048),
        0.0007,
        VERMILION,
    );
    b.at(vec3(0.087, 0.004, -0.041), rx(-FRAC_PI_2), |b| {
        b.star(O, 0.016, 6, MILK)
    });
    for i in 0..4 {
        let ink = vec3(-0.024, 0.003, 0.013 * i as f32);
        b.block(
            ink,
            vec3(0.116 - i as f32 * 0.009, 0.001, 0.0037),
            0.0004,
            PORT,
        );
    }
    for s in [-1., 1.] {
        for i in 0..10 {
            let p = vec3(-0.101 + i as f32 * 0.0225, 0.003, s * 0.067);
            b.block(
                p,
                vec3(0.019, 0.001, 0.007),
                0.0004,
                if i % 2 == 0 { LAPIS } else { VERMILION },
            );
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    support(b);
    housing(b);
    door(b);
    for i in 0..3 {
        b.at(
            FLOOR + vec3(0., 0.0165 + 0.005 * i as f32, 0.145),
            ry(0.062 * (i as f32 - 1.)),
            envelope,
        );
    }
    b.joint(0, |b| {
        b.at(FLOOR + vec3(0., 0.032, 0.162), ry(-0.062), envelope);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn letter_clears_the_moving_flap() {
        let mut transforms = Vec::new();
        for step in 0..=500 {
            let a = step as f32 / 500.;
            let normal = rx(a * FRAC_PI_2) * (-Z);
            transforms.clear();
            pose(0., a, &mut transforms);
            for sign in [-1., 1.] {
                let corner = FLOOR
                    + vec3(0., 0.032, 0.162)
                    + ry(-0.062) * vec3(sign * 0.1195, -0.0025, 0.0735);
                let local = transforms[0].transform_point3(corner) - FRONT;
                assert!(local.dot(normal) > 0.0139, "corner intersects at {a}");
            }
        }
    }
}
