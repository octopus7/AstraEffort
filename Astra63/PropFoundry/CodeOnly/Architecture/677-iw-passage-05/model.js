import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const pi = Math.PI, tau = 2*pi;
const material = (name,color,metalness=.42,roughness=.39) =>
  new THREE.MeshStandardMaterial({name,color,metalness,roughness});
function group(name,parent,p=V()) {
  const g=new THREE.Group();
  g.name=name; g.position.copy(p);
  if(parent) parent.add(g);
  return g;
}
function workbench() {
  const batches=new Map();
  function add(mat,geometry,p=V()) {
    geometry.translate(p.x,p.y,p.z);
    if(!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(geometry.index?geometry.toNonIndexed():geometry);
  }
  function flush(to) {
    for (const [mat,geos] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),mat);
      mesh.name=mat.name;
      to.add(mesh);
    }
    batches.clear();
  }
  function box(m,p,w,h,d,bevel=0,angle=0) {
    const geo=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d);
    add(m,geo.rotateZ(angle),p);
  }
  function rod(m,a,b,r,q=r,sides=10,open=false) {
    const g=new THREE.CylinderGeometry(q,r,a.distanceTo(b),sides,1,open);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1),b.clone().sub(a).normalize()));
    add(m,g,a.clone().lerp(b,.5));
  }
  function tube(m,pts,r,steps=14,n=7) {
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),steps,r,n));
  }
  function sphere(m,p,x,y=x,z=x,n=10) {
    add(m,new THREE.SphereGeometry(1,n,6).scale(x,y,z),p);
  }
  function ring(m,p,r,t,s=24,n=6) {
    add(m,new THREE.TorusGeometry(r,t,n,s),p);
  }
  return {add,flush,box,rod,tube,sphere,ring};
}

// Three-metre painter's stage. The open working edge and wall rollers face -Z.
// Mount the two shackle eyes at y=2.49 m, x=±1.285 m. The cradle starts at y=0.
export const view=[.468,.44,1];
const half=1.285, blockY=1.377, headY=2.222;
const stroke=.415;
const radius=.09, lane=.039;
const leftAndRight=[-1,1];

export function setState(root,active) {
  const lift=active?stroke:0;
  root.getObjectByName('Cleaning cradle').position.y=lift;
  for (const name of ['Port','Starboard']) {
    for(let i=0;i<4;i++){
      const line=root.getObjectByName(name+' fall '+i);
      const {top,foot}=line.userData;
      const upper=V(...top), lower=V(...foot).add(V(0,lift));
      const axis=upper.clone().sub(lower);
      line.scale.y=axis.length();
      line.quaternion.setFromUnitVectors(V(0,1),axis.normalize());
      line.position.copy(lower);
    }
    const roller=root.getObjectByName(name+' wall buffer');
    roller.rotation.x=-lift/.067;
  }
  root.updateMatrixWorld(true);
}

export function createProp() {
  const root=group('Suspended facade washing stage');
  const cradle=group('Cleaning cradle',root);
  const {add,flush,box,rod,tube,sphere,ring}=workbench();
  const oak=material('Oiled oak deck',0xb06b38,.025,.59),
    honey=material('Sunlit ash rails',0xd49752,.035,.47),
    plank=material('Amber fir boards',0xbe8149,.035,.59),
    endgrain=material('Dark oak end grain',0x85502d,.025,.62),
    red=material('Oxide red safety enamel',0xae4026,.34,.39),
    ox=material('Dark oxide paint',0x712f25,.42,.46),
    teal=material('Bottle green ironwork',0x285d5d,.39,.36),
    iron=material('Blackened forging steel',0x35454b,.68,.41),
    steel=material('Worn galvanized steel',0x9eacab,.69,.39),
    zinc=material('Shadowed zinc',0x63777b,.67,.41),
    brass=material('Bronze pins',0xd09a4c,.69,.31),
    hemp=material('Golden manila rope',0xc59655,.035,.74),
    lash=material('Tarred hemp whipping',0x795134,.03,.67),
    white=material('Ivory marine enamel',0xe2d5af,.21,.42),
    rubber=material('Natural black rubber',0x343433,.02,.67);
  const bolt=(x,y,z,s,r=.013)=>rod(brass,V(x,y,z),V(x,y,z+.012*s),r,r*.9,6);
  const bearing=(x,y,z,s,r=.013)=>rod(brass,V(x,y,z),V(x+.013*s,y,z),r,r*.95,6);
  const post=(m,x,z,a,b,r,n=10)=>rod(m,V(x,a,z),V(x,b,z),r,r,n);

  // Staggered deck grain on both faces and three through-bolted cross bearers.
  for (let i=0;i<5;i++){
    const z=(i-2)*.152;
    box([oak,plank,honey,oak,plank][i],V(0,.102,z),2.957,.072,.148,.007);
    for(let j=0;j<5;j++){
      const x=-1.4+((i*83+j*59)%220)*.01;
      const l=.115+.157*(1+Math.sin(i*8.16+j*4.2));
      const offset=z-.05+.024*j;
      for(const y of [.066,.138])
        box(j%3?endgrain:honey,V(x+l*.5,y,offset),l,.001,.0028);
    }
    for(const x of [-half,0,half])post(iron,x,z,.136,.143,.012,6);
  }
  for (const x of [-half,0,half]){
    box(iron,V(x,.034),.108,.068,.871,.009);
    box(teal,V(x,.026),.118,.045,.887,.005);
    for(const s of leftAndRight) {
      bolt(x,.029,s*.444,s,.016);
      post(brass,x,s*.272,0,.009,.017,6);
    }
  }
  for(const s of leftAndRight){
    box(oak,V(0,.164,s*.402),2.986,.191,.052,.007);
    box(honey,V(0,.256,s*.402),2.994,.024,.055,.005);
    box(iron,V(0,.081,s*.431),3.007,.023,.015,.003);
    for(const y of [.115,.146,.198,.222]){
      const f=Math.cos(y*271);
      box(y>.159?endgrain:plank,V(.74*f,y,s*.4284),1.1+f*.268,.0025,.001);
    }
    for (const x of [-1.456,-.63,.63,1.456]) {
      box(teal,V(x,.168,s*.429),.062,.205,.017,.004);
      for(const y of [.113,.225])bolt(x,y,s*.438,s);
    }
  }
  for(const s of leftAndRight) {
    const x=s*1.458;
    box(plank,V(x,.18),.05,.155,.764,.005);
    box(endgrain,V(x,.248),.052,.032,.773);
    for(const f of leftAndRight){
      box(teal,V(x+s*.027,.166,f*.356),.011,.184,.105);
      for(const y of [.112,.221])bearing(x+s*.032,y,f*.342,s);
    }
  }

  // Street-side guard, rear wheels to keep the wood clear of window mouldings.
  box(honey,V(0,.994,.41),2.962,.074,.073,.016);
  box(oak,V(0,.972,.444),2.95,.011,.009);
  const uprights=[-half,-.417,.417,half];
  for(const x of uprights){
    box(teal,V(x,.615,.421),.056,.769,.049,.006);
    box(iron,V(x,.954,.412),.077,.055,.083,.008);
    box(teal,V(x,1.003,.407),.081,.072,.094,.005);
    for(const y of [.339,.593,.847]){
      box(y===.593?iron:white,V(x,y,.42),.058,.047,.054);
    }
    for(const y of [.332,.59,1.006])bolt(x,y,.454,1,.014);
  }
  for(let i=1;i<uprights.length;i++) {
    const a=uprights[i-1],b=uprights[i];
    tube(hemp,[V(a,.587,.42),V(a+.213,.542,.43),V((a+b)/2,.528,.425),
      V(b-.213,.541,.418),V(b,.587,.42)],.016,13,7);
    rod(lash,V(a,.591,.42),V(a+.074,.57,.425),.021);
    rod(lash,V(b,.591,.42),V(b-.074,.57,.42),.021);
  }
  for(const s of leftAndRight) {
    const x=s*1.002;
    for (const k of leftAndRight){
      box(iron,V(x+k*.093,.189,-.468),.028,.071,.188,.007);
      bearing(x+k*.105,.189,-.534,k,.018);
    }
    rod(steel,V(x-.12,.189,-.534),V(x+.12,.189,-.534),.023);
    const roller=group((s===-1?'Port':'Starboard')+' wall buffer',cradle,V(x,.189,-.534));
    const kit=workbench();
    kit.rod(rubber,V(-.073),V(.073),.067,.067,20);
    for (const k of leftAndRight)kit.rod(zinc,V(k*.062),V(k*.081),.06,.047,16);
    kit.flush(roller);
  }

  function strap(m,a,b,w,t) {
    const g=new RoundedBoxGeometry(w,a.distanceTo(b),t,1,.005);
    g.rotateX(Math.atan2(b.z-a.z,b.y-a.y));
    add(m,g,a.clone().lerp(b,.5));
  }
  for(const s of leftAndRight) {
    const x=s*half;
    // Red stirrups pass underneath the bed and rise to forged lifting bails.
    for (const k of leftAndRight){
      const foot=V(x,.04,k*.454), knee=V(x,.779,k*.454),top=V(x,1.122,0);
      strap(red,foot,knee,.088,.034);
      strap(red,knee,top,.085,.034);
      box(ox,V(x,.072,k*.444),.108,.089,.063,.008);
      box(ox,knee,.098,.096,.061,.007);
      for(const y of [.072,.207,.781])bolt(x,y,k*(y===.207?.47:.482),k,.019);
      for(const q of [.31,.405]){
        const b=knee.clone().lerp(top,q),a=knee.clone().lerp(top,q-.052);
        strap(white,a,b,.089,.038);
      }
      strap(iron,V(x,.304,k*.452),V(x,.138,k*.256),.028,.018);
      rod(steel,V(x,.208,k*.371),V(x-s*.287,.133,k*.291),.008);
    }
    box(ox,V(x,1.098),.108,.081,.137,.011);
    ring(iron,V(x,1.174,0),.069,.018,20);
    rod(brass,V(x,1.116,-.088),V(x,1.116,.088),.02);
    // The tail runs to a two horn belaying cleat on the street-side edge.
    const cleat=x-s*.117;
    box(iron,V(cleat,.985,.448),.075,.062,.044,.008);
    rod(iron,V(cleat,.986,.452),V(cleat,.986,.512),.019);
    rod(brass,V(cleat-.084,.986,.514),V(cleat+.084,.986,.514),.016);
    for(let j=0;j<3;j++){
      ring(hemp,V(cleat,.986,.471+j*.014),.028,.009,16,5);
    }
  }

  // A clipped brass window squeegee and a galvanised wash pail on its own hanger.
  const base=V(-.732,.144,.334),tool=V(-.452,1.496,.334);
  rod(honey,base,tool,.02,.017);
  rod(brass,base.clone().lerp(tool,.91),tool,.022,.021,12);
  rod(iron,base,base.clone().lerp(tool,.049),.023);
  box(teal,V(-.557,.991,.345),.092,.058,.089,.007);
  box(brass,V(-.557,.991,.302),.041,.06,.016,.004);
  box(brass,tool,.418,.053,.042,.008,-.2042);
  box(rubber,tool.clone().add(V(.008,.039,0)),.44,.042,.024,.003,-.2042);
  for(const x of [-.165,-.048,.048,.165])bolt(tool.x+x,tool.y-x*.207,.356,1,.009);

  const hook=.679, z=.612;
  tube(iron,[V(hook,.952,.376),V(hook,1.048,.378),V(hook,1.052,.441),
    V(hook,1.032,.57),V(hook,.982,z),V(hook,.94,z),V(hook,.935,z+.029),V(hook,.978,z+.045)],.012,20,7);
  rod(iron,V(hook,.969,.421),V(hook,1.023,.584),.011);
  const bucket=group('Swinging zinc wash pail',cradle,V(hook,.945,z));
  const pail=workbench();
  const shell=[[.002,-.521],[.119,-.521],[.123,-.514],[.165,-.24],[.16,-.23],[.153,-.242],[.113,-.5],[.002,-.5]];
  pail.add(steel,new THREE.LatheGeometry(shell.map(([r,h])=>new THREE.Vector2(r,h)),32));
  pail.rod(zinc,V(0,-.52),V(0,-.499),.114,.114,28);
  pail.rod(teal,V(0,-.432),V(0,-.343),.138,.152,32,true);
  for (const [h,r,m,t] of [[-.513,.121,zinc,.008],[-.429,.138,brass,.004],[-.346,.152,brass,.004],[-.241,.162,steel,.011]]){
    pail.add(m,new THREE.TorusGeometry(r,t,6,28).rotateX(pi/2),V(0,h));
  }
  for (const s of leftAndRight) {
    pail.box(zinc,V(s*.164,-.258),.021,.078,.061,.005);
    pail.rod(brass,V(s*.165,-.235),V(s*.187,-.235),.016);
  }
  pail.tube(iron,[V(-.174,-.235),V(-.18,-.12),V(-.118,-.03),V(0,.009),V(.118,-.03),
    V(.18,-.12),V(.174,-.235)],.0075,28,7);
  pail.flush(bucket);

  // Spare fall is flemished in long turns over the port cleat.
  for(let i=0;i<5;i++) {
    const pts=[],x=-half+.126;
    for(let j=0;j<=24;j++){
      const a=tau*j/24;
      pts.push(V(x+(.073+.006*i)*Math.sin(a)+.024*i,.706+(.268-.005*i)*Math.cos(a),
        .476+.012*i+.004*Math.sin(3*a)));
    }
    tube(hemp,pts,.012,28,6);
  }
  box(lash,V(-half+.172,.845,.497),.236,.045,.101,.019);
  tube(hemp,[V(-half+.105,.979,.499),V(-half+.158,.961,.504),V(-half+.199,.937,.52),
    V(-half+.19,.847,.513)],.012,9,6);
  tube(hemp,[V(half-.117,.978,.498),V(half-.066,.917,.492),V(half-.106,.83,.476),
    V(half-.211,.731,.456),V(half-.218,.565,.466),V(half-.267,.519,.431)],.012,15,6);
  flush(cradle);

  // Twin wooden head blocks reeved 3:1 to one angled travelling sheave per side.
  function wheel(x,y,z,r) {
    rod(iron,V(x,y,z-.024),V(x,y,z+.024),r*.87,r*.87,20);
    for(const s of leftAndRight)
      rod(brass,V(x,y,z+s*.022),V(x,y,z+s*.033),r*.97,r*.97,20);
  }
  function cheek(x,y,z,f) {
    box(oak,V(x,y,z),.152,.275,.037,.017);
    box(iron,V(x,y,z+f*.019),.055,.288,.018,.007);
    for(const k of leftAndRight){
      box(endgrain,V(x+k*.056,y,z+.018*f),.012,.185,.005);
      bolt(x,y+k*.102,z+f*.026,f,.014);
    }
    rod(brass,V(x,y,z+.024*f),V(x,y,z+.049*f),.035,.031,12);
    bolt(x,y,z+.049*f,f,.017);
  }
  function arc(x,y,z,r,a) {
    add(hemp,new THREE.TorusGeometry(r,.012,7,18,pi).rotateZ(a),V(x,y,z));
  }
  for(const s of leftAndRight){
    const x=s*half,name=s<0?'Port':'Starboard';
    const head=group(name+' overhead tackle',root,V(x,headY));
    for(const f of leftAndRight) {
      wheel(0,0,f*lane,radius);
      cheek(0,0,f*(lane+.055),f);
      arc(0,0,f*lane,radius,0);
    }
    rod(zinc,V(0,.119,-.106),V(0,.119,.106),.021);
    post(iron,0,0,.12,.202,.027);
    post(brass,0,0,.156,.186,.043);
    ring(iron,V(0,.269),.085,.022,26,8);
    flush(head);

    const lower=group(name+' running block',cradle,V(x,blockY));
    lower.rotation.y=-s*Math.atan(lane/radius);
    const r=Math.hypot(radius,lane);
    wheel(0,0,0,r);
    arc(0,0,0,r,pi);
    for(const f of leftAndRight)cheek(0,0,f*.055,f);
    post(iron,0,0,-.17,-.118,.027);
    rod(steel,V(0,-.143,-.073),V(0,-.143,.073),.023);
    post(brass,0,0,-.173,-.151,.033);
    flush(lower);
    const dead=V(x+s*radius,blockY+.071,-lane);
    rod(iron,V(x,blockY+.086,-.053),dead,.019);
    post(lash,dead.x,dead.z,dead.y-.009,dead.y+.061,.019);
    flush(cradle);
    const paths=[
      [V(x+s*radius,headY,-lane),dead],
      [V(x-s*radius,headY,-lane),V(x-s*radius,blockY,-lane)],
      [V(x+s*radius,headY,lane),V(x+s*radius,blockY,lane)],
      [V(x-s*radius,headY,lane),V(x-s*.117,.986,.494)]
    ];
    for(let i=0;i<paths.length;i++){
      const [a,b]=paths[i];
      const line=group(name+' fall '+i,root);
      line.userData={top:a.toArray(),foot:b.toArray()};
      rod(hemp,V(),V(0,1),.012,.012,8,true);
      flush(line);
    }
  }
  setState(root,false);
  return root;
}
