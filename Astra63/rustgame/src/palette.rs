//! Linear-light inputs to the game are tone mapped before the display LUT.
use crate::mesh::smooth;
use glam::*;
use wgpu::*;
pub const GRID: u32 = 33;
pub fn grade(c: Vec3) -> Vec3 {
    let y = c.dot(vec3(0.26, 0.64, 0.10));
    let blue = 1. - smooth(0.14, 0.56, y);
    let sun = smooth(0.48, 0.91, y);
    let chroma = smooth(0.018, 0.26, c.max_element() - c.min_element());
    let green = smooth(0.0, 0.26, c.y - c.z) * smooth(-0.09, 0.13, c.y - c.x);
    let clay = smooth(0.04, 0.32, c.x - c.y) * smooth(-0.04, 0.29, c.y - c.z);
    let aqua = smooth(0.06, 0.27, c.y - c.x) * smooth(-0.06, 0.19, c.z - c.x);
    let lift = vec3(0.025, 0.043, 0.085) * blue;
    let shift = vec3(0.033, 0.009, -0.022) * green
        + vec3(0.032, -0.004, 0.017) * clay
        + vec3(-0.022, 0.019, 0.018) * aqua;
    let contrast = y + (y - 0.49) * 0.067;
    (Vec3::splat(contrast)
        + (c - y) * (1.042 - blue * 0.19 - sun * 0.045)
        + lift
        + shift * chroma
        + vec3(0.012, 0.006, -0.018) * sun)
        .clamp(Vec3::ZERO, Vec3::ONE)
}
fn table() -> Vec<Vec3> {
    let mut colors = vec![];
    for b in 0..GRID {
        for g in 0..GRID {
            for r in 0..GRID {
                colors.push(grade(
                    vec3(r as f32, g as f32, b as f32) / (GRID - 1) as f32,
                ))
            }
        }
    }
    colors
}
pub fn save_cube(path: &str) {
    use std::io::Write;
    let mut file = std::io::BufWriter::new(std::fs::File::create(path).unwrap());
    writeln!(
        file,
        "TITLE \"Rill - daybreak\"\nLUT_3D_SIZE {GRID}\nDOMAIN_MIN 0 0 0\nDOMAIN_MAX 1 1 1"
    )
    .unwrap();
    for c in table() {
        writeln!(file, "{:.6} {:.6} {:.6}", c.x, c.y, c.z).unwrap();
    }
}
fn upload(queue: &Queue, t: &Texture, l: u32, layer: u32, size: Extent3d, data: &[u8]) {
    queue.write_texture(
        TexelCopyTextureInfo {
            texture: t,
            mip_level: l,
            origin: Origin3d {
                x: 0,
                y: 0,
                z: layer,
            },
            aspect: TextureAspect::All,
        },
        data,
        TexelCopyBufferLayout {
            offset: 0,
            bytes_per_row: Some(size.width * 4),
            rows_per_image: Some(size.height),
        },
        size,
    );
}
pub fn lut(device: &Device, queue: &Queue) -> TextureView {
    let size = Extent3d {
        width: GRID,
        height: GRID,
        depth_or_array_layers: GRID,
    };
    let t = device.create_texture(&TextureDescriptor {
        size,
        mip_level_count: 1,
        sample_count: 1,
        dimension: TextureDimension::D3,
        label: Some("Rill 33 cubed"),
        format: TextureFormat::Rgba8Unorm,
        usage: TextureUsages::TEXTURE_BINDING | TextureUsages::COPY_DST,
        view_formats: &[],
    });
    let mut bytes = Vec::new();
    for c in table() {
        bytes.extend((c * 255.).round().to_array().map(|v| v as u8));
        bytes.push(255);
    }
    upload(queue, &t, 0, 0, size, &bytes);
    t.create_view(&Default::default())
}
pub fn art(device: &Device, queue: &Queue) -> TextureView {
    use image::imageops::{FilterType, crop_imm, resize};
    let size = Extent3d {
        width: 512,
        height: 512,
        depth_or_array_layers: 8,
    };
    let t = device.create_texture(&TextureDescriptor {
        size,
        mip_level_count: 10,
        sample_count: 1,
        dimension: TextureDimension::D2,
        label: Some("Paint study array"),
        format: TextureFormat::Rgba8Unorm,
        usage: TextureUsages::TEXTURE_BINDING | TextureUsages::COPY_DST,
        view_formats: &[],
    });
    let sheets: [&[u8]; 2] = [
        include_bytes!("../assets/materials/workshop.png"),
        include_bytes!("../assets/materials/meadow.png"),
    ];
    for (sheet, bytes) in sheets.into_iter().enumerate() {
        let img = image::load_from_memory(bytes).unwrap().to_rgba8();
        let w = img.width() / 2;
        let h = img.height() / 2;
        for i in 0..4 {
            let layer = crop_imm(&img, (i % 2) * w + 8, (i / 2) * h + 8, w - 16, h - 16).to_image();
            let mut tile = resize(&layer, 512, 512, FilterType::CatmullRom);
            for level in 0..10 {
                let width = 512 >> level;
                if level > 0 {
                    tile = resize(&tile, width, width, FilterType::Triangle);
                }
                upload(
                    queue,
                    &t,
                    level,
                    sheet as u32 * 4 + i,
                    Extent3d {
                        width,
                        height: width,
                        depth_or_array_layers: 1,
                    },
                    tile.as_raw(),
                );
            }
        }
    }
    t.create_view(&Default::default())
}
