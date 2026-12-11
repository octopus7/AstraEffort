//! Millimetres in the carving patterns, metres in the rig. The local origin of
//! each load is the contact point, so swinging it never slides it along a hand.
use super::*;

mod basket;
mod crate_box;
mod pail;

pub(super) fn build(m: &mut Mesh, role: Role) {
    for (side, bone) in [(1., Bone::HandL), (-1., Bone::HandR)] {
        let first = m.vertices.len();
        hand(m, role, side);
        bind(m, first, bone);
    }
    let first = m.vertices.len();
    match role {
        Role::Herbalist => basket::build(m),
        Role::Carrier => pail::build(m),
        Role::Farmer => crate_box::build(m),
    }
    bind(m, first, Bone::Load);
}

fn mm(x: f32, y: f32, z: f32) -> Vec3 {
    vec3(x, y, z) * 0.001
}

// A bent shaft with elliptical sections. Transport the first radius along the
// spine so that the frame remains continuous even on the return side of a curl.
#[derive(Clone, Copy)]
struct Section {
    p: Vec3,
    a: f32,
    b: f32,
    c: Vec3,
}

fn section(p: Vec3, a: f32, b: f32, c: Vec3) -> Section {
    Section {
        p,
        a: a * 0.001,
        b: b * 0.001,
        c,
    }
}

fn sweep(m: &mut Mesh, path: &[Section], axis: Vec3, sides: usize, mat: Mat) {
    loft(m, path, axis, sides, mat, true);
}

fn loft(
    m: &mut Mesh,
    path: &[Section],
    mut axis: Vec3,
    sides: usize,
    mat: Mat,
    cap_root: bool,
) -> Vec<Vec<V>> {
    let mut length = 0.;
    let mut rings = Vec::with_capacity(path.len());
    let end = path.len() - 1;
    for (i, &k) in path.iter().enumerate() {
        let back = k.p - path[i.saturating_sub(1)].p;
        let forward = path[(i + 1).min(end)].p - k.p;
        let tangent = (back.normalize_or_zero() + forward.normalize_or_zero()).normalize();
        let up = tangent.cross(axis).normalize();
        axis = up.cross(tangent);
        length += back.length();
        rings.push((axis * k.a, up * k.b, tangent, length));
    }
    let sample = |i: usize, j: usize| {
        let turn = j as f32 / sides as f32;
        let (s, c) = (TAU * ((j % sides) as f32 / sides as f32)).sin_cos();
        let at = |k: usize| path[k].p + rings[k].0 * c + rings[k].1 * s;
        let p = at(i);
        let dv = (p - at(i.saturating_sub(1))).normalize_or_zero()
            + (at((i + 1).min(end)) - p).normalize_or_zero();
        let du = rings[i].1 * c - rings[i].0 * s;
        let n = du.cross(dv).normalize_or_zero();
        let color = path[i].c;
        V::new(p, n, vec2(turn * TAU * path[i].a, rings[i].3), color, mat)
    };
    let rows: Vec<Vec<_>> = (0..=end)
        .map(|i| (0..=sides).map(|j| sample(i, j)).collect())
        .collect();
    for i in 0..end {
        for j in 0..sides {
            m.panel([
                rows[i][j],
                rows[i][j + 1],
                rows[i + 1][j + 1],
                rows[i + 1][j],
            ]);
        }
    }
    for (i, sign) in [(0, -1.), (end, 1.)] {
        if !cap_root && i == 0 {
            continue;
        }
        let normal = rings[i].2 * sign;
        let cap = |p| V::new(p, normal, Vec2::ZERO, path[i].c, mat);
        for j in 0..sides {
            let a = sample(i, j).p;
            let b = sample(i, j + 1).p;
            let (a, b) = if i == 0 { (b, a) } else { (a, b) };
            m.tri(cap(path[i].p), cap(a), cap(b));
        }
    }
    rows
}

// The raised central vein and folded edges catch light on both silhouettes.
fn leaf(m: &mut Mesh, base: Vec3, tip: Vec3, side: Vec3, lift: Vec3, color: Vec3) {
    let mid = base.lerp(tip, 0.49) + lift;
    let n = side.cross(tip - base).normalize();
    let v = |p: Vec3, u: f32, t: f32| {
        let normal =
            (n + (u - 0.5) * 0.65 * side.normalize() + (t - 0.5) * 0.48 * (tip - base).normalize())
                .normalize();
        let paint = color * (0.73 + 0.36 * t) + vec3(0.047, 0.031, 0.004) * t;
        V::new(p, normal, vec2(u, t), paint, Mat::Leaf)
    };
    let edge = |offset: f32| mid + side * offset - n * (side.length() * 0.22);
    let a = v(base, 0.5, 0.);
    let b = v(mid, 0.5, 0.49);
    let c = v(tip, 0.5, 1.);
    let l = v(edge(-1.), 0., 0.49);
    let r = v(edge(1.), 1., 0.49);
    m.tri(a, b, l);
    m.tri(a, r, b);
    m.tri(l, b, c);
    m.tri(b, r, c);
}

fn hand(m: &mut Mesh, role: Role, side: f32) {
    let fine = role == Role::Herbalist;
    let closed = role == Role::Farmer || (role == Role::Carrier && side > 0.);
    let scale = if fine { 0.89 } else { 1. };
    let wrist = mm(194. * side, 738., 0.);
    // Local +x is the back of the hand, +z runs from pinky to index.
    let here = |x, y, z| wrist + mm(x * side * scale, y, z * scale);
    let skin = skin(role);
    let blush = skin * vec3(1.01, 0.90, 0.89);

    let section_at = |x, y, z, a, b, color| section(here(x, y, z), a * scale, b * scale, color);
    let mut roots = Vec::new();
    // Stagger the metacarpals, joint creases, and pads. In a carrying grip
    // the fingertips come back up the inboard side of a 30 mm dowel.
    let fingers: [(f32, f32, f32, f32, f32); 4] = [
        (34., 11.7, 0., 0.96, 0.76),
        (11., 12.1, 2., 1., 0.93),
        (-12., 11.2, 0., 0.94, 1.04),
        (-33., 10., -6., 0.79, 1.18),
    ];
    for (i, (z, r, offset, len, curl)) in fingers.into_iter().enumerate() {
        let joint =
            |x, y, dz, radius, c| section_at(x, y, z + dz, r * radius, r * radius * 1.03, c);
        let f = i as f32;
        let path = if closed {
            let y = -82.;
            let short = 1. - len;
            [
                joint(27., -76. - offset * 0.76, 0., 0.961, blush),
                joint(27., y - 5., 0., 0.948, skin),
                joint(22., y - 15., 0.5, 0.97, blush),
                joint(15., y - 22., 0.9, 0.97, blush),
                joint(4., y - 26., 1.2, 0.92, skin),
                joint(-7., y - 25., 1.6, 0.86, blush),
                joint(-17., y - 19. - short * 10., 2., 0.89, blush),
                joint(-23. + short * 12., y - 10. - short * 28., 2., 0.87, skin),
                joint(-24. + short * 9., y - 1. - short * 45., 2., 0.79, blush),
                joint(-23. + short * 8., y + 4. - short * 48., 2., 0.56, blush),
                joint(-22. + short * 6., y + 6. - short * 48., 2., 0.12, blush),
            ]
        } else {
            let flex = curl
                * if fine && side > 0. {
                    1.4
                } else if fine {
                    0.86
                } else {
                    1.03
                };
            let splay = [5.5, 0.5, -1., -5.][i];
            let dl = len * scale;
            let base = -76. - offset;
            let p = |x: f32, dy: f32, a: f32, width, c| {
                let x = (5. - (1.55 - f).abs() * 1.5) + x * flex * len;
                joint(x, base - dy * dl, splay * a, width, c)
            };
            [
                p(0., 0., 0., 0.961, blush),
                p(0., 12., 0.31, 0.96, skin),
                p(-4., 26., 0.57, 0.94, skin),
                p(-6., 32., 0.66, 0.98, blush),
                p(-10., 39., 0.8, 0.93, skin),
                p(-18., 50., 0.91, 0.86, skin),
                p(-23., 55., 0.96, 0.88, blush),
                p(-29., 59., 1., 0.82, skin),
                p(-36., 62., 1., 0.78, blush),
                p(-41., 63., 1., 0.55, blush),
                p(-43., 63., 1., 0.09, blush),
            ]
        };
        let rows = loft(m, &path, Vec3::Z, 12, Mat::Skin, false);
        nail(m, &rows, &path, Vec3::Z * side, skin);
        roots.push(rows[0].clone());
    }

    metacarpals(m, &roots, skin, scale, wrist, side, closed);
    let thumb = if closed {
        [
            (0., -26., 20., 19.),
            (-5., -35., 31., 18.),
            (-13., -44., 40., 16.),
            (-21., -54., 46., 14.),
            (-26., -63., 47., 13.),
            (-30., -73., 44., 13.),
            (-32., -81., 37., 12.),
            (-33., -86., 31., 11.),
            (-33., -89., 26., 8.),
            (-33., -90., 24., 3.),
        ]
    } else {
        [
            (-6., -24., 19., 18.),
            (-11., -32., 29., 18.),
            (-16., -41., 38., 16.),
            (-21., -51., 45., 14.),
            (-25., -59., 50., 13.),
            (-29., -68., 53., 12.),
            (-31., -77., 53., 11.),
            (-32., -84., 52., 10.),
            (-32., -88., 50., 7.),
            (-32., -90., 49., 3.),
        ]
    };
    let thumb = thumb
        .map(|(x, y, z, r)| section_at(x, y, z, r, r * 1.03, skin.lerp(blush, (-y - 28.) / 63.)));
    let rows = loft(m, &thumb, Vec3::X, 12, Mat::Skin, true);
    let nail_axis = if closed { Vec3::Y } else { Vec3::Z - Vec3::X };
    nail(m, &rows, &thumb, nail_axis * side, skin);
}

// Close the four open digit rings with one continuous skin, drawing
// progressively shallower valleys between the knuckles toward the wrist.
fn metacarpals(
    m: &mut Mesh,
    roots: &[Vec<V>],
    skin: Vec3,
    scale: f32,
    wrist: Vec3,
    side: f32,
    closed: bool,
) {
    let mut seam = Vec::new();
    for row in roots {
        seam.extend_from_slice(&row[..=6]);
    }
    for row in roots.iter().rev() {
        seam.extend_from_slice(&row[6..]);
    }
    // First and last digit each contribute the same endpoint twice.
    seam.pop();
    seam.remove(seam.len() / 2);
    let count = seam.len();
    let lift = if closed { 26. } else { 3. };
    let profiles = [
        // A round carpal dome keeps the socket closed at large wrist angles.
        // The sleeve's forearm ends on a 34 mm ring on all three villagers.
        (35.5, 1.8 / scale, 1.8 / scale, 0., 0.),
        (34., 10.1 / scale, 10.1 / scale, 0., 0.),
        (29., 20.4 / scale, 20.4 / scale, 0., 0.),
        (21., 28.8 / scale, 28.8 / scale, 0., 0.),
        (11., 33.8 / scale, 33.8 / scale, 0., 0.),
        (0., 35.5 / scale, 35.5 / scale, 0., 0.),
        (-15., 39., 28., 0.03, 0.1),
        (-33., 44., 27., 0.20, 0.25),
        (-44., 46., 23., 0.50, 0.4),
        (-55., 46., 19., 0.78, 0.61),
        (-64., 46., 16., 0.94, 0.79),
        (-71., 45., 14., 1., 1.),
    ];
    let mut rings = Vec::new();
    for (h, width, thick, bend, amount) in profiles {
        let mut row = Vec::new();
        for (j, v) in seam.iter().enumerate() {
            let s = if j <= count / 2 { 1. } else { -1. };
            let a = TAU * j as f32 / count as f32;
            let z = ((v.p.z - wrist.z) / (0.001 * 45. * scale)).clamp(-1., 1.);
            let w = (1. - amount) * a.cos() + amount * z;
            let x =
                lift * bend * side - thick * s * (1. - w * w).max(0.).powf(0.50 - 0.12 * amount);
            let q = wrist + mm(x * scale, h, width * w * scale);
            row.push(q.lerp(v.p, amount.powi(7) * 0.59));
        }
        rings.push(row);
    }
    rings.push(seam.iter().map(|v| v.p).collect());
    let end = rings.len() - 1;
    let at = |i: usize, j: usize| {
        let j = j % count;
        let p = rings[i][j];
        let lat = rings[i][(j + 1) % count] - rings[i][(j + count - 1) % count];
        let vert = rings[(i + 1).min(end)][j] - rings[i.saturating_sub(1)][j];
        let n = lat.cross(vert).normalize_or_zero();
        let n = if i == end {
            n.lerp(seam[j].n, 0.81).normalize_or_zero()
        } else {
            n
        };
        let base = skin * vec3(0.933, 0.91, 0.89);
        let paint = base
            .lerp(skin, smooth(5., 8., i as f32))
            .lerp(seam[j].color, smooth(end as f32 - 3., end as f32, i as f32));
        V::new(p, n, vec2(j as f32 * 0.0037, p.y), paint, Mat::Skin)
    };
    for j in 0..count {
        for i in 0..end {
            m.panel([at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]);
        }
        let a = at(0, j);
        let b = at(0, j + 1);
        let center = V::new(
            wrist + mm(0., 35.55, 0.),
            Vec3::Y,
            Vec2::ZERO,
            skin,
            Mat::Skin,
        );
        m.tri(center, b, a);
    }
}

// Trace the nail along the actual pad triangles. Its small offset follows
// the curl right to the tip, including on the opposing thumb.
fn nail(m: &mut Mesh, rows: &[Vec<V>], path: &[Section], across: Vec3, color: Vec3) {
    let end = rows.len() - 1;
    let last = path[end].p - path[end - 3].p;
    let normal = across.cross(last).normalize();
    let bed = color.lerp(rgb(0xffd5b9), 0.31);
    let sides = rows[end].len() - 1;
    let on_pad = |i: usize, x: f32| {
        let row = &rows[i];
        let u = (row[0].p - path[i].p).normalize();
        let v = (row[sides / 4].p - path[i].p).normalize();
        let angle = normal.dot(v).atan2(normal.dot(u)) + x;
        let k = angle.rem_euclid(TAU) * sides as f32 / TAU;
        let a = row[k as usize % sides];
        let b = row[(k as usize + 1) % sides];
        let n = a.n.lerp(b.n, k.fract()).normalize();
        let p = a.p.lerp(b.p, k.fract()) + n * 0.00044;
        V::new(p, n, vec2(x, i as f32 * 0.005), bed, Mat::Skin)
    };
    let sample = |i: usize, j: usize| {
        let (shift, w) = [
            (0., 0.19),
            (0.34, 0.57),
            (1., 0.66),
            (1.89, 0.68),
            (2., 0.44),
        ][i];
        let shift: f32 = shift;
        let x = w * (j as f32 * 0.4 - 1.);
        let index = end - 3 + shift as usize;
        let a = on_pad(index, x);
        let b = on_pad(index + 1, x);
        let n = a.n.lerp(b.n, shift.fract()).normalize();
        V::new(a.p.lerp(b.p, shift.fract()), n, a.uv, bed, Mat::Skin)
    };
    for i in 0..4 {
        for j in 0..5 {
            m.panel([
                sample(i, j),
                sample(i, j + 1),
                sample(i + 1, j + 1),
                sample(i + 1, j),
            ]);
        }
    }
}
