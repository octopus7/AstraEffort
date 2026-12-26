import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI, tau=2*pi, X=[0,0,-pi/2], Z=[pi/2,0,0];
const v=p=>new THREE.Vector3(...p);
const metal=(name,color,m=.56,r=.34)=>new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r});

export function createProp(){
  const out=new THREE.Group(), batches=new Map();
  function put(g,m,pos,rot){
    if(rot) g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,pos,profile,axis=null,n=28){
    put(new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),m,pos,axis);
  }
  function cyl(m,pos,r,h,axis=null,n=14){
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

  out.name='Bipolar belt driven direct current dynamo';
  const green=metal('Bottle green stove enamel',0x22615b,.46,.31);
  const deep=metal('Recessed green cast iron',0x163d3b,.46,.45);
  const brass=metal('Yellow brass fasteners',0xe5ac52,.76,.28);
  const bronze=metal('Oil darkened gunmetal',0x946033,.67,.38);
  const iron=metal('Forged blue iron',0x425563,.63,.4);
  const steel=metal('Turned steel',0xa4b0b3,.76,.34);
  const bak=metal('Vulcanite and carbon',0x29252a,.15,.45);
  const wire=metal('Shellacked magnet wire',0xbb562d,.68,.28);
  const bright=metal('Polished commutator segments',0xe68649,.74,.33);
  const winding=metal('Copper field coils',0xe3773c,.68,.305);
  winding.vertexColors=true;
  const fibre=metal('Woven oxblood insulation',0x8d3227,.12,.56);
  const ivory=metal('Glazed ivory porcelain',0xf4d697,.09,.26);
  const Y=.46;
  function bolt(p,r=.016,axis=Z){
    cyl(steel,p,r,r*.8,axis,6);
  }
  // Heavy machine bed. Shallow mouldings meet four projecting hold-down lugs.
  slab(deep,[0,.026,0],1.192,1.234,.052,.09,.009,Z);
  slab(green,[0,.084,0],1.144,1.182,.106,.066,.012,Z);
  slab(bronze,[0,.133,0],1.158,1.202,.012,.064,.003,Z);
  slab(green,[0,.149,0],1.184,1.224,.032,.074,.006,Z);
  for(const i of [-1,1])for(const j of [-1,1]){
    slab(green,[i*.55,.035,j*.472],.25,.196,.07,.052,.009,Z);
    cyl(iron,[i*.618,.076,j*.472],.04,.013);
    cyl(steel,[i*.618,.097,j*.472],.03,.031,null,6);
    cyl(iron,[i*.618,.115,j*.472],.017,.012);
  }
  for(const i of [-1,1]){
    slab(deep,[i*.574,.086,0],.025,.048,.69,.009,.004);
    for(const j of [-1,1])bolt([i*.591,.086,j*.3],.011,X);
  }
  // Shaft, laminated armature and exposed end turns.
  cyl(steel,[0,Y,-.04],.058,1.61,Z,28);
  cyl(iron,[0,Y,-.057],.264,.503,Z,40);
  for(const z of [-.297,.18]){
    collar(wire,[0,Y,z],.258,.077,Z,30,.016);
    rim(bronze,[0,Y,z],.267,.251,.019,Z,30);
  }
  for(let n=0;n<28;n++){
    const a=tau*n/28, u=Math.cos(a), w=Math.sin(a);
    put(new THREE.BoxGeometry(.016,.025,.46),wire,[.265*u,Y+.265*w,-.057],[0,0,a]);
    for(const side of [-1,1]){
      put(new THREE.BoxGeometry(.158,.032,.022),wire,[.17*u,Y+.17*w,-.057+side*.274],[0,0,a+.32]);
    }
  }
  cyl(bak,[0,Y,.346],.165,.222,Z,40);
  for(let n=0;n<24;n++){
    const a=tau*n/24;
    put(new THREE.BoxGeometry(.022,.04,.179),n%4===2?wire:bright,[.163*Math.cos(a),Y+.163*Math.sin(a),.348],[0,0,a]);
  }
  for(const z of [.246,.45])rim(brass,[0,Y,z],.17,.115,.015,Z,28);
  collar(iron,[0,Y,.456],.107,.023,Z);
  // The concave pole shoes wrap the rotor with a narrow air gap.
  for(const i of [-1,1]){
    const shoe=new THREE.Shape();
    shoe.moveTo(i*.197,.219);
    shoe.bezierCurveTo(i*.324,.112,i*.324,-.112,i*.197,-.219);
    shoe.lineTo(i*.19,-.273);shoe.lineTo(i*.555,-.273);shoe.lineTo(i*.555,.186);
    shoe.quadraticCurveTo(i*.55,.221,i*.493,.221);shoe.lineTo(i*.197,.219);
    plate(green,[0,Y,-.058],shoe,.536,.012);
    slab(deep,[i*.38,.18,-.058],.401,.61,.052,.037,.008,Z);
    for(const j of [-1,1]){
      slab(deep,[i*.419,.426,-.058+.271*j],.192,.339,.019,.049,.004);
      slab(green,[i*.419,.426,-.058+.283*j],.168,.314,.018,.045,.004);
      for(const y of [.315,.537]){
        cyl(bronze,[i*.419,y,-.058+.296*j],.036,.014,Z);
        bolt([i*.419,y,-.058+.308*j],.027);
      }
    }
    slab(deep,[i*.568,.423,-.058],.016,.344,.398,.006,.003);
    slab(green,[i*.578,.423,-.058],.014,.305,.355,.005,.002);
    for(const z of [-.192,.076])for(const y of [.311,.539])bolt([i*.588,y,z],.015,X);
    // Spool rims retain two banks of varnished copper windings per magnet.
    const x=i*.378;
    collar(deep,[x,.716,-.058],.219,.074);
    const profile=[[0,-.216],[.206,-.216]];
    for(let k=0;k<30;k++){
      const dy=-.216+.0144*k;
      profile.push([.213,dy+.0072],[.206,dy+.0144]);
    }
    profile.push([0,.216]);
    const turns=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),24);
    const shades=[];
    for(let k=0;k<turns.attributes.position.count;k++){
      const j=k%profile.length;
      const lum=(j%2?.47:1.09)*(.94+.06*Math.sin(j*1.27));
      shades.push(lum,lum*(j%2?.65:1),lum);
    }
    turns.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
    put(turns,winding,[x,.955,-.058]);
    for(const y of [.742,1.168]){
      collar(bak,[x,y,-.058],.23,.043,null,28);
      cyl(bronze,[x,y,-.058],.232,.012,null,28);
    }
    for(const y of [.8,1.11]){
      cyl(fibre,[x,y,-.058],.216,.043,null,24);
      cyl(brass,[x,y,-.058],.217,.011,null,24);
    }
    collar(green,[x,1.203,-.058],.214,.046);
    lead(fibre,.015,[x,.742,.1],[i*.523,.703,.215],[i*.532,.578,.297],[i*.442,.51,.366],[i*.287,.534,.36]);
    lead(bak,.014,[x,1.157,-.228],[i*.293,1.176,-.318],[i*.117,1.25,-.353],[i*.101,1.348,-.303],[i*.098,1.354,-.166]);
  }
  // Solid return yoke with cap bolts and an insulated distribution block.
  slab(green,[0,1.266,-.058],1.168,.422,.125,.181,.016,Z);
  for(const i of [-1,1]){
    slab(deep,[0,1.262,-.058+i*.211],.755,.064,.01,.022,.002);
    slab(brass,[0,1.262,-.058+i*.218],.699,.009,.005,.002,.001);
    collar(deep,[i*.377,1.334,-.058],.081,.026);
    cyl(bronze,[i*.377,1.35,-.058],.056,.012);
    cyl(steel,[i*.377,1.371,-.058],.038,.034,null,6);
    const x=i*.106;
    turn(ivory,[x,1.366,-.058],[[0,0],[.052,0],[.054,.018],[.036,.023],[.037,.043],[.048,.046],[.048,.06],[0,.06]],null,18);
    cyl(brass,[x,1.455,-.058],.023,.079);
    cyl(brass,[x,1.465,-.058],.042,.023,null,8);
    cyl(bronze,[x,1.495,-.058],.013,.003);
  }
  slab(bak,[0,1.349,-.058],.368,.24,.051,.023,.005,Z);
  // Bearing pedestals, split caps, inspection plugs and oil cups.
  for(const s of [-1,1]){
    const z=s>0?.563:-.471;
    slab(green,[0,.186,z],.421,.218,.048,.039,.006,Z);
    const p=new THREE.Shape();
    p.moveTo(-.164,.2);p.bezierCurveTo(-.083,.245,-.079,.36,-.1,.445);
    p.lineTo(.1,.445);p.bezierCurveTo(.079,.36,.083,.245,.164,.2);p.closePath();
    plate(green,[0,0,z],p,.121,.009);
    slab(deep,[0,.317,z+.06*s],.092,.166,.018,.03,.004);
    for(const i of [-1,1])bolt([i*.163,.22,z],.027,null);
    collar(deep,[0,Y,z],.116,.174,Z);
    slab(green,[0,Y,z],.315,.158,.041,.023,.006,Z);
    for(const i of [-1,1]){
      cyl(bronze,[i*.131,.485,z],.021,.014);
      bolt([i*.131,.499,z],.017,null);
    }
    collar(green,[0,Y,z],.105,.196,Z);
    rim(brass,[0,Y,z+.106*s],.083,.057,.023,Z);
    turn(brass,[0,.548,z],[[0,0],[.021,0],[.021,.053],[.042,.065],[.042,.101],[.046,.102],[.046,.116],[.04,.12],[0,.12]],null,18);
    cyl(bronze,[0,.639,z],.043,.008);
  }
  collar(steel,[0,Y,.718],.062,.081,Z);
  cyl(iron,[0,Y,.765],.019,.004,Z);
  // Carbon brushes and articulated brass pressure arms.
  for(const i of [-1,1]){
    const rot=[0,0,i*.27];
    slab(bronze,[i*.176,.468,.462],.216,.045,.036,.012,.004,rot);
    cyl(bak,[i*.249,.488,.403],.04,.147,Z);
    cyl(brass,[i*.249,.488,.465],.054,.065,Z);
    bolt([i*.249,.488,.505],.023);
    slab(bak,[i*.186,.51,.353],.058,.057,.123,.003,.003,rot);
    slab(brass,[i*.227,.521,.353],.066,.069,.131,.008,.005,rot);
    cyl(bronze,[i*.277,.532,.353],.019,.071,X);
    cyl(brass,[i*.303,.532,.353],.026,.021,X,6);
    lead(bright,.008,[i*.239,.54,.396],[i*.214,.594,.428],[i*.194,.585,.472],[i*.249,.524,.473]);
  }
  // Rear belt wheel has a machined face and a cast six-spoke web.
  const z=-.696;
  collar(green,[0,Y,z],.107,.222,Z);
  rim(deep,[0,Y,z],.292,.252,.222,Z,40);
  rim(steel,[0,Y,z],.297,.286,.201,Z,40,.003);
  for(let n=0;n<6;n++){
    const a=tau*n/6;
    slab(green,[Math.cos(a)*.175,Y+Math.sin(a)*.175,z],.19,.054,.065,.013,.006,[0,0,a]);
  }
  rim(bronze,[0,Y,z-.114],.086,.057,.026,Z);
  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    out.add(mesh);
  }
  return out;
}

export const view=[.79,.44,1];
