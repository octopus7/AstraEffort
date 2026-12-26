import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1,.415,.62];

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

  const frame=mat('Deep petrol stove enamel',0x154346,.32,.27);
  const green=mat('Verdigris green coach paint',0x23716b,.36,.17);
  const inset=mat('Recessed bottle green panel',0x155354,.38,.18);
  const brass=mat('Aged brass edging',0xd09a48,.32,.68);
  const gold=mat('Straw gold pinstriping',0xf3c577,.44,.24);
  const nickel=mat('Satin nickel',0xa0a8a8,.31,.76);
  const iron=mat('Oiled chain steel',0x46545e,.4,.63);
  const rubber=mat('Charcoal rubber',0x282c33,.81,0);
  const hide=mat('Saddle hide',0x88462b,.55,0);
  const welt=mat('Rolled leather edge',0x552f23,.6,0);
  const white=mat('Milk glass',0xffe1aa,.18,.21);
  const red=mat('Red glass reflector',0xc03d27,.23,.34);
  const oak=[0xae6537,0xc57f47,0xb7733e,0xba7040].map((c,i)=>mat('Varnished oak '+(i+1),c,.49,0));

  function wheel(x,y,z,right) {
    const p=[x,y,z], r=y-.028;
    ring(rubber,p,r,.028,48,10);
    ring(brass,p,r-.028,.016,48,8);
    for(const s of sides) {
      ring(frame,[x+.009*s,y,z],r-.032,.008,48,5);
      rod(iron,[x+s*.028,y,z],[x+s*.036,y,z],.043,14);
    }
    rod(nickel,[x-.051,y,z],[x+.051,y,z],.024,14);
    for(let i=0;i<26;i++) {
      const a=i*tau/26,s=i%2?1:-1;
      rod(nickel,[x+s*.031,y+.035*Math.cos(a+s*.51),z+.035*Math.sin(a+s*.51)],
        [x,y+(r-.034)*Math.cos(a),z+(r-.034)*Math.sin(a)],.0027,5);
    }
    // Formed-steel mudguards with folded painted beads.
    const start=right?-1.35:-1.74,end=right?1.35:1.20;
    const P=(u,R,dx=0)=>[x+dx,y+R*Math.cos(u),z+R*Math.sin(u)];
    const arc=(R,dx)=>Array.from({length:17},(_,i)=>P(start+(end-start)*i/16,R,dx));
    const hood=new THREE.CylinderGeometry(y+.024,y+.024,.085,28,1,true,start,end-start);
    hood.rotateZ(-pi/2);
    // Cylinder theta runs from +Z to +X. Reorient it to run from +Y to +Z.
    hood.rotateX(-pi/2);
    const hood2=hood.clone();
    const index=hood2.index.array;
    for(let i=0;i<index.length;i+=3) [index[i],index[i+1]]=[index[i+1],index[i]];
    const normals=hood2.attributes.normal;
    for(let i=0;i<normals.count;i++) normals.setXYZ(i,-normals.getX(i),-normals.getY(i),-normals.getZ(i));
    add(hood,green,p);
    add(hood2,green,p);
    for(const s of sides) {
      tube(frame,arc(y+.024,s*.042),.0055,28,5);
      for(const u of [-1.16,1.01])
        rod(iron,[x+s*.048,y,z],P(u,y+.022,s*.039),.0055,6);
      rod(brass,[x+s*.048,y,z],[x+s*.074,y,z],.022,8,.018);
    }
    tube(gold,arc(y+.0255,0),.003,28,5);
  }
  wheel(0,.37,-.785,0);
  for(const s of sides) wheel(.466*s,.313,.728,s);

  // Tapered rear stays, bottom bracket, and low step-through tube.
  const BB=[0,.325,-.267];
  for(const s of sides) {
    const hub=[s*.06,.37,-.785];
    rod(frame,hub,[s*.015,.848,-.428],.012,9,.016);
    rod(frame,hub,[s*.044,.325,-.267],.014,9,.017);
    rod(iron,[0,.37,-.785],hub,.026,10);
  }
  rod(frame,BB,[0,.88,-.438],.024,12);
  rod(brass,[0,.856,-.43],[0,.883,-.439],.027);
  rod(nickel,[0,.875,-.436],[0,.961,-.462],.015,12);
  tube(frame,[BB,[0,.317,-.115],[0,.322,.074],[0,.329,.363]],.031,12,10);
  tube(frame,[[0,.691,-.38],[0,.611,-.25],[0,.56,-.061],[0,.559,.078]],.022,14,10);
  rod(frame,[0,.333,-.02],[0,.558,.078],.025,12);
  rod(brass,[0,.547,.073],[0,.581,.089],.028);
  rod(iron,[-.487,.313,.728],[.487,.313,.728],.028,14);
  rod(iron,[0,.279,.363],[0,.395,.363],.05,14);
  rod(brass,[0,.346,.363],[0,.361,.363],.067,18);
  for(const s of sides) {
    bar(frame,[0,.362,.363],[.35*s,.343,.728],.037,.039);
    box(iron,[s*.344,.377,.652],[.047,.056,.93],.005);
    box(green,[s*.344,.337,.728],[.068,.103,.088],.007);
  }

  // Opposed cranks and a cut-out, six arm chainring.
  rod(iron,[-.093,.325,-.267],[.111,.325,-.267],.035,14);
  ring(brass,[.097,.325,-.267],.103,.009,36,6);
  ring(iron,[.097,.37,-.785],.041,.007,24,6);
  rod(iron,[.067,.37,-.785],[.103,.37,-.785],.021,12);
  rod(brass,[.10,.37,-.785],[.114,.37,-.785],.017,6);
  for(let i=0;i<5;i++) {
    const a=tau*i/5;
    rod(iron,[.097,.37,-.785],[.097,.37+.04*Math.cos(a),-.785+.04*Math.sin(a)],.005,6);
  }
  for(let i=0;i<6;i++) {
    const a=tau*i/6;
    rod(brass,[.097,.325,-.267],[.097,.325+.102*Math.cos(a),-.267+.102*Math.sin(a)],.009,7,.006);
  }
  const links=[];
  for(const [y,z,r,phase] of [[.325,-.267,.114,0],[.37,-.785,.05,pi]])
    for(let i=0;i<=10;i++) {
      const a=phase+i*pi/10;
      links.push([.097,y+r*Math.cos(a),z+r*Math.sin(a)]);
    }
  tube(iron,links,.0065,60,6,true);
  for(const s of sides) {
    const y=.325-.132*s,z=-.267+.09*s;
    bar(nickel,[s*.115,.325,-.267],[s*.115,y,z],.016,.025,.004);
    rod(nickel,[s*.11,y,z],[s*.23,y,z],.009);
    box(rubber,[s*.172,y,z],[.104,.027,.064],.008);
    box(brass,[s*.227,y,z],[.007,.018,.049],.002);
  }
  // Leather saddle on bowed rails and twin barrel springs.
  for(const s of sides) {
    tube(iron,[[s*.062,.974,-.537],[s*.055,.931,-.497],[0,.934,-.429],[s*.018,.966,-.335]],.007,10,6);
    const spring=[];
    for(let i=0;i<=24;i++) spring.push([s*.062+.016*Math.sin(i*pi/4),.94+i*.0019,-.52+.016*Math.cos(i*pi/4)]);
    tube(nickel,spring,.0045,28,5);
  }
  for(let i=0;i<2;i++) {
    const m=i?hide:welt,y=i?1:.983;
    bead(m,[0,y,-.497],[.112,.031,.101],16);
    bead(m,[0,y-.003,-.401],[.054,.024,.114],14);
  }
  rod(brass,[0,.423,-1.166],[0,.423,-1.195],.029,14);
  bead(red,[0,.423,-1.196],[.023,.023,.009]);

  // Frame-and-panel cargo chest. Lid boards overhang the box by 12 mm.
  box(inset,[0,.677,.653],[.73,.535,.902],.018);
  for(const y of [.437,.91]) {
    box(green,[0,y,.653],[.77,.064,.946],.009);
    box(gold,[0,y+.014,.653],[.773,.007,.948]);
  }
  for(const s of sides) {
    for(const t of sides) {
      const z=.653+t*.435;
      box(green,[s*.358,.678,z],[.051,.44,.071],.006);
      for(const y of [.45,.896]) {
        box(brass,[s*.36,y,z+t*.009],[.061,.083,.072],.006);
        rod(iron,[s*.385,y,z],[s*.394,y,z],.008,6);
      }
    }
    // Fine double coach lines and a chevron inlay on each flank.
    for(const t of sides) {
      box(gold,[s*.366,.674+t*.176,.653],[.003,.007,.741]);
      box(gold,[s*.366,.674,.653+t*.368],[.003,.356,.007]);
      for(const j of sides)
        bar(gold,[s*.367,.674+t*.042,.653],[s*.367,.674,.653+j*.09],.004,.008);
    }
    for(const t of sides)
      box(gold,[s*.366,.674,.653+t*.201],[.003,.005,.193]);
    const z=.653+s*.452;
    for(const t of sides) {
      box(gold,[0,.674+t*.176,z],[.608,.007,.003]);
      box(gold,[t*.303,.674,z],[.007,.356,.003]);
    }
  }
  for(let i=0;i<8;i++)
    box(oak[(i*3)%4],[0,.955,.233+i*.12],[.8,.036,.118],.005);
  for(let i=0;i<8;i++) {
    const z=.233+i*.12;
    for(let k=0;k<3;k++) {
      const x=.167*Math.cos(i*11+k*5),v=z+.032*(k-1);
      const glint=oak[(i*3+1)%4];
      rod(glint,[x-.092,.973,v],[x+.079,.973,v+.002],.00025,4,.0014);
      rod(glint,[x+.079,.973,v+.002],[x+.121,.973,v],.0014,4,.00025);
    }
  }
  for(const s of sides) {
    box(frame,[s*.287,.976,.653],[.036,.013,.964],.004);
    for(const z of [.23,.652,1.079]) rod(brass,[s*.287,.98,z],[s*.287,.988,z],.008,8);
    box(brass,[s*.287,.916,1.135],[.041,.122,.014],.005);
    box(iron,[s*.287,.889,1.144],[.018,.024,.009],.003);
    rod(brass,[s*.241,.95,.17],[s*.329,.95,.17],.016,12);
    // Rear steering yoke with brass ferrules and walnut grips.
    rod(frame,[s*.251,.687,.182],[s*.251,.922,.182],.019,12);
    for(const y of [.714,.893]) {
      box(brass,[s*.251,y,.185],[.079,.039,.048],.005);
      rod(iron,[s*.251,y,.165],[s*.251,y,.153],.01,6);
    }
    tube(nickel,[[s*.251,.918,.182],[s*.251,1.034,.14],[s*.24,1.096,.054],[s*.229,1.092,-.033]],.015,12,8);
    rod(brass,[s*.229,1.092,-.033],[s*.229,1.089,-.055],.023);
    rod(hide,[s*.229,1.089,-.055],[s*.229,1.074,-.191],.021,12,.026);
    rod(brass,[s*.229,1.074,-.191],[s*.229,1.073,-.202],.026,12,.023);
  }
  rod(frame,[-.245,1.08,.089],[.245,1.08,.089],.014,10);
  rod(brass,[.196,1.083,.089],[.196,1.125,.089],.011);
  bead(brass,[.196,1.133,.089],[.04,.024,.04],14);

  // Small front carriage lamp, fluted cap and glass bull's-eye.
  box(frame,[0,.663,1.126],[.108,.258,.05],.013);
  rod(brass,[0,.672,1.143],[0,.672,1.236],.104,20,.095);
  rod(frame,[0,.672,1.229],[0,.672,1.25],.092,20);
  ring(gold,[0,.672,1.251],.081,.008,24,7,'z');
  bead(white,[0,.672,1.251],[.078,.078,.026],18);
  rod(iron,[0,.757,1.182],[0,.806,1.182],.043,16,.035);
  rod(brass,[0,.803,1.182],[0,.825,1.182],.055,14,.03);
  rod(brass,[0,.551,1.182],[0,.588,1.182],.055,14,.045);
  const prop=finish();
  for(const part of prop.children) part.geometry.translate(0,0,-.03602276);
  return prop;
}
