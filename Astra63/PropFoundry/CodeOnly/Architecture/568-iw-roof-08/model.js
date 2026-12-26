import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.58,.765,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tau=2*Math.PI;

export function createProp(){
  const root=new THREE.Group();
  root.name='Rooftop access hatch';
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

  // Clear opening 1.25 X by .90 Z. Centre the apron at the roof cut, y=0.
  // The level curb fits a 2 x 2 m bay. For a sloped panel rotate +30° around X.
  const frame=finish('Deep teal painted oak',0x255052,.14,.59),
    pine=finish('Faded teal boards',0x346565,.13,.56),
    weather=finish('Weathered painted boards',0x3b6864,.14,.6),
    oak=finish('Varnished oak lining',0xad7644,.05,.63),
    iron=finish('Blued hinge iron',0x364750,.62,.45),
    edge=finish('Weathered galvanized steel',0x758587,.6,.45),
    silver=finish('Worn zinc edges',0xaeb5ab,.69,.36),
    oxide=finish('Red oxide primer',0x913925,.42,.48),
    cap=finish('Burnt vermilion tin',0xba5036,.42,.4),
    seam=finish('Copper red folded seams',0xd56b43,.52,.37),
    brass=finish('Polished latch brass',0xe0a652,.71,.34),
    bronze=finish('Darkened brass',0x946038,.61,.39),
    tar=finish('Tarred felt sealing strips',0x27333a,.03,.83);
  function rim(y,x,z,t,h,r,m){
    for(const s of [-1,1]){
      block(0,y,s*(z-t/2),x*2,h,t,r,m);
      block(s*(x-t/2),y,0,t,h,(z-t)*2,r,m);
    }
  }
  function screw(p,axis,r,m=brass){
    shaft(p.clone().addScaledVector(axis,-r*.28),p.clone().addScaledVector(axis,r*.32),r*1.33,iron,10);
    shaft(p.clone().addScaledVector(axis,r*.25),p.clone().addScaledVector(axis,r*.94),r,m,6);
  }
  // Four-sided flashing apron and its standing return. The hatch is open below.
  rim(.013,.841,.65,.18,.026,.006,edge);
  rim(.026,.839,.647,.018,.013,.005,silver);
  rim(.057,.734,.56,.065,.092,.008,edge);
  rim(.103,.735,.561,.048,.019,.006,iron);
  rim(.146,.685,.51,.06,.292,.007,frame);
  rim(.273,.726,.551,.084,.043,.006,iron);
  rim(.299,.718,.542,.092,.017,.005,tar);
  rim(.181,.644,.469,.019,.222,.005,oak);
  for(const s of [-1,1]){
    // Vertical board-and-batten kerb, through-bolted at the corner angles.
    for(let j=-5;j<=5;j++)block(j*.126,.183,s*.523,.123,.149,.031,.004,j%3?pine:weather);
    for(let j=-3;j<=3;j++)block(s*.697,.183,j*.139,.031,.149,.136,.004,j%3?weather:pine);
    for(const x of [-.708,.708]){
      block(x,.181,s*.496,.032,.159,.102,.005,iron);
      block(x*.942,.181,s*.535,.108,.159,.024,.005,iron);
      for(const y of [.142,.224]){
        screw(V(x*.942,y,s*.547),V(0,0,s),.011,silver);
        screw(V(Math.sign(x)*.724,y,.495*s),V(Math.sign(x),0,0),.011,silver);
      }
    }
    for(const x of [-.754,-.32,.32,.754])screw(V(x,.026,.6*s),up,.012,silver);
    for(const z of [-.33,0,.33])screw(V(.788*s,.026,z),up,.012,silver);
  }

  const hingeY=.343,hingeZ=-.623;
  // Fixed halves of the pintles. Each rear leaf is fixed to the oak header.
  for(const x of [-.477,.477]){
    block(x,.178,-.55,.138,.157,.041,.005,iron);
    for(const side of [-1,1]){
      const a=x+.052*side;
      block(a,.255,-.587,.039,.189,.077,.008,iron);
      shaft(V(a-.022,hingeY,hingeZ),V(a+.022,hingeY,hingeZ),.036,iron,16);
      screw(V(a,.161,-.571),V(0,0,-1),.014);
    }
    shaft(V(x-.091,hingeY,hingeZ),V(x+.091,hingeY,hingeZ),.018,brass);
    for(const side of [-1,1])shaft(V(x+.076*side,hingeY,hingeZ),V(x+.089*side,hingeY,hingeZ),.029,bronze,10);
  }
  // Fixed keeper, with shoulders that catch the rotating dog on the cover.
  block(0,.176,.551,.198,.114,.036,.009,iron);
  for(const s of [-1,1])screw(V(.072*s,.175,.569),V(0,0,1),.014);
  block(0,.182,.59,.104,.042,.071,.007,bronze);
  block(0,.176,.641,.131,.055,.036,.008,brass);

  const lid=moving('Hinged lid',V(0,hingeY,hingeZ));
  // Lined folding cap with a hemmed skirt and four raised weather seams.
  block(0,.324,0,1.454,.041,1.095,.016,frame);
  block(0,.363,0,1.515,.067,1.164,.026,cap);
  rim(.308,.756,.581,.029,.075,.008,oxide);
  rim(.273,.764,.589,.029,.025,.008,iron);
  rim(.333,.761,.586,.019,.021,.007,seam);
  for(let j=-4;j<=4;j++){
    block(j*.133,.302,0,.131,.022,.861,.005,j%2?oak:frame);
  }
  for(const s of [-1,1]){
    block(0,.285,s*.321,1.198,.033,.074,.008,iron);
    for(const x of [-.537,.537])screw(V(x,.271,s*.321),V(0,-1,0),.015);
    for(const z of [-.439,-.15,.15,.439])screw(V(s*.757,.304,z),V(s,0,0),.011,silver);
    for(const x of [-.663,-.289,.289,.663])screw(V(x,.303,s*.582),V(0,0,s),.011,silver);
  }
  for(const x of [-.647,-.281,.281,.647]){
    block(x,.403,0,.049,.031,1.12,.012,oxide);
    block(x,.417,0,.034,.029,1.093,.013,seam);
    for(const side of [-1,1]){
      block(x,.405,side*.532,.055,.046,.055,.009,edge);
      block(x,.421,side*.527,.049,.019,.039,.006,silver);
    }
  }

  // Tapered strap hinges, with rounded heads and collars around the pin.
  for(const x of [-.477,.477]){
    const shape=new THREE.Shape();
    shape.moveTo(-.052,-.554);shape.lineTo(.052,-.554);
    shape.lineTo(.041,-.386);shape.lineTo(.026,-.254);
    shape.bezierCurveTo(.057,-.227,.036,-.181,0,-.181);
    shape.bezierCurveTo(-.036,-.181,-.057,-.227,-.026,-.254);
    shape.lineTo(-.041,-.386);shape.closePath();
    const strap=new THREE.ExtrudeGeometry(shape,{depth:.016,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:6});
    strap.rotateX(Math.PI/2);
    put(strap,iron,V(x,.414,0));
    block(x,.385,-.59,.054,.049,.128,.011,iron);
    shaft(V(x-.029,hingeY,hingeZ),V(x+.029,hingeY,hingeZ),.041,edge,16);
    for(const z of [-.507,-.367,-.222])screw(V(x,.417,z),up,.016);
  }

  // Brass bail on saddles. The grip is grooved ebonized wood.
  for(const s of [-1,1]){
    block(s*.144,.405,.317,.089,.024,.161,.013,iron);
    block(s*.144,.424,.317,.069,.032,.075,.011,bronze);
    for(const z of [.26,.374])screw(V(s*.144,.418,z),up,.012);
    shaft(V(s*.144,.423,.317),V(s*.144,.45,.317),.032,brass);
  }
  curve([[-.144,.432],[-.144,.49],[-.131,.512],[-.099,.518],[.099,.518],[.131,.512],[.144,.49],[.144,.432]]
    .map(([x,y])=>V(x,y,.317)),.02,brass,20,10);
  shaft(V(-.096,.518,.317),V(.096,.518,.317),.028,iron,16);
  for(const s of [-1,1])for(const u of [.077,.094]){
    shaft(V((u-.004)*s,.518,.317),V((u+.004)*s,.518,.317),.03,brass,16);
  }
  // Front latch consists of a lid-mounted spindle and a slotted, swinging strap.
  block(0,.333,.581,.202,.115,.039,.01,iron);
  for(const s of [-1,1]){
    block(s*.061,.318,.612,.037,.085,.069,.012,bronze);
    screw(V(s*.071,.371,.601),V(0,0,1),.011);
  }
  const dogY=.314,dogZ=.647;
  shaft(V(-.09,dogY,dogZ),V(.09,dogY,dogZ),.017,brass,14);
  const dog=moving('Swing hasp',V(0,dogY,dogZ));
  // Nest the second pivot so it follows the cap when the hatch opens.
  const hasp=new THREE.Shape();
  hasp.moveTo(-.041,.314);hasp.lineTo(-.051,.243);hasp.lineTo(-.094,.223);
  hasp.lineTo(-.094,.135);hasp.lineTo(-.046,.108);hasp.lineTo(.046,.108);
  hasp.lineTo(.094,.135);hasp.lineTo(.094,.223);hasp.lineTo(.051,.243);hasp.lineTo(.041,.314);
  hasp.closePath();
  const slot=new THREE.Path();
  slot.moveTo(-.073,.139);slot.lineTo(-.073,.214);slot.lineTo(.073,.214);slot.lineTo(.073,.139);slot.closePath();
  hasp.holes.push(slot);
  put(new THREE.ExtrudeGeometry(hasp,{depth:.018,bevelThickness:.003,bevelSize:.003,bevelSegments:2}),edge,V(0,0,.628));
  shaft(V(-.041,dogY,dogZ),V(.041,dogY,dogZ),.026,iron,16);
  screw(V(0,.266,.65),V(0,0,1),.018);

  // Consolidate the meshes within each independent mechanism.
  for(const {target,material,shapes} of parts.values()){
    const g=mergeGeometries(shapes),p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=.037*Math.sin(x*14-y*19+z*23)+.033*Math.cos(x*30+y*25-z*17);
      const b=.018*Math.sin(x*89-y*42-z*57);
      const f=.957+a+b;
      colors.push(f+b,f,f-b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const pivot=target.position;
    g.translate(-pivot.x,-pivot.y,-pivot.z);
    const mesh=new THREE.Mesh(g,material);
    mesh.name=target.name+' / '+material.name;
    target.add(mesh);
  }
  lid.add(dog);
  dog.position.sub(lid.position);
  return root;
}

export function setState(root,active){
  root.getObjectByName('Swing hasp').rotation.x=active?-2.24:0;
  root.getObjectByName('Hinged lid').rotation.x=active?-1.54:0;
}
