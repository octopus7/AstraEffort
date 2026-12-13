// Sky colors share the same horizon and illumination as the field. A ray
// remains stable under camera translation, including at wide aspect ratios.
struct SkyVertex { @builtin(position) clip: vec4f, @location(0) ray: vec3f }
@group(1) @binding(4) var cumulus: texture_2d<f32>;
@group(1) @binding(5) var horizonSampler: sampler;

@vertex fn sky_vs(@builtin(vertex_index) i: u32) -> SkyVertex {
    let xy=vec2f(f32(i%2u)*4.-1.,f32(i/2u)*4.-1.);
    let r=cam.inv*vec4f(xy,.8,1.);
    return SkyVertex(vec4f(xy,1.,1.),r.xyz-r.w*cam.eye.xyz);
}

fn stars(dir: vec3f, scale: f32, density: f32) -> f32 {
    let p=dir.xz*scale/(1.+max(0.,dir.y));
    let cell=floor(p);
    let id=hash(cell);
    let delta=fract(p)-vec2f(hash(cell-19.),hash(cell+41.))*.6-.2;
    let radius=dot(delta,delta);
    let intensity=.81+.19*sin(cam.sunlit.w*(1.4+id)+id*410.);
    return step(density,id)*intensity*(exp(-126.*radius)+.115*exp(-20.*radius));
}

fn cloud_coverage(uv: vec2f) -> f32 {
    let warp=vec2f(noise(uv*2.4),noise(uv*2.6+5.))*0.32;
    let bulk=fbm(uv+warp);
    let folds=abs(noise(uv*9.2+warp)-.5);
    return bulk-.073*folds;
}

fn billows(ray:vec3f, uv:vec2f, front:f32) -> vec4f {
    let drift=cam.motion.y;
    let air=uv.x*6.283185;
    let edge=vec2f(cos(air),sin(air))*37.+uv.y*vec2f(31.,67.);
    let curl=vec2f(fbm(edge+drift*.025),fbm(edge.yx*.68-drift*.015));
    let fold=(curl-.5)*vec2f(.0032,.017);
    let nd=textureSampleLevel(cumulus,horizonSampler,uv+fold,0.);
    let tangent=normalize(vec3f(-ray.z,0.,ray.x));
    let up=cross(tangent,ray);
    let g=nd.rg*2.-1.;
    let normal=normalize(tangent*g.x+up*g.y-ray*sqrt(max(0.,1.-dot(g,g))));
    let day=cam.solar.w;
    let glow=cam.lunar.w;
    let heavy=cam.horizon.w;
    let facing=clamp(dot(cam.key.xyz,ray),0.,1.);
    let light=normalize(cam.key.xyz+vec3f(-.21,.37,0.));
    let top=smoothstep(.10,.40,ray.y);
    let relief=dot(normal,light);
    let silver=pow(1.-nd.b,3.)*pow(facing,3.);
    let rim=mix(vec3f(.48,.6,.88),vec3f(1.055,1.024,.988),day);
    let crest=mix(rim,vec3f(1.28,.831,.48),glow);
    let cloudShade=mix(vec3f(.665,.784,.969),vec3f(.646,.529,.741),glow);
    let shadow=mix(cam.fog.rgb*.865,cloudShade,day*.82);
    let fill=clamp(.43*relief+.22*top+.12*nd.b+.12*(curl.x-.45),0.,1.);
    let shade=mix(shadow,crest,.42*fill+.43*smoothstep(.12,.44,fill)+.26*smoothstep(.43,.74,fill));
    let moonlit=mix(cam.zenith.rgb*1.15,cam.fog.rgb*1.07,.34+.57*fill);
    let cloud=mix(moonlit,shade,day+glow*(1.-day));
    let body=mix(cloud,cam.fog.rgb*.92,heavy*.82);
    let tint=body+crest*silver*(.105+.42*glow);
    let opacity=smoothstep(.015,.66,nd.a)*front*smoothstep(.054,.145,ray.y);
    return vec4f(tint,opacity);
}

@fragment fn sky_fs(in: SkyVertex) -> @location(0) vec4f {
    let ray=normalize(in.ray);
    let h=max(0.,ray.y);
    let day=cam.solar.w;
    let dusk=cam.lunar.w;
    let over=cam.horizon.w;
    let sunCos=clamp(dot(ray,cam.solar.xyz),0.,1.);
    let moonCos=clamp(dot(ray,cam.lunar.xyz),0.,1.);
    let solar=vec3f(1.,.93,.76)*day+vec3f(.48,.18,.02)*dusk;
    let curve=pow(smoothstep(.0,.76,h),.51);
    var sky=mix(cam.horizon.rgb,cam.zenith.rgb,curve);
    let ribbon=pow(1.-abs(clamp(h*4.8-1.,-1.,1.)),1.8);
    sky+=vec3f(.12,.018,.03)*ribbon*dusk;
    sky+=vec3f(.5,.24,.042)*pow(sunCos,8.)*dusk*(1.-over);
    sky+=solar*(.22*pow(sunCos,16.)+.46*pow(sunCos,268.))*(1.-over);
    sky+=vec3f(.24,.51,.88)*(.32*pow(moonCos,42.)+.64*pow(moonCos,575.))*cam.zenith.w;
    if cam.zenith.w>.005 {
        let starsColor=vec3f(.78,.873,1.)*(stars(ray,68.,.944)+stars(ray,148.,.962)*.45);
        sky+=starsColor*cam.zenith.w*smoothstep(.10,.39,h);
        let lunar=1.-smoothstep(.0275,.029,length(ray-cam.lunar.xyz));
        let craters=fbm(ray.xy*94.+ray.zy*15.);
        sky=mix(sky,vec3f(.95,1.07,1.18)*(.78+.31*craters),lunar*cam.zenith.w);
    }
    let disk=1.-smoothstep(.032,.034,length(ray-cam.solar.xyz));
    sky+=disk*vec3f(1.65,1.34,.91)*smoothstep(-.12,.04,cam.solar.y);
    let azimuth=atan2(ray.x,-ray.z)*.15915494;
    let altitude=asin(clamp(h,0.,1.))*.95492966;
    let back=billows(ray,vec2f(azimuth+.37-cam.motion.y*.000113,altitude*1.64),.49);
    let fore=billows(ray,vec2f(azimuth-cam.motion.y*.000259,altitude),.97);
    sky=mix(sky,back.rgb,back.a);
    sky=mix(sky,fore.rgb,fore.a);
    let breeze=cam.motion.y*vec2f(-.006,.002);
    let uv=ray.xz*2.5/(.45+h)+breeze+vec2f(5.,12.);
    let den=cloud_coverage(uv);
    let cutoff=.53-.235*cam.weather.x;
    let cover=smoothstep(cutoff-.083,cutoff+.092,den)*smoothstep(.01,.125,h)*(.09+.91*over);
    let lit=smoothstep(-.05,.24,den-cloud_coverage(uv+cam.key.xz*.129+vec2f(.03,-.08)));
    let edge=1.-smoothstep(0.,.124,den-cutoff);
    var shadow=mix(cam.fog.rgb,cam.zenith.rgb,.26+over*.41);
    shadow*=.84+.12*day;
    let white=mix(cam.sunlit.rgb*vec3f(1.,1.02,1.12),vec3f(1.21,.76,.51),dusk*.63);
    let cap=mix(white,cam.horizon.rgb,over*.72)*(.65+.42*day);
    var cloud=mix(shadow,cap,clamp(lit*.69+edge*.47+noise(uv*5.)*.20,0.,1.));
    cloud+=solar*pow(sunCos,6.)*edge*.36*(1.-over);
    sky=mix(sky,cloud,cover);
    let veil=cam.weather.z*(.96-.57*smoothstep(.065,.41,h));
    return vec4f(radiance(mix(sky,cam.fog.rgb,veil)),0.);
}
