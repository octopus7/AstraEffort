use super::*;

const STAVES: usize = 16;
const HEIGHT: f32 = 264.;
const TOP: f32 = 142.;
const BASE: f32 = 116.;

fn radius(h: f32) -> f32 {
    BASE + h * (TOP - BASE) / HEIGHT
}

pub(super) fn build(m: &mut Mesh) {
    let iron = rgb(0x554540);
    let brass = rgb(0xc48b49);
    // Keep a hollow mouth and a recessed bottom. The top face of each real
    // stave is left exposed, with a separate, slightly golden end grain.
    m.cylinder(
        mm(0., -462., 0.),
        mm(0., -449., 0.),
        0.111,
        0.112,
        STAVES,
        rgb(0x75421f),
        Mat::Wood,
    );
    let mut rng = Rng::new(14371);
    for i in 0..STAVES {
        let phi = TAU * i as f32 / STAVES as f32;
        let rot = Quat::from_rotation_y(phi);
        let stave = rgb([0xba733e, 0xcf8446, 0xc57d43, 0xb56835, 0xd18b4c][i % 5]);
        let height = HEIGHT + rng.range(-2.2, 2.2);
        let half_angle = PI / STAVES as f32;
        let width = TOP * half_angle.tan() * 2. - 1.15;
        let first = m.vertices.len();
        m.block(
            mm(0., height * 0.5, TOP - 8.5),
            mm(width, height, 17.),
            Quat::IDENTITY,
            stave,
            Mat::Wood,
        );
        for v in &mut m.vertices[first..] {
            let mut p = Vec3::from(v.p) * 1000.;
            let mut n = Vec3::from(v.n);
            let t = p.y / HEIGHT;
            // Wedge the plank in plan as well as in elevation. This leaves
            // dark hairline seams instead of intersecting boards at the heel.
            p.z *= radius(p.y) / TOP;
            p.x *= p.z / TOP;
            n.y -= (TOP - BASE) / HEIGHT * n.z;
            v.p = (rot * (p - Vec3::Y * 470.) * 0.001).to_array();
            v.n = (rot * n.normalize()).to_array();
            let mut color = if n.y > 0.8 {
                stave.lerp(rgb(0xffcf7a), 0.62)
            } else if n.z < -0.6 {
                stave.lerp(rgb(0x49281d), 0.70 - 0.29 * t)
            } else if n.z < 0.45 {
                stave * 0.65
            } else {
                stave * (0.86 + 0.14 * t)
            };
            let distance = (p.y - 46.).abs().min((p.y - 215.).abs());
            color *= 0.59 + 0.41 * smooth(14., 27., distance);
            v.uv[0] += i as f32 * 0.313;
            v.uv[1] += i as f32 * 0.123;
            let [r, g, b] = color.to_array().map(|v| (v * 255.) as u8);
            v.pigment[..3].copy_from_slice(&[r, g, b]);
        }
    }

    // Dark inset between the stave edges. Leave the top and bottom open.
    for i in 0..STAVES {
        let at = |j: usize, h: f32| {
            let a = TAU * (j as f32 + 0.5) / STAVES as f32;
            let r = (radius(h) - 7.) / (PI / STAVES as f32).cos();
            mm(r * a.sin(), h - 470., r * a.cos())
        };
        m.quad(
            at(i, 2.),
            at(i + 1, 2.),
            at(i + 1, HEIGHT - 3.),
            at(i, HEIGHT - 3.),
            rgb(0x49241a),
            Mat::Wood,
        );
    }
    for height in [46., 215.] {
        hoop(m, height);
        for i in 0..8 {
            let a = (i as f32 + 0.5) * TAU / 8.;
            let radial = vec3(a.sin(), 0., a.cos());
            let pivot = mm(0., height - 470., 0.) + radial * (radius(height) + 7.) * 0.001;
            m.cylinder(
                pivot - radial * 0.002,
                pivot + radial * 0.003,
                0.0048,
                0.0036,
                7,
                brass,
                Mat::Metal,
            );
        }
    }

    // Forged bail with a turned ash grip and brass ferrules. The pins sit
    // just above the hoops on leather-backed tabs.
    for sign in [-1., 1.] {
        let arc = [
            (0., 58.),
            (-2., 74.),
            (-9., 92.),
            (-23., 111.),
            (-40., 126.),
            (-61., 138.),
            (-86., 147.),
            (-115., 152.),
            (-149., 154.),
            (-187., 154.),
            (-230., 153.),
        ]
        .map(|(y, z)| section(mm(0., y, z * sign), 5.4, 5.4, iron));
        sweep(m, &arc, Vec3::X, 8, Mat::Metal);
        m.block(
            mm(0., -241., sign * 144.),
            mm(33., 54., 7.),
            Quat::from_rotation_x(sign * 0.087),
            iron,
            Mat::Metal,
        );
        let pin = |z| mm(0., -230., z * sign);
        m.cylinder(pin(132.), pin(157.), 0.011, 0.011, 12, iron, Mat::Metal);
        m.cylinder(pin(156.), pin(161.), 0.0105, 0.0075, 12, brass, Mat::Metal);
        m.cylinder(
            mm(0., 0., 61. * sign),
            mm(0., 0., 67. * sign),
            0.013,
            0.012,
            12,
            brass,
            Mat::Metal,
        );
    }
    let wood = rgb(0xa45e32);
    let grip = [
        (-62., 12.),
        (-58., 14.),
        (-43., 14.),
        (-26., 15.),
        (26., 15.),
        (43., 14.),
        (58., 14.),
        (62., 12.),
    ]
    .map(|(z, r)| section(mm(0., 0., z), r, r, wood));
    sweep(m, &grip, Vec3::X, 12, Mat::Wood);
}

fn hoop(m: &mut Mesh, h: f32) {
    // Rolled edges, worn bright on top, and a dark oxide line below.
    let lip = [
        (-14., 0.5, 0x3a2b28),
        (-13., 6., 0x514241),
        (-10., 8., 0x62534d),
        (10., 8., 0x70635a),
        (13., 6., 0xa58d72),
        (14., 0.5, 0x55443a),
    ];
    for k in 0..lip.len() - 1 {
        for j in 0..32 {
            let v = |i: usize, profile: usize| {
                let a = TAU * (i % 32) as f32 / 32.;
                let (y, dr, c) = lip[profile];
                let r = radius(h + y) + dr;
                let radial = vec3(a.sin(), 0., a.cos());
                let point = mm(r * radial.x, h + y - 470., r * radial.z);
                let ny = [-1.6, -0.67, -0.15, -0.035, 0.7, 1.9][profile];
                let normal = (radial + Vec3::Y * ny).normalize();
                V::new(
                    point,
                    normal,
                    vec2(a * 0.135, y * 0.001),
                    rgb(c),
                    Mat::Metal,
                )
            };
            m.panel([v(j, k), v(j + 1, k), v(j + 1, k + 1), v(j, k + 1)]);
        }
    }
}
