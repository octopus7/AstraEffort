struct Camera {
    view: mat4x4f, light: mat4x4f, inv: mat4x4f,
    eye: vec4f, sun: vec4f, screen: vec4f,
}
@group(0) @binding(0) var<uniform> cam: Camera;
@group(1) @binding(0) var shadows: texture_depth_2d;
@group(1) @binding(1) var depthSampler: sampler_comparison;
@group(1) @binding(2) var atlas: texture_2d<f32>;
@group(1) @binding(3) var letterSampler: sampler;
fn display(rgb:vec3f)->vec3f {
    let c=clamp(rgb,vec3f(0.),vec3f(1.));
    return select(c,pow(c,vec3f(2.2)),cam.screen.z>0.);
}
fn hash(p:vec2f)->f32{
    var r=fract(vec3f(p.xyx)*vec3f(.1031,.103,.0973));
    r+=dot(r,r.yzx+33.33);
    return fract((r.x+r.y)*r.z);
}
fn noise(p:vec2f)->f32{
    let i=floor(p);var f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2f(1,0)),f.x),mix(hash(i+vec2f(0,1)),hash(i+1.),f.x),f.y);
}
fn fbm(p:vec2f)->f32 {
    return .51*noise(p)+.26*noise(p*2.07+17.)+.14*noise(p*4.22-4.)+.065*noise(p*8.15)+.025*noise(p*16.5);
}
struct Sky { @builtin(position) clip:vec4f, @location(0) ray:vec3f }
@vertex fn sky_vs(@builtin(vertex_index) i:u32)->Sky {
    let xy=vec2f(f32(i%2u)*4.-1.,f32(i/2u)*4.-1.);
    let r=cam.inv*vec4f(xy,.8,1.);
    return Sky(vec4f(xy,1.,1.),r.xyz-r.w*cam.eye.xyz);
}
@fragment fn sky_fs(in:Sky)->@location(0) vec4f {
    let d=normalize(in.ray);
    let h=max(0.,d.y);
    let p=d.xz/(h+.09)*1.21+vec2f(cam.eye.w*.004,7.);
    let c=fbm(p);
    let cloud=smoothstep(.48,.58,c)*smoothstep(0.,.12,h);
    let light=smoothstep(-.06,.055,fbm(p+vec2f(.05,-.11))-c);
    let sky=mix(vec3f(.78,.91,1.),vec3f(.16,.57,.94),smoothstep(0.,.68,h));
    let vapor=mix(vec3f(.79,.875,1.),vec3f(1.,1.,.98),light);
    let glare=pow(max(dot(d,cam.sun.xyz),0.),14.);
    return vec4f(display(mix(sky,vapor,cloud)+vec3f(.25,.19,.10)*glare),1.);
}
struct Mesh {
    @location(0) pos:vec3f,@location(1) normal:vec3f,@location(2) color:vec4f,
    @location(3) c0:vec4f,@location(4) c1:vec4f,@location(5) c2:vec4f,@location(6) c3:vec4f,
    @location(7) info:vec4f
}
struct Vary {
    @builtin(position) clip:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,
    @location(2) color:vec3f,@location(3) @interpolate(flat) info:vec3f
}
fn position(m:Mesh)->vec3f{
    var p=(mat4x4f(m.c0,m.c1,m.c2,m.c3)*vec4f(m.pos,1.)).xyz;
    let k=m.info.x;
    if k>1.5 && k<4.5 {
        let wave=sin(p.x*1.31+p.z*.69+cam.eye.w*2.6)+.46*sin(p.x*.41-p.z*2.4+cam.eye.w*3.8);
        var weight=m.color.g*.034;
        if k==3. {weight=max(m.pos.y-1.5,0.)*.006;}
        if k==4. {weight=m.pos.y*.1;}
        p.x+=weight*wave;
    }
    return p;
}
@vertex fn shadow_vs(in:Mesh)->@builtin(position) vec4f{
    return cam.light*vec4f(position(in),1.);
}
@vertex fn model_vs(in:Mesh)->Vary {
    let wp=position(in);
    let normal=mat3x3f(in.c0.xyz,in.c1.xyz,in.c2.xyz)*in.normal;
    return Vary(cam.view*vec4f(wp,1.),wp,normal,in.color.rgb,in.info.xyz);
}
fn shadow_at(p:vec3f,n:vec3f)->f32{
    let q=cam.light*vec4f(p+n*.025,1.);
    let uv=q.xy*vec2f(.5,-.5)+.5;
    let f=1.-smoothstep(.448,.49,max(abs(uv.x-.5),abs(uv.y-.5)));
    let texel=.62/3072.;
    var s=0.;
    for (var y=-1; y<=1; y++){
        for (var x=-1; x<=1; x++){
            s+=textureSampleCompareLevel(shadows,depthSampler,uv+vec2f(f32(x),f32(y))*texel,q.z-.00024);
        }
    }
    return mix(1.,s/9.,f);
}
@fragment fn model_fs(in:Vary)->@location(0) vec4f{
    let p=in.p;let k=in.info.x;
    let n=normalize(in.n);
    let view=normalize(cam.eye.xyz-p);
    let dist=distance(cam.eye.xyz,p);
    let lam=dot(n,cam.sun.xyz);
    let lighting=.26*max(lam,0.)+.74*smoothstep(-.1,.19,lam);
    let shadow=shadow_at(p,n);
    let diffuse=mix(vec3f(.68,.73,.84),vec3f(1.08,1.055,.999),lighting*shadow);
    let hemi=clamp(n.y*.5+.5,0.,1.);
    var rgb=in.color*in.info.y*diffuse*(.92+.08*hemi);
    if k==1. || k==2. {
        let slow=noise(p.xz*.28)+.33*noise(p.xz*.85)+.13*noise(p.xz*3.);
        let v=smoothstep(.24,1.25,slow);
        rgb=mix(vec3f(.31,.62,.215),vec3f(.65,.845,.291),v);
        if k==2. {
            rgb*=.69+.25*in.color.r+.172*in.color.g;
            rgb+=vec3f(.08,.048,.025)*(in.color.g-.4);
        } else {
            rgb+=.032*(noise(p.xz*15.)-.55);
        }
        rgb*=mix(vec3f(.52,.71,.72),vec3f(1.),shadow);
    }else if k==3. {
        rgb*=mix(.86,1.07,hemi);
        rgb+=vec3f(.08,.07,.009)*max(lam,0.)*shadow;
    }else if k==5. {
        let fres=pow(1.-abs(dot(n,view)),3.);
        rgb=in.color*mix(vec3f(.76,.78,.89),vec3f(1.01,1.005,.983),lighting*(.54+.46*shadow));
        rgb+=fres*vec3f(.09,.096,.086)*(.32+.68*hemi);
        rgb=mix(rgb,vec3f(1.,.88,.62),in.info.z);
    }else if k==0. {
        rgb*=.964+.067*noise(p.xy*1.6+p.zy*.37);
    }
    let haze=1.-exp(-pow(max(0.,dist-13.)*.0129,1.68));
    rgb=mix(rgb,vec3f(.691,.824,.927),haze*.91);
    return vec4f(display(rgb),1.);
}
struct Paint { @location(0) p:vec3f,@location(1) uv:vec2f,@location(2) color:vec4f }
struct Decal { @builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) color:vec4f }
@vertex fn effect_vs(in:Paint)->Decal{
    return Decal(cam.view*vec4f(in.p,1.),in.uv,in.color);
}
@vertex fn ui_vs(in:Paint)->Decal{
    let xy=in.p.xy/cam.screen.xy*vec2f(2.,-2.)+vec2f(-1.,1.);
    return Decal(vec4f(xy,0.,1.),in.uv,in.color);
}
@fragment fn effect_fs(in:Decal)->@location(0) vec4f{
    return vec4f(display(in.color.rgb),in.color.a);
}
@fragment fn ui_fs(in:Decal)->@location(0) vec4f{
    let mask=textureSample(atlas,letterSampler,in.uv).r;
    return vec4f(display(in.color.rgb),mask*in.color.a);
}
