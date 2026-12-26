import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-.44,.48,1];

// Inside face of a timber door at z=0. Leave the door joint at x=-0.150 m.
// The keeper stays on the jamb. The 98 mm throw withdraws the bolt completely from it.
const axisY=.084, axisZ=.045;
export function setState(root,active){
  const spindle=root.getObjectByName('Sliding bolt and turn handle');
  spindle.position.x=active?.098:0;
  spindle.rotation.x=active?-.08:.636;
}

export function createProp(){
  const root=new THREE.Group(), spindle=new THREE.Group(), keeper=new THREE.Group(), plate=new THREE.Group();
  root.name='Interior door barrel bolt';
  spindle.name='Sliding bolt and turn handle';
  spindle.position.set(0,axisY,axisZ);
  keeper.name='Jamb keeper';
  plate.name='Door mounted bolt guides';
  root.add(keeper,plate,spindle);
  const V=p=>new THREE.Vector3(...p), Y=V([0,1,0]), sides=[1,-1], tau=Math.PI*2;
  const mat=(name,color,metalness=.55,roughness=.41)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=mat('Deep bottle enamel','#245955',.33,.47), gloss=mat('Worn green edges','#477d71',.38,.43),
    teal=mat('Cast verdigris shadows','#193f41',.43,.54), steel=mat('Forged blue steel','#6a7b86',.76,.35),
    rim=mat('Burnished iron shoulder','#a2adaa',.74,.29), black=mat('Blackened scale','#24343d',.62,.5),
    gold=mat('Rolled brass fillets','#d9a354',.66,.32), bronze=mat('Old bearing bronze','#915728',.63,.47),
    brass=mat('Polished brass grip','#edb961',.67,.28), patina=mat('Aged screw heads','#ad7635',.64,.37),
    walnut=mat('Turned walnut hand piece','#803c20',.09,.39), honey=mat('Thumb polished walnut','#bc6230',.07,.39);
  const bins=new Map();
  let target=plate;
  function put(g,m,p,q){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!bins.has(target))bins.set(target,new Map());
    const group=bins.get(target);
    if(!group.has(m))group.set(m,[]);
    group.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(p,s,m,b=0,q){
    put(b?new RoundedBoxGeometry(...s,1,b):new THREE.BoxGeometry(...s),m,p,q);
  }
  function rod(a,b,r,m,n=18,t=r){
    const d=V(b).sub(V(a)),l=d.length();
    put(new THREE.CylinderGeometry(t,r,l,n),m,V(a).lerp(V(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  const bolt=(a,b,r,m,t=r,n=28)=>rod([a,axisY,axisZ],[b,axisY,axisZ],r,m,n,t);
  const disc=(x,y,z,r,h,m,t=r,n=20)=>rod([x,y,z],[x,y,z+h],r,m,n,t);
  function slab(shape,z,d,m,b=.0008){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:5});
    put(g,m,[0,0,z+b]);
  }
  function screw(x,y,z,r=.009,angle=0){
    disc(x,y,z-.0003,r*1.25,.0017,black);
    disc(x,y,z+.0012,r,.0025,patina,r*.91);
    disc(x,y,z+.0036,r*.91,.0016,gold,r*.68);
    const q=new THREE.Quaternion().setFromAxisAngle(V([0,0,1]),angle);
    box([x,y,z+.00525],[r*1.44,r*.225,.00044],black,0,q);
  }
  // Rolled mounting plate with relieved waist, rounded end, raised rim and a narrow reveal.
  function backplate(inset){
    const path=new THREE.Shape();
    const W=.212-inset, L=-.141+inset, top=.167-inset, bot=.001+inset;
    path.moveTo(L+.012,bot);
    path.lineTo(-.074,bot);
    path.bezierCurveTo(-.05,bot,-.06,.024+inset,-.032,.024+inset);
    path.lineTo(.064,.024+inset);
    path.bezierCurveTo(.096,.024+inset,.086,bot,.107,bot);
    path.lineTo(.158,bot);
    path.quadraticCurveTo(.172,bot,.174,bot+.011);
    path.bezierCurveTo(.177,bot+.035,W,axisY-.044,W,axisY);
    path.bezierCurveTo(W,axisY+.044,.177,top-.035,.174,top-.011);
    path.quadraticCurveTo(.172,top,.158,top);
    path.lineTo(.107,top);
    path.bezierCurveTo(.086,top,.096,.144-inset,.064,.144-inset);
    path.lineTo(-.032,.144-inset);
    path.bezierCurveTo(-.06,.144-inset,-.05,top,-.074,top);
    path.lineTo(L+.012,top);
    path.quadraticCurveTo(L,top,L,top-.012);path.lineTo(L,bot+.012);
    path.quadraticCurveTo(L,bot,L+.012,bot);
    return path;
  }
  // Shallow relief under the casting leaves a flat perimeter bearing on the timber.
  function underside(shell,centres){
    const lip=shell(0),web=shell(.006);
    lip.holes.push(new THREE.Path(shell(.009).getPoints(4)));
    slab(lip,0,.005,black,.001);
    for(const [x,y] of centres){
      const hole=new THREE.Path();
      hole.absarc(x,y,.0038,0,tau,true);web.holes.push(hole);
      disc(x,y,.0026,.0029,.0023,steel,.0031,10);
    }
    slab(web,.0014,.0035,teal,.00046);
  }
  function fasteners(x,w){
    const positions=[];
    for(const s of sides)for(const k of sides)positions.push([x+k*w*.236,axisY+s*.053]);
    return positions;
  }
  underside(backplate,[...fasteners(-.101,.049),...fasteners(.126,.052),[.184,axisY]]);
  slab(backplate(.0015),.004,.004,gloss);
  slab(backplate(.005),.007,.0028,green,.0006);
  const keeperOutline=k=>{
    const w=.043-k,h=.082-k,x=-.207;
    const s=new THREE.Shape();
    s.moveTo(x-w,axisY+h-.017);s.lineTo(x-w,axisY-h+.017);
    s.quadraticCurveTo(x-w,axisY-h,x-w+.017,axisY-h);s.lineTo(x+w-.009,axisY-h);
    s.quadraticCurveTo(x+w,axisY-h,x+w,axisY-h+.009);s.lineTo(x+w,axisY+h-.009);
    s.quadraticCurveTo(x+w,axisY+h,x+w-.009,axisY+h);s.lineTo(x-w+.017,axisY+h);
    s.quadraticCurveTo(x-w,axisY+h,x-w,axisY+h-.017);
    return s;
  };
  target=keeper;
  underside(keeperOutline,fasteners(-.206,.056));
  slab(keeperOutline(.002),.004,.004,gloss);
  slab(keeperOutline(.0055),.007,.0028,green,.0005);
  // All three straps have a true circular bore and two independent bronze bearing sleeves.
  function bush(x,w,outer,inner,m){
    const ring=new THREE.Shape();
    ring.absarc(0,0,outer,0,tau,false);
    const hole=new THREE.Path();
    hole.absarc(0,0,inner,0,tau,true);ring.holes.push(hole);
    const g=new THREE.ExtrudeGeometry(ring,{depth:w-.001,bevelThickness:.0005,bevelSize:.00055,bevelSegments:1,curveSegments:12});
    put(g.rotateY(Math.PI/2),m,[x-w/2+.0005,axisY,axisZ]);
  }
  function housing(x,w,isStrike){
    const strap=new THREE.Shape();
    strap.moveTo(-.055,.01);strap.lineTo(-.055,.014);
    strap.bezierCurveTo(-.055,.023,-.034,.019,-.034,.044);
    strap.absarc(0,.045,.034,Math.PI,0,true);
    strap.bezierCurveTo(.034,.019,.055,.023,.055,.014);
    strap.lineTo(.055,.01);strap.closePath();
    const inside=new THREE.Path();
    inside.absarc(0,.045,.0239,0,tau,false);
    strap.holes.push(inside);
    const g=new THREE.ExtrudeGeometry(strap,{depth:w-.003,bevelThickness:.0015,bevelSize:.0014,bevelSegments:2,curveSegments:12});
    // Strap coordinates are in the YZ plane.
    put(g.applyMatrix4(new THREE.Matrix4().makeBasis(V([0,1,0]),V([0,0,1]),V([1,0,0]))),green,[x-w/2+.0015,axisY,0]);
    for(const s of sides){
      const lip=x+s*(w*.5-.005);
      bush(lip,.007,.0358,.0227,isStrike?patina:gloss);
      bush(x+s*w*.5,.006,.029,.0216,bronze);
      bush(x+s*(w*.5+.003),.0025,.0274,.0216,gold);
      const y=axisY+s*.053;
      box([x,y,.014],[w+.007,.029,.011],teal,.0034);
      box([x,y,.019],[w+.005,.024,.005],gloss,.0022);
      for(const k of sides)screw(x+k*w*.236,y,.021,.0069,x*23+s+k*.66);
    }
    box([x,axisY,.079],[w*.344,.018,.0039],isStrike?gold:teal,.0017);
    box([x,axisY,.081],[w*.16,.012,.0024],isStrike?bronze:gloss,.0008);
  }
  housing(-.206,.056,true);
  target=plate;
  housing(-.101,.049,false);
  housing(.126,.052,false);
  for(const s of sides){
    // Raised flutes flank the hollow travel recess. The rear remains flush to the door.
    box([.013,axisY+.046*s,.011],[.141,.004,.0038],gloss,.0015);
    box([.013,axisY+.041*s,.0106],[.135,.0017,.0025],gold);
  }
  box([.013,axisY,.011],[.164,.055,.0037],teal,.0018);
  box([.013,axisY,.013],[.152,.042,.004],black,.0017);
  for(const x of [-.043,.055]) {
    disc(x,axisY,.014,.015,.002,bronze);
    disc(x,axisY,.016,.011,.0016,black);
  }
  disc(.184,axisY,.01,.019,.0026,teal);
  disc(.184,axisY,.0124,.016,.0019,gloss);
  screw(.184,axisY,.014,.0103,.63);
  // The one-piece sliding shaft has burnished bearing lands and a stepped stopping collar.
  target=spindle;
  bolt(-.242,-.236,.016,rim,.0203);
  bolt(-.236,-.168,.0203,steel);
  bolt(-.168,-.043,.0203,rim);
  bolt(-.043,.156,.0203,steel);
  bolt(.156,.169,.0203,rim);
  bolt(.169,.174,.0203,black,.016);
  bolt(.174,.176,.0132,steel,.011);
  bolt(-.067,-.062,.024,bronze,.027);
  bolt(-.062,-.028,.027,patina);
  bolt(-.028,-.02,.027,bronze,.0235);
  for(const x of [-.061,-.029])bolt(x-.002,x+.002,.0281,gold);
  // Turned handle profile follows the bolt axis when lifted out of the locking stop.
  const handle=(z,r,h,m,t=r)=>disc(-.043,axisY,axisZ+z,r,h,m,t,24);
  handle(.014,.019,.015,bronze,.017);
  handle(.026,.017,.006,brass,.014);
  handle(.032,.014,.012,gold,.0097);
  handle(.044,.0097,.007,gold,.013);
  handle(.05,.014,.006,brass,.016);
  handle(.055,.016,.004,bronze,.018);
  handle(.058,.017,.006,walnut,.023);
  handle(.064,.023,.006,honey,.026);
  handle(.07,.026,.011,walnut,.025);
  handle(.081,.025,.005,honey,.022);
  handle(.086,.022,.005,walnut,.016);
  handle(.09,.017,.004,bronze,.015);
  handle(.094,.015,.004,brass,.011);
  screw(-.043,axisY,axisZ+.098,.0068,.43);
  // Cast stops take the lowered grip when the bolt is thrown.
  target=plate;
  for(const x of [-.071,-.015]){
    box([x,.047,.039],[.011,.016,.058],green,.0024);
    box([x,.047,.07],[.011,.016,.017],gloss,.002);
    disc(x,.047,.078,.0046,.003,gold);
  }
  for(const [group,layers] of bins)for(const [m,list] of layers){
    const geo=mergeGeometries(list);
    geo.translate(...group.position.clone().negate().toArray());
    const mesh=new THREE.Mesh(geo,m);
    mesh.name=m.name;group.add(mesh);
  }
  setState(root,false);
  return root;
}
