import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A 4 by 4 metre braced bay. Four bearing shoes sit flush with the boundaries
// at X = +/- 2 and Y = 0, 4. Mating rows are on 270 mm centres, Z = 0.
export const view=[.49,.25,1];

function wear(){
  if(typeof document==='undefined')return null;
  const img=document.createElement('canvas');
  img.width=img.height=512;
  const ctx=img.getContext('2d');
  ctx.fillStyle='#faf8f5';ctx.fillRect(0,0,512,512);
  let n=35316;
  const r=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<8000;i++){
    const x=512*r(),y=512*r(),len=r()**5;
    ctx.fillStyle=i%2?'rgba(80,31,8,.07)':'rgba(26,44,47,.04)';
    ctx.fillRect(x,y,1+r()*8,2+len*38);
    if(i%3===0){
      ctx.fillStyle='rgba(253,226,185,.6)';ctx.fillRect(x,y+1,3*len+1.6,1.3);
      ctx.fillStyle='rgba(48,28,23,.45)';ctx.fillRect(x,y,3*len+1.6,1.2);
    }
  }
  const map=new THREE.CanvasTexture(img);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}

export function createProp(){
  const g=new THREE.Group(), bins=new Map(), map=wear();
  g.name='Four-shoe cross brace';
  const mat=(name,color,metalness=.44,roughness=.51)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const yellow=mat('Ochre mill paint',0xd59641,.29);
  const shadow=mat('Distressed umber channels',0x925322,.37);
  const light=mat('Worn yellow flanges',0xe2ae58,.38);
  const blue=mat('Bottle blue iron gussets',0x34586a);
  const rim=mat('Slate grey angle seats',0x597685);
  const iron=mat('Grease blackened steel',0x303e49,.58);
  const nickel=mat('Hammered steel fasteners',0xd2c9ad,.66,.33);
  const copper=mat('Oiled bronze pin',0xc97c43,.61,.4);
  const pi=Math.PI, a=pi/4, dirs=[-1,1];
  let rot=0;
  function put(geo,m,x,y,z,rz=0,rx=0,ry=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z).rotateZ(rot).translate(0,2,0);
    const {position:p,uv,normal:n}=geo.attributes;
    for(let i=0;i<p.count;i+=3){
      const left=Math.abs(n.getX(i))>.715, top=Math.abs(n.getY(i))>.715;
      for(let j=i;j<i+3;j++)uv.setXY(j,(left?p.getZ(j):p.getX(j))*.86,(top?p.getZ(j):p.getY(j))*.86);
    }
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(geo);
  }
  function plate(points,depth,b,holes=[]){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    for(const [x,y,r] of holes){
      const hole=new THREE.Path();
      hole.absarc(x,y,r,0,2*pi,true);shape.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelSize:b,bevelThickness:b,
      bevelSegments:1,curveSegments:9}).translate(0,0,b-depth/2);
  }
  function box(m,x,y,z,w,h,d,b=.008,angle=0){
    put(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z,angle);
  }
  function turning(m,x,y,z,side,profile,seg=12,flat=false){
    let geo=new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),seg);
    if(flat){geo=geo.toNonIndexed();geo.computeVertexNormals()}
    put(geo,m,x,y,z,0,side*pi/2);
  }
  function stud(x,y,z,side,m=nickel){
    turning(iron,x,y,z,side,[[.048,-.002],[.047,.004],[.038,.008]],10);
    turning(m,x,y,z,side,[[.042,.004],[.038,.017],[.027,.029],[0,.035]],10);
  }
  const diagonal=(s,t=0)=>[(s-t)*Math.SQRT1_2,(s+t)*Math.SQRT1_2];
  // Matching pairs of scalloped cheek plates sandwich the four channels.
  const centre=[];
  for(let i=0;i<4;i++){
    const c=Math.cos(i*pi/2),s=Math.sin(i*pi/2);
    for(const [x,y] of [[.299,0],[.318,.083],[.465,.249],[.465,.303],[.303,.465],[.249,.465],[.083,.318]]){
      centre.push([x*c-y*s,x*s+y*c]);
    }
  }
  for(const side of dirs){
    put(plate(centre,.052,.007),blue,0,0,.106*side);
    turning(iron,0,0,.132*side,side,[[.209,0],[.209,.023],[.198,.034],[0,.034]],24);
    turning(copper,0,0,.166*side,side,[[.165,0],[.165,.021],[.149,.033],[0,.033]],24);
    turning(nickel,0,0,.199*side,side,[[.119,0],[.129,.012],[.129,.060],[.112,.074],[0,.074]],6,true);
    turning(iron,0,0,.273*side,side,[[.069,0],[.069,.021],[.061,.029],[0,.029]],16);
  }
  for(let i=0;i<4;i++){
    rot=i*pi/2;
    // Each arm carries two longitudinal rolled flanges with a recessed web.
    box(yellow,...diagonal(1.281),0,2.136,.260,.076,.009,a);
    for(const k of dirs){
      box(light,...diagonal(1.281,.135*k),0,2.136,.051,.16,.009,a);
      box(shadow,...diagonal(1.281,.103*k),0,2.125,.023,.097,.006,a);
    }
    // One piece of folded angle stock at either edge of each corner.
    const boundary=t=>[[1.026,-.19],[1.052,-.216],[t,-.216],[t,.216],[1.052,.216],[1.026,.19]];
    const holes=[[1.176,0,.063],[1.446,0,.063],[1.716,0,.063]];
    put(plate(boundary(1.991),.07,.009,holes),rim,0,1.965,0,0,-pi/2);
    put(plate(boundary(1.921),.07,.009,holes),rim,1.965,0,0,pi/2,-pi/2);
    const corner=[[1.06,1.923],[1.06,1.789],[1.22,1.723],[1.301,1.65],
      [1.328,1.558],[1.558,1.328],[1.65,1.301],[1.723,1.22],
      [1.789,1.06],[1.923,1.06],[1.923,1.923]];
    for(const side of dirs){
      put(plate(corner,.052,.007,[[1.716,1.716,.066]]),blue,0,0,.106*side);
      box(rim,1.424,1.865,.148*side,.754,.128,.032);
      box(rim,1.865,1.488,.148*side,.128,.882,.032);
      for(const v of [1.139,1.36,1.585,1.815])stud(v,1.863,.164*side,side);
      for(const v of [1.139,1.36,1.585])stud(1.863,v,.164*side,side);
      for(const s of [.34,.466,2.153,2.298]){
        for(const t of [-.079,.079])stud(...diagonal(s,t),.132*side,side,s<.5?copper:nickel);
      }
      // A narrow transverse keeper clamps the pair of rolled lips.
      box(blue,...diagonal(1.325),side*.099,.14,.339,.038,.006,a);
      stud(...diagonal(1.325),.118*side,side);
      for(const s of [.73,1.053,1.597,1.92])stud(...diagonal(s),.038*side,side,copper);
    }
  }
  for(const [surface,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts),surface);
    mesh.name=surface.name;
    g.add(mesh);
  }
  return g;
}
