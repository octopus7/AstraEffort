// Rill, daylight
struct Frame {
    vp:mat4x4f, inv:mat4x4f, light:mat4x4f, mirror:mat4x4f,
    eye_time:vec4f, sun_mode:vec4f, lens:vec4f, viewport:vec4f,
    flues:array<vec4f,4>,steps:array<vec4f,12>,
    orchard:vec4f, // x = staged film, y = reflection plane height
}
@group(0) @binding(0) var<uniform> f:Frame;
@group(0) @binding(1) var<storage,read> joints:array<mat4x4f>;
@group(0) @binding(2) var sun_map:texture_depth_2d;
@group(0) @binding(3) var pcf:sampler_comparison;
@group(0) @binding(4) var sheets:texture_2d_array<f32>;
@group(0) @binding(5) var pigment:sampler;
@group(0) @binding(6) var beauty:texture_2d<f32>;
@group(0) @binding(7) var zmap:texture_depth_2d;
@group(0) @binding(8) var reflection:texture_2d<f32>;
@group(0) @binding(9) var linear_filter:sampler;
@group(0) @binding(10) var palette:texture_3d<f32>;
@group(0) @binding(11) var sky_depth:texture_depth_2d_array;
@group(0) @binding(12) var<storage,read> hemispheres:array<mat4x4f,16>;
struct Input {
    @location(0) p:vec3f, @location(1) n:vec3f, @location(2) uv:vec2f,
    @location(3) c:vec4f, @location(4) motion:vec4f, @location(5) data:vec4f,
    @builtin(vertex_index) i:u32,
}
struct Hit {
    @builtin(position) clip:vec4f,
    @location(0) p:vec3f, @location(1) n:vec3f, @location(2) uv:vec2f,
    @location(3) c:vec4f, @location(4) data:vec4f, @location(5) edges:vec3f,
}
fn hash(p:vec2f)->f32{
    var a=fract(p.xyx*vec3f(0.1031,0.1030,0.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
}
fn noise(p:vec2f)->f32{
    let i=floor(p);
    let u=fract(p);let t=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2f(1,0)),t.x),mix(hash(i+vec2f(0,1)),hash(i+vec2f(1,1)),t.x),t.y);
}
fn luma(x:vec3f)->f32{return dot(x,vec3f(0.23,0.67,0.1));}
fn sky(d:vec3f)->vec3f{
    let h=max(d.y,0.);
    let base=mix(vec3f(1.09,1.18,1.04),vec3f(0.24,0.65,1.12),smoothstep(-0.08,0.51,h));
    let uv=d.xz/(0.18+h)*1.19+f.eye_time.w*vec2f(-0.008,0.001);
    let cloud=noise(uv)+noise(uv*2.17)*0.37+noise(uv*5.31)*0.155;
    let fill=smoothstep(0.77,0.86,cloud);
    return mix(base,mix(vec3f(0.91,1.,1.08),vec3f(1.65,1.57,1.32),smoothstep(0.81,1.04,cloud)),fill);
}
fn shadow(p:vec3f,n:vec3f)->f32{
    let q=f.light*vec4f(p+n*select(0.010,0.003,f.orchard.y>0.),1.);
    let uv=q.xy*vec2f(0.5,-0.5)+0.5;
    if (max(abs(uv.x-0.5),abs(uv.y-0.5))>=0.498){return 1.;}
    let dd=q.z-select(0.000056,0.000019,f.orchard.y>0.);
    let r=1.35/4096.;
    var s=textureSampleCompareLevel(sun_map,pcf,uv,dd)*2.;
    for(var k=0u;k<8u;k++){
        let a=f32(k)*2.3999632;
        s+=textureSampleCompareLevel(sun_map,pcf,uv+vec2f(cos(a),sin(a))*sqrt(f32(k)+1.)*r,dd);
    }
    return s*0.1;
}
fn gust(p:vec3f,t:f32)->f32{
    let phase=p.x*0.94+p.z*0.36-t*1.96+0.39*sin(p.z*0.83-t*0.81);
    let g=sin(phase)*0.5+0.5;
    return 0.68+1.56*g*g*g*g+0.23*sin(p.z*0.65-t*2.1)+0.12*cos(p.y*1.13+t*3.7);
}
fn posed(v:Input,view:mat4x4f)->Hit{
    var p=v.p;var n=v.n;
    let m=v.motion;
    let t=f.eye_time.w;
    if(m.x< -4.5){
        let pivot=vec3f(0.161,2.873,-8.726);
        let d=p-pivot;
        let a=0.038*sin(t*2.93)+0.023*sin(t*1.78+0.13);
        let b=0.029*sin(t*3.18+0.19);
        p=pivot+vec3f(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a),d.z);
        p=vec3f(p.x,pivot.y+(p.y-pivot.y)*cos(b)-d.z*sin(b),pivot.z+d.z*cos(b)+(p.y-pivot.y)*sin(b));
        n=normalize(n+vec3f(-n.y*a,n.x*a-n.z*b,n.y*b));
    }else if(m.x< -3.5){
        let w=m.z+2.43*t;
        let a=m.w*m.y*m.y*(0.48+0.39*gust(p,t));
        let r=2.13*w+0.68*t;
        let d=a*(0.68+0.5*sin(w)+0.22*sin(r));
        let bend=a*(0.50*cos(w)+0.469*cos(r));
        p+=vec3f(0.66,0.22,0.82)*d;
        n+=sign(dot(n,vec3f(0.399,0.,0.917)))*vec3f(4.22*bend,2.55*d+1.67*bend,-1.84*bend);
    }else if(m.x< -2.5){
        let age=fract(m.y+t*m.z);
        let scale=smoothstep(0.,0.145,age)*(1.-smoothstep(0.68,1.,age));
        let a=age*17.62+m.y*13.;
        let leaf=v.uv;
        let center=v.p-vec3f(leaf.x,leaf.y*0.31,leaf.y);
        let swirl=vec3f(leaf.x,leaf.y*cos(a),leaf.y*sin(a));
        p=center+swirl*scale+vec3f(age*m.w+0.231*sin(a),-2.67*age+0.23*cos(a),0.55*age+0.25*sin(0.716*a));
        n=vec3f(0.,sin(a),-cos(a));
    }else if(m.x< -1.5){
        let a=t*m.w+m.y*2.;
        let beat=sin(45.*a+0.497*cos(a*4.86))*0.852+0.351;
        let flight=vec3f(0.48*cos(1.05*a),0.123*sin(3.1*a)+0.082*sin(a*0.92),0.272*sin(1.97*a));
        let x=v.uv.x;
        let theta=sin(a*1.97);
        let forward=vec3f(-sin(theta),0.,cos(theta));
        let side=vec3f(cos(theta),0.,sin(theta));
        p=v.p-vec3f(x,0.,v.uv.y)+flight+forward*v.uv.y+side*x*cos(beat)+vec3f(0.,abs(x)*sin(beat),0.);
        n=vec3f(0.,cos(beat),0.)-m.z*side*sin(beat);
    }else if(m.x<0.){
        let wind=gust(p,t);
        let amount=m.y*(wind+m.w*sin(m.z+4.25*t));
        p+=vec3f(amount,-0.15*abs(amount),amount*(0.31+0.27*sin(v.p.x*0.26+t*1.43)));
        n.x+=amount*0.42;
    }else if(m.x+m.y>0.){
        let a=joints[u32(m.x+0.5)];
        let b=joints[u32(m.y+0.5)];
        p=mix((a*vec4f(p,1)).xyz,(b*vec4f(p,1)).xyz,m.z);
        n=mix((a*vec4f(n,0)).xyz,(b*vec4f(n,0)).xyz,m.z);
        if(m.w>0.){p+=n*(m.w*sin(t*5.2+dot(v.p,vec3f(3.6,2.82,1.67)))*gust(v.p,t));}
    }
    var bary=vec3f(0);bary[v.i%3u]=1.;
    return Hit(view*vec4f(p,1),p,n,v.uv,v.c,v.data,bary);
}
@vertex fn caster(v:Input)->@builtin(position) vec4f{return posed(v,f.light).clip;}
@vertex fn solid(v:Input)->Hit{return posed(v,f.vp);}
@vertex fn reflected(v:Input)->Hit{return posed(v,f.mirror);}
fn grain(uv:vec2f,k:i32)->vec3f{
    let means=array<vec3f,8>(vec3f(157,101,56),vec3f(201,138,66),vec3f(235,195,146),vec3f(174,152,137),
        vec3f(117,127,33),vec3f(168,85,37),vec3f(235,175,98),vec3f(204,88,31));
    let g=textureSampleGrad(sheets,pigment,uv,k,dpdx(uv),dpdy(uv)).rgb;
    let delta=g-means[k]/255.;
    return (vec3f(luma(delta))*0.72+delta*0.28);
}
fn surface(h:Hit,n:vec3f,k:i32)->vec3f{
    let p=h.p;let uv=h.uv;let d=h.data;
    var c=h.c.rgb;
    let q=p.xz+vec2f(0.44,0.93)*p.y;
    let rough=noise(q*7.26)+0.41*noise(q*26.52)-0.69;
    if(k==29){
        let stria=noise(uv*vec2f(62.,6.)+1.3*noise(uv*8.))-0.5;
        let pore=uv*vec2f(87.,53.);
        let speck=length(fract(pore)-vec2f(hash(floor(pore)+2.),hash(floor(pore))));
        let dots=(1.-smoothstep(0.061,0.139,speck))*smoothstep(0.915,0.99,hash(floor(pore)+1.6));
        c+=vec3f(0.063,0.082,0.045)*stria+vec3f(0.063,0.074,0.032)*(noise(uv*vec2f(23.,12.))-.5);
        c=mix(c,vec3f(1.,0.809,0.394),dots*.54);
    }else if(k==30){
        let checks=abs(fract(uv*vec2f(5.,10.))-.5);
        let band=smoothstep(vec2f(.231),vec2f(.27),checks);
        c=mix(c,vec3f(.767,.115,.073),.45*(band.x+band.y))*(1.+.04*sin(uv.x*531.));
    }else if(k==0){
        let grass=grain(q*0.52,4);
        let soil_uv=vec2f(p.x+0.17*p.z, p.y-0.29*p.z);
        let soil=mix(grain(p.xz*0.816,5),grain(soil_uv*0.968,5),1.-smoothstep(0.63,0.93,n.y));
        let flakes=noise(soil_uv*vec2f(6.,12.5))+0.32*noise(soil_uv*vec2f(21.,37.4))-0.68;
        let sand=mix(grain(p.xz*0.755,6),grain(soil_uv*1.23,6),1.-smoothstep(0.65,0.94,n.y));
        let variation=noise((p.xz*0.86+soil_uv*0.275)*1.21)-0.5;
        let green=smoothstep(0.07,0.84,d.x+0.36*rough+0.6*grass.g);
        let moist=1.-smoothstep(-0.019,0.167,d.y+flakes*0.092);
        let wall=smoothstep(0.019,0.35,d.y+variation*0.243+0.081*flakes)*(1.-smoothstep(0.64,0.968,n.y));
        let shore=vec3f(0.902,0.717,0.464)+sand*0.56+variation*vec3f(0.062,0.059,0.063);
        let mud=vec3f(0.65,0.426,0.249)+0.87*soil+flakes*0.092;
        let bare=mix(shore,mud,wall)+vec3f(0.043,0.051,0.065)*d.z;
        let earth=mix(bare,bare*vec3f(0.73,0.756,0.77),moist);
        let lawn=c+grass*0.55+vec3f(0.043,0.035,-0.019)*(gust(p,f.eye_time.w)-0.63)*(1.-d.w);
        c=mix(earth,lawn,green);
    }else if(k==1||k==2){c+=grain(uv*0.85,k+4)*0.74;
    }else if(k==3||k==16||k==23){c+=grain(uv*0.7,3)*0.49+rough*0.042;
    }else if(k==4||k==5){
        let g=grain(uv*select(vec2f(1.62,0.87),vec2f(0.93,0.79),k==4),select(1,0,k==4));
        c+=g*select(0.58,0.79,k==4);
    }else if(k==6){let a=length(uv+0.007*rough);c+=0.036*sin(a*285.+rough*2.);
    }else if(k==7){c+=grain(uv*0.77,2)*0.72;
    }else if(k==8||k==9){c+=grain(uv*1.39,7)*0.54;
    }else if(k==12||k==13){
        let rib=1.-smoothstep(0.009,0.068,abs(uv.x-0.5));
        c*=0.9+0.174*clamp(uv.y,0.,1.)+rib*0.073;
        if(k==12){
            let warp=noise(uv*vec2f(5.21,7.72))-.5;
            let lobes=5.*(uv.y-0.51*abs(uv.x-0.5))+warp*0.19;
            let vein=smoothstep(0.405,0.478,abs(fract(lobes)-0.5))*(1.-smoothstep(0.16,0.42,abs(uv.x-0.5)));
            let stipple=warp*0.116+(noise(uv*vec2f(19.1,23.7))-0.5)*0.051;
            c+=(vein*0.034+stipple)*vec3f(1.,0.893,0.463);
            c*=vec3f(0.92,0.98,0.97);
        }
    }else if(k==26 || k==27){
        // Soft paint mottling in rest UVs. The weave travels with the garment.
        let dye=noise(uv*21.4)+0.44*noise(uv*87.1)-0.72;
        c*=1.+0.078*dye;
    }else if(k==15){c+=0.044*rough;
    }else if(k==20){c*=0.91+0.09*sin(217.*uv.y+49.*uv.x);}
    if(k>0 && k!=13 && k!=14){
        let grit=smoothstep(0.05,0.37,rough+0.27*d.x);
        c=mix(c,c*vec3f(0.76,0.675,0.60),grit*d.x);
        c=mix(c,vec3f(0.37,0.47,0.173)+0.14*rough,d.y*smoothstep(-0.33,0.29,rough+0.36*d.y));
        c*=1.-0.192*d.z;
    }
    return clamp(c,vec3f(0.04),vec3f(1.08));
}
fn mist(c:vec3f,dist:f32,p:vec3f)->vec3f{
    let far=length(p.xz-vec2f(0,-8.5));
    let factor=1.-exp(-0.00061*min(max(dist-4.,0.),16.)-0.030*max(far-19.,0.));
    return mix(c,vec3f(0.692,0.865,0.922),factor);
}
fn open_sky(p:vec3f,n:vec3f)->f32{
    let radius=length(p.xz-vec2f(0,-8));
    if(radius>=21.){return 1.;}
    var unblocked=0.;
    var weights=0.001;
    for(var i=0;i<16;i++){
        let m=hemispheres[i];
        let dir=-129.*vec3f(m[0].z,m[1].z,m[2].z);
        let w=max(0.,dot(n,dir)*0.84+0.16);
        let clip=m*vec4f(p+n*0.024,1.);
        let uv=clip.xy*vec2f(0.5,-0.5)+0.5;
        let visibility=textureSampleCompareLevel(sky_depth,pcf,uv,i,clip.z-0.00011);
        weights+=w;
        unblocked+=visibility*w;
    }
    return mix(unblocked/weights,1.,smoothstep(17.,21.,radius));
}
fn shade(h:Hit,is_reflection:bool)->vec4f{
    let k=i32(h.c.a*255.+0.5);
    let mode=i32(f.sun_mode.w);
    let p=h.p;
    let eye=f.eye_time.xyz*vec3f(1,select(1.,-1.,is_reflection),1)+vec3f(0.,select(0.,2.*f.orchard.y,is_reflection),0.);
    let v=normalize(eye-p);
    let n=normalize(h.n);
    let sun=f.sun_mode.xyz;
    let leaf=k==12||k==13||k==14||k==15||k==21;
    if(k==24){
        let shade=shadow(p,n);
        let fill=open_sky(p,n);
        let warm=vec3f(1.37,1.156,0.787)*(0.787+0.213*shade)*(0.692+0.308*fill);
        return vec4f(warm,1);
    }
    var base=surface(h,n,k);
    var nl=max(0.,dot(n,sun));
    if(leaf){nl=0.20+0.6*nl+0.2*abs(dot(n,sun));}
    if(k==25){nl=clamp(0.29+0.71*dot(n,sun),0.,1.);}
    let vis=shadow(p,n);
    let sky_amount=0.57+0.43*n.y;
    let bounce=vec3f(0.31,0.202,0.136)*(1.-sky_amount);
    let sky_occ=open_sky(p,n);
    let soft=mix(vec3f(0.47,0.54,0.61),vec3f(1.13,1.13,1.09),sky_occ);
    let ambient=(vec3f(0.248,0.274,0.375)*sky_amount+vec3f(0.086,0.091,0.107)+bounce)*soft;
    if(mode==7){return vec4f(vec3f(sky_occ*sky_occ),1);}
    let sunlight=vec3f(1.081,0.974,0.801)*vis*(0.105+0.895*nl);
    if(mode==1){
        let e=h.edges/max(fwidth(h.edges),vec3f(0.00001));
        let line=smoothstep(0.34,1.18,min(e.x,min(e.y,e.z)));
        return vec4f(mix(vec3f(0.06,0.096,0.104),vec3f(0.87,0.832,0.691),line),1);
    }
    if(mode==2){base=vec3f(0.847,0.805,0.73);}
    if(mode==3){
        let uv=h.uv*8.;
        let c=0.5+0.5*cos(3.14159*(floor(uv.x)+floor(uv.y)));
        return vec4f(mix(vec3f(0.049,0.194,0.19),vec3f(0.89,0.83,0.68),c),1);
    }
    if(mode==4){return vec4f(base*base,1);}
    let rim=pow(1.-abs(dot(n,v)),3.);
    let spec=pow(max(dot(normalize(sun+v),n),0.),select(19.,63.,k==10));
    var c=base*base*(ambient+sunlight*(0.88+0.173*sky_occ));
    c+=vis*spec*select(0.028,0.234,k==10)*vec3f(1.1,0.91,0.68);
    if(k==29){
        let glossy=max(dot(n,normalize(v+sun)),0.);
        let d=length(p.xz-f.steps[10].xz);
        let wet=(1.-smoothstep(0.069,0.09,d))*(1.-smoothstep(1.566,1.628,p.y));
        c+=base*vec3f(0.154,0.058,0.021)*(0.52+0.72*rim);
        c+=vis*vec3f(1.18,0.93,0.65)*(.108*pow(glossy,28.)+.52*smoothstep(.991,.999,glossy));
        c+=rim*(.061+.22*wet)*vec3f(.97,.76,.65);
    }
    if(k==25 && mode==0){
        c+=base*base*(vec3f(0.17,0.104,0.075)+vec3f(0.13,0.052,0.026)*rim);
    }
    if(k==27 && mode==0){c+=base*vec3f(0.18,0.115,0.045)*vis*rim;}
    if(leaf){c+=base*vec3f(0.176,0.179,0.026)*vis*rim;}
    if((k==11||k==22)&&mode!=2){
        c*=vec3f(0.43,0.568,0.52);
        var r=reflect(-v,n);
        if(k==22){
            let ray=p.xz-vec2f(0.159,-8.673);
            let wet=sin(length(ray)*46.-6.8*f.eye_time.w);
            r=reflect(-v,normalize(n+vec3f(wet*ray.x,0.,wet*ray.y)*0.26));
            c+=smoothstep(0.82,1.,wet)*vec3f(0.016,0.044,0.049);
        }
        c=mix(c,sky(r),0.031+0.391*rim)+vec3f(0.03,0.049,0.046);
    }
    if(mode==5){c=0.52*(ambient+sunlight);}
    return vec4f(mist(c,length(eye-p),p),1);
}
@fragment fn paint(h:Hit)->@location(0) vec4f{return shade(h,false);}
@fragment fn mirror_paint(h:Hit)->@location(0) vec4f{
    if(h.p.y<select(0.008,0.001+f.orchard.y,f.orchard.y>0.)){discard;}
    return shade(h,true);
}
fn unproject(uv:vec2f,z:f32)->vec3f{
    let w=f.inv*vec4f(uv*vec2f(2,-2)+vec2f(-1,1),z,1);
    return w.xyz/w.w;
}
fn depth_at(pixel:vec2f)->f32{
    return textureLoad(zmap,clamp(vec2i(pixel),vec2i(0),vec2i(f.viewport.xy)-1),0);
}
fn color_at(uv:vec2f)->vec4f{return textureSampleLevel(beauty,linear_filter,uv,0.);}
@vertex fn stream(v:Input)->Hit{
    let t=f.eye_time.w;
    var p=v.p;
    if(v.c.a*255.>27.5){
        var edges=vec3f(0);edges[v.i%3u]=1.;
        return Hit(f.vp*vec4f(p,1),p,v.n,v.uv,v.c,v.data,edges);
    }
    let drop=v.c.a*255.>17.5;
    if(drop){
        let u=fract(v.data.x+t*v.data.w);
        p+=vec3f(v.data.y*u,4.*u*(1.-u)*v.data.z,0.038*sin(u*3.14+v.data.x*12.));
    }else{
        let wave=sin(p.x*5.7+p.z*4.53-t*2.31)+0.61*sin(p.x*7.7-p.z*9.72-t*3.08);
        p+=v.n*(0.0055+0.012*v.data.y)*wave*smoothstep(0.01,0.22,v.data.w);
    }
    var bary=vec3f(0);bary[v.i%3u]=1.;
    return Hit(f.vp*vec4f(p,1),p,v.n,v.uv,v.c,v.data,bary);
}
fn caustics(q:vec2f,t:f32)->f32{
    let a=sin(q.x*9.15+sin(q.y*6.3-t*0.97)*1.24-t*0.93);
    let b=sin(q.y*10.3+cos(q.x*6.1-t*1.2)+t*0.54);
    let c=sin(dot(q,vec2f(-7.6,9.45))+t*1.27);
    return pow(max(0.,1.-abs(a+b*0.73+c*0.49)*0.86),5.);
}
// Shallow, locally horizontal puddles. Reconstruct the bed, reflect the same
// procedural sky, and trace short screen-space rays for legs and nearby props.
fn stillwater(h:Hit,view:vec3f,uv:vec2f)->vec3f{
    let p=h.p;
    let bed=unproject(uv,depth_at(h.clip.xy));
    let low=color_at(uv).rgb;
    let depth=max(0.,p.y-bed.y);
    var slope=vec2f(0.);
    var glint=0.;
    for(var i=0;i<12;i++){
        let strike=f.steps[i];
        let age=strike.w-1.;
        if(age>=0. && abs(strike.y-p.y)<0.03){
            let delta=p.xz-strike.xz;
            let d=length(delta);
            let fruit=f.orchard.x>0.;
            let energy=select(1.,array<f32,12>(1.,.67,.535,.48,.39,.245,.212,0.,0.,0.,0.,0.)[i],fruit);
            // An apple's repeated contacts give smaller, slower crests than a boot.
            let x=select(d-0.94*age,d-.062-.76*age,fruit);
            let u=68.*x-16.*x*x;
            let decay=select(58.,72.,fruit)*(x+0.066)*(x+0.066)+age*select(1.96,1.74,fruit);
            let wake=energy*exp(-decay)*smoothstep(0.,select(0.065,0.082,fruit),age);
            slope+=delta/max(0.015,d)*(0.182*wake*sin(u));
            glint+=pow(max(0.,cos(u)),select(5.,8.,fruit))*wake;
        }
    }
    let normal=normalize(vec3f(slope.x,1.,slope.y));
    let r=reflect(-view,normal);
    let base_sky=sky(r);
    let sky_blue=mix(vec3f(0.255,0.548,0.843),vec3f(1.34,1.35,1.26),smoothstep(0.50,0.961,base_sky.r));
    var mirror=mix(base_sky,sky_blue,0.61);
    if(f.orchard.x==0.){
        // Limited to nearby surfaces. Off-screen reflections return to open sky.
        var last=-1.;
        for(var j=1;j<=24;j++){
            let d=0.023*f32(j)+0.009*f32(j*j);
            let here=p+r*d;
            let q=f.vp*vec4f(here,1.);
            let s=q.xy/q.w*vec2f(0.5,-0.5)+0.5;
            if(q.w<0.08 || any(abs(s-0.5)>vec2f(0.499))){break;}
            let z=depth_at(s*f.viewport.xy);
            let sample_p=unproject(s,z);
            let gap=q.w-(f.vp*vec4f(sample_p,1.)).w;
            if(gap>=0. && last<0. && gap<0.19+0.16*d && sample_p.y>p.y+0.022){
                let alpha=1.-smoothstep(0.41,0.50,max(abs(s.x-0.5),abs(s.y-0.5)));
                mirror=mix(mirror,color_at(s).rgb,0.92*alpha);
                break;
            }
            last=gap;
        }
    }
    let apple=f.steps[10].xyz;
    let offset=p.xz-apple.xz;
    let dist=length(offset);
    let ringR=sqrt(max(0.,.00697-(apple.y-p.y)*(apple.y-p.y)));
    let margin=0.0018*sin(p.x*79.+p.z*45.+f.eye_time.w*4.);
    let meniscus=exp(-pow(abs(dist-ringR-margin)*149.,2.))*smoothstep(0.004,0.057,ringR);
    let flicker=0.4+0.6*smoothstep(.19,.73,noise(37.*p.xz+f.eye_time.ww*.64));
    if(abs(p.y-f.orchard.y)<0.003){
        let travel=sin(86.*dist-f.eye_time.w*12.7)*smoothstep(0.06,0.12,dist)*(1.-smoothstep(.12,.37,dist))*smoothstep(12.,14.,f.eye_time.w);
        let wave=slope+offset*(meniscus*.119+travel*.023)/max(.01,dist);
        let reflected=textureSampleLevel(reflection,linear_filter,uv+vec2f(wave.x,-wave.y)*vec2f(.137,.204)*smoothstep(.0,.016,depth),0.);
        mirror=mix(mirror,reflected.rgb*vec3f(.91,1.,1.03),clamp(reflected.a*0.94,0.,1.));
        mirror+=vec3f(.012,.039,.071);
    }
    let bank=length(h.uv)+(noise(p.xz*12.5)-0.5)*0.115+0.049*sin(h.uv.x*6.73-h.uv.y);
    let coverage=1.-smoothstep(0.91,1.06,bank);
    let edge=smoothstep(0.0004,0.009,depth)*coverage;
    let weight=dot(select(vec2f(.675,.316),vec2f(.738,.24),f.orchard.x>0.),vec2f(1.,pow(1.-max(0.,dot(view,normal)),3.)))*edge;
    let mud=mix(low,low*vec3f(0.51,0.51,0.48),smoothstep(0.,0.004,depth)*(1.-smoothstep(0.96,1.11,bank)));
    mirror*=mix(vec3f(0.60,0.704,0.81),vec3f(0.96,0.97,0.98),shadow(p,vec3f(0,1,0)));
    let highlight=glint*vec3f(0.57,0.73,0.82)*smoothstep(0.,0.005,depth);
    if(f.orchard.x==0.){return mix(mud,mirror,weight)+highlight*coverage;}
    let earth=mix(mud,low*vec3f(.54,.462,.443),.79*(1.-smoothstep(.0,.009,depth))*(1.-smoothstep(.98,1.13,bank)));
    return mix(earth,mirror,weight)+highlight*coverage+vec3f(.53,.69,.74)*meniscus*coverage*flicker;
}
@fragment fn water(h:Hit)->@location(0) vec4f{
    let p=h.p;
    let n=normalize(h.n);
    let uv=h.clip.xy/f.viewport.xy;
    let t=f.eye_time.w;
    let d=h.data;
    let view=normalize(f.eye_time.xyz-p);
    let mode=i32(f.sun_mode.w);
    if(h.c.a*255.>27.5 && mode==0){return vec4f(stillwater(h,view,uv),1);}
    if(h.c.a*255.>17.5 && h.c.a*255.<18.5){return vec4f(0.98,1.32,1.24,1);}
    if(mode==1){
        let e=h.edges/max(fwidth(h.edges),vec3f(0.00001));
        let line=smoothstep(0.34,1.18,min(e.x,min(e.y,e.z)));
        return vec4f(mix(vec3f(0.05,0.104,0.12),vec3f(0.42,0.71,0.72),line),1);
    }
    if(mode==3){
        let a=floor(h.uv*6.);
        return vec4f(mix(vec3f(0.049,0.194,0.19),vec3f(0.89,0.83,0.68),0.5+0.5*cos((a.x+a.y)*3.14159)),1);
    }
    let vis=shadow(p,n);
    let steep=smoothstep(0.07,0.68,1.-n.y);
    let upstream=smoothstep(5.17,7.67,-p.x);
    let speed=0.63;
    let q=mix(vec2f(p.x+0.47,p.z-0.24*p.x),h.uv,upstream);
    let flow=q-vec2f(t*speed,0.);
    let a=noise(flow*vec2f(2.3,8.6)+0.67*sin(q*4.35-t));
    let b=noise(flow*vec2f(6.18,24.41)+vec2f(t*0.74,0.)+vec2f(a*1.36,a));
    let c=noise(flow*vec2f(13.1,38.5)+vec2f(-0.53*t,b));
    let ripple=vec2f(a+b-1.,b+c-1.);
    let wobble=vec3f(ripple.x*0.081,0.,ripple.y*0.11);
    let water_n=normalize(n+wobble);
    if(mode==7){return vec4f(1.);}
    if(mode==2||mode==5){return vec4f(vec3f(0.39,0.49,0.55)*(0.49+vis*dot(water_n,f.sun_mode.xyz)),1);}
    let z=depth_at(h.clip.xy);
    let bed=unproject(uv,z);
    let depth=max(p.y-bed.y,0.);
    let thickness=length(p-bed);
    var ref_uv=uv+ripple*vec2f(0.008,0.014)*smoothstep(0.,0.32,depth);
    if(depth_at(ref_uv*f.viewport.xy)<=h.clip.z){ref_uv=uv;}
    let bottom=color_at(ref_uv).rgb;
    let lines=caustics(bed.xz+ripple*0.032,t)*vis*smoothstep(0.02,0.2,depth);
    let shallow=bottom*vec3f(0.78,1.13,1.09)+lines*vec3f(0.17,0.282,0.14);
    let absorb=exp(-vec3f(5.8,2.25,2.75)*min(thickness,depth*2.8+0.037));
    let teal=mix(vec3f(0.053,0.378,0.278),vec3f(0.014,0.213,0.176),smoothstep(0.22,0.49,depth));
    let body=mix(teal*(0.61+vis*0.59),shallow,absorb);
    let fresnel=pow(1.-clamp(dot(view,water_n),0.,1.),3.);
    let mirror_uv=uv+ripple*vec2f(0.011,0.019);
    let sample=textureSampleLevel(reflection,linear_filter,mirror_uv,0.);
    let horizon=sky(reflect(-view,water_n));
    let reflected_light=mix(horizon*vec3f(0.36,0.65,0.73),sample.rgb,clamp(sample.a*(1.-upstream),0.,1.));
    let glint=pow(max(dot(normalize(view+f.sun_mode.xyz),water_n),0.),95.);
    let glitter=smoothstep(0.765,0.88,0.37*a+0.41*b+0.22*c);
    var col=mix(body,reflected_light,(0.061+0.251*fresnel)*smoothstep(0.,0.18,thickness));
    col+=vec3f(0.85,1.05,1.03)*vis*(glint*0.87+glitter*0.46)+ripple.y*vec3f(0.014,0.031,0.029);
    let curl=noise(vec2f(flow.x*5.34,q.y*14.7)+ripple*0.16);
    let threads=noise(vec2f(flow.x*3.1-t*0.31,q.y*27.8+0.31*sin(q.x*4.9+t)+0.248*b));
    let streak=smoothstep(0.55,0.836,noise(vec2f(flow.x*2.81+t*-0.89,q.y*30.+sin(q.x*10.2+t*0.83)*0.461+0.162*b)));
    let white=clamp(steep*1.14+d.y*0.21,0.,1.);
    let wash=white*(0.61+0.34*threads)+d.y*0.117;
    col=mix(col,vec3f(0.148,0.397,0.374)*(0.59+0.69*vis),wash);
    let aeration=d.x*(0.832+0.55*curl)+steep*(0.157+0.586*threads)+d.z*(0.59+0.78*curl);
    col=mix(col,vec3f(0.868,1.21,1.115)*(0.682+0.32*vis),white*(streak*0.247+0.228*threads+0.072*b));
    let swash=smoothstep(0.75,0.96,noise(vec2f(flow.x*1.56,q.y*14.5+a*0.713+sin(5.87*q.x)*0.33+0.239*sin(t+q.x*2.3))));
    col+=vec3f(0.17,0.29,0.25)*swash*smoothstep(0.056,0.36,thickness)*(0.45+0.55*b);
    let foam=smoothstep(0.73,1.397,aeration+0.34*b+0.29*c-0.22);
    let bank=(1.-smoothstep(0.01,0.084,thickness))*smoothstep(0.53,0.88,a+0.21*b);
    col=mix(col,vec3f(0.847,1.081,1.054)*(0.58+0.59*vis),clamp(foam+bank*0.224,0.,1.));
    return vec4f(mist(col,length(f.eye_time.xyz-p),p),1);
}
// Four independently stoked hearths. Track emitted smoke in world space and
// integrate only the part of each soft puff between the eye and scene depth.
fn plume(p:vec3f)->f32{
    let eye=f.eye_time.xyz;
    let v=normalize(p-eye);
    let distance=length(p-eye);
    var density=0.;
    for(var k=0;k<4;k++){
        let base=f.flues[k];
        let ray=base.xyz-eye;
        let seed=f32(k)*5.82;
        let bound=ray+vec3f(0.67,1.15,0.13);
        if(length(cross(bound,v))>2.24||dot(bound,v)>distance+2.34||dot(bound,v)< -2.34){continue;}
        let lifetime=4.57+0.32*sin(seed);
        for(var i=0;i<17;i++){
            let u=fract(f.eye_time.w/lifetime+f32(i)/17.+seed*0.92);
            let birth=f.eye_time.w-lifetime*u;
            let curl=u*(0.216*sin(seed+birth*2.01)+0.074*cos(birth*5.4));
            let pull=0.4+0.21*gust(base.xyz,birth);
            let shift=vec3f(pull*u*(0.37+1.47*u)+curl,2.46*u+0.116*sin(birth*2.2)*u,0.242*u+0.18*u*sin(seed+birth*2.28));
            let center=ray+shift;
            let r=0.114+0.425*u+0.044*sin(seed+birth*4.06)*u;
            let miss=length(center-v*clamp(dot(v,center),0.,distance))/r;
            let fire=0.50+0.50*smoothstep(-0.44,0.78,sin(seed+birth*1.07)+0.45*sin(birth*3.72));
            let alpha=(1.-smoothstep(0.,1.,miss))*(1.-smoothstep(0.14,1.,u))*smoothstep(0.,0.064,u);
            density+=base.w*alpha*fire*0.39;
        }
    }
    return 1.-exp(-density);
}

// Small depth-tested quads in scene units. A boot touching mud emits either
// a fan of refractive-looking droplets or sunlit powder, never both.
struct Fleck {
    @builtin(position) clip:vec4f,
    @location(0) local:vec2f,
    @location(1) tint:vec4f,
    @location(2) seed:vec2f,
}
@vertex fn motes(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->Fleck{
    let step=f.steps[j/11u];
    let age=abs(step.w)-1.;
    let wet=step.w>0.;
    let index=f32(j%11u);
    let seed=step.xz+index*vec2f(0.741,1.527);
    let a=hash(seed);
    let b=hash(seed+3.2);
    let c=hash(seed+8.7);
    let theta=index*2.39+0.75*a;
    let turn=vec2f(sin(theta),cos(theta));
    let corner=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i];
    var spot=step.xyz;
    var radius=0.;
    var paint=vec4f(0.);
    var ratio=1.;
    if(age>=0.){
        if(wet && f.orchard.x==0.){
            let lift=1.08+0.73*b;
            let q=turn*(0.073+age*(0.48+0.47*c));
            spot+=vec3f(q.x,0.009+age*(lift-5.4*age),q.y);
            radius=(0.006+0.0091*c)*(1.-smoothstep(0.18,0.39,age));
            ratio=1.4;
            paint=vec4f(1.48,1.71,1.77,0.90);
        }else if(wet){
            let energy=select(select(.31,.61,j<36u),1.,j<11u);
            let lift=(.87+.92*b)*energy;
            let q=turn*(0.053+age*(0.41+0.29*c))-vec2f(.55,-.110)*age;
            spot+=vec3f(q.x,0.009+age*(lift-5.4*age),q.y);
            radius=energy*(0.0031+0.0065*c)*(1.-smoothstep(0.18,0.39,age));
            ratio=1.4;
            paint=vec4f(.7,.98,1.28,0.89);
        }else{
            let u=clamp((age-0.046*c)/(0.51+0.39*b),0.,1.);
            let q=turn*(0.061+0.19*u*a);
            let rise=0.017+0.207*u*b;
            spot+=vec3f(q.x+u*u*0.23,rise,q.y+0.04*u);
            let soft=index<6.;
            radius=select(0.007+0.013*a,(0.053+0.139*u)*(0.67+0.57*a),soft);
            let fade=smoothstep(0.,0.103,u)*(1.-smoothstep(0.135,1.,u));
            let dust=mix(vec3f(0.54,0.287,0.141),vec3f(1.23,0.973,0.62),0.7*b+u*0.3);
            paint=vec4f(dust,fade*select(0.72,0.335,soft));
            if(!soft){spot.y+=0.135*sin(3.14*u);}
        }
    }
    if(!wet){
        spot=mix(step.xyz,spot,.47);
        radius*=.46;
        paint.a*=.875;
    }
    var q=f.vp*vec4f(spot,1.);
    let span=radius*length(vec3f(f.vp[0].y,f.vp[1].y,f.vp[2].y));
    q+=vec4f(corner*vec2f(f.viewport.y/f.viewport.x,ratio)*span,0.,0.);
    if(paint.a<0.002||radius<=0.){q=vec4f(-2.,-2.,-2.,1.);}
    return Fleck(q,corner,paint,vec2f(a,select(0.,1.,wet)));
}
@fragment fn particles(h:Fleck)->@location(0) vec4f{
    var w=length(h.local);
    if(h.seed.y<0.5){
        w+=0.4*(noise(h.local*3.4+h.seed.x*35.)-0.5);
    }
    let opacity=1.-smoothstep(0.0+0.53*h.seed.y,1.,w);
    if(h.seed.y>0.5 && f.orchard.x>0.){
        let gleam=1.-smoothstep(.097,.53,length(h.local-vec2f(.16,.34)));
        return vec4f(h.tint.rgb*(.62+gleam+.25*w),h.tint.a*opacity*(.69+.26*w));
    }
    return vec4f(h.tint.rgb,h.tint.a*opacity);
}
struct Fullscreen {
    @builtin(position) p:vec4f, @location(0) uv:vec2f,
}
@vertex fn screen(@builtin(vertex_index)i:u32)->Fullscreen{
    let xy=vec2f(f32((i<<1u)&2u),f32(i&2u));
    return Fullscreen(vec4f(xy*vec2f(2,-2)+vec2f(-1,1),0,1),xy);
}
fn eye_z(z:f32)->f32{return (f.viewport.w*f.viewport.z)/(f.viewport.w-z*(f.viewport.w-f.viewport.z));}
fn ao(uv:vec2f,z:f32,pos:vec3f)->f32{
    let k=floor(uv*f.viewport.xy)+0.5;
    if(z>=1.){return 1.;}
    let x=k+vec2f(2.,0.);
    let y=k+vec2f(0.,2.);
    let dx=unproject(x/f.viewport.xy,depth_at(x))-pos;
    let dy=unproject(y/f.viewport.xy,depth_at(y))-pos;
    let n=normalize(cross(dy,dx));
    let radius=select(clamp(0.295*f.viewport.y/eye_z(z),3.,90.),f.viewport.x*0.012,f.sun_mode.w==8.);
    let rotation=0.2;
    var sum=0.;
    for(var i=0;i<12;i++){
        let ang=f32(i)*2.39996+rotation;
        let r=(f32(i)+0.39)/12.;
        let xy=floor(k+vec2f(cos(ang),sin(ang))*(1.6+radius*r*r))+0.5;
        let zz=depth_at(xy);
        let delta=unproject(xy/f.viewport.xy,zz)-pos;
        let d2=dot(delta,delta)+0.00001;
        sum+=max(0.,(dot(delta,n)-0.0018-0.0000028*eye_z(z)*eye_z(z))*inverseSqrt(d2)-0.105)*(1.-smoothstep(0.012,0.162,d2));
    }
    return 1.-min(sum*0.13,0.57);
}
fn resolve(uv:vec2f,cc:vec3f)->vec3f{
    let inv=1./f.viewport.xy;
    let dx=vec2f(inv.x,0.);let dy=vec2f(0.,inv.y);
    let l=color_at(uv-dx).rgb;
    let r=color_at(uv+dx).rgb;
    let u=color_at(uv-dy).rgb;
    let b=color_at(uv+dy).rgb;
    let avg=(l+r+u+b)*0.25;
    let edge=abs(luma(l-r))+abs(luma(u-b));
    return mix(cc,avg,0.076+0.32*smoothstep(0.105,0.59,edge));
}
@fragment fn develop(h:Fullscreen)->@location(0) vec4f{
    let uv=h.uv;
    let pixel=uv*f.viewport.xy;
    let z=depth_at(pixel);
    let p=unproject((floor(pixel)+0.5)/f.viewport.xy,z);
    let occ=ao(uv,z,p);
    let m=i32(f.sun_mode.w);
    if(m==6){return vec4f(vec3f(occ),1.);}
    let s=color_at(uv);
    let env=sky(normalize(p-f.eye_time.xyz));
    var col=mix(env,resolve(uv,s.rgb),s.a);
    if(m==0||m==2||m==5||m==8){
        col*=mix(vec3f(0.034,0.061,0.124),vec3f(1.),occ);
    }
    if(m==0){
        let coc=clamp(abs(1.-f.lens.x/eye_z(z))*f.lens.y*4.3,0.,5.5)*f.viewport.y/1080.;
        var glow=vec3f(0.);var defocus=vec3f(0.);
        for(var i=0;i<8;i++){
            let theta=f32(i)*2.39996;
            let v=vec2f(cos(theta),sin(theta))/f.viewport.xy;
            let tap=color_at(uv+v*(2.6+1.64*f32(i))).rgb;
            glow+=max(tap-vec3f(0.82),vec3f(0.));
            let near=color_at(uv+v*coc*(0.44+0.08*f32(i)));
            defocus+=mix(env,near.rgb,near.a);
        }
        col=mix(col,defocus*0.125*occ,0.86*smoothstep(0.36,1.95,coc))+glow*0.018;
        col=mix(col,vec3f(1.21,1.19,1.12),plume(p));
        col*=1.038-0.361*dot(uv-0.5,uv-0.5);
    }
    let hdr=max(col,vec3f(0.));
    // A soft shoulder only rolls off the sunlit highlights.
    let excess=max(hdr-0.61,vec3f(0.));
    let ldr=min(hdr,vec3f(0.61))+0.414*(1.-exp(-excess/0.414));
    var display=pow(ldr,vec3f(1./2.17));
    if(m==0){
        display=textureSampleLevel(palette,linear_filter,display*(32./33.)+0.5/33.,0.).rgb;
    }
    display*=f.lens.z;
    if(f.lens.w>0.5){display=pow(display,vec3f(2.2));}
    return vec4f(display,1.);
}
