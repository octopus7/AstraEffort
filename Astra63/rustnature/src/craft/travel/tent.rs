//! A two-pole ridge tent with tensioned canvas, tied-back doors and a bedroll.
use super::*;
const FLY: Finish = Finish(0xe69437, Mat::Canvas);
const BINDING: Finish = Finish(0x993c21, Mat::Canvas);
const HEM: Finish = Finish(0xffdd96, Mat::Canvas);
const LINING: Finish = Finish(0x466c56, Mat::Canvas);
const LENGTH: f32 = 1.205;
const POLE: f32 = 1.068;
const H: f32 = 1.595;
const W: f32 = 1.16;

fn fly(s: f32, u: f32, v: f32) -> Vec3 {
    let z = (2. * v - 1.) * LENGTH;
    let dip = (1. - (z / POLE).powi(2)).max(0.);
    let angle = (PI * u).sin();
    let sag = (1. - u) * dip * 0.105 + angle * (0.078 + dip * 0.063);
    let folds = (9. * PI * u - 1.36 * z).sin() * 0.011 + (4. * PI * v + 0.65 * u).cos() * 0.018;
    let y = H - u * 1.479 - sag + folds * (angle * 0.81 + u * 0.29);
    let x = s * (W * u - angle * 0.039 - 0.034 * dip * u);
    vec3(x, y, z)
}

fn anchor(b: &mut Bench, start: Vec3, offset: Vec3) {
    let foot = (start + offset).with_y(0.025);
    let dir = (Y + offset.normalize() * 0.47).normalize();
    let peg = foot + dir * 0.129;
    b.rod(foot - dir * 0.026, peg, 0.022, WALNUT, 10);
    b.disc(peg, dir, 0.03, 0.038, RED);
    let end = peg - dir * 0.049;
    let path = (0..=12)
        .map(|i| {
            let t = i as f32 / 12.;
            start.lerp(end, t) - Y * 0.009 * (t * PI).sin()
        })
        .collect::<Vec<_>>();
    b.tube(&path, 0.0095, ROPE, 6);
    for step in [-0.009, 0.009] {
        b.ring(end + dir * step, dir, 0.023, 0.0103, ROPE);
    }
    b.ring(start, Z, 0.032, 0.009, AGED);
    b.rod(
        start - offset.normalize() * 0.035,
        start + offset.normalize() * 0.014,
        0.016,
        EDGE,
        8,
    );
}

fn sheet(b: &mut Bench, s: f32) {
    let normal = vec3(1.47 * s, 1.16, 0.).normalize();
    let side = |u, v| fly(s, u, v);
    b.surface([40, 36], vec2(1.95, 2.41), normal, side, |u, v| {
        let tint = 0.985 + 0.035 * (u * PI * 8. + v * 1.17).cos()
            - 0.045 * (((v * 6.).floor() as usize) % 2) as f32;
        FLY.tint(tint)
    });
    let skirt = |u: f32, v: f32| {
        let t = 0.5 + (v - 0.5) * POLE / LENGTH;
        let roof = side(0.932, t);
        vec3(1.085 * s, 0.039, roof.z).lerp(roof - normal * 0.012, u)
    };
    b.surface([5, 24], vec2(0.182, 2.136), s * X, skirt, |u, _| {
        LINING.tint(0.42 + 0.38 * u)
    });
    // A subdued liner keeps the sun-facing outer cloth out of the interior.
    let inside = |u: f32, v: f32| side(u * 0.947, 0.5 + (v - 0.5) * POLE / LENGTH) - Y * 0.018;
    b.surface([34, 30], vec2(1.84, 2.136), -normal, inside, |_, _| {
        Finish(0x806145, Mat::Canvas)
    });
    for (u, w, c) in [
        (0., 0.04, BINDING),
        (0.78, 0.019, HEM),
        (0.819, 0.059, HEM),
        (0.894, 0.011, HEM),
        (0.971, 0.029, BINDING),
    ] {
        b.surface(
            [3, 36],
            vec2(w * 1.95, 2.41),
            normal,
            |f, v| side(u + w * f, v) + normal * 0.005,
            |_, _| c,
        );
    }
    for i in 0..=6 {
        let v = i as f32 / 6.;
        let path = (0..=40)
            .map(|j| side(j as f32 / 40., v))
            .collect::<Vec<_>>();
        let hem = i == 0 || i == 6;
        b.tube(
            &path,
            if hem { 0.021 } else { 0.006 },
            if hem { BINDING } else { FLY.tint(0.78) },
            7,
        );
        if hem {
            let path = (0..=40)
                .map(|j| side(j as f32 / 40., v) + normal * 0.0213)
                .collect::<Vec<_>>();
            for pair in path.windows(2) {
                b.stitch(pair[0], pair[1], 0.028, HEM);
            }
        }
        if i % 3 == 0 {
            let point = side(0.952, v);
            let lift = normal * 0.013;
            b.m.face(
                side(0.889, v) + lift,
                side(1., (v - 0.055).max(0.)) + lift,
                side(1., (v + 0.055).min(1.)) + lift,
                TRIM.color(),
                TRIM.1,
            );
            let end = side(1., v) + X * s * 0.036;
            b.rod(point, end, 0.025, TRIM, 7);
            anchor(b, end, vec3(s * 0.274, 0., (v - 0.5) * 0.47));
        }
    }
}
const TRIM: Finish = Finish(0x87472b, Mat::Leather);

fn end_wall(b: &mut Bench, s: f32, front: bool) {
    let d = if front { 1. } else { -1. };
    let v = 0.5 + 0.5 * d * POLE / LENGTH;
    let edge = |t| fly(s, t, v) - Y * 0.003;
    // The flaps gather at a leather tie, then fan out again at the ground.
    let fold = |t: f32| {
        let y = 0.064 + 1.435 * (1. - t);
        let knot = (-80. * (t - 0.676).powi(2)).exp();
        let held = 0.626 * t + 0.206 * knot - 0.178 * t.powi(8);
        vec3(s * held, y, POLE + 0.043 + 0.082 * knot)
    };
    let point = |u: f32, t: f32| {
        let end = edge(t);
        let lip = if front {
            fold(t)
        } else {
            vec3(0., end.y, -POLE)
        };
        let ripples = (u * 4.25 * PI + t * 2.56).sin() * 0.041 * (t * 1.74).sin();
        lip.lerp(end, u) + Z * d * (u * PI).sin() * (ripples + 0.024)
    };
    b.surface([21, 36], vec2(1.16, 1.62), Z * d, point, |u, t| {
        LINING.tint(0.885 + 0.09 * u + 0.037 * (u * 16. + t * 3.).sin())
    });
    b.surface(
        [20, 3],
        vec2(1.16, 0.097),
        Z * d,
        |u, t| point(u, 1.).lerp(point(u, 1.).with_y(0.044), t),
        |_, _| LINING.tint(0.75),
    );
    if front {
        let path = (0..=36).map(|i| fold(i as f32 / 36.)).collect::<Vec<_>>();
        b.tube(&path, 0.021, HEM, 8);
        let t = 0.676;
        let p = fold(t);
        let q = edge(t);
        b.rod(p, q, 0.034, LEATHER, 10);
        b.ring(p, Z, 0.039, 0.013, BRASS);
        for i in [-1., 1.] {
            let start = p + X * i * 0.015;
            let tip = start + vec3(0.042 * i, -0.128 - 0.04 * i, 0.018);
            b.rod(start, tip, 0.014, ROPE, 6);
            b.disc(tip, Y, 0.022, 0.031, BRASS);
        }
    }
}

fn bedding(b: &mut Bench) {
    b.block(O, vec3(0.694, 0.102, 1.757), 0.049, IVORY);
    b.block(
        vec3(0., 0.044, 0.244),
        vec3(0.716, 0.152, 1.308),
        0.069,
        Finish(0x265e65, Mat::Canvas),
    );
    for (z, len) in [(0.49, 0.096), (0.593, 0.023), (0.676, 0.042)] {
        b.block(vec3(0., 0.12, z), vec3(0.638, 0.005, len), 0.002, HEM);
    }
    b.block(vec3(0., 0.093, -0.38), vec3(0.694, 0.125, 0.21), 0.052, HEM);
    b.block(
        vec3(0., 0.104, -0.679),
        vec3(0.562, 0.16, 0.338),
        0.076,
        IVORY,
    );
}

pub(super) fn make(b: &mut Bench) {
    b.block(
        vec3(0., 0.038, 0.),
        vec3(2.225, 0.071, 2.184),
        0.027,
        PINE.tint(0.66),
    );
    b.at(vec3(-0.287, 0.127, -0.067), Quat::IDENTITY, bedding);
    // Low mat at the entrance.
    b.block(
        vec3(0., 0.008, 1.231),
        vec3(0.897, 0.012, 0.585),
        0.004,
        TRIM,
    );
    for z in [1.31, 1.343, 1.452] {
        b.rod(
            vec3(-0.435, 0.016, z),
            vec3(0.435, 0.016, z),
            0.006,
            ROPE,
            6,
        );
    }
    for s in [-1., 1.] {
        sheet(b, s);
        end_wall(b, s, true);
        end_wall(b, s, false);
        let p = Z * s * POLE;
        b.rod(p, p + Y * 1.704, 0.031, OAK, 12);
        b.disc(p + Y * 1.645, Y, 0.042, 0.113, AGED);
        b.ball(p + Y * 1.715, Vec3::splat(0.052), BRASS, 12);
        for i in 0..3 {
            b.ring(p + Y * (1.398 + 0.022 * i as f32), Y, 0.033, 0.012, ROPE);
        }
    }
    let path = (0..=30)
        .map(|i| fly(1., 0., i as f32 / 30.))
        .collect::<Vec<_>>();
    b.tube(&path, 0.031, BINDING, 8);
    b.rod(
        vec3(0., 1.332, POLE + 0.023),
        vec3(0., 1.721, POLE + 0.023),
        0.019,
        WALNUT,
        10,
    );
    // Small two-colour pennant stitched along the upper hem.
    let line = |u: f32, v: f32| {
        vec3(
            0.53 * u,
            1.697 - 0.194 * (v * (1. - u) + 0.46 * u) - 0.043 * (u * PI).sin(),
            POLE + 0.047 + 0.048 * (u * PI * 2.26).sin(),
        )
    };
    b.surface([20, 6], vec2(0.53, 0.223), Z, line, |u, _| {
        if u > 0.13 && u < 0.236 {
            HEM
        } else {
            Finish(0xbd3920, Mat::Canvas)
        }
    });
}
