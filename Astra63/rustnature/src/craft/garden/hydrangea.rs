//! Mophead hydrangeas in an oak half-barrel. Florets sit on the
//! exposed dome of each cluster, varying in colour and size toward its rim.
use super::*;
use crate::instances::{Batch, Placement};
fn stem(i: usize) -> [Vec3; 3] {
    let radius = (i as f32 / 13.).sqrt();
    let axis = dir(i as f32 * 2.399);
    let ht = 0.964 - 0.373 * radius * radius + 0.069 * (i as f32 * 5.451).sin();
    let d = axis * radius;
    [
        Y * 0.301 + d * 0.117,
        Y * ht * 0.856 + d * 0.236,
        Y * ht + d * 0.474,
    ]
}
pub(super) fn make(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.239, 0.),
            (0.296, 0.193),
            (0.307, 0.339),
            (0.282, 0.339),
            (0.277, 0.312),
            (0., 0.312),
        ],
        WALNUT,
        28,
    );
    for i in 0..28 {
        let d = dir(TAU * i as f32 / 28.);
        b.tube(
            &[d * 0.239, d * 0.296 + Y * 0.193, d * 0.307 + Y * 0.339],
            0.0034,
            EDGE,
            6,
        );
    }
    for (y, r) in [(0.054, 0.261), (0.259, 0.307)] {
        b.turn(
            Y * y,
            Y,
            &[
                (r - 0.013, -0.02),
                (r, -0.02),
                (r + 0.007, 0.02),
                (r - 0.007, 0.02),
            ],
            IRON,
            28,
        );
        for i in 0..14 {
            let d = dir(TAU * i as f32 / 14.);
            b.pin(d * (r + 0.004) + Y * y, d, 0.0071, BRASS);
        }
    }
    b.disc(Y * 0.311, Y, 0.279, 0.019, EARTH);
    let mut rng = Rng::new(38077);
    for i in 0..13 {
        let [a, m, z] = stem(i);
        let path = curve(a, m, z);
        b.tube(&path, 0.0089, STEM, 7);
        for j in [3, 6, 9, 12] {
            for k in 0..3 {
                let d = dir(i as f32 + TAU * k as f32 / 3. + j as f32 * 1.42);
                let p = path[j] + d * 0.069 + Y * 0.013;
                b.rod(path[j], p, 0.004, STEM, 6);
                let c = [0x295837, 0x408033, 0x57833a, 0x33634b][(j + i + k) % 4];
                Leaf {
                    base: p,
                    span: d * rng.range(0.129, 0.221) + Y * rng.range(-0.087, 0.054),
                    arch: 0.049,
                    width: 0.069,
                    color: rgb(c),
                }
                .form(&mut b.m, 16, rng.range(-0.617, 0.681), 0.091, Mat::Leaf);
            }
        }
    }
}
fn head(index: usize) -> Batch {
    let mut b = Bench::default();
    let mut rng = Rng::new(9902 + index as u32 * 711);
    let color = [0x4e76e1, 0x965bcc, 0x2a95db, 0xdc75bf][index];
    for i in 0..81 {
        let height = 1. - 1.47 * i as f32 / 81.;
        let side = dir(i as f32 * 2.4);
        let n = side * (1. - height * height).sqrt() + Y * height;
        let p = n * rng.range(0.118, 0.139) + Y * 0.113;
        b.rod(O, p, 0.0024, STEM, 4);
        let tone = Finish(color, Mat::Petal).mix(0xedf8ff, rng.range(0.067, 0.483));
        b.at(
            p,
            Quat::from_rotation_arc(Y, n) * ry(rng.unit() * TAU),
            |b| {
                for j in 0..4 {
                    let d = dir(j as f32 * FRAC_PI_2);
                    let across = d.cross(Y);
                    let w = rng.range(0.022, 0.037);
                    b.surface(
                        [4, 4],
                        Vec2::ONE,
                        Y,
                        |u, v| {
                            let x = u * 2. - 1.;
                            let e = (v * PI).sin().max(0.).powf(0.371);
                            w * (across * (x * e * 0.51)
                                + Y * (0.371 * v + 0.091 * x * x * e)
                                + d * v)
                        },
                        |_, v| {
                            tone.mix(0xfff5ed, v.powi(4) * 0.456)
                                .tint(0.771 + v * 0.269)
                        },
                    );
                }
                b.ball(Y * 0.003, Vec3::splat(0.006), CHINA, 6);
            },
        );
    }
    windy(&mut b, 0, 0.271, 0.152, 0.3);
    Batch {
        mesh: b.m,
        copies: vec![],
    }
}
pub(super) fn topped(mut m: Model) -> Model {
    m.batches = (0..4).map(head).collect();
    let mut rng = Rng::new(70633);
    for i in 0..13 {
        let [_, mid, p] = stem(i);
        let q = Quat::from_rotation_arc(Y, (p - mid + Y * 0.139).normalize());
        let scale = rng.range(0.692, 1.053);
        let n = [0, 1, 2, 2, 3, 1, 0, 2, 1, 3, 2, 0, 1][i];
        m.batches[n].copies.push(Placement {
            origin_scale: p.extend(scale),
            rotation: q,
            tint: Vec3::ONE.extend(rng.unit() * TAU),
        });
    }
    m
}
