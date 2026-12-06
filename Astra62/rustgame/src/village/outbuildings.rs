use super::craft::{Site, hewn, iron, oval_ring, vertical};
use super::roof::{self, Roof};
use crate::geometry::{Finish, Geometry, Rng, lit, mix, rgb, tint, vert};
use crate::terrain::smooth;
use macroquad::prelude::*;

pub(super) fn shed(g: &mut Geometry, s: Site, rng: &mut Rng) {
    let (w, d) = (1.16, 0.92);
    let eave = 1.86;
    let door_top = 1.50;
    let vent_base = 2.105;
    let vent_half = 0.185;
    let vent_rise = 0.231;
    super::foundation(g, s, w, d, true, rng);
    let boards = |r: &mut Rng, u: f32| {
        mix(
            rgb(0xb58c60),
            rgb(0xceb087),
            (r.range(0.08, 0.78) + 0.13 * (4. * u).sin()).clamp(0., 1.),
        )
    };
    for sign in [-1., 1.] {
        let z = d * sign;
        let plane = z - sign * 0.035;
        let timber_y = eave + 0.13;
        g.faced_block(
            s.p(0., (timber_y + 0.12) * 0.5, z - sign * 0.160),
            vec3(2. * w - 0.05, timber_y - 0.12, 0.09),
            rgb(0x816d54),
            Finish::Timber,
        );
        let summit = eave + 0.90;
        g.surfaced(Finish::Timber, |g| {
            g.face(
                s.p(-w, timber_y, z - sign * 0.095),
                s.p(0., summit, z - sign * 0.095),
                s.p(w, timber_y, z - sign * 0.095),
                rgb(0x9a7952),
            )
        });
        let mut a = -w + 0.02;
        while a < w - 0.04 {
            let mut b = (a + rng.range(0.134, 0.182)).min(w - 0.02);
            for jamb in [-0.595, -vent_half, 0., vent_half, 0.625] {
                if sign > 0. && a < jamb - 0.004 && b > jamb - 0.003 {
                    b = jamb;
                }
            }
            let u = (a + b) * 0.5;
            let low = if sign > 0. && u > -0.595 && u < 0.625 {
                door_top + 0.013
            } else {
                0.10 + rng.range(-0.016, 0.019)
            };
            let y0 = timber_y + (summit - timber_y) * (1. - a.abs() / w);
            let y1 = timber_y + (summit - timber_y) * (1. - b.abs() / w);
            let color = boards(rng, u);
            let aa = s.p(a + 0.002, low, plane + sign * 0.030);
            let bb = s.p(b - 0.002, low, plane + sign * 0.030);
            let cc = s.p(b - 0.002, y1, plane + sign * 0.030);
            let dd = s.p(a + 0.002, y0, plane + sign * 0.030);
            let weather = if sign > 0. {
                (0.96 * bell(u, -0.965, 0.215)).max(0.76 * bell(u, 0.914, 0.149))
            } else {
                0.38 + 0.40 * bell(u, -0.52, 0.47)
            };
            g.wood((aa + cc) * 0.5, Vec3::Y, |g| {
                let mut face = |aa: Vec3, bb: Vec3, cc: Vec3, dd: Vec3| {
                    clad_face(g, [aa, bb, cc, dd], color, Vec3::Z * sign, s.0.y, weather);
                    g.quad(
                        aa,
                        aa - Vec3::Z * sign * 0.030,
                        dd - Vec3::Z * sign * 0.030,
                        dd,
                        lit(color, -Vec3::X),
                    );
                };
                if sign > 0. && u.abs() < vent_half {
                    let at_y = |p: Vec3, y: f32| vec3(p.x, s.0.y + y, p.z);
                    let shoulder = |x: f32| vent_base + vent_rise * (1. - x.abs() / vent_half);
                    face(aa, bb, at_y(cc, vent_base), at_y(dd, vent_base));
                    face(at_y(aa, shoulder(a)), at_y(bb, shoulder(b)), cc, dd);
                } else {
                    face(aa, bb, cc, dd);
                }
            });
            a = b;
        }
        hewn(
            g,
            s.p(-w - 0.058, eave + 0.065, z),
            s.p(w + 0.058, eave + 0.065, z),
            0.157,
            0.123,
            rgb(0xae875b),
        );
        for side in [-1., 1.] {
            vertical(
                g,
                s.p(side * (w - 0.022), 0.075, z),
                eave,
                0.118,
                0.137,
                0xa77f54,
            );
            hewn(
                g,
                s.p(side * (w + 0.01), eave + 0.08, z),
                s.p(0., summit + 0.015, z),
                0.14,
                0.125,
                rgb(0xbb9161),
            );
        }
    }
    for side in [-1., 1.] {
        let x = side * w;
        g.faced_block(
            s.p(x - side * 0.08, 1.00, 0.),
            vec3(0.11, 1.78, 1.8),
            rgb(0x89755c),
            Finish::Timber,
        );
        let mut z0 = -d + 0.029;
        while z0 < d - 0.035 {
            let mut z1 = (z0 + rng.range(0.14, 0.19)).min(d - 0.027);
            for jamb in [-0.335, 0.235] {
                if side < 0. && z0 < jamb - 0.004 && z1 > jamb - 0.04 {
                    z1 = jamb;
                }
            }
            let z = (z0 + z1) * 0.5;
            let alt = 0.105 + rng.range(-0.019, 0.014);
            let c = boards(rng, z);
            let weather = 0.31 + 0.63 * bell(z, 0.43 * side, 0.30);
            let mut board = |low, high| {
                let normal = Vec3::X * side;
                let aa = s.p(x, low, z0 + 0.003) + normal * 0.034;
                let bb = s.p(x, low, z1 - 0.003) + normal * 0.034;
                let cc = s.p(x, high, z1 - 0.003) + normal * 0.034;
                let dd = s.p(x, high, z0 + 0.003) + normal * 0.034;
                g.wood((aa + cc) * 0.5, Vec3::Y, |g| {
                    clad_face(g, [aa, bb, cc, dd], c, normal, s.0.y, weather);
                    let back = normal * -0.051;
                    g.quad(aa, aa + back, dd + back, dd, lit(c, -Vec3::Z));
                    g.quad(bb, cc, cc + back, bb + back, lit(c, Vec3::Z));
                    g.quad(dd, dd + back, cc + back, cc, lit(c, Vec3::Y));
                    g.quad(aa, bb, bb + back, aa + back, lit(c, -Vec3::Y));
                });
            };
            if side < 0. && (-0.335..0.235).contains(&z) {
                board(alt, 0.835);
                board(1.471, eave + 0.081);
            } else {
                board(alt, eave + 0.081);
            }
            z0 = z1;
        }
    }
    let roof = Roof {
        base: s.p(0., eave + 0.042, -0.016),
        along: Vec3::Z,
        across: Vec3::X,
        half_length: 1.188,
        run: 1.43,
        rise: 0.99,
    };
    roof::lay(g, roof, true, rng);
    g.faced_block(
        s.p(0.014, 0.79, d - 0.128),
        vec3(1.244, 1.46, 0.047),
        rgb(0x70604c),
        Finish::Timber,
    );
    for (hinge, direction, turn) in [(-0.593, 1., 0.012_f32), (0.622, -1., 0.102_f32)] {
        let along = vec3(direction * turn.cos(), 0., turn.sin());
        let normal = vec3(-direction * turn.sin(), 0., turn.cos());
        let p = |u: f32, y: f32, out: f32| s.p(hinge, y, d - 0.051) + along * u + normal * out;
        // The outside boards have oxidised to silver. Sheltered door planks
        // retain more honey colour, with deep shadow only at the meeting stile.
        for i in 0..4 {
            let a = 0.004 + i as f32 * 0.146;
            let b = a + 0.139;
            let c = mix(rgb(0xb78c5b), rgb(0xd6af76), rng.unit());
            let top = door_top - 0.016;
            let low = 0.085 + rng.range(-0.006, 0.006);
            g.wood(p((a + b) * 0.5, 0.78, 0.), Vec3::Y, |g| {
                g.quad(
                    p(a, low, 0.),
                    p(b, low, 0.),
                    p(b, top, 0.),
                    p(a, top, 0.),
                    lit(c, normal),
                );
                for (u, sgn) in [(a, -1.), (b, 1.)] {
                    g.quad(
                        p(u, low, 0.),
                        p(u, top, 0.),
                        p(u, top, -0.053),
                        p(u, low, -0.053),
                        lit(c, along * sgn),
                    );
                }
                g.quad(
                    p(a, low, 0.),
                    p(b, low, 0.),
                    p(b, low, -0.053),
                    p(a, low, -0.053),
                    lit(c, -Vec3::Y),
                );
            });
        }
        for y in [0.31, 1.24] {
            let c = rgb(0x817963);
            hewn(
                g,
                p(0.018, y, -0.008),
                p(0.572, y + 0.002, -0.008),
                0.041,
                0.094,
                rgb(0xb48b58),
            );
            g.quad(
                p(0.012, y - 0.030, 0.017),
                p(0.32, y - 0.014, 0.017),
                p(0.32, y + 0.014, 0.017),
                p(0.012, y + 0.030, 0.017),
                c,
            );
            g.quad(
                p(0.32, y - 0.014, 0.017),
                p(0.37, y - 0.022, 0.017),
                p(0.37, y + 0.022, 0.017),
                p(0.32, y + 0.014, 0.017),
                c,
            );
            g.face(
                p(0.37, y - 0.022, 0.017),
                p(0.405, y, 0.017),
                p(0.37, y + 0.022, 0.017),
                c,
            );
            g.branch(
                p(0.013, y - 0.054, 0.030),
                p(0.013, y + 0.054, 0.030),
                0.019,
                0.019,
                rgb(0x857961),
            );
            for u in [0.065, 0.226, 0.354] {
                iron(g, p(u, y, 0.017), p(u, y, 0.029), 0.011, 0xb4a080);
            }
        }
        // Upright at the free edge stiffens the meeting of the two leaves.
        hewn(
            g,
            p(0.559, 0.093, 0.012),
            p(0.559, door_top - 0.017, 0.012),
            0.043,
            0.038,
            rgb(0xb18b60),
        );
        if direction > 0. {
            let plate = p(0.50, 0.827, 0.015);
            g.block(plate, vec3(0.047, 0.071, 0.020), rgb(0x76684e));
            iron(g, plate, plate + normal * 0.027, 0.021, 0x796f56);
            oval_ring(
                g,
                plate + vec3(0., -0.042, 0.042),
                0.033,
                0.050,
                0.008,
                0x675f4b,
            );
        }
    }
    for xx in [-0.66, 0.69] {
        vertical(g, s.p(xx, 0.075, d + 0.057), 1.48, 0.099, 0.128, 0xac865d);
    }
    hewn(
        g,
        s.p(-0.75, 1.569, d + 0.058),
        s.p(0.775, 1.565, d + 0.058),
        0.158,
        0.127,
        rgb(0xbe986b),
    );
    hewn(
        g,
        s.p(-0.63, 0.063, d + 0.05),
        s.p(0.66, 0.066, d + 0.05),
        0.19,
        0.091,
        rgb(0xb4936e),
    );
    g.masonry(
        s.p(0.02, -0.071, d + 0.24),
        vec3(1.29, 0.164, 0.39),
        rgb(0xb8aa91),
        0.055,
    );
    // Two weather louvres fit the small triangular opening cut in the boards.
    g.face(
        s.p(-vent_half, vent_base, d - 0.078),
        s.p(0., vent_base + vent_rise, d - 0.078),
        s.p(vent_half, vent_base, d - 0.078),
        rgb(0x76644e),
    );
    for side in [-1., 1.] {
        hewn(
            g,
            s.p(side * (vent_half + 0.012), vent_base, d),
            s.p(0., vent_base + vent_rise + 0.016, d),
            0.054,
            0.033,
            rgb(0xb89768),
        );
    }
    hewn(
        g,
        s.p(-vent_half - 0.034, vent_base - 0.005, d + 0.005),
        s.p(vent_half + 0.034, vent_base - 0.005, d + 0.005),
        0.076,
        0.040,
        rgb(0xb09268),
    );
    for y in [0.052, 0.117] {
        let l = vent_half * (1. - y / vent_rise);
        g.wood(s.p(0., vent_base + y, d - 0.022), Vec3::X, |g| {
            g.quad(
                s.p(-l, vent_base + y - 0.013, d - 0.006),
                s.p(l, vent_base + y - 0.013, d - 0.006),
                s.p(l - 0.020, vent_base + y + 0.019, d - 0.044),
                s.p(-l + 0.020, vent_base + y + 0.019, d - 0.044),
                lit(rgb(0xb5986c), Vec3::Y + Vec3::Z),
            )
        });
    }
    // Recessed shadow between the deep side window jambs.
    let xx = -w - 0.015;
    let zz = -0.05;
    g.block(
        s.p(xx + 0.029, 1.14, zz),
        vec3(0.019, 0.64, 0.56),
        rgb(0x638277),
    );
    for dz in [-0.30, 0.30] {
        vertical(
            g,
            s.p(xx - 0.025, 0.82, zz + dz),
            0.68,
            0.095,
            0.071,
            0xb59467,
        );
    }
    for yy in [0.81, 1.50] {
        hewn(
            g,
            s.p(xx - 0.022, yy, zz - 0.35),
            s.p(xx - 0.022, yy, zz + 0.35),
            0.13,
            0.088,
            rgb(0xc29d6d),
        );
    }
    vertical(g, s.p(xx - 0.001, 0.85, zz), 0.61, 0.032, 0.037, 0xad926a);
    crate::creepers::facade(g, s.p(0., 0., d + 0.045), true, |p| s.ground(p));
}

fn bell(value: f32, center: f32, spread: f32) -> f32 {
    let x = (value - center) / spread;
    (-x * x).exp()
}

// Wind-driven rain reaches the skirting and the exposed corners most often.
// Sheltered boards keep their amber colour right across the door heads.
fn clad_face(
    g: &mut Geometry,
    corners: [Vec3; 4],
    base: Color,
    normal: Vec3,
    floor: f32,
    exposure: f32,
) {
    let [a, b, c, d] = corners;
    if exposure < 0.14 || a.y - floor > 1.43 {
        g.quad(a, b, c, d, lit(base, normal));
        return;
    }
    let at = |u: f32, t: f32| a.lerp(b, u).lerp(d.lerp(c, u), t);
    let seed = (a.x + a.z) * 15.8;
    let silver = mix(rgb(0x959c94), rgb(0xbdb8a5), 0.48 + 0.36 * seed.cos());
    let tone = |p: Vec3, u: f32| {
        let h = p.y - floor;
        let limit = 1.15 + 0.34 * seed.sin() + 0.13 * (u * 3. + seed).cos();
        let damp = 1. - smooth(0.19, limit, h);
        let color = mix(base, silver, exposure * (0.10 + 0.85 * damp));
        lit(color, normal)
    };
    for (t, nt) in [(0., 0.12), (0.12, 0.32), (0.32, 0.57), (0.57, 1.)] {
        let vertex = |u, t| {
            let p = at(u, t);
            vert(p, tone(p, u), 0.)
        };
        let p = vertex(0., t);
        let q = vertex(1., t);
        let r = vertex(1., nt);
        let s = vertex(0., nt);
        g.tri([p, q, r]);
        g.tri([p, r, s]);
    }
    if exposure > 0.67 && a.y - floor < 0.30 {
        // One narrow raised fibre at a lower arris; its edge tapers into the wood.
        let du = (b - a).normalize();
        let origin = a.lerp(b, 0.24 + 0.14 * seed.sin()) + normal * 0.0017;
        let lo = origin + Vec3::Y * 0.09;
        let mid = origin + Vec3::Y * (0.27 + 0.041 * seed.cos());
        let hi = origin + du * 0.006 + Vec3::Y * (0.46 + 0.12 * seed.sin());
        let tint = tint(tone(mid, 0.35), 1.07);
        g.face(lo, mid - du * 0.0045, hi, tint);
        g.face(lo, hi, mid + du * 0.0024, tint);
    }
}
