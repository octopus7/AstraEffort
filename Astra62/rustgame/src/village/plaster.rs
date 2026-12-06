use super::craft::Site;
use crate::geometry::{Finish, Geometry, lit, mix, rgb, tint, vert};
use crate::terrain::smooth;
use macroquad::prelude::*;

pub(super) const WASH: u32 = 0xffe5c1;

// Thin changes in trowel thickness follow the same surface through jambs,
// repairs and flaked islands. The face stands slightly proud of its backing.
fn relief(x: f32, y: f32) -> f32 {
    0.005 + 0.0027 * (x * 3.3 + y * 1.9).sin() + 0.0019 * (x * 5.4 - y * 4.2).cos()
}

fn surface(s: Site, z: f32, xy: Vec2) -> Vec3 {
    s.p(xy.x, xy.y, z + relief(xy.x, xy.y))
}

fn chalk(x: f32, y: f32) -> Color {
    let wettest = |center: f32, span: f32| {
        let d = (x - center) / span;
        (-d * d).exp()
    };
    let lime = mix(
        rgb(0xf5d3ab),
        rgb(0xffe6c3),
        0.63 + 0.18 * (x * 1.34 + y * 0.77).sin(),
    );
    let moisture = 0.16
        + 0.65 * wettest(0.76, 0.65)
        + 0.54 * wettest(-1.54, 0.31)
        + 0.29 * wettest(1.69, 0.28);
    let sill = 0.31 + 0.21 * moisture + 0.048 * (x * 6.2).sin() + 0.032 * (x * 10.4 + 0.7).cos();
    let rising = (1. - smooth(0.22, sill + 0.10, y)) * moisture;
    let drip = wettest(1.34, 0.070) * smooth(0.27, 0.48, y) * (1. - smooth(0.60, 0.82, y))
        + 0.53 * wettest(0.40, 0.095) * smooth(0.25, 0.41, y) * (1. - smooth(0.49, 0.73, y));
    let earth = mix(
        rgb(0xb7a18a),
        rgb(0xcbac81),
        0.49 + 0.25 * (4.8 * x + y).cos(),
    );
    let field = mix(lime, earth, (0.73 * rising + 0.28 * drip).min(0.79));
    let n = vec3(
        -0.012 * (x * 3.3 + y * 1.9).cos(),
        0.010 * (x * 5.4 - y * 4.2).sin(),
        1.,
    );
    // Chalk scatters light along its near-flat face. Real cast shadow still
    // falls across this broad coat in the common sunlight pass.
    mix(lit(field, n), field, 0.40)
}

pub(super) fn panel(g: &mut Geometry, s: Site, z: f32, min: Vec2, max: Vec2) {
    let size = max - min;
    let mid = (min + max) * 0.5;
    g.faced_block(
        s.p(mid.x, mid.y, z - 0.095),
        vec3(size.x, size.y, 0.171),
        rgb(WASH),
        Finish::Limewash,
    );
    let cols = (size.x / 0.122).ceil().max(1.) as usize;
    let rows = (size.y / 0.153).ceil().max(1.) as usize;
    let p = |i: usize, j: usize| {
        let xy = min + size * vec2(i as f32 / cols as f32, j as f32 / rows as f32);
        vert(surface(s, z, xy), chalk(xy.x, xy.y), 0.)
    };
    g.surfaced(Finish::Limewash, |g| {
        for j in 0..rows {
            for i in 0..cols {
                let a = p(i, j);
                let b = p(i + 1, j);
                let c = p(i + 1, j + 1);
                let d = p(i, j + 1);
                g.tri([a, b, c]);
                g.tri([a, c, d]);
            }
        }
        for edge in [
            [min, vec2(max.x, min.y)],
            [vec2(max.x, min.y), max],
            [max, vec2(min.x, max.y)],
            [vec2(min.x, max.y), min],
        ] {
            let a = surface(s, z, edge[0]);
            let b = surface(s, z, edge[1]);
            let back = |p: Vec3| vec3(p.x, p.y, s.0.z + z - 0.010);
            g.quad(a, b, back(b), back(a), rgb(0xd6c19f));
        }
    });
}

// One broad patch has crept under the window sill; isolated smaller chips
// sit near a jamb and two exposed corners. Each lifted fragment has an actual
// warm lower face, a few millimetres clear of the coarse backing beneath it.
pub(super) fn flakes(g: &mut Geometry, s: Site, z: f32, center: Vec2, size: Vec2, seed: f32) {
    let outline = [
        (-1., 0.),
        (-0.78, -0.24),
        (-0.81, -0.55),
        (-0.40, -0.66),
        (-0.05, -0.93),
        (0.26, -0.69),
        (0.55, -0.76),
        (0.59, -0.37),
        (0.83, -0.22),
        (0.93, 0.09),
        (0.66, 0.22),
        (0.79, 0.54),
        (0.42, 0.50),
        (0.31, 0.87),
        (-0.07, 0.66),
        (-0.35, 0.83),
        (-0.44, 0.49),
        (-0.82, 0.44),
    ];
    let corner = |index: usize| {
        let i = index % outline.len();
        let (x, y) = outline[i];
        let radius = 1. + 0.14 * (i as f32 * 4.61 + seed * 2.31).sin();
        vec2(x + y * 0.16, y) * radius
    };
    let count = outline.len() * 2;
    let contour = |i: usize| {
        let i = i % count;
        let a = corner(i / 2);
        if i.is_multiple_of(2) {
            a
        } else {
            let b = corner(i / 2 + 1);
            let edge = (b - a).normalize_or_zero();
            a.lerp(b, 0.46) + vec2(edge.y, -edge.x) * (0.033 * (i as f32 * 1.8 + seed).sin())
        }
    };
    let point = |uv: Vec2, offset: f32| surface(s, z, center + uv * size) + Vec3::Z * offset;
    let curl = |i: usize| 0.008 + 0.007 * ((i % count) as f32 * 0.83 + seed).sin().max(-0.61);
    let stone = |uv: Vec2| {
        let clay = 0.48 + 0.16 * (uv.x * 7.8 + seed).sin() + 0.13 * (uv.y * 5.7 - uv.x * 3.3).cos();
        mix(rgb(0xb59976), rgb(0xd4b992), clay)
    };
    g.surfaced(Finish::Stone, |g| {
        for i in 0..count {
            let a = contour(i);
            let b = contour(i + 1);
            let outer = (a + b) * 0.5;
            let ca = vert(point(a, 0.0017), stone(a), 0.);
            let cb = vert(point(b, 0.0017), stone(b), 0.);
            g.tri([
                vert(point(Vec2::ZERO, 0.0017), stone(Vec2::ZERO), 0.),
                ca,
                cb,
            ]);
            if outer.y > 0. || outer.x < -0.34 {
                let folded_a = point(a, curl(i));
                let folded_b = point(b, curl(i + 1));
                g.quad(
                    folded_a,
                    folded_b,
                    point(b * 1.066, 0.0023),
                    point(a * 1.066, 0.0023),
                    rgb(0xf1dbb4),
                );
                g.quad(ca.position, cb.position, folded_b, folded_a, rgb(0xaf9676));
            }
        }
    });
    if size.x > 0.20 {
        let at = |x, y, z| point(vec2(x, y), z);
        let a = at(-0.38, 0.68, 0.005);
        let b = at(-0.08, 0.65, 0.005);
        let kink = at(-0.19, 0.41, 0.021);
        let tip = at(-0.07, 0.32, 0.033);
        g.face(a, b, kink, rgb(0xe4d1ac));
        g.face(b, tip, kink, rgb(0xf2dfbb));
        g.face(kink, tip, tip - Vec3::Z * 0.009, rgb(0xbca583));
        // Two hairline separations continue into just the damp-facing margin.
        for (root, bend, end) in [
            (vec2(-0.51, -0.63), vec2(-0.57, -0.77), vec2(-0.80, -0.96)),
            (vec2(0.64, 0.36), vec2(0.79, 0.44), vec2(1.10, 0.54)),
        ] {
            let a = point(root, 0.0022);
            let b = point(bend, 0.0022);
            let c = point(end, 0.0022);
            let side = Vec3::Y * 0.0015;
            let shade = tint(rgb(0xcbb897), 0.97);
            g.quad(a - side, a + side, b + side * 0.65, b - side * 0.65, shade);
            g.face(b - side * 0.65, b + side * 0.65, c, shade);
        }
    }
}
