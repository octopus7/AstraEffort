import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.545,.58,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tau=2*Math.PI;

export function createProp(){
  const root=new THREE.Group();
  root.name='Pumping station | hand-raked intake screen';
  const up=V(0,1,0), parts=new Map();
  let parent=root;
  function moving(name,pivot){
    const g=new THREE.Group();
    g.name=name;
    g.position.copy(pivot);
    root.add(g);parent=g;
    return g;
  }
  function finish(name,color,metalness=.48,roughness=.44){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  function put(g,m,p,along){
    if(along)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,along));
    if(p)g.translate(p.x,p.y,p.z);
    const key=parent.name+' / '+m.name;
    if(!parts.has(key))parts.set(key,{target:parent,material:m,shapes:[]});
    parts.get(key).shapes.push(g.index?g.toNonIndexed():g);
  }
  function block(x,y,z,w,h,d,r,m){
    put(new RoundedBoxGeometry(w,h,d,1,r),m,V(x,y,z));
  }
  function shaft(a,b,r,m,n=12,r2=r){
    const delta=b.clone().sub(a);
    put(new THREE.CylinderGeometry(r2,r,delta.length(),n),m,a.clone().lerp(b,.5),delta.normalize());
  }
  function curve(points,r,m,steps=16,n=8){
    const path=new THREE.CatmullRomCurve3(points);
    put(new THREE.TubeGeometry(path,steps,r,n,false),m);
  }

  const green=finish('Deep green ironwork',0x295754,.51,.43),
    teal=finish('Worn teal channels',0x427872,.43,.45),
    rail=finish('Galvanized screen bars',0x718388,.67,.46),
    dull=finish('Passivated screen bars',0x62767a,.62,.48),
    black=finish('Blued steel',0x34434b,.59,.5),
    silver=finish('Bright bearing steel',0xadb4ae,.69,.36),
    brass=finish('Grease cup brass',0xd4a05b,.68,.35),
    gun=finish('Aged bronze',0x90603a,.62,.45),
    red=finish('Red oxide rake',0xa7452c,.43,.46),
    orange=finish('Vermilion ironwork',0xcb5834,.37,.37),
    rope=finish('Tarred hemp',0xc09c64,.04,.84),
    timber=finish('Chestnut handle',0x915338,.08,.55),
    bark=finish('Waterlogged twigs',0x765132,.01,.87),
    leaves=finish('Ochre leaf litter',0xb28338,.01,.84),
    reed=finish('Olive reed blades',0x73733b,.01,.9);
  const X=V(1,0,0),Z=V(0,0,1);
  const foot=.119,angle=-.45,L=2.38;
  const shift=V(0,foot,-Math.sin(angle)*L*.5);
  const installed=p=>p.clone().applyAxisAngle(X,angle).add(shift);
  function bolt(p,a,r=.019,m=brass){
    shaft(p.clone().addScaledVector(a,-r*.31),p.clone().addScaledVector(a,r*.29),r*1.39,black,10);
    shaft(p.clone().addScaledVector(a,r*.27),p.clone().addScaledVector(a,r*1.05),r,m,6);
  }
  function bar(a,b,w,d,r,m){
    const axis=b.clone().sub(a);
    put(new RoundedBoxGeometry(w,axis.length(),d,1,r),m,a.clone().lerp(b,.5),axis.normalize());
  }
  function axle(x,len,y,z,r,m,n=16,r2=r){
    shaft(V(x-len*.5,y,z),V(x+len*.5,y,z),r,m,n,r2);
  }
  function wheel(x,y,z,r,t,m,n=32){
    put(new THREE.TorusGeometry(r,t,7,n).rotateY(Math.PI/2),m,V(x,y,z));
  }

  // Independent anchor shoes bolt to the two cheeks of the intake channel.
  for(const side of [-1,1]){
    const x=side*.784;
    for(const z of [shift.z,-.69]){
      block(x,.041,z,.262,.082,.365,.016,black);
      block(x,.091,z,.191,.05,.217,.01,green);
      for(const d of [-1,1])bolt(V(x,.082,z+d*.143),up,.024,silver);
    }
    const top=installed(V(x,2.058,-.044));
    const heel=V(x,.071,-.69);
    bar(heel,top,.086,.106,.009,green);
    bar(heel.clone().add(V(.044*side,0,0)),top.clone().add(V(.044*side,0,0)),.024,.132,.005,teal);
    const rear=heel.clone().lerp(top,.345);
    const front=installed(V(x,.637,-.038));
    bar(rear,front,.073,.058,.006,green);
    bar(V(x,.147,-.68),installed(V(x,.574,-.041)),.047,.044,.006,black);
    for(const p of [rear,front,top]){
      axle(x,.147,p.y,p.z,.038,black,12);
      bolt(p.clone().addScaledVector(X,side*.073),V(side,0,0),.025);
    }
  }
  block(0,.359,-.652,1.565,.082,.067,.009,green);

  // The local Y direction is the rake's track. Screen bars are 67 mm apart.
  const rack=moving('Inclined rack',V(0,0,0));
  for(let i=-10;i<=10;i++){
    const x=.067*i;
    block(x,1.165,-.032,.021,2.232,.038,.004,i%3?rail:dull);
  }
  for(const t of [.094,.709,1.351,2.067,2.271]){
    block(0,t,-.08,1.521,.071,.067,.009,black);
    block(0,t-.018,-.116,1.49,.03,.017,.005,teal);
  }
  block(0,.064,.001,1.659,.104,.118,.01,green);
  block(0,.066,.067,1.602,.044,.02,.005,teal);
  block(0,2.235,-.019,1.628,.125,.154,.015,green);
  block(0,2.236,.062,1.546,.047,.024,.005,teal);
  for(const x of [-.644,-.345,0,.345,.644]){
    bolt(V(x,.067,.078),Z,.015);
    bolt(V(x,2.236,.076),Z,.016);
  }
  const ay=2.315,az=.149,rr=.094;
  for(const side of [-1,1]){
    const x=.784*side;
    block(x,L*.5,0,.119,L,.166,.013,green);
    for(const s of [-1,1])block(x,L*.5,.083*s,.157,L,.037,.008,teal);
    block(x-side*.048,1.159,.106,.027,2.199,.022,.005,silver);
    for(const y of [.122,.709,1.351,2.066]){
      block(x,y,0,.132,.14,.175,.01,green);
      bolt(V(x+side*.024,y,.102),Z,.021);
      bolt(V(x+side*.065,y,0),V(side,0,0),.018,silver);
    }
    // Pillow blocks and caps with a split line and oil cups.
    block(x,2.288,.099,.157,.224,.22,.023,green);
    axle(x,.19,ay,az,.089,black,24);
    axle(x,.201,ay,az,.063,gun,20);
    block(x,2.373,.132,.167,.083,.201,.022,teal);
    shaft(V(x,2.408,.152),V(x,2.441,.152),.023,gun);
    shaft(V(x,2.435,.152),V(x,2.464,.152),.033,brass,12,.036);
    bolt(V(x,2.245,.209),Z,.019);
    bolt(V(x,2.365,.232),Z,.019);
  }

  // Bronze pawl locks the ratchet against reverse travel.
  axle(.91,.073,2.138,.059,.04,black);
  shaft(V(.905,2.14,.059),V(.905,2.186,.142),.023,gun,8,.016);
  axle(.945,.031,2.138,.059,.025,brass,6);
  const winch=moving('Haul spindle',V(0,ay,az));
  axle(0,1.974,ay,az,.039,silver,16);
  axle(-.919,.063,ay,az,.054,gun,8);
  for(const s of [-1,1]){
    const x=.528*s;
    axle(x,.219,ay,az,.081,black,24);
    for(const k of [-1,1]){
      axle(x+k*.103,.029,ay,az,.12,red,24);
      axle(x+k*.124,.025,ay,az,.071,gun,12);
    }
    const turns=7;
    const helix=[];
    for(let j=0;j<=turns*12;j++){
      const a=tau*j/12;
      helix.push(V(x-.08+.16*j/(turns*12),ay+Math.sin(a)*rr,az+Math.cos(a)*rr));
    }
    curve(helix,.012,rope,turns*12,6);
    axle(.362*s,.044,ay,az,.055,gun,10);
  }
  // Cast side wheel with a positive ratchet, raised rim and wooden turning grip.
  axle(.91,.03,ay,az,.117,gun,24);
  for(let i=0;i<14;i++){
    const a=i*tau/14;
    put(new THREE.BoxGeometry(.031,.037,.032).rotateX(a+.18),gun,V(.91,ay+.124*Math.cos(a),az+.124*Math.sin(a)));
  }
  axle(1.015,.113,ay,az,.07,red);
  wheel(1.026,ay,az,.247,.025,orange,36);
  wheel(1.045,ay,az,.247,.008,red,36);
  for(let i=0;i<5;i++){
    const a=tau*i/5+.46;
    shaft(V(1.016,ay+.055*Math.cos(a),az+.055*Math.sin(a)),V(1.026,ay+.247*Math.cos(a),az+.247*Math.sin(a)),.021,red,8,.015);
  }
  axle(1.079,.029,ay,az,.042,brass,6);
  const knobY=ay+.247*Math.cos(.46),knobZ=az+.247*Math.sin(.46);
  axle(1.072,.102,knobY,knobZ,.018,gun);
  axle(1.156,.134,knobY,knobZ,.023,timber,12,.029);
  axle(1.222,.022,knobY,knobZ,.03,brass);

  const low=.448,ropeEnd=low+.158;
  const cables=moving('Hoist lines',V(0,ay,az+rr));
  for(const s of [-1,1]){
    const x=.528*s;
    shaft(V(x,ropeEnd,az+rr),V(x,ay,az+rr),.012,rope,10);
  }
  const rake=moving('Travelling comb',V(0,low,0));
  // The curved steel fingers reach between the bars to lift flotsam.
  for(let j=-10;j<10;j++){
    const x=.067*(j+.5);
    const pts=[[-.033,.028],[.016,-.001],[.168,-.021],[.252,.002],[.304,.048]];
    curve(pts.map(([z,y])=>V(x,low+y,z)),.015,silver,7,7);
  }
  block(0,low+.034,.304,1.496,.113,.052,.012,red);
  block(0,low+.089,.306,1.518,.028,.062,.008,orange);
  block(0,low-.017,.311,1.491,.024,.054,.005,black);
  for(const x of [-.661,-.388,0,.388,.661])bolt(V(x,low+.035,.33),Z,.016,silver);
  for(const s of [-1,1]){
    const x=.73*s;
    block(x,low+.056,.203,.051,.178,.251,.012,red);
    block(x,low+.075,.107,.089,.216,.078,.012,black);
    for(const y of [low+.019,low+.135]){
      axle(x,.126,y,.138,.041,gun,14);
      bolt(V(x+s*.064,y,.138),V(s,0,0),.021);
    }
    const p=V(.528*s,low+.123,az+rr);
    put(new THREE.TorusGeometry(.039,.012,7,18),brass,p);
    block(p.x,low+.063,.269,.042,.081,.089,.008,gun);
    shaft(V(p.x,ropeEnd-.008,p.z),V(p.x,ropeEnd+.063,p.z),.02,gun,10);
  }

  // Broken reeds, leaves and twig forks caught in the comb.
  const twigs=[
    [[-.598,.047,.142],[-.412,.081,.151],[-.226,.111,.12],[.083,.246,.049],[.187,.304,.049]],
    [[-.233,.105,.125],[-.154,.256,.068],[-.119,.349,.055]],
    [[.242,.054,.223],[.344,.122,.146],[.494,.143,.134],[.633,.224,.041]],
    [[.348,.123,.145],[.321,.215,.07],[.353,.302,.045]]
  ];
  for(const t of twigs)curve(t.map(([x,y,z])=>V(x,low+y,z)),.011,bark,8,6);
  leaves.side=reed.side=THREE.DoubleSide;
  function blade(x,y,z,dx,dy,dz,w,m){
    const g=new THREE.PlaneGeometry(1,1,2,6),p=g.attributes.position;
    const d=V(dx,dy,dz),across=V(-dy,dx,0).normalize(),base=V(x,low+y,z);
    for(let i=0;i<p.count;i++){
      const t=(p.getY(i)+.5),u=p.getX(i)*2;
      const wt=(.05+.95*Math.sin(Math.PI*t))*w;
      const pt=base.clone().addScaledVector(d,t).addScaledVector(across,wt*(u+.32*Math.sin(4*t)));
      pt.z+=wt*(.47-.38*Math.abs(u));
      p.setXYZ(i,pt.x,pt.y,pt.z);
    }
    g.computeVertexNormals();put(g,m);
  }
  for(let i=0;i<18;i++){
    const cluster=i%3,dx=Math.sin(i*12.67)*.135;
    const x=[-.378,-.191,.433][cluster]+.096*Math.cos(i*7.97);
    blade(x,.046+.009*(i%5),.151+Math.sin(i)*.028,dx,.122+.09*Math.sin(i*3.8),-.093,
      .023+.017*Math.cos(i*6.9),i%4===0?leaves:reed);
  }

  // Consolidate the meshes within each independent mechanism.
  for(const {target,material,shapes} of parts.values()){
    const g=mergeGeometries(shapes),p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=.037*Math.sin(x*14-y*19+z*23)+.033*Math.cos(x*30+y*25-z*17);
      const b=.018*Math.sin(x*89-y*42-z*57);
      const f=(.957+a+b)*(.72+.28*THREE.MathUtils.smoothstep(y+.035*Math.cos(23*x),.025,.635));
      colors.push(f+b,f,f-b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const pivot=target.position;
    g.translate(-pivot.x,-pivot.y,-pivot.z);
    const mesh=new THREE.Mesh(g,material);
    mesh.name=target.name+' / '+material.name;
    target.add(mesh);
  }
  rack.add(winch,cables,rake);
  rack.position.copy(shift);rack.rotation.x=angle;
  return root;
}

export function setState(root,active){
  const lift=active?1.41:0;
  root.getObjectByName('Travelling comb').position.y=.448+lift;
  root.getObjectByName('Hoist lines').scale.y=1-lift/(2.315-.606);
  root.getObjectByName('Haul spindle').rotation.x=-lift/.094;
}
