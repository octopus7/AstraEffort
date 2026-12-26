import * as THREE from 'three';

// 기름 심지등 • closed earthenware lamp. Dimensions below are millimetres,
// with the origin at the centre of the ring foot. +Z is the broad face.
export const view=[-.40,.555,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=x=>new THREE.Color(x);
const {PI,cos,sin,abs,pow,sqrt,max,min,exp,floor}=Math;
const TAU=2*PI;
const saturate=x=>max(0,min(1,x));
const tint=(c,k)=>C(c).multiplyScalar(k);

// Restrained crackle and mineral variation in the high-fired turquoise glaze.
function glazeMap() {
  let seed=643;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const n=20;
  const jitter=Array.from({length:n*n},()=>[.1+.8*random(),.1+.8*random(),random()]);
  const size=256,rgba=new Uint8Array(size*size*4);
  for(let i=0;i<size;i++) for(let j=0;j<size;j++) {
    const u=i*TAU/size,v=j*TAU/size;
    const x=i*n/size+.13*sin(6*u+cos(v*2))+.06*cos(19*v+u*3);
    const y=j*n/size+.14*sin(7*v+cos(u*4))+.04*sin(12*u+3*v);
    const a=floor(x),b=floor(y);
    let first=4,second=4,iron=0;
    for(let dx=-1;dx<2;dx++) for(let dy=-1;dy<2;dy++) {
      const [rx,ry,impurity]=jitter[(a+dx+n)%n+n*((b+dy+n)%n)];
      const dist=(x-a-dx-rx)**2+(y-b-dy-ry)**2;
      if(dist<first) {second=first;first=dist;iron=impurity;}
      else if(dist<second) second=dist;
    }
    const seam=saturate(1-(sqrt(second)-sqrt(first))*11);
    const spot=iron>.906?97*saturate(1-first*88):0;
    const flow=5*sin(u*8+cos(v*4))+4*cos(5*v-2*u)+6*sin(4*u+v*2);
    const base=224+flow+10*(random()-.5)+8*iron-seam*25-spot;
    const offset=4*(i+size*j);
    rgba[offset]=min(255,base-flow*.66);
    rgba[offset+1]=min(255,base);rgba[offset+2]=min(255,base+flow*.57);
    rgba[offset+3]=255;
  }
  const map=new THREE.DataTexture(rgba,size,size);
  map.name='Copper glaze • fine kiln crackle';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.needsUpdate=true;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='기름 심지등';
  root.scale.setScalar(.001);
  const batches=[];
  function batch(name,roughness,metalness=0,map=null) {
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    const b={m,p:[],c:[],uv:[],idx:[],pairs:[]};
    batches.push(b);return b;
  }
  const pottery=batch('Thrown clay • red biscuit',.819);
  const glass=batch('Pooled turquoise glaze • yellow slip bands',.402,.046,glazeMap());
  const bronze=batch('Burner • smoke-darkened brass',.394,.55);
  const oil=batch('Amber oil • curved meniscus',.31,.42);
  const fibre=batch('Flax wick • scorched twist',.89);
  const fire=batch('Lamplight • yellow-orange flame',.93);
  fire.m.emissive.setRGB(.46,.039,.001);
  const veil=batch('Lamplight • bright heart',.91);
  veil.m.emissive.setRGB(1.02,.588,.061);

  function surface(b,cols,rows,fn,close=true) {
    for(let j=0;j<=rows;j++) {
      const start=b.p.length/3;
      if(close) b.pairs.push([start,start+cols]);
      for(let i=0;i<=cols;i++) {
        const u=i/cols,v=j/rows;
        const [p,c,s=u,t=v]=fn(u,v,i,j);
        b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(s,t);
        const k=start+i;
        if(i&&j) b.idx.push(k-cols-2,k-cols-1,k-1,k-cols-1,k,k-1);
      }
    }
  }
  const N=120;
  const wobble=a=>.46*sin(3*a+1.57)+.315*sin(7*a)+.125*cos(13*a);
  const edge=a=>.22*sin(4*a)+.228*cos(7*a);
  // A potter has pinched the nose up and out from the main reservoir.
  function body(a,r,y,spout,drip=0) {
    const c=cos(a),s=sin(a),f=exp((c-1)*17.5);
    const low=.73*sin(5*a+.9)+.54*sin(8*a)-2.9*pow(.5+.5*cos(11*a+.03),7);
    const variation=drip*low;
    const radius=r+wobble(a)*min(1,r/43)+variation*.82;
    const x=-radius*c-61*spout*f;
    const z=(radius+29*spout*f*f)*s;
    const h=y+variation+edge(a)*min(1,y/25)+spout*(11*f+3.2*f*f);
    return V(x,h,z);
  }
  const dry=[
    [.001,4,0,0x754125],[27,4.1,0,0x935234],[31,3.8,0,0x6c351e],
    [33.1,1,0,0x924924],[34,0,0,0xb76d3d],[41,0,0,0xbd7340],
    [42.4,1.3,0,0xa85a2c],[42.6,4.4,0,0xc2814d],[44,5.3,0,0xd99b5f],
    [45.5,5.9,0,0x85421f],[48,6.5,.01,0x713119],[51,7.8,.021,0x955230],
    [55,10,.047,0xb46335],[59.5,13.6,.092,0xc47b4b],
    [62.5,16.65,.145,0x965534,.57],[63.4,17.75,.161,0x794125,.79]
  ];
  const fired=[
    [63.4,17.75,.161,0x593a28,.79],[64.35,18.16,.172,0x234641,.73],
    [65.4,19.23,.193,0x135653,.6],[67.5,22,.246,0x166664,.21],
    [70.4,26.65,.317,0x1c7272],[71.6,30.45,.398,0x297f7b],
    [71.67,32.3,.438,0x39867c],[71.4,33.53,.48,0x216061],
    [71.8,34.3,.506,0x8e6536],[72,35.43,.541,0xd99e55],
    [72.02,36.9,.587,0xe8b56a],[71.76,37.65,.63,0x744525],
    [71.47,38.5,.658,0x174f51],[71.37,39.5,.694,0x367975],
    [70.9,42.25,.768,0x347d73],[69.6,45.2,.845,0x3b897e],
    [67.3,48.43,.908,0x4c9685],[64.45,51.4,.976,0x6f9e8a],
    [61,53,1,0x579485]
  ];
  function shell(b,profile) {
    surface(b,N,profile.length-1,(u,v,i,j)=>{
      const [r,h,n,col,drip]=profile[j],a=u*TAU;
      const p=body(a,r,h,n,drip);
      const c=C(col).multiplyScalar(1+.052*sin(6*a+.09*h)+.045*cos(14*a-.093*h));
      if(b===glass) {
        c.lerp(C(0x784125),.18*saturate(sin(13*a)+sin(h*.57+2*a)-1.012));
        c.lerp(C(0x362922),.62*saturate((-p.x-103)/14));
      }
      return [p,c,u*2,p.y*.0096];
    });
  }
  shell(pottery,dry);shell(glass,fired);

  // Two separate holes cut through a single continuous shoulder. The two
  // patches share a bridge, rather than overlaying a nozzle on a round jar.
  const elbow=10,segments=14;
  function shoulder(burner) {
    const points=[],from=burner?-elbow:elbow,to=burner?elbow:N-elbow;
    for(let i=from;i<=to;i++) points.push(body(i*TAU/N,61,53,1));
    const p=points[0],q=points[points.length-1];
    for(let j=1;j<segments;j++) {
      const t=j/segments,mid=q.clone().lerp(p,t);
      mid.y+=1.16*sin(PI*t);
      points.push(mid);
    }
    const centre=burner?-98:2.5;
    const prof=burner?
      [[0,0,0x579485],[.16,1,0x50927e],[.36,2.16,0x326c64],[.64,3.21,0x2a5b53],
       [.82,3.7,0x514936],[1,3.5,0x734121]]:
      [[0,0,0x579485],[.116,.56,0x438977],[.27,.74,0x297764],[.476,-.44,0x1f5b4e],
       [.588,-1.3,0x194f4a],[.718,-2.1,0x14474a],[.88,-2.08,0x123839],[1,-1.5,0x1a4040]];
    surface(glass,points.length,prof.length-1,(u,v,i,j)=>{
      const start=points[i%points.length];
      const [k,h,c]=prof[j];
      const dir=V(start.x-centre,0,start.z).normalize();
      const end=V(centre,burner?63:53,0).addScaledVector(dir,burner?10.4:27.5);
      const pos=start.clone().lerp(end,k);
      pos.y+=h;
      const col=C(c).lerp(C(0x402c23),saturate((-pos.x-92)/27)*.63);
      return [pos,col,pos.x/181,pos.z/181];
    });
    const lip=burner?
      [[10.4,66.5,0x784625],[9.2,67.25,0x9d6a39],[7.5,67.42,0x513021],[6.5,66,0x241c16],[6.42,51,0x140f0b]]:
      [[27.5,51.5,0x1a4040],[26.15,52.25,0x32655b],[24.94,54.29,0x548370],
       [23.7,55.38,0xa77837],[22,55.74,0xe2b261],[20.76,55.34,0xd49b5e],[19.9,54.56,0x945334],
       [19.2,53.28,0x702e19],[18.9,49.45,0x49291d],[18.35,43.5,0x231c18],[17.22,31,0x17130d]];
    surface(glass,points.length,lip.length-1,(u,v,i,j)=>{
      const start=points[i%points.length];
      const [r,h,col]=lip[j];
      const dir=V(start.x-centre,0,start.z).normalize();
      const pos=V(centre,h,0).addScaledVector(dir,r);
      return [pos,tint(col,1+.044*sin(u*TAU*6)),pos.x/181,pos.z/181];
    });
  }
  shoulder(false);shoulder(true);
  function rings(b,centre,profile,steps) {
    surface(b,steps,profile.length-1,(u,v,i,j)=>{
      const [r,y,c]=profile[j],a=u*TAU;
      return [V(centre-r*cos(a),y,r*sin(a)),tint(c,1+.054*sin(a*5+.9))];
    });
  }
  rings(oil,2.5,[[19.39,44.5,0x3a190a],[17.6,44.24,0x9c5b14],[16.72,43.7,0xcb8c29],
    [14.7,43.49,0x8c4104],[10,43.46,0x773204],[.001,43.44,0x612304]],64);
  rings(bronze,-98,[[6.21,58,0x34231a],[6.56,66.8,0x77512d],[9.55,67.05,0x63361a],
    [9.77,67.72,0xb58242],[9.01,68.75,0xe3ad5e],[7.452,69.18,0x855126],
    [6.745,69.94,0x77421b],[6.2,72.18,0x76441c],[6.69,72.6,0xe5ab5e],
    [6.714,73.65,0xa4682f],[5.97,74.01,0x674128],[4.67,74,0x473327],
    [4.3,72.4,0x2e2019],[4.14,65,0x160e0a]],40);

  // Turned ribbon handle, pressed onto the rear while the clay is soft.
  const cubic=(x0,y0,x1,y1,x2,y2,x3,y3,t)=>{
    const k=1-t;
    return V(x0*k**3+3*x1*t*k*k+3*x2*k*t*t+x3*t**3,
             y0*k**3+3*y1*t*k*k+3*y2*k*t*t+y3*t**3,.74*sin(t*PI));
  };
  const handle=t=>t<.5?cubic(60,27,109,23,128,67,102,85,t*2):
    cubic(102,85,78,101.6,75,66.5,47,48,2*t-1);
  surface(glass,24,38,(u,v)=>{
    const a=u*TAU,mid=handle(v);
    const tangent=handle(min(1,v+.001)).sub(handle(max(0,v-.001))).normalize();
    const cross=V(tangent.y,-tangent.x,0).normalize();
    const thick=8.19+1.32*cos(TAU*v)+.91*pow(abs(cos(PI*v)),8);
    const r=thick*(1+.07*sin(3*a)+.066*cos(5*a));
    mid.addScaledVector(cross,r*cos(a));
    mid.z+=(11.44+1.44*cos(TAU*v)+3.9*v**9)*sin(a);
    const c=C(0x266c67).lerp(C(0x78a98b),.49*max(0,cos(a)));
    c.lerp(C(0x1a4747),.58*pow(abs(cos(a)),37));
    c.multiplyScalar(.87+.166*sin(PI*v)+.077*sin(13*u+17*v));
    return [mid,c,u*.414,v*.994];
  });

  // Five strands of twisted linen, dipped and progressively blackened.
  const wick=t=>V(-98-5.12*t*t,68+15.3*t,.64*sin(PI*t));
  for(let k=0;k<5;k++) {
    surface(fibre,8,17,(u,v)=>{
      const theta=k*TAU/5+6.1*v;
      const p=wick(v);
      const r=(1-.186*v);
      p.x+=r*(2.25*cos(theta)+2.075*cos(TAU*u));
      p.y+=r*.68*v*cos(TAU*u);
      p.z+=r*(2.25*sin(theta)+2.075*sin(TAU*u));
      const c=C(0xe5c489).lerp(C(0x331c12),saturate((v-.456)*3.586));
      return [p,tint(c,.77+.175*cos(7*v+u*TAU))];
    });
  }
  surface(fibre,18,5,(u,v)=>{
    const p=wick(1);
    const r=(1-v)*3.45+.001;
    p.x+=r*cos(u*TAU);p.z+=r*sin(u*TAU);p.y+=v*2.24;
    return [p,C(0x422013).lerp(C(0xe35e20),v)];
  });

  // A single gentle draught pulls the tip of the flame off axis.
  const flame=[
    [80.2,-103,.41,0x4243c6],[82.14,-103.26,4.5,0x7066ed],
    [85,-103.5,8.17,0xf88828],[89.25,-104,10.96,0xfca711],
    [94.3,-103.64,12.14,0xffb500],[99.65,-102.88,11.87,0xffb411],
    [105.2,-102.38,10.76,0xffa100],[111.15,-102.73,9.17,0xff9000],
    [117.14,-103.23,7.235,0xff7900],[123.91,-102.52,5.166,0xff6006],
    [129.41,-100.18,3.59,0xff5100],[135.33,-96.8,2.13,0xff5000],
    [140.4,-92.64,.86,0xfb3c00],[143.32,-89.45,.002,0xf82c00]
  ];
  surface(fire,28,flame.length-1,(u,v,i,j)=>{
    const [y,x,r,col]=flame[j],a=TAU*u;
    const p=V(x-r*cos(a),y,r*sin(a)*.842);
    const c=C(col).lerp(C(0xffe533),.82*pow(abs(sin(a-.25)),3.35)*sin(v*PI));
    return [p,c];
  });
  // Light-yellow inner cone follows the outer flame on either broad face.
  for(const sign of [-1,1]) {
    surface(veil,14,7,(u,v,i,j)=>{
      const [y,x,r]=flame[j+1];
      const half=[.089,.583,.65,.6,.56,.37,.167,.004][j];
      const a=PI*.5-(u-.5)*half*2;
      const z=sign*r*sin(a)*.852;
      const c=C(0xffcc30).lerp(C(0xffffb7),sin(PI*u)*sin(PI*v));
      return [V(x-r*cos(a),y,z),c];
    },false);
  }
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    const attr=(name,values,size)=>g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
    attr('position',b.p,3);attr('color',b.c,3);attr('uv',b.uv,2);
    g.setIndex(b.idx);g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    if(b===glass) {
      // Match both shoulders at the bridge, keeping their two UV islands.
      const seam=new Map();
      for(let i=0;i<b.p.length;i+=3) {
        const key=b.p.slice(i,i+3).map(v=>Math.round(v*10000)).join(':');
        if(!seam.has(key)) seam.set(key,[]);
        seam.get(key).push(i/3);
      }
      for(const ids of seam.values()) {
        if(ids.length<2) continue;
        const n=V();
        for(const id of ids) n.add(V().fromBufferAttribute(normals,id));
        n.normalize();
        for(const id of ids) normals.setXYZ(id,n.x,n.y,n.z);
      }
    }
    for(const [i,j] of b.pairs) {
      const a=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,a.x,a.y,a.z);normals.setXYZ(j,a.x,a.y,a.z);
    }
    const obj=new THREE.Mesh(g,b.m);
    obj.name=b.m.name;root.add(obj);
  }
  return root;
}
