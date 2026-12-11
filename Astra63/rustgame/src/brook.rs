//! Cross-sections are swept downstream. Each ribbon owns a measured arc
//! length, so paint dabs crossing a lip keep their size on the vertical face.
use super::{mesh::*, terrain::*};
use glam::*;
pub const WAKES: [(f32, f32, f32); 6] = [
    (4.12, 2.51, 0.36),
    (3.18, 2.28, 0.128),
    (-1.71, -0.33, 0.205),
    (-4.85, -1.19, 0.243),
    (-6.81, -3.04, 0.19),
    (7.66, 3.38, 0.28),
];
pub fn build(m: &mut Mesh) {
    const N: usize = 88;
    let mut old = [None; N + 1];
    let mut arc = [0f32; N + 1];
    let mut x: f32 = -29.;
    while x < 32. {
        let mut row = [None; N + 1];
        for j in 0..=N {
            let lane = j as f32 * 2. / N as f32 - 1.;
            let z = river(x) + lane * (width(x, lane >= 0.) + 0.153);
            let y = level(x, z);
            let p = vec3(x, y, z);
            let e = 0.012;
            let n = vec3(
                level(x - e, z) - level(x + e, z),
                e * 2.,
                level(x, z - e) - level(x, z + e),
            )
            .normalize();
            let mut breakwater: f32 = 0.;
            let mut turbulence: f32 = 0.;
            for (i, &(_, _, run, _)) in FALLS.iter().enumerate() {
                let s = lip(x, z, i);
                let base = s - run * 0.52;
                let surge = smooth(-0.17, 0.02, base) * smooth(0.63, 0.04, base);
                breakwater = breakwater.max(surge);
                turbulence = turbulence.max(smooth(-0.48, 0.02, s) * smooth(1.19, 0.17, s));
            }
            let mut wake: f32 = 0.;
            for (xx, zz, r) in WAKES {
                let delta = p.xz() - vec2(xx, zz);
                let len = (delta * vec2(0.91, 1.18)).length();
                let contact = smooth(0.17, 0.018, (len - r * 0.89).abs());
                let trail = smooth(0., 0.23, delta.x)
                    * smooth(3.42 * r, 0.11, delta.x)
                    * smooth(
                        0.13,
                        0.014,
                        (delta.y.abs() - r * 0.70 - delta.x * 0.21).abs(),
                    );
                wake = wake.max(contact).max(trail);
            }
            if let Some(v) = old[j] {
                let prev: V = v;
                arc[j] += prev.p.distance(p);
            }
            if x < -10.58 {
                arc[j] = x;
            }
            let uv = vec2(arc[j], lane * width(x, lane >= 0.));
            let data = vec4(breakwater, turbulence, wake, y - height(x, z));
            row[j] = Some(V::new(p, n, uv, rgb(0x2ca598), Mat::Water).data(data));
            if j > 0
                && let Some(v) = old[j - 1]
            {
                m.panel([v, old[j].unwrap(), row[j].unwrap(), row[j - 1].unwrap()]);
            }
        }
        old = row;
        x += if (-10.6..-6.1).contains(&x) {
            0.024
        } else if x.abs() < 11. {
            0.078
        } else {
            0.24
        };
    }
    // Separate ballistic drops above the turbulent toe of each sill.
    let mut rng = Rng::new(52);
    for (ax, drop, run, tilt) in FALLS {
        for _ in 0..78 {
            let lateral = rng.range(-0.78, 0.78);
            let x = ax - lateral * tilt + run * 0.59 + rng.range(0.02, 0.18);
            let z = river(x) + lateral;
            let p = vec3(x, level(x, z), z);
            let data = vec4(
                rng.unit(),
                rng.range(0.095, 0.27),
                rng.range(0.03, drop * 0.38),
                rng.range(1.3, 2.7),
            );
            let size = rng.range(0.003, 0.011);
            let at = |uv: Vec2| {
                V::new(
                    p + vec3(uv.x, uv.y, 0.) * size,
                    Vec3::Y,
                    uv,
                    Vec3::ONE,
                    Mat::Foam,
                )
                .data(data)
            };
            m.panel([
                at(vec2(-1., 0.)),
                at(vec2(0., 1.41)),
                at(vec2(1., 0.)),
                at(vec2(0., -1.19)),
            ]);
        }
    }
}

#[test]
fn water_uv_tracks_drop_length() {
    let mut m = Mesh::default();
    build(&mut m);
    let mut count = 0;
    for q in m.vertices.as_chunks::<6>().0 {
        let a = q[0];
        let b = q[5];
        if a.p[0] < -10. || a.p[0] > -7. || a.pigment[3] != Mat::Water as u8 {
            continue;
        }
        let distance = Vec3::from(a.p).distance(b.p.into());
        assert!((b.uv[0] - a.uv[0] - distance).abs() < 0.00001);
        if (a.p[1] - b.p[1]).abs() > 0.01 {
            count += 1;
        }
    }
    assert!(count > 800);
}
