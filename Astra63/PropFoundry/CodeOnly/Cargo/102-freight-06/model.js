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
  return {set,box,rod,beam,revolve,plate,finish};
}

// Four-wheel warehouse truck, 1.70 x 0.88 m, clear deck 0.4 m high.
export const view=[.77,.53,1];
export function createProp(){
  const {set,box,rod,beam,revolve,plate,finish}=foundry();
  const enamel=metal('Petrol green coach enamel',0x226160,.31,.37);
  const dark=metal('Recessed green iron',0x193e41);
  const rail=metal('Edge worn teal',0x428680,.39);
  const red=metal('Vermilion wheel castings',0xab4730,.33);
  const tire=metal('Vulcanised tread',0x34383c,.10,.78);
  const steel=metal('Blued steel forks',0x53636d,.66);
  const steelHi=metal('Worn axle steel',0x96a0a1,.66,.37);
  const bronze=metal('Brass corner shoes',0xc7944d,.65,.37);
  const light=metal('Buff lining paint',0xf2cf91,.20);
  const grip=timber('Oiled walnut push bar',0x95532d);
  const wood=[0xaa693a,0xcd8949,0xb87640,0xc28c56].map((c,i)=>timber('Quarter sawn ash '+(i+1),c));
  const grain=[timber('Honey sapwood',0xe6b378),timber('Ash grain',0x9c5e30)];
  const signs=[-1,1];
  let k=283;
  const rng=()=> (k=(k*16807)%2147483647)/2147483647;
  function fastener(x,y,z,s,mat=steelHi){
    rod(dark,[x,y,z],[x,y,z+s*.005],.015,10);
    rod(mat,[x,y,z+s*.004],[x,y,z+s*.011],.011,6,.009);
  }

  // Inset planks with countersunk nails and short feathered grain streaks.
  for (let i=0;i<7;i++) {
    const z=(i-3)*.116;
    box(wood[[1,0,2,3,1,2,0][i]],[0,.371,z],[1.63,.058,.111],.005);
    if(i<6) box(grain[1],[0,.384,z+.058],[1.625,.012,.016],0);
    for(const x of [-.70,.70]) {
      rod(steel,[x,.399,z],[x,.401,z],.008,10);
    }
    for(let j=0;j<17;j++){
      const len=.05+.55*rng(), w=.0007+.002*rng();
      const x=(rng()-.5)*(1.57-len), v=z+(rng()-.5)*.095;
      const geo=new THREE.ShapeGeometry(new THREE.Shape([
        new THREE.Vector2(x-len/2,0),new THREE.Vector2(x+.05*len,w),
        new THREE.Vector2(x+len/2,w*.7),new THREE.Vector2(x+len*.09,-w*.35)
      ]));
      set(geo,grain[(j+i)%2],[0,.40055,v],[-pi/2,0,0]);
    }
  }
  for (const s of signs) {
    box(dark,[0,.319,s*.207],[1.61,.048,.051],.004);
    box(enamel,[0,.353,s*.419],[1.688,.094,.036],.008);
    box(rail,[0,.392,s*.418],[1.658,.01,.038],.003);
    box(light,[0,.33,s*.437],[1.49,.006,.002],.0007);
    for (const x of [-.635,-.34,0,.34,.635]) fastener(x,.366,s*.436,s);
    box(enamel,[s*.831,.353,0],[.04,.094,.858],.008);
    box(light,[s*.851,.33,0],[.002,.006,.691],.0008);
    box(dark,[s*.604,.319,0],[.155,.045,.80],.005);
    for (const j of signs) {
      // Folded corner guards with a wrap around each end.
      box(bronze,[s*.797,.354,j*.438],[.12,.083,.011],.004);
      box(bronze,[s*.851,.354,j*.386],[.012,.083,.105],.004);
      box(bronze,[s*.816,.399,j*.404],[.078,.009,.073],.003);
      for (const x of [.764,.826]) fastener(s*x,.357,j*.443,j,bronze);
      rod(dark,[s*.856,.357,j*.366],[s*.865,.357,j*.366],.012,8);
    }
  }

  function wheel(x,z,swivel){
    const p=[x,.142,z];
    revolve(tire,p,[[.111,-.035],[.134,-.035],[.142,-.028],[.142,.028],[.134,.035],[.111,.035],[.111,-.035]]);
    revolve(red,p,[[.091,-.022],[.096,-.029],[.113,-.029],[.117,-.021],[.117,.021],[.113,.029],[.096,.029],[.091,.022],[.091,-.022]]);
    for(let i=0;i<7;i++){
      const a=i*2*pi/7;
      rod(red,[x+.028*Math.cos(a),.142+.028*Math.sin(a),z],[x+.097*Math.cos(a),.142+.097*Math.sin(a),z],.014,7,.009);
    }
    rod(red,[x,.142,z-.037],[x,.142,z+.037],.037,16);
    const stem=x+(swivel?-.046:0);
    if(swivel) {
      rod(steelHi,[stem,.285,z],[stem,.302,z],.057,16);
      rod(steel,[stem,.281,z],[stem,.29,z],.062,16);
    } else box(steel,[x,.295,z],[.115,.016,.119],.004);
    for (const u of signs) {
      const a=stem-.04, b=stem+.039;
      plate(steel,[[a,.29],[b,.29],[x+.023,.146],[x+.012,.124],[x-.012,.124],[x-.024,.145]],z+u*.046,.015);
      rod(steelHi,[x,.142,z+u*.052],[x,.142,z+u*.06],.026,14);
      rod(bronze,[x,.142,z+u*.06],[x,.142,z+u*.072],.018,6,.016);
      rod(dark,[x,.142,z+u*.072],[x,.142,z+u*.074],.008,10);
    }
  }
  for(const s of signs){
    wheel(.604,s*.312,false);
    wheel(-.558,s*.312,true);
  }

  // Bent socket posts, cross boards and removable end stays.
  const postX=y=>-.738-(y-.4)*.156;
  for (const s of signs){
    const z=s*.326;
    const path=new THREE.CurvePath();
    const a=V(-.738,.4,z), b=V(postX(1.012),1.012,z), c=V(postX(1.10),1.10,s*.238);
    path.add(new THREE.LineCurve3(a,b));
    path.add(new THREE.QuadraticBezierCurve3(b,V(c.x,c.y,z),c));
    path.add(new THREE.LineCurve3(c,V(c.x,c.y,s*.202)));
    set(new THREE.TubeGeometry(path,24,.021,12,false),enamel);
    box(steel,[-.733,.408,z],[.118,.016,.10],.005);
    rod(enamel,[-.738,.416,z],[postX(.515),.515,z],.037,14,.031);
    rod(bronze,[postX(.49),.49,z],[postX(.511),.511,z],.034,16);
    beam(enamel,[-.51,.412,z],[postX(.674),.674,z],.032,.024,.005);
    box(steel,[-.51,.408,z],[.087,.018,.078],.004);
    for(const x of [-.486,-.538,-.695]) rod(bronze,[x,.416,z],[x,.426,z],.011,6);
    fastener(postX(.67),.67,s*.345,s,bronze);
    fastener(-.52,.428,s*.338,s,steelHi);
  }
  for (const y of [.611,.848]) {
    const x=postX(y)+.025;
    const h=y>.7?.14:.102;
    box(enamel,[x,y,0],[.039,h,.73],.008,[0,0,.155]);
    for (const s of signs){
      box(rail,[x-.071*s*.155,y+s*(h/2-.007),0],[.04,.011,.695],.003,[0,0,.155]);
      box(bronze,[x,y,s*.32],[.044,h-.002,.049],.006,[0,0,.155]);
      for (const t of signs) {
        rod(steelHi,[x+.017*t,y,s*.32],[x+.031*t,y,s*.32],.011,8,.009);
      }
    }
    for(const s of signs) box(light,[x+s*.019,y,0],[.003,.005,.585],.001,[0,0,.155]);
  }
  const x=postX(1.10);
  revolve(grip,[x,1.10,0],[[.001,-.211],[.025,-.211],[.027,-.19],[.024,-.17],[.029,-.118],[.029,.118],[.024,.17],[.027,.19],[.025,.211],[.001,.211]],undefined,16);
  for (const s of signs) rod(bronze,[x,1.10,s*.19],[x,1.10,s*.223],.029,16,.025);
  return finish('Ash deck warehouse platform truck');
}
