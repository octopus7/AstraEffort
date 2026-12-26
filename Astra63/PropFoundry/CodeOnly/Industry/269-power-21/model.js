import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, TAU = PI * 2;
const V = (x,y,z) => new THREE.Vector3(x,y,z);

function workshop(root) {
  function metal(name, color, metalness=.45, roughness=.42) {
    return new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  }
  function part(mat, geom, x,y,z, axis='y') {
    const o = new THREE.Mesh(geom,mat);
    o.position.set(x,y,z);
    if(axis==='x') o.rotation.z=-PI/2;
    if(axis==='z') o.rotation.x=PI/2;
    if(axis==='-x') o.rotation.z=PI/2;
    if(axis==='-z') o.rotation.x=-PI/2;
    root.add(o);
    return o;
  }
  function turn(mat, profile,x,y,z,axis='y',n=32) {
    return part(mat,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),x,y,z,axis);
  }
  function cyl(mat,r,h,x,y,z,axis='y',n=24,r2=r) {
    return part(mat,new THREE.CylinderGeometry(r2,r,h,n),x,y,z,axis);
  }
  function shape(mat,s,depth,b,x,y,z) {
    const geo=new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelEnabled:b>0,
      bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:4});
    geo.translate(0,0,-depth/2+b);
    return part(mat,geo,x,y,z);
  }
  function plate(mat,poly,depth,b,x,y,z) {
    const s = new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));
    return shape(mat,s,depth,b,x,y,z);
  }
  function block(mat,w,h,d,b,x,y,z) {
    const a=w/2-b, c=h/2-b;
    return plate(mat,[[-a,-c],[a,-c],[a,c],[-a,c]],d,b,x,y,z);
  }
  function rod(mat,r,a,b,n=12,r2=r) {
    const from=V(...a), to=V(...b), t=to.clone().sub(from);
    const center=from.clone().add(to).multiplyScalar(.5);
    const o=cyl(mat,r,t.length(),...center.toArray(),'y',n,r2);
    o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());
    return o;
  }
  function pipe(mat,r,path,steps=18,sides=9) {
    const line=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    return part(mat,new THREE.TubeGeometry(line,steps,r,sides,false),0,0,0);
  }
  function ring(mat,r,t,x,y,z,axis='z',n=32) {
    const o=part(mat,new THREE.TorusGeometry(r,t,6,n),x,y,z);
    if(axis==='x') o.rotation.y=PI/2;
    if(axis==='y') o.rotation.x=PI/2;
    return o;
  }
  function bolt(mat,r,x,y,z,axis='y') {
    cyl(mat,r,r*.82,x,y,z,axis,6);
  }
  return {metal,part,turn,cyl,shape,plate,block,rod,pipe,ring,bolt};
}

export const view=[.63,.455,1];

export function createProp() {
  const root=new THREE.Group();root.name="Horse drawn steam fire pump";
  const {metal,part,turn,cyl,shape,plate,block,rod,pipe,ring,bolt}=workshop(root);
  const red=metal('Fire brigade vermilion lacquer',0xbb3826,.29,.36);
  const ox=metal('Oxide red shaded coachwork',0x782825,.37,.45);
  const trim=metal('Gold leaf lining',0xf5c671,.48,.36);
  const iron=metal('Riveted charcoal boiler iron',0x303841,.55,.42);
  const blue=metal('Blue heat scale on the chimney',0x48535c,.59,.42);
  const soot=metal('Soot inside flue and pipes',0x181f22,.17,.77);
  const tire=metal('Burnished iron tyres',0x5c6164,.73,.39);
  const steel=metal('Nickel plated piston rods',0xb4b8b3,.76,.28);
  const gold=metal('Bright brass steam fittings',0xe6ad50,.73,.29);
  const bronze=metal('Bronze cast hose couplers',0xa56735,.66,.38);
  const copper=metal('Annealed copper feed pipes',0xc86c40,.64,.35);
  const leather=metal('Oiled russet leather',0x68362a,.12,.52);
  const cloth=metal('Waxed linen fire hose',0xe6c994,.06,.78);
  const cream=metal('Ivory enamel dial',0xffedc5,.09,.35);
  const glass=metal('Patinated float column',0x5c9d91,.41,.29);
  const boiler=-.71, A=.232, D=.775;

  // Keep the wheels, carriage and each pump section as distinct assemblies.
  let start=0;
  function finish(name){
    const bins=new Map();
    for(const o of root.children.slice(start)){
      o.updateMatrix();
      if(!bins.has(o.material))bins.set(o.material,[]);
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      bins.get(o.material).push(g.applyMatrix4(o.matrix));
      root.remove(o);
    }
    for(const [m,gs] of bins) {
      const o=part(m,mergeGeometries(gs),0,0,0);
      o.name=name+' / '+m.name;
    }
    start=root.children.length;
  }

  // Wooden artillery wheels with felloes, shrunk tyres and staggered spokes.
  function wheel(x,r,z,n,s){
    const dz=z*s;
    turn(red,[[r-.071,-.047],[r-.021,-.047],[r-.01,-.041],[r-.01,.041],[r-.021,.047],
      [r-.071,.047],[r-.079,.039],[r-.079,-.039],[r-.071,-.047]],x,r,dz,'z',48);
    turn(tire,[[r-.02,-.052],[r-.005,-.052],[r,-.044],[r,.044],[r-.005,.052],[r-.02,.052]],x,r,dz,'z',48);
    const front=dz+s*.047;
    turn(trim,[[r-.061,-.002],[r-.052,-.002],[r-.052,.002],[r-.061,.002]],x,r,front,'z',48);
    for(let i=0;i<n;i++){
      const a=i*TAU/n+.064;
      const o=plate(red,[[.072,-.03],[.147,-.024],[r-.069,-.014],[r-.069,.014],[.147,.024],[.072,.03]],.044,.004,x,r,dz);
      o.rotation.z=a;
      if(i%2===0){
        const d=r-.036;
        cyl(bronze,.008,.01,x+Math.cos(a)*d,r+Math.sin(a)*d,front,'z',8);
      }
    }
    turn(ox,[[0,-.103],[.081,-.103],[.108,-.069],[.12,-.048],[.124,.048],[.105,.07],[.085,.103],[0,.103]],x,r,dz,'z',24);
    cyl(red,.11,.054,x,r,dz+.062*s,'z',24);
    cyl(gold,.087,.03,x,r,dz+.096*s,'z',24);
    cyl(iron,.063,.041,x,r,dz+.127*s,'z',18);
    bolt(gold,.043,x,r,dz+.152*s,'z');
    finish(x<0?'Rear wheel':'Fore wheel');
  }
  for(const s of [-1,1]){
    wheel(-.854,.626,.783,14,s);
    wheel(1.002,.438,.725,12,s);
  }
  // Sprung frame and swiveling forecarriage.
  for(const [x,r] of [[-.854,.626],[1.002,.438]]){
    cyl(iron,.064,1.54,x,r,0,'z',16);
    for(const s of [-1,1]){
      const z=s*.481;
      block(ox,.184,.105,.174,.014,x,r+.018,z);
      const h=r+.037;
      for(let j=0;j<3;j++){
        const d=.361-.043*j;
        const leaf=new THREE.Shape();
        leaf.moveTo(-d,.074);leaf.quadraticCurveTo(0,-.063,d,.074);leaf.lineTo(d,.055);
        leaf.quadraticCurveTo(0,-.082,-d,.055);leaf.closePath();
        shape(iron,leaf,.074,.002,x,h-.018*j,z);
      }
      for(const t of [-1,1]){
        block(red,.042,.092,.099,.005,x+t*.286,h+.027,z);
        rod(ox,.031,[x+t*.351,h+.067,z],[x+t*.351,.703,z],10);
        cyl(bronze,.032,.116,x+t*.351,h+.069,z,'z',12);
      }
    }
  }
  cyl(ox,.284,.105,1.002,.538,0,'y',24);
  cyl(iron,.276,.07,1.002,.623,0,'y',24);
  for(const s of [-1,1]){
    const z=s*.474;
    block(ox,2.73,.123,.145,.016,.038,.686,z);
    block(red,2.777,.077,.146,.011,.036,.71,z);
    block(trim,2.746,.012,.014,.003,.037,.718,z+s*.074);
    rod(red,.032,[.966,.446,s*.294],[1.697,.443,s*.046]);
    cyl(iron,.069,.053,.999,.438,s*.312,'z',14);
  }
  block(red,.16,.077,.162,.01,1.692,.444,0);
  ring(tire,.08,.021,1.823,.445,0,'y',22);
  block(ox,2.828,.044,1.133,.012,.047,.761,0);
  block(red,2.841,.046,1.156,.012,.047,.796,0);
  block(iron,2.773,.019,1.094,.006,.047,.824,0);
  for(const s of [-1,1]){
    block(trim,2.794,.008,.013,.002,.046,.794,s*.575);
    for(let i=0;i<12;i++)cyl(bronze,.012,.012,-1.219+.229*i,.764,s*.569,'z',8);
  }
  finish('Sprung ladder frame');

  // Riveted vertical fire-tube boiler, spun shoulder and open bell-mouth stack.
  const boilerTurn=(m,p,n=44)=>turn(m,p,boiler,0,0,'y',n);
  boilerTurn(iron,[[0,.821],[.524,.821],[.544,.844],[.544,.923],[.522,.961],[.501,1.006],
    [.501,1.783],[.516,1.797],[.509,1.864],[.455,1.916],[.339,1.979],[0,1.981]]);
  boilerTurn(ox,[[.513,.846],[.55,.846],[.55,.925],[.53,.947],[.513,.947]]);
  for(const [y,r,w] of [[.944,.533,.032],[1.04,.513,.052],[1.603,.513,.036],[1.779,.527,.061]]){
    const h=w/2;
    boilerTurn(gold,[[r-.02,y-h],[r-.004,y-h],[r,y-h+.006],[r,y+h-.006],[r-.004,y+h],[r-.02,y+h]]);
  }
  for(const y of [1.107,1.723]){
    for(let j=0;j<28;j++){
      const a=TAU*j/28;
      const point=d=>[boiler+d*Math.sin(a),y,d*Math.cos(a)];
      rod(blue,.017,point(.492),point(.516),8,.013);
    }
  }
  boilerTurn(bronze,[[.515,1.812],[.524,1.825],[.507,1.879],[.462,1.927],[.383,1.972],[.335,1.988],[0,1.99]]);
  boilerTurn(gold,[[.338,1.97],[.364,1.985],[.363,2.035],[.317,2.048],[.308,2.062]]);
  boilerTurn(blue,[[.312,2.002],[.329,2.063],[.318,2.198],[.325,2.276],[.362,2.403],
    [.389,2.447],[.4,2.469],[.4,2.517],[.357,2.517],[.331,2.413],[.296,2.252],[.296,2.011]]);
  boilerTurn(gold,[[.381,2.441],[.414,2.454],[.418,2.47],[.418,2.508],[.412,2.527],[.355,2.527],[.353,2.508]],48);
  boilerTurn(soot,[[.352,2.505],[.308,2.369],[.286,2.178],[.286,2.011],[0,2.011]],48);
  for(const h of [2.071,2.356])ring(gold,h>2.2?.352:.332,.01,boiler,h,0,'y',40);
  // Fire door, latch, and grate on the stoker's side.
  cyl(ox,.222,.068,boiler-.5,1.294,0,'x',28);
  cyl(iron,.19,.045,boiler-.547,1.294,0,'x',28);
  ring(tire,.16,.014,boiler-.572,1.294,0,'x',30);
  for(let i=-2;i<=2;i++)block(soot,.017,.019,.192-.017*Math.abs(i),.006,boiler-.575,1.29+i*.041,0);
  block(bronze,.043,.034,.221,.006,boiler-.596,1.345,.117);
  for(let k of [-1,1])cyl(iron,.031,.083,boiler-.533,1.303+.076*k,-.168);
  block(red,.267,.039,.718,.01,-1.37,.753,0);
  for(let i=0;i<6;i++)block(tire,.184,.019,.046,.005,-1.389,.779,-.253+.1*i);
  // Glass gauge column and clamped bronze water lines.
  for(const s of [-1,1]){
    let z=s*.535;
    cyl(bronze,.033,.411,boiler-.143,1.35,z,'y',16);
    cyl(glass,.034,.321,boiler-.143,1.35,z,'y',16);
    for(const y of [1.153,1.548]){
      cyl(bronze,.041,.124,boiler-.143,y,s*.512,'z',12);
      cyl(gold,.046,.061,boiler-.143,y,z,'y',12);
      bolt(gold,.028,boiler-.143,y,s*.578,'z');
    }
    pipe(copper,.021,[[boiler-.142,1.151,z],[boiler-.143,1.041,z],[boiler-.074,.996,z],[boiler+.32,.996,z],[boiler+.647,.992,z],[boiler+.709,.996,s*.486],[boiler+.735,1.005,s*.355],[A-.086,1.005,s*.315]],28,8);
    cyl(bronze,.038,.063,A-.171,1.005,s*.333,'x',8);
    pipe(gold,.018,[[-1.433,.772,s*.319],[-1.447,.934,s*.319],[-1.418,1.006,s*.319],[-1.339,1.03,s*.318],[-1.083,1.03,s*.318]],17,8);
  }
  // Ivory pressure gauge has a working arc, red limit mark and counterweight.
  function gauge(x,y,z,s){
    cyl(iron,.134,.065,x,y,z,'z',32);
    ring(gold,.12,.016,x,y,z+s*.032,'z');
    cyl(cream,.106,.006,x,y,z+s*.04,'z',36);
    for(let i=0;i<=16;i++){
      const a=PI*.79*(i/8-1);
      const r=i%4===0?.019:.01;
      block(i>13?red:iron,.005,r,.003,0,x+(.095-r/2)*Math.sin(a),y+(.095-r/2)*Math.cos(a),z+s*.045).rotation.z=-a;
    }
    rod(red,.006,[x-.026,y-.016,z+s*.049],[x+.067,y+.046,z+s*.049],6,.003);
    cyl(gold,.013,.012,x,y,z+s*.05,'z',12);
    cyl(bronze,.024,.095,x,y-.155,z,'y',8);
    cyl(gold,.027,.129,x,y-.201,z-s*.052,'z',8);
  }
  gauge(boiler+.146,1.616,.565,1);
  // Twin spring valves, whistle and lever.
  for(const s of [-1,1]){
    const x=boiler+.38,z=s*.216;
    turn(gold,[[.032,1.873],[.032,2.052],[.056,2.063],[.056,2.148],[.043,2.178],[0,2.197]],x,0,z,'y',16);
    cyl(bronze,.047,.049,x,1.975,z,'y',14);
    rod(iron,.014,[x-.093,2.078,z],[x+.124,2.078,z]);
  }
  finish('Boiler and firebox');

  // Duplex steam pump. The polished rods and guide columns are left visible.
  for(const s of [-1,1]){
    const z=.245*s;
    const v=(m,p,n=24)=>turn(m,p,A,0,z,'y',n);
    v(red,[[0,.824],[.193,.824],[.201,.879],[.171,.914],[.171,1.059],[.18,1.078],[.18,1.121],[.139,1.148],[0,1.148]]);
    v(bronze,[[0,1.142],[.108,1.142],[.109,1.171],[.075,1.18],[.07,1.207],[0,1.207]]);
    cyl(steel,.04,.319,A,1.357,z,'y',18);
    cyl(gold,.061,.074,A,1.329,z,'y',18);
    for(const t of [-1,1]){
      const x=A+.137*t;
      cyl(tire,.024,.367,x,1.309,z,'y',12);
      for(const h of [1.164,1.46])cyl(bronze,.038,.058,x,h,z,'y',12);
    }
    v(red,[[0,1.471],[.194,1.471],[.201,1.49],[.194,1.53],[.172,1.552],[.172,1.787],
      [.192,1.797],[.194,1.838],[.175,1.862],[0,1.862]]);
    for(let h of [1.551,1.774])cyl(gold,.175,.025,A,h,z,'y',26);
    v(bronze,[[.168,1.853],[.15,1.884],[.098,1.898],[0,1.898]]);
    for(let i=0;i<8;i++)bolt(gold,.015,A+.163*Math.sin(i*PI/4),1.864,z+.163*Math.cos(i*PI/4));
    v(gold,[[.016,1.891],[.016,1.953],[.042,1.962],[.04,2.017],[0,2.034]],16);
    pipe(copper,.043,[[boiler+.354,1.679,z],[boiler+.56,1.679,z],[A-.285,1.679,z],[A-.159,1.679,z]],10,12);
    for(const x of [boiler+.46,A-.212])cyl(gold,.065,.064,x,1.679,z,'x',12);
    pipe(bronze,.025,[[A+.146,1.667,z],[A+.245,1.667,z],[A+.286,1.62,z],[A+.286,1.219,z],[A+.203,1.167,z],[A+.112,1.115,z]],16,9);
    cyl(red,.092,.483,A+.277,.977,z,'x',18);
    cyl(gold,.117,.035,A+.229,.977,z,'x',18);
    // Big suction coupling and smaller delivery valve on either side.
    const dir=s>0?'z':'-z';
    turn(bronze,[[0,.361],[.103,.361],[.103,.492],[.139,.5],[.141,.553],[.128,.57],
      [.12,.66],[.094,.66],[.094,.537],[0,.537]],A,1.011,0,dir,24);
    turn(gold,[[.12,.571],[.13,.578],[.13,.642],[.124,.66],[.094,.66],[.094,.652]],A,1.011,0,dir,24);
    cyl(soot,.095,.009,A,1.011,s*.566,'z');
    for(let i=0;i<6;i++){
      const a=TAU*i/6;
      block(bronze,.028,.035,.067,.004,A+.132*Math.cos(a),1.011+.132*Math.sin(a),s*.607).rotation.z=a;
    }
    cyl(bronze,.105,.483,D,1.006,s*.295,'z',20);
    cyl(gold,.117,.091,D,1.006,s*.5,'z',22);
    cyl(ox,.092,.04,D,1.006,s*.548,'z',22);
    ring(gold,.081,.009,D,1.006,s*.571,'z',24);
    bolt(gold,.042,D,1.006,s*.577,'z');
    cyl(bronze,.029,.139,D,1.146,s*.413,'y',12);
    ring(red,.082,.012,D,1.222,s*.413,'y',24);
    for(let i=0;i<3;i++){
      const a=TAU*i/3;
      rod(red,.01,[D,1.221,s*.413],[D+.08*Math.cos(a),1.222,s*.413+.08*Math.sin(a)],8);
    }
    bolt(gold,.025,D,1.223,s*.413);
  }
  // Air vessel above the common delivery manifold.
  turn(red,[[0,.815],[.194,.815],[.208,.865],[.175,.917],[.175,1.11],[.161,1.145],[0,1.145]],D,0,0);
  turn(gold,[[.122,1.136],[.14,1.153],[.136,1.217],[.192,1.274],[.214,1.334],[.216,1.523],[.207,1.586],
    [.182,1.638],[.145,1.683],[.084,1.715],[0,1.731]],D,0,0,'y',36);
  ring(bronze,.215,.013,D,1.386,0,'y',32);
  cyl(bronze,.156,.042,D,1.17,0);
  bolt(bronze,.048,D,1.736,0);
  finish('Steam cylinders and duplex ram');

  // A tied roll of woven supply hose in a saddle above the forecarriage.
  const R=1.228;
  block(ox,.367,.048,.64,.011,R,.849,0);
  cyl(cloth,.227,.384,R,1.091,0,'z',36);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)ring(cloth,.051+.032*i,.016,R,1.091,.19*s,'z',32);
    cyl(leather,.041,.012,R,1.091,.197*s,'z',12);
    turn(leather,[[.22,-.029],[.235,-.029],[.239,-.025],[.239,.025],[.235,.029],[.22,.029]],R,1.091,.122*s,'z',32);
    block(bronze,.025,.069,.069,.005,R+.232,1.1,.122*s);
    block(leather,.016,.041,.05,.003,R+.24,1.1,.122*s);
    pipe(red,.022,[[R-.197,.84,.245*s],[R-.156,.917,.245*s],[R,.95,.245*s],[R+.148,.917,.245*s],[R+.191,.84,.245*s]],14,8);
  }
  cyl(bronze,.067,.488,R,.901,0,'z',18);
  for(const s of [-1,1]){
    cyl(gold,.071,.09,R,.901,s*.275,'z',16);
    cyl(soot,.05,.01,R,.901,s*.319,'z',16);
  }
  finish('Linen hose and cinch straps');
  for(const mesh of root.children)mesh.position.x-=.21;
  return root;
}
