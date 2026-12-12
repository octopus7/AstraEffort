// Shared studio light and original Rust Game material and motion functions.
struct Camera {
    vp:mat4x4f, light:mat4x4f,
    eye_time:vec4f, sun_span:vec4f,
    tile:vec4f, footprint:vec4f,
    source:vec4f, radiance:vec4f,
}
struct Frame { screen:vec4f, controls:vec4f, waves:array<vec4f,3>, light:Illumination, cameras:array<Camera,8>, lamps:array<vec4f,8>,
    grid:vec4f, studies:array<Illumination,4>, glow:vec4f }
@group(0) @binding(0) var<uniform> f:Frame;
@group(0) @binding(1) var<storage,read> joints:array<mat4x4f>;
@group(0) @binding(2) var sun_map:texture_depth_2d;
@group(0) @binding(3) var pcf:sampler_comparison;
@group(0) @binding(4) var sheets:texture_2d_array<f32>;
@group(0) @binding(5) var pigment:sampler;
@group(0) @binding(6) var beauty:texture_2d<f32>;
@group(0) @binding(7) var zmap:texture_depth_2d;
struct Placement { origin_scale:vec4f, rotation:vec4f, tint:vec4f }
@group(0) @binding(8) var<storage,read> placements:array<Placement>;
@group(0) @binding(9) var linear_filter:sampler;
@group(0) @binding(10) var palette:texture_3d<f32>;

struct Input {
    @location(0) p:vec3f, @location(1) n:vec3f, @location(2) uv:vec2f,
    @location(3) c:vec4f, @location(4) motion:vec4f, @location(5) data:vec4f,
    @builtin(vertex_index) i:u32, @builtin(instance_index) index:u32,
}
struct Hit {
    @builtin(position) clip:vec4f,
    @location(0) p:vec3f, @location(1) n:vec3f, @location(2) uv:vec2f,
    @location(3) c:vec4f, @location(4) data:vec4f, @location(5) edges:vec3f, @location(6) @interpolate(flat) slot:u32,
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
fn sky(d:vec3f,time:f32)->vec3f{
    let h=max(d.y,0.);
    let base=mix(vec3f(1.09,1.18,1.04),vec3f(0.24,0.65,1.12),smoothstep(-0.08,0.51,h));
    let uv=d.xz/(0.18+h)*1.19+time*vec2f(-0.008,0.001);
    let cloud=noise(uv)+noise(uv*2.17)*0.37+noise(uv*5.31)*0.155;
    let fill=smoothstep(0.77,0.86,cloud);
    return sky_energy()*mix(base,mix(vec3f(0.91,1.,1.08),vec3f(1.65,1.57,1.32),smoothstep(0.81,1.04,cloud)),fill);
}

// Filter in tile space, never read the next model's shadow.
fn shadow(cam:Camera,p:vec3f,n:vec3f,ground:bool)->f32{
    let clip=cam.light*vec4f(p+n*cam.sun_span.w*0.00072,1.);
    let uv=clip.xy*vec2f(0.5,-0.5)+0.5;
    if(any(abs(uv-0.5)>vec2f(0.477))){return 1.;}
    let r=select(0.0013,0.0075,ground)*env.indirect.w;
    let count=select(9u,21u,ground);
    var lit=0.;
    for(var i=0u;i<count;i++){
        let a=f32(i)*2.3999632;
        let d=sqrt((f32(i)+0.5)/f32(count))*r;
        let q=uv+vec2f(cos(a),sin(a))*d;
        lit+=textureSampleCompareLevel(sun_map,pcf,cam.tile.xy+q*cam.tile.zw,clip.z-0.000092);
    }
    return lit/f32(count);
}
fn gust(p:vec3f,t:f32)->f32{
    let phase=p.x*0.94+p.z*0.36-t*1.96+0.39*sin(p.z*0.83-t*0.81);
    let g=sin(phase)*0.5+0.5;
    return 0.68+1.56*g*g*g*g+0.23*sin(p.z*0.65-t*2.1)+0.12*cos(p.y*1.13+t*3.7);
}
fn rotate_vec(q:vec4f,p:vec3f)->vec3f {
    return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);
}
// Read instance_index in the entry point. On DX12 a struct forwarded
// wholesale to a helper can carry the draw-local SV_InstanceID rather
// than first_instance + SV_InstanceID. Both cameras and copies need the sum.
fn posed(v:Input,view:mat4x4f,instance:u32)->Hit{
    let slot = instance >> 24u;
    let copy = placements[instance & 0x00ffffffu];
    let root = copy.origin_scale.xyz;
    let scale = copy.origin_scale.w;
    var p=root+rotate_vec(copy.rotation,v.p*scale);
    var n=rotate_vec(copy.rotation,v.n);
    var color=vec4f(v.c.rgb*copy.tint.rgb,v.c.a);
    let m=v.motion;
    var params=v.data;
    let t=f.cameras[slot].eye_time.w;
    let k=i32(v.c.a*255.+0.5);
    if(k==44){
        let wave=swell(p.xz,t);
        p.y+=wave.x*v.data.x;
        if(v.data.y<0.5){n=normalize(vec3f(-wave.y,1.,-wave.z));}
    }else if(k==17||k==19){
        let wave=sin(p.x*5.7+p.z*4.53-t*2.31)+0.61*sin(p.x*7.7-p.z*9.72-t*3.08);
        let normal=select(v.n,vec3f(0.,1.,0.),k==19);
        p+=normal*(0.0055+0.012*v.data.y)*wave*smoothstep(0.01,0.22,v.data.w);
    }else if(k==18){
        let u=fract(v.data.x+t*v.data.w);
        p+=vec3f(v.data.y*u,4.*u*(1.-u)*v.data.z,0.038*sin(u*3.14+v.data.x*12.));
    }else if(m.x< -11.5){
        if((k==12 || k==47) && v.data.w>0.5){
            color=vec4f(mix(color.rgb,v.data.xyz*copy.tint.rgb,f.controls.z),v.c.a);
            params=vec4f(0.);
        }
        let bent=sway_tree(p,n,root,v.p.y*scale,m,t);
        p=bent[0];
        n=bent[1];
    }else if(m.x< -10.5){
        let phase=8.93*m.y-5.34*t+0.53*m.z;
        let wave=0.144*sin(phase)+0.045*sin(1.74*phase+0.82);
        p.x+=m.y*wave;
        p.y+=m.y*0.036*cos(phase);
        n=normalize(vec3f(1.,0.,(wave+m.y*(1.286*cos(phase)+0.7*cos(1.74*phase+0.82)))/1.398));
    }else if(m.x< -8.5){
        let h=m.y;
        let phase=m.z-6.45*h+2.58*t;
        p+=h*m.w*vec3f(sin(phase)+0.489*sin(1.83*phase),0.,cos(phase*0.916));
        p.y-=0.192*h*f.controls.z;
    }else if(m.x< -6.5){
        let half_angle=0.5*f.controls.z*v.data.w;
        let rotation=vec4f(v.data.xyz*sin(half_angle),cos(half_angle));
        let pivot=m.yzw;
        p=pivot+rotate_vec(rotation,p-pivot);
        n=rotate_vec(rotation,n);
        params=vec4f(0.);
    }else if(m.x< -5.5){
        // Constant-curvature bend. All vertices at one stem height use the same
        // local frame. Continue along the tangent through the rigid flower head.
        let up=rotate_vec(copy.rotation,vec3f(0.,1.,0.));
        let w=vec3f(1.,0.,0.34+0.2*sin(1.36*t+0.68*root.z));
        let wind=normalize(w-up*dot(w,up));
        let h=max(0.,v.p.y*scale);
        let length=max(0.001,m.y*scale);
        let arc=min(h,length);
        let phase=copy.tint.w+m.w;
        let tilt=(gust(root,t)-0.46+0.19*sin(phase+4.1*t)+0.073*sin(7.6*t+phase*2.4))*m.z;
        let angle=tilt*arc/length;
        let s=sin(angle);
        let c=cos(angle);
        let offset=dot(p-root,wind);
        let lateral=arc*angle*(0.5-angle*angle/24.)+(h-arc)*s;
        let rise=-arc*angle*angle/6.+(h-arc)*(c-1.);
        p+=wind*(lateral+offset*(c-1.))+up*(rise-offset*s);
        let nu=dot(up,n);
        let nw=dot(wind,n);
        n+=wind*(nu*s+nw*(c-1.))+up*(nu*(c-1.)-nw*s);
    }else if(m.x< -4.5){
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
        p=center+swirl*scale+vec3f(age*m.w+0.047*sin(a),-v.data.w*age+0.046*cos(a),0.11*age+0.05*sin(0.716*a));
        n=vec3f(0.,sin(a),-cos(a));
    }else if(m.x< -1.5){
        let a=t*m.w+m.y*2.;
        let beat=sin(45.*a+0.497*cos(a*4.86))*0.852+0.351;
        let flight=vec3f(0.003*cos(1.05*a),0.004*sin(3.1*a),0.003*sin(1.97*a));
        let x=v.uv.x;
        let theta=0.22*sin(a*1.97);
        let forward=vec3f(-sin(theta),0.,cos(theta));
        let side=vec3f(cos(theta),0.,sin(theta));
        p=v.p-vec3f(x,0.,v.uv.y)+flight+forward*v.uv.y+side*x*cos(beat)+vec3f(0.,abs(x)*sin(beat),0.);
        n=vec3f(0.,cos(beat),0.)-m.z*side*sin(beat);
    }else if(m.x<0.){
        let wind=gust(p,t);
        let amount=0.53*m.y*(wind+m.w*sin(m.z+4.25*t));
        p+=vec3f(amount,-0.15*abs(amount),amount*(0.31+0.27*sin(v.p.x*0.26+t*1.43)));
        n.x+=amount*0.42;
    }else if(m.x+m.y>0.){
        let a=joints[u32(m.x+0.5)];
        let b=joints[u32(m.y+0.5)];
        p=mix((a*vec4f(p,1)).xyz,(b*vec4f(p,1)).xyz,m.z);
        n=mix((a*vec4f(n,0)).xyz,(b*vec4f(n,0)).xyz,m.z);
        if(m.w>0.){p+=n*(m.w*sin(t*5.2+dot(v.p,vec3f(3.6,2.82,1.67)))*gust(v.p,t));}
    }
    if(k==45){
        let st=v.uv;
        let weight=max(0.,27.*st.x*st.y*(1.-st.x-st.y));
        let force=0.331+0.065*sin(2.47*t+3.9*st.y)+0.023*sin(18.2*st.x+3.81*t);
        p+=n*weight*force;
    }
    if(k==40 && v.data.y>0.5){
        let a=dot(p.xz,vec2f(36.4,21.4))+t*3.21;
        let b=dot(p.xz,vec2f(-15.5,43.4))-t*2.52;
        let heat=1.-f.controls.z;
        let dh=cos(a)*vec2f(36.4,21.4)+0.57*cos(b)*vec2f(-15.5,43.4);
        p.y+=heat*(sin(a)+0.57*sin(b))*0.0047;
        n=normalize(n-0.0047*vec3f(dh.x,0.,dh.y)*heat);
    }
    var bary=vec3f(0);bary[v.i%3u]=1.;
    return Hit(view*vec4f(p,1),p,n,v.uv,color,params,bary,slot);
}

@vertex fn caster(v:Input)->@builtin(position) vec4f{return posed(v,f.cameras[v.index >> 24u].light,v.index).clip;}
@vertex fn solid(v:Input)->Hit{return posed(v,f.cameras[v.index >> 24u].vp,v.index);}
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
    if(k==0){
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
        let lawn=c+grass*0.55+vec3f(0.043,0.035,-0.019)*(gust(p,f.cameras[h.slot].eye_time.w)-0.63)*(1.-d.w);
        c=mix(earth,lawn,green);
    }else if(k==1||k==2){
        c+=grain(uv*0.85,k+4)*0.74;
        if(k==1 && d.w>0.){
            let spots=noise(uv*6.1)*0.7+noise(uv*21.41)*0.3;
            let coverage=smoothstep(0.735,1.38,d.w+spots+0.17*rough);
            let moss=mix(vec3f(0.251,0.372,0.105),vec3f(0.63,0.69,0.26),spots);
            c=mix(c,moss+grain(uv*1.8,4)*0.68,coverage);
        }
    }else if(k==27){
        // Cut loam. Broken lenses of sand and tiny inclusions have a fixed
        // scale relative to the depth of the specimen's soil section.
        let strata=uv+0.16*vec2f(noise(uv*3.51),noise(uv*1.49));
        let sand=noise(strata*vec2f(2.0,11.4))+0.48*noise(strata*vec2f(5.8,29.4));
        let dex=vec2f(5.7,8.35)*strata;
        let id=floor(dex);
        let r=hash(id);
        let center=vec2f(hash(id+1.5),hash(id-0.711))*0.49+0.25;
        let d2=length(fract(dex)-center);
        let flint=(1.-smoothstep(0.025+0.132*r,0.087+0.152*r,d2))*smoothstep(0.42,0.7,r);
        c+=grain(uv*0.47,5)*0.65+vec3f(0.104,0.078,0.036)*(sand-0.61)+rough*0.051;
        c=mix(c,vec3f(0.46,0.358,0.27)*(0.45+1.35*hash(id-7.12)),flint);
    }else if(k==3||k==16||k==23){c+=grain(uv*0.7,3)*0.49+rough*0.042;
    }else if(k==4||k==5){
        let g=grain(uv*select(vec2f(1.62,0.87),vec2f(0.93,0.79),k==4),select(1,0,k==4));
        c+=g*select(0.58,0.79,k==4);
        if(k==4 && d.w< -0.5){c=birch(c,d.xy);}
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
    }else if(k==29){
        // Warm cast brass, occasional flecks of cooler tarnish.
        let oxide=noise(uv*31.7)+0.49*noise(uv*109.1);
        c=mix(c,c*vec3f(0.53,0.76,0.86),smoothstep(1.06,1.47,oxide)*0.61);
        c+=0.063*(oxide-0.73);
    }else if(k==30){
        let pores=noise(uv*541.67)-0.5;
        let grain=noise(uv*vec2f(72.1,43.1))+0.42*noise(uv*179.33)-0.72;
        let detail=1.-smoothstep(0.0008,0.0038,length(fwidth(uv)));
        c*=1.+grain*0.119+pores*detail*0.17+rough*0.084;
    }else if(k==31){
        let threads=sin(uv*2072.);
        let weave=(threads.x+threads.y)*0.029;
        let detail=1.-smoothstep(0.0004,0.0018,length(fwidth(uv)));
        c*=1.+weave*detail+0.083*(noise(uv*17.92)-0.5);
    }else if(k==32){
        c+=0.043*(noise(uv*42.72)-0.5);
    }else if(k==38){
        let stream=d.x==1.;
        let sample_uv=select(q,p.xz,d.x==2.);
        let offset=select(0.,f.cameras[h.slot].eye_time.w*0.694,stream);
        let sand=noise((sample_uv+vec2f(offset))*vec2f(511.,637.))-0.5;
        c*=1.+select(0.284,0.68,stream)*sand;
    }else if(k==45){c=sailcloth(uv,c);
    }else if(k==47){c=fruit_skin(uv,c);
    }else if(k==48){c=cotton_fibre(d.xyz,c);
    }else if(k==49){c=latte(uv);
    }else if(k==50){c=crumb(uv,c);
    }else if(k==51){c*=0.943+0.139*noise(uv*66.3);
    }else if(k==52){c=gelato(p,c);
    }else if(k==55){c=mix(vec3f(0.949,0.892,0.857),transmission(uv,3.6,0.),smoothstep(0.396,0.944,f.controls.z));
    }else if(k==57){c=straw(uv,n,c);
    }else if(k==42){c=globe_paint(d,c);
    }else if(k==34){c=survey(uv);
    }else if(k==25){
        let radial=uv.x-0.5;
        let vein=sin(61.9*radial+0.76*sin(uv.y*4.51+radial*7.31));
        let fade=1.-smoothstep(0.032,0.098,fwidth(uv.x));
        let crinkle=noise(vec2f(radial*27.61,uv.y*5.32))-0.5;
        c*=1.+fade*(0.036*vein+0.12*crinkle)*smoothstep(0.,0.6,uv.y);
    }else if(k==21){
        // Butterfly wings use local metre UVs. The folded fan follows each beat.
        let wing=vec2f(abs(uv.x),uv.y)*25.;
        let r=length(wing);
        let a=atan2(wing.y,wing.x);
        let veins=1.-smoothstep(0.014,0.047,abs(sin(a*8.)));
        let edge=smoothstep(0.75,0.97,r);
        let root=1.-smoothstep(0.015,0.22,wing.x);
        let dots=1.-smoothstep(0.030,0.060,length((wing-vec2f(0.75,0.38))*vec2f(1.,1.1)));
        c=mix(c,vec3f(0.37,0.20,0.093),0.23*veins+0.72*edge+0.62*root);
        c=mix(c,vec3f(0.98,0.96,0.78),dots);
    }else if(k==26){
        // Soft paint mottling in rest UVs. The weave travels with the garment.
        let dye=noise(uv*21.4)+0.44*noise(uv*87.1)-0.72;
        c*=1.+0.078*dye;
    }else if(k==15){c+=0.044*rough;
    }else if(k==20){c*=0.91+0.09*sin(217.*uv.y+49.*uv.x);}
    // Lenticel coordinates do not carry the usual dirt and moss weights.
    if(k>0 && k<35 && k!=13 && k!=14 && k!=25 && !(k==4 && d.w< -0.5)){
        let grit=smoothstep(0.05,0.37,rough+0.27*d.x);
        c=mix(c,c*vec3f(0.76,0.675,0.60),grit*d.x);
        c=mix(c,vec3f(0.37,0.47,0.173)+0.14*rough,d.y*smoothstep(-0.33,0.29,rough+0.36*d.y));
        c*=1.-0.192*d.z;
    }
    return clamp(c,vec3f(0.04),vec3f(1.08));
}

fn caustics(q:vec2f,t:f32)->f32{
    let a=sin(q.x*9.15+sin(q.y*6.3-t*0.97)*1.24-t*0.93);
    let b=sin(q.y*10.3+cos(q.x*6.1-t*1.2)+t*0.54);
    let c=sin(dot(q,vec2f(-7.6,9.45))+t*1.27);
    return pow(max(0.,1.-abs(a+b*0.73+c*0.49)*0.86),5.);
}

// Compact cutaway display. Bank depth is part of the source water vertices.
fn flow(h:Hit,k:i32,n:vec3f,v:vec3f,vis:f32,t:f32)->vec3f {
    if(k==28){
        if(h.data.x>0.5){return rice_water(h.p,v,t);}
        let r=reflect(-v,n);
        return mix(vec3f(0.31,0.50,0.56),sky(r,t),0.36+0.15*noise(h.p.xz*4.));
    }
    let p=h.p;
    let d=h.data;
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

    let deep=smoothstep(0.01,0.52,d.w);
    let rim=pow(1.-clamp(dot(v,water_n),0.,1.),3.);
    let lines=caustics(p.xz+ripple*0.032,t)*vis;
    let body=mix(vec3f(0.48,0.78,0.677),vec3f(0.122,0.522,0.479),deep);
    let wash=0.88*d.x+0.281*d.y+0.68*d.z+steep*0.578;
    let foam=smoothstep(0.53,1.43,wash*(0.68+0.63*a)+0.51*b+0.23*c-0.28);
    let streak=wash*smoothstep(0.77,0.94,b*0.47+c*0.53);
    let shallow=body+vec3f(0.056,0.134,0.071)*lines+0.075*ripple.y;
    let reflected=mix(shallow,sky(reflect(-v,water_n),t),0.062+0.28*rim);
    return mix(reflected,vec3f(0.87,1.12,1.04),clamp(foam+streak,0.,1.));
}
fn shade(h:Hit,k:i32,cam:Camera,mode:i32)->vec3f{
    let p=h.p;
    let eye=cam.eye_time.xyz;
    let v=normalize(eye-p);
    var n=normalize(h.n);
    if(k==45){
        let plane=cross(dpdx(p),dpdy(p));
        n=normalize(plane*sign(dot(plane,v))+v*0.000000001);
    }
    if(k==38 && h.data.x==2.){
        let plane=cross(dpdx(p),dpdy(p));
        n=normalize(plane*sign(dot(plane,n))+n*0.000000001);
    }
    let sun=cam.sun_span.xyz;
    let leaf=k==12||k==13||k==14||k==15||k==21||k==25;
    var base=surface(h,n,k);
    var nl=max(0.,dot(n,sun));
    if(leaf){nl=0.20+0.6*nl+0.2*abs(dot(n,sun));}
    let vis=shadow(cam,p,n,false);
    let sky_amount=0.57+0.43*n.y;
    let bounce=vec3f(0.31,0.202,0.136)*(1.-sky_amount);
    let sky_occ=0.71+0.27*sky_amount;
    let soft=mix(vec3f(0.47,0.54,0.61),vec3f(1.13,1.13,1.09),sky_occ);
    let ambient=(vec3f(0.248,0.274,0.375)*sky_amount+vec3f(0.086,0.091,0.107)+bounce)*soft*env.indirect.rgb;
    let sunlight=vec3f(1.081,0.974,0.801)*vis*(0.105+0.895*nl)*env.direct.rgb;
    if(mode==1){
        let e=h.edges/max(fwidth(h.edges),vec3f(0.00001));
        let line=smoothstep(0.34,1.18,min(e.x,min(e.y,e.z)));
        return mix(vec3f(0.068,0.124,0.124),vec3f(0.88,0.855,0.758),line);
    }
    if(k==17||k==28){base=flow(h,k,n,v,vis,cam.eye_time.w);}
    if(k==18){base=vec3f(0.94,1.09,1.04);}
    if(k==19){
        let depth=smoothstep(0.,0.33,h.data.z);
        base=mix(vec3f(0.29,0.73,0.65),vec3f(0.08,0.34,0.37),depth);
    }
    if(mode==2){base=vec3f(0.847,0.805,0.73);}
    if(mode==3){
        let uv=h.uv*8.;
        let c=0.5+0.5*cos(3.14159*(floor(uv.x)+floor(uv.y)));
        return mix(vec3f(0.049,0.194,0.19),vec3f(0.89,0.83,0.68),c);
    }
    if(mode==4){return base*base;}
    let rim=pow(1.-abs(dot(n,v)),3.);
    let spec=pow(max(dot(normalize(sun+v),n),0.),select(19.,63.,k==10));
    var c=base*base*(ambient+sunlight*(0.88+0.173*sky_occ));
    c+=vis*spec*select(0.028,0.234,k==10)*vec3f(1.1,0.91,0.68)*env.direct.rgb;
    c+=edge_light(sun,n,rim,vis,base);
    if(leaf){c+=base*vec3f(0.176,0.179,0.026)*vis*rim*env.specular.rgb;}
    if(k==38 && mode==0){c+=vec3f(0.125,0.064,0.009)*base*env.indirect.rgb;}
    if(k==25 && mode==0){ c+=base*base*vec3f(0.34,0.25,0.14)*(0.32+0.68*vis)*max(0.,-dot(n,sun))*env.direct.rgb; }
    if((k==29||k==32||k==30)&&mode==0){
        let r=reflect(-v,n);
        let up=clamp(0.5+0.5*r.y,0.,1.);
        let sky=env.specular.rgb*mix(vec3f(0.42,0.254,0.164),vec3f(1.14,1.24,1.32),smoothstep(0.32,0.59,up));
        let softbox=env.specular.rgb*pow(max(0.,dot(normalize(vec3f(-0.51,0.81,0.62)),r)),5.8);
        let accent=env.direct.rgb*pow(max(0.,dot(sun,r)),23.);
        if(k==29){
            let alloy=base*base;
            c=c*0.57+alloy*(sky*(0.29+0.29*vis)+vis*accent*0.82);
            c+=mix(base,vec3f(1.),0.38)*(0.11*rim*env.specular.rgb+0.25*vis*softbox+0.24*vis*accent);
        }else if(k==32){
            c+=sky*(0.016+rim*0.14)+vis*(softbox*0.13+accent*0.21);
        }else{
            c+=vis*(0.036*softbox+0.039*rim)*vec3f(1.03,0.91,0.72);
        }
    }
    if((k==11||k==22)&&mode!=2){
        c*=vec3f(0.43,0.568,0.52);
        var r=reflect(-v,n);
        if(k==22){
            let ray=p.xz-vec2f(0.159,-8.673);
            let wet=sin(length(ray)*46.-6.8*cam.eye_time.w);
            r=reflect(-v,normalize(n+vec3f(wet*ray.x,0.,wet*ray.y)*0.26));
            c+=smoothstep(0.82,1.,wet)*vec3f(0.016,0.044,0.049);
        }
        c=mix(c,sky(r,cam.eye_time.w),0.031+0.391*rim)+vec3f(0.03,0.049,0.046);
    }
    if(((k>=17&&k<=19)||k==28)&&mode==0){c=base*base*(0.73+0.33*vis)*sky_energy();}
    if(mode==5){c=0.52*(ambient+sunlight);}

    if(k==43 && mode==0){
        let peak=pow(abs(dot(n,v)),9.);
        let lens=mix(vec3f(0.051,0.136,0.198),vec3f(0.146,0.289,0.359),0.52+0.47*n.y);
        let bulb=local_energy(cam)*(vec3f(0.951,0.774,0.462)+peak*vec3f(1.34,1.52,2.1));
        return lens+bulb+glass_film(cam,n,v)*0.53;
    }
    if(k==44 && mode==0){
        return sea(h,cam,n,v,vis)*sky_energy();
    }
    if(k==45 && mode==0){
        let back=max(-dot(n,sun),0.);
        c+=base*base*vec3f(0.53,0.423,0.281)*back*(0.23+0.77*vis)*env.direct.rgb;
    }
    if(k==46 && mode==0){
        let lens=(p-cam.source.xyz)/cam.source.w;
        let on=1.-smoothstep(0.69,0.82,abs(lens.y));
        let film=glass_film(cam,n,v);
        let uv=p.xy*327.;
        let grid=min(1.,0.71+0.29*cos(uv.x)*cos(uv.y));
        let ring=0.87+0.13*cos(length(lens.xy)*72.);
        let heat=1.12+1.83*pow(max(0.,n.z),5.);
        let dark=vec3f(0.012,0.018,0.026)+0.124*base*base;
        let light=local_energy(cam)*heat;
        return (dark*env.indirect.rgb+light*on)*ring*grid+film*0.23;
    }
    if(k==47 && mode==0){
        let spot=pow(max(0.,dot(n,normalize(v+sun))),41.);
        let edge=pow(1.-abs(dot(n,v)),2.);
        c+=vis*spot*0.121*env.direct.rgb;
        c+=edge*(vec3f(0.029,0.032,0.047)+0.116*base)*env.specular.rgb;
        c+=0.173*base*base*vis*clamp(-dot(sun,v),0.,1.)*env.direct.rgb;
    }
    if(k==48 && mode==0){
        let fuzz=0.128+0.203*pow(1.-abs(dot(n,v)),1.36);
        c=c*0.724+base*base*fuzz*env.indirect.rgb;
        c+=base*vec3f(0.163,0.131,0.098)*vis*env.direct.rgb;
    }
    if(k==49 && mode==0){
        c+=glass_film(cam,n,v)*0.153*env.specular.rgb;
        c+=base*base*vec3f(0.19,0.146,0.13)*env.indirect.rgb;
    }
    if(k==50 && mode==0){
        let lobe=pow(max(0.,dot(n,normalize(v+sun))),19.);
        c+=vis*lobe*vec3f(0.152,0.097,0.052)*env.direct.rgb;
        c+=base*base*vec3f(0.163,0.106,0.048)*env.indirect.rgb;
    }
    if(k==51 && mode==0){
        let bounce=reflect(-v,n);
        let highlight=pow(max(0.,dot(bounce,sun)),53.);
        let gleam=pow(max(0.,dot(bounce,normalize(vec3f(0.38,0.88,-0.18)))),14.);
        c+=vec3f(0.31,0.13,0.018)*base*base*env.indirect.rgb;
        c+=vis*(highlight+0.186*gleam+0.46*glass_film(cam,n,v))*env.specular.rgb;
    }
    if(k==52 && mode==0){
        let scatter=base*base*(0.177+0.079*vis);
        c=c*0.916+scatter*env.indirect.rgb+0.033*rim*env.specular.rgb;
    }
    if(k==53 && mode==0){
        return picture(h,cam,n,v);
    }
    if((k==54 || k==58) && mode==0){
        // A shutter, claw or door may move while the marquee stays on.
        let dim=select(0.,f.controls.z,k==54);
        let lead=mix(0.041,1.471,1.-dim);
        return base*base*(lead+0.183*ambient)+glass_film(cam,n,v)*0.214;
    }
    if(k==56 && mode==0){
        let pulse=max(0.,1.-abs(f.controls.z-0.076)/0.056);
        c+=vec3f(3.3,3.5,4.11)*pulse*pulse;
    }
    if(k==42 && mode==0){
        if(h.data.w<0.5){
            let emission=base*base+vec3f(0.248,0.331,0.037)*(1.-rim);
            return mix(c,emission,1.-f.controls.z);
        }
        c+=vis*spec*0.165+rim*0.083;
    }
    if(k==41 && mode==0){
        // Record grooves scatter the studio light perpendicular to the track.
        let delta=p.xz-vec2f(-0.033,0.018);
        let radial=delta/max(length(delta),0.00001);
        let half_dir=normalize(sun+v);
        let stripe=1.-abs(dot(radial,half_dir.xz));
        let grooves=0.79+0.21*cos(3741.*length(delta));
        let glint=grooves*(0.17*pow(stripe,11.)+0.075*pow(stripe,3.));
        c+=vec3f(0.69,0.75,1.)*(glint+0.016)*max(n.y,0.)*(0.32+0.68*vis);
    }
    if(k==40 && mode==0){return brew(h,n,v,cam,base);}
    if(k==39 && mode==0){
        let r=reflect(-v,n);
        let edge=pow(max(0.,1.-abs(dot(n,v))),1.56);
        let cobalt=vec3f(0.033,0.193,0.296);
        let violet=vec3f(0.213,0.078,0.287);
        c=mix(cobalt,violet,smoothstep(-0.099,0.347,r.y));
        c=c*(0.44+0.56*abs(dot(n,v)))+edge*vec3f(0.013,0.18,0.23);
        let lo=smoothstep(-0.271,-0.132,r.y);
        let hi=1.-smoothstep(-0.131,-0.104,r.y);
        c+=lo*hi*vec3f(0.157,0.168,0.221);
        c+=0.23*glass_film(cam,n,v);
    }
    if(k==36 && mode==0){return facet(h,cam,n,v,base,vis);}
    if(k==35 && mode==0){return elixir(h,cam,v,n,base);}
    if(cam.source.w>0.){
        if(k==33 && mode==0){return lantern(cam,p,n,v,base);}
        if(mode==0||mode==5){c+=local_light(cam,p,n,v,base);}
    }

    return c;
}
@fragment fn paint(h:Hit)->@location(0) vec4f{
    env=illumination(h.slot);
    let cam=f.cameras[h.slot];
    let mode=i32(f.screen.z);
    let k=i32(h.c.a*255.+0.5);
    if(k==24){
        // Keep the receiver as a depth holdout for submerged roots.
        if(f.screen.w<0.){return vec4f(0.);}
        let uv=(h.p.xz-cam.footprint.xy)/cam.footprint.zw;
        let d=dot(uv,uv);
        let contact=exp(-d*8.)*0.159+exp(-d*2.23)*0.067;
        let shade_amount=1.-shadow(cam,h.p,vec3f(0.,1.,0.),true);
        let extent=length(h.p.xz-cam.footprint.xy)/cam.sun_span.w;
        let xy=abs((cam.vp*vec4f(h.p,1.)).xy);
        let fade=1.-smoothstep(0.67,0.99,max(xy.x,xy.y));
        let weight=(1.-smoothstep(0.21,0.62,extent))*fade;
        let ink=select(0.16,0.035,mode==1||mode==3||mode==4);
        let occlusion=weight*min(0.63,(contact+ink*shade_amount)*env.direct.w);
        return vec4f(receiver(cam,h.p,occlusion,weight,mode),0.);
    }
    // Street puddles use a local circular mask. Terrace edges follow the banks.
    if(k==28 && h.data.x<0.5 && length(h.uv)+0.15*(noise(h.p.xz*10.)-0.5)>1.){discard;}
    let hdr=max(shade(h,k,cam,mode),vec3f(0.));
    let excess=max(hdr-0.61,vec3f(0.));
    let ldr=min(hdr,vec3f(0.61))+0.414*(1.-exp(-excess/0.414));
    var display=pow(ldr,vec3f(1./2.17));
    if(mode==0){ display=textureSampleLevel(palette,pigment,display*(32./33.)+0.5/33.,0.).rgb; }
    return vec4f(display,1.);
}
