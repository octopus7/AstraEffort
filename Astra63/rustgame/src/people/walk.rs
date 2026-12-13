//! Each errand is a sequence of loaded footfalls. A walk is addressable at any
//! time, including backward scrubs, without having to run previous frames.
use super::{
    footing::{Foot, Surface},
    *,
};

#[derive(Clone, Copy)]
struct Mark {
    p: Vec2,
    yaw: f32,
    task: f32,
}
#[derive(Clone, Copy)]
struct Contact {
    mark: Mark,
    foot: Foot,
    impact: Vec4,
    ground: f32,
}
pub(super) struct Route {
    contacts: Vec<Contact>,
    start: f32,
    seconds: f32,
    scale: f32,
    heights: Vec<f32>,
    lift: Vec<Vec2>,
}
#[derive(Clone, Copy)]
pub(super) struct State {
    pub p: Vec2,
    pub ground: f32,
    pub yaw: f32,
    pub ahead: f32,
    pub hip_limit: f32,
    // Smoothed sole normals at the planned contacts, before heel and toe roll.
    pub ground_normal: Vec3,
    pub step: f32,
    // Half the stance interval in steps, plus real time between footfalls.
    pub half_stance: f32,
    pub step_seconds: f32,
    pub pace: f32,
    pub moving: f32,
    pub task: f32,
    pub feet: [Foot; 2],
}
pub(super) fn angle(v: Vec2) -> f32 {
    v.x.atan2(v.y)
}
pub(super) fn wrap(a: f32) -> f32 {
    (a + PI).rem_euclid(TAU) - PI
}

struct Trip {
    marks: Vec<Mark>,
    scale: f32,
}
impl Trip {
    fn new(home: Vec2, face: Vec2, role: Role) -> Self {
        Self {
            marks: vec![Mark {
                p: home,
                yaw: angle(face - home),
                task: 0.,
            }],
            scale: role.size(),
        }
    }
    fn last(&self) -> Mark {
        *self.marks.last().unwrap()
    }
    fn turn(&mut self, yaw: f32) {
        let a = self.last();
        let delta = wrap(yaw - a.yaw);
        let count = (delta.abs() / 0.62).ceil() as usize;
        for i in 1..=count {
            let u = i as f32 / count as f32;
            self.marks.push(Mark {
                yaw: a.yaw + delta * (u * 0.55 + smooth(0., 1., u) * 0.45),
                ..a
            });
        }
    }
    fn errand(&mut self, points: &[(f32, f32)], stride: f32, look: Vec2, beats: usize, task: f32) {
        let mut line = vec![self.last().p];
        line.extend(points.iter().copied().map(Vec2::from));
        // Round each corner locally. Long stretches of lane stay straight.
        for _ in 0..3 {
            let mut rounded = vec![line[0]];
            for segment in line.windows(2) {
                let d = (segment[1] - segment[0]) * 0.25;
                let corner = d.clamp_length_max(0.50);
                rounded.extend([segment[0] + corner, segment[1] - corner]);
            }
            rounded.push(*line.last().unwrap());
            line = rounded;
        }
        let mut arc = vec![0.];
        for q in line.windows(2) {
            arc.push(arc.last().unwrap() + q[0].distance(q[1]));
        }
        let length = *arc.last().unwrap();
        let at = |d: f32| {
            let d = d.clamp(0., length);
            let i = arc.partition_point(|s| *s < d).clamp(1, arc.len() - 1);
            line[i - 1].lerp(line[i], (d - arc[i - 1]) / (arc[i] - arc[i - 1]))
        };
        let facing = |d: f32| angle(at(d + 0.29) - at(d - 0.29));
        self.turn(facing(0.));
        let count = (length / (self.scale * stride)).round().max(2.) as usize;
        // Half-steps allow acceleration from, and deceleration into, a rest.
        for i in 1..=count + 1 {
            let d = length * ((i as f32 - 0.5) / count as f32).min(1.);
            self.marks.push(Mark {
                p: at(d),
                yaw: facing(d),
                task: 0.,
            });
        }
        let end = self.last().p;
        self.turn(angle(look - end));
        let mark = self.last();
        for i in 1..=beats {
            let reach = smooth(0., 2., i as f32) * smooth(0., 2., (beats - i) as f32);
            self.marks.push(Mark {
                task: task * reach,
                ..mark
            });
        }
    }
}

impl Route {
    pub fn plan(role: Role, field: &Surface) -> Self {
        let well = terrain::WELL;
        // The west and north approaches belong to the herbalist. The pail
        // comes in from the south and vegetables take the eastern fork. Keeping
        // the load clear at the well makes independent schedules possible.
        let (mut plan, seconds, reference, phase) = match role {
            Role::Herbalist => {
                let home = vec2(-1.07, -10.22);
                let mut r = Trip::new(home, well, role);
                r.errand(
                    &[
                        (-1.71, -9.83),
                        (-2.30, -9.04),
                        (-2.02, -8.14),
                        (-1.49, -7.21),
                        (-1.65, -6.10),
                        (-2.45, -6.02),
                        (-3.96, -6.39),
                    ],
                    0.51,
                    vec2(-5.10, -7.59),
                    5,
                    0.32,
                );
                r.errand(
                    &[
                        (-1.67, -6.05),
                        (-1.48, -7.43),
                        (-1.58, -8.97),
                        (-2.51, -9.63),
                        (-4.31, -10.04),
                        (-7.80, -11.52),
                    ],
                    0.525,
                    vec2(-8.91, -11.0),
                    7,
                    0.91,
                );
                r.errand(
                    &[
                        (-4.45, -10.28),
                        (-2.48, -9.57),
                        (-1.48, -9.98),
                        (-0.63, -10.56),
                        (0.73, -11.29),
                        (1.32, -12.89),
                        (0.77, -14.83),
                    ],
                    0.546,
                    vec2(-0.39, -15.43),
                    7,
                    0.72,
                );
                r.errand(
                    &[(1.19, -12.85), (0.58, -11.27), (-0.59, -10.65), home.into()],
                    0.489,
                    well,
                    6,
                    0.5,
                );
                (r, 0.483, vec2(-2.03, -9.45), -0.10)
            }
            Role::Carrier => {
                let home = vec2(1.245, -8.48);
                let mut r = Trip::new(home, well, role);
                r.errand(
                    &[
                        (0.92, -7.65),
                        (-0.24, -6.36),
                        (0.06, -4.69),
                        (0.63, -2.87),
                        (1.32, -3.00),
                        (2.02, -2.96),
                    ],
                    0.48,
                    vec2(3.33, -4.92),
                    6,
                    0.41,
                );
                let [a, b] = terrain::SPAN;
                r.errand(
                    &[
                        (0.58, -2.77),
                        (-1.22, -3.29),
                        (-2.95, -4.61),
                        a.into(),
                        b.into(),
                        (-4.99, 1.75),
                        (-5.08, 2.25),
                    ],
                    0.516,
                    vec2(-6.94, 1.42),
                    5,
                    0.19,
                );
                r.errand(
                    &[
                        (-5.04, 1.72),
                        b.into(),
                        a.into(),
                        (-2.80, -4.56),
                        (-1.35, -3.41),
                        (0.32, -2.84),
                        (0.58, -3.48),
                        (-0.25, -6.26),
                        (0.78, -7.41),
                        home.into(),
                    ],
                    0.53,
                    well,
                    9,
                    1.,
                );
                (r, 0.515, vec2(0.62, -7.39), -0.33)
            }
            Role::Farmer => {
                let home = vec2(2.37, -9.84);
                let mut r = Trip::new(home, vec2(0.2, -9.25), role);
                r.errand(
                    &[
                        (4.58, -10.57),
                        (5.51, -10.31),
                        (6.19, -10.52),
                        (7.46, -11.52),
                    ],
                    0.467,
                    vec2(9.0, -13.21),
                    6,
                    0.55,
                );
                r.errand(
                    &[(5.34, -10.53), (5.74, -9.18), (6.21, -7.92), (8.54, -7.83)],
                    0.48,
                    vec2(8.75, -9.15),
                    8,
                    1.,
                );
                r.errand(
                    &[(6.20, -7.95), (5.28, -10.38), (4.27, -10.34), home.into()],
                    0.488,
                    vec2(0.2, -9.25),
                    6,
                    0.30,
                );
                (r, 0.551, vec2(5.04, -10.38), -0.23)
            }
        };
        if plan.marks.len() % 2 == 1 {
            plan.marks.pop();
        }
        let start = plan
            .marks
            .iter()
            .take(17)
            .enumerate()
            .min_by(|(_, a), (_, b)| {
                a.p.distance_squared(reference)
                    .total_cmp(&b.p.distance_squared(reference))
            })
            .unwrap()
            .0 as f32
            + phase
            - 3. / seconds;
        let scale = plan.scale;
        let contacts = plan
            .marks
            .into_iter()
            .enumerate()
            .map(|(i, mark)| {
                let side = if i % 2 == 0 { 1. } else { -1. };
                let (s, c) = mark.yaw.sin_cos();
                let p = mark.p + vec2(c, -s) * (0.092 * side * scale);
                let foot = field.plant(p, mark.yaw + 0.071 * side, scale);
                Contact {
                    mark,
                    foot,
                    ground: foot.at.y - 0.09 * scale,
                    impact: field.impact(foot, scale),
                }
            })
            .collect();
        let mut path = Self {
            contacts,
            start,
            seconds,
            scale,
            heights: Vec::new(),
            lift: Vec::new(),
        };
        path.lift = path.anticipate_obstacles(field);
        path.heights = path.prepare_heights();
        path
    }
    const SAMPLES: usize = 30;
    const HALF_STANCE: f32 = 0.57;
    // Sweep the shoe across the actual triangulated surface during its swing.
    // Approach a raised stone over several samples instead of popping on impact.
    fn anticipate_obstacles(&self, field: &Surface) -> Vec<Vec2> {
        let n = self.contacts.len() * Self::SAMPLES;
        let dt = self.seconds / Self::SAMPLES as f32;
        let mut extra: Vec<Vec2> = (0..n)
            .map(|k| {
                let feet = self.sample(k as f32 * dt).feet;
                Vec2::from(feet.map(|f| (-field.gap(f, self.scale) - 0.003).max(0.)))
            })
            .collect();
        for i in 0..2 * n {
            let j = i % n;
            extra[j] = extra[j].max(extra[(j + n - 1) % n] - dt * 0.42);
        }
        for i in (0..2 * n).rev() {
            let j = i % n;
            extra[j] = extra[j].max(extra[(j + 1) % n] - dt * 0.42);
        }
        extra
    }
    // Preview adjacent steps so the centre of mass begins transferring before
    // the downhill leg reaches full extension. Limit vertical speed in both
    // directions and round transitions across the loop boundary.
    fn prepare_heights(&self) -> Vec<f32> {
        let n = self.contacts.len() * Self::SAMPLES;
        let dt = self.seconds / Self::SAMPLES as f32;
        let mut cap: Vec<f32> = (0..n)
            .map(|k| {
                let state = self.sample(k as f32 * dt);
                pose::pelvis(&state, self.scale, 0.).1.y
            })
            .collect();
        for i in 0..2 * n {
            let j = i % n;
            cap[j] = cap[j].min(cap[(j + n - 1) % n] + dt * 0.84);
        }
        for i in (0..2 * n).rev() {
            let j = i % n;
            cap[j] = cap[j].min(cap[(j + 1) % n] + dt * 0.84);
        }
        // Spread the lowering over the approach to contact. Clipping an
        // average back to every local minimum would keep the sharpest dips.
        for _ in 0..2 {
            let smooth: Vec<_> = (0..n)
                .map(|j| {
                    let avg = (0..11)
                        .map(|a| cap[(j + n + a - 5) % n] * (6. - (a as f32 - 5.).abs()))
                        .sum::<f32>()
                        / 36.;
                    let d = avg - cap[j];
                    cap[j] + 0.5 * (d - (d * d + 0.000064).sqrt())
                })
                .collect();
            cap = smooth;
        }
        cap
    }
    // Heel contact is exactly 0.57 beats before mid stance. Encode age with
    // a sign for dry soil (-), shallow water (+), or no emission (0).
    pub fn impacts(&self, t: f32, out: &mut [Vec4]) {
        let beat = t / self.seconds + self.start + Self::HALF_STANCE;
        let get = |i: i32| self.contacts[i.rem_euclid(self.contacts.len() as i32) as usize];
        for (j, slot) in out.iter_mut().enumerate() {
            let age = (beat - beat.floor() + j as f32) * self.seconds;
            let i = beat.floor() as i32 - j as i32;
            let c = get(i);
            if c.mark.p.distance(get(i - 2).mark.p) < 0.19 || age > 1.40 {
                continue;
            }
            *slot = c.impact;
            slot.w *= 1. + age;
        }
    }
    #[cfg(test)]
    pub fn period(&self) -> f32 {
        self.seconds * self.contacts.len() as f32
    }
    pub fn sample(&self, t: f32) -> State {
        let n = self.contacts.len() as i32;
        let u = (t / self.seconds + self.start).rem_euclid(n as f32);
        let i = u.floor() as i32;
        let r = u.fract();
        let event = |j: i32| self.contacts[(i + j).rem_euclid(n) as usize];
        let [a, b, c, d] = [-1, 0, 1, 2].map(event);
        let (p0, p1, p2, p3) = (a.mark.p, b.mark.p, c.mark.p, d.mark.p);
        let curve = |r: f32| {
            let h = r * r * (3. - 2. * r);
            p1.lerp(p2, h) + 0.5 * r * (1. - r) * ((1. - r) * (p2 - p0) - r * (p3 - p1))
        };
        let p = curve(r);
        let dist = |p: Vec2, q: Vec2| p.distance(q) / (0.53 * self.scale);
        let pace = 0.5 * (dist(p0, p1).lerp(dist(p1, p2), r) + dist(p1, p2).lerp(dist(p2, p3), r));
        let yaw_at = |j: i32| {
            let y = event(j).mark.yaw;
            y + wrap(event(j + 1).mark.yaw - y) * (r * 0.72 + smooth(0., 1., r) * 0.28)
        };
        let yaw = yaw_at(0);
        let ahead = wrap(yaw_at(1) - yaw);
        let movement = pace.max((wrap(yaw - yaw_at(-1)).abs() + ahead.abs()) * 0.4);
        let mut feet = [b.foot, c.foot];
        // A short double-support interval spans the transfer of body weight.
        let h = Self::HALF_STANCE;
        let swing = 2. * (1. - h);
        if r > h {
            feet[0] = b.foot.stride(d.foot, (r - h) / swing, self.scale, 0.);
        }
        if r < 1. - h {
            feet[1] = a
                .foot
                .stride(c.foot, (r + (1. - h)) / swing, self.scale, 0.);
        }
        feet[0].roll(r, pace.min(1.), self.scale);
        feet[1].roll(r - 1., pace.min(1.), self.scale);
        if i % 2 == 1 {
            feet.swap(0, 1);
        }
        let ground = b.ground.lerp(c.ground, r) * 0.65
            + 0.175 * (a.ground.lerp(b.ground, r) + c.ground.lerp(d.ground, r));
        let [na, nb, nc, nd] = [a, b, c, d].map(|q| q.foot.rot * Vec3::Y);
        let ground_normal = (nb + nc + (na + nb).lerp(nc + nd, smooth(0., 1., r))).normalize();
        if !self.lift.is_empty() {
            let len = self.lift.len();
            let v = (t / self.seconds * Self::SAMPLES as f32).rem_euclid(len as f32);
            let i = v as usize % len;
            let offset = self.lift[i].lerp(self.lift[(i + 1) % len], v.fract());
            feet[0].at.y += offset.x;
            feet[1].at.y += offset.y;
        }
        let hip_limit = if self.heights.is_empty() {
            f32::INFINITY
        } else {
            let len = self.heights.len();
            let v = (t / self.seconds * Self::SAMPLES as f32).rem_euclid(len as f32);
            let i = v as usize % len;
            self.heights[i].lerp(self.heights[(i + 1) % len], v.fract())
        };
        State {
            p,
            ground,
            yaw,
            ahead,
            step: u * PI,
            half_stance: h,
            step_seconds: self.seconds,
            pace,
            moving: movement,
            task: b.mark.task.lerp(c.mark.task, smooth(0., 1., r)),
            feet,
            hip_limit,
            ground_normal,
        }
    }
}
