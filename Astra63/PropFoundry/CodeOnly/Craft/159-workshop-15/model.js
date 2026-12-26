import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.37,.31,1];

export function createProp() {
  // Cabinetmaker's and instrument maker's dimensions in millimetres.
  const root = new THREE.Group();
  root.scale.setScalar(.001);
  const pi=Math.PI, V=THREE.Vector3;
  const finish=(name,color,metalness,roughness)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const brass=finish('Polished instrument brass',0xe4ad54,.75,.27);
  const gold=finish('Bright brass edge',0xffcf7b,.71,.25);
  const patina=finish('Oxidized brass',0x995727,.61,.42);
  const pan=finish('Satin brass pans',0xd69a44,.68,.32);
  const black=finish('Blued steel',0x263744,.56,.34);
  const blue=finish('Peacock blue lacquer',0x245257,.4,.29);
  const cord=finish('Gilt suspension wire',0xe8bf7e,.62,.29);
  const deep=finish('Ebonized walnut',0x3a2019,.05,.45);
  const rose=finish('French polished mahogany',0x873d20,.06,.32);
  const wood=finish('Fiddleback mahogany',0xb35830,.06,.38);
  const top=finish('Bottle green slate',0x1d4441,.14,.32);
  const ivory=finish('Ivory enamel dial',0xf4e7c0,.15,.42);
  const red=finish('Vermilion witness line',0xb2241f,.12,.44);
  function put(g,m,x=0,y=0,z=0){
    const obj=new THREE.Mesh(g,m);obj.position.set(x,y,z);root.add(obj);return obj;
  }
  const cube=(m,x,y,z,w,h,d,r=1)=>put(
    r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function rod(m,a,b,r,s=r,n=16){
    const p=new V(...a),v=new V(...b).sub(p),c=p.addScaledVector(v,.5);
    const o=put(new THREE.CylinderGeometry(s,r,v.length(),n),m,c.x,c.y,c.z);
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o;
  }
  const disk=(m,x,y,z,r,d,n=24)=>rod(m,[x,y,z-d/2],[x,y,z+d/2],r,r,n);
  function turn(m,x,y,z,points,n=24){
    return put(new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z);
  }
  function ring(m,x,y,z,r,t,horizontal=false,n=24){
    const o=put(new THREE.TorusGeometry(r,t,7,n),m,x,y,z);
    if(horizontal)o.rotation.x=pi/2;
    return o;
  }
  const bead=(m,x,y,z,r)=>put(new THREE.SphereGeometry(r,14,8),m,x,y,z);
  function plate(shape,m,z,depth,b=.6){
    return put(new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelThickness:b,
      bevelSize:b,bevelSegments:2,curveSegments:5}),m,0,0,z-depth/2+b);
  }

  // Adjustable screw feet and the fitted drawer for the weight set.
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      const x=s*226,z=u*68;
      turn(patina,x,0,z,[[0,0],[14,0],[15,2],[15,4],[12,6],[5,8],[5,16],[12,17],[12,22],[0,22]],16);
      rod(brass,[x,8,z],[x,13,z],13,13,12);
      ring(gold,x,4,z,14.8,.7,true,16);
    }
  }
  cube(deep,0,24,0,532,10,196,3);
  cube(rose,0,31,0,526,11,192,3);
  cube(brass,0,36,0,519,2,187,.75);
  cube(rose,0,56,0,511,40,181,3);
  cube(deep,0,55,91,352,32,4,1.6);
  cube(wood,0,55,94,347,28,6,2.1);
  cube(rose,0,55,97,324,19,3,1);
  for(const s of [-1,1]){
    const x=s*108;
    disk(patina,x,55,100,10,4);
    disk(brass,x,55,103,7,3);
    disk(black,x,55,107,4.5,7);
    disk(brass,x,55,113,9,7);
    disk(gold,x,55,117,7,2);
    cube(patina,s*248,55,89,17,36,5,1);
    cube(patina,s*255,55,80,4,36,22,1);
    for(const y of [43,67]) disk(gold,s*245,y,92,2.1,2,10);
  }
  cube(deep,0,76,0,521,7,190,2);
  cube(wood,0,82,0,533,9,197,3);
  cube(brass,0,86,0,526,2,191,.7);
  cube(top,0,89,0,521,6,187,2);
  for(const s of [-1,1]){
    cube(brass,0,92.15,s*85,504,.55,1.4,0);
    cube(brass,s*251,92.15,0,1.4,.55,170,0);
    for(const u of [-1,1]){
      rod(brass,[s*242,92,u*76],[s*242,93,u*76],3.2,2.6,12);
      cube(black,s*242,93.08,u*76,4.3,.25,.7,0).rotation.y=.62;
    }
  }

  // Turned column, with engraved flutes in its lower sleeve.
  turn(black,0,92,-8,[[0,0],[53,0],[53,4],[49,8],[45,10],[45,13],[0,13]],32);
  turn(brass,0,101,-8,[[0,0],[46,0],[46,4],[44,6],[39,6],[37,10],
    [35,16],[29,22],[22,24],[21,29],[23,31],[23,35],[0,35]],32);
  turn(blue,0,134,-8,[[0,0],[20,0],[20,56],[15,69],[14,73],[14,155],[0,155]]);
  ring(patina,0,114,-8,36,1.5,true);
  for(let i=0;i<14;i++){
    const a=i*pi/7,x=Math.sin(a)*19.5,z=Math.cos(a)*19.5-8;
    rod(brass,[x,139,z],[x,188,z],1.4,1.4,6);
  }
  turn(brass,0,188,-8,[[0,0],[23,0],[23,5],[19,8],[17,14],[17,20],[14,23],
    [12,25],[12,78],[16,80],[16,86],[13,89],[0,89]]);
  turn(brass,0,282,-8,[[0,0],[18,0],[18,6],[15,10],[10,13],[10,72],[15,76],[15,83],[0,83]]);
  for(const [y,r] of [[137,20],[193,21],[211,14],[257,14],[289,17],[343,11]])
    ring(patina,0,y,-8,r,1.3,true);
  // Arrest lever under the beam, operated by the front knob.
  disk(black,0,120,29,13,32);
  disk(brass,0,120,47,11,8);
  disk(patina,0,120,57,7,14);
  disk(black,0,120,69,15,12,16);
  disk(brass,0,120,76,10,3);
  cube(patina,0,120,78,12,2,1,0).rotation.z=.52;
  for(const s of [-1,1]){
    rod(black,[s*9,282,-10],[s*60,321,-10],4,3);
    rod(brass,[s*60,318,-10],[s*60,347,-10],4.4,4.4,12);
    cube(patina,s*60,345,1,12,6,30,2);
    rod(brass,[s*60,346,10],[s*60,353,10],4.6,5.6,12);
  }

  const fulcrum=376;
  // The dial is concentric with the knife edge. The red index hangs in front.
  const arc=(radius,width,alpha,m,z,depth)=>{
    const shape=new THREE.Shape();
    shape.absarc(0,fulcrum,radius,-pi/2-alpha,-pi/2+alpha,false);
    shape.absarc(0,fulcrum,radius-width,-pi/2+alpha,-pi/2-alpha,true);
    shape.closePath(); plate(shape,m,z,depth,.5);
  };
  disk(patina,0,211,10,15,28);
  arc(195,40,.337,patina,25,7);
  arc(192,34,.322,ivory,29,2.5);
  for(let i=-15;i<=15;i++){
    const a=i*.0192,d=i%5===0?22:i%2===0?12:8;
    const point=r=>[r*Math.sin(a),fulcrum-r*Math.cos(a),30.7];
    rod(i===0?red:black,point(162),point(162+d),i%5===0?1.25:.67,undefined,6);
  }
  for(const s of [-1,1])disk(brass,s*53,201,31,2.6,1.5,12);
  // Counterpoise screw above the pivot.
  rod(patina,[0,393,10],[0,432,10],3.8);
  turn(brass,0,403,10,[[0,0],[10,0],[12,3],[12,12],[10,15],[0,15]],16);
  bead(gold,0,432,10,5);
  disk(black,0,fulcrum,-8,21,22);
  disk(patina,0,fulcrum,-21,14,7);
  disk(brass,0,fulcrum,-26,9,4,8);
  const pointer=new THREE.Shape();
  pointer.moveTo(-4.5,375);pointer.lineTo(4.5,375);pointer.lineTo(1.8,226);
  pointer.lineTo(5,217);pointer.lineTo(0,190);pointer.lineTo(-5,217);pointer.lineTo(-1.8,226);pointer.closePath();
  plate(pointer,black,36,3,.35);
  rod(red,[0,194,38],[0,222,38],.35,2.35,8);
  for(const [z,r,d,m] of [[10,26,19,blue],[22,20,6,brass],[27,15,5,patina],[32,11,8,gold],[39,7,7,black],[44,5,4,brass]])
    disk(m,0,fulcrum,z,r,d);
  cube(black,0,fulcrum,46.1,6,1.2,.7,0).rotation.z=.5;
  for(const s of [-1,1]){
    // Pair of relieved beam arms tapering to equal knife-edge seats.
    const beam=new THREE.Shape();
    beam.moveTo(9*s,400);beam.lineTo(177*s,387);beam.lineTo(187*s,383);
    beam.lineTo(187*s,369);beam.lineTo(168*s,365);beam.lineTo(9*s,352);beam.closePath();
    for(const [a,b] of [[31,86],[97,162]]){
      const h=new THREE.Path(),w=19-.074*a,v=19-.074*b;
      h.moveTo(a*s,fulcrum-w);h.lineTo(b*s,fulcrum-v);h.lineTo(b*s,fulcrum+v);
      h.lineTo(a*s,fulcrum+w);h.closePath();beam.holes.push(h);
    }
    plate(beam,blue,10,14,1.1);
    for(const u of [-1,1]){
      rod(brass,[s*18,fulcrum+u*21.7,17],[s*173,fulcrum+u*9.1,17],1.15,1.15,8);
      disk(brass,91*s,fulcrum+u*7,17,2.4,2,12);
    }
    const x=s*185;
    rod(patina,[x,376,10],[s*231,376,10],2.6);
    for(const j of [205,214]){
      rod(brass,[s*(j-3),376,10],[s*(j+3),376,10],10.4,10.4,16);
    }
    bead(gold,s*231,376,10,3.6);
    disk(black,x,376,10,12,18);
    disk(brass,x,376,10,8,30);
    for(const q of [-1,1]){
      disk(gold,x,376,10+q*16,5,4,8);
      rod(patina,[x,376,10+q*13],[x,349,10+q*13],2.8);
    }
    disk(brass,x,350,10,3.5,32);
    ring(gold,x,343,10,7,1.7);
    bead(brass,x,335,10,4.5);
    // Three gilt wires joined by pierced ears to a spun shallow pan.
    for(let i=0;i<3;i++){
      const a=2*pi*i/3+.3,dx=Math.sin(a),dz=Math.cos(a);
      const point=t=>[x+dx*74*t,335-175*t,10+dz*74*t];
      rod(cord,point(.006),point(1),1.25,1.25,8);
      rod(patina,point(.025),point(.08),1.9,1.9,8);
      rod(brass,point(.93),point(.986),2,2,8);
      bead(patina,...point(.999),3.1);
      rod(brass,point(1),[x+dx*74,151,10+dz*74],1.9,2.5,8);
    }
    turn(pan,x,125,10,[[0,0],[29,0],[41,2],[54,6],[65,13],[72,21],
      [76,26],[76,29],[73,29],[69,23],[63,16],[53,10],[40,6],[28,4],[0,4]],40);
    ring(gold,x,154,10,75,2,true,40);
    ring(patina,x,148,10,74.2,.85,true,40);
    ring(patina,x,125.5,10,29,1,true,28);
  }
  return root;
}
