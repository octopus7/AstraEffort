import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 1 m factory-wall insert on the 1 m grid. Use at a pier line between wall panels.
// The backing spans x = -0.5..0.5, z = -0.175..0.175, y = 0..4 m.
// Street side +Z. The shaft projects 0.25 m and the drip moulding projects 0.36 m.
export const view = [.78,.34,1];

// A little lime residue in the pores of the stone and firing variation in the brick.
function masonrySurface(stone) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  let seed = stone ? 8612 : 537;
  const rng = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  ctx.fillStyle = stone ? '#f8f5ef' : '#fff8ef';
  ctx.fillRect(0,0,512,512);
  for (let i=0;i<9000;i++) {
    const x = 512*rng(), y = 512*rng();
    const w = i<380 ? 4+18*rng() : 1+3*rng();
    ctx.globalAlpha = i<380 ? .02+.055*rng() : .05+.17*rng();
    ctx.fillStyle = i%3 ? (stone ? '#454543' : '#63332a') : '#fffff9';
    ctx.fillRect(x,y,w,w*(.28+.74*rng()));
  }
  for (let k=0;k<48;k++) {
    const x=512*rng(),y=512*rng();
    ctx.fillStyle = k%2 ? '#fff6db' : '#634536';
    for (let j=0;j<52;j++) {
      ctx.globalAlpha = .05+.19*rng();
      ctx.fillRect(x+24*rng(),y+8*rng(),.7+3*rng(),.4+2*rng());
    }
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createProp() {
  const root = new THREE.Group(); root.name = 'Projecting mill wall pier';
  const batches = new Map();
  const material = (name,color,roughness,metalness=0,map=null) => new THREE.MeshStandardMaterial({
    name,color,roughness,metalness,map,vertexColors:true
  });
  const fired = masonrySurface(false), grit = masonrySurface(true);
  const brick = material('Kiln red common brick',0xa7543c,.86,0,fired);
  const darkBrick = material('Vitrified red brick',0x813f32,.71,0,fired);
  const ochre = material('Burnt ochre brick dressings',0xc17848,.77,0,fired);
  const granite = material('Warm dressed granite',0x998f80,.79,0,grit);
  const cap = material('Honed buff stone arrises',0xb7a78e,.74,0,grit);
  const lime = material('Warm sand and lime pointing',0xc2ae94,.92,0,grit);
  const iron = material('Dark teal cast iron',0x255052,.45,.44);
  const lip = material('Worn iron mouldings',0x44716c,.43,.52);
  const dark = material('Oiled tie rod',0x3e4142,.45,.6);
  const bronze = material('Oxidised bronze washer',0xb28245,.39,.65);
  const PI = Math.PI;
  let seed = 537;
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function deposit(g,m,tint=1) {
    const {position:p,normal:n} = g.attributes;
    const uv = [],color = [], ox=rand(),oy=rand();
    const variant = (rand()-.5)*.055;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const u=Math.abs(n.getX(i))>.65 ? z:x;
      const v=Math.abs(n.getY(i))>.65 ? -z:y;
      uv.push(u*2+ox,v*2+oy);
      const value=tint*(1+.065*n.getY(i));
      color.push(value*(1+variant),value,value*(1-variant));
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=.005,tint=1){
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    deposit(g.translate(x,y,z),m,tint);
  }
  // A mason's cut weathering with splayed front corners and a square back.
  // Profiles give height, half-width and projection in the wall coordinates.
  function dressing(m,rows,rear=.156,chamfer=.035,tint=1){
    const outline=[];
    for(const [h,w,f] of rows){
      outline.push([[-w,h,rear],[-w,h,f-chamfer],[-w+chamfer,h,f],
        [w-chamfer,h,f],[w,h,f-chamfer],[w,h,rear]]);
    }
    const pos=[];
    function tri(a,b,c){pos.push(...a,...b,...c);}
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i];
      for(let j=0;j<6;j++){
        const k=(j+1)%6;
        tri(a[j],a[k],b[j]);tri(a[k],b[k],b[j]);
      }
    }
    const bottom=outline[0],top=outline[outline.length-1];
    for(let j=1;j<5;j++){
      tri(bottom[0],bottom[j+1],bottom[j]);
      tri(top[0],top[j],top[j+1]);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.computeVertexNormals();deposit(g,m,tint);
  }
  // Backing and pier beds terminate at the grid, so neighbouring modules can meet flush.
  block(lime,0,2,0,.981,4,.328,0);
  block(lime,0,1.999,.28,.728,2.997,.265,0);
  for(let row=0;row<32;row++){
    const h=(row+.5)*.125;
    const offset=row%2===0?.125:0;
    for(let j=-1;j<4;j++){
      const left=Math.max(-.5,-.5+.25*j+offset);
      const right=Math.min(.5,-.25+.25*j+offset);
      if(right-left<.02)continue;
      const face=row===4||row===26 ? darkBrick : brick;
      const lo=left===-.5?left:left+.0055, hi=right===.5?right:right-.0055;
      block(face,(lo+hi)/2,h,0,hi-lo,.114,.35,.0045,.89+.22*rand());
    }
  }
  // Granite foot and a double-bevelled water table protect the first brick courses.
  dressing(granite,[[0,.479,.505],[.025,.479,.505],[.04,.467,.49],[.122,.467,.49]],.15,.045,.85);
  dressing(lime,[[.12,.449,.469],[.14,.449,.469]]);
  dressing(granite,[[.133,.455,.482],[.147,.46,.487],[.353,.46,.487],[.37,.449,.478]],.156,.043);
  dressing(cap,[[.37,.46,.484],[.388,.474,.505],[.425,.474,.505],[.486,.407,.444],[.5,.407,.444]]);
  dressing(darkBrick,[[.5,.399,.442],[.57,.399,.442],[.583,.385,.426]],.162,.018);
  dressing(ochre,[[.584,.383,.426],[.617,.383,.426]],.16,.015);
  // Alternate full stretchers and half-brick returns. Dark corner courses pick up the capital.
  for(let row=5;row<27;row++){
    const y=(row+.5)*.125;
    const cuts=row%2===0?[-.375,-.125,.125,.375]:[-.375,-.25,0,.25,.375];
    for(let j=1;j<cuts.length;j++){
      const width=cuts[j]-cuts[j-1],x=cuts[j]-width*.5;
      const isHeader=width<.2;
      const m=row===26 ? darkBrick : (isHeader&&row%6===5?ochre:brick);
      const depth=.255+rand()*.0025;
      block(m,x,y,.425-depth*.5,width-.0105,.114,depth,.005,.84+.28*rand());
    }
  }
  // Projecting corbels, soldier band, and the cut stone bearing course.
  dressing(granite,[[3.37,.384,.432],[3.393,.397,.445],[3.42,.406,.454],[3.438,.406,.454]]);
  dressing(cap,[[3.438,.406,.454],[3.45,.425,.473],[3.492,.425,.473],[3.5,.415,.468]]);
  block(lime,0,3.624,.303,.862,.248,.272,0);
  for(let j=-3;j<=3;j++){
    const x=j*.125;
    block(j%2?brick:darkBrick,x,3.622,.312,.114,.236,.287,.006,.95+.11*rand());
    if(j%2!==0){
      const g=new THREE.Shape();
      g.moveTo(.441,3.528);g.lineTo(.454,3.528);g.lineTo(.477,3.56);
      g.bezierCurveTo(.477,3.615,.488,3.643,.512,3.667);
      g.lineTo(.512,3.74);g.lineTo(.441,3.74);g.closePath();
      const c=new THREE.ExtrudeGeometry(g,{depth:.095,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:5});
      deposit(c.rotateY(-PI/2).translate(x+.0475,0,0),ochre);
    }
  }
  dressing(granite,[[3.746,.434,.513],[3.784,.434,.513],[3.805,.463,.526]],.155,.032,.83);
  dressing(cap,[[3.805,.463,.526],[3.817,.476,.535],[3.875,.476,.535],[3.891,.452,.51]],.154,.032);
  dressing(granite,[[3.891,.446,.505],[3.987,.446,.505],[4,.435,.494]],.154,.038);
  // Cast pattress and central nut for the through-wall tie rod. A simpler washer is visible inside.
  function disk(m,y,z,r,d,sides=24,ang=0){
    const g=new THREE.CylinderGeometry(r,r,d,sides);
    deposit(g.rotateX(PI/2).rotateZ(ang).translate(0,y,z),m);
  }
  function ring(m,y,z,r,thickness){
    deposit(new THREE.TorusGeometry(r,thickness,7,28).translate(0,y,z),m);
  }
  const h=2.94;
  disk(iron,h,.432,.163,.029);
  ring(lip,h,.447,.15,.0095);
  const plate=new THREE.Shape();
  for(let j=0;j<8;j++){
    const a=PI*.25*j,r=j%2?.105:.238;
    const q=[r*Math.cos(a),r*Math.sin(a)];
    if(j===0)plate.moveTo(...q);else plate.lineTo(...q);
  }
  plate.closePath();
  deposit(new THREE.ExtrudeGeometry(plate,{depth:.018,bevelThickness:.005,bevelSize:.006,bevelSegments:2}).translate(0,h,.438),iron);
  for(let k=0;k<4;k++){
    const a=k*PI/2;
    deposit(new RoundedBoxGeometry(.146,.021,.014,1,.005).translate(.113,0,0).rotateZ(a).translate(0,h,.463),lip);
  }
  disk(lip,h,.464,.091,.024);
  disk(bronze,h,.478,.067,.014);
  disk(dark,h,.499,.049,.036,6,PI/6);
  disk(lip,h,.518,.024,.006,12);
  disk(iron,h,-.18,.139,.022,8,PI/8);
  ring(lip,h,-.191,.106,.007);
  disk(bronze,h,-.198,.064,.016);
  disk(dark,h,-.219,.045,.038,6);
  for(const [m,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
