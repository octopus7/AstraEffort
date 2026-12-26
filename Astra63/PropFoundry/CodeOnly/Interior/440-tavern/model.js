import * as THREE from 'three';

const {sin, cos, PI, abs, pow} = Math;
const TAU = PI * 2;
const V = (x=0, y=0, z=0) => new THREE.Vector3(x, y, z);
const X = V(1), Y = V(0,1), Z = V(0,0,1);
const plus = (p,d,t=1) => p.clone().addScaledVector(d,t);
const clamp = t => Math.max(0, Math.min(1, t));
const lerp = (a,b,t) => a+(b-a)*t;
const dir = (a,b) => b.clone().sub(a).normalize();
const tan = (p,t) => dir(p(clamp(t-.001)), p(clamp(t+.001)));

export const view = [.153,.17,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '벽걸이 사슴뿔';
  let state = 440922;
  const rand = (a=0,b=1) => lerp(a,b,(state = Math.imul(1664525,state)+1013904223 >>> 0)/4294967296);
  const memo = new Map(), batches = [];
  function C(c) {
    if (typeof c !== 'number') return c;
    if (!memo.has(c)) memo.set(c, new THREE.Color(c));
    return memo.get(c);
  }
  const tint = (c,a) => C(c).clone().multiplyScalar(a);
  const blend = (a,b,t) => C(a).clone().lerp(C(b),clamp(t));
  function ramp(colors,t) {
    const u = clamp(t)*(colors.length-1), k = Math.min(Math.floor(u), colors.length-2);
    return blend(colors[k],colors[k+1],u-k);
  }
  function batch(name,roughness,metalness=0,twoSided=false) {
    const mat = new THREE.MeshStandardMaterial({
      roughness,metalness,vertexColors:true,side:twoSided?THREE.DoubleSide:THREE.FrontSide
    });
    mat.name=name;
    const b={mat,p:[],color:[],uv:[],tri:[],seams:[]};
    batches.push(b);
    return b;
  }
  function vertex(b,p,c,u,v) {
    const col=C(c);
    b.p.push(p.x,p.y,p.z);
    b.color.push(col.r,col.g,col.b);
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function grid(b,n,m,fn,flip=false,seam=false) {
    const base=b.p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const [point,color]=fn(i/n,j/m,i,j);
      const k=vertex(b,point,color,i/n,j/m);
      if(seam && i===n)b.seams.push([k-n,k]);
      if(!i||!j)continue;
      if(!flip)b.tri.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
      else b.tri.push(k-n-2,k-1,k-n-1,k-1,k,k-n-1);
    }
    return base;
  }
  function sweep(b,path,radius,paint,n,m,ref=X) {
    let p,A=ref.clone(),B;
    return grid(b,n,m,(u,t,i,j)=>{
      if(i===0) {
        const axis=tan(path,t);
        A.addScaledVector(axis,-A.dot(axis));
        if(A.lengthSq()<.000001) A.copy(Y).cross(axis);
        A.normalize();
        B=axis.clone().cross(A);
        p=path(t);
      }
      const a=TAU*u, r=radius(t,a,j);
      const q=plus(p,A,(r[0]??r)*cos(a)).addScaledVector(B,(r[1]??r)*sin(a));
      return [q,paint(t,a,j)];
    },false,true);
  }

  // Wall mount. The rear of the shield sits flush at Z=0, with the lower
  // point at Y=0. The fixing slot is on the centreline 0.472 m above it.
  const oak=batch('Mount | rubbed quarter-sawn oak',.54);
  const hide=batch('Mount | pine-green saddle leather',.61);
  const thread=batch('Seam | waxed flax',.71);
  const metal=batch('Fixings | old brass',.37,.64);
  const bone=batch('Stag | fluted brown antler and polished ivory',.51);
  const golden=0xe6ac58, brass=0xaa6329, patina=0x5b3722;

  function path(points) {
    const c=new THREE.CatmullRomCurve3(points);
    return t=>c.getPoint(clamp(t));
  }
  function cap(b,base,n,p,c,reverse=false) {
    const center=vertex(b,p,c,.5,.5);
    for(let i=0;i<n;i++){
      const q=V().fromArray(b.p,(base+i)*3);
      vertex(b,q,c,.5+.5*cos(TAU*i/n),.5+.5*sin(TAU*i/n));
      const a=center+1+i,d=center+1+(i+1)%n;
      if(reverse)b.tri.push(center,d,a);
      else b.tri.push(center,a,d);
    }
  }
  function turning(b,center,normal,profile,n) {
    const across=normal.clone().cross(abs(normal.x)>.93?Y:X).normalize();
    const side=across.clone().cross(normal);
    const start=grid(b,n,profile.length-1,(u,t,i,j)=>{
      const [h,r,c]=profile[j],a=u*TAU;
      return [plus(center,normal,h).addScaledVector(side,cos(a)*r).addScaledVector(across,sin(a)*r),c];
    },false,true);
    const last=profile.length-1;
    for(const j of [0,last]) cap(b,start+j*(n+1),n,plus(center,normal,profile[j][0]),profile[j][2],!j);
  }
  function tack(p,n,r) {
    turning(metal,p,n,[[-r*.13,r*.83,patina],[r*.09,r,brass],
      [r*.32,r*.91,golden],[r*.50,r*.63,0xf8cb7f],[r*.604,r*.24,0xba7735]],10);
  }

  // Uneven growth lines bend around the heartwood eyes. All visible faces
  // of the routed moulding follow the same board coordinates.
  const W=256,H=256, pixels=new Uint8Array(W*H*4);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const u=x/W,v=y/H;
    let warp=.022*sin(14*u+5*v)+.012*sin(22*u-7*v)+.003*sin(53*u+43*v);
    let dark=0;
    for(const [a,b,r] of [[.215,.695,.069],[.777,.378,.057],[.485,.151,.039]]) {
      const dx=u-a, dy=(v-b)*.66;
      const rr=Math.hypot(dx,dy);
      warp+=dx*1.48*Math.exp(-rr*rr/(r*r));
      dark+=clamp(1-rr/(r*.41))*.41;
    }
    const line=(u+warp)*TAU;
    const wave=cos(27*line+.55*sin(17*line)+.24*sin(13*v));
    const grain=pow(.5+.5*wave,6);
    const pores=pow(.5+.5*cos(63*line+.61*sin(126*v)),5);
    const shade=.82+.072*sin(9*line)+.05*cos(6*line+v*9)-.205*grain-.11*pores-dark+rand(-.025,.021);
    const idx=(y*W+x)*4;
    pixels[idx]=255*clamp(shade+.039);
    pixels[idx+1]=255*clamp(shade*.918);
    pixels[idx+2]=255*clamp(shade*.863);
    pixels[idx+3]=255;
  }
  const grainMap=new THREE.DataTexture(pixels,W,H,THREE.RGBAFormat);
  grainMap.name='Quartersawn oak figure';
  grainMap.generateMipmaps=true;
  grainMap.minFilter=THREE.LinearMipmapLinearFilter;
  grainMap.magFilter=THREE.LinearFilter;
  grainMap.needsUpdate=true;
  oak.mat.map=grainMap;
  const shieldSide=path([
    V(0,.562),V(.082,.546),V(.148,.507),V(.233,.487),V(.25,.462),
    V(.237,.406),V(.224,.35),V(.224,.247),V(.21,.18),V(.165,.112),
    V(.059,.038),V(.014,.003),V(0,0)
  ]);
  const count=72;
  const molding=[
    [.951,0,0x552d19],[.981,.005,0x774122],[1,.017,0x9c5426],[1,.045,0x793416],
    [.991,.051,0xb8642b],[.964,.057,0xeb9e55],[.947,.058,0x9f4720],
    [.927,.059,0x57200f],[.91,.067,0x7d3414],[.903,.075,0xc57437],
    [.881,.08,0xf1ad62],[.857,.081,0xd37a37],[.834,.078,0x8f4118],
    [.817,.075,0x4c1c0d],[.802,.079,0xbe692b],[.796,.081,0xdf8b40],
    [.777,.082,0xbf6129],[.695,.082,0xb45a26],[.571,.082,0x78391c],[.36,.082,0x53200e]
  ];
  const moldBase=grid(oak,count,molding.length-1,(u,t,i,j)=>{
    const scale=molding[j][0];
    const p=shieldSide(u<.5?u*2:2-2*u);
    p.x*=scale*(u<.5?1:-1);
    p.y=.28+(p.y-.28)*scale;
    p.z=molding[j][1];
    return [p,tint(molding[j][2],.96+.075*sin(u*TAU*6)+.055*cos(u*TAU*13))];
  },true,true);
  cap(oak,moldBase,count,V(0,.28,0),0x8e4828);
  cap(oak,moldBase+(count+1)*(molding.length-1),count,V(0,.28,.082),0x592910,true);
  for(let i=0;i<oak.p.length/3;i++){
    oak.uv[2*i]=.5+oak.p[3*i]*1.86;
    oak.uv[2*i+1]=.026+oak.p[3*i+1]*1.67;
  }

  // Inset brass hanging plate on the back with dark keyhole and two pins.
  const plateP=V(0,.472,.002),back=V(0,0,-1);
  turning(metal,plateP,back,[[0,.03,patina],[.0021,.027,brass]],24);
  turning(metal,V(0,.463,.0002),back,[[0,.009,0x21160e],[.0007,.0087,0x21160e]],16);
  grid(metal,1,1,(u,t)=>[V((u-.5)*.009,.464+t*.022,-.00061),0x21160e],true);
  for(const d of [-1,1])tack(V(.018*d,.472,0),back,.0029);

  // The saddle cover has a fuller brow and a pinched lower seam.
  const leather=[
    [1,.081,0x271811],[1.018,.092,0x422816],[.998,.101,0x9b5525],[.956,.106,0xd18c48],
    [.924,.106,0x562813],[.898,.105,0x132324],[.887,.113,0x275856],[.858,.12,0x42827b],
    [.806,.122,0x103437],[.774,.125,0x2b5a52],[.724,.142,0x406b5a],
    [.57,.165,0x234b45],[.34,.181,0x20463e],[.125,.187,0x28564d],[.004,.1878,0x315c53]
  ];
  function pad(a,s,z) {
    return V(.151*s*cos(a)*(1+.275*s*sin(a)),.296+.183*s*sin(a),
      z+.031*s*cos(a)*cos(a)*Math.max(0,sin(a))*clamp((.904-s)*5));
  }
  const cover=grid(hide,64,leather.length-1,(u,t,i,j)=>{
    const a=u*TAU,[s,z,hue]=leather[j];
    return [pad(a,s,z),tint(hue,.94+.08*cos(11*a+5*t)+.038*cos(27*a-6*t))];
  },false,true);
  cap(hide,cover+65*(leather.length-1),64,V(0,.296,.1878),0x315c53);
  for(let i=0;i<53;i++) {
    const a=(i+.10)*TAU/53;
    const stitch=t=>pad(a+.074*t,.843+.009*(t-.5),.1212+.0011*sin(t*PI));
    sweep(thread,stitch,t=>.0016*(.54+.46*sin(t*PI)),()=>0xd4ac76,4,3,Z);
  }
  for(const a of [-PI*.5,PI*.5,-.35,PI+.35])tack(pad(a,.944,.105),Z,.0083);
  tack(V(0,.184,.159),V(0,-.49,.87).normalize(),.0125);

  // Antler growth follows a crooked main beam. Each branch has an expanded
  // collar at its origin and a worn, rounded ivory tip.
  const joints=[];
  function rack(hand) {
    const left=hand<0;
    function point(x,y,z) {
      const f=clamp((y-.40)*2);
      return V(hand*x*(1+f*(left?.036:-.02)),y+f*(left?-.028:.008),
        z+f*(left?.033:-.021));
    }
    const beam=path([
      point(.054,.315,.109),point(.099,.369,.191),point(.165,.424,.215),
      point(.287,.451,.194),point(.398,.493,.157),point(.483,.581,.128),
      point(.522,.706,.124),point(.532,.833,.14),point(.513,.93,.186),
      point(left?.463:.477,left?.989:1.012,.226)
    ]);
    const mainWidths=[.037,.043,.041,.036,.037,.032,.027,.021,.011,.0011];
    const umber=[0x392116,0x4d2819,0x6e3a20,0x6e4529,0x805330,0xa07948,0xcfa365,0xe8cd9d,0xffefd8];
    function antler(path,width,main,n,m,k,rootT=0) {
      const clock=rand(0,TAU);
      const colors=main?umber:[ramp(umber,rootT),ramp(umber,rootT+.028),
        blend(ramp(umber,rootT+.08),0xb4824d,.48),0xcaa064,0xedd3a5,0xffefd1];
      const layers=t=>{
        const v=clamp(t)*(width.length-1),j=Math.min(width.length-2,Math.floor(v));
        return lerp(width[j],width[j+1],v-j);
      };
      const ridges=main?10:6;
      const start=sweep(bone,path,(t,a)=>{
        const b=a*ridges+clock+sin(12*t+a*2)*.66;
        const grain=(.055*cos(b)+.036*sin(3*a+17*t)+.018*cos(2*b))*(1-.91*t);
        const r=layers(t)*(1+grain+.029*sin(4*a+clock));
        return [r*.94,r*1.05];
      },(t,a)=>{
        const b=a*ridges+clock+sin(12*t+a*2)*.66;
        const grooves=.36*cos(b)+.146*cos(3*a+clock-8*t)+.074*sin(31*t+a*2)
          +.10*cos(2*b-.52)+.034*cos(5*a+63*t);
        const base=ramp(colors,t+.057*cos(4*a-t*3));
        return tint(base,(.97+.03*sin(k*1.36))*(1+grooves*(1-.95*t)));
      },n,m,Z);
      cap(bone,start+m*(n+1),n,path(1),0xffe7bd);
      const nodes=Array.from({length:m+1},(_,j)=>({p:path(j/m),r:layers(j/m)}));
      return {start,n,m,nodes};
    }
    const parent=antler(beam,mainWidths,true,32,54,0);
    const forks=[
      [.151, [[.16,.449,.303],[.146,.562,.365],[left?.078:.097,.671,.412]],.027],
      [.293, [[.269,.541,.232],[.251,.64,.246],[.203,left?.716:.701,.27]],.024],
      [.447, [[.412,.600,.20],[.386,.718,.237],[.315,left?.78:.833,.298]],.0253],
      [.537, [[.584,.596,.144],[.677,.666,.184],[left?.727:.695,.784,.224]],.024],
      [.697, [[.589,.775,.099],[.627,.878,.118],[left?.599:.617,left?.941:.912,.179]],.0216]
    ];
    if(left)forks.push([.647,[[.488,.752,.068],[.443,.799,.078],[.407,.829,.137]],.016]);
    forks.forEach(([t,coords,r],i)=>{
      const p=path([beam(t),...coords.map(q=>point(...q))]);
      const child=antler(p,[1.5*r,1.1*r,.87*r,.68*r,.51*r,.251*r,.0011],false,20,23,i+1,t);
      joints.push({parent,child,t});
    });
    const burr=beam(.103), axis=tan(beam,.103);
    const N=axis.clone().cross(Z).normalize(), A=N.clone().cross(axis);
    const rose=[.044,.052,.059,.059,.056,.048,.043];
    const brown=[0x43220f,0x774324,0xb58251,0x9a673c,0x6b361c,0x9f6e3b,0x62331b];
    grid(bone,44,6,(u,t,i,j)=>{
      const a=u*TAU,f=1+.045*cos(11*a)+.039*sin(16*a+1.12);
      const p=plus(burr,axis,(t-.5)*.037+.003*cos(8*a));
      return [p.addScaledVector(A,rose[j]*f*cos(a)).addScaledVector(N,rose[j]*f*sin(a)),
        tint(brown[j],1+.17*cos(a*11))];
    },false,true);
    // Uneven pearling around the two coronets.
    for(let i=0;i<22;i++) {
      const a=TAU*i/22, size=rand(.0053,.0092);
      const d=A.clone().multiplyScalar(cos(a)).addScaledVector(N,sin(a));
      const center=plus(burr,d,rand(.052,.057)).addScaledVector(axis,rand(-.005,.006));
      const pigment=rand(.78,1.18);
      turning(bone,center,d,[
        [-size,size*.72,0x63371e],[size*.28,size,tint(0xa06a3b,pigment)],
        [size*.88,size*.69,tint(0xc5935d,pigment)],[size,size*.22,0xc39868]
      ],7);
    }
  }
  rack(-1);
  rack(1);
  // Across each crotch use the normals of both fluted stems, weighted by
  // distance to the second growth axis, to preserve a rounded transition.
  function soften(normals,colors,positions) {
    const p=V(),n=V(),v=V(),candidate=V(),radial=V(),c=V(),shade=V();
    function blendJoint(host,other,from,to,low,high) {
      for(let row=from;row<=to;row++) for(let i=0;i<=host.n;i++){
        const index=host.start+(host.n+1)*row+i;
        p.fromBufferAttribute(positions,index);
        let d=1,nearest=0;
        for(let j=low;j<=high;j++){
          const a=other.nodes[j],b=other.nodes[j+1];
          v.subVectors(b.p,a.p);
          const t=clamp(candidate.subVectors(p,a.p).dot(v)/v.lengthSq());
          candidate.copy(a.p).addScaledVector(v,t);
          const dist=p.distanceTo(candidate)-lerp(a.r,b.r,t);
          if(dist<d) {
            d=dist;
            nearest=j;
            radial.subVectors(p,candidate).normalize();
          }
        }
        if(d>=.024)continue;
        const f=clamp(1-d/.024);
        const amount=f*f*(3-2*f);
        n.fromBufferAttribute(normals,index).addScaledVector(radial,amount).normalize();
        normals.setXYZ(index,n.x,n.y,n.z);
        c.fromBufferAttribute(colors,index);
        shade.fromBufferAttribute(colors,other.start+nearest*(other.n+1));
        c.lerp(shade,.32*amount);
        colors.setXYZ(index,c.x,c.y,c.z);
      }
    }
    for(const {parent,child,t} of joints){
      const j=Math.round(parent.m*t);
      blendJoint(parent,child,j-6,j+6,0,11);
      blendJoint(child,parent,0,11,j-6,j+6);
    }
  }
  for(const b of batches) {
    if(!b.tri.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.tri);
    g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    if(b===bone)soften(normals,g.getAttribute('color'),g.getAttribute('position'));
    const a=V(), c=V();
    for(const [i,j] of b.seams) {
      a.fromBufferAttribute(normals,i).add(c.fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,a.x,a.y,a.z);
      normals.setXYZ(j,a.x,a.y,a.z);
    }
    const obj=new THREE.Mesh(g,b.mat);
    obj.name=b.mat.name;
    root.add(obj);
  }
  return root;
}
