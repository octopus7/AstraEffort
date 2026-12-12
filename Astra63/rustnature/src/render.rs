//! A single frame uses up to eight orthographic cameras, each with a private
//! shadow tile. Instance index picks the matching uniform in both passes.
use crate::{
    catalog::{Catalog, Model, PAGE},
    gallery::{Gallery, Layout},
    instances::{Placement, SLOT_STRIDE},
    mesh::*,
    overlay::Overlay,
    palette,
};
mod sampling;
pub use sampling::Sampling;
mod specimen;
mod topology;
use bytemuck::Zeroable;
use glam::*;
use specimen::Specimen;
use std::ops::Range;
use wgpu::{util::DeviceExt, *};

const HDR: TextureFormat = TextureFormat::Rgba16Float;
const DEPTH: TextureFormat = TextureFormat::Depth32Float;
const TILE: u32 = 1024;
const ATTRS: [VertexAttribute; 6] = vertex_attr_array![0=>Float32x3,1=>Float32x3,2=>Float32x2,3=>Unorm8x4,4=>Float32x4,5=>Float32x4];

#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Camera {
    vp: Mat4,
    light: Mat4,
    eye_time: Vec4,
    sun_span: Vec4,
    tile: Vec4,
    footprint: Vec4,
    source: Vec4,
    radiance: Vec4,
}

#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Frame {
    screen: Vec4,
    controls: Vec4,
    waves: [Vec4; 3],
    light: crate::lighting::Illumination,
    cameras: [Camera; PAGE],
    lamps: [Vec4; PAGE],
    // Comparison grid origin and cell extent in output pixels.
    grid: Vec4,
    studies: [crate::lighting::Illumination; 4],
    glow: Vec4,
}

struct Layer {
    view: TextureView,
}
pub fn extent(w: u32, h: u32) -> Extent3d {
    Extent3d {
        width: w,
        height: h,
        depth_or_array_layers: 1,
    }
}
impl Layer {
    fn new(d: &Device, size: Extent3d, format: TextureFormat, name: &str) -> Self {
        let tex = d.create_texture(&TextureDescriptor {
            size,
            mip_level_count: 1,
            sample_count: 1,
            dimension: TextureDimension::D2,
            label: Some(name),
            format,
            usage: TextureUsages::TEXTURE_BINDING | TextureUsages::RENDER_ATTACHMENT,
            view_formats: &[],
        });
        let view = tex.create_view(&Default::default());
        Self { view }
    }
}
struct Pass {
    pipe: RenderPipeline,
    group: BindGroup,
}
impl Pass {
    fn fullscreen(&self, enc: &mut CommandEncoder, out: &TextureView, label: &str) {
        let mut render = enc.begin_render_pass(&RenderPassDescriptor {
            label: Some(label),
            color_attachments: &[Some(RenderPassColorAttachment {
                view: out,
                depth_slice: None,
                resolve_target: None,
                ops: Operations {
                    load: LoadOp::Clear(Color::BLACK),
                    store: StoreOp::Store,
                },
            })],
            ..Default::default()
        });
        render.set_pipeline(&self.pipe);
        render.set_bind_group(0, &self.group, &[]);
        render.draw(0..3, 0..1);
    }
}
fn pipeline(
    d: &Device,
    module: &ShaderModule,
    vs: &str,
    fs: Option<&str>,
    format: TextureFormat,
    entries: &[(u32, BindingResource)],
) -> Pass {
    let layout = Some(VertexBufferLayout {
        array_stride: size_of::<Packed>() as u64,
        step_mode: VertexStepMode::Vertex,
        attributes: &ATTRS,
    });
    let post = vs == "screen";
    let transparent = fs == Some("glaze");
    let targets = [Some(ColorTargetState {
        format,
        blend: transparent.then_some(BlendState::ALPHA_BLENDING),
        write_mask: ColorWrites::ALL,
    })];
    let pipe = d.create_render_pipeline(&RenderPipelineDescriptor {
        label: Some(vs),
        layout: None,
        vertex: VertexState {
            module,
            entry_point: Some(vs),
            compilation_options: Default::default(),
            buffers: if post {
                &[]
            } else {
                std::slice::from_ref(&layout)
            },
        },
        primitive: PrimitiveState::default(),
        depth_stencil: (!post).then_some(DepthStencilState {
            format: DEPTH,
            depth_write_enabled: Some(!transparent),
            depth_compare: Some(CompareFunction::LessEqual),
            stencil: StencilState::default(),
            bias: if vs == "caster" {
                DepthBiasState {
                    constant: 2,
                    slope_scale: 1.45,
                    clamp: 0.,
                }
            } else {
                DepthBiasState::default()
            },
        }),
        multisample: Default::default(),
        fragment: fs.map(|name| FragmentState {
            module,
            entry_point: Some(name),
            compilation_options: Default::default(),
            targets: &targets,
        }),
        multiview_mask: None,
        cache: None,
    });
    let items: Vec<_> = entries
        .iter()
        .map(|(binding, resource)| BindGroupEntry {
            binding: *binding,
            resource: resource.clone(),
        })
        .collect();
    let group = d.create_bind_group(&BindGroupDescriptor {
        label: Some(vs),
        layout: &pipe.get_bind_group_layout(0),
        entries: &items,
    });
    Pass { pipe, group }
}

pub fn adapter(i: &Instance, surface: Option<&Surface>) -> Adapter {
    pollster::block_on(i.request_adapter(&RequestAdapterOptions {
        power_preference: PowerPreference::HighPerformance,
        compatible_surface: surface,
        force_fallback_adapter: false,
        ..Default::default()
    }))
    .expect("Vulkan or DX12 GPU")
}

struct Targets {
    color: Layer,
    depth: Layer,
    glow: Layer,
    highlights: Pass,
    post: Pass,
    size: Extent3d,
}

impl Targets {
    fn new(
        d: &Device,
        shader: &ShaderModule,
        params: &Buffer,
        format: TextureFormat,
        w: u32,
        h: u32,
        sampling: Sampling,
    ) -> Self {
        let scale = sampling.scale((w, h));
        let size = extent(w * scale, h * scale);
        let color = Layer::new(d, size, HDR, "Studio colour");
        let depth = Layer::new(d, size, DEPTH, "Studio depth");
        let linear = d.create_sampler(&SamplerDescriptor {
            mag_filter: FilterMode::Linear,
            min_filter: FilterMode::Linear,
            ..Default::default()
        });
        let glow = Layer::new(
            d,
            extent(w.div_ceil(4), h.div_ceil(4)),
            HDR,
            "Studio highlights",
        );
        let highlights = pipeline(
            d,
            shader,
            "screen",
            Some("gather_light"),
            HDR,
            &[
                (0, params.as_entire_binding()),
                (6, BindingResource::TextureView(&color.view)),
                (9, BindingResource::Sampler(&linear)),
            ],
        );
        let post = pipeline(
            d,
            shader,
            "screen",
            Some("develop"),
            format,
            &[
                (0, params.as_entire_binding()),
                (6, BindingResource::TextureView(&color.view)),
                (7, BindingResource::TextureView(&depth.view)),
                (9, BindingResource::Sampler(&linear)),
                (11, BindingResource::TextureView(&glow.view)),
            ],
        );
        Self {
            color,
            depth,
            glow,
            highlights,
            post,
            size,
        }
    }
}

pub struct Renderer {
    pub d: Device,
    pub q: Queue,
    pub catalog: Catalog,
    models: Vec<Specimen>,
    params: Buffer,
    bones: Buffer,
    shader: ShaderModule,
    shadow: Layer,
    cast: Pass,
    lit: Pass,
    glass: Pass,
    format: TextureFormat,
    targets: Targets,
    sampling: Sampling,
    overlay: Overlay,
}
impl Renderer {
    pub fn new(
        adapter: Adapter,
        w: u32,
        h: u32,
        format: TextureFormat,
        sampling: Sampling,
    ) -> Self {
        let info = adapter.get_info();
        println!("{} {:?}, {} x {}", info.name, info.backend, w, h);
        let (d, q) =
            pollster::block_on(adapter.request_device(&DeviceDescriptor::default())).unwrap();
        let shader = d.create_shader_module(ShaderModuleDescriptor {
            label: Some("Nature studio"),
            source: ShaderSource::Wgsl(
                concat!(
                    include_str!("studio.wgsl"),
                    "\n",
                    include_str!("glow.wgsl"),
                    "\n",
                    include_str!("survey.wgsl"),
                    "\n",
                    include_str!("glass.wgsl"),
                    "\n",
                    include_str!("sea.wgsl"),
                    "\n",
                    include_str!("cafe.wgsl"),
                    "\n",
                    include_str!("farm.wgsl"),
                    "\n",
                    include_str!("grove.wgsl"),
                    "\n",
                    include_str!("retro.wgsl"),
                    "\n",
                    include_str!("lighting.wgsl"),
                    "\n",
                    include_str!("resolve.wgsl")
                )
                .into(),
            ),
        });
        let make_buffer = |size, usage| {
            d.create_buffer(&BufferDescriptor {
                size,
                usage: usage | BufferUsages::COPY_DST,
                label: None,
                mapped_at_creation: false,
            })
        };
        let params = make_buffer(size_of::<Frame>() as u64, BufferUsages::UNIFORM);
        let bones = make_buffer(4096 * 64, BufferUsages::STORAGE);
        let shadow = Layer::new(
            &d,
            extent(TILE * 4, TILE * 2),
            DEPTH,
            "Independent sun maps",
        );
        let compare = d.create_sampler(&SamplerDescriptor {
            compare: Some(CompareFunction::LessEqual),
            mag_filter: FilterMode::Linear,
            min_filter: FilterMode::Linear,
            ..Default::default()
        });
        let repeat = d.create_sampler(&SamplerDescriptor {
            mag_filter: FilterMode::Linear,
            min_filter: FilterMode::Linear,
            mipmap_filter: MipmapFilterMode::Linear,
            address_mode_u: AddressMode::MirrorRepeat,
            address_mode_v: AddressMode::MirrorRepeat,
            ..Default::default()
        });
        let art = palette::art(&d, &q);
        let lut = palette::lut(&d, &q);
        let mut catalog = Catalog::new();
        let rest = catalog.pose(0., 0.);
        let mut placements = vec![Placement::IDENTITY];
        let models = catalog
            .models
            .iter_mut()
            .map(|m| Specimen::upload(&d, m, &rest, &mut placements))
            .collect::<Vec<_>>();
        assert!(placements.len() < SLOT_STRIDE as usize);
        let instances = d.create_buffer_init(&util::BufferInitDescriptor {
            label: Some("Exhibit placements"),
            contents: bytemuck::cast_slice(&placements),
            usage: BufferUsages::STORAGE,
        });
        use BindingResource::{Sampler as S, TextureView as T};

        let light = [
            (0, params.as_entire_binding()),
            (1, bones.as_entire_binding()),
            (8, instances.as_entire_binding()),
            (2, T(&shadow.view)),
            (3, S(&compare)),
            (4, T(&art)),
            (5, S(&repeat)),
            (10, T(&lut)),
        ];
        let cast = pipeline(&d, &shader, "caster", None, HDR, &light[..3]);
        let lit = pipeline(&d, &shader, "solid", Some("paint"), HDR, &light);
        let glass = pipeline(&d, &shader, "solid", Some("glaze"), HDR, &light[..3]);
        let targets = Targets::new(&d, &shader, &params, format, w, h, sampling);
        let overlay = Overlay::new(&d, format);
        println!(
            "{} exhibits, {} triangles with {} placed copies, {:.1} MiB of mesh buffers",
            models.len(),
            models.iter().map(|m| m.triangles).sum::<u32>(),
            placements.len() - 1,
            models.iter().map(|m| m.geometry.bytes()).sum::<u64>() as f64 / 1048576.
        );
        Self {
            d,
            q,
            catalog,
            models,
            params,
            bones,
            shader,
            shadow,
            cast,
            lit,
            glass,
            targets,
            sampling,
            format,
            overlay,
        }
    }
    pub fn info(&self, id: usize) -> crate::overlay::Info<'_> {
        Self::description(&self.models[id], &self.catalog.models[id])
    }
    fn description<'a>(m: &Specimen, model: &'a Model) -> crate::overlay::Info<'a> {
        crate::overlay::Info {
            name: &model.name,
            triangles: m.triangles,
            materials: m.materials,
            size: m.rest_size,
            interaction: model.interaction,
        }
    }
    pub fn resize(&mut self, w: u32, h: u32) {
        self.targets = Targets::new(
            &self.d,
            &self.shader,
            &self.params,
            self.format,
            w,
            h,
            self.sampling,
        );
    }
    pub fn draw(
        &mut self,
        enc: &mut CommandEncoder,
        out: &TextureView,
        g: &Gallery,
        l: &Layout,
        mouse: Option<egui::Pos2>,
    ) {
        let t = &self.targets;
        let mut f = Frame::zeroed();
        let sw = t.size.width as f32;
        let sh = t.size.height as f32;
        if g.comparing() {
            let base = l.slots[0].rect;
            f.grid = vec4(base.left(), base.top(), base.width(), base.height());
            f.studies = crate::lighting::Light::ALL.map(|light| light.uniform());
        }
        f.controls = vec4(
            sw / l.size.x,
            0.,
            g.action_phase(),
            if g.focus.is_some() && !g.comparing() {
                2.1
            } else {
                1.
            },
        );
        f.screen = vec4(
            sw,
            sh,
            g.mode as f32,
            if g.transparent {
                -1.
            } else if self.format.is_srgb() {
                1.
            } else {
                0.
            },
        );
        f.waves = crate::craft::harbor::SWELLS;
        f.light = g.light.active(g.mode).uniform();
        let pose = self.catalog.pose(g.time, g.action_phase());
        let mut dimensions = [Vec3::ZERO; PAGE];
        for (i, s) in l.slots.iter().enumerate() {
            (f.cameras[i], dimensions[i]) =
                self.models[s.id].camera(&self.catalog.models[s.id], g, s.rect, i);
            if let Some(joint) = self.catalog.models[s.id]
                .emitter
                .as_ref()
                .and_then(|e| e.joint)
            {
                let light = f.cameras[i].source;
                f.cameras[i].source = pose[joint].transform_point3(light.xyz()).extend(light.w);
            }
            // A light's influence is projected into its own atlas cell. A
            // white hull or sail should never seed the glow of the next model.
            let cam = f.cameras[i];
            let strength = cam.radiance.xyz().max_element();
            let bloom = if g.mode == 0 && !g.transparent {
                g.slot_light(i).bloom()
            } else {
                0.
            };
            if bloom > 0. && cam.source.w > 0. && strength > 0. {
                let center = cam.vp.transform_point3(cam.source.xyz()).xy() * vec2(0.5, -0.5) + 0.5;
                let px = vec2(s.rect.left(), s.rect.top())
                    + center * vec2(s.rect.width(), s.rect.height());
                let radius = 0.5 * cam.vp.row(0).xyz().length() * s.rect.width() * cam.source.w;
                f.lamps[i] = vec4(px.x, px.y, radius, strength.min(1.));
                f.controls.y = bloom;
                if g.comparing() {
                    f.glow[i] = bloom;
                }
            }
        }
        self.q.write_buffer(&self.params, 0, bytemuck::bytes_of(&f));
        self.q
            .write_buffer(&self.bones, 0, bytemuck::cast_slice(&pose));
        for casting in [true, false] {
            let (p, depth) = if casting {
                (&self.cast, &self.shadow)
            } else {
                (&self.lit, &t.depth)
            };
            let colors = [Some(RenderPassColorAttachment {
                view: &t.color.view,
                depth_slice: None,
                resolve_target: None,
                ops: Operations {
                    load: LoadOp::Clear(if g.transparent {
                        Color::TRANSPARENT
                    } else {
                        Color {
                            r: 1.,
                            g: 1.,
                            b: 1.,
                            a: 0.,
                        }
                    }),
                    store: StoreOp::Store,
                },
            })];
            let mut render = enc.begin_render_pass(&RenderPassDescriptor {
                label: Some(if casting { "Shadows" } else { "Exhibits" }),
                color_attachments: if casting { &[] } else { &colors },
                depth_stencil_attachment: Some(RenderPassDepthStencilAttachment {
                    view: &depth.view,
                    depth_ops: Some(Operations {
                        load: LoadOp::Clear(1.),
                        store: StoreOp::Store,
                    }),
                    stencil_ops: None,
                }),
                ..Default::default()
            });
            render.set_pipeline(&p.pipe);
            render.set_bind_group(0, &p.group, &[]);
            for (i, s) in l.slots.iter().enumerate() {
                let m = &self.models[s.id];
                let tile = f.cameras[i].tile;
                let r = if casting {
                    tile * vec4(4., 2., 4., 2.) * TILE as f32
                } else {
                    let k = sw / l.size.x;
                    let a = (s.rect.min.to_vec2() * k).round();
                    let b = (s.rect.max.to_vec2() * k).round();
                    vec4(a.x, a.y, b.x - a.x, b.y - a.y)
                };
                if r.z < 1. || r.w < 1. {
                    continue;
                }
                render.set_viewport(r.x, r.y, r.z, r.w, 0., 1.);
                render.set_scissor_rect(r.x as u32, r.y as u32, r.z as u32, r.w as u32);
                let ground = self.catalog.models[s.id].pitch + g.pitch > 0.;
                m.draw(&mut render, i, g.mode, casting, ground, (p, &self.glass));
            }
        }
        if f.controls.y > 0. {
            t.highlights
                .fullscreen(enc, &t.glow.view, "Bright surfaces");
        }
        t.post.fullscreen(enc, out, "Resolve");
        if !g.transparent && (!g.hidden || g.title.is_some_and(|t| !t.clean)) {
            let info = l
                .slots
                .iter()
                .enumerate()
                .map(|(index, s)| crate::overlay::Info {
                    size: dimensions[index],
                    ..Self::description(&self.models[s.id], &self.catalog.models[s.id])
                })
                .collect::<Vec<_>>();
            let frame = crate::overlay::Labels {
                g,
                l,
                mouse,
                info: &info,
                total: self.catalog.groups[g.tab].len(),
            };
            self.overlay.draw(&self.d, &self.q, enc, out, frame);
        }
    }
}
