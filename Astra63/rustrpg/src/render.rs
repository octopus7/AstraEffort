use crate::{
    effects,
    game::Game,
    hud::Hud,
    world::{Transform, Vertex, World},
};
use bytemuck::{Pod, Zeroable};
use glam::{Vec3, vec3};
use std::sync::Arc;
use wgpu::{util::DeviceExt, *};
use winit::window::Window;

#[repr(C)]
#[derive(Copy, Clone, Pod, Zeroable)]
pub struct Ink {
    pub p: [f32; 3],
    pub uv: [f32; 2],
    pub color: [f32; 4],
}
#[repr(C)]
#[derive(Copy, Clone, Pod, Zeroable)]
struct Camera {
    view: [f32; 16],
    light: [f32; 16],
    inv: [f32; 16],
    eye: [f32; 4],
    sun: [f32; 4],
    screen: [f32; 4],
}
const MSAA: u32 = 4;
const SHADOW: u32 = 3072;
const DEPTH: TextureFormat = TextureFormat::Depth32Float;
const MESH_ATTR: [VertexAttribute; 3] = vertex_attr_array![0=>Float32x3,1=>Float32x3,2=>Unorm8x4];
const MODEL_ATTR: [VertexAttribute; 5] =
    vertex_attr_array![3=>Float32x4,4=>Float32x4,5=>Float32x4,6=>Float32x4,7=>Float32x4];
const INK_ATTR: [VertexAttribute; 3] = vertex_attr_array![0=>Float32x3,1=>Float32x2,2=>Float32x4];
fn texture(
    d: &Device,
    width: u32,
    height: u32,
    format: TextureFormat,
    samples: u32,
    usage: TextureUsages,
) -> Texture {
    d.create_texture(&TextureDescriptor {
        label: None,
        size: Extent3d {
            width,
            height,
            depth_or_array_layers: 1,
        },
        mip_level_count: 1,
        sample_count: samples,
        dimension: TextureDimension::D2,
        format,
        usage,
        view_formats: &[],
    })
}
struct Targets {
    color: TextureView,
    depth: TextureView,
}
impl Targets {
    fn new(d: &Device, w: u32, h: u32, f: TextureFormat) -> Self {
        let view = |fmt| {
            texture(d, w, h, fmt, MSAA, TextureUsages::RENDER_ATTACHMENT)
                .create_view(&Default::default())
        };
        Self {
            color: view(f),
            depth: view(DEPTH),
        }
    }
}
struct Pipelines {
    sky: RenderPipeline,
    models: RenderPipeline,
    shadows: RenderPipeline,
    fx: RenderPipeline,
    hud: RenderPipeline,
}
fn make_pipelines(
    d: &Device,
    format: TextureFormat,
    u: &BindGroupLayout,
    t: &BindGroupLayout,
) -> Pipelines {
    let shader = d.create_shader_module(include_wgsl!("field.wgsl"));
    let mesh = [
        Some(VertexBufferLayout {
            array_stride: size_of::<Vertex>() as u64,
            step_mode: VertexStepMode::Vertex,
            attributes: &MESH_ATTR,
        }),
        Some(VertexBufferLayout {
            array_stride: size_of::<Transform>() as u64,
            step_mode: VertexStepMode::Instance,
            attributes: &MODEL_ATTR,
        }),
    ];
    let ink = [Some(VertexBufferLayout {
        array_stride: size_of::<Ink>() as u64,
        step_mode: VertexStepMode::Vertex,
        attributes: &INK_ATTR,
    })];
    let pipe = |vs: &str,
                fs: &str,
                buffers: &[Option<VertexBufferLayout>],
                depth_write: bool,
                blend: bool| {
        let shadow = fs.is_empty();
        let groups = [Some(u), Some(t)];
        let layout = d.create_pipeline_layout(&PipelineLayoutDescriptor {
            label: Some(vs),
            bind_group_layouts: if shadow { &groups[..1] } else { &groups },
            immediate_size: 0,
        });
        let targets = [Some(ColorTargetState {
            format,
            blend: if blend {
                Some(BlendState::ALPHA_BLENDING)
            } else {
                None
            },
            write_mask: ColorWrites::ALL,
        })];
        let fragment = if shadow {
            None
        } else {
            Some(FragmentState {
                module: &shader,
                entry_point: Some(fs),
                compilation_options: Default::default(),
                targets: &targets,
            })
        };
        d.create_render_pipeline(&RenderPipelineDescriptor {
            label: Some(vs),
            layout: Some(&layout),
            vertex: VertexState {
                module: &shader,
                entry_point: Some(vs),
                buffers,
                compilation_options: Default::default(),
            },
            primitive: PrimitiveState {
                cull_mode: None,
                ..Default::default()
            },
            depth_stencil: Some(DepthStencilState {
                format: DEPTH,
                depth_write_enabled: Some(depth_write),
                depth_compare: Some(if vs == "ui_vs" {
                    CompareFunction::Always
                } else {
                    CompareFunction::LessEqual
                }),
                stencil: Default::default(),
                bias: if shadow {
                    DepthBiasState {
                        constant: 2,
                        slope_scale: 1.8,
                        clamp: 0.,
                    }
                } else {
                    Default::default()
                },
            }),
            multisample: MultisampleState {
                count: if shadow { 1 } else { MSAA },
                ..Default::default()
            },
            fragment,
            multiview_mask: None,
            cache: None,
        })
    };
    Pipelines {
        sky: pipe("sky_vs", "sky_fs", &[], false, false),
        models: pipe("model_vs", "model_fs", &mesh, true, false),
        shadows: pipe("shadow_vs", "", &mesh, true, false),
        fx: pipe("effect_vs", "effect_fs", &ink, false, true),
        hud: pipe("ui_vs", "ui_fs", &ink, false, true),
    }
}
pub enum Capture<'a> {
    Image(&'a std::path::Path),
    Video(&'a mut dyn std::io::Write),
}
pub struct Renderer {
    device: Device,
    queue: Queue,
    surface: Option<Surface<'static>>,
    config: Option<SurfaceConfiguration>,
    vertices: Buffer,
    indices: Buffer,
    instances: Buffer,
    ink: Buffer,
    uniforms: Buffer,
    shadow: TextureView,
    atlas: Texture,
    scene_group: BindGroup,
    texture_group: BindGroup,
    pipes: Pipelines,
    targets: Targets,
    pub presented: u32,
    pub width: u32,
    pub height: u32,
    format: TextureFormat,
    world: World,
    hud: Hud,
}
impl Renderer {
    pub fn new(window: Option<Arc<Window>>, w: u32, h: u32) -> Self {
        let instance = Instance::new(InstanceDescriptor::new_without_display_handle_from_env());
        let surface = window.map(|win| instance.create_surface(win).expect("Window surface"));
        let adapter = pollster::block_on(instance.request_adapter(&RequestAdapterOptions {
            power_preference: PowerPreference::HighPerformance,
            compatible_surface: surface.as_ref(),
            ..Default::default()
        }))
        .expect("A DirectX 12 or Vulkan device is required");
        eprintln!("Graphics: {}", adapter.get_info().name);
        let (device, queue) =
            pollster::block_on(adapter.request_device(&DeviceDescriptor::default()))
                .expect("Device creation failed");
        let d = &device;
        let config = surface.as_ref().map(|s| {
            let mut cfg = s.get_default_config(&adapter, w, h).unwrap();
            let caps = s.get_capabilities(&adapter);
            cfg.format = caps
                .formats
                .iter()
                .find(|f| matches!(f, TextureFormat::Bgra8Unorm | TextureFormat::Rgba8Unorm))
                .copied()
                .unwrap_or(cfg.format);
            cfg.present_mode = PresentMode::AutoVsync;
            s.configure(d, &cfg);
            cfg
        });
        let format = config
            .as_ref()
            .map(|c| c.format)
            .unwrap_or(TextureFormat::Rgba8Unorm);
        let mut world = World::new();
        let init = |contents: &[u8], usage| {
            d.create_buffer_init(&util::BufferInitDescriptor {
                label: None,
                contents,
                usage,
            })
        };
        let vertices = init(bytemuck::cast_slice(&world.vertices), BufferUsages::VERTEX);
        let indices = init(bytemuck::cast_slice(&world.indices), BufferUsages::INDEX);
        eprintln!(
            "Scene: {} triangles in {} batches",
            world.indices.len() / 3,
            world.batches.len()
        );
        world.vertices = vec![];
        world.indices = vec![];
        let buf = |size, usage| {
            d.create_buffer(&BufferDescriptor {
                label: None,
                size,
                usage: BufferUsages::COPY_DST | usage,
                mapped_at_creation: false,
            })
        };
        let instances = buf(1024 * 1024, BufferUsages::VERTEX);
        let ink = buf(12 * 1024 * 1024, BufferUsages::VERTEX);
        let uniforms = buf(size_of::<Camera>() as u64, BufferUsages::UNIFORM);
        let scene_layout = d.create_bind_group_layout(&BindGroupLayoutDescriptor {
            label: None,
            entries: &[BindGroupLayoutEntry {
                binding: 0,
                visibility: ShaderStages::VERTEX_FRAGMENT,
                ty: BindingType::Buffer {
                    ty: BufferBindingType::Uniform,
                    has_dynamic_offset: false,
                    min_binding_size: None,
                },
                count: None,
            }],
        });
        let scene_group = d.create_bind_group(&BindGroupDescriptor {
            label: None,
            layout: &scene_layout,
            entries: &[BindGroupEntry {
                binding: 0,
                resource: uniforms.as_entire_binding(),
            }],
        });
        let binding = |binding, ty| BindGroupLayoutEntry {
            binding,
            visibility: ShaderStages::FRAGMENT,
            ty,
            count: None,
        };
        let tex = |sample_type| BindingType::Texture {
            sample_type,
            view_dimension: TextureViewDimension::D2,
            multisampled: false,
        };
        let texture_layout = d.create_bind_group_layout(&BindGroupLayoutDescriptor {
            label: None,
            entries: &[
                binding(0, tex(TextureSampleType::Depth)),
                binding(1, BindingType::Sampler(SamplerBindingType::Comparison)),
                binding(2, tex(TextureSampleType::Float { filterable: true })),
                binding(3, BindingType::Sampler(SamplerBindingType::Filtering)),
            ],
        });
        let shadow = texture(
            d,
            SHADOW,
            SHADOW,
            DEPTH,
            1,
            TextureUsages::RENDER_ATTACHMENT | TextureUsages::TEXTURE_BINDING,
        )
        .create_view(&Default::default());
        let atlas = texture(
            d,
            2048,
            2048,
            TextureFormat::R8Unorm,
            1,
            TextureUsages::COPY_DST | TextureUsages::TEXTURE_BINDING,
        );
        let letter_view = atlas.create_view(&Default::default());
        let smp = |compare| {
            d.create_sampler(&SamplerDescriptor {
                min_filter: FilterMode::Linear,
                mag_filter: FilterMode::Linear,
                compare,
                ..Default::default()
            })
        };
        let depth_sampler = smp(Some(CompareFunction::LessEqual));
        let glyph_sampler = smp(None);
        let texture_group = d.create_bind_group(&BindGroupDescriptor {
            label: None,
            layout: &texture_layout,
            entries: &[
                BindGroupEntry {
                    binding: 0,
                    resource: BindingResource::TextureView(&shadow),
                },
                BindGroupEntry {
                    binding: 1,
                    resource: BindingResource::Sampler(&depth_sampler),
                },
                BindGroupEntry {
                    binding: 2,
                    resource: BindingResource::TextureView(&letter_view),
                },
                BindGroupEntry {
                    binding: 3,
                    resource: BindingResource::Sampler(&glyph_sampler),
                },
            ],
        });
        let pipes = make_pipelines(d, format, &scene_layout, &texture_layout);
        let targets = Targets::new(d, w, h, format);
        Self {
            device,
            queue,
            surface,
            config,
            vertices,
            indices,
            instances,
            ink,
            uniforms,
            shadow,
            atlas,
            scene_group,
            texture_group,
            pipes,
            targets,
            presented: 0,
            width: w,
            height: h,
            format,
            world,
            hud: Hud::new(),
        }
    }
    pub fn obstacles(&self) -> Vec<(Vec3, f32)> {
        self.world.trees.clone()
    }
    pub fn resize(&mut self, w: u32, h: u32) {
        if w == 0 || h == 0 {
            return;
        }
        self.width = w;
        self.height = h;
        if let Some((cfg, s)) = self.config.as_mut().zip(self.surface.as_ref()) {
            cfg.width = w;
            cfg.height = h;
            s.configure(&self.device, cfg);
        }
        self.targets = Targets::new(&self.device, w, h, self.format);
    }
    pub fn draw(
        &mut self,
        g: &Game,
        help: bool,
        muted: bool,
        hide: bool,
        capture: Option<Capture>,
    ) {
        let frame = if let Some(s) = self.surface.as_ref() {
            match s.get_current_texture() {
                CurrentSurfaceTexture::Success(f) | CurrentSurfaceTexture::Suboptimal(f) => Some(f),
                CurrentSurfaceTexture::Outdated | CurrentSurfaceTexture::Lost => {
                    self.resize(self.width, self.height);
                    return;
                }
                CurrentSurfaceTexture::Occluded | CurrentSurfaceTexture::Timeout => return,
                _ => panic!("Surface validation failed"),
            }
        } else {
            None
        };
        let output = if let Some(f) = &frame {
            f.texture.clone()
        } else {
            texture(
                &self.device,
                self.width,
                self.height,
                self.format,
                1,
                TextureUsages::COPY_SRC | TextureUsages::RENDER_ATTACHMENT,
            )
        };
        let dest = output.create_view(&Default::default());
        let aspect = self.width as f32 / self.height as f32;
        let canvas = Hud::canvas(self.width, self.height);
        let (view, eye) = g.camera(aspect);
        let sun = vec3(-0.58, 0.97, 0.36).normalize();
        let c = (g.hero.p * 0.75).round();
        let light = glam::camera::rh::proj::directx::orthographic(-40., 40., -40., 40., 0.1, 159.)
            * glam::camera::rh::view::look_at_mat4(c + sun * 80., c, Vec3::Y);
        let cam = Camera {
            view: view.to_cols_array(),
            inv: view.inverse().to_cols_array(),
            light: light.to_cols_array(),
            eye: eye.extend(g.time).to_array(),
            sun: sun.extend(0.).into(),
            screen: [
                canvas.x,
                canvas.y,
                if self.format.is_srgb() { 1. } else { 0. },
                0.,
            ],
        };
        let hand = self.world.update(g);
        let all: Vec<_> = self
            .world
            .batches
            .iter()
            .flat_map(|b| b.instances.iter().copied())
            .collect();
        let mut paint = effects::paint(g, hand, eye);
        let n = paint.len() as u32;
        if !hide {
            self.hud.draw(g, view, canvas, help, muted);
            paint.append(&mut self.hud.ink);
            if self.hud.dirty {
                self.queue.write_texture(
                    self.atlas.as_image_copy(),
                    &self.hud.pixels,
                    TexelCopyBufferLayout {
                        offset: 0,
                        bytes_per_row: Some(2048),
                        rows_per_image: None,
                    },
                    self.atlas.size(),
                );
                self.hud.dirty = false;
            }
        }
        let end = paint.len() as u32;
        self.queue
            .write_buffer(&self.uniforms, 0, bytemuck::bytes_of(&cam));
        self.queue
            .write_buffer(&self.instances, 0, bytemuck::cast_slice(&all));
        self.queue
            .write_buffer(&self.ink, 0, bytemuck::cast_slice(&paint));
        let mut encoder = self.device.create_command_encoder(&Default::default());
        let colors = [Some(RenderPassColorAttachment {
            view: &self.targets.color,
            depth_slice: None,
            resolve_target: Some(&dest),
            ops: Operations {
                load: LoadOp::Clear(Color::BLACK),
                store: StoreOp::Discard,
            },
        })];
        for shadow in [true, false] {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: None,
                color_attachments: if shadow { &[] } else { &colors },
                depth_stencil_attachment: Some(RenderPassDepthStencilAttachment {
                    view: if shadow {
                        &self.shadow
                    } else {
                        &self.targets.depth
                    },
                    depth_ops: Some(Operations {
                        load: LoadOp::Clear(1.),
                        store: if shadow {
                            StoreOp::Store
                        } else {
                            StoreOp::Discard
                        },
                    }),
                    stencil_ops: None,
                }),
                ..Default::default()
            });
            pass.set_bind_group(0, &self.scene_group, &[]);
            if !shadow {
                pass.set_bind_group(1, &self.texture_group, &[]);
                pass.set_pipeline(&self.pipes.sky);
                pass.draw(0..3, 0..1);
            }
            pass.set_pipeline(if shadow {
                &self.pipes.shadows
            } else {
                &self.pipes.models
            });
            pass.set_vertex_buffer(0, self.vertices.slice(..));
            pass.set_vertex_buffer(1, self.instances.slice(..));
            pass.set_index_buffer(self.indices.slice(..), IndexFormat::Uint32);
            let mut base = 0;
            for b in &self.world.batches {
                let next = base + b.instances.len() as u32;
                if (!shadow || b.shadows) && next > base {
                    pass.draw_indexed(b.indices.clone(), b.offset, base..next);
                }
                base = next;
            }
            if !shadow {
                pass.set_vertex_buffer(0, self.ink.slice(..));
                pass.set_pipeline(&self.pipes.fx);
                pass.draw(0..n, 0..1);
                if end > n {
                    pass.set_pipeline(&self.pipes.hud);
                    pass.draw(n..end, 0..1);
                }
            }
        }
        let stride = (self.width * 4).next_multiple_of(256);
        let download = if capture.is_some() {
            let buffer = self.device.create_buffer(&BufferDescriptor {
                label: None,
                size: u64::from(stride) * u64::from(self.height),
                usage: BufferUsages::MAP_READ | BufferUsages::COPY_DST,
                mapped_at_creation: false,
            });
            encoder.copy_texture_to_buffer(
                output.as_image_copy(),
                TexelCopyBufferInfo {
                    buffer: &buffer,
                    layout: TexelCopyBufferLayout {
                        offset: 0,
                        bytes_per_row: Some(stride),
                        rows_per_image: None,
                    },
                },
                output.size(),
            );
            Some(buffer)
        } else {
            None
        };
        self.queue.submit([encoder.finish()]);
        if let Some(frame) = frame {
            self.queue.present(frame);
            self.presented = self.presented.wrapping_add(1)
        }
        if let Some((path, buffer)) = capture.zip(download) {
            let data = buffer.slice(..);
            data.map_async(MapMode::Read, |r| r.unwrap());
            self.device.poll(PollType::wait_indefinitely()).unwrap();
            let bytes = data.get_mapped_range().unwrap();
            let pixels: Vec<u8> = bytes
                .chunks_exact(stride as usize)
                .flat_map(|row| row[..self.width as usize * 4].iter().copied())
                .collect();
            match path {
                Capture::Image(file) => image::save_buffer(
                    file,
                    &pixels,
                    self.width,
                    self.height,
                    image::ColorType::Rgba8,
                )
                .unwrap(),
                Capture::Video(out) => out.write_all(&pixels).expect("ffmpeg input closed"),
            }
            drop(bytes);
            buffer.unmap();
        }
    }
}
