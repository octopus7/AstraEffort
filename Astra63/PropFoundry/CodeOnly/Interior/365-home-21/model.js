import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.39, .205, 1];
const pi=Math.PI, tau=2*pi;

// Skeleton alarm, dimensions in mm. The enamel chapter ring leaves a
// continuous opening for the train. All teeth and spokes are cut in relief.
function dialArtwork(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  c.translate(512,512);
  const v=c.createRadialGradient(-30,-50,180,0,0,522);
  v.addColorStop(0,'#dbc598');v.addColorStop(.39,'#fff1cc');v.addColorStop(.89,'#f6e9c7');v.addColorStop(1,'#c3a475');
  c.fillStyle=v;c.fillRect(-512,-512,1024,1024);
  const black='#1a2530',oxide='#a03a29',gold='#a6783d';
  function circle(r,w,v) {
    c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=v;c.stroke();
  }
  circle(480,5,black); circle(443,2,black);circle(306,2,gold);circle(296,3,black);
  c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<60;i++){
    c.save();c.rotate(i*tau/60);c.fillStyle=black;
    c.fillRect(i%5?-2.4:-6.5,-479,i%5?4.8:13,i%5?25:36);
    if(!(i%5)){
      c.save(); c.translate(0,-375);c.rotate(-i*tau/60); c.scale(.8,1);
      c.font='900 141px Georgia,"Times New Roman",serif'; c.fillStyle=i?black:oxide;
      c.fillText(String(i/5 || 12),0,5); c.restore();
      c.fillStyle=black; c.beginPath();c.arc(0,-461,11,0,tau);c.fill();
      c.fillStyle='#cfac65';c.beginPath();c.arc(0,-461,7,0,tau);c.fill();
    }
    c.restore();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}
export function createProp(){
  const root=new THREE.Group();root.scale.setScalar(.001);
  const cy=72;
  function material(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const red=material('Vermilion lacquered tin','#b33122',.23,.31);
  const deep=material('Oxide folded edges','#76291d',.43,.39);
  const lining=material('Dull bronze under the gongs','#986039',.61,.47);
  const brass=material('Drawn brass trim','#da9844',.71,.31);
  const polished=material('Buffed yellow brass','#f5c367',.78,.25);
  const copper=material('Red brass wheel blank','#cd7439',.7,.36);
  const steel=material('Brushed nickel steel','#b9cad0',.76,.3);
  const hands=material('Gun blued steel','#162838',.6,.3);
  const dial=material('Aged enamel with oxblood index','#ffffff',.02,.42,dialArtwork());
  const lume=material('Ochre luminous paste','#f1d28a',.02,.46);
  const rubber=material('Dark rubber buffers','#33292a',.02,.7);
  const plate=material('Parkerized movement plate','#26444b',.45,.49);
  const accent=material('Scarlet alarm hand','#d73019',.18,.35);
  function put(g,m,x,y,z,ax=0,ay=0,az=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(ax,ay,az);root.add(o);return o;
  }
  function slot(x,y,z,w,h,d,m,a=0,r=.16){
    return put(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,0,0,a);
  }
  function rod(a,b,r,m,segments=12,rt=r){
    const from=new THREE.Vector3(...a), to=new THREE.Vector3(...b), axis=to.clone().sub(from);
    const mid=from.add(to).multiplyScalar(.5);
    const obj=put(new THREE.CylinderGeometry(rt,r,axis.length(),segments),m,mid.x,mid.y,mid.z);
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
    return obj;
  }
  function disc(x,y,z,r,d,m,n=28){
    return put(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,pi/2);
  }
  function ring(x,y,z,r,b,m,n=48) {
    return put(new THREE.TorusGeometry(r,b,6,n),m,x,y,z);
  }
  function profile(x,y,z,points,m,a=0,n=36,ax=0){
    return put(new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n),m,x,y,z,ax,0,a);
  }
  function stamp(shape,m,x,y,z,h,a=0,b=0){
    return put(new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:5}),m,x,y,z,0,0,a);
  }
  function screw(x,y,z,r=1.5,m=steel,dir=1){
    disc(x,y,z,r,.83,m,14);
    slot(x,y,z+dir*.45,r*1.47,.35,.11,hands,(x+y)*.28,.05);
  }
  // Rolled shell, brass front retaining lip and stepped snap-back.
  profile(0,cy,0,[[0,-25.7],[54,-25.7],[56.6,-25.2],[58.7,-23.1],[59.6,-20.6],[59.6,17.9],[59.2,20.6],[57,23.1],[54,23.8],[52.9,23.3],[52,21.1],[52,17.7],[0,17.7]],red,0,72,pi/2);
  ring(0,cy,-21.8,59.36,1.19,deep,64);
  ring(0,cy,-17.31,59.61,.62,brass,64);
  ring(0,cy,14.25,59.63,.65,brass,72);
  ring(0,cy,18.72,59.42,1.17,deep,72);
  profile(0,cy,0,[[55.1,21.66],[57.65,21.82],[57.36,24.29],[55.6,26.77],[54.11,27.74],[51.78,27.74],[50.74,26.55],[50.74,23.95],[51.4,23.78]],brass,0,72,pi/2);
  ring(0,cy,27.46,53.17,1.19,polished,72);
  disc(0,cy,18.11,52.55,1.21,plate,72);
  // Working centre: four wheels with a common module of 1 mm.
  function wheel(x,y,count,m,phase) {
    const R=count/2, pitch=tau/count;
    const shape=new THREE.Shape();
    for(let j=0;j<count;j++){
      for(const [offset,r] of [[-.5,R-1.1],[-.32,R-1.1],[-.18,R+.76],[.18,R+.76],[.32,R-1.1]]) {
        const a=pitch*(j+offset);
        if(j===0&&offset===-.5)shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);
        else shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
    }
    shape.closePath();
    const slots=count<15?4:5;
    const hub=count<15?1.76:2.46, inner=R-(count<15?2.03:2.58);
    for(let k=0;k<slots;k++){
      const t=tau*k/slots;
      const hole=new THREE.Path();
      hole.absarc(0,0,inner,t+.116,t+tau/slots-.116,false);
      hole.absarc(0,0,hub,t+tau/slots-.298,t+.298,true);
      hole.closePath();shape.holes.push(hole);
    }
    stamp(shape,m,x,y,20.05,1.54,phase,.086);
    disc(x,y,20.27,1.72,3.59,brass,14);
    disc(x,y,22.17,1.42,.56,hands,14);
    screw(x,y,22.66,.87,steel);
  }
  wheel(-12,cy-6,22,polished,0);
  wheel(9,cy-6,20,copper,pi/20);
  wheel(5.5,cy+10.64,14,polished,.28);
  wheel(-10,cy+10.88,12,steel,.19);
  for(const [x,y] of [[20,6],[-3,-21],[-20,7],[13,16],[-4,20]]){
    disc(x,cy+y,19.78,2.19,2.31,brass,16);
    screw(x,cy+y,21.29,1.45,steel);
  }
  // The chapter ring is planar, with a deep inset allowing the train below.
  put(new THREE.RingGeometry(27.19,52.04,84),dial,0,cy,24.28);
  profile(0,cy,0,[[27.39,19],[27.39,24.05],[26.48,24.54],[26.24,23.6],[26.24,19]],brass,0,60,pi/2);
  ring(0,cy,24.41,27.77,.73,polished,64);
  ring(0,cy,24.56,50.35,.74,deep,72);
  // Separate alarm pointer, pierced luminous hands and pressed cap.
  function hand(L,w,a,z){
    const shape=new THREE.Shape();
    shape.moveTo(0,L); shape.lineTo(w,L*.61);shape.lineTo(.53*w,L*.27);
    shape.lineTo(.6*w,-4.8);shape.lineTo(0,-7);shape.lineTo(-.6*w,-4.8);
    shape.lineTo(-.53*w,L*.27);shape.lineTo(-w,L*.61);shape.closePath();
    stamp(shape,hands,0,cy,z,.49,a,.14);
    const fill=new THREE.Shape();
    fill.moveTo(0,L*.879);fill.lineTo(w*.58,L*.61);fill.lineTo(.21*w,L*.32);
    fill.lineTo(-.21*w,L*.32);fill.lineTo(-w*.58,L*.61);fill.closePath();
    stamp(fill,lume,0,cy,z+.665,.056,a);
  }
  const alarm=new THREE.Shape();
  alarm.moveTo(0,43);alarm.lineTo(3.47,34.7);alarm.lineTo(.82,35.85);alarm.lineTo(.82,-7.5);
  alarm.lineTo(-.82,-7.5);alarm.lineTo(-.82,35.85);alarm.lineTo(-3.47,34.7);alarm.closePath();
  stamp(alarm,accent,0,cy,25.51,.5,-2.87,.08);
  disc(0,cy,24.28,2.46,6,brass,20);
  hand(30,3.54,.982,26.57);hand(46,2.5,-.808,27.7);
  disc(0,cy,28.84,4.62,.96,hands,28);
  disc(0,cy,29.49,3.21,1.16,polished,24);
  screw(0,cy,30.28,1.79,steel);
  for(const s of [-1,1]){
    // Splayed feet with horizontal contact pads.
    const x=s*39.25;
    rod([s*25.45,23.35,1],[x,4.46,2.5],5.17,brass,18,3.35);
    rod([s*26.1,25.39,1],[s*29.56,20.36,1],6.38,polished,18);
    profile(x,0,2.5,[[0,0],[5.59,0],[6.77,1.01],[6.72,2.29],[5.91,3.24],[0,3.24]],rubber,0,20);
    profile(x,2.25,2.5,[[0,0],[6.49,0],[6.75,.67],[6.12,2.07],[4.65,3.92],[0,4.91]],brass,0,20);
    // Twin bells have a separate inner skin, rolled rim, shaft and nut.
    const a=-s*.37, bx=s*33.35, by=134.55;
    function bell(h,p,m,n=36) {
      return profile(bx-Math.sin(a)*h,by+Math.cos(a)*h,0,p,m,a,n);
    }
    bell(-21,[[0,0],[3.46,0],[3.46,36],[0,36]],steel,16);
    bell(-16.79,[[0,0],[6,0],[6,2.28],[4,3.4],[4,5],[0,5]],brass,20);
    bell(0,[[25.9,-1.71],[26.47,.55],[25.83,3.97],[23.54,9.09],[20.22,13.27],[15.47,16.49],[9.97,18.4],[4.99,19.27],[0,19.27]],red);
    bell(0,[[0,17.36],[7,17.32],[15,14.84],[20.47,10.93],[23.55,6.02],[24.81,-1.69]],lining,32);
    bell(0,[[24.65,-1.91],[26.29,-2.13],[27.08,-1.35],[27.04,.08],[26.4,.76],[25.9,.84]],polished);
    bell(18.87,[[0,0],[6.08,0],[6.08,1.47],[4.53,2.31],[0,2.31]],brass,20);
    bell(21,[[0,0],[3.83,0],[3.83,2.8],[3.32,3.57],[0,3.57]],polished,6);
    bell(24.39,[[0,0],[2.4,0],[2.36,.66],[0,1]],steel,12);
  }
  rod([0,129.55,0],[0,141.63,0],1.31,steel);
  rod([-6.33,142.47,0],[6.33,142.47,0],3.32,brass,20);
  rod([-5.79,142.47,0],[5.79,142.47,0],3.5,steel,20);
  // Bent wire carrying bail and its two mounting ears.
  const bow=new THREE.CubicBezierCurve3(new THREE.Vector3(-16.4,125,-19),new THREE.Vector3(-27.6,185,-36),new THREE.Vector3(27.6,185,-36),new THREE.Vector3(16.4,125,-19));
  put(new THREE.TubeGeometry(bow,38,1.92,8),polished,0,0,0);
  // Rear key wings, fluted setting knobs and alarm lever.
  disc(0,cy,-25.92,51.75,1.69,deep,64);
  ring(0,cy,-26.72,50.92,1.29,brass,64);
  disc(0,cy,-26.93,49.96,1,red,64);
  ring(0,cy,-27.24,45.11,.79,deep,56);
  for(const s of [-1,1]){
    const x=21.23*s, y=cy-6.76;
    disc(x,y,-27.85,8.05,1.28,brass);
    disc(x,y,-28.73,6.4,1.34,hands);
    disc(x,y,-31.4,2.95,5.33,steel,20);
    const key=new THREE.Shape();
    key.moveTo(0,2.62);key.bezierCurveTo(14,12.61,17.43,-12.61,0,-2.62);
    key.bezierCurveTo(-17.43,-12.61,-14,12.61,0,2.62);
    for(const d of [-1,1]){
      const hole=new THREE.Path();hole.absellipse(d*6.65,.27,2.21,2.73,0,tau,true);key.holes.push(hole);
    }
    stamp(key,brass,x,y,-36.13,2.93,.66*s,.36);
    screw(x,y,-36.83,1.85,steel,-1);
    const kx=s*12.5,ky=cy+20.46;
    disc(kx,ky,-29.42,3.15,4.51,hands,18);
    disc(kx,ky,-32.28,5.15,3.65,steel,24);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      disc(kx+5.02*Math.sin(a),ky+5.02*Math.cos(a),-32.32,.47,3.32,steel,6);
    }
    screw(kx,ky,-34.4,2.6,brass,-1);
    for(const h of [-30,30]) screw(s*25,cy+h,-27.81,2.32,steel,-1);
    slot(s*17.1,128.61,-20.16,5.74,6.87,5.33,brass,-s*.26,.86);
  }
  slot(0,cy-29.1,-27.68,24.05,4.55,1.16,hands,0,.5);
  slot(-5,cy-29.1,-30.41,6.21,4.28,5.83,steel,0,.54);
  slot(-5,cy-29.1,-33.45,8.63,6.41,1.48,brass,0,.63);
  root.position.z=.003;
  return root;
}
