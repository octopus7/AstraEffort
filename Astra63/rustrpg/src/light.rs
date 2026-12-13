//! Directional light, sky and distance colors share a single time-of-day curve.
use crate::climate::Climate;
use bytemuck::{Pod, Zeroable};
use glam::{Vec3, vec3};

#[repr(C)]
#[derive(Clone, Copy, Pod, Zeroable)]
pub struct Light {
    pub key: [f32; 4],
    solar: [f32; 4],
    lunar: [f32; 4],
    weather: [f32; 4],
    motion: [f32; 4],
    zenith: [f32; 4],
    horizon: [f32; 4],
    fog: [f32; 4],
    sunlit: [f32; 4],
    shade: [f32; 4],
}

fn smooth(a: f32, b: f32, x: f32) -> f32 {
    let t = ((x - a) / (b - a)).clamp(0., 1.);
    t * t * (3. - 2. * t)
}
impl Light {
    pub fn new(climate: &Climate) -> Self {
        let sun = climate.sun();
        let moon = climate.moon();
        let air = climate.sky;
        let overcast = smooth(0.10, 0.98, air.x);
        let low_cloud = overcast.max(air.z * 0.73);
        let day = smooth(-0.19, 0.21, sun.y);
        let dawn = smooth(-0.23, 0.025, sun.y) * (1. - smooth(0.04, 0.52, sun.y));
        let dusk = smooth(-0.05, 0.4, sun.x);
        let stars = 1. - smooth(-0.27, -0.04, sun.y);

        // Fade directional shadows at the horizon before switching to moonlight.
        let source = moon.lerp(sun, smooth(-0.115, 0.115, sun.y));
        let direction = vec3(source.x, source.y.max(0.18), source.z).normalize();
        let strength = smooth(0.075, 0.22, sun.y.abs()) * (1. - 0.80 * low_cloud);
        let gradient =
            |night: Vec3, noon: Vec3, twilight: Vec3| night.lerp(noon, day).lerp(twilight, dawn);
        let storm_light = (0.392 + 0.608 * day) * (1. - 0.24 * air.y);
        let cool = vec3(0.544, 0.763, 1.09).lerp(vec3(0.76, 0.84, 0.95), day);
        let zenith = gradient(
            vec3(0.027, 0.052, 0.16),
            vec3(0.105, 0.46, 0.865),
            vec3(0.155, 0.34, 0.68).lerp(vec3(0.205, 0.205, 0.485), dusk),
        )
        .lerp(vec3(0.35, 0.49, 0.65) * storm_light, low_cloud * 0.90);
        let horizon = gradient(
            vec3(0.19, 0.345, 0.56),
            vec3(0.762, 0.912, 0.99),
            vec3(1., 0.78, 0.692).lerp(vec3(1., 0.65, 0.397), dusk),
        )
        .lerp(cool * storm_light, low_cloud * 0.90);
        let fog = gradient(
            vec3(0.168, 0.302, 0.481),
            vec3(0.646, 0.803, 0.922),
            vec3(0.94, 0.689, 0.683).lerp(vec3(0.943, 0.563, 0.422), dusk),
        )
        .lerp(cool * storm_light, low_cloud * 0.89);
        let sunlit = gradient(
            vec3(0.474, 0.604, 0.887),
            vec3(1.051, 1.019, 0.946),
            vec3(1.045, 0.824, 0.754).lerp(vec3(1.19, 0.746, 0.459), dusk),
        )
        .lerp(
            vec3(0.81, 0.925, 1.047) * (0.483 + day * 0.517) * (1. - air.y * 0.14),
            low_cloud * 0.86,
        );
        let shade = gradient(
            vec3(0.246, 0.345, 0.565),
            vec3(0.574, 0.679, 0.815),
            vec3(0.573, 0.524, 0.692).lerp(vec3(0.604, 0.469, 0.637), dusk),
        )
        .lerp(
            vec3(0.605, 0.73, 0.86) * (0.539 + day * 0.461) * (1. - air.y * 0.19),
            low_cloud,
        );

        Self {
            key: direction.extend(strength).into(),
            solar: sun.extend(day).into(),
            lunar: moon.extend(dawn).into(),
            weather: air.into(),
            motion: [climate.wind, climate.drift, climate.wet, climate.snow],
            zenith: zenith.extend(stars).into(),
            horizon: horizon.extend(low_cloud).into(),
            fog: fog.extend(0.016 + 0.065 * air.z + 0.007 * air.y).into(),
            sunlit: sunlit.extend(climate.seconds).into(),
            shade: shade.extend(dusk).into(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::climate::Weather::*;
    #[test]
    fn light_direction_is_continuous_at_six_and_eighteen() {
        for hour in [6., 18.] {
            let key = |h| Vec3::from_slice(&Light::new(&Climate::preset(Clear, h)).key);
            assert!(key(hour - 0.0001).dot(key(hour + 0.0001)) > 0.999);
        }
    }
    #[test]
    fn lighting_stays_finite_through_sunrise_and_twilight() {
        for weather in [Clear, Cloudy, Rain, Mist, Snow] {
            for minute in 0..1440 {
                let light = Light::new(&Climate::preset(weather, minute as f64 / 60.));
                assert!(
                    bytemuck::cast_slice::<_, f32>(&[light])
                        .iter()
                        .all(|f| f.is_finite())
                );
                assert!((Vec3::from_slice(&light.key).length() - 1.).abs() < 1e-5);
                assert!(light.key[1] > 0.1 && light.fog[3] > 0.);
            }
        }
    }
}
