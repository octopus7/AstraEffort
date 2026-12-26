import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.875,.485,1];
export function createProp() {
  const pi = Math.PI, tau = pi * 2, sides = [-1,1], batches = new Map();
  const V = a => new THREE.Vector3(...a);
  const mat = (name, color, roughness=.52, metalness=.05) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  // Bake local transforms and batch the small fittings by finish.
  function add(geo,m,p=[0,0,0],rot=null) {
    if(rot) geo.applyQuaternion(Array.isArray(rot) ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) : rot);
    geo.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    const prop = new THREE.Group();
    for(const [m,geos] of batches) {
      const part = new THREE.Mesh(mergeGeometries(geos),m);
      part.name = m.name;
      prop.add(part);
    }
    return prop;
  }
  function box(m,p,d,r=0,rot=null) {
    add(r ? new RoundedBoxGeometry(...d,1,r) : new THREE.BoxGeometry(...d),m,p,rot);
  }
  function between(a,b) {
    const d = V(b).sub(V(a));
    return [d.length(), V(a).lerp(V(b),.5).toArray(), new THREE.Quaternion().setFromUnitVectors(V([0,1,0]),d.normalize())];
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const [h,p,q] = between(a,b);
    add(new THREE.CylinderGeometry(r2,r,h,n),m,p,q);
  }
  function bar(m,a,b,w,d=w,r=0) {
    const [h,p,q] = between(a,b);
    box(m,p,[w,h,d],r,q);
  }
  function bead(m,p,r,n=10) {
    add(new THREE.SphereGeometry(1,n,6).scale(...r),m,p);
  }
  function tube(m,points,r,n=16,k=7,closed=false) {
    const path = new THREE.CatmullRomCurve3(points.map(V),closed);
    add(new THREE.TubeGeometry(path,n,r,k,closed),m);
  }
  function ring(m,p,R,r,n=40,k=7,axis='x') {
    add(new THREE.TorusGeometry(R,r,k,n),m,p,axis==='x'?[0,pi/2,0]:axis==='y'?[pi/2,0,0]:null);
  }
  function turn(m,p,profile,n=20,axis='y') {
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n);
    add(g,m,p,axis==='x'?[0,0,-pi/2]:axis==='z'?[pi/2,0,0]:null);
  }

  const blue=mat('Royal blue coach enamel',0x28537c,.39,.19);
  const ink=mat('Prussian blue trim',0x193754,.37,.14);
  const milk=mat('Buttercream enamel',0xf6dfa9,.43,.11);
  const gold=mat('Satin brass ferrules',0xcc913e,.33,.65);
  const iron=mat('Forged iron',0x485565,.47,.58);
  const tire=mat('Pressed iron tire',0x303845,.6,.38);
  const tin=mat('Tinned milk churn',0xbac7ca,.34,.65);
  const lid=mat('Bright tin plate',0xd8dbd8,.29,.71);
  const zinc=mat('Zinc reinforcing bands',0x768a94,.37,.72);
  const copper=mat('Hand spun copper',0xbf6a3e,.32,.62);
  const glass=mat('Milk filled silvered bottles',0xf4f7ed,.24,.1);
  const lip=mat('Sea green glass lip',0xa0c7bf,.23,.25);
  const red=mat('Waxed red paper seal',0xb74435,.48,.08);
  const oak=mat('Clear finished maple',0xce8d52,.55,0);
  const oak2=mat('Amber maple',0xb2723c,.53,0);
  const walnut=mat('Turned walnut grips',0x713e29,.46,0);

  // Dished, twelve spoke carriage wheels with built-up felloes and a metal tire.
  const H=.433,Z=-.076;
  rod(iron,[-.609,H,Z],[.609,H,Z],.033,14);
  for(const s of sides) {
    const x=s*.535,p=[x,H,Z];
    turn(tire,p,[[.416,-.032],[.427,-.032],[H,-.027],[H,.027],[.427,.032],[.416,.032],[.416,-.032]],48,'x');
    turn(blue,p,[[.372,-.027],[.378,-.032],[.419,-.032],[.419,.032],[.378,.032],[.372,.027],[.372,-.027]],48,'x');
    ring(milk,[x+s*.032,H,Z],.399,.0045,48,5);
    for(let i=0;i<12;i++) {
      const a=i*tau/12;
      const P=(R,u=0)=>[x+s*u,H+R*Math.cos(a),Z+R*Math.sin(a)];
      rod(blue,P(.066,.012),P(.386),.023,8,.015);
      rod(gold,P(.082,.012),P(.11,.01),.024,8,.023);
      rod(ink,P(.351),P(.377),.018,8,.021);
      rod(gold,P(.387,.031),P(.387,.037),.006,6);
    }
    turn(blue,p,[[.03,-.085],[.064,-.081],[.078,-.047],[.086,0],[.079,.047],[.065,.08],[.03,.085]],20,'x');
    rod(gold,[x+s*.053,H,Z],[x+s*.078,H,Z],.079,20,.074);
    rod(ink,[x+s*.078,H,Z],[x+s*.101,H,Z],.064,18,.054);
    rod(gold,[x+s*.10,H,Z],[x+s*.12,H,Z],.037,8,.031);
    bead(lid,[x+s*.12,H,Z],[.009,.021,.021]);
    // Two graduated leaves and the axle clamp.
    for(let j=0;j<2;j++) {
      const R=.397-j*.071;
      tube(iron,[[s*.354,.544-j*.021,Z-R],[s*.354,.465-j*.021,Z-.19],
        [s*.354,.451-j*.021,Z],[s*.354,.465-j*.021,Z+.19],[s*.354,.544-j*.021,Z+R]],.015,12,6);
    }
    box(ink,[.354*s,.452,Z],[.09,.126,.105],.009);
    for(const t of sides) rod(gold,[.358*s,.39,Z+t*.049],[.358*s,.517,Z+t*.049],.008,7);
    box(blue,[s*.336,.526,-.121],[.088,.074,1.196],.007);
    // Folding support in the delivery position.
    bar(ink,[s*.323,.529,.326],[s*.374,.045,.426],.046,.043,.005);
    bar(iron,[s*.323,.519,.165],[s*.36,.18,.396],.026,.023);
    box(iron,[s*.374,.024,.426],[.076,.048,.093],.009);
  }
  rod(blue,[-.37,.152,.406],[.37,.152,.406],.015,9);

  // Paintwork, front drop gate and oak floor boards.
  for(let i=0;i<8;i++) box(i%3===1?oak2:oak,[-.39375+i*.1125,.58,-.097],[.11,.048,1.149],.004);
  box(blue,[0,.579,-.097],[.933,.044,1.18],.009);
  for(const s of sides) {
    box(blue,[s*.445,.785,-.097],[.043,.044,1.18],.005);
    box(blue,[0,.785,-.097+s*.568],[.85,.044,.044],.005);
  }
  for(const s of sides) {
    box(milk,[s*.443,.687,-.097],[.032,.169,1.129],.005);
    box(ink,[s*.461,.625,-.097],[.006,.009,1.106]);
    box(oak2,[s*.442,.816,-.097],[.055,.029,1.184],.005);
    const z=-.097+s*.57;
    box(milk,[0,.687,z],[.889,.172,.032],.004);
    box(ink,[0,.624,z+s*.017],[.849,.009,.005]);
    box(oak,[0,.816,z],[.83,.029,.049],.005);
    for(const t of sides) {
      box(blue,[s*.435,.682,-.097+t*.55],[.063,.246,.081],.006);
      box(gold,[s*.439,.801,-.097+t*.554],[.076,.061,.084],.006);
      for(const y of [.607,.732]) rod(lid,[.46*s,y,-.097+t*.55],[.474*s,y,-.097+t*.55],.01,8);
    }
    box(blue,[.317*s,.687,.5],[.041,.217,.03],.005);
    for(const y of [.633,.753]) rod(gold,[.317*s,y,.512],[.317*s,y,.525],.011,7);
    rod(ink,[.317*s-.04,.589,.52],[.317*s+.04,.589,.52],.021,10);
  }
  // A small hand-painted trefoil on the tailboard.
  for(const i of [-1,0,1]){
    const angle=i*.93;
    add(new THREE.SphereGeometry(1,10,5).scale(.021,.053,.005),blue,[.06*Math.sin(angle),.669+.036*Math.cos(angle),.49],[0,0,-angle]);
  }
  for(const s of sides) {
    rod(blue,[.093*s,.674,.491],[.266*s,.674,.491],.006,6,.001);
    tube(blue,[[s*.361,.523,-.571],[s*.361,.563,-.704],[s*.361,.772,-.948],
      [s*.361,.933,-1.097],[s*.308,.967,-1.144],[s*.23,.967,-1.144]],.026,16,9);
    rod(ink,[s*.361,.817,-.661],[s*.361,.814,-.992],.014,8);
    rod(gold,[s*.361,.785,-.96],[s*.361,.819,-.991],.032,10);
    rod(gold,[s*.208,.967,-1.144],[s*.264,.967,-1.144],.038,12);
  }
  rod(walnut,[-.216,.967,-1.144],[.216,.967,-1.144],.032,16);

  // Lidded churns. Their bail lugs, shoulder, beaded seams and rolled
  // bottom hoops are individually formed to keep the profile legible.
  function churn(x,z,k,metal,cap) {
    const p=[x,.605,z];
    const spin=(m,a,n=24)=>turn(m,p,a.map(([r,h])=>[r*k,h*k]),n);
    const P=(a,h,b)=>[x+a*k,.605+h*k,z+b*k];
    spin(metal,[[0,0],[.175,0],[.188,.016],[.19,.057],[.182,.448],[.178,.471],[.17,.487],
      [.126,.539],[.123,.552],[.123,.621],[0,.621]]);
    for(const [r,h] of [[.189,.018],[.181,.425],[.125,.561]]) {
      spin(zinc,[[r-.006,h],[r+.003,h],[r+.006,h+.004],[r+.006,h+.023],[r+.003,h+.027],[r-.004,h+.027]]);
    }
    spin(lid,[[.186,.075],[.193,.08],[.193,.088],[.186,.093]]);
    spin(zinc,[[.183,.249],[.189,.253],[.189,.259],[.183,.263]]);
    spin(cap,[[.117,.596],[.141,.6],[.144,.605],[.144,.627],[.137,.634],[.087,.649],[0,.649]]);
    spin(gold,[[.137,.609],[.145,.609],[.145,.617],[.137,.617]]);
    tube(zinc,[P(-.067,.645,0),P(-.055,.687,0),P(-.032,.693,0),P(.052,.689,0),P(.067,.645,0)],.011*k,12,7);
    // Side drop handles orient along Z on the large cans to avoid overlap.
    for(const s of sides) {
      const grip=(a,b,h)=>P(k<.92?s*b:a,h,k<.92?a:s*b);
      rod(zinc,grip(0,.169,.394),grip(0,.197,.394),.045*k,12,.036*k);
      rod(gold,grip(-.066,.196,.398),grip(.066,.196,.398),.012*k,8);
      tube(zinc,[grip(-.057,.196,.398),grip(-.066,.216,.37),grip(-.052,.22,.328),
        grip(.052,.22,.328),grip(.066,.216,.37),grip(.057,.196,.398)],.008*k,14,7);
    }
  }
  churn(.211,-.407,1,tin,lid);
  churn(-.211,-.407,1.08,tin,copper);
  churn(.229,.144,.877,tin,lid);
  // A working brass tap and upstanding butterfly handle on the low churn.
  rod(gold,[.229,.88,.29],[.229,.88,.558],.022,12);
  rod(copper,[.229,.88,.29],[.229,.88,.321],.041,14);
  rod(gold,[.229,.815,.548],[.229,.929,.548],.021,10);
  rod(copper,[.229,.807,.548],[.229,.831,.548],.023,10,.025);
  rod(iron,[.229,.806,.548],[.229,.814,.548],.015,10);
  rod(iron,[.229,.92,.548],[.229,.953,.548],.01,8);
  rod(gold,[.18,.947,.548],[.278,.947,.548],.011,8);

  // Open slatted maple crate with nine individually capped pints.
  const cx=-.194,cz=.15;
  for(const s of sides) {
    for(const t of sides)
      box(oak2,[cx+s*.204,.755,cz+t*.216],[.029,.303,.029],.004);
    for(const [y,m] of [[.692,oak2],[.797,oak2],[.889,oak]]) {
      box(m,[cx+s*.216,y,cz],[.016,.071,.47],.003);
      box(m,[cx,y,cz+s*.229],[.424,.071,.015],.003);
    }
    for(const t of sides) rod(iron,[cx+t*.195,.891,cz+s*.231],[cx+t*.195,.891,cz+s*.241],.006,7);
  }
  for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) {
    const x=cx+.136*a,z=cz+.147*b,p=[x,.613,z];
    turn(glass,p,[[0,0],[.053,0],[.06,.008],[.061,.24],[.059,.264],[.054,.279],
      [.037,.302],[.031,.317],[.029,.358],[0,.358]],14);
    rod(lip,[x,.959,z],[x,.976,z],.036,14);
    rod(a===1?red:blue,[x,.972,z],[x,.988,z],.0365,14,.032);
  }
  const prop=finish();
  const bounds=new THREE.Box3().setFromObject(prop,true);
  for(const part of prop.children) part.geometry.translate(0,0,-(bounds.min.z+bounds.max.z)*.5);
  return prop;
}
