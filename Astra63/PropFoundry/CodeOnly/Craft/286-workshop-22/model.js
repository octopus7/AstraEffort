import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.97,.12,1];
const tau=2*Math.PI;

// Pigment and worn-through areas on the sound bow. V is the actual height
// of the casting so that the painted signal bands stay level round the flare.
function signalPaint() {
  let state=732941;
  const noise=()=>((state=(Math.imul(state,1103515245)+12345)>>>0)/4294967296);
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=512;
  const c=canvas.getContext('2d');
  const coat=c.createLinearGradient(0,0,0,512);
  [[0,'#892b1e'],[.16,'#c83721'],[.46,'#d84129'],[.79,'#bd2d1b'],[1,'#8d241d']]
    .forEach(([stop,color])=>coat.addColorStop(stop,color));
  c.fillStyle=coat;c.fillRect(0,0,1536,512);
  c.fillStyle='#f3dfb1';
  for(const [y,h] of [[252,21],[282,3.5],[405,4]]){
    c.fillRect(0,512-(y+h-200)*512/290,1536,h*512/290);
  }
  // Grime streaks below the shoulder and little knocks at the high spots.
  for(let i=0;i<1090;i++) {
    const len=6+noise()*183, x=noise()*1536, y=80+noise()*351;
    const trail=c.createLinearGradient(x,y,x,y+len);
    trail.addColorStop(0,'rgba(58,26,19,'+(.018+noise()*.04)+')');
    trail.addColorStop(1,'rgba(78,30,21,0)');
    c.fillStyle=trail;c.fillRect(x,y,.6+noise()*3,len);
  }
  for(let i=0;i<17000;i++){
    c.fillStyle=i%3?'rgba(77,33,19,.19)':'rgba(255,212,131,.31)';
    c.fillRect(noise()*1536,noise()*512,.4+noise()*1.7,.6+noise()*1.1);
  }
  const levels=[231,233,251,273,285,383,408,433,444];
  for(let i=0;i<137;i++){
    const x=1536*noise(), y=512-(levels[Math.floor(noise()*levels.length)]-200)*512/290;
    const w=3+noise()*17;
    for(let j=0;j<17;j++) {
      c.fillStyle=j%3?'#91402c':'#d29453';
      c.fillRect(x+noise()*w,y+3*noise(),noise()*2+.45,noise()*1.55);
    }
  }
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

export function createProp(){
  const root=new THREE.Group();root.name='Hand rung machinery stop bell';
  const model=new THREE.Group();root.add(model);model.scale.setScalar(.001);model.position.z=.032;
  const mat=(name,color,metalness,roughness,extra={})=>new THREE.MeshStandardMaterial({
    name,color,metalness,roughness,...extra
  });
  const paint=mat('Vermilion signal enamel over bell metal',0xf9eee1,.33,.37,{map:signalPaint()});
  const red=mat('Red lead on forged handle',0xbb3322,.4,.31);
  const iron=mat('Painted Prussian blue cast iron',0x28434f,.52,.38);
  const edge=mat('Blue gray iron beading',0x416371,.49,.34);
  const dark=mat('Oiled hex bolts',0x273238,.72,.36);
  const steel=mat('Galvanized chain and washers',0x98a7a6,.78,.32);
  const bronze=mat('Raw bronze inside waist',0x7d4728,.59,.52);
  const aged=mat('Oxidized gunmetal',0xa96636,.69,.4);
  const brass=mat('Burnished bell bronze',0xd89949,.79,.27);
  const bright=mat('Buffed gold highlights',0xf1bd6f,.8,.29);
  const wood=mat('Oiled walnut hand grip',0x874221,.07,.36);
  function add(g,m,x=0,y=0,z=0){
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);model.add(a);return a;
  }
  function turn(m,p,n=64,x=0,y=0,z=0,axis='y'){
    const g=new THREE.LatheGeometry(p.map(point=>new THREE.Vector2(...point)),n);
    if(m===paint){
      const h=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<h.count;i++)uv.setY(i,(h.getY(i)-200)/290);
    }
    if(axis==='x')g.rotateZ(-Math.PI/2);
    if(axis==='z')g.rotateX(Math.PI/2);
    return add(g,m,x,y,z);
  }
  function bead(r,y,d,m,n=64){
    const g=new THREE.TorusGeometry(r,d,6,n);
    g.rotateX(Math.PI/2);return add(g,m,0,y,0);
  }
  function bar(m,x,y,z,w,h,d,r=4){
    return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function rod(m,x,y,z,r,l,n=24,axis='y'){
    const g=new THREE.CylinderGeometry(r,r,l,n);
    if(axis==='x')g.rotateZ(Math.PI/2);
    if(axis==='z')g.rotateX(Math.PI/2);
    return add(g,m,x,y,z);
  }
  function plate(m,path,z,d,bevel=3,alongZ=false) {
    const g=new THREE.ExtrudeGeometry(path,{depth:d,bevelSegments:2,bevelSize:bevel,
      bevelThickness:bevel,curveSegments:8});
    if(alongZ){
      // Plate in the Z/Y plane. Leave the web centered on the bracket.
      g.translate(0,0,-d/2);g.rotateY(-Math.PI/2);
    }
    return add(g,m,0,0,z);
  }

  // Hollow skirt, heavy striking rim and domed crown. The inner curve
  // deliberately thickens at the sound bow, where the clapper strikes.
  turn(paint,[[194,213],[194,220],[189,227],[177,236],[163,248],
    [151,262],[140,279],[130,297],[122,320],[115,349],[111,376],
    [108,404],[106,422],[102,438],[96,451],[85,461],[70,470],[52,476],
    [36,478],[0,478]],88);
  turn(bronze,[[0,465],[40,465],[65,458],[82,448],[91,433],[94,417],
    [97,370],[104,330],[112,298],[127,264],[146,241],[157,230],
    [162,218],[167,207],[174,203]],72);
  turn(brass,[[169,206],[171,202],[176,200],[190,200],[194,202],
    [196,206],[196,212],[194,217],[191,219],[188,217]],88);
  bead(193.4,205,2.45,aged,80);
  bead(194.6,213,1.6,bright,80);
  bead(181,233,3.7,aged,80);bead(176.8,237,1.9,brass,80);
  bead(113,364,2.8,red);bead(111.7,371,1.45,aged);
  bead(107,420,4.25,brass);bead(105,428,2,aged);
  bead(101.6,440,2.6,red);
  // Crown shank, isolating washers and nut through the cantilever.
  turn(aged,[[0,471],[54,471],[56,475],[55,479],[49,483],
    [40,484],[36,490],[35,501],[0,501]],48);
  bead(50,481,2.5,brass,48);
  rod(dark,0,499,0,30,26);
  rod(brass,0,496,0,39,8,40);
  rod(steel,0,506,0,41,7,40);
  turn(iron,[[0,509],[42,509],[46,511],[47,515],[47,543],[44,547],[0,548]],48);
  rod(brass,0,551,0,46,9,40);
  rod(steel,0,559,0,31,8,32);
  rod(aged,0,572,0,23,20,6);
  rod(bright,0,583,0,13,5,28);
  rod(dark,0,586,0,11,5,24);

  // The triangular open web carries the weight of the bell back to the wall.
  const back=new THREE.Shape();
  back.moveTo(-32,292);back.lineTo(-65,318);back.lineTo(-65,566);
  back.lineTo(-33,598);back.lineTo(33,598);back.lineTo(65,566);
  back.lineTo(65,318);back.lineTo(32,292);back.closePath();
  plate(iron,back,-255,20,5);
  bar(edge,0,451,-233,79,262,19,8);
  bar(iron,0,451,-223,58,242,15,6);
  for(const y of [332,550])for(const x of [-47,47]){
    rod(aged,x,y,-228,14,8,22,'z');
    rod(steel,x,y,-221,11.5,7,6,'z');
    rod(dark,x,y,-216,6,4,12,'z');
    rod(dark,x,y,-260.3,9.5,1.3,18,'z');
    rod(aged,x,y,-261.1,5,1.2,18,'z');
  }
  const rib=new THREE.Shape();
  rib.moveTo(-224,353);
  rib.bezierCurveTo(-178,365,-165,414,-134,444);
  rib.bezierCurveTo(-105,480,-71,494,-21,511);
  rib.lineTo(-21,527);rib.lineTo(-224,527);rib.closePath();
  const gap=new THREE.Path();
  gap.moveTo(-193,410);gap.quadraticCurveTo(-203,406,-204,420);
  gap.lineTo(-204,482);gap.quadraticCurveTo(-204,496,-187,496);
  gap.lineTo(-123,496);gap.quadraticCurveTo(-107,495,-120,486);
  gap.quadraticCurveTo(-167,456,-193,410);gap.closePath();
  rib.holes.push(gap);
  plate(edge,rib,0,24,4,true);
  bar(iron,0,532,-111,67,42,235,8);
  bar(edge,0,548,-115,81,14,226,6);
  bar(iron,0,561,-157,29,15,137,5);
  bar(iron,0,532,-203,91,61,38,6);
  bar(aged,0,532,-182,75,48,8,3.7);
  for(const z of [-199,-85]){
    const length=z===-85?77:98;
    rod(brass,0,533,z,10,length,22,'x');
    rod(dark,0,533,z,7,length+7,6,'x');
  }
  // Narrow rectangular shaft, pear-shaped hammer, swivel eye.
  rod(dark,0,370,0,12,195,16);
  rod(brass,0,289,0,16,31,24);
  turn(aged,[[0,166],[18,166],[27,172],[32,181],[35,194],[35,206],
    [30,219],[22,228],[16,241],[13,263],[14,280],[0,280]],36);
  bead(34,191,2,brass,32);
  rod(brass,0,165,0,17,10,24);
  add(new THREE.TorusGeometry(12,4.6,8,28),brass,0,151,0);

  // Separate, interlocked oval chain links and a wide hand pull.
  for(let i=0;i<4;i++) {
    const g=new THREE.TorusGeometry(8.8,3.15,8,24);
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++) {
      const y=p.getY(j);
      p.setY(j,y+Math.sign(y)*4.15);
    }
    add(g,i%2?brass:steel,0,133-18*i,0).rotation.y=i%2?.2:Math.PI/2+.2;
  }
  const start=model.children.length;
  const pull=new THREE.Shape();
  pull.moveTo(-68,17);
  pull.quadraticCurveTo(-71,34,-57,45);pull.lineTo(-11,73);
  pull.quadraticCurveTo(0,80,11,73);pull.lineTo(57,45);
  pull.quadraticCurveTo(71,34,68,17);pull.lineTo(57,17);
  pull.quadraticCurveTo(58,28,49,35);pull.lineTo(6,59);
  pull.quadraticCurveTo(0,62,-6,59);pull.lineTo(-49,35);
  pull.quadraticCurveTo(-58,28,-57,17);pull.closePath();
  plate(red,pull,0,10,2.6,true).rotation.y=Math.PI/2;
  rod(aged,0,70,0,7,19,20,'z');
  rod(bright,0,70,0,4,22,12,'z');
  rod(steel,0,13,0,7,148,20,'x');
  turn(wood,[[0,-55],[10,-55],[12,-53],[13,-44],[12,-33],
    [11,-23],[12,0],[11,23],[12,33],[13,44],[12,53],[10,55],[0,55]],
    28,0,13,0,'x');
  for(const s of [-1,1]) {
    rod(brass,s*53,13,0,13,8,24,'x');
    rod(red,s*64,13,0,12,14,24,'x');
    rod(bright,s*73,13,0,8,5,6,'x');
  }
  // The chain allows the grip to hang at a slight angle to the wall.
  const swivel=new THREE.Group();
  swivel.add(...model.children.slice(start));
  swivel.rotation.y=.46;model.add(swivel);
  return root;
}
