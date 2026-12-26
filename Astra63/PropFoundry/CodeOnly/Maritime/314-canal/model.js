import * as THREE from 'three';

// 석재 수로 모퉁이. Quarter turn on the 4 m grid. The tangent centerlines meet at
// the origin. Join the straight pieces at (-2,0,0) and (0,0,-2), rotating in 90° steps.
// Bed .16 m, courses .24 m each, coping .16 m, total width 2 m, water level .54 m.
export const view = [-.22,.875,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='석재 수로 모퉁이';
  const {sin,cos,sqrt,PI,abs,exp}=Math, end=PI/2;
  const V=(...x)=>new THREE.Vector3(...x), C=x=>new THREE.Color(x);
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  let seed=42666;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const arc=(a,r,h)=>V(r*sin(a)-2,h,r*cos(a)-2);
  const batches=[];
  function finish(name,roughness) {
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,roughness});
    const b={mat,pos:[],col:[],uv:[],idx:[]};
    batches.push(b);
    return b;
  }
  const stone=finish('Hand dressed limestone',.86);
  const grout=finish('Recessed sand mortar',.98);
  const pool=finish('Shallow teal water',.37);
  const glint=finish('Curved surface ripples',.36);
  const growth=finish('Joint moss and sprouting leaves',.82);
  // Low-frequency mineral streaks, mapped in local metres on each cut face.
  const size=128, data=new Uint8Array(size*size*4);
  const hash=(x,y,k)=>{
    const a=sin(173.71*(x%k)+42.41*(y%k)+k*31.7)*14920.41;
    return a-Math.floor(a);
  };
  const rock=(u,v,k)=>{
    const x=Math.floor(u*k), y=Math.floor(v*k);
    const smooth=t=>t*t*(3-2*t);
    const a=smooth(u*k-x),b=smooth(v*k-y);
    return mix(mix(hash(x,y,k),hash(x+1,y,k),a),mix(hash(x,y+1,k),hash(x+1,y+1,k),a),b);
  };
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const u=x/size,v=y/size, grain=rock(u,v,24);
    const g=rock(u,v,5)*.36+rock(u,v,10)*.18+grain*.095+rock(u,v,58)*.052;
    const shade=clamp(.647+g*.795+(grain<.19?-.046:0));
    const j=4*(x+size*y);
    data.set([shade*255,shade*254,(.08+.92*shade)*251,255],j);
  }
  const mineral=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  mineral.name='Limestone inclusions';
  mineral.generateMipmaps=true;
  mineral.minFilter=THREE.LinearMipmapLinearFilter;
  mineral.magFilter=THREE.LinearFilter;
  mineral.wrapS=mineral.wrapT=THREE.RepeatWrapping;
  mineral.needsUpdate=true;
  stone.mat.map=mineral;
  function grid(b,n,m,fn) {
    const k=b.pos.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m,[p,c,U=u,W=v]=fn(u,v,i,j);
      b.pos.push(p.x,p.y,p.z);
      b.col.push(c.r,c.g,c.b);
      b.uv.push(U,W);
      if(i*j) {
        const q=k+j*(n+1)+i;
        b.idx.push(q-n-2,q-n-1,q,q-n-2,q,q-1);
      }
    }
  }
  const lime=[0x928e82,0xaaa594,0x887f71,0x9b9589,0xa7a18e];
  const cap=[0xb6ae96,0xc9bea7,0xc3b99f,0xb4af9e];
  const foundation=[0x7b796d,0x716e65,0x858377,0x847e70];
  // The wedges are rounded in unrolled masonry coordinates, then bent onto
  // their radius. Small pieces missing from individual arrises break straight seams.
  function block(a0,a1,r0,r1,y0,y1,tone,b,kind) {
    const mid=(r0+r1)/2, angle=(a0+a1)/2, height=(y0+y1)/2;
    const half=[(a1-a0)*mid/2,(r1-r0)/2,(y1-y0)/2];
    const cuts=[Math.max(2,Math.round(half[0]*13)),Math.max(2,Math.round(half[1]*11)),kind===1?3:2];
    const coords=half.map((s,i)=>{
      const inner=s-b;
      const f=[-s,-s+.28*b];
      for(let k=0;k<=cuts[i];k++) f.push(inner*(2*k/cuts[i]-1));
      f.push(s-.28*b,s);
      if(kind!==2) {
        f.splice(1,1);
        f.splice(-2,1);
      }
      return f;
    });
    const salt=rnd()*100, base=C(tone).multiplyScalar(.82+.19*rnd());
    const chipX=half[0]*(rnd()*1.32-.66), chipDir=rnd()>.5?-1:1;
    const chipW=.036+.062*rnd(), chipD=b*(.53+.45*rnd());
    const pitch=(rnd()-.5)*.007;
    function point(x) {
      const inner=x.map((a,i)=>clamp(a,b-half[i],half[i]-b));
      const n=x.map((a,i)=>a-inner[i]);
      const l=sqrt(n[0]**2+n[1]**2+n[2]**2);
      const chip=exp(-(((x[0]-chipX)/chipW)**2+((x[1]-half[1]*chipDir)/.061)**2+((x[2]-half[2])/.056)**2));
      const irregular=.96+.08*sin(salt+x[0]*25+x[1]*28);
      const round=b*irregular-chip*chipD;
      const [s,d,h]=inner.map((c,i)=>c+(l>0?n[i]*round/l:0));
      const a=clamp(angle+s/mid,a0,a1);
      const sh=kind===0?0:pitch*s/half[0];
      const y=clamp(h+height+sh-chip*.009,0,.8);
      const r=clamp(mid+d-chip*chipDir*.009,r0,r1);
      const p=arc(a,r,y);
      const face=base.clone();
      const patina=.98+.045*sin(19*s+salt+5*h)+.038*sin(22*d+14*h+4*s+salt)+.03*cos(39*s-4*d+salt);
      const wear=clamp((y-y0)/(y1-y0));
      const upperEdge=(h>0&&l>0)?clamp((h-half[2]+b)/b)*clamp((abs(s)-half[0]+b*2)/b+(abs(d)-half[1]+b*2)/b):0;
      face.multiplyScalar((.7+.31*wear)*patina+.097*upperEdge);
      face.lerp(C(0x555245),chip*.65);
      const inside=r>1.24&&r<2.76;
      if(kind===1 && inside) {
        const wet=clamp((.587+.013*cos(s*23+salt)-y)*15);
        face.lerp(C(0x354f41),wet*.76);
      }
      if(kind===0) face.lerp(C(0x435240),.28*(1-wear));
      if(kind===1&&h>half[2]-.034) face.multiplyScalar(.85);
      return [p,face];
    }
    for(let i=0;i<3;i++) for(const dir of [-1,1]) {
      const j=(i+1)%3,k=(i+2)%3;
      grid(stone,coords[j].length-1,coords[k].length-1,(u,v,U,W)=>{
        const x=[0,0,0];
        x[i]=dir*half[i];
        x[j]=coords[j][U];
        x[k]=coords[k][W];
        return [...point(x),salt+x[j]*1.16+x[k]*.07,salt*.4+x[k]*1.61+x[j]*.21];
      });
    }
  }
  function bedding(r0,r1,y0,y1,tone) {
    const a0=.003,a1=end-.003;
    for(const r of [r0,r1]) {
      grid(grout,44,1,(u,v)=>[arc(mix(a0,a1,u),r,mix(y0,y1,v)),C(tone).multiplyScalar(.7+.3*v)]);
    }
    for(const y of [y0,y1]) grid(grout,44,1,(u,v)=>[arc(mix(a0,a1,u),mix(r0,r1,v),y),C(tone)]);
    for(const a of [a0,a1]) grid(grout,1,1,(u,v)=>[arc(a,mix(r0,r1,u),mix(y0,y1,v)),C(tone)]);
  }
  function row(r0,r1,y0,y1,tones,count,b,kind,offset=0) {
    const edges=[0];
    for(let i=1;i<count+offset;i++) {
      edges.push(end*(i-offset+(rnd()-.5)*.19)/count);
    }
    edges.push(end);
    const width=(r0+r1)/2;
    const inset=kind===2?.004:.006;
    for(let j=1;j<edges.length;j++) {
      block(edges[j-1]+(j===1?0:inset/width),edges[j]-(j===edges.length-1?0:inset/width),
        r0+.005*rnd(),r1-.005*rnd(),y0,y1,pick(tones),b*(.9+.14*rnd()),kind);
    }
    return edges;
  }
  bedding(1.053,2.947,.022,.15,0x485143);
  row(1.02,2.98,0,.16,foundation,7,.018,0);
  const seams=[];
  for(const [r,n] of [[1.2,4],[2.8,8]]) {
    bedding(r-.154,r+.154,.142,.672,0x47453c);
    bedding(r-.166,r+.166,.65,.776,0x5e5949);
    row(r-.18,r+.18,.16,.399,lime,n,.018,1,.48);
    const joints=row(r-.18,r+.18,.402,.638,lime,n,.018,1);
    const lips=row(r-.2,r+.2,.64,.8,cap,n,.021,2,.54);
    seams.push([r,joints,lips]);
  }
  // Opaque cut faces close the water volume just inside the two interfaces.
  const tint=(u,v)=>{
    const bank=Math.abs(v-.5)*2;
    const depth=clamp((bank-.55)*2.61);
    const c=C(0x309c9b).lerp(C(0x246865),depth);
    c.multiplyScalar(1+sin(u*PI)*(.08*cos(13*u+20*v)+.06*sin(31*v+4*u)));
    return c;
  };
  grid(pool,48,20,(u,v)=>[arc(u*end,1.35+v*1.3,.54),tint(u,v)]);
  for(const dir of [-1,1]) {
    grid(pool,18,3,(u,v)=>{
      const p=arc(dir>0?end:0,1.35+u*1.3,.151+.389*v);
      if(dir>0) p.z+=.0005; else p.x+=.0005;
      return [p,C(0x184c4e).lerp(tint(0,u),v)];
    });
  }
  // Tapered streaks follow the bend and never cross the module boundary.
  function ripple(a,r,length,w,curve,color) {
    grid(glint,9,2,(u,v)=>{
      const t=sin(u*PI),q=a+(u-.5)*length/r;
      const R=r+(v-.5)*w*(.025+.975*t)+curve*t+.007*sin(u*PI*2);
      return [arc(q,R,.5414),C(color).multiplyScalar(.75+.22*t+.092*v)];
    });
  }
  for(const [a,r,l,w,q] of [
    [.16,2.18,.43,.023,.018],[.26,2.25,.17,.022,.016],[.49,1.68,.63,.045,-.041],
    [.38,1.6,.24,.023,-.009],[.63,1.96,.29,.021,.012],[.82,2.36,.68,.036,.034],
    [.9,2.28,.16,.021,.011],[1.1,1.95,.45,.038,-.027],[1.25,1.89,.19,.019,.006],
    [1.32,1.55,.29,.017,.012],[1.41,2.19,.2,.02,.017]
  ]) ripple(a,r,l,w,q,0x99e0ce);
  for(const r of [1.437,2.562]) for(let i=0;i<6;i++) {
    ripple((i+.47)*end/6,r,(.58+rnd()*.28)*end*r/6,.021+.02*rnd(),.011,0x5bb5a4);
  }
  // Little mats of moss rooted in a few cool joints. Each leaf has a central fold.
  function patch(a,r,y,w,h,out) {
    const tone=C(pick([0x66793c,0x748540,0x7d913d]));
    const seed=rnd()*12;
    grid(growth,12,4,(u,v)=>{
      const puff=sin(u*PI);
      const dx=(u-.5)*w;
      const dy=h*(v-.64)*puff*(.93+.29*sin(13*u+seed)+.24*cos(18*u))+.012*sin(11*u+seed);
      const d=.004+.022*puff*sin(v*PI);
      const c=tone.clone().multiplyScalar(.44+.8*v+.14*cos(u*24));
      return [arc(a+dx/r,r+d*out,y+dy),c];
    });
  }
  function sprout(a,r,y,size,dir) {
    const home=arc(a,r,y);
    for(let i=0;i<6;i++) {
      const yaw=a+(rnd()-.5)*2.68,len=size*(.56+.59*rnd());
      const dx=V(cos(yaw),0,-sin(yaw));
      const fwd=V(dir*sin(yaw),0,dir*cos(yaw));
      const rise=.53+.46*rnd();
      const flat=pick([0x859d49,0x94a43b,0x6a8d38]);
      grid(growth,2,4,(u,v)=>{
        const p=home.clone().addScaledVector(fwd,len*v*(.27+.52*v));
        p.addScaledVector(dx,(u-.5)*len*.4*(.01+sin(v*PI)));
        p.y+=rise*len*(v-.42*v*v)+len*.044*sin(u*PI)*sin(v*PI);
        return [p,C(0x374f28).lerp(C(flat),v*.89+.11*sin(u*PI))];
      });
    }
  }
  for(const [r,joints,lips] of seams) {
    const sign=r<2?-1:1,ex=r+.18*sign;
    for(let i=1;i<joints.length-1;i++) if(i===2||i===5||i===6) {
      const a=joints[i];
      patch(a,ex,.403,.32+.26*rnd(),.096+.113*rnd(),sign);
      patch(a+.078/r,ex+.009*sign,.391,.21,.137,sign);
      if(i===5) patch(a-.078/r,ex+.013*sign,.42,.16,.08,sign);
    }
    for(let i=1;i<lips.length-1;i++) if(i%4===3) {
      patch(lips[i],ex,.623,.36,.117,sign);
      patch(lips[i]-.054/r,ex+sign*.009,.606,.17,.084,sign);
      sprout(lips[i],r+.144*sign,.773,.16,sign);
    }
  }
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    root.add(mesh);
  }
  return root;
}
