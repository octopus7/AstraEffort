#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

mod bank;
mod creepers;
mod geometry;
mod nature;
mod ruin;
mod sunlight;
mod terrain;
mod village;
mod water;

use geometry::*;
use macroquad::{
    prelude::*,
    window::miniquad::{BlendFactor, BlendState, BlendValue, Comparison, Equation},
};
use std::f32::consts::TAU;

fn window_config() -> macroquad::conf::Conf {
    macroquad::conf::Conf {
        miniquad_conf: Conf {
            window_title: "rustgame · Creek Village".into(),
            window_width: 1200,
            window_height: 800,
            sample_count: 4,
            ..Default::default()
        },
        draw_call_vertex_capacity: 32768,
        draw_call_index_capacity: 32768,
        ..Default::default()
    }
}
fn material(fragment: &str, transparent: bool) -> Material {
    load_material(
        ShaderSource::Glsl {
            vertex: include_str!("scene.vert"),
            fragment,
        },
        MaterialParams {
            pipeline_params: PipelineParams {
                // Miniquad's GL backend enables the depth test with this flag.
                // The stream is a single surface and is rendered last.
                depth_write: true,
                depth_test: Comparison::LessOrEqual,
                color_blend: transparent.then(|| {
                    BlendState::new(
                        Equation::Add,
                        BlendFactor::Value(BlendValue::SourceAlpha),
                        BlendFactor::OneMinusValue(BlendValue::SourceAlpha),
                    )
                }),
                ..Default::default()
            },
            uniforms: if transparent {
                vec![
                    UniformDesc::new("Seconds", UniformType::Float1),
                    UniformDesc::new("Viewport", UniformType::Float2),
                    UniformDesc::new("StreamRock", UniformType::Float2),
                ]
            } else {
                vec![
                    UniformDesc::new("Seconds", UniformType::Float1),
                    UniformDesc::new("Reflecting", UniformType::Float1),
                ]
            },
            textures: if transparent {
                vec!["Reflection".into()]
            } else {
                vec![
                    "CanopyShadow".into(),
                    "Limewash".into(),
                    "Oak".into(),
                    "Flakes".into(),
                    "Fieldstone".into(),
                ]
            },
        },
    )
    .expect("creek scene shader")
}

struct View {
    target: Vec3,
    distance: f32,
    yaw: f32,
    elevation: f32,
}
impl View {
    fn village() -> Self {
        Self {
            target: vec3(-0.18, 1.08, -2.15),
            distance: 14.1,
            yaw: 0.49,
            elevation: 0.29,
        }
    }
    fn bank() -> Self {
        Self {
            target: vec3(-1.0, 0.40, -1.05),
            distance: 6.5,
            yaw: 0.93,
            elevation: 0.27,
        }
    }
    fn building(shed: bool) -> Self {
        let site = if shed { terrain::SHED } else { terrain::HOUSE };
        Self {
            target: vec3(
                site.x,
                terrain::height(site.x, site.y) + if shed { 1.06 } else { 1.42 },
                site.y + if shed { 0.68 } else { 1.10 },
            ),
            distance: if shed { 4.2 } else { 5.15 },
            yaw: if shed { -0.40 } else { -0.28 },
            elevation: 0.13,
        }
    }
    fn ruin() -> Self {
        Self {
            target: vec3(-7.0, terrain::height(-7.0, 1.2) + 0.62, 1.2),
            distance: 4.65,
            yaw: 0.58,
            elevation: 0.40,
        }
    }
    fn ruin_from_creek() -> Self {
        Self {
            yaw: -2.50,
            elevation: 0.27,
            distance: 4.85,
            ..Self::ruin()
        }
    }
    fn camera(&self) -> Camera3D {
        let (sy, cy) = self.yaw.sin_cos();
        let (se, ce) = self.elevation.sin_cos();
        Camera3D {
            position: self.target + self.distance * vec3(sy * ce, se, cy * ce),
            target: self.target,
            up: Vec3::Y,
            fovy: 44_f32.to_radians(),
            z_near: 0.09,
            z_far: 115.,
            ..Default::default()
        }
    }
    fn input(&mut self, last: Vec2, now: Vec2) {
        if is_key_pressed(KeyCode::Key1) {
            *self = Self::village();
        }
        if is_key_pressed(KeyCode::Key2) {
            *self = Self::bank();
        }
        if is_key_pressed(KeyCode::Key3) {
            *self = Self::building(false);
        }
        if is_key_pressed(KeyCode::Key4) {
            *self = Self::building(true);
        }
        if is_key_pressed(KeyCode::Key5) {
            *self = Self::ruin();
        }
        if is_key_pressed(KeyCode::Key6) {
            *self = Self::ruin_from_creek();
        }
        if is_mouse_button_down(MouseButton::Right) {
            self.yaw -= (now.x - last.x) * 0.005;
            self.elevation = (self.elevation + (now.y - last.y) * 0.004).clamp(0.12, 1.32);
        }
        self.distance = (self.distance * (-mouse_wheel().1 * 0.10).exp()).clamp(4.2, 32.);
    }
}

// Distant painted ridgelines serve as scenery beyond the 20 m playable tile.
fn horizon() -> Geometry {
    let mut g = Geometry::default();
    let mut rng = Rng::new(319);
    for (radius, base, c, phase) in [
        (77., 7.4, 0xabc9c0, 1.3),
        (55., 4.2, 0x9abb9d, 2.7),
        (36., 2.5, 0x9fb783, 0.7),
    ] {
        let point = |i: usize| {
            let a = (i % 640) as f32 / 640. * TAU;
            let h = base
                + 1.5 * (a * 5. + phase).sin()
                + 0.9 * (a * 11. - phase).cos()
                + 0.28 * (a * 23.).sin()
                + if radius == 36. {
                    0.46 * (a * 39.).sin().abs() + 0.18 * (a * 71.).cos()
                } else {
                    0.
                };
            vec3(a.cos() * radius, h, a.sin() * radius)
        };
        for i in 0..640 {
            let a = point(i);
            let b = point(i + 1);
            let low = |p: Vec3| vec3(p.x, -15., p.z);
            g.quad(
                low(a),
                low(b),
                b,
                a,
                tint(rgb(c), 0.98 + 0.025 * (i as f32 * 0.045).sin()),
            );
        }
    }
    for i in 0..14 {
        let a = i as f32 * 0.45;
        let p = vec3(72. * a.cos(), rng.range(10., 15.), 72. * a.sin());
        for j in 0..4 {
            let r = rng.range(1.7, 3.3);
            g.ellipsoid(
                p + vec3(
                    a.sin() * j as f32 * 2.2,
                    rng.unit(),
                    -a.cos() * j as f32 * 2.2,
                ),
                vec3(r * 1.4, r * 0.53, r),
                rgb(0xf7f2dd),
                a + j as f32,
                0.,
                8,
            );
        }
    }
    g
}

fn bind_finish(material: &Material, name: &str, png: &[u8]) -> Texture2D {
    let texture = Texture2D::from_file_with_format(png, Some(ImageFormat::Png));
    let id = texture.raw_miniquad_id();
    // Single-threaded startup, before submitting draws. Macroquad's public
    // filter setter disables mip filtering, so configure the Windows GL backend.
    let backend = unsafe { get_internal_gl().quad_context };
    backend.texture_generate_mipmaps(id);
    backend.texture_set_filter(
        id,
        macroquad::miniquad::FilterMode::Linear,
        macroquad::miniquad::MipmapFilterMode::Linear,
    );
    material.set_texture(name, texture.clone());
    texture
}

#[macroquad::main(window_config)]
async fn main() {
    let solid = material(include_str!("land.frag"), false);
    let stream = material(include_str!("water.frag"), true);
    let mut rng = Rng::new(48175);
    let mut land = terrain::build();
    village::build(&mut land, &mut rng);
    nature::build(&mut land, &mut rng);
    ruin::build(&mut land);
    bank::build(&mut land);
    // Macroquad materials retain the raw GPU ID; keep a texture owner alive.
    let shadows = sunlight::bake(&land);
    solid.set_texture("CanopyShadow", shadows.clone());
    let _surface_textures = [
        bind_finish(
            &solid,
            "Limewash",
            include_bytes!("../assets/materials/limewash.png"),
        ),
        bind_finish(&solid, "Oak", include_bytes!("../assets/materials/oak.png")),
        bind_finish(
            &solid,
            "Flakes",
            include_bytes!("../assets/materials/flaked-limewash.png"),
        ),
        bind_finish(
            &solid,
            "Fieldstone",
            include_bytes!("../assets/materials/fieldstone.png"),
        ),
    ];
    let water = water::build();
    let hills = horizon();
    // Cache a modest reflection buffer and refresh its rippling sample every frame.
    let reflection = render_target_ex(
        480,
        320,
        RenderTargetParams {
            depth: true,
            ..Default::default()
        },
    );
    reflection.texture.set_filter(FilterMode::Linear);
    stream.set_texture("Reflection", reflection.texture.clone());
    stream.set_uniform("StreamRock", terrain::stream_rock());
    let mut last_reflection = -1.;
    let mut reflected_view = None;
    let mut view = View::village();
    let mut mouse = Vec2::from(mouse_position());
    let mut seconds = 0.;
    // Reuse the interactive presets, renderer and original preview timestamps.
    let capture = std::env::var_os("RUSTGAME_CAPTURE_DIR").map(std::path::PathBuf::from);
    let mut closeup = false;
    let building_views = std::env::args().any(|arg| arg == "--building-views");
    let ruin_view = std::env::args().any(|arg| arg == "--ruin-view");
    loop {
        let now = Vec2::from(mouse_position());
        if capture.is_some() {
            view = if ruin_view {
                if closeup {
                    View::ruin_from_creek()
                } else {
                    View::ruin()
                }
            } else if building_views {
                View::building(closeup)
            } else if closeup {
                View::bank()
            } else {
                View::village()
            };
            seconds = if closeup { 3. } else { 16. / 12. };
        } else {
            seconds += get_frame_time().min(0.1);
            view.input(mouse, now);
        }
        mouse = now;
        let camera = view.camera();
        let viewport = vec2(screen_width(), screen_height());
        let view_key = (camera.position, camera.target, viewport);
        if reflected_view != Some(view_key) || seconds - last_reflection >= 0.16 {
            let mut mirror = view.camera();
            mirror.position.y = 0.012 - mirror.position.y;
            mirror.target.y = 0.012 - mirror.target.y;
            mirror.aspect = Some(viewport.x / viewport.y.max(1.));
            mirror.render_target = Some(reflection.clone());
            set_camera(&mirror);
            clear_background(rgb(0xb8dce2));
            solid.set_uniform("Seconds", seconds);
            solid.set_uniform("Reflecting", 1.);
            gl_use_material(&solid);
            hills.draw();
            land.draw();
            reflected_view = Some(view_key);
            last_reflection = seconds;
        }
        set_camera(&view.camera());
        clear_background(rgb(0xb8dce2));
        solid.set_uniform("Reflecting", 0.);
        solid.set_uniform("Seconds", seconds);
        gl_use_material(&solid);
        hills.draw();
        land.draw();
        water::wind_leaves(seconds).draw();
        stream.set_uniform("Seconds", seconds);
        stream.set_uniform("Viewport", viewport);
        gl_use_material(&stream);
        water.draw();
        gl_use_default_material();
        set_default_camera();
        if let Some(dir) = &capture {
            std::fs::create_dir_all(dir).expect("create screenshot directory");
            let name = if ruin_view {
                if closeup {
                    "ruin-creek.png"
                } else {
                    "ruin.png"
                }
            } else if building_views {
                if closeup { "shed.png" } else { "cottage.png" }
            } else if closeup {
                "shallows.png"
            } else {
                "village.png"
            };
            get_screen_data().export_png(dir.join(name).to_str().expect("UTF-8 screenshot path"));
            if closeup {
                break;
            }
            closeup = true;
        }
        next_frame().await;
    }
}
