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

  out.name='Fractional horsepower workshop motor';
  const paint=metal('Oxblood enamel',0x973e33,.39,.318);
  const edge=metal('Rubbed vermilion enamel',0xad4c38,.42,.325);
  const wine=metal('Recesses in red iron',0x5d2a2a,.43,.41);
  const iron=metal('Oxidised blue iron',0x3f515a,.55,.39);
  const black=metal('Bakelite insulation',0x29292b,.18,.46);
  const bronze=metal('Old bronze',0x985f2e,.63,.39);
  const gold=metal('Brushed brass',0xe7ac54,.72,.315);
  const steel=metal('Machined steel',0xadb8b9,.78,.29);
  const copper=metal('Varnished stator windings',0xd07138,.65,.33);
  const darkCu=metal('Shadowed copper',0x853f29,.53,.385);
  const cream=metal('Porcelain terminals',0xf2dbac,.15,.235);
  const cable=metal('Woven cloth flex',0x2c4345,.14,.7);
  const Y=139, C=-43;
  // Flared cast supports end in slotted feet for belt tension adjustment.
  for(const s of [-1,1]){
    const x=99*s;
    const foot=new THREE.Shape();
    foot.moveTo(-23,-127);foot.lineTo(23,-127);foot.quadraticCurveTo(33,-127,33,-117);
    foot.lineTo(33,117);foot.quadraticCurveTo(33,127,23,127);foot.lineTo(-23,127);
    foot.quadraticCurveTo(-33,127,-33,117);foot.lineTo(-33,-117);foot.quadraticCurveTo(-33,-127,-23,-127);
    for(const k of [-1,1]){
      const hole=new THREE.Path(),z=97*k;
      hole.absarc(-7,z,9,pi/2,-pi/2);hole.absarc(7,z,9,-pi/2,pi/2);hole.closePath();
      foot.holes.push(hole);
    }
    plate(paint,[x,7,C],foot,14,2,Z);
    slab(wine,[x,16,C],65,152,9,8,1.5,Z);
    slab(edge,[x,21,C],61,149,8,7,1.5,Z);
    const web=new THREE.Shape();
    web.moveTo(s*75,25);web.quadraticCurveTo(s*74,45,s*44,58);
    web.lineTo(s*91,96);web.quadraticCurveTo(s*93,51,s*122,25);web.closePath();
    plate(paint,[0,0,C],web,124,4);
    for(const t of [-1,1])plate(edge,[0,0,C+t*64],web,15,2);
  }
  // Rolled shoulder, raised rims and recessed mouldings on the cast barrel.
  turn(paint,[0,Y,C],[[0,-104],[101,-104],[109,-101],[113,-94],[113,-85],[111,-81],[108,-78],[108,78],[111,81],[113,85],[113,94],[109,101],[101,104],[0,104]],Z,48);
  for(const s of [-1,1]){
    rim(wine,[0,Y,C+s*70],110,106,9,Z,40);
    cyl(gold,[0,Y,C+s*70],110.6,2.6,Z,40);
    cyl(edge,[0,Y,C+s*88],114,5,Z,40);
  }
  // Lifting eye in forged steel at the crown.
  collar(paint,[0,248,C],27,14);
  cyl(bronze,[0,258,C],19,6);
  cyl(iron,[0,266,C],13,12,null,6);
  put(new THREE.TorusGeometry(19,5.8,9,28),iron,[0,287,C],[0,.6,0]);
  // Open end shields reveal copper windings and laminated rotor.
  for(const s of [-1,1]){
    const face=C+103*s, hub=face+35*s;
    cyl(iron,[0,Y,face],98,12,Z,40);
    collar(black,[0,Y,face+7*s],62,16,Z,32);
    rim(darkCu,[0,Y,face+10*s],89,57,13,Z,40);
    for(let n=0;n<30;n++){
      const a=tau*n/30,x=Math.cos(a),y=Math.sin(a);
      put(new THREE.BoxGeometry(33,11,13),n%5?copper:bronze,[73*x,Y+73*y,face+15*s],[0,0,a+.32*s]);
    }
    rim(bronze,[0,Y,face+13*s],63,57,18,Z,36);
    rim(iron,[0,Y,face+13*s],55,46,7,Z,32);
    collar(steel,[0,Y,face+17*s],37,14,Z,24);
    rim(wine,[0,Y,face+3*s],108,98,9,Z,40);
    rim(paint,[0,Y,face+17*s],111,84,27,Z,48,4);
    rim(edge,[0,Y,face+27*s],104,81,18,Z,48,4);
    rim(gold,[0,Y,face+36*s],96,93,2.3,Z,48,.6);
    // The flared ribs meet a central plain bearing, leaving six arched vents.
    const rib=new THREE.Shape();
    rib.moveTo(22,17);rib.bezierCurveTo(41,17,57,7,77,22);rib.lineTo(89,22);
    rib.lineTo(89,-18);rib.lineTo(79,-18);rib.bezierCurveTo(64,-6,54,-9,29,-17);rib.closePath();
    for(let n=0;n<6;n++){
      const a=tau*n/6+pi/2,u=Math.cos(a),w=Math.sin(a);
      plate(paint,[0,Y,face+25*s],rib,23,2.4,[0,0,a]);
      const pos=[u*97,Y+w*97,face+37*s];
      cyl(wine,pos,10,6,Z);
      cyl(steel,[pos[0],pos[1],face+42*s],6.7,7,Z,6);
    }
    collar(edge,[0,Y,hub],39,38,Z,32,4);
    collar(wine,[0,Y,hub+19*s],30,8,Z,26);
    collar(gold,[0,Y,hub+23*s],26,12,Z,28);
    collar(iron,[0,Y,hub+29*s],20,11,Z,24);
    // Wick feed oilers.
    turn(gold,[0,Y+33,hub+9*s],[[0,0],[8,0],[8,14],[13,20],[13,35],[15,36],[15,40],[8,43],[0,43]],null,20);
    cyl(bronze,[0,Y+67,hub+9*s],13.5,3);
    cyl(iron,[0,Y+78,hub+9*s],4,6);
  }
  // Two grooves accept leather drive belts. Key and countersink on shaft end.
  cyl(steel,[0,Y,-5],13.5,428,Z,24);
  collar(bronze,[0,Y,142],23,15,Z);
  turn(steel,[0,Y,174],[[13,-27],[51,-27],[53,-24],[53,-20],[39,-14],[39,-9],[53,-4],[53,3],[39,8],[39,13],[53,19],[53,24],[51,26],[44,26],[42,24],[42,17],[23,17],[21,23],[21,28],[13,28],[13,-27]],Z,40);
  for(const z of [162.5,184.5])cyl(iron,[0,Y,z],39.6,5.3,Z,40);
  rim(bronze,[0,Y,199],23,14,9,Z,26);
  put(new THREE.BoxGeometry(6,5,13),iron,[0,Y+14,200]);
  cyl(iron,[0,Y,209],5.5,1,Z);
  // Exposed terminal block with three insulated binding screws.
  const side=[0,pi/2,0];
  slab(wine,[106,Y,C],124,87,18,13,3,side);
  slab(paint,[115,Y,C],116,78,16,10,2.5,side);
  slab(black,[125,Y,C],101,63,11,7,1.5,side);
  for(const j of [-1,0,1]){
    const z=C+31*j;
    turn(cream,[131,Y,z],[[0,-3],[13,-3],[13,4],[9,6],[9,11],[12,12],[12,16],[0,16]],X,18);
    cyl(bronze,[150,Y,z],7,15,X);
    cyl(gold,[156,Y,z],10,8,X,8);
    cyl(steel,[161,Y,z],5,4,X,10);
    lead(j===0?cable:black,3.6,[148,Y,z],[149,117,z],[147,99,z-3],[136,79,C+j*10],[123,70,C-9+j*7],[98,74,C-9+j*7]);
  }
  for(const y of [116,162])for(const k of [-1,1])cyl(gold,[131,y,C+43*k],3.3,4,X,8);
  slab(wine,[96,75,C-9],42,25,21,4,2,side);
  slab(bronze,[107,75,C-9],34,18,5,5,1,side);
  // Ventilated access cover on the reverse side.
  slab(wine,[-105,Y,C],119,95,20,17,3,side);
  slab(edge,[-115,Y,C],111,88,12,12,2,side);
  for(let n=-2;n<=2;n++){
    slab(iron,[-121,Y+13*n,C],69,8,3,3,.5,side);
    slab(paint,[-124,Y+13*n+4,C],76,6,10,3,1,side);
  }
  for(const y of [107,171])for(const k of [-1,1])cyl(steel,[-123,y,C+44*k],4.5,4,X,6);
  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    out.add(mesh);
  }
  return out;
}

export const view=[.91,.49,1];
