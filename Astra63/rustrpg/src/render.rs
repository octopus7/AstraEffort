use crate::{
    effects,
    game::Game,
    hud::Hud,
    world::{DrawList, Transform, Vertex, World},
};
use bytemuck::{Pod, Zeroable};
use glam::Vec3;
use std::sync::Arc;
use wgpu::{util::DeviceExt, *};
use winit::window::Window;
mod clouds;
mod portraits;
mod post;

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
    screen: [f32; 4],
    hero: [f32; 4],
    sky: crate::light::Light,
    contacts: [[f32; 4]; 16],
    gust: [f32; 4],
    sparks: [LocalLight; 4],
    warnings: [Warning; 4],
    preview: [f32; 4],
    skin: [[f32; 16]; 6],
    ends: [[f32; 16]; 4],
    legs: [[f32; 4]; 4],
}

#[repr(C)]
#[derive(Default, Copy, Clone, Pod, Zeroable)]
struct LocalLight {
    center: [f32; 4],
    color: [f32; 4],
}
fn local_lights(g: &Game, pose: &crate::pose::HeroPose) -> [LocalLight; 4] {
    use crate::game::FxKind;
    use glam::vec3;
    let mut lights = [LocalLight::default(); 4];
    let mut add = lights.iter_mut();
    let crystal = pose.crystal.transform_point3(if pose.chord.is_some() {
        Vec3::ZERO
    } else {
        Vec3::Z * 0.56
    });
    let pulse = pose.path.last().map_or(0., |p| p.1);
    let blue = vec3(0.014, 0.099, 0.191);
    let gold = vec3(0.202, 0.11, 0.023);
    *add.next().unwrap() = LocalLight {
        center: crystal.extend(0.71).into(),
        color: (blue * 0.73 + if g.hero.stage == 4 { blue } else { gold } * pulse)
            .extend(0.)
            .into(),
    };
    for (slot, f) in add.zip(g.fx.iter().rev().filter(|f| {
        matches!(
            f.kind,
            FxKind::Hit | FxKind::Block | FxKind::Blast | FxKind::Flash
        )
    })) {
        let decay = (1. - f.time / f.life).powi(2);
        let (range, power) = match f.kind {
            FxKind::Hit => (1.66, 0.53),
            FxKind::Flash => (1.38, 0.22),
            _ => (2.74, 0.51),
        };
        slot.center = f.p.extend(1. / (range * range)).into();
        slot.color = (f.tint * f.tint * decay * power).extend(0.).into();
    }
    lights
}

#[repr(C)]
#[derive(Default, Copy, Clone, Pod, Zeroable)]
struct Warning {
    area: [f32; 4],
    facing: [f32; 4],
}

// Up to three melee windups and the guardian's single cast. Build the
// footprint from the same radius, angle and flight rate as the simulation.
fn warnings(game: &Game) -> ([Warning; 4], usize) {
    use crate::game::{FLIGHT_RATE, Kind, LANDING_RADIUS, MELEE_FRONT, forward};
    let mut slots = [Warning::default(); 4];
    let mut count = 0;
    let mut add = |p: Vec3, progress: f32, sector: Option<(f32, Vec3)>| {
        let (radius, face) = sector.unwrap_or((LANDING_RADIUS, Vec3::ZERO));
        if let Some(slot) = slots.get_mut(count) {
            slot.area = [p.x, p.z, radius, progress];
            slot.facing = [
                face.x,
                face.z,
                MELEE_FRONT,
                if sector.is_some() { 0. } else { 1. },
            ];
            count += 1;
        }
    };
    let prepare = Kind::Golem.windup();
    let flight = FLIGHT_RATE.recip();
    for rock in &game.rocks {
        add(
            rock.to,
            (prepare + rock.age * flight) / (prepare + flight),
            None,
        );
    }
    for e in game.enemies.iter().filter(|e| e.alive() && e.wind > 0.) {
        if e.throw {
            add(e.aim, (prepare - e.wind) / (prepare + flight), None);
        } else {
            add(
                e.p,
                1. - e.wind / e.kind.windup(),
                Some((e.kind.danger_radius(), forward(e.yaw))),
            );
        }
    }
    (slots, count)
}

// Fixed upper bound: one hero, up to eleven enemies and two feet.
fn contacts(game: &Game, feet: [Vec3; 2]) -> ([[f32; 4]; 16], usize) {
    let mut slots = [[0.; 4]; 16];
    let mut count = 0;
    let mut add = |p: Vec3, radius: f32, amount: f32| {
        let surface = if game.mode == crate::game::Mode::Select {
            game.hero.p.y
        } else {
            crate::game::ground(p.x, p.z)
        };
        let lift = (p.y - surface).max(0.);
        let scale = radius + 0.09 * lift;
        if let Some(item) = slots.get_mut(count) {
            *item = [p.x, p.z, 1. / (scale * scale), amount / (1. + 2.7 * lift)];
            count += 1;
        }
    };
    let h = &game.hero;
    add(h.p, 0.67, 0.30);
    for foot in feet {
        add(foot, 0.186, 0.454);
    }
    for e in &game.enemies {
        add(
            e.p,
            e.kind.radius() * 1.39,
            0.49 * (1. - e.dead * 1.72).max(0.),
        );
    }
    (slots, count)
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
    present: TextureView,
    images: post::Images,
}
impl Targets {
    fn new(
        d: &Device,
        w: u32,
        h: u32,
        f: TextureFormat,
        lens: &post::Post,
        shadow: &TextureView,
    ) -> Self {
        let view = |fmt| {
            texture(d, w, h, fmt, MSAA, TextureUsages::RENDER_ATTACHMENT)
                .create_view(&Default::default())
        };
        let depth = texture(
            d,
            w,
            h,
            DEPTH,
            MSAA,
            TextureUsages::RENDER_ATTACHMENT | TextureUsages::TEXTURE_BINDING,
        )
        .create_view(&Default::default());
        let images = lens.images(d, w, h, &depth, shadow);
        Self {
            color: view(post::HDR),
            depth,
            present: view(f),
            images,
        }
    }
}
struct Pipelines {
    sky: RenderPipeline,
    weather: RenderPipeline,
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
    let shader = d.create_shader_module(ShaderModuleDescriptor {
        label: Some("Meadow"),
        source: ShaderSource::Wgsl(
            concat!(
                include_str!("common.wgsl"),
                "\n",
                include_str!("field.wgsl"),
                "\n",
                include_str!("sky.wgsl"),
                "\n",
                include_str!("weather.wgsl"),
                "\n",
                include_str!("surfaces.wgsl"),
                "\n",
                include_str!("actors.wgsl"),
                "\n",
                include_str!("effects.wgsl")
            )
            .into(),
        ),
    });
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
        let shadow = vs == "shadow_vs";
        let ui = vs == "ui_vs";
        let groups = [Some(u), Some(t)];
        let layout = d.create_pipeline_layout(&PipelineLayoutDescriptor {
            label: Some(vs),
            bind_group_layouts: if shadow { &groups[..1] } else { &groups },
            immediate_size: 0,
        });
        let targets = [Some(ColorTargetState {
            format: if ui { format } else { post::HDR },
            blend: if ui {
                Some(BlendState::ALPHA_BLENDING)
            } else if blend {
                // Keep track of scene visibility underneath translucent effects.
                Some(BlendState {
                    color: BlendState::ALPHA_BLENDING.color,
                    alpha: BlendComponent {
                        src_factor: BlendFactor::Zero,
                        dst_factor: BlendFactor::OneMinusSrcAlpha,
                        operation: BlendOperation::Add,
                    },
                })
            } else {
                None
            },
            write_mask: ColorWrites::ALL,
        })];
        let fragment = Some(FragmentState {
            module: &shader,
            entry_point: Some(fs),
            compilation_options: Default::default(),
            targets: if shadow { &[] } else { &targets },
        });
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
            depth_stencil: (!ui).then_some(DepthStencilState {
                format: DEPTH,
                depth_write_enabled: Some(depth_write),
                depth_compare: Some(CompareFunction::LessEqual),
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
        weather: pipe("weather_vs", "weather_fs", &[], false, true),
        models: pipe("model_vs", "model_fs", &mesh, true, false),
        shadows: pipe("shadow_vs", "shadow_fs", &mesh, true, false),
        fx: pipe("effect_vs", "effect_fs", &ink, false, true),
        hud: pipe("ui_vs", "ui_fs", &ink, false, true),
    }
}
pub enum Capture<'a> {
    Image(&'a std::path::Path),
    Video(&'a mut dyn std::io::Write),
    Motion(&'a mut dyn std::io::Write, f32, f32),
}
pub struct Renderer {
    device: Device,
    queue: Queue,
    surface: Option<Surface<'static>>,
    config: Option<SurfaceConfiguration>,
    vertices: Buffer,
    indices: Buffer,
    instances: Buffer,
    draws: DrawList,
    ink: Buffer,
    uniforms: Buffer,
    shadow: TextureView,
    atlas: Texture,
    scene_group: BindGroup,
    texture_group: BindGroup,
    pipes: Pipelines,
    lens: post::Post,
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
                binding(4, tex(TextureSampleType::Float { filterable: true })),
                binding(5, BindingType::Sampler(SamplerBindingType::Filtering)),
                binding(6, tex(TextureSampleType::Float { filterable: true })),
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
        let cloud_view = clouds::create(d, &queue);
        let portraits = portraits::create(d, &queue);
        let wrap = d.create_sampler(&SamplerDescriptor {
            label: Some("Horizon repeat"),
            address_mode_u: AddressMode::Repeat,
            min_filter: FilterMode::Linear,
            mag_filter: FilterMode::Linear,
            ..Default::default()
        });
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
                BindGroupEntry {
                    binding: 4,
                    resource: BindingResource::TextureView(&cloud_view),
                },
                BindGroupEntry {
                    binding: 5,
                    resource: BindingResource::Sampler(&wrap),
                },
                BindGroupEntry {
                    binding: 6,
                    resource: BindingResource::TextureView(&portraits),
                },
            ],
        });
        let pipes = make_pipelines(d, format, &scene_layout, &texture_layout);
        let lens = post::Post::new(d, &scene_layout, format);
        let targets = Targets::new(d, w, h, format, &lens, &shadow);
        Self {
            device,
            queue,
            surface,
            config,
            vertices,
            indices,
            instances,
            draws: DrawList::default(),
            ink,
            uniforms,
            shadow,
            atlas,
            scene_group,
            texture_group,
            pipes,
            lens,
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
    pub fn finish(&self) {
        self.device.poll(PollType::wait_indefinitely()).unwrap();
    }
    pub fn set_language(
        &mut self,
        language: crate::language::Language,
        picker: Option<crate::language::Picker>,
        cursor: glam::Vec2,
    ) {
        self.hud.language = language;
        self.hud.picker = picker;
        self.hud.language_hover =
            picker.and_then(|_| Hud::language_at(cursor, self.width, self.height));
    }

    pub fn roster_input(&mut self, cursor: glam::Vec2, returning: bool) {
        self.hud.returning = returning;
        self.hud.roster_hover = Hud::roster_at(cursor, self.width, self.height);
    }
    pub fn sky_hover(&mut self, cursor: glam::Vec2) {
        self.hud.sky_hover = Hud::sky_at(cursor, self.width, self.height, false);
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
        self.targets = Targets::new(&self.device, w, h, self.format, &self.lens, &self.shadow);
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
        let canvas = if g.mode == crate::game::Mode::Sky {
            Hud::sky_canvas(self.width, self.height)
        } else {
            Hud::canvas(self.width, self.height)
        };
        // Recording-only camera, independent of gameplay movement and aim.
        let (view, eye) = if let Some(Capture::Motion(_, yaw, distance)) = &capture {
            let focus = g.hero.p + Vec3::Y * (0.81 - 0.105 * g.hero.air);
            let eye = focus - crate::game::forward(*yaw) * (*distance + 0.24 * g.hero.air)
                + Vec3::Y * 0.36;
            let vp = glam::camera::rh::proj::directx::perspective(
                32_f32.to_radians(),
                aspect,
                0.055,
                230.,
            ) * glam::camera::rh::view::look_at_mat4(eye, focus, Vec3::Y);
            (vp, eye)
        } else {
            g.camera(aspect)
        };
        let sky = crate::light::Light::new(&g.climate);
        let sun = Vec3::from_slice(&sky.key);
        // Snap the shadow projection to its own texel grid instead of moving it
        // a world metre at a time each time the player crosses a cell boundary.
        let c = g.hero.p * 0.75;
        let mut light =
            glam::camera::rh::proj::directx::orthographic(-40., 40., -40., 40., 0.1, 159.)
                * glam::camera::rh::view::look_at_mat4(c + sun * 80., c, Vec3::Y);
        let texels = SHADOW as f32 * 0.5;
        light.w_axis.x = (light.w_axis.x * texels).round() / texels;
        light.w_axis.y = (light.w_axis.y * texels).round() / texels;
        let pose = self.world.update(g);
        let (contacts, count) = contacts(g, pose.feet);
        let gust =
            g.fx.iter()
                .rev()
                .find(|fx| {
                    matches!(
                        fx.kind,
                        crate::game::FxKind::Blast | crate::game::FxKind::Dust
                    )
                })
                .map_or([0.; 4], |fx| {
                    let age = fx.time / fx.life;
                    [fx.p.x, fx.p.z, fx.size * age.sqrt(), 1. - age * age]
                });
        let (warnings, warning_count) = warnings(g);
        let cam = Camera {
            skin: pose.skin.map(|matrix| matrix.to_cols_array()),
            ends: pose.ends.map(|matrix| matrix.to_cols_array()),
            legs: pose.legs.map(|p| p.extend(0.).to_array()),
            warnings,
            preview: [
                if matches!(
                    g.mode,
                    crate::game::Mode::Select | crate::game::Mode::Portrait
                ) {
                    eye.distance(g.hero.p + Vec3::Y * 0.9)
                } else {
                    0.
                },
                if g.mode == crate::game::Mode::Select {
                    1.
                } else {
                    0.
                },
                g.showcase.reveal,
                0.,
            ],
            view: view.to_cols_array(),
            inv: view.inverse().to_cols_array(),
            light: light.to_cols_array(),
            eye: eye.extend(g.time).to_array(),
            sky,
            hero: g.hero.p.extend(count as f32).into(),
            contacts,
            gust,
            sparks: local_lights(g, &pose),
            screen: [
                canvas.x,
                canvas.y,
                if self.format.is_srgb() { 1. } else { 0. },
                warning_count as f32,
            ],
        };
        self.draws.update(&self.world.batches, view, light);
        let mut paint = effects::paint(g, &pose, eye);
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
        self.queue.write_buffer(
            &self.instances,
            0,
            bytemuck::cast_slice(&self.draws.instances),
        );
        self.queue
            .write_buffer(&self.ink, 0, bytemuck::cast_slice(&paint));
        let mut encoder = self.device.create_command_encoder(&Default::default());
        let colors = [Some(RenderPassColorAttachment {
            view: &self.targets.color,
            depth_slice: None,
            resolve_target: Some(&self.targets.images.scene),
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
                        store: StoreOp::Store,
                    }),
                    stencil_ops: None,
                }),
                ..Default::default()
            });
            pass.set_bind_group(0, &self.scene_group, &[]);
            if !shadow {
                pass.set_bind_group(1, &self.texture_group, &[]);
            }
            pass.set_pipeline(if shadow {
                &self.pipes.shadows
            } else {
                &self.pipes.models
            });
            pass.set_vertex_buffer(0, self.vertices.slice(..));
            pass.set_vertex_buffer(1, self.instances.slice(..));
            pass.set_index_buffer(self.indices.slice(..), IndexFormat::Uint32);
            let ranges = &self.draws.ranges[usize::from(shadow)];
            for (b, range) in self.world.batches.iter().zip(ranges) {
                if !range.is_empty() {
                    pass.draw_indexed(b.indices.clone(), b.offset, range.clone());
                }
            }
            if !shadow {
                // Draw the far plane after opaque geometry. Early depth testing
                // skips both cloud layers for pixels covered by the landscape.
                pass.set_pipeline(&self.pipes.sky);
                pass.draw(0..3, 0..1);
                pass.set_pipeline(&self.pipes.weather);
                if g.climate.sky.y > 0.001 {
                    pass.draw(0..6, 0..12800);
                }
                if g.climate.sky.w > 0.001 {
                    pass.draw(0..6, 12800..19800);
                }
                pass.draw(0..6, 19800..20120);
                pass.set_vertex_buffer(0, self.ink.slice(..));
                pass.set_pipeline(&self.pipes.fx);
                pass.draw(0..n, 0..1);
            }
        }
        self.lens
            .bloom(&mut encoder, &self.targets.images, &self.scene_group);
        {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Tone map and HUD"),
                color_attachments: &[Some(RenderPassColorAttachment {
                    view: &self.targets.present,
                    depth_slice: None,
                    resolve_target: Some(&dest),
                    ops: Operations {
                        load: LoadOp::Clear(Color::BLACK),
                        store: StoreOp::Discard,
                    },
                })],
                ..Default::default()
            });
            self.lens
                .composite(&mut pass, &self.targets.images, &self.scene_group);
            if end > n {
                pass.set_pipeline(&self.pipes.hud);
                pass.set_bind_group(0, &self.scene_group, &[]);
                pass.set_bind_group(1, &self.texture_group, &[]);
                pass.set_vertex_buffer(0, self.ink.slice(..));
                pass.draw(n..end, 0..1);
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
            // Standard 720p, 1080p and 1440p captures have no padding.
            // The encoder can consume the mapped frame directly in that case.
            let row_bytes = self.width as usize * 4;
            let packed;
            let pixels: &[u8] = if row_bytes == stride as usize {
                &bytes
            } else {
                let mut rows = Vec::with_capacity(row_bytes * self.height as usize);
                for row in bytes.chunks_exact(stride as usize) {
                    rows.extend_from_slice(&row[..row_bytes]);
                }
                packed = rows;
                &packed
            };
            match path {
                Capture::Image(file) => image::save_buffer(
                    file,
                    pixels,
                    self.width,
                    self.height,
                    image::ColorType::Rgba8,
                )
                .unwrap(),
                Capture::Video(out) | Capture::Motion(out, ..) => {
                    out.write_all(pixels).expect("ffmpeg input closed")
                }
            }
            drop(bytes);
            buffer.unmap();
        }
    }
}
