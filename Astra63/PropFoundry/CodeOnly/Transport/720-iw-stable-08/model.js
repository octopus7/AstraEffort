import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI, V=(...xyz)=>new THREE.Vector3(...xyz);
const mat=(name,color,metalness=.48,roughness=.51)=>
  new THREE.MeshStandardMaterial({name,color,metalness,roughness});
const soft=(w,h,d,b=.003)=>new RoundedBoxGeometry(w,h,d,1,b);

// Assemble a short set of material batches for each independent component.
function assembly(name){
  const group=new THREE.Group(),parts=new Map();
  group.name=name;
  function add(g,m,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.003){
    add(soft(w,h,d,b),m,x,y,z);
  }
  function finish(){
    for(const [m,a] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(a),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  return {add,box,finish};
}

function extrude(shape,d,b=.002){
  const g=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:14,bevelSize:b,bevelThickness:b,
    bevelEnabled:b>0,bevelSegments:1,steps:1}).translate(0,0,-.5*d);
  return g;
}


export const view=[.56,.35,1];

const pinY=.615, holePitch=.054, slideName='Sliding post and axle saddle';

// A two-hole adjustment. Each pose leaves the through-pin fully seated in
// the same guide. The moving assembly uses the locking pin as its datum.
export function setState(root,active){
  root.getObjectByName(slideName).position.y=pinY+(active?2*holePitch:0);
}

// Straight-grained ash with end staining and dark fibres bending around knots.
function makeAshMap(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=256;c.height=768;
  const context=c.getContext('2d');
  let seed=74963;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const base=context.createLinearGradient(0,0,0,c.height);
  base.addColorStop(0,'#d5ba9c');base.addColorStop(.23,'#fffaf2');
  base.addColorStop(.76,'#efe0cb');base.addColorStop(1,'#b79a80');
  context.fillStyle=base;context.fillRect(0,0,c.width,c.height);
  for(let i=0;i<298;i++){
    const x=-15+rand()*288,h=42+rand()*379,y=rand()*942-174;
    const a=rand()*4,b=(x-88)/43;
    context.beginPath();
    for(let j=0;j<=24;j++){
      const v=y+h*j/24,d=(v-498)/74;
      const u=x+5*Math.sin(v/88+.5*a)+1.7*Math.sin(v/34+a)+Math.sign(b)*29*Math.exp(-b*b-d*d);
      if(!j)context.moveTo(u,v);else context.lineTo(u,v);
    }
    context.strokeStyle=rand()>.58?'rgba(255,249,210,.3)':'rgba(91,57,37,.115)';
    context.lineWidth=rand()<.14?6+rand()*9.5:.4+rand()*2;
    context.stroke();
  }
  for(let j=0;j<6;j++){
    context.strokeStyle='rgba(91,57,37,.25)';
    context.beginPath();context.ellipse(85,498,2+j*4,7+j*7,.06,.1,6.25);
    context.lineWidth=j===1?6:1.6;context.stroke();
  }
  const texture=new THREE.CanvasTexture(c);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

// Four splayed ash legs supporting a through-bored wrought iron standard.
// The axle lies along Z. Floor at Y=0. Leather bed height 0.85 m or 0.958 m.
export function createProp(){
  const stand=assembly('Carriage axle trestle'), slide=assembly(slideName);
  const {add,box}=stand;
  const wood=makeAshMap();
  const ash=['#c98c49','#c38245','#d39a59','#ab6835'].map((c,i)=>{
    const m=mat('Oiled ash timber '+(i+1),c,0,.77);m.map=wood;return m;
  });
  const black=mat('Blackened wrought iron','#334146',.67,.49);
  const steel=mat('Polished sliding steel','#8b9798',.75,.34);
  const iron=mat('Bottle green castings','#285453',.46,.48);
  const trim=mat('Exposed green enamel edges','#497673',.41,.48);
  const brass=mat('Burnished brass nuts','#d19d53',.68,.4);
  const bronze=mat('Aged bronze fittings','#936139',.55,.57);
  const pad=mat('Oxblood saddle leather','#924129',.02,.65);
  const seam=mat('Waxed leather edge','#d18e50',.02,.61);
  function stud(target,p,normal,r=.012,m=brass){
    const turn=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),normal);
    for(const [a,b,l,t,n,col] of [[1.33,1.33,.38,.11,12,black],[.83,1,.7,.6,6,m]]){
      const g=new THREE.CylinderGeometry(a*r,b*r,l*r,n);
      const v=p.clone().addScaledVector(normal,t*r);
      target.add(g.applyQuaternion(turn),col,v.x,v.y,v.z);
    }
  }
  const X=y=>.296-y*.365,Z=y=>.193-y*.26;
  function legPiece(s,t,y,w,h,d,b,m,out=0){
    // Sheared mortises and ferrules end in horizontal planes so all four
    // soles land flush, even with both axes of the leg raked outwards.
    const g=soft(w,h,d,b);
    const shear=new THREE.Matrix4().set(1,-s*.365,0,0, 0,1,0,0, 0,-t*.26,1,0, 0,0,0,1);
    g.applyMatrix4(shear);
    if(s*t===1)for(let i=0;i<g.attributes.uv.count;i++){
      const a=g.attributes.uv;
      a.setXY(i,1-a.getX(i),1-a.getY(i));
    }
    add(g,m,s*X(y),y,t*(Z(y)+out));
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    legPiece(s,t,.235,.092,.412,.083,.006,ash[(2+s-t)/2]);
    legPiece(s,t,.049,.104,.089,.095,.006,iron);
    legPiece(s,t,.014,.112,.028,.105,.004,black);
    legPiece(s,t,.092,.108,.016,.1,.0026,trim);
    legPiece(s,t,.366,.101,.058,.092,.005,black);
    legPiece(s,t,.396,.063,.144,.013,.003,iron,.047);
    stud(stand,V(s*X(.055),.055,t*(Z(.055)+.047)),V(0,0,t));
    stud(stand,V(s*(X(.057)+.052),.057,t*Z(.057)),V(s,0,0),.011,bronze);
    for(const [y,r] of [[.181,.016],[.372,.013]]){
      const z=Z(y)+(y>.35?.054:.042);
      stud(stand,V(s*X(y),y,t*z),V(0,0,t),r);
    }
    stud(stand,V(s*(X(.254)+.046),.254,t*Z(.254)),V(s,0,0),.014);
  }
  for(const t of [-1,1]){
    // Staggered, draw-bored stretchers: short tenons pass above long ones.
    add(soft(.065,.433,.043,.004).rotateZ(pi/2),ash[3],0,.181,t*Z(.181));
    add(soft(.041,.236,.062,.004).rotateX(pi/2),ash[3],t*X(.254),.254,0);
    for(const s of [-1,1]){
      box(iron,s*.165,.181,t*Z(.181),.025,.073,.053,.003);
      box(iron,t*X(.254),.254,s*.063,.051,.068,.023,.003);
    }
  }

  // Ash bearer with broad socket plates and straps wrapped over the legs.
  add(soft(.142,.395,.249,.011).rotateZ(pi/2),ash[1],0,.473,0);
  box(black,0,.406,0,.356,.036,.242,.008);
  for(const s of [-1,1]){
    box(iron,s*.135,.477,0,.063,.155,.268,.007);
    box(trim,s*.135,.546,0,.075,.02,.276,.004);
    for(const t of [-1,1]){
      stud(stand,V(s*.136,.482,t*.134),V(0,0,t),.017);
      stud(stand,V(s*.135,.556,t*.091),V(0,1,0),.013);
      stud(stand,V(s*.197,.475,t*.062),V(s,0,0),.014,bronze);
    }
  }
  box(black,0,.547,0,.199,.033,.207,.008);
  box(iron,0,.564,0,.185,.027,.196,.005);
  box(iron,0,.61,0,.147,.091,.152,.011);
  box(trim,0,.655,0,.167,.03,.17,.006);
  box(bronze,0,.672,0,.144,.009,.14,.003);
  box(black,0,.679,0,.111,.008,.102,.002);
  for(const s of [-1,1]){
    for(const [r,l,z,m] of [[.039,.022,.079,black],[.032,.013,.094,bronze],[.021,.024,.107,steel]]){
      add(new THREE.CylinderGeometry(r,r,l,14).rotateX(s*pi/2),m,0,pinY,s*z);
    }
    box(trim,s*.074,.612,0,.014,.063,.078,.005);
    stud(stand,V(s*.081,.612,0),V(s,0,0),.017);
  }
  add(new THREE.CylinderGeometry(.013,.013,.259,12).rotateX(pi/2),steel,0,pinY,0);
  add(new THREE.CylinderGeometry(.021,.024,.023,10).rotateX(pi/2),brass,0,pinY,.129);
  add(new THREE.TorusGeometry(.027,.005,7,20),brass,0,.591,.144);
  add(new THREE.TorusGeometry(.014,.0035,6,12).rotateY(pi/2),bronze,0,.611,-.129);

  // A captive chain follows a shallow catenary between the pin and the strap.
  const anchor=V(-X(.372),.372,Z(.372)+.074);
  add(new THREE.TorusGeometry(.015,.004,6,14).rotateY(.92),bronze,...anchor.toArray());
  const line=new THREE.CatmullRomCurve3([
    V(0,.561,.15),V(-.008,.483,.167),V(-.026,.352,.201),
    V(-.067,.295,.209),V(-.127,.284,.203),V(-.167,.321,.186),anchor.clone().add(V(0,-.013,.002))
  ]);
  const steps=Math.round(line.getLength()/.022);
  for(let i=0;i<=steps;i++){
    const p=line.getPointAt(i/steps);
    const tangent=line.getTangentAt(i/steps);
    const link=new THREE.TorusGeometry(.0094,.0025,5,12);
    link.scale(1,1.52,1).rotateY(i%2?.21:1.73);
    link.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),tangent));
    add(link,i%3===1?bronze:black,...p.toArray());
  }

  // The bar is physically pierced, including the two holes below the pin.
  const shaft=new THREE.Shape();
  shaft.moveTo(-.044,.311);shaft.lineTo(.044,.311);
  shaft.lineTo(.044,.807);shaft.lineTo(-.044,.807);shaft.closePath();
  for(let i=-5;i<=3;i++){
    const bore=new THREE.Path();
    bore.absarc(0,pinY+i*holePitch,.014,0,2*pi,true);
    shaft.holes.push(bore);
  }
  slide.add(extrude(shaft,.075,.0025),steel);
  for(const s of [-1,1]){
    slide.box(black,s*.044,.565,0,.008,.478,.057,.0026);
    slide.box(bronze,s*.048,.565,0,.003,.478,.011,.001);
  }
  slide.box(black,0,.308,0,.109,.023,.097,.005);
  slide.box(black,0,.79,0,.135,.026,.129,.006);
  slide.box(trim,0,.804,0,.152,.026,.144,.005);

  // Wide forged cradle and a replaceable hide pad cupped to the axle.
  const saddle=new THREE.Shape();
  saddle.moveTo(-.046,.792);saddle.quadraticCurveTo(-.13,.829,-.147,.916);
  saddle.lineTo(-.137,.939);saddle.lineTo(-.105,.939);
  saddle.bezierCurveTo(-.089,.8,.089,.8,.105,.939);
  saddle.lineTo(.137,.939);saddle.lineTo(.147,.916);
  saddle.quadraticCurveTo(.13,.829,.046,.792);saddle.closePath();
  slide.add(extrude(saddle,.134,.004),iron);
  const leather=new THREE.Shape();
  leather.moveTo(-.112,.94);leather.bezierCurveTo(-.091,.796,.091,.796,.112,.94);
  leather.lineTo(.09,.94);leather.bezierCurveTo(.069,.82,-.069,.82,-.09,.94);leather.closePath();
  slide.add(extrude(leather,.139,.0025),pad);
  for(const t of [-1,1]){
    const c=new THREE.CubicBezierCurve3(V(-.101,.937,t*.072),V(-.083,.81,t*.072),
      V(.083,.81,t*.072),V(.101,.937,t*.072));
    slide.add(new THREE.TubeGeometry(c,24,.0023,5),seam);
    for(const s of [-1,1]){
      stud(slide,V(s*.125,.918,t*.07),V(0,0,t),.009);
      stud(slide,V(s*.065,.834,t*.07),V(0,0,t),.007,bronze);
    }
  }
  const root=stand.finish(),ram=slide.finish();
  for(const mesh of ram.children)mesh.geometry.translate(0,-pinY,0);
  root.add(ram);
  setState(root,false);
  return root;
}
