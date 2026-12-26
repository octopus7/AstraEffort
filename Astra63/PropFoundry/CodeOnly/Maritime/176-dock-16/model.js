import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.37,1.25,1];
const pi = Math.PI, tau = 2*pi;

// The entire paper card turns on a jewel bearing. The fixed red lubber mark sits above it.
function makeCard() {
  if (typeof document === 'undefined') return null;
  const paper = document.createElement('canvas');
  paper.width=paper.height=1024;
  const ctx = paper.getContext('2d');
  ctx.translate(512,512);
  const ink='#092332', vermilion='#b03020', ochre='#966123', cream='#eddbb0';
  const shade=ctx.createRadialGradient(0,0,240,0,0,510);
  shade.addColorStop(0,cream);
  shade.addColorStop(.8,'#ddc08e');
  shade.addColorStop(1,'#ba9260');
  ctx.fillStyle=shade;
  ctx.fillRect(-512,-512,1024,1024);
  function circle(r,line,w) {
    ctx.strokeStyle=line;
    ctx.lineWidth=w;
    ctx.beginPath(); ctx.arc(0,0,r,0,tau); ctx.stroke();
  }
  function shard(tip,root,width,color) {
    ctx.beginPath();
    ctx.moveTo(0,-tip);
    ctx.lineTo(width,-root);
    ctx.lineTo(0,0);
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
    ctx.strokeStyle=ink;
    ctx.lineWidth=3.5;
    ctx.stroke();
  }
  circle(487,ink,10); circle(449,ink,4); circle(422,ochre,4);
  circle(321,ink,3); circle(315,ink,3); circle(228,ochre,6);
  circle(208,ink,2);
  for(let i=0;i<360;i++){
    ctx.fillStyle=i%10 ? ink : vermilion;
    const w=i%10===0 ? 7 : i%5===0 ? 5 : 2.65;
    ctx.fillRect(-w/2,-484,w,i%10===0 ? 40 : i%5===0 ? 28 : 15);
    ctx.rotate(tau/360);
  }
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  for(let i=0;i<32;i++) {
    ctx.fillStyle=ink;
    ctx.beginPath();
    ctx.moveTo(-7,-318);ctx.lineTo(0,-299);ctx.lineTo(7,-318);
    ctx.fill();
    if(i%4===0) {
      const cardinal=['N','NE','E','SE','S','SW','W','NW'][i/4];
      ctx.fillStyle=i===0 ? vermilion : ink;
      ctx.font=i%8===0 ? 'bold 118px Georgia, serif' : 'bold 56px Georgia, serif';
      ctx.fillText(cardinal,0,-365);
    } else if (i%2===0) {
      ctx.fillStyle=ochre;
      ctx.beginPath(); ctx.arc(0,-367,7,0,tau); ctx.fill();
    }
    ctx.rotate(tau/32);
  }
  for (let level=0;level<3;level++) {
    ctx.save();
    if (level===0) ctx.rotate(pi/8);
    if (level===1) ctx.rotate(pi/4);
    const count=level===0 ? 8 : 4;
    for(let i=0;i<count;i++) {
      const tip=[203,251,306][level],width=[28,52,65][level],root=[72,85,107][level];
      const north=i===0 && level===2;
      shard(tip,root,-width,north ? vermilion : level===0 ? ochre : ink);
      shard(tip,root,width,north ? '#f68c41' : level===2 ? '#dfb567' : cream);
      ctx.rotate(tau/count);
    }
    ctx.restore();
  }
  circle(60,ink,9); circle(50,cream,9);
  const tex = new THREE.CanvasTexture(paper);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=8;
  return tex;
}

export function createProp() {
  const compass = new THREE.Group();
  compass.name = 'Gimballed ship compass with soft iron correctors';
  const paint = (name,color,metalness,roughness) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const brass = paint('Brushed marine brass',0xd6a154,.69,.32);
  const polished = paint('Buffed brass lip',0xf2c47a,.75,.23);
  const bronze = paint('Unpolished gunmetal bronze',0x916333,.69,.4);
  const copper = paint('Spun copper float bowl',0xbd633d,.67,.38);
  const green = paint('Starboard green iron',0x19775b,.26,.28);
  const red = paint('Port red iron',0xb43226,.23,.3);
  const coating = paint('Deep sea green enamel',0x1c4f52,.34,.33);
  const seal = paint('Oiled leather gasket',0x403024,.07,.59);
  const teak = [0x934525,0xb65d2b,0x9c512a,0xa8552b].map((v,i)=>
    paint('Teak stave '+(i+1),v,.02,.42));
  const card = new THREE.MeshStandardMaterial({
    name:'Letterpress rose on varnished paper',color:0xd8ddd9,map:makeCard(),roughness:.79
  });
  const crystal = new THREE.MeshStandardMaterial({
    name:'Pale blue compass crystal',color:0xbde9ee,transparent:true,opacity:.085,
    metalness:.28,roughness:.12,depthWrite:false
  });
  function add(g,m,x=0,y=0,z=0) {
    const piece = new THREE.Mesh(g,m);
    piece.position.set(x,y,z);
    compass.add(piece);
    return piece;
  }
  function spin(m,points,n=48,start=0,arc=tau) {
    const profile=points.map(([r,y])=>new THREE.Vector2(r,y));
    return add(new THREE.LatheGeometry(profile,n,start,arc),m);
  }
  function rolled(m,r,t,y,n=56) {
    return add(new THREE.TorusGeometry(r,t,6,n).rotateX(pi/2),m,0,y);
  }
  function post(m,r,h,x,y,z,n=16) {
    return add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function rounded(m,w,h,d,x,y,z,r=.004) {
    return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function screw(x,y,z,r,turn) {
    add(new THREE.CylinderGeometry(r*.81,r,.0038,10),polished,x,y,z);
    add(new THREE.BoxGeometry(1.33*r,.0007,.22*r),seal,x,y+.00198,z).rotation.y=turn;
  }
  // Low binnacle with a rebated deck flange and a quartered teak drum.
  spin(coating,[[0,0],[.196,0],[.2,.005],[.2,.014],[.196,.018],
    [.171,.018],[.169,.028],[.164,.036],[0,.036]]);
  rolled(brass,.195,.003,.016);
  for (let i=0;i<16;i++) {
    const turn=tau*(i-.5)/16;
    const angle=tau*i/16;
    const profile=[[.156,.032],[.156,.053],[.153,.123],[.157,.154]];
    spin(teak[(i*3+Math.floor(i/4))%4],profile,1,turn,tau/16);
    if (i%2) screw(.183*Math.sin(angle),.0195,.183*Math.cos(angle),.0077,i);
  }
  spin(brass,[[.156,.028],[.165,.03],[.165,.043],[.16,.048],[.153,.048]],48);
  rolled(bronze,.156,.003,.051);
  spin(brass,[[.151,.135],[.162,.135],[.169,.142],[.169,.151],[.174,.153],
    [.174,.164],[.166,.172],[.122,.172],[.122,.136],[.151,.135]]);
  rolled(polished,.168,.003,.149);
  // Small access slide and finger pull for adjusting the magnets inside the casing.
  rounded(bronze,.11,.082,.015,0,.092,.151);
  rounded(brass,.102,.075,.012,0,.092,.158);
  rounded(teak[0],.088,.061,.008,0,.092,.163);
  rounded(coating,.077,.05,.006,0,.092,.168);
  for (const x of [-.033,.033]) {
    rounded(brass,.009,.012,.018,x,.092,.18,.003);
  }
  add(new THREE.CylinderGeometry(.006,.006,.073,12).rotateZ(pi/2),polished,0,.092,.188);

  // Fixed arms support the Kelvin balls. The inner bowl can tip on two orthogonal axes.
  for (const side of [-1,1]) {
    const ballPaint=side<0 ? red : green;
    rounded(coating,.181,.031,.07,side*.23,.145,0,.008);
    rounded(brass,.144,.01,.055,side*.246,.161,0,.003);
    rounded(bronze,.113,.019,.042,side*.207,.124,0,.005).rotation.z=side*.208;
    rounded(coating,.031,.107,.06,side*.219,.199,0,.009);
    add(new THREE.CylinderGeometry(.017,.017,.072,16).rotateZ(pi/2),brass,side*.205,.245,0);
    add(new THREE.CylinderGeometry(.022,.022,.011,8).rotateZ(pi/2),polished,side*.239,.245,0);
    add(new THREE.CylinderGeometry(.014,.014,.033,16).rotateX(pi/2),polished,0,.245,side*.172);
    add(new THREE.CylinderGeometry(.016,.016,.009,10).rotateX(pi/2),brass,0,.245,side*.2);
    add(new THREE.BoxGeometry(.019,.0035,.002),seal,0,.245,side*.2045).rotation.z=.6;
    const bx=side*.311;
    post(bronze,.034,.018,bx,.149,0);
    post(polished,.024,.018,bx,.166,0);
    add(new THREE.SphereGeometry(.073,32,20),ballPaint,bx,.23,0);
    post(ballPaint,.018,.007,bx,.302,0);
    post(brass,.011,.005,bx,.308,0,6);
  }
  spin(coating,[[.178,.232],[.194,.232],[.199,.237],[.199,.254],
    [.195,.258],[.178,.258],[.175,.255],[.175,.236],[.178,.232]],64);
  rolled(brass,.193,.003,.258);
  rolled(bronze,.196,.003,.235);
  for(let i=0;i<4;i++) {
    const a=pi/4+i*pi/2;
    screw(.183*Math.cos(a),.259,.183*Math.sin(a),.0054,a);
  }
  spin(copper,[[0,.153],[.108,.153],[.133,.174],[.15,.2],
    [.156,.226],[.156,.271],[0,.271]],64);
  rolled(bronze,.156,.004,.229);
  spin(brass,[[.151,.259],[.163,.259],[.168,.264],[.168,.282],[.164,.287],
    [.145,.287],[.14,.282],[.14,.265],[.151,.259]],72);
  rolled(polished,.164,.0028,.286,72);
  rolled(seal,.14,.003,.279,72);
  rolled(polished,.143,.0017,.285,72);
  for (let i=0;i<12;i++) {
    const t=i*tau/12;
    screw(.153*Math.sin(t),.288,.153*Math.cos(t),.0057,t*3.51);
  }
  add(new THREE.CircleGeometry(.143,80).rotateX(-pi/2),card,0,.274);
  spin(polished,[[0,.274],[.014,.274],[.014,.276],[.009,.279],[0,.279]],24);
  post(coating,.0058,.002,0,.279,0);
  add(new THREE.CircleGeometry(.14,72).rotateX(-pi/2),crystal,0,.281);
  const index = new THREE.Shape();
  index.moveTo(-.008,0); index.lineTo(.008,0); index.lineTo(0,-.022); index.closePath();
  add(new THREE.ExtrudeGeometry(index,{depth:.002,bevelEnabled:false}).rotateX(-pi/2),
    red,0,.283,-.145);
  return compass;
}
