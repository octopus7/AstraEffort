import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.63, .39, 1];

// Rail shovel. Wheel treads at ground level, standard gauge along X.
// The machinery deck and overhanging boiler house travel on two trucks.
export function createProp() {
  const group = new THREE.Group(), batches = new Map();
  function finish(name, color, roughness=.55, metalness=.23) {
    const m = new THREE.MeshStandardMaterial({name, color, roughness, metalness});
    batches.set(m, []);
    return m;
  }
  const dark=finish('Oiled iron',0x292e34,.56,.56),
    cast=finish('Graphite cast steel',0x465059,.55,.48),
    shiny=finish('Polished edge steel',0x89969b,.32,.68),
    copper=finish('Boiler copper',0xb86a3f,.39,.54),
    gold=finish('Machined brass',0xe7ae54,.34,.62),
    orange=finish('Vermilion enamel',0xb54427),
    brick=finish('Weathered oxide',0x80392b),
    pine=finish('Locomotive green paint',0x195453),
    shade=finish('Deep green paint',0x183b40),
    light=finish('Chipped linen enamel',0xebcc92,.64,.12),
    glass=finish('Smoke blue glass',0x294457,.21,.54),
    glass2=finish('Pale window reflections',0x4f7481,.24,.44),
    oak=finish('Shellacked oak',0x925231,.69,.03),
    ash=finish('Seasoned ash',0xc58045,.64,.05),
    cord=finish('Braided lifting cable',0x363537,.77,.22),
    coal=finish('Burnt black',0x161c22,.82,.13);
  const pi=Math.PI, V=(...a)=>new THREE.Vector3(...a), Y=V(0,1,0);
  function put(mat,geo,x,y,z,q){
    if(q) geo.applyQuaternion(q);
    if(geo.index) geo=geo.toNonIndexed();
    geo.translate(x,y,z);
    batches.get(mat).push(geo);
  }
  function cube(w,h,d,r=0){
    return r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
  }
  function box(m,x,y,z,w,h,d,r=0,roll=0){
    put(m,cube(w,h,d,r).rotateZ(roll),x,y,z);
  }
  function join(m,a,b,geo){
    const A=V(...a), B=V(...b), dir=B.clone().sub(A);
    const c=A.lerp(B,.5), q=new THREE.Quaternion().setFromUnitVectors(Y, dir.normalize());
    put(m,geo,c.x,c.y,c.z,q);
  }
  function rod(m,a,b,r,n=10){
    join(m,a,b,new THREE.CylinderGeometry(r,r,V(...a).distanceTo(V(...b)),n));
  }
  function beam(m,a,b,w,d,r=0){
    join(m,a,b,cube(w,V(...a).distanceTo(V(...b)),d,r));
  }
  function shaft(m,x,y,z,r,h,n=16){
    put(m,new THREE.CylinderGeometry(r,r,h,n).rotateX(pi/2),x,y,z);
  }
  function profile(m,x,y,z,rings,turn=0,n=24){
    put(m,new THREE.LatheGeometry(rings.map(v=>new THREE.Vector2(...v)),n).rotateX(turn),x,y,z);
  }
  function plate(m,outline,z,d,edge=.015) {
    const path=new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    const geo=new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:!!edge,bevelSegments:1,bevelThickness:edge,bevelSize:edge});
    put(m,geo,0,0,z-d/2);
  }
  function stud(m,x,y,z,r=.034) {shaft(m,x,y,z,r,.034,6)}
  const sides=[-1,1];

  // Flanged driving wheels, paired axle boxes and equalizer springs.
  for(const truck of [-4.78,-1.32]){
    box(dark,truck,.84,0,2.22,.28,1.13);
    for(const offset of [-.61,.61]){
      const x=truck+offset;
      shaft(cast,x,.45,0,.117,2.12);
      for(const s of sides){
        const z=s*.794;
        profile(shiny,x,.45,z,[[.378,-.107],[.45,-.107],[.45,.089],[.427,.106],[.378,.106],[.378,-.107]],s*pi/2,20);
        profile(brick,x,.45,z,[[.32,-.08],[.39,-.08],[.39,.085],[.32,.085],[.32,-.08]],s*pi/2,20);
        for(let i=0;i<5;i++) box(orange,x,.45,z,.68,.055,.11,0,i*pi/5);
        shaft(orange,x,.45,z,.158,.244,12);
        shaft(cast,x,.45,s*.95,.116,.1,12);
        box(cast,x,.465,s*1.05,.31,.31,.22,.022);
        shaft(dark,x,.45,s*1.17,.101,.075,10);
        shaft(gold,x,.45,s*1.209,.061,.033,8);
        box(brick,x,.793,s*1.059,.11,.405,.135);
      }
    }
    for(const s of sides){
      box(cast,truck,.87,s*1.055,2.18,.19,.139,.022);
      for(let i=0;i<3;i++) for(const t of sides) {
        beam(i===0?shiny:cast,[truck,.435+.055*i,s*1.055],[truck+t*(.49-.08*i),.56+.042*i,s*1.055],.045,.13);
      }
      box(brick,truck,.596,s*1.059,.115,.416,.152);
      for(const f of [-.81,-.41,0,.41,.81]) stud(shiny,truck+f,.87,s*1.129);
    }
  }
  box(dark,-3.05,1.06,0,5.88,.28,2.38,.04);
  box(oak,-3.05,1.34,0,6.06,.18,2.97,.026);
  for(const s of sides){
    box(brick,-3.05,1.157,s*1.394,6.15,.343,.205,.035);
    for(const y of [1.014,1.306])box(orange,-3.05,y,s*1.495,6.09,.046,.048);
    for(let j=0;j<15;j++)stud(copper,-5.91+j*.412,1.153,s*1.511,.032);
    box(shade,-3.05+3.032*s,1.15,0,.124,.399,2.82,.018);
    for(const t of sides)rod(dark,[-3.05+3.02*s,1.078,t*.765],[-3.05+3.28*s,1.078,t*.765],.123,12);
  }
  // Slatted boiler house, sash windows, brass belt moulding and roof vent.
  box(shade,-4.05,2.683,0,3.53,2.52,2.482,.033);
  for(const s of sides){
    for(let i=0;i<18;i++)box(i%5?pine:shade,-5.67+i*.191,2.056,s*1.255,.184,1.118,.056);
    for(const y of [1.529,2.56,3.87]){
      box(pine,-4.05,y,s*1.301,3.566,.131,.126,.015);
      box(y===2.56?gold:light,-4.05,y+.015,s*1.367,3.52,.035,.022);
    }
    for(let i=0;i<5;i++){
      const x=-5.413+.681*i;
      box(light,x,3.201,s*1.268,.68,1.162,.1);
      box(shade,x,3.208,s*1.325,.563,1.017,.037);
      box(i===2?glass2:glass,x,3.208,s*1.347,.479,.935,.025);
      box(glass2,x,3.51,s*1.361,.469,.315,.016);
      box(light,x,3.327,s*1.39,.577,.053,.046);
    }
    for(const x of [-5.776,-2.326,-3.024])box(pine,x,2.688,s*1.323,.115,2.52,.125,.012);
    // Raised door panel and two brass hinges
    box(shade,-2.68,2.054,s*1.309,.61,.991,.09);
    box(pine,-2.68,2.054,s*1.36,.474,.804,.039);
    rod(gold,[-2.516,2.305,s*1.41],[-2.516,2.522,s*1.41],.027,8);
    for(const y of [1.74,2.451]) box(gold,-2.947,y,s*1.394,.17,.064,.05);
    for(const x of [-2.971,-2.417]){
      rod(cast,[x,.223,s*1.579],[x,1.459,s*1.579],.042);
      rod(cast,[x,1.417,s*1.303],[x,1.417,s*1.579],.051);
    }
    for(let i=0;i<4;i++)box(shiny,-2.694,.284+i*.296,s*1.579,.578,.066,.169,.014);
    // End windows
    for(const x of [-5.835,-2.261]){
      box(light,x,3.18,s*.589,.095,1.109,1.023);
      box(glass,x+.057*Math.sign(x+4),3.18,s*.589,.041,.943,.87);
      box(light,x+.089*Math.sign(x+4),3.292,s*.589,.061,.053,.954);
    }
  }
  for(let k=0;k<6;k++)box(cast,-5.87,1.66+.127*k,0,.129,.067,1.554);
  for(const s of sides)box(pine,-5.891,2.01,s*.828,.154,.849,.102);
  box(pine,-4.052,3.959,0,3.923,.213,2.903,.067);
  box(shade,-4.052,4.07,0,3.948,.144,3.024,.052);
  for(const x of [-5.714,-4.967,-4.274,-3.588,-2.873,-2.255]) box(cast,x,4.146,0,.037,.029,2.951);
  box(oak,-3.496,4.273,0,1.604,.388,1.353,.021);
  for(const s of sides) for(let i=0;i<3;i++) box(i?ash:oak,-3.496,4.181+i*.094,s*.684,1.677,.043,.081);
  box(pine,-3.496,4.491,0,1.816,.129,1.571,.054);
  // Bell mouthed smokestack, copper flashing, two whistles and steam dome.
  profile(cast,-5.329,4.111,0,[[.48,0],[.48,.126],[.353,.231],[.266,.416],[.246,1.58],[.37,1.92],[.396,1.98],[.296,1.98],[.197,1.58],[.197,1.2]]);
  for(const [r,h,y,m] of [[.448,.108,4.237,copper],[.287,.074,4.569,gold],[.268,.062,5.64,copper],[.411,.086,6.071,copper]]){
    profile(m,-5.329,y,0,[[r-.04,-h/2],[r,-h/2],[r,h/2],[r-.04,h/2]]);
  }
  rod(coal,[-5.329,5.32,0],[-5.329,5.349,0],.203,20);
  profile(copper,-4.409,4.12,.927,[[.27,0],[.27,.074],[.221,.132],[.218,.43],[.18,.513],[.1,.551],[0,.57]],0,16);
  for(const z of [-.748,-1.004]){
    const h=z<-.9?4.734:4.959;
    rod(cast,[-4.396,4.139,z],[-4.396,h,z],.04);
    rod(gold,[-4.396,4.46,z],[-4.396,h,z],.087,12);
    rod(copper,[-4.396,h,z],[-4.396,h+.054,z],.106,12);
  }
  // Crowd motor, brake and hoist barrel.
  for(const s of sides){
    const z=1.037*s;
    box(shade,-1.268,1.541,z,1.661,.221,.626,.04);
    rod(pine,[-2.091,1.946,z],[-1.336,1.946,z],.275,16);
    for(const x of [-2.046,-1.45])rod(copper,[x,1.946,z],[x+.071,1.946,z],.306,16);
    rod(shiny,[-1.38,1.946,z],[-.724,1.946,z],.069);
    for(const y of [1.715,2.184])box(gold,-1.736,y,z,.474,.053,.489);
    rod(copper,[-1.885,2.107,z],[-1.885,2.42,z],.065);
    rod(copper,[-2.35,2.42,z],[-1.885,2.42,z],.07);
    shaft(brick,-.708,1.913,s*1.044,.336,.159);
    shaft(orange,-.708,1.913,s*1.135,.241,.06);
    shaft(gold,-.708,1.913,s*1.184,.106,.08);
  }
  shaft(cast,-1.489,2.218,0,.532,1.578,20);
  for(const s of sides) shaft(orange,-1.489,2.218,s*.781,.601,.076);
  for(let i=0;i<8;i++)shaft(cord,-1.489,2.218,-.578+.166*i,.561,.122);
  function block(x,y,z,r){
    shaft(dark,x,y,z,r*.919,.278,20);
    for(const s of sides){
      shaft(cast,x,y,z+s*.131,r,.066,20);
      shaft(brick,x,y,z+s*.168,r*.728,.045,16);
      shaft(copper,x,y,z+s*.211,r*.396,.081,12);
      shaft(gold,x,y,z+s*.263,r*.211,.048,8);
    }
  }
  // Raking gantry and prestressed stays to the boom nose.
  for(const s of sides){
    const z=.84*s;
    beam(brick,[-.49,1.51,1.233*s],[-1.702,5.673,z],.221,.177,.024);
    beam(orange,[-2.043,1.536,1.366*s],[-1.702,5.673,z],.183,.171,.022);
    plate(orange,[[-1.885,5.076],[-1.864,5.831],[-1.543,5.795],[-1.323,5.076]],s*.931,.087);
    rod(cord,[-1.74,5.68,z],[-5.678,4.073,s*1.34],.041);
    rod(cast,[-1.732,5.716,z],[-2.368,5.457,s*.921],.072,8);
    rod(dark,[-1.71,5.785,z],[2.839,7.74,.43*s],.048);
    rod(cord,[-1.707,5.538,z],[2.833,7.492,.43*s],.035);
    block(-1.708,5.697,z,.259);
    rod(cord,[-1.47,2.561,.226*s],[-1.935,5.705,.226*s],.037);
    rod(cord,[-1.845,5.831,.226*s],[2.839,7.913,.226*s],.038);
  }
  shaft(cast,-1.708,5.697,0,.147,2.143);
  block(-1.708,5.697,0,.254);
  // Two open-web compression girders either side of the sliding dipper.
  const tip=[2.84,7.62], foot=[-.68,1.68];
  function at(t,offset,z){
    return [foot[0]+(tip[0]-foot[0])*t-.86*offset,foot[1]+(tip[1]-foot[1])*t+.51*offset,z];
  }
  for(const s of sides){
    const z=.521*s;
    for(const side of sides){
      beam(orange,at(0,side*.368,z),at(1,side*.238,z),.187,.234,.029);
      beam(ash,at(.048,side*.368,z+.117*s),at(.947,side*.238,z+.117*s),.037,.019);
    }
    for(let i=0;i<10;i++){
      const q=i%2===0?1:-1;
      beam(brick,at(i/10,q*(.368-.013*i),z),at((i+1)/10,-q*(.355-.013*i),z),.145,.165);
      const A=at(i/10,q*(.368-.013*i),z+.125*s);
      stud(copper,...A,.053);
    }
    for(const t of [0,.471,.994]){
      const offset=t>.9?.305:.414, r=t<.1?.04:.055;
      const polygon=[at(t-r,-offset,z),at(t+r,-offset,z),at(t+r,offset,z),at(t-r,offset,z)].map(([x,y])=>[x,y]);
      plate(orange,polygon,z,.263,.028);
      const [x,y]=at(t,0,z);
      shaft(cast,x,y,z,.305,.399);
      shaft(brick,x,y,s*.753,.246,.095);
      shaft(copper,x,y,s*.811,.176,.077);
      shaft(gold,x,y,s*.876,.093,.064,8);
    }
  }
  for(const t of [0,.118,.241,.699,.81,.968]){
    const [x,y]=at(t,0,0);
    shaft(cast,x,y,0,.095,1.103,10);
    if(t!==0)for(const s of sides)beam(brick,at(t,-.313,s*.524),at(t,.313,s*.524),.103,.156);
  }
  block(2.84,7.62,0,.454);
  // Timber dipper handle with steel binding plates and a forged rack.
  const dip=(t,h,z)=>[-.197+4.905*t+.63*h,5.425-4.025*t+.773*h,z];
  beam(ash,dip(0,0,0),dip(1,0,0),.406,.61,.029);
  for(const s of sides)beam(oak,dip(0,0,s*.282),dip(1,0,s*.282),.124,.078);
  beam(cast,dip(0,-.209,0),dip(1,-.209,0),.067,.532);
  for(let i=0;i<21;i++){
    const t=.027+.0288*i;
    beam(shiny,dip(t,-.21,0),dip(t,-.32,0),.086,.462);
  }
  for(const t of [.015,.135,.364,.535,.716,.887,.966]){
    beam(cast,dip(t-.012,0,0),dip(t+.012,0,0),.501,.714,.017);
    for(const s of sides)stud(copper,...dip(t,0,s*.364),.046);
  }
  // Riveted open dipper with a hinged trap door, wear bars and replaceable teeth.
  const scoop=[[4.209,1.65],[4.401,1.121],[4.749,.777],[5.766,.942],[5.986,2.358],[4.668,2.055]];
  for(const s of sides){
    const z=s*.831;
    plate(cast,scoop,z,.108,.037);
    beam(shiny,[4.668,2.055,z],[5.986,2.358,z],.122,.207,.021);
    beam(dark,[5.645,.953,z],[5.881,2.326,z],.151,.177,.024);
    beam(shiny,[4.389,1.106,z],[4.757,.781,z],.116,.19,.018);
    plate(brick,[[4.288,1.59],[4.697,1.115],[5.09,1.444],[4.782,1.81]],s*.933,.087);
    shaft(dark,4.695,1.476,s*1.019,.188,.151);
    shaft(gold,4.695,1.476,s*1.114,.096,.062,8);
    for(let i=0;i<5;i++){
      stud(copper,4.733+i*.26,1.949+i*.061,s*.942,.034);
      stud(shiny,5.66+i*.041,.995+i*.257,s*.94,.035);
    }
    // Pivoting hoist bail
    beam(brick,[5.19,1.57,s*1.026],[4.484,3.186,s*.734],.17,.154,.024);
    shaft(cast,5.19,1.57,s*.968,.207,.25);
    shaft(copper,5.19,1.57,s*1.108,.134,.069);
    shaft(shiny,5.19,1.57,s*1.151,.073,.061,8);
    shaft(copper,4.484,3.186,s*.742,.142,.198,10);
  }
  for(let i=0;i<scoop.length;i++){
    if(i===4)continue;
    const a=scoop[i], b=scoop[(i+1)%scoop.length];
    beam(i===2?cast:dark,[...a,0],[...b,0],.133,1.667,.022);
  }
  shaft(dark,4.484,3.186,0,.112,1.637);
  block(4.484,3.186,0,.253);
  for(const s of sides)rod(cast,[2.84+.383*s,7.61+.139*s,0],[4.484+.229*s,3.186+.086*s,0],.052,12);
  for(let i=0;i<5;i++){
    const z=(i-2)*.35;
    beam(cast,[5.771,.984,z],[6.021,2.336,z],.125,.113,.012);
    plate(shiny,[[5.849,2.189],[6.097,2.145],[6.279,2.84],[6.2,2.785],[5.916,2.444]],z,.164,.018);
    beam(shiny,[4.777,.736,z],[5.745,.902,z],.082,.135,.012);
  }
  beam(shiny,[5.997,2.311,-.941],[5.997,2.311,.941],.174,.155,.022);
  shaft(cast,4.743,.79,0,.109,1.98);
  // Static batching leaves one draw per finish.
  for(const [mat,geos] of batches){
    if(!geos.length)continue;
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}
