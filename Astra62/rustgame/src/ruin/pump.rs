use super::*;
use std::f32::consts::TAU;

fn iron_bar(g: &mut Geometry, a: Vec3, b: Vec3, top_radius: f32, bottom_radius: f32, tone: Color) {
    let axis = (b - a).normalize();
    let side = axis
        .cross(if axis.y.abs() < 0.85 {
            Vec3::Y
        } else {
            Vec3::Z
        })
        .normalize();
    let across = axis.cross(side);
    for i in 0..10 {
        let radial = |j: usize| {
            let theta = TAU * j as f32 / 10.;
            side * theta.cos() + across * theta.sin()
        };
        let u = radial(i);
        let v = radial(i + 1);
        g.quad(
            a + u * bottom_radius,
            a + v * bottom_radius,
            b + v * top_radius,
            b + u * top_radius,
            lit(tone, u + v),
        );
        g.face(b, b + u * top_radius, b + v * top_radius, lit(tone, axis));
    }
}

pub(super) fn build(g: &mut Geometry, s: Site) {
    let floor = s.floor(-1.026, -0.29) + 0.029;
    let at = |x: f32, h: f32, z: f32| s.pos(-1.026 + x, floor + h, -0.29 + z);
    let iron = rgb(0x566861);
    let dry_iron = rgb(0x727b6a);
    let oxide = rgb(0x8d7058);
    // The foot, tapered barrel, bolted head and mouth were separate castings.
    let outline = [
        (0., 0.118, oxide),
        (0.026, 0.12, oxide),
        (0.043, 0.105, dry_iron),
        (0.050, 0.079, iron),
        (0.092, 0.071, iron),
        (0.134, 0.061, iron),
        (0.425, 0.052, iron),
        (0.443, 0.069, dry_iron),
        (0.466, 0.069, iron),
        (0.472, 0.062, iron),
        (0.534, 0.069, iron),
        (0.599, 0.080, iron),
        (0.654, 0.081, iron),
        (0.666, 0.092, oxide),
        (0.690, 0.092, dry_iron),
        (0.694, 0.083, iron),
        (0.725, 0.074, iron),
        (0.742, 0.051, dry_iron),
        (0.751, 0.033, iron),
    ];
    for face in 0..16 {
        let a = TAU * face as f32 / 16.;
        let b = TAU * (face + 1) as f32 / 16.;
        let radial = |phi: f32| {
            vec3(
                phi.cos() * EAST.x + phi.sin() * SOUTH.x,
                0.,
                phi.cos() * EAST.y + phi.sin() * SOUTH.y,
            )
        };
        for p in outline.windows(2) {
            let (h, r, _) = p[0];
            let (hh, rr, col) = p[1];
            let normal = (radial((a + b) * 0.5) + Vec3::Y * ((r - rr) / (hh - h))).normalize();
            let coat = tint(col, 0.99 + 0.021 * (a * 3.).sin());
            g.quad(
                at(r * a.cos(), h, r * a.sin()),
                at(r * b.cos(), h, r * b.sin()),
                at(rr * b.cos(), hh, rr * b.sin()),
                at(rr * a.cos(), hh, rr * a.sin()),
                lit(coat, normal),
            );
        }
        let end = outline.last().unwrap();
        g.face(
            at(0., end.0, 0.),
            at(end.1 * a.cos(), end.0, end.1 * a.sin()),
            at(end.1 * b.cos(), end.0, end.1 * b.sin()),
            lit(dry_iron, Vec3::Y),
        );
    }
    for angle in [0.31, 2.4, 4.59] {
        let (sin, cos) = f32::sin_cos(angle);
        let a = at(0.097 * cos, 0.024, 0.097 * sin);
        iron_bar(g, a, a + Vec3::Y * 0.018, 0.012, 0.014, oxide);
    }
    // Profiles are normal to the curved gooseneck, so the opening has a
    // visible wall thickness instead of a capped cylinder at the outlet.
    let bend = [
        (0.034, 0.605, 0.016, 0.052),
        (0.086, 0.603, 0.026, 0.054),
        (0.100, 0.603, 0.029, 0.040),
        (0.147, 0.614, 0.038, 0.0365),
        (0.202, 0.615, 0.049, 0.035),
        (0.245, 0.607, 0.060, 0.034),
        (0.270, 0.585, 0.066, 0.031),
        (0.281, 0.548, 0.072, 0.028),
        (0.283, 0.532, 0.075, 0.033),
        (0.284, 0.518, 0.077, 0.033),
    ];
    let ring = |index: usize, i: usize, r: f32| {
        let a = bend[index.saturating_sub(1)];
        let b = bend[(index + 1).min(bend.len() - 1)];
        let (x, y, z, _) = bend[index];
        let center = at(x, y, z);
        let axial = (at(b.0, b.1, b.2) - at(a.0, a.1, a.2)).normalize();
        let u = axial.cross(vec3(SOUTH.x, 0., SOUTH.y)).normalize();
        let v = axial.cross(u);
        let theta = TAU * (i % 12) as f32 / 12.;
        let normal = u * theta.cos() + v * theta.sin();
        (center + normal * r, normal)
    };
    for k in 0..bend.len() - 1 {
        for i in 0..12 {
            let (a, n) = ring(k, i, bend[k].3);
            let (b, m) = ring(k, i + 1, bend[k].3);
            let (c, _) = ring(k + 1, i + 1, bend[k + 1].3);
            let (d, _) = ring(k + 1, i, bend[k + 1].3);
            g.quad(
                a,
                b,
                c,
                d,
                lit(if k == 1 || k == 7 { dry_iron } else { iron }, n + m),
            );
        }
    }
    let k = bend.len() - 1;
    for i in 0..12 {
        let (a, _) = ring(k, i, bend[k].3);
        let (b, _) = ring(k, i + 1, bend[k].3);
        let (c, _) = ring(k, i + 1, 0.023);
        let (d, _) = ring(k, i, 0.023);
        g.quad(a, b, c, d, oxide);
        g.quad(
            c,
            d,
            d + Vec3::Y * 0.024,
            c + Vec3::Y * 0.024,
            rgb(0x464a3e),
        );
        g.face(
            at(bend[k].0, bend[k].1 + 0.026, bend[k].2),
            d + Vec3::Y * 0.024,
            c + Vec3::Y * 0.024,
            rgb(0x343c35),
        );
    }
    // The fork pivots on the two forward lugs; the link returns to the
    // piston rod. A silvered wooden grip survives on the iron lever.
    let pivot = at(-0.048, 0.822, 0.015);
    for z in [-0.030, 0.030] {
        let foot = at(-0.045, 0.714, z + 0.015);
        let upper = at(-0.047, 0.815, z + 0.015);
        g.timber(foot, upper, 0.026, 0.031, dry_iron);
    }
    let cross = vec3(SOUTH.x, 0., SOUTH.y);
    iron_bar(
        g,
        pivot - cross * 0.058,
        pivot + cross * 0.058,
        0.022,
        0.022,
        oxide,
    );
    iron_bar(
        g,
        at(0., 0.742, 0.),
        at(0.011, 0.875, 0.008),
        0.009,
        0.012,
        dry_iron,
    );
    iron_bar(g, at(0.011, 0.865, 0.008), pivot, 0.013, 0.012, iron);
    let lever = [
        pivot,
        at(-0.082, 0.859, 0.066),
        at(-0.109, 0.840, 0.162),
        at(-0.117, 0.749, 0.238),
        at(-0.119, 0.636, 0.299),
        at(-0.117, 0.547, 0.370),
    ];
    for w in lever.windows(2) {
        iron_bar(g, w[0], w[1], 0.011, 0.014, dry_iron);
    }
    let grip = at(-0.095, 0.487, 0.445);
    g.wood(grip, grip - lever[5], |g| {
        iron_bar(g, lever[5], grip, 0.0195, 0.019, rgb(0x907957))
    });
}

pub(super) fn outfall(g: &mut Geometry, s: Site, rng: &mut Rng) {
    // This earthenware socket emerges beneath the trough. The long fall
    // across the bank follows the same terrain triangles as the meadow.
    let x = -0.17;
    let outlet_height = s.ground(x, -0.98).max(s.ground(x, -1.095)) + 0.127;
    let tube = [
        (-0.87, -0.228, 0.066),
        (-1.010, -0.240, 0.061),
        (-1.019, -0.242, 0.077),
        (-1.085, -0.248, 0.079),
        (-1.093, -0.251, 0.073),
    ];
    let p = |i: usize, z: f32, y: f32, r: f32| {
        let a = TAU * (i % 14) as f32 / 14.;
        s.pos(x + r * a.cos(), outlet_height + y + 0.251 + r * a.sin(), z)
    };
    let c = rgb(0xa87c60);
    let outward = -vec3(SOUTH.x, 0., SOUTH.y);
    g.surfaced(Finish::Stone, |g| {
        let packing = |i: usize| {
            let a = TAU * (i % 14) as f32 / 14.;
            let r = 0.093 + 0.016 * (a * 3. + 0.4).sin() + 0.008 * (a * 5.).cos();
            [
                p(i, -0.963, -0.233, r + 0.018),
                p(i, -0.989, -0.234, r),
                p(i, -0.994, -0.238, 0.059),
            ]
        };
        for i in 0..14 {
            let a = packing(i);
            let b = packing(i + 1);
            g.quad(
                a[0],
                b[0],
                b[1],
                a[1],
                lit(rgb(0xaca087), outward + Vec3::Y * 0.24),
            );
            g.quad(a[1], b[1], b[2], a[2], lit(rgb(0xb8aa8e), outward));
        }
    });
    g.surfaced(Finish::Tile, |g| {
        for i in 0..14 {
            let a = TAU * (i as f32 + 0.5) / 14.;
            let n = vec3(EAST.x * a.cos(), a.sin(), EAST.y * a.cos());
            for rings in tube.windows(2) {
                let (z, y, r) = rings[0];
                let (zz, yy, rr) = rings[1];
                g.quad(
                    p(i, z, y, r),
                    p(i + 1, z, y, r),
                    p(i + 1, zz, yy, rr),
                    p(i, zz, yy, rr),
                    lit(c, n),
                );
            }
            let (z, y, r) = tube[tube.len() - 1];
            g.quad(
                p(i, z, y, r),
                p(i + 1, z, y, r),
                p(i + 1, z, y, 0.048),
                p(i, z, y, 0.048),
                tint(c, 0.96),
            );
            g.quad(
                p(i, z, y, 0.048),
                p(i + 1, z, y, 0.048),
                p(i + 1, z + 0.072, y + 0.005, 0.046),
                p(i, z + 0.072, y + 0.005, 0.046),
                rgb(0x5f5749),
            );
            g.face(
                s.pos(x, outlet_height + y + 0.256, z + 0.072),
                p(i, z + 0.072, y + 0.005, 0.046),
                p(i + 1, z + 0.072, y + 0.005, 0.046),
                rgb(0x43473c),
            );
        }
    });
    let point = |d: f32, offset: f32, lift: f32| {
        let x = outlet_x(d) + offset;
        let z = -1. - d;
        s.pos(x, s.ground(x, z) + lift, z)
    };
    let reach = outlet_run() + 0.061;
    let segments = (reach / 0.047).ceil() as usize;
    for row in 0..segments {
        let a = row as f32 * reach / segments as f32;
        let b = (row + 1) as f32 * reach / segments as f32;
        let bank =
            |t: f32| 0.085 + 0.035 * (6.4 * t + 0.8).sin() + 0.014 * (19.5 * t).sin() + 0.029 * t;
        for side in [-1., 1.] {
            let c = |d: f32, off: f32, h: f32| {
                let p = point(d, off, h);
                let uv = vec2(p.x, p.z);
                let grit = crate::terrain::mottling(uv * 7.2);
                let native = crate::terrain::grass_cover(p.x, p.z);
                let margin = crate::terrain::smooth(0.43, 1.26, off.abs() / bank(d)) * native;
                let earth = mix(rgb(0x8e8069), rgb(0xb6a380), grit);
                let grass = mix(
                    rgb(0x829c52),
                    rgb(0xb5bb65),
                    crate::terrain::mottling(uv * 1.3),
                );
                let tone = mix(earth, grass, margin);
                let mut v = vert(p, tone, 0.);
                v.uv = uv;
                v.normal.x = 1. + (1. - margin) * (0.18 + 0.46 * grit);
                v.normal.z = margin;
                v
            };
            let pa = c(a, 0., 0.022);
            let pb = c(b, 0., 0.022);
            let qa = c(a, side * bank(a), 0.009);
            let qb = c(b, side * bank(b), 0.009);
            g.tri([pa, pb, qb]);
            g.tri([pa, qb, qa]);
            let ea = c(a, side * (bank(a) + 0.058), -0.012);
            let eb = c(b, side * (bank(b) + 0.058), -0.012);
            g.tri([qa, qb, eb]);
            g.tri([qa, eb, ea]);
        }
    }
    // Gravel accumulates in small fans at the mouth and each broken length
    // of edging. A worn splash stone sits directly below the clay lip.
    g.surfaced(Finish::Stone, |g| {
        for i in 0..63 {
            let (distance, offset, length, width, relief) = if i == 0 {
                (0.113, -0.010, 0.105, 0.067, 0.035)
            } else {
                let bay = [0.14, 0.36, 0.73, 1.06, 1.39, 1.70][i % 6];
                let d = (bay + rng.range(-0.12, 0.12)).clamp(0.018, reach);
                (
                    d,
                    rng.range(-0.092, 0.092),
                    rng.range(0.009, 0.032),
                    rng.range(0.008, 0.026),
                    rng.range(0.024, 0.039),
                )
            };
            let yaw = rng.range(0., TAU);
            let rim: Vec<_> = (0..6)
                .map(|j| {
                    let a = TAU * (j as f32 + rng.range(-0.11, 0.11)) / 6. + yaw;
                    point(distance + length * a.cos(), offset + width * a.sin(), 0.023)
                })
                .collect();
            let stone = mix(rgb(0xa6a18c), rgb(0xc0af90), rng.unit());
            let cap = point(distance + length * 0.08, offset, relief);
            for (i, &v) in rim.iter().enumerate() {
                let w = rim[(i + 1) % rim.len()];
                let mut normal = (v - cap).cross(w - cap).normalize_or_zero();
                if normal.y < 0. {
                    normal = -normal;
                }
                g.face(cap, v, w, lit(stone, normal));
            }
        }
    });
    g.surfaced(Finish::Stone, |g| {
        for side in [-1., 1.] {
            let mut start = rng.range(0.028, 0.13);
            while start < reach - 0.03 {
                let length = rng.range(0.113, 0.236);
                let end = (start + length).min(reach);
                let offset = side * (rng.range(0.058, 0.111) + start * 0.012);
                let outer = offset + side * rng.range(0.039, 0.081);
                let relief = rng.range(0.018, 0.041);
                let contour = [
                    (start + 0.015, offset),
                    (end - 0.035, offset + 0.009 * side),
                    (end, offset + (outer - offset) * 0.59),
                    (end - 0.011, outer),
                    (start + 0.027, outer),
                    (start, offset + (outer - offset) * 0.49),
                ];
                let center = point((start + end) * 0.5, (offset + outer) * 0.5, relief);
                let col = mix(rgb(0xa59d84), rgb(0xbdb096), rng.unit());
                for (i, &(a, u)) in contour.iter().enumerate() {
                    let (b, v) = contour[(i + 1) % contour.len()];
                    let p = point(a, u, relief * 0.62);
                    let q = point(b, v, relief * 0.62);
                    g.face(center, p, q, lit(col, Vec3::Y));
                    g.quad(
                        p,
                        q,
                        point(b, v, -0.028),
                        point(a, u, -0.028),
                        tint(col, 0.82),
                    );
                }
                start = end + rng.range(0.027, 0.144);
            }
        }
    });
}
