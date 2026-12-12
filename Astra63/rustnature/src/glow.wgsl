// One small local source per exhibit. Diffuse falloff is evaluated on the
// actual surrounding surfaces. The flame seen through the chimney is a
// projected analytic shape in lamp space, without sorted transparent layers.
fn local_energy(cam:Camera)->vec3f{
    let t=cam.eye_time.w;
    let pulse=0.94+0.048*sin(13.7*t)+0.026*sin(21.8*t+1.2)+0.032*sin(7.35*t);
    return cam.radiance.xyz*mix(1.,pulse,cam.radiance.w)*env.specular.w;
}
fn lantern(cam:Camera,p:vec3f,n:vec3f,eye:vec3f,tint:vec3f)->vec3f{
    let t=cam.eye_time.w;
    let delta=(p-cam.source.xyz)/cam.source.w;
    let right=normalize(vec3f(cam.vp[0].x,cam.vp[1].x,cam.vp[2].x));
    let up=cross(eye,right);
    let y=dot(delta,up);
    let x=dot(delta,right);
    let h=smoothstep(-0.32,0.49,y);
    let shift=(sin(6.9*t-6.*y)+0.55*cos(13.1*t-1.1*y))*0.038*h*h;
    let flick=sin(11.36*t)+0.47*sin(18.46*t);
    let fire=vec2f((x-shift)*(5.7+5.*h),y*(2.7-0.14*flick)+0.09);
    let heat=exp(-dot(fire,fire)*1.52);
    let haze=exp(-3.2*(x*x+y*y*0.51));
    let glow=local_energy(cam);
    let border=pow(1.-abs(dot(eye,n)),2.);
    let facing=clamp(0.42+0.68*n.y,0.,1.);
    let shade=vec3f(0.15,0.205,0.23)+tint*tint*0.47;
    var glass=shade*mix(0.65,1.3,facing);
    let wick=(1.-smoothstep(0.035,0.062,abs(x)))*(1.-smoothstep(-0.245,-0.189,y));
    let foot=(1.-smoothstep(0.14,0.19,abs(x)))*(1.-smoothstep(-0.539,-0.454,y));
    let base=(1.-smoothstep(0.318,0.388,abs(x)))*(1.-smoothstep(-0.619,-0.554,y));
    let ember=vec3f(1.06,0.71,0.19)*haze;
    let flare=vec3f(1.12,1.32,3.7)*smoothstep(0.041,0.81,heat);
    let gradient=0.89+0.12*cos(delta.y*5.31)+0.049*flick;
    glass=mix(glass,vec3f(0.08,0.022,0.009),clamp(glow.r,0.,1.));
    glass+=glow*(ember*gradient+flare)*(1.-border*0.86);
    let holder=max(foot,base);
    let brass=vec3f(0.22,0.123,0.04)*(0.46+0.39*cos(9.3*x));
    glass*=0.69+0.31*smoothstep(0.0,0.26,0.91-abs(delta.y));
    glass=mix(glass,brass+glow*0.072,0.84*holder);
    glass=mix(glass,vec3f(0.092,0.037,0.013)+glow*0.07,0.89*wick);
    let stripe=pow(max(0.,dot(n,normalize(eye-right*1.32+up*0.36))),53.);
    let reflected=reflect(-eye,n);
    let panel=smoothstep(0.911,0.973,dot(reflected,normalize(right*0.963+up*0.17+eye*0.47)));
    glass+=vec3f(0.82,0.91,1.0)*(0.49*stripe+0.14*panel+0.12*border);
    return glass;
}
fn local_light(cam:Camera,p:vec3f,n:vec3f,v:vec3f,base:vec3f)->vec3f{
    let delta=cam.source.xyz-p;
    let d2=dot(delta,delta)/(cam.source.w*cam.source.w);
    let strength=1.0/(0.9+2.7*d2);
    let l=normalize(delta+vec3f(0.,0.000001,0.));
    let spec=pow(max(0.,dot(reflect(-l,n),v)),21.);
    let nl=max(0.,dot(n,l));
    return local_energy(cam)*(base*(0.14+nl)+spec*0.74)*strength;
}

// Globe coordinates rotate with each body and are continuous at longitude 0.
fn globe_paint(d:vec4f,tint:vec3f)->vec3f{
    let dir=normalize(d.xyz);
    let kind=i32(d.w+0.5);
    let uv=vec2f(dir.x+dir.z*0.51,dir.y-dir.z*0.483);
    let large=0.68*noise(uv*2.31)+0.32*noise(dir.zx*2.78);
    let small=noise(uv*6.3+0.61*noise(dir.yz*4.64));
    let fine=noise(uv*17.3);
    if(kind==0){
        return mix(vec3f(0.987,0.312,0.08),vec3f(1.,0.794,0.129),0.7*large+0.3*small);
    }
    if(kind==2){
        let field=0.65*large+0.27*small+0.08*fine;
        let island=smoothstep(0.494,0.526,field);
        let coast=smoothstep(0.371,0.498,field);
        let sea=mix(vec3f(0.056,0.236,0.611),vec3f(0.151,0.709,0.832),coast);
        let land=mix(vec3f(0.791,0.769,0.41),vec3f(0.163,0.526,0.231),smoothstep(0.505,0.621,field));
        let ice=smoothstep(0.74,0.85,abs(dir.y)+0.124*(small-0.5));
        let cloud=smoothstep(0.68,0.88,noise(uv*vec2f(1.58,4.8)+small+0.6*large));
        return mix(mix(sea,land,island),vec3f(0.94,0.96,0.92),max(ice,0.82*cloud));
    }
    if(kind==3){
        let lat=dir.y+0.036*(small-0.5);
        let bands=0.5+0.31*sin(22.*lat)+0.12*sin(41.*lat)+0.068*sin(86.*lat);
        return mix(vec3f(0.718,0.342,0.193),vec3f(0.996,0.828,0.53),bands);
    }
    return tint*(0.698+0.443*large+0.14*small+0.069*fine);
}

// Wax and scattered speckles on the epidermis. Use local texture
// coordinates so the pigment follows both wind and the full rotation.
fn fruit_skin(uv:vec2f,c:vec3f)->vec3f{
    let p=vec2f(uv.x*2.,uv.y);
    let t=uv.y;
    let wash=0.32*noise(p*3.)+0.48*noise(p*7.)+0.2*noise(p*29.);
    let cell=p*vec2f(76.,39.);
    let id=floor(cell);
    let fleck=hash(id);
    let center=0.22+0.56*vec2f(hash(id+2.346),hash(id+6.321));
    let spot=(1.-smoothstep(0.05,0.134,length(fract(cell)-center)))*smoothstep(0.694,0.995,fleck);
    let bloom=0.041*smoothstep(0.33,0.61,wash);
    let rind=c*(0.704+0.324*t+(wash-0.51)*0.312);
    return rind+vec3f(0.74,0.83,1.)*bloom+spot*vec3f(0.17,0.137,0.102);
}


// The local coordinates survive plant wind and camera changes. Combining
// two projections avoids a polar seam across the split cotton locks.
fn cotton_fibre(p:vec3f,col:vec3f)->vec3f{
    let q=p.xy+p.z*vec2f(0.82,-0.38);
    let curl=noise(q*6.7);
    let felt=noise(7.9*p.yz+p.x*2.8);
    let fibre=noise(vec2f(q.x*68.+8.21*curl,q.y*31.-3.*felt));
    let lint=noise(p.xz*87.1-p.y*43.);
    return col*(0.908+0.096*felt+0.038*curl+0.051*fibre+0.033*lint);
}
