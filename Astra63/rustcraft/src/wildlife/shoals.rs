use super::*;
use glam::Vec2;

#[derive(Clone, Copy)]
struct Colors {
    back: u32,
    belly: u32,
    bar: u32,
    fin: u32,
}

const POPPY: Colors = Colors {
    back: 0xff8b40,
    belly: 0xffd683,
    bar: 0xfff9d5,
    fin: 0xf64c29,
};
const BLUE: Colors = Colors {
    back: 0x2980df,
    belly: 0x51d1ee,
    bar: 0x192b67,
    fin: 0xffc029,
};
const LEMON: Colors = Colors {
    back: 0xffd631,
    belly: 0xfff297,
    bar: 0x214a6b,
    fin: 0xff8b24,
};

#[derive(Clone, Copy)]
struct School {
    home: Vec3,
    radius: Vec2,
    phase: f32,
    rate: f32,
    colors: Colors,
    count: usize,
}

const LAGOON: &[School] = &[
    School {
        home: Vec3::new(7.4, 28.5, 25.08),
        radius: Vec2::new(3.75, 2.45),
        phase: -2.14,
        rate: 0.275,
        colors: POPPY,
        count: 5,
    },
    School {
        home: Vec3::new(-16.55, 29.9, 6.05),
        radius: Vec2::new(3.8, 2.45),
        phase: -1.92,
        rate: 0.253,
        colors: LEMON,
        count: 4,
    },
    School {
        home: Vec3::new(11.3, 30.05, 32.1),
        radius: Vec2::new(2.35, 1.35),
        phase: 0.89,
        rate: 0.29,
        colors: BLUE,
        count: 3,
    },
    School {
        home: Vec3::new(-1., 29.3, 10.5),
        radius: Vec2::new(3.75, 2.5),
        phase: 2.64,
        rate: 0.197,
        colors: BLUE,
        count: 4,
    },
    School {
        home: Vec3::new(-20., 28.4, -7.5),
        radius: Vec2::new(2.8, 4.25),
        phase: 1.19,
        rate: 0.315,
        colors: POPPY,
        count: 4,
    },
];

// Offset along the path, distance to the inside or outside, depth, scale.
const FORMATION: &[(f32, f32, f32, f32)] = &[
    (0., 0., 0., 1.14),
    (-0.41, -0.8, 0.41, 0.91),
    (0.44, 0.67, -0.34, 0.96),
    (-0.75, 0.69, -0.28, 0.84),
    (0.99, -0.50, 0.57, 0.79),
];

pub(super) fn swim(w: &World, eye: Vec3, t: f32, out: &mut Vec<Vertex>) {
    if (eye.y - 29.).abs() > 40. {
        return;
    }
    for &school in LAGOON {
        school.draw(w, eye, t, out);
    }
    // A few dispersed schools in the outer channels. Only use patches with
    // room for a complete circuit, so they cannot appear out of a cliff.
    for gz in -4i32..4 {
        for gx in -4i32..4 {
            let x = gx * 32 + 16;
            let z = gz * 32 + 16;
            let home = Vec3::new(x as f32, 29.55, z as f32);
            if (x.abs() <= 32 && (-20..=48).contains(&z)) || eye.distance_squared(home) > 45. * 45.
            {
                continue;
            }
            if (x - 5..=x + 5)
                .any(|i| (z - 5..=z + 5).any(|j| !water(w, i, 29, j) || !water(w, i, 30, j)))
            {
                continue;
            }
            let variant = (gx + gz * 2).rem_euclid(3) as usize;
            School {
                home,
                radius: Vec2::new(3.25, 2.7),
                phase: (gx * 11 + gz * 3) as f32,
                rate: 0.215 + variant as f32 * 0.04,
                colors: [POPPY, LEMON, BLUE][variant],
                count: 3,
            }
            .draw(w, eye, t, out);
        }
    }
}

#[inline]
fn water(w: &World, x: i32, y: i32, z: i32) -> bool {
    matches!(w.get(IVec3::new(x, y, z)), Block::Water | Block::Kelp)
}

/// Bend the cruise path around piles, then raise it gently over sandbars.
/// The final envelope test also catches freshly placed or drained blocks.
fn clearance(w: &World, mut p: Vec3, size: f32) -> Option<Vec3> {
    let margin = 0.65 * size;
    let mut point = Vec2::new(p.x, p.z);
    for _ in 0..2 {
        let mut adjust = Vec2::ZERO;
        let mut floor = p.y;
        for z in (point.y - 1.75).floor() as i32..=(point.y + 1.75).floor() as i32 {
            for x in (point.x - 1.75).floor() as i32..=(point.x + 1.75).floor() as i32 {
                let corner = Vec2::new(x as f32, z as f32);
                let d = point - point.clamp(corner, corner + Vec2::ONE);
                let distance = d.length();
                if distance > 1.75 {
                    continue;
                }
                if !water(w, x, 30, z) {
                    let away = (point - corner - Vec2::splat(0.5)).normalize_or_zero();
                    adjust += away * (1.25 * smooth((1.75 - distance) / 1.75));
                    continue;
                }
                let bottom = (p.y - margin).floor() as i32;
                for y in (bottom..30).rev() {
                    if !water(w, x, y, z) {
                        let gap = (distance - margin * 1.42).max(0.);
                        floor = floor.max(y as f32 + 1.025 + margin - 2.2 * gap);
                        break;
                    }
                }
            }
        }
        p.y = floor;
        if adjust.length_squared() < 0.0001 {
            break;
        }
        point += adjust.clamp_length_max(1.1);
    }
    p.x = point.x;
    p.z = point.y;
    p.y = p.y.min(31. - margin - 0.01);
    let lo = (p - Vec3::splat(margin)).floor().as_ivec3();
    let hi = (p + Vec3::splat(margin)).floor().as_ivec3();
    for y in lo.y..=hi.y {
        for z in lo.z..=hi.z {
            for x in lo.x..=hi.x {
                if !water(w, x, y, z) {
                    return None;
                }
            }
        }
    }
    Some(p)
}

impl School {
    fn draw(self, w: &World, eye: Vec3, t: f32, out: &mut Vec<Vertex>) {
        if eye.distance_squared(self.home) > 45. * 45. {
            return;
        }
        for &(along, lateral, depth, scale) in &FORMATION[..self.count] {
            let phase = self.phase + along * 7.9;
            let theta = self.phase + t * self.rate + along + 0.063 * (t * 1.15 + phase).sin();
            let (s, c) = theta.sin_cos();
            let track = self.radius + Vec2::splat(lateral);
            let height = t * 0.66 + phase;
            let mut p =
                self.home + Vec3::new(track.x * s, depth + 0.18 * height.sin(), track.y * c);
            let velocity = Vec3::new(track.x * c, 0.31 * height.cos(), -track.y * s);
            let distance = eye.distance(p);
            let size = scale * smooth((41. - distance) / 9.);
            if size < 0.04 {
                continue;
            }
            // Veer away from a swimmer rather than passing through the eye.
            let separation = p - eye;
            if distance < 2.2 {
                let side = velocity.cross(Vec3::Y).normalize();
                let away = (separation + side * (0.18 + 0.10 * phase.sin())).normalize_or_zero();
                p += away * smooth((2.2 - distance) / 1.5);
            }
            let Some(center) = clearance(w, p, size) else {
                continue;
            };
            if center.distance_squared(eye) < 0.54 * size * size {
                continue;
            }
            let beat = t * (9.8 + 1.65 * scale) + phase;
            let forward = Mat3::from_rotation_y(0.052 * beat.sin()) * velocity;
            let pose = Pose::facing(center, forward, size, 0.084 * (t * 2.1 + phase).sin());
            fish(
                pose,
                beat,
                self.colors,
                center.distance_squared(eye) < 17. * 17.,
                out,
            );
        }
    }
}

fn fish(body: Pose, t: f32, colors: Colors, close: bool, out: &mut Vec<Vertex>) {
    let Colors {
        back,
        belly,
        bar,
        fin,
    } = colors;
    // Countershaded stepped body and snout, with a pale or dark shoulder bar.
    body.block(out, [0.0, 0.045, 0.], [0.385, 0.235, 0.245], back);
    body.block(out, [0.0, -0.108, 0.], [0.368, 0.093, 0.23], belly);
    body.block(out, [0.271, 0.006, 0.], [0.196, 0.24, 0.210], back);
    body.block(out, [0.383, -0.021, 0.], [0.062, 0.115, 0.147], belly);
    body.block(out, [-0.214, 0.0, 0.], [0.132, 0.216, 0.182], back);
    body.block(out, [0.12, 0.003, 0.], [0.063, 0.326, 0.252], bar);
    body.block(out, [-0.065, 0.192, 0.], [0.176, 0.077, 0.043], fin);
    if close {
        for sign in [-1., 1.] {
            body.block(
                out,
                [0.302, 0.035, 0.106 * sign],
                [0.060, 0.066, 0.014],
                0x111d32,
            );
            body.block(
                out,
                [0.313, 0.051, 0.114 * sign],
                [0.017, 0.017, 0.005],
                0xfbf7d9,
            );
            let fin_pose = body.hinge(
                [0.071, -0.04, 0.107 * sign],
                Mat3::from_rotation_y(-0.58 * sign)
                    * Mat3::from_rotation_x(0.4 * sign * (t * 0.54).sin()),
            );
            fin_pose.block(out, [-0.027, 0., 0.067 * sign], [0.11, 0.032, 0.15], fin);
        }
    }
    // The narrow tail stock leads the fork, sending a lateral wave aft.
    let stalk = body.hinge(
        [-0.245, 0., 0.],
        Mat3::from_rotation_y(0.30 * (t - 0.68).sin()),
    );
    stalk.block(out, [-0.074, 0., 0.], [0.155, 0.105, 0.101], bar);
    let fork = stalk.hinge(
        [-0.134, 0., 0.],
        Mat3::from_rotation_y(0.59 * (t - 1.5).sin()),
    );
    fork.block(out, [-0.058, 0., 0.], [0.133, 0.16, 0.05], fin);
    for sign in [-1., 1.] {
        fork.block(out, [-0.14, 0.080 * sign, 0.], [0.086, 0.112, 0.037], fin);
    }
}
