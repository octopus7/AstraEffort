//! Cast fire hydrant with retention chains made from interlocking oval links.
use super::*;
const PAINT: Finish = Finish(0xc33125, Mat::Enamel);
const RUST: Finish = Finish(0x802b26, Mat::Metal);
const TOP: Finish = Finish(0xe7dbc0, Mat::Enamel);
fn chain(b: &mut Bench, a: Vec3, c: Vec3, s: f32) {
    let path = |t: f32| {
        let sag = 4. * t * (1. - t);
        a.lerp(c, t) + vec3(0.038 * s, -0.203, 0.041) * sag
    };
    let mut points = vec![a];
    let mut distance = 0.;
    for i in 1..=160 {
        let p = path(i as f32 / 160.);
        let last = path((i - 1) as f32 / 160.);
        let step = last.distance(p);
        distance += step;
        if distance > 0.0213 {
            distance -= 0.0213;
            points.push(p.lerp(last, distance / step));
        }
    }
    for (i, pair) in points.windows(2).enumerate() {
        let mid = pair[0].lerp(pair[1], 0.5);
        let along = (pair[1] - pair[0]).normalize();
        let axis = along.cross(vec3(s, 0., 1.)).normalize();
        let side = if i % 2 == 0 { axis } else { axis.cross(along) };
        let hoop: Vec<_> = (0..=12)
            .map(|j| {
                let angle = j as f32 * TAU / 12.;
                mid + along * 0.0155 * angle.cos() + side * 0.0089 * angle.sin()
            })
            .collect();
        b.tube(&hoop, 0.0028, NI.tint(0.61), 6);
    }
}
fn cap(b: &mut Bench, large: bool) {
    let r = if large { 0.102 } else { 0.078 };
    b.turn(
        O,
        Z,
        &[
            (r * 1.21, 0.052),
            (r * 1.18, 0.155),
            (r * 0.98, 0.186),
            (r * 0.93, 0.232),
            (0., 0.234),
        ],
        PAINT,
        24,
    );
    b.disc(Z * 0.194, Z, r, 0.024, RUST);
    b.disc(Z * 0.211, Z, r * 1.065, 0.009, NI.tint(0.542));
    b.turn(
        O,
        Z,
        &[
            (r, 0.214),
            (r * 1.08, 0.219),
            (r * 1.08, 0.249),
            (r * 0.941, 0.266),
            (r * 0.57, 0.284),
            (0., 0.284),
        ],
        PAINT,
        32,
    );
    for i in 0..12 {
        let angle = i as f32 * TAU / 12.;
        b.at(Z * 0.242, rz(angle), |b| {
            b.block(
                X * r * 1.062,
                vec3(0.012, 0.018, 0.046),
                0.004,
                RUST.tint(1.227),
            )
        });
    }
    b.ring(Z * 0.267, Z, r * 0.921, 0.0047, PAINT.tint(1.157));
    b.turn(
        O,
        Z,
        &[
            (r * 0.426, 0.281),
            (r * 0.414, 0.315),
            (r * 0.37, 0.319),
            (0., 0.319),
        ],
        PAINT,
        5,
    );
    b.pin(Z * 0.319, Z, 0.013, RUST);
}

pub(super) fn make(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.224, 0.),
            (0.237, 0.012),
            (0.237, 0.046),
            (0.222, 0.056),
            (0.178, 0.06),
            (0.158, 0.098),
            (0.153, 0.154),
            (0.181, 0.165),
            (0.181, 0.205),
            (0.156, 0.211),
            (0.14, 0.269),
            (0.139, 0.557),
            (0.154, 0.596),
            (0.172, 0.622),
            (0.174, 0.668),
            (0., 0.668),
        ],
        PAINT,
        48,
    );
    b.disc(Y * 0.042, Y, 0.241, 0.041, CAST);
    for (level, r) in [(0.168, 0.18), (0.188, 0.183), (0.646, 0.178)] {
        b.ring(Y * level, Y, r, 0.0084, RUST);
    }
    b.turn(
        O,
        Y,
        &[
            (0., 0.647),
            (0.186, 0.647),
            (0.192, 0.656),
            (0.192, 0.681),
            (0.173, 0.692),
            (0.151, 0.694),
            (0.145, 0.744),
            (0.13, 0.781),
            (0.104, 0.81),
            (0.068, 0.831),
            (0., 0.841),
        ],
        TOP,
        48,
    );
    b.turn(
        O,
        Y,
        &[(0.07, 0.829), (0.072, 0.851), (0.057, 0.861), (0., 0.861)],
        CAST,
        28,
    );
    b.turn(
        O,
        Y,
        &[(0.047, 0.86), (0.04, 0.922), (0.031, 0.928), (0., 0.928)],
        AGED,
        5,
    );
    for j in 0..10 {
        let dir = around(Y, j as f32 * TAU / 10.);
        for (h, r) in [(0.062, 0.21), (0.205, 0.164), (0.693, 0.169)] {
            b.turn(
                Y * h + dir * r,
                Y,
                &[(0.015, 0.), (0.015, 0.014), (0.012, 0.019), (0., 0.019)],
                NI.tint(0.596),
                6,
            );
        }
        let path = [
            (0.149, 0.695),
            (0.143, 0.752),
            (0.128, 0.782),
            (0.098, 0.817),
            (0.054, 0.838),
        ]
        .map(|(r, h)| Y * h + dir * r);
        b.tube(&path, 0.009, TOP.tint(0.859), 7);
    }
    b.at(Y * 0.414, ry(0.), |b| cap(b, true));
    for s in [-1., 1.] {
        b.at(Y * 0.521, ry(s * FRAC_PI_2), |b| cap(b, false));
        let a = vec3(0.252 * s, 0.477, 0.081);
        let c = vec3(0.097 * s, 0.407, 0.248);
        b.ring(a, Y, 0.018, 0.005, CAST);
        b.ring(c, Y, 0.018, 0.005, CAST);
        chain(b, a + Z * 0.014, c + X * 0.012 * s, s);
    }
    b.at(vec3(0., 0.408, -0.136), ry(PI), |b| {
        b.block(O, vec3(0.132, 0.156, 0.031), 0.013, RUST);
        b.label(Z * 0.017, "08", 0.042, TOP);
        for h in [-0.061, 0.061] {
            b.pin(Y * h + Z * 0.015, Z, 0.009, CAST);
        }
    });
}
