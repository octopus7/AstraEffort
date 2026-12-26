import * as THREE from 'three';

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
      bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:8});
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

export const view=[-.52,.42,1];

export function createProp() {
  const root = new THREE.Group(); root.name="Single acting belt-driven ram pump";
  const {metal,turn,cyl,shape,plate,block,rod,pipe,ring,bolt}=workshop(root);
  const navy=metal('Prussian blue machine enamel',0x2c4e62,.34,.4);
  const blue=metal('Faded indigo castings',0x436a7a,.35,.41);
  const dark=metal('Oxide in iron recesses',0x252e38,.47,.52);
  const red=metal('Venetian red flywheel paint',0x983929,.34,.4);
  const lip=metal('Worn red lead edge',0xcc6241,.43,.38);
  const cream=metal('Lining in ochre enamel',0xf5cc7c,.37,.38);
  const bronze=metal('Oiled bronze bushings',0xaa6838,.66,.36);
  const brass=metal('Turned brass glands',0xe6af55,.72,.32);
  const copper=metal('Hammered copper receiver',0xce7543,.67,.36);
  const iron=metal('Tempered steel and blacklead',0x57646e,.65,.36);
  const steel=metal('Polished ram steel',0xc5c7be,.79,.27);
  const H=.592, X=-.573, Z=.197, W=-.25, C=.782;

  // Continuous bed with recessed side panels and four hold-down ears.
  block(dark,1.877,.043,.49,.009,.031,.0215,.083);
  block(navy,1.788,.111,.439,.012,.031,.085,.083);
  block(blue,1.844,.032,.48,.007,.031,.142,.083);
  for(let s of [-1,1]){
    const z=.083+s*.22;
    for(const x of [-.432,.494]){
      block(dark,.749,.054,.009,.004,x,.086,z);
      block(navy,.699,.035,.01,.004,x,.086,z+s*.002);
      block(bronze,.725,.005,.009,.002,x,.112,z+s*.004);
      const bx=x+(x<0?-.32:.32);
      block(navy,.145,.049,.134,.008,bx,.04,z+s*.042);
      cyl(iron,.033,.007,bx,.069,z+s*.068,'y',12);
      bolt(steel,.024,bx,.082,z+s*.068);
    }
  }
  // Flywheel sits behind the crank. Belt runs on a separate crowned pulley.
  turn(red,[[.456,-.065],[.508,-.065],[.519,-.06],[.524,-.049],[.524,.048],[.518,.058],
    [.509,.065],[.455,.065],[.446,.059],[.443,.045],[.443,-.047],[.456,-.065]],X,H,W,'z',64);
  turn(iron,[[.521,-.043],[.527,-.04],[.527,.04],[.521,.043]],X,H,W,'z',64);
  for(const s of [-1,1]){
    turn(cream,[[.482,-.001],[.489,-.001],[.489,.001],[.482,.001],[.482,-.001]],X,H,W+.065*s,'z',64);
    ring(lip,.456,.006,X,H,W+.063*s,'z',48);
  }
  for(let i=0;i<6;i++){
    const spoke=new THREE.Shape();
    spoke.moveTo(.072,-.073);
    spoke.bezierCurveTo(.157,-.003,.361,-.086,.446,-.02);
    spoke.lineTo(.456,.073);
    spoke.bezierCurveTo(.37,-.043,.167,.102,.072,.048);
    spoke.closePath();
    const angle=TAU*i/6+.21;
    shape(red,spoke,.059,.008,X,H,W).rotation.z=angle;
    const rib=new THREE.Shape();
    rib.moveTo(.092,-.013);
    rib.bezierCurveTo(.178,.032,.356,-.052,.439,.015);
    rib.lineTo(.435,.026);
    rib.bezierCurveTo(.346,-.036,.194,.057,.092,.014);
    rib.closePath();
    shape(lip,rib,.066,.002,X,H,W).rotation.z=angle;
  }
  turn(red,[[0,-.091],[.093,-.091],[.113,-.081],[.129,-.056],[.131,.045],[.125,.061],[.098,.08],[0,.08]],X,H,W,'z');
  const B=-.438;
  turn(iron,[[.154,-.09],[.179,-.09],[.187,-.08],[.191,0],[.187,.08],[.179,.09],[.154,.09],[.151,.082],[.15,-.083],[.154,-.09]],X,H,B,'z',40);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    block(navy,.124,.034,.055,.005,X+.105*Math.cos(a),H+.105*Math.sin(a),B).rotation.z=a;
  }
  cyl(navy,.076,.196,X,H,B,'z');
  cyl(steel,.055,.724,X,H,-.193,'z');
  bolt(brass,.042,X,H,-.561,'z');
  // Arched crank pillar with pierced web and split journal.
  const pillar=new THREE.Shape();
  pillar.moveTo(-.24,.176);pillar.lineTo(.245,.176);
  pillar.bezierCurveTo(.209,.236,.129,.401,.12,.555);
  pillar.lineTo(-.12,.555);pillar.bezierCurveTo(-.136,.414,-.155,.287,-.24,.176);
  const tear=new THREE.Path();
  tear.moveTo(-.087,.294);tear.bezierCurveTo(-.147,.22,.149,.22,.093,.294);
  tear.lineTo(.041,.409);tear.bezierCurveTo(.027,.441,-.026,.441,-.038,.409);tear.closePath();
  pillar.holes.push(tear);
  shape(navy,pillar,.226,.011,X,0,.002);
  block(blue,.52,.055,.292,.01,X,.178,.002);
  for(const s of [-1,1]){
    pipe(blue,.02,[[X+s*.221,.194,.106],[X+s*.154,.349,.106],[X+s*.116,.508,.106]],9,8);
    bolt(iron,.027,X+s*.213,.214,.091);
  }
  block(navy,.333,.059,.276,.009,X,H-.057,0);
  block(dark,.323,.009,.261,.003,X,H-.024,0);
  block(blue,.326,.051,.257,.007,X,H+.006,0);
  cyl(navy,.109,.239,X,H,0,'z');
  for(let s of [-1,1]) {
    cyl(bronze,.082,.029,X,H,s*.13,'z',24);
    bolt(steel,.024,X+s*.132,H+.04,0);
    cyl(dark,.012,.015,X+s*.132,H+.055,0,'y',10);
  }
  function drip(x,y,z) {
    turn(brass,[[.015,0],[.015,.027],[.031,.034],[.031,.045],[.023,.048],[.023,.084],[.034,.088],[.034,.1],[.009,.105],[.009,.115],[0,.115]],x,y,z,'y',18);
    cyl(bronze,.024,.034,x,y+.066,z,'y',16);
  }
  drip(X,H+.104,0);
  // Crank throw, tapered I-section pitman and sliding brass crosshead.
  const pinX=X-.123,pinY=H+.125,piston=-.081;
  const dz=.23;
  const span=(m,x0,y0,x1,y1,z,h,d,b) => {
    const l=Math.hypot(x1-x0,y1-y0);
    const o=block(m,l,h,d,b,(x1+x0)/2,(y1+y0)/2,z);
    o.rotation.z=Math.atan2(y1-y0,x1-x0);
    return o;
  };
  span(red,pinX,pinY,X+.094,H-.094,.164,.138,.062,.01);
  cyl(red,.088,.064,X,H,.165,'z',28);
  cyl(red,.096,.065,X+.081,H-.081,.163,'z');
  cyl(iron,.055,.031,X,H,.206,'z');
  bolt(steel,.037,X,H,.228,'z');
  cyl(steel,.054,.107,pinX,pinY,.185,'z');
  const L=Math.hypot(pinX-piston,pinY-H), a=Math.atan2(H-pinY,piston-pinX);
  plate(steel,[[0,-.052],[L,-.036],[L,.036],[0,.052]],.061,.006,pinX,pinY,dz).rotation.z=a;
  plate(iron,[[.081,-.025],[L-.065,-.013],[L-.065,.013],[.081,.025]],.01,.003,pinX,pinY,dz+.029).rotation.z=a;
  for(let [x,y,r] of [[pinX,pinY,.089],[piston,H,.062]]){
    cyl(iron,r,.086,x,y,dz,'z',24);
    cyl(brass,r*.8,.013,x,y,dz+.045,'z');
    cyl(dark,r*.54,.016,x,y,dz+.053,'z',18);
    bolt(steel,r*.39,x,y,dz+.066,'z');
  }
  for(let s of [-1,1]){
    const x=s*.191-.017;
    block(blue,.093,.052,.28,.006,x,.173,Z-.045);
    const support=plate(navy,[[-.041,.193],[.041,.193],[.032,.454],[-.024,.454]],.14,.006,x,0,Z-.041);
    support.rotation.z=-s*.043;
    block(iron,.467,.034,.172,.006,-.012,H+.118*s,Z-.03);
    block(bronze,.445,.012,.14,.003,-.012,H+.097*s,Z-.03);
    block(navy,.043,.244,.041,.007,x,H,Z-.112);
    bolt(steel,.016,x,H+.14,Z-.011);
  }
  block(bronze,.148,.183,.125,.008,piston,H,Z-.035);
  block(brass,.118,.145,.037,.005,piston,H,Z+.022);
  cyl(steel,.045,.523,.174,H,Z,'x',32);

  // Water end, packed gland with tie rods and pair of check chambers.
  plate(navy,[[-.211,.163],[.168,.163],[.137,.242],[.112,.513],[-.136,.517],[-.155,.258]],.219,.012,.617,0,Z-.01);
  block(blue,.467,.052,.29,.009,.585,.18,Z-.005);
  for(const s of [-1,1])bolt(steel,.021,.585+s*.195,.213,Z+.089);
  turn(blue,[[0,.364],[.129,.364],[.144,.375],[.144,.409],[.124,.426],[.121,.598],[.149,.643],[.149,.781],[0,.817]],0,H,Z,'x',32);
  turn(bronze,[[0,.267],[.076,.267],[.087,.276],[.087,.314],[.113,.321],[.117,.347],[.109,.363],[.087,.382],[0,.382]],0,H,Z,'x',28);
  cyl(brass,.079,.019,.269,H,Z,'x',32);
  cyl(dark,.058,.014,.255,H,Z,'x',24);
  for(const s of [-1,1]){
    cyl(iron,.012,.171,.37,H,Z+.102*s,'x',10);
    bolt(steel,.024,.3,H,Z+.102*s,'x');
  }
  drip(.485,H+.118,Z);
  ring(brass,.121,.005,.538,H,Z,'x');
  turn(navy,[[0,.202],[.117,.202],[.142,.238],[.142,.389],[.121,.432],[.128,.497],[.14,.52],
    [.14,.677],[.127,.693],[.127,.737],[.134,.746],[.134,.861],[.119,.892],[0,.892]],C,0,Z);
  for(const y of [.433,.707,.881]){
    cyl(bronze,.144,.017,C,y,Z,'y',32);
    cyl(brass,.146,.009,C,y+.011,Z,'y',32);
  }
  function port(x,y,z,axis) {
    const D=axis==='z'?V(0,0,1):V(1,0,0);
    const pos=k=>V(x,y,z).addScaledVector(D,k).toArray();
    turn(blue,[[0,-.158],[.079,-.158],[.077,-.062],[.088,-.036],[.122,-.036],[.13,-.03],[.13,-.008],[.12,0],[.062,0],[.062,-.073],[0,-.073]],x,y,z,axis,32);
    cyl(dark,.063,.005,...pos(-.055),axis,24);
    turn(brass,[[.061,-.001],[.081,-.001],[.078,.007],[.06,.007],[.06,-.001]],x,y,z,axis,28);
    for(let i=0;i<6;i++){
      const a=TAU*i/6,u=.103*Math.sin(a),v=.103*Math.cos(a);
      bolt(iron,.014,x+(axis==='z'?u:.003),y+v,z+(axis==='x'?u:.003),axis);
    }
  }
  port(C,.316,Z+.223,'z');
  port(C+.251,.789,Z,'x');
  // Copper air cushion dampens pulsation in the delivery pipe.
  turn(copper,[[0,.887],[.086,.887],[.086,.948],[.105,.982],[.133,1.012],[.15,1.059],
    [.152,1.186],[.147,1.232],[.134,1.267],[.11,1.297],[.079,1.319],[.052,1.33],[0,1.337]],C,0,Z,'y',40);
  turn(brass,[[.085,.893],[.099,.902],[.1,.924],[.093,.938],[.085,.94]],C,0,Z);
  for(const h of [1.063,1.198]) {
    cyl(bronze,.155,.02,C,h,Z,'y',40);
    ring(brass,.154,.005,C,h+.009,Z,'y',40);
  }
  bolt(bronze,.04,C,1.343,Z);
  cyl(brass,.022,.015,C,1.362,Z,'y',16);
  // Needle valve on the discharge tee, and small-bore return at the rear.
  cyl(bronze,.048,.099,C,.793,Z+.159,'z',18);
  cyl(brass,.033,.04,C,.793,Z+.219,'z',6);
  cyl(steel,.015,.058,C,.793,Z+.256,'z',12);
  ring(red,.079,.011,C,.793,Z+.283,'z',28);
  for(let i=0;i<3;i++){
    const t=TAU*i/3+.3;
    rod(red,.01,[C,.793,Z+.274],[C+.079*Math.sin(t),.793+.079*Math.cos(t),Z+.283],9);
  }
  bolt(brass,.023,C,.793,Z+.286,'z');
  pipe(copper,.013,[[C,.814,Z-.11],[C,.814,Z-.266],[.577,.814,Z-.266],[.517,.743,Z-.266],
    [.517,.351,Z-.266],[.589,.29,Z-.266],[C,.29,Z-.266],[C,.29,Z-.116]],35,9);
  for(const y of [.814,.29]){
    cyl(brass,.032,.043,C,y,Z-.154,'z',6);
  }
  // Cast flutes on the water-end saddle and removable drip pan under the gland.
  for(let s of [-1,1]) {
    const x=.598+s*.105;
    const foot=plate(blue,[[0,.209],[.047,.209],[.014,.282],[.001,.468],[-.015,.481],[-.012,.226]],.045,.004,x,0,Z+.102);
    if(s<0)foot.rotation.y=PI;
    const z=Z-.03+s*.082;
    block(blue,.425,.011,.008,.002,-.012,H+.12,z);
    block(blue,.425,.011,.008,.002,-.012,H-.12,z);
  }
  block(bronze,.16,.019,.181,.005,.307,.169,Z-.017);
  block(dark,.138,.006,.155,.002,.307,.178,Z-.017);
  for(const s of [-1,1])block(bronze,.161,.021,.009,.002,.307,.184,Z-.017+s*.087);
  for(const mesh of root.children) mesh.position.x+=.031;
  return root;
}
