//! Studio lighting in view-relative coordinates. Changing the azimuth
//! moves the sun and its shadow projection together without rotating the art.
use glam::*;

#[derive(Default, Debug, Clone, Copy, PartialEq, Eq)]
pub enum Light {
    #[default]
    Daylight,
    Overcast,
    Sunset,
    Moonlight,
}

#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
pub struct Illumination {
    pub indirect: Vec4, // sky colour and shadow filter radius
    pub direct: Vec4,   // key colour and shadow density on the receiver
    pub specular: Vec4, // environment response and small light intensity
    pub top: Vec4,      // paper colours are in display space
    pub bottom: Vec4,
}

impl Light {
    pub const ALL: [Self; 4] = [
        Self::Daylight,
        Self::Overcast,
        Self::Sunset,
        Self::Moonlight,
    ];
    pub const fn name(self) -> &'static str {
        match self {
            Self::Daylight => "Daylight",
            Self::Overcast => "Overcast",
            Self::Sunset => "Sunset",
            Self::Moonlight => "Moonlight",
        }
    }
    pub fn parse(name: &str) -> Result<Self, String> {
        Self::ALL
            .into_iter()
            .find(|v| v.name().eq_ignore_ascii_case(name))
            .ok_or_else(|| {
                format!(
                    "Unknown light {name}. Choose from {}",
                    Self::ALL.map(Self::name).join(", ")
                )
            })
    }
    pub fn next(self) -> Self {
        match self {
            Self::Daylight => Self::Overcast,
            Self::Overcast => Self::Sunset,
            Self::Sunset => Self::Moonlight,
            Self::Moonlight => Self::Daylight,
        }
    }
    pub fn active(self, mode: usize) -> Self {
        if matches!(mode, 0 | 2 | 5) {
            self
        } else {
            Self::Daylight
        }
    }
    pub fn direction(self, yaw: f32, offset: f32) -> Vec3 {
        let (s, c) = (yaw + offset).sin_cos();
        let front = vec3(s, 0., c);
        let right = vec3(c, 0., -s);
        match self {
            Self::Daylight => front * 0.48 + Vec3::Y - right * 0.39,
            Self::Overcast => front * 0.457 + Vec3::Y * 1.24 + right * 0.234,
            Self::Sunset => front * 0.146 + Vec3::Y * 0.51 - right * 0.964,
            Self::Moonlight => right * 0.738 + Vec3::Y * 0.926 - front * 0.437,
        }
        .normalize()
    }
    pub fn bloom(self) -> f32 {
        match self {
            Self::Moonlight => 1.368,
            Self::Sunset => 0.173,
            Self::Daylight | Self::Overcast => 0.,
        }
    }
    pub fn uniform(self) -> Illumination {
        match self {
            Self::Daylight => Illumination {
                indirect: Vec4::ONE,
                direct: Vec4::ONE,
                specular: Vec4::ONE,
                top: vec4(0.963, 0.958, 0.930, 0.),
                bottom: vec4(0.963, 0.958, 0.930, 0.),
            },
            Self::Overcast => Illumination {
                indirect: vec4(1.81, 1.898, 1.89, 2.974),
                direct: vec4(0.261, 0.299, 0.342, 0.47),
                specular: vec4(0.743, 0.835, 0.917, 0.871),
                top: vec4(0.822, 0.865, 0.897, 0.033),
                bottom: vec4(0.914, 0.926, 0.913, 0.017),
            },
            Self::Sunset => Illumination {
                indirect: vec4(1.057, 0.742, 0.803, 1.52),
                direct: vec4(1.927, 0.839, 0.346, 1.37),
                specular: vec4(1.148, 0.649, 0.466, 1.188),
                top: vec4(0.948, 0.763, 0.659, 0.164),
                bottom: vec4(0.979, 0.896, 0.767, 0.065),
            },
            Self::Moonlight => Illumination {
                indirect: vec4(0.417, 0.548, 0.877, 1.613),
                direct: vec4(0.514, 0.851, 1.682, 1.627),
                specular: vec4(0.324, 0.546, 0.936, 1.713),
                top: vec4(0.066, 0.104, 0.178, 0.113),
                bottom: vec4(0.123, 0.186, 0.238, 0.072),
            },
        }
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rotation_preserves_elevation_and_respects_the_view() {
        for light in Light::ALL {
            let base = light.direction(0., 0.);
            assert!(base.is_normalized() && base.y > 0.);
            assert_eq!(Light::parse(light.name()), Ok(light));
            for angle in [-2.61, 0.548, 1.82, 5.713] {
                let moved = light.direction(angle, 0.);
                assert!(moved.abs_diff_eq(Quat::from_rotation_y(angle) * base, 1e-6));
                assert!(base.abs_diff_eq(light.direction(angle, -angle), 1e-6));
            }
            for mode in [1, 3, 4, 6] {
                assert_eq!(light.active(mode), Light::Daylight);
            }
        }
    }
}
