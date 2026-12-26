import * as THREE from 'three';

export const view = [.43,.639,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Split sulphide ore and spalls';
  let state=438;
  function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const range=(a,b)=>a+(b-a)*rand();
  const V=(...a)=>new THREE.Vector3(...a), C=hex=>new THREE.Color(hex), pi=Math.PI;
  const stone=[], stain=[], mineral=[], highlights=[];
  const slate=[0x4e5768,0x56596a,0x5b6871,0x444d5a,0x5d5963,0x465461,0x48525f,0x63717b];
  const copper=[0x3e8278,0x4d8a7e,0x5a9285,0x447772], ochre=[0xb66a32,0xb27843,0x95614a];
  const choose=palette=>palette[Math.floor(rand()*palette.length)];
  const normal=poly=>poly[1].clone().sub(poly[0]).cross(poly[2].clone().sub(poly[0])).normalize();
  const center=poly=>poly.reduce((v,p)=>v.add(p),V()).multiplyScalar(1/poly.length);
  function emit(bin,a,b,c,color){
    if(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()<1e-20)return;
    for(const p of [a,b,c]){
      const k=.69+.31*Math.min(1,p.y*6.25);
      bin.push(p.x,p.y,p.z,color.r*k,color.g*k,color.b*k);
    }
  }
  function fan(bin,poly,color){
    for(let i=1;i<poly.length-1;i++)emit(bin,poly[0],poly[i],poly[i+1],color);
  }
  function blank(){
    const p=[];
    for(let i=0;i<8;i++)p.push(V(i&1?1:-1,i&2?1:-1,i&4?1:-1));
    return [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]].map(idx=>({poly:idx.map(i=>p[i])}));
  }

  // Sutherland-Hodgman clipping of one solid. Keep the plane intersections as
  // a single ordered cleavage face so two halves can share the same fracture.
  function cut(faces,n,d,tag){
    const result=[],hits=[];
    for(const face of faces){
      const input=face.poly,poly=[];
      for(let i=0;i<input.length;i++){
        const a=input[i],b=input[(i+1)%input.length],u=n.dot(a)-d,v=n.dot(b)-d;
        if(u<=0)poly.push(a);
        if((u>0)!==(v>0)){
          const h=a.clone().lerp(b,u/(u-v));
          poly.push(h);
          if(!hits.some(p=>p.distanceToSquared(h)<1e-15))hits.push(h);
        }
      }
      if(poly.length>=3)result.push({poly,tag:face.tag});
    }
    if(hits.length>2){
      const mid=center(hits),x=hits[0].clone().sub(mid).normalize(),y=n.clone().cross(x).normalize();
      const angle=p=>Math.atan2(y.dot(p)-y.dot(mid),x.dot(p)-x.dot(mid));
      hits.sort((a,b)=>angle(a)-angle(b));
      result.push({poly:hits,tag});
    }
    return result;
  }
  function fracture(small){
    let f=blank();
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const n=V(sx*range(.58,1),range(-.32,.32),sz*range(.61,1)).normalize();
      f=cut(f,n,range(.808,1.164));
    }
    for(const side of [1,-1]){
      const a=rand()*pi*2;
      f=cut(f,V(.53*Math.sin(a),side,.53*Math.cos(a)),range(.475,.909));
      if(!small)for(let j=0;j<(side>0?3:2);j++){
        const t=a+pi*.598*(j+1);
        f=cut(f,V(Math.sin(t),side*range(.7,1.22),Math.cos(t)).normalize(),range(.789,1.072));
      }
    }
    return f;
  }
  // Narrow planar edge cuts catch a softer highlight than razor-sharp blocks.
  function spall(faces,depth){
    const planes=[],edges=new Map();
    const key=v=>v.toArray().map(t=>Math.round(t*100000)).join(',');
    for(const {poly} of faces){
      const n=normal(poly);
      for(let j=0;j<poly.length;j++){
        const a=poly[j],b=poly[(j+1)%poly.length],id=[key(a),key(b)].sort().join('/');
        const other=edges.get(id);
        if(other){
          const cosine=n.dot(other);
          if(cosine>.915||cosine<-.951||a.distanceTo(b)<.09)continue;
          const axis=n.clone().add(other).normalize();
          planes.push([axis,axis.dot(a)-depth*(1-cosine)*range(.57,1.25)]);
        } else edges.set(id,n);
      }
    }
    for(const [n,d] of planes)faces=cut(faces,n,d,'edge');
    return faces;
  }
  function interval(poly,edge,side){
    const result=[];
    for(let k=0;k<poly.length;k++){
      const a=poly[k],b=poly[(k+1)%poly.length];
      if((a.t-edge)*side>=0)result.push(a);
      if((a.t-edge)*(b.t-edge)<0)result.push({t:edge,p:a.p.clone().lerp(b.p,(edge-a.t)/(b.t-a.t))});
    }
    return result;
  }
  // Tiny cubic pyrite grains seated in the seams, with a broad broken shoulder.
  function crystal(p,n,r){
    const axis=V(range(-1,1),range(-1,1),range(-1,1)).cross(n).normalize();
    const side=n.clone().cross(axis);
    const corners=[];
    for(let k=0;k<2;k++){
      const scale=k?.814:1;
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const a=p.clone().addScaledVector(axis,u*r*scale).addScaledVector(side,v*r*.731*scale);
        corners.push(a.addScaledVector(n,(k?.583+.18*u-.08*v:-.551)*r));
      }
    }
    fan(highlights,corners.slice(4),C(rand()<.54?0xffdc82:0xf7b64b));
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      fan(mineral,[corners[j],corners[k],corners[4+k],corners[4+j]],C(j%2?0xe4a347:0xb56d2e));
    }
  }

  function chunk(x,z,bottom,w,h,depth,angle,grade=1,split=false){
    const little=grade<0;
    const raw=fracture(little);
    const tilt=V(range(-.18,.18),range(-.09,.09),range(-.15,.15));
    const n=V(.974,-.49,.385).normalize(),offset=range(-.223,.139);
    const lode=V(range(-1,1),range(-.784,.935),range(-1,1)).normalize();
    const freq=range(1.1,2.21),phase=rand()*pi*2,shift=range(-.259,.283);
    const width=range(.131,.341)*(grade===2?1.22:1);
    const rich=grade>0;
    const base=C(choose(slate));
    if(!rich&&rand()<.191)base.lerp(C(choose(copper)),.56);
    const oxide=C(choose(rand()>.28?copper:ochre));
    const gold=C(choose([0xf2af47,0xd88a33,0xe39c44,0xe9ab58]));
    const parts=split?[cut(raw,n,offset,'split'),cut(raw,n.clone().negate(),-offset,'split')]:[raw];
    for(let k=0;k<parts.length;k++){
      const faces=little?parts[k]:spall(parts[k],.034);
      const rotation=new THREE.Euler(tilt.x+k*.11,angle+k*.118,tilt.z-.09*k,'YXZ');
      const scale=V(w*.5,h*.5,depth*.5);
      const delta=split?(k?.079:-.079)*w:0;
      const centerX=x+Math.cos(angle)*delta,centerZ=z-Math.sin(angle)*delta;
      let floor=Infinity;
      const world=p=>p.clone().multiply(scale).applyEuler(rotation);
      for(const f of faces)for(const p of f.poly)floor=Math.min(floor,world(p).y);
      const lowered=split&&bottom>.4&&!k?.049:0;
      const origin=V(centerX,Math.max(0,bottom-lowered-k*.15*h)-floor,centerZ);
      const toWorld=p=>world(p).add(origin);
      function seam(p){
        const ripple=Math.sin((p.x*2.37+p.z*3.61-p.y*1.57)*freq+phase);
        const bend=(.94+.49*Math.sin(p.z*3.18+p.y*4.57-p.x*2.71));
        return {t:(p.dot(lode)+.181*ripple+shift)*bend,p:toWorld(p)};
      }
      for(const face of faces){
        const poly=face.poly,edge=face.tag==='edge',fresh=face.tag==='split';
        const faceColor=base.clone().multiplyScalar(edge?1.214:range(.856,1.139));
        if(fresh)faceColor.lerp(C(0x94a2ab),.34);
        if(!rich){
          if(little&&rand()<.072)fan(stain,poly.map(toWorld),oxide);
          else fan(stone,poly.map(toWorld),faceColor);
          continue;
        }
        const points=poly.map(seam),normalWorld=normal(points.map(v=>v.p));
        const centerPoint=seam(center(poly));
        const sections=[];
        if(edge||poly.length<=3)sections.push(points);
        else for(let j=0;j<points.length;j++)sections.push([points[j],points[(j+1)%points.length],centerPoint]);
        let spawned=false;
        const skin=oxide.clone().multiplyScalar(range(.72,1.14));
        const core=gold.clone().multiplyScalar(range(.81,1.09));
        for(let path of sections){
          const bands=[[-width*.69,stone,faceColor],[-width*.298,stain,skin],
            [width*.438,mineral,core],[width*.568,stain,C(0xbc763d)]];
          for(const [stop,bin,color] of bands){
            const patch=interval(path,stop,-1).map(a=>a.p);
            fan(bin,patch,color);
            if(bin===mineral&&!spawned&&!edge&&normalWorld.y>-.14&&patch.length>=3){
              const p=center(patch),size=Math.max(...patch.map(v=>p.distanceTo(v)));
              if(size>.023&&rand()<.7){
                spawned=true;
                const r=Math.min(.019,size*.39,w*.064);
                crystal(p,normalWorld,r);
                if(size>.045)crystal(p.clone().lerp(patch[1],.714),normalWorld,r*.649);
              }
            }
            path=interval(path,stop,1);
            if(!path.length)break;
          }
          fan(stone,path.map(a=>a.p),faceColor);
        }
      }
    }
  }

  // Hand-set blocks, including three pairs left almost where the hammer parted them.
  // X, Z, bed height, width, thickness, depth, turn, grade, split.
  const blocks=[
    [-.56,-.27,0,.377,.237,.328,-.28,0],
    [-.213,-.293,0,.431,.295,.39,.174,1],
    [.173,-.308,0,.46,.315,.337,-.534,0],
    [.539,-.229,0,.396,.243,.39,.53,1],
    [-.613,.056,0,.369,.273,.407,.347,1],
    [-.263,.044,0,.481,.271,.474,-.428,0],
    [.161,.042,0,.489,.315,.413,.58,0],
    [.562,.053,0,.434,.263,.362,-.379,1],
    [-.452,.337,0,.41,.207,.295,.327,1],
    [-.141,.32,0,.311,.268,.341,-.687,0],
    [.226,.355,0,.472,.242,.332,.129,2,true],
    [.562,.296,0,.245,.166,.243,.37,0],
    [-.393,-.171,.171,.485,.314,.373,.47,2,true],
    [-.037,-.254,.207,.364,.289,.354,-.167,1],
    [.321,-.141,.18,.452,.298,.426,-.51,1],
    [-.384,.14,.17,.472,.304,.361,-.383,1],
    [.036,.119,.205,.399,.349,.39,.457,2],
    [.404,.152,.156,.336,.278,.344,.38,0],
    [.21,-.054,.395,.321,.287,.307,-.382,1],
    [-.147,-.009,.414,.469,.369,.416,.38,2,true],
    [-.069,.29,.178,.241,.163,.192,-.203,1],
    [.35,.024,.326,.232,.155,.26,.401,0],
    [-.618,-.014,.207,.201,.197,.209,.87,0]
  ];
  for(const a of blocks)chunk(...a);
  // Looser pieces and drifts of wedge-shaped flakes around the working edge.
  const rubble=[
    [-.713,.276,.221],[-.791,.061,.218],[-.69,-.272,.172],[-.468,-.454,.171],
    [.718,.207,.186],[.763,-.114,.188],[.478,-.408,.157],[.043,-.484,.151],
    [-.336,.448,.158],[-.538,.484,.116],[-.131,.495,.135],[.457,.469,.193],[.657,.366,.149]
  ];
  for(const [x,z,d] of rubble)chunk(x,z,0,d,range(.43,.72)*d,.817*d,rand()*pi,rand()<.384?1:0);
  const areas=[[-.63,.358,.194,.212],[.534,.432,.201,.147],[.138,.544,.324,.106],
    [.815,.064,.127,.261],[-.821,-.135,.106,.243],[.06,-.469,.636,.123]];
  for(let j=0;j<86;j++){
    const [cx,cz,w,d]=areas[j%areas.length],t=rand()*pi*2,q=Math.sqrt(rand());
    const r=range(.022,.091)*(1.18-q*.46);
    chunk(cx+w*q*Math.cos(t),cz+d*q*Math.sin(t),0,r,r*range(.356,.71),r*range(.45,1.04),rand()*pi,-1);
  }
  for(const [name,buffer,metalness,roughness] of [
    ['Blue slate and magnetite',stone,.15,.79],
    ['Oxidized copper and iron stain',stain,.23,.68],
    ['Chalcopyrite in fractured vein',mineral,.59,.437],
    ['Fresh cubic pyrite facets',highlights,.67,.313]
  ]){
    if(!buffer.length)continue;
    const positions=[],colors=[];
    for(let i=0;i<buffer.length;i+=6){
      positions.push(buffer[i],buffer[i+1],buffer[i+2]);
      colors.push(buffer[i+3],buffer[i+4],buffer[i+5]);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}
