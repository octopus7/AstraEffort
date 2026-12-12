// The scattering colors share one elevation curve with the sun and the ocean.
fn dusk() -> f32 {
    return (1.-smoothstep(0.075,0.47,g.sun.y))*smoothstep(-0.19,0.04,g.sun.y);
}
fn horizon(d: vec3f) -> vec3f {
    let forward = pow(max(0.,dot(d,g.sun.xyz)),4.);
    let clear = mix(vec3f(0.018,0.044,0.11),vec3f(0.44,0.78,1.04),g.sun.w);
    let apricot = mix(vec3f(0.67,0.286,0.33),vec3f(1.48,0.49,0.126),forward);
    return mix(clear,apricot,dusk());
}

fn sun_tint() -> vec3f {
    return mix(vec3f(1.0,0.91,0.76),vec3f(1.,0.437,0.124),dusk());
}

fn cloud_mass(p: vec2f) -> f32 {
    let m = mat2x2f(vec2f(1.62,1.26),vec2f(-1.26,1.62));
    let a = noise(p);
    let b = noise(m*p);
    let c = noise(m*m*p);
    let small = noise(m*m*m*p);
    let wisps = noise(m*m*m*m*p);
    return a*.459+b*.25+c*.162+small*.086+wisps*.043;
}

// The sky and the cloud shadow layer share one translating density field.
// The extra term in the denominator softens the horizon projection.
fn cloud_coords(p: vec3f, dir: vec3f) -> vec2f {
    let altitude=198.;
    let xy=p.xz-vec2f(.5,56.5)+(altitude-p.y)*dir.xz/(max(0.,dir.y)+.077);
    return xy*vec2f(2.53,2.05)/(altitude-41.62) + vec2f(g.eye_time.w*.015,4.066);
}

@fragment fn fs_cloudmask(v:Screen) -> @location(0) f32 {
    let xz=(v.uv-.5)*640.;
    let q=cloud_coords(vec3f(xz.x,32.,xz.y),g.sun.xyz);
    let density=cloud_mass(q)+(g.tuning.z-1.)*.192;
    let soft=smoothstep(.45,.643,density);
    let occlusion=soft*smoothstep(.0,.45,g.tuning.z)*smoothstep(.073,.34,g.sun.y);
    return 1.-.48*occlusion;
}
fn stars(d: vec3f) -> vec3f {
    let uv = d.xz * 135./(0.75+d.y);
    let cell = floor(uv);
    let seed = hash21(cell);
    let point = vec2f(hash21(cell+14.3),hash21(cell+0.14)) * 0.76 + 0.12;
    let r = length(fract(uv)-point);
    let power = (1.-smoothstep(0.025,0.165,r))*smoothstep(.972,.999,seed);
    let scintillation = 0.82+0.18*sin(g.eye_time.w*1.8+seed*520.);
    return mix(vec3f(0.4,0.63,1.),vec3f(1.,.85,.6),point.x)*power*scintillation*2.1;
}
fn storm_tint() -> vec3f {
    return mix(vec3f(.016,.036,.079),vec3f(.166,.294,.45),g.sun.w);
}
fn sky(d: vec3f) -> vec3f {
    let y = clamp(d.y,0.,1.);
    let warm = dusk();
    let top = mix(vec3f(.004,.009,.041),mix(vec3f(.014,.206,.54),vec3f(.046,.121,.35),warm),g.sun.w);
    let sky_mix = 1.-exp(-y*5.5);
    var rgb = mix(horizon(d),top,sky_mix);
    rgb += vec3f(.25,.053,.017)*warm*exp(-abs(y-.17)*10.);
    let s = max(0.,dot(d,g.sun.xyz));
    let m = max(0.,dot(d,-g.sun.xyz));
    let aura = pow(s,10.)*.144 + pow(s,56.)*.45 + pow(s,640.)*1.24;
    rgb += sun_tint()*aura*g.sun.w;
    let disk = smoothstep(.99935,.99948,s);
    rgb += vec3f(10.,8.,5.)*disk*g.sun.w;
    if g.sun.w < 1. && d.y > 0. {
        rgb += (stars(d)*smoothstep(.02,.30,y)
            + vec3f(.4,.61,1.)*(.25*pow(m,50.)+2.6*smoothstep(.9994,.99955,m)))*(1.-g.sun.w);
    }
    if y > .004 {
        // Two drifting strata. A displaced density probe looks toward the sun
        // for shadowed undersides and small rims along the cloud edges.
        let q = cloud_coords(g.eye_time.xyz,d);
        let cumulus = cloud_mass(q);
        let edge = noise(q*13.5+g.eye_time.w*.025)*.035;
        let mass = smoothstep(.552,.591,cumulus+edge + (g.tuning.z-1.)*.192);
        let lit_side = cloud_mass(q+g.sun.xz*.175+.052);
        let bevel = smoothstep(.016,.153,cumulus-lit_side);
        let high = smoothstep(.47,.68,cloud_mass(q*vec2f(.47,3.7)+15.83));
        let density = smoothstep(0.,.35,g.tuning.z)*(mass*.88+high*.112)*smoothstep(.005,.18,y);
        let cloud_shadow = mix(vec3f(.34,.55,.83),vec3f(.49,.174,.21),warm);
        let rim = (1.-smoothstep(.54,.622,cumulus))*(.17+pow(s,4.)*.46);
        let cloud_light = mix(cloud_shadow,sun_tint()*1.77,clamp(.34+bevel*.9-(cumulus-.56)*2.9+rim,0.,1.));
        let cloud = mix(vec3f(.018,.038,.099),cloud_light,g.sun.w);
        rgb = mix(rgb,cloud, density*(1.-.91*pow(s,111.)));
    }
    if g.weather.w>0. {
        let mass=cloud_mass(d.xz/(.22+y)*3.1+vec2f(.054,-.041)*g.eye_time.w);
        let storm=storm_tint()*(1.52-mass*.73-y*.45);
        rgb=mix(rgb,storm,smoothstep(0.,1.,overcast()));
    }
    return rgb;
}
fn atmosphere(rgb: vec3f, p: vec3f, eye: vec3f) -> vec3f {
    let d = normalize(p-eye);
    let dist = max(0.,distance(eye,p)-6.);
    let height_factor = exp(-max(0.,p.y-35.)*.012);
    let alpha = 1.-exp(-(dist*(.00043+.012*overcast())+dist*dist*.0000098)*height_factor*g.tuning.w);
    let forward = pow(max(0.,dot(d,g.sun.xyz)),9.);
    let tint = mix(vec3f(.024,.052,.136),vec3f(.205,.453,.76),g.sun.w);
    let scatter = mix(tint,horizon(d),clamp(.16+forward*.53+dist*.001,0.,1.));
    return mix(rgb,mix(scatter,storm_tint(),overcast()),alpha);
}
@fragment fn fs_sky(v: Screen) -> @location(0) vec4f {
    return vec4f(sky(view_ray(v.uv)),1.);
}
@fragment fn fs_mirror_sky(v: Screen) -> @location(0) vec4f {
    return vec4f(sky(view_ray(v.uv)*vec3f(1.,-1.,1.)),1.);
}
@fragment fn fs_below_sky(v:Screen) -> @location(0) vec4f {
    return vec4f(vec3f(.016,.115,.17)*(.11+.89*g.sun.w),1.);
}
