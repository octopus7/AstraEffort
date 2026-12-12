use crate::{studio::Studio, world::SEA};
use bytemuck::{Pod, Zeroable};
use glam::{
    Mat4, Vec3,
    camera::rh::{proj::directx, view},
};
use std::f32::consts::TAU;

#[derive(Clone, Copy)]
pub struct Camera {
    pub eye: Vec3,
    pub forward: Vec3,
    pub held: crate::block::Block,
    pub studio: Studio,
    pub seconds: f32,
    pub underwater: bool,
    pub selection: Option<Vec3>,
}

#[derive(Clone, Copy, Pod, Zeroable)]
#[repr(C)]
pub(super) struct Frame {
    pub vp: Mat4,
    pub inv_vp: Mat4,
    pub mirrored_vp: Mat4,
    pub near_light: Mat4,
    pub far_light: Mat4,
    pub lens: Mat4,
    pub lens_position: [f32; 4],
    pub lens_axis: [f32; 4],
    pub eye_time: [f32; 4],
    pub sun: [f32; 4],
    pub light: [f32; 4],
    pub viewport: [f32; 4],
    pub display: [f32; 4],
    pub selection: [f32; 4],
    pub environment: [f32; 4],
    pub tuning: [f32; 4],
    pub weather: [f32; 4],
    pub surface: [f32; 4],
    pub waves: [[f32; 4]; 8],
    pub impacts: [[f32; 4]; 8],
}

impl Camera {
    pub(super) fn frame(self, width: u32, height: u32) -> Frame {
        let v = view::look_to_mat4(self.eye, self.forward.normalize(), Vec3::Y);
        let p = directx::perspective(
            self.studio.fov.to_radians(),
            width as f32 / height as f32,
            0.06,
            590.,
        );
        let vp = p * v;
        let sea = SEA as f32 - 0.1;
        let mirror = Mat4::from_translation(Vec3::Y * (2.0 * sea))
            * Mat4::from_scale(Vec3::new(1., -1., 1.));
        let phase = (self.studio.time - 0.25) * TAU;
        let sun = Vec3::new(
            0.245 * phase.cos() + 0.44 * phase.sin(),
            0.89 * phase.sin(),
            0.969 * phase.cos() - 0.11 * phase.sin(),
        )
        .normalize();
        let mut light = if sun.y < -0.065 { -sun } else { sun };
        light.y = light.y.max(0.065);
        light = light.normalize();
        let day = ((sun.y + 0.14) / 0.31).clamp(0., 1.);
        // The lamp and Fresnel assembly span three blocks. Clip their own
        // surfaces, keeping the posts, railing and user-made shutters.
        let origin = super::LENS.as_vec3() + Vec3::splat(0.5);
        let angle = (self.seconds - 8.) * TAU / 25. + 0.22;
        let axis = Vec3::new(-angle.cos(), -0.187, angle.sin()).normalize();
        let lens =
            directx::perspective(0.336, 1., 1.65, 152.) * view::look_to_mat4(origin, axis, Vec3::Y);
        let lamp = match self.held {
            crate::block::Block::Lantern => Vec3::new(3.24, 1.30, 0.38),
            crate::block::Block::Crystal => Vec3::new(0.16, 1.66, 2.58),
            _ => Vec3::ZERO,
        };
        Frame {
            vp,
            inv_vp: vp.inverse(),
            mirrored_vp: vp * mirror,
            lens,
            lens_position: origin.extend(0.).to_array(),
            lens_axis: axis
                .extend((1. - (sun.y + 0.015) / 0.26).clamp(0., 1.))
                .to_array(),
            near_light: shadow_matrix(self.eye + self.forward * 12., light, 37., 2048.),
            far_light: shadow_matrix(self.eye + self.forward * 44., light, 129., 2048.),
            eye_time: self.eye.extend(self.seconds).to_array(),
            sun: sun.extend(day * day * (3. - 2. * day)).to_array(),
            light: light.extend(self.studio.time).to_array(),
            viewport: [
                width as f32,
                height as f32,
                1. / width as f32,
                1. / height as f32,
            ],
            display: [width as f32, height as f32, 0., 0.],
            selection: self.selection.map_or([0.; 4], |p| p.extend(1.).to_array()),
            environment: [
                sea,
                self.underwater as u8 as f32,
                self.studio.fov,
                self.studio.exposure,
            ],
            tuning: [
                self.studio.wind,
                self.studio.clarity,
                self.studio.clouds,
                self.studio.mist,
            ],
            weather: lamp.extend(self.studio.rain).to_array(),
            surface: [0.; 4],
            waves: [[0., 0., 0., -1.]; 8],
            impacts: [[0.; 4]; 8],
        }
    }
}

// Snap the light-space origin to a shadow texel to keep slow camera pans stable.
fn shadow_matrix(center: Vec3, light: Vec3, radius: f32, size: f32) -> Mat4 {
    let rotation = view::look_to_mat4(Vec3::ZERO, -light, Vec3::Y);
    let mut c = rotation.transform_point3(center);
    let grid = 2. * radius / size;
    c.x = (c.x / grid).round() * grid;
    c.y = (c.y / grid).round() * grid;
    directx::orthographic(-radius, radius, -radius, radius, 0.1, 550.)
        * Mat4::from_translation(-c - Vec3::Z * 275.)
        * rotation
}
