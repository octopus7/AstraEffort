import * as THREE from 'three';

// 조개껍데기 모래톱. Low tide sandbar, about 2.1 × 1.45 m, ground at Y = 0.
export const view = [.59,1.28,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='조개껍데기 모래톱';
  const {sin,cos,PI,pow,abs,exp,hypot}=Math, TAU=2*PI;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  let seed=174453;
  function rand(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
  const clamp=x=>Math.min(1,Math.max(0,x));
  const surfaces=[];
  function finish(name,roughness){
    const f={name,roughness,p:[],c:[],uv:[],n:[],indices:[]};
    surfaces.push(f);
    return f;
  }
  const sand=finish('Honey sand and damp tide ridges',.93);
  const shell=finish('Radially fluted shell and nacre',.38);
  const chips=finish('Sea tumbled pebbles and shell grit',.65);

  // Smooth contiguous patches with separate normals where a lip turns back.
  function patch(f,nu,nv,sample,reverse=false,wrap=false) {
    const pts=[];
    const stride=nu+1, first=f.p.length/3;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      const u=i/nu, t=j/nv;
      const [p,c]=sample(u,t);
      pts.push(p);
      f.p.push(p.x,p.y,p.z);
      f.c.push(c.r,c.g,c.b);
      f.uv.push(u,t);
    }
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      const k=j*stride+i;
      const du=pts[k+(i<nu ? 1 : wrap ? 1-nu : 0)].clone().sub(pts[k+(i ? -1 : wrap ? nu-1 : 0)]);
      const dv=pts[k+(j<nv?stride:0)].clone().sub(pts[k-(j?stride:0)]);
      const n=reverse?du.cross(dv):dv.cross(du);
      if(n.lengthSq()<1e-18)n.set(0,reverse?-1:1,0);
      n.normalize();
      f.n.push(n.x,n.y,n.z);
      if(i<nu && j<nv) {
        const a=first+k,b=a+stride;
        if(reverse) f.indices.push(a,a+1,b,b,a+1,b+1);
        else f.indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  const bend=x=>.086*sin(3.5*x)-.058*cos(5*x)+.023*sin(10*x);
  const rim=a=>.968+.071*sin(3*a+.6)+.043*cos(5*a-.9)+.018*sin(9*a+1)+.014*cos(13*a);
  function radius(x,z){
    const a=x/1.073,b=(z-bend(x))/.667;
    return hypot(a,b)/rim(Math.atan2(b,a));
  }
  const wave=(x,z)=>cos(z*32+2.2*sin(4*x-.6*z)-4.8*x+.7*sin(z*9+3*x));
  function height(x,z,r=radius(x,z)){
    const dune=.021+.146*pow(clamp(1-r*r),1.28);
    const trough=.016*sin(6*x+2*z)+.008*cos(12*x-7*z);
    const ripple=.022*pow(.5+.5*wave(x,z),1.6)*(.75+.25*sin(11*x+5*z));
    return dune+(trough+ripple)*clamp((1-r)*5);
  }
  function top(u,r) {
    const a=u*TAU, x=1.073*r*rim(a)*cos(a), z=.667*r*rim(a)*sin(a)+bend(x);
    const p=v(x,height(x,z,r),z);
    const tide=r+.033*sin(a*7+1.3)+.022*sin(a*14+.7)+.045*cos(3*a-.31);
    const c=C(0xe2b97d).lerp(C(0xcf965b),clamp(.34+.2*sin(5*x-3*z)+.16*cos(z*15+x*4)+.32*r));
    c.lerp(C(0xaa6c45),clamp((tide-.81)*7.3));
    c.multiplyScalar(.65+.061*wave(x,z)+.023*sin(23*x+37*z)+.12*exp(-620*(tide-.794)**2));
    return [p,c];
  }
  patch(sand,76,38,(u,t)=>top(u,.001+t*.999),true,true);
  patch(sand,76,1,(u,t)=>top(u,.001*t),true,true);
  patch(sand,76,3,(u,t)=>{
    const [p,c]=top(u,1);
    const scale=[1,1.007,1.008,.974][Math.round(t*3)];
    return [v(p.x*scale,p.y*(1-t),p.z*scale),c.multiplyScalar(1-.26*t)];
  },true,true);
  patch(sand,76,1,(u,t)=>{
    const [p,c]=top(u,1);
    return [v(p.x*.974*t,0,p.z*.974*t),c.multiplyScalar(.72)];
  },false,true);

  // A shallow bedding depression is painted into the sand with a local
  // colour wash. All shells follow the tangent plane of their own sand ridge.
  function bed(x,z,turn,size,sink,roll=0,wash=size){
    const sx=(height(x+.07,z)-height(x-.07,z))/.14, sz=(height(x,z+.07)-height(x,z-.07))/.14;
    const h=height(x,z)-sink*size;
    const ca=cos(turn),sa=sin(turn);
    for(let i=0;wash>.045&&i<sand.p.length;i+=3){
      const dx=(sand.p[i]-x)/wash, dz=(sand.p[i+2]-z)/wash;
      const b=(ca*dx-sa*dz), a=(sa*dx+ca*dz);
      const soft=1-.58*exp(-4.3*(b*b+1.3*a*a));
      for(let j=i;j<i+3;j++)sand.c[j]*=soft;
    }
    return (a,b,c)=>{
      const w=cos(roll)*a-sin(roll)*b, y=sin(roll)*a+cos(roll)*b;
      const dx=(w*ca+c*sa)*size,dz=(-w*sa+c*ca)*size;
      return v(x+dx,h+y*size+dx*sx+dz*sz,z+dz);
    };
  }
  const fanColors=[
    [0xbb4734,0xff8958,0xffe3bc],
    [0x795069,0xc18a9b,0xffdaca],
    [0xb9753e,0xffc060,0xffefc8],
    [0xae6755,0xffc7a9,0xfff3d3]
  ];
  function scallop(x,z,size,angle,kind,roll=0,large=false){
    const at=bed(x,z,angle,size,.045,roll);
    const [dark,tone,pale]=fanColors[kind].map(C);
    const ribs=large?6:5, n=ribs*8;
    const face=(u,t)=>{
      const q=u*2-1,a=q*1.21, rise=.5+.5*cos(q*TAU*ribs);
      const radial=t*(.743+.027*rise*t*t+.014*sin(q*9));
      const X=radial*sin(a)+q*.224*pow(1-t,6);
      const Z=radial*cos(a)-.399+.116*t+.022*(1-q*q)*pow(1-t,5);
      const dome=pow(Math.max(0,sin(t*PI)),.81)*pow(clamp(1-q*q),.49);
      const Y=.037+.235*dome+.097*pow(1-t,4)+(.014+.047*t)*rise+.055*t;
      const bands=exp(-950*(t-.73-.019*rise)**2)+.31*exp(-1300*(t-.46)**2);
      const outer=clamp((t-.82)*7.8);
      const band=clamp(.06+bands*.83+outer+.25*rise*t+.06*cos(q*4*PI));
      const c=dark.clone().lerp(tone,clamp(.11+.84*t+.25*rise)).lerp(pale,band);
      c.multiplyScalar(.49+.25*rise+.032*cos(t*59)+.07*cos(q*5));
      return [at(X,Y,Z),c,X,Y,Z];
    };
    patch(shell,n,large?16:11,face);
    const lip=(u,t)=>{
      const [,c,X,Y,Z]=face(u,1);
      return [at(X*(1-.025*t),Y-.084*t,Z-.012*t),c.lerp(pale,.4).multiplyScalar(.72-.25*t)];
    };
    patch(shell,n,1,lip);
    for(const side of [0,1]) {
      patch(shell,12,1,(u,t)=>{
        const [,c,X,Y,Z]=face(side,u);
        return [at(X,Y*(1-t)-.03*t,Z),c.lerp(pale,t*.55)];
      },side===0);
    }
    patch(shell,8,1,(u,t)=>{
      const [,c,X,Y,Z]=face(u,0);
      return [at(X,Y*(1-t)-.03*t,Z),c.lerp(pale,t*.5)];
    },true);
    patch(shell,n,1,(u,t)=>{
      const [,c,X,Y,Z]=face(u,1);
      return [at(X*.975*t,(Y-.084)*t-.041*(1-t),(Z-.012)*t-.4*(1-t)),c.lerp(pale,.68)];
    },true);
  }
  // Long spindle shells with alternating cream and cinnamon streaks,
  // an offset spiral, a rolled rim, and a concave pink opening.
  function whelk(x,z,size,angle,rose=false){
    const at=bed(x,z,angle,size,.065,.07);
    const rust=C(rose?0x8d3932:0x743523), peach=C(rose?0xe17b5b:0xd27538), ivory=C(0xf3d4a3);
    const profile=(u,t)=>{
      const a=TAU*u;
      const thread=TAU*(4.84*pow(t,.82)-u);
      const bulb=t<.72 ? (.015+.266*pow(t/.72,1.05)) : .281-.109*pow((t-.72)/.28,1.3);
      const swirl=.072*cos(thread)+.036*sin(2*thread)-.087*pow(.5+.5*cos(thread+.83),5);
      const r=bulb*(1+swirl+.035*cos(11*a+t*5));
      const x=r*cos(a),y=.058+.223*t+r*sin(a);
      const z=t-.55+.033*cos(thread)*t-.42*r*sin(a);
      const stripe=.5+.5*cos(a*9+thread*.56+2*sin(thread));
      const light=clamp(.01+.57*stripe+.68*pow(.5+.5*sin(thread),3)+.06*t);
      const c=rust.clone().lerp(peach,.5+.44*cos(thread)).lerp(ivory,light);
      c.multiplyScalar(.61+.13*cos(thread)+.062*sin(a)+.057*t);
      return [at(x,y,z),c,x,y,z];
    };
    patch(shell,32,42,profile,true,true);
    patch(shell,32,6,(u,t)=>{
      const s=Math.round(t*6);
      const [,c,x,y,z]=profile(u,1);
      const r=[1,1.09,1.07,.86,.7,.48,0][s], dy=[0,.033,.064,.085,.032,-.025,-.12][s];
      const lips=[c,ivory,C(0xfff6db),C(0xffca91),C(0xe28162),C(0x95403a),C(0x4b2531)];
      return [at(x*r,.281+(y-.281)*r+dy*.45,.45+(z-.45)*r+dy),lips[s].clone().multiplyScalar(s===1?.33:.66)];
    },true,true);
  }
  function purl(x,z,w,l,h,angle,dark,light,detail=false){
    if(radius(x,z)>.947) return;
    const at=bed(x,z,angle,1,0,0,l*1.41);
    patch(detail?shell:chips,detail?16:7,detail?9:4,(u,t)=>{
      const a=TAU*u,b=(t-.5)*PI;
      const f=cos(b)*(1+.042*sin(3*a+x*18)+.047*cos(5*a+z*20));
      const r=f*(detail?1+.22*sin(a):1);
      const c=C(dark).lerp(C(light),clamp(.25+.33*t+.14*sin(3*a)+.24*sin(a+2*t)));
      c.multiplyScalar((.46+.27*t)*(detail?1+.23*cos(7*a):1));
      return [at(w*cos(a)*r,h*(sin(b)+.075),l*f*sin(a)),c];
    },false,true);
  }
  scallop(-.192,.045,.397,-.57,0,-.054,true);
  scallop(.358,-.201,.273,2.75,1,.05,true);
  scallop(-.664,-.261,.223,-1.38,2,.1);
  scallop(.665,.328,.177,.46,0,-.095);
  scallop(-.116,-.42,.143,1.08,3,.07);
  whelk(.235,.33,.394,1.18);
  whelk(-.563,.239,.239,-.94,true);
  whelk(.678,-.064,.171,-2.75);
  purl(-.404,-.24,.062,.118,.066,.53,0x373146,0x7c8fa8,true);
  purl(-.589,.046,.048,.094,.046,1.05,0x514661,0xa4aacb,true);
  purl(.484,.14,.052,.112,.049,-.3,0x454264,0x7289a4,true);
  purl(.563,.217,.035,.063,.031,-1.15,0x59445c,0xa496b7,true);
  purl(.102,-.324,.034,.074,.029,1.61,0x8d5748,0xeb9573,true);
  // Small pockets of shell hash follow the high-water line.
  const colors=[[0xd9a171,0xfff4cf],[0xd49a7e,0xffdfbf],[0xb78056,0xe9b879],[0xa56a53,0xe4966b],[0x827364,0xc7b698]];
  for(const [x,z,count] of [[-.72,-.05,7],[-.533,.108,6],[-.34,.336,5],[-.264,-.39,5],
    [.081,-.165,5],[.186,.098,6],[.504,.34,5],[.53,-.137,6],[.797,.142,6],[-.071,.287,6],
    [-.91,-.006,4],[.939,.246,5],[.218,.563,5],[-.422,-.408,3]]) {
    for(let n=0;n<count;n++) {
      const a=rand()*TAU,r=.032+rand()*.095;
      const px=x+cos(a)*r,pz=z+sin(a)*r*.61;
      const size=.008+.024*rand()**2;
      const [c1,c2]=colors[Math.floor(rand()*colors.length)];
      purl(px,pz,size*.66,size*(1+rand()*.8),size*(.51+rand()*.42),a,c1,c2);
    }
  }
  for(const f of surfaces){
    const g=new THREE.BufferGeometry();
    for(const [key,data,stride] of [['position',f.p,3],['normal',f.n,3],['color',f.c,3],['uv',f.uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,stride));
    g.setIndex(f.indices);
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:f.roughness});
    m.name=f.name;
    const mesh=new THREE.Mesh(g,m);
    mesh.name=f.name;
    root.add(mesh);
  }
  return root;
}
