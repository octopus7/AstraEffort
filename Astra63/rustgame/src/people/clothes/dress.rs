use super::*;

// Angular placement keeps each stripe, pleat and apron gather sewn into
// the same spot on the turning skirt, including along the bias at the hip.
fn drape(y: f32, a: f32) -> (Vec3, f32) {
    let fall = ((940. - y) / 602.).clamp(0., 1.);
    let full = smooth(926., 732., y);
    let flare = fall.powf(1.38);
    let waist = smooth(918., 967., y);
    let x = 154. + 44. * full + 126. * flare - 15. * waist;
    let z = 118. + 35. * full + 147. * flare - 10. * waist;
    let phase = a + 0.08 * (fall - 0.3) + 0.018 * (3. * a + 1.4).sin();
    let main = (8. * phase + 0.62 * (3. * phase).sin()).cos();
    let small = (13. * phase + 1.57).sin();
    let fine = (19. * phase + 1.2).cos();
    let gather = (main + 0.53 * small + 0.24 * fine) * 0.74;
    let hollow = (1. - gather).max(0.).powf(2.);
    let depth = 2. + 6. * full + 24. * fall;
    let ripple = (gather - 0.13 * hollow) * depth;
    let edge = fall
        * (10. * (3. * a + 0.3).sin() + 8. * (5. * a - 0.9).cos() + 6. * gather - 5. * a.cos());
    let p = radial(a, x + ripple, y + edge, z + ripple) + vec3(-9. * fall, 0., -7. * full);
    let value = 0.965 + 0.098 * gather - 0.032 * hollow - 0.15 * smooth(858., 959., y)
        + 0.035 * (3. * a).sin();
    (p, value)
}

pub(super) fn skirt(m: &mut Mesh) {
    let start = m.vertices.len();
    let teal = 0x326367;
    let lining = 0x1b373d;
    let gilt = 0xe7b46b;
    // The lower edge folds back on itself. Each contrasting weft row
    // changes pigment at a single shared height to avoid blurry trim.
    let rows = [
        (356., -10., lining),
        (336., -9., lining),
        (332., -6., lining),
        (332., -3., teal),
        (335., 0., teal),
        (341., 1., teal),
        (376., 0., teal),
        (378., 1., gilt),
        (389., 1., gilt),
        (391., 0., teal),
        (401., 0., teal),
        (402., 1., gilt),
        (407., 1., gilt),
        (409., 0., teal),
        (445., 0., teal),
        (515., 0., teal),
        (581., 0., teal),
        (656., 0., teal),
        (726., 0., teal),
        (792., 0., teal),
        (851., 0., teal),
        (890., 0., teal),
        (922., 0., teal),
        (958., 0., teal),
        (973., -12., teal),
    ];
    sheet(m, FABRIC, 88, rows.len(), true, |i, u| {
        let a = u * TAU;
        let (y, off, c) = rows[i];
        let (p, tone) = drape(y, a);
        let under_apron = smooth(0.9, 0.4, a.cos().acos()) * smooth(530., 701., y);
        let col = rgb(c) * (tone - 0.12 * under_apron);
        (p + polar(a) * off, col)
    });
    // Eight flaring godets, with a narrow line of stitching on the back.
    for j in [2, 3, 4, 5, 6] {
        let a = j as f32 * TAU / 8. + 0.17;
        let piping: Vec<_> = (13..23).map(|i| drape(rows[i].0, a).0).collect();
        welt(m, &piping, 1.45, 0x2a5258);
    }
    apron(m);
    bind_pattern(m, start, hanging);
    let first = m.vertices.len();
    sash(m);
    bind_pattern(m, first, |p| {
        if p.y < 885. {
            hanging(p)
        } else {
            body_weight(p)
        }
    });
}

fn apron_point(y: f32, u: f32) -> (Vec3, f32) {
    let v = ((940. - y) / 375.).clamp(0., 1.);
    let q = u * 2. - 1.;
    let a = q * (1.08 - 0.31 * v) + 0.051 - 0.125 * v;
    let side = q.abs();
    let sag = (17. * side * side - 11. * (1. - q * q) + 9. * q) * smooth(950., 837., y);
    let (mut p, value) = drape(y + sag, a);
    // Diagonal folds converge at the hip knot. The inner fold sags
    // farther towards the free corner of the apron.
    let corner = smooth(0., 0.83, u) * smooth(620., 832., y);
    let line = 924. - 174. * (1. - u).sqrt() + 43. * (1. - u).powi(4);
    let tuck = ((y - line) * 0.058).cos() * corner;
    let stripe = (q * 10. - 2. * v).sin() + 0.51 * (q * 17. + 2. * v).cos();
    let billow = 12. * (1. - side.powi(3)) * (1. - v);
    // The apron bridges the hollows in the heavier wool underneath it.
    let free = smooth(938., 890., y);
    let lift = 15. + 5.8 * stripe + billow + 11. * tuck + 4. * (1. - value);
    p += polar(a) * (7. + free * lift);
    let light = 0.97 + 0.036 * stripe + 0.13 * tuck - 0.098 * corner + 0.21 * (value - 1.);
    (p, light)
}

fn apron(m: &mut Mesh) {
    let canvas = 0xe9cda2;
    let russet = 0xaf5337;
    let edge = 0xb48961;
    let rows = [
        (558., edge),
        (562., canvas),
        (569., canvas),
        (579., canvas),
        (581., russet),
        (585., russet),
        (586., canvas),
        (592., canvas),
        (593., russet),
        (602., russet),
        (603., canvas),
        (613., canvas),
        (614., russet),
        (618., russet),
        (619., canvas),
        (641., canvas),
        (685., canvas),
        (710., canvas),
        (734., canvas),
        (756., canvas),
        (783., canvas),
        (803., canvas),
        (822., canvas),
        (850., canvas),
        (870., canvas),
        (891., canvas),
        (906., canvas),
        (923., canvas),
        (938., canvas),
        (942., canvas),
    ];
    sheet(m, FABRIC, 32, rows.len(), false, |i, u| {
        let (p, value) = apron_point(rows[i].0, u);
        (p, rgb(rows[i].1) * value)
    });
    for i in 0..48 {
        let u = i as f32 / 48.;
        let p = apron_point(560., u).0;
        let len = 8. + 3. * (u * 85.).cos();
        welt(
            m,
            &[p, p + vec3(1.8 * (u * 37.).cos(), -len, 1.7)],
            2.,
            0xe5c79a,
        );
    }
    for u in [0., 1.] {
        let edge: Vec<_> = rows.iter().map(|&(y, _)| apron_point(y, u).0).collect();
        welt(m, &edge, 2.1, 0xb99068);
    }
    // A second pleat tucked into the apron string.
    let pleat: Vec<_> = (0..17)
        .map(|i| {
            let t = i as f32 / 16.;
            let y = 886. + 37. * t - 31. * (t * PI).sin();
            apron_point(y, 0.04 + 0.92 * t).0 + Vec3::Z * 2.
        })
        .collect();
    welt(m, &pleat, 3.4, 0xd0ad7e);
}

fn sash(m: &mut Mesh) {
    let linen = rgb(0xe3c394);
    let rows = [
        [900., -4., 0.64],
        [903., 2., 0.81],
        [908., 4., 1.],
        [921., 1., 0.9],
        [927., 6., 1.06],
        [934., 5., 1.],
        [950., 3., 0.88],
        [955., 4., 1.],
        [959., -3., 0.77],
    ];
    sheet(m, FABRIC, 52, rows.len(), true, |i, u| {
        let a = TAU * u;
        let [y, d, v] = rows[i];
        let shape = (a * 3. + i as f32 * 0.28).sin();
        let p = drape(y, a).0 + polar(a) * (d + 10.) + Vec3::Y * (9. * a.sin() + 2.6 * shape);
        (p, linen * (v + 0.042 * shape))
    });

    // Two tails cross at a compressed knot on the left hip. One wraps
    // behind the apron while the other folds over its outer edge.
    let tails = [
        [
            [211., 678., 116., 25., 5., 7.],
            [209., 683., 118., 26., 5., 7.],
            [208., 689., 120., 26., 5., 8.],
            [206., 695., 122., 26., 5., 8.],
            [203., 702., 124., 26., 5., 7.],
            [195., 730., 132., 24., 6., 9.],
            [170., 786., 144., 23., 2., 10.],
            [155., 844., 130., 22., -3., 9.],
            [145., 899., 108., 17., 0., 8.],
            [142., 930., 96., 10., 0., 5.],
        ],
        [
            [126., 785., 179., 23., -4., 5.],
            [126., 790., 179., 23., -4., 7.],
            [127., 795., 178., 24., -4., 7.],
            [128., 801., 177., 24., -4., 7.],
            [130., 807., 176., 24., -4., 8.],
            [133., 835., 166., 25., 0., 10.],
            [136., 861., 152., 23., 2., 12.],
            [136., 884., 135., 20., 3., 8.],
            [139., 904., 116., 17., 3., 8.],
            [141., 930., 103., 10., 1., 6.],
        ],
    ];
    for tail in tails {
        ribbon(m, &tail, 0xe9ca9a);
        for [x, y, z, w, tilt, depth] in &tail[..4] {
            let row: Vec<_> = (0..=8)
                .map(|k| {
                    let q = k as f32 / 4. - 1.;
                    vec3(
                        x + w * q,
                        y + tilt * q,
                        z + depth * (1. - q * q + 0.52 * (q * 5.).cos()) + 1.,
                    )
                })
                .collect();
            welt(m, &row, 1., 0xad5a38);
        }
    }
    bead(m, vec3(148., 931., 103.), vec3(34., 28., 30.), 0xcca476);
    bead(m, vec3(148., 936., 104.), vec3(23., 30., 31.), 0xebcca0);
    welt(
        m,
        &[
            vec3(130., 917., 114.),
            vec3(141., 929., 136.),
            vec3(154., 946., 130.),
            vec3(162., 954., 116.),
        ],
        2.7,
        0xba9268,
    );
}
