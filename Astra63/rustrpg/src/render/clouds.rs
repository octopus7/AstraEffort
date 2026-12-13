//! Generate a seamless, relightable cumulus skyline. The circular atlas stores
//! the front surface normal and optical depth of overlapping ellipsoids. The
//! shader lights it from the current sun/moon rather than baking a time of day.
use crate::game::Rng;
use glam::{Vec3, vec3};
use std::f32::consts::TAU;
use wgpu::*;
const WIDTH: usize = 3072;
const HEIGHT: usize = 512;

#[derive(Default, Clone, Copy)]
struct Column {
    front: f32,
    opacity: f32,
}

struct Bank {
    voxels: Vec<Column>,
    random: Rng,
}
impl Bank {
    fn puff(&mut self, center: Vec3, axes: Vec3) {
        let scale = WIDTH as f32 / TAU;
        let c = center * scale;
        let r = axes * scale;
        let min = (c - r).floor().as_ivec3();
        let max = (c + r).ceil().as_ivec3();
        for y in min.y.max(0)..=max.y.min(HEIGHT as i32 - 1) {
            let dy = (y as f32 - c.y) / r.y;
            for x in min.x..=max.x {
                let dx = (x as f32 - c.x) / r.x;
                let circle = 1. - dx * dx - dy * dy;
                if circle <= 0. {
                    continue;
                }
                let col =
                    &mut self.voxels[y as usize * WIDTH + x.rem_euclid(WIDTH as i32) as usize];
                let depth = c.z + circle.sqrt() * r.z;
                // Smooth the union at seams without rounding off the silhouette.
                let soften = (r.z * 0.23).clamp(1., 5.);
                let close = (soften - (col.front - depth).abs()).max(0.);
                col.front = col.front.max(depth) + close * close * 0.25 / soften;
                col.opacity = (col.opacity + circle.sqrt() * r.z * 0.065).min(1.);
            }
        }
    }
    fn lobes(&mut self, pos: Vec3, r: f32, ratio: f32) {
        self.puff(pos, vec3(1., ratio, 1.) * r);
        let phase = self.random.range(0., TAU);
        for i in 0..10 {
            let angle = phase + i as f32 * 2.40;
            let z = self.random.range(0.16, 0.89);
            let base = (1. - z * z).sqrt();
            let radial = vec3(angle.cos() * base, angle.sin() * base * ratio, z);
            let p = pos + r * radial * self.random.range(0.63, 0.98);
            let size = r * self.random.range(0.23, 0.53);
            let height = size * self.random.range(0.65, 1.14);
            self.puff(p, vec3(size, height, size * 0.8));
            for _ in 0..4 {
                let a = self.random.range(0., TAU);
                let q =
                    p + vec3(a.cos(), a.sin() * 0.8, self.random.range(0.02, 0.68)) * size * 0.83;
                let small = size * self.random.range(0.22, 0.44);
                self.puff(q, Vec3::splat(small));
            }
        }
    }
    fn cluster(&mut self, angle: f32, base: f32, r: f32, rise: f32) {
        // A flattened deck, offset towers, and a few loose pieces on the lee side.
        self.puff(vec3(angle, base, 0.007), vec3(1.19, 0.14, 0.21) * r);
        for i in 0..10 {
            let x = i as f32 * 0.213 - 0.97;
            let lift = (-(x + 0.18) * (x + 0.18) * 3.25).exp();
            let size = r * self.random.range(0.125, 0.242) * (1. + 0.89 * lift);
            let y = base + size * 0.29 + r * rise * lift * self.random.range(0.19, 0.43);
            let p = vec3(angle + x * r, y, self.random.range(0.02, 0.29) * r);
            self.lobes(p, size, 0.68);
        }
        for _ in 0..5 {
            let x = self.random.range(-0.53, 0.32);
            let y = base + r * rise * self.random.range(0.44, 0.85) * (1. - x.abs() * 0.78);
            let p = vec3(angle + x * r, y, r * self.random.range(0.08, 0.31));
            let size = r * self.random.range(0.22, 0.39);
            self.lobes(p, size, 0.97);
        }
        for _ in 0..16 {
            let x = self.random.range(-1.32, 1.49);
            let y = base + r * self.random.range(-0.02, 0.145);
            let p = vec3(angle + x * r, y, r * self.random.range(0.22, 0.48));
            let size = r * self.random.range(0.06, 0.172);
            self.lobes(p, size, 0.48);
        }
    }

    fn atlas(mut self) -> Vec<u8> {
        for (angle, base, r, rise) in [
            (0.64, 0.18, 0.234, 0.78),
            (-0.31, 0.275, 0.184, 0.44),
            (-0.98, 0.083, 0.33, 0.78),
            (1.43, 0.15, 0.35, 0.63),
            (2.27, 0.12, 0.17, 0.57),
            (2.96, 0.16, 0.40, 0.83),
            (-2.49, 0.13, 0.25, 0.72),
            (-1.88, 0.23, 0.179, 0.42),
            (0.14, 0.086, 0.134, 0.26),
            (0.97, 0.43, 0.13, 0.35),
            (-1.32, 0.6, 0.32, 0.26),
        ] {
            self.cluster(angle, base, r, rise);
        }
        let mut pixels = vec![0u8; WIDTH * HEIGHT * 4];
        for y in 1..HEIGHT - 1 {
            let mut left = self.voxels[y * WIDTH + WIDTH - 1];
            for x in 0..WIDTH {
                let i = y * WIDTH + x;
                let cell = self.voxels[i];
                let right = self.voxels[y * WIDTH + (x + 1) % WIDTH];
                let dx = left.front - right.front;
                let dy = self.voxels[i - WIDTH].front - self.voxels[i + WIDTH].front;
                left = cell;
                if cell.opacity == 0. {
                    continue;
                }
                let n = vec3(dx, dy, 2.4).normalize();
                pixels[i * 4] = (127.5 + 127.5 * n.x) as u8;
                pixels[i * 4 + 1] = (127.5 + 127.5 * n.y) as u8;
                pixels[i * 4 + 2] = (cell.front * 1.95).clamp(0., 255.) as u8;
                pixels[i * 4 + 3] = (cell.opacity * 255.) as u8;
            }
        }
        pixels
    }
}

pub fn create(device: &Device, queue: &Queue) -> TextureView {
    let data = Bank {
        voxels: vec![Column::default(); WIDTH * HEIGHT],
        random: Rng(6151),
    }
    .atlas();
    let map = super::texture(
        device,
        WIDTH as u32,
        HEIGHT as u32,
        TextureFormat::Rgba8Unorm,
        1,
        TextureUsages::COPY_DST | TextureUsages::TEXTURE_BINDING,
    );
    queue.write_texture(
        map.as_image_copy(),
        &data,
        TexelCopyBufferLayout {
            offset: 0,
            bytes_per_row: Some(WIDTH as u32 * 4),
            rows_per_image: Some(HEIGHT as u32),
        },
        map.size(),
    );
    map.create_view(&Default::default())
}
