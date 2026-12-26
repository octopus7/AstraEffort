import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [-.62,.79,1];

// Table telegraph with a sprung straight key, circuit closer and open sounder.
// Dimensions below are in millimetres.
export function createProp() {
  const root = new THREE.Group();
  root.scale.setScalar(.001);
  const PI = Math.PI, V = THREE.Vector3;
  const mat = (name,color,metalness,roughness) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const brass = mat('Warm polished brass',0xc58a42,.69,.41);
  const gold = mat('Finger worn brass edges',0xeeb361,.71,.39);
  const bronze = mat('Oxidised bronze',0x936033,.65,.42);
  const black = mat('Turned black ebonite',0x1a2025,.12,.33);
  const slate = mat('Baked peacock enamel',0x174144,.24,.47);
  const steel = mat('Burnished nickel silver',0xb5bcbf,.77,.37);
  const iron = mat('Grey blued iron',0x51555b,.70,.4);
  const red = mat('Waxed crimson cotton',0x963d2d,.06,.57);
  const green = mat('Cloth insulated return wire',0x285559,.05,.61);
  const copper = mat('Shellacked copper winding',0xc86336,.63,.34);
  const walnut = mat('Quarter sawn walnut',0x985326,.03,.56);
  const trim = mat('Dark shellac edge',0x623221,.09,.46);
  const feet = mat('Baize pads',0x294338,.02,.84);

  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width=1024; c.height=512;
    const g=c.getContext('2d');
    g.fillStyle='#f4e5ca'; g.fillRect(0,0,c.width,c.height);
    let seed=217;
    const rnd=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296;
    for(let j=0;j<1750;j++) {
      const y=rnd()*560-20,x=rnd()*1240-275,d=rnd()*580+30;
      g.beginPath();
      for(let a=x;a<x+d;a+=8) {
        const f=y+5*Math.sin(a*.009+y*.023)+3*Math.sin(a*.016-y*.034);
        g.lineTo(a,f+1.2*Math.cos(a*.031+y*.1)+rnd());
      }
      g.strokeStyle=j%3?'#62260d':'#fffcec';
      g.lineWidth=.3+rnd()**5*5; g.globalAlpha=.055+rnd()*.125; g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;
    walnut.map=tex; trim.map=tex;
  }
  function add(geo,m,x=0,y=0,z=0) {
    const o = new THREE.Mesh(geo,m);
    o.position.set(x,y,z); root.add(o);
    return o;
  }
  function block(m,x,y,z,w,h,d,b=.75) {
    return add(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function turn(m,x,y,z,p,n=20) {
    return add(new THREE.LatheGeometry(p.map(([r,a])=>new THREE.Vector2(r,a)),n),m,x,y,z);
  }
  function disk(m,x,y,z,r,h,b=.5,n=16) {
    b=Math.min(b,h*.35,r*.25);
    return turn(m,x,y,z,[[0,0],[r-b,0],[r,b],[r,h-b],[r-b,h],[0,h]],n);
  }
  function rod(m,x,y,z,r,h,n=14) {
    return add(new THREE.CylinderGeometry(r,r,h,n),m,x,y+h/2,z);
  }
  function screw(m,x,y,z,r=3,angle=.35) {
    disk(m,x,y,z,r,1.3,.38,14);
    add(new THREE.BoxGeometry(r*1.53,.24,r*.30),iron,x,y+1.31,z).rotation.y=angle;
  }
  function nut(x,y,z,r,h,m=gold) {
    const a=add(new THREE.CylinderGeometry(r,r,h,36),m,x,y+h/2,z);
    const p=a.geometry.attributes.position;
    for(let i=0;i<p.count;i++) {
      const k=Math.round(Math.atan2(p.getX(i),p.getZ(i))*18/PI);
      if(k%2) p.setXYZ(i,.89*p.getX(i),p.getY(i),.89*p.getZ(i));
    }
    a.geometry.computeVertexNormals();
    rod(m,x,y-.4,z,r*.96,.68,22); rod(m,x,y+h-.28,z,r*.96,.68,22);
  }
  function wire(m,r,points,steps=28) {
    return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new V(...a))),steps,r,7),m);
  }
  function spring(x,y,z,r,h,turns) {
    const a=[];
    for(let i=0;i<=turns*10;i++) {
      const t=i*PI/5;
      a.push([x+Math.cos(t)*r,y+h*i/(turns*10),z+Math.sin(t)*r]);
    }
    wire(steel,.85,a,turns*10);
  }
  function outline(w,d,r) {
    const s=new THREE.Shape(),a=w/2-r,b=d/2-r;
    s.moveTo(-a,-d/2); s.absarc(a,-b,r,-PI/2,0);
    s.absarc(a,b,r,0,PI/2); s.absarc(-a,b,r,PI/2,PI);
    s.absarc(-a,-b,r,PI,3*PI/2); s.closePath(); return s;
  }
  function plate(m,x,y,z,w,h,d,r,b,hole) {
    const s=outline(w-b*2,d-b*2,r-b);
    if(hole) s.holes.push(outline(...hole));
    const g=new THREE.ExtrudeGeometry(s,{depth:h-b*2,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:5});
    g.rotateX(-PI/2);
    if(m.map) {
      const v=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<v.count;i++){
        uv.setXY(i,.5+v.getX(i)/w,(.5+v.getZ(i)/(d+h)+v.getY(i)/(d+h))*.92);
      }
    }
    return add(g,m,x,y+b,z);
  }

  // French-polished ogee board, inset brass fillet and countersunk fasteners.
  for(const i of [-1,1]) for(const k of [-1,1]){
    disk(feet,i*100,0,k*60,11,3);
    screw(bronze,i*108,24.8,k*69,3.4,i+.45*k);
  }
  plate(trim,0,3,0,246,7,168,14,2);
  plate(walnut,0,9,0,242,5,164,12,1);
  plate(brass,0,13,0,240,1.5,162,11,.22);
  plate(walnut,0,14,0,239,11,161,11,3.4);
  // Stationary magnet saddle.
  plate(bronze,-36,25,-36,150,3.7,60,10,.8);
  plate(slate,-36,28,-36,148,7,58,10,1.6);
  for(const x of [-101,29]) for(const z of [-55,-17]) screw(gold,x,34.8,z,2.7,x*.13+z*.03);
  for(const x of [-58,-12]) {
    const z=-36;
    disk(black,x,35,z,20.8,6,1);
    rod(bronze,x,40,z,19.6,1.8,24);
    const p=[[0,0],[17.7,0]];
    for(let i=0;i<20;i++) p.push([18.25,i*1.725+.42],[18.25,i*1.725+1.3],[17.58,(i+1)*1.725]);
    p.push([0,34.5]); turn(copper,x,41.5,z,p,20);
    rod(brass,x,75.5,z,19.6,1.7,24);
    disk(black,x,77,z,20.8,5,1);
    disk(iron,x,81.8,z,9,4);
  }
  // Open fork pivot, iron armature, contact stops and return spring.
  for(const z of [-46,-26]){
    block(brass,-89,63,z,9,57,5,1.2);
    disk(bronze,-89,88,z-3.2,6,6.4,.8).rotation.x=PI/2;
    disk(steel,-89,88,z-4,3,8,.5,12).rotation.x=PI/2;
  }
  disk(iron,-89,88,-49,2.1,26,.25,12).rotation.x=PI/2;
  block(iron,-37,91,-36,109,8,16,1.1);
  block(gold,-39,96.5,-36,141,4,10,1.05);
  for(const x of [-58,-12]) screw(steel,x,98.3,-36,3.1,x*.037);
  spring(-104,39,-36,4,55,10);
  disk(brass,-104,35,-36,5.2,4);
  screw(brass,-104,98.2,-36,3.5);
  block(brass,23,39,-36,15,8,24,1.4);
  block(brass,23,78,-46,11,78,6,1.5);
  block(brass,23,114,-36,11,7,24,1.4);
  disk(bronze,23,43,-36,5,8,1);
  rod(gold,23,51,-36,3.2,36);
  nut(23,77,-36,6,4);
  disk(steel,23,87,-36,4,6);
  rod(bronze,23,99.8,-36,2.8,28);
  nut(23,118,-36,6.5,5);
  screw(steel,23,127,-36,3);

  // Twin binding posts and insulated leads entering from the terminal board.
  for(const [x,z,m] of [[63,-46,red],[97,-46,green]]) {
    disk(black,x,25,z,12,5,1);
    disk(gold,x,30,z,9.6,4);
    disk(brass,x,33,z,6.4,14);
    disk(bronze,x,46,z,8,3);
    nut(x,49,z,9,6);
    disk(gold,x,55,z,6,2.6);
    screw(steel,x,57.4,z,3.6,x*.1);
    disk(iron,x,41,z+5.9,2.7,.8,.1,12).rotation.x=PI/2;
    disk(black,x,40.9,z+6.7,1.7,.3,.08,10).rotation.x=PI/2;
    wire(m,2.15,[[x,41,z-5],[x,42,-61],[x-9,39,-69],[x-23,33,x===63?-65:-73],[x===63?2:-46,37,x===63?-62:-72],[x===63?-5:-55,43,-52]]);
  }
  // Oval key bed is a through-casting. Brass hinge cheeks rise along the two rails.
  plate(bronze,-2,25,36,166,3,61,30,.8,[134,35,17]);
  plate(brass,-2,28,36,164,5,60,30,1,[134,36,18]);
  for(const x of [-50,47]) for(const z of [12,60]) screw(steel,x,32.9,z,3.2,x*.1);
  for(const z of [12,60]){
    block(bronze,-7,35,z,31,6,12,2);
    const s=new THREE.Shape();
    s.moveTo(-13,0); s.lineTo(-8,23); s.bezierCurveTo(-6,32,6,32,8,23); s.lineTo(13,0);
    s.closePath();
    add(new THREE.ExtrudeGeometry(s,{bevelThickness:1,bevelSize:1,bevelSegments:1,depth:7,curveSegments:5}),brass,-7,37,z-3.5);
  }
  disk(steel,-7,59,1,3.7,70,.45).rotation.x=PI/2;
  for(const [a,b] of [[4,17],[55,68]]) disk(gold,-7,59,a,7,b-a,1).rotation.x=PI/2;
  disk(bronze,-7,59,66,5.8,4,.5,6).rotation.x=PI/2;
  disk(steel,-7,59,69.7,3.6,1.7,.45,16).rotation.x=PI/2;
  block(steel,-6,59,36,153,10,13,1.35);
  block(gold,-6,64,36,141,2,10,.75);
  disk(brass,-7,59,23,10,26,1.2).rotation.x=PI/2;
  // Break contact below the handle and the adjustable spring.
  disk(black,-75,33,36,8.8,5);
  disk(brass,-75,38,36,6.6,5);
  disk(steel,-75,43,36,4.3,3);
  disk(steel,-75,49,36,4,6);
  disk(bronze,-33,25,36,9,5);
  spring(-33,30,36,5,24,6);
  rod(bronze,-33,44,36,2.5,34);
  nut(-33,65,36,6.5,4); nut(-33,74,36,7.6,4.5);
  screw(steel,-33,78.5,36,3.5);
  disk(brass,-81,55,36,10,12);
  turn(black,-81,66,36,[[0,0],[19,0],[22,1],[23,2.8],[23,4],[22,5],[13,6],[10.8,8],[11,11],[15.7,13],[18.6,16],[19,20],[18,23],[15,25],[10,25.9],[0,26.2]],36);
  disk(brass,-81,69.3,36,23.15,1.25,.3,36);
  disk(gold,-81,92.1,36,5,1.1,.35,24);
  screw(steel,-81,93,36,3);
  // Spring return limit post and pivoted circuit closing knife.
  disk(black,70,33,36,8,7);
  disk(bronze,70,40,36,6.6,8);
  rod(steel,66,47,36,3.6,34);
  nut(66,65,36,7.2,4); nut(66,79,36,8,5);
  screw(steel,66,84,36,3.7);
  disk(bronze,30,25,36,6,7);
  rod(brass,30,32,36,3,43);
  nut(30,65,36,6,4); screw(steel,30,74,36,3.3);
  disk(slate,92,25,17,11,4); disk(brass,92,29,17,8,9);
  block(gold,88,38,43,10,3.8,58,1.6).rotation.y=-.16;
  disk(bronze,92,40,17,7,3);
  screw(steel,92,43,17,4.6);
  disk(black,84,40,68,7.6,9,1.75);
  screw(gold,84,49,68,2.7,.8);
  block(bronze,78,34,47,19,4,10,1);
  return root;
}
