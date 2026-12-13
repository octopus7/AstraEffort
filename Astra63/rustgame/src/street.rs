//! Small depressions in the dirt roads. Rendering, ground shaping and heel
//! strikes share the same coastline and water level in world units.
use crate::{mesh::*, terrain};
use glam::*;
use std::sync::OnceLock;
pub const IMPACTS: usize = 12;

#[derive(Clone, Copy)]
pub struct Pool {
    pub center: Vec2,
    axis: Vec2,
    radii: Vec2,
    pub y: f32,
}
pub fn pools() -> &'static [Pool; 4] {
    static PONDS: OnceLock<[Pool; 4]> = OnceLock::new();
    PONDS.get_or_init(|| {
        [
            (-5.48, -10.54, 0.355, 0.79, 0.455),
            (4.58, -10.36, -0.20, 0.91, 0.49),
            (0.012, -4.90, 1.33, 0.74, 0.37),
            (1.21, -13.24, 1.23, 0.67, 0.396),
        ]
        .map(|(x, z, a, rx, rz)| Pool {
            center: vec2(x, z),
            axis: Vec2::from_angle(a),
            radii: vec2(rx, rz),
            y: grade(vec2(x, z), terrain::dry_height(x, z)) - 0.009,
        })
    })
}
impl Pool {
    fn radius(&self, point: Vec2) -> f32 {
        let d = point - self.center;
        let uv = vec2(d.dot(self.axis), self.axis.perp_dot(d)) / self.radii;
        let ragged = (terrain::noise(point * 4.22) - 0.5) * 0.34
            + (terrain::noise(point * 13.74) - 0.5) * 0.12;
        uv.length() + ragged + 0.07 * (uv.x * 4.8 + uv.y * 2.2).sin()
    }
    fn near(&self, p: Vec2) -> bool {
        (p - self.center).abs().max_element() < 2.1
    }
}
// A walked road has a graded centre. Blend out before the foundations and
// retain the sculpted bank, rather than following a hillside hump with a foot.
fn grade(p: Vec2, y: f32) -> f32 {
    let x = p.x;
    let z = p.y;
    if !(-9.4..9.).contains(&x) || !(-16.2..-2.0).contains(&z) {
        return y;
    }
    let d = p.distance(terrain::WELL);
    let ramp = smooth(2.45, 3.05, d);
    let fade =
        smooth(0.77, -0.11, terrain::trail(x, z)) * smooth(0.06, 0.484, terrain::clearance(x, z));
    let rise = 1.45 + 0.474 * smooth(2.12, 8.86, x.abs());
    let upper = rise.lerp(
        1.45 + 0.87 * smooth(11.16, 15.58, -z),
        smooth(3.87, 1.34, x.abs()),
    );
    let to_bridge = 0.938 + 0.16 * smooth(-3.10, 1.1, x);
    let south = to_bridge.lerp(
        1.45 + 0.094 * smooth(-1.4, -3.95, x),
        smooth(-3.33, -6.30, z),
    );
    let line = south.lerp(upper, smooth(-7.7, -9.42, z));
    let side_fork = smooth(4.78, 5.82, x) * smooth(-10.85, -9.04, z);
    let target = line.lerp(1.762, side_fork);
    let weight = fade
        * ramp
        * smooth(-9.39, -7.26, x)
        * smooth(8.82, 7.42, x)
        * smooth(-16.05, -14.24, z)
        * smooth(-2.12, -2.68, z);
    y.lerp(target, weight * 0.908)
}
pub fn surface(p: Vec2, altitude: f32) -> f32 {
    let altitude = grade(p, altitude);
    let pt = crate::orchard::local(p);
    let deck = smooth(1.22, 1.73, pt.x)
        * smooth(2.99, 2.56, pt.x)
        * smooth(0.81, 0.38, (pt.y + 0.11).abs());
    let altitude = altitude.lerp(1.783, deck);
    for pond in pools() {
        if !pond.near(p) {
            continue;
        }
        let r = pond.radius(p);
        if r < 2.18 {
            let basin = if pond.center.x > 4. {
                pond.y - 0.051 + 0.066 * smooth(0.53, 1.135, r)
            } else {
                pond.y - 0.024 + 0.039 * smooth(0.52, 1.24, r)
            };
            return basin.lerp(altitude, smooth(1.15, 2.18, r));
        }
    }
    altitude
}
pub fn wet(p: Vec2) -> Option<f32> {
    pools()
        .iter()
        .find(|s| s.near(p) && s.radius(p) < 0.97)
        .map(|s| s.y)
}

pub fn build(m: &mut Mesh) {
    for pond in pools() {
        let at = |q: Vec2| {
            let d = q * pond.radii;
            let p = pond.center + pond.axis * d.x + pond.axis.perp() * d.y;
            V::new(vec3(p.x, pond.y, p.y), Vec3::Y, q, Vec3::ONE, Mat::Puddle)
        };
        for j in 0..48 {
            let dir = |k: usize| Vec2::from_angle(std::f32::consts::TAU * k as f32 / 48.) * 1.29;
            m.tri(at(Vec2::ZERO), at(dir(j + 1)), at(dir(j)));
        }
    }
}

pub fn chimneys() -> [Vec4; 4] {
    // Door pivots and offsets are in the same coordinate system as Shop::at.
    let cap = |site: Vec3, yaw: f32, local: Vec3, strength: f32| {
        (site + Quat::from_rotation_y(yaw) * local).extend(strength)
    };
    [
        terrain::FLUE.extend(1.),
        cap(
            vec3(-9.61, 1.94, -13.34),
            0.59,
            vec3(-1.342, 6.112, -0.679),
            0.75,
        ),
        cap(
            vec3(9.37, 1.90, -13.26),
            -0.73,
            vec3(0.971, 4.48, -0.737),
            0.77,
        ),
        cap(
            vec3(0.5, 2.32, -17.35),
            -0.12,
            vec3(1.499, 6.08, -0.659),
            0.54,
        ),
    ]
}
