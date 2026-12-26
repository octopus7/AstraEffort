import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Warded dock lock. Millimetre patterns are converted to metres at assembly.
export const view=[.475,.29,1];

export function setState(root,active){
  const bow=root.getObjectByName('Captive iron shackle');
  bow.position.y=active ? .034 : 0;
  bow.rotation.y=active ? .784 : 0;
}

export function createProp(){
  const P=Math.PI,T=2*P, v=a=>new THREE.Vector3(...a);
  const root=new THREE.Group();
  const parts=new Map();
  const metal=(name,color,roughness=.53,metalness=.36)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  function add(m,g,p=[0,0,0],rot=[0,0,0],group=root){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    g.applyQuaternion(Array.isArray(rot)?new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)):rot);
    g.translate(...p);
    if(!parts.has(group))parts.set(group,new Map());
    const bin=parts.get(group);
    if(!bin.has(m))bin.set(m,[]);
    bin.get(m).push(g);
  }
  function rod(m,a,b,r,q=r,n=12,group=root){
    const d=v(b).sub(v(a));
    add(m,new THREE.CylinderGeometry(q,r,d.length(),n),v(a).lerp(v(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(v([0,1,0]),d.normalize()),group);
  }
  function block(m,p,w,h,d,b=.003,r=[0,0,0],group=root){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),p,r,group);
  }
  function finish(){
    for(const [group,bin] of parts){
      for(const [material,list] of bin){
        const mesh=new THREE.Mesh(mergeGeometries(list,false),material);
        mesh.geometry.scale(.001,.001,.001);
        mesh.name=material.name;
        group.add(mesh);
      }
    }
    return root;
  }

  root.name='Iron warded padlock';
  const shackle=new THREE.Group();
  shackle.name='Captive iron shackle';
  shackle.position.set(-.026,0,0);
  root.add(shackle);

  const core=metal('Laminated iron case',0x35444c,.57,.58);
  const plate=metal('Burnished blue iron',0x516571,.49,.5);
  const bright=metal('Polished plate edges',0x839394,.443,.62);
  const charcoal=metal('Blued iron bands',0x26333c,.54,.47);
  const black=metal('Shadow inside the wards',0x11191c,.99,.02);
  const rust=metal('Old red oxide',0x814831,.68,.29);
  const bronze=metal('Darkened bronze bearings',0x955733,.52,.58);
  const brass=metal('Old brass key plate',0xc58a43,.42,.61);
  const gold=metal('Brass edge highlights',0xe3b568,.38,.64);
  const bow=metal('Case hardened iron',0x819198,.386,.673);
  const wear=metal('Shackle wear',0xb4bbb4,.34,.73);
  const signs=[-1,1];

  // Pitting, worn areas and traces of oxide concentrated at the mechanical joints.
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=512;
    const c=sheet.getContext('2d');
    let seed=683192;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const patina=c.createLinearGradient(87,62,302,465);
    patina.addColorStop(0,'#c4baab');patina.addColorStop(.3,'#ffffff');patina.addColorStop(.65,'#f7f7f5');patina.addColorStop(1,'#c4b7ac');
    c.fillStyle=patina;c.fillRect(0,0,512,512);
    for(let i=0;i<530;i++){
      const x=rnd()*512,y=rnd()*512,r=2+rnd()*18;
      const fade=c.createRadialGradient(x,y,0,x,y,r);
      fade.addColorStop(0,'rgba(68,46,34,'+(.03+.15*rnd())+')');
      fade.addColorStop(1,'rgba(86,73,60,0)');
      c.fillStyle=fade;c.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<3900;i++){
      const x=rnd()*512,y=rnd()*512,r=.13+rnd()**4*1.27;
      c.fillStyle=i%5?'#27231d62':'#e17c3586';
      c.fillRect(x-r,y-r,r*2.07,r*1.51);
      if(i%17===0){
        c.strokeStyle='#614e393e';c.lineWidth=.4+rnd();
        c.beginPath();c.moveTo(x,y);c.lineTo(x+4+rnd()*30,y-4+rnd()*8);c.stroke();
      }
    }
    const tex=new THREE.CanvasTexture(sheet);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    for(const m of [plate,core,brass,bow])m.map=tex;
  }
  function stamp(m,shape,z,d,b,s=1,y=36){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:9});
    g.scale(s,s,1);g.translate(0,y*(1-s),z+b);
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(Math.abs(n.getZ(i))>.56)uv.setXY(i,.5+x/100,.125+y/100);
      else if(Math.abs(n.getX(i))>.56)uv.setXY(i,.5+z/66,y/86);
      else uv.setXY(i,.5+x/100,.5+z/68);
    }
    add(m,g);
  }
  function keyhole(){
    const p=new THREE.Path();
    p.moveTo(-2.91,37.6);p.bezierCurveTo(-10.86,40.66,-8.2,52.3,0,52.3);
    p.bezierCurveTo(8.2,52.3,10.86,40.66,2.91,37.6);
    p.lineTo(5.82,22.8);p.lineTo(-5.82,22.8);p.closePath();
    return p;
  }
  function shield(hole=false){
    const p=new THREE.Shape();
    p.moveTo(-14,1.65);p.lineTo(14,1.65);
    p.bezierCurveTo(26,1.65,40,10.3,44,21.3);
    p.quadraticCurveTo(46,25.3,46,31.5);p.lineTo(46,51);
    p.bezierCurveTo(46,59,42,59,42,66.3);
    p.quadraticCurveTo(42,70,38,70);p.lineTo(-38,70);
    p.quadraticCurveTo(-42,70,-42,66.3);
    p.bezierCurveTo(-42,59,-46,59,-46,51);
    p.lineTo(-46,31.5);p.quadraticCurveTo(-46,25.3,-44,21.3);
    p.bezierCurveTo(-40,10.3,-26,1.65,-14,1.65);p.closePath();
    if(hole)p.holes.push(keyhole());return p;
  }
  // Laminations retain the ward plates and leave the front key slot recessed.
  stamp(core,shield(),-13,26,1.65);
  for(const s of signs){
    stamp(rust,shield(),s===1?12.86:-13.87,1.01,.41,1.014);
    stamp(bright,shield(),s===1?13.7:-16.5,2.8,1.17,1.006);
    stamp(charcoal,shield(),s===1?16.39:-17.6,1.21,.48,.982);
    stamp(plate,shield(s===1),s===1?17.51:-20.4,2.89,1.02,.938);
  }
  rod(black,[0,37,17.57],[0,37,17.71],16.3,16.3,24);

  function escutcheon(){
    const s=new THREE.Shape();
    s.moveTo(-5.7,15.45);s.quadraticCurveTo(-12.6,15.45,-12.6,21.3);
    s.bezierCurveTo(-12.6,28,-10.6,29,-15.2,34);
    s.bezierCurveTo(-24.6,44,-15.7,57.9,-7.1,58.3);
    s.quadraticCurveTo(0,63.04,7.1,58.3);
    s.bezierCurveTo(15.7,57.9,24.6,44,15.2,34);
    s.bezierCurveTo(10.6,29,12.6,28,12.6,21.3);
    s.quadraticCurveTo(12.6,15.45,5.7,15.45);
    s.closePath();s.holes.push(keyhole());return s;
  }
  stamp(bronze,escutcheon(),20.35,1.34,.52,1.078,38);
  stamp(brass,escutcheon(),21.53,2.59,.89,1,38);
  function screw(x,y,z,s,r,head,slot,angle){
    const p=h=>[x,y,z+s*h];
    rod(charcoal,p(-.36),p(.44),1.37*r,1.2*r,16);
    rod(head,p(.4),p(1.06),r,r,16);
    rod(head,p(1.045),p(1.55),r,.83*r,16);
    if(slot)block(bronze,p(1.55),r*1.53,r*.25,.18,.07,[0,0,angle]);
  }
  for(const s of signs){
    screw(s*13.34,43.9,24.08,1,1.64,gold,true,s*.317);
    screw(s*8.16,20.56,24.08,1,1.31,gold,true,s*1.114);
    // Riveted cheek plates, with a softer peened head on the back.
    for(const f of signs){
      for(const [x,y] of [[32.4,54.42],[32.6,22.22],[14,10.22]]){
        const p=z=>[s*x,y,z*f];
        rod(charcoal,p(20.14),p(21.14),4.83,4.47,16);
        rod(f===1?bronze:core,p(21.1),p(21.57),3.79,3.71,16);
        const cap=new THREE.SphereGeometry(3.218,12,6);
        cap.scale(1,1,.65);
        add(f===1?brass:bright,cap,p(21.37));
      }
    }
  }
  // The top bridge has two through-bores and bronze bushings for the bow.
  const bridge=new THREE.Shape();
  bridge.moveTo(-37,-15);bridge.lineTo(37,-15);
  bridge.quadraticCurveTo(42,-15,42,-10);bridge.lineTo(42,10);
  bridge.quadraticCurveTo(42,15,37,15);bridge.lineTo(-37,15);
  bridge.quadraticCurveTo(-42,15,-42,10);bridge.lineTo(-42,-10);
  bridge.quadraticCurveTo(-42,-15,-37,-15);bridge.closePath();
  for(const s of signs){
    const bore=new THREE.Path();bore.absarc(26*s,0,8.19,0,T,true);bridge.holes.push(bore);
  }
  const cap=new THREE.ExtrudeGeometry(bridge,{depth:3.85,bevelSize:.88,bevelThickness:.88,bevelSegments:2,curveSegments:10});
  cap.rotateX(-P/2);
  const p=cap.attributes.position,u=cap.attributes.uv;
  for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/87,.5+(p.getZ(i)+.3*p.getY(i))/36);
  add(core,cap,[0,70.26,0]);
  block(bright,[0,67.91,0],88,3.48,33,.947);
  for(const s of signs){
    const x=s*26;
    function bush(m,profile){
      add(m,new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),32),[x,0,0]);
    }
    rod(black,[x,70.84,0],[x,71.71,0],8.14,8.14,28);
    bush(charcoal,[[7.35,71.5],[12.6,74.69],[13,75.6],[12.33,76.94],[10.57,78.17],[7.43,78.17],[7.35,71.5]]);
    bush(brass,[[10.73,77.86],[10.54,78.91],[9.79,79.63],[7.71,79.63],[7.34,79.16],[7.34,77.82]]);
    bush(bronze,[[12.84,75.21],[13.36,75.6],[13.34,76.06],[12.56,76.63]]);
  }
  // One-piece rolled bow. The long heel stays inside the lock, and the
  // relieved toe clears its bearing before the group swings open.
  const pts=[];
  for(let i=0;i<=12;i++)pts.push(v([0,25+i*6.5,0]));
  for(let i=1;i<=24;i++){
    const t=i*P/24;
    pts.push(v([26-26*Math.cos(t),103+26*Math.sin(t),0]));
  }
  for(let j=1;j<=5;j++)pts.push(v([52,103-j*6.2,0]));
  const hoop=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),88,7.04,22,false);
  add(bow,hoop,[0,0,0],[0,0,0],shackle);
  const shaft=(m,y,Y,r,R)=>rod(m,[52,y,0],[52,Y,0],r,R,22,shackle);
  shaft(wear,71.18,72.08,6.51,7.042);
  shaft(core,65.07,71.24,4.725,4.725);
  shaft(wear,64.35,65.38,7.04,6.29);
  shaft(bow,60.51,64.36,7.04,7.04);
  shaft(wear,58.67,60.52,5.23,7.04);
  rod(core,[0,24.8,0],[0,25.1,0],7,7,22,shackle);
  // The rear bears a small relief anchor, the maker's mark on this dock lock.
  rod(charcoal,[0,38,-20.36],[0,38,-21.09],21.94,21.83,42);
  rod(core,[0,38,-21],[0,38,-21.36],19.76,19.42,42);
  add(bronze,new THREE.TorusGeometry(20.68,.81,7,42),[0,38,-21.19]);
  add(bright,new THREE.TorusGeometry(3.34,1.19,8,18),[0,51,-21.82]);
  block(bright,[0,36,-21.76],3.45,23.64,1.88,.58);
  block(bright,[0,44.58,-21.75],19.41,2.81,2.08,.72);
  const stock=new THREE.Shape();
  stock.moveTo(0,20.42);
  stock.quadraticCurveTo(8.6,25.8,12.46,31.25);
  stock.lineTo(15.22,29.83);stock.lineTo(14.72,38.1);stock.lineTo(7.16,34.72);
  stock.lineTo(9.63,33.04);stock.quadraticCurveTo(5.25,27.3,0,27.09);
  stock.quadraticCurveTo(-5.25,27.3,-9.63,33.04);
  stock.lineTo(-7.16,34.72);stock.lineTo(-14.72,38.1);stock.lineTo(-15.22,29.83);
  stock.lineTo(-12.46,31.25);stock.quadraticCurveTo(-8.6,25.8,0,20.42);stock.closePath();
  stamp(bright,stock,-22.75,1.49,.33);
  return finish();
}
