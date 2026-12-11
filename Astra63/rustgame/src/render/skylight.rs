//! Hemispherical visibility, rasterized once from 16 directions at launch.
//! Static indirect occlusion and the animated direct shadow are independent.
use super::*;
const DIRS: u32 = 16;
const PIXELS: u32 = 1280;
pub struct Sky {
    pub map: TextureView,
    pub transforms: Buffer,
    views: Vec<TextureView>,
    matrices: Vec<Mat4>,
}
impl Sky {
    pub fn new(d: &Device) -> Self {
        let atlas = d.create_texture(&TextureDescriptor {
            label: Some("Hemisphere visibility"),
            size: Extent3d {
                width: PIXELS,
                height: PIXELS,
                depth_or_array_layers: DIRS,
            },
            mip_level_count: 1,
            sample_count: 1,
            dimension: TextureDimension::D2,
            format: DEPTH,
            usage: TextureUsages::RENDER_ATTACHMENT | TextureUsages::TEXTURE_BINDING,
            view_formats: &[],
        });
        let map = atlas.create_view(&Default::default());
        let mut views = Vec::new();
        let matrices = (0..DIRS)
            .map(|i| {
                views.push(atlas.create_view(&TextureViewDescriptor {
                    dimension: Some(TextureViewDimension::D2),
                    base_array_layer: i,
                    array_layer_count: Some(1),
                    ..Default::default()
                }));
                let a = i as f32 * 2.3999631;
                let y = (i as f32 + 0.5) / DIRS as f32;
                let r = (1. - y * y).sqrt();
                let eye = vec3(r * a.cos(), y, r * a.sin());
                let origin = vec3(0., 2.4, -8.);
                glam::camera::rh::proj::directx::orthographic(-22., 22., -22., 22., 1., 130.)
                    * glam::camera::rh::view::look_at_mat4(origin + eye * 62., origin, Vec3::Y)
            })
            .collect::<Vec<_>>();
        let transforms = d.create_buffer_init(&util::BufferInitDescriptor {
            label: Some("Hemispherical views"),
            usage: BufferUsages::STORAGE,
            contents: bytemuck::cast_slice(&matrices),
        });
        Self {
            map,
            views,
            matrices,
            transforms,
        }
    }
    pub fn render(&self, r: &Renderer) {
        let rest = r.forest.pose(0.);
        r.q.write_buffer(&r.bones, 0, bytemuck::cast_slice(&rest));
        for (view, &light) in self.views.iter().zip(&self.matrices) {
            let p = Params {
                light,
                ..bytemuck::Zeroable::zeroed()
            };
            r.q.write_buffer(&r.params, 0, bytemuck::bytes_of(&p));
            let mut enc = r.d.create_command_encoder(&Default::default());
            {
                let mut pass = enc.begin_render_pass(&RenderPassDescriptor {
                    label: Some("Ambient visibility"),
                    depth_stencil_attachment: Some(RenderPassDepthStencilAttachment {
                        view,
                        depth_ops: Some(Operations {
                            load: LoadOp::Clear(1.),
                            store: StoreOp::Store,
                        }),
                        stencil_ops: None,
                    }),
                    ..Default::default()
                });
                pass.set_pipeline(&r.cast.pipe);
                pass.set_bind_group(0, &r.cast.group, &[]);
                for b in &r.solid {
                    // Moving people must not leave permanent shadows in the sky field.
                    if b.actor.is_none() && !culled(b, light, b.center) {
                        pass.set_vertex_buffer(0, b.buffer.slice(..));
                        pass.draw(0..b.count, 0..1);
                    }
                }
            }
            r.q.submit([enc.finish()]);
        }
    }
}
