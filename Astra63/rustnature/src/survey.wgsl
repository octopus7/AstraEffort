// Survey drawn directly in the folded leaves' shared UV space. Both leaves
// use the same shore, relief contours and trail so the lines meet at the spine.
fn hill(p:vec2f,center:vec2f,width:vec2f)->f32{
    let d=(p-center)/width;
    return exp(-dot(d,d));
}
fn trail_height(x:f32)->f32{
    return 0.245+0.56*x+0.077*sin(14.1*x)+0.043*cos(31.9*x);
}
fn survey(uv:vec2f)->vec3f{
    let aa=clamp(length(fwidth(uv)),0.00034,0.019);
    let paper=vec3f(0.987,0.869,0.664);
    let ink=vec3f(0.208,0.237,0.196);
    let sienna=vec3f(0.693,0.304,0.12);
    let carmine=vec3f(0.803,0.155,0.057);
    let flecks=noise(uv*145.1)-0.5;
    let grain=noise(uv*17.71)-0.5;
    let grain2=noise(uv*51.44)-0.5;
    let rough=grain*0.228+0.091*grain2+0.011*flecks;
    let p=uv+0.026*vec2f(grain,grain2);
    let ridge=1.07*hill(p,vec2f(0.665,0.655),vec2f(0.137,0.203))
        +0.92*hill(p,vec2f(0.317,0.51),vec2f(0.143,0.189));
    let shelf=0.97*hill(p,vec2f(0.495,0.483),vec2f(0.337,0.28))
        +0.383*hill(p,vec2f(0.192,0.256),vec2f(0.071,0.101))
        +0.491*hill(p,vec2f(0.794,0.38),vec2f(0.085,0.115))
        +0.413*hill(p,vec2f(0.893,0.652),vec2f(0.041,0.092));
    let terrain=ridge+shelf+rough-0.365;
    let shore=smoothstep(-aa*2.,aa*2.,terrain);
    let band=smoothstep(-0.39,0.,terrain);
    let sea=mix(vec3f(0.315,0.621,0.637),vec3f(0.661,0.814,0.748),band);
    var land=mix(vec3f(0.925,0.821,0.513),vec3f(0.501,0.652,0.363),smoothstep(0.,0.38,terrain));
    land=mix(land,vec3f(0.835,0.608,0.339),smoothstep(0.46,0.91,terrain));
    land=mix(land,paper,smoothstep(0.975,1.204,terrain));
    let spacing=abs(fract((terrain-rough*0.627)*6.9+0.5)-0.5);
    let softness=fwidth(terrain)*6.;
    let contour=(1.-smoothstep(0.013,0.027+softness,spacing))*(1.-smoothstep(0.16,0.59,softness));
    var c=mix(sea*(1.+0.128*contour),land*(1.-0.313*contour),shore);
    c=mix(c,ink,0.75*(1.-smoothstep(0.006,0.027+aa*2.3,abs(terrain))));
    let rim=min(uv,1.-uv)*vec2f(1.543,1.);
    let edge=min(rim.x,rim.y);
    let grid=abs(fract(uv*vec2f(12.,8.)+0.5)-0.5);
    let stroke=1.-smoothstep(0.,0.009+aa*6.,min(grid.x,grid.y));
    c=mix(c,ink,0.223*stroke);
    // Inked clusters on the low foothills.
    let cells=uv*vec2f(57.,32.);
    let index=floor(cells);
    let q=fract(cells)-0.5;
    let width=0.046+0.34*(0.396-q.y);
    let fir=(1.-smoothstep(width,width+0.069,abs(q.x)))*
        smoothstep(-0.33,-0.18,q.y)*(1.-smoothstep(0.33,0.45,q.y));
    let forest=smoothstep(0.29,0.346,terrain)*(1.-smoothstep(0.51,0.58,terrain));
    let detail=1.-smoothstep(0.002,0.006,aa);
    c=mix(c,vec3f(0.174,0.348,0.204),fir*forest*detail*step(0.42,hash(index)));
    let route=trail_height(uv.x);
    let path=abs(uv.y-route)/sqrt(1.+pow(abs(0.56+1.086*cos(14.1*uv.x)-1.372*sin(31.9*uv.x)),2.));
    let start=0.236;
    let end=0.746;
    let span=step(start,uv.x)*step(uv.x,end);
    let dash=smoothstep(0.13,0.23,fract(uv.x*33.+uv.y*1.86));
    c=mix(c,paper,span*(1.-smoothstep(0.006,0.008+aa,path)));
    c=mix(c,carmine,span*dash*(1.-smoothstep(0.0033,0.0049+aa,path)));
    for(var i=0;i<4;i++){
        let x=start+f32(i)*0.137;
        let dd=length((uv-vec2f(x,trail_height(x)))*vec2f(1.54,1.));
        c=mix(c,ink,1.-smoothstep(0.013,0.015+aa,dd));
        c=mix(c,paper,1.-smoothstep(0.008,0.009+aa,dd));
    }
    let mark=(uv-vec2f(end,trail_height(end)))*vec2f(1.54,1.);
    let cross=abs(abs(mark.x)-abs(mark.y));
    c=mix(c,paper,0.82*(1.-smoothstep(0.045,0.049+aa,length(mark))));
    c=mix(c,carmine,(1.-smoothstep(0.007,0.008+aa,cross))*(1.-smoothstep(0.041,0.044+aa,length(mark))));
    // A cartographer's compass and a striped distance scale.
    let rose=(uv-vec2f(0.117,0.824))*vec2f(1.54,1.);
    let rd=length(rose);
    c=mix(c,paper,0.87*(1.-smoothstep(0.089,0.097+aa,rd)));
    c=mix(c,ink,1.-smoothstep(0.002,0.0034+aa,abs(rd-0.082)));
    let a=atan2(rose.x,rose.y+0.00001);
    let spoke=abs(fract(a*1.27324+0.5)-0.5);
    let reach=0.089+0.021*cos(a*4.)+0.013*cos(a);
    let star=1.-smoothstep(0.,aa*1.4,rd-mix(reach,0.023,smoothstep(0.,0.5,spoke)));
    c=mix(c,select(ink,sienna,sin(8.*a)>0.),star);
    let scale=uv-vec2f(0.846,0.119);
    if(abs(scale.x)<0.077 && abs(scale.y)<0.012){
        c=select(paper,ink,fract(26.*scale.x)>0.5||abs(scale.y)>0.008);
    }
    c=mix(paper,c,smoothstep(0.052,0.055+aa,edge));
    let edge_ink=min(abs(edge-0.051),abs(edge-0.041));
    c=mix(c,sienna,1.-smoothstep(0.0011,0.002+aa,edge_ink));
    let fold=1.-smoothstep(0.,0.013,abs(uv.x-0.5));
    let wear=(1.-smoothstep(0.,0.094,edge+grain*0.028))*0.13;
    let wash=grain*0.086+grain2*0.047+flecks*0.076;
    return c*(1.-fold*0.125-wear+wash);
}
