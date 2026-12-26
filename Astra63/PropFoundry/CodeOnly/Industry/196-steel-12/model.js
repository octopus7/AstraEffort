import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V=(...a)=>new THREE.Vector3(...a), pi=Math.PI, tau=2*pi;
const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
function workshop(){
  const bins=new Map();
  const metal=(name,color,metalness=.55,roughness=.43)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  // Subtle irregular bloom on exposed metal, locked to the casting.
  function fit(g,m,at=[0,0,0],axis=X,roll=0,shade=1){
    if(roll)g.rotateX(roll);
    if(axis!==X)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(X,axis));
    g.translate(...at);
    const a=g.attributes.position, c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;++i){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const v=Math.sin(7*x-3*z+8*y)*Math.cos(16*z+2*y+1.8*x)*.043+
        .026*Math.cos(28*x+53*z+17*y)*Math.sin(49*y-17*x)+.018*Math.sin(6*z-2*x+y);
      c[3*i]=shade*(1+v);c[3*i+1]=shade*(1+v*1.25);c[3*i+2]=shade*(1+v*1.38);
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(name){
    const root=new THREE.Group();root.name=name;
    for(const [m,parts] of bins){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);mesh.name=m.name;root.add(mesh);
    }
    return root;
  }
  // Axial profiles in metres. The input runs from left to right on outside faces.
  function turn(m,path,at,axis=X,n=32,shade=1){
    const g=new THREE.LatheGeometry(path.map(([s,r])=>new THREE.Vector2(r,s)),n);
    fit(g.rotateZ(-pi/2),m,at,axis,0,shade);
  }
  function band(m,at,w,r,inside,axis=X,b=.004,n=32){
    const h=w/2;
    turn(m,[[-h,inside],[-h,r-b],[-h+b,r],[h-b,r],[h,r-b],[h,inside]],at,axis,n);
  }
  function pin(m,at,h,r,axis=X,n=8,rTop=r,roll=0){
    fit(new THREE.CylinderGeometry(rTop,r,h,n).rotateZ(-pi/2),m,at,axis,roll);
  }
  function strut(m,a,b,r,n=8){
    const d=V(...b).sub(V(...a));
    pin(m,V(...a).lerp(V(...b),.5).toArray(),d.length(),r,d.normalize(),n);
  }
  return {metal,fit,turn,band,pin,strut,finish};
}

// Bolt circle is bored through the flange. The gasket mating plane is at 'at'.
function joint(fit,turn,band,at,dir,body,edge,seal,div=32){
  const face=new THREE.Shape();
  function ring(path,y,z,r,n){
    for(let j=0;j<n;++j){
      const a=tau*j/n;
      path[j?'lineTo':'moveTo'](y+r*Math.cos(a),z+r*Math.sin(a));
    }
    path.closePath();
  }
  ring(face,0,0,.306,div);
  function bore(y,z,r,n=8){
    const h=new THREE.Path();ring(h,y,z,r,n);face.holes.push(h);
  }
  bore(0,0,.181,div);
  for(let i=0;i<8;++i){
    const a=tau*(i+.5)/8;
    bore(.258*Math.cos(a),.258*Math.sin(a),.0205);
  }
  const g=new THREE.ExtrudeGeometry(face,{depth:.057,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.004,bevelThickness:.004,curveSegments:6});
  g.rotateY(pi/2).translate(.012,0,0);
  fit(g,body,at,dir);
  turn(edge,[[0,.18],[0,.217],[.003,.22],[.009,.22],[.009,.18]],at,dir,div);
  turn(seal,[[.009,.306],[.013,.31],[.016,.306]],at,dir,div);
  turn(body,[[.071,.238],[.09,.233],[.11,.222],[.135,.206],[.184,.20]],at,dir,div);
  turn(edge,[[.13,.207],[.132,.211],[.145,.211],[.149,.204]],at,dir,div);
}

export const view=[-.56,.52,1];
// 2 m reach in both axes. Horizontal opening (-2,.8,0), upper outlet
// (0,2.8,0). Origin under the riser. Pipe OD .40, both flanges OD .62.
export function createProp(){
  const {metal,fit,turn,band,pin,strut,finish}=workshop();
  const green=metal('Bottle green elbow enamel',0x267469,.43,.38);
  const edge=metal('Worn green casting ribs',0x468b7c,.48,.45);
  const iron=metal('Blue-black iron ferrules',0x354e59,.45,.45);
  const dark=metal('Dark graphite bore',0x252e31,.37,.62);
  const brass=metal('Buffed gunmetal',0xd29a53,.67,.34);
  const gold=metal('Bronze witness bead',0xe2b56e,.61,.37);
  const ivory=metal('Aged linen identification paint',0xe1c695,.3,.5);
  const red=metal('Oxide brown jointing lead',0x9f4835,.47,.51);
  const steel=metal('Machined gland face',0xaeb4ab,.69,.34);
  const R=.85,H=R+.8;
  const oc=[-R,H,0];
  function arc(m,r,theta=-pi/2,length=pi/2,radius=R,inside=false,n=32,steps=36){
    const g=new THREE.TorusGeometry(radius,r,n,steps,length).rotateZ(theta);
    if(inside){
      const f=g.index.array;
      for(let i=0;i<f.length;i+=3)[f[i],f[i+2]]=[f[i+2],f[i]];
      const a=g.attributes.normal.array;
      for(let i=0;i<a.length;i++)a[i]=-a[i];
    }
    fit(g,m,oc);
  }
  arc(green,.2);
  arc(dark,.18,-pi/2,pi/2,R,true);
  // A cored quarter bend with parting beads along the intrados and extrados.
  for(let sign of [-1,1])arc(edge,.018,-pi/2,pi/2,R+.198*sign,false,8);
  for(let u of [pi/8,pi/4,3*pi/8]){
    const c=Math.cos(u),s=Math.sin(u),p=[R*c-R,H-R*s,0],t=V(s,c,0);
    turn(edge,[[-.031,.197],[-.024,.203],[-.015,.211],[-.008,.213],[.008,.213],
      [.015,.211],[.024,.203],[.031,.197]],p,t);
  }
  for(const [origin,axis] of [[[-2,.8,0],X],[[0,2.8,0],V(0,-1,0)]]){
    const at=s=>V(...origin).addScaledVector(axis,s).toArray();
    joint(fit,turn,band,origin,axis,iron,steel,brass,48);
    turn(dark,[[1.15,.18],[.008,.18]],origin,axis,40);
    turn(green,[[.155,.2],[.27,.2],[.45,.2],[.62,.2],[.78,.2],[.95,.2],[1.15,.2]],origin,axis,40);
    band(brass,at(.24),.019,.205,.199,axis,.003,40);
    band(ivory,at(.32),.101,.202,.199,axis,.001,40);
    // Tapered socket, hemp/lead sealing line, and finished bronze lip.
    turn(iron,[[.832,.199],[.837,.214],[.849,.224],[.879,.224],[.884,.221],
      [.945,.221],[.956,.217],[.97,.21],[.99,.204],[1.015,.201],[1.03,.199]],origin,axis,40);
    band(red,at(.817),.034,.211,.198,axis,.005,40);
    band(brass,at(.861),.038,.232,.219,axis,.005,40);
    band(gold,at(.929),.012,.225,.218,axis,.002,40);
    band(edge,at(1.11),.031,.21,.197,axis,.006,40);
  }

  // Duckfoot support is part of the casting. A lightening hole passes all the way through.
  const rib=new THREE.Shape();
  rib.moveTo(-.625,.096);
  rib.lineTo(.083,.096);
  rib.bezierCurveTo(-.011,.324,.021,.715,.16,1.316);
  rib.lineTo(.023,1.365);
  rib.quadraticCurveTo(-.122,.859,-.724,.69);
  rib.lineTo(-.72,.606);
  rib.bezierCurveTo(-.44,.587,-.467,.277,-.625,.096);
  const hole=new THREE.Path();
  hole.absarc(-.232,.463,.128,0,tau,true);
  rib.holes.push(hole);
  function cast(m,s,d,x,y,z,b){
    const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:14});
    fit(g,m,[x,y,z+b-d*.5]);
  }
  cast(iron,rib,.196,0,0,0,.016);
  for(const sign of [-1,1]){
    const a=V(0,0,sign);
    turn(edge,[[.095,.114],[.108,.114],[.119,.123],[.119,.144],[.114,.154],[.095,.16]].reverse(),[-.232,.463,0],a,32);
    const z=sign*.098;
    const curve=new THREE.CubicBezierCurve3(V(.067,.118,z),V(-.03,.4,z),V(.027,.814,z),V(.151,1.33,z));
    fit(new THREE.TubeGeometry(curve,16,.027,8),edge);
    const fillet=new THREE.CubicBezierCurve3(V(-.587,.118,z),V(-.44,.28,z),V(-.442,.589,z),V(-.704,.636,z));
    fit(new THREE.TubeGeometry(fillet,16,.027,8),edge);
  }
  function plinth(m,x,z,w,d,h,y,r){
    const s=new THREE.Shape(),a=w/2,b=d/2;
    s.moveTo(r-a,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,r-b);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(r-a,b);s.quadraticCurveTo(-a,b,-a,b-r);
    s.lineTo(-a,r-b);s.quadraticCurveTo(-a,-b,r-a,-b);
    const g=new THREE.ExtrudeGeometry(s,{depth:h-.02,bevelSize:.01,bevelThickness:.01,bevelSegments:2,curveSegments:5});
    fit(g.rotateX(-pi/2),m,[x,y+.01,z]);
  }
  plinth(iron,-.26,0,.83,.59,.09,0,.06);
  plinth(edge,-.26,0,.75,.296,.043,.085,.05);
  for(const x of [-.571,.051])for(const z of [-.218,.218]){
    pin(dark,[x,.098,z],.019,.058,Y,16);
    pin(brass,[x,.134,z],.056,.047,Y,6);
    pin(steel,[x,.172,z],.025,.027,Y,12);
  }
  // Square-headed drain screwed into a raised boss on the working side.
  const u=pi*5/16,axis=Z;
  const seat=V(...oc).addScaledVector(V(Math.cos(u),-Math.sin(u),0),R);
  const here=d=>seat.clone().addScaledVector(axis,d).toArray();
  turn(iron,[[.15,.103],[.194,.091],[.21,.078],[.23,.078],[.235,.073],[.235,.04]],seat.toArray(),axis,28);
  pin(red,here(.24),.017,.069,axis,20);
  pin(brass,here(.26),.03,.063,axis,6);
  pin(gold,here(.288),.037,.038,axis,4,.036,pi/4);
  return finish('Duckfoot rising elbow | 400 mm');
}
