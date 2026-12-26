import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI, tau=2*pi, X=[0,0,-pi/2], Z=[pi/2,0,0];
const v=p=>new THREE.Vector3(...p);
const metal=(name,color,m=.56,r=.34)=>new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r});

export function createProp(){
  const out=new THREE.Group(), batches=new Map();
  function put(g,m,pos,rot){
    if(rot) g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos).scale(.001,.001,.001);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,pos,profile,axis=null,n=28){
    put(new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),m,pos,axis);
  }
  function cyl(m,pos,r,h,axis=null,n=16){
    put(new THREE.CylinderGeometry(r,r,h,n),m,pos,axis);
  }
  function collar(m,pos,r,h,axis=null,n=20,b=Math.min(h*.2,r*.09)){
    const a=h*.5;
    turn(m,pos,[[0,-a],[r-b,-a],[r,b-a],[r,a-b],[r-b,a],[0,a]],axis,n);
  }
  function rim(m,pos,outer,inner,h,axis=null,n=28,b=Math.min(h*.24,(outer-inner)*.22)){
    const a=h*.5;
    turn(m,pos,[[inner,-a],[outer-b,-a],[outer,b-a],[outer,a-b],[outer-b,a],[inner,a],[inner,-a]],axis,n);
  }
  function plate(m,pos,shape,thick,b,rot){
    const g=new THREE.ExtrudeGeometry(shape,{depth:thick-2*b,bevelEnabled:b>0,bevelSegments:1,bevelThickness:b,bevelSize:b,curveSegments:4});
    put(g.translate(0,0,b-thick/2),m,pos,rot);
  }
  function slab(m,pos,w,h,d,r,b,rot){
    const a=w/2-b,c=h/2-b,s=new THREE.Shape();
    r=Math.min(a,c,r);
    s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.quadraticCurveTo(a,-c,a,r-c);
    s.lineTo(a,c-r);s.quadraticCurveTo(a,c,a-r,c);s.lineTo(r-a,c);
    s.quadraticCurveTo(-a,c,-a,c-r);s.lineTo(-a,r-c);s.quadraticCurveTo(-a,-c,r-a,-c);
    plate(m,pos,s,d,b,rot);
  }
  function lead(m,r,...pts){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)),pts.length*3,r,7),m,[0,0,0]);
  }

  out.name='Laboratory open winding electromagnet';
  const teal=metal('Marine green japanned iron',0x286461,.43,.305);
  const deep=metal('Dark green cast iron',0x1c4142,.5,.39);
  const steel=metal('Polished soft iron',0xb0b9bd,.75,.31);
  const iron=metal('Heat blued steel',0x52616e,.67,.35);
  const bronze=metal('Old bronze',0x9c6738,.68,.38);
  const brass=metal('Turned brass',0xe4b05c,.77,.29);
  const rubber=metal('Hard black rubber',0x29232a,.18,.365);
  const cream=metal('Bone coloured insulating fibre',0xf3dba3,.13,.32);
  const red=metal('Red cotton braid',0xad392b,.12,.56);
  const copper=metal('Shellacked copper turns',0xe57638,.69,.305);
  copper.vertexColors=true;
  const brown=metal('Dark walnut mouldings',0x593329,.14,.4);
  const oak=metal('Oiled quarter sawn oak',0xad6640,.09,.395);
  // A narrow, irregular grain follows the long axis of the mounted instrument.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=320;
    const c=canvas.getContext('2d');
    c.fillStyle='#f8f2ec';c.fillRect(0,0,768,320);
    for(let i=-5;i<208;i++){
      c.beginPath();
      c.lineWidth=1.2+.5*Math.cos(i*57);
      c.strokeStyle='rgba(115,62,44,'+(.08+.042*Math.sin(i*97))+')';
      for(let x=0;x<787;x+=9){
        const y=i*1.63+1.4*Math.sin(i*3.1)+3*Math.sin(i*.125+x*.012)+Math.sin(x*.038+i*.56);
        c.lineTo(x,y);
      }
      c.stroke();
    }
    oak.map=new THREE.CanvasTexture(canvas);
    oak.map.name='Oak grain';
    oak.map.colorSpace=THREE.SRGBColorSpace;
  }
  const Y=222,C=-23;
  // Integrated hardwood terminal board, moulded skirt and rubber pads.
  for(const s of [-1,1])for(const j of [-1,1]){
    collar(rubber,[263*s,6,105*j],24,12,null,14);
    cyl(bronze,[263*s,12,105*j],22,6);
  }
  slab(brown,[0,19,0],625,306,14,42,3,Z);
  slab(bronze,[0,26,0],617,298,4,41,.8,Z);
  slab(oak,[0,36,0],608,289,24,39,3,Z);
  slab(brown,[0,48,0],611,292,6,40,1.3,Z);
  slab(oak,[0,55,0],618,299,12,41,2.5,Z);
  for(const g of batches.get(oak)){
    const p=g.attributes.position,uv=g.attributes.uv;
    for(let n=0;n<p.count;n++){
      uv.setXY(n,p.getX(n)/.63+.5,(p.getZ(n)+.5*p.getY(n)-.02)/.338+.5);
    }
  }
  // A continuous iron return yoke supports two opposed horizontal spools.
  const frame=new THREE.Shape();
  frame.moveTo(-259,66);
  frame.lineTo(-259,240);frame.quadraticCurveTo(-259,268,-231,268);
  frame.quadraticCurveTo(-204,268,-204,240);
  frame.lineTo(-204,132);frame.quadraticCurveTo(-204,107,-174,107);
  frame.lineTo(174,107);frame.quadraticCurveTo(204,107,204,132);
  frame.lineTo(204,240);frame.quadraticCurveTo(204,268,231,268);
  frame.quadraticCurveTo(259,268,259,240);frame.lineTo(259,66);frame.closePath();
  plate(teal,[0,0,C],frame,111,5);
  for(const s of [-1,1]){
    slab(deep,[0,84,C+s*55],375,29,9,13,1.5);
    slab(bronze,[0,84,C+s*60],348,4,3,1,.5);
    slab(deep,[s*236,72,C],95,176,22,15,4,Z);
    for(const j of [-1,1]){
      cyl(bronze,[s*236,85,C+j*72],13,5);
      cyl(steel,[s*236,92,C+j*72],9,10,null,6);
      slab(deep,[s*232,165,C+j*55],37,130,8,16,2);
      slab(teal,[s*232,165,C+j*59],29,120,6,13,1);
      for(const y of [124,205])cyl(brass,[s*232,y,C+j*65],7,6,Z,8);
    }
    // Pole shoes stay visibly separated by a 36 mm air gap.
    const axis=[0,0,-s*pi/2];
    turn(steel,[0,Y,C],[[0,17],[19,17],[22,20],[22,26],[38,50],[38,71],[34,76],[34,276],[0,276]],axis,32);
    cyl(iron,[s*44,Y,C],33,5,X,28);
    collar(bronze,[s*68,Y,C],50,9,X,28);
    for(const x of [78,196]){
      collar(rubber,[s*x,Y,C],96,16,X,36,3.8);
      cyl(bronze,[s*x,Y,C],96.7,3,X,36);
      rim(iron,[s*(x-7),Y,C],87,43,6,X,32);
      rim(brass,[s*(x-10),Y,C],81,78,2,X,36,.5);
      for(let k=0;k<6;k++){
        const a=tau*k/6;
        cyl(brass,[s*(x-11),Y+64*Math.sin(a),C+64*Math.cos(a)],4.2,5,X,8);
      }
    }
    // The highlight and darker valleys follow the individual copper turns.
    const p=[[0,-52],[78,-52]];
    for(let n=0;n<26;n++)p.push([82,-50+n*4],[78,-48+n*4]);
    p.push([0,52]);
    const turns=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),32);
    const shades=[];
    for(let n=0;n<turns.attributes.position.count;n++){
      const k=n%p.length, f=(k%2?.32:1.19)*(.945+.055*Math.sin(k*3.72+s));
      shades.push(f,f*(k%2?.69:1),f*(k%2?.55:.95));
    }
    turns.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
    put(turns,copper,[s*137,Y,C],X);
    for(const x of [91,183]){
      cyl(brown,[s*x,Y,C],83,10,X,32);
      cyl(brass,[s*x,Y,C],83.5,2.8,X,32);
    }
    // Retainers and lock screws hold the poles in their bored yoke ends.
    collar(deep,[s*264,Y,C],47,24,X,28);
    collar(bronze,[s*278,Y,C],38,12,X,24);
    cyl(brass,[s*287,Y,C],28,15,X,8);
    cyl(iron,[s*299,Y,C],18,17,X);
    cyl(brass,[s*233,272,C],16,14,null,8);
    cyl(steel,[s*233,284,C],9,17);
    slab(brass,[s*233,296,C],18,45,11,5,2,Z);
    // Two insulated binding posts, with actual cable holes in the heads.
    const x=s*130,z=102;
    collar(rubber,[x,70,z],29,20);
    cyl(s===1?red:cream,[x,78,z],27,10);
    collar(bronze,[x,87,z],22,11);
    cyl(brass,[x,98,z],12,19);
    rim(brass,[x,116,z],15,6.5,23,Z,18,1.8);
    cyl(bronze,[x,131,z],8,13);
    collar(brass,[x,140,z],19,12,null,20,2);
    cyl(iron,[x,148,z],8,6,null,8);
    // Terminal leads are clamped to lugs at the insulating spool cheeks.
    const z0=C+81;
    cyl(bronze,[s*196,Y-46,z0],11,21,Z);
    cyl(brass,[s*196,Y-46,z0+12],9,8,Z,6);
    lead(s>0?red:rubber,5.2,[s*196,Y-46,z0+8],[s*206,164,91],[s*193,127,112],[s*165,102,116],[s*139,96,z]);
  }
  // Heavy link joins the inner winding ends on the back.
  for(const s of [-1,1]){
    cyl(bronze,[s*78,Y-46,C-81],11,21,Z);
    cyl(brass,[s*78,Y-46,C-93],9,8,Z,6);
  }
  lead(brown,5,[-78,176,-112],[-64,112,-123],[0,85,-128],[64,112,-123],[78,176,-112]);
  // Three-spoke pole adjustment handwheel and crank on the right.
  cyl(steel,[314,Y,C],11,39,X);
  cyl(brass,[321,Y,C],19,22,X);
  for(let k=0;k<3;k++){
    const a=tau*k/3;
    put(new THREE.BoxGeometry(9,40,9),brass,[321,Y+Math.cos(a)*34,C+Math.sin(a)*34],[a,0,0]);
  }
  put(new THREE.TorusGeometry(56,7,8,32),brass,[321,Y,C],[0,pi/2,0]);
  cyl(iron,[334,Y+56,C],6,29,X);
  collar(rubber,[352,Y+56,C],11,37,X,16,3);
  cyl(steel,[371,Y+56,C],5,4,X,8);
  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    out.add(mesh);
  }
  return out;
}

export const view=[.387,.35,1];
