//! Small, articulated animals. Poses are functions of world time, so a capture
//! at a given instant and the playable scene use the same animation.

use crate::{block::Block, mesh::Vertex, world::World};
use glam::{IVec3, Mat3, Vec3};

mod shoals;
#[cfg(test)]
mod tests;

const ANIMAL: u32 = 1 << 26;

/// Append quads in the same winding and corner order as the voxel mesh.
pub fn geometry(world: &World, eye: Vec3, seconds: f32, clock: f32, vertices: &mut Vec<Vertex>) {
    shoals::swim(world, eye, seconds, vertices);
    coral(world, eye, vertices);
    let daylight = smooth((clock - 0.205) * 20.0)
        * smooth((0.803 - clock) * 20.0)
        * smooth((eye.y - 23.) / 5.);
    if daylight > 0.01 {
        gulls(world, eye, seconds, daylight, vertices);
    }
}

fn coral(world: &World, eye: Vec3, out: &mut Vec<Vertex>) {
    // Small colonies in sheltered water. Each fan fits one cell. It retires
    // immediately if a player replaces the water or removes its anchor.
    const FANS: &[(i32, i32, i32, f32, f32)] = &[
        (-4, 28, 19, 0.97, -0.49),
        (-5, 27, 18, 0.57, 0.26),
        (-6, 27, 17, 0.83, -0.9),
        (2, 26, 16, 0.64, 0.41),
        (3, 26, 16, 0.87, 0.97),
        (10, 26, 28, 0.98, 0.29),
        (11, 27, 29, 0.76, -0.77),
        (-15, 27, 5, 0.84, -0.26),
        (-14, 27, 6, 0.52, 0.84),
    ];
    for &(x, y, z, scale, angle) in FANS {
        let p = IVec3::new(x, y, z);
        let anchor = p.as_vec3() + Vec3::new(0.5, 0.001, 0.5);
        if eye.distance_squared(anchor) > 25. * 25.
            || world.get(p) != Block::Water
            || !matches!(
                world.get(p - IVec3::Y),
                Block::Sand | Block::Stone | Block::Sandstone | Block::Gravel | Block::Clay
            )
        {
            continue;
        }
        let size = scale * smooth((25. - eye.distance(anchor)) * 0.2);
        if size < 0.04 {
            continue;
        }
        let fan = Pose {
            center: anchor,
            axes: Mat3::from_rotation_y(angle) * size,
        };
        let stalk = 0xf76c53;
        let tip = 0xffb36f;
        fan.block(out, [0., 0.265, 0.], [0.115, 0.53, 0.126], stalk);
        fan.block(out, [0., 0.66, 0.], [0.071, 0.29, 0.09], tip);
        for sign in [-1., 1.] {
            let h = 0.3 + 0.064 * sign;
            fan.block(out, [0.14 * sign, h, 0.], [0.29, 0.082, 0.09], stalk);
            fan.block(
                out,
                [0.252 * sign, h + 0.1, 0.],
                [0.088, 0.28, 0.082],
                stalk,
            );
            fan.block(
                out,
                [0.308 * sign, h + 0.223, 0.],
                [0.216, 0.072, 0.065],
                stalk,
            );
            fan.block(out, [0.384 * sign, h + 0.30, 0.], [0.063, 0.20, 0.068], tip);
            fan.block(
                out,
                [0.224 * sign, h + 0.35, 0.],
                [0.064, 0.202, 0.059],
                tip,
            );
        }
    }
}

fn smooth(x: f32) -> f32 {
    let t = x.clamp(0., 1.);
    t * t * (3. - 2. * t)
}

/// A local pose with +X along the body, +Y up, +Z to starboard.
#[derive(Clone, Copy)]
struct Pose {
    center: Vec3,
    axes: Mat3,
}

impl Pose {
    fn facing(center: Vec3, velocity: Vec3, scale: f32, roll: f32) -> Self {
        let forward = velocity.normalize();
        let side = forward.cross(Vec3::Y).normalize();
        let axes =
            Mat3::from_cols(forward, side.cross(forward), side) * Mat3::from_rotation_x(roll);
        Self {
            center,
            axes: axes * scale,
        }
    }

    fn hinge(self, at: [f32; 3], rotation: Mat3) -> Self {
        Self {
            center: self.center + self.axes * Vec3::from_array(at),
            axes: self.axes * rotation,
        }
    }

    fn block(self, out: &mut Vec<Vertex>, at: [f32; 3], size: [f32; 3], color: u32) {
        let center = self.center + self.axes * Vec3::from_array(at);
        let x = self.axes.x_axis * (0.5 * size[0]);
        let y = self.axes.y_axis * (0.5 * size[1]);
        let z = self.axes.z_axis * (0.5 * size[2]);
        for (n, right, up) in [(x, -z, y), (y, x, -z), (z, x, y)] {
            let a = n.abs();
            let face = if a.y > a.x && a.y > a.z {
                2 + (n.y < 0.) as u32
            } else if a.z > a.x {
                4 + (n.z < 0.) as u32
            } else {
                (n.x < 0.) as u32
            };
            for (p, u, id) in [(center + n, right, face), (center - n, -right, face ^ 1)] {
                let attr = ANIMAL | (id << 8);
                for (corner, v) in [p - u + up, p - u - up, p + u - up, p + u + up]
                    .into_iter()
                    .enumerate()
                {
                    out.push(Vertex {
                        pos: v.to_array(),
                        attr: attr | (corner as u32) << 11,
                        extra: color,
                    });
                }
            }
        }
    }
}

fn gulls(world: &World, eye: Vec3, t: f32, daylight: f32, out: &mut Vec<Vertex>) {
    // Separate, broad loops high over the channel. The two birds take short
    // bursts of wing beats between banks of gliding flight.
    for (id, phase) in [0.42, 0.83].into_iter().enumerate() {
        let offset = id as f32;
        let a = phase + t * 0.158;
        let (s, c) = a.sin_cos();
        let p = Vec3::new(
            -4. + 17. * c,
            55.5 + offset * 2. + 1.6 * (a * 2.).sin(),
            9. + 13. * s,
        );
        let size = daylight * smooth((82. - eye.distance(p)) / 14.) * (1. - offset * 0.13);
        if size < 0.03 || eye.distance_squared(p) < 1.2 {
            continue;
        }
        let lo = (p - Vec3::splat(1.3)).floor().as_ivec3();
        let hi = (p + Vec3::splat(1.3)).floor().as_ivec3();
        if (lo.y..=hi.y).any(|y| {
            (lo.x..=hi.x)
                .any(|x| (lo.z..=hi.z).any(|z| world.get(IVec3::new(x, y, z)) != Block::Air))
        }) {
            continue;
        }
        let velocity = Vec3::new(-17. * s, 3.2 * (a * 2.).cos(), 13. * c);
        let bird = Pose::facing(p, velocity, size, 0.16 + 0.11 * (a * 3.).sin());
        let flapping = smooth(((t * 1.15 + phase * 3.).sin() - 0.1) * 1.7);
        let beat = 12.6 * t + offset * 4.;
        let wing = 0.19 + 0.56 * beat.sin() * flapping;
        bird.block(out, [0., 0., 0.], [0.53, 0.2, 0.23], 0xeae8d6);
        bird.block(out, [0.28, 0.073, 0.], [0.22, 0.2, 0.2], 0xfff9df);
        bird.block(out, [0.442, 0.04, 0.], [0.145, 0.07, 0.09], 0xf2a431);
        bird.block(out, [-0.34, 0., 0.], [0.21, 0.055, 0.32], 0xa4b4c2);
        for sign in [-1., 1.] {
            let inner = bird.hinge(
                [0.015, 0.05, 0.087 * sign],
                Mat3::from_rotation_x(-sign * wing),
            );
            inner.block(out, [0., 0., 0.255 * sign], [0.32, 0.082, 0.53], 0xeaf2f1);
            let tip_angle = 0.3 + 0.4 * (beat - 1.).sin() * flapping;
            let outer = inner.hinge(
                [0., 0., 0.50 * sign],
                Mat3::from_rotation_x(sign * tip_angle) * Mat3::from_rotation_y(-0.41 * sign),
            );
            outer.block(out, [0., 0., 0.17 * sign], [0.225, 0.057, 0.37], 0xc0cddd);
            outer.block(out, [0., 0., 0.439 * sign], [0.146, 0.045, 0.19], 0x2c3b4d);
            if eye.distance_squared(p) < 256. {
                bird.block(
                    out,
                    [0.315, 0.09, 0.101 * sign],
                    [0.041, 0.047, 0.018],
                    0x1c253c,
                );
            }
        }
    }
}
