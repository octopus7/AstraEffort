import * as THREE from 'three';
import { finish } from './paint.js';

export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const C=s=>new THREE.Color(s);
export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=x=>Math.max(0,Math.min(1,x));
const {abs,min,max,sin,ceil}=Math;
const wobble=(a,b,c,k)=>.59*sin(3.2*a+1.5*b+2.7*c+k)+.29*sin(a*7.5-b*5.1+c*4.8+k*3.68)+.12*sin(-12.2*a+12.4*b+7.89*c-k*.68);

// Approximate contact darkening on vertices. Accumulate occupied cells from the
// surfaces, then integrate a small, normal-oriented kernel around each vertex.
function darken(groups) {
  const scale=9, side=160, depth=side*side;
  const cells=new Uint8Array(depth*128);
  const address=(x,y,z)=>(x*scale+80|0)+(z*scale+80|0)*side+(y*scale+12|0)*depth;
  for(const group of groups) {
    if(group.kind==='leaves') continue;
    const pos=group.geo.attributes.position.array, idx=group.geo.index.array;
    for(let i=0;i<pos.length;i+=3)cells[address(pos[i],pos[i+1],pos[i+2])]=1;
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
      cells[address((pos[a]+pos[b]+pos[c])/3,(pos[a+1]+pos[b+1]+pos[c+1])/3,(pos[a+2]+pos[b+2]+pos[c+2])/3)]=1;
    }
  }
  const kernels=new Map();
  function kernel(x,y,z) {
    const key=x+5*y+25*z;
    if(!kernels.has(key)){
      const weight=[],offset=[], l=1/Math.hypot(x,y,z);
      for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
        const d2=i*i+j*j+k*k, dot=(x*i+y*j+z*k)*l;
        if(dot<1.05||d2>28)continue;
        weight.push((dot-.79)*(.415-.013*d2)/((d2+.34)*Math.sqrt(d2)));
        offset.push(i+j*depth+k*side);
      }
      kernels.set(key,[new Int32Array(offset),new Float32Array(weight)]);
    }
    return kernels.get(key);
  }
  for(const {geo} of groups) {
    const p=geo.attributes.position.array,n=geo.attributes.normal.array;
    const occlusion=new Float32Array(p.length/3);
    for(let i=0;i<p.length;i+=3) {
      const at=address(p[i],p[i+1],p[i+2]);
      const [offset,weight]=kernel(Math.round(n[i]*2),Math.round(n[i+1]*2),Math.round(n[i+2]*2));
      let amount=0;
      for(let j=0;j<weight.length;j++)amount+=cells[at+offset[j]]*weight[j];
      occlusion[i/3]=Math.exp(-amount*2.57);
    }
    geo.setAttribute('ao',new THREE.BufferAttribute(occlusion,1));
  }
}

// Lay out the three principal projections before bending the stock into place.
// No new random draws. The shape stream remains identical to the plain build.
function surfaceLayout(kind,dimensions,salt) {
  if(kind!=='stone'&&kind!=='timber'&&kind!=='fired')return null;
  const phase=i=>Math.abs(Math.sin(i*182.762+salt*15.829)*14603.509)%1;
  const span=kind==='timber'?2.35+phase(4)*.62:
             kind==='fired'?2.62+phase(4)*.82:1.94+phase(4)*.59;
  const width=Math.max(span,Math.max(...dimensions)*1.068+.1);
  const scales=dimensions.map((len,i)=>{
    const scale=kind==='timber'&&i!==0?Math.max(span,len*1.08+.1):
                kind==='timber'?Math.max(width,3.8+phase(7)*.95):width;
    return (phase(i+9)>.5?1:-1)/scale;
  });
  const shift=dimensions.map((len,i)=>.5+(phase(i+1)-.5)*(1-(len+.09)*Math.abs(scales[i])));
  return {scales,shift};
}

export function workshop(scene,paint) {
  let seed=0x62efd;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const rand=(lo,hi)=>mix(lo,hi,rnd());
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const batches=new Map();
  function batch(kind) {
    if(!batches.has(kind))batches.set(kind,{kind,position:[],color:[],uv:[],rim:[],index:[],stock:[],axes:[]});
    return batches.get(kind);
  }
  function vertex(b,p,c,u,v,shade=1,rim=3) {
    const id=b.position.length/3;
    b.position.push(p.x,p.y,p.z);
    b.color.push(c.r*shade,c.g*shade,c.b*shade);
    b.uv.push(u,v);b.rim.push(rim);
    return id;
  }
  function quad(b,a,c,d,e,flip=false) {
    if(flip)b.index.push(a,c,e,c,d,e);
    else b.index.push(a,c,d,a,d,e);
  }
  function addPrimitive(kind,geometry,color){
    const g=geometry.index?geometry:geometry.toNonIndexed();
    const b=batch(kind),p=g.attributes.position;
    const base=b.position.length/3;
    for(let i=0;i<p.count;i++)vertex(b,V().fromBufferAttribute(p,i),color,0,0);
    if(g.index)for(const i of g.index.array)b.index.push(base+i);
    else for(let i=0;i<p.count;i++)b.index.push(base+i);
    g.dispose();
  }

  // A rounded solid in stock coordinates. Each outer face shares the very
  // same edge samples as its neighbours, including the wear and notch cuts.
  function carve(kind,color,L,W,H,shape,opt={}) {
    const b=batch(kind);
    const {bevel=.055,rough=.017,step=.13,chips=0,pits=0,uv,shade,angle=.3}=opt;
    const ink=typeof color==='string'?C(color):color;
    const salt=rand(0,48), u0=rand(0,16),v0=rand(0,14);
    const dims=[L,W,H], half=dims.map(x=>x*.5);
    const layout=surfaceLayout(kind,dims,salt);
    const radii=dims.map((x,i)=>min(x*.442,Array.isArray(bevel)?bevel[i]:bevel));
    const coords=dims.map((length,i)=>{
      const r=radii[i], span=length*.5-r;
      const n=max(1,ceil(2*span/(Array.isArray(step)?step[i]:step)));
      const ticks=[-length*.5];
      for(let j=0;j<=n;j++)ticks.push(span*(2*(j+(j>0&&j<n?rand(-.21,.21):0))/n-1));
      ticks.push(length*.5);
      return ticks;
    });
    const cuts=[];
    for(let i=0;i<chips*L;i++){
      cuts.push({x:rand(-L/2,L/2),sign:pick([-1,1]),d:rand(.062,.185),bite:rand(.025,.071)});
    }
    const ext=coords.map(d=>d.length-1);
    const cache=new Int32Array((ext[0]+1)*(ext[1]+1)*(ext[2]+1));
    function sample(t) {
      const index=t[0]+(t[1]+(ext[1]+1)*t[2])*(ext[0]+1);
      if(cache[index])return cache[index]-1;
      let x=coords[0][t[0]],y=coords[1][t[1]],z=coords[2][t[2]];
      const ox=Math.sign(x)*max(0,abs(x)-half[0]+radii[0]);
      const oy=Math.sign(y)*max(0,abs(y)-half[1]+radii[1]);
      const oz=Math.sign(z)*max(0,abs(z)-half[2]+radii[2]);
      const faces=(abs(ox)>.0001)+(abs(oy)>.0001)+(abs(oz)>.0001);
      let light=1;
      if(faces>1) {
        const e=1-1/Math.sqrt(faces);
        x-=ox*e*rand(.82,1.23);y-=oy*e*rand(.82,1.23);z-=oz*e*rand(.82,1.23);
        const worn=kind==='stone' ? .27:.35;
        light+=rand(.09,1.81)*worn;
      }
      const bias=wobble(x,y,z,salt);
      const q=rough*(1+.55*(faces-1));
      const noise=pits*rand(-1,1);
      x+=q*wobble(x,y,z,salt+9)+noise;
      y+=q*bias+rand(-pits,pits);
      z+=q*wobble(x,y,z,salt+21)+rand(-pits,pits);
      for(const cut of cuts) {
        const near=1-abs(x-cut.x)/cut.d;
        if(near<=0)continue;
        const m=near*clamp(1-(W/2-y*cut.sign)/.15)*clamp((W-.125)/.258);
        y-=cut.sign*cut.bite*m;
        z-=Math.sign(z)*cut.bite*.7*m;
        light+=m*.48;
      }
      if(layout){
        const {scales,shift}=layout;
        const local=[x,y,z];
        // Smooth projection weights only in the bevel, never across a flat face.
        for(let i=0;i<3;i++){
          const axis=kind==='timber'&&opt.verticalGrain&&i<2?1-i:i;
          const a=coords[axis][t[axis]];
          b.stock.push(shift[axis]+mix(a,local[axis],.44)*scales[axis]);
          b.axes.push(Math.round(255*clamp((abs(a)-half[axis])/radii[axis]+1)));
        }
      }
      const p=shape(x,y,z);
      const g=uv?uv(p,x,y,z):[x,y+angle*z];
      if(shade)light*=shade(p,x,y,z);
      if(kind==='stone')light*=1+.17*bias+rand(-.09,.09);
      else light*=1+.096*bias;
      const a=(L*.5-abs(x))/radii[0],d=(W*.5-abs(y))/radii[1],e=(H*.5-abs(z))/radii[2];
      const rim=a+d+e-min(a,d,e)-max(a,d,e);
      const id=vertex(b,p,ink,u0+g[0],v0+g[1],light,min(4,rim));
      cache[index]=id+1;
      return id;
    }
    for(let k=0;k<3;k++)for(let side=0;side<2;side++){
      const i=(k+1)%3,j=(k+2)%3,t=[0,0,0];
      t[k]=ext[k]*side;
      const idx=[];
      for(let m=0;m<=ext[i];m++)for(let n=0;n<=ext[j];n++){
        t[i]=m;t[j]=n;
        const index=idx.length;
        idx.push(sample(t));
        if(m&&n) {
          const stride=ext[j]+1;
          const a=idx[index-stride-1],d=idx[index],c=idx[index-1],e=idx[index-stride];
          if(side)quad(b,a,c,d,e,rnd()>.5);else quad(b,a,e,d,c,rnd()>.5);
        }
      }
    }
  }
  function end() {
    const groups=[...batches.values()];
    for(const b of groups) {
      const geo=b.geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(b.position,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      geo.setAttribute('rim',new THREE.Float32BufferAttribute(b.rim,1));
      if(b.stock.length){
        geo.setAttribute('stock',new THREE.Float32BufferAttribute(b.stock,3));
        geo.setAttribute('axes',new THREE.Uint8BufferAttribute(b.axes,3,true));
      }
      geo.setIndex(b.index);
      geo.computeVertexNormals();
      delete b.position; delete b.color; delete b.uv; delete b.rim; delete b.index; delete b.stock; delete b.axes;
    }
    darken(groups);
    for(const {geo,kind} of groups){
      const mesh=new THREE.Mesh(geo,finish(kind,paint));
      mesh.name=kind;
      mesh.castShadow=kind!=='glass'&&kind!=='earth';
      mesh.receiveShadow=true;
      scene.add(mesh);
    }
    batches.clear();
  }
  return {rnd,rand,pick,batch,vertex,quad,addPrimitive,carve,end};
}
