use super::*;

pub(super) fn leg(m: &mut Mesh, role: Role, side: f32) {
    let herb = role == Role::Herbalist;
    let x = 103. * side;
    let [thigh, shin, foot] = if side > 0. {
        [Bone::ThighL, Bone::ShinL, Bone::FootL]
    } else {
        [Bone::ThighR, Bone::ShinR, Bone::FootR]
    };
    let first = m.vertices.len();

    // The calf rounds out towards the back, while the shin is straighter.
    let skin_tone = skin(role);
    let wool = rgb(if role == Role::Farmer {
        0xc1996a
    } else {
        0xd7b78a
    });
    let calf = [
        [86., 36., 38., 0., 0.66],
        [129., 37., 39., -1., 0.75],
        [151., 37., 38., -1., 0.77],
        [175., 39., 41., -1., 0.91],
        [193., 40., 42., -2., 0.95],
        [224., 44., 45., -3., 1.],
        [272., 51., 54., -7., 1.],
        [318., 57., 62., -11., 1.],
        [350., 59., 63., -10., 0.96],
        [382., 58., 61., -6., 0.87],
        [416., 55., 58., 0., 0.79],
        [449., 58., 60., 4., 0.79],
        [475., 57., 59., 3., 0.74],
        [556., 67., 70., -3., 0.61],
        [619., 74., 79., -5., 0.52],
        [639., 73., 74., -5., 0.52],
    ];
    let rings = if herb { calf.len() } else { 11 };
    sheet(
        m,
        if herb { Mat::Skin } else { FABRIC },
        if herb { 18 } else { 40 },
        rings,
        true,
        |i, u| {
            let [y, rx, rz, d, shade] = calf[i];
            let a = u * TAU;
            let rib = (20. * a).cos();
            let p = radial(a, rx, y, rz)
                + vec3(
                    x + side * (1.8 * a.sin().abs() + 1.) * smooth(140., 335., y),
                    0.,
                    d,
                );
            if herb {
                (p, skin_tone * shade)
            } else {
                (
                    p + polar(a) * (4. + 0.7 * rib),
                    wool * (shade + 0.042 * rib),
                )
            }
        },
    );
    if herb {
        // The upper leg is hidden except when seen from under the skirt.
        sheet(m, FABRIC, 16, 5, true, |i, u| {
            let [y, r] = [
                [575., 66.],
                [584., 77.],
                [602., 80.],
                [736., 72.],
                [829., 64.],
            ][i];
            let inward = 39. * side * smooth(565., 835., y);
            (
                radial(u * TAU, r, y, r) + vec3(x - inward, 0., 0.),
                rgb(0x4c4441),
            )
        });
    } else {
        breeches(m, role, side);
    }
    bind_pattern(m, first, |p| {
        if role != Role::Carrier && p.y > 598. {
            (thigh, Bone::Pelvis, smooth(623., 808., p.y))
        } else if p.y > 745. {
            (thigh, Bone::Pelvis, smooth(752., 884., p.y))
        } else {
            (shin, thigh, smooth(390., 514., p.y))
        }
    });
    let first = m.vertices.len();
    boot(m, role, side);
    blend(m, first, foot, shin, |p| smooth(0.071, 0.158, p.y));
}

fn breeches(m: &mut Mesh, role: Role, side: f32) {
    let x = 103. * side;
    let farmer = role == Role::Farmer;
    let dye = rgb(if farmer { 0x70503b } else { 0x684536 });
    // A gathered fold behind the knee, then a fuller thigh, converging
    // into a single waist beneath the shirt.
    let rows = [
        [372., 65., 66., -7., 0.60],
        [395., 76., 78., -1., 0.72],
        [409., 84., 86., 1., 0.83],
        [420., 92., 93., 0., 1.08],
        [434., 94., 92., 5., 1.],
        [449., 87., 91., 8., 0.97],
        [458., 87., 89., 8., 0.88],
        [464., 90., 93., 6., 1.02],
        [486., 88., 90., 4., 1.],
        [516., 87., 93., -2., 0.96],
        [575., 93., 100., -3., 1.01],
        [662., 102., 110., -5., 1.],
        [736., 108., 116., -9., 0.98],
        [781., 112., 124., -10., 0.91],
        [816., 114., 131., -10., 0.95],
        [863., 108., 134., -8., 0.88],
        [905., 101., 124., -4., 0.73],
        [944., 92., 109., 0., 0.67],
        [946., 2., 2., 0., 0.60],
    ];
    let pattern = |i: usize, a: f32| {
        let [y, rx, rz, d, shade] = rows[i];
        let hip = smooth(650., 929., y);
        let knee = 1. - smooth(420., 565., y);
        let ripple = (3. * a + side * 0.019 * y).sin() + 0.72 * (5. * a - 0.031 * y).cos();
        let crease = (a * 7. + y * 0.007).cos();
        let t = side * a.sin();
        let off = vec3(
            x - 16. * side * hip,
            (9. * a.sin() * side + 5. * ripple) * knee + 3. * t,
            d,
        );
        let mut p =
            radial(a, rx, y, rz) + off + polar(a) * ((1.4 + 4. * knee) * ripple + 2. * crease);
        if farmer {
            // Keep the covered hip inside the tunic even at full stride.
            let tuck = smooth(586., 775., y);
            p.x *= 1. - 0.27 * tuck;
            p.z *= 1. - 0.33 * tuck;
        }
        (
            p,
            dye * (shade + 0.035 * ripple + 0.018 * crease - 0.14 * (-t).max(0.).powi(4)),
        )
    };
    sheet(m, FABRIC, 22, rows.len(), true, |i, u| pattern(i, u * TAU));

    let seam: Vec<_> = (2..17)
        .map(|i| {
            let a = side * (1.4 + 0.19 * (i as f32 * 0.36).sin());
            pattern(i, a).0 + polar(a) * 0.4
        })
        .collect();
    welt(m, &seam, 1.8, 0x4f342a);
    for pair in seam.windows(2) {
        let n = (pair[1].distance(pair[0]) / 17.).ceil() as usize;
        for j in 0..n {
            let stitch =
                |f: f32| pair[0].lerp(pair[1], (f + j as f32) / n as f32) + vec3(side, 0., 3.);
            welt(m, &[stitch(0.14), stitch(0.68)], 0.8, 0xad8053);
        }
    }

    let cuff = [
        [340., 60., 64., 0.57],
        [333., 73., 78., 0.69],
        [335., 83., 86., 0.87],
        [343., 88., 90., 1.03],
        [359., 89., 90., 1.],
        [393., 94., 95., 1.],
        [403., 94., 94., 1.06],
        [409., 90., 91., 1.],
        [410., 84., 85., 0.74],
        [403., 73., 73., 0.58],
    ];
    let edge = |i: usize, a: f32| {
        let [y, rx, rz, shade] = cuff[i];
        let bump = (3. * a + 0.51 * side).cos() + 0.38 * (7. * a - 0.2 * i as f32).sin();
        let p = radial(a, rx, y, rz)
            + vec3(x, side * 10. * a.sin() + 3. * bump, -4.)
            + polar(a) * bump * 2.3;
        (p, dye * (1.24 * shade + 0.037 * bump))
    };
    sheet(m, FABRIC, 24, cuff.len(), true, |i, u| edge(i, u * TAU));
    for phase in [1.32, 1.42] {
        let line: Vec<_> = (1..9)
            .map(|i| edge(i, side * phase).0 + polar(side * phase) * 1.2)
            .collect();
        welt(m, &line, 1.4, 0x624535);
    }
}

fn boot(m: &mut Mesh, role: Role, side: f32) {
    let x = 103. * side;
    let herb = role == Role::Herbalist;
    let leather = rgb(match role {
        Role::Herbalist => 0x8e5132,
        Role::Carrier => 0x73412c,
        Role::Farmer => 0x683d2b,
    });
    let broad = if herb { 0.935 } else { 1. };
    // A last with a raised toe spring, inset heel and wider ball of the foot.
    // Each row describes height, half-width, back, front and lightness.
    let last = [
        [0., 0., -15., -15., 0.42],
        [0., 53., -74., 23., 0.44],
        [4., 57., -78., 26., 0.58],
        [14., 57., -77., 29., 0.61],
        [13., 61., -81., 197., 0.52],
        [19., 65., -83., 201., 0.69],
        [29., 66., -83., 201., 0.65],
        [32., 67., -82., 201., 1.19],
        [36., 67., -82., 200., 1.25],
        [39., 64., -79., 196., 0.72],
        [46., 63., -77., 194., 0.90],
        [58., 62., -74., 190., 1.08],
        [69., 60., -71., 179., 1.14],
        [76., 59., -68., 159., 1.05],
        [81., 59., -67., 131., 0.94],
        [89., 58., -65., 110., 1.],
        [106., 56., -63., 85., 0.97],
        [122., 55., -62., 67., 0.98],
        [132., 55., -60., 60., 0.91],
        [139., 57., -63., 63., 1.08],
        [145., 58., -64., 64., 0.98],
        [159., 56., -61., 60., 0.91],
        [161., 58., -64., 63., 0.78],
        [165., 60., -65., 64., 1.1],
        [174., 61., -66., 65., 1.05],
        [178., 57., -63., 62., 1.04],
        [177., 49., -55., 53., 0.72],
        [165., 43., -49., 47., 0.55],
        [155., 29., -31., 35., 0.54],
    ];
    let point = |i: usize, a: f32| {
        let [mut y, w, b, f, shade] = last[i];
        let (s, c) = a.sin_cos();
        let flat = 1. - smooth(70., 130., y);
        let curve = |t: f32| t.signum() * t.abs().powf(1. - 0.25 * flat);
        let z = (b + f) * 0.5 + curve(c) * (f - b) * 0.5;
        let toe = smooth(28., 137., z);
        let waist = 1. - smooth(0., 50., (z - 40.).abs());
        let width = w * broad * (1. + flat * (0.086 * toe - 0.087 * waist));
        let dx = curve(s) * width + toe * side * 5.;
        if i >= 4 {
            y += flat
                * (8. * smooth(144., 201., z)
                    - 13. * smooth(40., 95., z) * smooth(184., 145., z) * smooth(30., 12., y));
        }
        y += smooth(97., 171., y) * (3. * (3. * a + 0.5 * side).sin() - 4. * c);
        (vec3(x + dx, y, z), leather * (shade - 0.045 * s * side))
    };
    sheet(m, FABRIC, 24, last.len(), true, |i, u| point(i, u * TAU));
    // A heel counter and side seams terminate just beneath the rolled top.
    for s in [-1., 1.] {
        let seam: Vec<_> = (9..23)
            .map(|i| {
                let a = s * (2.26 - 0.4 * smooth(11., 19., i as f32));
                point(i, a).0 + polar(a) * 0.5
            })
            .collect();
        welt(m, &seam, 1.55, 0x4e2c20);
        let pipe: Vec<_> = seam.iter().map(|p| *p + vec3(s * 1.4, 0., 2.4)).collect();
        welt(m, &pipe, 0.8, 0xbd8553);
    }

    // Tongue and crossed laces follow the changing slope of the instep.
    let tongue = [
        [x, 76., 144., 25., 0., 6.],
        [x, 85., 126., 30., 0., 7.],
        [x, 95., 108., 30., 0., 5.],
        [x, 113., 83., 30., 0., 5.],
        [x, 134., 64., 28., 0., 5.],
        [x, 157., 64., 29., 0., 6.],
        [x, 179., 63., 28., 0., 6.],
        [x, 184., 62., 22., 1., 4.],
    ];
    sheet(m, FABRIC, 8, tongue.len(), false, |i, u| {
        let [x, y, z, w, _, d] = tongue[i];
        let k = u * 2. - 1.;
        (
            vec3(x + k * w, y - k * k * 3., z + d * (1. - k * k) - 8. * k * k),
            leather * (0.76 - 0.2 * k * k),
        )
    });
    let eyes = [
        [84., 130.],
        [93., 111.],
        [107., 90.],
        [124., 71.],
        [143., 68.],
        [160., 66.],
    ];
    for s in [-1., 1.] {
        let side_row: Vec<_> = eyes
            .iter()
            .map(|&[y, z]| vec3(x + 24. * s * broad, y, z - 7.))
            .collect();
        let edge: Vec<_> = side_row.iter().map(|p| *p - Vec3::X * s * 3.).collect();
        cord(m, &edge, 4., leather * 0.85, FABRIC);
        for (i, &p) in side_row.iter().enumerate() {
            stud(
                m,
                p + Vec3::Z * 2.,
                vec3(4., 4., 3.),
                Quat::IDENTITY,
                rgb(0xc18b4a),
                Mat::Metal,
            );
            if i + 1 < eyes.len() {
                let q = side_row[i + 1] - Vec3::X * 48. * s * broad;
                let center = (p + q) * 0.5;
                let bowed = center + vec3(0., if i < 3 { 7. } else { 2. }, 17. + s * 2.);
                welt(m, &[p, bowed, q], 2.3, 0xbb8451);
            }
        }
        let knot = vec3(x, 162., 77.);
        welt(
            m,
            &[
                knot,
                knot + vec3(s * 17., 10., 5.),
                knot + vec3(s * 30., 9., 1.),
                knot + vec3(s * 32., 3., 0.),
                knot + vec3(s * 19., -2., 1.),
                knot,
            ],
            2.,
            0xcaa169,
        );
        welt(
            m,
            &[
                knot,
                knot + vec3(s * 11., -5., 5.),
                knot + vec3(s * 19., -20., 8.),
                knot + vec3(s * 18., -32. + s * 5., 10.),
            ],
            2.,
            0xbc9158,
        );
    }
    bead(m, vec3(x, 161., 76.), vec3(7., 5., 5.), 0xb9864a);
}
