import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [0.328, 0.15, 1];

// Wall regulator. Cabinet layout in centimetres, back cleat against the wall.
const pi = Math.PI, tau = 2*pi;
function paint(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function veneer(c, n) {
  const data = c.createImageData(n,n);
  for (let y=0, i=0; y<n; y++) for (let x=0; x<n; x++) {
    const a=x*tau/n, b=y*tau/n;
    const grain=26*a + 1.3*Math.sin(b+3*a)+2*Math.sin(3*a+Math.sin(b))+.2*Math.cos(16*a+3*b);
    const pore=Math.pow(.5+.5*Math.sin(3*grain+.9*Math.sin(28*a-b)),6);
    const v=214+9*Math.cos(5*a+Math.sin(b))+11*Math.sin(grain)+6*Math.sin(2*grain)+8*Math.sin(2*b+a)-23*pore+5*Math.sin(x*113.1+y*47.9);
    data.data[i++]=v+9; data.data[i++]=v+2; data.data[i++]=v; data.data[i++]=255;
  }
  c.putImageData(data,0,0);
}
function clockFace(c,n) {
  c.translate(n/2,n/2); c.scale(n/1000,n/1000);
  const glaze = c.createRadialGradient(-80,-100,120,0,0,505);
  glaze.addColorStop(0,'#fff9dc'); glaze.addColorStop(.83,'#f7eac6'); glaze.addColorStop(1,'#cead79');
  c.fillStyle=glaze; c.fillRect(-500,-500,1000,1000);
  function rule(r,w,color) {
    c.beginPath(); c.arc(0,0,r,0,tau); c.lineWidth=w; c.strokeStyle=color; c.stroke();
  }
  const ink='#221e20', ochre='#ad793c';
  rule(468,5,ink); rule(430,3,ink); rule(277,4,ink); rule(268,2,ochre);
  rule(238,2,ochre); rule(78,3,ochre); rule(64,1,ochre);
  const roman=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  c.textAlign='center'; c.textBaseline='middle';
  for (let i=0;i<60;i++) {
    c.fillStyle=ink;
    c.fillRect(i%5?-2:-5,-467,i%5?4:10,37);
    if (!(i%5)) {
      c.save(); c.scale(.75,1.21);
      c.font='bold 109px "Times New Roman",serif';
      c.fillText(roman[i/5],0,-287,199); c.restore();
      c.beginPath(); c.arc(0,-448,9,0,tau); c.fill();
    }
    c.rotate(tau/60);
  }
  for (let i=0;i<120;i++) {
    c.fillStyle=ochre; c.fillRect(-2,-258,4,11);
    c.rotate(tau/120);
  }
  c.strokeStyle=ochre; c.lineWidth=2;
  for(let i=0;i<8;i++){
    c.beginPath(); c.ellipse(0,-113,13,31,0,0,tau); c.stroke(); c.rotate(pi/4);
  }
}
export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.01);
  const timber=paint(512,veneer);
  function surface(name,color,metalness=0,roughness=.45,map=null) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const wood=surface('Hand rubbed walnut','#ac5b32',0,.36,timber);
  const honey=surface('Quarter sawn walnut highlights','#d58a49',0,.4,timber);
  const trim=surface('Dark shellac edge moulding','#733922',0,.35,timber);
  const inside=surface('Fumed oak interior','#4f3026',0,.6,timber);
  const lining=surface('Velvet shadow lining','#2e2425',.08,.58);
  const brass=surface('Warm brushed brass','#dfa149',.74,.31);
  const burnish=surface('Polished brass arris','#ffcf6c',.74,.25);
  const bronze=surface('Antiqued bronze','#995922',.63,.38);
  const blue=surface('Blued steel hands','#192331',.53,.29);
  const dial=surface('Fired ivory dial with Roman chapters','#ffffff',.04,.36,paint(1024,clockFace));
  const glass=surface('Pale green cabinet glazing','#9ce3d7',.12,.16);
  glass.transparent=true; glass.opacity=.085; glass.depthWrite=false;
  const etch=surface('Gilt glass pinstripe','#efc581',.4,.39);
  function add(g,m,x,y,z,ax=0,ay=0,az=0,along=false){
    if(m.map===timber) {
      const p=g.attributes.position, uv=g.attributes.uv;
      for(let k=0;k<p.count;k++){
        const a=p.getX(k), b=p.getY(k), d=p.getZ(k);
        uv.setXY(k,((along?b:a)+d*.81+x)*.044,((along?a:b)+d*.25+y)*.021);
      }
    }
    const mesh=new THREE.Mesh(g,m);
    mesh.position.set(x,y,z); mesh.rotation.set(ax,ay,az); root.add(mesh);
    return mesh;
  }
  function board(x,y,z,w,h,d,r,m,along=w>h) {
    return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,0,0,0,along);
  }
  function turn(x,y,z,profile,m,count=20) {
    return add(new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),count),m,x,y,z);
  }
  function round(x,y,z,r,d,m,count=48) {
    return add(new THREE.CylinderGeometry(r,r,d,count),m,x,y,z,pi/2);
  }
  function bead(x,y,z,r,t,m,n=48,start=0,arc=tau) {
    return add(new THREE.TorusGeometry(r,t,7,n,arc),m,x,y,z,0,0,start);
  }
  function panel(path,z,d,m,b=.12,x=0,y=0,a=0) {
    return add(new THREE.ExtrudeGeometry(path,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:8}),m,x,y,z,0,0,a);
  }
  function stud(x,y,z,r=.36){
    round(x,y,z,r,.18,brass,12);
    board(x,y,z+.1,1.36*r,.095,.06,.02,bronze).rotation.z=.64;
  }

  // Rear door and keyhole hanging plate. Recessed case sides sit inside the cornices.
  board(0,49.7,-7.8,39.6,66.3,1.9,.35,trim);
  board(0,49.6,-8.7,35.6,62.3,.48,.18,wood);
  board(0,50,-6.55,36,64,.8,.15,inside);
  board(0,77.2,-9.1,4.5,7.7,.42,.2,bronze);
  round(0,76.5,-9.36,1.03,.2,lining,20);
  board(0,77.55,-9.34,.8,2.7,.18,.08,lining);
  for(const side of [-1,1]){
    board(side*18.7,49.6,-.6,2.65,66,14.6,.25,wood);
    board(side*20.02,49.7,-.85,.28,57.6,10.6,.12,trim);
    board(side*20.21,49.7,-.85,.28,56.5,9.4,.12,wood);
    for(const z of [-6.85,5.25])board(side*20.1,49.7,z,.6,64,1,.22,honey);
    board(side*17.6,49.8,-8.94,1.3,64,.62,.15,honey);
    for(const y of [20.2,79.2]){
      board(side*20.26,y,-.78,.7,1.3,12,.22,honey);
      round(side*15.5,y,-9.05,.4,.2,brass,12);
    }
  }
  // Lower apron and droplet finials.
  const apron=new THREE.Shape();
  apron.moveTo(-19,14); apron.lineTo(-19,11.8);
  apron.bezierCurveTo(-9,12,-11,5.4,0,5.4); apron.bezierCurveTo(11,5.4,9,12,19,11.8);
  apron.lineTo(19,14); apron.closePath(); panel(apron,-6.5,13.8,wood,.27);
  const pendant=[[0,0],[.51,.24],[.78,.9],[.66,1.4],[1.49,2.3],[1.61,3.1],[1.36,3.8],[.87,4.4],[1.05,5],[1.94,5.2],[2.1,5.75],[1.92,6.1],[0,6.1]];
  turn(0,0,1.8,pendant,trim,18);
  turn(0,4.5,1.8,[[1.08,0],[1.35,.22],[1.18,.54]],brass);
  for(const s of [-1,1]) {
    turn(s*16.2,6.4,1.6,pendant,trim,16);
    for(let k=0;k<3;k++) {
      const x=s*(1.4+2.5*k);
      board(x,9.7+k*.65,7.41,1.1,4.4-k*1.25,.6,.26,honey).rotation.z=-s*.26;
    }
  }
  function course(y,h,w,d,m,r=.26) {board(0,y,.8,w,h,d,r,m)}
  course(13.63,1.48,42,18,trim); course(14.85,1.12,45,19.6,honey);
  course(15.76,.78,43.8,19.1,trim); course(16.9,1.85,41.7,18.8,wood);
  course(17.96,.52,42.8,19.2,honey);
  // Turned pillars with contrasting capitals and collars.
  for (const s of [-1,1]){
    const x=s*17.84;
    board(x,50,6.95,5.34,64,2.38,.24,trim);
    board(x,21,8.06,5.36,5.8,4.12,.35,wood);
    board(x,78,8.06,5.36,7.1,4.12,.35,wood);
    turn(x,23.7,8.41,[[0,0],[2.65,0],[2.72,.58],[2.42,1.08],[1.8,1.46],[2.18,1.93],[2.21,2.75],[1.67,3.31],[1.48,4.11],[1.92,5.2],[1.83,6.02],[1.66,6.45],[1.79,36],[1.56,44],[1.95,44.5],[1.8,45.3],[1.53,45.65],[2.24,47.4],[2.26,48.1],[1.86,48.58],[2.66,49.5],[2.68,50.9],[0,50.9]],wood,20);
    for(const [y,r] of [[25,2.34],[29.85,1.91],[68,2],[72.4,2.36]]){
      turn(x,y,8.41,[[r-.24,-.3],[r,-.17],[r,.17],[r-.24,.3]],brass,20);
    }
    for(const y of [21,78]) {
      round(x,y,10.13,1.91,.25,trim,24);
      bead(x,y,10.4,1.5,.15,honey,20);
      round(x,y,10.44,.92,.28,brass,20);
      stud(x,y,10.63,.49);
    }
    for(const y of [35,63]){
      board(s*14.89,y,8,.96,4.8,1.1,.2,bronze);
      if(s===1)turn(s*14.89,y,8.72,[[0,-2.28],[.53,-2.28],[.53,2.28],[0,2.28]],brass,10);
    }
  }
  // Deep glazed lower door, concentric gong, brass drum weights and a lenticular bob.
  board(0,33,-5.4,31.5,31,1,.23,lining);
  for(const r of [8.5,9.8,11.1]) bead(0,33.9,-4.8,r,.19,bronze,32);
  for(const s of [-1,1]){
    const x=s*9.28, y=s>0?33.8:36.4;
    board(x,y+10,-1.6,.21,13,.27,.08,brass);
    turn(x,y,-1.6,[[0,-6],[.62,-6],[.65,-5.25],[1.48,-4.9],[1.58,-4.52],[1.59,4.52],[1.42,4.91],[.53,5.45],[.45,6.1],[0,6.1]],brass);
    for(const h of [-4.21,4.21])turn(x,y+h,-1.6,[[1.58,-.3],[1.69,-.23],[1.69,.23],[1.58,.3]],bronze);
    board(s*14.37,32.61,6.68,1.82,29,2.46,.19,wood);
    board(s*13.43,32.6,7.63,.43,28.7,.59,.16,honey);
  }
  for(let i=-2;i<=2;i++)board(i*.81,41.1,2.28,.47,18.4,.59,.15,i%2?bronze:burnish);
  for(const y of [39.3,44.2])board(0,y,2.59,4.65,.69,.76,.23,brass);
  turn(0,31.05,2.55,[[0,-9.55],[.61,-9.55],[.61,-8.62],[1.16,-8.45],[1.16,-7.67],[.54,-7.42],[.54,0],[0,0]],burnish);
  round(0,31.05,2.58,7.49,1.82,bronze);
  bead(0,31.05,3.6,7.04,.52,burnish);
  const bob=add(new THREE.SphereGeometry(6.83,40,12),brass,0,31.05,3.44); bob.scale.z=.31;
  bead(0,31.05,5.14,4.03,.108,burnish,40);
  round(0,31.05,5.55,1.02,.35,burnish,24); stud(0,31.05,5.76,.54);
  board(0,19.15,6.68,27.4,1.98,2.5,.18,wood);
  board(0,46.42,6.67,27.4,2.52,2.5,.18,wood);
  board(0,32.5,7.14,26.85,25.3,.15,.05,glass);
  for (const s of [-1,1]){
    board(s*12.27,32.55,7.29,.13,20.7,.1,.03,etch);
    for(const v of [-1,1]){
      board(s*5.38,32.55+v*11.86,7.29,10.75,.13,.1,.03,etch);
      board(s*11.51,32.55+v*11.10,7.29,.13,2.18,.1,.03,etch).rotation.z=-v*s*pi/4;
    }
  }
  round(-14.18,32.9,8.1,.81,.65,brass,16);
  round(-14.18,32.9,8.72,.64,.64,burnish,16);
  // Dial, stepped cast bezel, winding squares, pierced spade hands.
  const cy=64;
  board(0,64.4,5.48,31.1,34.2,3.51,.38,wood);
  round(0,cy,7.37,16.68,1.95,trim,72);
  bead(0,cy,8.22,16.1,.49,honey,72);
  round(0,cy,8.59,15.72,.81,bronze,72);
  bead(0,cy,9.2,15.08,.68,brass,72);
  bead(0,cy,9.38,14.34,.17,burnish,72);
  add(new THREE.CircleGeometry(14.38,80),dial,0,cy,9.29);
  for(const s of [-1,1]){
    round(s*5.14,cy-3.72,9.36,.94,.18,lining,20);
    bead(s*5.14,cy-3.72,9.49,.97,.135,bronze,20);
    board(s*5.14,cy-3.72,9.52,.79,.79,.3,.07,brass).rotation.z=.34*s;
  }
  function pointer(length,b,z,a) {
    const shape=new THREE.Shape();
    shape.moveTo(0,length); shape.quadraticCurveTo(.42*b,length-1.51,1*b,length-2.51);
    shape.bezierCurveTo(1.4*b,length-3.6,.21*b,length-3.63,.23*b,length-4.32);
    shape.lineTo(.43*b,-.67);shape.lineTo(0,-1.71);shape.lineTo(-.43*b,-.67); shape.lineTo(-.23*b,length-4.32);
    shape.bezierCurveTo(-.21*b,length-3.63,-1.4*b,length-3.6,-b,length-2.51);
    shape.quadraticCurveTo(-.42*b,length-1.51,0,length);
    const hole=new THREE.Path();hole.absellipse(0,length-2.57,.45*b,.74,0,tau,true);shape.holes.push(hole);
    panel(shape,z,.21,blue,.045,0,cy,a);
  }
  pointer(9.63,1.23,9.65,.964); pointer(12.85,.76,10.03,-pi/3);
  round(0,cy,10.37,1.23,.35,blue,28); round(0,cy,10.71,.81,.41,burnish,24);
  stud(0,cy,11.03,.51);

  // Swept pediment and a small carved shell beneath the crown.
  course(81.89,1.35,42.4,18.6,trim); course(83.25,1.64,44.63,19.9,wood);
  course(84.47,.68,45.55,20.6,honey); course(85.5,1.58,47.4,21.26,trim);
  course(86.49,.56,46.86,20.7,wood);
  const crest=new THREE.Shape();
  crest.moveTo(-17.8,86.48);crest.lineTo(-17.8,88.75);
  crest.bezierCurveTo(-10,88.5,-10,96.7,0,96.7);
  crest.bezierCurveTo(10,96.7,10,88.5,17.8,88.75);
  crest.lineTo(17.8,86.48);crest.closePath();
  panel(crest,-4.78,12.85,wood,.35);
  for(const s of [-1,1]){
    const arc=new THREE.CubicBezierCurve3(new THREE.Vector3(0,96.45,8.33),new THREE.Vector3(s*10,96.45,8.33),new THREE.Vector3(s*10,88.54,8.33),new THREE.Vector3(s*17.8,88.54,8.33));
    add(new THREE.TubeGeometry(arc,18,.49,7),honey,0,0,0);
    turn(19.85*s,86.66,4.64,[[0,0],[2,0],[2,.64],[1.38,1.31],[1.24,1.8],[1.8,2.64],[1.82,3.47],[1.39,4.42],[.71,5.05],[.38,5.71],[0,6]],wood);
    turn(19.85*s,88.38,4.64,[[1.31,-.27],[1.62,0],[1.41,.28]],brass);
  }
  bead(0,87.27,8.38,7.27,.31,trim,36,0,pi);
  for(let i=-4;i<=4;i++){
    const a=i*.33, t=add(new THREE.SphereGeometry(1,10,6),i%2?brass:honey,3.59*Math.sin(a),87.48+3.59*Math.cos(a),8.49,0,0,-a);
    t.scale.set(.51,2.77,.39);
  }
  round(0,87.52,8.78,1.39,.62,bronze,24);
  round(0,87.52,9.18,.9,.51,burnish,20);
  root.position.z=-.009;
  return root;
}
