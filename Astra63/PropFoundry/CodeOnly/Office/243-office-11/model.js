import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [-.53,.43,1];

// Clockwork paper tape register. Millimetres, with the spool axis along Z.
export function createProp() {
  const root = new THREE.Group();
  root.scale.setScalar(.001);
  const pi=Math.PI,V=THREE.Vector3;
  const alloy=(name,color,metalness=.6,roughness=.39)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const japan=alloy('Bottle green stove enamel',0x19494a,.25,.32);
  const edge=alloy('Raised malachite edge',0x326264,.38,.38);
  const ink=alloy('Printers ink',0x22232c,.02,.8);
  const black=alloy('Polished hard rubber',0x1f252b,.16,.32);
  const brass=alloy('Mellowed brass plate',0xc18b47,.71,.4);
  const leaf=alloy('Lapped yellow brass',0xe6ac57,.68,.42);
  const bronze=alloy('Recessed bronze',0x90562c,.69,.43);
  const red=alloy('Oxblood lacquer winding',0x98412b,.38,.37);
  const paper=alloy('Cotton rag paper tape',0xe5c999,0,.82);
  const edges=alloy('Exposed edges of paper roll',0xc9ab79,0,.8);
  const steel=alloy('Bright nickel plate',0xb8c4c3,.75,.38);
  const iron=alloy('Slate steel',0x535f62,.62,.42);
  function mesh(g,m,x=0,y=0,z=0) {
    const a=new THREE.Mesh(g,m);
    a.position.set(x,y,z); root.add(a); return a;
  }
  function box(m,x,y,z,w,h,d,b=1) {
    return mesh(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function spin(m,x,y,z,p,n=22,front=true) {
    const g=new THREE.LatheGeometry(p.map(([r,t])=>new THREE.Vector2(r,t)),n);
    if(front) g.rotateX(pi/2);
    return mesh(g,m,x,y,z);
  }
  function disk(m,x,y,z,r,h,n=15,front=true,b=.75) {
    if(r<=5.5 && n>=12) {
      return cyl(m,x,y,z,r,h,11,front);
    }
    b=Math.min(b,h*.3,r*.25);
    return spin(m,x,y,z,[[0,0],[r-b,0],[r,b],[r,h-b],[r-b,h],[0,h]],n,front);
  }
  function ring(m,x,y,z,r,w,d,n=60) {
    const b=Math.min(1,d*.3,w*.25);
    return spin(m,x,y,z,[[r-w,0],[r-b,0],[r,b],[r,d-b],[r-b,d],[r-w+b,d],[r-w,d-b],[r-w,0]],n);
  }
  function cyl(m,x,y,z,r,h,n=16,front=false) {
    const g=new THREE.CylinderGeometry(r,r,h,n); g.translate(0,h/2,0);
    if(front) g.rotateX(pi/2);
    return mesh(g,m,x,y,z);
  }
  function screw(x,y,z,r=3.5,front=true,m=steel) {
    disk(m,x,y,z,r,1.65,12,front);
    const a=mesh(new THREE.BoxGeometry(r*1.58,r*.32,.2),iron,x,y+(front?0:1.62),z+(front?1.62:0));
    a.rotation.set(front?0:-pi/2,0,.033*x+.27*y);
  }
  function relief(s,m,x,y,z,d,b=.95,horizontal=false) {
    const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:4});
    g.translate(0,0,b);
    if(horizontal) g.rotateX(-pi/2);
    return mesh(g,m,x,y,z);
  }
  function plinth(m,y,w,d,h,r,b=1.6) {
    const s=new THREE.Shape();
    const a=w/2-r,c=d/2-r;
    s.moveTo(-a,-d/2);s.absarc(a,-c,r,-pi/2,0);s.absarc(a,c,r,0,pi/2);
    s.absarc(-a,c,r,pi/2,pi);s.absarc(-a,-c,r,pi,pi*1.5);s.closePath();
    return relief(s,m,0,y,0,h,b,true);
  }

  // Stepped cast base with hollow foot pads and an inlaid bright edge.
  for(const x of [-128,128]) for(const z of [-45,45]){
    cyl(black,x,0,z,13,5);
    disk(bronze,x,4,z,15,5,18,false);
    cyl(bronze,x,27,z,6.5,1.6,20);
    screw(x,28.5,z,4.5,false,leaf);
  }
  plinth(japan,8,308,138,10,22,2.6);
  plinth(leaf,17,305,135,3,20,.7);
  plinth(japan,20,300,130,8,18,2.8);
  plinth(edge,27,288,118,1.6,15,.45);
  plinth(japan,28,283,113,1.8,14,.45);
  // Winding box. A two-piece brass shell surrounds the spring drum.
  box(bronze,-36,33,-6,145,8,95,2);
  box(leaf,-36,38,-6,138,4,88,1.4);
  box(brass,-36,86,-6,128,96,81,4);
  box(japan,-36,86,34,117,84,6,3);
  box(leaf,-36,86,37,110,76,3,1);
  box(brass,-36,86,39,106,72,2.5,.95);
  box(japan,-36,86,-47,117,84,5,2);
  box(bronze,-36,134,-6,134,6,85,1.6);
  box(brass,-36,137,-6,136,3,87,1.1);
  box(japan,-36,138.5,-6,125,1.5,77,.7);
  disk(brass,-43,83,-53,25,4,28);
  disk(iron,-43,83,-55,22,3,28);
  disk(leaf,-43,83,-58,9,4,8);
  cyl(iron,-43,83,-59,4,2,12,true);
  for(const x of [-83,11]) for(const y of [56,116]) {
    screw(x,y,40,3.2);
    disk(leaf,x,y,-51,3.5,2,12);
  }
  for(const x of [-97,25]) for(const z of [-43,29]) screw(x,39.85,z,3,false);
  // Depth gauge perforations in the side panel.
  box(bronze,-100,85,-8,4,72,58,1.8);
  box(japan,-102,85,-8,3,67,53,1.4);
  for(let i=0;i<6;i++) box(black,-103.4,64+i*8,-8,1.5,3.5,35,1.1);
  // Winding crank and inset spring cover.
  disk(bronze,-43,83,40,31,4,40);
  disk(leaf,-43,83,43,28.5,4,40);
  disk(japan,-43,83,46,25,4,40);
  ring(brass,-43,83,49,22,1.8,1.7,40);
  for(let i=0;i<3;i++){
    const t=i*2*pi/3;
    screw(-43+Math.cos(t)*18,83+Math.sin(t)*18,49.8,2.5,true,leaf);
  }
  disk(brass,-43,83,49,11,8);
  disk(steel,-43,83,56,7,9,8);
  box(leaf,-28,75,66,42,11,6,2.2).rotation.z=-.49;
  disk(brass,-43,83,63,9,8);
  screw(-43,83,71,5);
  spin(black,-12,66.6,68,[[0,0],[6,0],[7,2],[6,5],[5,8],[5.7,17],[7.2,20],[7.2,24],[6,26],[0,26]]);
  screw(-12,66.6,94,3.2,true,leaf);
  disk(bronze,7,85,40,6,5);
  box(steel,12,90,46,20,6,4,1.8).rotation.z=.74;
  disk(black,19,96,44,5,6);
  screw(7,85,48,3);
  
  // The pierced cast-iron arm carries a cantilevered spindle.
  const arm=new THREE.Shape();
  arm.moveTo(-66,137); arm.lineTo(-63,148);
  arm.bezierCurveTo(-31,154,-25,211,46,257);
  arm.lineTo(67,236);
  arm.bezierCurveTo(12,219,2,161,19,149);
  arm.lineTo(20,137); arm.closePath();
  const slot=new THREE.Path();
  slot.moveTo(-41,150);slot.bezierCurveTo(-19,175,-11,200,19,220);
  slot.bezierCurveTo(1,193,-1,164,-1,150);slot.closePath();arm.holes.push(slot);
  relief(arm,japan,0,0,-25,17,2);
  box(edge,-22,143,-16,97,9,29,2);
  for(const x of [-61,16]) screw(x,147,-16,4,false,leaf);
  const rx=54,ry=247;
  disk(japan,rx,ry,-31,20,31,32);
  disk(brass,rx,ry,-36,13,8);
  disk(steel,rx,ry,-41,9,6,8);
  disk(bronze,rx,ry,-4,14,37);
  // Strip drawn from underneath the reel to the inking and feed wheels.
  const zTape=57;
  disk(paper,rx,ry,46,76.5,22,64);
  for(const z of [45.8,67.8]){
    for(const r of [38,48,60,66,72]) {
    const g=new THREE.RingGeometry(r-.65,r,40);
      if(z<60) g.rotateY(pi);
      mesh(g,edges,rx,ry,z+(z<60?0:.4));
    }
  }
  for(const z of [38,69]){
    const front=z===69;
    ring(front?japan:brass,rx,ry,z,91,10,7,52);
    ring(leaf,rx,ry,front?z+6.4:z-1,89.8,2.3,1.9,52);
    for(let i=0;i<5;i++) {
      const t=i*2*pi/5+.32;
      const s=new THREE.Shape();
      s.moveTo(-10,12); s.quadraticCurveTo(-4,51,-7,76);
      s.lineTo(-12,83); s.lineTo(12,83); s.lineTo(7,76);
      s.quadraticCurveTo(4,51,10,12); s.closePath();
      relief(s,front?japan:brass,rx,ry,z,6.6,1.1).rotation.z=t;
      if(front) {
        box(edge,rx-47*Math.sin(t),ry+47*Math.cos(t),z+6.6,3.5,53,1.8,.8).rotation.z=t;
        screw(rx-85*Math.sin(t),ry+85*Math.cos(t),z+6.95,2.7,true,leaf);
      }
    }
    disk(front?japan:brass,rx,ry,z-.5,21,9,28);
  }
  disk(brass,rx,ry,76,16,7,28);
  disk(leaf,rx,ry,82,11.5,6,8);
  disk(steel,rx,ry,87,7,4);
  screw(rx,ry,91,4.5,true,brass);
  cyl(bronze,rx,ry,30,11,9,22,true);

  // Twin electromagnets, armature and inking wheel.
  box(bronze,90,33,6,104,7,60,2);
  box(japan,90,38,6,102,6,58,1.5);
  for(const x of [65,113]) {
    disk(brass,x,41,6,23,5,24,false);
    disk(black,x,45,6,22,5,24,false);
    const p=[[0,0],[18.5,0]];
    for(let i=0;i<15;i++) p.push([19.5,i*3+.6],[19.5,i*3+2.4],[18.5,(i+1)*3]);
    p.push([0,45]);
    spin(red,x,49,6,p,18,false);
    disk(black,x,94,6,22.2,5,24,false);
    disk(leaf,x,98,6,21.8,3,24,false);
    disk(iron,x,101,6,12,4,18,false);
    screw(x,40.8,30,3,false,brass);
    disk(black,x,30,-39,10,5,16,false);
    disk(brass,x,35,-39,6,17,16,false);
    disk(leaf,x,48,-39,8,6,12,false);
    screw(x,54,-39,3,false);
    const wire=new THREE.CatmullRomCurve3([[x,43,-39],[x+5,49,-29],[x+5,52,-21],[x,54,-12]].map(a=>new V(...a)));
    mesh(new THREE.TubeGeometry(wire,10,2,6),black);
  }
  box(iron,81,112,6,112,10,17,2);
  box(leaf,81,118,6,119,4,11,1.7);
  box(brass,139,86,6,8,93,23,2);
  box(brass,130,131,6,25,8,21,2);
  cyl(steel,123,121,6,3.4,26);
  disk(leaf,123,136,6,7.2,6,10,false);
  screw(123,146,6,3,false);
  for(const x of [65,113]) screw(x,120,6,3,false);
  cyl(bronze,28,112,6,7,49,18,true);
  disk(steel,28,112,50,9,9);
  screw(28,112,59,5,true,brass);
  box(brass,15,122.5,46,38,9,7,2).rotation.z=-.7;
  // Rollers are supported at the back of the feed table.
  box(japan,-54,147,29,22,37,15,3);
  for(const [x,y,r,m] of [[-54,132,11,black],[-54,155,11,steel],[2,132,11,ink]]) {
    cyl(bronze,x,y,28,4,47,12,true);
    disk(m,x,y,44,r,26.5,20);
    disk(brass,x,y,70,r*.86,3.6,18);
    screw(x,y,74.5,4.1);
  }
  box(bronze,-91,140,50,52,4,35,1.3);
  for(const x of [-110,-73]) box(leaf,x,139,53,5,8,37,1.5);
  // A twisted, curling paper ribbon. Each ink impression follows the surface.
  const path=new THREE.CatmullRomCurve3([
    [84,177,zTape],[62,171,zTape],[25,156,zTape],[2,143.6,zTape],
    [-54,143.6,zTape],[-99,145,zTape],[-144,139,60],
    [-169,120,68],[-180,79,77],[-164,46,96],[-138,36,115]
  ].map(a=>new V(...a)));
  const at=(t,w,h)=>{
    const p=path.getPointAt(t),dir=path.getTangentAt(t);
    const side=new V(0,0,1);
    side.addScaledVector(dir,-side.dot(dir)).normalize();
    side.applyAxisAngle(dir,-1.45*THREE.MathUtils.smoothstep(t,.5,.84));
    return p.addScaledVector(side,w).addScaledVector(dir.cross(side),h).toArray();
  };
  function strip(m,start,end,width,h,n) {
    const p=[],idx=[];
    for(let i=0;i<=n;i++) {
      const t=start+(end-start)*i/n;
      p.push(...at(t,-width,h),...at(t,width,h));
      const k=i*2;
      if(i<n) idx.push(k,k+2,k+1,k+1,k+2,k+3);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(idx);g.computeVertexNormals();mesh(g,m);
  }
  paper.side=ink.side=THREE.DoubleSide;
  strip(paper,0,1,11,0,78);
  let s=.264;
  for(const l of [1,3,1,1,3,3,1,3,1,1,1,3,1,3,3,1,1,1,3,3,1,3]) {
    const d=.011*l;
    if(s+d>.992) break;
    strip(ink,s,s+d,2.3,.33,1+l);
    s+=d+.012+(s>.42&&Math.floor(s*100)%3===0?.018:0);
  }
  const center=new THREE.Box3().setFromObject(root,true).getCenter(new V());
  for(const child of root.children){
    child.position.x-=center.x*1000;
    child.position.z-=center.z*1000;
  }
  return root;
}
