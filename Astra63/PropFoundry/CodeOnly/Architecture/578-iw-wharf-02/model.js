import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-1,.41,.67];

// Warehouse wall fitting. Place the back of the 460 mm wide shoe on the
// exterior plane Z=0. Jib points out to +Z. Axle at Y=1.44 m, Z=1.345 m.
// Y=0 is the bottom of the hook, so the whole assembly can be set above a bay.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'Quayside warehouse | swinging cargo pulley';
  function part(parent,name,x=0,y=0,z=0) {
    const g=new THREE.Group();
    g.name=name;
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  // The workshop drawing is in side elevation. Its horizontal axis points
  // away from the wall. Keep the moving assemblies on their own true axes.
  const fitting=part(root,'Wall shoe and gudgeons');
  fitting.rotation.y=-Math.PI/2;
  const arm=part(fitting,'Swinging jib | vertical kingpin',.175);
  const cx=1.17, cy=1.44, r=.342;
  const wheel=part(arm,'Six spoke sheave | axle',cx,cy);
  const hook=part(arm,'Load hook | swivel',cx+r,.51);
  const mat=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=mat('Deep blue green machine enamel',0x225858,.46,.44);
  const greenLip=mat('Chalked green flange edges',0x43837a,.4,.45);
  const greenShade=mat('Shadowed green recess',0x193d42,.47,.54);
  const red=mat('Red oxide on cast spokes',0xa14331,.45,.49);
  const orange=mat('Sunlit vermilion rim',0xc65b36,.46,.43);
  const steel=mat('Oil blackened mild steel',0x34434c,.64,.49);
  const grey=mat('Worn forged steel',0x718590,.74,.36);
  const brass=mat('Honey brass oil caps',0xdeaa58,.71,.32);
  const bronze=mat('Mottled cast bronze',0xa46b3c,.67,.43);
  const rust=mat('Oxidised copper at joints',0x79442e,.5,.56);
  const yarn=[mat('Tar dipped flax shadows',0x95613a,.04,.83),mat('Hemp high strands',0xd2a66c,.02,.78),mat('Honey brown rope',0xb98951,.03,.79)];
  const darkCord=mat('Tarred whipping twine',0x663f2c,.04,.76);
  const batches=new Map();
  const v=(...a)=>new THREE.Vector3(...a), axis=v(0,1,0), pi=Math.PI;
  function put(parent,m,geo,x=0,y=0,z=0){
    geo.translate(x,y,z);
    if(!batches.has(parent))batches.set(parent,new Map());
    const map=batches.get(parent);
    if(!map.has(m))map.set(m,[]);
    map.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function block(parent,m,x,y,z,w,h,d,b=0){
    put(parent,m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function axle(parent,m,a,b,r,n=12,end=r) {
    const d=b.clone().sub(a), c=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(end,r,d.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(axis,d.normalize()));
    put(parent,m,g,c.x,c.y,c.z);
  }
  const spin=(profile,segments)=>new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments);
  function ring(parent,m,x,y,z,radius,gauge,n=28){
    put(parent,m,new THREE.TorusGeometry(radius,gauge,6,n),x,y,z);
  }
  function casting(shape,depth,bevel=.003,segments=5,rounds=1){
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:rounds,curveSegments:segments});
    g.translate(0,0,-depth/2);
    // Project every plate face in its own dominant plane. The side faces of
    // these shallow castings need UVs as well as the two broad faces.
    const {position:p,normal:n,uv}=g.attributes;
    g.computeBoundingBox();
    const b=g.boundingBox, size=b.getSize(v());
    for(let i=0;i<p.count;i++){
      const x=(p.getX(i)-b.min.x)/size.x,y=(p.getY(i)-b.min.y)/size.y,z=(p.getZ(i)-b.min.z)/size.z;
      if(Math.abs(n.getZ(i))>.65)uv.setXY(i,x,y);
      else if(Math.abs(n.getX(i))>.65)uv.setXY(i,z,y);
      else uv.setXY(i,x,z);
    }
    return g;
  }
  // Recessed wall plate, through-bolts and two widely spaced hinge blocks.
  const plate=new THREE.Shape();
  plate.moveTo(-.22,.354);plate.lineTo(-.22,1.59);plate.lineTo(-.184,1.671);
  plate.quadraticCurveTo(0,1.842,.184,1.671);
  plate.lineTo(.22,1.59);plate.lineTo(.22,.354);plate.lineTo(.173,.266);
  plate.quadraticCurveTo(0,.125,-.173,.266);plate.closePath();
  put(fitting,green,casting(plate,.044,.01,9).rotateY(pi/2),.032);
  put(fitting,greenShade,casting(plate,.012,.002,9).scale(.86,.91,1).rotateY(pi/2),.068,.088);
  block(fitting,greenLip,.081,.969,0,.041,1.24,.165,.012);
  for(const y of [.363,.977,1.573])for(const z of [-.15,.15]){
    const at=x=>v(x,y,z);
    axle(fitting,bronze,at(.066),at(.088),.044,14);
    axle(fitting,steel,at(.088),at(.113),.032,6,.03);
    axle(fitting,brass,at(.113),at(.119),.017,8);
  }
  axle(fitting,grey,v(.175,.232,0),v(.175,1.723,0),.043,16);
  for(const y of [.349,1.595]){
    block(fitting,green,.136,y,0,.154,.114,.185,.014);
    axle(fitting,green,v(.175,y-.058,0),v(.175,y+.058,0),.102,18);
    for(const sign of [-1,1]){
      axle(fitting,bronze,v(.175,y+sign*.056,0),v(.175,y+sign*.079,0),.088,18,.08);
    }
  }
  for(const y of [.256,1.693]){
    axle(fitting,steel,v(.175,y-.018,0),v(.175,y+.018,0),.054,8);
    axle(fitting,brass,v(.175,y+.018,0),v(.175,y+.032,0),.04,12,.032);
  }
  // Arched web and rolled edge ribs leave a triangular lightening aperture.
  const web=new THREE.Shape();
  web.moveTo(0,.456); web.lineTo(.092,.456);
  web.bezierCurveTo(.241,.961,.467,1.186,.719,1.325);
  web.lineTo(.72,1.504);web.lineTo(0,1.504); web.closePath();
  const aperture=new THREE.Path();
  aperture.moveTo(.132,.91);
  aperture.quadraticCurveTo(.133,.837,.176,.913);
  aperture.quadraticCurveTo(.285,1.133,.473,1.272);
  aperture.quadraticCurveTo(.54,1.33,.43,1.33);aperture.lineTo(.183,1.33);
  aperture.quadraticCurveTo(.132,1.33,.132,1.262);aperture.closePath();
  web.holes.push(aperture);
  put(arm,green,casting(web,.088,.009,7));
  block(arm,greenLip,.363,1.497,0,.726,.054,.154,.009);
  block(arm,greenShade,.354,1.355,0,.655,.043,.13,.007);
  for(const s of [-1,1]){
    const arc=new THREE.CubicBezierCurve3(v(.082,.466,.048*s),v(.232,.964,.048*s),v(.474,1.188,.048*s),v(.715,1.332,.048*s));
    put(arm,greenLip,new THREE.TubeGeometry(arc,13,.021,8,false));
    block(arm,bronze,.354,1.455,s*.055,.506,.011,.006);
  }
  axle(arm,green,v(0,.425,0),v(0,1.52,0),.078,18);
  for(const y of [.459,.62,1.326,1.482]){
    axle(arm,greenLip,v(0,y-.036,0),v(0,y+.036,0),.092,16);
    axle(arm,bronze,v(0,y-.015,0),v(0,y+.015,0),.096,18);
  }
  // The fork opens before the rope falls. Its two cheeks support the axle
  // outside both flanges, leaving room for the rope and the turning rim.
  block(arm,green,.674,cy,0,.154,.169,.224,.013);
  const cheek=new THREE.Shape();
  cheek.moveTo(-.562,-.081);cheek.lineTo(-.502,-.101);cheek.lineTo(-.175,-.068);
  cheek.quadraticCurveTo(-.108,-.066,-.049,-.099);
  cheek.bezierCurveTo(.164,-.178,.167,.178,-.049,.099);
  cheek.quadraticCurveTo(-.105,.067,-.175,.069);cheek.lineTo(-.502,.099);cheek.lineTo(-.562,.081);cheek.closePath();
  for(const s of [-1,1]){
    put(arm,green,casting(cheek,.033,.007,7),cx,cy,s*.112);
    block(arm,greenLip,cx-.306,cy,s*.137,.366,.037,.014,.006);
    const boss=(m,x,y,a,b,r,n=14,r2=r)=>axle(arm,m,v(x,y,s*a),v(x,y,s*b),r,n,r2);
    for(const h of [-.045,.045]){
      boss(bronze,.674,cy+h,.131,.147,.023);
      boss(brass,.674,cy+h,.147,.158,.016,6,.014);
    }
    boss(steel,cx,cy,.131,.155,.093,24,.087);
    boss(bronze,cx,cy,.154,.168,.076,20);
    boss(brass,cx,cy,.168,.193,.052,6,.048);
    boss(grey,cx,cy,.193,.199,.029,14);
    block(arm,steel,cx,cy,s*.20,.037,.007,.003);
  }
  axle(arm,steel,v(cx,cy,-.132),v(cx,cy,.132),.043,18);
  // Deep groove, rolled lips, cast curved spokes and a bushed hub.
  const rimProfile=[[.262,-.042],[.276,-.059],[.342,-.059],[.355,-.048],[.355,-.033],[.315,-.013],[.315,.013],[.355,.033],[.355,.048],[.342,.059],[.276,.059],[.262,.042],[.262,-.042]];
  put(wheel,red,spin(rimProfile,48).rotateX(pi/2));
  put(wheel,bronze,spin([[.034,-.087],[.082,-.087],[.101,-.063],[.108,0],[.101,.063],[.082,.087],[.034,.087],[.034,-.087]],24).rotateX(pi/2));
  const spoke=new THREE.Shape();
  spoke.moveTo(.075,-.048);spoke.quadraticCurveTo(.193,-.044,.272,-.021);
  spoke.lineTo(.281,.054);spoke.quadraticCurveTo(.188,.006,.082,.029);spoke.closePath();
  for(let k=0;k<6;k++){
    const angle=(k+.27)*pi/3, x=.301*Math.cos(angle),y=.301*Math.sin(angle);
    put(wheel,orange,casting(spoke,.057,.005,5).rotateZ(angle));
    for(const s of [-1,1])axle(wheel,bronze,v(x,y,.058*s),v(x,y,.069*s),.015,8,.013);
  }
  for(const z of [-.059,.059]){
    ring(wheel,orange,0,0,z,.335,.007,40);
    ring(wheel,bronze,0,0,z,.274,.005,36);
  }
  // Three laid hemp strands follow a continuous tangent line over the groove.
  // The strand frame is analytic, so there is no twist jump at the tangents.
  const tail=.341, load=.661, lead=cy-tail, crown=pi*r, total=lead+crown+cy-load;
  class Strand extends THREE.Curve {
    constructor(phase){super();this.phase=phase;}
    getPoint(t){
      const d=t*total, turn=Math.min(pi,Math.max(0,(d-lead)/r));
      const a=this.phase+2*pi*d/.137;
      const radial=r+.013*Math.cos(a);
      const h=cy+Math.min(0,d-lead)-Math.max(0,d-lead-crown);
      return v(cx-radial*Math.cos(turn),h+radial*Math.sin(turn),.013*Math.sin(a));
    }
  }
  for(let j=0;j<3;j++)put(arm,yarn[j],new THREE.TubeGeometry(new Strand(2*pi*j/3),224,.0148,6,false));
  // A seized stopper knot at the pull end. A swaged socket and swivel at load.
  for(const [x,y] of [[cx-r,.423],[cx+r,.715]]){
    for(let j=0;j<6;j++) {
      const h=y+j*.009;
      axle(arm,j===1||j===4?yarn[1]:darkCord,v(x,h,0),v(x,h+.0087,0),.031,10,.032);
    }
  }
  put(arm,yarn[2],spin([[.021,0],[.028,.012],[.03,.054],[.023,.066]],12),cx-r,.286);
  put(arm,yarn[0],new THREE.CircleGeometry(.021,12).rotateX(pi/2),cx-r,.286);
  for(let i=0;i<3;i++) {
    const g=new THREE.TorusGeometry(.035,.018,7,14).rotateX(pi/2+.17).rotateZ(i%2?.39:-.21);
    put(arm,yarn[i],g,cx-r,.351+i*.026);
  }
  put(arm,bronze,spin([[.023,0],[.063,.014],[.072,.036],[.072,.083],[.051,.124],[.042,.153],[.038,.199],[.027,.201]],18),cx+r,.499);
  for(const h of [.539,.673])axle(arm,brass,v(cx+r,h,0),v(cx+r,h+.016,0),h<.6?.075:.047,16);
  axle(hook,steel,v(0,-.114,0),v(0,.012,0),.033,14);
  axle(hook,grey,v(0,-.084,0),v(0,-.04,0),.049,14);
  const throat=new THREE.Shape();
  throat.moveTo(-.036,-.072);
  throat.bezierCurveTo(-.063,-.203,-.197,-.225,-.177,-.369);
  throat.bezierCurveTo(-.157,-.547,.107,-.546,.151,-.389);
  throat.quadraticCurveTo(.163,-.335,.148,-.266);throat.lineTo(.132,-.27);
  throat.bezierCurveTo(.106,-.439,-.065,-.45,-.079,-.341);
  throat.bezierCurveTo(-.093,-.242,.031,-.204,.032,-.072);
  throat.closePath();
  const forging=casting(throat,.045,.018,14,4);
  forging.computeBoundingBox();
  forging.translate(0,-.51-forging.boundingBox.min.y,0);
  put(hook,grey,forging);
  // Raised cheek of the drop forging, rounded down towards the point.
  const rib=new THREE.Shape();
  rib.moveTo(-.008,-.124);
  rib.bezierCurveTo(-.047,-.217,-.15,-.25,-.145,-.353);
  rib.bezierCurveTo(-.137,-.493,.052,-.501,.103,-.403);
  rib.bezierCurveTo(.026,-.474,-.11,-.439,-.11,-.342);
  rib.bezierCurveTo(-.11,-.247,-.023,-.213,-.008,-.124);
  rib.closePath();
  for(const s of [-1,1])put(hook,grey,casting(rib,.003,.004,10,2),0,0,.041*s);
  for(const [node,map] of batches)for(const [m,parts] of map){
    const model=new THREE.Mesh(mergeGeometries(parts),m);
    model.name=m.name;
    node.add(model);
  }
  return root;
}
