import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.88,.485,1];

export function createProp() {
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  const pi=Math.PI;
  const V=(...a)=>new THREE.Vector3(...a);
  function material(name,color,metalness,roughness,rest={}) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...rest});
  }
  const gold=material('Lacquered brass',0xd59a4d,.74,.275);
  const warm=material('Drawn yellow brass',0xf5c573,.78,.29);
  const honey=material('Patinated brass casting',0xaf7036,.67,.37);
  const dark=material('Bronze recess',0x6d4329,.71,.36);
  const iron=material('Black teal japanned iron',0x193238,.49,.28);
  const black=material('Vulcanite lens cell',0x272729,.22,.38);
  const steel=material('Tempered spring steel',0x95a6ad,.79,.28);
  const glass=material('Coated optical glass',0x196476,.34,.115);
  const silver=material('Silvered plane mirror',0xb4dfdf,.6,.09);
  const slide=material('Pale glass specimen slide',0xabdadc,.07,.19,{transparent:true,opacity:.63});
  const specimen=material('Amber in balsam',0xad5132,.15,.33);
  // Maintain the optical axis across inclination. Pivot and the frame are in millimetres.
  const tilt=new THREE.Group(), assembly=new THREE.Group();
  tilt.position.set(0,91,-40);tilt.rotation.x=-.184;
  assembly.position.set(0,-91,40);root.add(tilt);tilt.add(assembly);

  function mesh(g,m,x=0,y=0,z=0,host=assembly) {
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);host.add(o);return o;
  }
  function lathe(m,p,x=0,y=0,z=32,n=28,host=assembly){
    return mesh(new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),n),m,x,y,z,host);
  }
  function box(m,x,y,z,w,h,d,r=.5,host=assembly) {
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,host);
  }
  function ring(m,r,t,y,z=32,host=assembly) {
    const o=mesh(new THREE.TorusGeometry(r,t,6,32),m,0,y,z,host);
    o.rotation.x=pi/2;return o;
  }
  function line(m,pts,r,n=16,host=assembly){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    return mesh(new THREE.TubeGeometry(curve,n,r,6,false),m,0,0,0,host);
  }
  function cast(shape,m,thick,b,y,host=assembly,side=false) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelThickness:b,
      bevelSize:b,bevelSegments:2,curveSegments:side?22:12});
    if(side){const item=mesh(g,m,thick/2,0,0,host);item.rotation.y=-pi/2;return item;}
    const item=mesh(g,m,0,y,0,host);item.rotation.x=pi/2;return item;
  }
  function spindle(m,profile,y,z,d=1,host=assembly,n=28){
    const item=lathe(m,profile,0,y,z,n,host);item.rotation.z=-d*pi/2;return item;
  }

  // Horseshoe foot with rolled corners and a fine brass line set into each shoulder.
  const foot=new THREE.Shape();
  foot.moveTo(-65,-24);
  foot.bezierCurveTo(-65,-104,65,-104,65,-24);
  foot.lineTo(68,79);foot.quadraticCurveTo(68,89,58,89);
  foot.lineTo(43,89);foot.quadraticCurveTo(34,89,34,80);foot.lineTo(31,2);
  foot.bezierCurveTo(31,-44,-31,-44,-31,2);
  foot.lineTo(-34,80);foot.quadraticCurveTo(-34,89,-43,89);
  foot.lineTo(-58,89);foot.quadraticCurveTo(-68,89,-68,79);foot.closePath();
  cast(foot,iron,13,3.2,19,root);
  for(const d of [-1,1]){
    line(gold,[[d*62,22.1,77],[d*61,22.1,48],[d*60,22.1,-16],[d*57,22.1,-43],[d*43,22.1,-61],
      [d*24,22.1,-72],[0,22.1,-75]],.89,22,root);
    for(const z of [-41,69])lathe(black,[[0,0],[10,0],[11,1],[11,5],[0,5]],d*(z>0?51:37),0,z,16,root);
    lathe(gold,[[0,22],[5.4,22],[5,23.3],[0,23.3]],d*50,0,74,14,root);
    box(dark,d*50,23.39,74,6,.22,1,0,root).rotation.y=.4;
    const x=d*33;
    lathe(honey,[[0,21],[16,21],[17,23],[17,27],[15,29],[13,32],[12,39],[10,60],[11,69],[14,74],[14,82],[0,89]],x,0,-40,24,root);
    lathe(warm,[[13,30],[15,31],[15,33],[12,34]],x,0,-40,24,root);
    lathe(dark,[[12,71],[15,73],[15,76],[12,77]],x,0,-40,24,root);
  }
  spindle(honey,[[0,-45],[14,-45],[17,-42],[17,42],[14,45],[0,45]],91,-40,1,root,32);
  for(const d of [-1,1]) {
    spindle(iron,[[0,43],[15,43],[16,46],[15,48],[0,48]],91,-40,d,root);
    spindle(warm,[[0,48],[11,48],[11,51],[9,52],[0,52]],91,-40,d,root);
    spindle(dark,[[0,52],[6.5,52],[6,55],[0,55]],91,-40,d,root,8);
    box(warm,d*55,91,-40,.65,8,1,0,root).rotation.x=.5;
  }

  const limb=new THREE.Shape();
  limb.moveTo(-50,81);limb.bezierCurveTo(-65,99,-89,140,-87,182);
  limb.bezierCurveTo(-86,225,-60,247,-30,249);
  limb.lineTo(-14,249);limb.lineTo(-14,218);
  limb.bezierCurveTo(-60,216,-67,173,-45,138);
  limb.lineTo(-20,122);limb.lineTo(-19,104);limb.lineTo(-35,84);limb.closePath();
  cast(limb,honey,23,2.3,0,assembly,true);
  for(const d of [-1,1]){
    const x=13.6*d;
    const edge=[[-52,101],[-67,133],[-76,173],[-70,202],[-52,225],[-31,234]];
    line(dark,edge.map(([z,y])=>[x,y,z]),5.5,28);
    line(gold,edge.map(([z,y])=>[x+4*d,y,z]),2.5,28);
  }
  // Condenser, rotating reflective mirror in its fork and the substage arm.
  box(iron,0,113,-12,34,14,58,2.3);
  line(honey,[[0,95,-40],[0,66,-30],[0,47,-13],[0,45,-2]],5.3,14);
  for(const d of [-1,1]) {
    line(gold,[[0,45,-2],[d*16,45,1],[d*26,45,12],[d*28,45,32]],3.2,12);
    spindle(warm,[[0,22],[4,22],[5,30],[4,33],[0,33]],45,32,d,assembly,16);
  }
  const mirror=new THREE.Group();assembly.add(mirror);mirror.position.set(0,45,32);mirror.rotation.x=.91;
  lathe(gold,[[0,-5],[18,-5],[23,-4],[25,-2],[25,3],[24,5],[22,5],[21,3],[0,3]],0,0,0,32,mirror);
  lathe(silver,[[0,3],[22,3],[22,4],[0,4]],0,0,0,32,mirror);
  lathe(iron,[[0,86],[12,86],[16,91],[16,98],[19,101],[20,107],[17,111],[18,117],[0,117]]);
  ring(warm,17,1.4,100);
  ring(gold,19.5,1,106);
  lathe(glass,[[0,84],[9,85],[11,86],[10,87],[0,87]],0,0,32,20);
  box(gold,24,104,32,19,2,5,.5);

  // Pierced mechanical stage, slide and two sprung retaining fingers.
  const table=new THREE.Shape();
  table.moveTo(-56,-25);table.lineTo(56,-25);table.lineTo(60,-20);
  table.lineTo(60,81);table.lineTo(55,86);table.lineTo(-55,86);table.lineTo(-60,81);
  table.lineTo(-60,-20);table.closePath();
  const iris=new THREE.Path();iris.absarc(0,32,13,0,pi*2,true);table.holes.push(iris);
  cast(table,iron,8,1.5,126);
  ring(gold,14,.8,127.5);
  box(slide,0,129,32,85,2.5,28,.45);
  lathe(specimen,[[0,130],[6.5,130],[6,130.5],[0,130.5]],0,0,32,16);
  box(slide,0,130.8,32,18,.42,17,0);
  for(const d of [-1,1]) {
    const x=d*40;
    lathe(warm,[[0,126],[5,126],[5,133],[4,135],[0,135]],x,0,-9,18);
    box(steel,d*35.5,132.1,11,6.5,1.65,47,.5).rotation.y=-d*.215;
    box(steel,d*30,131.5,37,5.7,1.3,10,.35).rotation.x=-.18;
    box(dark,x,135,-9,6,.5,1,0);
  }

  // Elevating rack, fine focus and large opposed, reeded coarse adjustment wheels.
  box(gold,0,235,-10,34,58,40,2);
  box(iron,0,235,10,25,82,7,1);
  box(honey,0,236,16,28,62,8,1.2);
  for(let i=0;i<17;i++)box(warm,0,199+4.5*i,8,27,1.7,3,0);
  lathe(dark,[[0,246],[9,246],[9,255],[6,258],[6,270],[0,270]],0,0,-37,20);
  lathe(warm,[[0,268],[12,268],[13,270],[13,276],[11,278],[0,278]],0,0,-37,24);
  spindle(dark,[[0,-45],[8,-45],[8,45],[0,45]],233,-23);
  for(const d of [-1,1]){
    spindle(honey,[[0,15],[14,15],[15,19],[14,24],[10,27],[9,37],[0,37]],233,-23,d);
    spindle(gold,[[0,33],[12,33],[16,36],[23,37],[25,39],[25,49],[23,51],[20,52],[18,50],[0,50]],233,-23,d);
    spindle(dark,[[0,50],[15,50],[15,51],[0,51]],233,-23,d);
    spindle(warm,[[0,50],[10,50],[11,52],[10,54],[7,55],[0,55]],233,-23,d,assembly,22);
    box(dark,d*55,233,-23,.55,10,1.5,0).rotation.x=.66;
    for(let j=0;j<32;j++){
      const a=j*pi/16;
      const k=box(warm,d*44,233+25*Math.cos(a),-23+25*Math.sin(a),9.5,1.05,1.9,0);
      k.rotation.x=a;
    }
  }

  // Telescoping optical tube and ocular with a dark eye cup.
  lathe(gold,[[0,188],[16,188],[19,193],[20,197],[20,274],[22,277],[22,284],[20,286],[0,286]],0,0,32,40);
  ring(dark,20,1,199);ring(warm,20,1.1,204);ring(warm,20,1,272);
  ring(dark,21.6,.8,282);
  lathe(warm,[[0,285],[15.6,285],[15.6,322],[17,324],[17,328],[0,328]],0,0,32,32);
  for(let j=0;j<12;j++)box(dark,0,289+j*2.65,47.6,j%4===0?8:4,.6,.3,0);
  lathe(black,[[0,326],[17,326],[18,329],[17,332],[14,333],[14,344],[19,347],[20,350],[20,353],
    [17,355],[10,355],[8,352],[0,352]]);
  ring(gold,14,.95,336);
  lathe(glass,[[0,352],[9,352],[7,354],[0,355]],0,0,32,24);
  // Triple revolving nosepiece with one objective indexed over the specimen.
  lathe(dark,[[0,174],[26,174],[27,176],[27,182],[21,187],[15,193],[0,193]],0,0,22,32);
  ring(warm,26.5,1.1,180,22);
  for(const i of [-1,0,1]){
    const lens=new THREE.Group();assembly.add(lens);
    lens.position.set(i*16.5,177,i?17:32);lens.rotation.z=i*.65;lens.rotation.x=i?.13:0;
    const length=i<0?25:i>0?30:39;
    lathe(gold,[[0,-length],[5,-length],[7,4-length],[7,-14],[10,-12],[10,-6],[9,-3],[9,1],[0,1]],0,0,0,20,lens);
    lathe(iron,[[0,-length-1],[5,-length-1],[7,-length+1],[7.4,-length+5],[6,-length+6],[0,-length+6]],0,0,0,16,lens);
    lathe(warm,[[9,-11],[10.6,-11],[10.6,-8],[9,-8]],0,0,0,16,lens);
    lathe(glass,[[0,-length-1.5],[4,-length-1],[0,-length]],0,0,0,16,lens);
  }
  return root;
}
