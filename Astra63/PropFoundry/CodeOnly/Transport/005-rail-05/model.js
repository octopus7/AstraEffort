import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Lower-quadrant home signal. The stop lens sits on the oil lamp's optical axis.
export const view = [.48,.30,1];

export function createProp() {
  const signal = new THREE.Group();
  signal.name = 'Hand-worked lower quadrant semaphore';
  const PI = Math.PI, V = (...p) => new THREE.Vector3(...p);
  function paint(name,color,metalness=.25,roughness=.52,emissive=0) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,emissive});
  }
  const iron=paint('Black green cast iron',0x1e3e41,.65,.45),
    teal=paint('Brunswick green enamel',0x326265,.43,.39),
    rim=paint('Rubbed steel edges',0x718789,.71,.36),
    coal=paint('Lamp black',0x202c33,.54,.45),
    gold=paint('Weathered brass',0xbc8547,.76,.36),
    brass=paint('Polished bearing brass',0xe4b466,.76,.28),
    cream=paint('Ivory painted timber',0xe6d7b1,.05,.62),
    white=paint('Porcelain signal band',0xfff3d6,.13,.38),
    red=paint('Vermilion signal enamel',0xc33123,.24,.42),
    oxide=paint('Oxblood primer',0x8a3024,.31,.51),
    glass=paint('Bullseye ruby glass',0xed3020,.23,.16,0x640702),
    green=paint('Blue green lens glass',0x09a894,.23,.17,0x004532),
    timber=paint('Oiled oak deck',0x986037,.02,.79),
    wear=paint('Exposed wood undercoat',0xb5986b,.12,.68);
  function put(g,m,x,y,z) {
    const a=new THREE.Mesh(g,m);
    a.position.set(x,y,z); signal.add(a); return a;
  }
  function box(m,x,y,z,w,h,d,b=.008) {
    return put(b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,a,b,r,n=12,t=r) {
    const v=V(...b).sub(V(...a));
    const o=put(new THREE.CylinderGeometry(t,r,v.length(),n),m,...V(...a).addScaledVector(v,.5).toArray());
    o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize()); return o;
  }
  const post=(m,x,y,z,r,h,t=r,n=16)=>rod(m,[x,y,z],[x,y+h,z],r,n,t);
  const pin=(m,x,y,z,r,h,n=16)=>rod(m,[x,y,z],[x,y,z+h],r,n);
  const ball=(m,x,y,z,r)=>put(new THREE.SphereGeometry(r,16,10),m,x,y,z);
  function plate(m,z,d,vertices,b=.004,holes=[]) {
    const s = new THREE.Shape(vertices.map(([x,y])=>new THREE.Vector2(x,y)));
    for (const [x,y,r] of holes) {
      const h=new THREE.Path(); h.absarc(x,y,r,0,PI*2,false);s.holes.push(h);
    }
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:14});
    return put(g,m,0,0,z);
  }
  function bar(m,a,b,w,d,bev=.005) {
    const v=V(...b).sub(V(...a)), c=V(...a).addScaledVector(v,.5);
    const o=box(m,c.x,c.y,c.z,w,v.length(),d,bev);
    o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());
    return o;
  }

  // Hollow cast shoe with bedplate, stiffening webs and exposed foundation nuts.
  box(iron,0,.048,0,.62,.096,.60,.021);
  box(teal,0,.107,0,.50,.048,.48,.012);
  box(iron,0,.49,0,.334,.76,.332,.018);
  for (const x of [-1,1]) for (const z of [-1,1]) {
    post(rim,x*.242,.094,z*.225,.042,.013);
    post(gold,x*.242,.107,z*.225,.032,.033,.032,6);
    post(coal,x*.242,.14,z*.225,.017,.013);
    bar(teal,[x*.216,.117,z*.188],[x*.134,.41,z*.126],.046,.055);
  }
  for (const y of [.183,.728,.845]) box(teal,0,y,0,.372,.057,.372,.013);
  box(rim,0,.883,0,.344,.026,.337,.007);
  for (const z of [-1,1]) {
    box(teal,0,.448,z*.168,.209,.43,.018,.009);
    box(iron,0,.45,z*.178,.164,.37,.009,.004);
    for (const y of [.299,.603]) pin(gold,0,y,z*.194-.012,.016,.024,6);
  }
  box(cream,0,2.505,0,.263,3.29,.253,.014);
  for (const [y,w] of [[1.04,.234],[1.85,.307],[2.78,.14],[3.46,.22]]) {
    plate(wear,.127,.0006,[[-.114,y],[-.108,y+w],[-.098,y+.015],[-.104,y+.032]],0);
  }
  for (const y of [1.24,2.43,2.958,3.814,4.10]) {
    box(iron,0,y,0,.304,.081,.291,.009);
    for (const x of [-.105,.105]) pin(gold,x,y,.143,.017,.018,6);
  }
  // Cast cap and turned acorn finial.
  box(teal,0,4.175,0,.34,.096,.345,.014);
  box(iron,0,4.23,0,.376,.046,.37,.01);
  post(teal,0,4.247,0,.195,.071,.097,8);
  post(gold,0,4.315,0,.098,.028);
  post(iron,0,4.343,0,.077,.079,.048);
  ball(red,0,4.487,0,.097);
  post(gold,0,4.55,0,.061,.043,.046);
  post(teal,0,4.59,0,.046,.124,.006);

  // Raking ladder with hooked stiles and offset maintenance landing.
  for (const x of [-.072,.338]) {
    bar(iron,[x,.02,-.862],[x,3.03,-.677],.046,.047);
    box(teal,x,.027,-.862,.119,.054,.127);
    rod(teal,[x,2.96,-.681],[x,3.59,-.643],.023);
    rod(teal,[x,3.59,-.643],[x,3.68,-.55],.023);
    rod(teal,[x,3.68,-.55],[x,3.68,-.431],.023);
    rod(iron,[x,3.68,-.431],[x,3.016,-.431],.019);
    for (const y of [1.24,2.43]) {
      bar(teal,[x,y,-.856+.061*y],[x*.39,y,-.117],.036,.044);
    }
  }
  for (let i=0;i<11;i++) {
    const y=.225+i*.26,z=-.864+y*.061;
    rod(rim,[-.102,y,z],[.367,y,z],.016,10);
  }
  for (const z of [-.591,-.216]) {
    box(iron,.253,2.954,z,1.064,.094,.073);
    bar(teal,[.105,2.428,-.108],[.735,2.94,z],.061,.055);
  }
  for (let i=0;i<6;i++) box(timber,-.183+i*.171,3.026,-.391,.164,.057,.514);
  box(iron,.492,2.96,.015,.536,.102,.459);
  box(teal,.504,3.02,.032,.496,.034,.451);
  bar(teal,[.106,2.437,.096],[.694,2.948,.161],.07,.055);
  for (const [x,z] of [[.738,-.595],[.738,.193],[.398,-.595]]) {
    rod(iron,[x,3.017,z],[x,3.662,z],.02);
    ball(gold,x,3.664,z,.029);
  }
  for (const y of [3.35,3.661]) {
    rod(teal,[.738,y,.193],[.738,y,-.595],.018);
    rod(teal,[.738,y,-.595],[.398,y,-.595],.018);
  }
  // Lamp housing and chimney behind the red pane.
  box(teal,.426,3.617,-.046,.133,1.155,.111);
  box(coal,.506,3.85,-.047,.384,.417,.313,.024);
  box(teal,.506,3.853,-.206,.34,.354,.025,.011);
  box(iron,.506,4.068,-.047,.432,.049,.36);
  box(iron,.506,3.64,-.047,.411,.039,.341);
  pin(gold,.505,3.85,.092,.158,.064,24);
  post(teal,.506,4.083,-.047,.21,.086,.098);
  post(coal,.506,4.166,-.047,.087,.108);
  post(gold,.506,4.214,-.047,.113,.022);
  post(iron,.506,4.265,-.047,.134,.063,.039);
  for (const y of [3.725,3.979]) pin(gold,.364,y,-.244,.016,.03,6);

  // Two-faced timber blade, folded edge irons and tapering socket.
  const cy=3.85;
  box(oxide,-1.069,cy,.218,2.166,.408,.071,.018);
  box(red,-1.081,cy,.256,2.136,.386,.022,.009);
  box(white,-1.081,cy,.179,2.136,.383,.017,.007);
  box(white,-1.638,cy,.269,.325,.393,.012,.005);
  box(coal,-1.638,cy,.169,.325,.393,.011,.005);
  for (const y of [cy-.193,cy+.193]) {
    box(oxide,-1.089,y,.224,2.102,.018,.058,.004);
    box(cream,-1.638,y,.231,.325,.024,.077,.004);
  }
  for (const x of [-2.089,-1.752,-1.524,-.726]) for (const y of [cy-.143,cy+.143]) {
    pin(x===-2.089?gold:rim,x,y,.265,.011,.014,8);
    pin(rim,x,y,.149,.011,.024,8);
  }
  for (const [x,y,w] of [[-2.109,3.706,.15],[-1.119,4.018,.267],[-.902,3.688,.091],[-2.12,4.006,.084]]) {
    plate(oxide,.2675,.0007,[[x,y],[x+.013,y+.017],[x+w,y+.014],[x+w*.32,y+.008]],0);
  }
  // Spectacle has real circular apertures for both lamp aspects.
  const lenses=[[.505,cy,.133],[.357,cy-.357,.133]];
  const contour=[[-.624,4.01],[-.161,4.015],[.018,4.071],[.506,4.063],
    [.593,4.042],[.672,3.98],[.708,3.886],[.705,3.789],[.532,3.392],
    [.461,3.315],[.374,3.289],[.268,3.299],[.174,3.374],[-.039,3.652],[-.631,3.697]];
  plate(iron,.277,.056,contour,.009,lenses);
  plate(teal,.337,.012,[[-.614,3.728],[-.611,3.981],[-.115,3.99],[-.131,3.712]],.005);
  for(const x of [-.563,-.256])for(const y of [3.772,3.941]) pin(brass,x,y,.345,.021,.023,6);
  lenses.forEach(([x,y,r],i)=>{
    const m=i ? green:glass;
    const lens=ball(m,x,y,.307,.145); lens.scale.z=.56;
    for (const z of [.341,.269]) {
      put(new THREE.TorusGeometry(.151,.019,8,28),teal,x,y,z);
      put(new THREE.TorusGeometry(.131,.007,6,28),gold,x,y,z+.004);
    }
    put(new THREE.TorusGeometry(.091,.006,6,24),m,x,y,.37);
    for (const a of [0,PI*.5,PI,PI*1.5]) pin(brass,x+.176*Math.cos(a),y+.176*Math.sin(a),.334,.011,.011,6);
  });
  pin(iron,0,cy,-.189,.116,.568,24);
  pin(gold,0,cy,.376,.098,.039,24);
  pin(brass,0,cy,.407,.069,.039,6);
  pin(coal,0,cy,.444,.027,.018);
  pin(gold,0,cy,-.211,.07,.04,6);

  // Rod, fork, adjustable coupling and counterweighted hand crank.
  const X=.174, Z=.371;
  rod(rim,[X,.625,Z],[X,3.466,Z],.018);
  bar(teal,[X,3.395,Z],[.196,3.548,Z],.059,.044);
  pin(brass,.196,3.533,.299,.033,.116);
  for (const y of [1.24,2.43]) {
    bar(iron,[.099,y,.116],[X,y,Z],.045,.047);
    post(gold,X,y-.041,Z,.036,.08);
  }
  for(const y of [1.704,1.924])post(brass,X,y,Z,.035,.064,.035,6);
  for(const x of [X-.025,X+.025])bar(teal,[x,1.754,Z],[x,1.944,Z],.018,.028);
  box(iron,0,.641,.235,.198,.198,.187,.016);
  plate(teal,.323,.069,[[-.548,.736],[-.029,.585],[.711,.479],[.717,.542],[.013,.703],[-.512,.803]],.006);
  pin(iron,0,.645,.308,.083,.119);
  pin(brass,0,.645,.414,.052,.043,6);
  pin(gold,X,.615,.314,.034,.099);
  bar(iron,[-.504,.746,.357],[-.59,.778,.357],.215,.214,.016);
  box(teal,-.569,.765,.357,.199,.251,.247,.023);
  pin(brass,-.569,.765,.475,.037,.029,6);
  rod(gold,[.673,.518,.354],[.723,.777,.354],.028);
  rod(oxide,[.705,.672,.354],[.736,.842,.354],.048);
  ball(red,.736,.842,.354,.048);
  return signal;
}
