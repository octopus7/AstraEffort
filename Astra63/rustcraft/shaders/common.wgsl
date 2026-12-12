struct Frame {
    vp: mat4x4<f32>,
    inv_vp: mat4x4<f32>,
    mirrored_vp: mat4x4<f32>,
    near_light: mat4x4<f32>,
    far_light: mat4x4<f32>,
    lens: mat4x4<f32>,
    lens_position: vec4f,
    lens_axis: vec4f,
    eye_time: vec4f,
    sun: vec4f,
    light: vec4f,
    viewport: vec4f,
    // Final display width/height, UI anchoring mode, drying time fraction.
    display: vec4f,
    selected: vec4f,
    environment: vec4f,
    // Wave strength, clarity, cloud amount, haze.
    tuning: vec4f,
    // Portable light (radiance) and rain intensity.
    weather: vec4f,
    surface: vec4f,
    waves: array<vec4f,8>,
    impacts: array<vec4f,8>,
}
@group(0) @binding(0) var<uniform> g: Frame;
@group(0) @binding(1) var tiles: texture_2d_array<f32>;
@group(0) @binding(2) var point_sampler: sampler;
@group(0) @binding(3) var lights: texture_3d<f32>;
@group(0) @binding(4) var bilinear: sampler;
@group(0) @binding(5) var roofs: texture_2d<u32>;

struct Screen {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
}
@vertex fn vs_full(@builtin(vertex_index) id: u32) -> Screen {
    let p = vec2f(f32((id<<1u)&2u), f32(id&2u));
    return Screen(vec4f(p*2.-1.,1.,1.), vec2f(p.x,1.-p.y));
}

fn project_uv(clip: vec4f) -> vec2f {
    return clip.xy / clip.w * vec2f(0.5,-0.5) + 0.5;
}
fn unproject(uv: vec2f, z: f32) -> vec3f {
    let p = g.inv_vp * vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),z,1.);
    return p.xyz / p.w;
}

// Find the medium on each side of the moving waterline. The eye can be
// above water even while the lower part of its near plane is already wet.
fn waterline_depth(uv:vec2f) -> f32 {
    let near=unproject(uv,0.)-g.eye_time.xyz;
    return g.surface.z+dot(near.xz,g.surface.xy)-near.y;
}
fn submerged_fraction(uv:vec2f) -> f32 {
    if g.surface.w<=0. {return g.environment.y;}
    let depth=waterline_depth(uv);
    let feather=clamp(.18*g.viewport.w,.00006,.00055);
    return smoothstep(-feather,feather,depth);
}
fn view_ray(uv: vec2f) -> vec3f {
    return normalize(unproject(uv,0.998) - g.eye_time.xyz);
}
fn hash21(p: vec2f) -> f32 {
    var p3 = fract(p.xyx * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}
fn noise(p: vec2f) -> f32 {
    // Construct the four lattice coordinates as integers first. With
    // float offsets a backend can evaluate hash((row-1)+1) and hash(row)
    // with different rounded products. On fast-scrolling water this showed
    // up as moving seams once the noise coordinates reached the thousands.
    let cell = vec2i(floor(p));
    let f = fract(p);
    let u = f*f*(3.-2.*f);
    return mix(mix(hash21(vec2f(cell)), hash21(vec2f(cell + vec2i(1,0))), u.x),
               mix(hash21(vec2f(cell + vec2i(0,1))), hash21(vec2f(cell + vec2i(1))), u.x),u.y);
}

fn cover_at(cell:vec2f) -> u32 {
    let pos = vec2i(cell)+128;
    if any(pos<vec2i(0)) || any(pos>=vec2i(256)) {return 40934u;}
    return textureLoad(roofs,pos,0).r;
}

fn exposed(p:vec3f) -> bool {
    return p.y+.112 >= f32(cover_at(floor(p.xz))&32767u)/256.;
}

// A carried source is very close to the eye. Its direct contribution only
// reaches visible faces and fades well before the 8-block edit range.
fn carried(p: vec3f, n:vec3f) -> vec3f {
    if g.weather.y==0. {return vec3f(0.);}
    let d=g.eye_time.xyz-p;
    let r2=dot(d,d);
    let diffuse=max(0.,dot(n,d)*inverseSqrt(max(.0001,r2)));
    let falloff=(1.-smoothstep(16.,49.,r2))/(1.+.24*r2);
    return g.weather.xyz*falloff*(.40+.60*diffuse);
}

fn overcast() -> f32 {
    return g.weather.w*(1.10-.22*g.weather.w);
}
