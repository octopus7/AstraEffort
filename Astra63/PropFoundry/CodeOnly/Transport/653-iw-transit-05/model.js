import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The cutting shoe and die are laid out in their closed, registered position.
// The operating movement is sixteen degrees about the slotted centre pin.
const PI=Math.PI, CLOSE=PI*16/180;
const tools=new WeakMap();

export function setState(root,active){
  const mechanism=tools.get(root);
  if(!mechanism) return;
  const {lever,leaf}=mechanism;
  lever.rotation.z=active?CLOSE:0;
  // Keep the two spring ends seated at their contact points on the grips.
  const half=lever.rotation.z*.5;
  leaf.rotation.z=half;
  leaf.scale.set(Math.cos(half)+(11/64)*Math.sin(half),
    Math.cos(half)-(64/11)*Math.sin(half),1);
  root.updateMatrixWorld(true);
}

export const view=[-.315,1,.50];

export function createProp(){
  const root=new THREE.Group();
  root.name='Railway conductor ticket punch';
  const assembly=(name,parent)=>{
    const g=new THREE.Group();g.name=name;parent.add(g);return g;
  };
  const tool=assembly('Punch resting on its handle scales',root);
  const fixed=assembly('Fixed die and upper handle',tool);
  const lever=assembly('Pivoting punch jaw and lower handle',tool);
  const leaf=assembly('Tempered return spring',tool);
  const shoe=assembly('Male punch and its shoe',lever);
  shoe.rotation.z=-CLOSE;
  tools.set(root,{lever,leaf});
  const metal=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const nickel=metal('Satin nickel plated tool steel',0xaaa99f,.74,.33);
  const worn=metal('Bright wear on steel edges',0xd8d5c9,.77,.27);
  const steel=metal('Blued shear steel',0x48555d,.68,.36);
  const black=metal('Blackened inside of the die',0x242b30,.47,.52);
  const brass=metal('Burnished brass pivot hardware',0xe0a758,.7,.32);
  const bronze=metal('Oxidised brass chip box',0xab6630,.65,.42);
  const teal=metal('Deep green enamel inset',0x1c554e,.37,.39);
  const red=metal('Oiled rosewood grip scales',0x783421,.08,.43);
  const warm=metal('Cut edges of rosewood scales',0xb25f32,.14,.41);
  const dark=metal('Recessed cross hatch',0x56281e,.1,.55);
  const knurl=metal('Burnished rosewood diamonds',0x854129,.09,.46);
  const spring=metal('Spring tempered blue steel',0x66737e,.76,.32);
  // Bench dimensions in millimetres, converted to metres in the batched meshes.
  const batches=new Map();
  function add(g,m,geo,x=0,y=0,z=0,rz=0,rx=0){
    if(!batches.has(g))batches.set(g,new Map());
    const bin=batches.get(g);
    if(!bin.has(m))bin.set(m,[]);
    if(rx)geo.rotateX(rx);
    if(rz)geo.rotateZ(rz);
    geo.translate(x,y,z);
    bin.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function stamp(g,m,s,d,b,z,x=0,y=0,a=0,rx=0){
    const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelEnabled:b>0,
      bevelSegments:2,curveSegments:8});
    geo.translate(0,0,b-d/2);
    add(g,m,geo,x,y,z,a,rx);
  }
  function polygon(g,m,points,d,b,z,x=0,y=0,a=0,rx=0){
    stamp(g,m,new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),d,b,z,x,y,a,rx);
  }
  function bar(g,m,w,h,d,b,x,y,z,a=0){
    const r=w/2-b,t=h/2-b;
    polygon(g,m,[[-r,-t],[r,-t],[r,t],[-r,t]],d,b,z,x,y,a);
  }
  function disk(g,m,r,d,x,y,z,n=24,r2=r){
    add(g,m,new THREE.CylinderGeometry(r2,r,d,n),x,y,z,0,PI/2);
  }
  function ring(g,m,r,w,x,y,z,n=28){
    add(g,m,new THREE.TorusGeometry(r,w,7,n),x,y,z);
  }
  function screw(g,x,y,z,s,r,a){
    disk(g,bronze,r*1.13,.47,x,y,z,18);
    disk(g,brass,r,.54,x,y,z+s*.38,20,r*.94);
    bar(g,black,r*1.49,r*.20,.18,.04,x,y,z+s*.68,a);
  }

  // Riveted chad catcher, shallow sliding cover and replaceable female die.
  const catcher=new THREE.Shape();
  catcher.moveTo(-52,-9.2);catcher.lineTo(-24,-9.2);
  catcher.quadraticCurveTo(-21,-19,-28,-21.8);
  catcher.bezierCurveTo(-37,-24.2,-50,-22.7,-53,-17.8);
  catcher.quadraticCurveTo(-54,-14,-52,-9.2);
  stamp(fixed,bronze,catcher,14.4,.84,0);
  const lid=new THREE.Shape();
  lid.moveTo(-51.7,-11.7);lid.lineTo(-25,-11.7);
  lid.bezierCurveTo(-25,-20.5,-29,-21.2,-35,-21.25);
  lid.bezierCurveTo(-49,-21.4,-51.8,-18.2,-51.7,-11.7);
  for(const s of [-1,1]){
    stamp(fixed,brass,lid,1.04,.32,s*7.36);
    bar(fixed,teal,17,4.5,.56,.23,-39,-16,7.97*s);
    bar(fixed,black,13.5,1.5,.36,.14,-39,-16,8.31*s);
    screw(fixed,-27.9,-15.1,s*7.93,s,1.15,.4);
  }
  const throat=new THREE.Shape();
  throat.moveTo(-54.7,-10.8);throat.lineTo(-53,-7.4);
  throat.lineTo(-27,-7.4);throat.lineTo(-16,-4);
  throat.lineTo(-8,-9.3);throat.lineTo(-23.6,-13.6);
  throat.lineTo(-51.7,-13.6);throat.closePath();
  stamp(fixed,steel,throat,16,.66,0);
  bar(fixed,black,10,.54,9,.18,-43,-7.84,0);
  const die=new THREE.Shape();
  die.moveTo(-54,-7.6);die.lineTo(-28,-7.6);die.lineTo(-28,7.6);die.lineTo(-54,7.6);die.closePath();
  const hole=new THREE.Path();
  hole.moveTo(-46.2,0);hole.lineTo(-43,2.72);hole.lineTo(-39.8,0);hole.lineTo(-43,-2.72);hole.closePath();
  die.holes.push(hole);
  stamp(fixed,worn,die,2.61,.22,0,0,-6.94,0,-PI/2);
  for(const s of [-1,1]){
    disk(fixed,nickel,1.84,.65,-48.5,-10.61,s*8.03,16);
    disk(fixed,nickel,1.84,.65,-32.6,-10.61,s*8.03,16);
  }
  // The two cheeks pass on opposite sides of the fulcrum.
  const body=new THREE.Shape();
  body.moveTo(-32.8,-11.5);body.lineTo(-29.7,-7);body.lineTo(-26,-6.9);
  body.bezierCurveTo(-17,-5.9,-15,6.5,-6,9.1);
  body.lineTo(5.5,7.4);body.lineTo(13.5,2.1);
  body.bezierCurveTo(5,-8.5,-6,-14,-26.4,-13.6);body.closePath();
  stamp(fixed,nickel,body,6.1,.64,-3.19);
  const jaw=new THREE.Shape();
  jaw.moveTo(-53.3,-2.6);jaw.lineTo(-23.2,-2.6);
  jaw.quadraticCurveTo(-17.8,-2.3,-11,1.6);
  jaw.lineTo(-11,6);
  jaw.bezierCurveTo(-23.4,10.9,-45.5,9.3,-51.4,6.4);
  jaw.quadraticCurveTo(-55.3,5.1,-53.3,-2.6);
  stamp(shoe,nickel,jaw,14.7,.74,0);
  bar(shoe,steel,10.5,2.3,10.6,.37,-43,-3.175,0);
  polygon(shoe,worn,[[-2.65,0],[0,-2.12],[2.65,0],[0,2.12]],4.12,.1,0,-43,-5.51,0,-PI/2);
  const neck=new THREE.Shape();
  neck.moveTo(-25,-2.55);neck.bezierCurveTo(-10,-4.4,-8,-7.2,1,-10);
  neck.lineTo(10,4.1);neck.quadraticCurveTo(2,13.2,-12,10);
  neck.lineTo(-25,8.4);neck.closePath();
  stamp(shoe,nickel,neck,6.1,.6,3.19);
  for(const s of [-1,1]){
    const panel=new THREE.Shape();
    panel.moveTo(-49.2,.03);panel.lineTo(-23,.03);panel.quadraticCurveTo(-22,4,-28,5.5);
    panel.lineTo(-43,5.5);panel.quadraticCurveTo(-50,5,-49.2,.03);
    stamp(shoe,teal,panel,.83,.23,s*7.57);
    for(const x of [-45,-27.7])disk(shoe,brass,1.17,.49,x,2.64,s*8.03,12);
    bar(shoe,brass,10.2,.54,.36,.11,-36.6,2.68,s*8.02);
  }
  // The joint has a dark thrust washer, two flanged bosses and a slotted pivot.
  disk(fixed,black,12.27,.58,0,0,0,40);
  for(const [g,s] of [[fixed,-1],[lever,1]]){
    disk(g,nickel,12.37,6.34,0,0,s*3.55,48);
    disk(g,steel,10.69,1.15,0,0,s*6.92,40);
    ring(g,worn,10.95,.61,0,0,s*6.82,44);
    disk(g,brass,9.26,1.5,0,0,s*7.77,40);
    disk(g,teal,7.9,.53,0,0,s*8.55,36);
    ring(g,bronze,5.75,.43,0,0,s*8.94,32);
  }
  disk(fixed,steel,5.62,19.08,0,0,0,32);
  for(const s of [-1,1]){
    disk(fixed,worn,4.88,.55,0,0,s*9.53,32);
    bar(fixed,black,7.3,1.25,.16,.07,0,0,s*9.8,-.73);
  }

  // Slow, hand-shaped camber through the scales, broader at the heel.
  const spine=x=>4+.3*x-.00097*x*x;
  function scaleProfile(sign,x0,x1,r0,r1){
    const u=x0+r0,v=x1-r1,m=(u+v)/2;
    const p=(x,w)=>[x,sign*(spine(x)+w)];
    const s=new THREE.Shape();
    s.moveTo(...p(u,-r0));
    s.quadraticCurveTo(...p(m,-r0+.83),...p(v,-r1));
    s.bezierCurveTo(...p(x1+r1*.23,-r1),...p(x1+r1*.23,r1),...p(v,r1));
    s.quadraticCurveTo(...p(m,r0+1.07),...p(u,r0));
    s.bezierCurveTo(...p(x0-r0*.23,r0),...p(x0-r0*.23,-r0),...p(u,-r0));
    return s;
  }
  for(const [g,s] of [[fixed,1],[lever,-1]]){
    const rail=new THREE.Shape();
    rail.moveTo(1,10.1*s);rail.quadraticCurveTo(11,11.4*s,38,18.9*s);
    rail.lineTo(43,11*s);rail.quadraticCurveTo(18,7*s,8,-1.25*s);
    rail.lineTo(.1,3*s);rail.closePath();
    stamp(g,nickel,rail,6.14,.69,-3.19*s);
    const shoulder=new THREE.Shape();
    shoulder.moveTo(12,4.3*s);shoulder.lineTo(33,9.93*s);
    shoulder.lineTo(36,18*s);shoulder.lineTo(12,11.2*s);shoulder.closePath();
    stamp(g,steel,shoulder,8.3,.68,0);
    stamp(g,nickel,scaleProfile(s,18,108,5.37,7.82),11.83,.94,0);
    bar(g,bronze,5.8,3.15,5.4,.47,62,s*12.08,0,s*.18);
    for(const t of [-1,1]){
      stamp(g,red,scaleProfile(s,26.4,105,4.96,6.82),2.26,.85,t*6.78);
      stamp(g,warm,scaleProfile(s,29,103.8,4.56,6.29),1.25,.49,t*7.42);
      stamp(g,red,scaleProfile(s,30,102.9,4.12,5.95),.8,.32,t*7.94);
      stamp(g,dark,scaleProfile(s,42,89,3.45,4.85),.43,.16,t*8.26);
      // Raised lozenges of cut checkering, leaving the two fixing screws clear.
      for(let i=0;i<20;i++){
        const x=44.7+i*2.17;
        const c=spine(x),a=s*Math.atan(.3-.00194*x);
        const rows=i%2===0?2:3;
        for(let j=0;j<rows;j++){
          const dy=(j-(rows-1)*.5)*2.54;
          const cx=x-Math.sin(a)*dy,cy=c*s+Math.cos(a)*dy;
          polygon(g,knurl,[[-1.88,0],[0,-1.06],[1.88,0],[0,1.06]],.29,0,t*8.49,cx,cy,a);
        }
      }
      for(const x of [35.4,95.16])screw(g,x,spine(x)*s,8.37*t,t,2.34,s*(x>50?.27:-.61));
    }
    const a=s*Math.atan(.3-.00194*23);
    bar(g,bronze,5.1,12.9,13.83,1.33,23,s*spine(23),0,a);
    bar(g,brass,2.27,13.13,14.27,.59,23.8,s*spine(23.8),0,a);
  }
  // A lanyard eye on the fixed scale, with a loose brass split ring.
  const eye=new THREE.Shape(),aperture=new THREE.Path();
  eye.absarc(0,0,4.22,0,PI*2,false);
  aperture.absarc(0,0,2.53,0,PI*2,true);
  eye.holes.push(aperture);
  stamp(fixed,nickel,eye,4.6,.27,0,111,spine(108.5));
  const lanyard=assembly('Pivoting brass lanyard ring',fixed);
  lanyard.position.set(.111,.001*spine(108.5),0);
  add(lanyard,brass,new THREE.TorusGeometry(6.91,1.1,9,36),6.91,0,0,0,PI/2);
  // The leaf has a genuine central bend, its tails slide as the hand closes.
  const strip=new THREE.Shape();
  strip.moveTo(64,11.63);strip.bezierCurveTo(46.5,7.14,30.1,4.2,19.4,3.21);
  strip.bezierCurveTo(14.39,2.88,14.39,-2.88,19.4,-3.21);
  strip.bezierCurveTo(30.1,-4.2,46.5,-7.14,64,-11.63);
  strip.lineTo(64,-10.54);strip.bezierCurveTo(46.5,-6.06,30.1,-3.2,19.4,-2.21);
  strip.bezierCurveTo(15.75,-1.88,15.75,1.88,19.4,2.21);
  strip.bezierCurveTo(30.1,3.2,46.5,6.06,64,10.54);
  strip.closePath();stamp(leaf,spring,strip,4.4,.13,0);

  for(const [group,bin] of batches){
    for(const [mat,pieces] of bin){
      const geo=mergeGeometries(pieces);
      geo.scale(.001,.001,.001);
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=group.name+' / '+mat.name;
      group.add(mesh);
    }
  }
  tool.rotation.x=-PI/2;
  setState(root,false);
  const bounds=new THREE.Box3().setFromObject(tool,true);
  const center=bounds.getCenter(new THREE.Vector3());
  tool.position.set(-center.x,-bounds.min.y,-center.z);
  root.updateMatrixWorld(true);
  return root;
}
