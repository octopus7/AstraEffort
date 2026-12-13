use super::{Artwork, H, Panel, W};
use crate::render::{Renderer, extent};
use wgpu::*;

pub struct Overlay {
    art: Artwork,
    cached: Option<Panel>,
    texture: Texture,
    layout: Buffer,
    group: BindGroup,
    pipe: RenderPipeline,
    srgb: bool,
}
impl Overlay {
    pub fn new(r: &Renderer, format: TextureFormat) -> Self {
        let d = &r.d;
        let shader = d.create_shader_module(ShaderModuleDescriptor {
            label: Some("Film frame composite"),
            source: ShaderSource::Wgsl(include_str!("overlay.wgsl").into()),
        });
        let pipe = d.create_render_pipeline(&RenderPipelineDescriptor {
            label: Some("Menu ink"),
            layout: None,
            vertex: VertexState {
                module: &shader,
                entry_point: Some("vertex"),
                compilation_options: Default::default(),
                buffers: &[],
            },
            primitive: Default::default(),
            multisample: Default::default(),
            depth_stencil: None,
            fragment: Some(FragmentState {
                module: &shader,
                entry_point: Some("fragment"),
                compilation_options: Default::default(),
                targets: &[Some(ColorTargetState {
                    format,
                    blend: Some(BlendState::PREMULTIPLIED_ALPHA_BLENDING),
                    write_mask: ColorWrites::ALL,
                })],
            }),
            cache: None,
            multiview_mask: None,
        });
        let texture = d.create_texture(&TextureDescriptor {
            label: Some("Menu overlay"),
            size: extent(W as u32, H as u32),
            mip_level_count: 1,
            sample_count: 1,
            dimension: TextureDimension::D2,
            format: TextureFormat::Rgba8Unorm,
            usage: TextureUsages::COPY_DST | TextureUsages::TEXTURE_BINDING,
            view_formats: &[],
        });
        let view = texture.create_view(&Default::default());
        let sampler = d.create_sampler(&SamplerDescriptor {
            min_filter: FilterMode::Linear,
            mag_filter: FilterMode::Linear,
            ..Default::default()
        });
        let layout = d.create_buffer(&BufferDescriptor {
            size: 16,
            usage: BufferUsages::UNIFORM | BufferUsages::COPY_DST,
            label: Some("Menu fit"),
            mapped_at_creation: false,
        });
        let group = d.create_bind_group(&BindGroupDescriptor {
            label: Some("Menu"),
            layout: &pipe.get_bind_group_layout(0),
            entries: &[
                BindGroupEntry {
                    binding: 0,
                    resource: BindingResource::TextureView(&view),
                },
                BindGroupEntry {
                    binding: 1,
                    resource: BindingResource::Sampler(&sampler),
                },
                BindGroupEntry {
                    binding: 2,
                    resource: layout.as_entire_binding(),
                },
            ],
        });
        Self {
            art: Artwork::new(),
            cached: None,
            texture,
            layout,
            group,
            pipe,
            srgb: format.is_srgb(),
        }
    }

    pub fn draw(
        &mut self,
        queue: &Queue,
        encoder: &mut CommandEncoder,
        view: &TextureView,
        panel: Panel,
        opacity: f32,
    ) {
        if self.cached != Some(panel) {
            let pixels = self.art.compose(panel);
            queue.write_texture(
                self.texture.as_image_copy(),
                &pixels,
                TexelCopyBufferLayout {
                    offset: 0,
                    bytes_per_row: Some(W as u32 * 4),
                    rows_per_image: Some(H as u32),
                },
                self.texture.size(),
            );
            self.cached = Some(panel);
        }
        let w = view.texture().width() as f32 / W as f32;
        let h = view.texture().height() as f32 / H as f32;
        queue.write_buffer(
            &self.layout,
            0,
            bytemuck::cast_slice(&[w / w.min(h), h / w.min(h), self.srgb as u8 as f32, opacity]),
        );
        let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
            label: Some("Front end"),
            color_attachments: &[Some(RenderPassColorAttachment {
                view,
                depth_slice: None,
                resolve_target: None,
                ops: Operations {
                    load: LoadOp::Load,
                    store: StoreOp::Store,
                },
            })],
            ..Default::default()
        });
        pass.set_pipeline(&self.pipe);
        pass.set_bind_group(0, &self.group, &[]);
        pass.draw(0..3, 0..1);
    }
}
