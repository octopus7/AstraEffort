import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [1.19,.57,1];

export function createProp(){
  const model=new THREE.Group(), groups=new Map();
  model.name='Geared hand winch';
  const mat=(name,color,metalness=.45,roughness=.46)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const casting=mat('Bottle green iron','#196361'), edge=mat('Green enamel mouldings','#39877f',.39),
    blue=mat('Cast iron recesses','#163d43'), black=mat('Greased steel','#23303a',.59),
    steel=mat('Milled tooth faces','#667986',.7,.34), bright=mat('Polished steel','#b5c0bc',.75,.28),
    rust=mat('Red lead gear paint','#b13c27',.3), red=mat('Vermilion flanges','#d35731',.35),
    brass=mat('Mechanism brass','#d5973c',.66,.32), light=mat('Turned brass highlights','#efb85b',.62,.3),
    darkBrass=mat('Oil stained bronze','#966029',.63), cord=mat('Hemp rope','#d7aa67',.04,.86),
    shade=mat('Hemp strand shade','#bc8649',.03,.84), wood=mat('Hand rubbed walnut','#a64f24',.08,.42),
    worn=mat('Walnut bead edges','#d67733',.06,.45);
  const V=p=>new THREE.Vector3(...p), Y=V([0,1,0]), both=[1,-1], TAU=2*Math.PI;
  function add(g,m,p,q){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(p,size,m,r=0,q)=>add(r?new RoundedBoxGeometry(...size,1,r):new THREE.BoxGeometry(...size),m,p,q);
  function cyl(a,b,r,m,n=14,r2=r){
    const d=V(b).sub(V(a)), h=d.length();
    add(new THREE.CylinderGeometry(r2,r,h,n),m,V(a).lerp(V(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  const axle=(x,y,z,r,w,m,n=24,t=r)=>cyl([x-w/2,y,z],[x+w/2,y,z],r,m,n,t);
  const vertical=(x,y,z,r,h,m,n=12,t=r)=>cyl([x,y,z],[x,y+h,z],r,m,n,t);
  const ring=(x,y,z,r,h,m,n=32)=>add(new THREE.TorusGeometry(r,h,6,n).rotateY(Math.PI/2),m,[x,y,z]);
  const v2=p=>new THREE.Vector2(...p);
  function cast(x,depth,s,m,b=.004){
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelThickness:b,bevelSize:b,bevelEnabled:b>0,bevelSegments:1,curveSegments:8});
    g.translate(0,0,b-depth/2);
    add(g.rotateY(-Math.PI*.5),m,[x,0,0]);
  }
  function pipe(p,r,m,n=18,t=9){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V)),n,r,t,false),m);
  }
  const cy=.701, cz=.042, py=.872, pz=-.342;
  // Two hollow cast side standards, tied through the feet and again under the barrel.
  for(const s of both) {
    const x=s*.443;
    box([x,.041,0],[.192,.082,1.147],blue,.018);
    box([x,.092,0],[.163,.061,1.077],casting,.014);
    for(const t of both) {
      const z=t*.48;
      box([x,.027,z],[.256,.054,.213],edge,.019);
      for(const k of both){
        vertical(x+k*.089,.051,z,.036,.02,black);
        vertical(x+k*.089,.064,z,.027,.031,brass,6);
        vertical(x+k*.089,.095,z,.014,.01,steel,8);
      }
      axle(x,.207,t*.364,.069,.176,edge);
      axle(s*.536,.207,t*.364,.051,.018,black);
      axle(s*.56,.207,t*.364,.036,.033,light,6);
      axle(x,.366,t*.303,.026,.149,brass,8);
    }
    const frame=new THREE.Shape();
    frame.moveTo(-.476,.095);frame.lineTo(-.428,.824);
    frame.quadraticCurveTo(-.446,1.028,-.26,.963);
    frame.lineTo(.068,.833);frame.quadraticCurveTo(.167,.811,.189,.666);
    frame.lineTo(.469,.095);frame.lineTo(.228,.095);
    frame.bezierCurveTo(.12,.393,-.136,.393,-.256,.095);frame.closePath();
    const relief=new THREE.Path();
    relief.moveTo(-.299,.37);relief.lineTo(-.297,.739);
    relief.quadraticCurveTo(-.298,.832,-.228,.786);relief.lineTo(-.138,.74);
    relief.quadraticCurveTo(-.105,.716,-.135,.668);relief.lineTo(-.267,.373);
    relief.quadraticCurveTo(-.281,.351,-.299,.37);
    frame.holes.push(relief);cast(x,.105,frame,casting,.009);
    for(const side of both) {
      const u=x+side*.055;
      pipe([[u,.127,.265],[u,.313,.104],[u,.335,.006],[u,.295,-.14],[u,.12,-.303]],.019,edge,13,6);
      cyl([u,.139,.41],[u,.663,.141],.018,edge,8);
      cyl([u,.136,-.429],[u,.84,-.386],.019,edge,8);
    }
    for(const [y,z,r] of [[cy,cz,.141],[py,pz,.095]]){
      axle(x,y,z,r,.168,blue);
      axle(x,y,z,r*.847,.185,edge);
      axle(x,y,z,r*.65,.211,darkBrass);
      box([x,y+r*.587,z],[.144,.067,r*1.677],casting,.015);
      for(const t of both)vertical(x,y+r*.596+.027,z+t*r*.595,.021,.033,brass,6);
      vertical(x,y+r*.58+.029,z,.018,.064,darkBrass);
      vertical(x,y+r*.58+.076,z,.031,.039,light,12,.024);
    }
  }
  for(const s of both) {
    axle(0,.207,s*.364,.033,.896,black);
    axle(0,.207,s*.364,.044,.711,steel);
    for(const t of both)axle(t*.329,.207,s*.364,.054,.047,brass);
  }
  // Deep flanged drum with a full first layer of tightly wound rope.
  axle(0,cy,cz,.074,1.371,black);
  axle(0,cy,cz,.181,.768,wood);
  for(const s of both){
    axle(s*.357,cy,cz,.313,.043,black,40);
    axle(s*.347,cy,cz,.309,.046,rust,40);
    ring(s*.336,cy,cz,.309,.013,red,40);
    axle(s*.375,cy,cz,.251,.026,blue,32);
    axle(s*.388,cy,cz,.165,.042,steel);
    ring(s*.386,cy,cz,.216,.016,darkBrass);
    for(let j=0;j<10;j++){
      const a=j*TAU/10;
      axle(s*.39,cy+.239*Math.sin(a),cz+.239*Math.cos(a),.016,.024,brass,6);
    }
  }
  for(let i=0;i<16;i++)ring((i-7.5)*.0405,cy,cz,.2,.0215,i%4===0?shade:cord,24);
  for(let i=0;i<10;i++)ring(.282-i*.041,cy,cz,.236,.0217,i%4===0?shade:cord,28);
  axle(0,py,pz,.039,1.37,steel,18);
  axle(0,py,pz,.049,.689,blue);
  // Cut tooth ring, raised rim and six open spokes. Both gears share a 20 mm module.
  function gear(x,y,z,teeth,phase,w,m){
    const pitch=.01*teeth, bore=teeth>15?pitch-.063:.038;
    const radial=(a,r)=>[z+r*Math.cos(a),y+r*Math.sin(a)];
    const path=[];
    for(let i=0;i<teeth;i++) {
      for(const [f,r] of [[-.5,pitch-.018],[-.35,pitch-.018],[-.17,pitch+.017],[.17,pitch+.017],[.35,pitch-.018]]){
        path.push(v2(radial((i+f)*TAU/teeth+phase,r)));
      }
    }
    const wheel=new THREE.Shape(path);
    const hole=new THREE.Path();
    hole.absarc(z,y,bore,0,TAU,true);
    wheel.holes.push(hole);cast(x,w,wheel,steel,.002);
    if(teeth>15){
      for(let i=0;i<6;i++) {
        const a=i*TAU/6+.34;
        const R=(angle,r)=>v2(radial(a+angle,r));
        const spoke=new THREE.Shape([R(-.339,.076),R(-.086,bore+.008),R(.086,bore+.008),R(.339,.076)]);
        cast(x,.044,spoke,m,.005);
        const [u,h]=radial(a,.232);
        axle(x+.028,h,u,.012,.021,light,6);
      }
      const band=new THREE.Shape();
      band.absarc(z,y,pitch-.027,0,TAU,false);
      const cut=new THREE.Path();cut.absarc(z,y,bore-.012,0,TAU,true);
      band.holes.push(cut);cast(x,.079,band,m,.003);
      ring(x+.042,y,z,pitch-.055,.0067,red,48);
      ring(x+.041,y,z,pitch-.028,.0055,bright,48);
      axle(x,y,z,.114,w+.031,m,32);
      axle(x+.049,y,z,.087,.039,darkBrass);
      axle(x+.075,y,z,.069,.034,light);
      axle(x+.102,y,z,.044,.042,black,6);
      axle(x+.126,y,z,.027,.017,bright);
    } else axle(x,y,z,.062,w+.012,brass,16);
  }
  const contact=Math.atan2(py-cy,pz-cz);
  gear(.602,cy,cz,32,contact,.073,rust);
  gear(.602,py,pz,10,contact+Math.PI+Math.PI/10,.075,brass);
  // Ratchet on the far cheek, gravity pawl and release thumbpiece.
  const saw=[];
  for(let i=0;i<17;i++){
    const t=i*TAU/17;
    for(const [a,r] of [[t,.182],[t+.067,.213],[t+.147,.214]])saw.push(v2([cz+r*Math.cos(a),cy+r*Math.sin(a)]));
  }
  cast(-.59,.058,new THREE.Shape(saw),darkBrass,.003);
  axle(-.628,cy,cz,.146,.036,rust,30);
  ring(-.649,cy,cz,.13,.009,red);
  axle(-.661,cy,cz,.091,.054,black);
  axle(-.705,cy,cz,.057,.065,brass,6);
  for(let j=0;j<6;j++)axle(-.657,cy+.114*Math.sin(j*TAU/6),cz+.114*Math.cos(j*TAU/6),.014,.022,brass,6);
  const pawl=new THREE.Shape([[-.349,.772],[-.22,.777],[-.143,.823],[-.127,.793],[-.149,.733],[-.223,.705],[-.375,.691]].map(v2));
  cast(-.593,.078,pawl,edge,.005);
  axle(-.571,.731,-.326,.044,.222,black);
  axle(-.678,.731,-.326,.032,.034,light,6);
  cyl([-.589,.741,-.327],[-.592,.654,-.51],.019,steel);
  cyl([-.592,.654,-.51],[-.592,.627,-.582],.034,wood);
  axle(-.592,py,pz,.08,.127,casting);
  axle(-.663,py,pz,.05,.043,brass,8);
  // Offset crank and wood grip, free to spin on the through-pin.
  axle(.688,py,pz,.069,.109,black);
  const crank=new THREE.Shape([[-.389,.846],[-.29,.878],[-.386,1.062],[-.574,1.225],
    [-.624,1.168],[-.452,1.003]].map(v2));
  cast(.75,.079,crank,casting,.009);
  axle(.751,py,pz,.091,.093,edge);
  axle(.805,py,pz,.064,.039,brass,8);
  axle(.833,py,pz,.034,.023,bright);
  const handle=(x,r,l,m,r2=r)=>axle(x,1.192,-.602,r,l,m,20,r2);
  handle(.752,.061,.094,edge);
  handle(.817,.033,.086,steel);
  handle(.851,.055,.028,light);
  handle(.887,.06,.046,worn,.069);
  handle(.961,.069,.104,wood,.049);
  handle(1.064,.049,.106,wood,.064);
  handle(1.145,.064,.058,worn,.056);
  handle(1.178,.059,.019,brass);
  handle(1.201,.031,.033,bright,.019);
  // Front delivery roller and the eye splice on the free end.
  const gx=-.102;
  for(const s of both) {
    const x=.286*s;
    cyl([x,.204,.356],[x,.583,.536],.032,casting,10);
    cyl([x,.185,.365],[x,.397,.567],.034,edge,10);
    cyl([x,.397,.567],[x,.583,.536],.034,casting,10);
    axle(x,.581,.533,.064,.099,casting);
    axle(.342*s,.581,.533,.04,.048,light,6);
  }
  axle(0,.581,.533,.051,.522,black);
  axle(0,.581,.533,.073,.437,darkBrass,28);
  for(const s of both)axle(.216*s,.581,.533,.094,.036,light);
  pipe([[gx,.925,.107],[gx,.897,.199],[gx,.761,.415],[gx,.63,.595],[gx,.578,.624],[gx,.384,.624]],.022,cord,22);
  for(let j=0;j<6;j++)vertical(gx,.389+.015*j,.624,.032,.014,j%3===0?shade:cord);
  vertical(gx,.355,.624,.039,.042,darkBrass);
  const eye=new THREE.TorusGeometry(.047,.016,7,20);
  add(eye,steel,[gx,.319,.624]);
  pipe([[gx,.288,.624],[gx-.013,.241,.624],[gx-.07,.167,.624],[gx-.046,.102,.624],
    [gx+.018,.088,.624],[gx+.076,.127,.624],[gx+.083,.182,.624]],.024,steel,18);
  cyl([gx+.083,.169,.624],[gx+.061,.22,.624],.025,steel,10,.004);
  for(const [m,all] of groups)model.add(new THREE.Mesh(mergeGeometries(all),m));
  return model;
}
