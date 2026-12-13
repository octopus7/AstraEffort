use crate::{
    cinema::{Cast, Shot},
    mesh::*,
    palette, people,
    trees::Forest,
};
use glam::*;
use wgpu::{util::DeviceExt, *};
mod skylight;
const HDR: TextureFormat = TextureFormat::Rgba16Float;
const DEPTH: TextureFormat = TextureFormat::Depth32Float;
const SHADOW: u32 = 4096;
const ATTRS: [VertexAttribute; 6] = vertex_attr_array![0=>Float32x3,1=>Float32x3,2=>Float32x2,3=>Unorm8x4,4=>Float32x4,5=>Float32x4];

#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Params {
    vp: Mat4,
    inv: Mat4,
    light: Mat4,
    mirror: Mat4,
    eye_time: Vec4,
    sun_mode: Vec4,
    lens: Vec4,
    viewport: Vec4,
    flues: [Vec4; 4],
    steps: [Vec4; crate::street::IMPACTS],
    orchard: Vec4,
}
struct Layer {
    tex: Texture,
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
            usage: TextureUsages::TEXTURE_BINDING
                | TextureUsages::RENDER_ATTACHMENT
                | TextureUsages::COPY_SRC
                | TextureUsages::COPY_DST,
            view_formats: &[],
        });
        let view = tex.create_view(&Default::default());
        Self { tex, view }
    }
}
struct Pass {
    pipe: RenderPipeline,
    group: BindGroup,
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
    let particles = vs == "motes";
    let targets = [Some(ColorTargetState {
        format,
        blend: particles.then_some(BlendState::ALPHA_BLENDING),
        write_mask: ColorWrites::ALL,
    })];
    let pipe = d.create_render_pipeline(&RenderPipelineDescriptor {
        label: Some(vs),
        layout: None,
        vertex: VertexState {
            module,
            entry_point: Some(vs),
            compilation_options: Default::default(),
            buffers: if post || particles {
                &[]
            } else {
                std::slice::from_ref(&layout)
            },
        },
        primitive: PrimitiveState::default(),
        depth_stencil: (!post).then_some(DepthStencilState {
            format: DEPTH,
            depth_write_enabled: Some(!particles),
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
#[derive(Clone, Copy, PartialEq, Eq)]
enum Group {
    Land,
    Villager,
    Birds,
    Fruit,
}
struct Batch {
    group: Group,
    buffer: Buffer,
    count: u32,
    center: Vec3,
    extent: Vec3,
    actor: Option<usize>,
}
fn batches(device: &Device, mesh: Mesh) -> Vec<Batch> {
    // Keep triangles intact and together in small world cells. Large and small
    // views can omit whole off-camera pieces without changing the material.
    use std::collections::BTreeMap;
    let mut cells = BTreeMap::<(i32, i32), Vec<Packed>>::new();
    for face in mesh.vertices.as_chunks::<3>().0 {
        let [x, _, z] = face[0].p;
        let cell = (
            (x / 5.).floor().clamp(-5., 4.) as i32,
            (z / 5.).floor().clamp(-6., 2.) as i32,
        );
        cells.entry(cell).or_default().extend_from_slice(face);
    }
    drop(mesh);
    let mut result = Vec::new();
    for (_, cell) in cells {
        for part in cell.chunks(3 * 350000) {
            let mut lo = Vec3::splat(f32::MAX);
            let mut hi = -lo;
            let mut pad: f32 = 0.1;
            for v in part {
                let p = Vec3::from(v.p);
                lo = lo.min(p);
                hi = hi.max(p);
                if v.motion[0] != 0. {
                    pad = pad.max(if v.motion[0] < -2.5 { 3. } else { 0.8 });
                }
            }
            let buffer = device.create_buffer_init(&util::BufferInitDescriptor {
                label: Some("Terrain cell"),
                contents: bytemuck::cast_slice(part),
                usage: BufferUsages::VERTEX,
            });
            result.push(Batch {
                buffer,
                count: part.len() as u32,
                center: (hi + lo) * 0.5,
                extent: (hi - lo) * 0.5 + pad,
                actor: None,
                group: Group::Land,
            });
        }
    }
    result
}
fn culled(b: &Batch, vp: Mat4, center: Vec3) -> bool {
    let t = vp.transpose();
    let w = t.w_axis;
    [
        w + t.x_axis,
        w - t.x_axis,
        w + t.y_axis,
        w - t.y_axis,
        t.z_axis,
        w - t.z_axis,
    ]
    .iter()
    .any(|p| p.dot(center.extend(1.)) + p.truncate().abs().dot(b.extent) < 0.)
}
pub struct Renderer {
    pub d: Device,
    pub q: Queue,
    pub size: Extent3d,
    params: Buffer,
    bones: Buffer,
    forest: Forest,
    pub people: Option<people::Village>,
    solid: Vec<Batch>,
    water: Vec<Batch>,
    shadow: Layer,
    reflected: Layer,
    ref_depth: Layer,
    scene: Layer,
    depth: Layer,
    pool: Layer,
    final_depth: Layer,
    cast: Pass,
    mirror: Pass,
    lit: Pass,
    liquid: Pass,
    dust: Pass,
    post: Pass,
    srgb: bool,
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
impl Renderer {
    pub fn new(
        adapter: Adapter,
        w: u32,
        h: u32,
        scale: u32,
        format: TextureFormat,
        sheet: bool,
    ) -> Self {
        let info = adapter.get_info();
        println!(
            "{} {:?}, {}x{} at {}x internal",
            info.name, info.backend, w, h, scale
        );
        let (d, q) =
            pollster::block_on(adapter.request_device(&DeviceDescriptor::default())).unwrap();
        let size = extent(w * scale, h * scale);
        let local =
            std::env::var_os("RILL_SHADER").and_then(|path| std::fs::read_to_string(path).ok());
        let src = local.as_deref().unwrap_or(include_str!("village.wgsl"));
        let shader = d.create_shader_module(ShaderModuleDescriptor {
            label: Some("Creek village"),
            source: ShaderSource::Wgsl(src.into()),
        });
        let make_buffer = |size, usage| {
            d.create_buffer(&BufferDescriptor {
                size,
                usage: usage | BufferUsages::COPY_DST,
                label: None,
                mapped_at_creation: false,
            })
        };
        let params = make_buffer(size_of::<Params>() as u64, BufferUsages::UNIFORM);
        let bones = make_buffer(4096 * 64, BufferUsages::STORAGE);
        let shadow = Layer::new(&d, extent(SHADOW, SHADOW), DEPTH, "Sun atlas");
        let refl_size = extent(w.div_ceil(2), h.div_ceil(2));
        let reflected = Layer::new(&d, refl_size, HDR, "Oak and bank reflections");
        let ref_depth = Layer::new(&d, refl_size, DEPTH, "Mirror depth");
        let scene = Layer::new(&d, size, HDR, "Opaque");
        let depth = Layer::new(&d, size, DEPTH, "Stream bed depth");
        let pool = Layer::new(&d, size, HDR, "Wet");
        let final_depth = Layer::new(&d, size, DEPTH, "Surface depth");
        let compare = d.create_sampler(&SamplerDescriptor {
            compare: Some(CompareFunction::LessEqual),
            mag_filter: FilterMode::Linear,
            min_filter: FilterMode::Linear,
            ..Default::default()
        });
        let linear = d.create_sampler(&SamplerDescriptor {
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
        use BindingResource::{Sampler as S, TextureView as T};
        let sky = skylight::Sky::new(&d);
        let light = [
            (0, params.as_entire_binding()),
            (1, bones.as_entire_binding()),
            (2, T(&shadow.view)),
            (3, S(&compare)),
            (4, T(&art)),
            (5, S(&repeat)),
            (11, T(&sky.map)),
            (12, sky.transforms.as_entire_binding()),
        ];
        let cast = pipeline(&d, &shader, "caster", None, HDR, &light[..2]);
        let mirror = pipeline(&d, &shader, "reflected", Some("mirror_paint"), HDR, &light);
        let lit = pipeline(&d, &shader, "solid", Some("paint"), HDR, &light);
        let liquid = pipeline(
            &d,
            &shader,
            "stream",
            Some("water"),
            HDR,
            &[
                (0, params.as_entire_binding()),
                (2, T(&shadow.view)),
                (3, S(&compare)),
                (6, T(&scene.view)),
                (7, T(&depth.view)),
                (8, T(&reflected.view)),
                (9, S(&linear)),
            ],
        );
        let dust = pipeline(&d, &shader, "motes", Some("particles"), HDR, &light[..1]);
        let post = pipeline(
            &d,
            &shader,
            "screen",
            Some("develop"),
            format,
            &[
                (0, params.as_entire_binding()),
                (6, T(&pool.view)),
                (7, T(&final_depth.view)),
                (9, S(&linear)),
                (10, T(&lut)),
            ],
        );
        let (mesh, surface, forest) = if sheet {
            crate::buildings::sheet()
        } else {
            crate::world()
        };
        let people = (!sheet).then(|| people::Village::new(&mesh));
        let mut solid = batches(&d, mesh);
        if people.is_some() {
            let first = forest.pose(0.).len();
            for role in people::ROLES {
                let offset = people::Village::offset(first, role);
                let model = people::model(role, offset);
                let count = model.vertices.len() as u32;
                println!("{}: {} triangles", role.name(), count / 3);
                solid.push(Batch {
                    buffer: d.create_buffer_init(&util::BufferInitDescriptor {
                        label: Some(role.name()),
                        contents: bytemuck::cast_slice(&model.vertices),
                        usage: BufferUsages::VERTEX,
                    }),
                    count,
                    center: Vec3::Y * 0.88,
                    extent: vec3(1.08, 1.24, 1.08),
                    actor: Some(offset),
                    group: Group::Villager,
                });
            }
            let mut birds = Mesh::default();
            let first_bird = first + people::JOINTS;
            crate::swallows::build(&mut birds, first_bird);
            birds.finish_range(0);
            println!("swallows: {} triangles", birds.vertices.len() / 3);
            solid.push(Batch {
                buffer: d.create_buffer_init(&util::BufferInitDescriptor {
                    label: Some("Swallows"),
                    contents: bytemuck::cast_slice(&birds.vertices),
                    usage: BufferUsages::VERTEX,
                }),
                count: birds.vertices.len() as u32,
                center: Vec3::ZERO,
                extent: Vec3::splat(18.),
                actor: Some(first_bird),
                group: Group::Birds,
            });
            let apple_index = first_bird + crate::swallows::JOINTS;
            let mut fruit = Mesh::default();
            crate::orchard::hero(&mut fruit, apple_index);
            crate::orchard::crate_and_fruit(&mut fruit);
            fruit.finish_range(0);
            solid.push(Batch {
                buffer: d.create_buffer_init(&util::BufferInitDescriptor {
                    label: Some("Apple and harvest crate"),
                    contents: bytemuck::cast_slice(&fruit.vertices),
                    usage: BufferUsages::VERTEX,
                }),
                count: fruit.vertices.len() as u32,
                center: Vec3::ZERO,
                extent: Vec3::splat(3.5),
                actor: Some(apple_index),
                group: Group::Fruit,
            });
        }
        let water = batches(&d, surface);
        println!("{} opaque cells, {} stream cells", solid.len(), water.len());
        let result = Self {
            d,
            q,
            size,
            params,
            bones,
            forest,
            people,
            solid,
            water,
            shadow,
            reflected,
            ref_depth,
            scene,
            depth,
            pool,
            final_depth,
            cast,
            mirror,
            lit,
            liquid,
            dust,
            post,
            srgb: format.is_srgb(),
        };
        sky.render(&result);
        result
    }
    pub fn frame(
        &self,
        encoder: &mut CommandEncoder,
        view: &TextureView,
        shot: Shot<'_>,
        mode: u32,
        aspect: f32,
    ) -> u32 {
        let Shot {
            camera,
            time: animation,
            cast,
        } = shot;
        let orchard = matches!(cast, Cast::Orchard);
        let time = if orchard && animation < 0. {
            animation + 30.
        } else {
            animation
        };
        let close = orchard && (2.5..17.5).contains(&animation);
        let plane = if close { crate::orchard::level() } else { 0. };
        let vp = camera.vp(aspect);
        let sun = vec3(0.255, 0.957, 0.796).normalize();
        let origin = if close {
            vec3(5.4, 1.75, -10.59)
        } else {
            vec3(0., 1.9, -7.3)
        };
        let width = if close { 7.25 } else { 21. };
        let light =
            glam::camera::rh::proj::directx::orthographic(-width, width, -width, width, 1., 93.)
                * glam::camera::rh::view::look_at_mat4(origin + sun * 43., origin, Vec3::Y);
        let mirror =
            vp * Mat4::from_translation(Vec3::Y * 2. * plane) * Mat4::from_scale(vec3(1., -1., 1.));
        let p = Params {
            vp,
            inv: vp.inverse(),
            light,
            mirror,
            eye_time: camera.eye().extend(time),
            sun_mode: sun.extend(mode as f32),
            lens: vec4(
                camera.focus,
                camera.aperture,
                camera.fade,
                if self.srgb { 1. } else { 0. },
            ),
            flues: crate::street::chimneys(),
            steps: match cast {
                Cast::Landscape => [Vec4::ZERO; crate::street::IMPACTS],
                Cast::Orchard => crate::orchard::impacts(animation),
                Cast::Playing(hero) => hero.impacts(time),
                Cast::Residents => self
                    .people
                    .as_ref()
                    .map_or([Vec4::ZERO; crate::street::IMPACTS], |v| v.impacts(time)),
            },
            orchard: vec4(orchard as u8 as f32, plane, 0., 0.),
            viewport: vec4(self.size.width as f32, self.size.height as f32, 0.075, 180.),
        };
        self.q.write_buffer(&self.params, 0, bytemuck::bytes_of(&p));
        let mut pose = self.forest.pose(time);
        if let Some(people) = &self.people {
            match cast {
                Cast::Orchard => {
                    pose.resize(pose.len() + people::JOINTS, Mat4::IDENTITY);
                    crate::swallows::apple_pose(animation, &mut pose);
                    pose.push(crate::orchard::transform(animation));
                }
                Cast::Landscape => {}
                Cast::Residents | Cast::Playing(_) => {
                    if let Cast::Playing(hero) = cast {
                        hero.animate(people, time, &mut pose);
                    } else {
                        people.animate(time, &mut pose);
                    }
                    crate::swallows::animate(time, &mut pose);
                }
            }
        }
        assert!(pose.len() <= 4096);
        self.q
            .write_buffer(&self.bones, 0, bytemuck::cast_slice(&pose));
        let draw = |encoder: &mut CommandEncoder,
                    pass: &Pass,
                    color: Option<&TextureView>,
                    depth: Option<&Layer>,
                    clear: bool,
                    meshes: &[Batch],
                    matrix: Mat4| {
            let colors = [color.map(|view| RenderPassColorAttachment {
                view,
                depth_slice: None,
                resolve_target: None,
                ops: Operations {
                    load: if clear {
                        LoadOp::Clear(Color::TRANSPARENT)
                    } else {
                        LoadOp::Load
                    },
                    store: StoreOp::Store,
                },
            })];
            let mut out = encoder.begin_render_pass(&RenderPassDescriptor {
                color_attachments: if color.is_some() { &colors } else { &[] },
                depth_stencil_attachment: depth.map(|d| RenderPassDepthStencilAttachment {
                    view: &d.view,
                    depth_ops: Some(Operations {
                        load: if clear {
                            LoadOp::Clear(1.)
                        } else {
                            LoadOp::Load
                        },
                        store: StoreOp::Store,
                    }),
                    stencil_ops: None,
                }),
                ..Default::default()
            });
            out.set_pipeline(&pass.pipe);
            out.set_bind_group(0, &pass.group, &[]);
            if depth.is_none() {
                let w = view.texture().width() as f32;
                let h = view.texture().height() as f32;
                let width = w.min(h * aspect);
                let height = h.min(w / aspect);
                out.set_viewport((w - width) * 0.5, (h - height) * 0.5, width, height, 0., 1.);
                out.draw(0..3, 0..1);
                return 1;
            }
            if std::ptr::eq(pass, &self.dust) {
                out.draw(0..6, 0..crate::street::IMPACTS as u32 * 11);
                return 1;
            }
            let mut count = 0;
            for b in meshes {
                let visible = match b.group {
                    Group::Land => true,
                    Group::Fruit => orchard,
                    Group::Villager => matches!(cast, Cast::Residents | Cast::Playing(_)),
                    Group::Birds => !matches!(cast, Cast::Landscape),
                };
                if !visible {
                    continue;
                }
                let center = b
                    .actor
                    .map_or(b.center, |i| pose[i].transform_point3(b.center));
                if !culled(b, matrix, center) {
                    out.set_vertex_buffer(0, b.buffer.slice(..));
                    out.draw(0..b.count, 0..1);
                    count += 1;
                }
            }
            count
        };
        let mut calls = draw(
            encoder,
            &self.cast,
            None,
            Some(&self.shadow),
            true,
            &self.solid,
            light,
        );
        calls += draw(
            encoder,
            &self.mirror,
            Some(&self.reflected.view),
            Some(&self.ref_depth),
            true,
            &self.solid,
            mirror,
        );
        calls += draw(
            encoder,
            &self.lit,
            Some(&self.scene.view),
            Some(&self.depth),
            true,
            &self.solid,
            vp,
        );
        encoder.copy_texture_to_texture(
            self.scene.tex.as_image_copy(),
            self.pool.tex.as_image_copy(),
            self.size,
        );
        encoder.copy_texture_to_texture(
            self.depth.tex.as_image_copy(),
            self.final_depth.tex.as_image_copy(),
            self.size,
        );
        calls += draw(
            encoder,
            &self.liquid,
            Some(&self.pool.view),
            Some(&self.final_depth),
            false,
            &self.water,
            vp,
        );
        if mode == 0 && p.steps.iter().any(|s| s.w != 0.) {
            calls += draw(
                encoder,
                &self.dust,
                Some(&self.pool.view),
                Some(&self.final_depth),
                false,
                &[],
                vp,
            );
        }
        calls + draw(encoder, &self.post, Some(view), None, true, &[], vp)
    }
}
