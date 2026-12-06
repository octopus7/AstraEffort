use super::*;
use std::f32::consts::{PI, TAU};

fn fragment(g: &mut Geometry, center: Vec3, radii: Vec3, yaw: f32, color: Color, rng: &mut Rng) {
    let (s, c) = yaw.sin_cos();
    let x = vec3(c, 0., s) * radii.x;
    let z = vec3(-s, 0., c) * radii.z;
    let count = 7;
    let top = center + Vec3::Y * radii.y + x * 0.14;
    let ring: Vec<_> = (0..count)
        .map(|i| {
            let a = TAU * (i as f32 + rng.range(-0.17, 0.17)) / count as f32;
            let v = (x * a.cos() + z * a.sin()) * rng.range(0.85, 1.12);
            [
                center + v - Vec3::Y * radii.y * 0.55,
                center + v * 0.97 + Vec3::Y * radii.y * rng.range(0.13, 0.60),
                center + v * rng.range(0.61, 0.81) + Vec3::Y * radii.y * rng.range(0.69, 0.96),
            ]
        })
        .collect();
    g.surfaced(Finish::Stone, |g| {
        for (i, a) in ring.iter().enumerate() {
            let b = ring[(i + 1) % count];
            let radial = ((a[1] + b[1]) * 0.5 - center).normalize_or_zero();
            g.quad(a[0], b[0], b[1], a[1], lit(color, radial));
            g.quad(a[1], b[1], b[2], a[2], lit(color, radial + Vec3::Y * 0.72));
            g.face(a[2], b[2], top, lit(color, Vec3::Y + radial * 0.28));
        }
    });
}

fn threshold_soil(g: &mut Geometry, s: Site) {
    // The door sill once met the lane. Foot traffic kept a little bare earth
    // between its last stones. Let the meadow reclaim its scalloped sides.
    let vertex = |radius: f32, angle: f32| {
        let x = 0.02 + 0.75 * radius * angle.cos() + 0.20 * radius * angle.sin();
        let z = 0.90 + 0.57 * radius * angle.sin();
        let ground = s.ground(x, z);
        let p = s.pos(x, ground, z);
        let noise = crate::terrain::mottling(vec2(p.x, p.z) * 4.5);
        let edge = radius + (noise - 0.5) * 0.31 + 0.071 * (3. * angle + 0.5).sin();
        let blend = crate::terrain::smooth(0.56, 0.98, edge);
        let cover = crate::terrain::grass_cover(p.x, p.z) * blend;
        let dx = height(p.x - 0.08, p.z) - height(p.x + 0.08, p.z);
        let dz = height(p.x, p.z - 0.08) - height(p.x, p.z + 0.08);
        let n = vec3(dx, 0.16, dz);
        let field = crate::terrain::mottling(vec2(p.x, p.z) * 0.43) * 0.67
            + crate::terrain::mottling(vec2(p.x, p.z) * 1.71) * 0.33;
        let soil = mix(rgb(0xb19d76), rgb(0xcfb48c), field);
        let green = mix(rgb(0x759849), rgb(0xc4ca65), field);
        let native = mix(rgb(0xc59870), rgb(0xeac491), field);
        let c = lit(mix(mix(soil, native, blend), green, cover), n);
        let lift = 0.010 - 0.032 * crate::terrain::smooth(0.96, 1.12, edge);
        let mut v = vert(p + Vec3::Y * lift, c, 0.);
        v.uv = vec2(p.x, p.z);
        v.normal.x = 1.;
        v.normal.z = cover;
        v
    };
    for i in 0..26 {
        let a = TAU * i as f32 / 26.;
        let b = TAU * (i + 1) as f32 / 26.;
        g.tri([vertex(0., 0.), vertex(0.25, a), vertex(0.25, b)]);
        for radii in [0.25, 0.49, 0.70, 0.84, 0.97, 1.14].windows(2) {
            let [a, b, c, d] = [
                vertex(radii[0], a),
                vertex(radii[0], b),
                vertex(radii[1], b),
                vertex(radii[1], a),
            ];
            g.tri([a, b, c]);
            g.tri([a, c, d]);
        }
    }
}

fn paving(g: &mut Geometry, s: Site, rng: &mut Rng) {
    // A loose apron of large river flags. Soil shows through missing stones
    // and the threshold meets the grade without a plinth around the building.
    let p = |x: f32, z: f32, lift: f32| {
        let wear = crate::terrain::smooth(0.39, 0.89 + 0.09 * (x * 7.2).sin(), z);
        let floor = s.floor(x, z) + lift;
        let bed = s.ground(x, z) + lift - 0.012;
        s.pos(x, floor + (bed - floor) * wear, z)
    };
    let vertex = |point: Vec3, color: Color| {
        let plan = vec2(point.x, point.z) - SITE;
        let x = plan.dot(EAST);
        let z = plan.dot(SOUTH);
        let basin = ((vec2(x + 0.39, z + 0.31).abs() - vec2(0.50, 0.216)).max(Vec2::ZERO)).length();
        let wall = (x + 1.17).abs().min((z + 0.58).abs());
        let pump = (vec2(x + 1.026, z + 0.29).length() - 0.098).max(0.);
        let shadow = 1. - crate::terrain::smooth(0., 0.21, basin.min(wall).min(pump));
        let c = mix(color, tint(mix(color, rgb(0x797b69), 0.18), 0.70), shadow);
        let mut v = vert(point, c, 0.);
        v.uv = vec2(point.x, point.z);
        v.normal.x = -3.;
        // Flags below the old eaves keep some of their dry, pale wearing
        // surface. Damp collects in the creekward joints and trough corner.
        let d = point.y - height(point.x, point.z);
        v.normal.y = d
            + 0.12
            + 0.23 * crate::terrain::smooth(-0.55, 0.65, z)
            + 0.16 * (point.x * 4.2 + point.z * 3.4).sin();
        v
    };
    threshold_soil(g, s);
    for row in 0..5 {
        for col in 0..9 {
            let x = -1.39 + col as f32 * 0.302;
            let z = -0.79 + row as f32 * 0.310;
            let c = tint(rgb(0xa89b7f), 0.99 + 0.032 * (x * 3.7 + z * 2.0).sin());
            let base = |u, v| {
                let pos = p(u, v, -0.017);
                let mut v = vert(pos, c, 0.);
                v.uv = vec2(pos.x, pos.z);
                v.normal.x = 1.;
                v
            };
            let [a, b, c, d] = [
                base(x, z),
                base(x + 0.302, z),
                base(x + 0.302, z + 0.31),
                base(x, z + 0.31),
            ];
            g.tri([a, b, c]);
            g.tri([a, c, d]);
        }
    }
    for row in 0..5 {
        let z = -0.77 + row as f32 * 0.307;
        let mut x = -1.34;
        while x < 1.24 {
            let w = rng.range(0.37, 0.72_f32).min(1.28 - x);
            if w > 0.10 && (row < 3 || x < 0.62 || rng.unit() > 0.58) {
                let d = rng.range(0.264, 0.300);
                let y = rng.range(0.012, 0.031);
                let outline = [
                    (x + 0.044, z + rng.range(-0.024, 0.025)),
                    (x + w - 0.097, z + rng.range(-0.013, 0.021)),
                    (x + w - 0.018, z + 0.059),
                    (x + w - 0.011, z + d - 0.055),
                    (x + w - 0.052, z + d),
                    (x + rng.range(0.021, 0.114), z + d - 0.003),
                    (x + 0.007, z + d - 0.064),
                    (x + 0.009, z + 0.029),
                ];
                let stone = mix(rgb(0xa9a792), rgb(0xc3b095), rng.unit());
                let center = p(x + w * 0.5, z + d * 0.5, y + 0.004);
                for (i, &(a, b)) in outline.iter().enumerate() {
                    let (u, v) = outline[(i + 1) % outline.len()];
                    let pa = p(a, b, y);
                    let pb = p(u, v, y);
                    let top = lit(stone, Vec3::Y);
                    g.tri([vertex(center, top), vertex(pa, top), vertex(pb, top)]);
                    let side = tint(stone, 0.74);
                    let [a, b, c, d] = [
                        vertex(pa, side),
                        vertex(pb, side),
                        vertex(p(u, v, -0.006), side),
                        vertex(p(a, b, -0.006), side),
                    ];
                    g.tri([a, b, c]);
                    g.tri([a, c, d]);
                }
            }
            x += w;
        }
    }
    for (cx, cz, rx, rz, angle) in [
        (-0.26, 0.79, 0.351, 0.153, -0.10),
        (0.23, 0.905, 0.23, 0.154, 0.13),
        (-0.09, 1.05, 0.245, 0.158, -0.22),
        (0.26, 1.19, 0.143, 0.091, 0.19),
    ] {
        let (sin, cos) = f32::sin_cos(angle);
        let rim: Vec<_> = (0..8)
            .map(|i| {
                let a = TAU * (i as f32 + rng.range(-0.22, 0.22)) / 8.;
                let x = rx * a.cos();
                let z = rz * a.sin();
                let xx = cx + x * cos - z * sin;
                let zz = cz + x * sin + z * cos;
                s.pos(xx, s.ground(xx, zz) + rng.range(0.006, 0.020), zz)
            })
            .collect();
        let center = s.pos(cx, s.ground(cx, cz) + 0.025, cz);
        let color = mix(rgb(0xb8af96), rgb(0xacaa94), rng.unit());
        for (i, &a) in rim.iter().enumerate() {
            let b = rim[(i + 1) % rim.len()];
            g.tri([vertex(center, color), vertex(a, color), vertex(b, color)]);
            g.quad(
                a,
                b,
                b - Vec3::Y * 0.035,
                a - Vec3::Y * 0.035,
                tint(color, 0.74),
            );
        }
    }
}

fn basin(g: &mut Geometry, s: Site) {
    // Hand-cut bedrock trough. An eccentric inner hollow, rolled arris and
    // widening mouth give the stone its mass even from above.
    let cx = -0.39;
    let cz = -0.31;
    let floor = s.floor(cx, cz) + 0.025;
    let levels = [
        (0.505, 0.236, 0.008),
        (0.558, 0.273, 0.089),
        (0.580, 0.284, 0.366),
        (0.559, 0.272, 0.398),
        (0.440, 0.175, 0.393),
        (0.417, 0.156, 0.345),
        (0.333, 0.104, 0.126),
        (0.282, 0.082, 0.106),
    ];
    const SIDES: usize = 44;
    let stone = rgb(0xadb0a3);
    let point = |i: usize, k: usize| {
        let a = TAU * (i % SIDES) as f32 / SIDES as f32;
        let (sn, cs) = a.sin_cos();
        let (rx, rz, h) = levels[k];
        let round = |v: f32| v.signum() * v.abs().powf(0.47);
        let grain = 1. + 0.015 * (3. * a + 0.4).cos() + 0.009 * (5. * a).sin();
        let px = round(cs) * rx * grain + if k >= 4 { -0.015 } else { 0. };
        let pz = round(sn) * rz * grain + 0.026 * px;
        let spall = if (2..=5).contains(&k) {
            0.053 * (1. - ((a - 1.07) / 0.29).abs()).max(0.)
                + 0.022 * (1. - ((a - 2.47) / 0.20).abs()).max(0.)
        } else {
            0.
        };
        s.pos(
            cx + px - cs * spall * 0.46,
            floor + h + 0.014 * sn + 0.013 * px + 0.004 * (a * 7.).sin() - spall,
            cz + pz - sn * spall * 0.42,
        )
    };
    g.surfaced(Finish::Stone, |g| {
        let layer = [
            tint(stone, 0.78),
            tint(stone, 0.90),
            stone,
            rgb(0xc3c1ae),
            rgb(0xbdbdaa),
            tint(stone, 0.89),
            tint(stone, 0.73),
            rgb(0x878d7b),
        ];
        for i in 0..SIDES {
            for k in 0..levels.len() - 1 {
                let normal = |j: usize| {
                    let tangent = point(j + 1, k) - point(j, k);
                    (point(j, k + 1) - point(j, k))
                        .cross(tangent)
                        .normalize_or_zero()
                };
                let face = normal(i);
                let vertex = |j: usize, ring: usize, adjacent: usize| {
                    let a = TAU * (j % SIDES) as f32 / SIDES as f32;
                    let worn =
                        0.028 * (3. * a + 0.3).sin() + 0.014 * (11. * a + ring as f32 * 0.6).cos();
                    let c = tint(layer[ring], 1. + worn);
                    vert(
                        point(j, ring),
                        lit(c, face.lerp(normal(adjacent), 0.34)),
                        0.,
                    )
                };
                let lo = (i + SIDES - 1) % SIDES;
                let hi = (i + 1) % SIDES;
                let [a, b, c, d] = [
                    vertex(i, k, lo),
                    vertex(i + 1, k, hi),
                    vertex(i + 1, k + 1, hi),
                    vertex(i, k + 1, lo),
                ];
                g.tri([a, b, c]);
                g.tri([a, c, d]);
                if k == 1 && (5..17).contains(&i) && i % 4 != 1 {
                    // Isolated pale dressing scars remain on the quarried
                    // face. The rubbed lip above them is smooth.
                    let z = 0.46 + 0.13 * (i as f32 * 2.6).sin();
                    let p = a
                        .position
                        .lerp(d.position, z)
                        .lerp(b.position.lerp(c.position, z), 0.23);
                    let q = a
                        .position
                        .lerp(d.position, z + 0.085)
                        .lerp(b.position.lerp(c.position, z + 0.085), 0.58);
                    let n = face * 0.0017;
                    g.face(
                        p + n,
                        q + n,
                        p + n + Vec3::Y * 0.0035,
                        tint(lit(stone, face), 1.09),
                    );
                }
            }
            g.face(
                point(i, 7),
                point(i + 1, 7),
                s.pos(cx - 0.019, floor + 0.102, cz),
                rgb(0x747969),
            );
        }
    });
    // Fluted granite rubbing face, sloping down from the near lip into the
    // hollow. The ribs are cut into the slab profile and share its worn ends.
    let face = |x: f32, t: f32, r: f32| {
        s.pos(
            cx + 0.214 + x + 0.022 * t,
            floor + 0.183 + t * 0.277 + r,
            cz + 0.112 - t * 0.425,
        )
    };
    g.surfaced(Finish::Stone, |g| {
        let mut last = [face(-0.166, 0., 0.), face(0.166, 0., 0.)];
        for i in 1..=32 {
            let t = i as f32 / 32.;
            let ridge = 0.0075 * (TAU * (t * 8. + 0.25)).cos();
            let w = 0.176 - 0.010 * (2. * t - 1.).abs().powi(6);
            let next = [face(-w, t, ridge), face(w, t, ridge)];
            let n = (last[1] - last[0])
                .cross(next[0] - last[0])
                .normalize_or_zero();
            g.quad(
                last[0],
                last[1],
                next[1],
                next[0],
                lit(rgb(0xbab59e), if n.y < 0. { -n } else { n }),
            );
            for j in 0..2 {
                g.quad(
                    last[j],
                    next[j],
                    next[j] - Vec3::Y * 0.042,
                    last[j] - Vec3::Y * 0.042,
                    rgb(0x8e9181),
                );
            }
            last = next;
        }
        g.quad(
            last[0],
            last[1],
            last[1] - Vec3::Y * 0.042,
            last[0] - Vec3::Y * 0.042,
            rgb(0x9c9f90),
        );
    });
}

fn timber(g: &mut Geometry, a: Vec3, b: Vec3, w: f32, h: f32, color: u32) {
    let axis = (b - a).normalize();
    let side = axis.cross(Vec3::Y).normalize();
    let up = side.cross(axis);
    let shape = [
        (-0.81, 1.),
        (0.74, 1.),
        (1., 0.72),
        (1., -0.73),
        (0.72, -1.),
        (-0.83, -1.),
        (-1., -0.68),
        (-1., 0.84),
    ];
    let point = |t: f32, u: f32, v: f32| {
        let exposed = (2. * t - 1.).abs().powi(5);
        let turn = 0.024 * (t * 6. + a.x).sin();
        let shrink = 1. - 0.09 * exposed;
        let endcheck = 0.055 * w * (7. * u + v * 2. + a.x).sin() * exposed;
        a.lerp(b, t)
            + side * ((u - turn * v) * w * 0.5 * shrink)
            + up * ((v + turn * u) * h * 0.5 * shrink)
            + axis * endcheck
    };
    let oak = rgb(color);
    g.wood((a + b) * 0.5, axis, |g| {
        for (i, &(u, v)) in shape.iter().enumerate() {
            let (x, y) = shape[(i + 1) % shape.len()];
            let n = (side * (u + x) + up * (v + y)).normalize_or_zero();
            let col = lit(mix(oak, rgb(0xb1a38c), 0.17 * (v + y).max(0.)), n);
            let vertex = |t: f32, xx: f32, yy: f32| {
                let end = (2. * t - 1_f32).abs().powi(3);
                vert(
                    point(t, xx, yy),
                    mix(col, lit(rgb(0xa79b85), n), end * 0.31),
                    0.,
                )
            };
            for t in [0., 0.055, 0.61, 0.947, 1.].windows(2) {
                let [a, b, c, d] = [
                    vertex(t[0], u, v),
                    vertex(t[0], x, y),
                    vertex(t[1], x, y),
                    vertex(t[1], u, v),
                ];
                g.tri([a, b, c]);
                g.tri([a, c, d]);
            }
            for end in [0., 1.] {
                let p = point(end, u, v);
                let q = point(end, x, y);
                let core = point(end, 0.10, -0.12);
                let n = if end == 0. { -axis } else { axis };
                let face = lit(mix(oak, rgb(0xa99a81), 0.41), n);
                g.tri([
                    vert(p, tint(face, 0.95), 0.),
                    vert(q, tint(face, 0.95), 0.),
                    vert(core, face, 0.),
                ]);
            }
        }
    });
}

fn roof(g: &mut Geometry, s: Site, rng: &mut Rng) {
    // One bay of the creekward slope remains on its west gable bearing.
    // Rows lap from the ridge toward the creek. The last pan has lost its nose.
    let at = |x: f32, z: f32, h: f32| {
        let unsupported = ((x + 1.38) / 0.81).clamp(0., 1.);
        let sag = 0.031 * unsupported * unsupported * (0.85 + 0.15 * (3.1 * z).cos());
        s.pos(
            x,
            1.50 + 0.47 * (z + 0.81) + 0.046 * (x + 1.28) + h - sag,
            z,
        )
    };
    for (x, end) in [(-1.40, 0.18), (-0.97, -0.18), (-0.67, -0.47)] {
        timber(
            g,
            at(x, -0.99, -0.018),
            at(x, end, -0.018),
            0.081,
            0.092,
            0x8b765b,
        );
    }
    for (z, right) in [
        (-0.85, -0.61),
        (-0.65, -0.65),
        (-0.44, -0.77),
        (-0.23, -0.91),
        (-0.025, -1.13),
    ] {
        timber(
            g,
            at(-1.48, z, 0.045),
            at(right, z + 0.012, 0.045),
            0.048,
            0.041,
            0x9d8665,
        );
    }
    let tile_colors = [0xb37458, 0xc18963, 0xb87c59, 0x996a51, 0xbe815e, 0xcb9470];
    for (row, cols) in [(0, 4), (1, 3), (2, 3), (3, 2)] {
        for col in 0..cols {
            let x = -1.48 + 0.183 * col as f32 + 0.039 * (row % 2) as f32;
            let z = -1.025 + 0.208 * row as f32 + rng.range(-0.014, 0.014);
            let cracked = (row == 0 && col == 3) || (row == 2 && col == 2);
            let tilt = rng.range(-0.078, 0.078);
            let color = rgb(tile_colors[(rng.unit() * tile_colors.len() as f32) as usize]);
            let variation = 2.13 * row as f32 + 1.03 * col as f32;
            let pos = |u: f32, v: f32| {
                let u = u.clamp(-1., 1.);
                let heel = 0.056 * (1. - (1. - u * u).max(0.).sqrt());
                let loss = if cracked {
                    0.123 * crate::terrain::smooth(-0.09, 0.54, u)
                        + 0.012
                            * (11. * u + variation).sin()
                            * crate::terrain::smooth(-0.21, 0.48, u)
                } else {
                    0.
                };
                let tip = heel + loss + 0.0029 * (u * 5. + variation).sin();
                let t = tip + (0.334 - tip) * v;
                let cross = 0.088 * (u + 1.) + 0.0035 * v * (3. * variation).cos();
                let bow = 0.015 * (1. - u * u) + 0.0024 * (9. * u + 0.5 * v + variation).cos();
                at(
                    x + cross,
                    z + t,
                    0.091 + 0.072 * (0.34 - t) + bow + cross * tilt,
                )
            };
            let face = |u: f32, v: f32| {
                let p = pos(u, v);
                let across = pos((u + 0.014).min(1.), v) - pos((u - 0.014).max(-1.), v);
                let towards = pos(u, v + 0.012) - pos(u, v - 0.012);
                let mut n = across.cross(towards).normalize_or_zero();
                if n.y < 0. {
                    n = -n;
                }
                let patina =
                    crate::terrain::smooth(0.70, 1., v + 0.13 * (u * 4. + variation).sin())
                        * crate::terrain::smooth(0.2, 0.9, 0.5 + 0.5 * (u * 4. - variation).cos());
                let clay = mix(color, rgb(0xaca389), patina * 0.32);
                let rubbed =
                    0.031 * (5. * u + v * 2.2 + variation).cos() + 0.024 * (1. - v) - 0.058 * v;
                vert(p, lit(tint(clay, 1. + rubbed), n), 0.)
            };
            g.surfaced(Finish::Tile, |g| {
                for across in 0..8 {
                    let u = across as f32 / 4. - 1.;
                    let uu = u + 0.25;
                    for along in 0..4 {
                        let v = along as f32 / 4.;
                        let vv = v + 0.25;
                        let [a, b, c, d] = [face(u, v), face(uu, v), face(uu, vv), face(u, vv)];
                        g.tri([a, b, c]);
                        g.tri([a, c, d]);
                    }
                }
                let underside = pos(0., 0.5) - Vec3::Y * 0.019;
                let rim = |g: &mut Geometry, a: Vec3, b: Vec3, broken: bool| {
                    let h = Vec3::Y * 0.018;
                    let terracotta = if broken {
                        mix(color, rgb(0xd9a67a), 0.64)
                    } else {
                        tint(color, 0.83)
                    };
                    g.quad(a, b, b - h, a - h, terracotta);
                    g.face(underside, b - h, a - h, tint(color, 0.70));
                };
                for i in 0..8 {
                    let u = i as f32 / 4. - 1.;
                    let uu = u + 0.25;
                    rim(g, pos(u, 0.), pos(uu, 0.), cracked && u >= 0.);
                    rim(g, pos(uu, 1.), pos(u, 1.), false);
                }
                for edge in [-1., 1.] {
                    for i in 0..4 {
                        let v = i as f32 / 4.;
                        rim(g, pos(edge, v), pos(edge, v + 0.25), false);
                    }
                }
            });
        }
    }
}

fn broken_tie(g: &mut Geometry, a: Vec3, b: Vec3, rng: &mut Rng) {
    let axis = (b - a).normalize();
    let side = axis.cross(Vec3::Y).normalize();
    let up = side.cross(axis);
    let point = |t: f32, x: f32, y: f32| {
        let twist = 0.037 * (t * 7.6 + 0.3).sin() - 0.012 * t;
        let width = 1. - 0.031 * (t * 14.1 - 0.3).sin();
        let hew = 0.0038 * (t * 11.8 + 0.7).sin() + 0.0021 * (t * 19.7 + x * 5.).cos();
        a.lerp(b, t) + side * (x * width - y * twist) + up * (y + x * twist + hew)
    };
    // The upper face still has the blind mortise for a brace. The far end
    // tore along the grain, leaving both silvered faces and warm heartwood.
    let arris: [(f32, f32); 8] = [
        (-0.069, 0.079),
        (0.069, 0.079),
        (0.083, 0.065),
        (0.083, -0.063),
        (0.067, -0.079),
        (-0.065, -0.079),
        (-0.083, -0.059),
        (-0.083, 0.060),
    ];
    let oak = rgb(0x89725a);
    g.wood((a + b) * 0.5, axis, |g| {
        let top = |lo, hi, left, right| {
            [
                point(lo, left, 0.079),
                point(lo, right, 0.079),
                point(hi, right, 0.079),
                point(hi, left, 0.079),
            ]
        };
        let draw = |g: &mut Geometry, [a, b, c, d]: [Vec3; 4], color| g.quad(a, b, c, d, color);
        let stations = [0., 0.18, 0.37, 0.50, 0.59, 0.72, 0.81, 0.89];
        let crown = mix(oak, rgb(0xada594), 0.37);
        for w in stations.windows(2) {
            let (lo, hi) = (w[0], w[1]);
            let upper = lit(tint(crown, 0.99 + 0.018 * (hi * 12.8_f32).sin()), up);
            if lo == 0.37 {
                draw(g, top(lo, hi, -0.069, -0.031), upper);
                draw(g, top(lo, hi, 0.029, 0.069), upper);
            } else if lo >= 0.59 {
                // A real V-shaped drying check runs into the snapped fibres.
                let split = |t: f32| {
                    let k = (t - 0.59) / 0.30;
                    let x = -0.020 + 0.008 * (t * 17.).sin();
                    let width = 0.001 + 0.007 * k;
                    [
                        point(t, x - width, 0.079),
                        point(t, x, 0.078 - k * 0.033),
                        point(t, x + width, 0.079),
                    ]
                };
                let l = split(lo);
                let h = split(hi);
                g.quad(
                    point(lo, -0.069, 0.079),
                    l[0],
                    h[0],
                    point(hi, -0.069, 0.079),
                    upper,
                );
                g.quad(
                    l[2],
                    point(lo, 0.069, 0.079),
                    point(hi, 0.069, 0.079),
                    h[2],
                    upper,
                );
                g.quad(l[0], h[0], h[1], l[1], lit(rgb(0x736454), up - side));
                g.quad(l[1], h[1], h[2], l[2], lit(rgb(0x8d7961), up + side));
            } else {
                draw(g, top(lo, hi, -0.069, 0.069), upper);
            }
        }
        let hole = top(0.37, 0.50, -0.031, 0.029);
        for (i, &p) in hole.iter().enumerate() {
            let q = hole[(i + 1) % 4];
            g.quad(p, q, q - up * 0.068, p - up * 0.068, tint(oak, 0.57));
        }
        draw(g, hole.map(|p| p - up * 0.068), rgb(0x514b40));
        let mut tips = Vec::new();
        for (i, &(x, y)) in arris.iter().enumerate() {
            let (u, v) = arris[(i + 1) % arris.len()];
            let exposure = ((y + v + 0.08) * 4.).clamp(0., 0.65);
            let color = lit(mix(oak, crown, exposure), side * (x + u) + up * (y + v));
            if i != 0 {
                for w in stations.windows(2) {
                    let wear = 0.98 + 0.033 * (w[0] * 11. + i as f32 * 0.7).sin();
                    g.quad(
                        point(w[0], x, y),
                        point(w[0], u, v),
                        point(w[1], u, v),
                        point(w[1], x, y),
                        tint(color, wear),
                    );
                }
            }
            g.face(a, point(0., u, v), point(0., x, y), lit(oak, -axis));
            for j in 0..3 {
                let k = j as f32 / 3.;
                let xx = x + (u - x) * k;
                let yy = y + (v - y) * k;
                tips.push((
                    point(0.89, xx, yy),
                    point(rng.range(0.92, 1.055), xx * 0.96, yy * 0.96),
                    color,
                ));
            }
        }
        let fracture = point(0.90, -0.015, -0.014);
        for (i, &(p, t, c)) in tips.iter().enumerate() {
            let (q, u, _) = tips[(i + 1) % tips.len()];
            g.quad(p, q, u, t, c);
            let heart = lit(rgb(0xb39b80), axis + (t - b) * 2.);
            g.tri([
                vert(t, heart, 0.),
                vert(u, heart, 0.),
                vert(fracture, tint(heart, 0.81), 0.),
            ]);
        }
    });
}

fn tile_fall(g: &mut Geometry, s: Site) {
    // A broken lath and the pieces of two pans remain where the east bay
    // folded. A fragment under the torn tie holds that end off the wet bed.
    let contact = |x, z| s.pos(x, s.floor(x, z) + 0.047, z);
    timber(
        g,
        contact(0.69, -0.27) + Vec3::Y * 0.031,
        contact(0.96, 0.36),
        0.036,
        0.032,
        0x907b60,
    );
    for (x, z, r, yaw, lift, roll, shade) in [
        (0.691, -0.09, 0.14, 0.44, 0.009, 0.18, 0xa97657),
        (0.64, 0.03, 0.105, -0.85, 0.016, -0.10, 0xb18164),
        (0.744, 0.20, 0.080, 0.31, 0.008, 0.10, 0xb7866b),
        (0.39, 0.385, 0.092, -0.17, 0.005, 0.16, 0xb48262),
        (0.20, 0.61, 0.088, 0.63, 0.007, 0.07, 0xb18469),
    ] {
        let (sn, cs) = f32::sin_cos(yaw);
        let outline = [
            (-0.81, -0.52),
            (-0.41, -0.94),
            (0.37, -0.87),
            (0.68, -0.23),
            (0.49, 0.25),
            (0.64, 0.47),
            (0.05, 0.68),
            (-0.74, 0.59),
        ];
        let p = |u: f32, v: f32| {
            let xx = x + r * (cs * u - sn * v);
            let zz = z + r * (sn * u + cs * v);
            s.pos(
                xx,
                s.floor(xx, zz) + 0.036 + lift + r * (roll * v - 0.07 * u * u),
                zz,
            )
        };
        let center = p(-0.03, -0.12) + Vec3::Y * 0.005;
        let clay = |pos: Vec3, tone: Color, exposure: f32| {
            let mut v = vert(pos, tone, 0.);
            v.uv = vec2(pos.x, pos.z);
            v.normal.x = -4.;
            v.normal.y = pos.y - height(pos.x, pos.z) + exposure;
            v
        };
        let color = rgb(shade);
        for (i, &(u, v)) in outline.iter().enumerate() {
            let (uu, vv) = outline[(i + 1) % outline.len()];
            let a = p(u, v);
            let b = p(uu, vv);
            let crown = lit(color, Vec3::Y);
            g.tri([
                clay(center, tint(crown, 1.07), 0.29),
                clay(a, crown, 0.20),
                clay(b, crown, 0.20),
            ]);
            let chipped = (3..=5).contains(&i);
            let body = if chipped {
                mix(color, rgb(0xd5a07a), 0.64)
            } else {
                tint(color, 0.82)
            };
            let ca = clay(a, body, 0.23);
            let cb = clay(b, body, 0.23);
            let cc = clay(b - Vec3::Y * 0.017, tint(body, 0.79), 0.08);
            let cd = clay(a - Vec3::Y * 0.017, tint(body, 0.79), 0.08);
            g.tri([ca, cb, cc]);
            g.tri([ca, cc, cd]);
        }
    }
}

pub(super) fn build(g: &mut Geometry, s: Site, rng: &mut Rng) {
    paving(g, s, rng);
    basin(g, s);
    roof(g, s, rng);
    tile_fall(g, s);
    broken_tie(
        g,
        s.pos(0.52, 0.87, -0.73),
        s.pos(0.22, s.floor(0.22, 0.60) + 0.09, 0.60),
        rng,
    );
    // The rubble fan belongs to the collapsed eastern bay. The larger faces
    // sit at the wall and the thinning outer edge disappears into the floor.
    for (x, z, r, h) in [
        (0.94, -0.45, 0.22, 0.),
        (0.75, -0.53, 0.21, 0.),
        (0.98, -0.32, 0.17, 0.08),
        (1.15, -0.27, 0.16, 0.),
        (0.78, -0.25, 0.15, 0.),
        (0.65, -0.13, 0.10, 0.),
        (1.17, 0.08, 0.12, 0.),
        (0.61, -0.33, 0.09, 0.),
        (0.55, -0.22, 0.059, 0.),
        (-1.05, 0.50, 0.16, 0.),
        (-0.85, 0.55, 0.09, 0.),
        (-1.10, 0.65, 0.14, 0.04),
    ] {
        let color = mix(rgb(0xb9ad97), rgb(0x9b9e91), rng.unit());
        fragment(
            g,
            s.pos(x, s.floor(x, z) + 0.034 + h, z),
            vec3(r, r * 0.62, r * 0.72),
            rng.range(0., PI),
            color,
            rng,
        );
    }
}
