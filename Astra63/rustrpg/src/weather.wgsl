// A periodic volume follows the lens. Particle positions are in world space:
// looking around never rotates the rain or glues a snowflake to the screen.
struct Droplet {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) tint: vec4f,
    @location(2) @interpolate(flat) kind: u32,
}
fn wrap_volume(p: vec3f, size: vec3f) -> vec3f {
    let d=p-cam.eye.xyz;
    return cam.eye.xyz+d-round(d/size)*size;
}
@vertex fn weather_vs(@builtin(vertex_index) vertex:u32, @builtin(instance_index) id:u32) -> Droplet {
    let corners=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(1.,1.),vec2f(-1.,1.),vec2f(-1.,-1.));
    let uv=corners[vertex];
    let grid=vec2f(f32(id%173u),f32(id/173u));
    let rnd=vec3f(hash(grid+1.),hash(grid.yx+79.),hash(grid+131.));
    let k=hash(grid.yx+vec2f(-27.,41.));
    let phase=k*6.283185;
    let t=cam.sunlit.w;
    let drift=cam.motion.x;
    let day=cam.solar.w;
    var span=vec3f(43.,16.,43.);
    var width=.0095;
    var axis=vec3f(.021,-.139,.004);
    var pos=vec3f(0.);
    var tint=vec3f(.76,.879,.996);
    var alpha=.0;
    var kind=0u;

    if id<12800u {
        pos=rnd*span+vec3f(1.36*drift,-t*(11.2+3.9*k),.28*drift);
        axis*=.77+k*.53;
        width*=.72+k*.46;
        alpha=cam.weather.y*.53;
    } else if id<19800u {
        kind=1u;
        span=vec3f(35.,18.,35.);
        pos=rnd*span + vec3f(.94*drift+.26*sin(t*1.67+phase),-t*(1.05+.79*k),.3*drift+.36*sin(t*1.82+rnd.x*13.));
        width=.014+k*.029;
        tint=vec3f(.967,1.,1.09);
        alpha=cam.weather.w*.86;
    } else {
        kind=2u;
        span=vec3f(33.,9.,33.);
        pos=rnd*span+vec3f(.26*drift+sin(t*1.07+phase)*.46,sin(t*1.58+phase)*.24,.18*drift+sin(t*.91+rnd.z*17.)*.41);
        let pulse=.5+.5*sin(t*(.88+k*1.78)+phase);
        width=(.035+.052*k)*mix(1.4,.63,day);
        tint=mix(vec3f(1.36,1.23,.42),vec3f(1.13,1.02,.73),day);
        alpha=(.27+.84*pulse*pulse)*(1.-cam.horizon.w)*mix(1.,.49,day);
    }
    let center=wrap_volume(pos,span);
    let d=cam.eye.xyz-center;
    let dist=length(d);
    let eye=d/max(.002,dist);
    let across=normalize(cross(eye,select(axis,vec3f(0.,1.,0.),kind!=0u))+vec3f(.0001,0.,0.));
    if kind!=0u {
        axis=normalize(cross(eye,across))*width;
    }
    let rel=abs(d/span);
    alpha*=1.-smoothstep(.34,.498,max(max(rel.x,rel.y),rel.z));
    alpha*=smoothstep(.8,2.6,dist)*smoothstep(-.23,.03,center.y)*(1.-smoothstep(11.,22.,dist));
    let pixel=center+across*(uv.x*width)+axis*uv.y;
    let clip=cam.view*vec4f(pixel,1.);
    let screenRadius=length(clip.xy/max(.1,clip.w));
    if kind!=2u {
        // Keep precipitation present near the player but subordinate to attack warnings.
        alpha*=.5+.5*smoothstep(.08,.57,screenRadius);
        tint*=.61+.39*day;
    }
    return Droplet(clip,uv,vec4f(tint,alpha),kind);
}
@fragment fn weather_fs(in:Droplet)->@location(0) vec4f {
    let r2=dot(in.uv,in.uv);
    var mask=(1.-smoothstep(.12,1.,r2));
    if in.kind==0u {
        mask*=.94+.6*in.uv.y;
    } else if in.kind==2u {
        mask=.89*exp(-r2*33.)+.19*exp(-4.6*r2);
    }
    return vec4f(radiance(in.tint.rgb),mask*in.tint.a);
}

// Fog collects lower in the valley. Integrate two moving layers between the
// eye and the surface so a distant canopy can emerge above the ground fog.
fn valley_mist(p:vec3f,dist:f32)->f32 {
    let thick=cam.weather.z;
    if thick<.015 || dist<4. {return 1.;}
    let breeze=cam.motion.x*vec2f(.071,.018);
    let samplePoint=mix(cam.eye.xyz,p,.71);
    let low=noise(samplePoint.xz*.127-breeze+samplePoint.y*.19);
    let curl=noise(p.xz*.29-breeze*1.43+low*.64);
    let slope=max(0.,samplePoint.y);
    let mixHeight=1.28+2.85*low+.79*curl;
    let above=smoothstep(mixHeight-.5,mixHeight+4.08,slope);
    let vein=smoothstep(.27,.87,low*.73+curl*.41);
    let bank=mix(.67,1.35,vein)+.19*(1.-smoothstep(.52,2.7,slope));
    let high=.32+.14*low;
    let envelope=smoothstep(4.,12.,dist);
    return mix(1.,mix(bank,high,above),envelope*thick);
}

// Widening water rings, tied to the surface rather than to screen UVs.
fn droplets(uv:vec2f) -> f32 {
    let id=floor(uv);
    let center=vec2f(hash(id+12.),hash(id+37.))*.32+.34;
    let d=length(fract(uv)-center);
    let t=fract(cam.sunlit.w*1.86+hash(id));
    let rim=1.-smoothstep(.006,.031,abs(d-.32*sqrt(t)));
    return (1.-t)*(rim+.41*exp(-d*d*155.))*.50*step(.49,hash(id+96.));
}
fn wet_surface(p:vec3f,n:vec3f,eye:vec3f,base:vec3f,terrain:bool,dist:f32) -> vec3f {
    let wet=cam.motion.z;
    let basin=noise(p.xz*.57)+.13*noise(p.xz*1.9)+.054*noise(p.xz*6.1);
    let pool=smoothstep(.59,.674,basin-.24*(1.-wet));
    let variation=.96+.04*noise(p.xz*21.);
    let spec=pow(max(dot(reflect(-eye,n),cam.key.xyz),0.),26.);
    let fres=pow(max(0.,1.-abs(dot(eye,n))),3.);
    let tint=mix(cam.fog.rgb,cam.horizon.rgb,.32)*variation;
    let strength=select(.15,.25+.67*pool,terrain);
    var rgb=base*mix(vec3f(1.),vec3f(.68,.78,.86),wet);
    rgb=mix(rgb,tint,wet*strength*(.14+.6*fres));
    rgb+=vec3f(.68,.83,.95)*spec*strength*wet*.36*(.40+.6*cam.solar.w);
    if terrain && dist<16. {
        // The grass stays above the shallow pools. Sample the moving sky
        // gradient in the reflected view direction, rippled by local wind.
        let reach=1.-smoothstep(9.,16.,dist);
        let drift=cam.motion.x*vec2f(.58,.13);
        let gust=noise(p.xz*vec2f(1.6,9.2)-drift)-.5;
        let normal=normalize(mix(n,vec3f(.017*gust,1.,.045*gust),pool));
        let ray=reflect(-eye,normal);
        let washed=mix(cam.horizon.xyz,cam.zenith.xyz,smoothstep(.04,.78,ray.y));
        let uv=ray.xz*2.5/(.45+max(0.,ray.y))+cam.motion.y*vec2f(-.006,.002)+vec2f(5.,12.);
        let cloud=noise(uv)+.31*noise(uv*4.6);
        let moon=pow(max(dot(ray,cam.lunar.xyz),0.),146.)*cam.zenith.w;
        let sun=pow(max(dot(ray,cam.solar.xyz),0.),172.)*cam.key.w*cam.solar.w;
        let reflected=washed*(.51+.35*cloud+.19*gust)+vec3f(.6,.79,1.)*moon*.54+vec3f(1.2,.884,.49)*sun;
        let edge=1.-smoothstep(.004,.039,abs(basin-.629-.24*(1.-wet)));
        rgb=mix(rgb,reflected,reach*wet*pool*(.22+.37*fres));
        rgb+=washed*wet*reach*edge*.064;
        if cam.weather.y>.01 {
            let ripple=droplets(p.xz*1.5)+droplets(p.xz*2.15+23.)*.64;
            rgb+=cam.horizon.rgb*(cam.weather.y*ripple*(.154+.94*pool)*reach);
        }
    }
    return rgb;
}
fn snow_cover(p:vec3f,n:vec3f,base:vec3f,lit:vec3f,terrain:bool) -> vec3f {
    let snow=cam.motion.w;
    let drift=noise(p.xz*1.4+p.yy*.56)*.51+noise(p.xz*6.2)*.19;
    let amount=select(n.y*.74, .57, terrain)+drift;
    let cover=smoothstep(1.42-snow,1.76-snow,amount);
    let cold=mix(vec3f(.73,.85,1.),vec3f(1.04,1.04,1.05),drift);
    var powder=lit*cold;
    if terrain {
        let dist=distance(cam.eye.xyz,p);
        let detail=1.-smoothstep(4.,13.,dist);
        let grain=noise(p.xz*vec2f(12.4,23.1));
        let flakes=smoothstep(.874,.99,grain);
        let driftLine=smoothstep(.19,.83,noise(p.xz*vec2f(1.7,5.1)+drift));
        powder*=.958+.065*driftLine+.067*detail*(grain-.44);
        powder+=vec3f(.074,.082,.092)*flakes*detail*(.51+.49*cam.solar.w);
    }
    return mix(base,powder,cover);
}
