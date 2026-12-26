import * as THREE from 'three';

// 성벽 버팀벽 — an applied buttress on the 0.5 m castle coursing grid.
// Footprint 1.68 x 1.80 m. Rear bearing plane z=-.9 m, crest y=4 m.
// At the outside (+Z) face of a 1 m deep wall place the pivot at z=1.4 m.
export const view = [.90,.49,1];

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=n=>new THREE.Color(n);
const mix=(a,b,t)=>a+(b-a)*t;

function limestone() {
  // One tile of soft sediment bands and broken patches, sampled at block scale.
  const n=256, data=new Uint8Array(n*n*4);
  let s=19589;
  function rand(){s=(s*16807)%2147483647; return s/2147483647;}
  function field(w,h){
    const src=Array.from({length:w*h},rand);
    return (u,v)=>{
      const x=u*w,y=v*h,a=Math.floor(x),b=Math.floor(y);
      const sx=x-a,sy=y-b;
      const at=(i,j)=>src[((i+w)%w)+w*((j+h)%h)];
      return mix(mix(at(a,b),at(a+1,b),sx),mix(at(a,b+1),at(a+1,b+1),sx),sy);
    };
  }
  const coarse=field(6,6), grains=field(21,27), band=field(6,48), fissure=field(92,87);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const u=x/n,v=y/n,a=coarse(u,v),b=grains(u,v),c=fissure(u,v);
    const layer=band(u,v+.045*a+.007*b);
    const m=.40*a+.25*b+.20*layer+.15*c;
    const k=Math.max(0,Math.min(255,215+46*m+7*(m>.52)+3*(m>.64)-7*(m<.35)-10*(c<.11)+4*rand()));
    const i=4*(y*n+x);
    data[i]=k; data[i+1]=k; data[i+2]=Math.min(255,k+2-4*a); data[i+3]=255;
  }
  const tex=new THREE.DataTexture(data,n,n);
  tex.name='Limestone | wind erosion and shell inclusions';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipMapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='성벽 버팀벽';
  let seed=73697;
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function batch(name,map=null,roughness=.91){
    const positions=[],colors=[],uv=[],normals=[],indices=[];
    return {
      push(q,n,c,u,v){
        positions.push(q.x,q.y,q.z); colors.push(c.r,c.g,c.b); uv.push(u,v); normals.push(n.x,n.y,n.z);
        return positions.length/3-1;
      },
      triangle(a,b,c){indices.push(a,b,c);},
      add(){
        const geo=new THREE.BufferGeometry();
        for(const [key,array,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
          geo.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
        geo.setIndex(indices);
        const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,map});
        mat.name=name;
        const m=new THREE.Mesh(geo,mat); m.name=name; root.add(m);
      }
    };
  }
  const rock=batch('Hand dressed warm gray limestone',limestone());
  const grout=batch('Recessed lime and river sand mortar');
  const scars=batch('Old fractures, rust and flaked edges');

  function avg(poly) {
    const out=V(0,0,0);
    for(const p of poly)out.add(p);
    return out.multiplyScalar(1/poly.length);
  }
  // Clip a convex masonry block to create a real bevel plane or a broken arris.
  function cut(polys,test) {
    const loop=[], result=[];
    for(const poly of polys){
      const next=[];
      for(let i=0;i<poly.length;i++){
        const p=poly[i], q=poly[(i+1)%poly.length], a=test(p), b=test(q);
        if(a>=-1e-7) next.push(p);
        if((a < -1e-7 && b>1e-7)||(b < -1e-7 && a>1e-7)){
          const h=p.clone().lerp(q,a/(a-b));
          next.push(h); loop.push(h);
        } else if(Math.abs(a)<1e-7) loop.push(p);
      }
      if(next.length>=3)result.push(next);
    }
    const rim=loop.filter((p,i)=>!loop.slice(0,i).some(q=>q.distanceToSquared(p)<1e-10));
    if(rim.length>=3){
      const o=avg(rim), d=test(V(0,0,0));
      const n=V(test(V(1,0,0))-d,test(V(0,1,0))-d,test(V(0,0,1))-d).normalize();
      const axis=rim[0].clone().sub(o).normalize(), perp=n.clone().cross(axis);
      const phi=p=>{const v=p.clone().sub(o);return Math.atan2(v.dot(perp),v.dot(axis));};
      rim.sort((a,b)=>phi(a)-phi(b));
      result.push(rim);
    }
    return result;
  }

  function ashlar(left,right,y,top,back,front,color,bev=.033,taper=0,setback=0,core=false){
    const dy=top-y;
    const a=V(left,y,back),b=V(right,y,back),c=V(right,y,front),d=V(left,y,front);
    const e=V(left+taper,top,back),f=V(right-taper,top,back),g=V(right-taper,top,front-setback),h=V(left+taper,top,front-setback);
    let polys=[[a,b,c,d],[e,h,g,f],[a,d,h,e],[b,f,g,c],[a,e,f,b],[d,c,g,h]];
    const center=avg([a,b,c,d,e,f,g,h]);
    const dist=[
      p=>p.x-left-taper*(p.y-y)/dy,p=>right-p.x-taper*(p.y-y)/dy,
      p=>p.y-y,p=>top-p.y,p=>p.z-back,p=>front-p.z-setback*(p.y-y)/dy
    ];
    if(!core) {
      for(let i=0;i<4;i++)for(let j=(i<2?2:4);j<6;j++){
        const amount=bev*(.79+.38*rand())*(i<2&&j===5?1.85:1);
        const w=.86+rand()*.35;
        polys=cut(polys,p=>dist[i](p)+dist[j](p)*w-amount);
      }
      for(let i=0;i<2;i++)for(let j=2;j<4;j++)for(let k=4;k<6;k++){
        const wear=rand(), m=bev*(wear>.62?2.6+rand()*1.7:1.84);
        const nx=.67+.65*rand(),ny=.67+.85*rand(),nz=.75+.76*rand();
        polys=cut(polys,p=>nx*dist[i](p)+ny*dist[j](p)+nz*dist[k](p)-m);
      }
    }
    const faces=[];
    for(const poly of polys) {
      const o=avg(poly), normal=V(0,0,0);
      for(let j=0;j<poly.length;j++)normal.add(poly[j].clone().sub(o).cross(poly[(j+1)%poly.length].clone().sub(o)));
      if(normal.lengthSq()<1e-15)continue;
      normal.normalize();
      if(normal.dot(o.clone().sub(center))<0){normal.negate();poly.reverse();}
      faces.push({poly,o,normal});
    }

    const item=core?grout:rock, u0=rand(),v0=rand();
    for(let i=0;i<faces.length;i++){
      const {poly,o,normal:n}=faces[i];
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
      const plane=ay>ax&&ay>az?1:ax>az?0:2;
      const bevel=i>=6;
      const value=core?1:bevel?(1.025+rand()*.125+.05*n.y):1;
      const paint=C(color).multiplyScalar(value);
      function put(p,middle=false){
        const normal=n.clone();
        if(!core&&!middle) for(let j=0;j<faces.length;j++){
          if(i===j)continue;
          const face=faces[j];
          if(n.dot(face.normal)>.49&&face.poly.some(v=>p.distanceToSquared(v)<1e-10))
            normal.addScaledVector(face.normal,bevel?.29:.075);
        }
        normal.normalize();
        const rel=(p.y-y)/dy,ground=Math.max(0,1-p.y/.68);
        const tint=paint.clone().multiplyScalar((.767+.204*rel+(middle?.066:0))*(1-.27*ground));
        if(ground>0)tint.lerp(C(0x585535),ground*(.14+.35*rand()));
        const u=plane===0?p.z:p.x, v=plane===1?p.z:p.y;
        return item.push(p,normal,tint,u*.85+u0,v*.85+v0);
      }
      const mid=put(o,true),rim=poly.map(p=>put(p));
      for(let j=0;j<rim.length;j++)item.triangle(mid,rim[j],rim[(j+1)%rim.length]);
    }
  }
  const joint=0x554f42;
  // Each bed has a narrow bearing joint. Only the split courses need an inner core.
  let lastWidth=0,lastDepth=0;
  function bed(w,d,y,top,w2=w,d2=d,split=false) {
    if (split) ashlar(-w/2+.066,w/2-.066,y+.016,top-.016,.052,d-.061,joint,0,0,0,true);
    if(y>0){
      const r=Math.min(lastWidth,w)*.5-.057, depth=Math.min(lastDepth,d)-.057;
      ashlar(-r,r,y-.026,y+.026,.043,depth,joint,0,0,0,true);
    }
    lastWidth=w2; lastDepth=d2;
  }
  function piece(w,d,y,top,color,b=.031,w2=w,d2=d){
    bed(w,d,y,top,w2,d2);
    ashlar(-w/2,w/2,y+(y?.008:0),top-(top===4?0:.008),0,d,color,b,(w-w2)/2,d-d2);
  }
  function course(w,d,y,top,splitZ,splitX,colors,splitFront) {
    bed(w,d,y,top,w,d,true);
    const t=y+(y?.009:0);
    const single=(z0,z1)=>ashlar(-w/2,w/2,t,top-.009,z0,z1,colors[0]);
    const pair=(z0,z1)=>{
      ashlar(-w/2,splitX-.008,t,top-.009,z0,z1,colors[1]);
      ashlar(splitX+.008,w/2,t,top-.009,z0,z1,colors[2]);
    };
    if(splitFront){single(0,splitZ-.008);pair(splitZ+.008,d);}
    else{pair(0,splitZ-.008);single(splitZ+.008,d);}
  }
  // Alternating headers and stretchers tie the outer skin into the wall.
  course(1.68,1.80,0,.382,.83,.072,[0x928e82,0xaaa594,0x9f998a],true);
  piece(1.68,1.80,.382,.5,0xb8ae98,.022,1.44,1.595);
  course(1.365,1.54,.5,1,.77,-.1,[0xaaa594,0x928e82,0xaea492],false);
  course(1.365,1.54,1,1.5,.70,-.089,[0xaaa594,0x938f82,0xa39c89],true);
  piece(1.462,1.615,1.5,1.644,0x978f7e,.024);
  piece(1.447,1.6,1.644,2,0xb7af9d,.032,1.18,1.178);
  course(1.117,1.102,2,2.5,.535,.077,[0x9e9a8d,0xa59b87,0x928e82],false);
  course(1.117,1.102,2.5,3,.527,.028,[0xaaa594,0xaaa38e,0x998f81],true);
  piece(1.204,1.196,3,3.136,0x928d7d,.023);
  piece(1.19,1.185,3.136,3.5,0xb4ac99,.029,.955,.777);
  piece(.893,.706,3.5,3.837,0x9e9988);
  piece(.948,.765,3.837,3.897,0x988e79,.012);
  piece(1.074,.877,3.897,4,0xbbb4a3,.021);

  // Narrow shadowed fractures, with a thin pale exposed lip on just one side.
  function crack(start,axis,normal,points) {
    const up=V(0,1,0);
    let last;
    for(const [u,v,r] of points){
      const p=start.clone().addScaledVector(axis,u).addScaledVector(up,v).addScaledVector(normal,.0009);
      const a=scars.push(p.clone().addScaledVector(axis,-r),normal,C(0x686053),0,0);
      scars.push(p.clone().addScaledVector(axis,r*.67),normal,C(0x766e61),0,0);
      scars.push(p.clone().addScaledVector(axis,r*1.34),normal,C(0xcac0ac),0,0);
      if(last!==undefined){
        for(let i=0;i<2;i++){
          scars.triangle(last+i,a+i,a+i+1);
          scars.triangle(last+i,a+i+1,last+i+1);
        }
      }
      last=a;
    }
  }
  const X=V(1,0,0),Z=V(0,0,1);
  crack(V(-.293,.953,1.54),X,Z,[[0,0,.018],[.026,-.052,.009],[.092,-.091,.008],[.072,-.13,.005],[.118,-.199,.0002]]);
  crack(V(-.2,.862,1.54),X,Z,[[0,0,.005],[.049,-.009,.003],[.087,-.041,.0002]]);
  crack(V(.5585,2.949,.28),V(0,0,-1),X,[[0,0,.012],[-.024,-.069,.007],[-.079,-.112,.005],[-.073,-.173,.003],[-.106,-.206,.0002]]);
  crack(V(.379,2.452,1.102),X,Z,[[0,0,.011],[-.022,-.034,.008],[-.054,-.052,.003],[-.078,-.101,.0002]]);
  crack(V(-.6825,1.45,1.209),Z,V(-1,0,0),[[0,0,.016],[-.044,-.045,.009],[-.028,-.085,.006],[-.067,-.163,.001]]);
  // Dry yellow-green lichen favours protected corners, leaving the coping clear.
  function patch(o,U,W,size,palette) {
    const n=U.clone().cross(W).normalize();
    for(const [x,y,r] of [[0,0,1],[.75,.16,.72],[1.41,-.14,.43],[-.91,.29,.44],[-.74,-.6,.40],[1.42,.61,.23],[2.12,.07,.21],[-1.49,-.1,.23]]){
      const center=o.clone().addScaledVector(U,x*size).addScaledVector(W,y*size*.75).addScaledVector(n,.0007+r*.0011);
      const mid=scars.push(center,n,C(palette[0]),0,0);
      for(let k=0;k<11;k++){
        const t=k*2*Math.PI/11;
        const q=center.clone().addScaledVector(U,r*size*Math.cos(t)*(.67+rand()*.45)).addScaledVector(W,.64*r*size*Math.sin(t)*(.75+rand()*.49));
        scars.push(q,n,C(palette[1]).lerp(C(palette[2]),rand()),0,0);
        scars.triangle(mid,mid+1+k,mid+1+(k+1)%11);
      }
    }
  }
  const Y=V(0,1,0), moss=[0x77733d,0x8c8c53,0xa5a162], lichen=[0x928154,0xa59868,0xb7a977];
  patch(V(-.572,.118,1.80),X,Y,.069,moss);
  patch(V(-.335,.084,1.80),X,Y,.027,lichen);
  patch(V(.351,.305,1.80),X,Y,.035,lichen);
  patch(V(.84,.134,1.214),Z.clone().negate(),Y,.086,moss);
  patch(V(.84,.093,.628),Z.clone().negate(),Y,.035,moss);
  patch(V(-.84,.139,.933),Z,Y,.068,moss);
  patch(V(-.491,.605,1.54),X,Y,.046,lichen);
  patch(V(.6825,1.417,1.009),Z.clone().negate(),Y,.033,lichen);
  rock.add(); grout.add(); scars.add();
  for(const mesh of root.children)mesh.geometry.translate(0,0,-.9);
  return root;
}
