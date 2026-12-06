use super::raster;
use crate::{geometry::Geometry, terrain::smooth};
use macroquad::prelude::*;
use std::f32::consts::TAU;

const SIDE: usize = 144;
const LEVELS: usize = 40;
const COLUMNS: usize = 8;
const VOXEL: f32 = 0.15;
const BOTTOM: f32 = -0.9;
pub const SKY_VOLUME: Vec4 = vec4(SIDE as f32, LEVELS as f32, BOTTOM, VOXEL);

const MAP: usize = 480;
const SPAN: f32 = 42.;
const BIN_HEIGHT: f32 = 0.0625;
const BIN_BASE: f32 = -1.5;
const RAYS: usize = 12;

fn ray_map(triangles: &[[Vec3; 3]], slope: Vec2) -> Vec<u128> {
    let mut depths = vec![0u128; MAP * MAP];
    let project = |p: Vec3| ((p.xz() - p.y * slope) / SPAN + 0.5) * MAP as f32;
    for &points in triangles {
        raster(points, project, MAP, |i, y| {
            let bin = ((y - BIN_BASE) / BIN_HEIGHT).floor() as i32;
            if (0..128).contains(&bin) {
                depths[i] |= 1u128 << bin;
            }
        });
    }
    depths
}

// All intersections along a ray share one column. Keeping every occupied
// depth lets a bridge deck still block the sky when a taller roof lies beyond it.
fn obstruction(depths: u128, y: f32, elevation_sin: f32) -> f32 {
    let first = ((y + 0.10 - BIN_BASE) / BIN_HEIGHT).ceil() as u32;
    if first >= 128 {
        return 0.;
    }
    let next = depths >> first;
    if next == 0 {
        return 0.;
    }
    let hit = BIN_BASE + (first as f32 + next.trailing_zeros() as f32 + 0.5) * BIN_HEIGHT;
    1. - smooth(0.35, 1.75, (hit - y) / elevation_sin)
}

pub fn bake_sky_occlusion(scene: &Geometry) -> Texture2D {
    let mut triangles = Vec::new();
    for mesh in scene.meshes() {
        for face in mesh.indices.as_chunks::<3>().0 {
            let tag = mesh.vertices[face[0] as usize].normal.x;
            // Opaque terrain, masonry, timber, tile, stones and living wood.
            // Grass, swaying leaves and cutout plaster cannot form solid roofs.
            if tag >= 1. || ((-11.0..=-1.0).contains(&tag) && tag != -6. && tag != -9.) {
                triangles.push(face.map(|i| mesh.vertices[i as usize].position));
            }
        }
    }
    let mut sum = vec![Vec4::ZERO; LEVELS * SIDE * SIDE];
    let pixels_per_m = MAP as f32 / SPAN;
    for i in 0..RAYS {
        // Two equal-weight strata of the cosine-weighted upper hemisphere.
        let up: f32 = if i % 2 == 0 { 0.5 } else { 0.75_f32.sqrt() };
        let az = TAU * i as f32 / RAYS as f32;
        let horizontal = vec2(az.cos(), az.sin());
        let slope = horizontal * ((1. - up * up).sqrt() / up);
        // Store four overlapping azimuth lobes. A wall samples the sky in
        // front of it; its own masonry behind the wall cannot occlude that sky.
        let lobes = vec4(horizontal.x, -horizontal.x, horizontal.y, -horizontal.y).max(Vec4::ZERO)
            / (horizontal.x.abs() + horizontal.y.abs());
        let depths = ray_map(&triangles, slope);
        for (level, plane) in sum
            .as_chunks_mut::<{ SIDE * SIDE }>()
            .0
            .iter_mut()
            .enumerate()
        {
            let y = BOTTOM + (level as f32 + 0.5) * VOXEL;
            let origin = (Vec2::splat((0.5 - SIDE as f32 * 0.5) * VOXEL) - slope * y)
                * pixels_per_m
                + MAP as f32 * 0.5;
            // The 21.6 m receiver volume projects within the 42 m depth map.
            let xs: [usize; SIDE] =
                std::array::from_fn(|x| (origin.x + x as f32 * VOXEL * pixels_per_m) as usize);
            for (z, row) in plane.as_chunks_mut::<SIDE>().0.iter_mut().enumerate() {
                let start = (origin.y + z as f32 * VOXEL * pixels_per_m) as usize * MAP;
                for (v, x) in row.iter_mut().zip(xs) {
                    *v += lobes * obstruction(depths[start + x], y, up);
                }
            }
        }
    }
    let width = SIDE * COLUMNS;
    let height = SIDE * LEVELS.div_ceil(COLUMNS);
    let mut pixels = vec![0; width * height * 4];
    for (level, plane) in sum.as_chunks::<{ SIDE * SIDE }>().0.iter().enumerate() {
        let tile = (level / COLUMNS * SIDE * width) + level % COLUMNS * SIDE;
        for (i, &v) in plane.iter().enumerate() {
            let at = tile + i / SIDE * width + i % SIDE;
            let rgba = (v * (4. * 255. / RAYS as f32))
                .round()
                .to_array()
                .map(|c| c as u8);
            pixels[at * 4..at * 4 + 4].copy_from_slice(&rgba);
        }
    }
    let atlas = Texture2D::from_rgba8(width as u16, height as u16, &pixels);
    atlas.set_filter(FilterMode::Linear);
    atlas
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn overhead_deck_blocks_nearby_receivers_even_below_a_second_roof() {
        let roof = |y| [vec3(-1., y, -1.), vec3(2., y, -1.), vec3(-1., y, 2.)];
        let map = ray_map(&[roof(0.6), roof(3.)], Vec2::ZERO);
        let column = map[(MAP / 2) * MAP + MAP / 2];
        assert!(obstruction(column, 0., 1.) > 0.85);
        assert_eq!(obstruction(column, 0.61, 1.), 0.); // next roof is outside the radius
        assert_eq!(obstruction(column, 3.1, 1.), 0.);
        assert_eq!(obstruction(map[0], 0., 1.), 0.);
    }
}
