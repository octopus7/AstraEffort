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
  let onTray=false;
  const incline=()=>{onTray=true;};
  function set(g,m,p=[0,0,0],rot,skew=0){
    if (rot instanceof THREE.Quaternion) g.applyQuaternion(rot);
    else if (rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    g.translate(...p);
    if(skew){
      g.applyMatrix4(new THREE.Matrix4().makeShear(0,skew,0,0,0,0));
    }
    if(onTray) g.rotateZ(-.10).translate(0,.548,0);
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
  function plate(m,xy,z,d,b=.003,skew=0) {
    const shape=new THREE.Shape(xy.map(t=>new THREE.Vector2(...t)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:4});
    set(geo,m,[0,0,z-d/2+b],undefined,skew);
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
  return {set,box,rod,beam,revolve,plate,incline,finish};
}

// Single-wheel brick barrow. The tray falls 0.10 radians towards its headboard.
export const view=[-.81,.54,1];
export function createProp(){
  const {set,box,rod,beam,revolve,plate,incline,finish}=foundry();
  const rear=timber('Oil-darkened handle ends',0x845134);
  const ash=timber('Waxed ash shafts',0xbb8047);
  const pine=timber('Honey pine boards',0xd4a05d);
  const worn=timber('Worn sapwood',0xe8bb7b);
  const paint=metal('Coach blue enamel',0x285866,.24);
  const paintHi=metal('Faded blue rim',0x407d83,.33);
  const tire=metal('Iron wheel hoop',0x455261,.62,.44);
  const edge=metal('Polished rim and nailheads',0x98a6a6,.70,.4);
  const bolt=metal('Hammered rivets',0x424b4f);
  const trim=metal('Oxidised bronze',0xbb8649,.68,.43);
  const clays=[0xb64d30,0xc55d36,0xd37548,0xbb583b,0xa7412b,0x9a4330,0xc46743];
  const brick=clays.map((h,i)=>timber('Fired red clay '+(i+1),h));
  const frog=timber('Clay frog interior',0x8e3926);
  const signs=[-1,1];
  let seed=6477;
  const rng=()=> (seed=seed*16807%2147483647)/2147483647;

  // Wide iron-hooped wheel. Alternating mortised spokes and raised hub flanges.
  const ax=.606, r=.239;
  const center=[ax,r,0];
  revolve(tire,center,[[.216,-.05],[.232,-.05],[r,-.044],[r,.044],[.232,.05],[.216,.05],[.216,-.05]],undefined,40);
  revolve(paint,center,[[.179,-.032],[.185,-.041],[.22,-.041],[.22,.041],[.185,.041],[.179,.032],[.179,-.032]],undefined,40);
  for(const s of signs){
    revolve(edge,[ax,r,s*.049],[[.221,-.002],[.23,-.002],[.23,.002],[.221,.002],[.221,-.002]],undefined,40);
    revolve(paintHi,[ax,r,s*.041],[[.197,-.002],[.204,-.002],[.204,.002],[.197,.002],[.197,-.002]],undefined,40);
  }
  for(let j=0;j<10;j++) {
    const a=pi*j/5+.122;
    const c=Math.cos(a), d=Math.sin(a);
    rod(ash,[ax+.044*c,r+.044*d,0],[ax+.182*c,r+.182*d,0],.021,8,.014);
    rod(paint,[ax+.16*c,r+.16*d,0],[ax+.184*c,r+.184*d,0],.016,8,.019);
  }
  rod(paint, [ax,r,-.069],[ax,r,.069],.053,24);
  rod(bolt,[ax,r,-.155],[ax,r,.155],.022,16);
  for(const s of signs){
    rod(trim,[ax,r,s*.045],[ax,r,s*.065],.054,24,.048);
    rod(tire,[ax,r,s*.142],[ax,r,s*.154],.039,20,.03);
    rod(trim,[ax,r,s*.154],[ax,r,s*.174],.024,6,.022);
    rod(edge,[ax,r,s*.174],[ax,r,s*.177],.013,12);
  }
  // Riveted landing legs and foot irons, all grounded in world space.
  for(const s of signs){
    const z=s*.205;
    plate(paint,[[-.42,.011],[-.329,.478],[-.269,.478],[-.348,.052],
      [-.311,.011],[-.32,.006],[-.389,.006]],z,.049,.005);
    beam(tire,[-.36,.08,z],[-.026,.444,z],.033,.029,.005);
    box(tire,[-.369,.012,z],[.135,.024,.068],.007);
    rod(trim,[-.358,.083,z],[-.358,.083,s*.242],.013,8);
    rod(trim,[-.307,.43,z],[-.307,.43,s*.241],.013,8);
  }
  rod(tire,[-.356,.137,-.218],[-.356,.137,.218],.015);
  // The shafts narrow towards the wheel. Their grain follows the sawn profile.
  incline();
  for(const s of signs){
    const skew=-.118*s, z=.18*s;
    plate(ash,[[-.704,-.1],[-.688,-.115],[.23,-.115],[.298,-.128],[.581,-.29],[.67,-.286],
      [.682,-.229],[.657,-.216],[.603,-.209],[.307,-.048],[.238,-.043],[-.679,-.043],[-.704,-.059]],z,.065,.005,skew);
    plate(rear,[[-.66,-.088],[-.657,-.083],[-.475,-.075],[.19,-.085],[.261,-.081],[.306,-.097],[.183,-.09]],z+s*.033,.002,.0006,skew);
    plate(tire,[[.484,-.222],[.5,-.164],[.611,-.221],[.674,-.226],[.672,-.279],
      [.591,-.28]],z+s*.033,.014,.003,skew);
    const at=x=>z+skew*x;
    rod(trim,[.519,-.202,at(.519)],[.519,-.202,at(.519)+.05*s],.014,8);
    const point=x=>[x,-.078,at(x)];
    rod(rear,point(-.88),point(-.689),.025,14,.029);
    rod(tire,point(-.722),point(-.683),.035,16);
    rod(trim,point(-.719),point(-.708),.036,16);
    rod(rear,point(-.894),point(-.871),.027,16,.032);
    rod(rear,point(-.903),point(-.894),.017,16,.027);
    for (let k=0;k<3;k++) rod(ash,point(-.863+k*.012),point(-.859+k*.012),.026,14);
  }

  // Cross-laid planks, rail clips and two stays for the upright brick stop.
  for(let i=0;i<7;i++){
    const x=-.39+.111*i;
    box(i%3?pine:ash,[x,-.022,0],[.109,.044,.557],.005);
    for(const s of signs) rod(bolt,[x,-.004,s*.246],[x,.001,s*.246],.007,10);
  }
  for(const s of signs){
    box(paint,[-.052,-.021,s*.277],[.81,.069,.023],.006);
    box(paintHi,[-.052,.007,s*.277],[.797,.011,.025],.003);
    for(const x of [-.407,-.18,.073,.296]){
      box(tire,[x,-.022,s*.289],[.051,.063,.008],.003);
      rod(trim,[x,-.022,s*.291],[x,-.022,s*.301],.012,8,.01);
    }
    const z=s*.171;
    box(paint,[.358,.12,z],[.047,.419,.053],.007);
    beam(paint,[.354,.24,z],[.519,-.194,s*.125],.03,.034,.004);
    rod(trim,[.36,.239,z],[.36,.239,z+s*.039],.012,8);
  }
  box(paint,[.316,-.077,0],[.077,.076,.538],.005);
  for(let i=0;i<3;i++){
    const y=.05+.105*i;
    box(i===1?pine:ash,[.321,y,0],[.038,.101,.561],.006);
    for(const s of signs) rod(tire,[.308,y,.171*s],[.296,y,.171*s],.01,10);
  }
  box(paint,[.32,.316,0],[.054,.032,.587],.008);
  box(paintHi,[.32,.328,0],[.049,.013,.58],.005);

  // Each fired brick has individually cut corners, softened arrises and a recessed frog.
  function makeBrick(x,y,z,angle,exposed){
    const base=brick[Math.floor(rng()*brick.length)];
    const cut=Array.from({length:4},()=>.004+rng()*.007);
    function ring(u,v,h,c=cut){
      return [[-u+c[0],h,-v],[u-c[1],h,-v],[u,h,-v+c[1]],[u,h,v-c[2]],
        [u-c[2],h,v],[-u+c[3],h,v],[-u,h,v-c[3]],[-u,h,-v+c[0]]];
    }
    const profile=[ring(.108,.049,0),ring(.113,.054,.005),ring(.113,.054,.065),ring(.108,.049,.071)];
    if(exposed) profile.push(ring(.079,.032,.071,[.01,.01,.01,.01]),ring(.069,.023,.060,[.007,.007,.007,.007]));
    const surface=[],floor=[];
    for (let n=0;n<profile.length-1;n++){
      const a=profile[n],b=profile[n+1];
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        surface.push(...a[i],...b[i],...b[j],...a[i],...b[j],...a[j]);
      }
    }
    const lower=profile[0],upper=profile[profile.length-1];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      surface.push(0,0,0,...lower[i],...lower[j]);
      floor.push(0,upper[0][1],0,...upper[j],...upper[i]);
    }
    for(const [faces,m] of [[surface,base],[floor,exposed?frog:base]]){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(faces,3));
      geo.computeVertexNormals();
      set(geo,m,[x,y,z],[0,angle,0]);
    }
  }
  for(let rank=0;rank<3;rank++){
    const turned=rank===1;
    const columns=turned?6:rank===0?3:2, rows=turned?2:4;
    for(let i=0;i<columns;i++){
      for(let j=0;j<rows;j++){
        const x=turned?.241-i*.115:.181-i*.232;
        const z=(j-(rows-1)/2)*(turned?.233:.115);
        makeBrick(x+.002*(rng()-.5),rank*.071,z+.002*(rng()-.5),
          (turned?pi/2:0)+.036*(rng()-.5),rank===2||turned&&i>3);
      }
    }
  }
  return finish('Loaded brickmakers wheelbarrow');
}
