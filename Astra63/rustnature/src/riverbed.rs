//! Bank stones form runs and little gaps. Each exposed boulder sits within
//! a lower group, with a wet skirt in the water and lichen facing upwards.
use crate::{brook::WAKES, mesh::*, terrain::*};
use glam::*;
use std::f32::consts::TAU;
fn stone(m: &mut Mesh, p: Vec3, r: Vec3, random: &mut Rng) {
    let angle = random.range(0., TAU);
    let rot = Quat::from_rotation_y(angle) * Quat::from_rotation_x(random.range(-0.33, 0.33));
    let first = m.vertices.len();
    let color = match (random.unit() * 6.) as i32 {
        0 => rgb(0x9f9492),
        1 => rgb(0x9d8b7e),
        2 => rgb(0xb29d8b),
        3 => rgb(0x958c87),
        4 => rgb(0x8e8173),
        _ => rgb(0xd1ba97),
    } * random.range(0.91, 1.12);
    m.rock(p, r, rot, random.range(0., 32.), color, Mat::Stone);
    let upstream = p.x < -6.67 && p.z > -5.35 && p.z < -0.393;
    let moss = random.range(0.08, 0.59) * if upstream { 1.67 } else { 1. };
    for v in &mut m.vertices[first..] {
        let [x, y, z] = v.p;
        let q = vec2(x, z);
        let high = y - level(x, z);
        let dark = smooth(0.152, -0.033, high);
        v.data = [
            0.38,
            (moss * smooth(0.016, 0.24, high) * v.n[1].max(0.))
                * smooth(0.15, 0.73, noise(q * 3.935)),
            dark,
            0.,
        ];
    }
    // Small, irregular cushion moss grows on the highest exposed faces.
    if upstream && r.x > 0.246 && moss > 0.33 {
        let mut sc = Rng::new(p.x.to_bits() ^ p.z.to_bits().rotate_left(15));
        let mut spots = vec![];
        for _ in 0..17 {
            let v = &m.vertices[first + ((m.vertices.len() - first) as f32 * sc.unit()) as usize];
            let pt = Vec3::from(v.p);
            if v.n[1] < 0.63 || pt.y - level(pt.x, pt.z) < 0.029 {
                continue;
            }
            let s = sc.range(0.038, 0.191) * r.x;
            let green = rgb(0x536831).lerp(rgb(0x98a642), sc.unit());
            spots.push((pt, s, green, Vec3::from(v.n)));
        }
        for (pt, s, green, n) in spots {
            m.rock(
                pt - n * 0.009,
                vec3(s, s * 0.364, s * 0.781),
                Quat::from_rotation_arc(Vec3::Y, n.normalize()),
                sc.unit() * TAU,
                green,
                Mat::Moss,
            );
        }
    }
}
// Close the open ends of a cut through the channel. The top row shares
// positions and wave weights with the original water mesh.
pub(crate) fn cross_section(m: &mut Mesh, x: f32, normal: Vec3) {
    let mut row: Vec<_> = m
        .vertices
        .iter()
        .filter(|v| v.pigment[3] == Mat::Water as u8 && v.p[0] == x)
        .copied()
        .collect();
    row.sort_by(|a, b| a.p[2].total_cmp(&b.p[2]));
    row.dedup_by_key(|v| v.p[2].to_bits());
    let edge = |v: Packed, bottom: bool| {
        let p = Vec3::from(v.p);
        let depth = v.data[3].max(0.);
        let drop = if bottom { depth } else { 0. };
        let data = vec4(0., v.data[1], drop, depth - drop);
        V::new(
            p - Vec3::Y * drop,
            normal,
            vec2(p.z, drop),
            rgb(0x2ca598),
            Mat::CutWater,
        )
        .data(data)
    };
    for pair in row.windows(2) {
        let (a, b) = (pair[0], pair[1]);
        m.panel([edge(a, false), edge(b, false), edge(b, true), edge(a, true)]);
    }
}

/// Bounded sections of the original bed and water grid, plus isolated rocks.
pub fn samples() -> Vec<crate::catalog::Model> {
    use crate::catalog::Model;
    let mut list = Vec::new();
    let mut water = Mesh::default();
    crate::brook::build(&mut water);
    for (name, a, b) in [("Cascade", -10.52, -6.69), ("Shallows", 2.3, 5.9)] {
        let mut m = Mesh::default();
        for quad in water.vertices.as_chunks::<6>().0 {
            if (a..b).contains(&quad[0].p[0]) {
                m.vertices.extend_from_slice(quad);
            }
        }
        let (mut lo, mut hi) = (Vec2::splat(f32::MAX), Vec2::splat(f32::MIN));
        for v in m
            .vertices
            .iter()
            .filter(|v| v.pigment[3] == Mat::Water as u8)
        {
            let q = Vec3::from(v.p).xz();
            lo = lo.min(q);
            hi = hi.max(q);
        }
        let mut rng = Rng::new(48773);
        let bed = -0.68;
        cross_section(&mut m, lo.x, -Vec3::X);
        cross_section(&mut m, hi.x, Vec3::X);
        crate::terrain::sample(&mut m, lo - vec2(0., 0.59), hi + vec2(0., 0.59), bed);
        for (x, z, r) in WAKES {
            if !(lo.x + r..hi.x - r).contains(&x) {
                continue;
            }
            stone(
                &mut m,
                vec3(x, level(x, z) - r * 0.19, z),
                vec3(r * 1.05, r * 0.679, r * 0.845),
                &mut rng,
            );
        }
        for side in [-1., 1.] {
            let mut x = lo.x + 0.34;
            while x < hi.x - 0.26 {
                let size = rng.range(0.125, 0.325);
                let z = river(x) + side * (width(x, side > 0.) + rng.range(-0.08, 0.1));
                stone(
                    &mut m,
                    ground(vec2(x, z)),
                    vec3(1.14, 0.78, 1.) * size,
                    &mut rng,
                );
                x += size * rng.range(1.43, 2.30);
            }
        }
        let mut grass = Rng::new(6645);
        for _ in 0..60 {
            let x = grass.range(lo.x + 0.14, hi.x - 0.14);
            let z = river(x) - width(x, false) - grass.range(0.42, 0.98);
            if z > lo.y - 0.45 {
                let size = grass.range(0.09, 0.23);
                crate::meadow::tuft(&mut m, vec2(x, z), size, grass.unit() < 0.37, &mut grass);
            }
        }
        list.push(Model::new(name, m).ground(bed).view(0.76, 0.64));
    }
    let mut m = Mesh::default();
    let pond = &crate::street::pools()[1];
    crate::street::puddle(&mut m, pond);
    let span = vec2(1.21, 0.86);
    crate::terrain::sample(
        &mut m,
        pond.center - span,
        pond.center + span,
        pond.y - 0.40,
    );
    list.push(Model::new("Rain puddle", m).view(-0.58, 0.64));
    let mut m = Mesh::default();
    crate::terrain::sample(&mut m, vec2(5.5, 5.44), vec2(7.64, 7.51), -0.11);
    let mut grass = Rng::new(162);
    for _ in 0..130 {
        let q = vec2(grass.range(5.68, 7.46), grass.range(6.51, 7.33));
        if turf(q.x, q.y) > 0.35 {
            let h = grass.range(0.08, 0.22);
            crate::meadow::tuft(&mut m, q, h, grass.unit() < 0.24, &mut grass);
        }
    }
    list.push(Model::new("Grassy bank", m).view(-0.67, 0.52));

    for (name, seed, count) in [
        ("Mossy boulders", 3009, 3),
        ("River stone", 5022, 1),
        ("Shingle", 942, 38),
        ("Rock outcrop", 1345, 5),
    ] {
        let mut m = Mesh::default();
        let mut r = Rng::new(seed);
        let base = if count == 3 {
            vec3(-8.92, 1.17, -3.43)
        } else {
            vec3(3.4, 0.42, 0.1)
        };
        for i in 0..count {
            let a = if count == 3 && i == 2 {
                0.71
            } else {
                i as f32 * 2.40
            };
            let (s, d) = if count > 5 {
                (r.range(0.046, 0.14), 0.10 * (i as f32).sqrt())
            } else if i == 0 {
                (0.63, 0.)
            } else {
                (0.56 / (1. + i as f32 * 0.56), r.range(0.59, 0.87))
            };
            let p = base + vec3(a.cos() * d, 0.38 * s, a.sin() * d);
            let h = if count > 5 { 0.42 } else { 0.74 };
            stone(&mut m, p, vec3(1.1, h, 0.91) * s, &mut r);
        }
        list.push(Model::new(name, m).ground(base.y).view(-0.04, 0.40));
    }
    list
}
