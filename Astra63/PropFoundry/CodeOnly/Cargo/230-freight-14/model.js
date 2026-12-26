import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
 
const V = (x,y,z)=> new THREE.Vector3(x,y,z);
const pi = Math.PI;
const metal = (name,color,metalness=.52,roughness=.46) => {
  const m = new THREE.MeshStandardMaterial({color,metalness,roughness});
  m.name = name;
  return m;
};
const timber = (name,color)=>metal(name,color,0,.75);
function foundry(){
  const batches = new Map();
  function set(g,m,p=[0,0,0],rot){
    if (rot instanceof THREE.Quaternion) g.applyQuaternion(rot);
    else if (rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    g.translate(...p);
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,s,b=.004,r){
    set(b?new RoundedBoxGeometry(...s,1,b):new THREE.BoxGeometry(...s),m,p,r);
  }
  function connect(g,m,a,b) {
    const v = V(...b).sub(V(...a));
    set(g,m,V(...a).addScaledVector(v,.5).toArray(),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
  }
  function rod(m,a,b,r,n=12,top=r){
    connect(new THREE.CylinderGeometry(top,r,V(...b).distanceTo(V(...a)),n),m,a,b);
  }
  function beam(m,a,b,w,d,e=.003){
    connect(new RoundedBoxGeometry(w,V(...b).distanceTo(V(...a)),d,1,e),m,a,b);
  }
  function revolve(m,p,profile,rot=[pi/2,0,0],n=32) {
    set(new THREE.LatheGeometry(profile.map(t=>new THREE.Vector2(...t)),n),m,p,rot);
  }
  function plate(m,xy,p,d,b=.003,r){
    const shape=new THREE.Shape(xy.map(t=>new THREE.Vector2(...t)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:4});
    geo.translate(0,0,-d/2+b);
    set(geo,m,p,r);
  }
  function finish(name){
    const root=new THREE.Group();
    root.name=name;
    for(const [m,geos] of batches){
      const part=new THREE.Mesh(mergeGeometries(geos),m);
      part.name=m.name;
      root.add(part);
    }
    return root;
  }
  return {set,box,rod,beam,revolve,plate,finish};
}

// Curved-back two-wheel sack truck, resting on the toe and both treads.
export const view=[.92,.53,1];
export function createProp(){
  const {set,box,rod,beam,revolve,plate,finish}=foundry();
  const red=metal('English red enamel on ash',0xa84432,.14);
  const redDeep=metal('Oxide shadow',0x7c3027,.16);
  const gold=metal('Warm cream lining',0xf3c57e,.22);
  const frame=metal('Forged blue iron',0x364956,.59);
  const steel=metal('Burnished toe steel',0x647685,.63,.44);
  const nick=metal('Scoured edge',0xa2a7a2,.72,.34);
  const wheel=metal('Coach yellow spoke enamel',0xd89232,.37);
  const brass=metal('Mellow brass ferrules',0xd6a154,.73,.37);
  const black=metal('Black rubber',0x313338,.08,.83);
  const oak=timber('Ox-blood stained handles',0x7e4325);
  const ash=[timber('Barley oak',0xcb8c4c),timber('Weathered oak',0xb26b36)];
  const rope=[timber('Hemp parcel line',0xd2a367),timber('Hemp parcel line highlights',0xe0b979)];
  const signs=[-1,1];
  const yz=[0,-pi/2,0], xz=[pi/2,0,0];
  const tube=(m,pts,r,segments=24,closed=false)=>
    set(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed),segments,r,8,closed),m);

  // A thin leading edge slips under a case. The gussets support both uprights.
  plate(steel,[[-.249,-.015],[-.249,.276],[-.226,.318],[.226,.318],[.249,.276],[.249,-.015]],[0,.014,0],.028,.004,xz);
  plate(nick,[[.308,.005],[.353,.005],[.353,.007],[.319,.026],[.308,.026]],[0,0,0],.455,.002,yz);
  box(frame,[0,.074,.054],[.49,.11,.023],.005);
  for (let i=-2;i<=2;i++){
    box(frame,[i*.086,.0283,.185],[.008,.0018,.177],.0008);
    box(nick,[i*.086+.004,.0287,.184],[.002,.0017,.169],.0007);
  }
  for (const s of signs) {
    const x=.198*s;
    // Laminated shaft with a rounded transition to each turned handgrip.
    const silhouette=[[-.024,.044],[-.024,.95],[-.036,1.009],[-.062,1.055],[-.1,1.098],
      [-.147,1.134],[-.154,1.142],[-.154,1.203],[-.118,1.202],[-.066,1.173],
      [-.013,1.123],[.022,1.070],[.043,1.012],[.05,.953],[.05,.044]];
    plate(red,silhouette,[x,0,0],.077,.006,yz);
    for(const t of signs){
      const a=x+t*.039;
      plate(redDeep,[[-.006,.182],[-.006,.941],[-.019,1.015],[-.045,1.073],
        [-.083,1.119],[-.128,1.153],[-.128,1.179],[-.065,1.138],[-.023,1.085],
        [.007,1.023],[.019,.943],[.019,.182]],[a,0,0],.0025,.0007,yz);
      tube(gold,[[a+t*.001,.26,.026],[a+t*.001,.91,.026],[a+t*.001,1.022,.011],
        [a+t*.001,1.093,-.021],[a+t*.001,1.154,-.081]],.0023,22);
    }
    box(gold,[x+s*.022,.643,.056],[.004,.719,.002],.0008);
    box(gold,[x-s*.022,.643,.056],[.004,.719,.002],.0008);
    revolve(oak,[x,1.173,-.142],[[0,0],[.029,0],[.029,.035],[.024,.046],[.022,.067],
      [.025,.108],[.025,.13],[.023,.151],[.029,.157],[.031,.169],[.026,.179],[.016,.183],[0,.183]],[-pi/2,0,0],20);
    rod(brass,[x,1.173,-.146],[x,1.173,-.182],.035,20,.03);
    for(const p of [.152,.178,.296]) rod(frame,[x,1.173,-p],[x,1.173,-p-.003],p===.152?.035:p===.178?.031:.031,18);
    rod(brass,[x,1.173,-.325],[x,1.173,-.329],.011,12,.009);
    // Wraparound boots and the rear rocking skids.
    box(frame,[x,.126,.012],[.09,.202,.095],.008);
    box(steel,[x,.224,.012],[.096,.022,.099],.004);
    plate(frame,[[.057,.029],[.227,.029],[.228,.038],[.145,.081],[.108,.111],
      [.079,.18],[.058,.205]],[s*.234,0,0],.02,.003,yz);
    plate(frame,[[-.169,.155],[-.155,.205],[-.041,.337],[-.018,.339],
      [-.018,.102],[-.088,.123]],[x,0,0],.041,.005,yz);
    tube(steel,[[x,-0+.159,-.143],[x,.327,-.178],[x,.483,-.139],[x,.616,-.027]],.015);
    beam(frame,[x,.449,-.138],[x,.449,-.019],.02,.022);
    box(frame,[x,.612,-.016],[.059,.062,.035],.007);
    for(const y of [.064,.157,.298,.507,.731,.946]){
      const z=y<.1?.065:y<.2?.058:.055;
      rod(frame,[x,y,z],[x,y,z+.006],.018,14);
      rod(y<.2?nick:brass,[x,y,z+.005],[x,y,z+.014],.012,8,.009);
      if(y>.2) rod(steel,[x,y,-.027],[x,y,-.037],.013,8);
    }
  }
  // Shallow scoop in each oak cross rail to seat sacks and barrels.
  for(let i=0;i<4;i++){
    const y=[.298,.507,.731,.946][i], h=[.122,.078,.078,.104][i];
    const contour=[];
    for(let j=-5;j<=5;j++) contour.push([j*.034,.017+.033*(j/5)**2]);
    for(let j=5;j>=-5;j--) contour.push([j*.034,-.018+.033*(j/5)**2]);
    plate(ash[i%2],contour,[0,y,0],h,.005,xz);
    for(const sign of signs){
      const points=[];
      for(let j=-5;j<=5;j++) points.push([j*.032,y+sign*(h/2-.014),.022+.029*(j/5)**2]);
      tube(ash[1-i%2],points,.0018,10);
    }
  }
  beam(frame,[-.183,.291,-.04],[.183,.945,-.04],.028,.009);
  rod(frame,[-.361,.17,-.136],[.361,.17,-.136],.023,16);
  for(const sign of signs) {
    const x=.299*sign, p=[x,.17,-.136];
    revolve(black,p,[[.146,-.032],[.161,-.032],[.17,-.024],[.17,.024],[.161,.032],[.146,.032],[.146,-.032]],[0,0,-pi/2],36);
    revolve(wheel,p,[[.129,-.021],[.135,-.027],[.15,-.027],[.15,.027],[.135,.027],[.129,.021],[.129,-.021]],[0,0,-pi/2],36);
    for (let j=0;j<8;j++){
      const a=pi*j/4+pi/8;
      rod(wheel,[x,.17+.032*Math.sin(a),-.136+.032*Math.cos(a)],
        [x,.17+.136*Math.sin(a),-.136+.136*Math.cos(a)],.014,8,.009);
    }
    rod(wheel,[x-.038,.17,-.136],[x+.038,.17,-.136],.04,20);
    rod(frame,[x+sign*.038,.17,-.136],[x+sign*.049,.17,-.136],.032,18);
    rod(brass,[x+sign*.048,.17,-.136],[x+sign*.065,.17,-.136],.022,6,.019);
    rod(nick,[x+sign*.065,.17,-.136],[x+sign*.068,.17,-.136],.011,12);
  }
  // Loose parcel line coiled over the top rung, constrained by a leather keeper.
  for(let k=0;k<5;k++){
    const x=-.062+k*.0115, bottom=.766+k*.008;
    tube(rope[k%2],[[x,.997,-.018],[x,1.016,.008],[x,.996,.042],[x,.878,.047],
      [x-.008,bottom+.025,.072],[x-.018,bottom,.025],[x-.018,bottom+.023,-.026],[x,.87,-.019]],.0068,48,true);
  }
  for(let k=0;k<3;k++){
    const y=.864+k*.008;
    tube(oak,[[-.077,y,.039],[-.073,y,.056],[.005,y,.054],[.013,y,.019],
      [.003,y,-.028],[-.072,y,-.029],[-.079,y,-.006]],.005,24,true);
  }
  tube(rope[1],[[-.02,.882,.05],[-.01,.844,.06],[.019,.813,.071],[.035,.723,.083],[.022,.672,.087]],.006);
  rod(oak,[.024,.679,.086],[.019,.664,.087],.007);
  return finish('Sack truck with bowed oak rungs');
}
