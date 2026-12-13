//! MSAA resolves to a linear HDR scene. The glow pyramid never sees HUD pixels.
//! Each level owns its own bind group so a resize replaces all dependent views.
use super::{MSAA, texture};
use wgpu::*;

pub const HDR: TextureFormat = TextureFormat::Rgba16Float;
const LEVELS: usize = 4;
pub struct Post {
    layout: BindGroupLayout,
    sampler: Sampler,
    extract: RenderPipeline,
    down: RenderPipeline,
    up: RenderPipeline,
    compose: RenderPipeline,
}
struct Level {
    texture: TextureView,
    read: BindGroup,
}
pub struct Images {
    pub scene: TextureView,
    pyramid: Vec<Level>,
    final_group: BindGroup,
    extract_group: BindGroup,
}
impl Post {
    pub fn new(d: &Device, scene_layout: &BindGroupLayout, format: TextureFormat) -> Self {
        let tex = BindingType::Texture {
            sample_type: TextureSampleType::Float { filterable: true },
            view_dimension: TextureViewDimension::D2,
            multisampled: false,
        };
        let binding = |binding, ty| BindGroupLayoutEntry {
            binding,
            ty,
            visibility: ShaderStages::FRAGMENT,
            count: None,
        };
        let layout = d.create_bind_group_layout(&BindGroupLayoutDescriptor {
            label: Some("Scene and bloom sources"),
            entries: &[
                binding(0, tex),
                binding(1, BindingType::Sampler(SamplerBindingType::Filtering)),
                binding(
                    2,
                    BindingType::Texture {
                        sample_type: TextureSampleType::Depth,
                        view_dimension: TextureViewDimension::D2,
                        multisampled: true,
                    },
                ),
                binding(3, tex),
                binding(
                    4,
                    BindingType::Texture {
                        sample_type: TextureSampleType::Depth,
                        view_dimension: TextureViewDimension::D2,
                        multisampled: false,
                    },
                ),
            ],
        });
        let sampler = d.create_sampler(&SamplerDescriptor {
            label: Some("Bloom filter"),
            min_filter: FilterMode::Linear,
            mag_filter: FilterMode::Linear,
            ..Default::default()
        });
        let shader = d.create_shader_module(ShaderModuleDescriptor {
            label: Some("Lens"),
            source: ShaderSource::Wgsl(
                concat!(
                    include_str!("../common.wgsl"),
                    "\n",
                    include_str!("post.wgsl")
                )
                .into(),
            ),
        });
        let pipeline_layout = d.create_pipeline_layout(&PipelineLayoutDescriptor {
            bind_group_layouts: &[Some(scene_layout), Some(&layout)],
            immediate_size: 0,
            label: Some("Lens layout"),
        });
        let pipe = |entry: &str, output: TextureFormat, add: bool, samples: u32| {
            let additive = BlendComponent {
                src_factor: BlendFactor::One,
                dst_factor: BlendFactor::One,
                operation: BlendOperation::Add,
            };
            d.create_render_pipeline(&RenderPipelineDescriptor {
                label: Some(entry),
                layout: Some(&pipeline_layout),
                vertex: VertexState {
                    module: &shader,
                    entry_point: Some("fullscreen"),
                    buffers: &[],
                    compilation_options: Default::default(),
                },
                fragment: Some(FragmentState {
                    module: &shader,
                    entry_point: Some(entry),
                    compilation_options: Default::default(),
                    targets: &[Some(ColorTargetState {
                        format: output,
                        blend: add.then_some(BlendState {
                            color: additive,
                            alpha: BlendComponent::REPLACE,
                        }),
                        // Preserve the half-resolution light shaft integral in alpha.
                        write_mask: if add {
                            ColorWrites::COLOR
                        } else {
                            ColorWrites::ALL
                        },
                    })],
                }),
                primitive: Default::default(),
                depth_stencil: None,
                multisample: MultisampleState {
                    count: samples,
                    ..Default::default()
                },
                multiview_mask: None,
                cache: None,
            })
        };
        Self {
            layout,
            sampler,
            extract: pipe("extract", HDR, false, 1),
            down: pipe("downsample", HDR, false, 1),
            up: pipe("upsample", HDR, true, 1),
            compose: pipe("compose", format, false, MSAA),
        }
    }
    pub fn images(
        &self,
        d: &Device,
        w: u32,
        h: u32,
        depth: &TextureView,
        shadow: &TextureView,
    ) -> Images {
        let target = |w, h| {
            texture(
                d,
                w,
                h,
                HDR,
                1,
                TextureUsages::RENDER_ATTACHMENT | TextureUsages::TEXTURE_BINDING,
            )
            .create_view(&Default::default())
        };
        let group = |input: &TextureView, light: &TextureView| {
            d.create_bind_group(&BindGroupDescriptor {
                layout: &self.layout,
                label: Some("Lens input"),
                entries: &[
                    BindGroupEntry {
                        binding: 0,
                        resource: BindingResource::TextureView(input),
                    },
                    BindGroupEntry {
                        binding: 1,
                        resource: BindingResource::Sampler(&self.sampler),
                    },
                    BindGroupEntry {
                        binding: 2,
                        resource: BindingResource::TextureView(depth),
                    },
                    BindGroupEntry {
                        binding: 3,
                        resource: BindingResource::TextureView(light),
                    },
                    BindGroupEntry {
                        binding: 4,
                        resource: BindingResource::TextureView(shadow),
                    },
                ],
            })
        };
        let scene = target(w, h);
        let mut pyramid = Vec::with_capacity(LEVELS);
        for i in 1..=LEVELS {
            let texture = target(w.div_ceil(1 << i), h.div_ceil(1 << i));
            let read = group(&texture, &texture);
            pyramid.push(Level { texture, read });
        }
        let final_group = group(&scene, &pyramid[0].texture);
        let extract_group = group(&scene, &scene);
        Images {
            scene,
            pyramid,
            final_group,
            extract_group,
        }
    }

    pub fn bloom(&self, encoder: &mut CommandEncoder, images: &Images, cam: &BindGroup) {
        let filter = |enc: &mut CommandEncoder,
                      pipe: &RenderPipeline,
                      read: &BindGroup,
                      view: &TextureView,
                      load: bool| {
            let mut pass = enc.begin_render_pass(&RenderPassDescriptor {
                label: Some("Bloom"),
                color_attachments: &[Some(RenderPassColorAttachment {
                    view,
                    depth_slice: None,
                    resolve_target: None,
                    ops: Operations {
                        load: if load {
                            LoadOp::Load
                        } else {
                            LoadOp::Clear(Color::TRANSPARENT)
                        },
                        store: StoreOp::Store,
                    },
                })],
                ..Default::default()
            });
            pass.set_pipeline(pipe);
            pass.set_bind_group(0, cam, &[]);
            pass.set_bind_group(1, read, &[]);
            pass.draw(0..3, 0..1);
        };
        let levels = &images.pyramid;
        // Do not bind the destination level as the secondary texture on extraction.
        filter(
            encoder,
            &self.extract,
            &images.extract_group,
            &levels[0].texture,
            false,
        );
        for pair in levels.windows(2) {
            filter(encoder, &self.down, &pair[0].read, &pair[1].texture, false);
        }
        for pair in levels.windows(2).rev() {
            filter(encoder, &self.up, &pair[1].read, &pair[0].texture, true);
        }
    }

    pub fn composite(&self, pass: &mut RenderPass<'_>, images: &Images, cam: &BindGroup) {
        pass.set_pipeline(&self.compose);
        pass.set_bind_group(0, cam, &[]);
        pass.set_bind_group(1, &images.final_group, &[]);
        pass.draw(0..3, 0..1);
    }
}
