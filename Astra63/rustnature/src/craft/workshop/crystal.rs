//! Asymmetric hexagonal terminations growing from a seam of dark host rock.
use super::*;

const AMETHYST: Finish = Finish(0x8c5fdd, Mat::Crystal);
const VIOLET: Finish = Finish(0x6050c7, Mat::Crystal);
const DAWN: Finish = Finish(0xe381e7, Mat::Crystal);
const AQUA: Finish = Finish(0x468cdb, Mat::Crystal);
const HOST: Finish = Finish(0x40354e, Mat::Stone);

fn point(b: &mut Bench, seed: f32, height: f32, radius: f32, c: Finish) {
    let mut rng = Rng::new((seed * 324617.) as u32 + 112);
    let cuts = std::array::from_fn::<_, 6, _>(|_| {
        vec3(
            rng.range(-0.096, 0.096),
            rng.range(0.91, 1.062),
            rng.range(-0.045, 0.046),
        )
    });
    let end = vec3(
        rng.range(-0.36, 0.36) * radius,
        height,
        rng.range(-0.31, 0.25) * radius,
    );
    let p = |i: usize, ring: usize| {
        let k = i % 6;
        let a = k as f32 * PI / 3. + cuts[k].x;
        let normal = vec3(a.sin(), 0., a.cos());
        let r = normal * radius * cuts[k].y;
        let shoulder = 0.769 + cuts[k].z;
        match ring {
            0 => r * 0.716,
            1 => r + Y * height * (0.116 + cuts[k].z * 0.3),
            2 => r * 0.954 + Y * height * (shoulder - 0.019),
            3 => r * 0.921 + Y * height * shoulder,
            _ => end,
        }
    };
    for i in 0..6 {
        let hue = c.tint(rng.range(0.88, 1.113));
        let poly = |b: &mut Bench, points: [Vec3; 3], k: usize, polish: f32| {
            let [a, d, e] = points;
            let mut n = (d - a).cross(e - a).normalize();
            if n.dot((a + d + e).with_y(0.)) < 0. {
                n = -n;
            }
            let tint = hue.tint(polish);
            let data = vec4(seed, 0., 0., 0.);
            let color = if k == 2 { tint.tint(1.115) } else { tint };
            let [u, v, w] = points.map(|pt| {
                let along = vec3(n.z, 0., -n.x).normalize().dot(pt) / (radius * 4.);
                color.vertex(pt, n, vec2(along, pt.y / height)).data(data)
            });
            b.m.tri(u, v, w);
        };
        for ring in 0..4 {
            let [a, d, e, f] = [
                p(i, ring),
                p(i + 1, ring),
                p(i + 1, ring + 1),
                p(i, ring + 1),
            ];
            let light = [0.53, 1., 1.14, 1.062][ring];
            poly(b, [a, d, e], ring, light);
            if ring < 3 {
                poly(b, [a, e, f], ring, light);
            }
        }
        let (r, s) = (p(i, 0), p(i + 1, 0));
        b.m.face(O, s, r, HOST.color(), HOST.1);
    }
}

fn stone(b: &mut Bench, p: Vec3, r: Vec3, seed: f32, c: Finish) {
    b.m.rock(p, r, ry(seed * 0.301), seed, c.color(), c.1);
}
pub(super) fn make(b: &mut Bench) {
    let mut rng = Rng::new(654719);
    // A weathered matrix along the bottom keeps every stem grounded.
    stone(b, Y * 0.046, vec3(0.196, 0.059, 0.157), 1.727, HOST);
    for i in 0..27 {
        let a = (i as f32 + 0.167) * 2.4;
        let dir = vec3(a.cos(), 0., a.sin());
        let r = rng.range(0.037, 0.071);
        let height = r * rng.range(0.57, 1.12);
        let offset = dir * vec3(0.171, 0., 0.136) * rng.range(0.68, 1.12);
        stone(
            b,
            offset + Y * 0.797 * height,
            vec3(r, height, r * 0.82),
            rng.range(0.19, 5.37),
            HOST.tint(rng.range(0.79, 1.61)),
        );
    }
    for (i, (x, z, h, r, tip_x, tip_z, c)) in [
        (-0.017, -0.016, 0.406, 0.079, -0.079, -0.118, AMETHYST),
        (0.072, 0.013, 0.299, 0.061, 0.486, -0.061, VIOLET),
        (-0.066, 0.053, 0.253, 0.053, -0.561, 0.226, DAWN),
        (-0.076, -0.047, 0.274, 0.054, -0.587, -0.416, AQUA),
        (0.076, -0.051, 0.26, 0.057, 0.173, -0.68, DAWN),
        (0.024, 0.081, 0.207, 0.043, 0.058, 0.59, AQUA),
    ]
    .into_iter()
    .enumerate()
    {
        let root = vec3(x, 0.067, z);
        let rot = Quat::from_rotation_arc(Y, vec3(tip_x, 1., tip_z).normalize());
        b.at(root, rot * ry(i as f32 * 0.547 + 0.07), |b| {
            point(b, 0.487 + i as f32 * 1.2, h, r, c)
        });
    }
    for i in 0..25 {
        let a = i as f32 * 2.39996;
        let d = vec3(a.sin(), 0., a.cos());
        let p = d * vec3(0.131, 0., 0.103) * rng.range(0.87, 1.23) + Y * 0.066;
        let axis = (Y + d * rng.range(0.13, 1.64)).normalize();
        let h = rng.range(0.039, 0.137);
        let r = h * rng.range(0.191, 0.361);
        let c = [VIOLET, DAWN, AMETHYST, AMETHYST, AQUA][i % 5];
        b.at(p, Quat::from_rotation_arc(Y, axis) * ry(a), |b| {
            point(b, rng.range(0.01, 21.), h, r, c)
        });
        if i % 3 != 0 {
            let base = d * vec3(0.159, 0., 0.124);
            for _ in 0..3 {
                let r = rng.range(0.006, 0.015);
                let p = base
                    + vec3(
                        rng.range(-0.014, 0.014),
                        rng.range(0.055, 0.082),
                        rng.range(-0.013, 0.013),
                    );
                b.at(p, ry(a) * rz(3.5 * p.z) * rx(rng.range(-0.81, 0.81)), |b| {
                    b.block(O, Vec3::splat(r * 1.75), r * 0.097, BRASS);
                });
            }
        }
    }
}
