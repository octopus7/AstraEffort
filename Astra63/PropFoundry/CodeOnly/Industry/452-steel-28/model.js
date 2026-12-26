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

export const view=[.54,.405,1];
// Four-metre inline reducing station. Open flange faces x=±2 at y=.8, z=0.
// Outside pipe diameter .40, flange diameter .62. Anchor plate sits at y=0.
export function createProp(){
  const {metal,fit,turn,band,pin,strut,block,finish}=workshop();
  const pine=metal('Deep green valve enamel',0x21675e,.42,.39);
  const edge=metal('Age faded green rims',0x478577,.43,.43);
  const iron=metal('Blue iron casting',0x395361,.47,.42);
  const brass=metal('Polished brass trim',0xe0ab5f,.69,.34);
  const bronze=metal('Cast gunmetal',0xb67b46,.57,.43);
  const copper=metal('Drawn copper pipe',0xc57547,.61,.37);
  const dark=metal('Graphite packing',0x243033,.4,.55);
  const steel=metal('Oiled steel',0xa6b2b3,.68,.33);
  const spring=metal('Tempered spring steel',0x657781,.68,.32);
  const red=metal('Red oxide handwheel',0xb63928,.36,.37);
  const ivory=metal('Cream vitreous enamel',0xefd6a6,.25,.45);
  const black=metal('Lampblack dial markings',0x142532,.14,.57);
  const center=[0,0,0],P=y=>[0,y,0];

  // Integral support and globe body around the poppet seat.
  block(iron,P(.049),.916,.098,.779,.036);
  block(edge,P(.099),.713,.061,.596,.026);
  for(const x of [-.364,.364])for(const z of [-.298,.298]){
    pin(dark,[x,.115,z],.038,.061,Y,12);
    pin(bronze,[x,.16,z],.063,.048,Y,6);
    pin(steel,[x,.194,z],.023,.027,Y,10);
  }
  turn(pine,[[.12,.299],[.138,.302],[.157,.282],[.212,.212],[.26,.194],[.333,.192],[.419,.226],
    [.473,.297],[.548,.367],[.663,.421],[.776,.439],[.889,.431],[.995,.399],[1.063,.34],
    [1.101,.272],[1.142,.236],[1.201,.235]],center,Y,40);
  band(iron,P(.386),.092,.281,.179,Y,.012);
  band(bronze,P(.389),.036,.287,.269,Y,.004);
  band(edge,P(.781),.039,.457,.431,Y,.009,40);
  band(iron,P(1.162),.081,.302,.211,Y,.01);
  band(brass,P(1.16),.025,.307,.297,Y);
  for(const side of [-1,1]){
    const axis=V(side,0,0),at=x=>[side*x,.8,0];
    joint(fit,turn,band,at(2),V(-side,0,0),iron,steel,bronze,36);
    turn(iron,[[.555,.199],[.763,.2],[.96,.2],[1.113,.2],[1.327,.2],[1.637,.2],[1.846,.2]],P(.8),axis);
    turn(dark,[[1.993,.18],[.49,.18],[.46,.145]],P(.8),axis);
    turn(pine,[[.285,.317],[.346,.298],[.414,.261],[.56,.225],[.614,.222],[.675,.216],[.68,.193]],P(.8),axis);
    band(pine,at(.644),.079,.297,.213,axis,.008);
    band(iron,at(.726),.07,.295,.197,axis,.009);
    band(copper,at(.687),.016,.281,.198,axis,.003);
    for(let j=0;j<8;j++){
      const t=pi/8+j*tau/8,y=.8+.252*Math.cos(t),z=.252*Math.sin(t);
      pin(steel,[side*.692,y,z],.214,.019,axis,8);
      pin(brass,[side*.786,y,z],.051,.034,axis,6);
      pin(bronze,[side*.585,y,z],.044,.034,axis,6);
    }
    band(brass,at(1.652),.028,.211,.196,axis);
    band(side>0?ivory:red,at(1.544),.12,.204,.198,axis,.002);
    band(bronze,at(1.432),.031,.21,.197,axis);
  }

  // Rolled diaphragm between two shallow shells.
  turn(pine,[[1.185,.23],[1.214,.292],[1.25,.387],[1.302,.469],[1.355,.507],[1.413,.507],
    [1.458,.464],[1.509,.378],[1.537,.279],[1.549,.149],[1.549,.02]],center,Y,40);
  for(const y of [1.332,1.413])band(iron,P(y),.067,.575,.454,Y,.009,40);
  band(copper,P(1.372),.026,.567,.454,Y,.004,40);
  for(let j=0;j<12;j++){
    const t=(j+.5)*tau/12,x=.525*Math.cos(t),z=.525*Math.sin(t);
    pin(steel,[x,1.382,z],.235,.02,Y,8);
    pin(brass,[x,1.47,z],.052,.036,Y,6);
    pin(bronze,[x,1.277,z],.046,.037,Y,6);
  }
  // Preloaded spring and polished guide stem seen through an open yoke.
  for(const x of [-.303,.303]){
    pin(pine,[x,1.856,0],.72,.046,Y,10,.064);
    for(const y of [1.538,2.161])pin(bronze,[x,y,0],.066,.072,Y,12);
  }
  block(pine,P(2.211),.748,.097,.183,.035);
  pin(bronze,P(1.541),.101,.183,Y,28);
  pin(steel,P(1.894),.731,.047,Y,16);
  for(const y of [1.61,2.091]){
    pin(iron,P(y),.061,.188,Y,28);
    band(brass,P(y),.037,.194,.181,Y,.005,28);
  }
  class CompressionSpring extends THREE.Curve{
    getPoint(t,out=new THREE.Vector3()){
      const a=tau*5.5*t+pi;
      return out.set(.139*Math.cos(a),1.642+.418*t,.139*Math.sin(a));
    }
  }
  fit(new THREE.TubeGeometry(new CompressionSpring(),132,.029,10,false),spring);
  pin(brass,P(2.228),.181,.114,Y,6);
  pin(steel,P(2.36),.176,.053,Y,16);
  for(let i=0;i<4;i++)pin(spring,P(2.325+i*.023),.011,.057,Y,14);

  // Painted spoked adjuster with a bronze hub nut.
  fit(new THREE.TorusGeometry(.293,.038,10,48).rotateX(pi/2),red,P(2.453));
  pin(red,P(2.431),.096,.101,Y,24);
  pin(brass,P(2.489),.052,.066,Y,6);
  pin(steel,P(2.516),.015,.04,Y,14);
  for(let i=0;i<5;i++){
    const t=tau*i/5,c=Math.cos(t),s=Math.sin(t);
    strut(red,[.064*c,2.416,.064*s],[.293*c,2.453,.293*s],.023,10);
  }

  // External pressure sensing line with two compression fittings.
  for(const x of [-1.17,1.17]){
    pin(iron,[x,1,0],.13,.105,Y,16,.084);
    pin(brass,[x,1.075,0],.074,.078,Y,6);
    pin(bronze,[x,1.147,0],.103,.048,Y,14);
    pin(brass,[x,1.2,0],.053,.065,Y,6);
  }
  const lead=new THREE.CatmullRomCurve3([
    V(-1.17,1.197,0),V(-1.17,1.309,0),V(-1.16,1.371,.028),V(-1.115,1.403,.107),
    V(-.998,1.399,.278),V(-.891,1.36,.367),V(-.743,1.281,.395),
    V(-.601,1.205,.399),V(-.489,1.193,.374),V(-.395,1.212,.311),V(-.305,1.268,.238)
  ]);
  fit(new THREE.TubeGeometry(lead,38,.029,10,false),copper);
  const feed=V(-.76,-.414,.59).normalize();
  pin(iron,[-.338,1.248,.261],.108,.065,feed,12);
  pin(brass,[-.384,1.221,.301],.069,.059,feed,6);

  // Inclined ivory manometer. Dial graduations and hands are solid geometry.
  const M=V(1.17,1.577,0),normal=V(.306,.103,.946).normalize();
  const right=V().crossVectors(Y,normal).normalize(),up=V().crossVectors(normal,right);
  const point=(x,y,z)=>M.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(normal,z).toArray();
  const hub=z=>point(0,0,z);
  pin(bronze,[1.17,1.264,0],.122,.047,Y,10);
  pin(iron,hub(-.032),.17,.311,normal,44);
  pin(pine,hub(-.121),.026,.258,normal,36);
  band(bronze,hub(-.095),.038,.325,.301,normal,.005,44);
  band(brass,hub(.047),.061,.336,.27,normal,.011,44);
  pin(ivory,hub(.059),.024,.277,normal,48);
  band(dark,hub(.073),.018,.281,.263,normal,.003,48);
  for(let i=0;i<=40;i++){
    const a=(i-20)*pi/27,c=Math.cos(a),s=Math.sin(a);
    const major=i%5===0,len=major?.05:.023;
    strut(i>=33?red:black,point(.252*s,.252*c,.073),point((.252-len)*s,(.252-len)*c,.073),major?.008:.004,5);
  }
  const tip=point(.114,.162,.083),tail=point(-.047,-.067,.083);
  strut(black,tip,tail,.012,7);
  pin(red,tail,.01,.026,normal,14);
  pin(black,hub(.092),.031,.032,normal,18);
  pin(brass,hub(.112),.021,.021,normal,14);
  return finish('Spring-loaded pressure reducing valve');
}
