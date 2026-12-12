//! Native MSVC resources. Write the small numeric-ID subset of the Win32
//! .res format directly so offline builds need neither rc.exe nor an SDK path.
use std::{env, fs, path::PathBuf};

#[path = "build/windows_icon.rs"]
mod windows_icon;

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    println!("cargo:rerun-if-changed=build/windows_icon.rs");
    println!("cargo:rerun-if-changed=src/art/icon.rs");
    if env::var("CARGO_CFG_TARGET_OS").as_deref() != Ok("windows")
        || env::var("CARGO_CFG_TARGET_ENV").as_deref() != Ok("msvc")
    {
        return;
    }

    let mut resources = Vec::new();
    // A Win32 .res begins with an empty record, followed by DWORD-aligned
    // entries. Icon bitmaps and their directory are separate resource types.
    resource(&mut resources, 0, 0, &[]);
    windows_icon::embed(&mut resources);
    resource(&mut resources, 16, 1, &version_info());

    let path = PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("tideglass.res");
    fs::write(&path, resources).expect("write Windows icon and version resources");
    println!("cargo:rustc-link-arg-bin=rustcraft={}", path.display());
}

fn words(out: &mut Vec<u8>, values: &[u16]) {
    out.extend(values.iter().flat_map(|v| v.to_le_bytes()));
}

fn dwords(out: &mut Vec<u8>, values: &[u32]) {
    out.extend(values.iter().flat_map(|v| v.to_le_bytes()));
}

fn align(out: &mut Vec<u8>) {
    out.resize(out.len().next_multiple_of(4), 0);
}

fn resource(out: &mut Vec<u8>, kind: u16, id: u16, data: &[u8]) {
    dwords(out, &[data.len() as u32, 32]);
    words(out, &[0xffff, kind, 0xffff, id]);
    dwords(out, &[0]); // DataVersion
    let flags = match kind {
        0 => 0,
        16 => 0x0030, // Moveable, pure
        _ => 0x1030,  // Also discardable
    };
    words(out, &[flags, if kind == 0 { 0 } else { 0x0409 }]);
    dwords(out, &[0, 0]); // Version, Characteristics
    out.extend(data);
    align(out);
}

fn wide(text: &str) -> Vec<u8> {
    text.encode_utf16()
        .chain([0])
        .flat_map(u16::to_le_bytes)
        .collect()
}

// VERSIONINFO is a tree. Text values count UTF-16 code units including
// the terminator, while binary values and total lengths count bytes.
fn node(key: &str, text: bool, value: &[u8], children: &[Vec<u8>]) -> Vec<u8> {
    let mut bytes = Vec::new();
    let len = if text { value.len() / 2 } else { value.len() };
    words(&mut bytes, &[0, len as u16, u16::from(text)]);
    bytes.extend(wide(key));
    align(&mut bytes);
    bytes.extend(value);
    for child in children {
        align(&mut bytes);
        bytes.extend(child);
    }
    let length = bytes.len() as u16;
    bytes[..2].copy_from_slice(&length.to_le_bytes());
    bytes
}

fn version_info() -> Vec<u8> {
    let name = env!("CARGO_PKG_NAME");
    let version = env!("CARGO_PKG_VERSION");
    let fields = [
        ("FileDescription", env!("CARGO_PKG_DESCRIPTION")),
        ("FileVersion", version),
        ("InternalName", name),
        ("OriginalFilename", concat!(env!("CARGO_PKG_NAME"), ".exe")),
        ("ProductName", "rustcraft • Tideglass Islands"),
        ("ProductVersion", version),
    ]
    .map(|(key, val)| node(key, true, &wide(val), &[]));
    let english = node("040904B0", true, &[], &fields);
    let strings = node("StringFileInfo", true, &[], &[english]);
    let translation = node("Translation", false, &[0x09, 0x04, 0xb0, 0x04], &[]);
    let languages = node("VarFileInfo", true, &[], &[translation]);

    // VS_FIXEDFILEINFO stores the same Cargo version as four 16-bit parts.
    let part = |s: &str| u32::from(s.parse::<u16>().unwrap_or(u16::MAX));
    let ms = part(env!("CARGO_PKG_VERSION_MAJOR")) << 16 | part(env!("CARGO_PKG_VERSION_MINOR"));
    let ls = part(env!("CARGO_PKG_VERSION_PATCH")) << 16;
    let mut flags = u32::from(env::var("PROFILE").as_deref() == Ok("debug"));
    if !env!("CARGO_PKG_VERSION_PRE").is_empty() {
        flags |= 2;
    }
    let mut fixed = Vec::new();
    dwords(
        &mut fixed,
        &[
            0xfeef04bd, 0x10000, ms, ls, ms, ls, 0x3f, flags, 0x40004, 1, 0, 0,
            0, // Win32 application, no subtype or timestamp
        ],
    );
    node("VS_VERSION_INFO", false, &fixed, &[strings, languages])
}
