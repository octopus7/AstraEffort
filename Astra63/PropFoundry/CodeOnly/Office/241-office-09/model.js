import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.46, .225, 1];

// Longitudinal oak grain, including short pale medullary rays.
function oakMap(){
  if (typeof document === 'undefined') return null;
  const c=document.createElement('canvas'), g=c.getContext('2d');
  c.width=384; c.height=512;
  let state=927;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const px=g.createImageData(c.width,c.height);
  for(let x=0;x<c.width;x++)for(let y=0;y<c.height;y++){
    const phase=y/512*Math.PI*2;
    const u=x+3.5*Math.cos(phase+x*.027)+2*Math.sin(phase*2+x*.018)+4*Math.sin(x*.09+Math.sin(phase));
    const w=226+6*Math.sin(.16*u)+9*Math.sin(.52*u)+6*Math.cos(.95*u)+random()*10
      -21*Math.pow(Math.abs(Math.sin(.65*u)),8)-8*Math.pow(Math.abs(Math.cos(1.9*u)),5);
    const i=(y*c.width+x)*4;
    px.data.set([w, w-4, w-8,255],i);
  }
  g.putImageData(px,0,0);
  for(let i=0;i<600;i++){
    const x=random()*384, y=random()*512;
    g.fillStyle=i%4?'rgba(100,54,15,.12)':'rgba(255,249,221,.42)';
    g.beginPath();g.ellipse(x,y,random()*1.2,2+random()*8,.18*Math.cos(y),0,Math.PI*2);g.fill();
  }
  const map=new THREE.CanvasTexture(c);
  map.name='Quarter sawn oak figure';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Oak wall magneto set';
  root.scale.setScalar(.001);
  const PI=Math.PI, V=THREE.Vector3;
  const grain=oakMap();
  const mat=(name,color,metalness,roughness,map=null)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const oak=mat('Shellacked golden oak',0xbc6e37,0,.4,grain);
  const warm=mat('Amber heartwood',0x994d29,0,.43,grain);
  const light=mat('Worn oak bullnose',0xde8f4f,.01,.35,grain);
  const dark=mat('Shadowed oak rebates',0x66341f,0,.5,grain);
  const rose=mat('Oiled walnut crank',0x783924,0,.32);
  const brass=mat('Polished yellow brass',0xe3af57,.78,.285);
  const aged=mat('Aged brass castings',0x9c642e,.66,.39);
  const nickel=mat('Nickel plated steel',0xbcc8ca,.85,.25);
  const bell=mat('Blued steel bell metal',0x435966,.78,.25);
  const enamel=mat('Forest green baked enamel',0x1d4143,.35,.26);
  const ebonite=mat('Moulded ebonite',0x24232a,.12,.255);
  const cut=mat('Socket and screw recesses',0x1a1614,.1,.6);
  const cord=mat('Woven green flex',0x34453d,.02,.92);
  function at(parent,obj,x=0,y=0,z=0){
    obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  function part(parent,m,geo,x,y,z,horiz=false){
    if(m.map){
      const {position:p,normal:n,uv}=geo.attributes;
      for(let i=0;i<p.count;i++){
        let u,v;
        if(horiz){u=Math.abs(n.getY(i))>.55?p.getZ(i):p.getY(i); v=p.getX(i);}
        else {u=Math.abs(n.getX(i))>.55?p.getZ(i):p.getX(i); v=p.getY(i);}
        uv.setXY(i,(u+x*.71+y*.18)/165,(v+z*1.83)/405);
      }
    }
    return at(parent,new THREE.Mesh(geo,m),x,y,z);
  }
  function block(parent,m,x,y,z,w,h,d,r=2,horiz=w>h){
    return part(parent,m,new RoundedBoxGeometry(w,h,d,1,r),x,y,z,horiz);
  }
  function profile(parent,m,x,y,z,shape,s=30,axis='z'){
    const p=part(parent,m,new THREE.LatheGeometry(shape.map(([l,r])=>new THREE.Vector2(r,l)),s),x,y,z);
    if(axis==='z')p.rotation.x=PI/2;
    if(axis==='x')p.rotation.z=-PI/2;
    return p;
  }
  function tube(parent,m,pts,r,n=14,s=8){
    const path=new THREE.CatmullRomCurve3(pts.map(a=>new V(...a)));
    return part(parent,m,new THREE.TubeGeometry(path,n,r,s),0,0,0);
  }
  function screw(parent,x,y,z,r=2.9,axis='z'){
    const head=profile(parent,brass,x,y,z,[[-1,0],[-1,r],[.6,r],[1.38,.69*r],[1.5,0]],10,axis);
    const slot=part(head,cut,new THREE.BoxGeometry(r*1.35,.24,.6),0,1.41,0);
    slot.rotation.y=(x+y+z)*.12;
  }
  function carve(parent,m,shape,x,y,z,d,r){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:6,bevelSegments:2,bevelThickness:r,bevelSize:r});
    return part(parent,m,geo,x,y,z);
  }

  // Scalloped hanging board, with a pair of fixing points beyond the box.
  const crest=new THREE.Shape();
  crest.moveTo(-85,3);crest.lineTo(85,3);
  crest.bezierCurveTo(86,26,119,18,119,40);crest.lineTo(119,509);
  crest.bezierCurveTo(119,536,82,518,66,541);
  crest.bezierCurveTo(37,585,-37,585,-66,541);
  crest.bezierCurveTo(-82,518,-119,536,-119,509);crest.lineTo(-119,40);
  crest.bezierCurveTo(-119,18,-86,26,-85,3);
  carve(root,warm,crest,0,0,-152,19,3);
  for(const y of [25,548]){
    profile(root,aged,0,y,-130,[[-2,0],[-2,11],[1,11],[2,9],[2,0]],20);
    screw(root,0,y,-127.9,6);
    const rear=at(root,new THREE.Group(),0,y,-155);
    rear.rotation.y=PI;
    profile(rear,aged,0,0,0,[[-1,0],[-1,8],[.3,8],[.3,0]],16);
    profile(rear,cut,0,0,0,[[0,5],[.5,5],[.5,0]],12);
  }
  // Carcase and frame-and-panel door.
  block(root,dark,0,274,-62,202,437,138,3);
  for(const k of [-1,1]){
    block(root,oak,k*97,274,-61,18,424,140,2);
    block(root,warm,k*96,275,15,20,420,24,3);
    block(root,light,k*87,275,29,8,398,8,2.8);
  }
  for(const [y,m,w,h,d] of [[55,warm,232,13,167],[66,light,223,11,162],
      [482,light,220,13,162],[495,warm,234,17,169]]){
    block(root,m,0,y,-51,w,h,d,4);
  }
  block(root,warm,0,274,15,182,416,24);
  block(root,dark,0,274,27,169,384,7);
  block(root,oak,0,274,30,159,374,9,3.5);
  for(const y of [80,468])block(root,light,0,y,29,172,10,9,3);
  for(const y of [141,407]){
    block(root,aged,-102,y,8,9,45,23);
    for(let j=-1;j<2;j++)profile(root,j?brass:aged,-106,y+j*15,9,[[-7.1,0],[-7.1,6],[7.1,6],[7.1,0]],12,'y');
    block(root,aged,-99,y,25,13,39,6,1.4);
    for (const d of [-12,12]) screw(root,-99,y+d,28,2.7);
  }
  for (const x of [-74,74]){
    profile(root,ebonite,x,502,-89,[[0,0],[0,12],[4,12],[6,9],[7,7],[13,8],[15,11],[18,11],[19,8],[19,0]],18,'y');
    profile(root,aged,x,518,-89,[[0,0],[0,5],[10,5],[10,0]],14,'y');
    profile(root,brass,x,524,-89,[[0,0],[0,9],[5,9],[6,8],[6,0]],12,'y');
    screw(root,x,530,-89,4,'y');
  }
  for(const y of [104,443])screw(root,96,y,27,3.7);

  // The gongs are hollow spun shells. One sprung clapper swings between them.
  for(const x of [-46,46]){
    profile(root,aged,x,402,34,[[0,0],[0,16],[3,17],[6,15],[7,8],[35,7],[35,0]],20);
    profile(root,bell,x,402,46,[[25,0],[23,14],[20,21],[15,27],[9,32],[0,35],
      [-2,36],[-2,38],[0,39],[6,38.4],[12,36.2],[20,31.5],[27,24],[31,15],[32,8],[32,0]],36);
    profile(root,nickel,x,402,46,[[-2,37],[-1.8,39],[1.1,39.3],[2,38.3]],36);
    profile(root,brass,x,402,78,[[-1,0],[-1,9.7],[2,10],[3,8],[3,0]],20);
    screw(root,x,402,81,5.7);
  }
  block(root,aged,0,354,38,15,23,8,3);
  tube(root,nickel,[[0,350,41],[0,357,49],[0,368,54],[0,397,54]],1.65,8);
  part(root,brass,new THREE.SphereGeometry(7.1,14,9),0,397,54);

  // Adjustable speaking arm and the flared mouthpiece.
  profile(root,aged,0,274,34,[[0,0],[0,46],[5,47],[9,43],[9,0]],36);
  profile(root,enamel,0,274,43,[[-1,0],[-1,41],[4,40],[8,35],[10,22],[10,0]]);
  for(let i=0;i<4;i++)screw(root,30*Math.sin(i*PI/2),274+30*Math.cos(i*PI/2),51);
  for(const k of [-1,1]){
    tube(root,brass,[[k*6,274,48],[k*8,274,64],[k*26,277,75],[k*39,282,88],[k*40,284,101]],5.5,10);
  }
  const tx=at(root,new THREE.Group(),0,284,101);
  tx.rotation.x=-.135;
  profile(tx,nickel,0,0,0,[[-24,0],[-24,19],[-20,28],[-14,34],[-7,39],[1,41],
    [6,41],[7,42],[11,42],[13,40],[13,0]],36);
  profile(tx,brass,0,0,0,[[7,41],[8,43],[10,43],[11,41]],36);
  profile(tx,enamel,0,0,0,[[12,0],[12,38],[15,37],[17,31],[17,0]],36);
  for(let i=0;i<4;i++)screw(tx,29*Math.sin(i*PI/2+.7),29*Math.cos(i*PI/2+.7),17);
  for(const k of [-1,1]){
    const hub=at(tx,new THREE.Group(),40*k,0,0);
    hub.rotation.y=k*PI/2;
    profile(hub,aged,0,0,0,[[-4,0],[-4,9],[4,10],[6,8],[6,0]],16);
    screw(hub,0,0,6,5);
  }
  profile(tx,brass,0,0,0,[[16,0],[16,22],[18,23],[22,20],[24,17],[24,0]]);
  profile(tx,ebonite,0,0,0,[[21,0],[21,18],[25,19],[30,18],[33,16],[39,16.5],
    [45,20],[52,27],[60,37],[64,40],[67,40],[69,38],[69,35],[67,33],[59,27],
    [53,21],[47,16],[40,13],[36,12],[35,0]],36);
  for(let i=0;i<7;i++){
    const a=i*PI/3, r=i===6?0:6.5;
    profile(tx,cut,r*Math.sin(a),r*Math.cos(a),36,[[0,2],[1.2,2],[1.2,0]],8);
  }

  // Sloping writing shelf with shaped wooden corbels and a raised pencil lip.
  const shelf=at(root,new THREE.Group(),0,183,36);
  shelf.rotation.x=.174;
  block(shelf,oak,0,0,65,234,14,145,3.5);
  block(shelf,light,0,4,136,234,14,10,3);
  for(const k of [-1,1]){
    const s=new THREE.Shape();
    s.moveTo(0,0);s.lineTo(0,75);s.lineTo(111,54);s.lineTo(111,43);
    s.bezierCurveTo(56,44,30,33,21,0);s.lineTo(0,0);
    const brace=carve(root,warm,s,k*74+7,100,33,14,2);
    brace.rotation.y=-PI/2;
    screw(shelf,k*97,7,22);
  }
  profile(root,aged,0,115,34,[[0,0],[0,13],[3,13],[4,11],[4,0]],18);
  profile(root,cut,0,117,38,[[0,4],[.3,4],[.3,0]],14);
  block(root,cut,0,112,38.2,4.7,9,.6,.25);

  // Magneto crank, with its own free-turning walnut grip.
  const crank=at(root,new THREE.Group(),106,301,-60);
  for(const [m,p] of [
    [aged,[[-1,0],[-1,25],[4,25],[7,22],[8,0]]],
    [brass,[[7,0],[7,15],[10,16],[14,11],[15,7],[40,7],[40,0]]],
    [nickel,[[33,0],[33,10],[44,10],[46,8],[46,0]]]
  ]) profile(crank,m,0,0,0,p,22,'x');
  screw(crank,46,0,0,4.5,'x');
  tube(crank,nickel,[[38,0,0],[38,-13,8],[36,-63,34],[37,-74,40],[43,-76,41],[58,-76,41]],5.7,15,10);
  profile(crank,brass,47,-76,41,[[0,0],[0,10],[5,10],[6,8],[7,0]],16,'x');
  profile(crank,rose,52,-76,41,[[0,0],[0,10],[3,12],[10,11],[16,10],[31,12],[44,14.5],[51,14],[57,11],[59,8],[59,0]],22,'x');
  screw(crank,111,-76,41,4.3,'x');

  // Switch hook and hanging receiver.
  block(root,aged,-106,326,-7,8,49,28,3);
  tube(root,aged,[[-106,324,-7],[-125,325,-7],[-142,329,-7]],6,5);
  const ear=at(root,new THREE.Group(),-167,329,-7);
  for(const k of [-1,1]){
    tube(ear,brass,[[32,0,0],[23,0,k*7],[14,0,k*17],[0,0,k*21],[-13,1,k*17],[-18,5,k*13]],4,14);
    part(ear,brass,new THREE.SphereGeometry(4.4,9,6),-18,5,k*13);
  }
  profile(ear,ebonite,0,0,0,[[-166,0],[-166,19],[-170,27],[-170,32],[-168,37],
    [-163,38],[-158,37],[-155,34],[-145,34],[-140,32],[-131,26],[-117,23],
    [-89,21],[-47,18],[-13,17],[-2,18],[4,22],[11,24],[16,22],[20,16],[21,0]],32,'y');
  for(const [y,r] of [[-153,35],[-143,34],[5,25],[12,25]]){
    profile(ear,nickel,0,y,0,[[-2,r-3],[-1.5,r],[1.8,r],[2,r-3]],28,'y');
  }
  profile(ear,aged,0,19,0,[[0,0],[0,14],[3,14],[6,10],[8,7],[18,7],[19,0]],18,'y');
  profile(root,brass,-115,125,-45,[[0,0],[0,9],[4,12],[11,13],[11,0]],16,'x');
  const flex=tube(root,cord,[[-167,365,-7],[-170,378,-7],[-185,386,-9],[-207,380,-11],
    [-221,349,-14],[-230,263,-21],[-236,166,-32],[-231,104,-40],[-211,66,-47],
    [-179,56,-50],[-146,68,-48],[-127,117,-45],[-113,125,-45]],4.65,64,9);
  const geo=flex.geometry, path=geo.parameters.path, thread=[];
  for(let i=0;i<=180;i++) {
    const t=i/180, a=t*46*PI,j=Math.round(t*64);
    thread.push(path.getPointAt(t).addScaledVector(geo.normals[j],4.69*Math.cos(a))
      .addScaledVector(geo.binormals[j],4.69*Math.sin(a)));
  }
  part(root,mat('Gold cotton tracer',0xc89761,.03,.8),new THREE.TubeGeometry(new THREE.CatmullRomCurve3(thread),220,.75,4),0,0,0);
  return root;
}
