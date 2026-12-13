// Surface tags come from tools/hero/build.py. The same pose function is
// shared by the depth and color passes to keep the cast silhouette attached.
const LASH = 0.;
const LOWER = 8.;
const IRIS = 24.;
const EYE = 32.;
const FACE = 64.;
const HAIR = 96.;
const TAIL = 128.;
const HEM = 160.;
const BOW = 192.;

// Continuous weights in the exported bind space (metres). All torso
// decorations share them, including independent rings of the collar and belt.
fn skin_pose(m:Mesh)->mat4x4f {
    if m.info.x != 5. || m.info.y >= 0. {
        return mat4x4f(m.c0,m.c1,m.c2,m.c3);
    }
    let p=m.pos;
    if m.info.y < -1.5 {
        let index=u32(-m.info.y - 2.);
        let top=vec4f(1.30,.88,.80,.80)[index];
        let bottom=vec4f(1.07,.66,.44,.44)[index];
        let flex=1.-smoothstep(bottom,top,p.y);
        return mat4x4f(m.c0,m.c1,m.c2,m.c3)*(1.-flex) + cam.ends[index]*flex;
    }
    let lumbar=smoothstep(.87,.991,p.y);
    let chest=smoothstep(.989,1.11,p.y);
    let neck=smoothstep(1.158,1.216,p.y)*(1.-smoothstep(.043,.082,abs(p.x)));
    let arm=smoothstep(.057,.159,abs(p.x))*smoothstep(1.035,1.125,p.y);
    let base=cam.skin[0]*(1.-lumbar)+cam.skin[1]*(lumbar-chest)+cam.skin[2]*chest;
    let upper=base*(1.-neck)+cam.skin[3]*neck;
    let side=select(4u,5u,p.x>0.);
    let blended=upper*(1.-arm)+cam.skin[side]*arm;
    // Preserve the volume of each cross section as the waist twists.
    let axis=vec3f(0.,p.y,0.);
    let center=(blended*vec4f(axis,1.)).xyz;
    let y=normalize(blended[1].xyz);
    let x=normalize(cross(y,blended[2].xyz));
    let z=cross(x,y);
    return mat4x4f(vec4f(x,0.),vec4f(y,0.),vec4f(z,0.),vec4f(center-y*p.y,1.));
}

// Work in the moving pelvis frame. The support of each thigh capsule
// at this height pushes only the fabric facing that leg out of its path.
fn drape(world:vec3f, rest:vec3f, normal:vec3f)->vec3f {
    let hips=cam.skin[0];
    let basis=mat3x3f(hips[0].xyz,hips[1].xyz,hips[2].xyz);
    let q=transpose(basis)*(world-hips[3].xyz);
    let r=max(.001,length(q.xz));
    let axis=q.xz/r;
    // Offset every pleat and lining by the same amount from a smooth
    // reference surface. Clamping each radius separately fuses both layers.
    let width=.099 + clamp(.925-rest.y,0.,.34)*.257;
    let reference=width*clamp(r/max(.05,length(rest.xz)),.85,1.65);
    var push=0.;
    for(var i=0u;i<4u;i+=2u) {
        let hip=cam.legs[i].xyz;
        let knee=cam.legs[i+1u].xyz;
        let fall=max(.065,hip.y-knee.y);
        let delta=dot(axis,knee.xz-hip.xz);
        let t=clamp((hip.y+.077-q.y)/fall,0.,1.);
        // Ease the cloth over the knee and let it open below the contact.
        let drape_below=smoothstep(.0,.21,knee.y+.06-q.y);
        let edge=dot(axis,hip.xz)+max(delta,0.)*(t+.11*drape_below)+.079;
        push=max(push,edge-reference);
    }
    let hem=1.-smoothstep(.841,.936,rest.y);
    // The inner lining has fewer rings than the outer pleats. Allow it
    // less lift over a bent thigh, tapering to zero separation at the seam.
    let lining=smoothstep(.02,.085,-dot(rest.xz,normal.xz))*smoothstep(.612,.749,rest.y);
    let offset=push*hem*(1.-.46*lining);
    return world + basis*vec3f(axis.x*offset,.43*offset,axis.y*offset);
}

fn apprentice_vertex(m:Mesh)->vec3f {
    var p=m.pos;
    let tag=round(m.color.a*255.);
    if tag<=EYE {
        let amount=m.info.w;
        let u=(abs(p.x)-.044)*33.4;
        let lid=1.321+.009*u*u;
        if tag==LASH || tag==LOWER {
            // Follow the cheek arc while preserving a tapered lash contour.
            let th=select(.0023,.0006,tag==LOWER);
            p.y=mix(p.y,lid+th*m.normal.y,amount);
            p.z-=amount*.0057;
        } else if tag==EYE {
            p.y=mix(p.y,lid,amount);
            p.z+=.011*smoothstep(.68,1.,amount);
        }
    }
    let t=cam.motion.x;
    let sway=sin(t*2.4+p.y*6.6-m.c3.x*.62-m.c3.z*.27);
    let breeze=(.54+.37*sway+.21*sin(t*5.1+p.x*13.+p.y*9.))*(1.+cam.weather.y*.86);
    let wind=vec3f(.96,0.,.28);
    let side=dot(m.c0.xyz,wind);
    let depth=dot(m.c2.xyz,wind);
    if tag==HAIR || tag==BOW {
        let weight=select(smoothstep(0.,.32,1.31-p.y),smoothstep(0.,.135,1.395-p.y),tag==BOW);
        p.x+=.032*weight*side*breeze;
        p.z+=.023*weight*max(-.51,depth)*breeze;
        p.y+=.007*weight*sin(t*4.04+p.x*27.);
    }
    if tag==HEM || tag==TAIL {
        let weight=smoothstep(0.,select(.34,.62,tag==TAIL),.94-p.y);
        let fold=sin(t*4.6+p.x*24.+p.z*13.);
        let pull=weight*select(.012,.037,tag==TAIL)*breeze;
        p.x+=pull*(side+.17*fold);
        p.z+=pull*(max(-.28,depth)+.21*fold);
        p.y+=weight*.009*fold+.15*pull;
    }
    return p;
}

// Tonal blue two-leaf embroidery in the rest space of the flowing coat.
fn brocade(p:vec3f, fabric:vec3f, light:vec3f)->vec3f {
    let fold=.5+.5*sin(p.z*49.+p.y*16.+abs(p.x)*15.);
    let hem=1.-smoothstep(.335,.65,p.y);
    let tint=mix(vec3f(.876,.916,.983),vec3f(.983,.982,1.),fold);
    var c=fabric*tint*mix(vec3f(1.),vec3f(.74,.861,.99),hem);
    let h=p.y-.548;
    let w=p.z-.153+.61*h;
    let q=vec2f(abs(w)*.87,h);
    let tip=vec2f(q.x-.028,q.y-.034);
    let path=vec2f(dot(tip,vec2f(.68,.733)),dot(tip,vec2f(-.733,.68)));
    let leaf=abs(path.x)/.045+pow(abs(path.y)/.012,1.42);
    let star=q.x/.013+abs(q.y+.012)/.037;
    let fine=1.-smoothstep(.79,1.18,min(leaf,star));
    let blue=vec3f(.29,.574,.898)*light;
    c=mix(c,blue,.82*fine);
    let core=1.-smoothstep(.27,.58,star);
    return mix(c,vec3f(1.,.794,.408)*light,core);
}

fn apprentice_tint(v:Vary,n:vec3f,view:vec3f,lighting:f32,shadow:f32)->vec3f {
    let tag=round(v.local.w);
    let base=v.color;
    if tag==IRIS && v.info.w>.001 {
        // The lid covers an unchanged iris. Keeping the corneal highlights
        // circular makes short, half-closed poses easier to read up close.
        let u=(abs(v.local.x)-.044)*33.4;
        let lid=1.321+.009*u*u;
        let top=mix(1.353-.014*u*u,lid,v.info.w);
        let bottom=mix(1.314+.011*u*u,lid,v.info.w);
        if v.local.y>top || v.local.y<bottom || v.info.w>.96 {discard;}
    }
    let day=cam.solar.w;
    let night=1.-day;
    let hemi=n.y*.5+.5;
    let fres=pow(max(0.,1.-abs(dot(n,view))),3.);
    let lambert=dot(n,cam.key.xyz);
    let rim=fres*(.28+.72*hemi)*(.48+.52*smoothstep(-.2,.34,lambert));
    let bright=cam.sunlit.xyz*vec3f(.964,.992,1.04)+vec3f(.027,.035,.047);
    let ambient=cam.shade.xyz+vec3f(.102,.063,.045);
    let fill=vec3f(.176,.146,.133)*(night+.37*cam.lunar.w);
    let light=mix(ambient,bright,lighting*(.28+.72*shadow))+fill;
    let halo=mix(vec3f(.37,.62,.96),vec3f(.32,.235,.142),day);
    var c=light*base;
    if tag==FACE {
        let skin=base.r>.85 && base.g>.54;
        if skin {
            // A softer terminator on the face avoids a gray band below the fringe.
            let turn=smoothstep(-.58,.43,lambert)*(.25+.75*shadow);
            let flesh=mix(vec3f(.623,.641,.85),vec3f(.99,.923,.947),day);
            let bounced=mix(flesh,light,.28);
            c=base*mix(bounced,bright+fill,.36*turn);
            let cheek=smoothstep(.71,1.,base.r)*(1.-smoothstep(.5,.87,base.g));
            c+=vec3f(.032,.003,.014)*cheek;
            c+=rim*halo*.39;
        }
    }else if tag<=EYE {
        let iris=base.b>base.r*1.16;
        let clarity=mix(vec3f(.69,.76,.93),vec3f(.96,.978,1.02),day);
        c=base*mix(clarity,light,.17);
        if iris {
            let glint=smoothstep(.12,.98,base.g);
            c+=vec3f(.018,.115,.137)*glint;
        }
        if tag==IRIS && base.g>.985 && base.r>.99 {c+=vec3f(.26);}
    }else if tag==HAIR {
        // A broken highlight band wraps around the crown and continues
        // down the loose strands. It follows the head in local space.
        let wave=sin(v.local.x*78.+v.local.z*54.);
        let ridge=v.local.y+.009*wave+.027*dot(n,view);
        let band=1.-smoothstep(.005,.021,abs(ridge-1.465));
        let strand=smoothstep(.66,.99,dot(n,view));
        let sheen=(.35+.65*strand)*(.25+.75*day)*(.45+.55*shadow);
        let warmth=vec3f(.074,.03,.014)*day*(1.-cam.lunar.w);
        c=base*(light+warmth);
        c+=vec3f(.183,.141,.108)*band*sheen;
        c+=halo*rim*(.69+.31*shadow);
    }else {
        let trim=base.r>base.b*1.25 && base.g>base.b*1.12;
        if trim {
            let halfdir=normalize(view+cam.key.xyz);
            let spec=pow(max(0.,dot(n,halfdir)),22.)*shadow;
            let bevel=smoothstep(.25,.43,reflect(-view,n).y);
            let edge=mix(vec3f(.93,.74,.44),vec3f(1.18,1.05,.92),bevel);
            c=base*edge*(light*.7+vec3f(.36,.34,.31));
            c+=vec3f(1.,.84,.59)*(.46*spec+.17*fres);
        }else{
            let blue=base.b>base.r*1.31;
            let porcelain=vec3f(.93,.958,1.)+vec3f(.045,.041,.027)*hemi;
            c=base*light*select(porcelain,vec3f(.83,1.042,1.09),blue);
            c+=halo*rim*select(.47,.85,blue);
            if tag==TAIL && !blue {
                c=brocade(v.local.xyz,c,light);
            }
        }
    }
    if cam.motion.z>.01 {
        let reflection=reflect(-view,n);
        let wet=cam.motion.z*smoothstep(-.3,.62,reflection.y)*(.18+.82*hemi);
        c=mix(c,c*.93+cam.horizon.xyz*.175,wet);
    }
    return mix(c,vec3f(1.36,.88,.65),min(1.,v.info.z));
}

// Local-space detail stays on each joint as it swings. Use the same eroding
// mask on the shadow and scene surfaces for a departing monster.
fn erosion(p:vec3f, height:f32, phase:f32)->f32 {
    let q=p/height;
    let tile=vec2f(q.x+q.z*.71,q.y-q.z*.42);
    let chips=noise(tile*21.)*.76+noise(tile*61.)*.24;
    return .68*chips+.32*clamp(1.-q.y,0.,1.)-phase*1.12;
}

fn heartstone(p:vec3f,charge:f32,base:vec3f)->vec3f {
    // Faceted gem, brass setting and twin carved channels in the front plate.
    if p.z>-.60 || p.y>3.14 || p.y<2.19 || abs(p.x)>.91 {return base;}
    let q=vec2f(abs(p.x),p.y-2.727);
    let d=q.x+abs(q.y)*.70;
    let wings=abs(q.y-.034-q.x*.36)+.8*max(0.,q.x-.68);
    let channel=min(abs(d-.249),max(wings-.021,.238-q.x));
    let cavity=1.-smoothstep(.025,.049,channel);
    let stroke=1.-smoothstep(.002,.012,channel);
    let core=1.-smoothstep(.132,.151,d);
    let setting=1.-smoothstep(.163,.186,d);
    let breathing=sin(cam.eye.w*3.26)*.066+.79+charge*.71;
    let energy=mix(vec3f(.49,1.07,1.28),vec3f(1.65,.68,.18),charge);
    let brass=vec3f(.96,.68,.28)*(.7+.3*cam.solar.w);
    let facet=select(.64,1.,q.y>q.x*.44-.061);
    var c=mix(base,vec3f(.072,.094,.164),cavity);
    c=mix(c,energy*breathing,stroke*.83);
    c=mix(c,brass,setting);
    c=mix(c,energy*facet*(.52+breathing),core);
    return c+energy*.18*breathing*(1.-smoothstep(.13,.419,d));
}

fn monster_tint(v:Vary,n:vec3f,view:vec3f,lighting:f32,shadow:f32)->vec3f {
    let p=v.local.xyz;
    let height=v.info.y;
    let stone=height>3.;
    let charge=smoothstep(.03,.95,v.info.w);
    let day=cam.solar.w;
    let night=1.-day;
    let hemi=n.y*.5+.5;
    let fres=pow(max(0.,1.-abs(dot(n,view))),3.);
    let ambient=cam.shade.xyz+vec3f(.096,.081,.065);
    let bright=cam.sunlit.xyz+vec3f(.048,.056,.093);
    let albedo=v.color;
    let lit=mix(ambient,bright,lighting*(.36+.64*shadow));
    let fill=vec3f(.166,.138,.116)*(night+.22*cam.lunar.w);
    let light=(lit+fill)*(.89+.17*hemi);
    let rim=mix(vec3f(.23,.44,.73),vec3f(.14,.164,.174),day)*fres*(.18+.82*hemi);
    var c=albedo*light+rim;
    let uv=vec2f(p.x+p.z*.76,p.y+.31*p.z);
    if stone {
        let spots=noise(uv*9.4);
        let grains=noise(uv*38.2);
        let ridge=abs(noise(uv*3.4+spots*.23)-.53);
        let chips=1.-smoothstep(.007,.026,ridge);
        let flecks=smoothstep(.71,.88,grains);
        let edge=smoothstep(.49,.82,hemi);
        let tint=mix(vec3f(.66,.74,1.02),vec3f(1.24,1.23,1.14),edge);
        c=albedo*tint*light*(.90+.13*spots+.12*grains);
        c+=rim+light*flecks*.067;
        let moss=smoothstep(.61,.83,spots*.72+grains*.26+hemi*.17)*smoothstep(.63,.97,hemi);
        c=mix(c,vec3f(.43,.62,.27)*light,moss*.93);
        c*=1.-.21*chips;
        c+=chips*vec3f(1.28,.38,.054)*charge*charge*.69;
        c=heartstone(p,charge,c);
        if p.y>3.19 && p.z<-.89 && albedo.g>albedo.b*1.42 && albedo.g>.66 {
            c=mix(vec3f(1.42,1.75,.48),vec3f(2.37,.59,.13),charge);
        }
    }else {
        let skin=albedo.g>albedo.r*.92 && albedo.g>albedo.b*1.34;
        if skin {
            let variation=noise(uv*(12.4/height));
            let warm=mix(vec3f(.71,1.,1.11),vec3f(1.14,1.066,.94),hemi);
            c*=warm*(.943+.108*variation);
            c+=vec3f(.086,.045,.019)*smoothstep(.73,1.,hemi)*day;
        }else{
            let grain=noise(uv*29./height);
            c*=.95+.085*grain;
            if p.y>height*.77 && albedo.r>.82 && albedo.b<.44 && albedo.g>.47 {
                c+=vec3f(.49,.29,.044)+charge*vec3f(.98,.248,.02);
            }
        }
        c+=vec3f(.62,.145,.046)*fres*charge;
    }
    let wet=smoothstep(.12,.76,reflect(-view,n).y)*cam.motion.z;
    c+=cam.horizon.xyz*.095*wet;
    c=mix(c,vec3f(1.31,.884,.57),min(.64,v.info.z*.79));
    if v.info.w<0. {
        let edge=erosion(p,height,-v.info.w);
        if edge<0. { discard; }
        let glow=1.-smoothstep(.017,.138,edge);
        let inside=mix(c,vec3f(.137,.364,.716),smoothstep(.0,.35,-v.info.w));
        c=mix(inside,vec3f(.45,1.63,2.21),glow);
    }
    return c;
}
