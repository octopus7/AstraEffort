use crate::{
    art,
    block::Block,
    gpu::{COLOR, DEPTH, Gpu, HDR, Target},
    mesh::Vertex,
};
use wgpu::*;

pub fn tiles(gpu: &Gpu) -> TextureView {
    // Only solid/plant faces use texture array layers. The water surface is
    // shaded analytically and the HUD obtains its thumbnail directly from art.
    let layers = 6 * Block::Water as u32;
    let size = art::TILE;
    let levels = size.ilog2() + 1;
    let atlas = gpu.device.create_texture(&TextureDescriptor {
        label: Some("Tideglass hand-painted tiles"),
        size: Extent3d {
            width: size,
            height: size,
            depth_or_array_layers: layers,
        },
        mip_level_count: levels,
        sample_count: 1,
        dimension: TextureDimension::D2,
        format: COLOR,
        usage: TextureUsages::COPY_DST | TextureUsages::TEXTURE_BINDING,
        view_formats: &[],
    });
    let mut pixels = Vec::with_capacity((size * size * 4 * layers) as usize);
    for &block in &Block::ALL[..Block::Water as usize] {
        for face in 0..6 {
            pixels.extend(art::tile(block, face));
        }
    }
    for level in 0..levels {
        let width = size >> level;
        gpu.queue.write_texture(
            TexelCopyTextureInfo {
                mip_level: level,
                ..atlas.as_image_copy()
            },
            &pixels,
            TexelCopyBufferLayout {
                offset: 0,
                bytes_per_row: Some(width * 4),
                rows_per_image: Some(width),
            },
            Extent3d {
                width,
                height: width,
                depth_or_array_layers: layers,
            },
        );
        if width > 1 {
            pixels = mip(&pixels, width as usize);
        }
    }
    atlas.create_view(&TextureViewDescriptor {
        dimension: Some(TextureViewDimension::D2Array),
        ..Default::default()
    })
}

// Alpha-weighted reduction in approximate linear space prevents a dark fringe
// on transparent texels. Layers are stacked vertically, with no atlas bleed.
fn mip(previous: &[u8], w: usize) -> Vec<u8> {
    let mut output = Vec::with_capacity(previous.len() / 4);
    for rows in previous.chunks_exact(w * 8) {
        for x in (0..w * 4).step_by(8) {
            let mut sum = [0f32; 4];
            for i in [x, x + 4, x + w * 4, x + w * 4 + 4] {
                let a = rows[i + 3] as f32;
                for c in 0..3 {
                    sum[c] += (rows[i + c] as f32).powi(2) * a;
                }
                sum[3] += a;
            }
            for &s in &sum[..3] {
                output.push((s / sum[3].max(1.)).sqrt().round() as u8);
            }
            output.push((sum[3] * 0.25).round() as u8);
        }
    }
    output
}

pub const FLOAT: BindingType = sampled(TextureViewDimension::D2);
pub const DEPTH_MAP: BindingType = BindingType::Texture {
    sample_type: TextureSampleType::Depth,
    view_dimension: TextureViewDimension::D2,
    multisampled: false,
};
pub const fn sampled(view_dimension: TextureViewDimension) -> BindingType {
    BindingType::Texture {
        sample_type: TextureSampleType::Float { filterable: true },
        view_dimension,
        multisampled: false,
    }
}

pub fn layout(device: &Device, label: &str, types: &[BindingType]) -> BindGroupLayout {
    let entries = types
        .iter()
        .enumerate()
        .map(|(i, &ty)| BindGroupLayoutEntry {
            binding: i as u32,
            visibility: ShaderStages::VERTEX_FRAGMENT,
            ty,
            count: None,
        })
        .collect::<Vec<_>>();
    device.create_bind_group_layout(&BindGroupLayoutDescriptor {
        label: Some(label),
        entries: &entries,
    })
}

pub fn group(
    device: &Device,
    layout: &BindGroupLayout,
    resources: &[BindingResource],
) -> BindGroup {
    let entries = resources
        .iter()
        .enumerate()
        .map(|(i, resource)| BindGroupEntry {
            binding: i as u32,
            resource: resource.clone(),
        })
        .collect::<Vec<_>>();
    device.create_bind_group(&BindGroupDescriptor {
        label: None,
        layout,
        entries: &entries,
    })
}

pub fn views(device: &Device, layout: &BindGroupLayout, textures: &[&TextureView]) -> BindGroup {
    let resources = textures
        .iter()
        .copied()
        .map(BindingResource::TextureView)
        .collect::<Vec<_>>();
    group(device, layout, &resources)
}

pub struct Layouts {
    pub common: BindGroupLayout,
    pub light: BindGroupLayout,
    pub liquid: BindGroupLayout,
    pub scattering: BindGroupLayout,
    pub bloom: BindGroupLayout,
    pub output: BindGroupLayout,
}

impl Layouts {
    pub fn new(d: &Device) -> Self {
        let sampler = BindingType::Sampler(SamplerBindingType::Filtering);
        let common = layout(
            d,
            "Frame",
            &[
                BindingType::Buffer {
                    ty: BufferBindingType::Uniform,
                    has_dynamic_offset: false,
                    min_binding_size: None,
                },
                sampled(TextureViewDimension::D2Array),
                sampler,
                sampled(TextureViewDimension::D3),
                sampler,
                BindingType::Texture {
                    sample_type: TextureSampleType::Uint,
                    view_dimension: TextureViewDimension::D2,
                    multisampled: false,
                },
            ],
        );
        let light = layout(
            d,
            "Shadow maps",
            &[
                DEPTH_MAP,
                DEPTH_MAP,
                BindingType::Sampler(SamplerBindingType::Comparison),
                DEPTH_MAP,
                FLOAT,
                FLOAT,
            ],
        );
        let liquid = layout(
            d,
            "Refraction and reflection",
            &[FLOAT, DEPTH_MAP, FLOAT, FLOAT],
        );
        let scattering = layout(d, "Medium depth", &[DEPTH_MAP]);
        let bloom = layout(d, "Bloom source", &[FLOAT]);
        let output = layout(
            d,
            "Color grade and overlay",
            &[FLOAT, DEPTH_MAP, FLOAT, FLOAT, FLOAT, FLOAT, FLOAT],
        );
        Self {
            common,
            light,
            liquid,
            scattering,
            bloom,
            output,
        }
    }
}

pub struct Targets {
    pub scene: Target,
    pub depth: Target,
    pub mirror: Target,
    pub mirror_under: Target,
    pub mirror_depth: Target,
    pub composite: Target,
    pub composite_depth: Target,
    pub scattering: Target,
    pub filtered: Target,
    pub bloom: [Target; 3],
    pub output: Target,
    pub liquid_group: BindGroup,
    pub scattering_group: BindGroup,
    pub denoise_group: BindGroup,
    pub bloom_groups: [BindGroup; 3],
    pub post_group: BindGroup,
}

impl Targets {
    pub fn new(
        d: &Device,
        layouts: &Layouts,
        hud: &TextureView,
        display_width: u32,
        display_height: u32,
        percent: u32,
    ) -> Self {
        let dimension = |n: u32| (n * percent).div_ceil(100).max(1);
        let width = dimension(display_width);
        let height = dimension(display_height);
        let scene = Target::new(d, "Opaque HDR", width, height, HDR);
        let depth = Target::new(d, "Opaque Z", width, height, DEPTH);
        let w = width.div_ceil(2);
        let h = height.div_ceil(2);
        let mirror = Target::new(d, "Reflection HDR", w, h, HDR);
        let mirror_under = Target::new(d, "Reflection below sea", w, h, HDR);
        let mirror_depth = Target::new(d, "Reflection Z", w, h, DEPTH);
        let composite = Target::new(d, "Scene with ocean", width, height, HDR);
        let composite_depth = Target::new(d, "Scene with ocean Z", width, height, DEPTH);
        let output = Target::new(d, "sRGB master", display_width, display_height, COLOR);
        let liquid_group = views(
            d,
            &layouts.liquid,
            &[&scene.view, &depth.view, &mirror.view, &mirror_under.view],
        );
        let small =
            |name, scale| Target::new(d, name, width.div_ceil(scale), height.div_ceil(scale), HDR);
        let scattering = small("In-scattering", 3);
        let scattering_group = views(d, &layouts.scattering, &[&composite_depth.view]);
        let filtered = small("Filtered shafts", 3);
        let denoise_group = views(d, &layouts.bloom, &[&scattering.view]);
        let bloom = [
            small("Near bloom", 4),
            small("Medium bloom", 8),
            small("Wide bloom", 16),
        ];
        let bloom_groups =
            [&composite, &bloom[0], &bloom[1]].map(|src| views(d, &layouts.bloom, &[&src.view]));
        let post_group = views(
            d,
            &layouts.output,
            &[
                &composite.view,
                &composite_depth.view,
                hud,
                &filtered.view,
                &bloom[0].view,
                &bloom[1].view,
                &bloom[2].view,
            ],
        );
        Self {
            scene,
            depth,
            mirror,
            mirror_under,
            mirror_depth,
            composite,
            composite_depth,
            scattering,
            filtered,
            denoise_group,
            bloom,
            output,
            liquid_group,
            scattering_group,
            bloom_groups,
            post_group,
        }
    }
}

// Shared vertices keep the refraction pass at 161² evaluations per frame.
// Sixteen extra cells at each edge catch light folding into the next period.
pub fn refraction_grid(device: &Device) -> Buffer {
    use wgpu::util::DeviceExt;
    let mut indices = Vec::with_capacity(160 * 160 * 6);
    for i in 0..160u16 {
        for j in 0..160u16 {
            let n = i * 161 + j;
            indices.extend([n, n + 161, n + 162, n + 162, n + 1, n]);
        }
    }
    device.create_buffer_init(&util::BufferInitDescriptor {
        label: Some("Sunlight grid"),
        contents: bytemuck::cast_slice(&indices),
        usage: BufferUsages::INDEX,
    })
}

pub enum Kind {
    Shadow,
    Focus,
    Clouds,
    Sky,
    Solid,
    Water,
    Rain,
    Scatter,
    Bloom,
    Post,
}

pub fn pipeline(
    device: &Device,
    layouts: &Layouts,
    shader: &ShaderModule,
    vs: &str,
    fs: &str,
    kind: Kind,
) -> RenderPipeline {
    let mut groups = vec![Some(&layouts.common)];
    match kind {
        Kind::Shadow | Kind::Sky | Kind::Rain | Kind::Clouds | Kind::Focus => {}
        Kind::Solid => groups.push(Some(&layouts.light)),
        Kind::Water => groups.extend([Some(&layouts.light), Some(&layouts.liquid)]),
        Kind::Scatter => groups.extend([Some(&layouts.light), Some(&layouts.scattering)]),
        Kind::Bloom => groups.push(Some(&layouts.bloom)),
        Kind::Post => groups.push(Some(&layouts.output)),
    }
    let layout = device.create_pipeline_layout(&PipelineLayoutDescriptor {
        label: Some(fs),
        bind_group_layouts: &groups,
        immediate_size: 0,
    });
    let screen = matches!(
        kind,
        Kind::Scatter | Kind::Bloom | Kind::Post | Kind::Clouds | Kind::Focus
    );
    let depth_stencil = if screen {
        None
    } else {
        Some(DepthStencilState {
            format: DEPTH,
            depth_write_enabled: Some(!matches!(kind, Kind::Sky | Kind::Rain)),
            depth_compare: Some(CompareFunction::LessEqual),
            stencil: StencilState::default(),
            bias: if matches!(kind, Kind::Shadow) {
                DepthBiasState {
                    constant: 2,
                    slope_scale: 1.5,
                    clamp: 0.,
                }
            } else {
                DepthBiasState::default()
            },
        })
    };
    let targets = [Some(ColorTargetState {
        format: if matches!(kind, Kind::Post) {
            COLOR
        } else if matches!(kind, Kind::Clouds) {
            TextureFormat::R8Unorm
        } else {
            HDR
        },
        blend: match kind {
            Kind::Rain => Some(BlendState::ALPHA_BLENDING),
            Kind::Focus => Some(BlendState {
                color: BlendComponent {
                    src_factor: BlendFactor::One,
                    dst_factor: BlendFactor::One,
                    operation: BlendOperation::Add,
                },
                alpha: BlendComponent::REPLACE,
            }),
            _ => None,
        },
        write_mask: ColorWrites::ALL,
    })];
    let buffers = [Some(Vertex::LAYOUT)];
    device.create_render_pipeline(&RenderPipelineDescriptor {
        label: Some(fs),
        layout: Some(&layout),
        vertex: VertexState {
            module: shader,
            entry_point: Some(vs),
            compilation_options: Default::default(),
            buffers: if screen || matches!(kind, Kind::Sky | Kind::Rain) {
                &[]
            } else {
                &buffers
            },
        },
        primitive: PrimitiveState::default(),
        depth_stencil,
        multisample: MultisampleState::default(),
        fragment: Some(FragmentState {
            module: shader,
            entry_point: Some(fs),
            compilation_options: Default::default(),
            targets: if matches!(kind, Kind::Shadow) {
                &[]
            } else {
                &targets
            },
        }),
        multiview_mask: None,
        cache: None,
    })
}
