import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.226,1,.575];

// The end flap and the enclosed pay can also be manipulated independently.
export function setState(root,active){
  // The tiny pitch lets the unfolded seal rest beneath the packet.
  const pack=root.getObjectByName('Packet resting on spine');
  const cover=root.getObjectByName('End flap hinge');
  pack.rotation.z=active?.0167:0;
  pack.position.set(.084*(Math.cos(pack.rotation.z)-1),.084*Math.sin(pack.rotation.z),0);
  root.getObjectByName('Gusset hinge').rotation.z=active?-pi/2:0;
  cover.position.set(active?.08771:.08345,active?.00038:.00464,0);
  cover.rotation.z=active?-pi:0;
  root.getObjectByName('Folded wages').position.x=active?.043:0;
}
const pi=Math.PI;
function paperTexture(kind){
  if(typeof document==='undefined')return null;
  const cv=document.createElement('canvas'),w=cv.width=1680,h=cv.height=940;
  const c=cv.getContext('2d');
  let seed=214;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const navy='#153d42', vermilion='#9d3325', pen='#29323d';
  const wash=c.createLinearGradient(0,0,0,h);
  const note=kind==='money';
  for(const [p,col] of [[0,'#c49051'],[.045,'#dfb375'],[.38,'#edca91'],
    [.85,'#e4bc7d'],[.97,'#d3a767'],[1,'#b58148']])wash.addColorStop(p,col);
  c.fillStyle=note?'#e4d8a7':wash;c.fillRect(0,0,w,h);
  function rule(x,y,x1,y1,width=3,col=navy){
    c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }
  function box(x,y,W,H,weight=4,col=navy){
    c.strokeStyle=col;c.lineWidth=weight;c.strokeRect(x,y,W,H);
  }
  function text(t,x,y,font,col=navy,align='center'){
    c.fillStyle=col;c.textAlign=align;c.font=font;c.fillText(t,x,y);
  }
  function circle(x,y,r,n,col){
    c.beginPath();c.arc(x,y,r,0,2*pi);c.strokeStyle=col;c.lineWidth=n;c.stroke();
  }
  function anchor(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
    circle(0,-38,10,7,navy);rule(0,-27,0,48,10);rule(-25,-16,25,-16,8);
    c.beginPath();c.moveTo(-44,10);c.bezierCurveTo(-35,43,-6,38,0,49);
    c.bezierCurveTo(6,38,35,43,44,10);c.strokeStyle=navy;c.lineWidth=9;c.stroke();
    for(const k of [-1,1]){rule(44*k,9,25*k,16,7);rule(44*k,9,48*k,26,7)}
    c.restore();
  }
  // Letterpress rules, timekeeper's ink and a skew rubber impression.
  if(kind==='front'){
    box(56,52,1156,836,7);box(69,65,1130,810,2);
    box(83,81,1102,170,3);
    for(const x of [103,1165])for(const y of [101,230])circle(x,y,7,4,navy);
    circle(195,165,68,5,navy);circle(195,165,58,2,navy);anchor(195,165,.87);
    text('NORTH QUAY',589,160,'bold 77px Georgia, serif');
    text('D O C K   &   T R A N S I T   C O.',590,211,'bold 28px Georgia, serif');
    rule(917,94,917,237,3);
    text('No.',1048,146,'italic bold 47px Georgia, serif');
    text('0486',1048,211,'bold 55px Georgia, serif',vermilion);
    text('W A G E S',629,392,'bold 147px Georgia, serif',navy);
    for(const x of [118,993]){
      rule(x,336,x+151,336,6);rule(x+19,349,x+132,349,2);
      rule(x+19,323,x+132,323,2);
    }
    rule(83,428,1185,428,5);
    text('NAME',104,497,'bold 29px Georgia, serif',navy,'left');
    text('WEEK ENDING',689,497,'bold 26px Georgia, serif',navy,'left');
    text('T. Mercer',429,498,'italic 58px Georgia, serif',pen);
    text('9 June 1906',1033,497,'italic 44px Georgia, serif',pen);
    rule(83,520,1185,520,3);
    for(const y of [601,677])rule(83,y,1185,y,2);
    text('54 HOURS   AT   8d.',105,577,'bold 37px Georgia, serif',navy,'left');
    text('CLUB  DUES',105,653,'bold 37px Georgia, serif',navy,'left');
    text('1     16      0',1014,582,'italic 54px Georgia, serif',pen);
    text('–       2      6',1014,659,'italic 54px Georgia, serif',pen);
    rule(815,520,815,775,3);
    rule(83,684,1185,684,3);
    text('NET  PAY',259,753,'bold 61px Georgia, serif',navy);
    text('£ 1   13s.  6d.',919,756,'italic bold 68px Georgia, serif',pen);
    rule(83,782,1185,782,5);
    text('COUNT  YOUR  PAY  BEFORE  LEAVING  THE  OFFICE',634,842,'bold 30px Georgia, serif');
    c.save();c.translate(607,622);c.rotate(-.225);c.globalAlpha=.9;
    box(-154,-65,308,130,9,vermilion);box(-142,-53,284,106,3,vermilion);
    text('PAID',0,34,'bold 97px Georgia, serif',vermilion);
    c.restore();
    // Thumb crease and the subtle stain left by the folded end.
    const edge=c.createLinearGradient(1155,0,1390,0);
    edge.addColorStop(0,'rgba(99,51,22,0)');edge.addColorStop(1,'rgba(107,57,27,.28)');
    c.fillStyle=edge;c.fillRect(1155,0,525,h);
  }else if(note){
    for(let k=0;k<43;k++)box(24+k*1.77,24+k*1.77,w-48-k*3.54,h-48-k*3.54,.88,k%5?'#497158':navy);
    for(let i=0;i<130;i++){
      c.strokeStyle='#638167';c.lineWidth=1.6;c.beginPath();
      for(let j=0;j<190;j++)c.lineTo(111+j*7.71,112+i*5.42+10*Math.sin(j*.4+i*.23));c.stroke();
    }
    for(const y of [227,713]){
      c.fillStyle='#dee1ad';c.beginPath();c.arc(1447,y,138,0,2*pi);c.fill();
      for(let i=0;i<10;i++)circle(1447,y,117+i*2.6,1.7,navy);
      text('1',1447,y+71,'bold 207px Georgia, serif');
    }
    text('QUAY',1447,488,'bold 66px Georgia, serif',navy);
    const shade=c.createLinearGradient(1050,0,1290,0);
    shade.addColorStop(0,'rgba(53,46,31,.4)');shade.addColorStop(1,'rgba(53,46,31,0)');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
  }
  for(let i=0;i<39000;i++){
    const x=rand()*w,y=rand()*h;
    c.fillStyle=i%2?'rgba(106,62,31,.12)':'rgba(255,237,185,.22)';
    c.fillRect(x,y,1+rand()*3,.7+rand()*1.7);
  }
  for(let i=0;i<1880;i++){
    const x=rand()*w,y=rand()*h;
    rule(x,y,x+rand()*24-12,y+rand()*17-8,.52+rand(),'rgba(97,63,33,.17)');
  }
  for(let i=0;i<104;i++){
    const x=rand()*w,y=rand()*h;
    const size=2+rand()**4*56;
    const stain=c.createRadialGradient(x,y,.2,x,y,size);
    stain.addColorStop(0,'rgba(123,64,25,.105)');stain.addColorStop(1,'rgba(99,48,18,0)');
    c.fillStyle=stain;c.fillRect(x-size,y-size,size*2,size*2);
  }
  const tex=new THREE.CanvasTexture(cv);
  tex.name=kind==='front'?'Letterpress pay form':note?'Folded dock scrip':'Buff kraft fibre';
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();root.name='Pay office wage packet';
  const assembly=new THREE.Group();assembly.name='Packet resting on spine';root.add(assembly);
  const stacks=new Map();
  const part=name=>{
    const g=new THREE.Group();g.name=name;assembly.add(g);return g;
  };
  const cover=part('End flap hinge'),money=part('Folded wages');
  const hinge=part('Gusset hinge');hinge.position.set(.08345,.00038,0);
  function mat(name,color,map=null,roughness=.83,metalness=.01){
    return new THREE.MeshStandardMaterial({name,color,map,roughness,metalness});
  }
  const print=mat('Dock pay ledger in blue ink',0xd2c6b6,paperTexture('front'));
  const kraft=mat('Yellow ochre envelope paper',0xc9bdac,paperTexture('kraft'));
  const paper=mat('Burnished folds',0xc08d54);
  const crease=mat('Dry water stain',0x85532e);
  const wear=mat('Raw fibre edge',0xe5bc85);
  const shade=mat('Deep flap shadow',0x684327);
  const notes=mat('Engraved green scrip',0xc6c7b2,paperTexture('money'));
  const edges=mat('Edges of folded notes',0xb2b68a);
  const wax=mat('Oxblood sealing wax',0xa1221b,null,.32,.17);
  const seal=mat('Pressed vermilion',0xca3b27,null,.38,.13);
  const stamp=mat('Wax relief highlight',0xe15535,null,.33,.2);
  const recess=mat('Incised burgundy',0x6d1a16,null,.42,.15);
  // Geometry is drawn in millimetres, then baked into metre-space meshes.
  function put(g,m,parent=assembly){
    if(!stacks.has(parent))stacks.set(parent,new Map());
    const batch=stacks.get(parent);if(!batch.has(m))batch.set(m,[]);
    g.scale(.001,.001,.001);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0,parent){
    put((r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d)).translate(x,y,z),m,parent);
  }
  function cord(m,pts,r,parent,steps=18){
    const c=new THREE.CatmullRomCurve3(pts.map(pt=>new THREE.Vector3(...pt)));
    put(new THREE.TubeGeometry(c,steps,r,7,false),m,parent);
  }
  const plane=(m,w,h,x,y,z,parent)=>{
    put(new THREE.PlaneGeometry(w,h).rotateX(-pi/2).translate(x,y,z),m,parent);
  };
  box(paper,0,.27,0,168,.54,93.7,.23);
  // Back seams, top and bottom gussets, glued spine and the curved end return.
  for(const k of [-1,1]){
    box(paper,0,2.18,k*46.16,166,3.66,1.57,.58);
    box(crease,0,2.27,k*46.92,164,.35,.11,.04);
    box(wear,0,3.87,46.66*k,165,.44,.46,.16);
    box(crease,-3,.135,k*41.1,158,.25,.61,.065);
    box(wear,80.05,.445,46.07*k,7.4,.24,1.22,.06);
  }
  box(paper,-83,2.1,0,2,4.19,92.66,.83);
  box(wear,-83.52,2.7,0,.91,1.61,91.66,.428);
  box(paper,0,2.13,0,.54,4.36,92.2,.2,hinge);
  box(crease,.26,1.91,0,.08,.47,91.7,0,hinge);
  // The mouth has a rounded thumb cut. The face lifts a little over the pay.
  const sheet=new THREE.PlaneGeometry(1,1,48,48);
  const p=sheet.attributes.position,uv=sheet.attributes.uv;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+.5,z=-p.getY(i)*93.23;
    const notch=Math.sqrt(Math.max(0,10*10-z*z));
    const x=-83.41+(160.8-notch)*u;
    const lift=.416*Math.sin(pi*u)*Math.cos(pi*z/96);
    const y=4.005+lift+.046*Math.sin(.177*x+.065*z)+.05*Math.sin(.235*z-.043*x);
    p.setXYZ(i,x,y,z);uv.setXY(i,(x+84)/168,.5-z/94);
  }
  sheet.computeVertexNormals();put(sheet,print);
  box(shade,-8,3.629,0,147,.55,91,.25);
  // A short stack of folded company notes can be withdrawn from the opening.
  for(let j=0;j<4;j++){
    const x=3.21+(j%3)*.72,z=j%2-.5;
    box(edges,x,1.021+j*.598,z,148,.55,84.48,.205,money);
    box(crease,x+73.91,.813+j*.598,z,.17,.085,83.64,0,money);
  }
  plane(notes,147.78,84.27,3.21,3.108,.45,money);

  // Turned-over tapered end with a gently scalloped tip.
  const flap=new THREE.Shape();
  flap.moveTo(.01,-45.74);flap.lineTo(-4.8,-45.72);
  flap.bezierCurveTo(-14.9,-44.28,-27.8,-30.2,-36.62,-17.69);
  flap.bezierCurveTo(-43.92,-7.2,-43.92,7.2,-36.62,17.69);
  flap.bezierCurveTo(-27.8,30.2,-14.9,44.28,-4.8,45.72);
  flap.lineTo(.01,45.74);flap.closePath();
  const fold=new THREE.ExtrudeGeometry(flap,{depth:.49,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2,curveSegments:14});
  fold.rotateX(-pi/2);
  const fp=fold.attributes.position,ft=fold.attributes.uv;
  for(let i=0;i<fp.count;i++){
    ft.setXY(i,(fp.getX(i)+58)/78,.5-fp.getZ(i)/94);
    fp.setY(i,fp.getY(i)-.26*Math.sin(-fp.getX(i)*pi/48));
  }
  fold.computeVertexNormals();put(fold,kraft,cover);
  for(const k of [-1,1]){
    cord(crease,[[-1,.619,43*k],[-10,.466,41*k],[-26,.365,28*k],[-36,.429,15*k],[-40,.506,5*k]],.252,cover);
    cord(wear,[[-1,.62,42.3*k],[-10,.472,40.3*k],[-26,.376,27.3*k],[-36,.433,14.3*k]],.125,cover);
  }
  box(crease,-1.15,.553,0,.49,.24,91.28,.11,cover);
  // Uneven poured wax pad with a recessed die face and raised anchor.
  const cx=-35.5;
  const blob=new THREE.Shape();
  for(let i=0;i<=64;i++){
    const a=pi*i/32,r=11.76+.49*Math.sin(3*a)+.8*Math.cos(5*a)+.47*Math.sin(7*a+.8)+.24*Math.cos(13*a);
    if(!i)blob.moveTo(r,0);else blob.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  const pool=new THREE.ExtrudeGeometry(blob,{depth:1.35,bevelSize:.635,bevelThickness:.49,bevelSegments:3});
  put(pool.rotateX(-pi/2).translate(cx,.464,0),wax,cover);
  function coin(m,r,h,y){
    put(new THREE.CylinderGeometry(r,r,h,48).translate(cx,y,0),m,cover);
  }
  function bead(m,r,t,y,x=cx,z=0){
    put(new THREE.TorusGeometry(r,t,8,40).rotateX(pi/2).translate(x,y,z),m,cover);
  }
  coin(recess,10.78,.71,2.179);coin(seal,9.302,.46,2.456);
  bead(wax,10.119,.977,2.592);bead(stamp,8.509,.265,2.739);
  bead(stamp,1.353,.524,3.026,cx,-4.93);
  box(stamp,cx,3.001,.999,1.38,1.12,9.496,.36,cover);
  box(stamp,cx,3.016,-2.047,7.14,1.114,1.123,.451,cover);
  cord(stamp,[[cx-5.57,3,.78],[cx-4.39,3,3.67],[cx,3,5.81],[cx+4.39,3,3.67],[cx+5.57,3,.78]],.669,cover);
  for(const k of [-1,1])cord(stamp,[[cx+6.19*k,3,3.18],[cx+5.59*k,3,.709],[cx+3.08*k,3,1.799]],.553,cover,6);
  for(const [parent,batch] of stacks){
    for(const [m,list] of batch){
      const item=new THREE.Mesh(mergeGeometries(list),m);
      item.name=m.name;parent.add(item);
    }
  }
  setState(root,false);
  return root;
}
