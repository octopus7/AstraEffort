use super::craft::{Site, hewn, vertical};
use super::roof::{self, Roof};
use crate::geometry::{Finish, Geometry, Rng, lit, mix, rgb, tint};
use macroquad::prelude::*;
use std::f32::consts::TAU;

pub(super) fn chimney(g: &mut Geometry, s: Site, rng: &mut Rng) {
    // The hearth is bedded into the gable. Through-stones tie the two leaves
    // together; shallow offsets in the shoulder gather the flue above the stove.
    let palette: [Color; 24] = std::array::from_fn(|i| {
        let base = mix(rgb(0xc7a78c), rgb(0xffdfbc), rng.unit());
        mix(
            base,
            rgb(0xc7b3a6),
            0.08 + 0.17 * (i as f32 * 2.2).sin().max(0.),
        )
    });
    let z = -0.224;
    let mut y = s.ground(s.p(2.14, 0., z)) - s.0.y - 0.115;
    let breaks = [
        0.16, 0.44, 0.70, 0.98, 1.24, 1.53, 1.82, 2.10, 2.33, 2.61, 2.91, 3.16, 3.49, 3.69, 3.921,
    ];
    let shape = |level: f32| {
        let shoulder = ((level - 1.67) / 0.94).clamp(0., 1.);
        let eased = shoulder * shoulder * (3. - 2. * shoulder);
        let inside = 1.726 + 0.089 * eased;
        let outside = 2.465 - 0.053 * eased;
        let depth = 1.18 - 0.452 * eased;
        (inside, outside, depth)
    };
    for (course, &top) in breaks.iter().enumerate() {
        let (left, right, depth) = shape((top + y) * 0.5);
        let lower_z = z - depth * 0.52;
        let upper_z = z + depth * 0.48;
        let h = top - y;
        let ccenter = s.p((left + right) * 0.5, (y + top) * 0.5, z);
        g.faced_block(
            ccenter,
            vec3(right - left - 0.065, h, depth - 0.076),
            rgb(0xb5a18d),
            Finish::Stone,
        );
        let through = course % 4 == 1;
        let joint = left + (right - left) * (0.46 + 0.16 * (course as f32 * 2.45).sin());
        let leaves = if through {
            [Some((left, right)), None]
        } else {
            [Some((left, joint)), Some((joint + 0.005, right))]
        };
        for (leaf, (a, b)) in leaves.into_iter().flatten().enumerate() {
            let count = if depth > 0.89 && (leaf + course) % 3 != 0 {
                3
            } else if depth > 0.67 || (leaf + course) % 4 != 0 {
                2
            } else {
                1
            };
            let mut from = lower_z;
            for k in 0..count {
                let to = if k + 1 == count {
                    upper_z
                } else {
                    lower_z
                        + depth * (k + 1) as f32 / count as f32
                        + 0.067 * (course as f32 * 2.07 + leaf as f32 * 2.35 + k as f32 * 3.6).sin()
                };
                let stone = palette[(course * 7 + leaf * 11 + k * 3) % palette.len()];
                let seed = course as f32 * 3.17 + k as f32 * 2.6 + leaf as f32 * 3.91;
                let smoke = ((top - 3.40) / 0.73).clamp(0., 1.) * (0.10 + 0.08 * seed.cos());
                let center = vec2((a + b) * 0.5, (from + to) * 0.5);
                let bed = |row: usize| {
                    let phase = row as f32 * 2.12;
                    0.016 * (phase + center.x * 6.3).sin()
                        + 0.014 * (phase * 1.7 + center.y * 4.9).cos()
                };
                let low = y + bed(course);
                let high = top + bed(course + 1);
                let proud = 0.013 * (seed * 1.46).cos();
                g.masonry(
                    s.p(
                        center.x + 0.014 * seed.sin(),
                        (low + high) * 0.5,
                        center.y + proud,
                    ),
                    vec3(b - a - 0.003, high - low - 0.010, to - from - 0.006),
                    mix(stone, rgb(0x8b7467), smoke),
                    0.047 + 0.011 * (k + leaf) as f32,
                );
                from = to;
            }
        }
        y = top;
    }
    let (left, right, depth) = shape(4.);
    flue(
        g,
        s.p((left + right) * 0.5, y, z),
        vec2(right - left, depth),
    );
    chimney_flashing(g, s, left, z, depth);
}

fn flue(scene: &mut Geometry, foot: Vec3, shaft: Vec2) {
    use crate::geometry::vert;
    let mut crown = Geometry::default();
    let g = &mut crown;
    let half = shaft * 0.5;
    let bore = half - vec2(0.118, 0.139);
    let coping = half + vec2(0.053, 0.058);
    let soot = rgb(0x392f2d);
    let p = |x: f32, z: f32| foot + vec3(x, 0.037, z);
    g.quad(
        p(-bore.x, -bore.y),
        p(bore.x, -bore.y),
        p(bore.x, bore.y),
        p(-bore.x, bore.y),
        soot,
    );
    for (across, side) in [(false, -1.), (false, 1.), (true, -1.), (true, 1.)] {
        let (along, outward, inner, wall, cap, span, cap_span) = if across {
            (
                Vec3::X,
                Vec3::Z * side,
                bore.y,
                half.y,
                coping.y,
                bore.x,
                bore.x,
            )
        } else {
            (
                Vec3::Z,
                Vec3::X * side,
                bore.x,
                half.x,
                coping.x,
                half.y,
                coping.y,
            )
        };
        let lay = |g: &mut Geometry, ends: Vec2, limits: Vec2, outer: f32, color: Color| {
            let center = foot
                + outward * (inner + outer) * 0.5
                + along * (ends.x + ends.y) * 0.5
                + Vec3::Y * (limits.x + limits.y) * 0.5;
            let length = ends.y - ends.x;
            let depth = outer - inner;
            let h = limits.y - limits.x;
            let size = if across {
                vec3(length, h, depth)
            } else {
                vec3(depth, h, length)
            };
            g.masonry(center, size, color, 0.033);
        };
        // The shaft remains hollow through the last courses. Its foremost
        // coping has lost one low corner, revealing the smoked inner lining.
        lay(
            g,
            vec2(-span, span),
            vec2(0.007, 0.164),
            wall,
            rgb(0xd6b99d),
        );
        let divide = if across { 0.047 * side } else { 0.098 * side };
        let tops = if across && side > 0. {
            [0.201, 0.232]
        } else if across {
            [0.336, 0.325]
        } else {
            [0.332 + side * 0.005, 0.269 + side * 0.012]
        };
        for ((a, b), top) in [(-cap_span, divide - 0.0025), (divide + 0.0025, cap_span)]
            .into_iter()
            .zip(tops)
        {
            let tone = if a < -0.15 {
                rgb(0xe5c9a8)
            } else {
                rgb(0xd8baa0)
            };
            lay(g, vec2(a, b), vec2(0.153, top), cap, tone);
            let lining = |u: f32, y: f32, d: f32| foot + along * u + outward * d + Vec3::Y * y;
            let a = a.max(-span);
            let b = b.min(span);
            let lower = 0.036;
            let wall_tone = rgb(0x51453f);
            let al = vert(lining(a, lower, inner - 0.011), soot, 0.);
            let bl = vert(lining(b, lower, inner - 0.011), soot, 0.);
            let ah = vert(lining(a, top - 0.012, inner - 0.011), wall_tone, 0.);
            let bh = vert(lining(b, top - 0.012, inner - 0.011), wall_tone, 0.);
            g.tri([al, bl, bh]);
            g.tri([al, bh, ah]);
            g.quad(
                ah.position,
                bh.position,
                lining(b, top + 0.003, inner + 0.033),
                lining(a, top + 0.003, inner + 0.033),
                rgb(0x75655b),
            );
        }
    }
    // The weathered front lip falls away toward the valley. Both jambs rake
    // into it, carrying the chipped stone and the soot lining down together.
    for mesh in crown.meshes() {
        for triangle in mesh.indices.as_chunks::<3>().0 {
            let lowered = triangle.map(|index| {
                let mut v = mesh.vertices[index as usize];
                let p = v.position - foot;
                v.position.y -= 0.085
                    * crate::terrain::smooth(-0.13, 0.33, p.z)
                    * crate::terrain::smooth(0.033, 0.183, p.y);
                v
            });
            scene.tri(lowered);
        }
    }
}

fn chimney_flashing(g: &mut Geometry, s: Site, left: f32, z: f32, depth: f32) {
    let roof = super::cottage_roof(s);
    let on_roof = |x: f32, z: f32, lift: f32| {
        let relative = s.p(x, 0., z) - roof.base;
        roof.point(relative.dot(roof.along), relative.dot(roof.across)) + Vec3::Y * lift
    };
    let edge = (roof.base - s.0).x + roof.half_length - 0.002;
    let back = z - depth * 0.52;
    let front = z + depth * 0.48;
    let lead = rgb(0x998776);
    let hem = rgb(0xb49e86);
    for (near, side) in [(back - 0.010, -1.), (front + 0.018, 1.)] {
        let a = on_roof(left - 0.047, near, 0.126);
        let b = on_roof(edge, near, 0.126);
        let formed = [
            (0., 0.097, 0.106),
            (0.32, 0.134, 0.112),
            (0.74, 0.123, 0.121),
            (1., 0.093, 0.109),
        ];
        let strip = |(mix, out, lift): (f32, f32, f32)| {
            let x = left - 0.055 + (edge - left + 0.047) * mix;
            on_roof(x, near + side * out, lift)
        };
        for pair in formed.windows(2) {
            let (first, next) = (pair[0], pair[1]);
            let d = strip(first);
            let c = strip(next);
            g.quad(
                a.lerp(b, first.0),
                a.lerp(b, next.0),
                c,
                d,
                tint(lead, 0.96 + 0.10 * first.0),
            );
            g.quad(c, d, d - Vec3::Y * 0.011, c - Vec3::Y * 0.011, hem);
        }
        g.quad(
            a,
            b,
            b + Vec3::Y * 0.067,
            a + Vec3::Y * 0.067,
            rgb(0x907a67),
        );
        g.quad(
            a + Vec3::Y * 0.065,
            b + Vec3::Y * 0.065,
            b + vec3(0., 0.078, -side * 0.018),
            a + vec3(0., 0.078, -side * 0.018),
            hem,
        );
    }
    // Short interlocked soakers rise in steps on either side of the ridge.
    for (from, to) in [
        (back, back * 0.47),
        (back * 0.47 - 0.016, 0.016),
        (-0.012, front + 0.010),
    ] {
        let a = on_roof(left - 0.014, from, 0.121);
        let b = on_roof(left - 0.014, to, 0.121);
        let c = on_roof(left - 0.112, to, 0.112);
        let d = on_roof(left - 0.099, from, 0.112);
        g.quad(a, b, c, d, lead);
        let seam = a.y.max(b.y) + 0.094;
        let high_a = vec3(a.x, seam, a.z);
        let high_b = vec3(b.x, seam - 0.006, b.z);
        g.quad(a, b, high_b, high_a, rgb(0x978875));
        g.quad(
            high_a,
            high_b,
            high_b + vec3(0.022, 0.012, 0.),
            high_a + vec3(0.022, 0.012, 0.),
            hem,
        );
    }
}

pub(super) fn barrel(g: &mut Geometry, s: Site, near: Vec3, rng: &mut Rng) {
    let o = vec3(near.x, s.ground(near) - 0.015, near.z);
    let levels = [
        (0., 0.222),
        (0.075, 0.244),
        (0.22, 0.278),
        (0.411, 0.291),
        (0.60, 0.280),
        (0.74, 0.251),
        (0.789, 0.240),
    ];
    let point = |angle: f32, y: f32, r: f32| o + vec3(angle.cos() * r, y, angle.sin() * r);
    const STAVES: usize = 17;
    for i in 0..STAVES {
        let a = TAU * i as f32 / STAVES as f32 + 0.005;
        let b = TAU * (i + 1) as f32 / STAVES as f32 - 0.005;
        let c = mix(rgb(0xb8804b), rgb(0xd3a26b), rng.range(0.1, 0.94));
        let axis_base = point((a + b) * 0.5, 0.42, 0.27);
        g.wood(axis_base, Vec3::Y, |g| {
            for layer in levels.windows(2) {
                let ((y, r), (yy, rr)) = (layer[0], layer[1]);
                let normal = vec3(
                    ((a + b) * 0.5).cos(),
                    -(rr - r) / (yy - y),
                    ((a + b) * 0.5).sin(),
                );
                g.quad(
                    point(a, y, r),
                    point(b, y, r),
                    point(b, yy, rr),
                    point(a, yy, rr),
                    lit(c, normal),
                );
            }
            g.quad(
                point(a, 0.789, 0.240),
                point(b, 0.789, 0.240),
                point(b, 0.789, 0.219),
                point(a, 0.789, 0.219),
                lit(c, Vec3::Y),
            );
            g.quad(
                point(a, 0.789, 0.219),
                point(b, 0.789, 0.219),
                point(b, 0.755, 0.219),
                point(a, 0.755, 0.219),
                tint(c, 0.83),
            );
        });
    }
    let stave_radius = |y: f32| {
        let band = levels
            .windows(2)
            .find(|pair| (pair[0].0..=pair[1].0).contains(&y))
            .unwrap();
        let ((a, r), (b, s)) = (band[0], band[1]);
        r + (s - r) * (y - a) / (b - a)
    };
    for (yc, h) in [(0.137, 0.050), (0.624, 0.057), (0.748, 0.024)] {
        let lo = yc - h * 0.5;
        let hi = yc + h * 0.5;
        let lower = stave_radius(lo) + 0.004;
        let upper = stave_radius(hi) + 0.005;
        for i in 0..STAVES {
            let a = TAU * i as f32 / STAVES as f32;
            let b = TAU * (i + 1) as f32 / STAVES as f32;
            let angle = (a + b) * 0.5;
            let n = vec3(angle.cos(), 0., angle.sin());
            let c = mix(
                rgb(0x798279),
                rgb(0x989b86),
                0.38 + 0.26 * (angle * 2.0 + yc * 4.).cos(),
            );
            g.quad(
                point(a, lo, lower),
                point(b, lo, lower),
                point(b, hi, upper),
                point(a, hi, upper),
                lit(c, n),
            );
            g.quad(
                point(a, hi, upper),
                point(b, hi, upper),
                point(b, hi + 0.004, upper - 0.003),
                point(a, hi + 0.004, upper - 0.003),
                lit(c, n + Vec3::Y),
            );
        }
        if h > 0.035 {
            let angle = 1.73 + yc * 0.45;
            let front = stave_radius(yc) + 0.010;
            let c = rgb(0x8b8e79);
            g.quad(
                point(angle - 0.14, lo + 0.002, lower + 0.005),
                point(angle + 0.14, lo + 0.002, lower + 0.005),
                point(angle + 0.14, hi, upper + 0.005),
                point(angle - 0.14, hi, upper + 0.005),
                lit(c, Vec3::Z),
            );
            for dx in [-0.075, 0.067] {
                let pos = point(angle + dx, yc, front);
                let out = vec3((angle + dx).cos(), 0., (angle + dx).sin());
                g.branch(pos, pos + out * 0.007, 0.009, 0.007, rgb(0x9d9b84));
            }
        }
    } // Fit the lid planks to the circular croze with a bowed polygonal perimeter.
    let r = 0.225;
    let y = 0.762;
    for i in 0..13 {
        let a = -r + 2. * r * i as f32 / 13.;
        let b = -r + 2. * r * (i + 1) as f32 / 13.;
        let za = (r * r - a * a).max(0.).sqrt();
        let zb = (r * r - b * b).max(0.).sqrt();
        let q = |x, z| o + vec3(x, y, z);
        let c = if (i / 3) % 2 == 0 {
            rgb(0xba8e59)
        } else {
            rgb(0xca9d68)
        };
        g.wood(o + vec3((a + b) * 0.5, y, 0.), Vec3::Z, |g| {
            let top = lit(c, Vec3::Y);
            if i == 0 {
                g.face(q(a, 0.), q(b, -zb), q(b, zb), top);
            } else if i == 12 {
                g.face(q(a, -za), q(b, 0.), q(a, za), top);
            } else {
                g.quad(q(a, -za), q(b, -zb), q(b, zb), q(a, za), top);
            }
        });
    }
    g.branch(
        o + vec3(0.094, y, 0.044),
        o + vec3(0.094, y + 0.012, 0.044),
        0.030,
        0.029,
        rgb(0x9b744b),
    );
}

pub(super) fn wood_store(g: &mut Geometry, s: Site, rng: &mut Rng) {
    let back = -0.60;
    let front = 1.12;
    let outer = 3.08;
    for z in [back + 0.04, front - 0.04] {
        let foot = s.p(outer - 0.10, 0., z);
        let base = s.ground(foot) - 0.04;
        vertical(
            g,
            vec3(foot.x, base, foot.z),
            s.0.y + 1.035 - base,
            0.106,
            0.117,
            0xb18655,
        );
        hewn(
            g,
            s.p(1.91, 1.64, z),
            s.p(outer + 0.015, 1.05, z),
            0.117,
            0.116,
            rgb(0xa77a4d),
        );
        hewn(
            g,
            s.p(outer - 0.10, 0.75, z),
            s.p(outer - 0.39, 1.19, z),
            0.074,
            0.079,
            rgb(0xb68d5c),
        );
    }
    hewn(
        g,
        s.p(outer - 0.1, 1.04, back - 0.08),
        s.p(outer - 0.1, 1.04, front + 0.09),
        0.12,
        0.125,
        rgb(0xb08651),
    );
    let lean = Roof {
        base: s.p(1.85, 1.075, (back + front) * 0.5),
        along: Vec3::Z,
        across: Vec3::X,
        half_length: (front - back) * 0.5 + 0.13,
        run: 1.28,
        rise: 0.69,
    };
    roof::single_slope(g, lean, rng);
    let bearings = [back + 0.17, 0.47, front - 0.19];
    let mut bed = f32::NEG_INFINITY;
    for z in bearings {
        for x in [2.06, 2.80] {
            let at = s.p(x, 0., z);
            bed = bed.max(s.ground(at) - s.0.y + 0.025);
        }
    }
    for z in bearings {
        for x in [2.08, 2.82] {
            let at = s.p(x, 0., z);
            let low = s.ground(at) - s.0.y - 0.056;
            g.masonry(
                s.p(x, (low + bed) * 0.5, z),
                vec3(0.255, bed - low + 0.016, 0.239),
                rgb(0xb1a38b),
                0.037,
            );
        }
        hewn(
            g,
            s.p(1.99, bed + 0.041, z),
            s.p(outer - 0.11, bed + 0.041, z),
            0.126,
            0.085,
            rgb(0xa78b69),
        );
    }
    for row in 0..3 {
        for k in 0..4 - row {
            let x = 2.056 + k as f32 * 0.247 + row as f32 * 0.127;
            let y = bed + 0.20 + row as f32 * 0.215;
            let r = rng.range(0.117, 0.137);
            let a = s.p(
                x + rng.range(-0.033, 0.032),
                y + rng.range(-0.019, 0.018),
                if x < 2.54 {
                    0.39 + rng.range(0.01, 0.12)
                } else {
                    back + rng.range(0.08, 0.25)
                },
            );
            let b = s.p(x, y, front - rng.range(-0.008, 0.18));
            billet(g, a, b, r, row == 2, rng);
        }
    }
}

fn billet(g: &mut Geometry, a: Vec3, b: Vec3, radius: f32, split: bool, rng: &mut Rng) {
    let axis = (b - a).normalize();
    let right = Vec3::Y.cross(axis).normalize();
    let up = axis.cross(right);
    let phase = rng.range(-0.30, 0.33);
    let seed = rng.unit() * 10.;
    let bark = mix(rgb(0x98764d), rgb(0xb39361), rng.unit());
    let heart = mix(rgb(0xe8bd81), rgb(0xd6ad77), rng.unit());
    let angle = |k: usize| TAU * (k % 11) as f32 / 11. + phase;
    let growth = |k: usize| {
        let t = angle(k);
        let spread = 1. + 0.039 * (k as f32 * 2.3 + seed).sin() + 0.018 * (k as f32 * 4.6).cos();
        let y = if split { t.sin().min(0.29) } else { t.sin() };
        (right * t.cos() + up * y) * spread
    };
    let knot = right * 0.009 * (seed * 1.8).sin() + up * 0.008 * (seed + 0.3).cos();
    let along = |k: usize, t: f32| {
        a.lerp(b, t)
            + growth(k) * radius * (0.91 + 0.09 * t)
            + knot * (std::f32::consts::PI * t).sin()
    };
    g.wood((a + b) * 0.5, axis, |g| {
        for j in 0..11 {
            let c = if split && angle(j).sin() > 0.36 && angle(j + 1).sin() > 0.36 {
                mix(heart, bark, 0.23)
            } else {
                tint(bark, 0.96 + 0.045 * (seed + j as f32 * 2.5).cos())
            };
            let n = ((growth(j + 1) - growth(j)).cross(axis)).normalize_or_zero();
            for (t, nt) in [(0., 0.47), (0.47, 1.)] {
                g.quad(
                    along(j, t),
                    along(j + 1, t),
                    along(j + 1, nt),
                    along(j, nt),
                    lit(c, n),
                );
            }
        }
    });
    // Pith is off centre and the cut slightly slants. Split upper billets have
    // a flat face where the wedge passed through the trunk.
    let pith = b + knot * 0.7 + axis * 0.005;
    for j in 0..11 {
        let rim = |i| b + growth(i) * radius + axis * (0.006 + 0.008 * growth(i).x);
        let inner = |i| pith.lerp(rim(i), 0.865);
        g.quad(rim(j), rim(j + 1), inner(j + 1), inner(j), lit(bark, axis));
        let i0 = inner(j);
        let i1 = inner(j + 1);
        let c = lit(heart, axis + Vec3::Y * 0.24);
        g.face(pith, i0, i1, c);
        // Short dim arcs imply annual rings without a repeated target pattern.
        let angle = angle(j);
        if (angle + seed).sin() > -0.28 {
            for r in [0.43, 0.69] {
                let a = pith.lerp(i0, r) + axis * 0.001;
                let b = pith.lerp(i1, r) + axis * 0.001;
                let a0 = pith.lerp(i0, r + 0.022) + axis * 0.001;
                let b0 = pith.lerp(i1, r + 0.022) + axis * 0.001;
                g.quad(a, b, b0, a0, tint(c, 0.88));
            }
        }
    }
    let radial = right * (0.16 + 0.39 * phase) - up * 0.80;
    g.face(
        pith + radial * radius * 0.19 + axis * 0.002,
        pith + (radial * 0.96 - right * 0.034) * radius + axis * 0.006,
        pith + (radial * 0.98 + right * 0.023) * radius + axis * 0.006,
        rgb(0xac8656),
    );
}
