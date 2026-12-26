import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// A small cast gas stop-box cover. Set the underside 90 mm below street grade.
// The hinge is at -Z and the lifting key enters from the +Z curb side.
export const view=[.42,1.52,1];

export function createProp() {
  const root=new THREE.Group(); root.scale.setScalar(.001);
  const TAU=Math.PI*2;
  function metal(name,color,metalness,roughness,flatShading=false) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,flatShading,vertexColors:true});
  }
  const body=metal('Blued cast iron socket',0x435158,.62,.54);
  const border=metal('Scuffed iron frame',0x788488,.62,.43);
  const edge=metal('Burnished tread edges',0x96a1a0,.68,.4);
  const cover=metal('Storm blue iron valve lid',0x4d666c,.56,.53);
  const ox=metal('Oxide in the rebate',0x824c32,.39,.66);
  const seam=metal('Deep iron recesses',0x212c30,.34,.63);
  const bronze=metal('Aged bronze fittings',0xb07d43,.66,.42);
  const worn=metal('Worn golden brass',0xeab965,.71,.33);
  const bolt=metal('Phosphor bronze slotted bolts',0xd5a562,.72,.36,true);
  const verde=metal('Old verdigris medallion',0x285559,.53,.51);
  const copper=metal('Copper flame relief',0xdb7638,.64,.32);

  function node(parent,x=0,y=0,z=0,a=0) {
    const g=new THREE.Group();
    g.position.set(x,y,z);g.rotation.y=a;parent.add(g);return g;
  }
  function put(parent,geo,m,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geo,m);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const tile=(p,m,x,y,z,w,h,d,b=1.5)=>put(p,new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  function turn(g,m,profile,n=56) {
    return put(g,new THREE.LatheGeometry(profile.map(t=>new THREE.Vector2(...t)),n),m);
  }
  function ring(g,m,h,r,w,t,b,n=56) {
    return turn(g,m,[[r-w,h],[r,h],[r,h+t-b],[r-b,h+t],[r-w+b,h+t],[r-w,h+t-b],[r-w,h]],n);
  }
  function slab(g,m,shape,y,d,b,x=0,z=0,steps=1){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSegments:steps,bevelSize:b,bevelThickness:b,curveSegments:8});
    geo.rotateX(-Math.PI/2);
    return put(g,geo,m,x,y,z);
  }
  function contour(pts) {
    const sh=new THREE.Shape();
    pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();return sh;
  }
  function frame(half,clip) {
    const a=half, b=half-clip;
    return contour([[-a,-b],[-b,-a],[b,-a],[a,-b],[a,b],[b,a],[-b,a],[-a,b]]);
  }
  function circle(r){
    const path=new THREE.Shape();
    path.absarc(0,0,r,0,TAU,false);return path;
  }
  function slot(x,y,w,h,r){
    const path=new THREE.Shape();
    const l=x-w/2, b=y-h/2, t=y+h/2, a=x+w/2;
    path.moveTo(l+r,b);path.lineTo(a-r,b);path.quadraticCurveTo(a,b,a,b+r);
    path.lineTo(a,t-r);path.quadraticCurveTo(a,t,a-r,t);path.lineTo(l+r,t);
    path.quadraticCurveTo(l,t,l,t-r);path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b);return path;
  }

  // The underside has an open neck and eight triangular anti-rotation webs.
  turn(root,body,[[152,0],[180,0],[185,4],[185,13],[180,17],[176,18],[176,51],[156,59],[151,54],[151,3],[152,0]]);
  ring(root,ox,17,178,7,8,2);
  turn(root,body,[[157,33],[200,38],[203,43],[203,49],[151,53],[157,33]]);
  for(let i=0;i<8;i++){
    const foot=node(root,0,0,0,i*TAU/8);
    const web=slab(foot,border,contour([[0,0],[28,27],[28,39],[0,39]]),0,10,1.8);
    web.rotation.set(Math.PI/2,0,Math.PI/2);
    web.position.set(5,10,174);
  }

  // Clipped iron surround with a continuous rolled lip and a separate circular seat.
  const foundation=frame(203,64); foundation.holes.push(circle(149));
  slab(root,body,foundation,44,20,3,0,0,2);
  const apron=frame(201,63);apron.holes.push(circle(173));
  slab(root,border,apron,64,12,3.5,0,0,2);
  const rim=frame(204,65);rim.holes.push(frame(193,59));
  slab(root,border,rim,72,9,2.5,0,0,2);
  const line=frame(190,57);line.holes.push(frame(187,55));
  slab(root,ox,line,78,1.5,.5);
  ring(root,seam,60,178,32,11,1.5);
  ring(root,ox,68,173,9,9,2);
  ring(root,body,74,183,12,9,2);
  ring(root,edge,80,181,7,5,1.4);

  // Bronze slotted heads in deep countersinks at the four clipped corners.
  for(const sx of [-1,1]) for(const sz of [-1,1]) {
    const corner=node(root,sx*146,0,sz*146,sx*1.3+sz*.7);
    ring(corner,body,75,23,10,8,1.8,24);
    turn(corner,seam,[[0,79],[17,79],[17,82],[0,82]],24);
    turn(corner,bolt,[[0,81],[14.6,81],[14.6,84],[12,86.7],[0,86.7]],12);
    tile(corner,seam,0,86.65,0,21,1.1,3.8,.55);
    tile(corner,worn,0,86.82,2.1,18,.6,.6,.2);
  }
  for(let i=0;i<4;i++) {
    const side=node(root,0,0,0,i*Math.PI/2);
    for(const s of [-1,1]) {
      const rib=contour([[45*s,-183],[98*s,-182],[106*s,-160],[91*s,-161],[76*s,-169]]);
      slab(side,body,rib,78,2,1.5);
      const pad=node(side,122*s,0,173,s*.75);
      tile(pad,edge,0,81,0,12,6,20,2);
      const below=node(side,0,54,205);
      tile(below,body,s*123,0,0,25,22,9,3);
    }
  }

  // The lid lifts as one piece. The front socket is cut through its thickness.
  const lid=circle(162);
  lid.holes.push(slot(0,-123,62,21,6));
  slab(root,cover,lid,57,17,2.6,0,0,2);
  turn(root,body,[[161,54],[165,54],[167,61],[167,76],[163,81],[154,81],[153,75],[159,74],[161,54]]);
  ring(root,edge,78,165,8,5.5,1.5);
  ring(root,seam,75,154,5,2.2,.5);
  ring(root,border,76,149,5,4,1);
  const pickup=slot(0,-123,79,35,9);
  pickup.holes.push(slot(0,-123,60,20,5));
  slab(root,border,pickup,76,6,1.8);
  const keyWell=slot(0,-123,62,22,6);
  slab(root,seam,keyWell,55,2,1);
  tile(root,ox,0,64,123,35,11,8,2);
  tile(root,bronze,0,73,123,34,7,9,2);

  // Diamond tread with broad, worn top flats and tapered flanks.
  for(let i=0;i<20;i++){
    if(i===0 || i===1 || i===19 || i===10) continue;
    const spoke=node(root,0,0,0,i*TAU/20);
    const kite=contour([[-13,-109],[-2,-88],[2,-88],[13,-109],[4,-135],[-3,-135]]);
    slab(spoke,border,kite,76,5,1.65);
    const cap=contour([[-10,-109],[0,-93],[10,-109],[0,-131]]);
    slab(spoke,edge,cap,82,1,.5);
  }
  for(let i=0;i<20;i++) {
    if(i===0||i===19||i===9||i===10)continue;
    const spoke=node(root,0,0,0,(i+.5)*TAU/20);
    const mark=contour([[-5,-133],[0,-120],[5,-133],[0,-140]]);
    slab(spoke,border,mark,76,4,1.5);
  }
  for(const a of [-.41,.41]){
    const spoke=node(root,0,0,0,a);
    tile(spoke,border,0,80,115,14,10,48,4);
  }

  // Small crescent patches of exposed older metal at the two mating edges.
  for(const [r,y,w] of [[155,81.12,1.7],[168,77.2,2.3],[182,82.7,.9]]) {
    for(let i=0;i<18;i++) {
      const a=1.26*r+i*.349+.106*Math.sin(32*i+r);
      const l=3.7+8*(.5+.5*Math.cos(43*i+r));
      const stripe=node(root,0,0,0,a);
      const arc=contour([[-l,r],[-.4*l,r+.8*w],[l,r+.3*w],[.26*l,r-.65*w],[-.12*l,r-.22*w]]);
      slab(stripe,i%4?ox:body,arc,y-.3,.5,0);
    }
  }

  // Pin and interleaved lugs bridge the lid and its frame at the back.
  const hinge=node(root,0,78,-161);
  const axis=node(hinge);axis.rotation.z=-Math.PI/2;
  turn(axis,bronze,[[0,-56],[6,-56],[8,-53],[8,53],[6,56],[0,56]],16);
  for(const x of [-35,0,35]) {
    const barrel=node(axis,0,x,0);
    const l=x===0?18:13;
    turn(barrel,x?body:border,[[0,-l],[10,-l],[12,-l+2],[12,l-2],[10,l],[0,l]],20);
    tile(hinge,x?body:border,x,-1,x?-11:13,l*2-3,16,26,4);
    if(x)ring(axis,bronze,x-14,11,4,3,.7,16);
  }
  tile(hinge,border,0,1,30,35,11,34,4);
  turn(node(hinge,0,0,35),bolt,[[0,2],[8,2],[8,6],[6,8],[0,8]],8);

  // Gas main emblem: burner tube and two-tone flame cast into a recessed bronze boss.
  ring(root,body,76,84,14,7,2);
  ring(root,bronze,80,80,7,5,1);
  ring(root,worn,82,78,3,3,.8);
  turn(root,verde,[[0,75],[74,75],[73,79],[68,80],[0,80]],48);
  ring(root,bronze,79,68,2,2,.5);
  const fire=new THREE.Shape();
  fire.moveTo(0,-15);
  fire.bezierCurveTo(-24,-14,-39,8,-25,28);
  fire.quadraticCurveTo(-23,16,-17,16);
  fire.bezierCurveTo(-20,34,0,38,-4,57);
  fire.bezierCurveTo(9,48,19,33,14,19);
  fire.quadraticCurveTo(23,23,22,35);
  fire.bezierCurveTo(44,9,22,-14,0,-15);
  slab(root,copper,fire,80,4,1.7);
  const tongue=new THREE.Shape();
  tongue.moveTo(0,-13);tongue.bezierCurveTo(-18,-10,-9,6,3,23);
  tongue.bezierCurveTo(4,8,23,-5,0,-13);
  slab(root,worn,tongue,85,2.5,1);
  const burner=contour([[-21,-22],[21,-22],[12,-33],[9,-37],[9,-50],[-9,-50],[-9,-37],[-12,-33]]);
  slab(root,bronze,burner,80,5,1);
  tile(root,worn,0,85,22,48,7,7,2);
  tile(root,worn,0,85,49,39,7,7,2);
  for(const d of [-1,1]){
    const screw=node(root,d*56,0,0,d*.32);
    turn(screw,bronze,[[0,80],[6,80],[6,83],[5,85],[0,85]],16);
    tile(screw,seam,0,85,0,7,.5,1.5,.2);
  }

  // Fixed, locally varying rust stains and high points polished by cart wheels.
  root.updateMatrixWorld(true);
  const p=new THREE.Vector3();
  root.traverse(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position,c=[];
    const ferrous=[body,cover,border,edge].includes(o.material);
    for(let i=0;i<a.count;i++) {
      p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).multiplyScalar(1000);
      const {x,y,z}=p,r=Math.hypot(x,z);
      const wave=Math.cos(x*.056-z*.034)*Math.sin(z*.058+y*.05);
      const grain=Math.sin(.83*x+z*.59+1.46*y)*Math.sin(.39*z-.99*x);
      const s=.91+.084*wave+.06*grain;
      if(!ferrous){c.push(s,s*.99,s*.97);continue;}
      const high=THREE.MathUtils.clamp((y-76)/8,0,1);
      const rust=THREE.MathUtils.clamp(.3*wave+.22*grain+.13*Math.cos(.17*r)+.19-high*.16,0,.65);
      const k=s*(.73+.29*high);
      c.push(k*(1+.94*rust),k*(1-.38*rust),k*(1-.74*rust));
    }
    o.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  });
  return root;
}
