import * as THREE from 'three';

// Fallen rock and fragments of tunnel lining. Metres, Y up.
export const view=[.54,.47,1];
export function createProp(){

  const group = new THREE.Group();
  let seed = 350;
  const rand = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  const tint = (hex, s=1) => new THREE.Color(hex).multiplyScalar(s);
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI;
  const bins = [];
  function finish(name, roughness, metalness=0) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const bin = {mat,p:[],c:[]};
    bins.push(bin);
    return bin;
  }
  function bake() {
    for(const {mat,p,c} of bins){
      if(!p.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo,mat);
      mesh.name = mat.name;
      group.add(mesh);
    }
    return group;
  }

  const basalt = finish('Cleaved blue shale',.9);
  const strata = finish('Ferruginous partings and quartz',.84);
  const shale = finish('Weathered limestone',.94);
  const clay = finish('Broken facing bricks',.89);
  const avg = pts => pts.reduce((p,x)=>p.add(x),vec(0,0,0)).multiplyScalar(1/pts.length);
  function sortRing(points,out){
    const center=avg(points);
    const X=points[0].clone().sub(center).normalize(),Y=out.clone().cross(X);
    const angle=p=>{const d=p.clone().sub(center);return Math.atan2(Y.dot(d),X.dot(d));};
    return points.sort((p,q)=>angle(p)-angle(q));
  }
  // Intersections are shared at the cut loop so both fracture faces meet exactly.
  function clip(poly,dist,loop=null) {
    const out=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],dp=dist(p),dq=dist(q);
      if(dp<=0)out.push(p);
      if((dp<=0)!==(dq<=0)){
        let w=p.clone().lerp(q,dp/(dp-dq));
        if(loop){
          const old=loop.find(t=>t.distanceToSquared(w)<1e-12);
          if(old)w=old; else loop.push(w);
        }
        out.push(w);
      }
    }
    return out;
  }
  function fracture(quality,brick){
    const corners=[];
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])
      corners.push(vec(x,y,z));
    let facets=[];
    for(const n of [vec(1,0,0),vec(0,1,0),vec(0,0,1)])for(const s of [-1,1]){
      const out=n.clone().multiplyScalar(s);
      facets.push(sortRing(corners.filter(p=>p.dot(out)>.9),out));
    }
    function chop(x,y,z,h) {
      const n=vec(x,y,z).normalize(),ring=[];
      facets=facets.map(f=>clip(f,p=>n.dot(p)-h,ring)).filter(f=>f.length>=3);
      if(ring.length>=3)facets.push(sortRing(ring,n));
    }
    if(brick){
      chop(-1,.52,-.74,.61+rand()*.5);
      chop(.15,1,1,1.26);
      chop(-1,-.3,1,1.15);
      return facets;
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      chop(a*(.7+.6*rand()),(rand()-.5)*.4,b,.93+rand()*.25);
      chop(a*.4,b*(.7+.7*rand()),a*b*(.5+rand()*.48),1.01+rand()*.24);
    }
    if(quality) {
      const k=rand()-.5;
      chop(k*.71,1,.2+rand()*.38,.68+rand()*.28);
      chop(-1,rand()-.5,rand()*.6,.7+rand()*.22);
      chop(1,.46,-.26,.89+rand()*.22);
      chop(k*.66,-.08,1,.78+rand()*.21);
      chop(k*.5,.61,-1,.88+rand()*.29);
    }
    return facets;
  }
  // Dress the edges of large blocks. Each bevel connects the two flanking faces.
  function wear(facets){
    const edges=new Map(),corners=new Map(),result=[];
    const points=[...new Set(facets.flat())];
    for(const face of facets){
      const c=avg(face);
      const ring=face.map(p=>{
        const w=p.clone().lerp(c,Math.min(.24,.055/Math.max(.001,c.distanceTo(p))));
        if(!corners.has(p))corners.set(p,[]);
        corners.get(p).push(w);
        return w;
      });
      result.push([ring,false]);
      for(let i=0;i<face.length;i++){
        const j=(i+1)%face.length,a=points.indexOf(face[i]),b=points.indexOf(face[j]);
        const key=Math.min(a,b)*1000+Math.max(a,b);
        if(edges.has(key)) result.push([[ring[j],ring[i],...edges.get(key)],true]);
        else edges.set(key,[ring[j],ring[i]]);
      }
    }
    for(const [p,ring] of corners)if(ring.length>2)result.push([sortRing(ring,p),true]);
    return result;
  }
  const slate=[0x637482,0x737981,0x576774,0x717d85,0x596573,0x837d78];
  const chalk=[0x99806b,0xa28468,0x8c7b68,0xab9073,0x886f56];
  const masses=[];
  function block(x,y,z,w,h,d,rx,ry,rz,type=0,detail=0) {
    const rotation=new THREE.Euler(rx,ry,rz,'YXZ');
    const sz=vec(w/2,h/2,d/2);
    const material=[basalt,shale,clay][type],palette=[slate,chalk,[0xb75738,0x9b5038,0xb56d4c,0xbb6046]][type];
    const color=tint(palette[Math.floor(rand()*palette.length)],.86+.25*rand());
    const raw=fracture(detail,type===2);
    const faces=detail?wear(raw):raw.map(f=>[f,false]);
    const local=p=>p.clone().multiply(sz).applyEuler(rotation);
    const bottom=Math.min(...raw.flat().map(p=>local(p).y));
    const offset=vec(x,y-bottom,z);
    if(detail===2)masses.push({offset,sz,inv:new THREE.Quaternion().setFromEuler(rotation).invert()});
    const pitch=rand()*.26-.13, slope=rand()*.44-.22,phase=rand()*4;
    const layer=p=>p.y+pitch*p.x+slope*p.z+.032*Math.cos(phase+p.x*4.1+p.z*2);
    const band=rand()*.55-.32;
    const rich=type===1?tint(0xd2b685):tint(rand()<.5?0x937151:0xa6967a);
    for(const [f,rim] of faces){
      const express=.93+rand()*.145;
      const clr=color.clone().multiplyScalar((rim?1.18:1)*express);
      const draw=(poly,m,c)=>{
        if(poly.length<3)return;
        const pts=poly.map(p=>local(p).add(offset));
        for(let j=2;j<pts.length;j++){
          const pa=pts[0],pb=pts[j-1],pc=pts[j];
          if(pb.clone().sub(pa).cross(pc.clone().sub(pa)).lengthSq()<=1e-17)continue;
          for(const p of [pa,pb,pc]){
            const damp=.58+.42*Math.min(1,p.y*3+.04);
            m.p.push(p.x,p.y,p.z);
            m.c.push(c.r*damp,c.g*damp,c.b*damp);
          }
        }
      };
      if(detail===2&&type!==2){
        const width=type===1?.13:.063;
        const upper=clip(f,p=>band-layer(p));
        const lower=clip(f,p=>layer(p)-band);
        draw(clip(upper,p=>band+width-layer(p)),material,clr);
        draw(clip(upper,p=>layer(p)-band-width),strata,rich.clone().multiplyScalar(express));
        draw(clip(lower,p=>band-.093-layer(p)),material,clr.clone().multiplyScalar(.66));
        draw(clip(lower,p=>layer(p)-band+.093),material,clr.clone().multiplyScalar(.89));
      } else draw(f,material,clr);
    }
  }

  // A main slab and a fan of broken bedding planes underneath it.
  block(-.26,0,-.20,1.62,.86,1.32,.05,-.08,-.04,0,2);
  block(.66,0,-.19,1.13,.74,1.08,-.05,-.38,-.18,1,2);
  block(-1.03,0,-.32,.92,.87,1.05,-.17,.31,.45,1,2);
  block(-.42,.46,-.14,1.53,1.21,1.16,.16,-.11,.34,0,2);
  block(.48,.45,-.22,.98,.63,.91,-.23,.43,-.42,0,2);
  block(-.47,1.61,-.23,.98,.36,.94,.1,-.14,.36,1,2);
  block(-.94,.08,.22,.84,.54,.88,-.17,.14,.74,0,2);
  block(-.31,0,.56,.98,.87,.68,.42,-.17,.21,1,2);
  block(.49,0,.51,1.08,.50,.90,.07,.33,-.27,0,2);
  block(1.11,0,.12,.94,.52,.81,.01,.08,-.14,0,2);
  block(.46,.36,.46,.81,.37,.6,.41,-.14,-.23,1,2);
  block(-1.42,0,-.03,.64,.35,.85,-.15,-.49,.18,0,2);
  block(-.79,0,-.78,.89,.56,.57,-.06,.32,.26,0,1);
  block(.05,0,-.81,.87,.79,.53,-.49,.61,.29,1,2);
  block(.72,0,-.73,.84,.42,.55,-.15,-.29,-.33,0,1);
  block(1.39,0,-.31,.52,.31,.69,.19,-.52,-.17,1,1);
  block(-.89,.11,.53,.57,.74,.36,.23,.34,-.42,0,2);
  block(.14,.17,.89,.59,.26,.41,.11,.16,-.57,0,2);
  block(1.13,.26,.18,.94,.23,.57,.02,-.19,-.31,1,2);
  // Loose sections of the failed brick lining, left among the fallen stone.
  block(-1.34,.076,.51,.42,.19,.25,.1,.49,.84,2,1);
  block(-1.10,.18,.69,.46,.2,.255,.11,.52,.75,2,1);
  block(-1.17,0,.8,.42,.16,.23,.12,-.36,-.02,2,1);
  block(-.93,0,.94,.28,.13,.24,.08,.29,-.14,2,1);
  block(1.42,0,.52,.41,.19,.22,.37,.21,-.27,2,1);
  block(.93,.03,.8,.48,.19,.26,-.04,.42,.08,2,1);
  block(.88,0,-.92,.34,.17,.26,.12,.39,-.17,2,1);
  block(-.78,.52,-.69,.4,.19,.23,-.54,.42,-.31,2,1);
  // Coarser blocks, spalls, then a broken apron of angular chips.
  for(let j=0;j<122;j++){
    const a=(j*.61803398875+rand()*.04)*2*PI;
    const size=j<24?.25+rand()*.22:j<54?.13+rand()*.15:.046+rand()*.116;
    const distance=j<24?.75+rand()*.21:j<54?.88+rand()*.2:.91+rand()*.34;
    const x=1.75*Math.cos(a)*distance;
    const z=1.11*Math.sin(a)*distance;
    block(x,0,z,size,(.23+rand()*.49)*size,(.43+.51*rand())*size,
      rand()*.65-.325,rand()*PI,rand()*.74-.37,rand()<.09?2:rand()<.68?0:1,j<17?1:0);
  }
  for(let i=0;i<26;i++){
    let a=i*2.4,q=.28+.22*rand();
    block(1.52*Math.cos(a),0,.83*Math.sin(a),q,q*(.65+rand()*.4),q*.77,rand()*.6,rand()*PI,.35-rand()*.7,i%4===0?1:0,1);
  }
  // Crevice shading around contacts between the large slabs.
  for(const {p,c} of bins)for(let i=0;i<p.length;i+=3){
    let factor=1;
    for(const {offset,sz,inv} of masses){
      const v=vec(p[i],p[i+1],p[i+2]).sub(offset).applyQuaternion(inv).divide(sz);
      const t=Math.max(0,1.26-v.length());
      factor*=1-Math.min(.52,t*.85);
    }
    const q=Math.max(.31,factor);
    c[i]*=q;c[i+1]*=q;c[i+2]*=q;
  }
  // Keep the pivot centred on the actual footprint after irregular cuts.
  let l=Infinity,r=-Infinity,b=Infinity,f=-Infinity;
  for(const {p} of bins)for(let i=0;i<p.length;i+=3){
    l=Math.min(l,p[i]);r=Math.max(r,p[i]);b=Math.min(b,p[i+2]);f=Math.max(f,p[i+2]);
  }
  for(const {p} of bins)for(let i=0;i<p.length;i+=3){
    p[i]-=(l+r)*.5;p[i+2]-=(b+f)*.5;
  }
  return bake();
}
