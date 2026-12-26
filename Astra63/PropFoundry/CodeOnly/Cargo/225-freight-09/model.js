import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.48,.81,1];

export function createProp() {
  // Dimensions on the pattern are in millimetres, converted on assembly.
  const root = new THREE.Group(), parts=new Map(), pi=Math.PI;
  const mat=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const mahogany=mat('Waxed ribbon mahogany',0xa4522f,.04,.42);
  const sapwood=mat('Light cut of the mahogany',0xc67c45,.04,.48);
  const dark=mat('Ebonized moulding',0x502e24,.09,.49);
  const baize=mat('Bottle green wool baize',0x1c5854,0,.95);
  const stitching=mat('Bound edge of slot',0x388071,.04,.74);
  const shadow=mat('Inside of weight socket',0x112a2b,0,.89);
  const bronze=mat('Antique brass hardware',0xa66533,.59,.37);
  const high=mat('Burnished arrises',0xffda85,.72,.23);
  const gold=mat('Milled brass knobs',0xe4a64a,.65,.31);
  const oxide=mat('Oxide in engraved bands',0x814423,.56,.39);
  const seal=mat('Lead adjustment plugs',0x647681,.53,.46);
  const brass=[0xc18138,0xd99846,0xd4913e,0xbd7331].map((c,i)=>mat('Spun brass alloy '+(i+1),c,.62,.34));
  const steel=mat('Blued steel tweezers',0x4a6269,.59,.31);
  function part(g,m,x,y,z,rotation) {
    if(rotation)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)));
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(m,x,y,z,w,h,d,b=0,rot)=>part(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,rot);
  const pin=(m,x,y,z,r,h,rot,n=10)=>part(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,rot);
  function lathe(m,x,y,z,r,n,path) {
    part(new THREE.LatheGeometry(path.map(([a,b])=>new THREE.Vector2(a*r,b*r)),n),m,x,y,z);
  }
  function rod(m,r,coords) {
    const curve=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));
    part(new THREE.TubeGeometry(curve,18,r,7,false),m,0,0,0);
  }
  // A shallow portable rack with a stepped base and two folding side handles.
  box(dark,0,2,0,216,4,105,1.8);
  box(mahogany,0,11.8,0,214,17.6,103,2.2);
  box(sapwood,0,5,0,215,2.1,104,1);
  box(dark,0,20,0,214.3,1.6,103.4,.65);
  box(mahogany,0,22,0,216,4.2,105,1.8);
  box(gold,0,24,0,208,1.1,97,.55);
  box(dark,0,24.4,0,206,1.3,95,.6);
  box(baize,0,24.7,0,201,1.6,90,.78);
  for (const s of [-1,1]) {
    box(oxide,0,13,51.45*s,178,9,.7);
    box(sapwood,0,13,51.78*s,176,7,.55);
    box(mahogany,0,13,52*s,174,5.7,.5);
    for(const q of [-1,1]) {
      const x=s*107,z=q*51.5;
      // Folded brass corners, face and edge nails.
      box(bronze,x-s*7.8,13,z+q*.6,18,18,2.3,1.1);
      box(bronze,x+s*.7,13,z-q*6.25,2.4,18,14.4,1.1);
      box(gold,x-s*5.8,24.2,z-q*3.35,15.3,1.5,10,.68);
      pin(high,x-s*9,25,z-q*3,1.4,.65,null,8);
      for(const y of [8,18]){
        pin(high,x-s*12,y,z+q*1.85,1.55,1.2,[pi/2,0,0]);
        pin(high,x+s*1.9,y,z-q*9,1.52,1.2,[0,0,pi/2]);
      }
      box(oxide,s*107,15,q*21,2.8,11,10,1.35);
      pin(gold,s*110,16,q*21,3.5,5.2,[0,0,pi/2]);
      pin(high,s*113.2,16,q*21,2.6,2,[0,0,pi/2]);
    }
    rod(bronze,1.9,[[s*111,16,-21],[s*114,12,-21],[s*117,6,-17],[s*117.5,5,0],[s*117,6,17],[s*114,12,21],[s*111,16,21]]);
    pin(gold,s*117.5,5,0,2.35,25,[pi/2,0,0],12);
  }
  // Each turned mass seats inside a velvet-lined ring. The plugs, adjustment
  // marks and narrow lathe cuts are modelled on the metal, including the small set.
  function weight(x,z,r,i) {
    const n=r>22?36:r>14?28:r>9?20:r>5?16:12;
    const Y=25.55;
    const turn=(m,path)=>lathe(m,x,Y,z,r,n,path);
    const rim=Math.min(2.2/r,.4);
    turn(shadow,[[1+.8*rim,-.03],[1+.8*rim,.022],[.95,.022]]);
    turn(stitching,[[1+rim,-.04],[1+.95*rim,.032],[1+.74*rim,.042],[1+.6*rim,.022]]);
    turn(brass[i%4],[[0,-.2],[.975,-.2],[.975,.175],[.98,.225],[.955,.258],[.955,1.38],[.97,1.404],[.987,1.43],[.987,1.6],[.95,1.648],[.88,1.69],[0,1.69]]);
    turn(high,[[.974,.128],[.991,.144],[.991,.18],[.974,.192]]);
    turn(oxide,[[.955,.266],[.959,.266],[.959,.303],[.955,.303]]);
    turn(oxide,[[.956,1.304],[.956,1.332]]);
    turn(high,[[.985,1.49],[.995,1.506],[.995,1.557],[.987,1.576]]);
    turn(gold,[[.928,1.66],[.88,1.696],[.44,1.696],[.346,1.736],[.28,1.82],[.276,1.976],[.312,2.019],[.46,2.065],[.516,2.152],[.516,2.285],[.466,2.352],[.393,2.381],[0,2.381]]);
    turn(oxide,[[.801,1.7],[.768,1.7]]);
    turn(high,[[.484,2.326],[.467,2.361],[.398,2.392],[.334,2.392]]);
    turn(oxide,[[.335,2.389],[.306,2.389]]);
    if(r>=7){
      const theta=.22+i*.68;
      const sx=x+r*.655*Math.cos(theta),sz=z+r*.655*Math.sin(theta);
      pin(seal,sx,Y+1.697*r,sz,r*.094,.22,null,12);
      pin(oxide,sx,Y+1.698*r+.12,sz,r*.041,.11,null,6);
      // Recessed assay punch on the usually handled end.
      const correct=[1,5,2,2,1,5,2,2];
      const count=correct[i];
      for(let k=0;k<count;k++){
        const px=count===1?0:count===2?k*.216-.108:k<4?(k<2?.12:-.12):0;
        const pz=count===5&&k<4?(k%2?.12:-.12):0;
        pin(oxide,x+r*px,Y+r*2.381,z+r*pz,.055*r,.13,null,8);
      }
    }
  }
  [[-67,-12.75,27],[-8,-14,21.43],[39,-19,15.79],[79,-19,15.79],
   [-82,29.5,12.53],[-51,29.5,9.95],[-26,29.5,7.33],[-5,29.5,7.33],
   [15,29.5,5.82],[33,29.5,4.62],[49,29.5,3.40],[64,29.5,3.40],[79,29.5,2.70]
  ].forEach(([x,z,r],i)=>weight(x,z,r,i));
  // Blunt steel forceps for lifting the smallest weights without touching them.
  box(stitching,57,25.55,9,77,1.1,12,.54);
  box(shadow,57,25.98,9,75,1.1,10,.5);
  for(const s of [-1,1]){
    box(steel,56,27.3,9+s*2.1,67,2.4,1.5,.65,[0,s*.046,0]);
    box(gold,83,27.4,9+s*.88,15,2.65,1.7,.6);
    box(high,23,27.3,9+s*3.3,6,2.2,1.5,.6,[0,-s*.26,0]);
  }
  pin(bronze,89,27.3,9,2.8,2.75,null,12);
  pin(high,89,28.8,9,1.56,.5,null,8);
  // Remove collapsed triangles where a turned profile meets its axis or
  // two bevels meet. Keep hard edges and texture seams separate.
  function finish(geos){
    const g=mergeGeometries(geos),p=g.attributes.position,index=[];
    const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,i+1).sub(a);
      c.fromBufferAttribute(p,i+2).sub(a);
      if(b.cross(c).lengthSq()>1e-28)index.push(i,i+1,i+2);
    }
    if(index.length===p.count)return g;
    g.setIndex(index);return g.toNonIndexed();
  }
  for(const [m,geo] of parts) root.add(new THREE.Mesh(finish(geo).scale(.001,.001,.001),m));
  return root;
}
