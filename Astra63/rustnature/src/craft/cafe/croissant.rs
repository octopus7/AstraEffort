//! A crescent roll. Unequal helical layers follow the bend of the dough.
//! The folds live in the geometry and retain their silhouette in clay view.
use super::*;
const CRUST: Finish = Finish(0xe48124, Mat::Pastry);
const CRUMB: Finish = Finish(0xffc876, Mat::Pastry);
fn folds(t: f32, a: f32) -> f32 {
    let turned = t * 3.67 + t.powi(3) * 1.15;
    turned
        + 0.257 * (a + 2.1 * t).sin()
        + 0.081 * (3. * a + 7.5 * t).sin()
        + 0.041 * (t * 21. + a * 2.).cos()
}
fn form(t: f32, a: f32) -> Vec3 {
    let f = folds(t, a);
    let layer = (f * TAU).cos();
    let crease = (0.5 - 0.5 * layer).powi(5);
    let flake = (TAU * f * 5. + 0.921 * a.sin()).sin();
    let w = 1. + 0.064 * layer - 0.121 * crease + flake * 0.009;
    let theta = t * 1.916;
    let radius = (1. - t * t).max(0.).powf(0.774) * (0.0334 - 0.0112 * t * t);
    let delta = 0.0021 * (t * 11.32 + 2.73).sin();
    let edge = vec3(-theta.sin(), 0., theta.cos());
    let floor = 0.00745 + 0.0034 * t.abs() + 0.0053 * t.powi(8) + delta * 0.28;
    let origin = vec3(
        0.071 * theta.sin(),
        floor + radius * 0.73,
        0.067 * (0.61 - theta.cos()) + delta,
    );
    let p = origin
        + radius * w * (edge * (a.cos() + 0.064 * (3. * a + t * 9.).cos()) + Y * a.sin() * 0.917);
    p.with_y(p.y.max(floor + 0.131 * (p.y - floor)))
}
fn paint(t: f32, a: f32) -> Finish {
    let f = folds(t, a);
    let layer = (TAU * f).cos();
    let browning = 0.22 + 0.44 * a.sin().max(0.) + 0.087 * (t * 23. + 0.9).sin();
    let lines = (TAU * 5. * f + 0.921 * a.sin()).sin();
    let base = CRUST.mix(0x963614, browning.clamp(0., 1.));
    let exposed = smooth(-0.61, -0.971, layer);
    base.mix(0xffcb83, 0.888 * exposed)
        .tint(1.052 + 0.059 * lines + 0.044 * layer)
}
pub(super) fn make(b: &mut Bench) {
    plate(b, 0.111, CELADON);
    b.surface(
        [78, 286],
        vec2(0.173, 0.264),
        O,
        |u, t| form(t * 2. - 1., -TAU * u),
        |u, t| paint(t * 2. - 1., -TAU * u),
    );
    // Individual rolled edges wind around the crust. Locate each edge by
    // monotone subdivision, so it stays on the dough as the section narrows.
    for seam in -4..=4 {
        let mut edge = Vec::new();
        for i in 0..=86 {
            let a = TAU * (i % 86) as f32 / 86.;
            let target = seam as f32 + 0.449;
            let (mut lo, mut hi) = (-1., 1.);
            for _ in 0..15 {
                let mid = (lo + hi) * 0.5;
                if folds(mid, a) < target {
                    lo = mid
                } else {
                    hi = mid
                }
            }
            edge.push(form((lo + hi) * 0.5, a));
        }
        b.tube(&edge, 0.00066, CRUMB, 6)
    }
    let mut rng = Rng::new(7341);
    for i in 0..36 {
        let a = i as f32 * 2.399;
        let radius = rng.range(0.013, 0.053);
        let p = radial(a) * radius + Z * 0.03;
        let h = 0.00771 + 0.00464 * smooth(0.059, 0.092, p.length());
        let size = rng.range(0.00043, 0.0019);
        let tint = CRUST.mix(0xffd686, rng.unit());
        b.at(p + Y * (h + size * 0.31), ry(a) * rz(0.27), |b| {
            b.ball(O, vec3(1.214, 0.607, 0.704) * size, tint, 7)
        });
    }
}
