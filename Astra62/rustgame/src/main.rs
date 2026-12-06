#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

use macroquad::prelude::*;

fn window_config() -> Conf {
    Conf {
        window_title: "rustgame".into(),
        window_width: 960,
        window_height: 640,
        ..Default::default()
    }
}

#[macroquad::main(window_config)]
async fn main() {
    let camera = Camera3D {
        position: vec3(8.0, 9.0, 12.0),
        target: Vec3::ZERO,
        up: Vec3::Y,
        ..Default::default()
    };

    loop {
        clear_background(Color::from_rgba(32, 42, 53, 255));
        set_camera(&camera);
        draw_plane(
            Vec3::ZERO,
            vec2(4.0, 4.0),
            None,
            Color::from_rgba(163, 184, 171, 255),
        );
        next_frame().await;
    }
}
