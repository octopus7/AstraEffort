// Tangent of the same travelling waves that drive floating props on CPU.
fn swell(xz:vec2f,t:f32)->vec3f{
    var result=vec3f(0.);
    for(var i=0u;i<3u;i++){
        let w=f.waves[i];
        let phase=dot(w.xy,xz)-t*w.z;
        result+=vec3f(sin(phase),w.xy*cos(phase))*w.w;
    }
    return result;
}

fn sea(h:Hit,cam:Camera,n:vec3f,v:vec3f,visibility:f32)->vec3f{
    let p=h.p;
    let t=cam.eye_time.w;
    let height=h.data.x;
    let distance=length(p.xz);
    let q=p.xz-vec2f(0.23,0.16)*t;
    let broad=noise(q*3.2);
    let detail=noise(p.xz*8.14-t*vec2f(0.65,0.5)+broad);
    let ripple=vec3f(broad-0.5,0.,detail-0.5);
    let up=normalize(n+0.148*ripple);
    let flecks=caustics(p.xz+0.063*ripple.xz,t);
    let water=mix(vec3f(0.01,0.218,0.299),vec3f(0.014,0.593,0.509),
        clamp(0.32+1.74*p.y+0.328*broad+0.137*detail,0.,1.));
    let reflected=sky(reflect(-v,up),t);
    let edge=pow(1.-clamp(abs(dot(v,up)),0.,1.),3.);
    let glint=pow(max(dot(normalize(v+cam.sun_span.xyz),up),0.),127.);
    let ring=distance-0.858;
    let wake=sin(23.*ring-t*3.91+3.61*broad);
    let white=1.-smoothstep(0.053,0.293,ring+0.19*(detail-0.62));
    let breakage=smoothstep(0.372,0.89,0.53*detail+0.324*broad+0.21*wake);
    let foam=clamp(white*(0.63+0.61*detail)+breakage*max(0.,1.-ring)+0.47*flecks*breakage,0.,1.);
    let body=mix(water,reflected,0.063+0.23*edge)+flecks*0.097+0.93*glint;
    let crest=mix(body,vec3f(0.92,1.082,1.13),foam);
    if(h.data.y>0.5){
        let deep=vec3f(0.011,0.088,0.148);
        let rays=0.028*noise(p.xz*11.+t*0.153)*height;
        let side=mix(deep,water*0.839,height*height)+rays;
        let edgecap=smoothstep(0.942,1.,height);
        return mix(side,crest,edgecap)*(0.81+0.19*visibility);
    }
    return crest*(0.61+0.39*visibility);
}


// Canvas panels use triangular UVs, with an original rising-sun pennant
// painted in the local coordinates of the larger sail.
fn sailcloth(uv:vec2f,base:vec3f)->vec3f{
    let mainsail=base.r>0.7;
    let seam=min(uv.x,min(uv.y,1.-uv.x-uv.y));
    let stripe=1.-smoothstep(0.025,0.029,abs(uv.y-0.13));
    var color=vec3f(1.,0.929,0.799);
    if(mainsail){
        let p=(uv-vec2f(0.254,0.407))*vec2f(1.,1.385);
        let disc=1.-smoothstep(0.122,0.13,length(p));
        let line=p.y+0.044-0.012*sin(p.x*39.);
        let sea=(1.-smoothstep(0.156,0.169,abs(p.x)));
        let wave=1.-smoothstep(0.012,0.019,min(abs(line+0.036),abs(line+0.085)));
        color=mix(color,vec3f(0.861,0.251,0.122),disc*smoothstep(0.,0.007,line));
        color=mix(color,vec3f(0.075,0.437,0.487),sea*wave);
        color=mix(color,vec3f(0.829,0.233,0.116),stripe);
    }else{
        let wide=1.-smoothstep(0.125,0.136,abs(uv.y-0.31));
        let edge=1.-smoothstep(0.014,0.019,abs(uv.y-0.491));
        color=mix(color,base,max(wide,edge));
        color=mix(color,vec3f(0.076,0.33,0.39),stripe);
    }
    let hem=1.-smoothstep(0.009,0.013,seam);
    let stitch=1.-smoothstep(0.009,0.028,abs(fract(uv.y*10.+0.5)-0.5));
    let thread=0.012*sin(uv.x*921.)+0.009*sin(uv.y*1001.);
    return color*(1.-0.173*hem-0.093*stitch+thread);
}

// Shallow flooded terraces. Reflect a moving sky and vary the colour below
// the simulated ripples. The field material shares the puddle shadow pass.
fn rice_water(p:vec3f,v:vec3f,t:f32)->vec3f {
    let q=p.xz;
    let eddy=noise(q*vec2f(5.9,8.)+vec2f(0.2,-0.107)*t);
    let ring=length(fract(q*1.054)-0.5);
    let a=30.*q.x-27.4*q.y+5.*eddy-3.*t;
    let b=62.*ring-5.9*t;
    let dxz=vec2f(0.04*cos(a)+0.028*eddy,0.073*sin(a)+0.034*cos(b));
    let up=normalize(vec3f(dxz.x,1.,dxz.y));
    let rim=pow(1.-clamp(dot(up,v),0.,1.),2.);
    let sky_color=min(vec3f(1.035),sky(reflect(-v,up),t)*0.86);
    let silt=vec3f(0.164,0.419,0.391)+0.227*noise(q*2.4+0.24*eddy);
    let light=0.09*caustics(q+dxz*0.41,0.75*t);
    return mix(silt,sky_color,0.258+0.342*rim)+light;
}
