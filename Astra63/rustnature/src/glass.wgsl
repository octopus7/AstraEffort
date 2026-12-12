// The flask has a spherical inner cavity. Evaluate the path through its
// contents on the outer mesh, with analytic highlights on the glass shell.
fn glass_film(cam:Camera,n:vec3f,v:vec3f)->vec3f{
    let r=reflect(-v,n);
    let right=normalize(vec3f(cam.vp[0].x,cam.vp[1].x,cam.vp[2].x));
    let high=cross(v,right);
    let u=dot(r,right);
    let w=dot(r,high);
    let q=dot(r,v);
    let bar=smoothstep(0.067,0.106,0.16-abs(u+0.72))*(1.-smoothstep(0.26,0.33,abs(w-0.22)))*smoothstep(0.16,0.31,q);
    let strip=(1.-smoothstep(0.03,0.092,abs(u-0.86)))*(1.-smoothstep(0.24,0.42,abs(w+0.01)))*step(0.,q);
    let sun=pow(max(0.,dot(r,cam.sun_span.xyz)),53.);
    let rim=pow(1.-abs(dot(n,v)),2.4);
    return vec3f(0.81,0.954,1.)*(bar*0.53+strip*0.24+0.23*rim+0.64*sun);
}
fn elixir(h:Hit,cam:Camera,v:vec3f,n:vec3f,tint:vec3f)->vec3f{
    let p=(h.p-h.data.xyz)/max(0.0001,h.data.w);
    let t=cam.eye_time.w;
    let radius=0.936;
    let axis=dot(v,p);
    let mid=p-v*axis;
    let chord=sqrt(max(0.,radius*radius-dot(mid,mid)));
    let front=mid+v*chord;
    let back=mid-v*chord;
    let level=0.198-1.245*f.controls.z;
    let roll=0.056*sin(2.43*t)+0.027*sin(3.56*t+1.55);
    let fall=0.039*cos(2.017*t);
    let normal=normalize(vec3f(roll,1.,fall));
    let wave=0.009*sin(mid.x*7.2+mid.z*3.6+3.7*t);
    let surface_y=level+wave;
    let dist=dot(mid,normal)-surface_y;
    let slope=dot(v,normal);
    let near=dot(front,normal)-surface_y;
    let far=dot(back,normal)-surface_y;
    let water=clamp(chord-dist/max(abs(slope),0.012),0.,2.*chord);
    let cap=smoothstep(-0.009,0.008,max(near,far))*(1.-smoothstep(-0.009,0.009,min(near,far)));
    let meniscus=1.-smoothstep(0.003,0.021,min(abs(near),abs(far)));
    let depth=1.-exp(-2.2*water);
    let shell=smoothstep(0.,0.161,chord)*(1.-smoothstep(0.819,1.001,p.y));
    let sky_light=sky(reflect(-v,n),t);
    let horizon=smoothstep(-0.69,0.85,n.y);
    var glass=mix(vec3f(0.076,0.171,0.219),vec3f(0.445,0.659,0.674),horizon);
    glass+=0.096*sky_light+0.055*tint;
    glass=mix(glass,vec3f(0.78,0.832,0.743),0.65*shell);
    // The unfilled cavity transmits the studio backdrop, including its
    // darker night colour. Keep the highlights and the fluid independent.
    let night=smoothstep(0.2,0.8,1.-env.top.r);
    glass=mix(glass,glass*vec3f(0.068,0.194,0.327)+0.039*sky_light,night);
    let liquid=tint*tint;
    let glow=pow(max(0.,-p.y+0.31),2.);
    var substance=liquid*(0.39+0.73*glow+0.36*depth)+vec3f(0.026,0.034,0.054);
    substance+=tint*(0.72*cap+0.42*meniscus)+0.17*cap;
    substance+=vec3f(0.113,0.133,0.126)*meniscus;
    // Bubbles rise within the body, then shrink at the moving free surface.
    var bubbles=0.;
    for(var j=0;j<16;j++){
        let seed=f32(j);
        let a=seed*2.39996;
        let k=hash(vec2f(seed,4.61));
        let age=fract(t*(0.16+0.19*k)+hash(vec2f(seed,1.17)));
        let rad=(0.018+0.042*k)*smoothstep(0.,0.17,age)*(1.-smoothstep(0.83,1.,age));
        let orbit=0.63*sqrt(k)*smoothstep(0.,0.5,age);
        let center=vec3f(cos(a)*orbit,mix(-0.833,level,age),sin(a)*orbit)+vec3f(0.041*sin(6.28*age+a),0.,0.);
        let q=p-center;
        let d=length(q-dot(q,v)*v);
        let ring=1.-smoothstep(0.002,0.012,abs(d-rad));
        let disk=1.-smoothstep(rad-0.008,rad+0.006,d);
        let core=1.-smoothstep(0.819,0.922,length(center));
        bubbles+=smoothstep(0.002,0.012,rad)*core*(ring*0.357+disk*0.094);
    }
    substance+=bubbles*vec3f(0.67,1.,0.93);
    let fill=shell*smoothstep(0.,0.036,water);
    return mix(glass,substance,fill)+glass_film(cam,n,v);
}

// Each prism has independent growth rings in the crystal's own frame.
// Reconstruct a transmitted colour and internal planes on each cut face.
fn facet(h:Hit,cam:Camera,n:vec3f,v:vec3f,base:vec3f,shade:f32)->vec3f{
    let uv=h.uv;
    let seed=h.data.x;
    let t=cam.eye_time.w;
    let front=max(0.,dot(n,v));
    let facing=max(0.,dot(cam.sun_span.xyz,n));
    let bounce=reflect(-v,n);
    let transmission=refract(-v,n,0.66);
    let depth=mix(vec3f(0.024,0.037,0.129),base*base,smoothstep(0.031,0.812,uv.y));
    let sample_point=vec2f(uv.x,uv.y)+transmission.xy*0.18;
    let layer=(sample_point.y+sin(13.46*sample_point.x+seed)*0.026);
    let split=abs(fract(layer*5.+seed*0.39)-0.5);
    let edge=1.-smoothstep(0.0,0.052,split);
    let light_plane=smoothstep(0.294,0.346,fract(uv.y+0.51*sample_point.x+seed*2.62));
    let mineral=0.67+0.18*(noise(sample_point*vec2f(28.,7.4)+seed)-0.5)+0.24*light_plane;
    let bands=0.18*pow(max(0.,dot(bounce,normalize(vec3f(-0.2,0.47,0.81)))),4.);
    let ghost=sky(bounce,t);
    let rim=pow(1.-front,2.);
    let reflectance=(0.087*rim+0.011)*ghost+bands*vec3f(0.41,0.82,0.96);
    let charged=1.-f.controls.z;
    let core=1.-smoothstep(0.084,0.398,abs(uv.y-0.525-0.105*sin(seed+t*1.48)));
    let vein=smoothstep(0.962,1.,cos(1.92*t+seed*1.23-uv.y*6.3));
    let pin=smoothstep(0.83,1.,dot(bounce,cam.sun_span.xyz));
    let glow=base*(core*0.36+vein*edge*0.34+0.011)*charged*(0.54+0.91*facing);
    let facet_light=0.53+0.31*front+0.242*(0.5+0.5*cos(3.57*atan2(n.x,n.z+0.00001)+0.77));
    let sheen=mix(base,vec3f(0.87,0.94,1.),0.29);
    let tip=smoothstep(0.89,1.,uv.y);
    let solid=depth*min(1.86,0.48+1.49*facing*shade)*mineral*facet_light;
    return solid+reflectance+sheen*(tip*0.37+edge*0.051+0.653*pin)+glow;
}

// Thin glass is composited after the opaque objects and the ground receiver.
// Its normal, rather than triangle winding, selects the visible shell. A second
// surface with the opposite normal would double the opacity at the rim.
@fragment fn glaze(h:Hit)->@location(0) vec4f{
    env=illumination(h.slot);
    let cam=f.cameras[h.slot];
    let n=normalize(h.n);
    let v=normalize(vec3f(cam.vp[0].z,cam.vp[1].z,cam.vp[2].z))*(-1.);
    let facing=dot(n,v);
    if(facing<=0.){discard;}
    if(h.data.x>2.5){
        // A shallow transparent surface. Ripple normals disturb only the
        // reflected environment so the moving fish remain legible.
        let q=h.p.xz;
        let t=cam.eye_time.w;
        let radial=length(q-vec2f(-0.142,0.05));
        let ring=sin(radial*116.-t*3.89)*exp(-2.83*radial);
        let x=sin(q.x*24.13+q.y*33.83+t*1.674)+ring;
        let z=cos(q.y*31.17-q.x*31.73-t*1.772)+0.862*ring;
        let up=normalize(vec3f(0.071*x,1.,0.061*z));
        let reflection=sky(reflect(-v,up),t);
        let highlight=pow(max(dot(up,normalize(cam.sun_span.xyz+v)),0.),94.);
        let edge=pow(1.-facing,2.);
        let ripple=smoothstep(0.479,0.865,ring);
        let wet=mix(vec3f(0.09,0.671,0.686)*sqrt(env.indirect.rgb),reflection,0.216+0.472*edge);
        return vec4f(wet+env.specular.rgb*(0.54*highlight+0.47*ripple),0.254+0.287*edge+0.256*ripple);
    }
    if(h.data.x>1.5){
        let ice=glass_film(cam,n,v)+0.163*noise(377.*h.uv);
        let cool=vec3f(0.662,0.909,0.978)*sqrt(env.indirect.rgb);
        return vec4f(cool+ice,0.51+0.32*(1.-facing));
    }
    if(h.data.x>0.5){
        let sparkle=pow(max(0.,dot(n,normalize(cam.sun_span.xyz+v))),11.);
        let frost=0.43+0.56*facing+0.86*sparkle;
        return vec4f(vec3f(0.98,1.,1.03)*frost,0.165+0.69*sparkle+0.265*(1.-facing));
    }
    if(h.data.y>0.5 && h.data.z<0.5){
        // A depth tint for the citrus syrup and a bright meniscus. Like
        // thin glass the drink transmits colour without refracting the scene.
        let depth=smoothstep(0.012,0.133,h.p.y);
        let orange=mix(vec3f(0.986,0.354,0.071),vec3f(1.057,0.927,0.404),depth);
        let swirl=noise(h.p.xz*57.+h.p.y*24.);
        let rim=smoothstep(0.127,0.132,h.p.y);
        let liquid=orange*(0.91+0.137*swirl)*sqrt(env.indirect.rgb);
        let shine=glass_film(cam,n,v)*0.257+vec3f(0.041,0.112,0.173)*rim;
        return vec4f(liquid+shine,0.593+0.152*(1.-depth)+rim*0.074);
    }
    if(h.data.z>0.5){
        let t=cam.eye_time.w;
        let height=h.uv.y;
        let fade=sin(height*3.14159)*(1.-f.controls.z);
        let density=(0.6+0.65*noise(h.p.xz*12.63+height*3.1-t*0.73));
        return vec4f(h.c.rgb+0.091,h.data.w*max(0.,fade)*facing*facing*density);
    }
    let rim=pow(1.-facing,2.36);
    let film=glass_film(cam,n,v);
    let glint=clamp(film.g*1.4,0.,0.94);
    let environment=sky(reflect(-v,n),cam.eye_time.w);
    let body=h.c.rgb*(0.47+0.18*environment);
    let color=mix(body,vec3f(0.984,1.,1.),glint);
    let tint=select(h.data.w,0.177,h.data.w==0.);
    let alpha=clamp(tint+0.59*rim+glint*0.77,0.,0.945);
    return vec4f(color,alpha);
}

fn brew(h:Hit,n:vec3f,v:vec3f,cam:Camera,tint:vec3f)->vec3f{
    let t=cam.eye_time.w;
    let heat=1.-f.controls.z;
    let p=h.p.xz*14.7;
    let current=noise(p+vec2f(0.53,-0.19)*t)+0.39*noise(p*2.37+t*0.626);
    let film=glass_film(cam,n,v);
    let veins=1.-smoothstep(0.014,0.059,abs(current-0.713));
    let lit=tint*tint*(0.41+0.66*current)+tint*veins*0.29;
    let cold=tint*tint*0.195+vec3f(0.012,0.071,0.08);
    let rim=pow(1.-abs(dot(v,n)),2.);
    return mix(cold,lit,heat)+0.69*film+tint*rim*0.41;
}
