//! Two different inflorescences. Short, overlapping golden wheat grains
//! contrast with a slender bent ear and a brush of long green barley awns.
use super::*;

pub(super) fn plant(
    m: &mut Mesh,
    rng: &mut Rng,
    detail: Detail,
    variant: usize,
    barley: bool,
) -> Bend {
    let h = if barley {
        rng.range(0.55, 0.72)
    } else {
        rng.range(0.61, 0.79)
    };
    let stems = detail.pick(3, 3, 4);
    let straw = if barley { rgb(0x719438) } else { rgb(0xe1a449) };
    let tips = if barley { rgb(0xcfd954) } else { rgb(0xffdf85) };
    let green = if barley { rgb(0x397849) } else { rgb(0xb6852d) };
    let phase = rng.unit() * TAU;
    for j in 0..stems {
        let dir = direction(phase + j as f32 * 2.4);
        let tilt = if j == 0 {
            0.038
        } else {
            rng.range(0.063, 0.133)
        };
        let curl = if barley { 0.082 } else { 0.026 };
        let color = green.lerp(straw, rng.range(0.43, 0.98));
        let length = h * (if j == 0 { 1. } else { rng.range(0.76, 0.98) });
        let stem_at = |t: f32| {
            (Y * length + dir * tilt) * t + X * curl * t.powi(3) + dir * 0.021 * (t * PI).sin()
        };
        let path = (0..=detail.pick(3, 6, 10))
            .map(|k| stem_at(k as f32 / detail.pick(3, 6, 10) as f32))
            .collect::<Vec<_>>();
        stem(
            m,
            &path,
            if j == 0 { 0.0052 } else { 0.0041 },
            color,
            detail.pick(3, 5, 8),
        );
        let top = stem_at(1.);
        for k in 0..detail.pick(4, 6, 8) {
            let t = 0.043 + 0.77 * k as f32 / detail.pick(4, 6, 8) as f32;
            let base = stem_at(t);
            let az = phase + 2.74 * k as f32 + 1.74 * j as f32;
            let d = direction(az);
            let len = rng.range(0.174, 0.303) * (1. - 0.53 * t);
            let lift = if k % 3 == 0 {
                0.36
            } else {
                rng.range(-0.29, 0.36)
            };
            Leaf {
                base,
                span: (d * 0.68 + Y * (0.28 + lift)) * len,
                width: len * 0.053,
                arch: len * rng.range(0.15, 0.36),
                color: green.lerp(tips, 0.31 + 0.39 * t),
            }
            .blade(m, detail.pick(2, 4, 8));
        }
        let a = (Y
            + X * (if barley {
                rng.range(0.38, 0.84)
            } else {
                rng.range(0.05, 0.3)
            })
            + dir * 0.16)
            .normalize();
        let size = if barley { 0.128 } else { 0.142 } * rng.range(0.81, 1.07);
        let curve = if barley { 0.47 } else { 0.13 };
        let rachis = |t: f32| top + size * (a * t + (X * 0.68 - Y * 0.48) * curve * t * t);
        stem(
            m,
            &[top, rachis(0.48), rachis(1.)],
            0.0048,
            straw * 1.18,
            detail.pick(3, 4, 6),
        );
        let n = detail.pick(14, 17, 23);
        let gold = straw.lerp(tips, if barley { 0.36 } else { 0.54 }) * rng.range(0.92, 1.12);
        let start = variant as f32 * 0.37 + phase + 0.13 * j as f32;
        for i in 0..n {
            let t = i as f32 / n as f32;
            let tangent = (rachis(t + 0.02) - rachis(t)).normalize();
            let side = disk(tangent, start + i as f32 * 2.86);
            let across = tangent.cross(side);
            let origin = rachis(t);
            let w = (if barley { 0.0084 } else { 0.0141 }) * (0.76 + 0.27 * (t * PI).sin());
            let grain_dir = (tangent + side * (if barley { 0.29 } else { 0.43 })).normalize();
            let mid = origin + grain_dir * 0.018 + side * 0.004;
            let top = origin + grain_dir * 0.035;
            let tint = gold.lerp(tips, t * 0.59) * rng.range(0.81, 1.09);
            if detail == Detail::Field {
                // Two full cross sections keep the spikelet rounded in side
                // views. The buried end follows the central stalk.
                let outward = across.cross(grain_dir).normalize();
                let p = |p: Vec3, n: Vec3, c: f32| {
                    V::new(p, n.normalize(), vec2(p.x, p.y), tint * c, Mat::Flower)
                };
                let base = p(origin, -grain_dir, 0.63);
                let tip = p(top, grain_dir, 1.13);
                let shoulder = |u: Vec3| {
                    let axis = grain_dir * 0.035;
                    [
                        p(
                            origin + axis * 0.30 + u * w * 0.67,
                            u - grain_dir * 0.32,
                            0.85,
                        ),
                        p(
                            origin + axis * 0.64 + u * w * 0.73,
                            u + grain_dir * 0.22,
                            1.08,
                        ),
                    ]
                };
                let mut a = shoulder(outward);
                for u in [across, -outward, -across, outward] {
                    let b = shoulder(u);
                    m.tri(base, b[0], a[0]);
                    m.panel([a[0], b[0], b[1], a[1]]);
                    m.tri(a[1], b[1], tip);
                    a = b;
                }
            } else {
                bud(
                    m,
                    mid,
                    grain_dir,
                    w * 0.74,
                    0.019,
                    tint,
                    detail.pick(0, 5, 8),
                );
                for sign in [-1., 1.] {
                    let p = mid + across * w * sign * 0.62;
                    let tip = top + grain_dir * 0.004 + sign * across * w * 0.27;
                    let edge = mid + side * (w * 0.92);
                    m.quad(origin, p, tip, edge, tint * 1.06, Mat::Flower);
                }
            }
            let len = if barley {
                rng.range(0.103, 0.164) * (1. - 0.37 * t)
            } else {
                rng.range(0.019, 0.042)
            };
            let end = top + (grain_dir + side * 0.09) * len;
            let awn = tint.lerp(tips, 0.41);
            if detail == Detail::Field {
                m.face(
                    top - across * 0.0019,
                    top + across * 0.0019,
                    end,
                    awn,
                    Mat::Flower,
                );
            } else {
                m.cylinder(
                    top - grain_dir * 0.003,
                    end,
                    0.00122,
                    0.00016,
                    detail.pick(0, 4, 5),
                    awn,
                    Mat::Flower,
                );
            }
        }
    }
    Bend {
        height: h * 0.96,
        amount: if barley { 0.147 } else { 0.109 },
    }
}
