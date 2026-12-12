// Paired with lighting::Illumination. Light values are in scene-linear
// space until the tone map, while paper and text are in display colours.
struct Illumination {
    indirect:vec4f, direct:vec4f, specular:vec4f,
    top:vec4f, bottom:vec4f,
}
// Every fragment invocation sees its own preset. Geometry and transparency
// use the flat camera index. Full-screen passes derive it from the output
// pixel so a lamp or the paper of one cell never recolours the others.
var<private> env:Illumination;
fn illumination(slot:u32)->Illumination{
    if(f.grid.z>0. && slot<4u){return f.studies[slot];}
    return f.light;
}
fn tile_at(px:vec2f)->u32{
    if(f.grid.z<=0.){return 4u;}
    let cell=floor((px-f.grid.xy)/f.grid.zw);
    if(any(cell<vec2f(0.)) || any(cell>=vec2f(2.))){return 4u;}
    return u32(cell.x+2.*cell.y);
}
fn tile_origin(slot:u32)->vec2f{
    return f.grid.xy+f.grid.zw*vec2f(f32(slot%2u),f32(slot/2u));
}
fn studio_paper(uv:vec2f,rig:Illumination)->vec3f{
    let d=dot(uv-0.5,uv-0.5);
    if(rig.top.w==0.){
        return rig.top.rgb+0.012*(0.68-uv.y)-0.013*d;
    }
    let grad=mix(rig.top.rgb,rig.bottom.rgb,smoothstep(0.013,1.,uv.y));
    let center=vec2f(0.51,0.49);
    let r=(uv-center)*vec2f(1.11,1.38);
    let pool=exp(-3.8*dot(r,r));
    let tint=normalize(rig.bottom.rgb);
    return grad+tint*(rig.top.a*pool-rig.bottom.a*d);
}

// A soft reflection on the paper immediately under a luminous object.
// Occlusion by other parts is approximated by the regular depth test.
fn receiver(cam:Camera,p:vec3f,occlusion:f32,fade:f32,mode:i32)->vec3f{
    let tint=vec3f(1.1,1.,0.85);
    let ink=1.-occlusion*tint;
    if(env.top.w==0.){return ink;}
    let shadow=occlusion*tint*mix(env.top.xyz,env.bottom.xyz,0.5);
    var spill=vec3f(0.);
    if(cam.source.w>0. && mode==0){
        let delta=(p-cam.source.xyz)/cam.source.w;
        let gain=max(env.specular.w-1.,0.);
        let reach=exp(-0.229*dot(delta,delta));
        spill=local_energy(cam)*reach*0.171*fade*gain;
    }
    return 1.-shadow+spill;
}

fn sky_energy()->vec3f{
    return mix(env.specular.rgb,env.direct.rgb,0.29);
}

fn edge_light(sun:vec3f,n:vec3f,rim:f32,vis:f32,base:vec3f)->vec3f{
    let colour=normalize(env.direct.rgb);
    let scatter=vis*rim*max(0.,dot(n,sun));
    let moon=smoothstep(0.2,0.8,1.-env.top.r);
    let edge=vec3f(0.16,0.437,0.774)*moon*rim*(0.138+0.48*vis)*(0.356+0.644*base);
    return colour*(0.022+0.624*scatter)*base*env.top.w*2.31+edge;
}

// Downsample and isolate highlights before a wide blur. The paper's
// coverage is zero. It cannot be mistaken for a bright light source.
@group(0) @binding(11) var radiance_map:texture_2d<f32>;
@fragment fn gather_light(h:Fullscreen)->@location(0) vec4f{
    let px=h.uv*f.screen.xy/f.controls.x;
    let slot=tile_at(px);
    if(f.grid.z>0. && slot>=4u){return vec4f(0.);}
    var influence=0.;
    for(var j=0u;j<8u;j++){
        if(slot<4u && j!=slot){continue;}
        let lamp=f.lamps[j];
        let radius=distance(px,lamp.xy)/max(0.5,lamp.z);
        influence=max(influence,lamp.w*(1.-smoothstep(0.55,1.42,radius)));
    }
    if(influence<0.001){return vec4f(0.);}
    var glow=vec3f(0.);
    let step=vec2f(1.37*f.controls.x)/f.screen.xy;
    for(var j=-1;j<=1;j++){
        for(var i=-1;i<=1;i++){
            let location=h.uv+vec2f(f32(i),f32(j))*step;
            if(slot<4u && tile_at(location*f.screen.xy/f.controls.x)!=slot){continue;}
            let sample=textureSampleLevel(beauty,linear_filter,location,0.);
            let light=sample.rgb;
            let intensity=dot(light,vec3f(0.243,0.559,0.198));
            let gate=smoothstep(0.591,0.946,intensity)*smoothstep(0.66,1.,sample.a);
            glow+=light*light*gate;
        }
    }
    return vec4f(glow*influence/9.,1.);
}
fn halo(uv:vec2f,slot:u32,gain:f32)->vec3f{
    let ratio=f.controls.w;
    let texel=vec2f(1.)/vec2f(textureDimensions(radiance_map));
    let radius=max(0.87,f.screen.y/f.controls.x*0.00246)*ratio;
    var color=textureSampleLevel(radiance_map,linear_filter,uv,0.).rgb*0.148;
    for(var j=0;j<20;j++){
        let a=f32(j)*2.399963;
        let d=(f32(j)+0.5)/20.;
        let offset=vec2f(cos(a),sin(a))*texel*(1.8*d*radius);
        if(slot<4u && tile_at((uv+offset)*f.screen.xy/f.controls.x)!=slot){continue;}
        color+=textureSampleLevel(radiance_map,linear_filter,uv+offset,0.).rgb*(1.-0.73*d)*0.067;
    }
    return color*gain;
}
