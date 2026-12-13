// World-space VFX. Coordinates are in [-1,1] across a stamp. Untagged
// geometry keeps its vertex gradients for rings and tapered ribbons.
@fragment fn effect_fs(input:Decal)->@location(0) vec4f {
    let kind=round(input.uv.x*.25);
    let q=input.uv-vec2f(kind*4.,0.);
    let r2=dot(q,q);
    let aa=clamp(length(fwidth(q)),.004,.047);
    var rgb=input.color.rgb;
    var opacity=input.color.a;
    let daylight=mix(cam.shade.xyz,cam.sunlit.xyz,.62);
    if kind==1. {
        opacity*=.53*exp(-r2*5.7)+.47*(1.-smoothstep(.0,.94,r2));
    } else if kind==2. {
        // Two pads and a small, raised lip of displaced snow.
        let heel=length((q+vec2f(0.,.47))*vec2f(1.64,3.16));
        let toe=length((q-vec2f(0.,.30))*vec2f(1.43,1.94));
        let d=min(heel,toe);
        let side=smoothstep(.85,1.,d)*smoothstep(-.5,.7,q.x-q.y*.32);
        let edge=1.-smoothstep(1.,1.22,d);
        rgb=mix(rgb*daylight,daylight*1.18,side);
        opacity*=edge;
    } else if kind==3. {
        let p=q*2.9+vec2f(.61,1.21);
        let wisps=noise(p)*.58+noise(p*2.17)*.32+noise(p*4.11)*.10;
        opacity*=smoothstep(.0,.42,.86-r2-(1.-wisps)*.82)*(.46+.54*wisps);
        rgb*=daylight;
    } else if kind==4. {
        let drop=length(vec2f(q.x*(1.+.23*q.y),q.y));
        opacity*=1.-smoothstep(.57,.96,drop);
        rgb*=.71+.29*cam.solar.w+.48*(1.-smoothstep(.0,.54,length(q-vec2f(-.22,.26))));
    } else if kind==5. {
        let vein=q.x+q.y*q.y*.28;
        let leaf=abs(vein)+pow(abs(q.y),1.46);
        opacity*=1.-smoothstep(.61,.97,leaf);
        rgb*=daylight*select(.73,1.1,vein>0.);
    } else if kind==6. {
        // Taper to diamond points, retaining a tiny white core at the center.
        let a=abs(q);
        let crossStar=pow(a.x,.55)+pow(a.y,.55);
        let core=1.-smoothstep(.0,.084,r2);
        let rays=1.-smoothstep(.67,1.04,crossStar);
        rgb+=vec3f(.72,.86,1.01)*core;
        opacity*=max(rays,.44*core);
    } else if kind==7. {
        let u=q.x;
        let edge=abs(q.y);
        let filament=noise(vec2f(u*9.+cam.eye.w*2.,q.y*11.));
        let wave=.038*sin(18.*u+cam.eye.w*9.);
        let streak=1.-smoothstep(.014,.052,abs(q.y+.36+wave));
        let core=1.-smoothstep(.006,.106,edge);
        let inside=(1.-smoothstep(.0,1.,edge))*(.19+filament*.69);
        let outer=.41*exp(-edge*5.);
        let bright=max(core,.7*streak*smoothstep(.14,.76,filament));
        opacity*=max(bright,select(inside,outer,q.y>0.));
        rgb+=vec3f(.65,.76,.83)*bright;
    } else if kind==8. {
        let body=abs(q.x)*1.2+abs(q.y+.075)*.91;
        let edge=1.-smoothstep(.65,1.,body);
        let flash=1.-smoothstep(.06,.62,body);
        opacity*=edge;
        rgb+=vec3f(.7,.7,.62)*flash;
    } else if kind==9. {
        let turbulence=noise(vec2f(q.x*12.+cam.eye.w*3.4,q.y*8.));
        let core=1.-smoothstep(.05,.26,abs(q.y));
        let second=1.-smoothstep(.03,.15,abs(q.y-.64-.08*sin(18.*q.x)));
        let body=1.-smoothstep(.03,1.,abs(q.y));
        let wind=body*body*turbulence*.66+core*.62+second*.31;
        opacity*=min(1.,wind);
        rgb+=vec3f(.61,.5,.33)*core;
    } else if kind==10. {
        let r=sqrt(r2);
        let angle=atan2(q.y,q.x+.00001);
        let ticks=.5+.5*cos(24.*angle);
        let ornate=abs(sin(4.*angle));
        let ring=abs(r-.899);
        let band=1.-smoothstep(.006,.009+aa,ring);
        let trim=1.-smoothstep(.003,.005+aa,abs(r-.817));
        let dots=(1.-smoothstep(.014,.024+aa,abs(r-.858)))*smoothstep(.47,.92,ticks);
        let compass=1.-smoothstep(.081,.091+aa,ring+ornate*.33);
        let curl=1.-smoothstep(.006,.012+aa,abs(r-.72-.073*ornate));
        let field=(.053+.27*r2*r2)*(1.-smoothstep(.86,.928,r));
        let runes=max(max(trim,band),max(curl*.81,dots*.69));
        let wing=vec2f(abs(q.x)-.184,q.y-.009);
        let leaf=abs(dot(wing,vec2f(.694,.72)))/.29+pow(abs(dot(wing,vec2f(.72,-.694)))/.091,1.3);
        let crest=1.-smoothstep(.9,1.+aa*4.,min(leaf,abs(q.x)/.084+abs(q.y-.25)/.136));
        opacity*=max(field,max(runes,max(compass,crest*.71)));
        rgb+=vec3f(.45,.28,.2)*max(crest,band);
        rgb=mix(rgb,vec3f(1.52,1.219,.654),compass);
    }
    // Stamps sweeping past the near plane should not cover the entire lens.
    // Keep perspective-correct view depth explicit across D3D12 and Vulkan.
    opacity*=1.-smoothstep(1.38,3.82,1./max(.001,input.depth));
    return vec4f(radiance(rgb),clamp(opacity,0.,1.));
}
