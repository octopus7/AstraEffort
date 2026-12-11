use super::*;

const SPOKES: usize = 22;
const ROWS: usize = 10;

// A slightly oval, bellied frame with upright stakes. On alternate rows the
// split willow weft passes in front of and behind each of these uprights.
fn wall(a: f32, t: f32, dr: f32) -> Vec3 {
    let flare = t * 30. + (PI * t).sin() * 4.5;
    let x = (125. + flare + dr) * a.cos();
    let z = (106. + flare + dr) * a.sin();
    mm(x, -318. + t * 152. + 1.45 * (3. * a + 1.2).sin(), z)
}

pub(super) fn build(m: &mut Mesh) {
    let willow = rgb(0xb87137);
    let cane = rgb(0xe4a055);
    let umber = rgb(0x7a3e21);
    // Solid dark backing shows between the crossing ribbons.
    for i in 0..SPOKES {
        let a = i as f32 * TAU / SPOKES as f32;
        let b = (i + 1) as f32 * TAU / SPOKES as f32;
        let p = |a, t| wall(a, t, -6.5);
        m.quad(p(a, 0.), p(a, 1.), p(b, 1.), p(b, 0.), umber, Mat::Rope);
        m.tri(
            V::new(
                mm(0., -320., 0.),
                Vec3::NEG_Y,
                Vec2::ZERO,
                willow,
                Mat::Rope,
            ),
            V::new(
                wall(a, 0., 0.),
                Vec3::NEG_Y,
                vec2(0.1, 0.05),
                willow,
                Mat::Rope,
            ),
            V::new(
                wall(b, 0., 0.),
                Vec3::NEG_Y,
                vec2(0.1, 0.1),
                willow,
                Mat::Rope,
            ),
        );
        let stake = [0., 0.25, 0.5, 0.75, 1.]
            .map(|t| section(wall(a, t, 0.), 8., 4.1, willow * (0.89 + t * 0.16)));
        sweep(m, &stake, vec3(-a.sin(), 0., a.cos()), 6, Mat::Rope);
    }

    for row in 0..ROWS {
        let c = [0xc77d40, 0xde9651, 0xc88543, 0xba7036, 0xd68d45][row % 5];
        let path: Vec<_> = (0..=SPOKES * 2)
            .map(|i| {
                let a = i as f32 * PI / SPOKES as f32;
                let wave = (i as f32 * PI * 0.5 + row as f32 * PI).cos();
                let t = (row as f32 + 0.5) / ROWS as f32;
                let p = wall(a, t, 5.35 * wave);
                let color = rgb(c) * (0.88 + 0.14 * wave + 0.055 * t + 0.025 * (5. * a).cos());
                section(p, 8.3, 3.6, color)
            })
            .collect();
        sweep(m, &path, Vec3::Y, 6, Mat::Rope);
    }

    // Doubled edge rope and foot.
    let foot: Vec<_> = (0..=40)
        .map(|i| section(wall(i as f32 * TAU / 40., 0., 0.), 7., 7., willow))
        .collect();
    sweep(m, &foot, Vec3::Y, 7, Mat::Rope);
    for phase in [0., PI] {
        let edge: Vec<_> = (0..=112)
            .map(|i| {
                let a = TAU * i as f32 / 112.;
                let (s, c) = (a * 22. + phase).sin_cos();
                let p = wall(a, 1., 4.4 * c) + mm(0., 4.4 * s, 0.);
                section(p, 5.9, 5.9, if phase == 0. { cane } else { willow })
            })
            .collect();
        sweep(m, &edge, Vec3::Y, 5, Mat::Rope);
    }
    handle(m, willow, cane);
    herbs(m);
}

fn handle(m: &mut Mesh, willow: Vec3, cane: Vec3) {
    // Two twisted withies. The underside at the apex rests on the forearm.
    let arch = |a: f32| mm(155. * a.sin(), 175. * a.cos() - 163., 0.);
    for phase in [0., PI] {
        let strand: Vec<_> = (0..=72)
            .map(|i| {
                let a = PI * (i as f32 / 72. - 0.5);
                let (s, c) = (a * 22. + phase).sin_cos();
                let p = arch(a) + mm(4. * c * a.sin(), 4. * c * a.cos(), 4. * s);
                let color = if phase == 0. {
                    willow
                } else {
                    willow.lerp(cane, 0.45)
                };
                section(p, 7.2, 7.2, color * (0.91 + 0.09 * c))
            })
            .collect();
        sweep(m, &strand, Vec3::Z, 6, Mat::Rope);
    }
    for sign in [-1., 1.] {
        let band = |y: f32| mm(155. * sign, y, 0.);
        m.cylinder(
            band(-184.),
            band(-136.),
            0.012,
            0.0115,
            10,
            willow,
            Mat::Rope,
        );
        for i in 0..5 {
            let y = -182. + i as f32 * 9.;
            m.cylinder(band(y), band(y + 7.), 0.013, 0.013, 10, cane, Mat::Rope);
        }
    }
}

fn herbs(m: &mut Mesh) {
    let sage = [0x819341, 0x989c39, 0x5e813f, 0xb4b342, 0x748836, 0x98ac60];
    let mut rng = Rng::new(70412);
    // A dark bed of leaves fills the bowl, with loose sprigs arcing over it.
    for s in [-1., 1.] {
        m.rock(
            mm(s * 54., -188., 1.),
            mm(83., 39., 114.),
            Quat::IDENTITY,
            7.1 + s,
            rgb(0x55622c),
            Mat::Leaf,
        );
    }
    for k in 0..29 {
        let a = k as f32 * 2.39996;
        let (s, c) = a.sin_cos();
        let outward = vec3(c, 0., s);
        let width = vec3(s, 0., -c);
        let start = mm(76. * c, -193., 62. * s);
        let tip = start + outward * rng.range(0.044, 0.103) + Vec3::Y * rng.range(0.048, 0.12);
        let color = rgb(sage[k % sage.len()]);
        leaf(
            m,
            start,
            tip,
            width * rng.range(0.010, 0.022),
            mm(0., 29., 0.),
            color,
        );
    }
    for k in 0..14 {
        let a = k as f32 * 2.4;
        let base = mm(-42. + a.cos() * 58., -172., a.sin() * 67.);
        let end = base
            + mm(
                rng.range(-88., 14.),
                rng.range(56., 119.),
                rng.range(-34., 45.),
            );
        let along = (end - base).normalize();
        let side = vec3(a.cos(), 0., a.sin());
        let color = rgb(sage[(k + 2) % sage.len()]);
        m.cylinder(base, end, 0.0021, 0.0012, 4, color * 0.78, Mat::Flower);
        for j in 0..5 {
            let s = if j % 2 == 0 { 1. } else { -1. };
            let start = base.lerp(end, 0.11 + 0.15 * j as f32);
            let tip = start + (along * 0.84 + side * s) * rng.range(0.026, 0.04);
            let w = along.cross(side * s).normalize() * rng.range(0.007, 0.014);
            leaf(m, start, tip, w, mm(0., 10., 0.), color);
        }
    }

    // Lavender heads use separated whorls with individual hooded buds and
    // pale crowns, set on long bare stems so the outline survives at a distance.
    let flowers = [
        (160., -33., 70.),
        (141., -48., 106.),
        (170., -50., -32.),
        (117., -36., 37.),
        (89., -56., 91.),
        (171., -74., 95.),
        (137., -86., 130.),
        (94., -49., -68.),
        (124., -14., -37.),
        (165., -61., -87.),
        (60., -61., -112.),
    ];
    for (i, (x, y, z)) in flowers.into_iter().enumerate() {
        let tip = mm(x + 17., y + 13., z);
        let root = mm(x * 0.39, -187., z * 0.49);
        let stem = (tip - root).normalize();
        let (u, v) = stem.any_orthonormal_pair();
        let color = rgb([0x8150b4, 0x7751bf, 0x9964c5, 0x8259c3][i % 4]);
        m.cylinder(root, tip, 0.0023, 0.0013, 5, rgb(0x6e812c), Mat::Flower);
        for j in 0..6 {
            let t = j as f32 / 5.;
            let step = tip - stem * (0.062 - 0.055 * t);
            let size = 0.007 - 0.0023 * t;
            for n in 0..3 {
                let angle = j as f32 * 0.83 + n as f32 * TAU / 3.;
                let radial = u * angle.cos() + v * angle.sin();
                let pigment = color.lerp(rgb(0xdeaff8), t * 0.69);
                bud(
                    m,
                    step,
                    step + (radial * 1.48 + stem * 1.94) * size,
                    size,
                    pigment,
                );
            }
        }
        bud(
            m,
            tip - stem * 0.006,
            tip + stem * 0.006,
            0.004,
            rgb(0xd8a5ed),
        );
    }
}

fn bud(m: &mut Mesh, base: Vec3, tip: Vec3, r: f32, color: Vec3) {
    let dir = (tip - base).normalize();
    let (u, v) = dir.any_orthonormal_pair();
    let p = |pos, n, c| V::new(pos, n, Vec2::ZERO, c, Mat::Flower);
    let edge = |i: usize| {
        let a = TAU * (i % 5) as f32 / 5.;
        let radial = u * a.cos() + v * a.sin();
        p(base.lerp(tip, 0.57) + radial * r, radial, color)
    };
    for j in 0..5 {
        m.tri(p(base, -dir, color * 0.65), edge(j + 1), edge(j));
        m.tri(
            p(tip, dir, color.lerp(rgb(0xf7ccfa), 0.22)),
            edge(j),
            edge(j + 1),
        );
    }
}
