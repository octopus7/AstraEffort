import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.48, .29, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'High throat cabinetmaker bandsaw';
  const batches = new Map();
  const tau = 2 * Math.PI;
  const mat = (name, color, metalness = .32, roughness = .48) =>
    new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  function part(material, g, x, y, z) {
    g.translate(x,y,z);
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m, x,y,z, w,h,d, r=.008, a=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    part(m,g.rotateZ(a),x,y,z);
  }
  function axis(g, dir) {
    if (dir === 'z') g.rotateX(Math.PI/2);
    if (dir === 'x') g.rotateZ(-Math.PI/2);
    return g;
  }
  function cyl(m, x,y,z, radius,len, dir='z', n=24, top=radius) {
    part(m,axis(new THREE.CylinderGeometry(top,radius,len,n),dir),x,y,z);
  }
  function turn(m, x,y,z, profile, dir='z', n=36) {
    const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)),n);
    part(m,axis(g,dir),x,y,z);
  }
  function rim(m, x,y,z, inner,outer,depth, dir='z', n=36, b=.004) {
    b = Math.min(b,depth*.29,(outer-inner)*.29);
    const s = depth/2;
    turn(m,x,y,z,[[inner,-s+b],[inner+b,-s],[outer-b,-s],[outer,-s+b],
      [outer,s-b],[outer-b,s],[inner+b,s],[inner,s-b],[inner,-s+b]],dir,n);
  }
  function profile(m, x,y,z, path, depth, bevel=.006, angle=0) {
    const shape = path.type === 'Shape' ? path : new THREE.Shape(path.map(v => new THREE.Vector2(...v)));
    const g = new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel, bevelEnabled:!!bevel,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:12});
    g.translate(0,0,bevel-depth/2).rotateZ(angle);
    part(m,g,x,y,z);
  }
  function rail(m, z, coords, r, n=20) {
    const path=new THREE.CatmullRomCurve3(coords.map(([x,y])=>new THREE.Vector3(x,y,z)));
    part(m,new THREE.TubeGeometry(path,n,r,6,false),0,0,0);
  }
  const teal=mat('Broadleaf green baked enamel','#1c625b',.32,.42);
  const shade=mat('Recessed castings','#17483f',.31);
  const lip=mat('Worn cast iron arris','#4a8c7c',.42,.44);
  const iron=mat('Blue black iron','#2f3d46',.53);
  const oxide=mat('Oxblood wheel enamel','#b63d2b',.38,.38);
  const red=mat('Burnished red rims','#e05f3c',.37,.41);
  const brass=mat('Oiled brass','#dda252',.68,.31);
  const stripe=mat('Ochre lining paint','#f3cc7a',.36,.4);
  const tread=mat('Rubberized cork tyres','#624332',.12,.72);
  const cutter=mat('Carbon steel band','#b9d0d8',.8,.31);
  const steel=mat('Scraped tool steel','#8b9ea6',.71,.38);
  const grip=mat('Waxed walnut knobs','#85452c',.14,.33);
  const hex=(x,y,z,r=.018)=>cyl(brass,x,y,z,r,.02,'z',6);
  // Bell foot and arched backbone with integrally cast ribs.
  box(iron,.055,.027,-.012,1.027,.054,.775,.02);
  box(teal,.055,.074,-.012,1.008,.083,.761,.028);
  box(lip,.055,.113,-.012,.958,.026,.723,.01);
  box(shade,.055,.137,-.012,.877,.05,.618,.018);
  for (const x of [-.365,.475]) {
    for(const s of [-1,1]) {
      cyl(iron,x,.134,.306*s-.012,.041,.02,'y');
      cyl(brass,x,.152,.306*s-.012,.026,.025,'y',6);
      box(teal,x,.206,.064*s-.055,.094,.103,.393,.018);
    }
  }
  const arch=new THREE.Shape();
  arch.moveTo(-.396,.155);
  arch.bezierCurveTo(-.185,.351,-.284,.692,-.283,.797);
  arch.quadraticCurveTo(-.284,.89,-.171,.896);
  arch.lineTo(.168,.896);
  arch.bezierCurveTo(.32,.908,.316,1.163,.3,1.336);
  arch.bezierCurveTo(.284,1.54,.133,1.581,-.18,1.59);
  arch.lineTo(-.365,1.59);
  arch.lineTo(-.365,1.734);
  arch.bezierCurveTo(.243,1.829,.537,1.704,.537,1.188);
  arch.bezierCurveTo(.537,.8,.354,.412,.495,.155);
  arch.closePath();
  profile(teal,0,0,-.105,arch,.217,.014);
  const spine=[[.461,.194],[.423,.405],[.488,.875],[.49,1.403],[.341,1.649],[.11,1.714],[-.344,1.699]];
  const throat=[[-.34,1.631],[.044,1.613],[.241,1.542],[.332,1.385],[.339,1.087],[.281,.918],[.18,.866],[-.199,.856]];
  for(const z of [.004,-.214]) {
    rail(lip,z,spine,.021,38);rail(lip,z,throat,.016,32);
    rail(lip,z,[[-.356,.173],[-.259,.367],[-.229,.797],[-.191,.861]],.021);
    rail(stripe,z,[[.405,.192],[.369,.386],[.407,.861],[.434,1.237],[.36,1.501],[.14,1.65],[-.336,1.668]],.006,40);
    profile(shade,.054,.485,z,[[-.345,-.254],[-.248,.009],[-.189,.28],[.226,.28],[.259,.136],[.272,-.254]],.013,.003);
  }
  box(teal,.047,.189,-.102,.909,.067,.423,.021);
  for(const z of [-.255,.075]) {
    profile(teal,.042,.18,z,[[-.41,0],[-.216,.273],[-.158,.1],[.312,.198],[.399,0]],.056);
  }
  // Sliding top axle, exposed take-up screw, and drum on lower line shaft.
  box(iron,0,1.682,-.106,.267,.4,.298,.014);
  box(teal,0,1.891,-.106,.291,.07,.302,.012);
  box(lip,0,1.924,-.106,.265,.026,.28,.008);
  for(const x of [-.1,.1]) {
    box(brass,x,1.68,-.254,.024,.314,.024,.005);
    box(teal,x,1.68,.046,.027,.332,.047,.005);
  }
  cyl(brass,0,1.959,-.107,.06,.047,'y',8);
  cyl(steel,0,2.014,-.107,.028,.114,'y',16);
  for(let i=0;i<6;i++)cyl(iron,0,1.991+i*.012,-.107,.031,.005,'y',16);
  cyl(iron,0,2.083,-.107,.039,.053,'y',12);
  cyl(brass,0,2.085,-.107,.012,.28,'x',12);
  for(const s of [-1,1]) part(grip,new THREE.SphereGeometry(.026,12,8),s*.14,2.085,-.107);
  const lower=.52,upper=1.662, zWheel=.163;
  cyl(iron,0,lower,-.364,.051,.465);
  cyl(teal,0,lower,-.225,.152,.116);
  cyl(brass,0,lower,-.287,.098,.04);
  for(const z of [-.383,-.506]){
    cyl(iron,0,lower,z,.176,.119,'z',32);
    cyl(steel,0,lower,z,.179,.099,'z',32);
  }
  cyl(teal,0,lower,-.574,.094,.027);
  hex(0,lower,-.595,.046);
  // Two keyed wheels. Each tapered spoke bows into its rim.
  const spoke=new THREE.Shape();
  spoke.moveTo(.045,-.041);
  spoke.bezierCurveTo(.148,-.069,.259,-.032,.306,-.018);
  spoke.lineTo(.314,.036);
  spoke.bezierCurveTo(.241,-.009,.125,-.021,.056,.022);
  spoke.closePath();
  for (const y of [lower,upper]) {
    cyl(iron,0,y,.096,.061,.319);
    cyl(teal,0,y,.059,.107,.08);
    rim(oxide,0,y,zWheel,.291,.333,.079,'z',56,.007);
    rim(red,0,y,zWheel+.034,.297,.322,.02,'z',56);
    rim(stripe,0,y,zWheel+.044,.309,.316,.005,'z',56);
    rim(tread,0,y,zWheel,.329,.346,.075,'z',60);
    for (let i=0;i<6;i++){
      const angle=tau*i/6+(y===upper?.38:0);
      profile(oxide,0,y,zWheel,spoke,.047,.005,angle);
      const c=Math.cos(angle),s=Math.sin(angle);
      rail(red,zWheel+.023,[[.077,-.017],[.144,-.031],[.218,-.026],[.297,.002]]
        .map(([u,v])=>[u*c-v*s,y+u*s+v*c]),.008,7);
    }
    cyl(oxide,0,y,zWheel,.087,.106,'z',32);
    cyl(red,0,y,.219,.077,.024,'z',32);
    cyl(iron,0,y,.236,.054,.026);
    cyl(brass,0,y,.256,.046,.031,'z',8);
    cyl(steel,0,y,.277,.027,.016);
    for (let i=0;i<6;i++) hex(.064*Math.cos(tau*i/6),y+.064*Math.sin(tau*i/6),.227,.009);
    // The band runs around both crowns, its toothed edge facing the operator.
    const g=new THREE.CylinderGeometry(.349,.349,.062,36,1,true,y===upper?tau/4:-tau/4,tau/2);
    part(cutter,axis(g,'z'),0,y,zWheel+.006);
  }
  for(const s of [-1,1])box(cutter,.349*s,(lower+upper)/2,.169,.005,upper-lower,.062,0);
  for(let i=0;i<29;i++){
    const tooth=new THREE.Shape([new THREE.Vector2(-.01,0),new THREE.Vector2(.004,.003),new THREE.Vector2(.004,.008)]);
    const g=new THREE.ExtrudeGeometry(tooth,{depth:.005,bevelEnabled:false});
    part(steel,g.rotateY(Math.PI/2),-.3515,.995+i*.009,.2);
  }
  // Fixed guard on the return, attached above and below to the spine.
  for(const y of [.708,1.389]) box(shade,.39,y,.09,.107,.074,.215,.009);
  box(teal,.369,1.067,.183,.11,.995,.129,.019);
  box(shade,.369,1.067,.249,.076,.892,.017,.008);
  box(stripe,.37,1.067,.258,.009,.739,.005,.001);
  for (const y of [.628,1.506]){
    box(lip,.369,y,.183,.122,.067,.151,.01);
    hex(.367,y,.269);
  }
  // Thrust bearing, adjustable guide post and guide shoes.
  box(teal,-.412,1.658,.036,.099,.13,.48,.014);
  box(lip,-.42,1.658,.223,.119,.14,.141,.014);
  cyl(steel,-.42,1.576,.221,.024,.68,'y');
  cyl(brass,-.42,1.929,.221,.036,.035,'y',12);
  cyl(iron,-.42,1.658,.312,.035,.067);
  hex(-.42,1.658,.348,.03);
  for(const y of [1.254,.877]) {
    box(teal,-.397,y,.103,.124,.096,.265,.014);
    box(iron,-.348,y,.097,.137,.063,.042,.005);
    for (const s of [-1,1]){
      cyl(brass,-.349+s*.027,y,.17,.024,.069,'z',16);
      hex(-.349+s*.027,y,.212,.014);
    }
    hex(-.42,y,.238);
  }
  // Ribbed slotted tilting table and the walnut-faced rip fence.
  box(teal,-.253,.857,-.093,.535,.119,.23,.018);
  cyl(iron,-.265,.875,-.137,.09,.247);
  hex(-.265,.875,-.273,.044);
  for(const x of [-.645,-.119])box(teal,x,.924,.09,.064,.086,.731,.009);
  box(teal,-.339,.918,.022,.828,.057,.153);
  for(const [x,w] of [[-.6,.48],[-.085,.504]]) {
    box(iron,x,.949,.13,w,.049,.82,.008);
    box(steel,x,.979,.13,w,.021,.82,.005);
  }
  box(steel,-.349,.967,-.083,.033,.045,.391,.002);
  cyl(brass,-.349,.991,.17,.079,.004,'y',32);
  box(iron,-.349,.994,.19,.017,.004,.121,0);
  box(iron,-.544,.99,.13,.022,.003,.813,0);
  box(iron,-.171,.99,.13,.022,.003,.813,0);
  box(brass,-.335,.953,.55,1.038,.029,.025,.004);
  for(let i=0;i<25;i++)box(iron,-.371+i*.022,.959,.563,.003,i%5?.009:.017,.003,0);
  box(teal,-.019,1.035,.116,.076,.093,.764,.011);
  box(grip,-.071,1.039,.116,.034,.092,.773,.007);
  box(teal,-.019,.987,.533,.104,.116,.083,.009);
  cyl(brass,-.019,.978,.598,.025,.088);
  part(grip,new THREE.SphereGeometry(.041,16,10),-.019,.978,.647);
  for (const [material,parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material);
    mesh.name = material.name;
    prop.add(mesh);
  }
  return prop;
}
