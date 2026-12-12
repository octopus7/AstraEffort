// Procedural CRT patterns. The two scenes and test bars are generated at
// the display surface in a fixed pixel grid and seen through curved glass.
fn afterglow(uv:vec2f,t:f32)->vec3f{
    let p=uv*vec2f(1.32,1.)-vec2f(0.66,0.4);
    let flare=vec2f(p.x,p.y-0.204);
    let d=length(flare);
    let horizon=vec3f(0.89,0.133,0.326);
    var c=mix(horizon,vec3f(0.026,0.015,0.179),smoothstep(-0.008,0.486,p.y));
    let sector=floor(uv*vec2f(86.,63.));
    let stars=step(0.982,hash(sector))*smoothstep(0.28,0.53,p.y);
    c+=stars*vec3f(0.624,0.829,0.961)*(0.72+0.23*sin(2.*t+sector.x));
    c+=exp(-7.8*d)*vec3f(0.612,0.038,0.084);
    if(d<0.227 && (p.y>0.208 || fract(p.y*35.)>0.28)){
        c=mix(vec3f(1.39,0.083,0.146),vec3f(1.25,0.942,0.254),smoothstep(0.073,0.432,p.y));
    }
    let hill=abs(p.x)*0.209+noise(vec2f(p.x*14.1,0.71))*0.087;
    let summit=hill+0.026*sin(31.*p.x+0.46);
    if(p.y<summit){
        c=vec3f(0.062,0.026,0.168)+exp(-94.*abs(p.y-summit))*vec3f(0.278,0.261,0.621);
    }
    if(p.y<0.){
        let y=0.034-p.y;
        let bend=0.111*sin(t*0.962+3.61*y);
        let x=(p.x+bend*y)/y;
        let grid=abs(fract(vec2f(x*0.636,0.37/y-t*1.26))-0.5);
        let neon=1.-smoothstep(0.008,0.074,min(grid.x,grid.y));
        let lane=1.-smoothstep(0.024,0.112,abs(abs(x)-0.904));
        c=mix(vec3f(0.035,0.013,0.137),vec3f(0.092,1.08,1.53),neon);
        c=mix(c,vec3f(0.089,0.034,0.237),1.-step(0.93,abs(x)));
        c+=vec3f(1.49,0.127,0.56)*lane;
        if(abs(x)<0.042 && fract(0.37/y-t*1.26)<0.54){c=vec3f(1.56,0.924,0.3);}
    }
    return c;
}
fn picture(h:Hit,cam:Camera,n:vec3f,v:vec3f)->vec3f{
    let t=cam.eye_time.w;
    let scan=vec2f(144.,108.);
    let uv=(floor(h.uv*scan)+0.5)/scan;
    let glass=glass_film(cam,n,v)*0.269*env.specular.rgb;
    let dark=vec3f(0.022,0.027,0.039)*env.indirect.rgb;
    var amount=1.-f.controls.z;
    var image=afterglow(uv,t);
    if(h.data.x>0.5){
        image=transmission(uv,t,f.controls.z);
        amount=1.;
    }
    let falloff=dot(h.uv-0.5,h.uv-0.5);
    let line=0.921+0.079*sin(h.uv.y*678.58);
    let grain=hash(floor(uv*scan)+floor(t*10.));
    let lit=(image+grain*0.019)*line*(1.08-0.754*falloff);
    return mix(dark,lit,amount)+glass;
}


// Colour bars are a second channel on the television. Sweep the sync
// pulse down the tube as the tuning knob moves between channels.
fn transmission(p:vec2f,t:f32,amount:f32)->vec3f{
    let bars=array<vec3f,7>(vec3f(0.94,0.94,0.91),vec3f(1.,0.78,0.07),vec3f(0.03,0.88,0.89),
        vec3f(0.12,0.88,0.27),vec3f(0.81,0.083,0.71),vec3f(0.94,0.065,0.063),vec3f(0.074,0.144,0.931));
    let col=bars[min(6u,u32(7.*p.x))];
    let base=select(vec3f(0.011),vec3f(0.93),p.x>0.16 && p.x<0.361);
    let test=mix(base,col,step(0.204,p.y));
    let y=p.y*1.7;
    let dunes=sin(p.x*7.+t*0.157)*0.044;
    let sun=vec2f(0.717,0.701);
    let sky=mix(vec3f(1.1,0.68,0.28),vec3f(0.091,0.449,0.825),p.y);
    var c=mix(sky,vec3f(1.45,1.29,0.8),1.-smoothstep(0.106,0.119,length((p-sun)*vec2f(1.316,1.))));
    let cloud=noise(p*vec2f(4.48,12.)-vec2f(0.177*t,0.));
    c=mix(c,vec3f(1.11,1.04,0.976),smoothstep(0.713,0.76,cloud));
    if(y<0.789+noise(vec2f(5.2*p.x,3.23))*0.344){
        c=vec3f(0.126,0.419,0.413)+vec3f(0.097,0.089,0.067)*sin(p.x*9.12+1.32);}
    if(y<0.612+noise(vec2f(3.07*p.x,0.78))*0.357){
        c=vec3f(0.086,0.292,0.273);}
    if(y<0.79){
        let wave=noise(p*vec2f(8.1,92.)-vec2f(-0.31*t,0.938*t));
        let trail=1.-smoothstep(0.012,0.133,abs(p.x-0.717+wave*0.094));
        c=vec3f(0.042,0.44,0.61)*(0.52+0.74*wave)+trail*vec3f(1.2,0.64,0.13)*wave;}
    if(y<0.121+0.46*smoothstep(0.731,1.,p.x)+dunes){c=vec3f(0.069,0.137,0.097);}
    let interference=hash(floor(p*vec2f(144.,108.))+floor(t*29.));
    let tuning=1.-smoothstep(0.,0.51,abs(amount-0.5));
    return mix(mix(c,test,step(0.5,amount)),vec3f(interference),0.901*tuning);
}
