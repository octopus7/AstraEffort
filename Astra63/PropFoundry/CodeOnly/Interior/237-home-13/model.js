import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.42, .215, 1];
const pi = Math.PI, tau = 2*pi;

// Porcelain mantel clock in centimetres. The underglaze decoration is drawn
// directly in the model's XY coordinates before firing the two sides.
function glazeMap(brush) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  brush(c);
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}
function paintCase(c) {
  c.translate(512,1024); c.scale(25.6,-25.6);
  const tint=c.createLinearGradient(0,4,0,33);
  for(const [n,v] of [[0,'#93c4bb'],[.12,'#f3e5c4'],[.34,'#fff4d7'],[.63,'#f6edcf'],[1,'#a6d2c3']]) tint.addColorStop(n,v);
  c.fillStyle=tint; c.fillRect(-20,0,40,40);
  c.lineCap='round'; c.lineJoin='round';
  function stem(path,color='#205361',w=.115) {
    c.strokeStyle=color; c.lineWidth=w; c.stroke(new Path2D(path));
  }
  function leaf(x,y,a,w,h,color) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(w,h);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-.9,.24,-.36,.67,.08,1);
    c.bezierCurveTo(.12,.65,1,.33,0,0);
    c.fillStyle=color;c.fill();
    stem('M0 0 Q-.19 .21 .01 .72','#e3bc6c',.047); c.restore();
  }
  function blossom(x,y,size,red=false) {
    c.save();c.translate(x,y);c.scale(size,size);
    for(let j=0;j<5;j++){
      c.beginPath(); c.moveTo(0,0);
      c.bezierCurveTo(-.68,.23,-.59,1.05,-.11,.9);
      c.quadraticCurveTo(.49,1.03,.39,.58);
      c.quadraticCurveTo(.28,.16,0,0);
      const petal=c.createLinearGradient(0,.24,0,.95);
      petal.addColorStop(0,red?'#84382c':'#153852');petal.addColorStop(1,red?'#ee976e':'#4a93a8');
      c.fillStyle=petal;c.fill();c.strokeStyle=red?'#9f432e':'#245371';c.lineWidth=.037;c.stroke();
      stem('M-.035 .17 Q.05 .47 -.01 .74','#e5b667',.045);
      c.rotate(tau/5);
    }
    c.beginPath(); c.arc(0,0,.26,0,tau); c.fillStyle='#d59738'; c.fill();
    c.beginPath(); c.arc(-.03,.045,.133,0,tau); c.fillStyle='#ffe4a6'; c.fill();
    c.restore();
  }
  for(const s of [-1,1]){
    c.save(); c.scale(s,1);
    stem('M0 6 Q4 6 7.4 9.8 C9.9 12.7 9.2 14 8.2 14.7','#af8038',.2);
    stem('M1 6.35 C7.9 5.1 13.3 7.5 12.2 9.9 Q11 11.6 10.6 9.9');
    stem('M3.9 7 C8.1 5.2 10 8.5 9.1 9.7');
    stem('M3.1 6.8 C3.3 9.5 5.6 10.1 6.4 10.9');
    stem('M.35 6.4 C2.3 7.6 .5 10.6 3.1 10.2 Q4 10 3.3 9.5');
    leaf(1.2,6.45,-.75,1.12,3.37,'#317d77');leaf(2,6.56,-1.36,.91,2.68,'#183e59');
    leaf(3.79,7.16,.13,1.16,2.49,'#1d5a61'); leaf(4.43,7.56,-.31,1.04,2.21,'#467b70');
    leaf(5.4,6.8,-1.1,.94,2.72,'#316870');leaf(6.58,8.85,-1.3,.92,1.83,'#214d56');
    leaf(7.87,10,-.47,1.41,3.18,'#347c70');leaf(8.8,7.1,-.96,.79,2.14,'#347c70');
    leaf(10.18,7.15,-1.53,.69,2.29,'#214d56');
    leaf(8.43,11.8,-.72,.72,2.97,'#1e4859');
    blossom(5.93,10.55,1.67); blossom(8.85,8.14,1.06,true);
    blossom(2.73,9.92,.68,true);blossom(10.98,10.09,.81);
    for(let k=0;k<12;k++){
      const t=k/11;
      c.fillStyle='#c38b3b'; c.beginPath(); c.arc(2.2+t*8.3,5.7+.27*t*t,.09,0,tau);c.fill();
    }
    c.restore();
  }
  blossom(0,9.05,1.91);blossom(0,6.75,.58,true);
}
function paintChapters(c) {
  c.translate(512,512);
  const shade=c.createRadialGradient(-60,-120,60,0,0,512);
  shade.addColorStop(0,'#32787c');shade.addColorStop(.68,'#144558');shade.addColorStop(1,'#0d3244');
  c.fillStyle=shade;c.fillRect(-512,-512,1024,1024);
  const gilt='#f0be6b',ivory='#fff1c4';
  function rule(r,w,color){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  rule(473,3,gilt);rule(422,2,gilt);rule(245,5,gilt);rule(233,2,ivory);
  rule(196,1.5,gilt);rule(60,3,gilt);
  c.textAlign='center'; c.textBaseline='middle'; c.font='bold italic 146px "Times New Roman",serif';
  for(let i=0;i<60;i++){
    c.save(); c.rotate(tau*i/60);
    c.fillStyle=i%5?ivory:gilt;
    if(i%5){c.beginPath();c.arc(0,-448,5,0,tau);c.fill()}
    else {
      c.beginPath();c.moveTo(0,-471);c.lineTo(10,-448);c.lineTo(0,-423);c.lineTo(-10,-448);c.fill();
      c.save(); c.translate(0,-333);c.rotate(-tau*i/60);c.scale(.86,1);
      c.fillStyle=ivory; c.fillText(String(i/5||12),-5,6); c.restore();
      c.lineWidth=2.5;c.strokeStyle=gilt;
      c.beginPath();c.moveTo(0,-56);c.bezierCurveTo(-50,-121,-20,-130,0,-177);
      c.bezierCurveTo(20,-130,50,-121,0,-56);c.stroke();
      c.beginPath(); c.arc(0,-214,7,0,tau);c.fillStyle=gilt;c.fill();
    }
    c.restore();
  }
}
export function createProp() {
  const group=new THREE.Group(); group.scale.setScalar(.01);
  function mat(name,color,metalness=0,roughness=.26,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const ceramic=mat('Ivory porcelain with hand painted gentians','#ffffff',0,.23,glazeMap(paintCase));
  const peacock=mat('Peacock blue glaze','#155365',0,.2);
  const jade=mat('Celadon ceramic slip','#7bc0b4',0,.24);
  const cream=mat('Warm translucent white glaze','#fff0cd',0,.21);
  const dark=mat('Brown patinated access plate','#76482c',.54,.45);
  const shadow=mat('Bronze recesses','#362b2a',.31,.47);
  const gold=mat('Fire gilded brass','#e6ab4d',.73,.29);
  const light=mat('Burnished gold mouldings','#ffd27d',.72,.24);
  const copper=mat('Red copper rivets','#c5673e',.6,.35);
  const chapters=mat('Midnight blue fired chapter dial','#fff8f1',.04,.33,glazeMap(paintChapters));
  function add(g,m,x=0,y=0,z=0,ax=0,ay=0,az=0) {
    const o=new THREE.Mesh(g,m); o.position.set(x,y,z);o.rotation.set(ax,ay,az);
    group.add(o); return o;
  }
  function oval(x,y,z,a,b,d,m,rot=0,n=16) {
    const obj=add(new THREE.SphereGeometry(1,n,9),m,x,y,z,0,0,rot);
    obj.scale.set(a,b,d);return obj;
  }
  function round(x,y,z,r,d,m,n=48) {
    return add(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,pi/2);
  }
  function ring(x,y,z,r,b,m,n=56) {
    return add(new THREE.TorusGeometry(r,b,7,n),m,x,y,z);
  }
  function sweep(path,m,r,n=24) {
    return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(([x,y,z])=>new THREE.Vector3(x,y,z))),n,r,6,false),m);
  }
  function base(y,w,h,d,r,m) {
    const shape=new THREE.Shape(), a=w/2-r,b=d/2-r;
    shape.moveTo(-a,-b-r); shape.lineTo(a,-b-r);shape.absarc(a,-b,r,-pi/2,0);
    shape.lineTo(a+r,b);shape.absarc(a,b,r,0,pi/2);
    shape.lineTo(-a,b+r);shape.absarc(-a,b,r,pi/2,pi);
    shape.lineTo(-a-r,-b);shape.absarc(-a,-b,r,pi,1.5*pi); shape.closePath();
    const f=Math.min(h*.38,.36);
    add(new THREE.ExtrudeGeometry(shape,{depth:h-f*2,bevelThickness:f,bevelSize:f,bevelSegments:2,curveSegments:4}),m,0,y-h/2+f,0,-pi/2);
  }
  for(const s of [-1,1])for(const v of [-1,1]){
    const px=s*14.33,pz=v*4.42;
    add(new THREE.CylinderGeometry(1.82,1.68,.48,20),gold,px,.24,pz);
    oval(px,1.37,pz,2.45,1.22,2.12,peacock);
    add(new THREE.CylinderGeometry(1.8,1.83,.6,20),gold,px,2.25,pz);
  }
  base(2.59,35.9,.56,13.1,3,gold);
  base(3.36,36.3,1.18,13.48,3.3,peacock);
  base(4.02,36.5,.33,13.66,3.4,light);
  base(4.64,34.96,1.11,12.48,2.97,jade);
  base(5.19,34.21,.31,12.14,2.87,gold);

  const outline=new THREE.Shape();
  outline.moveTo(-15.9,5.41);outline.lineTo(15.9,5.41);
  outline.bezierCurveTo(15.26,9.4,9.35,9.95,10.4,17.11);
  outline.bezierCurveTo(13.41,25.51,8.53,32.79,0,33.23);
  outline.bezierCurveTo(-8.53,32.79,-13.41,25.51,-10.4,17.11);
  outline.bezierCurveTo(-9.35,9.95,-15.26,9.4,-15.9,5.41);
  const g=new THREE.ExtrudeGeometry(outline,{depth:8.26,bevelThickness:1.43,bevelSize:1.18,bevelSegments:4,curveSegments:18});
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++) g.attributes.uv.setXY(i,.5+p.getX(i)/40,p.getY(i)/40);
  add(g,ceramic,0,0,-4.13);
  const cy=21.91;
  for(const s of [-1,1]){
    // Thick S-scrolls in the ceramic casting with gold tracing down each ridge.
    const scroll=[[11.85,22],[11.68,16.1],[12.34,13.29],[14.47,11.87],[17.14,10.86],[18.18,8.69],[17.22,6.39],[14.87,6.27],[14.41,8.02],[15.4,8.72],[16,8.25]];
    for(const side of [-1,1]){
      const path=(z)=>scroll.map(([x,y])=>[s*x,y,z*side]);
      sweep(path(3.96),peacock,1.14,38);
      sweep(path(5.07),gold,.147,38);
      oval(16*s,8.25,side*5, .46,.46,.33,light);
      sweep([[9.4,23.42],[9.8,17],[10.49,12.53],[12.63,10.08],[14.41,9.37]].map(([x,y])=>[s*x,y,5.57*side]),gold,.09);
    }
    oval(11.59*s,16.61,0,1.21,5.43,4.31,jade,-.036*s);
    for(const z of [-2.46,0,2.46]) {
      sweep([[12.38,19.25],[12.51,16.46],[12.84,14.06],[14.86,10.8],[15.56,7.43],[15.03,5.49]].map(([x,y])=>[s*(x-(z?.21:0)),y,z]),z?jade:gold,z?.47:.16);
    }
    oval(15.12*s,8.01,0,2.53,2.82,4.18,peacock,.28*s);
    // Acanthus handles curve into the crown.
    const handle=[[10.5,20.7,1.38],[11.26,24.2,1.38],[12.93,26.4,1.38],[13.19,28.64,1.38],[11.59,29.74,1.38],[10.65,28.56,1.38],[11.44,27.95,1.38]];
    sweep(handle.map(([x,y,z])=>[s*x,y,z]),peacock,.84,32);
    sweep(handle.map(([x,y,z])=>[s*x,y,z+.8]),light,.11,32);
    oval(s*11.44,27.95,2.18,.37,.37,.24,gold);
    oval(6.55*s,32.07,0,4.8,1.36,2.12,peacock,-s*.44);
    oval(4.09*s,33.55,.61,4.57,1.12,1.58,jade,-s*.5);
    sweep([[.06*s,34.73,3.11],[3.37*s,34.26,2.62],[6.58*s,32.96,2.08],[10.55*s,30.09,1.24]],light,.18);
  }
  // Crown of three porcelain petals.
  for(const s of [-1,0,1]){
    oval(s*1.57,s?34.8:35.75,2.23,s?.94:1.24,s?2.54:3.38,1.54,s?peacock:cream,-s*.58);
    sweep([[s*.36,33.44,3.31],[s*1.26,s?34.42:35.64,3.77],[s*2.55,s?36.29:38.66,3.14]],gold,.121,14);
  }
  oval(0,33.14,4.27,1.52,1.08,.93,gold);
  oval(0,33.21,5.04,.81,.61,.46,peacock);

  round(0,cy,5.51,10.55,1.06,peacock,80);
  ring(0,cy,5.96,10.59,.18,gold,72);
  ring(0,cy,6.12,9.86,.45,jade,72);
  ring(0,cy,6.38,9.21,.44,gold,72);
  round(0,cy,6.02,9.51,.73,dark,72);
  ring(0,cy,6.54,8.75,.145,light,72);
  add(new THREE.CircleGeometry(8.82,80),chapters,0,cy,6.48);
  for(const s of [-1,1]){
    round(2.74*s,cy-2.31,6.55,.56,.18,shadow,20);
    ring(2.74*s,cy-2.31,6.68,.54,.096,gold,20);
    add(new RoundedBoxGeometry(.37,.37,.21,1,.05),copper,2.74*s,cy-2.31,6.67,0,0,.45*s);
  }
  function fleur(length,a,z,b) {
    const shape=new THREE.Shape();
    shape.moveTo(0,length); shape.lineTo(.62*b,length-1.71);
    shape.quadraticCurveTo(.72*b,length-2.4,.18*b,length-2.91);
    shape.lineTo(.26*b,-.62);shape.quadraticCurveTo(.92*b,-1.13,0,-1.85);
    shape.quadraticCurveTo(-.92*b,-1.13,-.26*b,-.62);shape.lineTo(-.18*b,length-2.91);
    shape.quadraticCurveTo(-.72*b,length-2.4,-.62*b,length-1.71);shape.closePath();
    const cut=new THREE.Path(); cut.absellipse(0,length-1.84,.28*b,.54,0,tau,true);shape.holes.push(cut);
    add(new THREE.ExtrudeGeometry(shape,{depth:.14,bevelSize:.038,bevelThickness:.04,bevelSegments:1,curveSegments:6}),light,0,cy,z,0,0,a);
  }
  fleur(4.93,.982,6.9,1.16); fleur(7.53,-.792,7.25,.84);
  round(0,cy,7.61,.72,.42,gold,28);oval(0,cy,7.81,.43,.43,.33,copper);
  // Rear service hatch with pierced brass grille, latch and hinge.
  round(0,cy,-5.6,8.63,.45,shadow,64);
  ring(0,cy,-5.86,8.42,.38,gold,64);
  round(0,cy,-5.88,8.14,.47,dark,64);
  ring(0,cy,-6.12,6.26,.14,gold);
  for(let i=-4;i<=4;i++){
    const len=2*Math.sqrt(5.72**2-(i*1.12)**2);
    add(new RoundedBoxGeometry(len,.46,.19,1,.089),shadow,0,cy+i*1.12,-6.14);
  }
  for(const s of [-1,1]){
    add(new RoundedBoxGeometry(2.23,1.23,.53,1,.23),gold,s*8.58,cy,-6.05);
    round(s*8.76,cy,-6.42,.31,.27,copper,16);
  }
  return group;
}
