//! Step-through bicycle with a moving roller chain. The straight runs share
//! external tangents with both sprockets. The velocity is the same on both.
use super::*;

const HUBS: [Vec3; 2] = [vec3(-0.565, 0.34, 0.), vec3(0.551, 0.34, 0.)];
const BB: Vec3 = vec3(-0.151, 0.303, 0.);
const SADDLE: Vec3 = vec3(-0.307, 0.919, 0.);
const ARM: Vec3 = vec3(0.124, -0.112, 0.);
const R: f32 = 0.092;
const R_REAR: f32 = 0.0368;
const LINKS: usize = 82;
const TIRE: Finish = Finish(0x352c2c, Mat::Leather);

struct Chain {
    e: Vec3,
    up: Vec3,
    alpha: f32,
    span: f32,
    length: f32,
}
impl Chain {
    fn new() -> Self {
        let axis = BB - HUBS[0];
        let dist = axis.length();
        let e = axis / dist;
        let alpha = ((R_REAR - R) / dist).acos();
        let span = dist * alpha.sin();
        Self {
            e,
            up: Z.cross(e),
            alpha,
            span,
            length: 2. * (span + alpha * R + (PI - alpha) * R_REAR),
        }
    }
    fn sample(&self, run: f32) -> Vec3 {
        let radial = |a: f32| self.e * a.cos() + self.up * a.sin();
        let large = 2. * self.alpha * R;
        let top = run.rem_euclid(self.length);
        let bend = top - self.span;
        let bottom = bend - large;
        let last = bottom - self.span;
        let a = HUBS[0] + Z * 0.073;
        let b = BB + Z * 0.073;
        if bend < 0. {
            (a + R_REAR * radial(self.alpha)).lerp(b + R * radial(self.alpha), top / self.span)
        } else if bottom < 0. {
            b + R * radial(self.alpha - bend / R)
        } else if last < 0. {
            (b + R * radial(-self.alpha)).lerp(a + R_REAR * radial(-self.alpha), bottom / self.span)
        } else {
            a + R_REAR * radial(-self.alpha - last / R_REAR)
        }
    }
    fn link(&self, i: usize, s: f32) -> Mat4 {
        let pitch = self.length / LINKS as f32;
        let start = s + pitch * i as f32;
        let p = self.sample(start);
        let q = self.sample(start + pitch);
        let dir = (q - p).normalize();
        Mat4::from_cols(
            dir.extend(0.),
            Z.cross(dir).extend(0.),
            Z.extend(0.),
            p.lerp(q, 0.5).extend(1.),
        )
    }
}

pub(super) fn pose(_: f32, a: f32, out: &mut Vec<Mat4>) {
    let theta = 4.29 * a;
    let advance = R * theta;
    let crank = rz(-theta);
    let wheel = rz(-advance / R_REAR);
    for p in HUBS {
        out.push(Mat4::from_rotation_translation(wheel, p - wheel * p));
    }
    out.push(Mat4::from_rotation_translation(crank, BB - crank * BB));
    for sign in [-1., 1.] {
        out.push(Mat4::from_translation(sign * (crank * ARM - ARM)));
    }
    let chain = Chain::new();
    for i in 0..LINKS {
        out.push(chain.link(i, advance));
    }
}

fn wheels(b: &mut Bench, i: usize, p: Vec3) {
    b.joint(i, |b| {
        b.turn(
            p,
            Z,
            &[
                (0.295, -0.008),
                (0.302, -0.019),
                (0.321, -0.022),
                (0.333, -0.017),
                (0.34, -0.007),
                (0.34, 0.007),
                (0.333, 0.017),
                (0.321, 0.022),
                (0.302, 0.019),
                (0.295, 0.008),
                (0.295, -0.008),
            ],
            TIRE,
            80,
        );
        b.turn(
            p,
            Z,
            &[
                (0.3, -0.013),
                (0.3, 0.013),
                (0.285, 0.012),
                (0.285, -0.012),
                (0.3, -0.013),
            ],
            NI,
            72,
        );
        for s in [-1., 1.] {
            b.ring(p + Z * s * 0.021, Z, 0.312, 0.0041, MILK);
            b.disc(p + Z * s * 0.033, Z, 0.03, 0.013, NI);
            b.ring(p + Z * s * 0.033, Z, 0.026, 0.004, BLACK);
        }
        b.disc(p, Z, 0.021, 0.09, BLACK);
        for j in 0..32 {
            let a = j as f32 * TAU / 32.;
            let dir = if j % 2 == 0 { 1. } else { -1. };
            let shift = if j % 4 < 2 { 0.53 } else { -0.53 };
            let end = p + 0.292 * around(Z, a);
            let start = p + 0.023 * around(Z, a + shift) + Z * dir * 0.034;
            b.rod(start, end, 0.00181, NI.tint(0.83), 5);
            if j % 16 == 7 {
                let q = start.lerp(end, 0.746);
                b.at(
                    q,
                    Quat::from_rotation_arc(Y, (end - start).normalize()),
                    |b| b.block(O, vec3(0.015, 0.072, 0.012), 0.005, PEEL),
                )
            }
        }
        b.rod(p + Y * 0.267, p + Y * 0.29, 0.004, BLACK, 7);
    });
    for s in [-1., 1.] {
        b.disc(p + Z * s * 0.054, Z, 0.018, 0.024, PORT);
        b.pin(p + Z * s * 0.066, Z * s, 0.012, NI);
    }
    let range = if i == 0 { (-0.38, 2.3) } else { (0.74, 3.55) };
    let path: Vec<_> = (0..50)
        .map(|k| {
            let alpha = range.0 + (range.1 - range.0) * k as f32 / 49.;
            p + vec3(if i == 0 { -1. } else { 1. }, 0., 0.) * (0.364 * alpha.cos())
                + Y * 0.364 * alpha.sin()
        })
        .collect();
    b.band(&path, Z, 0.062, 0.009, SEAFOAM);
    for s in [-1., 1.] {
        let hem: Vec<_> = path.iter().map(|q| *q + Z * s * 0.029).collect();
        b.tube(&hem, 0.0047, MINT, 6);
        let attach = if i == 0 { path[3] } else { path[47] };
        b.rod(attach + Z * s * 0.029, p + Z * s * 0.045, 0.0043, NI, 7);
    }
}

fn transmission(b: &mut Bench) {
    b.disc(BB, Z, 0.033, 0.133, SEAFOAM);
    b.joint(2, |b| {
        for j in 0..5 {
            let d = around(Z, TAU * j as f32 / 5.);
            b.rod(BB + Z * 0.073, BB + Z * 0.073 + d * 0.082, 0.009, NI, 9);
        }
        b.ring(BB + Z * 0.073, Z, R - 0.008, 0.009, NI);
        b.disc(BB + Z * 0.073, Z, 0.024, 0.024, NI);
        for s in [-1., 1.] {
            let p = BB + Z * (0.094 * s);
            b.rod(BB, p, 0.014, NI, 10);
            b.rod(p, p + ARM * s, 0.012, NI, 10);
            b.pin(p, Z * s, 0.013, BLACK);
        }
    });
    let gear = HUBS[0] + Z * 0.073;
    b.joint(0, |b| {
        b.disc(gear, Z, R_REAR - 0.003, 0.009, CAST);
        b.ring(gear + Z * 0.005, Z, 0.021, 0.002, NI);
        for k in 0..16 {
            let dir = around(Z, k as f32 * TAU / 16.);
            b.rod(gear + dir * 0.03, gear + dir * 0.037, 0.0031, NI, 6);
        }
        b.disc(gear + Z * 0.006, Z, 0.014, 0.01, NI);
        b.pin(gear + Z * 0.011, Z, 0.007, BLACK);
    });
    for (i, s) in [-1., 1.].into_iter().enumerate() {
        let end = BB + (ARM + 0.095 * Z) * s;
        b.joint(3 + i, |b| {
            b.rod(end, end + Z * (s * 0.103), 0.006, NI, 9);
            for t in [-1., 1.] {
                let q = end + Z * (s * 0.055) + X * (t * 0.027);
                b.block(q, vec3(0.019, 0.025, 0.084), 0.005, TIRE);
                b.block(q + X * t * 0.01, vec3(0.003, 0.013, 0.061), 0.001, PEEL);
                b.block(
                    end + Z * s * (0.053 + t * 0.04),
                    vec3(0.064, 0.017, 0.009),
                    0.004,
                    NI,
                );
            }
        });
    }
    let pitch = Chain::new().length / LINKS as f32;
    for i in 0..LINKS {
        b.joint(5 + i, |b| {
            let c = if i % 2 == 0 { BLACK } else { NI.tint(0.58) };
            b.block(O, vec3(pitch * 1.066, 0.01, 0.011), 0.003, c);
            b.rod(
                vec3(-0.5 * pitch, 0., -0.006),
                vec3(-0.5 * pitch, 0., 0.007),
                0.0026,
                NI,
                5,
            );
        })
    }
}
fn curve(a: Vec3, control: Vec3, b: Vec3) -> Vec<Vec3> {
    (0..=18)
        .map(|i| {
            let t = i as f32 / 18.;
            a.lerp(control, t).lerp(control.lerp(b, t), t)
        })
        .collect()
}
fn frame(b: &mut Bench) {
    let seat = BB.lerp(SADDLE, 0.783);
    let head = vec3(0.379, 0.777, 0.);
    let axis = vec3(-0.304, 0.953, 0.).normalize();
    let collar = head + axis * 0.131;
    b.rod(BB, seat, 0.022, SEAFOAM, 18);
    b.rod(seat, SADDLE, 0.015, NI, 16);
    let rear = HUBS[0];
    let front = HUBS[1];
    let fork = head - axis * 0.043;
    b.rod(fork, collar, 0.028, SEAFOAM, 20);
    for h in [fork, collar] {
        b.disc(h, axis, 0.031, 0.022, NI);
        b.ring(h - axis * 0.025, axis, 0.025, 0.004, BRASS);
    }
    let bottom = curve(BB, vec3(0.081, 0.308, 0.), head);
    let top = curve(
        BB.lerp(seat, 0.378),
        vec3(0.082, 0.427, 0.),
        collar - axis * 0.028,
    );
    b.tube(&bottom, 0.025, SEAFOAM, 14);
    b.tube(&top, 0.017, SEAFOAM, 14);
    for s in [-1., 1.] {
        let accent: Vec<_> = bottom[2..17].iter().map(|q| *q + Z * s * 0.024).collect();
        b.tube(&accent, 0.0029, MILK, 5);
        let r = rear + Z * (0.049 * s);
        let a = front + Z * (0.05 * s);
        b.rod(r, BB + Z * s * 0.039, 0.013, SEAFOAM, 10);
        b.rod(r, seat - Y * 0.02 + Z * s * 0.037, 0.012, SEAFOAM, 10);
        b.rod(seat, seat + Z * s * 0.042 - Y * 0.02, 0.018, SEAFOAM, 10);
        let path = curve(a, vec3(0.487, 0.408, 0.051 * s), fork + Z * s * 0.042);
        b.tube(&path, 0.016, SEAFOAM, 12);
        b.rod(fork, fork + Z * s * 0.043, 0.022, SEAFOAM, 12);
        b.ring(
            fork + Z * s * 0.043 - axis * 0.053,
            axis,
            0.017,
            0.003,
            BRASS,
        );
        b.rod(r, vec3(-0.714, 0.752, 0.079 * s), 0.006, NI, 7);
        b.rod(r, vec3(-0.47, 0.752, 0.079 * s), 0.006, NI, 7);
        b.block(
            vec3(-0.587, 0.754, s * 0.084),
            vec3(0.395, 0.019, 0.016),
            0.007,
            CAST,
        );
        b.rod(
            vec3(-0.39, 0.753, s * 0.08),
            seat - Z * s * 0.002,
            0.005,
            NI,
            8,
        );
    }
    for i in 0..6 {
        b.block(
            vec3(-0.746 + 0.064 * i as f32, 0.758, 0.),
            vec3(0.055, 0.014, 0.173),
            0.005,
            OAK.tint(if i % 2 == 0 { 1.1 } else { 1. }),
        );
    }
    b.disc(vec3(-0.91, 0.452, 0.), -X, 0.024, 0.041, NI);
    b.disc(vec3(-0.934, 0.452, 0.), -X, 0.02, 0.017, VERMILION);
    b.disc(seat, (seat - BB).normalize(), 0.027, 0.019, NI);
    for s in [-1., 1.] {
        let p = SADDLE + vec3(-0.059, -0.018, 0.062 * s);
        b.rod(SADDLE - 0.021 * Y, p, 0.007, NI, 8);
        let spring: Vec<_> = (0..=42)
            .map(|i| {
                let t = i as f32 / 42.;
                p + Y * 0.052 * t + around(Y, TAU * 3.5 * t) * 0.015
            })
            .collect();
        b.tube(&spring, 0.0038, BLACK, 6);
    }
    b.ball(SADDLE + Y * 0.036, vec3(0.118, 0.036, 0.103), LEATHER, 24);
    b.ball(
        SADDLE + vec3(0.084, 0.036, 0.),
        vec3(0.103, 0.026, 0.04),
        LEATHER,
        20,
    );
    for i in 0..8 {
        let q = vec3(
            -0.118 * (i as f32 * 0.436).sin(),
            0.034,
            0.103 * (i as f32 * 0.436).cos(),
        );
        b.pin(SADDLE + q, q.with_y(0.).normalize(), 0.006, BRASS);
    }
    bars(b, collar, axis);
}

fn bars(b: &mut Bench, collar: Vec3, axis: Vec3) {
    let stem = collar + axis * 0.147;
    let center = stem + vec3(0.064, 0.022, 0.);
    b.rod(collar, stem, 0.016, NI, 16);
    b.rod(stem, center, 0.016, NI, 12);
    b.disc(center, Z, 0.024, 0.055, CAST);
    for s in [-1., 1.] {
        let tip = center + vec3(-0.182, 0.062, 0.298 * s);
        let elbow = center + vec3(-0.048, 0.052, 0.259 * s);
        let hoop = curve(center, center + vec3(0., 0.012, 0.216 * s), elbow);
        b.tube(&hoop, 0.011, NI, 12);
        b.rod(elbow, tip, 0.016, LEATHER, 14);
        let along = (tip - elbow).normalize();
        for j in 0..9 {
            b.ring(
                tip - along * (0.007 + 0.014 * j as f32),
                along,
                0.016,
                0.0019,
                if j == 0 || j == 8 { BRASS } else { EDGE },
            );
        }
        let lever = hoop[15];
        b.disc(lever, (elbow - lever).normalize(), 0.017, 0.021, CAST);
        let start = lever + X * 0.024;
        b.rod(lever, start, 0.007, CAST, 7);
        b.rod(start, tip + X * 0.14, 0.005, NI, 7);
        b.tube(
            &curve(start, vec3(0.512, 0.978, s * 0.118), collar + Z * 0.021 * s),
            0.004,
            TIRE,
            7,
        );
        if s > 0. {
            let q = hoop[12];
            b.disc(q + Y * 0.012, Y, 0.019, 0.016, BLACK);
            b.ball(q + Y * 0.031, vec3(0.031, 0.019, 0.031), BRASS, 16);
            b.pin(q + Y * 0.05, Y, 0.007, BLACK);
        }
    }
}
fn basket(b: &mut Bench) {
    let p = vec3(0.606, 0.793, 0.);
    for s in [-1., 1.] {
        b.rod(
            HUBS[1] + s * Z * 0.046,
            p + vec3(0.047, 0., s * 0.135),
            0.007,
            CAST,
            8,
        );
        b.rod(
            vec3(0.338, 0.934, 0.),
            p + vec3(-0.128, 0.143, 0.088 * s),
            0.007,
            CAST,
            8,
        );
    }
    b.at(p, ry(0.), |b| {
        let rim = |t: f32, a: f32, shift: f32| {
            let n = vec3(a.cos(), 0., a.sin());
            let width = vec3(0.119 + 0.039 * t, 0., 0.149 + 0.045 * t);
            n * width + Y * (0.217 * t) + n * shift
        };
        let wicker = Finish(0xe19b53, Mat::Rope);
        let reed = Finish(0xb67237, Mat::Rope);
        for i in 0..22 {
            let angle = i as f32 * TAU / 22.;
            b.rod(rim(0., angle, 0.), rim(1., angle, 0.), 0.0051, reed, 6);
        }
        for i in 0..14 {
            let edge = i == 0 || i == 13;
            let t = i as f32 / 13.;
            let path: Vec<_> = (0..=88)
                .map(|j| {
                    let a = j as f32 * TAU / 88.;
                    let weave = if edge {
                        0.
                    } else {
                        (a * 11.).cos() * if i % 2 == 0 { 0.006 } else { -0.006 }
                    };
                    rim(t, a, weave)
                })
                .collect();
            b.tube(
                &path,
                if edge { 0.012 } else { 0.0067 },
                if i % 3 == 0 { reed } else { wicker },
                6,
            );
        }
        b.ball(O, vec3(0.122, 0.011, 0.153), OAK, 24);
        b.at(vec3(0.143, 0.106, 0.), ry(FRAC_PI_2) * rx(-0.174), |b| {
            b.block(O, vec3(0.109, 0.055, 0.013), 0.005, LEATHER);
            b.star(Z * 0.008, 0.023, 5, BRASS);
        });
    });
    let lamp = vec3(0.758, 0.761, 0.);
    b.rod(p + X * 0.066, lamp, 0.009, NI, 9);
    b.ball(lamp, vec3(0.054, 0.042, 0.042), PORT, 16);
    b.disc(lamp + X * 0.036, X, 0.04, 0.019, NI);
    b.ball(lamp + X * 0.047, vec3(0.014, 0.033, 0.033), MILK, 14);
}

pub(super) fn make(b: &mut Bench) {
    for (i, p) in HUBS.into_iter().enumerate() {
        wheels(b, i, p);
    }
    frame(b);
    basket(b);
    transmission(b);
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn chain_has_a_closed_path_and_even_speed() {
        let chain = Chain::new();
        let ds = chain.length / 2048.;
        let origin = chain.sample(0.);
        for i in 0..2048 {
            let s = i as f32 * ds;
            let p = chain.sample(s);
            let q = chain.sample(s + ds);
            assert!((p.distance(q) - ds).abs() < 0.000001);
            assert!(p.distance(HUBS[0] + Z * 0.073) >= R_REAR - 1e-6);
            assert!(p.distance(BB + Z * 0.073) >= R - 1e-6);
        }
        assert!(chain.sample(chain.length).abs_diff_eq(origin, 1e-6));
    }
}
