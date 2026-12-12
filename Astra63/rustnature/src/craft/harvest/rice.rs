//! Three flooded terraces at different stages and a tied sheaf of ripe rice.
use super::*;
const STRAW: Finish = Finish(0xd99832, Mat::Blade);
const GRAIN: Finish = Finish(0xffcd5b, Mat::Flower);
fn panicle(b: &mut Bench, origin: Vec3, d: Vec3, scale: f32, rng: &mut Rng, detail: bool) {
    let spread = d.cross(Y);
    let main = |t: f32| origin + scale * (d * 0.203 * t + Y * (0.293 * t - 0.316 * t * t));
    let n = if detail { 13 } else { 7 };
    let stem: Vec<_> = (0..=n).map(|i| main(i as f32 / n as f32)).collect();
    b.tube(&stem, scale * 0.0021, STRAW, if detail { 7 } else { 4 });
    for (k, &p) in stem.iter().enumerate().take(n).skip(1) {
        let t = k as f32 / n as f32;

        let side = if k % 2 == 0 { 1. } else { -1. };
        let reach = rng.range(0.032, 0.064) * (1.14 - 0.701 * t) * scale;
        let branch = spread * side * reach + d * 0.045 * scale;
        let at = |s: f32| p + branch * s + Y * scale * s * (0.027 - 0.079 * s - 0.047 * t);
        let count = if detail { 7 } else { 4 };
        let mut a = p;
        for j in 1..=count {
            let s = j as f32 / count as f32;
            let end = at(s);
            let side = if j % 2 == 0 { 1. } else { -1. };
            let axis = (end - a + d * side * 0.007 - Y * 0.008).normalize();
            let length = if detail { 0.0073 } else { 0.0114 } * scale;
            let root = end - axis * length * 0.321;
            let shade = GRAIN.mix(0xf9e6a1, rng.range(0.073, 0.644));
            b.rod(a, end, 0.00084 * scale, STRAW, 4);
            if detail {
                b.at(root, Quat::from_rotation_arc(Y, axis), |b| {
                    b.ball(
                        Y * length,
                        vec3(0.00319 * scale, length, 0.00276 * scale),
                        shade,
                        7,
                    );
                    b.rod(
                        Y * 1.96 * length,
                        Y * 3.03 * length + Z * 0.001,
                        0.00029,
                        STRAW.tint(1.16),
                        3,
                    );
                });
            } else {
                let top = root + axis * length * 2.;
                let mid = root + axis * length;
                for across in [d, spread] {
                    b.m.quad(
                        root,
                        mid + across * 0.0047,
                        top,
                        mid - across * 0.0047,
                        shade.color(),
                        Mat::Flower,
                    );
                }
            }
            a = end;
        }
    }
}
fn clump(b: &mut Bench, stage: usize, id: usize) {
    let mut rng = Rng::new(22332 + (stage * 4 + id) as u32 * 151);
    let h = [0.745, 0.498, 0.208][stage];
    for k in 0..7 {
        let d = dir(k as f32 * 2.39);
        let stem = Y * h * rng.range(0.765, 1.153) + d * rng.range(0.069, 0.124);
        let paint = Finish([0xb89927, 0x659831, 0x5ba335][stage], Mat::Blade);
        b.rod(d * 0.021, stem, 0.00483, paint, 4);
        for i in 0..4 {
            let p = stem * (0.131 + 0.217 * i as f32);
            let side = dir(2.397 * k as f32 + rng.range(-0.887, 0.893));
            let dy = rng.range(0.305, 0.701) - 0.083 * i as f32;
            let dx = rng.range(0.103, 0.312);
            let color = paint
                .mix([0xffcc57, 0xd1e335, 0xe4eb43][stage], 0.133 * i as f32)
                .color();
            Leaf {
                base: p,
                span: (side * dx + Y * dy) * h,
                width: 0.0068 + h * 0.0086,
                arch: h * 0.136,
                color,
            }
            .blade(&mut b.m, 5)
        }
        if stage == 0 && k < 3 {
            panicle(b, stem, d, 1., &mut rng, false);
        }
    }
}
fn sheaf(b: &mut Bench) {
    let mut rng = Rng::new(29058);
    for i in 0..26 {
        let d = dir(i as f32 * 2.4);
        let from = d * rng.range(0.018, 0.063) + Y * rng.range(-0.057, 0.026);
        let end = d * rng.range(0.092, 0.147) + Y * rng.range(0.499, 0.633);
        let knot = d * (0.023 * (i as f32 / 25.).sqrt()) + Y * 0.173;
        let low = bend(from, knot - Y * 0.098, knot);
        let high = bend(knot, knot + Y * 0.258, end);
        let tint = STRAW.mix(0xffdd83, rng.range(0.094, 0.787));
        b.tube(&low, 0.0033, tint, 7);
        b.tube(&high, 0.0031, tint, 7);
        b.disc(
            low[0],
            low[1] - low[0],
            0.0034,
            0.0013,
            Finish(0xffe098, Mat::EndGrain),
        );
        let span = d * 0.132 + Y * rng.range(0.029, 0.289);
        Leaf {
            base: high[9],
            span,
            width: 0.009,
            arch: 0.149,
            color: tint.mix(0x85942d, rng.unit()).color(),
        }
        .blade(&mut b.m, 16);
        if i % 2 == 1 {
            panicle(b, end, d, 0.924, &mut rng, true);
        }
    }
    binding(b, vec3(0., 0.173, 0.), 0.028);
}

pub(super) fn models() -> (Model, Model) {
    let mut rng = Rng::new(3406);
    let plot = Plot::paddy();
    let mut base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut plants = Vec::new();
    for stage in 0..plot.rows {
        let water = plot.waterline(stage);
        let origin = stage as f32;
        let site = |u: f32, v: f32| plot.site(u, (origin + v) / plot.rows as f32 - 0.5);
        let start = base.m.vertices.len();
        base.surface(
            [42, 10],
            vec2(plot.w, plot.d / 3.),
            Y,
            |u, v| site(0.94 * u - 0.47, 0.039 + 0.903 * v).with_y(water),
            |_, _| Finish(0x347baa, Mat::Puddle),
        );
        for v in &mut base.m.vertices[start..] {
            v.data[0] = 1.;
        }
        for id in 0..4 {
            plants.push(seedling([0.839, 0.628, 0.338][stage], 0.126, |b| {
                clump(b, stage, id)
            }));
        }
        for j in 0..3 {
            let v = 0.254 + 0.241 * j as f32;
            for col in 0..15 {
                let u = (col as f32 - 7.) * 0.056;
                let p = site(u + rng.range(-0.007, 0.007), v + rng.range(-0.017, 0.017));
                plant(
                    &mut plants[stage * 4 + (col + 3 * j) % 4],
                    p - Y * 0.016,
                    ry(rng.unit() * TAU),
                    rng.range(0.854, 1.034),
                    &mut rng,
                )
            }
        }
    }
    (
        bed("Rice paddies", base, plants, 0.637, 0.533),
        Bench::exhibit("Rice sheaf", 0.476, 0.172, |b| b.at(O, rz(0.253), sheaf)),
    )
}
