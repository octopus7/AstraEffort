import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.72,.51,1];

// The casting and the file-cut gripping plates use different surface treatments.
function surface(plate=false){
  const c=document.createElement('canvas'); c.width=c.height=512;
  const g=c.getContext('2d');
  let seed=390;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  g.fillStyle=plate?'#d1d4d9':'#fff8f1'; g.fillRect(0,0,512,512);
  if(plate){
    for(let i=-512;i<1024;i+=16){
      for(const sign of [-1,1]){
        for(const [color,d,w] of [['#ffffff',3,3],['#636671',0,4]]){
          g.beginPath(); g.strokeStyle=color; g.lineWidth=w;
          g.moveTo(i+d,0); g.lineTo(i+d+sign*512,512); g.stroke();
        }
      }
    }
  }else{
    for(let i=0;i<11500;i++){
      g.fillStyle=i%3?'#56291c':'#dbc2a4'; g.globalAlpha=.06+.15*rand();
      const w=1+1.6*rand(); g.fillRect(512*rand(),512*rand(),w,w);
    }
    for(let i=0;i<65;i++){
      const x=rand()*512,y=rand()*512;
      g.fillStyle='#502e26';g.globalAlpha=.24;
      for(let j=0;j<10;j++)g.fillRect(x+rand()*12,y+rand()*6,rand()*5,rand()*3);
    }
  }
  const map=new THREE.CanvasTexture(c);
  map.wrapS=map.wrapT=THREE.RepeatWrapping; map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  return map;
}

export function createProp(){
  const vise=new THREE.Group(); vise.scale.setScalar(.001); // drawing dimensions in mm
  const PI=Math.PI, tau=2*PI, enamel=surface(), teeth=surface(true);
  const material=(name,color,roughness,metalness,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const red=material('Oxide red japan finish',0xa43828,.45,.33,enamel);
  const edge=material('Rubbed vermilion ribs',0xc45337,.44,.32,enamel);
  const wine=material('Deep red lower casting',0x832d25,.49,.33,enamel);
  const steel=material('Oiled tool steel',0x60707c,.32,.76);
  const bright=material('Milled steel',0xb3c1c6,.28,.74);
  const burnish=material('Polished sliding bar',0xc6cece,.21,.82);
  const dull=material('Gunmetal',0x39434c,.39,.64);
  const black=material('Recesses and joints',0x252c31,.56,.4);
  const brass=material('Leaded bronze',0xb47534,.37,.71);
  const gold=material('Burnished brass',0xe1a756,.29,.72);
  const jaw=material('Cross cut hardened steel',0x818991,.38,.67,teeth);
  function add(g,m,x=0,y=0,z=0){
    if(m.map){
      const {position:p,normal:n,uv}=g.attributes;
      const unit=m===jaw?122:160;
      for(let i=0;i<p.count;i++){
        const u=Math.abs(n.getX(i))>.68?p.getZ(i):p.getX(i);
        const v=Math.abs(n.getY(i))>.68?p.getZ(i):p.getY(i);
        uv.setXY(i,(u+x)/unit,(v+y)/unit);
      }
    }
    const o=new THREE.Mesh(g,m); o.position.set(x,y,z);vise.add(o);return o;
  }
  function block(m,x,y,z,w,h,d,r=1.6){
    return add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function pin(m,x,y,z,r,h,axis='y',seg=32){
    const o=add(new THREE.CylinderGeometry(r,r,h,seg),m,x,y,z);
    if(axis==='x')o.rotation.z=PI/2;
    if(axis==='z')o.rotation.x=PI/2;
    return o;
  }
  function turn(m,x,y,z,profile,axis='y',seg=40){
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),seg);
    if(axis==='x')g.rotateZ(-PI/2);
    if(axis==='z')g.rotateX(PI/2);
    return add(g,m,x,y,z);
  }
  function cast(s,m,depth,bevel,z=0){
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:12});
    return add(g,m,0,0,z+bevel-depth/2);
  }
  function bead(m,points,r=2){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(path,points.length*3,r,8),m);
  }
  // A flared three-ear base with open holes for the bench mounting bolts.
  const cx=-40,foot=new THREE.Shape();
  for(let k=0;k<108;k++){
    const t=k*tau/108-PI/2,u=Math.cos(t*3+PI*1.5);
    const r=75+26*Math.pow(Math.max(0,u),4);
    const x=Math.cos(t)*r,y=Math.sin(t)*r;
    if(!k)foot.moveTo(x,y);else foot.lineTo(x,y);
  }
  foot.closePath();
  for(let k=0;k<3;k++){
    const a=tau*k/3-PI/2,x=82*Math.cos(a),z=-82*Math.sin(a);
    const hole=new THREE.Path();hole.absarc(x,-z,9,0,tau,true); foot.holes.push(hole);
    turn(steel,cx+x,0,z,[[13,7],[13,13],[15,13],[16,12],[16,8],[15.5,7],[13,7]],'y',24);
  }
  const flange=cast(foot,wine,15,2.2);
  flange.rotation.x=-PI/2;
  flange.position.set(cx,2.2,0);
  turn(red,cx,0,0,[[12,0],[12,72],[16,72],[19,69],[21,65],[23,65],[23,0]]);
  pin(black,cx,23,0,66,3,'y',52);
  turn(steel,cx,0,0,[[24,0],[24,70],[25,72],[31,72],[32,70],[32,0]],'y',64);
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    const mark=block(i%4===0?bright:dull,cx+71.95*Math.cos(a),i%4===0?28:29.4,71.95*Math.sin(a),.6,i%4===0?5:2.8,1.45,0);
    mark.rotation.y=-a;
  }
  turn(red,cx,0,0,[[31,0],[31,65],[33,68],[38,68],[41,64],[46,59],[57,54],[62,53],[62,0]]);
  pin(edge,cx,37,0,68.5,2.4,'y',56);
  // One bronze-collared turret clamp at each side, each on its own thick boss.
  for(const a of [-1,1]){
    const x=cx-24*a,z=a*56;
    pin(red,x,38,z,16,16);
    pin(dull,x,47,z,13,3);
    pin(brass,x,50,z,10.5,4);
    pin(steel,x,56,z,8.6,9,'y',6);
    pin(steel,x-11*a,56,z,3,40,'x',14);
    pin(bright,x-31*a,56,z,4,6,'x',14);
  }
  // Stationary half, shaped to meet both the rear anvil and the round plinth.
  const back=new THREE.Shape();
  back.moveTo(-132,123);back.lineTo(-132,138);back.lineTo(-96,138);
  back.bezierCurveTo(-80,139,-81,160,-80,171);
  back.lineTo(-38,171);back.lineTo(-38,149);
  back.bezierCurveTo(-37,127,-9,125,12,125);
  back.lineTo(12,64);
  back.bezierCurveTo(-9,61,-11,44,-16,40);
  back.lineTo(-73,40);back.bezierCurveTo(-100,63,-97,114,-132,123);
  back.closePath();
  cast(back,red,96,6);
  // Planed anvil surface and its slightly overhung heel.
  block(wine,-111,137,0,65,12,102,4);
  block(steel,-113,143.5,0,63,9,99,3);
  block(bright,-113,148,0,61,3,97,1.45);
  for(const a of [-1,1]){
    const z=48*a;
    bead(edge,[[-116,127,z],[-91,103,z],[-79,73,z],[-70,52,z]],3);
    bead(edge,[[-76,156,z],[-65,133,z],[-43,122,z],[-17,119,z],[5,119,z]],2.6);
    // Recessed inspection plug, central oilway and straight screwdriver cut.
    pin(wine,-48,91,z,23,4,'z',36);
    turn(edge,-48,91,z,[[0,18],[0,23],[2,23],[4,21],[4,19],[2,18],[0,18]],'z',32).rotation.y=a<0?PI:0;
    pin(dull,-48,91,51*a,13,3,'z');
    pin(brass,-48,91,53*a,10,4,'z');
    pin(gold,-48,91,55*a,8,1.4,'z');
    block(dull,-48,91,55.65*a,12,1.7,.65,.25).rotation.z=.47;
  }
  // Square slide bed, projecting from a replaceable wiper on the fixed body.
  block(wine,14,93,0,17,77,101,6);
  block(steel,22,93,0,7,67,89,3.4);
  block(black,25,93,0,3,55,79,1.5);
  block(steel,41,93,0,70,50,74,3);
  block(bright,40,117.7,0,57,2,68,.8);
  for(const a of [-1,1]){
    block(bright,45,108.5,a*37,43,8,1,.35);
    block(dull,45,81,a*37,43,5,1,.35);
  }
  const front=new THREE.Shape();
  front.moveTo(55,173);front.lineTo(89,173);
  front.bezierCurveTo(89,131,115,129,115,105);
  front.lineTo(115,74);front.quadraticCurveTo(107,56,87,56);
  front.lineTo(70,56);front.quadraticCurveTo(58,56,58,68);
  front.lineTo(58,119);front.quadraticCurveTo(62,132,55,146);front.closePath();
  cast(front,red,97,6);
  for(const a of [-1,1]){
    bead(edge,[[80,160,47*a],[88,132,47*a],[106,105,47*a],[106,79,47*a],[96,68,47*a],[72,66,47*a]],3);
    pin(wine,78,94,48*a,12,4,'z');
    pin(brass,78,94,51*a,7,4,'z',6);
  }
  // Replaceable, cross-hatched jaw liners. The daylight between faces is 64 mm.
  for(const a of [-1,1]){
    const face=10+32*a;
    block(red,face+34*a,163,0,51,24,122,6);
    block(edge,face+34*a,176,0,53,18,125,4.4);
    block(dull,face+34*a,186,0,52,9,124,2.1);
    block(bright,face+34*a,191,0,50,4.5,122,1.7);
    block(steel,face+6*a,179.5,0,13,32,129,1.8);
    block(jaw,face+.4*a,179.5,0,2,29.5,126,.7);
    for(const z of [-40,40]){
      pin(black,face-.65*a,179,z,5.7,.8,'x',20);
      pin(bright,face-1.08*a,179,z,4.6,.55,'x',20);
      block(dull,face-1.4*a,179,z,.5,1.3,8,.16).rotation.x=z*.012;
    }
  }
  // Turned thrust bearing, through-drilled screw head and a loose sliding tommy bar.
  turn(wine,0,93,0,[[107,0],[107,34],[117,34],[122,32],[126,28],[126,0]],'x');
  turn(brass,0,93,0,[[125,0],[125,27],[127,29],[131,29],[133,27],[133,0]],'x');
  pin(gold,131,93,0,29.35,1.5,'x');
  pin(black,134,93,0,22,4,'x');
  turn(bright,0,93,0,[[135,0],[135,18],[138,21],[162,21],[165,18],[165,0]],'x');
  pin(steel,150,93,0,21.15,18,'x');
  pin(dull,165,93,0,12,3,'x',6);
  pin(brass,167,93,0,7,2,'x');
  const tilt=-.58;
  function bar(m,profile){
    const o=turn(m,150,93,0,profile,'y',24);o.rotation.x=tilt;
  }
  bar(burnish,[[-92,0],[-92,6.4],[68,6.4],[68,0]]);
  for(const a of [-1,1]){
    const start=a===1?65:89;
    const p=(h,r)=>[a*(start+h),r];
    const end=[p(-3,6.25),p(0,8),p(3,9.6),p(12,9.6),p(15,7),p(16,0)];
    const ring=[p(3,9.4),p(4,10),p(7,10),p(8,9.4)];
    bar(steel,a>0?end:end.reverse());
    bar(gold,a>0?ring:ring.reverse());
  }
  return vise;
}
