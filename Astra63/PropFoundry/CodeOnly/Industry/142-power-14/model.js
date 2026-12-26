import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.53,.60,1];

function finish(wood){
  const c=document.createElement('canvas');
  c.width=512; c.height=256;
  const p=c.getContext('2d'), data=p.createImageData(c.width,c.height);
  let s=812534;
  function grit(){ s=(1664525*s+1013904223)>>>0;return s/4294967296-.5; }
  for(let i=0;i<c.width*c.height;i++){
    const u=(i%512)*Math.PI/256, v=Math.floor(i/512)*Math.PI/128;
    const a=u*11+1.7*Math.sin(2*u+v)+.56*Math.sin(7*u+v*3);
    const g=wood?
      12*Math.sin(a)+3*Math.sin(7*a)+9*Math.sin(u*3+Math.sin(v))+grit()*13 :
      5*Math.sin(u*2+Math.sin(v*4))+3*Math.sin(v*41+Math.sin(u))+grit()*15;
    data.data.set(wood?[125+g,47+g*.55,26+g*.3,255]:[213+g,111+g*1.4,64+g,255],4*i);
  }
  p.putImageData(data,0,0);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}

export function createProp(){
  // All the fittings are dimensioned in millimetres. The arm pivots about the Z axis.
  const out=new THREE.Group(),batches=new Map(), half=Math.PI*.5;
  const material=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const insulator=material('Warm salt glazed porcelain',0xd5c9ad,.285);
  const ferric=material('Baked Brunswick green finish',0x1c4941,.315,.3);
  const trim=material('Rubbed green enamel edges',0x477264,.34,.26);
  const shadow=material('Vulcanized fiber spacers',0x292826,.54);
  const steel=material('Nickel plated thread',0xb5b9b9,.285,.84);
  const brass=material('Mellow spun brass',0xdfac58,.29,.78);
  const old=material('Brass with tarnish in the joints',0x805233,.405,.64);
  const copper=material('Forged copper',0xc26a42,.31,.78);
  const blade=material('Burnished copper knife',0xffffff,.278,.78,finish(false));
  const bare=material('Bright copper edges',0xe68a58,.238,.72);
  const red=material('Vermilion lacquer',0xa22e1f,.27,.23);
  const maple=material('Polished rosewood',0xffffff,.255,.09,finish(true));
  function put(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function extrude(s,d,b=0){
    return new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:8}).translate(0,0,b-d/2);
  }
  function box(m,x,y,z,w,h,d,b=0){
    put(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function lathe(p,n=28){
    return new THREE.LatheGeometry(p.map(([r,y])=>new THREE.Vector2(r,y)),n);
  }
  function post(m,x,y,z,p,n=28){put(m,lathe(p,n),x,y,z);}
  function disc(m,x,y,z,r,h,n=20){
    put(m,new THREE.CylinderGeometry(r,r,h,n),x,y+h/2,z);
  }
  function slab(m,w,d,y,h,r,b){
    const s=new THREE.Shape(), x=w/2-b, z=d/2-b;
    s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);
    s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);
    s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);
    put(m,extrude(s,h,b).rotateX(-half),0,y+h/2,0);
  }
  function screw(x,y,z,r,k){
    disc(old,x,y,z,r*1.34,1.8,16);
    post(brass,x,y+1.6,z,[[r,0],[r,2.25],[.78*r,3.75],[0,3.75]],18);
    put(shadow,new THREE.BoxGeometry(1.32*r,.24,1.35).rotateY(k),x,y+5.4,z);
  }
  // Recessed ceramic contact table, glazed fillets and a rounded cast mounting shoe.
  slab(shadow,345,135,0,4,15,1.1);
  slab(ferric,352,142,3,13,17,2.7);
  slab(trim,345,135,14,4,16,1.3);
  slab(ferric,338,128,17,9,15,2);
  slab(brass,335,125,25,2.3,14,.62);
  slab(shadow,329,119,27,4,14,1);
  slab(insulator,326,116,30,9,13,2.2);
  slab(insulator,318,108,37,14,12,3.6);
  for(const side of [-1,1]){
    for(const z of [-39,39]){
      const x=side*141;
      disc(old,x,50.9,z,8,1.1);
      disc(steel,x,52,z,6.4,2.8);
      put(shadow,new THREE.BoxGeometry(8.5,.35,1.9).rotateY(side*.61+.02*z),x,54.8,z);
    }
    const x=side*92;
    box(old,x,52.5,0,102,3.8,66,1.4);
    box(copper,x,58.6,0,100,9,64,2.1);
    box(bare,x,63,0,98,1.6,62,.6);
    for(const sign of [-1,1]){
      screw(side*54,63.7,sign*20.5,6.1,sign*.5+side*1.8);
    }
  }
  // Each line terminal has a transverse wire bore and a knurled clamping screw.
  for(const sign of [-1,1]){
    const x=sign*123;
    post(old,x,63.8,0,[[18,0],[18,3.2],[15,5],[0,5]]);
    disc(sign>0?shadow:red,x,68,0,16.5,4.2);
    const s=new THREE.Shape();
    s.moveTo(-11,0);s.lineTo(11,0);s.lineTo(11,18);s.lineTo(8,21);s.lineTo(-8,21);s.lineTo(-11,18);s.closePath();
    const bore=new THREE.Path();
    bore.absarc(0,10.5,6.4,0,2*Math.PI,true);s.holes.push(bore);
    put(brass,extrude(s,22,.95),x,72,0);
    disc(old,x,93,0,12.8,2);
    disc(steel,x,94,0,6.6,10,14);
    for(let j=0;j<4;j++)disc(old,x,96+j*1.8,0,7,.63,14);
    post(brass,x,103,0,[[0,0],[13.2,0],[15.1,2],[15.1,11],[13,13],[0,13]],28);
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12;
      put(old,new THREE.BoxGeometry(.82,7,1.03).rotateY(a),x+15*Math.sin(a),109.3,15*Math.cos(a));
    }
    disc(old,x,116,0,7.7,.65);
    disc(steel,x,116.6,0,5.6,.6);
    box(shadow,x,117.2,0,7.7,.3,1.4);
  }
  // Contact springs are folded from strip. Their flared mouths guide the knife.
  for(const side of [-1,1]){
    const s=new THREE.Shape();
    s.moveTo(6,69);s.lineTo(6,108);
    s.quadraticCurveTo(6,117,16,127);s.lineTo(21,123);
    s.quadraticCurveTo(13,112,13,107);s.lineTo(13,80);
    s.quadraticCurveTo(13,72,20,72);s.lineTo(29,72);s.lineTo(29,65);
    s.lineTo(11,65);s.quadraticCurveTo(6,65,6,69);
    put(copper,extrude(s,37,.95).rotateY(-side*half),-77,0,0);
    // Polished lips and heel fasteners
    put(bare,new RoundedBoxGeometry(37.8,4,7.9,1,1).rotateX(-side*.64),-77,124.3,18.2*side);
    screw(-77,72.8,22.5*side,5.2,.36*side);
    box(bare,-77,94.5,side*13.9,32,3.3,1.3,.5);
  }
  // Split raised fulcrum with captive pin and opposing lock nuts.
  for(const side of [-1,1]){
    const s=new THREE.Shape();
    s.moveTo(-21,69);s.lineTo(21,69);s.lineTo(17.5,105);
    s.absarc(0,105,17.5,0,Math.PI,false);s.lineTo(-21,69);
    put(copper,extrude(s,11,1.35),77,0,side*11);
    box(copper,77,68.6,side*17.5,44,10.5,22,2.3);
    const axle=(m,z,r,h,n)=>put(m,new THREE.CylinderGeometry(r,r,h,n).rotateX(half),77,105,side*(z+h/2));
    axle(old,16,14.5,2.3,24);
    axle(brass,18,13.4,3.9,24);
    axle(steel,21.8,9,6.5,6);
    axle(old,28.25,6.1,.9,14);
    axle(brass,29,4.8,1.3,14);
    put(shadow,new THREE.BoxGeometry(6.9,1.38,.4).rotateZ(.61),77,105,side*30.37);
    for(const x of [65,89])screw(x,73.5,side*22.9,4.5,.6*side);
  }
  // Clearance above the jaws exposes the worn contact section and the hinge.
  const theta=.605;
  function arm(m,g,x=0,y=0,z=0){put(m,g.translate(x,y,z).rotateZ(-theta),77,105,0);}
  const edge=new THREE.Shape();
  edge.moveTo(0,16);edge.lineTo(-168,16);edge.lineTo(-178,11);edge.lineTo(-186,11);
  edge.lineTo(-186,-11);edge.lineTo(-178,-11);edge.lineTo(-168,-16);edge.lineTo(0,-16);
  edge.absarc(0,0,16,-half,half,false);
  const strip=extrude(edge,10,.94);
  const xyz=strip.getAttribute('position');
  for(let i=0;i<xyz.count;i++)strip.attributes.uv.setXY(i,(xyz.getX(i)+190)/210,(xyz.getY(i)+20)/40);
  arm(blade,strip);
  for(const side of [-1,1]){
    for(const edge of [-1,1])arm(bare,new THREE.BoxGeometry(159,1.93,.26),-84,edge*14.9,side*5);
    arm(bare,new THREE.BoxGeometry(32,30,.16),-151,0,side*5);
    for(const x of [-137,-141,-158])arm(copper,new THREE.BoxGeometry(.55,28,.12),x,0,side*5.13);
  }
  // Longitudinal grain follows the turned grip. A narrow brass ferrule is cross-pinned.
  function grip(m,p,n){arm(m,lathe(p,n).rotateZ(half));}
  grip(old,[[0,175],[16,175],[18,178],[18,185],[15,188],[0,188]],32);
  grip(brass,[[16,177],[19,179],[19,182],[16,185],[16,198],[14,201],[0,201]],32);
  grip(shadow,[[14,198],[18,201],[18,205],[15,208]],32);
  grip(maple,[[15,204],[20,206],[21,210],[20,214],[17,217],[15,224],[15,232],
    [16.4,243],[20.5,260],[23,269],[23,277],[21.8,282],[18,287],[10,290],[0,290]],36);
  grip(brass,[[20,209],[21.7,210],[21.7,212],[20,213]],32);
  grip(old,[[22.4,271],[23.5,272],[23.5,276],[22.5,277]],32);
  grip(brass,[[23,272],[24,273],[24,275],[23,276]],32);
  grip(brass,[[9,289],[10,290],[9,293],[0,293]],22);
  for(const side of [-1,1]){
    arm(old,new THREE.CylinderGeometry(4.6,4.6,3,16).rotateX(half),-192,0,side*15.5);
    arm(steel,new THREE.CylinderGeometry(3.4,3.4,2,16).rotateX(half),-192,0,side*16.6);
  }
  for(const [m,parts] of batches) {
    const g=mergeGeometries(parts);
    g.scale(.001,.001,.001);
    out.add(new THREE.Mesh(g,m));
  }
  return out;
}
