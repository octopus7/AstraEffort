@group(1) @binding(0) var shadows: texture_depth_2d;
@group(1) @binding(1) var depthSampler: sampler_comparison;
@group(1) @binding(2) var atlas: texture_2d<f32>;
@group(1) @binding(3) var letterSampler: sampler;
@group(1) @binding(6) var portraits: texture_2d<f32>;
fn hash(p:vec2f)->f32{
    var r=fract(vec3f(p.xyx)*vec3f(.1031,.103,.0973));
    r+=dot(r,r.yzx+33.33);
    return fract((r.x+r.y)*r.z);
}
fn noise(p:vec2f)->f32{
    let i=floor(p);var f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2f(1,0)),f.x),mix(hash(i+vec2f(0,1)),hash(i+1.),f.x),f.y);
}
fn fbm(p:vec2f)->f32 {
    return .51*noise(p)+.26*noise(p*2.07+17.)+.14*noise(p*4.22-4.)+.065*noise(p*8.15)+.025*noise(p*16.5);
}
struct Mesh {
    @location(0) pos:vec3f,@location(1) normal:vec3f,@location(2) color:vec4f,
    @location(3) c0:vec4f,@location(4) c1:vec4f,@location(5) c2:vec4f,@location(6) c3:vec4f,
    @location(7) info:vec4f
}
struct Vary {
    @builtin(position) clip:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,
    @location(2) color:vec3f,@location(3) @interpolate(flat) info:vec4f,
    @location(4) local:vec4f
}
fn warning_limit(d:vec2f,w:Warning,r:f32)->f32 {
    let circle=w.area.z-r;
    if w.facing.w>.5 {return circle;}
    let aim=w.facing.xy;
    let lateral=abs(dot(d,vec2f(aim.y,-aim.x)));
    let along=dot(d,aim);
    let sector=along*sqrt(1.-w.facing.z*w.facing.z)-lateral*w.facing.z;
    return min(circle,sector);
}

fn position(m:Mesh, pose:mat4x4f)->vec3f{
    let k=m.info.x;
    var local=m.pos;
    if k==5. {local=apprentice_vertex(m);}
    var p=(pose*vec4f(local,1.)).xyz;
    if k==5. && m.info.y == -3. { p=drape(p,m.pos,m.normal); }
    if k==11. {
        let v=m.color.g;
        let phase=cam.motion.x*2.72+m.c3.x-m.c3.z*.6;
        let flutter=sin(phase-v*5.+m.color.r*3.);
        let breeze=1.+cam.weather.y+cam.weather.x*.3;
        p+=m.c0.xyz*v*(sin(phase*.57)*.084+v*.121)*breeze;
        p+=m.c2.xyz*v*(.18+.127*flutter)*breeze;
        p.y+=.13*v*v*(1.+flutter)*breeze;
    }
    if (k>1.5 && k<4.5) || k==8. {
        let t=cam.motion.x;
        let field=sin(p.x*.52+p.z*.19-t*1.64);
        let gust=smoothstep(-.36,.98,field);
        let wave=sin(p.x*1.42+p.z*.42-t*2.38)+.39*sin(p.x*.55-p.z*2.03-t*3.48);
        let breeze=(.28+gust*.79+wave*.3)*(1.+.56*cam.weather.y);
        if k==3. || k==8. {
            let flex=max(m.pos.y-1.55,0.)*.012;
            p.x+=flex*breeze;
            p.z+=flex*.35*sin(p.z*.5-t*1.53);
            if k==8. {
                p.y+=.029*m.color.a*sin(p.x*6.+p.z*4.-t*4.8);
                p.x+=.036*m.color.a*breeze;
            }
        } else {
            let weight=select(m.color.g*m.color.g,m.pos.y*4.2,k==4.);
            let toFoot=p-cam.hero.xyz;
            let step=1.-smoothstep(.05,.55,length(toFoot));
            let shock=p.xz-cam.gust.xy;
            let shockSize=length(shock);
            let impulse=cam.gust.w*(1.-smoothstep(.0,.96,abs(shockSize-cam.gust.z)));
            let shove=toFoot.xz*.43*step+shock*(impulse*.21/max(.15,shockSize));
            let offset=(shove+vec2f(.045,.012)*breeze)*weight;
            p.x+=offset.x;
            p.z+=offset.y;
            p.y-=weight*(.071*step+.047*impulse+.013*gust+.063*cam.motion.w);
            if k==4. { p.y-=max(0.,m.pos.y)*.49*cam.motion.w; }
            // Part the blades at the boundary so tall red tips cannot
            // obscure the mark when viewed at a low angle.
            if k==2. && cam.screen.w>0. {
                var flatten=0.;
                for(var j=0u;j<u32(cam.screen.w);j++) {
                    let mark=cam.warnings[j];
                    let d=p.xz-mark.area.xy;
                    if dot(d,d)<(mark.area.z+.34)*(mark.area.z+.34) {
                        let edge=warning_limit(d,mark,length(d));
                        let press=1.-smoothstep(.075,.262,abs(edge));
                        flatten=max(flatten,max(press,smoothstep(-.07,.04,edge)*.32));
                    }
                }
                p.y-=m.color.g*flatten*.34;
            }
        }
    }
    return p;
}
struct ShadowVertex {
    @builtin(position) clip:vec4f,
    @location(0) local:vec3f,
    @location(1) @interpolate(flat) info:vec4f,
}
@vertex fn shadow_vs(in:Mesh)->ShadowVertex {
    return ShadowVertex(cam.light*vec4f(position(in,skin_pose(in)),1.),in.pos,in.info);
}
@fragment fn shadow_fs(in:ShadowVertex) {
    if in.info.x==6. && in.info.w<0. {
        if erosion(in.local,in.info.y,-in.info.w)<0. {discard;}
    }
}
@vertex fn model_vs(in:Mesh)->Vary {
    let pose=skin_pose(in);
    let wp=position(in,pose);
    let a=pose[0].xyz; let b=pose[1].xyz; let c=pose[2].xyz;
    let normal=normalize(mat3x3f(cross(b,c),cross(c,a),cross(a,b))*in.normal)
        *select(1.,-1.,dot(a,cross(b,c))<0.);
    var info=in.info;
    if info.x==7. {
        // Moving inside a hollow tower should never reveal the back of its walls.
        let axis=cam.hero.xz-cam.eye.xz;
        let delta=in.c3.xz-cam.eye.xz;
        let t=clamp(dot(delta,axis)/max(dot(axis,axis),.001),0.,1.);
        let nearest=length(delta-axis*t)/length(in.c0.xyz);
        info.w=(1.-smoothstep(2.75,3.22,nearest))*(1.-smoothstep(.79,1.,t));
    }
    return Vary(cam.view*vec4f(wp,1.),wp,normal,in.color.rgb,info,vec4f(in.pos,round(in.color.a*255.)));
}
fn shadow_at(p:vec3f,n:vec3f)->f32{
    let q=cam.light*vec4f(p+n*.025,1.);
    let uv=q.xy*vec2f(.5,-.5)+.5;
    let f=1.-smoothstep(.448,.49,max(abs(uv.x-.5),abs(uv.y-.5)));
    let texel=.62/3072.;
    var s=0.;
    for (var y=-1; y<=1; y++){
        for (var x=-1; x<=1; x++){
            s+=textureSampleCompareLevel(shadows,depthSampler,uv+vec2f(f32(x),f32(y))*texel,q.z-.00024);
        }
    }
    return mix(1.,s/9.,f);
}
// Cut only the space between the lens and the character. Dither the edge in
// screen space for a stable transition without affecting shadow casters.
fn occluded(p: vec3f, pixel: vec2f, enemy: bool) -> bool {
    let axis = cam.hero.xyz + vec3f(0.,.84,0.) - cam.eye.xyz;
    let d = p - cam.eye.xyz;
    let t = dot(axis,d) / dot(axis,axis);
    let gap = (1. - t) * length(axis);
    let off = d - t * axis;
    let radius = length(off * vec3f(1.,.74,1.));
    let reach = select(1.22, .36, enemy);
    let center = smoothstep(.03, .42, gap) * (1.-smoothstep(reach*.79, reach*1.25, radius));
    let near = 1.-smoothstep(.80, 1.28, length(d));
    let fade = max(near,center * select(1., .78, enemy));
    return fade > fract(52.982 * fract(dot(floor(pixel),vec2f(.06711056,.00583715))));
}
fn contact_visibility(xz:vec2f)->f32 {
    var ambient=0.;
    for (var i=0u; i<u32(cam.hero.w); i++) {
        let foot=cam.contacts[i];
        let delta=foot.xy-xz;
        let falloff=max(0.,1.-dot(delta,delta)*foot.z);
        ambient+=falloff*falloff*foot.w;
    }
    return min(ambient,.65);
}
// Project warnings onto both soil and grass to avoid the blades hiding the
// outline. Positive signed distance is inside the horizontal impact region.
fn warning_tint(p:vec2f,base:vec3f,dist:f32)->vec3f {
    var rgb=base;
    let soft=.009+dist*.00165;
    for(var i=0u;i<u32(cam.screen.w);i++) {
        let w=cam.warnings[i];
        let d=p-w.area.xy;
        let radius=w.area.z;
        if dot(d,d)>(radius+.18)*(radius+.18) { continue; }
        let r=length(d);
        let thrown=w.facing.w>.5;
        let limit=warning_limit(d,w,r);
        if limit<-.12 { continue; }
        let t=clamp(w.area.w,0.,1.);
        let cover=1.-smoothstep(-soft,soft,-limit);
        let pulse=smoothstep(.72,.98,t);
        let fill=radius*select(t,1.-t,thrown);
        let surge=1.-smoothstep(-.02,.064,r-fill);
        let ember=mix(vec3f(1.05,.395,.132),vec3f(1.14,.216,.108),t);
        let inside=.092+.102*pulse+select(.107*surge,.104*(1.-surge),thrown);
        rgb=mix(rgb,ember,inside*cover);
        let rim=1.-smoothstep(.016,.032+soft,abs(limit));
        let outline=1.-smoothstep(.035,.074+soft,abs(limit));
        let edge=1.-smoothstep(.007,.022+soft,abs(r-fill));
        rgb=mix(rgb,vec3f(.51,.085,.072),.69*outline);
        rgb=mix(rgb,ember,rim);
        rgb=mix(rgb,vec3f(1.48,.872,.325),cover*edge*(.57+.29*pulse));
        if thrown {
            let radial=min(abs(d.x),abs(d.y));
            let tick=(1.-smoothstep(.013,.02+soft,radial))*smoothstep(.76,.87,r/radius);
            rgb=mix(rgb,vec3f(1.33,.76,.29),tick*cover);
        }
    }
    return rgb;
}
fn accent(p:vec3f,n:vec3f)->vec3f {
    var c=vec3f(0.);
    for(var i=0u;i<4u;i++) {
        let lamp=cam.sparks[i];
        if lamp.center.w==0. {break;}
        let offset=lamp.center.xyz-p;
        let radius=dot(offset,offset);
        let power=max(0.,1.-radius*lamp.center.w);
        let lambert=max(0.,dot(offset,n)*inverseSqrt(max(.025,radius)));
        c+=lamp.color.xyz*power*power*(.28+.72*lambert);
    }
    return c;
}
@fragment fn model_fs(in:Vary)->@location(0) vec4f{
    let p=in.p;let k=in.info.x;
    let n=normalize(in.n);
    let view=normalize(cam.eye.xyz-p);
    let dist=distance(cam.eye.xyz,p);
    if cam.preview.y>.5 && (k==2. || k==4.) && distance(p.xz,cam.hero.xz)<.87 {discard;}
    if k==7. && in.info.w>fract(52.982*fract(dot(floor(in.clip.xy),vec2f(.06711056,.00583715)))) { discard; }
    if (k==0. || k==3. || k==6. || (k>=7. && k<=11.)) && dist<11. && occluded(p,in.clip.xy,k==6.) { discard; }
    let lam=dot(n,cam.key.xyz);
    let directionality=smoothstep(.01,.16,abs(cam.solar.y));
    let lighting=mix(.44+.23*n.y,.26*max(lam,0.)+.74*smoothstep(-.1,.19,lam),directionality);
    let cloudshade=smoothstep(.41,.68,noise(p.xz*.035+cam.motion.y*vec2f(-.019,.007)));
    let shadow=mix(1.,shadow_at(p,n),cam.key.w);
    let sunward=(1.-.18*cloudshade*cam.key.w);
    let diffuse=mix(cam.shade.xyz,cam.sunlit.xyz,lighting*shadow*sunward);
    let hemi=clamp(n.y*.5+.5,0.,1.);
    var rgb=in.color*in.info.y*diffuse*(.92+.08*hemi);
    if k==1. || k==2. {
        let slow=noise(p.xz*.21)+.29*noise(p.xz*vec2f(.65,1.53))+.17*noise(p.xz*3.2);
        let v=smoothstep(.24,1.25,slow);
        let strip=sin(p.x*.52+p.z*.19-cam.motion.x*1.64);
        let sheen=smoothstep(.47,.99,strip);
        let green=mix(vec3f(.218,.542,.24),vec3f(.59,.795,.253),v);
        rgb=green+vec3f(.049,.041,.025)*sheen;
        if k==2. {
            let tip=in.color.g;
            rgb*=.641+.184*in.color.r+.34*tip;
            rgb+=vec3f(.12,.074,.027)*(tip-.35);
            rgb+=vec3f(.146,.037,-.029)*(in.color.b-.5);
            rgb+=vec3f(.083,.088,.043)*tip*max(lam,0.)*sheen;
        } else {
            rgb+=undergrowth(p.xz,dist,sheen);
        }
        rgb*=mix(cam.shade.xyz*vec3f(.73,.94,1.17),cam.sunlit.xyz,shadow*sunward);
    }else if k==3. || k==8. {
        if k==8. || in.color.g>in.color.r*.97 {
            let scattering=.33+.67*hemi;
            let edge=vec3f(.074,.105,.044)*scattering;
            let translucence=max(0.,dot(-view,cam.key.xyz))*hemi;
            let spots=noise(p.xz*3.3+p.yy*1.74)*.12+noise(p.xy*9.1)*.07;
            let tint=mix(vec3f(.72,1.04,1.18),vec3f(.97,1.01,.89),hemi);
            rgb=in.color*tint*mix(diffuse,cam.sunlit.xyz,select(.09,.26,k==8.)*hemi);
            rgb*=.83+spots+.10*hemi;
            rgb+=edge*(.57+translucence*.96)*shadow*cam.solar.w;
            rgb+=vec3f(.022,.047,.044)*(1.-hemi);
        } else {
            let grain=vec2f(p.x+p.z*.67,p.y*.174);
            let grooves=noise(grain*14.+noise(p.xy*.87)*2.5);
            let bark=mix(vec3f(.70,.72,.85),vec3f(1.13,1.10,1.14),grooves);
            rgb*=bark;
            rgb+=vec3f(.066,.043,.024)*hemi*cam.solar.w;
        }
    }else if k==5. {
        rgb=apprentice_tint(in,n,view,lighting,shadow);
    }else if k==6. {
        rgb=monster_tint(in,n,view,lighting,shadow);
    }else if k==0. || k==9. {
        rgb=chalk(p,n,in.color*in.info.y,diffuse,shadow);
    }else if k==7. || k==10. {
        rgb=fortress(p,in.color*in.info.y,diffuse);
    }else if k==11. {
        rgb=heraldry(in.color.rg,diffuse,shadow);
    }else if k==12. {
        let center=1.-smoothstep(.002,.014,abs(in.local.x));
        let flash=smoothstep(.48,.84,abs(dot(n,view)));
        let energy=1.22+.11*sin(cam.eye.w*3.21+in.local.z*5.);
        rgb=in.color*(.74+.30*hemi+.18*flash);
        if in.color.b>.92 && in.color.g>.58 {
            rgb=in.color*(energy+.17*flash)+vec3f(.75,.55,.32)*center;
        }else if in.color.r>.82{
            rgb=in.color*(.94+.23*hemi+.19*flash);
        }
    }
    if k==5. && cam.preview.y>.5 {
        let edge=pow(1.-clamp(abs(dot(n,view)),0.,1.),3.);
        let rim=vec3f(.23,.33,.42)*max(0.,n.y+.4);
        let sweep=1.-smoothstep(.0,.23,abs(in.local.y-(1.-cam.preview.z/.62)*2.+.08));
        rgb+=rim*edge*.55+vec3f(.16,.25,.21)*sweep*smoothstep(0.,.12,cam.preview.z);
    }
    if k==15. {
        let r=length(in.local.xz);
        let radial=in.local.xz/max(.001,r);
        let t=atan2(radial.x,radial.y+.000001);
        let gem=mix(vec3f(.23,.73,1.24),vec3f(.28,1.21,.87),in.info.w);
        // Glazed stone, leaf-shaped gold notches and inset turquoise glass.
        let stone=fbm(in.local.xz*7.+.2);
        let polished=mix(diffuse,vec3f(.95,1.,1.),.42);
        rgb=in.color*polished*(.88+.22*stone);
        if in.color.r>.9 {
            let glint=pow(max(0.,dot(n,normalize(view+cam.key.xyz))),22.);
            rgb=in.color*(.91+.19*hemi+.48*glint);
        }else if in.color.r<.2 {
            let x=abs(fract(t*1.90986+.5)-.5);
            let line=abs(r-.657);
            let cell=1.-smoothstep(.033,.042,x*.42+line);
            let star=1.-smoothstep(.072,.087,x+.33*abs(in.local.y+.067)*9.);
            let pulse=.79+.21*sin(3.*t+cam.eye.w*2.);
            rgb+=gem*max(.0,select(star,cell,n.y>.9))*pulse;
        }else if r<.61 {
            let arc=abs(r-.408-.057*cos(t*8.));
            rgb=mix(rgb,vec3f(.32,.55,.65),.55*(1.-smoothstep(.001,.007,arc)));
        }
        rgb*=1.-.66*contact_visibility(p.xz);
    }
    if k==14. {
        let uv=vec2f(p.x+p.z*.38,p.y-p.z*.55);
        let tufts=fbm(uv*1.61);
        let grove=noise(uv*.36+tufts*.52);
        let shade=mix(cam.shade.xyz,cam.sunlit.xyz,.19+.63*lighting);
        let icy=vec3f(.69,.775,.854)*cam.motion.w*smoothstep(.18,.89,n.y+.32*tufts);
        let leaf=smoothstep(.32,.7,tufts+.42*(grove-.46));
        let gold=vec3f(.048,.058,-.038)*leaf*hemi;
        rgb=(in.color*(.63+.21*hemi+.29*leaf+.18*grove)+gold+icy)*shade;
    }
    if k!=5. && k!=6. && k<12. {
        if cam.motion.z>.003 {rgb=wet_surface(p,n,view,rgb,k==1.,dist);}
        if cam.motion.w>.003 {
            let ice=mix(cam.shade.xyz,cam.sunlit.xyz,shadow*(.38+.62*lighting));
            rgb=snow_cover(p,n,rgb,ice,k==1. || k==2.);
            if k==4. {
                rgb=mix(rgb,ice*vec3f(.77,.86,.985),cam.motion.w*.73);
            }
        }
    }
    if (k==1. || k==2.) && dist<30. {
        rgb*=1.-vec3f(.78,.68,.55)*contact_visibility(p.xz)*(1.-smoothstep(24.,30.,dist));
    }
    if cam.screen.w>0. && (k==1. || k==2. || k==4.) {
        rgb=warning_tint(p.xz,rgb,dist);
    }
    let depth=max(0.,dist-mix(8.,4.,cam.weather.z));
    let slope=exp(-.045*max(0.,p.y));
    let column=depth*cam.fog.w*valley_mist(p,dist);
    let haze=1.-exp(-pow(column,1.48)*slope*select(1.,.7+.3*smoothstep(50.,76.,dist),k==9.));
    let facing=pow(max(0.,dot(-view,cam.solar.xyz)),5.);
    let air=cam.fog.xyz+vec3f(.13,.105,.06)*facing*cam.lunar.w;
    rgb=mix(rgb,air,haze*.945);
    let strength=select(.65,1.,k==5. || k==6. || k==12.);
    var output=radiance(rgb);
    if dist<24. && k!=12. {
        output+=accent(p,n)*(.3+.7*rgb)*(1.-smoothstep(18.,24.,dist));
    }
    return vec4f(output,select(strength,.20,k==1. || k==2.));
}
struct Paint { @location(0) p:vec3f,@location(1) uv:vec2f,@location(2) color:vec4f }
struct Decal { @builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) color:vec4f,@location(2) depth:f32 }
@vertex fn effect_vs(in:Paint)->Decal{
    let clip=cam.view*vec4f(in.p,1.);
    return Decal(clip,in.uv,in.color,clip.w);
}
@vertex fn ui_vs(in:Paint)->Decal{
    let xy=in.p.xy/cam.screen.xy*vec2f(2.,-2.)+vec2f(-1.,1.);
    return Decal(vec4f(xy,0.,1.),in.uv,in.color,1.);
}
@fragment fn ui_fs(in:Decal)->@location(0) vec4f{
    if in.uv.x>3.5 {
        let uv=in.uv-vec2f(4.,0.);
        let photo=textureSampleLevel(portraits,letterSampler,uv,0.).rgb;
        return vec4f(display(photo * in.color.rgb),in.color.a);
    }
    let outlined=in.uv.x>1.5;
    let uv=in.uv-select(vec2f(0.),vec2f(2.,0.),outlined);
    let mask=textureSampleLevel(atlas,letterSampler,uv,0.).r;
    if outlined {
        let radius=1.74/vec2f(textureDimensions(atlas));
        var contour=mask;
        let offsets=array<vec2f,8>(
            vec2f(1.,0.),vec2f(-1.,0.),vec2f(0.,1.),vec2f(0.,-1.),
            vec2f(.71,.71),vec2f(-.71,.71),vec2f(.71,-.71),vec2f(-.71,-.71));
        for(var i=0u;i<8u;i++) {
            let m=textureSampleLevel(atlas,letterSampler,uv+radius*offsets[i],0.).r;
            contour=max(contour,m);
        }
        let ink=mix(vec3f(.032,.094,.176),in.color.rgb,mask);
        return vec4f(display(ink),max(mask,contour*.9)*in.color.a);
    }
    return vec4f(display(in.color.rgb),mask*in.color.a);
}
