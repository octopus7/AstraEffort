@group(1) @binding(0) var near_map: texture_depth_2d;
@group(1) @binding(1) var far_map: texture_depth_2d;
@group(1) @binding(2) var shadow_sampler: sampler_comparison;
@group(1) @binding(3) var lens_map: texture_depth_2d;
@group(1) @binding(4) var cloud_map: texture_2d<f32>;

fn cloud_light_at(p:vec3f) -> f32 {
    if g.sun.y<=.073 || g.tuning.z<=0. {return 1.;}
    let xz=p.xz+(32.-p.y)*g.sun.xz/(g.sun.y+.077);
    let visibility=textureSampleLevel(cloud_map,bilinear,xz/640.+.5,0.).r;
    return mix(visibility,1.,smoothstep(286.,319.,max(abs(xz.x),abs(xz.y))));
}

// Illuminate a surface or a point in the air using the same aperture, range
// and visibility. Perspective visibility changes when a gallery block moves.
fn beacon(p: vec3f) -> vec3f {
    let clip = g.lens*vec4f(p,1.);
    if clip.w<1.65 || clip.w>150. {return vec3f(0.);}
    let q=clip.xy/clip.w;
    let r2=dot(q,q);
    if r2>=1. {return vec3f(0.);}
    let inside = 1.-smoothstep(.33,.995,r2);
    let shape = (.17+.83*exp(-r2*4.9))*inside;
    let depth = clip.z/clip.w - .000024;
    let visibility = textureSampleCompareLevel(lens_map,shadow_sampler,project_uv(clip),depth);
    let color = mix(vec3f(1.,.665,.268),vec3f(.16,.85,1.),g.lens_position.w);
    let flux = (1.-smoothstep(118.,150.,clip.w))/(.39+.00052*clip.w*clip.w);
    return color*(g.lens_axis.w*shape*visibility*flux);
}

// Intersect each view ray with the finite cone before integrating density.
// Clipping both apex and far plane keeps the range bounded even when looking
// directly up the axis. The open cone has exactly one interval in that slab.
fn lens_scatter(eye:vec3f, dir:vec3f, limit:f32) -> vec3f {
    let w = eye-g.lens_position.xyz;
    let a = g.lens_axis.xyz;
    let slope = dot(a,dir);
    let along = dot(w,a);
    var low=0.;
    var high=min(limit,336.);
    if abs(slope)>.00001 {
        let t0=(1.65-along)/slope;
        let t1=(150.-along)/slope;
        low=max(low,min(t0,t1));
        high=min(high,max(t0,t1));
    } else if along<1.65 || along>150. {
        return vec3f(0.);
    }
    if low>=high {return vec3f(0.);}
    let k = 1.029;
    let aa = 1.-k*slope*slope;
    let bb = dot(w,dir)-k*along*slope;
    let cc = dot(w,w)-k*along*along;
    let disc = bb*bb-aa*cc;
    if abs(aa)<.00001 {
        if bb<0. {low=max(low,-cc/(2.*bb));}
        else if bb>0. {high=min(high,-cc/(2.*bb));}
        else if cc>0. {return vec3f(0.);}
    } else if disc>0. {
        let t0=(-bb-sqrt(disc))/aa;
        let t1=(-bb+sqrt(disc))/aa;
        if aa>0. {
            low=max(low,t0);
            high=min(high,t1);
        } else if slope>0. {
            low=max(low,t0);
        } else {
            high=min(high,t1);
        }
    } else if aa>0. {return vec3f(0.);}
    if low>=high {return vec3f(0.);}
    let stride = (high-low)/14.;
    var fog = vec3f(0.);
    for (var i=0; i<14; i++) {
        let t = low+(f32(i)+.5)*stride;
        fog += beacon(eye+dir*t)*exp(-t*.013);
    }
    let integrated=fog*stride*.055;
    // Bound the forward peak when the light sweeps over the viewer.
    return integrated/(1.+max(integrated.r,integrated.b)*1.65);
}
