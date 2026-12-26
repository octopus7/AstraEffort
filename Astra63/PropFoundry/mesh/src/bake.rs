use crate::{
    charts::{self, Face, PAD, Vertex},
    glb,
};
use anyhow::{Context, Result, ensure};
use glam::{Mat3, UVec2, Vec2, Vec3, Vec4};
use image::{RgbImage, Rgba, RgbaImage};
use serde_json::{Value, json};
use std::{fs, path::Path};

fn numbers<const N: usize>(a: &Value) -> [f32; N] {
    std::array::from_fn(|i| a[i].as_f64().unwrap() as f32)
}
struct Texture {
    image: RgbaImage,
    matrix: Mat3,
    wrap: [u64; 2],
    flip: bool,
    srgb: bool,
}
impl Texture {
    fn get(&self, uv: Vec2) -> Vec4 {
        let mut p = self.matrix.transform_point2(uv);
        for i in 0..2 {
            p[i] = match self.wrap[i] {
                1000 => p[i].rem_euclid(1.),
                1002 => 1. - (p[i].rem_euclid(2.) - 1.).abs(),
                _ => p[i].clamp(0., 1.),
            }
        }
        if self.flip {
            p.y = 1. - p.y
        }
        let w = self.image.width();
        let h = self.image.height();
        let raw = self.image.get_pixel(
            ((p.x * w as f32) as u32).min(w - 1),
            ((p.y * h as f32) as u32).min(h - 1),
        );
        let mut c = Vec4::from_array(raw.0.map(|v| v as f32 / 255.));
        if self.srgb {
            for i in 0..3 {
                c[i] = if c[i] <= 0.04045 {
                    c[i] / 12.92
                } else {
                    ((c[i] + 0.055) / 1.055).powf(2.4)
                }
            }
        }
        c
    }
}
fn srgb(c: Vec4) -> Rgba<u8> {
    let mut v = c;
    for i in 0..3 {
        v[i] = if c[i] <= 0.0031308 {
            c[i] * 12.92
        } else {
            1.055 * c[i].powf(1. / 2.4) - 0.055
        }
    }
    Rgba(v.to_array().map(|e| (255. * e + 0.5) as u8))
}
struct Mat<'a> {
    color: Vec4,
    tex: Option<&'a Texture>,
    emit: Option<&'a Texture>,
    tile: u32,
}
fn pixel(
    f: &Face,
    w: Vec3,
    pt: UVec2,
    m: &Mat,
    generated: &RgbImage,
    out: &mut RgbaImage,
    gl: &mut Option<RgbaImage>,
) {
    let mut uv = Vec2::ZERO;
    let mut color = Vec4::ZERO;
    for (i, v) in f.v.iter().enumerate() {
        uv += w[i] * v.uv;
        color += w[i] * v.color
    }
    color *= m.color;
    if let Some(t) = m.tex {
        color *= t.get(uv)
    }
    // Sample a subregion of a generated swatch, avoiding any join between quadrants.
    let (x, y) = (pt.x, pt.y);
    let a = generated.width() / 2;
    let b = generated.height() / 2;
    let s = |u: u32, r: u32| r / 20 + ((u % 384) as f32 / 384. * 0.9 * r as f32) as u32;
    let source = generated.get_pixel(a * (m.tile % 2) + s(x, a), b * (m.tile / 2) + s(y, b));
    let rgb = Vec3::from_array(source.0.map(|x| x as f32 / 255.));
    let l = rgb.dot(Vec3::new(0.2126, 0.7152, 0.0722));
    // Use neutral-centered luminance modulation and a little generated pigment.
    let tint = Vec3::splat(0.55 + 0.90 * l) + (rgb - Vec3::splat(l)) * 0.32;
    color *= tint.extend(1.);
    out.put_pixel(x, y, srgb(color));
    if let (Some(img), Some(t)) = (gl, m.emit) {
        img.put_pixel(x, y, srgb(t.get(uv)))
    }
}
pub fn convert(dir: &Path) -> Result<()> {
    let work = dir.join("work");
    let data: Value = serde_json::from_slice(&fs::read(work.join("meta.json"))?)?;
    let source = image::ImageReader::open(dir.join("generated.png"))?
        .with_guessed_format()?
        .decode()?
        .to_rgb8();
    ensure!(
        source.width() >= 256 && source.height() >= 256,
        "Generated texture too small"
    );
    let mut tex = vec![];
    for t in data["textures"].as_array().context("No texture table")? {
        tex.push(Texture {
            image: image::open(work.join(format!("src{}.png", tex.len())))?.to_rgba8(),
            matrix: Mat3::from_cols_array(&numbers(&t["matrix"])),
            wrap: [
                t["wrap"][0].as_u64().unwrap(),
                t["wrap"][1].as_u64().unwrap(),
            ],
            flip: t["flip"] == true,
            srgb: t["srgb"] == true,
        });
    }
    let materials = data["materials"].as_array().context("No materials")?;
    let mats: Vec<_> = materials
        .iter()
        .map(|m| Mat {
            color: Vec3::from_array(numbers(&m["color"]))
                .extend(m["opacity"].as_f64().unwrap() as f32),
            tex: m["tex"].as_u64().map(|k| &tex[k as usize]),
            emit: m["emitTex"].as_u64().map(|k| &tex[k as usize]),
            tile: m["tile"].as_u64().unwrap() as u32,
        })
        .collect();
    let bin = fs::read(work.join("faces.bin"))?;
    let has_wind = data["hasWind"] == true;
    let stride = if has_wind { 52 } else { 48 };
    let mut stream = bin.chunks_exact(stride * 3);
    let mut faces = vec![];
    let mut area = 0.;
    let mut skipped = 0;
    for r in data["runs"].as_array().context("No triangle counts")? {
        let mat = r[0].as_u64().unwrap() as usize;
        ensure!(mat < mats.len());
        for _ in 0..r[1].as_u64().unwrap() {
            let row = stream.next().context("Truncated mesh")?;
            let mut v: [Vertex; 3] = std::array::from_fn(|i| {
                let a: [f32; 12] = std::array::from_fn(|k| {
                    let j = stride * i + 4 * k;
                    f32::from_le_bytes(row[j..j + 4].try_into().unwrap())
                });
                Vertex {
                    pos: Vec3::from_slice(&a),
                    normal: Vec3::from_slice(&a[3..]),
                    color: Vec4::from_slice(&a[6..]),
                    uv: Vec2::from_slice(&a[10..]),
                    wind: if has_wind {
                        f32::from_le_bytes(
                            row[stride * i + 48..stride * i + 52].try_into().unwrap(),
                        )
                    } else {
                        0.
                    },
                }
            });
            ensure!(
                v.iter().all(|c| c.pos.is_finite()
                    && c.normal.is_finite()
                    && c.uv.is_finite()
                    && (0.0..=1.0).contains(&c.wind)
                    && c.color.is_finite()),
                "Nonfinite inputs"
            );
            let n = (v[1].pos - v[0].pos).cross(v[2].pos - v[0].pos);
            if n.length_squared() < 1e-28 {
                skipped += 1;
                continue;
            }
            let norm = n.normalize();
            area += n.length() * 0.5;
            for p in &mut v {
                p.normal = p.normal.try_normalize().unwrap_or(norm)
            }
            faces.push(Face {
                v,
                mat,
                norm,
                uv: [Vec2::ZERO; 3],
            });
        }
    }
    ensure!(
        stream.next().is_none() && stream.remainder().is_empty() && !faces.is_empty(),
        "Invalid triangle count"
    );
    let (charts, size, density) = charts::layout(&mut faces)?;
    let mut base = RgbaImage::new(size, size);
    let mut glow = mats
        .iter()
        .any(|m| m.emit.is_some())
        .then(|| RgbaImage::new(size, size));
    let mut filled = vec![false; (size * size) as usize];
    let mut samples = 0;
    let mut texel_area = 0.;
    for ch in &charts {
        let mut edge = vec![];
        for &i in &ch.faces {
            let f = &faces[i];
            let [a, b, c] = f.uv;
            ensure!(
                f.uv.iter()
                    .all(|p| p.cmpge(ch.start.as_vec2()).all() && p.cmplt(ch.end.as_vec2()).all()),
                "UV out of range"
            );
            let det = (b - a).perp_dot(c - a);
            ensure!(det > 0., "Invalid UV orientation");
            texel_area += 0.5 * det;
            let lo = a.min(b).min(c).as_uvec2();
            let hi = a.max(b).max(c).as_uvec2();
            for y in lo.y..=hi.y {
                for x in lo.x..=hi.x {
                    let pt = UVec2::new(x, y);
                    let q = pt.as_vec2() + Vec2::splat(0.5) - a;
                    let v = q.perp_dot(c - a) / det;
                    let w = (b - a).perp_dot(q) / det;
                    if v < 0. || w < 0. || v + w > 1. {
                        continue;
                    }
                    let k = (y * size + x) as usize;
                    if !filled[k] {
                        filled[k] = true;
                        edge.push(pt);
                        samples += 1;
                        pixel(
                            f,
                            Vec3::new(1. - v - w, v, w),
                            pt,
                            &mats[f.mat],
                            &source,
                            &mut base,
                            &mut glow,
                        )
                    }
                }
            }
        }
        if edge.is_empty() {
            let f = &faces[ch.faces[0]];
            let p = ((f.uv[0] + f.uv[1] + f.uv[2]) / 3.).as_uvec2();
            pixel(
                f,
                Vec3::splat(1. / 3.),
                p,
                &mats[f.mat],
                &source,
                &mut base,
                &mut glow,
            );
            edge.push(p);
            filled[(p.y * size + p.x) as usize] = true;
        }
        // Flood each packed rectangle independently so transparent edges have matching gutters.
        let mut head = 0;
        while head < edge.len() {
            let p = edge[head];
            head += 1;
            for q in [
                p + UVec2::X,
                p + UVec2::Y,
                UVec2::new(p.x.wrapping_sub(1), p.y),
                UVec2::new(p.x, p.y.wrapping_sub(1)),
            ] {
                if q.cmplt(ch.start).any() || q.cmpge(ch.end).any() {
                    continue;
                }
                let k = (q.y * size + q.x) as usize;
                if filled[k] {
                    continue;
                }
                filled[k] = true;
                edge.push(q);
                base.put_pixel(q.x, q.y, *base.get_pixel(p.x, p.y));
                if let Some(img) = glow.as_mut() {
                    img.put_pixel(q.x, q.y, *img.get_pixel(p.x, p.y))
                }
            }
        }
    }
    base.save(dir.join("baseColor.png"))?;
    if let Some(g) = &glow {
        g.save(dir.join("emissive.png"))?
    }
    glb::write(dir, materials, &faces, size, glow.is_some(), has_wind)?;
    fs::write(
        dir.join("uv.json"),
        serde_json::to_vec_pretty(&json!({
         "triangles":faces.len(),"discardedZeroArea":skipped,"resolution":size,"islands":charts.len(),"paddingPerSide":PAD,
         "surfaceArea":area,"nominalPixelsPerMeter":density,"effectivePixelsPerMeter":(texel_area/area).sqrt(),
         "coveredPixels":samples,"overlaps":0,"checks":"Strict positive area SAT per island after quantization; disjoint shelf rectangles; in-bounds checks on every UV",
         "swatches":data["tiles"],"materials":materials
        }))?,
    )?;
    Ok(())
}
