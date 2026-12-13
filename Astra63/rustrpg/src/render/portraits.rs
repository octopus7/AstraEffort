//! Two original 384px square screenshots, captured by the game's portrait camera.
use super::*;

pub(super) fn create(device: &Device, queue: &Queue) -> TextureView {
    let atlas = texture(
        device,
        768,
        384,
        TextureFormat::Rgba8Unorm,
        1,
        TextureUsages::TEXTURE_BINDING | TextureUsages::COPY_DST,
    );
    for (i, png) in [
        include_bytes!("../../assets/portraits/portrait_knight.png").as_slice(),
        include_bytes!("../../assets/portraits/portrait_elf.png").as_slice(),
    ]
    .into_iter()
    .enumerate()
    {
        let photo = image::load_from_memory(png)
            .expect("embedded portrait")
            .to_rgba8();
        assert_eq!(photo.dimensions(), (384, 384));
        let mut dest = atlas.as_image_copy();
        dest.origin.x = i as u32 * 384;
        queue.write_texture(
            dest,
            &photo,
            TexelCopyBufferLayout {
                offset: 0,
                bytes_per_row: Some(384 * 4),
                rows_per_image: Some(384),
            },
            Extent3d {
                width: 384,
                height: 384,
                depth_or_array_layers: 1,
            },
        );
    }
    atlas.create_view(&Default::default())
}
