import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A parlor wood burner. The mica sits behind the cast door's protective grille.
export const view = [.53,.31,1];

export function createProp() {
  const stove = new THREE.Group();
  stove.name = 'Four-footed parlor stove';
  const pi = Math.PI;
  function finish(name, color, metalness=.57, roughness=.48) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const iron = finish('Blue stove polish',0x33444b);
  const rubbed = finish('Burnished cast edge',0x5b6e73,.64,.38);
  const barrel = finish('Petrol vitreous stove enamel',0x275153,.36,.33);
  const black = finish('Heat blackened iron',0x23292d,.46,.69);
  const soot = finish('Carbon in recesses',0x12151a,.05,.97);
  const brass = finish('Old brass beading',0xb6894d,.72,.34);
  const gilt = finish('Polished brass latch',0xe6b767,.75,.27);
  const walnut = finish('Oiled turned walnut',0x87472b,.1,.43);
  const rust = finish('Tempered brown flue iron',0x715446,.63,.53);
  function add(geo,mat,x=0,y=0,z=0,parent=stove){
    const m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z); parent.add(m); return m;
  }
  function lathe(points,mat,x=0,z=0,n=48,parent=stove) {
    return add(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n),mat,x,0,z,parent);
  }
  function rim(r,y,radius,mat,x=0,z=0,n=48) {
    const o=add(new THREE.TorusGeometry(r,radius,6,n),mat,x,y,z);
    o.rotation.x=pi/2; return o;
  }
  function box(x,y,z,w,h,d,r,mat) {
    return add(new RoundedBoxGeometry(w,h,d,1,r),mat,x,y,z);
  }
  function rod(a,b,r,mat,r2=r,n=12,parent=stove){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b);
    const o=add(new THREE.CylinderGeometry(r2,r,p.distanceTo(q),n),mat,0,0,0,parent);
    o.position.addVectors(p,q).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.sub(p).normalize()); return o;
  }
  function bead(x,y,z,r,mat,sy=1,sz=1,parent=stove){
    const o=add(new THREE.SphereGeometry(r,10,6),mat,x,y,z,parent);
    o.scale.set(1,sy,sz); return o;
  }
  function trace(pts,r,mat,segments=16,parent=stove) {
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    return add(new THREE.TubeGeometry(curve,segments,r,6),mat,0,0,0,parent);
  }
  function relief(points,z,depth,bevel,mat,parent=stove) {
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    return add(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:1}),mat,0,0,z,parent);
  }
  function around(angle) {
    const g=new THREE.Group(); g.rotation.y=angle; stove.add(g); return g;
  }

  // Curved cabriole feet with a reinforcing web and a rolled toe.
  for(let i=0;i<4;i++) {
    const g=around(pi/4+i*pi/2);
    const web=new THREE.Group(); web.rotation.y=-pi/2; g.add(web);
    relief([[.154,.17],[.248,.17],[.25,.14],[.239,.1],[.252,.066],
      [.282,.041],[.28,.022],[.219,.023],[.211,.058],[.207,.09],[.181,.125]],
      -.024,.048,.006,iron,web);
    lathe([[0,0],[.04,0],[.043,.008],[.04,.021],[.033,.03],[0,.03]],
      rubbed,0,.251,16,g);
    trace([[0,.162,.251],[0,.111,.242],[0,.076,.251],[0,.041,.281]],
      .012,rubbed,10,g);
    bead(0,.141,.251,.018,brass,1,.5,g);
  }
  lathe([[0,.151],[.246,.151],[.268,.161],[.278,.172],[.278,.184],[.267,.19],
    [.247,.201],[.247,.32],[.259,.331],[.26,.348],[0,.348]],iron);
  rim(.27,.183,.006,rubbed);
  rim(.249,.207,.004,brass);
  lathe([[.228,.322],[.269,.339],[.287,.36],[.3,.397],[.31,.456],
    [.313,.503],[.308,.556],[.293,.622],[.27,.695],[.256,.74],
    [.255,.773],[.265,.797],[.279,.811]],barrel);
  lathe([[.242,.32],[.272,.328],[.29,.343],[.304,.348],[.309,.36],
    [.305,.37],[.291,.375],[.29,.383]],iron);
  rim(.307,.362,.006,brass);
  rim(.262,.728,.005,rubbed);
  // Raised vertical reeds drawn along the swell of the firebox, including the back.
  for(let i=3;i<=17;i++){
    const g=around(i*pi/10);
    const row=[[0,.385,.296],[0,.45,.31],[0,.508,.313],[0,.568,.305],
      [0,.626,.292],[0,.695,.27],[0,.727,.26]];
    trace(row,.009,iron,11,g);
    trace([[0,.4,.309],[0,.5,.322],[0,.566,.315],[0,.66,.29],[0,.712,.274]],
      .0026,rubbed,9,g);
    bead(0,.761,.255,.013,brass,1,.48,g);
  }

  // The projecting ash ledge, the cleanout and its sliding draft register.
  box(0,.182,.283,.405,.023,.21,.011,iron);
  box(0,.193,.382,.4,.016,.014,.006,rubbed);
  for(const s of [-1,1]) box(.194*s,.194,.285,.015,.019,.2,.006,rubbed);
  box(0,.266,.228,.329,.124,.098,.016,black);
  box(0,.267,.278,.311,.111,.024,.011,rubbed);
  box(0,.267,.29,.292,.095,.016,.008,iron);
  box(-.013,.266,.298,.196,.057,.012,.006,black);
  for(let i=0;i<7;i++) {
    box(-.087+i*.024,.266,.306,.011,.039,.008,.004,soot);
  }
  for(const y of [.234,.298])rod([-.12,y,.306],[.094,y,.306],.005,brass);
  rod([.05,.264,.303],[.05,.264,.327],.008,brass);
  bead(.05,.264,.328,.014,gilt);
  for(const s of [-1,1])bead(.129*s,.266,.297,.01,brass,1,.6);

  // Each course steps back independently into the curved body.
  function arch(w,b,shoulder,rise){
    const p=[[-w,b],[w,b]];
    for(let i=0;i<=18;i++)p.push([w*Math.cos(pi*i/18),shoulder+rise*Math.sin(pi*i/18)]);
    return p;
  }
  relief(arch(.177,.387,.607,.134),.179,.12,.008,black);
  relief(arch(.183,.387,.607,.134),.295,.02,.006,rubbed);
  relief(arch(.17,.394,.605,.124),.317,.012,.005,iron);
  relief(arch(.144,.426,.602,.101),.33,.005,.004,brass);
  relief(arch(.137,.434,.597,.099),.338,.005,.003,black);

  // Bake a gentle ember gradient into the vertices behind the dark mica bars.
  const positions=[],colors=[],indices=[];
  const mx=36,my=24;
  const cold=new THREE.Color(0x401915),hot=new THREE.Color(0xe25115),core=new THREE.Color(0xffd65a);
  for(let j=0;j<=my;j++) for(let i=0;i<=mx;i++){
    const u=i/mx,v=j/my,a=u*2-1;
    const x=.129*a,y=.442+(.151+.091*Math.sqrt(1-a*a))*v;
    const f=.49+.11*Math.sin(20*u+v*3)+.09*Math.cos(u*37-v*5)+.22*Math.cos(13*u+v);
    const t=THREE.MathUtils.clamp(.53+(f-v)*1.8-.32*a*a+Math.sin(u*61+v*27)*.045,0,1);
    const c=cold.clone().lerp(hot,Math.min(1,t*1.9)).lerp(core,Math.max(0,t*2-1));
    positions.push(x,y,.3475); colors.push(c.r,c.g,c.b);
    if(i<mx&&j<my) { const k=j*(mx+1)+i;indices.push(k,k+1,k+mx+1,k+1,k+mx+2,k+mx+1); }
  }
  const mica=new THREE.BufferGeometry();
  mica.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  mica.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  mica.setIndex(indices); mica.computeVertexNormals();
  const warm=finish('Fire seen through amber mica',0xffffff,.01,.93); warm.vertexColors=true;
  warm.emissive.setHex(0x672005); add(mica,warm);
  const char=finish('Split charred oak',0x44231d,.1,.88);
  const ember=finish('Coal red fracture',0xc33712,.07,.9);
  ember.emissive.setHex(0x982607);
  relief([[-.13,.441],[-.13,.479],[-.11,.483],[-.078,.478],[-.058,.481],[.017,.46],
    [.026,.441]],.3479,.0003,0,char);
  relief([[-.098,.441],[-.094,.451],[.08,.48],[.119,.476],[.13,.458],[.13,.441]],.3483,.0003,0,soot);
  relief([[-.085,.445],[.059,.472],[.08,.47],[.041,.467]],.3488,.0001,0,ember);
  relief([[-.123,.472],[-.098,.474],[-.057,.465],[-.061,.462]],.3488,.0001,0,ember);
  for(let i=-2;i<=2;i++){
    const x=.045*i;
    const y=.597+.099*Math.sqrt(1-(x/.137)**2);
    rod([x,.432,.346],[x,y,.346],.0075,iron,.006,8);
  }
  for(const y of [.487,.585])box(0,y,.349,.271,.012,.012,.004,iron);
  for(const s of [-1,1]){
    trace([[0,.59,.35],[s*.025,.625,.35],[s*.048,.64,.35],[s*.084,.65,.35]],.005,iron,10);
    box(-.165,.538+.081*s,.33,.052,.04,.026,.006,iron);
    rod([-.186,.501+.081*s,.331],[-.186,.575+.081*s,.331],.014,rubbed);
    for(const e of [-1,1])bead(-.186,.538+.081*s+.039*e,.331,.012,brass,.55);
    bead(-.15,.538+.081*s,.345,.007,brass,1,.5);
  }
  rod([.159,.531,.322],[.159,.531,.368],.022,brass);
  bead(.159,.531,.368,.019,gilt,1,.48);
  rod([.159,.531,.362],[.216,.567,.37],.011,gilt,.009);
  const grip=lathe([[.01,0],[.015,.009],[.015,.022],[.012,.03],[.016,.065],
    [.02,.085],[.019,.098],[.014,.108],[0,.108]],walnut,0,0,16);
  grip.rotation.z=-1.2;grip.position.set(.21,.563,.37);
  rod([.208,.563,.37],[.225,.569,.37],.016,brass);
  bead(.313,.603,.37,.009,gilt);

  // Turned warming plate, removable lift-out lid and an open stovepipe.
  lathe([[.251,.771],[.271,.78],[.274,.798],[.299,.815],[.317,.822],
    [.324,.832],[.324,.854],[.313,.862],[0,.862]],iron);
  rim(.279,.804,.005,brass);rim(.319,.854,.006,rubbed);
  lathe([[0,.86],[.302,.86],[.302,.868],[.295,.872],[0,.872]],black);
  rod([0,.872,.092],[0,.876,.092],.174,soot,.174,48);
  rod([0,.876,.092],[0,.881,.092],.166,rubbed,.163,48);
  rod([0,.881,.092],[0,.882,.092],.151,iron,.151,48);
  box(0,.883,.173,.054,.006,.019,.003,soot);
  const z=-.173;
  lathe([[.075,.87],[.116,.87],[.119,.884],[.108,.896],[.092,.899],
    [.089,.931],[.073,.936]],iron,0,z,36);
  rim(.092,.925,.0055,brass,0,z,32);
  lathe([[.079,.927],[.079,1.161],[.083,1.17],[.082,1.201],[.074,1.201],
    [.073,1.174],[.071,.93],[0,.93]],black,0,z,36);
  rim(.08,1.192,.0035,rubbed,0,z,36);
  rim(.08,.952,.0035,rust,0,z,36);
  box(-.046,1.061,z+.063,.009,.21,.008,.003,iron);
  rod([-.09,1.034,z],[.127,1.034,z],.007,rust);
  rod([.078,1.034,z],[.095,1.034,z],.015,brass,.015,6);
  const damper=add(new THREE.TorusGeometry(.027,.005,6,16),brass,.142,1.034,z);
  damper.scale.y=.52;damper.rotation.z=.36;
  return stove;
}
