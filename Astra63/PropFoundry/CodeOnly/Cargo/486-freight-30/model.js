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
  let pitch=0, lift=0;
  function deckFrame(angle,height){ pitch=angle; lift=height; }
  function set(g,m,p=[0,0,0],rot){
    if (rot instanceof THREE.Quaternion) g.applyQuaternion(rot);
    else if (rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    g.translate(...p);
    if(pitch) g.rotateZ(pitch).translate(0,lift,0);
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
  function plate(m,xy,z,d,b=.003) {
    const shape=new THREE.Shape(xy.map(t=>new THREE.Vector2(...t)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:4});
    set(geo,m,[0,0,z-d/2+b]);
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
  return {set,box,rod,beam,revolve,plate,deckFrame,finish};
}

// Dock ramp. Center it on XZ with its 4 m run along X.
// Thin approach at x=-2 on grade. The horizontal shoe at x=2 laps a 1 m dock.
export const view=[-.82,.67,1];
export function createProp(){
  const {set,box,rod,beam,plate,deckFrame,finish}=foundry();
  const enamel=metal('Bottle green girder enamel',0x275348,.32);
  const lip=metal('Faded green rail caps',0x497867,.26);
  const dark=metal('Forged waler straps',0x3e4952,.56);
  const plateSteel=metal('Galvanised approach shoes',0x74858c,.56);
  const wear=metal('Scoured steel',0xa7aea7,.64,.41);
  const brass=metal('Muntz metal fittings',0xc89850,.65,.36);
  const cream=metal('Cream lining',0xf1d8a2,.23);
  const oak=timber('Chestnut struts',0x98562f);
  const board=[0xb26c39,0xb57946,0xc88848,0xc0905b,0xd29a62].map((h,i)=>timber('Hardwood plank '+(i+1),h));
  const grain=[timber('Dark pores',0x905534),timber('Worn grain',0xe0ae73)];
  const signs=[-1,1];
  const incline=Math.atan2(.936,3.42), height=.554, end=Math.hypot(1.71,.468);
  let seed=311;
  const rng=()=> (seed=seed*16807%2147483647)/2147483647;
  function rivet(x,y,z,s,m=brass,r=.017){
    rod(dark,[x,y,z],[x,y,z+s*.009],r*1.36,12);
    rod(m,[x,y,z+s*.008],[x,y,z+s*.019],r,6,r*.88);
  }
  function stud(x,y,z,m=dark,r=.014){
    rod(m,[x,y-.002,z],[x,y+.006,z],r,10,r*.76);
  }

  // Oak trestles with through fasteners, short skids and crossed stays.
  for (const x of [-.56,1.354]){
    box(enamel,[x,.05,0],[.211,.10,1.552],.012);
    box(oak,[x,.121,0],[.133,.062,1.404],.007);
    for(const s of signs){
      box(dark,[x,.056,s*.747],[.22,.097,.088],.008);
      rivet(x,.06,.79*s,s);
    }
  }
  for(const s of signs){
    const z=.653*s;
    box(oak,[1.354,.424,z],[.147,.626,.13],.009);
    box(oak,[-.56,.182,z],[.147,.15,.13],.009);
    box(enamel,[.393,.137,z],[1.92,.089,.094],.009);
    beam(board[2],[-.506,.153,z],[.616,.55,z],.097,.105,.007);
    beam(board[2],[.607,.532,z],[1.31,.159,z],.097,.105,.007);
    plate(enamel,[[1.206,.106],[1.43,.106],[1.43,.327],[1.32,.327],[1.296,.244],[1.206,.178]],s*.727,.026,.006);
    plate(enamel,[[1.255,.635],[1.296,.536],[1.43,.536],[1.43,.756],[1.255,.70]],s*.728,.026,.006);
    plate(enamel,[[-.638,.108],[-.37,.108],[-.371,.183],[-.485,.25],[-.638,.213]],s*.727,.026,.005);
    plate(dark,[[.417,.484],[.586,.418],[.68,.424],[.785,.595],[.453,.504]],s*.723,.026,.005);
    for (const [x,y] of [[-.562,.169],[1.353,.178],[1.353,.272],[1.353,.612],[.619,.478]]){
      rivet(x,y,.74*s,s,brass,.022);
    }
  }
  for(const s of signs) {
    const x=1.35+s*.031;
    beam(dark,[x,.139,s*.612],[x,.707,-s*.612],.067,.052,.005);
    box(enamel,[1.36,.654,s*.606],[.105,.145,.082],.008);
    rod(brass,[1.39,.164,s*.601],[1.433,.164,s*.601],.019,8);
  }
  rod(brass,[1.377,.424,0],[1.42,.424,0],.029,8);

  // Turned-down entry wedge and the overlapping upper shoe with wear ribs.
  plate(plateSteel,[[-1.995,.005],[-1.995,.01],[-1.711,.087],[-1.595,.112],
    [-1.592,.047],[-1.75,.005]],0,1.497,.005);
  box(wear,[-1.968,.015,0],[.062,.014,1.506],.004,[0,0,incline]);
  for(let i=0;i<3;i++){
    const x=-1.926+i*.067;
    box(wear,[x,.016+(x+1.984)*.272,0],[.017,.01,1.386],.003,[0,0,incline]);
  }
  plate(plateSteel,[[1.664,.971],[1.694,1.019],[1.727,1.022],[1.976,1.022],
    [1.996,1.009],[1.996,1.004],[1.795,1.004],[1.775,.959]],0,1.496,.004);
  for (let j=0;j<3;j++) box(wear,[1.79+j*.07,1.027,0],[.016,.012,1.386],.004);
  for(const s of signs) {
    for (const z of [.128,.42,.654]){
      stud(1.74,1.027,s*z);
      stud(-1.742,.087,s*z);
    }
    plate(dark,[[1.536,.806],[1.719,.84],[1.766,.913],[1.767,1.005],[1.57,.972]],.7*s,.061,.007);
  }

  // Everything above the trestles is built in the raked deck frame.
  deckFrame(incline,height);
  const railProfile=[[-end,-.058],[-end,.004],[-end+.123,.055],[end-.096,.055],
    [end+.005,.029],[end+.005,-.159],[end-.047,-.189],[-end+.464,-.189]];
  for(const s of signs) {
    plate(enamel,railProfile,s*.744,.09,.008);
    box(lip,[.011,.051,s*.744],[3.35,.027,.103],.009);
    box(cream,[0,-.007,s*.791],[3.18,.013,.003],.001);
    box(dark,[.216,-.176,s*.744],[3.0,.033,.101],.006);
    for (const x of [-1.335,-.605,.14,.801,1.519]){
      box(lip,[x,-.103,.789*s],[.10,.143,.021],.005);
      rivet(x,-.103,s*.799,s,brass,.023);
    }
    for(const t of signs){
      box(brass,[1.613*t,.044,s*.744],[.145,.047,.108],.006);
      stud(1.604*t,.067,s*.744,dark,.013);
    }
    // Hinged lifting bails lay against the side webs.
    for (const x of [-.976,1.157]){
      const z=.816*s;
      for(const t of signs) {
        box(dark,[x+.114*t,-.066,.796*s],[.063,.094,.042],.008);
        rod(brass,[x+.114*t,-.061,s*.813],[x+.114*t,-.061,s*.85],.023,12,.02);
      }
      const path=new THREE.CatmullRomCurve3([
        V(x-.114,-.061,z),V(x-.113,-.153,z+.022*s),V(x-.089,-.177,z+.022*s),
        V(x+.089,-.177,z+.022*s),V(x+.113,-.153,z+.022*s),V(x+.114,-.061,z)
      ]);
      set(new THREE.TubeGeometry(path,20,.015,8,false),wear);
    }
  }
  for(const x of [-1.285,-.605,.14,.801,1.519]){
    box(enamel,[x,-.128,0],[.112,.104,1.45],.007);
  }
  for(const z of [-.385,.385]){
    box(oak,[.17,-.133,z],[3.145,.105,.095],.006);
  }

  // Nine long planks with broken slivers of grain and a central walking strip.
  for (let i=0;i<9;i++){
    const z=(i-4)*.156;
    box(board[[0,3,1,4,2,3,1,4,0][i]],[0,-.041,z],[2*end,.082,.15],.005);
    if(i<8) box(oak,[0,-.028,z+.078],[3.511,.02,.029],0);
    for(let j=0;j<19;j++){
      const w=.0016+rng()*.0028, l=.132+rng()*.793;
      const x=(rng()-.5)*(3.44-l), v=z+(rng()-.5)*.124;
      const geo=new THREE.ShapeGeometry(new THREE.Shape([
        new THREE.Vector2(-l/2,0),new THREE.Vector2(-l*.13,w),
        new THREE.Vector2(l/2,w*.79),new THREE.Vector2(l*.187,0)
      ]));
      set(geo,grain[j%2],[x,.00056,v],[-pi/2,0,0]);
    }
    for(const x of [-1.583,1.585]) stud(x,0,z,dark,.011);
  }
  // Foot battens stop short of the steel runners for cart wheels.
  for(let i=-5;i<=5;i++){
    const x=i*.284;
    box(i%2?board[1]:board[0],[x,.021,0],[.081,.044,.596],.008);
    for(const s of signs) stud(x,.043,s*.225,dark,.012);
  }
  for(const s of signs){
    const z=.468*s;
    box(dark,[0,.003,z],[3.554,.011,.173],.004);
    box(plateSteel,[0,.009,z],[3.522,.008,.141],.003);
    for(let i=-4;i<=4;i++){
      stud(i*.392,.012,z+.048*s,dark,.009);
      stud(i*.392,.012,z-.048*s,dark,.009);
    }
    for(const t of signs) box(wear,[0,.013,z+t*.026],[3.468,.003,.008],.0012);
  }
  return finish('Quayside cart unloading ramp');
}
