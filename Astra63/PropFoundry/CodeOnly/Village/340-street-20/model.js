import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.50,.31,1];

export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  const V=THREE.Vector3;
  function paint(name,color,metalness,roughness,flatShading=false) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true,flatShading});
  }
  const red=paint('Signal red vitreous enamel',0xc53223,.28,.41);
  const trim=paint('Raised scarlet castings',0xdf4530,.3,.4);
  const ox=paint('Oxidized red iron',0x872722,.43,.52);
  const seam=paint('Dark rubber weather seal',0x352c2a,.23,.67);
  const iron=paint('Blue black tempered steel',0x354451,.63,.42);
  const interior=paint('Shadowed iron throat',0x222f33,.42,.6);
  const gong=paint('Bell bronze',0xdf9346,.74,.31);
  const bronze=paint('Brown patinated bronze',0x926332,.69,.42);
  const bright=paint('Polished brass edges',0xf4bc63,.74,.3);
  const nut=paint('Brass nut facets',0xecc179,.73,.37,true);
  const porcelain=paint('Ivory porcelain pull',0xffedc4,.16,.29);
  const cream=paint('Buttercream warning trim',0xf1d5a0,.23,.37);

  function part(g,geo,m,x=0,y=0,z=0) {
    const p=geo.getAttribute('position'),colors=[];
    for(let i=0;i<p.count;i++) {
      const a=x+p.getX(i),b=y+p.getY(i),c=z+p.getZ(i);
      const s=.947+.037*Math.sin(.063*a+.036*b-.055*c)+.028*Math.cos(.035*a-.017*b);
      const t=(m===red||m===trim||m===ox)? .87+.13*Math.min(1,(b+100)/480):1;
      colors.push(s*t,s*t*t,s*t);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function at(g,x,y,z,axis='y'){
    const node=new THREE.Group();node.position.set(x,y,z);
    if(axis==='z')node.rotation.x=Math.PI/2;
    if(axis==='x')node.rotation.z=-Math.PI/2;
    g.add(node);return node;
  }
  const box=(g,m,x,y,z,w,h,d,r=1.5)=>part(g,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  function round(g,m,profile,n=24){
    return part(g,new THREE.LatheGeometry(profile.map(([u,v])=>new THREE.Vector2(u,v)),n),m);
  }
  function disk(g,m,y,r,h,b,n=20){
    return round(g,m,[[0,y],[r-b,y],[r,y+b],[r,y+h-b],[r-b,y+h],[0,y+h]],n);
  }
  function polygon(points){
    const sh=new THREE.Shape();
    points.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();return sh;
  }
  function plaque(g,m,path,z,d,b,x=0,y=0,steps=2) {
    const geo=new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:steps,curveSegments:5});
    return part(g,geo,m,x,y,z);
  }
  function line(g,m,pts,r,n=8,k=7) {
    const curve=new THREE.CatmullRomCurve3(pts.map(t=>new V(...t)));
    return part(g,new THREE.TubeGeometry(curve,n,r,k,false),m);
  }
  function screw(g,x,y,z,s=1){
    const p=at(g,x,y,z,'z'); p.scale.setScalar(s);
    round(p,bronze,[[0,-1],[7,-1],[7,1.8],[5.6,2.6],[0,2.6]],12);
    round(p,bright,[[5,1.8],[5,3.4],[4.2,4.6],[0,4.6]],12);
    box(p,seam,0,4.7,0,7,1.1,1.2,.4).rotation.y=.015*x+.017*y;
  }

  // Mounting ears are integral to the back casting. Four holes remain open for wall bolts.
  for(const side of [-1,1]){
    for(const h of [87,431]) {
      const lug=new THREE.Shape();
      lug.moveTo(-28,-27);lug.lineTo(14,-27);lug.quadraticCurveTo(41,-26,41,0);
      lug.quadraticCurveTo(41,26,14,27);lug.lineTo(-28,27);lug.closePath();
      const hole=new THREE.Path();hole.absarc(16,0,10,0,Math.PI*2,true);lug.holes.push(hole);
      plaque(root,ox,lug,-140,14,2.5,166*side,h).rotation.z=side<0?Math.PI:0;
      box(root,ox,151*side,h,-113,29,54,39,4);
      part(root,new THREE.TorusGeometry(11.5,2.5,6,16),bronze,182*side,h,-123);
    }
  }
  // The front and back door castings have matching peaked shoulders.
  function caseProfile(w,y,shoulder,peak,r){
    const s=new THREE.Shape();
    s.moveTo(-w+r,y);s.lineTo(w-r,y);s.quadraticCurveTo(w,y,w,y+r);
    s.lineTo(w,shoulder-9);s.quadraticCurveTo(w,shoulder,w-8,shoulder+4);
    s.lineTo(10,peak-4);s.quadraticCurveTo(0,peak+1,-10,peak-4);
    s.lineTo(-w+8,shoulder+4);s.quadraticCurveTo(-w,shoulder,-w,shoulder-9);
    s.lineTo(-w,y+r);s.quadraticCurveTo(-w,y,-w+r,y);return s;
  }
  plaque(root,ox,caseProfile(166,23,504,593,18),-101,16,4);
  plaque(root,red,caseProfile(159,20,499,586,17),-82,134,9);
  plaque(root,seam,caseProfile(163,27,494,585,20),60,10,3);
  plaque(root,trim,caseProfile(159,24,494,587,15),74,17,7);
  plaque(root,ox,caseProfile(143,45,482,568,14),98,3,4);
  plaque(root,red,caseProfile(134,54,476,558,11),105,4,5);

  // Heavy rain hood with a folded ridge, shadow bead and two turned drip ends.
  const valance=(dy,s)=>polygon([[-196-s,489+dy],[0,589+dy],[196+s,489+dy],
    [196+s,505+dy],[0,606+dy],[-196-s,505+dy]]);
  plaque(root,ox,valance(-7,-3),-97,213,4);
  plaque(root,red,valance(8,3),-100,226,6);
  plaque(root,trim,valance(20,7),-101,231,4);
  const ridge=at(root,0,622,-98,'z');
  disk(ridge,ox,0,13,230,3,16);
  disk(ridge,bright,228,11,6,2,16);
  for(const d of [-1,1]){
    line(root,bright,[[0,606,132],[d*100,555,132],[d*202,506,132]],3.1,3);
    for(const z of [-75,110])line(root,red,[[d*7,626,z],[d*104,577,z],[d*202,529,z]],4,3);
    const eave=at(root,d*198,507,-99,'z');
    disk(eave,ox,0,12,235,3,14);disk(eave,bright,232,9,5,2,14);
  }
  box(root,ox,0,22,-3,356,27,205,7);
  box(root,red,0,31,0,365,17,214,5);
  box(root,iron,0,7,-4,339,14,191,4);

  // Cast flame high in the gable and the paired recessed rays on either side.
  const flame=new THREE.Shape();
  flame.moveTo(0,-33);flame.bezierCurveTo(-20,-35,-40,-12,-26,14);
  flame.quadraticCurveTo(-25,4,-16,1);
  flame.bezierCurveTo(-14,22,5,24,-2,44);
  flame.quadraticCurveTo(26,26,17,5);
  flame.quadraticCurveTo(25,10,27,17);
  flame.bezierCurveTo(41,-10,20,-34,0,-33);
  plaque(root,cream,flame,115,5,1.9,0,501);
  const ember=plaque(root,trim,flame,122,3,1.2,0,485);
  ember.scale.set(.43,.50,1);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const w=73-i*16;
      box(root,ox,s*(42+w/2),472+i*13,115,w,6,7,2.8);
      box(root,bright,s*(42+w/2),473+i*13,118,w-3,3,4,1.4);
    }
  }

  // Shallow spun gong over its resilient hub. A hinged clapper approaches from the side.
  const bell=at(root,-9,367,111,'z');
  disk(bell,ox,0,99,12,4,40);
  disk(bell,iron,9,72,13,3);
  round(bell,gong,[[0,36],[61,30],[81,22],[88,17],[93,17],[96,20],[96,25],[93,30],[91,44],[86,56],[80,62],[69,68],[53,73],[28,76],[0,77]],44);
  round(bell,bright,[[94,21],[97,23],[97,27],[94,30]],44);
  disk(bell,bronze,74,29,5,2,24);
  disk(bell,bright,77,24,7,2.5,24);
  disk(bell,iron,82,16,6,2,16);
  disk(bell,nut,86,13,10,2,6);
  disk(bell,iron,95,6,4,1,12);
  const pivot=at(root,109,299,109,'z');
  disk(pivot,bronze,0,18,19,3);
  disk(pivot,iron,17,14,30,2,16);
  disk(pivot,nut,43,11,9,2,6);
  line(root,iron,[[109,299,148],[118,332,150],[111,369,151],[106,381,151]],7);
  const mallet=at(root,109,379,151,'x');
  mallet.rotation.order='YXZ';mallet.rotation.x=.17;
  disk(mallet,iron,-18,13,32,3,16);disk(mallet,bright,-6,14,8,2,16);

  // Enamel face of the lever recess with a descending pull and a ribbed porcelain grip.
  box(root,ox,0,170,114,243,188,18,9);
  box(root,bronze,0,170,124,232,181,13,6);
  box(root,cream,0,170,132,225,174,11,5);
  box(root,iron,0,172,139,182,141,12,6);
  box(root,interior,0,172,144,166,124,8,4);
  for(const s of [-1,1]){
    for(const h of [99,241])screw(root,98*s,h,137,.92);
    box(root,seam,s*62,178,150,19,101,9,4);
    box(root,bronze,s*62,209,155,23,35,14,5);
    const arm=at(root,s*62,213,158);
    arm.rotation.x=-.67;
    box(arm,trim,0,-40,0,16,92,21,5);
    const hinge=at(root,s*62,214,159,'x');
    disk(hinge,iron,-15,13,30,2,16);
    disk(hinge,bright,s*16-3,7,6,1.5,12);
  }
  const pull=at(root,0,146,211,'x');
  round(pull,porcelain,[[0,-56],[13,-56],[16,-52],[16,-43],[14,-38],[13,0],[14,38],[16,43],[16,52],[13,56],[0,56]],24);
  for(const d of [-1,1]) {
    disk(pull,trim,d*62-10,19,20,3,20);
    disk(pull,bright,d*72-3,14,6,2,16);
    disk(pull,iron,d*76-3,9,6,2,12);
  }
  plaque(root,cream,polygon([[-9,225],[9,225],[9,198],[27,198],[0,173],[-27,198],[-9,198]]),149,3,1.3);
  // Escutcheon, keyway and hinge pins.
  const key=at(root,0,57,109,'z');
  disk(key,bronze,0,23,10,3,20);
  disk(key,bright,8,18,7,2,20);
  disk(key,interior,14,6,2,.6,12);
  plaque(root,interior,polygon([[-2,57],[-5,46],[5,46],[2,57]]),124,1,.5);
  for(const y of [116,396]) {
    const h=at(root,-166,y,67);
    box(h,ox,6,0,-10,24,91,56,5);
    box(h,red,12,0,24,48,46,22,5);
    disk(h,bronze,-51,11,102,2,16);
    for(const j of [-1,0,1])disk(h,j?trim:ox,j*31-14,16,28,3,16);
    for(const j of [-1,1])disk(h,bright,j*48-3,14,6,2,16);
    screw(root,-143,y,102);
  }
  // Hooded sound openings, side stiffeners and a small latch.
  for(const side of [-1,1]){
    const panel=at(root,side*167,0,-10);panel.rotation.y=side*Math.PI/2;
    for(let i=0;i<5;i++){
      const y=311+i*26;
      box(panel,ox,0,y,1,100,20,7,3);
      box(panel,interior,0,y-3,6,82,11,5,2);
      box(panel,red,0,y+7,10,98,11,18,4).rotation.x=-.49;
    }
    box(panel,ox,0,175,1,102,151,8,4);
    box(panel,red,0,175,5,91,140,6,3);
    for(const a of [-1,1]) screw(panel,0,175+a*54,8);
    for(const a of [-1,1])box(panel,trim,a*62,263,1,8,426,8,4);
  }
  box(root,ox,167,228,66,20,66,52,5);
  box(root,bronze,178,228,65,12,38,46,5);
  const catchPin=at(root,181,228,65,'x');
  disk(catchPin,iron,-1,13,6,1.5,16);
  disk(catchPin,nut,4,9,7,1.5,6);

  // Recessed telegraph conduit connection at the back.
  const rear=at(root,0,0,-103);rear.rotation.y=Math.PI;
  box(rear,ox,0,269,2,262,402,12,6);
  box(rear,red,0,269,9,237,379,9,4);
  for(const s of [-1,1]) for(const y of [105,430])screw(rear,91*s,y,13);
  const cable=at(rear,0,190,12,'z');
  disk(cable,iron,0,42,7,2);
  disk(cable,bronze,5,33,9,2);
  disk(cable,nut,11,27,10,2,6);
  disk(cable,interior,20,17,4,1.5,16);
  return root;
}
