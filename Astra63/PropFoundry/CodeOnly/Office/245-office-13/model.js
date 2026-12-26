import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.52,.88,1];

// Portable shop till. Dimensions in millimetres, origin below the case.
export function createProp() {
  const group = new THREE.Group(), parts = new Map();
  const pi = Math.PI, R = pi / 2;
  const mat = (name, color, metalness, roughness, map=null) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness, map});
  const paint = mat('Bottle green japanned tin',0x15524f,.31,.29);
  const rim = mat('Worn jade enamel',0x337971,.23,.35);
  const deep = mat('Shadowed green lacquer',0x102d2f,.23,.43);
  const gold = mat('Polished yellow brass',0xebb456,.71,.3);
  const brass = mat('Antique brass',0xb27637,.62,.41);
  const dark = mat('Oxidized spring steel',0x2c2521,.56,.38);
  const oak = mat('Quarter sawn pearwood',0xb66735,.06,.43);
  const oakEdge = mat('Beeswaxed pearwood edge',0xdf9b55,.06,.34);
  const felt = mat('Dark wine red baize',0x671e28,.01,.95);
  const leather = mat('Russet carrying strap',0x7b361f,.08,.42);
  const money = [
    mat('Milled silver',0xc7c9bb,.59,.36),
    mat('Old red copper',0xde804f,.56,.38),
    mat('Golden coin alloy',0xf0bb59,.63,.31)
  ];
  function cloth(name,w,h,draw,metal,rough) {
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(c); map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=8;
    return mat(name,0xffffff,metal,rough,map);
  }
  // Indented stitched diamonds on the velvet insert.
  const padding=cloth('Tufted garnet velvet',1280,720,(c,w,h)=>{
    c.fillStyle='#74252b'; c.fillRect(0,0,w,h);
    const dx=w/6, dy=h/4;
    for(let row=-1;row<=9;row++){
      for(let col=-1;col<=6;col++){
        c.save(); c.translate(dx*(col+(row%2===0?.5:0)),row*dy/2); c.scale(dx/2,dy/2);
        c.beginPath();c.moveTo(-1,0);c.lineTo(0,-1);c.lineTo(1,0);c.lineTo(0,1);c.closePath();
        const colr=c.createRadialGradient(-.16,-.28,.01,0,0,.95);
        colr.addColorStop(0,'#ae4744');colr.addColorStop(.62,'#912f38');colr.addColorStop(1,'#48101d');
        c.fillStyle=colr;c.fill();
        c.lineWidth=.045;c.strokeStyle='#52111d';c.stroke();
        c.setLineDash([.036,.055]);c.lineWidth=.012;c.strokeStyle='#df9b73';c.stroke();c.restore();
      }
    }
    for(let i=0;i<32000;i++){
      c.fillStyle=i%2?'#390b1b22':'#ffd79a1a';
      c.fillRect((i*199)%w,(Math.sin(31*i)+1)*h/2,1.7,1.6);
    }
  },.03,.83);
  const die=cloth('Minted laurel and beaded rims',1536,512,(c,w,h)=>{
    for(let i=0;i<3;i++){
      c.save(); c.translate(256+512*i,256);
      c.fillStyle=['#cbcbbf','#da8755','#f0be5e'][i]; c.fillRect(-256,-256,512,512);
      for(const layer of [0,1]){
        c.save();c.translate(0,layer? -3:5);
        c.fillStyle=c.strokeStyle=(layer?['#fffee8','#ffbb82','#ffeb9f']:['#756d5a','#8c3922','#a4692b'])[i];
        c.lineWidth=9;c.beginPath(); c.arc(0,0,239,0,2*pi);c.stroke();
        for(let j=0;j<56;j++){
          c.rotate(pi/28);c.beginPath();c.arc(0,218,5,0,2*pi);c.fill();
        }
        c.lineWidth=6;c.beginPath();c.arc(0,0,168,-.35,pi+.35);c.stroke();
        for(const s of [-1,1]) for(let j=0;j<9;j++) {
          c.save();c.scale(s,1);c.rotate(j*.21-.25);
          c.beginPath(); c.ellipse(177,0,10,24,.52,0,2*pi);c.fill();
          c.beginPath(); c.ellipse(150,0,9,21,-.62,0,2*pi);c.fill();
          c.restore();
        }
        c.font='bold 199px Georgia,serif';c.textAlign='center';c.fillText(['10','1','5'][i],0,56);
        c.beginPath();for(let j=0;j<10;j++){
          const l=j%2?14:34;
          c.lineTo(l*Math.sin(j*pi/5),-148-l*Math.cos(j*pi/5));
        }c.closePath();c.fill();c.restore();
      }
      c.restore();
    }
  },.48,.36);
  let lid=false;
  function add(m,g,x,y,z,rx=0,ry=0,rz=0) {
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);
    if(lid){g.rotateX(-.38);g.translate(0,78,-93);}
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0,rx=0,ry=0) {
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry);
  }
  function disc(m,x,y,z,r,h,rx=0,ry=0,n=16) {
    add(m,new THREE.CylinderGeometry(r,r,h,n),x,y,z,rx,ry);
  }
  function stud(x,y,z,ry=0) {
    disc(brass,x,y,z,3.45,2,R,ry,12);
    disc(gold,x+Math.sin(ry)*.95,y,z+Math.cos(ry)*.95,2.4,1.65,R,ry,10);
    box(dark,x+Math.sin(ry)*1.82,y,z+Math.cos(ry)*1.82,3.6,.53,.24,0,0,ry);
  }
  function cut(m,pts,x,y,z,d,b,ry=0) {
    const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    add(m,new THREE.ExtrudeGeometry(shape,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1}).translate(0,0,-d/2),x,y,z,0,ry);
  }
  // Rolled perimeter and raised floor support the removable sorting tray.
  for(const x of [-122,122])for(const z of [-70,70]){
    disc(dark,x,4,z,12,8);disc(brass,x,8,z,13,4);
  }
  box(deep,0,14,0,293,16,187,6);
  box(brass,0,19,0,295,6,189,2.5);
  box(paint,0,38,0,292,40,186,5);
  box(rim,0,54,0,293,6,187,2);
  box(paint,0,56,0,292,10,186,2);
  for(const s of [-1,1]) {
    box(paint,0,66,89*s,292,20,8,3);
    box(paint,s*142,66,0,8,20,179,2);
    box(gold,0,75,89*s,292,4,9,1.7);
    box(gold,s*142,75,0,9,4,175,1.6);
    box(deep,0,77.4,89*s,287,2,5,.7);
    box(deep,s*142,77.4,0,5,2,175,.7);
    box(gold,0,28,s*93,276,1.4,1.5);
    box(gold,s*146,28,0,1.5,1.4,178);
    for(const t of [-1,1]){
      // Small folded brass corner guards.
      const pts=[[-13,-8],[13,-8],[13,1],[8,2],[5,8],[-5,8],[-8,2],[-13,1]];
      cut(brass,pts,s*133,25,t*94,2,.9);
      cut(brass,pts,s*147,25,t*80,2,.9,R);
      stud(s*133,26,t*96,t===1?0:pi);
      stud(s*149,26,t*80,s*R);
      box(gold,s*145,46,t*92,5,51,5,2);
    }
  }
  // Scalloped brass escutcheon, keyhole and receiver slot.
  const lock=[[-25,-9],[-18,-10],[-13,-16],[13,-16],[18,-10],[25,-9],[25,9],[17,10],[13,16],[-13,16],[-17,10],[-25,9]];
  cut(brass,lock,0,47,95,4,1.6);
  disc(gold,0,47,99,14,4,R,0,32);
  disc(brass,0,47,101,11,2,R,0,28);
  disc(dark,0,50,102.5,4,1.8,R);
  cut(dark,[[-2,5],[2,5],[3,-4],[-3,-4]],0,44,102.5,2,.1);
  for(const x of [-19,19])stud(x,47,99);
  box(gold,0,68,96,32,11,7,2);
  box(dark,0,74,96,20,1,4);
  // Warm timber removable tray. Four rear compartments and three front.
  box(oak,0,59,0,274,6,167,2);
  box(felt,0,62,0,270,3,163,1);
  for(const s of [-1,1]){
    box(oak,0,69,81*s,274,16,5,1.6);
    box(oak,s*134,69,0,5,16,162,1.6);
    box(oakEdge,0,76.5,81*s,269,2,4,.95);
    box(oakEdge,s*134,76.5,0,4,2,161,.95);
  }
  box(oak,0,69,0,267,16,5,1.8);
  box(oakEdge,0,76,0,266,3,4,1);
  for(const [x,z] of [[-67,-40],[0,-40],[67,-40],[-44,40],[44,40]]){
    box(oak,x,69,z,4,16,78,1.6);
    box(oakEdge,x,76,z,3.2,3,76,1);
  }
  // One continuous turned profile per stack. The grooves pick up the wear
  // between coins, with a separate relief print on the visible top.
  function coins(x,z,alloy,n,a,y=63.5) {
    const r=[15.4,12.8,14.6][alloy], t=[2.25,2.03,2.15][alloy], pts=[];
    for(let j=0;j<n;j++){
      pts.push(new THREE.Vector2(r-.55,j*t),new THREE.Vector2(r,j*t+.43),new THREE.Vector2(r,(j+1)*t-.28));
    }
    pts.push(new THREE.Vector2(r-.48,n*t));
    add(money[alloy],new THREE.LatheGeometry(pts,24),x,y,z);
    const g=new THREE.CircleGeometry(r-.44,24),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(alloy+uv.getX(i))/3);
    add(die,g,x,y+n*t,z,-R,a);
  }
  coins(-110,-58,1,9,.13);coins(-84,-48,1,4,-.28);coins(-102,-21,1,2,.52);
  coins(-33,-53,0,7,-.33);coins(-38,-21,0,3,.64);
  coins(27,-56,2,4,.41);coins(39,-25,2,8,-.05);
  coins(98,-60,0,1,.91);coins(97,-29,0,3,-.3);coins(109,-36,0,1,.46,70.25);
  coins(-109,25,0,4,.27);coins(-74,30,0,6,-.12);coins(-96,59,0,2,-.75);
  coins(-19,23,2,8,.09);coins(16,26,2,3,-.7);coins(1,57,2,2,-.16);coins(14,56,2,1,.49,67.8);
  coins(70,22,1,4,-.13);coins(99,28,1,7,.35);coins(77,54,1,2,.71);coins(109,57,1,1,-.2);
  for(const s of [-1,1]){
    box(brass,93*s,65,-95,36,24,4,1.9);
    disc(brass,93*s,78,-93,5.3,44,R,R);
    disc(gold,93*s,78,-93,5.9,22,R,R);
    for(const t of [-1,1])stud(93*s+t*11,61,-98,pi);
  }
  // The entire lid is constructed in local hinge coordinates.
  lid=true;
  box(paint,0,94,-20,292,187,17,7);
  box(rim,0,94,-28,273,167,6,2.6);
  box(paint,0,94,-31,264,158,5,2.4);
  box(deep,0,94,-12,283,177,9,4);
  for(const s of [-1,1]) {
    box(paint,142*s,94,-8,8,184,20,3);
    box(paint,0,94+89*s,-8,284,9,20,3);
    box(gold,142*s,94,2,8,183,3,1);
    box(gold,0,94+89*s,2,286,8,3,1);
    box(brass,0,94+78*s,-5,265,4,6,1);
    box(brass,131*s,94,-5,4,155,6,1);
    for(const t of [-1,1]){
      stud(s*142,94+t*80,4);
      stud(s*123,94+t*68,-34,pi);
    }
  }
  box(felt,0,94,-6,259,153,9,4);
  add(padding,new THREE.PlaneGeometry(256,150),0,94,-1.3);
  for(let row=1;row<8;row++) for(let col=0;col<(row%2?6:5);col++){
    const x=256*((col+(row%2?.5:1))/6-.5), y=19+150*row/8;
    disc(felt,x,y,-.98,3.3,1.35,R,0,10);
    disc(brass,x,y,-.4,1.9,1.6,R,0,10);
  }
  for(const s of [-1,1]){
    box(gold,93*s,9,3,23,13,3,1);
    stud(93*s,10,5);
    box(brass,70*s,94,-36,30,26,5,2);
    box(leather,65*s,94,-41,23,17,6,2);
    stud(77*s,94,-43,pi);
    disc(gold,57*s,94,-45,3.8,25);
  }
  // Fold-down strap on the exterior and small sprung catch at the lip.
  const path=new THREE.CatmullRomCurve3([[-58,0,-45],[-48,0,-54],[-33,0,-58],[33,0,-58],[48,0,-54],[58,0,-45]].map(p=>new THREE.Vector3(...p)));
  const grip=new THREE.Shape([[-2,-8],[2,-8],[3,-6],[3,6],[2,8],[-2,8],[-3,6],[-3,-6]].map(p=>new THREE.Vector2(...p)));
  add(leather,new THREE.ExtrudeGeometry(grip,{steps:24,extrudePath:path,bevelEnabled:false}),0,94,0);
  box(brass,0,182,-22,36,14,16,2);
  disc(gold,0,189,-21,4,38,R,R);
  box(gold,0,191,-7,16,4,27,1.5);
  box(brass,0,188,8,16,9,5,1.4);
  for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;group.add(mesh);
  }
  group.scale.setScalar(.001);
  group.name='Open shop coin box';
  return group;
}
