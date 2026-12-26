use crate::charts::Face;
use anyhow::Result;
use glam::Vec3;
use serde_json::{Value, json};
use std::{collections::HashMap, fs, path::Path};
fn pad(buf: &mut Vec<u8>, x: u8) {
    while !buf.len().is_multiple_of(4) {
        buf.push(x)
    }
}
fn append(out: &mut Vec<u8>, num: usize) {
    out.extend((num as u32).to_le_bytes())
}
pub fn write(
    dir: &Path,
    materials: &[Value],
    faces: &[Face],
    res: u32,
    has_glow: bool,
    has_wind: bool,
) -> Result<()> {
    let mut bin = vec![];
    let mut views = vec![];
    let mut images = vec![];
    let mut textures = vec![];
    for (i, file) in ["baseColor.png", "emissive.png"]
        .into_iter()
        .take(if has_glow { 2 } else { 1 })
        .enumerate()
    {
        let bytes = fs::read(dir.join(file))?;
        views.push(json!({"buffer":0,"byteOffset":bin.len(),"byteLength":bytes.len()}));
        bin.extend(bytes);
        pad(&mut bin, 0);
        images.push(json!({"bufferView":i,"mimeType":"image/png"}));
        textures.push(json!({"source":i}));
    }
    let mut mats = vec![];
    let mut access = vec![];
    let mut prim = vec![];
    let mut emissive_ext = false;
    let mut by_mat = vec![vec![]; materials.len()];
    for f in faces {
        by_mat[f.mat].push(f)
    }
    for (j, group) in by_mat.iter().enumerate() {
        if group.is_empty() {
            continue;
        }
        let m = &materials[j];
        let glow = m["glow"]
            .as_array()
            .unwrap()
            .iter()
            .map(|x| x.as_f64().unwrap())
            .collect::<Vec<_>>();
        let strength = glow.iter().copied().fold(1., f64::max);
        let mut desc = json!({"name":m["name"],"pbrMetallicRoughness":{"baseColorTexture":{"index":0},
   "metallicFactor":m["metal"].as_f64().unwrap().clamp(0.,1.),"roughnessFactor":m["rough"].as_f64().unwrap().clamp(0.,1.)},
   "emissiveFactor":glow.iter().map(|x|(x/strength).max(0.)).collect::<Vec<_>>(),"doubleSided":m["both"]});
        if strength > 1. {
            emissive_ext = true;
            desc["extensions"] =
                json!({"KHR_materials_emissive_strength":{"emissiveStrength":strength}})
        }
        if m["emitTex"].is_number() {
            desc["emissiveTexture"] = json!({"index":1})
        }
        if m["blend"] == true {
            desc["alphaMode"] = json!("BLEND")
        } else if m["cut"].as_f64().unwrap() > 0. {
            desc["alphaMode"] = json!("MASK");
            desc["alphaCutoff"] = m["cut"].clone();
        }
        let mut idx = Vec::with_capacity(group.len() * 3);
        let mut seen = HashMap::new();
        let mut lo = Vec3::splat(f32::INFINITY);
        let mut hi = Vec3::splat(f32::NEG_INFINITY);
        let start = bin.len();
        for f in group {
            for (v, uv) in f.v.iter().zip(f.uv) {
                lo = lo.min(v.pos);
                hi = hi.max(v.pos);
                let uv = uv / res as f32;
                let fields = [
                    v.pos.x, v.pos.y, v.pos.z, v.normal.x, v.normal.y, v.normal.z, uv.x, uv.y,
                    v.wind,
                ]
                .map(f32::to_bits);
                let next = seen.len();
                idx.push(*seen.entry(fields).or_insert_with(|| {
                    for bits in fields.into_iter().take(if has_wind { 9 } else { 8 }) {
                        bin.extend(bits.to_le_bytes())
                    }
                    next
                }));
            }
        }
        let view = views.len();
        let a = access.len();
        views.push(json!({"buffer":0,"byteOffset":start,"byteLength":bin.len()-start,"byteStride":if has_wind{36}else{32},"target":34962}));
        access.push(json!({"bufferView":view,"componentType":5126,"count":seen.len(),"type":"VEC3","min":lo.to_array(),"max":hi.to_array()}));
        access.push(json!({"bufferView":view,"byteOffset":12,"componentType":5126,"count":seen.len(),"type":"VEC3"}));
        access.push(json!({"bufferView":view,"byteOffset":24,"componentType":5126,"count":seen.len(),"type":"VEC2"}));
        let mut attributes = json!({"POSITION":a,"NORMAL":a+1,"TEXCOORD_0":a+2});
        if has_wind {
            attributes["_WINDWEIGHT"] = json!(access.len());
            access.push(json!({"bufferView":view,"byteOffset":32,"componentType":5126,"count":seen.len(),"type":"SCALAR"}));
        }
        let indices = access.len();
        let small = seen.len() < 65536;
        views.push(json!({"buffer":0,"byteOffset":bin.len(),"byteLength":idx.len()*if small{2}else{4},"target":34963}));
        access.push(json!({"bufferView":view+1,"componentType":if small{5123}else{5125},"count":idx.len(),"type":"SCALAR"}));
        for n in idx {
            if small {
                bin.extend((n as u16).to_le_bytes())
            } else {
                append(&mut bin, n)
            }
        }
        pad(&mut bin, 0);
        prim.push(json!({"attributes":attributes,"indices":indices,"material":mats.len()}));
        mats.push(desc);
    }
    let mut root = json!({"asset":{"version":"2.0","generator":"PropFoundry / fantasy-mesh"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],
 "meshes":[{"primitives":prim}],"materials":mats,"textures":textures,"images":images,"bufferViews":views,"accessors":access,"buffers":[{"byteLength":bin.len()}]});
    if emissive_ext {
        root["extensionsUsed"] = json!(["KHR_materials_emissive_strength"])
    }
    let mut js = serde_json::to_vec(&root)?;
    pad(&mut js, b' ');
    let mut out = b"glTF".to_vec();
    for n in [2, 28 + js.len() + bin.len(), js.len()] {
        append(&mut out, n)
    }
    out.extend(b"JSON");
    out.extend(js);
    append(&mut out, bin.len());
    out.extend(b"BIN\0");
    out.extend(bin);
    fs::write(dir.join("work/baked.glb"), out)?;
    Ok(())
}
