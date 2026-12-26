import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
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
      const foldTone=m.name==='Planished copper bellows'?.51+.49*THREE.MathUtils.smoothstep(Math.hypot(y-.8,z),.225,.343):1;
      const v=Math.sin(7*x-3*z+8*y)*Math.cos(16*z+2*y+1.8*x)*.043+
        .026*Math.cos(28*x+53*z+17*y)*Math.sin(49*y-17*x)+.018*Math.sin(6*z-2*x+y);
      const tone=foldTone*shade;
      c[3*i]=tone*(1+v);c[3*i+1]=tone*(1+v*1.25);c[3*i+2]=tone*(1+v*1.38);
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
  function block(m,p,w,h,d,b=.009,roll=0){
    fit(new RoundedBoxGeometry(w,h,d,1,b),m,p,X,roll);
  }
  return {metal,fit,turn,band,pin,strut,block,finish};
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

export const view=[.96,.54,1];
// 4 metre axial expansion spool, socket faces x=±2 (bore axis y=.80,z=0).
// Nominal pipe OD .40. Flanges OD .62. Sits at the middle of the slide travel.
export function createProp(){
  const {metal,fit,turn,band,pin,block,finish}=workshop();
  const blue=metal('Marine blue cast iron',0x38546a,.47,.44);
  const pale=metal('Weathered blue rolled seams',0x647f8b,.44,.47);
  const dark=metal('Graphited slide and bore',0x29333a,.37,.55);
  const copper=metal('Planished copper bellows',0xc77545,.66,.32);
  const aged=metal('Oxidised copper collars',0x994931,.58,.42);
  const brass=metal('Honey brass locking nuts',0xd29a56,.63,.37);
  const steel=metal('Oiled bright steel',0xb0babc,.65,.34);
  const bone=metal('Buff identification bands',0xe1c89c,.32,.45);
  const center=[0,.8,0];

  // Nine deep, round folds spun in a single sheet. The internal slip liner
  // keeps steam out of the convolutions and leaves the bore open to view.
  const pitch=.17,folds=[[-.81,.225],[-.765,.225]];
  for(let i=-4;i<=4;i++)
    for(const [s,r] of [[-.065,.232],[-.053,.252],[-.046,.295],[-.039,.322],
      [-.026,.336],[-.011,.344],[.011,.344],[.026,.336],[.039,.322],
      [.046,.295],[.053,.252],[.065,.232],[.085,.225]])folds.push([i*pitch+s,r]);
  folds.push([.81,.225]);
  turn(copper,folds,center,X,36);
  turn(dark,[[1.993,.18],[.23,.18],[.21,.176],[-.75,.176],[-.764,.18],[-1.993,.18]],center);
  turn(steel,[[.276,.18],[.25,.176],[.211,.175],[.205,.177]],center);

  for(const side of [-1,1]){
    const axis=V(side,0,0),at=x=>[side*x,.8,0];
    joint(fit,turn,band,at(2),V(-side,0,0),blue,steel,brass,40);
    turn(blue,[[.85,.201],[1.12,.2],[1.26,.2],[1.37,.2],[1.62,.2],[1.74,.2],[1.84,.2]],center,axis,40);
    // Swaged shoulders, clamping lands and raised machined faces.
    turn(blue,[[.80,.199],[.80,.339],[.815,.354],[.892,.354],[.907,.341],[.907,.286],
      [.921,.261],[.967,.239],[1.034,.228],[1.076,.205],[1.10,.199]],center,axis,40);
    band(aged,at(.783),.058,.299,.218,axis,.009,40);
    band(brass,at(.802),.019,.329,.294,axis,.003,40);
    band(pale,at(.858),.024,.357,.35,axis,.003,40);
    band(brass,at(1.014),.046,.242,.226,axis,.006);
    band(bone,at(1.624),.115,.202,.199,axis,.001);
    band(aged,at(1.705),.021,.204,.199,axis,.003);
    band(pale,at(1.534),.031,.213,.198,axis,.005);
    // Clamping bolts in the four spaces between lugs.
    for(let j=0;j<8;j++){
      const t=tau*j/8+pi/8,y=.8+.308*Math.cos(t),z=.308*Math.sin(t);
      pin(dark,[side*.913,y,z],.016,.032,X,10);
      pin(brass,[side*.934,y,z],.032,.027,X,6);
    }
    // A sliding pedestal on one end and a fixed one on the other.
    const x=side*1.298;
    block(blue,[x,.044,0],.555,.088,.547,.025);
    block(pale,[x,.084,0],.421,.042,.358,.009);
    block(dark,[x,.119,0],.449,.033,.304,.006);
    block(side===1?brass:pale,[x,.149,0],.257,.04,.301);
    const flared=new THREE.Shape();
    flared.moveTo(-.13,.164);flared.lineTo(.13,.164);
    flared.bezierCurveTo(.062,.21,.069,.384,.14,.562);
    flared.lineTo(-.14,.562);flared.bezierCurveTo(-.069,.384,-.062,.21,-.13,.164);
    const g=new THREE.ExtrudeGeometry(flared,{depth:.102,curveSegments:7,bevelSize:.01,bevelThickness:.01,bevelSegments:1});
    fit(g.rotateY(-pi/2),blue,[x+.051,0,0]);
    block(pale,[x,.334,0],.155,.334,.041);
    block(blue,[x,.53,0],.198,.095,.353,.019);
    band(blue,[x,.8,0],.167,.242,.195,X,.016);
    for(const t of [-1,1])band(pale,[x+t*.068,.8,0],.023,.249,.237,X,.004,28);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const ax=x+sx*.207,az=sz*.207;
      pin(steel,[ax,.098,az],.02,.044,Y,10);
      pin(aged,[ax,.128,az],.046,.034,Y,6);
      pin(dark,[ax,.155,az],.013,.021,Y,8);
    }
  }

  // Tie rods limit extension. The short length of bare rod inside each stop
  // lets the copper move without straining the casting.
  for(const sy of [-1,1])for(const sz of [-1,1]){
    const y=.8+sy*.347,z=sz*.218,a=Math.atan2(z,y-.8),p=x=>[x,y,z];
    pin(steel,p(0),2.236,.023,X,12);
    for(const side of [-1,1]){
      const q=x=>p(side*x);
      block(blue,[side*.852,.8+sy*.314,sz*.197],.109,.143,.139,.017,a);
      pin(blue,q(.852),.11,.07,X,16);
      pin(dark,q(.915),.022,.055,X,12);
      pin(brass,q(.949),.056,.05,X,6);
      pin(aged,q(.993),.032,.05,X,6);
      pin(dark,q(1.049),.08,.026,X,10);
      pin(steel,q(.789),.023,.052,X,12);
      pin(brass,q(.722),.047,.046,X,6);
    }
  }
  return finish('Copper bellows expansion joint | sliding shoe');
}
