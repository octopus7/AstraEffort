//! Tailoring patterns are in millimetres, with the navel facing +Z.
//! Each layer uses the same rest-space weights as the cloth beneath it.
use super::*;

mod boots;
mod dress;
mod jacket;

const FABRIC: Mat = Mat::Cloth;

pub(super) fn build(m: &mut Mesh, role: Role) {
    for side in [-1., 1.] {
        boots::leg(m, role, side);
        jacket::sleeve(m, role, side);
    }
    jacket::torso(m, role);
    match role {
        Role::Herbalist => dress::skirt(m),
        _ => jacket::belt(m, role),
    }
}

fn bind_pattern(m: &mut Mesh, first: usize, bones: impl Fn(Vec3) -> (Bone, Bone, f32)) {
    for v in &mut m.vertices[first..] {
        let (a, b, w) = bones(Vec3::from(v.p) * 1000.);
        v.motion = [a as usize as f32, b as usize as f32, w, 0.];
    }
}

fn hanging(p: Vec3) -> (Bone, Bone, f32) {
    // As the cloth flares, carry each pleat mostly on its own side,
    // but graduate the front and back across the two moving knees.
    let spread = 2. + 140. * smooth(730., 345., p.y);
    if p.y < 730. {
        (Bone::HemR, Bone::HemL, smooth(-spread, spread, p.x))
    } else {
        let side = if p.x > 0. { Bone::HemL } else { Bone::HemR };
        (Bone::Pelvis, side, smooth(825., 730., p.y))
    }
}

fn body_weight(p: Vec3) -> (Bone, Bone, f32) {
    (Bone::Pelvis, Bone::Chest, smooth(932., 1072., p.y))
}

fn polar(angle: f32) -> Vec3 {
    vec3(angle.sin(), 0., angle.cos())
}

fn radial(angle: f32, x: f32, y: f32, z: f32) -> Vec3 {
    vec3(x * angle.sin(), y, z * angle.cos())
}

fn sample<const N: usize>(rows: &[[f32; N]], y: f32) -> [f32; N] {
    for pair in rows.windows(2) {
        let (a, b) = (pair[0], pair[1]);
        if y <= b[0] {
            let f = ((y - a[0]) / (b[0] - a[0])).clamp(0., 1.);
            return std::array::from_fn(|k| a[k] + (b[k] - a[k]) * f);
        }
    }
    *rows.last().unwrap()
}

// Treat the surface as a pattern with a seam at the last column. Measure
// the weft along each row and the warp along each column. Match the seam
// normals as well as positions, even though its UVs remain discontinuous.
fn sheet(
    m: &mut Mesh,
    mat: Mat,
    n: usize,
    rows: usize,
    closed: bool,
    point: impl Fn(usize, f32) -> (Vec3, Vec3),
) {
    let w = n + 1;
    let mut vs: Vec<V> = Vec::with_capacity(rows * w);
    for i in 0..rows {
        let mut u = 0.;
        for j in 0..=n {
            let (p, c) = point(
                i,
                if j == n && closed {
                    0.
                } else {
                    j as f32 / n as f32
                },
            );
            let p = p * 0.001;
            if j > 0 {
                u += vs.last().unwrap().p.distance(p);
            }
            let v = if i > 0 {
                let q = vs[vs.len() - w];
                q.uv.y + p.distance(q.p)
            } else {
                0.
            };
            vs.push(V::new(p, Vec3::ZERO, vec2(u, v), c, mat));
        }
    }
    for i in 0..rows {
        for j in 0..=n {
            let k = i * w + j;
            let l = i * w
                + if j == 0 && closed {
                    n - 1
                } else {
                    j.saturating_sub(1)
                };
            let r = i * w + if j == n && closed { 1 } else { (j + 1).min(n) };
            let b = i.saturating_sub(1) * w + j;
            let t = (i + 1).min(rows - 1) * w + j;
            let tangent =
                (vs[k].p - vs[l].p).normalize_or_zero() + (vs[r].p - vs[k].p).normalize_or_zero();
            let upward =
                (vs[k].p - vs[b].p).normalize_or_zero() + (vs[t].p - vs[k].p).normalize_or_zero();
            vs[k].n = tangent.cross(upward).normalize_or_zero();
        }
    }
    for i in 1..rows {
        for j in 0..n {
            let k = i * w + j;
            m.panel([vs[k - w], vs[k - w + 1], vs[k + 1], vs[k]]);
        }
    }
}

// A low-profile welt, piping, thong or seam. The frame travels with the
// centreline to keep twisted ankle laces and collar piping from flipping.
fn cord(m: &mut Mesh, path: &[Vec3], r: f32, color: Vec3, mat: Mat) {
    let mut x = (path[1] - path[0]).normalize().any_orthonormal_vector();
    let frame: Vec<_> = (0..path.len())
        .map(|i| {
            let y = (path[(i + 1).min(path.len() - 1)] - path[i.saturating_sub(1)]).normalize();
            let z = x.cross(y).normalize();
            x = y.cross(z);
            (x, z)
        })
        .collect();
    sheet(
        m,
        mat,
        if r > 3. { 6 } else { 4 },
        path.len(),
        true,
        |i, u| {
            let (x, z) = frame[i];
            let (s, c) = (u * TAU).sin_cos();
            (path[i] + r * (x * s + z * c), color)
        },
    );
}

fn welt(m: &mut Mesh, path: &[Vec3], r: f32, color: u32) {
    cord(m, path, r, rgb(color), FABRIC);
}

fn stud(m: &mut Mesh, center: Vec3, size: Vec3, rot: Quat, color: Vec3, mat: Mat) {
    let (sides, steps) = if size.max_element() < 5. {
        (6, 4)
    } else {
        (10, 6)
    };
    sheet(m, mat, sides, steps + 1, true, |i, u| {
        let (s, h) = ((i as f32 / steps as f32 - 0.5) * PI).sin_cos();
        let p = polar(u * TAU) * h.max(0.) + Vec3::Y * s;
        (center + rot * (p * size), color * (0.91 + 0.09 * s))
    });
}

fn bead(m: &mut Mesh, center: Vec3, size: Vec3, color: u32) {
    stud(m, center, size, Quat::IDENTITY, rgb(color), FABRIC);
}

// A flexible, slightly cupped fabric tongue running upwards.
// The control rows describe centre, half-width, tilt and fullness.
fn ribbon(m: &mut Mesh, rows: &[[f32; 6]], color: u32) {
    sheet(m, FABRIC, 8, rows.len(), false, |i, u| {
        let [x, y, z, w, tilt, depth] = rows[i];
        let q = 2. * u - 1.;
        let fold = (q * 5. + 0.46 * i as f32).cos();
        let p = vec3(
            x + w * q,
            y + tilt * q,
            z + depth * (1. - q * q + 0.52 * fold),
        );
        (
            p,
            rgb(color) * (0.95 + 0.056 * fold - 0.10 * q.abs().powi(6)),
        )
    });
}
