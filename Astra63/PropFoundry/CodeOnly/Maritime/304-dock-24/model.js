import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.52,.27,1];
const pi=Math.PI, tau=2*pi, deg=pi/180;

// Fired decoration on the two porcelain order plates. All graduations align with the gates.
function orderPlate() {
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  c.translate(512,512);
  const ink='#192d31',green='#105346',red='#a52d22',gold='#b98741',cream='#f8e6bb';
  const glaze=c.createRadialGradient(0,0,90,0,0,512);
  glaze.addColorStop(0,'#efddb5');glaze.addColorStop(.9,'#ffefcf');glaze.addColorStop(1,'#c09964');
  c.fillStyle=glaze;c.fillRect(-512,-512,1024,1024);
  function circle(radius,line,width) {
    c.beginPath(); c.arc(0,0,radius,0,tau); c.strokeStyle=line; c.lineWidth=width; c.stroke();
  }
  function sector(r1,r2,center,half,color) {
    c.beginPath();
    c.arc(0,0,r2,(center-half-90)*deg,(center+half-90)*deg);
    c.arc(0,0,r1,(center+half-90)*deg,(center-half-90)*deg,true);
    c.closePath(); c.fillStyle=color; c.fill();
  }
  function word(text,center,radius,color,sz,limit=205) {
    c.save();
    c.rotate(center*deg);
    c.font='bold '+sz+'px Georgia, serif';
    c.fillStyle=color;
    c.textAlign='center'; c.textBaseline='middle';
    c.fillText(text,0,-radius,limit);
    c.restore();
  }
  function arch(text,center,radius,spacing,color) {
    for (let i=0;i<text.length;i++) {
      word(text[i],center+(i-(text.length-1)/2)*spacing,radius,color,62);
    }
  }
  circle(486,ink,8); circle(472,gold,4); circle(337,ink,5);
  circle(226,ink,4); circle(214,gold,5); circle(115,ink,4);
  sector(345,466,0,14.8,ink);
  word('STOP',0,399,cream,71,183);
  for (const side of [-1,1]) {
    const wash=side<0?red:green;
    for (let i=1;i<=4;i++) {
      const angle=i*side*30;
      sector(345,466,angle,14.5,wash);
      if (i===1) {
        word('DEAD',angle,428,cream,47); word('SLOW',angle,374,cream,46);
      } else {
        word(['','','SLOW','HALF','FULL'][i],angle,398,cream,66,181);
      }
      sector(151,212,angle,.75,ink);
      sector(186,212,angle-15,.75,ink);
    }
    sector(236,333,side*15.5,.6,ink);
    sector(236,333,side*135,.6,ink);
    arch(side<0?'ASTERN':'AHEAD',side*75,277,15.3,wash);
  }
  sector(150,330,0,1,red);
  for(const a of [147,213]) sector(345,464,a,.6,ink);
  // Stippled brass sector at rest, below the spindle.
  for(let i=-3;i<=3;i++) {
    c.save();c.rotate(i*8*deg);
    c.beginPath();c.arc(0,393,i===0 ? 12 : 6,0,tau);
    c.fillStyle=i===0? ink:gold;c.fill();
    c.restore();
  }
  const decal=new THREE.CanvasTexture(canvas);
  decal.colorSpace=THREE.SRGBColorSpace;
  decal.anisotropy=8;
  return decal;
}

export function createProp() {
  const frame=new THREE.Group();
  frame.name='Bridge engine order telegraph';
  const height=1.003, radius=.286;
  const shade=(name,color,metalness,roughness)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=shade('Bottle green cast column',0x205254,.32,.38);
  const rib=shade('Raised enamel ribs',0x336766,.32,.36);
  const inset=shade('Shadowed green lacquer',0x133337,.32,.5);
  const brass=shade('Drawn brass casing',0xd69b51,.72,.33);
  const gold=shade('Rubbed brass edges',0xf3c571,.76,.235);
  const brown=shade('Aged gunmetal castings',0x966235,.67,.42);
  const oxide=shade('Oil blackened steel',0x342c29,.53,.51);
  const dial=new THREE.MeshStandardMaterial({
    name:'Ivory vitreous enamel with engine orders',map:orderPlate(),color:0xddd9d2,roughness:.7
  });
  const arrow=shade('Scarlet acknowledgement hand',0xb92b1c,.28,.31);
  const rose=shade('Varnished rosewood grip',0x863d26,.02,.33);
  const lens=new THREE.MeshStandardMaterial({
    name:'Telegraph face glass',color:0xd5eef5,transparent:true,depthWrite:false,
    opacity:.07,roughness:.16,metalness:.18
  });
  function add(parent,g,m,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function lathe(parent,m,rings,n=48,zAxis=false){
    const piece=new THREE.LatheGeometry(rings.map(([r,y])=>new THREE.Vector2(r,y)),n);
    if(zAxis) piece.rotateX(pi/2);
    return add(parent,piece,m);
  }
  function bead(parent,m,r,s,d,vertical=false,n=56){
    const g=new THREE.TorusGeometry(r,s,6,n);
    return vertical ? add(parent,g.rotateX(pi/2),m,0,d) : add(parent,g,m,0,0,d);
  }
  function box(parent,m,w,h,d,x,y,z,edge=.004){
    return add(parent,new RoundedBoxGeometry(w,h,d,1,edge),m,x,y,z);
  }
  function plate(parent,coords,depth,m,z,edge){
    const s=new THREE.Shape(coords.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:!!edge,bevelSize:edge||0,
      bevelThickness:edge||0,bevelSegments:1});
    return add(parent,g,m,0,0,z);
  }
  function bolt(parent,m,x,y,z,r,len,axis='z'){
    const g=new THREE.CylinderGeometry(.87*r,r,len,6);
    if (axis==='z') g.rotateX(pi/2);
    return add(parent,g,m,x,y,z);
  }
  // The hollow foot bolts through the deck. The winding chains pass through its center.
  lathe(frame,green,[[0,0],[.19,0],[.202,.007],[.202,.026],[.197,.035],[.149,.035],
    [.144,.044],[.141,.063],[.131,.073],[.11,.113],[.099,.168],[.097,.194],
    [.084,.217],[.073,.568],[.082,.582],[.093,.594],[.094,.62],[0,.62]]);
  bead(frame,brass,.197,.004,.032,true);
  bead(frame,brown,.139,.006,.054,true);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*pi/4,x=.171*Math.sin(a),z=.171*Math.cos(a);
    add(frame,new THREE.CylinderGeometry(.017,.018,.005,12),brown,x,.037,z);
    bolt(frame,gold,x,.045,z,.013,.013,'y').rotation.y=a;
    const upright=new THREE.Group();frame.add(upright);
    upright.rotation.y=a;
    plate(upright,[[0,.225],[-.009,.254],[-.008,.518],[0,.547],[.008,.518],[.009,.254]],
      .011,rib,.084,.002).rotation.x=-.031;
    plate(upright,[[0,.066],[0,.159],[.012,.159],[.017,.137],[.026,.113],
      [.039,.088],[.049,.076],[.049,.066]],.013,rib,-.0065,.002).position.x=.092;
  }
  lathe(frame,brass,[[.089,.164],[.099,.164],[.106,.171],[.106,.19],[.099,.199],
    [.092,.203],[.092,.216],[.087,.222],[.082,.222]],40);
  bead(frame,gold,.102,.003,.188,true);
  bead(frame,brown,.08,.005,.559,true);
  lathe(frame,brass,[[.075,.575],[.091,.575],[.098,.584],[.1,.602],[.108,.612],
    [.108,.622],[.1,.631],[.09,.631]],40);
  // Screwed inspection cover, hinge pins and over-centre catch.
  box(frame,brown,.105,.214,.027,0,.382,.076,.012);
  box(frame,brass,.099,.205,.016,0,.382,.09,.008);
  box(frame,inset,.081,.181,.012,0,.382,.097,.006);
  box(frame,green,.071,.17,.011,0,.382,.102,.005);
  for(const y of [.316,.445]) {
    box(frame,brass,.024,.018,.014,-.038,y,.109);
    add(frame,new THREE.CylinderGeometry(.007,.007,.035,12),gold,-.048,y,.116);
  }
  bolt(frame,gold,.038,.381,.116,.014,.024);
  box(frame,gold,.043,.01,.01,.028,.381,.128);
  // Flared fork casting under the drum.
  plate(frame,[[-.074,.623],[-.087,.687],[-.123,.724],[-.176,.752],[-.164,.801],
    [-.114,.825],[.114,.825],[.164,.801],[.176,.752],[.123,.724],[.087,.687],[.074,.623]],
    .134,green,-.067,.01);
  plate(frame,[[-.055,.638],[-.074,.71],[-.114,.747],[.114,.747],[.074,.71],[.055,.638]],
    .158,brass,-.079,.005);
  for(const z of [-.088,.088]) for(const x of [-.044,.044]){
    bolt(frame,brown,x,.697,z,.013,.018);
  }
  const head=new THREE.Group();
  head.position.y=height;
  frame.add(head);
  lathe(head,brass,[[0,-.112],[.274,-.112],[.282,-.103],[radius,-.085],
    [radius,.085],[.282,.103],[.274,.112],[0,.112]],72,true);
  // Twin radial gate slots and fixed detent teeth between the cheeks.
  for(let i=-4;i<=4;i++){
    const a=i*pi/6;
    add(head,new THREE.BoxGeometry(.012,.008,.061),brown,
      .287*Math.sin(a),.287*Math.cos(a),0).rotation.z=-a;
  }
  for(const sign of [-1,1]) {
    const face=new THREE.Group();head.add(face);
    face.rotation.y=sign<0 ? pi : 0;
    lathe(face,oxide,[[.279,.035],[.287,.035],[.287,.069],[.279,.069]],64,true);
    bead(face,gold,.285,.004,.033);
    bead(face,brown,.285,.004,.071);
    lathe(face,green,[[.257,.095],[.281,.095],[.284,.104],[.284,.118],
      [.278,.126],[.253,.126],[.25,.116],[.257,.095]],64,true);
    lathe(face,brass,[[.235,.113],[.269,.113],[.272,.124],[.269,.139],
      [.261,.146],[.246,.146],[.238,.138],[.235,.127],[.235,.113]],72,true);
    bead(face,gold,.263,.004,.145);
    bead(face,brown,.238,.004,.133);
    add(face,new THREE.CircleGeometry(.24,72),dial,0,0,.115);
    add(face,new THREE.CircleGeometry(.238,72),lens,0,0,.135);
    for(let i=0;i<12;i++) {
      const a=(i+.5)*pi/6;
      const x=.254*Math.cos(a),y=.254*Math.sin(a);
      add(face,new THREE.CylinderGeometry(.0067,.008,.004,10).rotateX(pi/2),gold,x,y,.1475);
      add(face,new THREE.BoxGeometry(.0115,.002,.001),oxide,x,y,.1496).rotation.z=a*2.31;
    }
    const reply=new THREE.Group();
    face.add(reply);
    reply.rotation.z=-pi/3;
    plate(reply,[[-.012,-.077],[.012,-.077],[.015,-.061],[.01,-.038],[.008,.111],
      [.021,.109],[0,.159],[-.021,.109],[-.008,.111],[-.01,-.038],[-.015,-.061]],
      .004,inset,.118,.001);
    plate(reply,[[-.004,.026],[.004,.026],[.006,.116],[.015,.114],[0,.15],[-.015,.114],
      [-.006,.116]],.002,arrow,.123,0);
    lathe(face,brown,[[0,.116],[.044,.116],[.044,.122],[.04,.128],[0,.128]],32,true);
    lathe(face,gold,[[0,.128],[.031,.128],[.029,.131],[0,.131]],32,true);
    bolt(face,inset,0,0,.131,.016,.006);
    bolt(face,brass,0,0,.134,.009,.002);

    // Port and starboard handles have raised spines and a turned cross grip.
    const lever=new THREE.Group(); face.add(lever);
    lever.rotation.z=-pi/3;
    plate(lever,[[-.036,.276],[-.034,.308],[-.022,.339],[-.017,.398],[-.025,.428],
      [.025,.428],[.017,.398],[.022,.339],[.034,.308],[.036,.276]],
      .021,brass,.041,.004);
    plate(lever,[[-.017,.299],[0,.387],[.017,.299]],.005,brown,.066,.0015);
    bolt(lever,gold,0,.315,.075,.01,.014);
    add(lever,new THREE.CylinderGeometry(.034,.034,.073,24).rotateX(pi/2),gold,0,.431,.062);
    add(lever,new THREE.CylinderGeometry(.024,.024,.015,20).rotateX(pi/2),brown,0,.431,.021);
    bolt(lever,gold,0,.431,.011,.016,.012);
    const grip=lathe(lever,rose,[[.018,.094],[.026,.097],[.028,.104],[.026,.114],
      [.022,.123],[.023,.151],[.03,.19],[.034,.213],[.032,.226],[.024,.236],[0,.236]],20,true);
    grip.position.y=.431;
    add(lever,new THREE.CylinderGeometry(.021,.027,.012,20).rotateX(pi/2),brass,0,.431,.235);
    bolt(lever,gold,0,.431,.244,.012,.007);
  }
  return frame;
}
