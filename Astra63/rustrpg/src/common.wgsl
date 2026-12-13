struct LocalLight {center:vec4f, color:vec4f}
struct Warning {area:vec4f, facing:vec4f}
struct Camera {
    view: mat4x4f, light: mat4x4f, inv: mat4x4f,
    eye: vec4f, screen: vec4f, hero: vec4f,
    key: vec4f, solar: vec4f, lunar: vec4f,
    weather: vec4f, motion: vec4f, zenith: vec4f, horizon: vec4f,
    fog: vec4f, sunlit: vec4f, shade: vec4f,
    contacts: array<vec4f,16>,
    gust:vec4f,
    sparks:array<LocalLight,4>,
    warnings:array<Warning,4>,
    preview:vec4f,
    skin:array<mat4x4f,6>,
    ends:array<mat4x4f,4>,
    legs:array<vec4f,4>,
}
@group(0) @binding(0) var<uniform> cam: Camera;
fn display(rgb:vec3f)->vec3f {
    let c=clamp(rgb,vec3f(0.),vec3f(1.));
    return select(c,pow(c,vec3f(2.2)),cam.screen.z>0.);
}

// Surface palettes are authored in display space. Composite lighting and
// translucent energy in linear light, retaining values above paper white.
fn radiance(c:vec3f)->vec3f {
    return pow(max(c,vec3f(0.)),vec3f(2.2));
}
