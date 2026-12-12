//! Three pressed lenses in a modular cast housing. Both the luminous
//! lens and the light reflected in each hood follow the same detent.
use super::*;
const YELLOW: Finish = Finish(0xf6b528, Mat::Enamel);
const FLANK: Finish = Finish(0xb76618, Mat::Metal);
const RUBBER: Finish = Finish(0x20212b, Mat::Leather);
const DYE: [u32; 3] = [0xec2921, 0xffb712, 0x09cf86];
fn center(i: usize) -> Vec3 {
    vec3(0., 1.012 - 0.36 * i as f32, 0.)
}

pub(super) fn lamp(_: f32, a: f32) -> (Vec4, Vec4) {
    let i = if a < 0.303 {
        0
    } else if a < 0.697 {
        1
    } else {
        2
    };
    let color = rgb(DYE[i]);
    (
        (center(i) + Z * 0.228).extend(0.194),
        (color * color * 1.05).extend(0.),
    )
}
fn hood(b: &mut Bench) {
    let rim = |u: f32, v: f32, r: f32| {
        let angle = (u - 0.5) * 3.896;
        let z = 0.194 + v * (0.165 + 0.118 * angle.cos());
        vec3(angle.sin() * r, angle.cos() * r, z)
    };
    for (r, c, dir) in [(0.147, YELLOW, 1.), (0.139, BLACK, -1.)] {
        for j in 0..6 {
            let at = |u: f32, v: f32| rim((j as f32 + u) / 6., v, r);
            b.surface(
                [8, 3],
                vec2(0.098, 0.255),
                at(0.5, 0.).with_z(0.) * dir,
                at,
                |_, _| c,
            );
        }
    }
    let mut edge = vec![rim(0., 0., 0.143)];
    edge.extend((0..=48).map(|i| rim(i as f32 / 48., 1., 0.143)));
    edge.push(rim(1., 0., 0.143));
    b.tube(&edge, 0.0057, FLANK, 8);
}
fn cell(b: &mut Bench, i: usize) {
    b.block(O, vec3(0.351, 0.354, 0.304), 0.058, YELLOW);
    b.block(Z * 0.141, vec3(0.353, 0.352, 0.066), 0.021, FLANK);
    b.block(Z * 0.166, vec3(0.339, 0.34, 0.047), 0.02, YELLOW);
    b.disc(Z * 0.194, Z, 0.158, 0.024, BLACK);
    b.ring(Z * 0.212, Z, 0.132, 0.012, RUBBER);
    b.ring(Z * 0.193, Z, 0.155, 0.0055, YELLOW);
    let glass = Finish(DYE[i], Mat::Signal);
    b.ball(Z * 0.204, vec3(0.129, 0.129, 0.036), glass, 36);
    hood(b);
    for x in [-0.151, 0.151] {
        for y in [-0.148, 0.148] {
            b.pin(vec3(x, y, 0.19), Z, 0.008, NI);
        }
        b.block(
            vec3(x * 1.046, 0., 0.121),
            vec3(0.057, 0.091, 0.068),
            0.012,
            FLANK,
        );
        b.disc(vec3(x * 1.199, 0., 0.136), Y, 0.022, 0.119, YELLOW);
        b.pin(vec3(x * 1.199, 0.06, 0.136), Y, 0.012, NI);
    }
    b.disc(-Z * 0.133, -Z, 0.118, 0.062, FLANK);
    b.disc(-Z * 0.153, -Z, 0.107, 0.039, YELLOW);
    for k in 0..4 {
        b.pin(
            around(Z, k as f32 * FRAC_PI_2) * 0.091 - Z * 0.171,
            -Z,
            0.007,
            BLACK,
        );
    }
    b.at(-Z * 0.174, ry(PI), |b| {
        b.label(O, ["01", "02", "03"][i], 0.039, FLANK);
    });
}
pub(super) fn make(b: &mut Bench) {
    for i in 0..3 {
        b.at(center(i), ry(0.), |b| cell(b, i))
    }
    for i in 0..4 {
        b.disc(
            vec3(0., 0.112 + 0.36 * i as f32, 0.),
            Y,
            0.099,
            0.026,
            BLACK,
        );
    }
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.161, 0.),
            (0.166, 0.011),
            (0.162, 0.026),
            (0.103, 0.029),
            (0.075, 0.045),
            (0.058, 0.096),
            (0.087, 0.099),
            (0.086, 0.127),
        ],
        CAST,
        32,
    );
    for i in 0..6 {
        b.pin(
            around(Y, i as f32 * TAU / 6.) * 0.137 + Y * 0.026,
            Y,
            0.012,
            NI,
        )
    }
    b.disc(Y * 1.223, Y, 0.062, 0.058, FLANK);
    b.disc(Y * 1.25, Y, 0.073, 0.022, YELLOW);
    b.ring(Y * 1.301, Z, 0.05, 0.012, CAST);
    let conduit = [
        vec3(0., 1.13, -0.11),
        vec3(0., 1.13, -0.193),
        vec3(0., 1.099, -0.224),
        vec3(0., 0.198, -0.224),
        vec3(0., 0.17, -0.196),
        vec3(0., 0.17, -0.126),
    ];
    b.tube(&conduit, 0.015, BLACK, 10);
    for i in 0..3 {
        let p = center(i);
        b.disc(p - Z * 0.201, Z, 0.021, 0.067, FLANK);
    }
}
