#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

mod bank;
mod creepers;
mod geometry;
mod grading;
mod horizon;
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
    let fragment = fragment.replace("// LOCAL_SUNLIGHT", include_str!("shadows.glsl"));
    load_material(
        ShaderSource::Glsl {
            vertex: include_str!("scene.vert"),
            fragment: &fragment,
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
                    UniformDesc::new("Eye", UniformType::Float3),
                    UniformDesc::new("ShadowSize", UniformType::Float1),
                    UniformDesc::new("StreamRock", UniformType::Float2),
                ]
            } else {
                vec![
                    UniformDesc::new("Seconds", UniformType::Float1),
                    UniformDesc::new("Reflecting", UniformType::Float1),
                    UniformDesc::new("RootProjector", UniformType::Mat4),
                    UniformDesc::new("RootPaintWeight", UniformType::Float1),
                    UniformDesc::new("BankTreeBase", UniformType::Float3),
                    UniformDesc::new("ShadowSize", UniformType::Float1),
                    UniformDesc::new("SkyVolume", UniformType::Float4),
                    UniformDesc::new("LocalAoWeight", UniformType::Float1),
                ]
            },
            textures: if transparent {
                vec!["Reflection".into(), "CanopyShadow".into()]
            } else {
                vec![
                    "CanopyShadow".into(),
                    "Limewash".into(),
                    "Oak".into(),
                    "Flakes".into(),
                    "Fieldstone".into(),
                    "Loam".into(),
                    "RootPaint".into(),
                    "LivingBark".into(),
                    "SkyOcclusion".into(),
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
struct Mark {
    key: KeyCode,
    filename: &'static str,
    seconds: f32,
    view: fn() -> View,
}
const MARKS: [Mark; 10] = [
    Mark {
        key: KeyCode::Key1,
        filename: "village.png",
        seconds: 16. / 12.,
        view: View::village,
    },
    Mark {
        key: KeyCode::Key2,
        filename: "shallows.png",
        seconds: 3.,
        view: View::bank,
    },
    Mark {
        key: KeyCode::Key3,
        filename: "cottage.png",
        seconds: 16. / 12.,
        view: || View::building(false),
    },
    Mark {
        key: KeyCode::Key4,
        filename: "shed.png",
        seconds: 3.,
        view: || View::building(true),
    },
    Mark {
        key: KeyCode::Key5,
        filename: "ruin.png",
        seconds: 16. / 12.,
        view: View::ruin,
    },
    Mark {
        key: KeyCode::Key6,
        filename: "ruin-creek.png",
        seconds: 3.,
        view: View::ruin_from_creek,
    },
    Mark {
        key: KeyCode::Key7,
        filename: "meadow.png",
        seconds: 16. / 12.,
        view: View::meadow,
    },
    Mark {
        key: KeyCode::Key8,
        filename: "headwater.png",
        seconds: 3.,
        view: View::headwater,
    },
    Mark {
        key: KeyCode::Key9,
        filename: "brookside.png",
        seconds: 16. / 12.,
        view: View::brookside,
    },
    Mark {
        key: KeyCode::Key0,
        filename: "roots.png",
        seconds: 3.,
        view: View::roots,
    },
];
impl View {
    fn crown() -> Self {
        Self {
            target: vec3(6.94, 4.90, -0.54),
            distance: 6.20,
            yaw: -0.67,
            elevation: 0.15,
        }
    }
    fn brookside() -> Self {
        Self {
            target: vec3(1.32, 0.94, -0.83),
            distance: 10.30376,
            yaw: 0.33663,
            elevation: 0.14021,
        }
    }
    fn roots() -> Self {
        Self {
            target: vec3(6.16, 0.60, 0.60),
            distance: 4.18,
            yaw: -0.21,
            elevation: 0.29,
        }
    }
    fn headwater() -> Self {
        Self {
            target: vec3(-8.64, 0.45, -2.62),
            distance: 3.63,
            yaw: 1.28,
            elevation: 0.33,
        }
    }
    fn meadow() -> Self {
        Self {
            target: vec3(1.39, 1.012, 1.83),
            distance: 11.,
            yaw: 0.276,
            elevation: 0.47,
        }
    }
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
                if shed {
                    1.010_134 + 1.06
                } else {
                    1.042_780_9 + 1.42
                },
                site.y + if shed { 0.68 } else { 1.10 },
            ),
            distance: if shed { 4.2 } else { 5.15 },
            yaw: if shed { -0.40 } else { -0.28 },
            elevation: 0.13,
        }
    }
    fn ruin() -> Self {
        Self {
            target: vec3(-7.0, 0.957_110_1 + 0.62, 1.2),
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
        for mark in &MARKS {
            if is_key_pressed(mark.key) {
                *self = (mark.view)();
            }
        }
        if is_mouse_button_down(MouseButton::Right) {
            self.yaw -= (now.x - last.x) * 0.005;
            self.elevation = (self.elevation + (now.y - last.y) * 0.004).clamp(0.12, 1.32);
        }
        self.distance = (self.distance * (-mouse_wheel().1 * 0.10).exp()).clamp(4.2, 32.);
    }
}

fn bind_finish(material: &Material, name: &str, png: &[u8]) -> Texture2D {
    let texture = Texture2D::from_file_with_format(png, Some(ImageFormat::Png));
    let id = texture.raw_miniquad_id();
    // Single-threaded startup, before submitting draws. Macroquad's public
    // filter setter disables mip filtering, so configure the Windows GL backend.
    let backend = unsafe { get_internal_gl().quad_context };
    if name == "LivingBark" {
        use macroquad::miniquad::TextureWrap;
        backend.texture_set_wrap(id, TextureWrap::Mirror, TextureWrap::Mirror);
    }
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
    use macroquad::audio::{PlaySoundParams, load_sound_from_bytes, play_sound};
    let music = load_sound_from_bytes(include_bytes!("../assets/music/creekside-evening.wav"))
        .await
        .expect("embedded creekside music");
    play_sound(
        &music,
        PlaySoundParams {
            looped: true,
            volume: 0.65,
        },
    );
    let solid = material(include_str!("land.frag"), false);
    let stream = material(include_str!("water.frag"), true);
    let grade = grading::DaylightGrade::new();
    let mut rng = Rng::new(48175);
    let mut land = terrain::build();
    village::build(&mut land, &mut rng);
    nature::build(&mut land, &mut rng);
    ruin::build(&mut land);
    bank::build(&mut land);
    // Macroquad materials retain the raw GPU ID; keep a texture owner alive.
    let shadows = sunlight::bake(&land);
    let sky_occlusion = sunlight::bake_sky_occlusion(&land);
    solid.set_texture("SkyOcclusion", sky_occlusion.clone());
    solid.set_uniform("SkyVolume", sunlight::SKY_VOLUME);
    solid.set_texture("CanopyShadow", shadows.clone());
    stream.set_texture("CanopyShadow", shadows.clone());
    solid.set_uniform("ShadowSize", sunlight::SIDE as f32);
    stream.set_uniform("ShadowSize", sunlight::SIDE as f32);
    let _surface_textures = [
        bind_finish(
            &solid,
            "LivingBark",
            include_bytes!("../assets/materials/living-oak-bark.png"),
        ),
        bind_finish(
            &solid,
            "RootPaint",
            include_bytes!("../assets/materials/root-bank-projection.png"),
        ),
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
        bind_finish(
            &solid,
            "Loam",
            include_bytes!("../assets/materials/creek-loam.png"),
        ),
    ];
    let root_camera = View::roots().camera();
    let oak = terrain::BANK_TREE;
    solid.set_uniform(
        "BankTreeBase",
        vec3(oak.x, terrain::height(oak.x, oak.y), oak.y),
    );
    let root_projection = Mat4::perspective_rh_gl(root_camera.fovy, 1.5, 0.09, 115.)
        * Mat4::look_at_rh(root_camera.position, root_camera.target, Vec3::Y);
    solid.set_uniform("RootProjector", root_projection);
    let water = water::build();
    let hills = StaticModel::new(horizon::build(), 10.);
    let land = StaticModel::new(land, 3.8);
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
    let mut view = View::brookside();
    let mut mouse = Vec2::from(mouse_position());
    let mut seconds = 0.;
    // Reuse the interactive presets, renderer and original preview timestamps.
    let capture = std::env::var_os("RUSTGAME_CAPTURE_DIR").map(std::path::PathBuf::from);
    if let Some(dir) = &capture {
        std::fs::create_dir_all(dir).expect("create screenshot directory");
    }
    let mut index = 0;
    let args: Vec<_> = std::env::args().collect();
    let flag = |name: &str| args.iter().any(|a| a == name);
    const MOVIE_FPS: usize = 24;
    const SHOT_FRAMES: usize = MOVIE_FPS * 3;
    let shots: [fn() -> View; 4] = [View::brookside, View::roots, View::headwater, View::crown];
    let movie = flag("--motion");
    let mut graded = !flag("--no-grade");
    let mut local_ao = !flag("--no-local-ao");
    let marks = if flag("--all-views") {
        &MARKS[..]
    } else if flag("--hero-view") {
        &MARKS[6..7]
    } else if flag("--headwater-view") {
        &MARKS[7..8]
    } else if flag("--brookside-view") {
        &MARKS[8..10]
    } else if flag("--ruin-view") {
        &MARKS[4..6]
    } else if flag("--building-views") {
        &MARKS[2..4]
    } else {
        &MARKS[..2]
    };
    loop {
        let now = Vec2::from(mouse_position());
        if capture.is_some() && movie {
            view = shots[index / SHOT_FRAMES]();
            seconds = 16. / 12. + index as f32 / MOVIE_FPS as f32;
        } else if capture.is_some() {
            view = (marks[index].view)();
            seconds = marks[index].seconds;
        } else {
            seconds += get_frame_time().min(0.1);
            view.input(mouse, now);
            if is_key_pressed(KeyCode::G) {
                graded = !graded;
            }
            if is_key_pressed(KeyCode::O) {
                local_ao = !local_ao;
                reflected_view = None;
            }
        }
        mouse = now;
        let camera = view.camera();
        let viewport = vec2(screen_width(), screen_height());
        let view_key = (camera.position, camera.target, viewport);
        let alignment = (camera.position - root_camera.target)
            .normalize_or_zero()
            .dot((root_camera.position - root_camera.target).normalize());
        solid.set_uniform("RootPaintWeight", terrain::smooth(0.82, 0.98, alignment));
        solid.set_uniform("LocalAoWeight", if local_ao { 1.0_f32 } else { 0.0 });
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
            hills.draw(&mirror);
            land.draw(&mirror);
            reflected_view = Some(view_key);
            last_reflection = seconds;
        }
        set_camera(&camera);
        clear_background(rgb(0xb8dce2));
        solid.set_uniform("Reflecting", 0.);
        solid.set_uniform("Seconds", seconds);
        gl_use_material(&solid);
        hills.draw(&camera);
        land.draw(&camera);
        water::airborne(seconds).draw();
        stream.set_uniform("Seconds", seconds);
        stream.set_uniform("Viewport", viewport);
        stream.set_uniform("Eye", camera.position);
        gl_use_material(&stream);
        water.draw();
        gl_use_default_material();
        set_default_camera();
        if graded {
            grade.draw();
        }
        if let Some(dir) = &capture {
            let filename = if movie {
                format!("frame-{index:04}.png")
            } else {
                marks[index].filename.into()
            };
            get_screen_data()
                .export_png(dir.join(filename).to_str().expect("UTF-8 screenshot path"));
            index += 1;
            let total = if movie {
                shots.len() * SHOT_FRAMES
            } else {
                marks.len()
            };
            if index == total {
                break;
            }
        }
        next_frame().await;
    }
}
