use super::*;

pub(super) fn build(m: &mut Mesh) {
    boards(m);
    let mut rng = Rng::new(81771);
    // Filler below the top layer is also visible through the slats.
    for x in 0..4 {
        for z in 0..3 {
            let p = mm(-144. + x as f32 * 96., -46., (z as f32 - 1.) * 96.);
            let c = rgb(if x < 3 { 0x98311a } else { 0x8d7426 });
            m.rock(
                p,
                mm(55., 52., 54.),
                Quat::IDENTITY,
                rng.unit() * 5.,
                c,
                Mat::Flower,
            );
        }
    }
    for x in 0..3 {
        for z in 0..4 {
            let p = mm(
                -148. + x as f32 * 78.,
                26. + rng.range(-4., 5.),
                -114. + z as f32 * 76.,
            );
            tomato(m, p, 0.041, &mut rng);
        }
    }
    for (x, y, z) in [
        (-117., 77., -66.),
        (-96., 79., 19.),
        (-22., 75., -3.),
        (-52., 73., 82.),
        (-132., 71., 99.),
    ] {
        tomato(m, mm(x, y, z), rng.range(0.036, 0.043), &mut rng);
    }
    for (i, (x, z, dx, dz)) in [
        (149., -108., 26., -52.),
        (108., -67., -21., -56.),
        (160., -39., 51., -42.),
        (69., -15., -39., -60.),
        (131., 23., 32., -17.),
        (71., 65., -32., 60.),
        (158., 78., 54., 35.),
    ]
    .into_iter()
    .enumerate()
    {
        root(
            m,
            mm(x, rng.range(65., 96.), z),
            mm(dx, 125., dz),
            i % 3 == 0,
            &mut rng,
        );
    }
}

fn boards(m: &mut Mesh) {
    let nail = rgb(0x603e2a);
    let rails = [0xb06938, 0xce8242, 0xe39a56];
    // Long grain along each slat. Corner uprights are visible in the gaps.
    for j in 0..5 {
        let x = (j as f32 - 2.) * 82.;
        m.beam(
            mm(x, -113., -166.),
            mm(x, -113., 166.),
            0.081,
            0.015,
            rgb(0xa05b30),
            Mat::Wood,
        );
    }
    for sign in [-1., 1.] {
        for z in [-147., 147.] {
            m.block(
                mm(sign * 190., -22., z),
                mm(38., 204., 36.),
                Quat::IDENTITY,
                rgb(0xae6836),
                Mat::Wood,
            );
        }
        for (j, c) in rails.into_iter().enumerate() {
            let y = -90. + j as f32 * 66.;
            let slat = rgb(c);
            m.beam(
                mm(-224., y, sign * 173.),
                mm(224., y, sign * 173.),
                0.016,
                0.054,
                slat,
                Mat::Wood,
            );
            m.beam(
                mm(sign * 216., y, -165.),
                mm(sign * 216., y, 165.),
                0.016,
                0.054,
                slat * 0.94,
                Mat::Wood,
            );
            for end in [-1., 1.] {
                let studs = [
                    (mm(190. * end, y, 181. * sign), Vec3::Z * sign),
                    (mm(224. * sign, y, 147. * end), Vec3::X * sign),
                ];
                for (p, n) in studs {
                    m.cylinder(
                        p - n * 0.001,
                        p + n * 0.002,
                        0.0048,
                        0.0038,
                        7,
                        nail,
                        Mat::Metal,
                    );
                }
            }
        }
        let grip = [
            (-124., 13.),
            (-120., 16.),
            (-74., 16.),
            (-51., 15.),
            (51., 15.),
            (74., 16.),
            (120., 16.),
            (124., 13.),
        ]
        .map(|(z, r)| section(mm(sign * 278., 0., z), r, r, rgb(0xb66d35)));
        sweep(m, &grip, Vec3::X, 10, Mat::Wood);
        for z in [-100., 100.] {
            m.beam(
                mm(sign * 218., 0., z),
                mm(sign * 296., 0., z),
                0.032,
                0.042,
                rgb(0xce8447),
                Mat::Wood,
            );
            m.cylinder(
                mm(sign * 295., 0., z),
                mm(sign * 298., 0., z),
                0.005,
                0.004,
                7,
                nail,
                Mat::Metal,
            );
        }
    }
}

fn tomato(m: &mut Mesh, p: Vec3, r: f32, rng: &mut Rng) {
    let rot = Quat::from_euler(
        EulerRot::YXZ,
        rng.unit() * TAU,
        rng.range(-0.57, 0.57),
        rng.range(-0.39, 0.39),
    );
    let pigment = rgb(0xcf3020).lerp(rgb(0xf37024), rng.unit() * 0.88);
    // Slightly lobed fruit with a sunken crown, warmer shoulders, and a
    // five-pointed calyx bent over the lobes.
    let row = [
        (-0.82, 0., -1.),
        (-0.73, 0.55, -0.86),
        (-0.43, 0.89, -0.46),
        (0.09, 1., 0.15),
        (0.54, 0.85, 0.64),
        (0.76, 0.46, 0.96),
        (0.63, 0., 1.),
    ];
    let vertex = |i: usize, j: usize| {
        let (y, w, ny): (f32, f32, f32) = row[i];
        let a = (j % 12) as f32 * TAU / 12.;
        let radial = vec3(a.cos(), 0., a.sin());
        let flute = 1. + 0.053 * (a * 5.).sin();
        let v = radial * (w * flute) + Vec3::Y * (y * w.mul_add(flute - 1., 1.));
        let n = (radial * (1. - ny * ny).sqrt() + Vec3::Y * ny).normalize();
        let c = pigment
            * vec3(1., 1. + y * 0.2, 1. - y * 0.06)
            * (0.91 + 0.115 * y + 0.49 * (flute - 1.));
        V::new(
            p + rot * (v * r),
            rot * n,
            vec2(j as f32 / 12., i as f32 / 6.),
            c,
            Mat::Flower,
        )
    };
    for i in 0..row.len() - 1 {
        for j in 0..12 {
            m.panel([
                vertex(i, j),
                vertex(i + 1, j),
                vertex(i + 1, j + 1),
                vertex(i, j + 1),
            ]);
        }
    }
    let stalk = p + rot * Vec3::Y * r * 0.67;
    let green = rgb(0x657b29);
    m.cylinder(
        stalk,
        stalk + rot * vec3(0.14, 0.41, 0.) * r,
        0.003,
        0.0021,
        5,
        green,
        Mat::Flower,
    );
    for j in 0..5 {
        let a = j as f32 * TAU / 5.;
        let side = rot * vec3(-a.sin(), 0., a.cos());
        let tip = p + rot * vec3(a.cos() * 0.65, 0.71, a.sin() * 0.65) * r;
        leaf(
            m,
            stalk,
            tip,
            side * r * 0.19,
            rot * Vec3::Y * r * 0.17,
            green,
        );
    }
}

fn root(m: &mut Mesh, top: Vec3, delta: Vec3, pale: bool, rng: &mut Rng) {
    let c = if pale { rgb(0xffdda1) } else { rgb(0xef8220) };
    let dir = delta.normalize();
    let (u, v) = dir.any_orthonormal_pair();
    let body = [
        (-1.03, 3.),
        (-0.84, 11.),
        (-0.26, 29.),
        (-0.04, 32.),
        (0.05, 27.),
        (0.095, 11.),
    ]
    .map(|(t, r)| section(top + t * delta, r, r, c * (0.98 + t * 0.3)));
    sweep(m, &body, u, 10, Mat::Flower);
    for j in 0..8 {
        let a = j as f32 * 2.4;
        let outward = u * a.cos() + v * a.sin();
        let width = dir.cross(outward);
        let base = top + dir * 0.01;
        let tip = base + dir * rng.range(0.064, 0.124) + outward * rng.range(0.016, 0.078);
        let color = rgb([0x83a031, 0x6d8a38, 0xa1af35, 0x567533][j % 4]);
        leaf(
            m,
            base,
            tip,
            width * rng.range(0.009, 0.019),
            mm(0., 17., 0.),
            color,
        );
    }
}
