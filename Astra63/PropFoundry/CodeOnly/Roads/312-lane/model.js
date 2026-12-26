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

export const view = [1.37,1.065,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '깨진 길 경계석';
  let state = 31246;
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

  // Repeating roadside kerb. X runs from -2 to 2 m, with a 0.42 m footprint.
  // Align the origin to either shoulder (Z = +/-1.71 m on a 3 m path).
  // Both end faces register to the same section. Place on grade at Y = 0.
  const stone=batch('Kerb | weathered warm granite',.87);
  const cracks=batch('Fractures | dark seams and exposed mineral',.92,0,true);
  const lichen=batch('Weathering | patchy yellow-green lichen',.94,0,true);

  // Seamless hand-coloured striations, using soft cellular value fields.
  const N=256, texels=new Uint8Array(N*N*4);
  function field(size) {
    const values=Array.from({length:size*size},()=>rand(-1,1));
    const read=(x,y)=>values[((x%size)+size)%size+((y%size)+size)%size*size];
    const ease=t=>t*t*(3-2*t);
    return (x,y)=>{
      x*=size; y*=size;
      const u=Math.floor(x),v=Math.floor(y);
      const i=ease(x-u),j=ease(y-v);
      return lerp(lerp(read(u,v),read(u+1,v),i),lerp(read(u,v+1),read(u+1,v+1),i),j);
    };
  }
  const [rock,layer,vein,pore]=[4,11,27,68].map(field);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N,v=y/N;
    const g=rock(u,v),f=layer(u,v),d=vein(u,v),p=pore(u,v);
    const r=rock(u+.17,v+.24);
    const thread=clamp(.97-abs(f+.38*g+.25*d+.09*p)*15);
    const daub=Math.round(6*(.48*g+.29*f+.16*d+.07*p))/6;
    const base=.663+.161*daub+.064*r+.051*d+.071*p+.12*thread;
    const moss=clamp((g+.56*f+.15*d+.16*p-.50)*1.72);
    const channels=[base+.048*g-.28*moss,base+.013*f-.128*moss,base-.036*g-.32*moss];
    const k=(y*N+x)*4;
    channels.forEach((c,i)=>texels[k+i]=Math.round(clamp(c)*255));
    texels[k+3]=255;
  }
  const weather=new THREE.DataTexture(texels,N,N,THREE.RGBAFormat);
  weather.name='Mineral bands and damp stone';
  weather.wrapS=weather.wrapT=THREE.RepeatWrapping;
  weather.magFilter=THREE.LinearFilter;
  weather.minFilter=THREE.LinearMipmapLinearFilter;
  weather.generateMipmaps=true;
  weather.needsUpdate=true;
  stone.mat.map=weather;

  // Faces run clockwise in the XZ plan. The miter at each corner is capped
  // so very acute fracture tips remain intact when the bevel is cut.
  function block(coords,H,hue,options={}) {
    const P=coords.map(([x,z])=>V(x,0,z));
    const count=P.length;
    const mid=P.reduce((v,p)=>v.add(p),V()).multiplyScalar(1/count);
    const height=(x,z)=>H+(x-(options.pin??mid.x))*(options.dx||0)+z*(options.dz||0);
    const bevel=options.radius||.031;
    const shift=rand(0,2.5);
    const cut=options.split||[];
    const color=tint(hue,rand(.93,1.06));
    const knots=P.map((p,i)=>{
      const prev=P[(i+count-1)%count],next=P[(i+1)%count];
      const m=dir(prev,p).cross(Y).negate(), n=dir(p,next).cross(Y).negate();
      const inset=m.clone().add(n).multiplyScalar(1/Math.max(.66,1+m.dot(n)));
      const w=Math.min(bevel*rand(.8,1.21),.23*p.distanceTo(prev),.23*p.distanceTo(next));
      return {p,inset:inset.multiplyScalar(w),amount:rand(.81,1.25)};
    });
    const edge=(i,u)=>{
      const a=knots[i],b=knots[(i+1)%count];
      const pos=a.p.clone().lerp(b.p,u);
      const m=a.inset.clone().lerp(b.inset,u);
      const f=lerp(a.amount,b.amount,u);
      return {pos,m,f};
    };
    function profile(i,u) {
      const {pos,m,f}=edge(i,u);
      const h=height(pos.x,pos.z), wear=sin(PI*u);
      const broken=cut.includes(i);
      const j=broken?.62:1;
      const chip=wear*clamp(.15+.54*sin(35*pos.x+28*pos.z+shift)+.29*sin(u*17));
      const rim=(f+.73*chip)*j;
      const top=plus(pos,m,rim);
      const end=height(top.x,top.z);
      const inner=plus(pos,m,rim*.27);
      const bottom=plus(pos,m,.69);
      const v=plus(pos,m,(broken?.35:.12)*wear*sin(i+u*9));
      const fall=Math.min(h*.35,bevel*rim*(1+.53*chip));
      const values=[
        bottom,plus(pos,Y,bevel*.71),plus(v,Y,h*.23),
        plus(pos,Y,h*.50),
        plus(pos,Y,h-fall),plus(inner,Y,end-fall*.38),plus(top,Y,end)
      ];
      for(const p of values) {
        p.x=Math.min(2,Math.max(-2,p.x));
        p.z=Math.min(.21,Math.max(-.21,p.z));
      }
      if(abs(abs(pos.x)-2)<.00001)v.x=pos.x;
      if(abs(abs(pos.x)-2)<.00001) values[2].x=pos.x;
      const lit=(broken?.85:1)*(.96+.07*cos(53*pos.x+21*pos.z+shift));
      const wet=clamp(.39+.39*sin(12*pos.x+shift+pos.z*11)+.24*cos(67*pos.x+pos.z*30));
      const grime=blend(0x271e1d,0x655e32,wet);
      const sides=[
        blend(grime,0x1a2226,.42),blend(grime,color,.13),
        blend(tint(color,.41),grime,.58*wet),blend(tint(color,.72),0x465059,.22),
        tint(color,.92),tint(blend(color,0xe9d6b3,.14),1.18),tint(color,1.04)
      ];
      return {values,colors:sides.map(c=>tint(c,lit))};
    }
    for(let i=0;i<count;i++){
      const next=(i+1)%count;
      const length=P[i].distanceTo(P[next]);
      const steps=Math.max(1,Math.ceil(length/.061));
      const sections=Array.from({length:steps+1},(_,j)=>profile(i,j/steps));
      const base=grid(stone,steps,6,(u,v,k,j)=>[sections[k].values[j],sections[k].colors[j]]);
      for(let j=0;j<=6;j++)for(let k=0;k<=steps;k++) {
        const idx=base+(steps+1)*j+k;
        stone.uv[2*idx]=shift+(length*k/steps+P[i].x+P[i].z)*.94;
        stone.uv[2*idx+1]=sections[k].values[j].y*1.55+shift;
      }
      // Follow the cut from the top down the face and over the shoulder.
      for(const [idx,start,spread] of options.checks||[]) {
        if(i!==idx) continue;
        const outer=dir(P[i],P[next]).cross(Y);
        const offset=[.006,-.014,.012,-.011,.009,.004,0];
        const inks=[0x908168,0x3b3530,0x292526,0x554941,0xb8a888];
        grid(cracks,4,6,(u,t,k,j)=>{
          const f=clamp(start+(offset[j]+(u-.5)*spread*(.01+.99*t))/length)*steps;
          const s=Math.min(steps-1,Math.floor(f));
          const p=sections[s].values[j].clone().lerp(sections[s+1].values[j],f-s);
          p.addScaledVector(outer,.0013);
          if(j>3)p.y+=.001;
          return [p,inks[k]];
        });
      }
    }
    // The top face uses the full irregular bevel contour instead of a rectangle.
    for(const j of [0,6]) {
      const ring=[];
      for(let i=0;i<count;i++) {
        const steps=Math.ceil(P[i].distanceTo(P[(i+1)%count])/.061);
        for(let k=0;k<steps;k++)ring.push(profile(i,k/steps).values[j]);
      }
      const indices=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(p.x,p.z)),[]);
      const start=stone.p.length/3;
      for(const p of ring) {
        const c=j?tint(color,1.014+.043*sin(p.x*12+p.z*8)):0x544d44;
        vertex(stone,p,c,p.x*.88+shift,p.z*.88+shift);
      }
      for(const [a,b,c] of indices)stone.tri.push(start+a,start+(j?c:b),start+(j?b:c));
    }
    return (x,z,e=.0008)=>V(x,height(x,z)+e,z);
  }

  function crack(top,coords,width) {
    const pts=coords.map(q=>top(...q));
    const widths=[-1,-.61,.07,.68,1];
    const hues=[0xbda988,0x504438,0x312b29,0x51453c,0x856f58];
    grid(cracks,4,pts.length-1,(u,t,i,j)=>{
      const a=pts[Math.max(0,j-1)], b=pts[Math.min(pts.length-1,j+1)];
      const d=dir(a,b).cross(Y).normalize();
      const w=width*(1-.97*t)*(.89+.22*sin(1.3+j*2));
      return [plus(pts[j],d,w*widths[i]),hues[i]];
    });
  }
  function colony(top,x,z,s) {
    const tinting=rand()<.5?[0x67613a,0x85803f,0x9b9550]:[0x4d5938,0x6d7746,0x929c6a];
    for(let i=0;i<28;i++) {
      const a=i*2.4;
      const r=rand(.019,.119)*s;
      const cx=x+s*.52*sin(a)*rand(), cz=z+s*.27*cos(a)*rand();
      const c=tint(tinting[i%3],rand(.87,1.16));
      const off=.00064+.000043*i;
      const center=vertex(lichen,top(cx,cz,off),c,.5,.5);
      for(let k=0;k<7;k++){
        const t=k*TAU/7, radius=r*rand(.64,1.3);
        vertex(lichen,top(cx+radius*cos(t),cz+radius*sin(t),off),tint(c,.82+.28*cos(t)),.5+.5*cos(t),.5+.5*sin(t));
        lichen.tri.push(center,center+1+(k+1)%7,center+1+k);
      }
    }
  }
  const first=block([
    [-2,.208],[-1.724,.208],[-1.66,.18],[-1.61,.192],[-1.592,.208],
    [-1.133,.208],[-1.089,.17],[-1.088,-.172],[-1.121,-.208],[-2,-.208]
  ],.27,0xaa9e89,{dx:-.012,pin:-2,checks:[[2,.1,.018]]});
  crack(first,[[-1.655,.171],[-1.621,.105],[-1.636,.073],[-1.564,.014],[-1.49,-.002],[-1.463,-.052],[-1.408,-.071]],.013);
  crack(first,[[-1.567,.015],[-1.586,-.045],[-1.554,-.079]],.007);
  colony(first,-1.858,-.056,.178);
  colony(first,-1.262,.104,.166);
  const second=block([
    [-1.075,.17],[-1.041,.208],[-.774,.205],[-.714,.149],[-.762,.073],[-.623,.019],
    [-.614,-.065],[-.51,-.169],[-.499,-.207],[-1.052,-.207],[-1.075,-.177]
  ],.257,0x928d81,{dx:-.066,dz:-.061,split:[2,3,4,5,6,7]});
  crack(second,[[-.769,.071],[-.838,.053],[-.89,.072],[-.943,.042],[-.979,.037]],.009);
  colony(second,-.952,-.093,.14);
  const shard=block([
    [-.686,.182],[-.517,.15],[-.352,.178],[-.303,.085],[-.142,.017],[-.085,-.162],
    [-.134,-.2],[-.434,-.206],[-.456,-.145],[-.562,-.043],[-.569,.048],[-.687,.092],[-.655,.157]
  ],.193,0xaaa08e,{dx:-.242,dz:.082,split:[2,3,4,7,8,9,10,11,12],checks:[[1,.78,.017]]});
  crack(shard,[[-.391,.147],[-.383,.095],[-.369,.054],[-.433,-.003],[-.417,-.044]],.011);
  // The lowest fragments of the central break sit on the original footprint.
  block([[-.267,.16],[-.121,.204],[-.051,.086],[-.11,.019],[-.236,.104]],.082,0x9b9485,{radius:.013,dx:-.19});
  block([[-.053,-.073],[.014,-.05],[.104,-.128],[.071,-.195],[-.011,-.187]],.102,0xb5a58f,{radius:.012,dz:-.31});
  block([[-.032,.14],[.055,.189],[.139,.13],[.072,.02],[.008,.029]],.089,0x9b9081,{dx:.36,radius:.012});
  block([[.122,-.025],[.222,.05],[.292,-.044],[.189,-.172],[.12,-.111]],.131,0x898476,{dx:.26,radius:.014});
  block([[.177,.185],[.269,.205],[.337,.132],[.245,.072],[.154,.087]],.129,0xb3a796,{dx:.39,dz:.076,radius:.016});
  const right=block([
    [.369,.184],[.439,.208],[.93,.208],[.998,.144],[1.02,.019],[.979,-.009],
    [1.004,-.141],[.929,-.205],[.286,-.207],[.249,-.181],[.349,-.044],[.294,.049],[.405,.119]
  ],.245,0xb3ab98,{dx:.072,dz:-.013,split:[8,9,10,11,12]});
  crack(right,[[.344,.034],[.422,.021],[.473,-.015],[.511,-.007],[.582,-.058],[.702,-.075]],.015);
  crack(right,[[.474,-.014],[.531,.058],[.511,.087],[.544,.136]],.006);
  colony(right,.824,-.098,.196);
  const last=block([
    [1.037,.155],[1.105,.208],[1.631,.208],[1.735,.18],[1.81,.208],[2,.208],
    [2,-.208],[1.627,-.209],[1.59,-.182],[1.51,-.209],[1.066,-.208],[1.036,-.171]
  ],.27,0x9c978a,{checks:[[2,.83,.019],[8,.1,.022]]});
  crack(last,[[1.583,-.164],[1.571,-.061],[1.538,-.032],[1.551,.004],[1.505,.059],[1.457,.113]],.012);
  crack(last,[[1.719,.164],[1.681,.118],[1.692,.074],[1.639,.034]],.010);
  colony(last,1.199,.085,.179);
  colony(last,1.856,-.08,.126);
  for(const b of batches) {
    if(!b.tri.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.tri);
    g.computeVertexNormals();
    const normals=g.getAttribute('normal');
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
