//! Two barn swallows that share a circuit between the cottage and the well.
//! Bind coordinates are relative to the breast, facing +Z. At rest the feet
//! are planted and the head, bill and tail move independently of breathing.
use crate::mesh::{Mat, Mesh, V, rgb, smooth};
use glam::*;
use std::f32::consts::{PI, TAU};

const SIZE: [f32; 2] = [1., 0.912];
const FEET: f32 = 0.065;
#[repr(usize)]
#[derive(Clone, Copy)]
enum Joint {
    Body,
    Head,
    Bill,
    Legs,
    TailL,
    TailR,
    ArmL,
    ArmR,
    TipL,
    TipR,
}
use Joint::*;
const COUNT: usize = TipR as usize + 1;

fn bind(
    m: &mut Mesh,
    start: usize,
    first: usize,
    a: Joint,
    b: Joint,
    weight: impl Fn(Vec3) -> f32,
) {
    for v in &mut m.vertices[first..] {
        v.motion = [
            (start + a as usize) as f32,
            (start + b as usize) as f32,
            weight(v.p.into()),
            0.,
        ];
    }
}

// Plumage and the round, glossy eyes use a continuous latitude field.
// The fill function receives a unit vector in the bird's frame.
fn oval(m: &mut Mesh, p: Vec3, r: Vec3, sides: usize, fill: impl Fn(Vec3) -> Vec3) {
    let point = |i, j| {
        let (s, c) = (TAU * (i % sides) as f32 / sides as f32).sin_cos();
        let (y, h) = (PI * (j as f32 / (sides / 2) as f32 - 0.5)).sin_cos();
        let q = vec3(s * h.max(0.), y, c * h.max(0.));
        V::new(
            p + q * r,
            (q / r).normalize(),
            q.xy() * 0.05,
            fill(q),
            Mat::Skin,
        )
    };
    for j in 0..sides / 2 {
        for i in 0..sides {
            m.panel([
                point(i, j),
                point(i + 1, j),
                point(i + 1, j + 1),
                point(i, j + 1),
            ]);
        }
    }
}

// Tapered, curved vanes with a raised rachis. Across the two surfaces
// the centre catches light and each feather has a darker outer edge.
fn vane(m: &mut Mesh, a: Vec3, b: Vec3, w: f32, arch: f32, hue: u32) {
    let axis = (b - a).normalize();
    let side = Vec3::Y.cross(axis).normalize();
    let up = axis.cross(side);
    let point = |t: f32, x: f32, normal: f32| {
        let k = (t * PI).sin().max(0.);
        let r = w * (0.38 * (1. - t) + 0.87 * k.sqrt());
        let ridge = 1. - x.abs();
        let p = a.lerp(b, t)
            + side * (r * x + w * 0.19 * k)
            + up * (arch * k + normal * r * 0.28 * ridge);
        let n = (up * normal
            + side * (0.42 * x)
            + axis * (arch * PI * (t * PI).cos() * -normal / a.distance(b)))
        .normalize();
        let color = rgb(hue) * (0.81 + 0.17 * ridge + 0.07 * t + 0.08 * normal);
        V::new(p, n, vec2(x * w, t * a.distance(b)), color, Mat::Hair)
    };
    for sign in [-1., 1.] {
        for i in 0..4 {
            let steps = [0., 0.34, 0.67, 0.90, 1.];
            let (t, u) = (steps[i], steps[i + 1]);
            for x in [-1., 0.] {
                m.panel([
                    point(t, x * sign, sign),
                    point(u, x * sign, sign),
                    point(u, (x + 1.) * sign, sign),
                    point(t, (x + 1.) * sign, sign),
                ]);
            }
        }
    }
}

fn bill(m: &mut Mesh, bottom: bool) {
    let sign = if bottom { -1. } else { 1. };
    let base = vec3(0., 0.020 + sign * 0.00055, 0.078);
    let tip = vec3(
        0.,
        0.018 + sign * 0.00045,
        if bottom { 0.101 } else { 0.106 },
    );
    let ridge = base + vec3(0., sign * if bottom { 0.006 } else { 0.009 }, 0.004);
    for s in [-1., 1.] {
        let edge = base + Vec3::X * 0.014 * s;
        let lip = base + Vec3::X * 0.014 * s + Vec3::Y * 0.002 * sign;
        let order = |a, b| if s * sign > 0. { [a, b] } else { [b, a] };
        let [a, b] = order(lip, ridge);
        m.face(a, b, tip, rgb(0x35252a), Mat::Skin);
        let [a, b] = order(edge, lip);
        m.face(a, b, tip, rgb(0xe29b44), Mat::Skin);
        let [a, b] = order(base, edge);
        m.face(a, b, tip, rgb(0x511f21), Mat::Skin);
    }
}

fn bird(m: &mut Mesh, start: usize, i: usize) {
    let back = [0x253d61, 0x355675][i];
    let breast = [0xffe0ad, 0xffefc7][i];
    let rust = [0xdf5325, 0xe88842][i];

    let first = m.vertices.len();
    oval(
        m,
        vec3(0., 0., -0.004),
        vec3(0.039, 0.042, 0.070),
        18,
        |q| {
            let boundary = q.y - 0.09 * q.z + 0.12 * q.x.abs();
            rgb(breast)
                .lerp(rgb(back), smooth(0.11, 0.34, boundary))
                .lerp(rgb(0x172e52), smooth(0.6, 0.80, q.z + 0.46 * q.y))
        },
    );
    bind(m, start, first, Body, Body, |_| 0.);

    let first = m.vertices.len();
    oval(
        m,
        vec3(0., 0.021, 0.048),
        vec3(0.037, 0.036, 0.038),
        20,
        |q| {
            let bib =
                smooth(0.32, 0.59, q.z - 0.75 * q.y - 0.58 * q.x.abs()) * smooth(0.34, 0.16, q.y);
            let mask = smooth(0.30, 0.09, (q.y - 0.13).abs());
            let blaze =
                smooth(0.53, 0.29, q.x.abs()) * smooth(0.79, 0.90, q.z) * smooth(0.10, 0.35, q.y);
            rgb(back)
                .lerp(rgb(0x17213d), mask)
                .lerp(rgb(rust), bib.max(blaze))
        },
    );
    for s in [-1., 1.] {
        let d = vec3(0.79 * s, 0.10, 0.61).normalize();
        let eye = vec3(0., 0.021, 0.048) + 0.0308 * d;
        for (offset, r, hue) in [
            (0., 0.011, 0xc58243),
            (0.0017, 0.010, 0x221820),
            (0.0035, 0.0085, 0x0d1122),
        ] {
            oval(m, eye + d * offset, Vec3::splat(r), 10, |_| rgb(hue));
        }
        oval(
            m,
            eye + d * 0.0109 + vec3(-0.001, 0.0034, 0.0005),
            Vec3::splat(0.0024),
            8,
            |_| Vec3::ONE,
        );
    }
    bill(m, false);
    bind(m, start, first, Head, Head, |_| 0.);
    let first = m.vertices.len();
    bill(m, true);
    bind(m, start, first, Bill, Bill, |_| 0.);

    for (s, arm, tip, tail) in [(1., ArmL, TipL, TailL), (-1., ArmR, TipR, TailR)] {
        let first = m.vertices.len();
        let heel = vec3(0.014 * s, -FEET + 0.003, 0.);
        let ankle = vec3(0.014 * s, -0.048, -0.007);
        let mut leg = |a, b, r0, r1| m.cylinder(a, b, r0, r1, 5, rgb(0xad5b35), Mat::Skin);
        leg(ankle, vec3(s * 0.013, -0.019, 0.004), 0.003, 0.005);
        leg(ankle, heel, 0.0026, 0.0031);
        for dx in [-1., 0., 1.] {
            leg(
                heel,
                heel + vec3(0.010 * dx, -0.002, 0.020 - 0.005 * dx.abs()),
                0.0021,
                0.0009,
            );
        }
        leg(
            heel,
            heel + vec3(-0.003 * s, -0.002, -0.012),
            0.0021,
            0.0011,
        );
        bind(m, start, first, Legs, Legs, |_| 0.);

        let first = m.vertices.len();
        for j in 0..4 {
            let k = j as f32;
            let a = vec3(s * (0.003 + 0.004 * k), 0.002, -0.043);
            let b = vec3(
                s * (0.004 + 0.011 * k),
                0.004 - 0.001 * k,
                -0.111 - 0.006 * k * k,
            );
            vane(
                m,
                a,
                b,
                0.009,
                0.004,
                [0x284362, 0x172945, 0x223859, 0x173051][j],
            );
            if j == 2 {
                vane(
                    m,
                    a.lerp(b, 0.54) + Vec3::Y * 0.006,
                    b + Vec3::Y * 0.001,
                    0.0028,
                    0.0005,
                    0xffe5be,
                );
            }
        }
        bind(m, start, first, tail, tail, |_| 0.);

        let first = m.vertices.len();
        // Primaries fan towards a long scythe-shaped tip. Shorter
        // coverts overlap them and form a pale bar on the folded wing.
        let at = |x, y, z| vec3(s * x, y, z);
        for j in 0..10 {
            let k = j as f32 / 9.;
            let a = at(0.016 + 0.067 * k, 0.007, 0.020 + 0.007 * k);
            let b = at(
                0.038 + 0.154 * k,
                -0.004 + 0.011 * k,
                -0.062 + 0.059 * k.powi(3),
            );
            let hue = [0x152746, 0x22395c, 0x203150][j % 3];
            vane(m, a, b, 0.017 - 0.003 * k, 0.008, hue);
        }
        for j in 0..8 {
            let k = j as f32 / 7.;
            let a = at(0.012 + 0.059 * k, 0.014, 0.032);
            let b = at(0.042 + 0.108 * k, 0.009, -0.038 + 0.052 * k * k);
            vane(m, a, b, 0.014 - 0.004 * k, 0.007, [back, 0x376488][j % 2]);
            if (1..6).contains(&j) {
                vane(
                    m,
                    a.lerp(b, 0.68) + Vec3::Y * 0.009,
                    b + Vec3::Y * 0.002,
                    0.0047,
                    0.001,
                    0xb2ced5,
                );
            }
        }
        bind(m, start, first, arm, tip, |p| {
            smooth(0.075, 0.117, p.x.abs())
        });
    }
}

pub fn build(m: &mut Mesh, start: usize) {
    let first = m.vertices.len();
    for i in 0..2 {
        bird(m, start + i * COUNT, i);
    }
    m.finish_range(first);
}

// Positions sampled on the fence post and upper rail, the well ridge
// and the cottage ridge. A route joins each pair of stops with two
// tangent-matched cubic arcs, returning to the same perch every lap.
const PERCHES: [[Vec3; 2]; 3] = [
    [
        vec3(3.00436, 1.84559, -1.47993),
        vec3(3.37, 1.76081, -1.3572),
    ],
    [
        vec3(-0.26434, 4.03921, -8.75768),
        vec3(0.22658, 4.05428, -8.92913),
    ],
    [
        vec3(2.64747, 4.83334, -5.21620),
        vec3(3.30374, 4.81350, -5.03810),
    ],
];
const FACING: [[f32; 2]; 3] = [[0.68, -0.57], [0.81, -0.41], [0.29, -1.04]];
// Gradients of the post caps and the centre lines of the ridge tiles.
const SLOPES: [[Vec2; 2]; 3] = [
    [vec2(0.0411, 0.0576), vec2(0.0547, 0.0106)],
    [vec2(-0.0487, 0.0170), vec2(-0.0168, 0.0058)],
    [vec2(-0.0556, -0.0151), vec2(-0.0422, -0.0114)],
];
const FLIGHTS: [(f32, f32); 3] = [(5., 8.1), (15., 17.6), (23., 25.6)];

fn circuit(i: usize, leg: usize, t: f32) -> Vec3 {
    let start = PERCHES[leg][i];
    let end = PERCHES[(leg + 1) % 3][i];
    let (leave, mid, tangent, approach) = match leg {
        0 => (
            vec3(2.48, 2.98, 0.31),
            vec3(-1.96, 3.75, -3.46),
            vec3(-1.09, 1.15, -3.31),
            vec3(-2.01, 5.19, -8.58),
        ),
        1 => (
            vec3(-1.45, 5.32, -10.43),
            vec3(1.57, 5.8, -10.53),
            vec3(2.41, -0.58, 1.20),
            vec3(3.79, 5.96, -6.51),
        ),
        _ => (
            vec3(1.28, 5.64, -4.65),
            vec3(0.44, 3.19, 0.47),
            vec3(0.87, -1.07, 2.25),
            vec3(4.13, 2.88, 0.59),
        ),
    };
    let (p, u) = if t < 0.5 {
        ([start, leave, mid - tangent, mid], t * 2.)
    } else {
        ([mid, mid + tangent, approach, end], 2. * t - 1.)
    };
    let v = 1. - u;
    let offset = vec3(0.36, 0.32, -0.16) * (i as f32 * (t * PI).sin().powi(2));
    p[0] * v * v * v + 3. * p[1] * v * v * u + 3. * p[2] * v * u * u + p[3] * u * u * u + offset
}
fn angle(a: f32, b: f32, t: f32) -> f32 {
    a + ((b - a + PI).rem_euclid(TAU) - PI) * t
}

struct Flight {
    dt: f32,
    left: f32,
    u: f32,
    p: Vec3,
    dir: Vec3,
    in_air: f32,
    spread: f32,
    yaw: f32,
    bank: f32,
    peck: f32,
    slope: Vec2,
}
fn routine(time: f32, i: usize) -> Flight {
    let clock = (time - 0.48 * i as f32).rem_euclid(27.);
    let leg = if clock < 11. {
        0
    } else if clock < 20. {
        1
    } else {
        2
    };
    let (departure, arrival) = FLIGHTS[leg];
    let dt = clock - departure;
    let left = arrival - clock;
    let u = (dt / (arrival - departure)).clamp(0., 1.);
    let t = 0.54 * u + 0.46 * smooth(0., 1., u);
    let p = circuit(i, leg, t);
    let before = circuit(i, leg, (t - 0.018).max(0.));
    let after = circuit(i, leg, (t + 0.018).min(1.));
    let dir = (after - before).normalize();
    let in_air = smooth(0., 0.17, dt) * smooth(0., 0.18, left);
    let spread = smooth(-0.075, 0.125, dt) * smooth(-0.09, 0.16, left);
    let flying_yaw = dir.x.atan2(dir.z);
    let yaw = angle(FACING[leg][i], flying_yaw, smooth(-0.36, 0.10, dt));
    let yaw = angle(FACING[(leg + 1) % 3][i], yaw, smooth(-0.43, 0.08, left));
    let curve = (p - before)
        .normalize_or_zero()
        .cross((after - p).normalize_or_zero());
    let bank = -in_air * (curve.y * 3.6).clamp(-0.62, 0.62);
    let stop = if t < 0.5 { leg } else { (leg + 1) % 3 };
    let slope = SLOPES[stop][i] * (1. - in_air);

    Flight {
        dt,
        left,
        u,
        p,
        dir,
        in_air,
        spread,
        yaw,
        bank,
        peck: 0.,
        slope,
    }
}
pub fn incoming(t: f32) -> Vec3 {
    let r = ((t + 0.98) / 4.24).clamp(0., 1.);
    let u = r + 0.75 * r.powi(4) * (1. - r);
    let a = vec3(-8., 5.51, 5.61);
    let b = vec3(-3.8, 5.12, -5.55);
    let c = vec3(3.75, 4.77, -8.47);
    let d = crate::orchard::world(2.055, crate::orchard::RAIL, 0.112);
    let v = 1. - u;
    a * v * v * v + 3. * b * u * v * v + 3. * c * u * u * v + d * u * u * u
}

fn apple_flight(time: f32) -> Flight {
    use crate::orchard::{RAIL, bell, road, world};
    let approach = time < 4.46;
    let (dt, left, u) = if approach {
        (time + 1., 3.26 - time, (time / 3.26).clamp(0., 1.))
    } else {
        (
            time - 12.78,
            14.67 - time,
            ((time - 12.78) / 1.89).clamp(0., 1.),
        )
    };
    let t = 0.36 * u + 0.64 * smooth(0., 1., u);
    let flight = |x: f32| {
        let x = x.clamp(0., 1.);
        let a = world(2.055, RAIL, 0.112);
        let b = world(0.594, road(0.594, -0.447), -0.447);
        a.lerp(b, x) + vec3(-0.05, 0.46, -0.38) * (PI * x).sin()
    };
    let p = if approach { incoming(time) } else { flight(t) };
    let dir = if approach {
        (incoming((time + 0.01).min(3.26)) - incoming(time.min(3.26) - 0.011)).normalize()
    } else {
        (flight(t + 0.02) - flight(t - 0.02)).normalize()
    };
    let in_air = smooth(0., 0.18, dt) * smooth(0., 0.17, left);
    let spread = smooth(-0.074, 0.106, dt) * smooth(-0.09, 0.16, left);
    let curvature = dir.x.atan2(dir.z);
    let yaw = angle(
        -1.095 - 0.267 * smooth(4.93, 5.26, time),
        curvature,
        smooth(-0.24, 0.14, dt),
    );
    let yaw = if approach {
        angle(-1.095, curvature, smooth(-0.09, 0.42, left))
    } else {
        angle(-0.757, yaw, smooth(-0.16, 0.22, left))
    };
    let bank = in_air
        * (if approach {
            -0.28 * (time * 2.09).cos()
        } else {
            0.18 * (PI * t).sin()
        });
    let peck = bell(time, 5.34, 0.095) + 1.13 * bell(time, 6.25, 0.084);

    Flight {
        dt,
        left,
        u,
        p,
        dir,
        in_air,
        spread,
        yaw,
        bank,
        peck,
        slope: Vec2::ZERO,
    }
}
pub const JOINTS: usize = 2 * COUNT;
pub fn apple_pose(time: f32, palette: &mut Vec<Mat4>) {
    let hidden = Mat4::from_translation(Vec3::NEG_Y * 60.);
    if time >= 0. {
        palette.extend_from_slice(&pose(time, 0, true));
    } else {
        palette.extend([hidden; COUNT]);
    }
    palette.extend([hidden; COUNT]);
}
fn pose(time: f32, i: usize, apple: bool) -> [Mat4; COUNT] {
    let Flight {
        dt,
        left,
        u,
        p,
        dir,
        in_air,
        spread,
        yaw,
        bank,
        peck,
        slope,
    } = if apple {
        apple_flight(time)
    } else {
        routine(time, i)
    };
    let phase = time + 1.93 * i as f32;
    let beat = TAU * if apple { 5.76 } else { 6.42 } * phase + 0.37 * (phase * 8.3).sin();
    let glide = smooth(0.26, 0.36, u) * smooth(0.63, 0.53, u);
    let flap = (1. - 0.94 * glide) * smooth(0.07, 0.26, dt) * smooth(0.08, 0.29, left);
    let breath = 0.0022 * (phase * 5.63).sin();
    let rise = breath * (1. - in_air) + 0.009 * flap * beat.cos()
        - 0.010 * (-((dt + 0.10) / 0.083).powi(2)).exp()
        - 0.005 * (-((left + 0.045) / 0.077).powi(2)).exp();
    let pitch = peck * 0.264 + (-0.29 + breath * 4.).lerp(-dir.y.asin() * 0.72, in_air)
        - 0.22 * smooth(0.38, 0.11, left) * smooth(-0.04, 0.1, left);
    let size = if apple { 1.46 } else { SIZE[i] };
    let pivot = p + Vec3::Y * (size * (FEET + rise)) + vec3(-0.022, -0.004, 0.003) * peck;
    let q = Quat::from_rotation_y(yaw) * Quat::from_rotation_x(pitch) * Quat::from_rotation_z(bank);
    let body = Mat4::from_scale_rotation_translation(Vec3::splat(size), q, pivot);
    let mut pose = [body; COUNT];

    // Quizzical head cocks, quick glances and a pair of tiny chirps.
    let idle = 1. - spread;
    let scan = idle * ((phase * PI).sin() + 0.4 * (phase * 6.75).cos());
    let (look, chirp, nod) = if apple {
        let look = (0.453 * (scan * 2.6).tanh() * (1. - smooth(4.77, 5.27, time)) + 0.087 * scan)
            * (1. - peck)
            + 0.37 * crate::orchard::bell(time, 16.11, 0.28);
        let chirp = idle
            * (crate::orchard::bell(time, 3.74, 0.08)
                + crate::orchard::bell(time, 3.96, 0.08)
                + crate::orchard::bell(time, 15.74, 0.09)
                + crate::orchard::bell(time, 16.07, 0.12));
        let nod = idle
            * (0.22 + 0.077 * (phase * 4.67).cos() - 0.16 * chirp
                + 0.272 * peck
                + 0.45 * smooth(6.49, 7.4, time) * smooth(12.22, 11.8, time))
            + in_air * 0.18 * dir.y;
        (look, chirp, nod)
    } else {
        let look = 0.73 * (scan * 2.6).tanh();
        let chirp = idle * smooth(0.66, 0.94, (phase * 2.56).cos()) * (phase * 19.).sin().powi(4);
        let nod =
            idle * (0.28 + 0.11 * (phase * 4.67).cos() - 0.21 * chirp) + in_air * 0.18 * dir.y;
        (look, chirp, nod)
    };
    let neck = vec3(0., 0.013, 0.028);
    let swivel = |p: Vec3, r: Quat| {
        Mat4::from_translation(p) * Mat4::from_quat(r) * Mat4::from_translation(-p)
    };
    let gaze = Quat::from_rotation_y(look)
        * Quat::from_rotation_x(nod)
        * Quat::from_rotation_z(-0.22 * scan);
    pose[Head as usize] = body * swivel(neck, gaze);
    pose[Bill as usize] =
        pose[Head as usize] * swivel(vec3(0., 0.020, 0.074), Quat::from_rotation_x(0.46 * chirp));
    let normal = vec3(-slope.x, 1., -slope.y).normalize();
    let legs = Quat::from_rotation_arc(Vec3::Y, normal)
        * Quat::from_rotation_y(yaw)
        * Quat::from_rotation_x(0.98 * in_air);
    let pos = p + normal * size * (FEET + 0.023 * in_air);
    pose[Legs as usize] = Mat4::from_scale_rotation_translation(Vec3::splat(size), legs, pos);

    for (s, arm, tip, tail) in [(1., ArmL, TipL, TailL), (-1., ArmR, TipR, TailR)] {
        let wag = (0.13 + 0.11 * (phase * 7.4).sin()) * idle + 0.18 * in_air + 0.12 * chirp;
        pose[tail as usize] = body
            * swivel(
                vec3(s * 0.01, 0., -0.045),
                Quat::from_rotation_x(wag) * Quat::from_rotation_y(s * (0.12 - 0.24 * in_air)),
            );
        let shoulder = vec3(0.031 * s, 0.005, 0.016);
        let elbow = vec3(0.096 * s, 0.012, 0.012);
        let lift = 0.20 + 0.72 * beat.sin() * flap;
        let fold = Quat::from_rotation_z(-s * 1.57) * Quat::from_rotation_y(1.54 * s);
        let open = Quat::from_rotation_z(s * lift);
        let mut joint = Mat4::from_scale_rotation_translation(
            vec3(0.72, 0.90, 0.32).lerp(Vec3::ONE, spread),
            fold.slerp(open, spread),
            shoulder,
        );
        // Stack the secondaries along the back when the wrist folds.
        joint.z_axis -= joint.x_axis * (0.78 * s * idle);
        let upper = body * joint * Mat4::from_translation(-shoulder);
        pose[arm as usize] = upper;
        // Flex lags the shoulder. On an upstroke the primaries also
        // sweep back, briefly reducing the area presented to the air.
        let flex = spread * (0.17 * glide + flap * (0.37 * (beat - 1.45).sin() - 0.16));
        let sweep = flap * smooth(-0.48, 0.86, beat.cos()) * 0.30;
        pose[tip as usize] = upper
            * swivel(
                elbow,
                Quat::from_rotation_z(s * flex) * Quat::from_rotation_y(s * sweep),
            );
    }
    pose
}

pub fn animate(time: f32, palette: &mut Vec<Mat4>) {
    for i in 0..2 {
        palette.extend_from_slice(&pose(time, i, false));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bird_joints_follow_the_existing_palette_and_stay_continuous() {
        let mut mesh = Mesh::default();
        let mut palette = vec![Mat4::IDENTITY; 37];
        let start = palette.len();
        build(&mut mesh, start);
        for v in &mesh.vertices {
            let [a, b, weight, _] = v.motion;
            for index in [a, b] {
                assert!((start..start + 2 * COUNT).contains(&(index as usize)));
            }
            assert!((0.0..=1.0).contains(&weight));
            assert!(Vec3::from(v.p).is_finite() && Vec3::from(v.n).is_normalized());
        }
        let mut last = [Vec3::ZERO; 2];
        for frame in 0..=27 * 60 {
            palette.truncate(start);
            animate(frame as f32 / 60., &mut palette);
            assert_eq!(palette.len(), start + 2 * COUNT);
            assert!(palette[start..].iter().all(Mat4::is_finite));
            let pair = [start, start + COUNT].map(|k| palette[k].w_axis.xyz());
            assert!(pair[0].distance(pair[1]) > 0.20);
            if frame > 0 {
                for (a, b) in pair.into_iter().zip(last) {
                    assert!(a.distance(b) < 0.16, "jump at frame {frame}");
                }
            }
            last = pair;
        }
    }
}
