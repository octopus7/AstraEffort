use super::*;

fn shirt(role: Role) -> Vec3 {
    rgb(match role {
        Role::Herbalist => 0xf1d9b2,
        Role::Carrier => 0x81939a,
        Role::Farmer => 0x879266,
    })
}

pub(super) fn sleeve(m: &mut Mesh, role: Role, side: f32) {
    let roles = match role {
        Role::Herbalist => (0.86, 0.92),
        Role::Carrier => (1.04, 1.05),
        Role::Farmer => (0.97, 0.98),
    };
    let first = m.vertices.len();
    let x = 194. * side;
    let skin_color = skin(role);
    let arm = [
        [735., 34., 34., 0., 0.91],
        [753., 36., 37., -1., 0.96],
        [778., 37., 39., -2., 1.],
        [812., 39., 42., -2., 1.],
        [858., 45., 48., -1., 1.],
        [905., 52., 54., 2., 0.96],
        [939., 55., 55., 2., 0.84],
        [975., 54., 55., -1., 0.72],
        [996., 52., 56., -3., 0.75],
        [1021., 51., 56., -2., 0.75],
        [1076., 52., 59., 0., 0.69],
    ];
    sheet(m, Mat::Skin, 18, arm.len(), true, |i, u| {
        let a = u * TAU;
        let [y, rx, rz, z, v] = arm[i];
        let flex = smooth(755., 912., y);
        let f = 1. + (roles.0 - 1.) * flex;
        let muscle = 1.6 * (a * 3. + side * y * 0.022).cos() * flex;
        let p = radial(a, rx * f + muscle, y, rz * f + muscle) + vec3(x + 4. * side * flex, 0., z);
        (
            p,
            skin_color * vec3(1., 0.976, 0.95) * (v + 0.03 * side * a.sin()),
        )
    });

    // Pull the elbow fabric up in uneven spiral folds and ease the
    // shoulder cap into the shirt. The lower rolled edge returns inside.
    let rows = [
        [942., 44., 0.51],
        [926., 53., 0.74],
        [921., 62., 0.86],
        [922., 71., 0.98],
        [931., 78., 1.04],
        [939., 80., 1.03],
        [954., 80., 1.],
        [963., 77., 0.95],
        [971., 72., 0.72],
        [976., 71., 0.74],
        [980., 78., 0.89],
        [990., 82., 1.02],
        [1005., 83., 1.08],
        [1015., 81., 1.02],
        [1024., 76., 0.84],
        [1024., 69., 0.67],
        [1031., 70., 0.80],
        [1044., 78., 1.],
        [1054., 82., 1.07],
        [1072., 80., 1.],
        [1086., 73., 0.91],
        [1099., 69., 0.94],
        [1109., 71., 1.01],
        [1146., 69., 1.],
        [1199., 68., 1.],
        [1245., 70., 1.],
        [1281., 72., 1.],
        [1304., 69., 1.02],
        [1328., 58., 1.],
        [1346., 41., 1.],
        [1355., 21., 0.96],
        [1359., 0., 0.94],
    ];
    let section = |i: usize, a: f32| {
        let [mut y, r, v] = rows[i];
        let roll = smooth(1050., 982., y);
        let crease = (4. * a + 0.015 * y + side).cos() + 0.54 * (7. * a - 0.024 * y).sin();
        let cap = smooth(1250., 1356., y);
        let fold = smooth(1166., 1065., y) * smooth(992., 1048., y);
        y += roll * (8. * a.sin() * side + 3. * (a * 3. + 2.).cos() - 3. * a.cos())
            + fold * (16. * (a * 2.2 + 0.28 * i as f32).sin() + side * 10. * a.sin())
            - cap * 0.18 * r * a.sin() * side;
        let r = roles.1 * r + (4.2 + fold * 4. - roll * 2.) * crease * (1. - cap);
        let offset = vec3(x + side * (5. + roll * 1.6 - cap * 20.), 0., -4. * cap);
        let p = radial(a, r, y, r * 1.06) + offset;
        let shade = v + 0.044 * crease - 0.068 * (-side * a.sin()).max(0.) + 0.068 * roll;
        (p, shirt(role) * shade)
    };
    sheet(m, FABRIC, 24, rows.len(), true, |i, u| section(i, TAU * u));
    for i in [4, 10] {
        let path: Vec<_> = (0..=24)
            .map(|j| section(i, (j % 24) as f32 * TAU / 24.).0)
            .collect();
        cord(m, &path, 1.7, shirt(role) * 0.88, FABRIC);
    }
    let path: Vec<_> = (4..15)
        .map(|i| section(i, side * (1.5 + 0.042 * i as f32)).0)
        .collect();
    cord(m, &path, 2.1, shirt(role) * 0.76, FABRIC);
    let (upper, fore) = if side > 0. {
        (Bone::UpperL, Bone::ForeL)
    } else {
        (Bone::UpperR, Bone::ForeR)
    };
    bind_pattern(m, first, |p| {
        if p.y > 1190. {
            let cap = smooth(1190., 1330., p.y) * smooth(245., 113., p.x.abs());
            (upper, Bone::Chest, cap)
        } else {
            // Stretch the back of the sleeve farther across a flexed elbow.
            let center = 997. + p.z * 0.09;
            (fore, upper, smooth(center - 57., center + 57., p.y))
        }
    });
}

fn bodice(role: Role, y: f32, a: f32) -> Vec3 {
    let herb = role == Role::Herbalist;
    let [_, rx, rz, d] = if herb {
        sample(
            &[
                [872., 152., 103., -5.],
                [921., 142., 107., -4.],
                [963., 135., 104., -2.],
                [1018., 128., 99., -2.],
                [1060., 133., 101., 0.],
                [1097., 143., 109., 4.],
                [1132., 153., 120., 10.],
                [1163., 156., 123., 11.],
                [1195., 159., 119., 8.],
                [1235., 164., 109., 4.],
                [1284., 175., 96., 0.],
                [1317., 178., 85., -2.],
                [1337., 166., 80., -4.],
                [1352., 141., 76., -7.],
                [1369., 89., 68., -5.],
                [1374., 51., 44., -3.],
            ],
            y,
        )
    } else {
        sample(
            &[
                [698., 235., 196., -6.],
                [733., 226., 181., -7.],
                [815., 211., 162., -8.],
                [870., 198., 153., -4.],
                [900., 186., 143., -1.],
                [935., 172., 130., 0.],
                [970., 170., 131., 0.],
                [995., 178., 135., 0.],
                [1031., 174., 133., -1.],
                [1090., 176., 133., 2.],
                [1140., 182., 135., 4.],
                [1202., 191., 134., 4.],
                [1252., 197., 126., 0.],
                [1304., 204., 111., -4.],
                [1331., 193., 101., -8.],
                [1350., 162., 90., -8.],
                [1366., 111., 81., -6.],
                [1373., 60., 52., -5.],
            ],
            y,
        )
    };
    let scale = if role == Role::Farmer { 0.965 } else { 1. };
    let waist = smooth(1150., 991., y);
    let folds = (7. * a - 0.013 * y).sin() + 0.54 * (11. * a + 0.021 * y).cos();
    let flutter = match role {
        Role::Farmer => 2.8,
        _ => 1.25,
    };
    let radius = flutter * folds * (0.56 + waist);
    let front = (a.cos()).max(0.).powi(3);
    let fullness = if herb {
        smooth(1094., 1156., y) * smooth(1278., 1198., y)
    } else {
        0.
    };
    let lift = front * fullness * (4.5 - 9. * (5. * a).cos());
    radial(a, rx * scale + radius, y, rz * scale + radius) + Vec3::Z * (d + lift)
}

pub(super) fn torso(m: &mut Mesh, role: Role) {
    let first = m.vertices.len();
    let tunic = role == Role::Farmer;
    let herb = role == Role::Herbalist;
    let hem = if tunic { 700. } else { 901. };
    let mut rows = vec![hem - 1., hem, hem + 5., hem + 15., hem + 20.];
    if tunic {
        rows.extend_from_slice(&[770., 810., 858., 900., 915.]);
    }
    rows.extend_from_slice(&[
        936., 951., 963., 973., 992., 1004., 1018., 1038., 1074., 1112., 1140., 1164., 1188.,
        1210., 1235., 1265., 1281., 1303., 1318., 1334., 1348., 1357., 1366., 1373.,
    ]);
    let surface = |i: usize, a: f32| {
        let y = rows[i];
        let flounce = if tunic { smooth(906., 715., y) } else { 0. };
        let ridge = (6. * a + 0.008 * y).sin() + 0.46 * (9. * a + 1.4).cos();
        let off = [-7., -1., 0., 1., 0.].get(i).copied().unwrap_or(0.);
        let bunched = smooth(905., 979., y) * smooth(1080., 996., y);
        let tilt = (5. * a + 0.061 * y).sin();
        let split = a.sin().abs().powi(36);
        let p = bodice(role, y, a)
            + polar(a) * (off + 5.2 * ridge * flounce + 3.8 * bunched * tilt)
            + Vec3::Y
                * (flounce * (9. * ridge + 13. * a.cos() + 20. * split) + bunched * 5. * tilt);
        let shade = [0.53, 0.76, 0.92, 1.08, 0.94].get(i).copied().unwrap_or(1.);
        let hue = shade + (0.054 * flounce + 0.019) * ridge + 0.066 * bunched * tilt
            - 0.12 * smooth(1276., 1380., y);
        (p, shirt(role) * hue)
    };
    sheet(
        m,
        FABRIC,
        if tunic { 48 } else { 36 },
        rows.len(),
        true,
        |i, u| surface(i, u * TAU),
    );
    if tunic {
        for i in [2, 4] {
            let line: Vec<_> = (0..=48)
                .map(|j| surface(i, TAU * (j % 48) as f32 / 48.).0)
                .collect();
            cord(m, &line, 1.6, shirt(role) * 0.78, FABRIC);
        }
        for j in [-1., 1.] {
            let path: Vec<_> = (1..rows.len() - 4)
                .map(|i| surface(i, j * 1.57).0)
                .collect();
            cord(m, &path, 1.7, shirt(role) * 0.82, FABRIC);
        }
        let yoke: Vec<_> = (0..=22)
            .map(|i| {
                let a = PI + (i as f32 - 11.) * 0.091;
                bodice(role, 1229. + a.cos() * 31., a) + polar(a) * 2.
            })
            .collect();
        welt(m, &yoke, 2.1, 0x65704a);
        welt(
            m,
            &yoke.iter().map(|p| *p + Vec3::Y * 5.).collect::<Vec<_>>(),
            1.,
            0xbcc088,
        );
    }

    // The unbuttoned neckline is an inset of skin under a turned collar.
    let neck = [
        [1260., 79., 75., 12., 0.72],
        [1305., 84., 78., 7., 0.82],
        [1342., 79., 76., 1., 0.88],
        [1372., 69., 76., 0., 0.9],
        [1407., 64., 65., -4., 0.86],
        [1449., 67., 66., -4., 0.74],
        [1478., 64., 63., -6., 0.72],
    ];
    sheet(m, Mat::Skin, 24, neck.len(), true, |i, u| {
        let [y, rx, rz, d, v] = neck[i];
        (radial(TAU * u, rx, y, rz) + Vec3::Z * d, skin(role) * v)
    });
    let low = if herb { 1225. } else { 1247. };
    sheet(m, Mat::Skin, 12, 12, false, |i, u| {
        let t = i as f32 / 11.;
        let y = low + (1373. - low) * t;
        let a = (u - 0.5) * 2. * (0.01 + 0.48 * t);
        let p = bodice(role, y, a) + Vec3::Z * (3. + 5. * smooth(1335., 1365., y));
        (p, skin(role) * (0.75 + 0.16 * t))
    });
    let placket = [
        956., 975., 995., 1017., 1043., 1070., 1105., 1141., 1174., 1200., 1219., 1237., 1250.,
    ];
    let center = |y: f32| bodice(role, y, 0.) + Vec3::Z * 6.;
    sheet(
        m,
        FABRIC,
        4,
        if herb { 11 } else { placket.len() },
        false,
        |i, u| {
            let y = placket[i];
            let q = u * 2. - 1.;
            (
                center(y) + vec3(q * 13., 0., -q * q * 2.),
                shirt(role) * (1.05 - q * q * 0.17),
            )
        },
    );
    if !herb {
        for y in [1013., 1082., 1149., 1210.] {
            stud(
                m,
                center(y) + Vec3::Z * 2.,
                vec3(7., 7., 4.),
                Quat::IDENTITY,
                rgb(0xc59052),
                Mat::Metal,
            );
        }
    }
    collar(m, role, low);
    if !tunic {
        vest(m, role);
    }
    if role == Role::Carrier {
        scarf(m);
    }
    bind_pattern(m, first, |p| {
        if p.y < 841. {
            hanging(p)
        } else {
            body_weight(p)
        }
    });
}

fn collar(m: &mut Mesh, role: Role, low: f32) {
    let linen = shirt(role);
    let band = [
        [1332., 83., 80., 0.72],
        [1349., 90., 83., 0.92],
        [1372., 87., 81., 1.04],
        [1387., 81., 75., 1.09],
        [1388., 72., 68., 0.81],
        [1379., 68., 64., 0.74],
    ];
    sheet(m, FABRIC, 28, band.len(), false, |i, u| {
        let a = 0.56 + (TAU - 1.12) * u;
        let [y, x, z, t] = band[i];
        (radial(a, x, y - 8. * a.cos(), z) - Vec3::Z * 4., linen * t)
    });
    // The lapel points are cut on the bias, with yarn edging on the fold.
    for side in [-1., 1.] {
        let crease = |t: f32| {
            let y = low + t * (1364. - low);
            let a = side * (0.02 + 0.48 * t);
            bodice(role, y, a) + polar(a) * 6.
        };
        let inside: Vec<_> = (0..=12).map(|i| crease(i as f32 / 12.)).collect();
        cord(m, &inside, 3.8, linen * 0.87, FABRIC);
        let rows = [
            (crease(0.01), crease(0.01) + vec3(side * 4., 1., 1.)),
            (crease(0.22), crease(0.22) + vec3(side * 17., 0., 1.)),
            (
                crease(0.42),
                vec3(
                    side * 74.,
                    1268.,
                    if role == Role::Herbalist { 101. } else { 124. },
                ),
            ),
            (
                crease(0.62),
                vec3(
                    side * 104.,
                    1291.,
                    if role == Role::Herbalist { 94. } else { 114. },
                ),
            ),
            (
                crease(0.8),
                vec3(
                    side * 100.,
                    1334.,
                    if role == Role::Herbalist { 73. } else { 91. },
                ),
            ),
            (crease(0.96), vec3(side * 90., 1358., 57.)),
            (vec3(side * 39., 1380., 66.), vec3(side * 75., 1378., 41.)),
        ];
        sheet(m, FABRIC, 6, rows.len(), false, |i, u| {
            let t = if side > 0. { u } else { 1. - u };
            let (inner, outer) = rows[i];
            let p = inner.lerp(outer, t) + Vec3::Z * 5. * (PI * t).sin();
            (p, linen * (1. + 0.08 * (PI * t).sin() - 0.09 * t))
        });
        let line: Vec<_> = rows.iter().map(|r| r.1).collect();
        cord(m, &line, 2., linen * 0.84, FABRIC);
    }
}

fn vest(m: &mut Mesh, role: Role) {
    let herb = role == Role::Herbalist;
    let dye = rgb(if herb { 0x71422b } else { 0xc78236 });
    let binding = if herb { 0x4d2c21 } else { 0x995726 };
    let thread = if herb { 0xac7647 } else { 0xe2a94e };
    // Width of the open front at each row. A deep V and a scalloped
    // lower edge distinguish the fitted bodice from the loose waistcoat.
    let heights = [
        948., 952., 969., 996., 1029., 1066., 1104., 1140., 1165., 1184., 1207., 1232., 1253.,
        1272., 1293., 1312., 1330., 1346., 1354.,
    ];
    let shoulder = TAU * 6. / 64.;
    let gap = if herb {
        [
            0.21, 0.174, 0.11, 0.008, 0.003, 0.003, 0.003, 0.003, 0.012, 0.093, 0.19, 0.277, 0.39,
            0.45, 0.489, 0.52, 0.548, 0.564, shoulder,
        ]
    } else {
        [
            0.546, 0.496, 0.381, 0.298, 0.243, 0.213, 0.201, 0.209, 0.225, 0.25, 0.279, 0.346,
            0.408, 0.45, 0.489, 0.52, 0.548, 0.564, shoulder,
        ]
    };
    let cut = |i: usize, a: f32| {
        let height = heights[i];
        let armhole = smooth(1095., 1354., height) * a.sin().powi(6);
        let flare = smooth(1026., 948., height);
        let y = height - 157. * armhole
            + flare * (9. * a.sin().powi(2) - 4. * (3. * a).cos())
            + if herb {
                0.
            } else {
                23. * smooth(1082., 937., height)
            };
        let pleat = (a * 6. + 0.043 * height).sin() * smooth(1140., 990., height);
        let thickness = if herb { 9. } else { 12. };
        let offset = thickness + 6. * flare + 2.1 * pleat;
        let p = bodice(role, y, a) + polar(a) * offset;
        let tone = 0.985 + 0.027 * pleat - 0.072 * a.sin().abs().powi(4) + 0.022 * (a * 4.).cos()
            - 0.09 * smooth(1314., 1362., height);
        (p, dye * tone)
    };
    let point = |i: usize, u: f32| {
        let a = gap[i] + (TAU - 2. * gap[i]) * u;
        cut(i, a)
    };
    sheet(m, FABRIC, 52, heights.len(), false, point);

    // Fold the facing onto the underside all around the garment.
    for i in [0, heights.len() - 1] {
        let edge: Vec<_> = (0..=52).map(|j| point(i, j as f32 / 52.).0).collect();
        welt(m, &edge, 3.1, binding);
        let inner: Vec<_> = edge
            .iter()
            .map(|p| *p - vec3(p.x, 0., p.z).normalize() * 13.)
            .collect();
        sheet(m, FABRIC, 52, 2, false, |j, u| {
            let k = (52. * u).round() as usize;
            (
                if (j == 0) == (i == 0) {
                    inner[k]
                } else {
                    edge[k]
                },
                dye * 0.73,
            )
        });
        let row = if i == 0 { 1 } else { heights.len() - 2 };
        let facing: Vec<_> = (0..=52).map(|j| point(row, j as f32 / 52.).0).collect();
        welt(m, &facing, 1.5, thread);
    }
    for side in [-1., 1.] {
        // Carry the front over the shoulder. With the neck opening cut
        // from exactly twelve columns, all yoke seams meet the same
        // vertices on the front and back panels.
        let yoke = |i: usize, t: f32| {
            let a = shoulder + t * (TAU * 5. / 64.);
            let front = cut(heights.len() - 1, side * a).0;
            let back = cut(heights.len() - 1, side * (PI - a)).0;
            let phase = i as f32 * PI / 12.;
            let arch = phase.sin();
            let mut p = front.lerp(back, 0.5 - 0.5 * phase.cos());
            let width = if herb { 85. + 76. * t } else { 96. + 76. * t };
            p.x += (side * width - p.x) * arch * arch;
            p.y += (1373. - t * 14. - p.y) * arch;
            p.z += (11. + 16. * t) * (2. * phase).sin();
            (p, dye * (0.952 + 0.058 * arch - 0.047 * t))
        };
        sheet(m, FABRIC, 5, 13, false, |i, u| {
            yoke(i, if side > 0. { u } else { 1. - u })
        });
        for t in [0., 1.] {
            let line: Vec<_> = (0..=12).map(|i| yoke(i, t).0).collect();
            welt(m, &line, 3., binding);
            let stitches: Vec<_> = (0..=12).map(|i| yoke(i, 0.065 + t * 0.87).0).collect();
            welt(m, &stitches, 1.55, thread);
        }
        let edge: Vec<_> = (0..heights.len())
            .map(|i| cut(i, side * gap[i]).0)
            .collect();
        welt(m, &edge, 3.1, binding);
        sheet(m, FABRIC, 1, edge.len(), false, |i, u| {
            let k = if side > 0. { u } else { 1. - u };
            (edge[i] - polar(side * gap[i]) * (1. - k) * 16., dye * 0.69)
        });
        let facing: Vec<_> = (0..heights.len())
            .map(|i| cut(i, side * (gap[i] + 0.054)).0 + Vec3::Z)
            .collect();
        welt(m, &facing, 1.35, thread);

        // Tailored darts continue under the arm and across the back.
        for a in [0.81, 1.62, 2.61] {
            let stop = if a < 1. { 11 } else { heights.len() };
            let dart: Vec<_> = (1..stop)
                .map(|i| {
                    let angle = side * (a + 0.07 * (0.32 * i as f32).sin());
                    cut(i, angle).0 + polar(angle) * 0.6
                })
                .collect();
            welt(m, &dart, 1.7, binding);
            if a > 2. {
                let stitched: Vec<_> = dart.iter().map(|p| *p + vec3(3.8 * side, 0., 1.)).collect();
                welt(m, &stitched, 1., thread);
            }
        }
        if !herb {
            let pocket: Vec<_> = (0..=11)
                .map(|j| {
                    let t = j as f32 / 11.;
                    cut(4, side * (0.53 + 0.53 * t)).0 + vec3(side * 4., 13. * t, 3.)
                })
                .collect();
            welt(m, &pocket, 6.4, binding);
            cord(
                m,
                &pocket.iter().map(|p| *p + Vec3::Y * 7.).collect::<Vec<_>>(),
                5.7,
                dye * 1.07,
                FABRIC,
            );
        }
    }
    // Raised brass closures, with a dark shank visible beneath the crown.
    let indices: &[usize] = if herb { &[3, 4, 6, 8] } else { &[3, 5, 7, 9] };
    for &i in indices {
        let center = if herb {
            cut(i, 0.).0
        } else {
            cut(i, gap[i] + 0.121).0
        };
        bead(m, center + Vec3::Z * 2., vec3(11., 11., 4.), binding);
        stud(
            m,
            center + Vec3::Z * 6.,
            vec3(9., 9., 4.),
            Quat::IDENTITY,
            rgb(0xd99d4a),
            Mat::Metal,
        );
        bead(m, center + Vec3::Z * 9., vec3(4., 4., 2.), 0x885024);
        if !herb {
            let p = cut(i, -gap[i] - 0.127).0;
            welt(
                m,
                &[p - Vec3::X * 7., p + Vec3::X * 6. + Vec3::Z * 3.],
                1.8,
                binding,
            );
        }
    }
    // Small adjustment strap across the lower back.
    let strap: Vec<_> = (0..=12)
        .map(|j| {
            let a = PI + (j as f32 - 6.) * 0.089;
            cut(4, a).0 + polar(a) * 3.
        })
        .collect();
    sheet(m, FABRIC, 12, 4, false, |i, u| {
        let p = strap[(u * 12.) as usize];
        (
            p + Vec3::Y * [-12., -9., 9., 12.][i],
            dye * [0.76, 1.11, 0.96, 0.81][i],
        )
    });
    buckle(m, strap[6], Quat::from_rotation_y(PI), 19., 14., 2.3);
}

fn scarf(m: &mut Mesh) {
    let rust = rgb(0xb54b2d);
    let band = [
        [1333., 93., 92., 0.67],
        [1335., 103., 96., 0.85],
        [1349., 108., 99., 1.05],
        [1368., 112., 101., 1.13],
        [1374., 106., 95., 0.88],
        [1381., 104., 97., 0.94],
        [1391., 102., 96., 1.09],
        [1399., 92., 88., 1.03],
        [1401., 75., 72., 0.84],
        [1396., 65., 62., 0.64],
    ];
    sheet(m, FABRIC, 36, band.len(), true, |i, u| {
        let [y, rx, rz, t] = band[i];
        let a = TAU * u;
        let low = smooth(1397., 1338., y);
        let front = smooth(0.26, 1., a.cos());
        let sag = front * (40. + 29. * low);
        let pleat = (a * 4. + i as f32 * 0.4).cos();
        let p = radial(a, rx, y - sag + 5. * pleat, rz + front * (14. + 17. * low))
            + polar(a) * 2.6 * pleat;
        (p, rust * (t + 0.056 * pleat))
    });
    ribbon(
        m,
        &[
            [-59., 1149., 159., 2., 0., 1.],
            [-52., 1165., 168., 13., 5., 3.],
            [-39., 1197., 167., 25., 7., 7.],
            [-33., 1225., 158., 23., 5., 8.],
            [-20., 1260., 154., 21., 4., 8.],
            [-11., 1285., 144., 13., 2., 6.],
        ],
        0xb4472a,
    );
    ribbon(
        m,
        &[
            [23., 1111., 156., 2., 0., 1.],
            [29., 1134., 165., 13., 6., 5.],
            [34., 1167., 169., 23., 8., 6.],
            [28., 1208., 164., 26., 8., 8.],
            [18., 1232., 160., 25., 3., 8.],
            [4., 1261., 154., 18., 0., 7.],
            [-5., 1281., 143., 11., 1., 6.],
        ],
        0xc4532f,
    );
    bead(m, vec3(-8., 1279., 137.), vec3(33., 27., 24.), 0x8e3827);
    stud(
        m,
        vec3(-8., 1283., 143.),
        vec3(22., 31., 24.),
        Quat::from_rotation_z(-0.6),
        rust * 1.04,
        FABRIC,
    );
    welt(
        m,
        &[
            vec3(-31., 1276., 151.),
            vec3(-18., 1288., 164.),
            vec3(1., 1302., 153.),
        ],
        2.8,
        0xdc7046,
    );
}

fn buckle(m: &mut Mesh, center: Vec3, rot: Quat, w: f32, h: f32, r: f32) {
    let metal = rgb(0xd59a4b);
    let point = |x, y| center + rot * vec3(x, y, 5.);
    let path = [
        point(w - 4., h),
        point(-w + 4., h),
        point(-w, h - 4.),
        point(-w, -h + 4.),
        point(-w + 4., -h),
        point(w - 4., -h),
        point(w, -h + 4.),
        point(w, h - 4.),
        point(w - 4., h),
    ];
    cord(m, &path, r, metal, Mat::Metal);
    cord(
        m,
        &[point(-w, 0.), point(-2., 1.), point(0.6 * w, 0.)],
        r * 0.7,
        metal,
        Mat::Metal,
    );
}

pub(super) fn belt(m: &mut Mesh, role: Role) {
    let first = m.vertices.len();
    let farmer = role == Role::Farmer;
    let leather = rgb(if farmer { 0x765031 } else { 0x683e28 });
    let rows = [
        [894., -3., 0.6],
        [894., 5., 0.75],
        [897., 10., 0.92],
        [903., 11., 1.11],
        [914., 11., 0.97],
        [940., 11., 0.94],
        [947., 11., 1.1],
        [950., 9., 0.89],
        [951., -5., 0.61],
    ];
    let point = |i: usize, a: f32| {
        let [y, offset, value] = rows[i];
        let p =
            bodice(role, y, a) + polar(a) * (offset + 7.) + Vec3::Y * (5. * a.sin() - 4. * a.cos());
        (p, leather * value)
    };
    sheet(m, FABRIC, 40, rows.len(), true, |i, u| point(i, u * TAU));
    for i in [3, 6] {
        let edge: Vec<_> = (0..=40)
            .map(|j| point(i, (j % 40) as f32 * TAU / 40.).0)
            .collect();
        welt(m, &edge, 1.2, 0xb57c46);
    }
    for a in [-2.46, -1.61, -0.69, 0.45, 0.84, 1.17, 1.86, 2.58] {
        let line: Vec<_> = (0..rows.len())
            .map(|i| point(i, a).0 + polar(a) * 5.)
            .collect();
        cord(m, &line, 7.2, leather * 1.2, FABRIC);
    }
    let p = point(4, 0.).0 + vec3(0., 9., 4.);
    buckle(m, p, Quat::IDENTITY, 32., 29., 5.);
    for i in 0..4 {
        let p = point(4, -0.25 - i as f32 * 0.114).0 + Vec3::Y * 9.;
        bead(m, p, vec3(3., 3., 3.), 0x331e19);
    }
    if farmer {
        // Waxed cord ties the loose end of the field belt at the back.
        let p = point(5, PI - 0.31).0;
        bead(m, p, vec3(19., 18., 17.), 0x885d36);
        for side in [-1., 1.] {
            let q = p + vec3(side * 29., -85. + side * 14., -46.);
            welt(
                m,
                &[
                    p,
                    p + vec3(side * 9., -42., -31.),
                    q,
                    q + vec3(side * 7., -32., -4.),
                ],
                5.,
                0x986439,
            );
        }
    } else {
        pouch(m);
    }
    bind(m, first, Bone::Pelvis);
}

fn pouch(m: &mut Mesh) {
    let center = vec3(163., 839., 122.);
    let rot =
        Quat::from_rotation_y(0.81) * Quat::from_rotation_z(0.106) * Quat::from_rotation_x(-0.107);
    let point = |x, y, z| center + rot * vec3(x, y, z);
    // The two gussets widen from the belt towards the base of the bag.
    let rows = [
        [-73., 0., 0., 0.61],
        [-72., 62., 18., 0.73],
        [-67., 78., 30., 0.85],
        [-57., 84., 36., 0.95],
        [-36., 85., 38., 1.],
        [-2., 84., 36., 0.93],
        [28., 83., 34., 0.89],
        [54., 79., 30., 0.83],
        [64., 75., 24., 0.71],
        [66., 0., 0., 0.58],
    ];
    sheet(m, FABRIC, 24, rows.len(), true, |i, u| {
        let [y, w, d, t] = rows[i];
        let sq = |v: f32| v.signum() * v.abs().powf(0.52);
        let p = point(w * sq((u * TAU).sin()), y, d * sq((u * TAU).cos()));
        (p, rgb(0x8e512f) * t)
    });
    for s in [-1., 1.] {
        let seam = [
            point(s * 46., -69., 25.),
            point(s * 67., -62., 29.),
            point(s * 73., -51., 31.),
            point(s * 75., -28., 33.),
            point(s * 74., 29., 27.),
            point(s * 70., 59., 17.),
        ];
        welt(m, &seam, 2.6, 0x512c1e);
        welt(
            m,
            &[
                point(s * 47., 46., -14.),
                point(s * 47., 95., -22.),
                point(s * 47., 108., -40.),
                point(s * 47., 84., -51.),
            ],
            10.,
            0x754026,
        );
    }
    let flap = [
        [-4., 72., 41., 0.71],
        [-1., 76., 45., 0.92],
        [6., 81., 46., 1.06],
        [36., 83., 42., 1.],
        [54., 83., 35., 1.],
        [65., 82., 23., 1.12],
        [71., 80., 6., 1.02],
        [68., 76., -16., 0.86],
        [51., 74., -27., 0.69],
    ];
    let front = |i: usize, u: f32| {
        let [y, w, d, t] = flap[i];
        let q = u * 2. - 1.;
        let p = point(
            q * w,
            y + q * q * smooth(40., 0., y) * 14.,
            d - q.powi(4) * 8.,
        );
        (p, rgb(0xa96435) * t)
    };
    sheet(m, FABRIC, 16, flap.len(), false, front);
    let piping: Vec<_> = (0..=16).map(|i| front(1, i as f32 / 16.).0).collect();
    welt(m, &piping, 2.4, 0xe2a35d);
    let strap = [
        point(0., 25., 43.),
        point(0., 6., 47.),
        point(0., -17., 47.),
        point(0., -35., 40.),
    ];
    welt(m, &strap, 9., 0x6c3a25);
    buckle(m, point(0., -5., 52.), rot, 13., 12., 3.);
    stud(
        m,
        point(0., -29., 48.),
        vec3(4., 4., 3.),
        rot,
        rgb(0xe0af60),
        Mat::Metal,
    );
}
