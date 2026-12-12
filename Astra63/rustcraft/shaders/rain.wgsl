// The two lanes close to a wet surface also leave rings. Their touchdown
// locations come from the same time function in fs_water and vs_rain.
// xy = offset in one world column, z = seconds since impact, w = interval.
fn shower(cell:vec2f, lane:f32, falling:bool) -> vec4f {
    let seed = cell+vec2f(13.81,57.19)*lane;
    let period = 1.15+.58*hash21(seed-124.);
    let age = g.eye_time.w/period+hash21(seed+72.87);
    let id = floor(age)+select(0.,1.,falling && fract(age)*period>=.066);
    let q = seed + vec2f(2.71,18.10)*id;
    let offset = vec2f(hash21(q+.61),hash21(q-5.28));
    return vec4f(.224+offset*.552, fract(age)*period, period);
}
fn rate(cell:vec2f, lane:f32) -> f32 {
    let r=hash21(cell+vec2f(19.65,26.16)*lane+12.59);
    return smoothstep(r-.034,r+.034,g.weather.w)*min(1.,g.weather.w*9.);
}

fn raindrop(p: vec3f) -> vec3f {
    if g.weather.w<=0. || distance(p,g.eye_time.xyz)>19. || !exposed(p) {
        return vec3f(0.);
    }
    let cell = floor(p.xz);
    var bend = vec2f(0.);
    var brim = 0.;
    for (var i=0;i<3;i++) {
        let lane=f32(i);
        let hit=shower(cell,lane,false);
        if hit.z>=.49 {continue;}
        let offset=fract(p.xz)-hit.xy;
        let r=length(offset);
        let crest=r-.535*hit.z;
        let amp=rate(cell,lane)*(1.-smoothstep(.045,.49,hit.z))*exp(-crest*crest*662.);
        bend+=offset/max(.0002,r)*(.112*amp*sin(crest*83.));
        brim=max(brim,amp*smoothstep(.39,1.,cos(crest*89.)));
    }
    let fade = 1.-smoothstep(8.,19.,distance(p,g.eye_time.xyz));
    return vec3f(bend,brim)*fade;
}

struct Streak {
    @builtin(position) position:vec4f,
    @location(0) uv: vec2f,
    @location(1) @interpolate(flat) tint: vec4f,
}
const STRIP=array<vec2f,6>(vec2f(-1.,1.),vec2f(-1.,-1.),vec2f(1.,-1.),
                          vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,1.));
@vertex fn vs_rain(@builtin(vertex_index) vi:u32, @builtin(instance_index) ii:u32) -> Streak {
    let eye = g.eye_time.xyz;
    let cell = floor(eye.xz)+vec2f(f32(ii%64u), f32((ii>>6u)%64u))-32.;
    let lane=f32(ii>>12u);
    let density = rate(cell,lane);
    let hidden = Streak(vec4f(3.,3.,0.,1.),vec2f(0.),vec4f(0.));
    if density<.001 {return hidden;}
    let top = cover_at(cell);
    let h = f32(top&32767u)/256.;
    let hit = shower(cell,lane,true);
    let span = 26.;
    let drop = hit.z<.066 && h>eye.y-12.;
    let v = hit.z/hit.w*span;
    let turn = max(1.,floor((eye.y+13.-h+v)/span));
    let height=select(turn*span-v, .022+.103*sin(hit.z*46.), drop);
    let slant = vec2f(-.041,.016)*min(1.5,g.tuning.x);
    let offset = cell+hit.xy+slant*height;
    let pos=vec3f(offset.x,h+height,offset.y);
    let distance_m=distance(pos,eye);
    if distance_m<.5 || distance_m>30. || !exposed(pos) {return hidden;}
    let uv=STRIP[vi];
    let view=(eye-pos)/distance_m;
    let line=normalize(vec3f(slant.x,1.,slant.y));
    let side=cross(line,view);
    let right=side*inverseSqrt(max(.0001,dot(side,side)));
    let half_width=select(max(.006,distance_m/g.viewport.y*1.14),.024,drop);
    let half_length=select(min(.176,max(.070,distance_m*.063)),.032,drop);
    let center=pos+line*half_length;
    let point=center+half_width*right*uv.x+half_length*line*uv.y;
    let fade=smoothstep(.5,1.43,distance_m)*(1.-smoothstep(15.,30.,distance_m));
    let light=field(pos);
    let sky=mix(vec3f(.19,.33,.58),vec3f(.69,.84,.99),g.sun.w)*(.4+.6*light.x);
    let lamps=vec3f(2.4,.84,.22)*pow(light.y,3.)+vec3f(.1,.8,.98)*pow(light.z,3.);
    let opacity=select(.29,.55,drop)*density*fade;
    return Streak(g.vp*vec4f(point,1.),uv,vec4f(sky+lamps,opacity));
}
@fragment fn fs_rain(v:Streak) -> @location(0) vec4f {
    if submerged_fraction(v.position.xy*g.viewport.zw)>.5 {discard;}
    let a=max(0.,1.-abs(v.uv.x))*(.84-.48*v.uv.y);
    return vec4f(v.tint.rgb,v.tint.a*a);
}
