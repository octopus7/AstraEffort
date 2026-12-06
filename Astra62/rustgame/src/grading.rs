use macroquad::prelude::*;

// The canonical resource is a DX10 Texture3D with R-fastest, G-row, B-slice order.
// Macroquad binds 2D samplers. Lay each slice beside the next and retain every texel.
const DAYLIGHT: &[u8] = include_bytes!("../assets/grading/creek-daylight.dds");

fn atlas_from_dds(dds: &[u8]) -> (u16, Vec<u8>) {
    assert!(dds.len() >= 148 && &dds[..4] == b"DDS " && &dds[84..88] == b"DX10");
    let field = |i: usize| u32::from_le_bytes(dds[i..i + 4].try_into().unwrap());
    let edge = field(16) as usize;
    assert!(field(4) == 124 && field(76) == 32 && (2..=255).contains(&edge));
    assert_eq!(
        [field(12), field(24), field(20)],
        [edge as u32, edge as u32, 4 * edge as u32]
    );
    assert_eq!(
        [field(128), field(132), field(140), field(28)],
        [28, 4, 1, 1]
    );
    let volume = &dds[148..];
    assert_eq!(volume.len(), edge.pow(3) * 4);
    let mut atlas = Vec::with_capacity(volume.len());
    for g in 0..edge {
        for b in 0..edge {
            let row = (b * edge + g) * edge * 4;
            atlas.extend_from_slice(&volume[row..row + edge * 4]);
        }
    }
    (edge as u16, atlas)
}

pub struct DaylightGrade {
    material: Material,
    _lut: Texture2D,
}

impl DaylightGrade {
    pub fn new() -> Self {
        let material = load_material(
            ShaderSource::Glsl {
                vertex: "#version 100
                    attribute vec3 position;
                    uniform mat4 Model, Projection;
                    varying highp vec2 frameUV;
                    void main() {
                        vec4 clip = Projection * Model * vec4(position, 1.0);
                        gl_Position = clip;
                        frameUV = clip.xy / clip.w * 0.5 + 0.5;
                    }",
                fragment: include_str!("grade.frag"),
            },
            MaterialParams {
                textures: vec!["DaylightLut".into()],
                uniforms: vec![UniformDesc::new("LutEdge", UniformType::Float1)],
                ..Default::default()
            },
        )
        .expect("daylight colour grade shader");
        let (edge, pixels) = atlas_from_dds(DAYLIGHT);
        let lut = Texture2D::from_rgba8(edge * edge, edge, &pixels);
        lut.set_filter(FilterMode::Linear);
        material.set_texture("DaylightLut", lut.clone());
        material.set_uniform("LutEdge", f32::from(edge));
        Self {
            material,
            _lut: lut,
        }
    }

    pub fn draw(&self) {
        gl_use_material(&self.material);
        draw_rectangle(0., 0., screen_width(), screen_height(), WHITE);
        gl_use_default_material();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gpu_atlas_preserves_all_three_volume_axes_and_the_neutral_highlights() {
        let (edge, atlas) = atlas_from_dds(DAYLIGHT);
        let n = usize::from(edge);
        assert_eq!(n, 33);
        for b in 0..n {
            for g in 0..n {
                let src = 148 + (b * n + g) * n * 4;
                let dst = (g * n + b) * n * 4;
                assert_eq!(&DAYLIGHT[src..src + n * 4], &atlas[dst..dst + n * 4]);
            }
        }
        let neutral = |i| {
            let at = ((i * n + i) * n + i) * 4;
            [atlas[at], atlas[at + 1], atlas[at + 2]]
        };
        let [r, g, b] = neutral(12);
        assert!(r < g && g < b);
        let white = neutral(n - 1);
        assert!(*white.iter().min().unwrap() > 245);
        assert!(white.iter().max().unwrap() - white.iter().min().unwrap() < 5);
    }
}
