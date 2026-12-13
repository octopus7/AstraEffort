//! Third-person exploration in metres. Ground, props and bridge come from the actual level.
use super::{
    footing::{Foot, Surface},
    walk::{State, angle, wrap},
    *,
};
use crate::camera::Camera;

const CELLS: i32 = 448;
const CELL: f32 = 0.08;
const ORIGIN: Vec2 = vec2(-17.92, -25.5);
const RADIUS: f32 = 0.24;
#[derive(Clone, Copy)]
struct Cell {
    blocked: bool,
    top: f32,
    canopy: [f32; 2],
}
pub(super) struct Map(Vec<Cell>);
fn grid(p: Vec2) -> IVec2 {
    ((p - ORIGIN) / CELL).floor().as_ivec2()
}
fn index(x: i32, z: i32) -> usize {
    (z * CELLS + x) as usize
}
impl Map {
    pub fn new(m: &Mesh, field: &Surface) -> Self {
        let mut cells = Vec::with_capacity((CELLS * CELLS) as usize);
        let mut floor = Vec::with_capacity(cells.capacity());
        let [a, b] = terrain::SPAN;
        for z in 0..CELLS {
            for x in 0..CELLS {
                let p = ORIGIN + (vec2(x as f32, z as f32) + 0.5) * CELL;
                let y = field.support(p).0;
                floor.push(y);
                let bridge = terrain::line_distance(p, a, b) < 0.52;
                let blocked = !bridge
                    && (terrain::shore(p.x, p.y) < 0.23
                        || p.distance(terrain::WELL) < 1.02
                        || (p - vec2(8.5, -9.42)).abs().cmplt(vec2(1.77, 0.86)).all());
                cells.push(Cell {
                    blocked,
                    top: y,
                    canopy: [f32::INFINITY, f32::NEG_INFINITY],
                });
            }
        }
        // Project solid faces into a small walk mask. Skip flowers, thin ground cover,
        // low pavers and overhead branches. Keep the latter for the camera lift.
        for tri in m.vertices.as_chunks::<3>().0 {
            let k = tri[0].pigment[3];
            if !matches!(k, 3..=12 | 20 | 21) {
                continue;
            }
            let [a, b, c] = tri.map(|v| Vec3::from(v.p));
            let lo = a.min(b).min(c);
            let hi = a.max(b).max(c);
            if hi.y < 0.30 {
                continue;
            }
            let min = grid(lo.xz()).max(IVec2::ZERO);
            let max = grid(hi.xz()).min(IVec2::splat(CELLS - 1));
            // The bounding box of a diagonal rail or a pitched roof can cover
            // a whole lane. Test the cell against each projected triangle edge.
            let axes = [
                (b - a).xz().perp(),
                (c - b).xz().perp(),
                (a - c).xz().perp(),
            ];
            let project = |q: Vec2| Vec3::from_array(axes.map(|axis| axis.dot(q)));
            let [u, v, w] = [a, b, c].map(|p| project(p.xz()));
            let half = Vec3::from_array(axes.map(|axis| axis.abs().element_sum() * (0.5 * CELL)));
            let left = u.min(v).min(w) - half;
            let right = u.max(v).max(w) + half;
            for z in min.y..=max.y {
                for x in min.x..=max.x {
                    let p = project(ORIGIN + (vec2(x as f32, z as f32) + 0.5) * CELL);
                    if p.cmplt(left).any() || p.cmpgt(right).any() {
                        continue;
                    }
                    let j = index(x, z);
                    let cell = &mut cells[j];
                    if k == Mat::Leaf as u8 {
                        cell.canopy[0] = cell.canopy[0].min(lo.y);
                        cell.canopy[1] = cell.canopy[1].max(hi.y);
                        continue;
                    }
                    cell.top = cell.top.max(hi.y);
                    if hi.y > floor[j] + 0.32 && lo.y < floor[j] + 1.58 {
                        cell.blocked = true;
                    }
                }
            }
        }
        Self(cells)
    }
    fn cell(&self, p: Vec2) -> Option<Cell> {
        let id = grid(p);
        (id.min_element() >= 0 && id.max_element() < CELLS).then(|| self.0[index(id.x, id.y)])
    }
    fn open(&self, p: Vec2) -> bool {
        (0..12).all(|i| {
            let d = Vec2::from_angle(TAU * i as f32 / 12.);
            self.cell(p + RADIUS * d).is_some_and(|cell| !cell.blocked)
        })
    }
    fn occluded(&self, c: Camera) -> bool {
        let eye = c.eye();
        (1..=40).any(|i| {
            let a = c.target.lerp(eye, i as f32 / 40.);
            self.cell(a.xz()).is_some_and(|q| {
                q.top + 0.10 > a.y || (q.canopy[0] - 0.1 < a.y && a.y < q.canopy[1] + 0.1)
            })
        })
    }
}
pub struct Avatar {
    pub role: Role,
    p: Vec2,
    yaw: f32,
    speed: f32,
    pace: f32,
    planted: [Foot; 2],
    landing: [Foot; 2],
    clearance: [f32; 2],
    phase: f32,
    ground: f32,
    eye_height: f32,
    elevation: f32,
    contacts: [[(f32, Vec4); 4]; 3],
    waiting: [f32; 3],
    clocks: [f32; 3],
}
impl Avatar {
    pub fn spawn(v: &Village, role: Role) -> Self {
        let [a, b] = terrain::SPAN;
        let p = b.lerp(a, 0.31);
        Self::at(v, role, p, angle(a - b))
    }
    pub fn at(v: &Village, role: Role, p: Vec2, yaw: f32) -> Self {
        let ground = v.ground.support(p).0;
        let rest = [1., -1.].map(|side| {
            v.ground.plant(
                p + vec2(yaw.cos(), -yaw.sin()) * (0.104 * side * role.size()),
                yaw + 0.065 * side,
                role.size(),
            )
        });
        Self {
            role,
            p,
            yaw,
            speed: 0.,
            pace: 0.,
            planted: rest,
            landing: rest,
            clearance: [0.; 2],
            phase: 0.,
            ground,
            eye_height: ground,
            elevation: 0.36,
            contacts: [[(-9., Vec4::ZERO); 4]; 3],
            waiting: [0.; 3],
            clocks: [0.; 3],
        }
    }
    pub fn focus(&self, v: &Village, role: Role) -> (Vec3, f32) {
        if role == self.role {
            (self.p.extend_y(self.ground + 0.96 * role.size()), self.yaw)
        } else {
            v.focus(role, self.clocks[role as usize])
        }
    }
    pub fn camera(&self) -> Camera {
        let mut c = Camera::orbit(
            self.p.extend_y(self.ground + 0.91),
            4.45,
            self.yaw - PI,
            0.36,
        );
        c.fov = 45.;
        c
    }
    pub fn follow(&mut self, v: &Village, mut c: Camera, dt: f32) -> Camera {
        self.eye_height += (self.ground - self.eye_height) * (1. - (-dt * 13.).exp());
        c.target = self.p.extend_y(self.eye_height + 0.88 * self.role.size());
        c.focus = c.radius;
        let low = c.elevation;
        while c.elevation < 1.33 && v.map.occluded(c) {
            c.elevation += 0.052;
        }
        c.elevation = c.elevation.max(low);
        // When a tree fills the whole overhead cone, shorten the boom.
        if c.elevation >= 1.33 && v.map.occluded(c) {
            c.elevation = low;
            while c.radius > 1.7 && v.map.occluded(c) {
                c.radius -= 0.15;
            }
        }
        self.elevation += (c.elevation - self.elevation) * (1. - (-dt * 15.).exp());
        c.elevation = self.elevation;
        c
    }
    pub fn advance(&mut self, v: &Village, delta: f32, t: f32, dir: Vec2, brisk: bool) {
        let dt = delta.min(0.1);
        let count = (dt * 90.).ceil().max(1.) as usize;
        for j in 0..count {
            self.step(
                v,
                dt / count as f32,
                t - dt * (count - j - 1) as f32 / count as f32,
                dir,
                brisk,
            )
        }
    }
    fn step(&mut self, v: &Village, dt: f32, t: f32, dir: Vec2, brisk: bool) {
        let input = dir.normalize_or_zero();
        let moving = input.length_squared() > 0.1;
        if moving {
            self.yaw = wrap(self.yaw + wrap(angle(input) - self.yaw).clamp(-11. * dt, 11. * dt));
        }
        let (s, c) = self.yaw.sin_cos();
        let forward = vec2(s, c);
        let max_speed = if brisk { 2.48 } else { 1.54 };
        let desired = if moving {
            max_speed * forward.dot(input).max(0.)
        } else {
            0.
        };
        self.speed += (desired - self.speed).clamp(-12. * dt, 9. * dt);
        let motion = if moving { input } else { forward } * self.speed * dt;
        let was = self.p;
        let mut others = [Vec2::splat(100.); 3];
        for (i, path) in v.routes.iter().enumerate() {
            if self.role as usize == i {
                continue;
            }
            let here = path.sample(self.clocks[i]).p;
            let next = path.sample(self.clocks[i] + dt).p;
            if next.distance(self.p) > 0.67 || next.distance(self.p) >= here.distance(self.p) {
                self.clocks[i] += dt;
                self.waiting[i] = (self.waiting[i] - dt * 5.).max(0.);
                others[i] = next;
                // Age ripples in world time even if the villager stops to yield.
                let mut latest = [Vec4::ZERO];
                path.impacts(self.clocks[i], &mut latest);
                let mut hit = latest[0];
                let age = hit.w.abs() - 1.;
                if (0. ..dt).contains(&age) {
                    hit.w = hit.w.signum();
                    self.contacts[i].rotate_right(1);
                    self.contacts[i][0] = (t - age, hit);
                }
            } else {
                self.waiting[i] = (self.waiting[i] + dt * 5.).min(1.);
                others[i] = here;
            }
        }
        let pass = |p: Vec2| {
            v.map.open(p)
                && others
                    .iter()
                    .all(|q| p.distance(*q) > 0.52 || p.distance(*q) > was.distance(*q))
        };
        if pass(was + motion) {
            self.p += motion;
        } else {
            // Slide along walls, including diagonal fences and the bridge rails.
            for k in [1., -1., 2., -2., 3., -3.] {
                let d = Vec2::from_angle(k * PI / 8.).rotate(motion);
                let p = was + d * (k * PI / 8.).cos();
                if pass(p) {
                    self.p = p;
                    break;
                }
            }
        }
        let dist = self.p.distance(was);
        if dist < 0.00001 && moving {
            self.speed = 0.;
        }
        // Gait follows actual travel, including a gradual settle at a wall.
        let before = self.support_side();
        let actual = if dt > 0. { dist / dt } else { self.pace };
        self.pace += (actual - self.pace).clamp(-7.2 * dt, 8. * dt);
        let stride = self.stride();
        self.phase = if self.pace < 0.005 {
            0.
        } else {
            (self.phase + dist / stride).rem_euclid(2.)
        };
        self.ground = v.ground.support(self.p).0;
        let side = self.support_side();
        // Compare support legs so wrapping from phase 2 to 0 in mid-swing
        // cannot count as another plant.
        if before != side {
            self.planted[side] = self.landing[side];
            if self.pace > 0.21 {
                let hit = v.ground.impact(self.state(v).feet[side], self.role.size());
                let contacts = &mut self.contacts[self.role as usize];
                contacts.rotate_right(1);
                contacts[0] = (t, hit);
            }
        }
        for i in 0..2 {
            let u = self.foot_phase(i);
            if self.pace < 0.01 {
                self.planted[i] = self.plant(v, i, 0.);
                self.landing[i] = self.planted[i];
                self.clearance[i] = 0.;
            } else if u > self.half_stance() {
                // Predict the next mid-stance point from distance, including
                // the half step from heel strike to passing the planted leg.
                let target = self.plant(v, i, (2. - u) * stride);
                if u < 0.65 {
                    self.landing[i] = target;
                    self.clearance[i] =
                        self.planted[i].clearance(target, &v.ground, self.role.size());
                } else {
                    self.landing[i] = self.landing[i].blend(target, 1. - (-32. * dt).exp());
                }
            }
        }
    }
    fn stride(&self) -> f32 {
        self.role.size() * (0.488 + 0.064 * self.pace)
    }
    // During a run the shoe spends less time in contact. The remainder
    // lengthens the swing and allows a short flight between supports.
    fn half_stance(&self) -> f32 {
        0.5 - 0.14 * smooth(1.53, 2.48, self.pace)
    }
    fn support_side(&self) -> usize {
        (self.phase + self.half_stance()).floor() as usize % 2
    }
    fn foot_phase(&self, i: usize) -> f32 {
        let h = self.half_stance();
        (self.phase - i as f32 + h).rem_euclid(2.) - h
    }
    fn plant(&self, v: &Village, i: usize, d: f32) -> Foot {
        let side = 1. - 2. * i as f32;
        let (s, c) = self.yaw.sin_cos();
        let scale = self.role.size();
        v.ground.plant(
            self.p + vec2(c, -s) * (0.104 * side * scale) + vec2(s, c) * d,
            self.yaw + 0.065 * side,
            scale,
        )
    }
    fn state(&self, v: &Village) -> State {
        let scale = self.role.size();
        let moving = smooth(0., 1.32, self.pace);
        let h = self.half_stance();
        let step_seconds = (self.stride() / self.pace.max(0.1)).min(0.65);
        let mut height = 0.;
        let mut normal = Vec3::ZERO;
        let mut limit = f32::INFINITY;
        let mut stride_limit = f32::INFINITY;
        let feet = [0, 1].map(|i| {
            let u = self.foot_phase(i);
            let from = self.planted[i];
            let mut foot = from;
            if u > h {
                let t = (u - h) / (2. - 2. * h);
                foot = from.stride(self.landing[i], t, scale, self.clearance[i]);
                let blend = smooth(0., 1., t);
                height += 0.5 * from.at.y.lerp(self.landing[i].at.y, blend);
                normal += (from.rot * Vec3::Y).lerp(self.landing[i].rot * Vec3::Y, blend);
                foot.roll(0.5 + t, 1., scale);
            } else {
                height += 0.5 * from.at.y;
                normal += from.rot * Vec3::Y;
                foot.roll(u * 0.5 / h, 1., scale);
            }
            // Preview the next support height, especially when going downhill.
            // Ease the height limit through heel strike before releasing it.
            let heel = if u <= h { from } else { self.landing[i] };
            let since = if u <= h { u + h } else { u + h - 2. };
            let reserve = scale
                * (0.695
                    + 0.075 * (0.5 - h)
                    + 0.24 * (since - 0.06).powi(2)
                    + 0.12 * (1. - moving));
            limit = pose::soft_min(limit, heel.at.y + reserve, 0.135 * scale);
            stride_limit = pose::soft_min(stride_limit, reserve, 0.135 * scale);
            if moving < 1. {
                foot = self.plant(v, i, 0.).blend(foot, moving);
                let depth = (-v.ground.gap(foot, scale) - 0.002).max(0.);
                foot.at.y += depth * 4. * moving * (1. - moving);
            }
            foot
        });
        // A crowned path can put the two tracks at different heights. Carry
        // the same step rhythm over their mean and retain the lower heel's
        // advance warning for a real descent. The IK still uses both boots.
        let margin = 0.035 * scale;
        let limit = pose::soft_min(height + stride_limit, limit + margin, margin);
        State {
            p: self.p,
            ground: self.ground.lerp(height - 0.09 * scale, moving),
            yaw: self.yaw,
            ahead: 0.,
            hip_limit: limit,
            ground_normal: normal.normalize(),
            step: self.phase * PI,
            half_stance: h,
            step_seconds,
            pace: (self.pace / 1.52).min(1.14),
            moving,
            task: 0.,
            feet,
        }
    }
    pub fn animate(&self, v: &Village, t: f32, palette: &mut Vec<Mat4>) {
        let states = ROLES.map(|r| {
            if r == self.role {
                self.state(v)
            } else {
                let i = r as usize;
                let mut state = v.routes[i].sample(self.clocks[i]);
                let blend = smooth(0., 1., self.waiting[i]);
                if blend > 0. {
                    let (s, c) = state.yaw.sin_cos();
                    for (foot, side) in state.feet.iter_mut().zip([1., -1.]) {
                        let at = state.p + vec2(c, -s) * 0.104 * side * r.size();
                        let planted = v.ground.plant(at, state.yaw, r.size());
                        foot.at = foot.at.lerp(planted.at, blend);
                        foot.rot = foot.rot.slerp(planted.rot, blend);
                    }
                    state.pace *= 1. - blend;
                    state.moving *= 1. - blend;
                }
                state
            }
        });
        let neighbours = states.map(|s| s.p);
        for role in ROLES {
            palette.extend_from_slice(&pose::solve(role, &states[role as usize], t, neighbours));
        }
    }
    pub fn impacts(&self, t: f32) -> [Vec4; crate::street::IMPACTS] {
        let mut hits = [Vec4::ZERO; crate::street::IMPACTS];
        for (out, contacts) in hits.chunks_mut(4).zip(&self.contacts) {
            for (slot, &(stamp, mut hit)) in out.iter_mut().zip(contacts) {
                if (0. ..1.4).contains(&(t - stamp)) {
                    hit.w *= 1. + t - stamp;
                    *slot = hit;
                }
            }
        }
        hits
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    #[test]
    fn playable_ground_connects_the_bridge_square_and_all_puddles() {
        let v = Village::new(&crate::world().0);
        let [a, b] = terrain::SPAN;
        let forward = (a - b).normalize();
        for role in ROLES {
            let mut hero = Avatar::spawn(&v, role);
            let start = hero.p;
            let camera = hero.camera();
            let mut dust = false;
            for i in 1..=180 {
                let t = i as f32 / 60.;
                hero.advance(&v, 1. / 60., t, forward, false);
                assert!(v.map.open(hero.p));
                assert!(hero.follow(&v, camera, 1. / 60.).eye().is_finite());
                dust |= hero.impacts(t).as_chunks::<4>().0[role as usize]
                    .iter()
                    .any(|h| h.w < 0.);
            }
            assert!(hero.p.distance(start) > 4. && hero.p.y < a.y);
            assert!(dust, "{role:?} missed the dirt road");
            assert!(hero.clocks.iter().filter(|&&t| t > 2.9).count() == 2);
            let mut palette = Vec::new();
            hero.animate(&v, 3., &mut palette);
            assert_eq!(palette.len(), JOINTS);
            assert!(palette.iter().all(|m| m.is_finite()));
        }
        let mut seen = vec![false; v.map.0.len()];
        let mut queue = VecDeque::from([grid(a.lerp(b, 0.5))]);
        while let Some(cell) = queue.pop_front() {
            if cell.min_element() < 0 || cell.max_element() >= CELLS {
                continue;
            }
            let i = index(cell.x, cell.y);
            if seen[i] || !v.map.open(ORIGIN + (cell.as_vec2() + 0.5) * CELL) {
                continue;
            }
            seen[i] = true;
            for off in [IVec2::X, IVec2::Y, IVec2::NEG_X, IVec2::NEG_Y] {
                queue.push_back(cell + off);
            }
        }
        let reachable = |p: Vec2| seen[index(grid(p).x, grid(p).y)];
        for p in [
            a,
            b,
            vec2(-1.7, -8.85),
            vec2(1.7, -8.85),
            vec2(0., -10.56),
            vec2(0., -7.14),
        ] {
            assert!(reachable(p), "inaccessible {p:?}");
        }
        for p in [
            terrain::WELL,
            vec2(4., -4.8),
            vec2(0.5, -17.35),
            vec2(-5.2, -7.61),
            vec2(2., terrain::river(2.)),
        ] {
            assert!(!reachable(p), "walked through a solid or river at {p:?}");
        }
        for pool in crate::street::pools() {
            assert!(
                reachable(pool.center),
                "inaccessible puddle {:?}",
                pool.center
            );
        }
        let mut walker = Avatar::at(
            &v,
            Role::Carrier,
            crate::street::pools()[2].center + Vec2::Y * 0.58,
            PI,
        );
        assert!(v.map.open(walker.p), "diagonal fence blocks the puddle");
        let mut wet = false;
        for i in 1..=50 {
            let t = i as f32 / 60.;
            walker.advance(&v, 1. / 60., t, Vec2::NEG_Y, true);
            wet |= walker.impacts(t)[4..8].iter().any(|q| q.w > 0.);
        }
        assert!(wet, "no ripple from the water carrier");
    }

    // The test lane runs along +X. Vary grade and cross slope independently
    // without the cobbles and camber of the actual village.
    fn test_lane(grade: f32, cross_slope: f32) -> Village {
        let mut ground = Mesh::default();
        let p = |x, z| vec3(x, grade * x + cross_slope * (z + 5.6), z);
        ground.quad(
            p(-4., -7.),
            p(-4., -4.),
            p(5., -4.),
            p(5., -7.),
            Vec3::ONE,
            Mat::Path,
        );
        Village::new(&ground)
    }

    #[test]
    fn weight_follows_each_heel_strike_on_level_ground() {
        use Bone::*;
        let v = test_lane(0., 0.);
        for role in ROLES {
            for run in [false, true] {
                let mut hero = Avatar::at(&v, role, vec2(-2.32, -5.6), PI * 0.5);
                let mut heights = [0.; 105];
                let mut strikes = Vec::new();
                let mut sway = 0f32;
                let mut roll = 0f32;
                for (i, height) in heights.iter_mut().enumerate() {
                    let t = i as f32 / 60.;
                    let previous = hero.support_side();
                    hero.advance(&v, 1. / 60., t, Vec2::X, run);
                    let st = hero.state(&v);
                    let pose = pose::solve(role, &st, t, [st.p; 3]);
                    let pelvis = pose[Pelvis as usize];
                    let center = pelvis.transform_point3(Vec3::Y * 0.846);
                    *height = center.y / role.size();
                    if i >= 30 && previous != hero.support_side() {
                        strikes.push(i);
                    }
                    sway = sway.max(center.xz().distance(st.p) / role.size());
                    let tilt = pelvis.transform_vector3(Vec3::X).normalize().y.asin();
                    roll = roll.max(tilt.abs().to_degrees());
                }
                assert!((0.030..0.040).contains(&sway));
                assert!((3.0..4.0).contains(&roll));
                strikes.retain(|i| i + 6 < heights.len());
                assert!(strikes.len() >= 2);
                for i in strikes {
                    let low = (i - 3..=i + 6)
                        .min_by(|&a, &b| heights[a].total_cmp(&heights[b]))
                        .unwrap();
                    let drop = heights[i] - heights[low];
                    assert!(
                        (i + 2..=i + 4).contains(&low),
                        "{role:?} run={run} hit={i} low={low}"
                    );
                    assert!(
                        (0.006..0.022).contains(&drop),
                        "{role:?} run={run} drop={drop}"
                    );
                }
            }
        }
    }

    #[test]
    fn opposite_cross_slopes_keep_the_two_steps_even() {
        // The path is level along X. Swapping which boot is uphill must not
        // alternate the height of the body or remove the landing on one side.
        for slope in [-0.13, 0.13] {
            let v = test_lane(0., slope);
            for role in ROLES {
                for run in [false, true] {
                    let mut hero = Avatar::at(&v, role, vec2(-2.32, -5.6), PI * 0.5);
                    let mut strikes = Vec::new();
                    let mut y = [0.; 125];
                    for (i, h) in y.iter_mut().enumerate() {
                        let prev = hero.support_side();
                        let t = i as f32 / 60.;
                        hero.advance(&v, 1. / 60., t, Vec2::X, run);
                        let st = hero.state(&v);
                        let pose = pose::solve(role, &st, t, [st.p; 3]);
                        let hips = pose[Bone::Pelvis as usize].transform_point3(Vec3::Y * 0.846);
                        *h = hips.y;
                        if i >= 30 && prev != hero.support_side() {
                            strikes.push(i);
                        }
                        let leg = hero.support_side();
                        if i >= 30 && hero.foot_phase(leg).abs() < 0.1 {
                            assert!(v.ground.gap(st.feet[leg], role.size()).abs() < 0.006);
                            // By mid-stance, the neck has moved towards the supporting
                            // boot even if the uphill hip has tilted the waist away.
                            let neck = pose[Bone::Chest as usize].transform_point3(Vec3::Y * 1.42);
                            let side = Quat::from_rotation_y(st.yaw) * Vec3::X;
                            let shift = (neck - hips).dot(side) * if leg == 0 { 1. } else { -1. };
                            assert!(
                                (0.005..0.036).contains(&shift),
                                "{role:?} run={run} support={leg} neck shift {shift}"
                            );
                        }
                    }
                    let low = |i: usize| y[i..=i + 6].iter().copied().fold(f32::INFINITY, f32::min);
                    strikes.retain(|i| i + 6 < y.len());
                    assert!(strikes.len() >= 3);
                    for pair in strikes.windows(2) {
                        let (a, b) = (pair[0], pair[1]);
                        let difference = (low(a) - low(b)).abs();
                        let (first, second) = (y[a] - low(a), y[b] - low(b));
                        assert!(
                            difference < 0.006,
                            "{role:?} run={run} slope={slope} low points differ by {difference} m"
                        );
                        assert!(
                            first.min(second) > 0.004 && (first - second).abs() < 0.006,
                            "{role:?} run={run} slope={slope} drops {first}, {second}"
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn torso_leans_into_the_grade_without_tipping_the_head() {
        use Bone::*;
        let posture = |grade: f32| {
            let v = test_lane(grade, 0.);
            let mut hero = Avatar::at(&v, Role::Carrier, vec2(-2.32, -5.6), PI * 0.5);
            for i in 1..=60 {
                hero.advance(&v, 1. / 60., i as f32 / 60., Vec2::X, false);
            }
            let st = hero.state(&v);
            let pose = pose::solve(hero.role, &st, 1., [st.p; 3]);
            [Chest, Head].map(|b| pose[b as usize].transform_vector3(Vec3::Y).normalize().x)
        };
        let [up, head_up] = posture(0.12);
        let [down, head_down] = posture(-0.12);
        assert!(up - down > 0.02, "uphill {up}, downhill {down}");
        assert!((head_up - head_down).abs() < 0.01);
    }

    #[test]
    fn knee_motion_and_planted_boot_on_the_lane_and_bridge() {
        use Bone::*;
        let mut land = Mesh::default();
        terrain::build(&mut land);
        crate::landmarks::build(&mut land);
        let v = Village::new(&land);
        let mut peak = [0f32; 2];
        let mut snap = [0f32; 2];
        for role in ROLES {
            for (bridge, run, frames) in [
                (false, false, 140),
                (false, true, 92),
                (true, false, 222),
                (true, true, 144),
            ] {
                let mut hero = if bridge {
                    Avatar::spawn(&v, role)
                } else {
                    Avatar::at(&v, role, vec2(-2.32, -5.6), PI * 0.5)
                };
                let dir = vec2(hero.yaw.sin(), hero.yaw.cos());
                let mut last = [0.; 2];
                let mut previous_delta = [0.; 2];
                let mut pinned = [None::<Vec3>; 2];
                let mut locked = 0;
                let mut strikes = 0;
                let mut prior = None;
                for i in 1..frames {
                    let t = i as f32 / 60.;
                    let previous_hit = hero.contacts[role as usize][0].0;
                    hero.advance(&v, 1. / 60., t, dir, run);
                    let st = hero.state(&v);
                    let pose = pose::solve(role, &st, t, [st.p; 3]);
                    if hero.contacts[role as usize][0].0 != previous_hit {
                        let leg = hero.support_side();
                        assert_ne!(prior, Some(leg), "duplicate heel strike");
                        prior = Some(leg);
                        strikes += 1;
                    }
                    for (j, (side, shin)) in [(1., ShinL), (-1., ShinR)].into_iter().enumerate() {
                        let hip =
                            pose[Pelvis as usize].transform_point3(vec3(0.103 * side, 0.846, 0.));
                        let knee =
                            pose[shin as usize].transform_point3(vec3(0.103 * side, 0.451, 0.));
                        let foot = st.feet[j];
                        let angle = (knee - hip).angle_between(foot.at - knee).to_degrees();
                        let delta = angle - last[j];
                        if i >= 20 {
                            // A fixed 60 Hz sample catches the single-frame straightening
                            // that joint-length and sole-gap checks alone cannot detect.
                            let k = usize::from(run);
                            peak[k] = peak[k].max(delta.abs());
                            snap[k] = snap[k].max((delta - previous_delta[j]).abs());
                            assert!(angle > 12.);
                            let flat = hero.foot_phase(j).abs() < 0.25 * hero.half_stance();
                            if flat {
                                if let Some(at) = pinned[j] {
                                    assert!(foot.at.distance(at) < 0.0001);
                                    locked += 1;
                                }
                                assert!(v.ground.gap(foot, role.size()).abs() < 0.01);
                            }
                            pinned[j] = flat.then_some(foot.at);
                        }
                        last[j] = angle;
                        previous_delta[j] = delta;
                    }
                }
                assert!(strikes >= 4 && locked >= 6);
            }
        }
        println!("Peak knee rotation {peak:?} deg/frame, peak change {snap:?} deg/frame²");
        assert!(peak[0] < 14. && peak[1] < 16.);
        assert!(snap[0] < 7. && snap[1] < 9.);
    }
}
