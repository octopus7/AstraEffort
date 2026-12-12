//! A forward renderer shared by the playable window and the capture tool.
//! Keep the opaque color and depth immutable for water refraction. The mirror
//! pass reflects real geometry about the sea plane, including edits.
mod batches;
mod camera;
pub mod profile;
mod resources;

use crate::{
    gpu::{COLOR, DEPTH, Gpu, HDR, Target},
    lighting::LightField,
    world::World,
};
use batches::Batches;
pub use camera::Camera;
use camera::Frame;
use resources::*;
use wgpu::*;

const COMMON: &str = include_str!("../shaders/common.wgsl");
const OPTICS: &str = include_str!("../shaders/optics.wgsl");
const SKY: &str = include_str!("../shaders/sky.wgsl");
const SCENE: &str = include_str!("../shaders/scene.wgsl");
const BEACON: &str = include_str!("../shaders/beacon.wgsl");
const FOCUS: &str = include_str!("../shaders/caustics.wgsl");
const LENS: glam::IVec3 = glam::IVec3::new(22, 57, -3);
const WATER: &str = include_str!("../shaders/water.wgsl");
const RAIN: &str = include_str!("../shaders/rain.wgsl");
const SCATTER: &str = include_str!("../shaders/scatter.wgsl");
const BLOOM: &str = include_str!("../shaders/bloom.wgsl");
const POST: &str = include_str!("../shaders/post.wgsl");
const ISLANDS: &[&str] = &[COMMON, OPTICS, SKY, BEACON, FOCUS, SCENE, WATER, RAIN];
const FINAL_PASS: &[&str] = &[COMMON, OPTICS, POST];
const MEDIUM: &[&str] = &[COMMON, OPTICS, SKY, BEACON, FOCUS, SCATTER];
const GLOW: &[&str] = &[COMMON, BLOOM];

#[test]
fn validate_gpu_programs() {
    use naga::valid::{Capabilities, ValidationFlags, Validator};
    for parts in [ISLANDS, FINAL_PASS, MEDIUM, GLOW] {
        let text = parts.join("\n");
        let module = naga::front::wgsl::parse_str(&text)
            .unwrap_or_else(|e| panic!("{}", e.emit_to_string(&text)));
        Validator::new(ValidationFlags::all(), Capabilities::default())
            .validate(&module)
            .unwrap_or_else(|e| panic!("{}", e.emit_to_string(&text)));
    }
}

struct Programs {
    near: RenderPipeline,
    far: RenderPipeline,
    beacon: RenderPipeline,
    clouds: RenderPipeline,
    focus: RenderPipeline,
    sky: RenderPipeline,
    mirror_sky: RenderPipeline,
    below_sky: RenderPipeline,
    solid: RenderPipeline,
    mirror: RenderPipeline,
    below: RenderPipeline,
    water: RenderPipeline,
    rain: RenderPipeline,
    scatter: RenderPipeline,
    denoise: RenderPipeline,
    bloom: RenderPipeline,
    reduce: RenderPipeline,
    post: RenderPipeline,
}

impl Programs {
    fn new(d: &Device, layouts: &Layouts) -> Self {
        let shader = |label, parts: &[&str]| {
            d.create_shader_module(ShaderModuleDescriptor {
                label: Some(label),
                source: ShaderSource::Wgsl(parts.join("\n").into()),
            })
        };
        let scene = shader("Islands", ISLANDS);
        let post = shader("Output", FINAL_PASS);
        let scatter = shader("In-scattering", MEDIUM);
        let bloom = shader("Bloom", GLOW);
        let pass = |vs, fs, kind| pipeline(d, layouts, &scene, vs, fs, kind);
        Self {
            near: pass("vs_near", "fs_shadow", Kind::Shadow),
            far: pass("vs_far", "fs_shadow", Kind::Shadow),
            beacon: pass("vs_lens", "fs_shadow", Kind::Shadow),
            clouds: pass("vs_full", "fs_cloudmask", Kind::Clouds),
            focus: pass("vs_focus", "fs_focus", Kind::Focus),
            sky: pass("vs_full", "fs_sky", Kind::Sky),
            mirror_sky: pass("vs_full", "fs_mirror_sky", Kind::Sky),
            below_sky: pass("vs_full", "fs_below_sky", Kind::Sky),
            solid: pass("vs_scene", "fs_scene", Kind::Solid),
            mirror: pass("vs_mirror", "fs_mirror", Kind::Solid),
            below: pass("vs_mirror", "fs_below", Kind::Solid),
            water: pass("vs_water", "fs_water", Kind::Water),
            rain: pass("vs_rain", "fs_rain", Kind::Rain),
            scatter: pipeline(d, layouts, &scatter, "vs_full", "fs_scatter", Kind::Scatter),
            denoise: pipeline(d, layouts, &bloom, "vs_full", "fs_denoise", Kind::Bloom),
            bloom: pipeline(d, layouts, &bloom, "vs_full", "fs_bloom", Kind::Bloom),
            reduce: pipeline(d, layouts, &bloom, "vs_full", "fs_reduce", Kind::Bloom),
            post: pipeline(d, layouts, &post, "vs_full", "fs_post", Kind::Post),
        }
    }
}

pub struct Renderer {
    layouts: Layouts,
    programs: Programs,
    light: LightField,
    batches: Batches,
    frame: Buffer,
    common: BindGroup,
    shadow_group: BindGroup,
    shadows: [Target; 3],
    cloud_map: Target,
    focus_map: Target,
    focus_grid: Buffer,
    cover: Texture,
    roofs: crate::weather::Roofs,
    hud: Target,
    ui_layout: u32,
    buffers: Targets,
    timer: Option<profile::Timer>,
}

impl Renderer {
    pub fn new(gpu: &Gpu, width: u32, height: u32) -> Self {
        Self::new_scaled(gpu, width, height, 100)
    }

    pub fn new_scaled(gpu: &Gpu, width: u32, height: u32, percent: u32) -> Self {
        let d = &gpu.device;
        let layouts = Layouts::new(d);
        let programs = Programs::new(d, &layouts);
        let light = LightField::new(d);
        let frame = d.create_buffer(&BufferDescriptor {
            label: Some("Time and camera"),
            size: size_of::<Frame>() as u64,
            usage: BufferUsages::UNIFORM | BufferUsages::COPY_DST,
            mapped_at_creation: false,
        });
        let atlas = tiles(gpu);
        let point = d.create_sampler(&SamplerDescriptor {
            label: Some("Tile mip interpolation"),
            mag_filter: FilterMode::Nearest,
            min_filter: FilterMode::Linear,
            mipmap_filter: MipmapFilterMode::Linear,
            ..Default::default()
        });
        let linear = d.create_sampler(&SamplerDescriptor {
            label: Some("Linear clamp"),
            mag_filter: FilterMode::Linear,
            min_filter: FilterMode::Linear,
            ..Default::default()
        });
        let compare = d.create_sampler(&SamplerDescriptor {
            label: Some("Shadow PCF"),
            mag_filter: FilterMode::Linear,
            min_filter: FilterMode::Linear,
            compare: Some(CompareFunction::LessEqual),
            ..Default::default()
        });
        let cover = d.create_texture(&TextureDescriptor {
            label: Some("First contact with rain"),
            size: Extent3d {
                width: 256,
                height: 256,
                depth_or_array_layers: 1,
            },
            dimension: TextureDimension::D2,
            format: TextureFormat::R16Uint,
            mip_level_count: 1,
            sample_count: 1,
            view_formats: &[],
            usage: TextureUsages::TEXTURE_BINDING | TextureUsages::COPY_DST,
        });
        let common = group(
            d,
            &layouts.common,
            &[
                frame.as_entire_binding(),
                BindingResource::TextureView(&atlas),
                BindingResource::Sampler(&point),
                BindingResource::TextureView(&light.view),
                BindingResource::Sampler(&linear),
                BindingResource::TextureView(&cover.create_view(&Default::default())),
            ],
        );
        let shadows = [
            Target::new(d, "Near shadow", 2048, 2048, DEPTH),
            Target::new(d, "Far shadow", 2048, 2048, DEPTH),
            Target::new(d, "Sweeping lamp", 768, 768, DEPTH),
        ];
        let cloud_map = Target::new(d, "Cloud cover", 512, 512, TextureFormat::R8Unorm);
        let focus_map = Target::new(d, "Refracted sunlight", 520, 520, HDR);
        let focus_grid = refraction_grid(d);
        let shadow_group = group(
            d,
            &layouts.light,
            &[
                BindingResource::TextureView(&shadows[0].view),
                BindingResource::TextureView(&shadows[1].view),
                BindingResource::Sampler(&compare),
                BindingResource::TextureView(&shadows[2].view),
                BindingResource::TextureView(&cloud_map.view),
                BindingResource::TextureView(&focus_map.view),
            ],
        );
        let hud = Target::new(d, "Interface pixels", 720, 405, COLOR);
        let buffers = Targets::new(d, &layouts, &hud.view, width, height, percent);
        Self {
            layouts,
            programs,
            light,
            batches: Batches::new(gpu),
            frame,
            common,
            shadow_group,
            shadows,
            cloud_map,
            focus_map,
            focus_grid,
            hud,
            ui_layout: 0,
            buffers,
            cover,
            roofs: Default::default(),
            timer: None,
        }
    }

    pub fn resize(&mut self, gpu: &Gpu, width: u32, height: u32, percent: u32) {
        self.buffers = Targets::new(
            &gpu.device,
            &self.layouts,
            &self.hud.view,
            width,
            height,
            percent,
        );
    }

    pub fn output(&self) -> &Target {
        &self.buffers.output
    }

    pub fn ui(&mut self, gpu: &Gpu, pixels: &[u8], layout: u32) {
        self.ui_layout = layout;
        let tex = &self.hud.texture;
        gpu.queue.write_texture(
            tex.as_image_copy(),
            pixels,
            TexelCopyBufferLayout {
                offset: 0,
                bytes_per_row: Some(tex.width() * 4),
                rows_per_image: None,
            },
            tex.size(),
        );
    }

    pub fn render(
        &mut self,
        gpu: &Gpu,
        world: &mut World,
        camera: Camera,
        effects: &crate::effects::Effects,
        encoder: &mut CommandEncoder,
    ) {
        let dirty = world.take_dirty();
        if !dirty.is_empty() {
            self.batches.refresh(gpu, world, &dirty);
            self.light.refresh(gpu, world, &dirty);
            if self.roofs.update(world, &dirty) {
                gpu.queue.write_texture(
                    self.cover.as_image_copy(),
                    bytemuck::cast_slice(self.roofs.data()),
                    TexelCopyBufferLayout {
                        offset: 0,
                        bytes_per_row: Some(512),
                        rows_per_image: None,
                    },
                    self.cover.size(),
                );
            }
        }
        let mut moving = Vec::new();
        crate::wildlife::geometry(
            world,
            camera.eye,
            camera.seconds,
            camera.studio.time,
            &mut moving,
        );
        let impacts = crate::ambience::geometry(
            world,
            camera.eye,
            camera.seconds,
            camera.studio.time,
            &mut moving,
        );
        effects.geometry(&mut moving);
        self.batches.moving(gpu, moving);
        let t = &self.buffers;
        let programs = &self.programs;
        let mut frame = camera.frame(t.scene.texture.width(), t.scene.texture.height());
        frame.display[0] = t.output.texture.width() as f32;
        frame.display[1] = t.output.texture.height() as f32;
        frame.display[2] = self.ui_layout as f32;
        frame.display[3] = effects.lens_water();
        frame.waves = effects.waves();
        frame.impacts = impacts;
        frame.surface =
            crate::game::near_surface(world, camera.eye, camera.seconds, camera.studio.wind);
        let crossing = frame.surface[3] > 0.;
        let heart = world.get(LENS);
        frame.lens_position[3] = if heart == crate::block::Block::Crystal {
            1.
        } else {
            0.
        };
        if !heart.is_light() {
            frame.lens_axis[3] = 0.;
        }
        gpu.queue
            .write_buffer(&self.frame, 0, bytemuck::bytes_of(&frame));
        if frame.sun[1] > 0.073 && camera.studio.clouds > 0. {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Drifting cloud cover"),
                timestamp_writes: profile::stamp(&mut self.timer, 12),
                color_attachments: &[Some(color_target(&self.cloud_map, false))],
                ..Default::default()
            });
            pass.set_pipeline(&programs.clouds);
            pass.set_bind_group(0, &self.common, &[]);
            pass.draw(0..3, 0..1);
        }
        if frame.sun[1] > 0.073 && camera.studio.wind > 0. {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Caustic flux"),
                timestamp_writes: profile::stamp(&mut self.timer, 14),
                color_attachments: &[Some(color_target(&self.focus_map, false))],
                ..Default::default()
            });
            pass.set_pipeline(&programs.focus);
            pass.set_bind_group(0, &self.common, &[]);
            pass.set_index_buffer(self.focus_grid.slice(..), IndexFormat::Uint16);
            pass.draw_indexed(0..160 * 160 * 6, 0, 0..1);
        }
        for (index, (vp, pipeline)) in [
            (frame.near_light, &programs.near),
            (frame.far_light, &programs.far),
            (frame.lens, &programs.beacon),
        ]
        .into_iter()
        .enumerate()
        {
            if index == 2 && frame.lens_axis[3] <= 0. {
                continue;
            }
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                timestamp_writes: profile::stamp(&mut self.timer, index),
                label: Some(if index == 2 {
                    "Lighthouse shadow"
                } else {
                    "Sun shadow"
                }),
                color_attachments: &[],
                depth_stencil_attachment: Some(depth_target(&self.shadows[index], false)),
                ..Default::default()
            });
            pass.set_pipeline(pipeline);
            pass.set_bind_group(0, &self.common, &[]);
            self.batches.draw(&mut pass, vp, false);
        }
        // Near the interface, parts of the near clipping plane can be in
        // different media. Both mirrors are needed only in this narrow zone.
        for (visible, stage, label, color, depth, sky, scene, vp) in [
            (
                crossing || !camera.underwater,
                3,
                "Sea mirror",
                &t.mirror,
                &t.mirror_depth,
                &programs.mirror_sky,
                &programs.mirror,
                frame.mirrored_vp,
            ),
            (
                crossing || camera.underwater,
                13,
                "Undersea mirror",
                &t.mirror_under,
                &t.mirror_depth,
                &programs.below_sky,
                &programs.below,
                frame.mirrored_vp,
            ),
            (
                true,
                4,
                "World",
                &t.scene,
                &t.depth,
                &programs.sky,
                &programs.solid,
                frame.vp,
            ),
        ] {
            if !visible {
                continue;
            }
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                timestamp_writes: profile::stamp(&mut self.timer, stage),
                label: Some(label),
                color_attachments: &[Some(color_target(color, false))],
                depth_stencil_attachment: Some(depth_target(depth, false)),
                ..Default::default()
            });
            pass.set_bind_group(0, &self.common, &[]);
            pass.set_pipeline(scene);
            pass.set_bind_group(1, &self.shadow_group, &[]);
            self.batches.draw(&mut pass, vp, false);
            pass.set_pipeline(sky);
            pass.draw(0..3, 0..1);
        }
        for (src, dst) in [(&t.scene, &t.composite), (&t.depth, &t.composite_depth)] {
            encoder.copy_texture_to_texture(
                src.texture.as_image_copy(),
                dst.texture.as_image_copy(),
                src.texture.size(),
            );
        }
        {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Water"),
                timestamp_writes: profile::stamp(&mut self.timer, 5),
                color_attachments: &[Some(color_target(&t.composite, true))],
                depth_stencil_attachment: Some(depth_target(&t.composite_depth, true)),
                ..Default::default()
            });
            pass.set_pipeline(&programs.water);
            pass.set_bind_group(0, &self.common, &[]);
            pass.set_bind_group(1, &self.shadow_group, &[]);
            pass.set_bind_group(2, &t.liquid_group, &[]);
            self.batches.draw(&mut pass, frame.vp, true);
        }
        if camera.studio.rain > 0. && (!camera.underwater || crossing) {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Rain streaks and splashes"),
                timestamp_writes: profile::stamp(&mut self.timer, 6),
                color_attachments: &[Some(color_target(&t.composite, true))],
                depth_stencil_attachment: Some(depth_target(&t.composite_depth, true)),
                ..Default::default()
            });
            pass.set_pipeline(&programs.rain);
            pass.set_bind_group(0, &self.common, &[]);
            pass.draw(0..6, 0..(64 * 64 * 6));
        }
        {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Shafts through air and water"),
                timestamp_writes: profile::stamp(&mut self.timer, 7),
                color_attachments: &[Some(color_target(&t.scattering, false))],
                ..Default::default()
            });
            pass.set_pipeline(&programs.scatter);
            pass.set_bind_group(0, &self.common, &[]);
            pass.set_bind_group(1, &self.shadow_group, &[]);
            pass.set_bind_group(2, &t.scattering_group, &[]);
            pass.draw(0..3, 0..1);
        }
        {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Bilateral light shafts"),
                timestamp_writes: profile::stamp(&mut self.timer, 15),
                color_attachments: &[Some(color_target(&t.filtered, false))],
                ..Default::default()
            });
            pass.set_pipeline(&programs.denoise);
            pass.set_bind_group(0, &self.common, &[]);
            pass.set_bind_group(1, &t.denoise_group, &[]);
            pass.draw(0..3, 0..1);
        }
        for (i, dst) in t.bloom.iter().enumerate() {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                label: Some("Bloom pyramid"),
                timestamp_writes: profile::stamp(&mut self.timer, 8 + i),
                color_attachments: &[Some(color_target(dst, false))],
                ..Default::default()
            });
            pass.set_pipeline(if i == 0 {
                &programs.bloom
            } else {
                &programs.reduce
            });
            pass.set_bind_group(0, &self.common, &[]);
            pass.set_bind_group(1, &t.bloom_groups[i], &[]);
            pass.draw(0..3, 0..1);
        }
        let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
            label: Some("Tone map and HUD"),
            timestamp_writes: profile::stamp(&mut self.timer, 11),
            color_attachments: &[Some(color_target(&t.output, false))],
            ..Default::default()
        });
        pass.set_pipeline(&programs.post);
        pass.set_bind_group(0, &self.common, &[]);
        pass.set_bind_group(1, &t.post_group, &[]);
        pass.draw(0..3, 0..1);
        drop(pass);
        if let Some(timer) = &self.timer {
            timer.resolve(encoder);
        }
    }
}

fn color_target(t: &Target, load: bool) -> RenderPassColorAttachment<'_> {
    RenderPassColorAttachment {
        view: &t.view,
        depth_slice: None,
        resolve_target: None,
        ops: Operations {
            load: if load {
                LoadOp::Load
            } else {
                LoadOp::Clear(Color::BLACK)
            },
            store: StoreOp::Store,
        },
    }
}
fn depth_target(t: &Target, load: bool) -> RenderPassDepthStencilAttachment<'_> {
    RenderPassDepthStencilAttachment {
        view: &t.view,
        stencil_ops: None,
        depth_ops: Some(Operations {
            load: if load {
                LoadOp::Load
            } else {
                LoadOp::Clear(1.0)
            },
            store: StoreOp::Store,
        }),
    }
}
