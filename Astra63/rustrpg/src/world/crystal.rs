//! Faceted spell crystal and two curved leaves matching the shield. Its local
//! Z axis runs down the luminous spine so the trail samples stay attached.
use super::Vertex;
use glam::{Vec3, vec3};

#[derive(Default)]
struct Crystal {
    vertices: Vec<Vertex>,
    indices: Vec<u32>,
}
impl Crystal {
    fn tri(&mut self, p: [Vec3; 3], paint: [u8; 3]) {
        let normal = (p[1] - p[0]).cross(p[2] - p[0]).normalize_or(Vec3::Y);
        let first = self.vertices.len() as u32;
        self.vertices
            .extend(p.map(|p| Vertex::new(p, normal, [paint[0], paint[1], paint[2], 255])));
        self.indices.extend([first, first + 1, first + 2]);
    }

    // Diamond cross-sections keep the facets legible from either side.
    fn sweep(&mut self, points: &[(Vec3, f32, f32)], lateral: Vec3, colors: [[u8; 3]; 4]) {
        let ring = |(p, w, d): (Vec3, f32, f32)| {
            [
                p + lateral * w,
                p + Vec3::Y * d,
                p - lateral * w,
                p - Vec3::Y * d,
            ]
        };
        for pair in points.windows(2) {
            let a = ring(pair[0]);
            let b = ring(pair[1]);
            for i in 0..4 {
                let j = (i + 1) % 4;
                self.tri([a[i], a[j], b[i]], colors[i]);
                self.tri([b[i], a[j], b[j]], colors[i]);
            }
        }
    }
}
pub(super) fn model() -> (Vec<Vertex>, Vec<u32>) {
    let mut c = Crystal::default();
    let gilt = [
        [255, 222, 133],
        [248, 174, 69],
        [255, 227, 153],
        [225, 127, 51],
    ];
    let blue = [
        [71, 217, 255],
        [166, 249, 255],
        [37, 161, 248],
        [131, 226, 255],
    ];
    let inlay = [[62, 140, 249], [32, 87, 193], [51, 121, 228], [59, 95, 206]];
    c.sweep(
        &[
            (Vec3::Z * -0.151, 0.004, 0.004),
            (Vec3::Z * -0.11, 0.034, 0.034),
            (Vec3::Z * -0.09, 0.023, 0.022),
            (Vec3::Z * 0.106, 0.023, 0.022),
        ],
        Vec3::X,
        inlay,
    );
    c.sweep(
        &[
            (Vec3::Z * 0.106, 0.044, 0.026),
            (Vec3::Z * 0.237, 0.052, 0.025),
            (Vec3::Z * 0.823, 0.033, 0.014),
            (Vec3::Z * 1.015, 0.001, 0.001),
        ],
        Vec3::X,
        blue,
    );
    for side in [-1., 1.] {
        let x = Vec3::X * side;
        c.sweep(
            &[
                (vec3(0., 0., 0.079), 0.035, 0.025),
                (vec3(side * 0.094, 0., 0.112), 0.036, 0.024),
                (vec3(side * 0.139, 0., 0.165), 0.021, 0.014),
                (vec3(side * 0.154, 0., 0.201), 0.001, 0.001),
            ],
            Vec3::Z,
            gilt,
        );
        c.sweep(
            &[
                (vec3(side * 0.029, 0., 0.126), 0.009, 0.011),
                (vec3(side * 0.073, 0., 0.168), 0.019, 0.016),
                (vec3(side * 0.090, 0., 0.224), 0.001, 0.001),
            ],
            x,
            inlay,
        );
    }
    c.sweep(
        &[
            (Vec3::Z * 0.041, 0.001, 0.001),
            (Vec3::Z * 0.118, 0.068, 0.049),
            (Vec3::Z * 0.219, 0.001, 0.001),
        ],
        Vec3::X,
        gilt,
    );
    c.sweep(
        &[
            (Vec3::Z * 0.06, 0.001, 0.014),
            (Vec3::Z * 0.118, 0.033, 0.064),
            (Vec3::Z * 0.193, 0.001, 0.014),
        ],
        Vec3::X,
        inlay,
    );
    (c.vertices, c.indices)
}
