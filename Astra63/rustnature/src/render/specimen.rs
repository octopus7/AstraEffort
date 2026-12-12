//! Geometry preparation, pose-aware orthographic framing and draw ranges.
use super::*;

/// Project either the current view or its full revolution around +Y. For a
/// box corner at radius r from the axis, its furthest horizontal coordinate
/// is r. Its largest vertical offset over the orbit is r * |sin(pitch)|.
/// Combining independent local bounds keeps the scale constant without paying
/// for a camera fit at every sampled yaw of the turntable.
struct Silhouette {
    right: Vec3,
    up: Vec3,
    orbit: Option<Vec2>,
    lo: Vec2,
    hi: Vec2,
}
impl Silhouette {
    fn new(right: Vec3, up: Vec3, orbit: Option<Vec2>) -> Self {
        Self {
            right,
            up,
            orbit,
            lo: Vec2::splat(f32::MAX),
            hi: Vec2::splat(f32::MIN),
        }
    }
    fn include(&mut self, q: Vec3, half: Vec3) {
        let (local, pad) = if let Some(slope) = self.orbit {
            let radius = (q.xz().abs() + half.xz()).length();
            let height = half.y * slope.y.abs() + radius * slope.x.abs();
            (vec2(0., q.y * slope.y), vec2(radius, height))
        } else {
            (
                vec2(q.dot(self.right), q.dot(self.up)),
                vec2(half.dot(self.right.abs()), half.dot(self.up.abs())),
            )
        };
        self.lo = self.lo.min(local - pad);
        self.hi = self.hi.max(local + pad);
    }
}

struct DrawBatch {
    indices: Range<u32>,
    placements: Range<u32>,
}

/// Geometry attached to one pivot. Framing follows the actual open angle,
/// including intermediate poses and the farthest tip of a moving fitting.
struct Swing {
    pivot: Vec3,
    axis: Vec3,
    angle: f32,
    points: Vec<Vec3>,
}
impl Swing {
    fn add(groups: &mut Vec<Self>, v: &Packed) {
        let pivot = Vec3::from_slice(&v.motion[1..]);
        let axis = Vec3::from_slice(&v.data);
        let angle = v.data[3];
        if let Some(s) = groups
            .iter_mut()
            .find(|s| s.pivot == pivot && s.axis == axis && s.angle == angle)
        {
            s.points.push(Vec3::from(v.p) - pivot);
        } else {
            groups.push(Self {
                pivot,
                axis,
                angle,
                points: vec![Vec3::from(v.p) - pivot],
            });
        }
    }
}
pub(super) struct Specimen {
    pub(super) geometry: topology::Geometry,
    base_indices: u32,
    solid_end: u32,
    batches: Vec<DrawBatch>,
    swings: Vec<Swing>,
    tour_bounds: std::sync::OnceLock<Vec<(Vec3, Vec3)>>,
    pub(super) triangles: u32,
    center: Vec3,
    size: Vec3,
    pub(super) rest_size: Vec3,
    cells: Vec<(Vec3, Vec3)>,
    below: Vec<(Vec3, Vec3)>,
    pub(super) materials: u32,
}
impl Specimen {
    pub(super) fn upload(
        d: &Device,
        model: &mut Model,
        pose: &[Mat4],
        placements: &mut Vec<Placement>,
    ) -> Self {
        let rest_size = model.rest_size();
        let mut mesh = std::mem::take(&mut model.mesh);
        let (mut lo, mut hi) = (Vec3::splat(f32::MAX), Vec3::splat(f32::MIN));
        let mut points = Vec::with_capacity(mesh.vertices.len());
        let mut materials = 0u128;
        let mut swings = Vec::new();
        for v in &mesh.vertices {
            let [a, b, w, _] = v.motion;
            let mut p = Vec3::from(v.p);
            if a >= 0. && a + b > 0. {
                p = pose[a as usize]
                    .transform_point3(p)
                    .lerp(pose[b as usize].transform_point3(p), w);
            }
            if a == -7. {
                Swing::add(&mut swings, v);
            } else if a == -1. {
                // Include the maximum blade-tip deflection in the camera fit,
                // without changing the rest dimensions shown on the plate.
                let shift = 1.62 * b;
                points.push(p + vec3(shift, -0.15 * shift, 0.58 * shift));
            } else if a == -2. {
                let span = v.uv[0].abs();
                points.push(p + vec3(-0.56 * v.uv[0], span + 0.004, 0.));
                points.push(p + vec3(-0.16 * v.uv[0], -0.55 * span - 0.004, 0.));
            } else if a == -3. {
                // Include the envelope of the entire falling leaf trajectory.
                let end = p + vec3(v.motion[3], -v.data[3], 0.11);
                points.push(end);
                lo = lo.min(end);
                hi = hi.max(end);
            }
            // Moving geometry is projected from its current pose below.
            // Keeping a second copy in the rest bounds would leave a ghost
            // silhouette in the framing after folding the object.
            if a != -7. {
                points.push(p);
            }
            lo = lo.min(p);
            hi = hi.max(p);
            materials |= 1 << v.pigment[3];
        }
        let base_indices = mesh.vertices.len() as u32;
        // Keep each triangle intact. Glass shares the object buffer and gets
        // its own draw at the end, after the receiver is in the depth buffer.
        let clear = Mat::ClearGlass as u8;
        let mut solid_end = base_indices;
        if materials & (1u128 << clear) != 0 {
            let faces = mesh.vertices.as_chunks_mut::<3>().0;
            faces.sort_by_key(|tri| tri[0].pigment[3] == clear);
            solid_end = 3 * faces.partition_point(|tri| tri[0].pigment[3] != clear) as u32;
        }
        let mut triangles = base_indices / 3;
        let mut batches = Vec::new();
        for mut batch in std::mem::take(&mut model.batches) {
            if batch.copies.is_empty() || batch.mesh.vertices.is_empty() {
                continue;
            }
            let first = points.len();
            batch.add_bounds(&mut points);
            for p in &points[first..] {
                lo = lo.min(*p);
                hi = hi.max(*p);
            }
            for v in &batch.mesh.vertices {
                materials |= 1 << v.pigment[3];
            }
            let v0 = mesh.vertices.len() as u32;
            let i0 = placements.len() as u32;
            triangles += (batch.mesh.vertices.len() / 3 * batch.copies.len()) as u32;
            mesh.vertices.append(&mut batch.mesh.vertices);
            placements.append(&mut batch.copies);
            batches.push(DrawBatch {
                indices: v0..mesh.vertices.len() as u32,
                placements: i0..placements.len() as u32,
            });
        }
        let floor = model.floor.unwrap_or(lo.y);
        // Keep the camera steady along scripted motion paths.
        for &p in &model.sweep {
            points.push(p);
            lo = lo.min(p);
            hi = hi.max(p);
        }
        lo.y = floor;
        let center = (lo + hi) * 0.5;
        let size = hi - lo;
        // Every vertex participates in framing, including thin extremities and
        // corners of cutaways. Project tight occupied boxes during the orbit.
        const N: usize = 20;
        let mut boxes = vec![(Vec3::splat(f32::MAX), Vec3::splat(f32::MIN)); N * N * N + N * N];
        let factor = N as f32 / size.max(Vec3::splat(1e-5));
        for mut p in points {
            let [x, y, z] = ((p - lo) * factor)
                .clamp(Vec3::ZERO, Vec3::splat((N - 1) as f32))
                .as_uvec3()
                .to_array();
            // Roots below the display surface become visible during a low orbit.
            // Separate their bounds to retain the ordinary framing from above.
            if p.y < floor {
                let (min, max) = &mut boxes[N * N * N + x as usize + N * z as usize];
                *min = min.min(p);
                *max = max.max(p);
                p.y = floor;
            }
            let (min, max) = &mut boxes[x as usize + N * (y as usize + N * z as usize)];
            *min = min.min(p);
            *max = max.max(p);
        }
        let occupied = |boxes: &[(Vec3, Vec3)]| {
            boxes
                .iter()
                .copied()
                .filter(|(min, max)| min.x <= max.x)
                .map(|(min, max)| ((min + max) * 0.5 - center, (max - min) * 0.5))
                .collect::<Vec<_>>()
        };
        let cells = occupied(&boxes[..N * N * N]);
        let below = occupied(&boxes[N * N * N..]);
        let r = size.length() * 4.;
        let p = center.with_y(floor);
        mesh.quad(
            p + vec3(-r, 0., -r),
            p + vec3(-r, 0., r),
            p + vec3(r, 0., r),
            p + vec3(r, 0., -r),
            Vec3::ONE,
            Mat::Backdrop,
        );
        let geometry = topology::Geometry::upload(d, &model.name, &mesh.vertices);
        Self {
            geometry,
            base_indices,
            solid_end,
            batches,
            swings,
            tour_bounds: Default::default(),
            triangles,
            center,
            size,
            rest_size,
            cells,
            below,
            materials: materials.count_ones(),
        }
    }

    /// Bound every position of the moving fittings during the film. Each
    /// height band stores the largest distance to the vertical orbit axis.
    /// The gap between arc and chord is at most r*(1-cos(step/2)).
    /// Cache this once for animated film subjects. Ordinary inspections
    /// still fit the exact current pose and report its actual dimensions.
    fn tour_sweep(&self) -> &[(Vec3, Vec3)] {
        self.tour_bounds.get_or_init(|| {
            const N: usize = 48;
            let mut bands = [(f32::MAX, f32::MIN, 0_f32); N];
            let scale = N as f32 / self.size.length();
            for swing in &self.swings {
                let steps = (swing.angle.abs() / 0.145).ceil().max(1.);
                let step = swing.angle / steps;
                let gap = 1. - (step * 0.5).cos();
                for k in 0..=steps as usize {
                    let q = Quat::from_axis_angle(swing.axis, k as f32 * step);
                    for &v in &swing.points {
                        let r = v.length() * gap;
                        let p = swing.pivot + q * v - self.center;
                        let i = ((p.y * scale + (N / 2) as f32) as usize).min(N - 1);
                        let (lo, hi, radius) = &mut bands[i];
                        *lo = lo.min(p.y - r);
                        *hi = hi.max(p.y + r);
                        *radius = radius.max(p.xz().length() + r);
                    }
                }
            }
            bands
                .into_iter()
                .filter(|&(lo, hi, _)| lo <= hi)
                .map(|(lo, hi, r)| (vec3(r, (lo + hi) * 0.5, 0.), vec3(0., (hi - lo) * 0.5, 0.)))
                .collect()
        })
    }

    pub(super) fn camera(
        &self,
        model: &Model,
        g: &Gallery,
        rect: egui::Rect,
        slot: usize,
    ) -> (Camera, Vec3) {
        let pole = std::f32::consts::FRAC_PI_2;
        let pitch = (model.pitch + g.pitch).clamp(-pole, pole);
        let (sy, cy) = (model.yaw + g.yaw).sin_cos();
        let (se, ce) = pitch.sin_cos();
        let dir = vec3(sy * ce, se, cy * ce);
        let right = vec3(cy, 0., -sy);
        let up = dir.cross(right);
        let sun = g
            .slot_light(slot)
            .direction(model.yaw + g.yaw, g.azimuth.to_radians());
        let mut fit = Silhouette::new(right, up, g.spinning.then_some(vec2(se, ce)));
        let moving = !self.swings.is_empty();
        let mut low = if moving {
            Vec3::splat(f32::MAX)
        } else {
            self.size * -0.5
        };
        let mut high = -low;
        let lower: &[_] = if pitch <= 0. { &self.below } else { &[] };
        for &(q, half) in self.cells.iter().chain(lower) {
            if moving {
                low = low.min(q - half);
                high = high.max(q + half);
            }
            fit.include(q, half);
        }
        let steady = moving && g.title.is_some();
        if steady {
            for &(p, half) in self.tour_sweep() {
                fit.include(p, half);
            }
        }
        if moving {
            for swing in &self.swings {
                let q = Quat::from_axis_angle(swing.axis, swing.angle * g.action_phase());
                for point in &swing.points {
                    let pos = swing.pivot + q * (*point) - self.center;
                    if !steady {
                        fit.include(pos, Vec3::ZERO);
                    }
                    low = low.min(pos);
                    high = high.max(pos);
                }
            }
        }
        let (lo, hi) = (fit.lo, fit.hi);
        let diameter = (high - low).length();
        let light_center = self.center + (high + low) * 0.5;
        let focus = g.focus.is_some() && !g.comparing();
        let mut mid = (lo + hi) * 0.5;
        let width = rect.width();
        let height = rect.height();
        let aspect = width / height;
        let fill = if g.title.is_some_and(|t| !t.clean) {
            vec2(0.554, 0.83)
        } else if focus && !g.hidden {
            vec2(0.65, 0.87)
        } else {
            vec2(0.80, 0.86)
        };
        let spans = (hi - lo).max(Vec2::splat(0.17 * diameter)) / fill;
        let half_h = 0.5 * spans.y.max(spans.x / aspect) / g.zoom;
        let half_w = half_h * aspect;
        if focus && !g.hidden {
            // Allow room for the name and measurements on a broad subject.
            mid.x -= 0.16 * half_w;
        }
        let unit = 2. * half_h / height * if g.comparing() { 0.5 } else { 1. };
        let target = self.center + right * (mid.x - g.pan.x * unit) + up * (mid.y + g.pan.y * unit);
        use glam::camera::rh::{proj::directx::orthographic, view::look_at_mat4};
        let eye = target + dir * diameter * 3.;
        let vp = orthographic(
            -half_w,
            half_w,
            -half_h,
            half_h,
            0.1 * diameter,
            5.9 * diameter,
        ) * look_at_mat4(eye, target, if ce < 0.01 { up } else { Vec3::Y });
        let r = diameter * 0.59;
        let light = orthographic(-r, r, -r, r, 0.1 * diameter, 4.1 * diameter)
            * look_at_mat4(light_center + sun * diameter * 2.1, light_center, Vec3::Y);
        let tile = if focus {
            vec4(0., 0., 0.5, 1.)
        } else {
            vec4((slot % 4) as f32 * 0.25, (slot / 4) as f32 * 0.5, 0.25, 0.5)
        };
        let size = high - low;
        let radius = size.xz().max(Vec2::splat(size.y * 0.35));
        let (source, radiance) = model.illumination(g.time, g.action_phase());
        let dimensions = if moving { size } else { self.rest_size };
        (
            Camera {
                vp,
                light,
                eye_time: eye.extend(g.time),
                sun_span: sun.extend(diameter),
                tile,
                footprint: vec4(light_center.x, light_center.z, radius.x, radius.y),
                source,
                radiance,
            },
            dimensions,
        )
    }
}

impl Specimen {
    pub(super) fn draw(
        &self,
        render: &mut RenderPass<'_>,
        slot: usize,
        mode: usize,
        casting: bool,
        ground: bool,
        passes: (&Pass, &Pass),
    ) {
        let (p, glass) = passes;
        self.geometry.bind(render);
        let index = slot as u32 * SLOT_STRIDE;
        let mut end = self.base_indices;
        let stop = if mode == 0 { self.solid_end } else { end };
        if stop > 0 {
            render.draw_indexed(0..stop, 0, index..index + 1);
        }
        for batch in &self.batches {
            let ids = &batch.placements;
            render.draw_indexed(batch.indices.clone(), 0, index + ids.start..index + ids.end);
            end = batch.indices.end;
        }
        if !casting {
            // Below the horizon the paper receiver would sit between
            // the eye and the exhibit, including its transparent parts.
            if ground {
                render.draw_indexed(end..end + 6, 0, index..index + 1);
            }
            if stop < self.base_indices {
                render.set_pipeline(&glass.pipe);
                render.set_bind_group(0, &glass.group, &[]);
                render.draw_indexed(stop..self.base_indices, 0, index..index + 1);
                render.set_pipeline(&p.pipe);
                render.set_bind_group(0, &p.group, &[]);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn turntable_fit_contains_a_full_turn_at_constant_scale() {
        let bounds = [
            (vec3(1.2, -0.12, -0.33), vec3(0.28, 0.07, 0.056)),
            (vec3(-0.74, 1.18, 0.36), vec3(0.01, 0.13, 0.39)),
            (vec3(-0.18, 0.65, -1.52), Vec3::ZERO),
        ];
        for pitch in [-1.57_f32, -0.49, 0., 0.283, 1.25, 1.57] {
            let (s, c) = pitch.sin_cos();
            let mut last = None;
            for step in 0..360 {
                let (a, b) = (step as f32).to_radians().sin_cos();
                let right = vec3(b, 0., -a);
                let up = vec3(a * c, s, b * c).cross(right);
                let mut orbit = Silhouette::new(right, up, Some(vec2(s, c)));
                let mut actual = Silhouette::new(right, up, None);
                for (q, h) in bounds {
                    orbit.include(q, h);
                    actual.include(q, h);
                }
                assert!(
                    actual.lo.cmpge(orbit.lo - 1e-5).all()
                        && actual.hi.cmple(orbit.hi + 1e-5).all()
                );
                let frame = (orbit.lo, orbit.hi);
                if let Some(previous) = last {
                    assert_eq!(frame, previous);
                }
                last = Some(frame);
            }
        }
    }
}
