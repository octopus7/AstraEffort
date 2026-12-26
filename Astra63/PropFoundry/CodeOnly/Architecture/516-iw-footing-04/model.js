import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.61,.55,1];

// A 4.00 x .60 m stepped foundation, falling from -X to +X.
// Datum is the high bearing face at y=0. Four 1 m landings descend in .20 m
// lifts. Both cut ends have the straight footing's .60 m section. Connect the
// next 4 m run at x=4, y=-.60. Turn 180 degrees about Y to reverse the fall.
export function createProp(){
  const result=new THREE.Group();
  result.name='Stepped granite foundation';
  const p=(x,y,z)=>new THREE.Vector3(x,y,z);
  const batches=new Map();
  function add(geo,mat){
    if(!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  const finish=(name,color,roughness,metalness=0,vertexColors=false)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors});
  const granite=finish('Split warm granite',0x998f80,.86,0,true);
  const caps=finish('Dressed bearing faces',0xa59680,.8,0,true);
  const foot=finish('Damp base masonry',0x736f6c,.91,0,true);
  const lime=finish('Recessed lime bedding',0x7c715f,.92);
  const lead=finish('Soft lead anchor pockets',0x6d7371,.57,.47);
  const clamp=finish('Weathered iron cramps',0x414a4b,.48,.59);
  const cuts=finish('Point chisel marks',0x887863,.87);
  const highlight=finish('Exposed granite grains',0xc5b398,.85);
  let seed=55160;
  const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const box=(m,x,y,z,w,h,d)=>add(new THREE.BoxGeometry(w,h,d).translate(x,y,z),m);
  const clamp01=t=>Math.max(0,Math.min(1,t));

  // Preserve the arrises and the drafted margin around a rough, raised boss.
  // The same border samples are used on adjacent faces of each cut stone.
  function ashlar(mat,xl,xr,top,depth){
    const isCap=mat===caps;
    const size=[xr-xl,.19,depth], half=size.map(x=>x*.5);
    const xyz=[(xl+xr)/2,top-.1,0];
    const bevel=(isCap?.011:.014)+next()*.003;
    const tone=.789+next()*.266, warmth=(next()-.5)*.176;
    const color=p(tone+warmth,tone,tone-warmth*.92);
    const baseSeed=next()*100;
    const noise=(x,y,z,k)=>Math.sin(177.31*Math.sin(x*91.17+y*76.13+z*121.31+baseSeed+k*83.56));
    const intervals=size.map(len=>{
      const margin=isCap?.031:.043;
      const n=Math.max(2,Math.round((len-2*margin)/.105));
      const a=[0,bevel];
      if(!isCap) a.push(.027);
      for(let i=0;i<=n;i++) a.push(margin+(len-2*margin)*i/n);
      if(!isCap) a.push(len-.027);
      a.push(len-bevel,len);
      return a.map(t=>t-len/2);
    });
    const pos=[],rgb=[],uv=[],indices=[];
    for(let axis=0;axis<3;axis++) for(const side of [-1,1]){
      const u=(axis+1)%3,v=(axis+2)%3;
      const nx=intervals[u].length,ny=intervals[v].length,start=pos.length/3;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const q=[0,0,0]; q[u]=intervals[u][i];q[v]=intervals[v][j];q[axis]=side*half[axis];
        const [x,y,z]=q, a=noise(x,y,z,2),b=noise(x,y,z,4),c=noise(x,y,z,1);
        const du=half[u]-Math.abs(q[u]),dv=half[v]-Math.abs(q[v]);
        const inset=Math.min(du,dv),margin=clamp01((inset-.025)/.016);
        const rounded=q.map((n,k)=>Math.sign(n)*Math.min(Math.abs(n),half[k]-bevel));
        const outward=p(...q).sub(p(...rounded)).normalize();
        const wear=bevel-(.0027+.0025*a)*(1-clamp01(inset/bevel));
        const point=p(...rounded).addScaledVector(outward,wear);
        if(axis===2&&!isCap){
          const relief=.012+.006*b+.003*c;
          point.z+=side*margin*relief;
          point.x+=a*.004*margin;
          point.y+=c*.003*margin;
        }
        if(axis===1&&side===1&&isCap) point.y-=(.0026+.0009*a)*margin;
        point.add(p(...xyz));
        pos.push(...point.toArray());
        let value=1+.072*a+.033*c;
        if(axis!==1) {
          value+=.122*y/.095;
          if(!isCap) value+=(1-margin)*.143+margin*.096*b;
        }
        if(inset<.001) value*=.86;
        if(side===-1&&axis===1) value*=.86;
        rgb.push(...color.clone().multiplyScalar(value).toArray());
        uv.push((q[u]/size[u]+.5)*side+(side<0?1:0),q[v]/size[v]+.5);
        if(i===0||j===0) continue;
        const d=start+j*nx+i,h=d-nx-1;
        if(side>0) indices.push(h,h+1,d,h,d,d-1);
        else indices.push(h,d,h+1,h,d-1,d);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();add(geo,mat);
  }

  // Tooling along the visible edges of the cap. A broken run of short,
  // narrow cuts follows the stone instead of a repeating printed pattern.
  function dress(l,r,y){
    for(const sign of [-1,1]){
      for(let i=0;i<Math.floor((r-l-.059)/.024);i++){
        if(next()<.177) continue;
        const x=l+.036+i*.024+next()*.006;
        const h=.014+next()*.024;
        const shape=new THREE.BufferGeometry();
        const points=[x-.004,y-.034,.3*sign,x+.004,y-.034,.3*sign,
          x+.003,y-.034-h,.3*sign];
        shape.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
        shape.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,.7,0],2));
        shape.setIndex(sign>0?[0,2,1]:[0,1,2]);shape.computeVertexNormals();
        add(shape,next()>.28?cuts:highlight);
      }
    }
  }

  // A hand-forged iron dog, set into lead at either end of its double dovetail.
  function cramp(x,y,z){
    const outline=new THREE.Shape();
    outline.moveTo(-.125,-.036);outline.lineTo(-.125,.036);
    outline.lineTo(-.058,.018);outline.lineTo(.058,.018);
    outline.lineTo(.125,.036);outline.lineTo(.125,-.036);
    outline.lineTo(.058,-.018);outline.lineTo(-.058,-.018);outline.closePath();
    const geo=new THREE.ExtrudeGeometry(outline,{depth:.012,bevelThickness:.002,bevelSize:.002,bevelSegments:1});
    geo.rotateX(-Math.PI/2);geo.translate(x,y-.014,z);
    const uv=geo.attributes.uv, point=geo.attributes.position, normal=geo.attributes.normal;
    for(let i=0;i<point.count;i++){
      const px=point.getX(i)-x,py=point.getY(i)-y,pz=point.getZ(i)-z;
      if(Math.abs(normal.getY(i))>.6) uv.setXY(i,.5+px*3.87,.5+pz*12);
      else uv.setXY(i,Math.abs(normal.getX(i))>.6?.5+pz*12:.5+px*3.87,1+py*59);
    }
    add(geo,clamp);
    for(const s of [-1,1]) box(lead,x+s*.104,y-.007,z,.067,.012,.088);
  }

  for(let step=0;step<4;step++){
    const start=-2+step,y=-.2*step;
    const l=start+(step===0?0:.004),r=start+1-(step===3?0:.004);
    const join=start+(step%2?.56:.44);
    box(lime,start+.5,y-.301,0,.999,.565,.502);
    for(const [a,b] of [[l,join-.005],[join+.005,r]]){
      ashlar(caps,a,b,y+.005,.5994);
      dress(a,b,y);
    }
    cramp(join,y,0);
    // Offset perpends from course to course, including at the riser.
    const mid=start+(step%2?.313:.683);
    const left=step===0?start:start-.147;
    const right=step===3?r+.004:start+1;
    ashlar(granite,left,mid-.005,y-.2,.54);
    ashlar(granite,mid+.005,right-.004,y-.2,.54);
    const toe=start+(step%2?.657:.292);
    const toeEnd=step===3?r:r-.152;
    ashlar(foot,l,toe-.005,y-.405,.557);
    ashlar(foot,toe+.005,toeEnd,y-.405,.557);
  }
  for(const [material,geos] of batches){
    const obj=new THREE.Mesh(mergeGeometries(geos),material);obj.name=material.name;result.add(obj);
  }
  return result;
}

