import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.39, .18, 1];
const tau = 2 * Math.PI;

// The fired chapter ring, in millimetres. The minute track, figure placement
// and eccentric seconds register are independent of browser pixel density.
function chapterRing() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1536;
  const ctx = canvas.getContext('2d');
  ctx.scale(3,3);
  ctx.translate(256,256);
  let seed=87542;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const ink='#22252a', oxide='#ac412e';
  const ground=ctx.createRadialGradient(-24,-30,25,0,0,257);
  [[0,'#fff6d9'],[.68,'#f8ebcd'],[.90,'#f5e5c3'],[.96,'#debc87'],[1,'#795842']].forEach(([v,c])=>ground.addColorStop(v,c));
  ctx.fillStyle=ground;
  ctx.fillRect(-256,-256,512,512);
  function circle(r,c,w) {
    ctx.lineWidth=w; ctx.strokeStyle=c;
    ctx.beginPath(); ctx.arc(0,0,r,0,tau); ctx.stroke();
  }
  function number(n,x,y,size,c,sx=.88) {
    ctx.save(); ctx.translate(x,y); ctx.scale(sx,1);
    ctx.fillStyle=c; ctx.font='bold '+size+'px Georgia, "Times New Roman",serif';
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(n,0,size*.06);
    ctx.restore();
  }
  function divisions(ri,ro,w,major){
    for(let i=0;i<60;i++){
      const size=(i%5 ? w:major);
      ctx.fillStyle=ink; ctx.fillRect(-size/2,-ro,size,ro-ri);
      ctx.rotate(tau/60);
    }
  }
  circle(247,oxide,.95); circle(225,ink,1.85); circle(205,ink,1.85);
  divisions(205,225,2.1,7);
  circle(200,ink,.65);
  for(let i=1;i<=12;i++){
    const x=Math.sin(i*tau/12), y=-Math.cos(i*tau/12);
    number(String(i*5).padStart(2,'0'),x*236,y*236,16,oxide,.88);
    number(i,x*167,y*167,68,ink,.87);
  }
  circle(125,'#ad8150',.8); circle(121,'#ad8150',.65);
  ctx.save(); ctx.translate(0,74);
  circle(42,ink,1.1); circle(40,ink,.48); divisions(34,40,.68,1.6);
  for(let i=1;i<=6;i++){
    const x=Math.sin(i*tau/6), y=-Math.cos(i*tau/6);
    number(i*10,x*25,y*25,12,ink);
  }
  ctx.restore();
  // Speckled brown edges left where the retaining lip bears on the enamel.
  for(let i=0;i<11000;i++){
    const a=tau*random(),r=250*(1-Math.pow(random(),2.45)),s=random()*1.65;
    ctx.fillStyle='rgba(100,57,32,'+(.02+.20*random())+')';
    ctx.fillRect(Math.sin(a)*r,Math.cos(a)*r,s,.25+s*.5);
  }
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Machine hall wall regulator';
  // Workshop drawings use mm, origin of the movement at the center of the hands.
  const clock=new THREE.Group();
  root.add(clock); clock.scale.setScalar(.001); clock.position.y=.334;
  const mat=(name,color,metalness,roughness,extra={})=>new THREE.MeshStandardMaterial({
    name,color,metalness,roughness,...extra
  });
  const caseGreen=mat('Bottle green stove enamel',0x225554,.42,.34,{vertexColors:true});
  const roll=mat('Green rolled edge',0x34736b,.46,.31,{vertexColors:true});
  const seam=mat('Oiled cast iron',0x253135,.52,.46);
  const rim=mat('Hand rubbed brass',0xd4a05a,.8,.30,{vertexColors:true});
  const socket=mat('Dark bronze sockets',0x89502a,.61,.4);
  const gold=mat('Bright screw brass',0xe6b863,.74,.26);
  const pin=mat('Nickel plated steel',0xabc1c0,.8,.32);
  const ink=mat('Blued steel hands',0x162335,.49,.28);
  const red=mat('Vermilion seconds pointer',0xc63623,.25,.31);
  const face=mat('Fired ivory dial',0xe6dfd6,.05,.61,{map:chapterRing()});
  const glass=mat('Clear curved clock crystal',0xdaf7ff,.16,.12,{
    opacity:.065,transparent:true,depthWrite:false
  });
  function add(g,m,x=0,y=0,z=0){
    const obj=new THREE.Mesh(g,m); obj.position.set(x,y,z); clock.add(obj); return obj;
  }
  function turn(profile,m,x=0,y=0,z=0,n=80){
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
    g.rotateX(Math.PI/2);
    if(m.vertexColors){
      const pos=g.attributes.position, cols=[];
      for(let i=0;i<pos.count;i++){
        const a=Math.atan2(pos.getY(i),pos.getX(i));
        const k=pos.getZ(i);
        const p=.93+.045*Math.sin(13*a+.05*k)+.065*Math.cos(7*a-.06*k)+.026*Math.sin(31*a+k);
        cols.push(p,p*.996,p*.98);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    }
    return add(g,m,x,y,z);
  }
  const ring=(r,t,z,m,x=0,y=0,n=80)=>add(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  const box=(w,h,d,x,y,z,m)=>add(d>6&&h>8&&w>8?
    new RoundedBoxGeometry(w,h,d,1,Math.min(w*.4,3.2)):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function pressed(shape,d,bevel,x,y,z,m){
    return add(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:10}),m,x,y,z);
  }
  function screw(x,y,z,r,angle=0,sign=1){
    const h=turn([[0,0],[r,0],[r,.25*r],[.89*r,.52*r],[.45*r,.66*r],[0,.66*r]],gold,x,y,z,16);
    if(sign<0)h.rotation.y=Math.PI;
    box(r*1.5,.2*r,.55,x,y,z+sign*r*.66,seam).rotation.z=angle;
  }

  // Wide wall flange, drawn shell, removable front bezel, felt gasket.
  turn([[0,-84],[328,-84],[332,-83],[334,-80],[334,-72],[331,-69],
    [315,-69],[308,-65],[304,-55],[300,20],[301,29],[309,33],[311,38],
    [310,42],[306,46],[246,46],[246,31],[0,31]],caseGreen);
  turn([[325,-68],[329,-72],[331,-71],[330,-67],[326,-65],[317,-65],[316,-68]],roll);
  ring(304,4,-43,seam);
  turn([[300,-43],[305,-42],[306,-38],[305,-34],[301,-33]],roll);
  turn([[301,23],[305,24],[305,29],[301,30]],rim);
  ring(305,4,46,seam);
  turn([[258,47],[308,47],[312,50],[313,55],[312,60],[308,64],
    [299,69],[288,71],[282,70],[278,65],[275,48],[258,47]],caseGreen);
  turn([[296,69],[301,68],[305,69],[305,71],[302,74],[298,73],[296,69]],roll);
  turn([[276,66],[283,68],[286,71],[286,76],[282,81],[276,82],[270,80],
    [265,75],[260,74],[259,70],[259,65],[253,56],[252,48],[252,41],[257,41],[276,66]],rim);
  ring(259,2.7,69,socket);
  ring(275,1.9,82,gold);
  ring(252,2,44,seam);
  add(new THREE.CircleGeometry(256,96),face,0,0,42);
  turn([[259,71],[240,73],[157,76],[80,78],[0,79]],glass);
  // Slotted top ear and two small mounting ears cast with the flange.
  function ear(a,large){
    const s=new THREE.Shape();
    s.moveTo(-58,314);s.quadraticCurveTo(-39,326,-36,349);
    s.bezierCurveTo(-31,391,31,391,36,349);
    s.quadraticCurveTo(39,326,58,314);s.closePath();
    const hole=new THREE.Path();
    hole.absarc(0,347,large?12:10,0,tau,false);
    s.holes.push(hole);
    pressed(s,12,2.5,0,0,-82,paint).rotation.z=a;
    const x=-347*Math.sin(a), y=347*Math.cos(a);
    ring(large?15.5:13.5,2.5,-67,seam,x,y,28);
  }
  // Non-revolved castings use flat enamel.
  const paint=mat('Painted hinge castings',0x235956,.38,.37);
  ear(0,true); ear(2.41,false); ear(-2.41,false);
  const rubbed=mat('Rubbed enamel primer',0xa48c61,.55,.53);
  // Isolated nicks on the high spots of both cast mouldings.
  for (const [a,l,r,z] of [[.52,.024,302,73.6],[.55,.008,302,73.6],
    [2.73,.038,302,73.6],[2.775,.009,302,73.6],[4.16,.017,302,73.6],
    [4.18,.034,302,73.6],[5.84,.012,302,73.6],[.2,.033,328,-66],
    [1.19,.014,328,-66],[5.57,.052,328,-66],[5.63,.009,328,-66]]) {
    add(new THREE.TorusGeometry(r,.88,4,5,l),rubbed,0,0,z).rotation.z=a;
  }
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8,x=293*Math.sin(a),y=293*Math.cos(a);
    screw(x,y,70,5.7,a*3);
  }

  // Three-piece knuckle at nine and spring catch at three.
  function knuckle(x,y,z,width,h,m) {
    add(new THREE.CylinderGeometry(width,width,h,20),m,x,y,z);
  }
  for(const y of [-35,35]){
    box(29,28,44,-309,y,22,paint);
    knuckle(-322,y,44,13,28,socket);
  }
  box(27,40,18,-311,0,55,paint); knuckle(-322,0,44,13,39,gold);
  knuckle(-322,0,44,7,108,pin);
  box(32,62,40,307,0,10,paint);
  box(27,55,29,314,0,39,seam);
  box(26,49,11,315,0,59,gold);
  box(9,34,63,328,0,21,gold);
  screw(315,0,64,8,1.1);
  for(const y of [-18,18])knuckle(328,y,14,7,9,pin);

  // Square winding arbor is recessed into a spun brass eyelet.
  const wx=-66,wy=-63;
  turn([[13,42],[14,44],[12,46],[9,46],[8,45],[0,45]],socket,wx,wy,0,28);
  ring(10,1.7,46,gold,wx,wy,28);
  add(new THREE.CircleGeometry(9,24),ink,wx,wy,46.2);
  box(8,8,4,wx,wy,48,pin).rotation.z=.37;
  // The pointers occupy different depths. The moving spindle clears the glass.
  const hour=new THREE.Shape();
  hour.moveTo(0,-38);hour.lineTo(-8,-25);hour.lineTo(-6,42);
  hour.bezierCurveTo(-6,68,-18,80,-18,97);
  hour.bezierCurveTo(-18,110,-5,120,0,147);
  hour.bezierCurveTo(5,120,18,110,18,97);
  hour.bezierCurveTo(18,80,6,68,6,42);
  hour.lineTo(8,-25);hour.closePath();
  const eye=new THREE.Path();eye.absarc(0,96,8.5,0,tau,false);hour.holes.push(eye);
  const hourA=(2-9/60)*tau/12,minuteA=-9*tau/60;
  pressed(hour,2.3,1.15,0,0,51,ink).rotation.z=hourA;
  ring(7.2,1.3,54,gold,-96*Math.sin(hourA),96*Math.cos(hourA),24);
  const min=new THREE.Shape();
  min.moveTo(0,-48);min.lineTo(-6,-36);min.lineTo(-4,123);
  min.lineTo(-8,143);min.lineTo(0,208);min.lineTo(8,143);
  min.lineTo(4,123);min.lineTo(6,-36);min.closePath();
  pressed(min,2.2,.85,0,0,57,ink).rotation.z=minuteA;
  box(1.7,117,.9,-84*Math.sin(minuteA),84*Math.cos(minuteA),60,gold).rotation.z=minuteA;
  turn([[0,42],[16,42],[18,45],[18,49],[14,51],[13,61],[11,64],[0,64]],rim,0,0,0,40);
  screw(0,0,64,8,.9);
  const secondA=-2.05;
  box(2.45,50,2,-11*Math.sin(secondA),-74+11*Math.cos(secondA),48,red).rotation.z=secondA;
  ring(3.1,1.35,48,red,12*Math.sin(secondA),-74-12*Math.cos(secondA),16);
  screw(0,-74,47,4.8,.27);

  // Rear service panel sits within the wall flange.
  turn([[0,-86],[217,-86],[221,-84],[221,-82],[0,-82]],seam);
  ring(212,3.1,-86,socket);
  turn([[0,-88],[188,-88],[194,-84],[0,-84]],caseGreen);
  for(let i=0;i<6;i++) {
    const a=i*tau/6;
    screw(203*Math.sin(a),203*Math.cos(a),-86,6,a,-1);
  }
  for(const y of [-65,-39,-13,13,39,65]) {
    const w=160-Math.abs(y)*.7;
    box(w,12,3,0,y,-88,seam);
    box(w+6,3,5,0,y+6,-89,paint);
  }
  return root;
}
