import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.59, .65, 1];

// Open joiner's tote with through tenons, a backsaw, plane and mortise chisels.
export function createProp(){
  const tote=new THREE.Group(), parts=new Map(), V=THREE.Vector3, pi=Math.PI;
  const material=(name,color,roughness=.55,metalness=0)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const ash=material('Oiled ash',0xe19b54);
  const honey=material('Honey oak mouldings',0xc17838);
  const dark=material('Chestnut divider',0x98522c);
  const handle=material('Varnished cherry',0x853a22,.37);
  const wine=material('Rosewood tool grip',0x702d22,.36);
  const blue=material('Worn marine green paint',0x276364);
  const deep=material('Deep teal trim',0x1e494d);
  const iron=material('Blackened angle iron',0x35454e,.42,.5);
  const copper=material('Patinated copper',0x98512e,.43,.62);
  const brass=material('Polished brass fasteners',0xe4a451,.32,.73);
  const old=material('Antique brass',0xa76e31,.41,.63);
  const bright=material('Satin blade edge',0xc5d3d4,.28,.73);
  const steel=material('Oil blued steel',0x718598,.39,.68);
  const cast=material('Japanned plane casting',0x24363e,.33,.48);
  const black=material('Darkened recess',0x301f19,.77);
  const leather=material('Oxblood leather',0x85371f,.52);
  const rule=material('Boxwood folding rule',0xffd081,.5);
  const ink=material('Engraved divisions',0x5a3424);
  const grain=new Set([ash,honey,dark,blue,deep,handle,wine,rule]);

  // Wavy quarter-sawn grain with occasional eyes; wraps around adjoining boards.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'); c.width=512;c.height=256;
    const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height);
    let seed=157;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let y=0;y<256;y++)for(let x=0;x<512;x++){
      const i=4*(y*512+x),u=x*pi/256,v=y*pi/128;
      const a=Math.sin(u-.6)*6.2,b=Math.sin(v-1.2)*6;
      const knot=Math.exp(-(a*a+.8*b*b));
      const w=v+.037*Math.sin(2*u+1.3*Math.cos(3*v))+.022*Math.sin(u-v)
        +.012*Math.sin(u*5+2*v)+.23*knot;
      const l=233+9*Math.sin(11*w+Math.cos(4*w))+5*Math.sin(54*w+Math.sin(4*u))
        -15*Math.pow(.5+.5*Math.cos(26*w),8)+12*(rand()-.5)-42*knot;
      img.data[i]=img.data[i+1]=img.data[i+2]=l;img.data[i+3]=255;
    }
    ctx.putImageData(img,0,0);
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    for(const m of grain)m.map=tex;
  }
  const yaw=[0,-pi/2,0], hor=[0,0,-pi/2], face=[pi/2,0,0];
  function add(g,m,p=[0,0,0],rot=null,axis='x'){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    if(grain.has(m)){
      const {position:P,uv}=g.attributes;
      for(let i=0;i<P.count;i++){
        const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
        const [a,b]=axis==='x'?[x,y+.67*z]:axis==='z'?[z,y-.6*x]:[y,x+.73*z];
        uv.setXY(i,a/450,b/167);
      }
    }
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  function box(size,p,r,m,rot=null,axis){
    add(r?new RoundedBoxGeometry(...size,1,r):new THREE.BoxGeometry(...size),m,p,rot,axis);
  }
  function trim(points,thick,r,m,position,rot=null,axis){
    const shape=points instanceof THREE.Shape ? points : new THREE.Shape(points.map(q=>new THREE.Vector2(...q)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:thick-2*r,bevelThickness:r,bevelSize:r,
      bevelSegments:2,bevelEnabled:r>0,curveSegments:5});
    add(g.translate(0,0,r-thick/2),m,position,rot,axis);
  }
  function turn(profile,p,m,rot=null,n=16,axis='y'){
    add(new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n),m,p,rot,axis);
  }
  function disk(r,h,p,m,rot=face,n=14){
    add(new THREE.CylinderGeometry(r,r,h,n),m,p,rot);
  }
  function fasten(x,y,z,side=false,r=4.5){
    const sign=Math.sign(side?x:z);
    disk(r+1,1.8,[x,y,z],old,side?hor:face);
    disk(r,3,[x,y,z],brass,side?hor:face);
    const p=side?[x+sign*1.55,y,z]:[x,y,z+sign*1.55];
    const a=.7+.6*Math.sin(x*.4+y*7+z);
    box(side?[.6,1.1,r*1.6]:[r*1.6,1.1,.6],p,0,ink,side?[a,0,0]:[0,0,a]);
  }

  // The base sits on two replaceable skids, with the saw protected by a channel.
  box([625,17,245],[0,17,0],3,dark);
  for(const x of [-249,249])box([33,10,235],[x,5,0],3,iron);
  for(const z of [-59,-22])box([594,64,11],[0,56,z],3,honey);
  for(const z of [-98,-71])box([567,56,14],[0,52,z],3,ash);
  box([566,46,23],[0,47,-84],2,dark);
  for(const s of [-1,1]){
    // Rounded ogee shoulders stop just above the rails.
    const board=new THREE.Shape();
    board.moveTo(-128,12);board.lineTo(128,12);board.lineTo(128,123);
    board.bezierCurveTo(128,156,94,152,79,185);
    board.lineTo(46,280);board.quadraticCurveTo(37,314,0,314);
    board.quadraticCurveTo(-37,314,-46,280);board.lineTo(-79,185);
    board.bezierCurveTo(-94,152,-128,156,-128,123);board.closePath();
    trim(board,25,3,ash,[s*312,0,0],yaw,'y');
    box([603,108,20],[0,70,s*121],3,blue);
    box([605,21,25],[0,24,s*122],3,deep);
    box([605,10,24],[0,124,s*121],3,ash);
    box([604,5,3],[0,112,s*131],1,honey);
    box([606,6,3],[0,39,s*131],1,deep);
    // Rolled steel shoes and wraparound corner angles with copper returns.
    box([26,27,261],[s*312,23,0],4,iron);
    box([3,6,257],[s*325,35,0],1,copper);
    for(const v of [-1,1]){
      box([48,121,7],[s*302,69,v*134],3,iron);
      box([7,121,51],[s*325,69,v*110],3,iron);
      box([52,16,9],[s*300,119,v*136],3,copper);
      box([9,16,56],[s*327,119,v*110],3,copper);
      for(const y of [23,66,119]){
        fasten(288*s,y,(y===119?141:138)*v);
        fasten((y===119?332:329)*s,y,97*v,true);
      }
      fasten(s*307,21,138*v);
      fasten(s*325,149,v*77,true,3.6);
    }
    // Wedge locked through-tenon and turned grip ferrule.
    disk(32,4,[s*325,271,0],dark,hor,24);
    disk(26,5,[s*328,271,0],old,hor,24);
    disk(21,10,[s*328,271,0],honey,hor,24);
    box([3,38,5],[s*333.2,271,0],1,dark,[.56,0,0]);
    for(const v of [-1,1])fasten(s*325,217,v*29,true,3.5);
    disk(25,8,[s*297,271,0],old,hor,24);
    disk(22,13,[s*288,271,0],brass,hor,24);
    disk(21,5,[s*279,271,0],dark,hor,24);
  }
  const spindle=[[20,-302],[20,-273],[17,-253],[15,-213],[15,-130],[17,-117],[20,-113],[20,-106],[18,-101],[18,-75],[20,-42]];
  turn([...spindle,...spindle.slice().reverse().map(([r,x])=>[r,-x])],[0,271,0],honey,hor,20,'x');
  for(const s of [-1,1]){
    for(const x of [111,104])disk(20.4,3.1,[s*x,271,0],handle,hor,20);
    disk(17,5,[s*237,271,0],dark,hor,20);
  }

  // Brass-spined tenon saw. Each tooth is part of the steel silhouette.
  const teeth=[[-169,181],[275,169],[275,75]];
  for(let i=0;i<56;i++)teeth.push([272-7.85*i,70],[267.15-7.85*i,76]);
  teeth.push([-169,112],[-220,123],[-220,173]);
  trim(teeth,3,0,steel,[0,0,-84]);
  box([448,16,12],[53,176,-84],3,old,[0,0,-.027]);
  box([443,4,13],[53,181,-84],1.8,brass,[0,0,-.027]);
  const saw=new THREE.Shape();
  saw.moveTo(-175,173);saw.quadraticCurveTo(-179,191,-213,194);
  saw.bezierCurveTo(-236,195,-264,199,-268,187);saw.quadraticCurveTo(-244,181,-256,141);
  saw.bezierCurveTo(-266,117,-286,112,-275,102);saw.quadraticCurveTo(-258,90,-239,109);
  saw.lineTo(-193,116);saw.quadraticCurveTo(-166,114,-164,127);
  saw.lineTo(-164,170);saw.lineTo(-175,173);
  const hole=new THREE.Path();
  hole.moveTo(-219,169);hole.bezierCurveTo(-233,179,-243,171,-238,156);
  hole.bezierCurveTo(-244,132,-238,119,-228,124);hole.quadraticCurveTo(-210,128,-214,150);
  hole.quadraticCurveTo(-213,165,-219,169);saw.holes.push(hole);
  trim(saw,30,3.7,handle,[0,0,-84],null,'y');
  for(const z of [-68,-100]){
    for(const [x,y,r] of [[-193,157,8],[-183,130,4.3],[-179,171,4.3]]){
      disk(r+1,4,[x,y,z],brass,face,16);
      box([r*1.4,1,5],[x,y,z],0,old,[0,0,.58]);
    }
  }

  // Bailey-type smoother in a shallow insert at the front of the tote.
  box([292,59,72],[-133,54,56],5,dark);
  box([282,9,68],[-133,88,56],4,steel);
  box([281,12,67],[-133,98,56],5,cast);
  for(const z of [26,86])trim([[-265,102],[-249,110],[-191,110],[-157,128],[-107,131],
    [-85,110],[-21,110],[-10,102]],7,2,cast,[0,0,z]);
  const horn=new THREE.Shape();
  horn.moveTo(-253,106);horn.lineTo(-185,106);horn.quadraticCurveTo(-189,116,-208,124);
  horn.bezierCurveTo(-231,145,-204,171,-213,184);horn.bezierCurveTo(-222,185,-230,167,-249,175);
  horn.quadraticCurveTo(-262,179,-249,161);horn.bezierCurveTo(-243,144,-229,137,-246,118);
  horn.closePath();
  trim(horn,24,4,wine,[0,0,56],null,'y');
  turn([[0,103],[19,103],[17,111],[12,117],[11,127],[17,140],[19,148],[18,155],[12,161],[0,163]],[-39,0,56],handle);
  disk(5,4,[-39,163,56],brass,null);
  box([20,84,53],[-136,135,56],3,steel,[0,0,.65]);
  box([9,76,42],[-125,136,56],3,bright,[0,0,.65]);
  box([14,44,34],[-112,145,56],3,cast,[0,0,.65]);
  disk(9,10,[-100,145,56],brass,[0,0,-.88]);
  disk(14,12,[-174,131,56],old,hor,20);
  // Three socket chisels housed point-down in the rack.
  box([197,21,81],[184,106,57],4,honey);
  for(const x of [98,270])box([15,81,80],[x,64,57],3,dark);
  for(const [j,x] of [124,181,237].entries()){
    const height=[130,163,143][j], r=[14,18,16][j];
    disk(19,2,[x,117,57],old,null,20);
    disk(14,2,[x,118,57],black,null);
    const cone=[[0,30],[6,30],[7,height-16],[r-3,height-12],[r,height],[0,height]];
    turn(cone,[x,0,57],steel);
    disk(r+1,15,[x,height+6,57],brass,null,18);
    disk(r+1.5,2,[x,height+11,57],old,null,18);
    turn([[r,10],[r+1,16],[r-2,21],[r-3,36],[r+3,64],[r+3,75],[r,79],[0,80]],
      [x,height,57],[handle,ash,handle][j],null,12);
    disk(r+4,9,[x,height+70,57],iron,null,16);
    disk(r+2,2,[x,height+64,57],old,null,16);
  }

  // A boxwood rule nested in two oxhide keepers, with engraved inch divisions.
  for(const s of [-1,1]){
    box([31,77,8],[s*125,76,134],3,leather);
    trim([[134,49],[136,55],[151,56],[152,90],[136,91],[134,97],
      [144,97],[155,94],[157,91],[157,56],[153,52],[144,49]],
      32,1.1,leather,[s*125,0,0],yaw);
  }
  for(let i=0;i<3;i++){
    box([362,11,16],[0,61+i*12,143],2,i===0?honey:rule);
    for(const s of [-1,1])box([24,11.2,17],[s*170,61+i*12,143],2,old);
  }
  for(const s of [-1,1]){
    disk(11,2,[s*170,s>0?79:67,152],brass);
    fasten(s*170,s>0?79:67,154,false,4);
    for(const y of [46,103])fasten(s*125,y,139,false,4);
  }
  for(let i=-48;i<=48;i++){
    const h=i%8===0?8:i%4===0?5:3;
    box([i%8===0?1.7:.95,h,.7],[i*3.175,90-h/2,151],0,ink);
  }
  for(const [m,array] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(array).scale(.001,.001,.001),m);
    mesh.name=m.name;tote.add(mesh);
  }
  return tote;
}
