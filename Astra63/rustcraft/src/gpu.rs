//! GPU startup, render target allocation and lossless capture of the final frame.
use std::path::Path;
use std::sync::Arc;

use anyhow::{Context, Result};
use wgpu::*;
use winit::window::Window;

pub const HDR: TextureFormat = TextureFormat::Rgba16Float;
pub const COLOR: TextureFormat = TextureFormat::Rgba8UnormSrgb;
pub const DEPTH: TextureFormat = TextureFormat::Depth32Float;

pub struct Gpu {
    pub device: Device,
    pub queue: Queue,
    pub adapter: Adapter,
    pub surface: Option<Surface<'static>>,
}

impl Gpu {
    pub async fn open(window: Option<Arc<Window>>) -> Result<Self> {
        Self::with_features(window, Features::empty()).await
    }

    pub async fn timed() -> Result<Self> {
        Self::with_features(None, Features::TIMESTAMP_QUERY).await
    }

    async fn with_features(
        window: Option<Arc<Window>>,
        required_features: Features,
    ) -> Result<Self> {
        let instance = Instance::new(InstanceDescriptor::new_without_display_handle_from_env());
        let surface = window.map(|w| instance.create_surface(w)).transpose()?;
        let adapter = instance
            .request_adapter(&RequestAdapterOptions {
                power_preference: PowerPreference::HighPerformance,
                compatible_surface: surface.as_ref(),
                ..Default::default()
            })
            .await
            .context("no compatible Windows graphics adapter")?;
        let info = adapter.get_info();
        println!("{} · {:?} · {}", info.name, info.backend, info.driver_info);
        let (device, queue) = adapter
            .request_device(&DeviceDescriptor {
                label: Some("Tideglass"),
                required_features,
                ..Default::default()
            })
            .await?;
        Ok(Self {
            device,
            queue,
            adapter,
            surface,
        })
    }

    pub fn encoder(&self) -> CommandEncoder {
        self.device
            .create_command_encoder(&CommandEncoderDescriptor::default())
    }

    pub fn readback(&self, texture: &Texture) -> Result<Vec<u8>> {
        let size = texture.size();
        let stride = (4 * size.width).next_multiple_of(COPY_BYTES_PER_ROW_ALIGNMENT);
        let buffer = self.device.create_buffer(&BufferDescriptor {
            label: Some("Frame readback"),
            size: stride as u64 * size.height as u64,
            usage: BufferUsages::MAP_READ | BufferUsages::COPY_DST,
            mapped_at_creation: false,
        });
        let mut encoder = self.encoder();
        encoder.copy_texture_to_buffer(
            texture.as_image_copy(),
            TexelCopyBufferInfo {
                buffer: &buffer,
                layout: TexelCopyBufferLayout {
                    offset: 0,
                    bytes_per_row: Some(stride),
                    rows_per_image: None,
                },
            },
            size,
        );
        self.queue.submit([encoder.finish()]);
        let (tx, rx) = std::sync::mpsc::sync_channel(1);
        let slice = buffer.slice(..);
        slice.map_async(MapMode::Read, move |result| {
            let _ = tx.send(result);
        });
        self.device.poll(PollType::wait_indefinitely())?;
        rx.recv()??;
        let mut pixels = Vec::with_capacity((size.width * size.height * 4) as usize);
        for row in slice.get_mapped_range()?.chunks_exact(stride as usize) {
            pixels.extend_from_slice(&row[..4 * size.width as usize]);
        }
        buffer.unmap();
        Ok(pixels)
    }

    pub fn capture(&self, texture: &Texture, path: &Path) -> Result<()> {
        let size = texture.size();
        let pixels = self.readback(texture)?;
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)?;
        }
        image::save_buffer(
            path,
            &pixels,
            size.width,
            size.height,
            image::ColorType::Rgba8,
        )
        .with_context(|| format!("saving {}", path.display()))?;
        println!("PNG {}x{}  {}", size.width, size.height, path.display());
        Ok(())
    }
}

pub struct Target {
    pub texture: Texture,
    pub view: TextureView,
}

impl Target {
    pub fn new(
        device: &Device,
        label: &str,
        width: u32,
        height: u32,
        format: TextureFormat,
    ) -> Self {
        let texture = device.create_texture(&TextureDescriptor {
            label: Some(label),
            size: Extent3d {
                width,
                height,
                depth_or_array_layers: 1,
            },
            mip_level_count: 1,
            sample_count: 1,
            dimension: TextureDimension::D2,
            format,
            usage: TextureUsages::TEXTURE_BINDING
                | TextureUsages::RENDER_ATTACHMENT
                | TextureUsages::COPY_SRC
                | TextureUsages::COPY_DST,
            view_formats: &[],
        });
        Self {
            view: texture.create_view(&TextureViewDescriptor::default()),
            texture,
        }
    }
}
