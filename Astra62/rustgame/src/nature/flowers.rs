use super::*;

fn ray_flower(
    g: &mut Geometry,
    p: Vec3,
    size: f32,
    roll: f32,
    gold: bool,
    sway: f32,
    rng: &mut Rng,
) {
    let axis = vec3(0.42 * roll.cos(), 0.94, 0.30 + 0.33 * roll.sin()).normalize();
    let side = axis.cross(Vec3::Z).normalize();
    let up = side.cross(axis);
    let radius = size * rng.range(0.91, 1.08);
    let petals = if gold { 5 } else { 7 };
    let start = rng.range(-PI, PI);
    for j in 0..petals {
        let a = start + TAU * j as f32 / petals as f32 + rng.range(-0.07, 0.07);
        let dir = side * a.cos() + up * a.sin();
        let cross = side * -a.sin() + up * a.cos();
        let w = radius * (if gold { 0.30 } else { 0.235 });
        let l = radius * rng.range(0.89, 1.08);
        let mid = p + dir * l * 0.67 + axis * l * 0.065;
        let end = p + dir * l - axis * l * 0.06;
        let inner = if gold { rgb(0xf4b84e) } else { rgb(0xebdfa2) };
        let outer = if gold { rgb(0xffda66) } else { rgb(0xfffae3) };
        let v = |q, c| vert(q, c, sway);
        let base = v(p + dir * l * 0.15, inner);
        let a = v(mid - cross * w, outer);
        let b = v(mid + cross * w * 0.96, tint(outer, 0.95));
        let crease = v(mid + axis * l * 0.037, mix(inner, outer, 0.79));
        let point_a = v(end - dir * l * 0.061 - cross * w * 0.74, outer);
        let point_b = v(end - dir * l * 0.044 + cross * w * 0.62, outer);
        let apex = v(end + dir * l * 0.008, outer);
        for (from, to) in [
            (base, a),
            (a, point_a),
            (point_a, apex),
            (apex, point_b),
            (point_b, b),
            (b, base),
        ] {
            g.tri([crease, from, to]);
        }
    }
    let center = vert(p + axis * radius * 0.16, rgb(0xffda63), sway);
    let rim = |i: usize| {
        let a = i as f32 * TAU / 8.;
        vert(
            p + (side * a.cos() + up * a.sin()) * radius * 0.30 + axis * radius * 0.04,
            mix(rgb(0xc59235), rgb(0xf4c44f), 0.5 + 0.49 * a.cos()),
            sway,
        )
    };
    for j in 0..8 {
        g.tri([center, rim(j), rim(j + 1)]);
    }
}

fn daisy(g: &mut Geometry, ground: Vec3, h: f32, gold: bool, rng: &mut Rng) {
    let a = rng.range(-PI, PI);
    let dir = horizontal(a);
    let middle = ground + (Vec3::Y * 0.49 + dir * 0.10) * h;
    let head = ground + (Vec3::Y + dir * rng.range(0.12, 0.48)) * h;
    let sway = h * 0.33;
    let green = rgb(0x7d9650);
    stem(
        g,
        ground,
        middle,
        vec2(0.011, 0.008),
        green,
        vec2(0., sway * 0.38),
    );
    stem(
        g,
        middle,
        head,
        vec2(0.008, 0.0055),
        green,
        vec2(sway * 0.38, sway),
    );
    for j in 0..3 {
        let d = horizontal(a + 1.1 + j as f32 * 2.32);
        let p = ground.lerp(middle, 0.29 + 0.32 * j as f32);
        leaf(
            g,
            p,
            p + (d + Vec3::Y * 0.17) * h * 0.42,
            LeafShape {
                arch: h * 0.056,
                half_width: h * 0.055,
                roll: rng.range(-0.38, 0.38),
            },
            rgb(0x82a24f),
            vec2(0.012, 0.063),
        );
    }
    ray_flower(g, head, h * rng.range(0.195, 0.274), a, gold, sway, rng);
    if rng.unit() < 0.33 {
        let fork = middle + (horizontal(a + 1.88) * 0.38 + Vec3::Y * 0.32) * h;
        stem(
            g,
            middle,
            fork,
            vec2(0.006, 0.004),
            green,
            vec2(sway * 0.38, sway * 0.77),
        );
        ray_flower(g, fork, h * 0.172, a + 1.4, gold, sway * 0.77, rng);
    }
}

fn pea_blossom(g: &mut Geometry, p: Vec3, a: f32, l: f32, c: Color, sway: f32) {
    let dir = horizontal(a);
    let half = horizontal(a + PI * 0.5);
    let v = |q, color| vert(q, color, sway);
    let base = v(p, tint(c, 0.80));
    let front = v(p + (dir * 1.02 + Vec3::Y * 0.22) * l, tint(c, 0.98));
    let crown = v(p + (dir * 0.69 + Vec3::Y * 0.93) * l, tint(c, 1.13));
    let hood = v(p + (dir * 0.11 + Vec3::Y * 0.74) * l, tint(c, 1.045));
    for side in [-1., 1.] {
        let cheek = v(
            p + (dir * 0.66 + half * side * 0.43 + Vec3::Y * 0.37) * l,
            c,
        );
        let lip = v(
            p + (dir * 0.78 + half * side * 0.29 + Vec3::Y * 0.76) * l,
            tint(c, 1.08),
        );
        g.tri([base, front, cheek]);
        g.tri([front, lip, cheek]);
        g.tri([front, crown, lip]);
        g.tri([cheek, lip, hood]);
        g.tri([lip, crown, hood]);
        g.tri([base, cheek, hood]);
    }
}

// Alternating open bells are widest low on the raceme. The last tight whorl
// and a small closed bud form its point in silhouette.
fn lupine(g: &mut Geometry, ground: Vec3, h: f32, rng: &mut Rng) {
    let a = rng.range(-PI, PI);
    let dir = (horizontal(a) + Vec3::X * 0.69).normalize_or_zero();
    let elbow = ground + (Vec3::Y * 0.53 + dir * 0.085) * h;
    let tip = ground + (Vec3::Y + dir * rng.range(0.18, 0.34)) * h;
    let green = rgb(0x789256);
    let sway = h * 0.29;
    stem(
        g,
        ground,
        elbow,
        vec2(0.012, 0.009),
        green,
        vec2(0., sway * 0.43),
    );
    stem(
        g,
        elbow,
        tip,
        vec2(0.009, 0.004),
        green,
        vec2(sway * 0.43, sway),
    );
    for j in 0..3 {
        let p = ground.lerp(elbow, 0.26 + 0.26 * j as f32);
        let d = horizontal(a + j as f32 * 2.4);
        let petiole = p + (d + Vec3::Y * 0.36) * h * 0.168;
        stem(g, p, petiole, vec2(0.005, 0.004), green, vec2(0.014, 0.047));
        for k in -2..=2 {
            let axis = horizontal(a + 2.4 * j as f32 + 0.45 * k as f32);
            let l = h * 0.22 * (1. - 0.12 * (k as f32).abs());
            leaf(
                g,
                petiole,
                petiole + (axis - Vec3::Y * 0.17) * l,
                LeafShape {
                    arch: l * 0.21,
                    half_width: l * 0.123,
                    roll: rng.range(-0.45, 0.45),
                },
                mix(rgb(0x56845b), rgb(0x94aa66), rng.unit()),
                vec2(0.044, 0.088),
            );
        }
    }
    let shade = mix(rgb(0x8763a6), rgb(0xa17bb4), rng.unit());
    for j in 0..8 {
        let t = j as f32 / 7.;
        let p = elbow.lerp(tip, 0.12 + t * 0.83);
        let angle = a + j as f32 * 2.06;
        let l = h * (0.114 - 0.071 * t);
        let c = mix(shade, rgb(0xd5a8d1), 0.13 + 0.66 * t);
        let flutter = (0.5 + 0.5 * t) * sway;
        let whorl = if j < 5 { 3 } else { 2 };
        for k in 0..whorl {
            let shift = k as f32 / whorl as f32;
            let q = p + Vec3::Y * shift * h * 0.020;
            pea_blossom(
                g,
                q,
                angle + shift * TAU,
                l * rng.range(0.88, 1.10),
                c,
                flutter,
            );
        }
    }
    pea_blossom(g, tip, a, 0.036 * h, rgb(0xc9a5c7), sway);
}

#[derive(Clone, Copy)]
enum Bloom {
    Daisy,
    Lupine,
    Buttercup,
}

fn patch(
    g: &mut Geometry,
    center: Vec2,
    species: Bloom,
    count: usize,
    spread: Vec2,
    scale: f32,
    rng: &mut Rng,
) {
    let angle = rng.range(-PI, PI);
    for i in 0..count {
        let t = rng.range(-PI, PI);
        let r = rng.unit().sqrt();
        let local = vec2(t.cos(), t.sin()) * spread * r;
        let p = center
            + vec2(
                local.x * angle.cos() - local.y * angle.sin(),
                local.x * angle.sin() + local.y * angle.cos(),
            );
        if !open_ground(p, 0.08)
            || height(p.x, p.y) < 0.19
            || (p.y > creek(p.x) && grass_cover(p.x, p.y) < 0.26)
        {
            continue;
        }
        let root = soil(p) - Vec3::Y * 0.025;
        let h = scale * rng.range(0.76, 1.18);
        if i % 3 == 0 {
            meadow::tussock(g, p, h * 0.58, true, rng);
        }
        match species {
            Bloom::Daisy => daisy(g, root, h, false, rng),
            Bloom::Buttercup => daisy(g, root, h, true, rng),
            Bloom::Lupine => lupine(g, root, h, rng),
        }
    }
}

pub(super) fn build(g: &mut Geometry, rng: &mut Rng) {
    use Bloom::*;
    for (x, near, setback, species, count, width, depth, h) in [
        (-3.12, true, 0.15, Lupine, 7, 0.40, 0.22, 0.59),
        (-3.56, true, 0.22, Daisy, 8, 0.48, 0.28, 0.33),
        (0.40, true, 0.16, Daisy, 10, 0.48, 0.29, 0.35),
        (1.73, true, 0.28, Lupine, 8, 0.54, 0.29, 0.64),
        (2.26, true, 0.35, Daisy, 8, 0.55, 0.36, 0.39),
        (4.29, true, 0.12, Buttercup, 6, 0.47, 0.25, 0.32),
        (6.76, true, 0.33, Daisy, 8, 0.53, 0.37, 0.38),
        (-2.23, false, 0.19, Buttercup, 8, 0.50, 0.30, 0.28),
        (1.84, false, 0.20, Daisy, 10, 0.49, 0.28, 0.33),
        (4.83, false, 0.13, Daisy, 8, 0.40, 0.28, 0.35),
    ] {
        if let Some(edge) = grass_margin(x, near, 0.57) {
            let center = edge + Vec2::Y * setback * if near { 1. } else { -1. };
            patch(g, center, species, count, vec2(width, depth), h, rng);
        }
    }
    for (center, species, count, x, z, h) in [
        (SHED + vec2(-1.58, 1.09), Daisy, 11, 0.60, 0.34, 0.32),
        (by_house(vec2(0.83, 1.94)), Daisy, 11, 0.56, 0.30, 0.35),
        (by_house(vec2(-2.19, 0.96)), Lupine, 5, 0.27, 0.21, 0.53),
        (vec2(-7.68, 2.76), Buttercup, 6, 0.43, 0.30, 0.31),
        (vec2(-7.34, -4.48), Daisy, 7, 0.44, 0.34, 0.28),
        (vec2(-0.54, 7.23), Lupine, 6, 0.34, 0.24, 0.61),
        (vec2(-0.12, 7.53), Daisy, 9, 0.49, 0.28, 0.39),
        (vec2(-2.39, 4.36), Daisy, 6, 0.35, 0.22, 0.28),
    ] {
        patch(g, center, species, count, vec2(x, z), h, rng);
    }
    // Flowering stems occupy the sheltered side of each small turf island.
    // Widely spaced crowns leave clear sand between these groups.
    let mut bar = Rng::new(28_913);
    for (p, h) in [
        (BAR_DAISY + vec2(0.186, 0.094), 0.36),
        (BAR_DAISY + vec2(0.13, 0.061), 0.28),
        (BAR_DAISY + vec2(-0.043, -0.063), 0.41),
        (BAR_IRIS + vec2(0.25, -0.074), 0.43),
        (BAR_IRIS + vec2(0.106, -0.048), 0.33),
        (BAR_GRASS + vec2(-0.074, 0.012), 0.23),
    ] {
        if rooted_bar(p) {
            daisy(g, soil(p) - Vec3::Y * 0.021, h, false, &mut bar);
        }
    }
    for (offset, h) in [
        (vec2(-0.035, -0.037), 0.66),
        (vec2(0.14, 0.069), 0.53),
        (vec2(-0.16, 0.065), 0.44),
    ] {
        let p = BAR_SEDGE + offset;
        if rooted_bar(p) {
            lupine(g, soil(p) - Vec3::Y * 0.023, h, &mut bar);
        }
    }
}
