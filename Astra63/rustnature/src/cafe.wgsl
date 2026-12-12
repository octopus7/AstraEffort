// Coffee and baked goods. Coordinates are local to the serving surface.
// The foam pattern remains on the milk as the camera revolves.
fn cream_heart(p:vec2f)->f32{
    let x=abs(p.x);
    let d=length(vec2f(x*1.12,p.y*0.924+0.32-0.68*sqrt(x)));
    return 1.-smoothstep(0.917,1.015,d);
}
fn latte(p:vec2f)->vec3f{
    let r=length(p);
    let fine=noise(p*96.);
    let foam=noise(p*39.);
    let eddy=noise(p*3.+foam*0.24);
    let q=p+(eddy-0.5)*0.034+0.012*(foam-0.5);
    let ring=r+0.032*(eddy-0.5)+0.021*(foam-0.5);
    let milk=vec3f(0.979,0.918,0.817)*(0.923+0.061*fine+0.052*foam);
    let base=mix(vec3f(0.586,0.272,0.113),vec3f(0.86,0.555,0.316),eddy);
    let espresso=mix(base,vec3f(0.374,0.159,0.064),smoothstep(0.779,0.975,ring));
    let crema=espresso+0.082*(foam-0.49)+0.047*(fine-0.49);
    let line=q.x-0.015*sin(q.y*6.);
    let stem=1.-smoothstep(0.012,0.028+0.016*(q.y+1.),abs(line));
    var white=stem*smoothstep(-0.815,-0.682,q.y)*(1.-smoothstep(0.31,0.468,q.y));
    for(var i=0;i<7;i++){
        let a=f32(i)/6.;
        let y=-0.651+0.156*f32(i);
        let span=0.684+0.072*sin(a*4.1)-0.317*a*a-0.22*pow(1.-a,6.);
        let x=abs(line)/span;
        let curve=y+(0.324-0.176*a)*x*x+0.092*x;
        let w=0.048*pow(max(0.,1.-x*x),0.49)+0.013*sin(3.14*x);
        let d=abs(q.y-curve);
        let band=(1.-smoothstep(w*0.84,w+0.009,d))*(1.-smoothstep(0.96,1.01,x));
        white=max(white,band);
    }
    let bud=cream_heart((q-vec2f(0.,0.562))/vec2f(0.263,0.186));
    white=max(white,bud);
    let heart=cream_heart((q-vec2f(0.,0.106))/vec2f(0.653,0.524));
    let draw=smoothstep(0.,0.293,f.controls.z*1.32-ring);
    let outline=cream_heart((q-vec2f(0.,0.086))/vec2f(0.702,0.567));
    let rosetta=white*(0.972-0.112*abs(line));
    let flower=mix(rosetta,0.28*outline+0.72*heart,draw);
    let bubble=smoothstep(0.684,0.89,fine)*smoothstep(0.793,0.947,ring);
    let rim=(1.-smoothstep(0.009,0.041,abs(0.965-ring)));
    return mix(crema+0.151*rim+0.184*bubble,milk,flower);
}


// Baked surfaces. Millimetre-scale toasted marks remain coherent across
// the crest and rolled edges of a pastry, even at a grazing angle.
fn crumb(uv:vec2f,tint:vec3f)->vec3f{
    let broad=noise(uv*56.34);
    let toast=noise(uv*164.78+1.734*broad);
    let grit=noise(uv*531.);
    let pore=smoothstep(0.643,0.932,noise(uv*301.4+1.462*toast));
    let warp=uv*365.;
    let crack=1.-smoothstep(0.033,0.24,abs(sin(warp.x*1.28+toast+sin(warp.y*0.45))));
    let stipple=0.119*(broad-0.4)+0.111*(toast-0.48)+0.086*(grit-0.5);
    return tint*(1.-0.223*pore)+stipple+crack*0.044;
}


// Fine crystals and dragged streaks on the surface of a scoop.
fn gelato(p:vec3f,c:vec3f)->vec3f{
    let q=vec2f(p.x+0.55*p.z,p.y-0.167*p.x);
    let warp=noise(q*156.32);
    let fleck=noise(p.yz*1263.+p.x*318.74);
    let sugar=noise(p.xz*722.-p.y*295.);
    let rough=noise(q*vec2f(98.,776.)+6.19*warp);
    let vein=smoothstep(0.627,0.935,noise(p.xz*70.+p.y*169.+warp*0.226));
    return c*(0.93+0.079*rough+0.121*fleck-0.132*vein)+0.054*(sugar-0.56);
}
