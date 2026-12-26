import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// 나무 대패. Size in millimetres, converted to metres at the root.
// Set it on its sole, with the toe pointing along positive X.
export const view = [.445,.489,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='나무 대패';
  root.scale.setScalar(.001);
  const {sin,cos,PI,abs,exp,pow}=Math, tau=PI*2;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const V=(...p)=>new THREE.Vector3(...p);
  const M=()=>new THREE.Matrix4();
  const T=(...p)=>M().makeTranslation(...p);
  const C=n=>new THREE.Color(n);
  // Sawn beech grain and ray flecks. The same stock runs along the cheeks,
  // up the bent grip and around the turned knob, in their own grain frames.
  const width=512,height=256, pixels=new Uint8Array(width*height*4);
  const gaussian=x=>exp(-x*x);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const u=x/width,v=y/height,a=tau*u,b=tau*v;
    let w=v+.012*sin(a+.72*sin(b*2))+.009*cos(2*a+b*3)+.004*sin(5*a+4*b);
    const knot=gaussian((u-.31)*9.7)*gaussian((v-.53)*7);
    w+=.053*knot*sin((v-.53)*22);
    const slow=sin(w*17*tau+.42*sin(2*a+w*22*tau));
    const fast=sin(w*53*tau+sin(w*13*tau+.92*sin(3*a))+.46*cos(a*6+b*49));
    const fleck=pow(.5+.5*cos(a*21+42*b+.65*sin(8*a)),6)*pow(.5+.5*sin(88*b+w*58),3);
    const ring=gaussian((u-.31)*23)*gaussian((v-.53)*22);
    const f=clamp(.846+.055*slow-.183*pow(.5+.5*slow,8)+.026*fast+.031*sin(6*b+a)+.145*fleck
      -.24*ring+.096*knot*sin(ring*24));
    pixels.set([f*255,pow(f,1.39)*255,pow(f,1.84)*255,255],4*(x+width*y));
  }
  const wood=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat);
  wood.name='Beech growth rings and medullary fleck';
  wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
  wood.magFilter=THREE.LinearFilter;
  wood.minFilter=THREE.LinearMipmapLinearFilter;
  wood.generateMipmaps=true;
  wood.needsUpdate=true;
  const bins=[];
  function finish(name,color,roughness,metalness=0,map=null) {
    const material=new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    const b={material,parts:[]};
    bins.push(b);
    return b;
  }
  const beech=finish('Honey beech cheeks',0xdda160,.47,0,wood);
  const heart=finish('Quarter sawn beech',0xd38d4f,.49,0,wood);
  const walnut=finish('Oiled walnut grips',0x934b29,.37,0,wood);
  const sole=finish('Hardened hornbeam sole',0x774328,.46,0,wood);
  const maple=finish('Maple lamination',0xf3c47e,.51,0,wood);
  const shaving=finish('Freshly cut beech curl',0xffd386,.69,0,wood);
  const iron=finish('Tempered tool steel',0x455469,.325,.76);
  const steel=finish('Honed silver bevels',0xd3deea,.26,.73);
  const chip=finish('Brushed cap iron',0x9cabb8,.31,.65);
  const brass=finish('Turned brass hardware',0xebb65a,.312,.69);
  const bronze=finish('Oxidised brass shoulders',0x936129,.38,.58);
  const shadow=finish('Slot and mortise recess',0x38201a,.67,.1);
  function add(bin,geo,mat=M(),uvDir='side',shade=1) {
    let g=geo.index?geo.toNonIndexed():geo;
    g.clearGroups();
    g.applyMatrix4(mat);
    const p=g.attributes.position, uv=g.attributes.uv;
    const rgb=[];
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const n=g.attributes.normal;
      const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
      if(uvDir==='grip') uv.setXY(i,(y+.47*x)/322+.23,(x+.235*z+.17*y)/125+.44);
      else if(uvDir==='turned') uv.setXY(i,x/194+.14+z/510,(y+.17*x+.039*z)/119);
      else if(uvDir==='wedge') uv.setXY(i,(y-.72*x)/300,.43+(z-.14*y)/114);
      else if(uvDir==='side') {
        if(abs(nx)>.83) uv.setXY(i,z/307+.24,(y+.4*z)/105);
        else uv.setXY(i,.55+x/366+z*.00051,.52+(y-32)/114+z/162);
      }
      const k=typeof shade==='function'?shade(x,y,z):shade;
      const occlusion=bin.material.map?(ny<-.42?.78:.965+ny*.047):1;
      const f=k*occlusion;
      rgb.push(f,f,f);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    bin.parts.push(g);
  }
  function solid(bin,shape,thick,bevel,matrix=M(),uv='side',shade=1,steps=4) {
    const h=Math.max(.12,thick-2*bevel);
    const geom=new THREE.ExtrudeGeometry(shape,{
      depth:h,curveSegments:steps,steps:1,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:bevel>2?4:2
    });
    geom.translate(0,0,-h*.5);
    add(bin,toCreasedNormals(geom,PI*.405),matrix,uv,shade);
  }
  const poly=p=>{
    const s=new THREE.Shape();
    s.moveTo(...p[0]);
    for(let i=1;i<p.length;i++) s.lineTo(...p[i]);
    s.closePath();
    return s;
  };
  function rounded(x0,y0,x1,y1,r,path=new THREE.Shape()) {
    path.moveTo(x0+r,y0);
    path.lineTo(x1-r,y0);
    path.quadraticCurveTo(x1,y0,x1,y0+r);
    path.lineTo(x1,y1-r);
    path.quadraticCurveTo(x1,y1,x1-r,y1);
    path.lineTo(x0+r,y1);
    path.quadraticCurveTo(x0,y1,x0,y1-r);
    path.lineTo(x0,y0+r);
    path.quadraticCurveTo(x0,y0,x0+r,y0);
    path.closePath();
    return path;
  }
  // Circular hardware uses local Y as its axis.
  function lathe(bin,profile,matrix=M(),n=24,uv='local',shade=1) {
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    add(bin,g,matrix,uv,shade);
  }
  function boss(bin,r,h,matrix,n=24) {
    const d=Math.min(.75,r*.17,h*.33);
    lathe(bin,[[0,0],[r-d,0],[r,d],[r,h-d],[r-d,h],[0,h]],matrix,n);
  }
  function screw(matrix,r,h,angle) {
    boss(bronze,r*1.25,h*.59,matrix);
    boss(brass,r,h,matrix.clone().multiply(T(0,h*.19,0)));
    const slot=matrix.clone().multiply(T(0,h*1.2,0)).multiply(M().makeRotationY(angle)).multiply(M().makeRotationX(-PI/2));
    solid(shadow,rounded(-r*.72,-r*.093,r*.72,r*.093,r*.087),.15,.014,slot,'local',1,2);
  }

  // Cut an enclosed mouth through both the wear strip and the binding.
  for(const [m,y,h,b] of [[sole,4.28,8.56,.87],[maple,9.47,2.19,.39]]) {
    const board=rounded(-159.43+b,-39.73+b,159.43-b,39.73-b,1.44);
    board.holes.push(rounded(14.71-b,-24-b,24.93+b,24+b,1.44,new THREE.Path()));
    solid(m,board,h,b,T(0,y,0).multiply(M().makeRotationX(PI/2)));
  }
  const heel=new THREE.Shape();
  heel.moveTo(-156,11.12);
  heel.lineTo(8.47,11.12);
  heel.lineTo(-21.7,52.19);
  heel.lineTo(-146.8,52.19);
  heel.quadraticCurveTo(-157,52.19,-157,42.12);
  heel.lineTo(-157,12.1);
  heel.closePath();
  solid(heart,heel,52,1.03,M(),'side',(x,y,z)=>x>7-y*.73?.56:1);
  const toe=new THREE.Shape();
  toe.moveTo(25.7,11.18);
  toe.lineTo(157.75,11.18);
  toe.lineTo(157.75,38);
  toe.bezierCurveTo(157.75,49,151,52.19,139.92,52.19);
  toe.lineTo(61.5,52.19);
  toe.lineTo(43.3,38.2);
  toe.closePath();
  solid(heart,toe,52,1.03,M(),'side',x=>x<63?.77:1);
  // The cheek rises around the wedge pin. Blind plugs are trimmed flush with
  // the side after glue-up. Their end grain runs across the long grain.
  const cheek=new THREE.Shape();
  cheek.moveTo(-156.2,12.1);
  cheek.lineTo(156.4,12.1);
  cheek.lineTo(156.4,38.2);
  cheek.bezierCurveTo(156.4,47.6,149.73,51.57,139,51.57);
  cheek.lineTo(67.7,51.57);
  cheek.bezierCurveTo(45,51.57,31.73,61.15,10.46,61.15);
  cheek.lineTo(-9.47,61.15);
  cheek.bezierCurveTo(-27.55,61.15,-36.1,51.57,-57.6,51.57);
  cheek.lineTo(-145,51.57);
  cheek.quadraticCurveTo(-156.2,51.57,-156.2,40.94);
  cheek.closePath();
  for(const side of [-1,1]) {
    solid(beech,cheek,13.79,1.79,T(0,0,side*32.72),'side',(x,y,z)=>.81+.235*clamp((y-9)/38));
    const outward=(x,y,d)=>T(x,y,side*d).multiply(M().makeRotationX(side*PI/2));
    for(const [x,y,r] of [[-129.2,32,4.44],[-68,32,4],[82.2,32,4],[135.4,32,4.47]]) {
      boss(sole,r+.44,1.03,outward(x,y,38.75),16);
      lathe(heart,[[0,0],[r,0],[r,.66],[r-.38,1],[0,1]],outward(x,y,38.94),16,'grip',.82);
    }
    boss(shadow,9.23,1.3,outward(.95,48.81,38.8));
    screw(outward(.95,48.81,39.71),7.13,2.48,.51*side);
  }
  boss(bronze,5.14,59.8,T(.95,48.81,-29.9).multiply(M().makeRotationX(PI*.5)));

  // A pierced rear tote, eased on both faces for the palm and thumb.
  const tote=new THREE.Shape();
  tote.moveTo(-147,57.05);
  tote.lineTo(-77.5,57.05);
  tote.bezierCurveTo(-72.8,57.05,-72.7,60.32,-74.7,68.4);
  tote.bezierCurveTo(-78.1,85.1,-76.55,110.15,-92.34,126.5);
  tote.bezierCurveTo(-106.24,141.3,-126.52,137.27,-141.05,145.8);
  tote.bezierCurveTo(-155.85,154.7,-166.1,153.25,-161.1,142.16);
  tote.bezierCurveTo(-153.6,128.54,-138.37,109.18,-138.71,87);
  tote.bezierCurveTo(-139.08,69.68,-155.39,64.01,-147,57.05);
  tote.closePath();
  const hand=new THREE.Path();
  hand.moveTo(-113.45,66.36);
  hand.bezierCurveTo(-127.07,67.22,-123.34,80.2,-124.17,93.77);
  hand.bezierCurveTo(-124.9,105.91,-134.82,118.68,-123.45,124.4);
  hand.bezierCurveTo(-107.05,131.12,-91.54,124.18,-87.55,102.4);
  hand.bezierCurveTo(-83.54,81.11,-83.16,66.36,-96.14,66.36);
  hand.closePath();
  tote.holes.push(hand);
  solid(walnut,tote,32.1,4.35,M(),'grip',(x,y)=>.68+.35*clamp((y-54)/42),7);
  solid(sole,rounded(-154,53.83,-69.28,56.63,1.33),38.42,.81);
  const knob=T(114.2,53.14,0);
  boss(bronze,20.72,2.93,knob,32);
  lathe(brass,[[18.94,1.43],[20.56,2.15],[20.51,3.64],[18.97,4.23],[16.9,4.23]],knob,32);
  lathe(walnut,[[0,3.72],[17.76,3.72],[18.72,4.76],[18.63,6.51],[17.63,7.84],[14.73,9.56],
    [12.43,12.85],[12.1,16.44],[12.81,19.95],[15.02,23.53],[20.62,28.61],
    [23.14,32.55],[24.06,36.87],[23.83,40.07],[22.63,43.01],[19.2,46.26],
    [15.27,48.01],[10.45,49.22],[6.41,49.48],[0,49.48]],knob,36,'turned',(x,y)=>.68+.34*clamp((y-56)/25));
  lathe(brass,[[12.83,13.25],[13.32,13.69],[13.35,15.24],[12.34,15.93]],knob,32);
  screw(knob.clone().multiply(T(0,49.27,0)),6.66,1.78,-.53);

  // A laminated cutter and chip breaker bedded at 54 degrees. The brass cross
  // pin bears on the wedge instead of passing through the cutting iron.
  const forward=V(.807403,.59,0),along=V(-.59,.807403,0),across=V(0,0,-1);
  const bed=T(18,0,0);
  const tool=(offset=0)=>bed.clone().multiply(M().makeBasis(across,along,forward)).multiply(T(0,0,offset));
  const blade=rounded(-22.66,3.25,22.66,156.82,6.18);
  blade.holes.push(rounded(-4.75,105.42,4.75,144.33,4.59,new THREE.Path()));
  solid(iron,blade,4.47,.86,tool(),'local',1,5);
  const crest=new THREE.Shape();
  crest.moveTo(-21.09,149.58);
  crest.quadraticCurveTo(-21,155.31,-16.2,155.31);
  crest.lineTo(16.2,155.31);
  crest.quadraticCurveTo(21,155.31,21.09,149.58);
  crest.lineTo(21.09,148.56);
  crest.lineTo(-21.09,148.56);
  crest.closePath();
  solid(chip,crest,.54,.16,tool(2.24),'local');
  solid(steel,poly([[15.48,.26],[20.16,.26],[13.43,9.93],[9.22,9.93]]),45.11,.21,M(),'local');
  const breaker=rounded(-21.3,12.44,21.3,121.64,5.21);
  solid(chip,breaker,3.36,.78,tool(3.65),'local');
  solid(steel,rounded(-19.85,116.8,19.85,120.68,1.44),.48,.18,tool(5.33),'local');
  const wedge=new THREE.Shape();
  wedge.moveTo(6.39,31.1);
  wedge.lineTo(18.58,88.4);
  wedge.bezierCurveTo(19.63,92.69,23.36,93.14,23.74,96.14);
  wedge.quadraticCurveTo(24.09,101.44,18.13,101.44);
  wedge.lineTo(8.65,101.44);
  wedge.quadraticCurveTo(6.33,101.44,6.33,98.11);
  wedge.lineTo(6.39,31.1);
  const wedgeBasis=bed.clone().multiply(M().makeBasis(forward,along,V(0,0,1)));
  solid(walnut,wedge,40.25,1.18,wedgeBasis,'wedge',(x,y)=>.65+.36*clamp((y-57)/21));
  const clampAxis=tool(5.16).multiply(T(0,110.88,0)).multiply(M().makeRotationX(PI/2));
  screw(clampAxis,7.36,4.06,.12);
  // A shaving still attached at the mouth. Its leading edge rolls inward
  // gradually. The thin curls separate a little along the grain at the cut.
  const center=[];
  for(let i=0;i<=10;i++) {
    const f=i/10;
    center.push([19.38+8.68*f+5.13*sin(f*PI),1.19+f*67.31]);
  }
  for(let j=1;j<=54;j++) {
    const t=j/54;
    const a=PI-tau*1.31*t,r=22.1-13.2*t;
    center.push([50.17+cos(a)*r,68.5+r*sin(a)+4.6*t]);
  }
  const stripPos=[],stripUv=[],stripIdx=[];
  const segments=12;
  for(let j=0;j<center.length;j++) {
    const v=j/(center.length-1),[x,y]=center[j];
    for(let i=0;i<=segments;i++) {
      const u=i/segments,w=u*2-1;
      const split=v**22*(sin(i*4.21)+.5*cos(i*1.01)+((i===4||i===11)?2.8:0));
      const age=.2+.8*v;
      const z=w*(17.56-6*v+.34*cos(15*v))+3.1*sin(v*4)+8.4*v*v;
      stripPos.push(x+.75*w*age+split,y+1.21*w*w*age+.84*sin(5*v+w*2)+split*.8,z);
      stripUv.push(v*.37+.1,u*.19);
      if(i*j) {
        const q=j*(segments+1)+i;
        stripIdx.push(q-segments-2,q-segments-1,q,q-segments-2,q,q-1);
      }
    }
  }
  const ribbon=new THREE.BufferGeometry();
  ribbon.setAttribute('position',new THREE.Float32BufferAttribute(stripPos,3));
  ribbon.setAttribute('uv',new THREE.Float32BufferAttribute(stripUv,2));
  ribbon.setIndex(stripIdx);
  ribbon.computeVertexNormals();
  add(shaving,ribbon,M(),'local',(x,y,z)=>{
    const inner=clamp((23-Math.hypot(x-50.17,y-71))/13);
    return (.52+.5*clamp((y-44)/32))*(1-.35*inner+.003*z);
  });
  for(const {material,parts} of bins) {
    const geo=mergeGeometries(parts);
    const piece=new THREE.Mesh(geo,material);
    piece.name=material.name;
    root.add(piece);
  }
  return root;
}
