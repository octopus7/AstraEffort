import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const pi=Math.PI, tau=2*pi;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);

function makeGroup(name,parent,x=0,y=0,z=0) {
  const g=new THREE.Group();
  g.name=name;
  g.position.set(x,y,z);
  if(parent) parent.add(g);
  return g;
}

// Batch by finish within each rigid part. The pivots stay independent.
function batch(group){
  const bins=new Map();
  function put(g,m,x=0,y=0,z=0) {
    const buffer=g.index?g.toNonIndexed():g;
    buffer.translate(x,y,z);
    buffer.clearGroups();
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(buffer);
  }
  function finish(){
    for(const [m,list] of bins){
      const mesh=new THREE.Mesh(list.length===1?list[0]:mergeGeometries(list,false),m);
      mesh.name=group.name+' / '+m.name;
      group.add(mesh);
    }
    bins.clear();
  }
  return {put,finish};
}

function randomSequence(seed) {
  return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
}

// Lengthwise grain. A few oval knots deflect the lines of the adjoining
// fibres, with shorter scratches cutting across the wider growth bands.
function oakMap(seed){
  if(typeof document==='undefined') return null;
  const rand=randomSequence(seed);
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#f5e9d6'; c.fillRect(0,0,1024,512);
  const knots=Array.from({length:11},()=>[60+rand()*904,rand()*512,6+rand()*9]);
  for(let i=0;i<1450;i++){
    const start=rand()*1170-320, length=20+rand()*710, y=rand()*512;
    const width=i<120?3+rand()*12:.45+rand()*1.2;
    c.strokeStyle=rand()>.36?'rgba(99,48,14,'+(.04+.2*rand())+')':'rgba(255,255,255,.38)';
    c.lineWidth=width; c.beginPath();
    for(let x=start;x<=start+length;x+=5) {
      let v=y+1.4*Math.sin(x*.015+y*.108)+Math.sin(x*.029-y*.08)+rand()*.68;
      for(const [u,w,r] of knots) {
        const dy=(y-w)/r, dx=(x-u)/(r*2.1);
        v+=Math.sign(dy)*r*1.04*Math.exp(-dy*dy*.42-dx*dx*.63);
      }
      if(x===start) c.moveTo(x,v); else c.lineTo(x,v);
    }
    c.stroke();
  }
  for(const [x,y,r] of knots){
    for(let v=1;v>.09;v-=.19){
      c.fillStyle=v<.3?'#693717a8':v<.61?'#85532c6d':'#93623c37';
      c.beginPath();
      c.ellipse(x,y,r*1.85*v,r*v,.026,0,tau);
      c.fill();
    }
  }
  for(let i=0;i<3600;i++){
    c.fillStyle=rand()<.57?'#5d260b38':'#fffadeb3';
    c.fillRect(rand()*1024,rand()*512,rand()*8,rand()*1.3+.2);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}

function material(name,color,metalness=.32,roughness=.49,map=null) {
  return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
}

// Upper loading opening, inserted at the sill centre of a 350 mm warehouse
// wall. Two 1.2 m leaves give 2.4 x 2.3 m clear. Street and hoist face +Z.
// The sill spans 2.94 m. Jamb backs are at -0.175 m and the deck is y=0.
export const view=[.57,.28,1];

export function setState(root,active) {
  const angle=active?pi*.535:0;
  root.getObjectByName('West door').rotation.y=-angle;
  root.getObjectByName('East door').rotation.y=angle;
  root.getObjectByName('Sliding bolt').position.x=active?-.25:0;
}

export function createProp(){
  const root=makeGroup('Upper warehouse hoisting doors');
  const frame=makeGroup('Cast surround and loading sill',root);
  const gantry=makeGroup('Projecting hoist and tackle',root);
  const wood=oakMap(579);
  const rand=randomSequence(1579);
  const oak=[0xc48148,0xd38e51,0xbf743c,0xd89a5d,0xce864e].map((color,i)=>
      material('Seasoned oak board '+(i+1),color,.02,.65,wood));
  const rails=material('Russet stained sash oak',0xa4532e,.035,.57,wood);
  const brace=material('Oiled chestnut diagonal',0xb66432,.03,.56,wood);
  const teal=material('Deep teal foundry paint',0x255052);
  const trim=material('Sea green cast moulding',0x3a7773,.33,.42);
  const shade=material('Enamel in the reveals',0x1b373b,.32,.52);
  const graphite=material('Blued wrought iron',0x253340,.54,.42);
  const iron=material('Pewter grey edge wear',0x798988,.65,.34);
  const gold=material('Turned brass fittings',0xd8a04f,.71,.32);
  const darkGold=material('Weathered bronze castings',0x99592d,.55,.43);
  const red=material('Red lead hoist paint',0xb74429,.31,.46);
  const stone=material('Warm granite sill',0x998f80,.035,.78);

  let b=batch(frame);
  function box(m,x,y,z,w,h,d,e=.006,rz=0){
    const g=new RoundedBoxGeometry(w,h,d,1,e);
    if(m.map) {
      const u=rand()*.17+.45,v=rand()*.63+.2;
      const {uv,position:p}=g.attributes;
      for(let i=0;i<p.count;i++){
        uv.setXY(i,u+p.getX(i)*.362,v+(p.getY(i)+p.getZ(i))*.75);
      }
    }
    b.put(g.rotateZ(rz),m,x,y,z);
  }
  function bar(m,p,q,r,n=12){
    const a=vec(...p),end=vec(...q),dir=end.clone().sub(a);
    const geo=new THREE.CylinderGeometry(r,r,dir.length(),n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()));
    const middle=end.add(a).multiplyScalar(.5);
    b.put(geo,m,middle.x,middle.y,middle.z);
  }
  function stud(x,y,z,r=.015,m=gold,side=1) {
    const g=new THREE.CylinderGeometry(.78*r,r,r*.62,6);
    g.rotateX(side*pi/2);
    b.put(g,m,x,y,z+side*r*.2);
  }
  function casting(m,points,d,x,y,z,bevel=.004,ry=0){
    const contour=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(contour,{depth:d-2*bevel,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:1,curveSegments:2});
    g.translate(0,0,-d*.5+bevel).rotateY(ry);
    b.put(g,m,x,y,z);
  }
  function loop(m,x,y,z,r,wire,aspect=1,ry=0){
    const g=new THREE.TorusGeometry(r,wire,6,16);
    g.scale(1,aspect,1).rotateY(ry);
    b.put(g,m,x,y,z);
  }

  box(stone,0,-.082,0,2.94,.164,.535,.021);
  box(graphite,0,-.022,.236,2.73,.045,.1,.006);
  box(iron,0,-.006,.241,2.6,.013,.103,.004);
  box(teal,0,2.438,0,2.84,.276,.35,.014);
  box(shade,0,2.437,.18,2.57,.16,.025);
  box(trim,0,2.555,0,2.902,.054,.422,.01);
  box(trim,0,2.317,.014,2.814,.04,.36);
  box(teal,0,2.585,.002,2.88,.021,.384,.005);
  for(const s of [-1,1]){
    const x=s*1.293;
    box(teal,x,1.15,0,.186,2.30,.35,.01);
    box(trim,s*1.363,1.167,.185,.038,2.11,.043);
    box(shade,s*1.223,1.156,.175,.036,2.17,.028);
    box(trim,x,.126,0,.217,.252,.39,.011);
    box(graphite,x,.028,0,.225,.056,.407);
    box(trim,x,2.225,0,.212,.145,.387);
    box(shade,x,2.251,0,.216,.021,.392);
    box(trim,x,1.156,-.177,.087,2.082,.023);
    for(const y of [.11,.54,1.16,1.77,2.21,2.423]){
      const face=y<.25||y>2.14&&y<2.3?.194:.175;
      stud(x,y,face,.021,gold);
      stud(x,y,y>2.3?-.175:-.19,.018,iron,-1);
    }
    for(const y of [.22,2.089]){
      box(graphite,s*1.27,y,.214,.138,.148,.056,.01);
      for(const dy of [-.047,.047]) stud(s*1.286,y+dy,.244,.015,iron);
      for(const a of [-1,1]) {
        bar(graphite,[s*1.209,y+a*.058,.224],[s*1.209,y+a*.12,.224],.033);
        bar(gold,[s*1.209,y+a*.1,.224],[s*1.209,y+a*.116,.224],.034);
      }
    }
    for(const x1 of [.26,.605,.96]){
      stud(s*x1,2.433,.194,.024,iron);
      stud(s*x1,2.433,-.176,.021,iron,-1);
    }
  }
  for(const x of [-1.045,-.524,0,.524,1.045]) stud(x,-.023,.288,.013,iron);
  b.finish();

  // Substantial framed and ledged leaves. The compression braces point
  // from the lower pivots toward the latch edges of the pair.
  for(const s of [-1,1]){
    const door=makeGroup(s>0?'West door':'East door',root,-1.209*s,0,.224);
    b=batch(door);
    for(let i=0;i<8;i++){
      box(oak[(i*3+(s>0?2:1))%5],s*(.098+i*.147),1.152,-.151,2.262,.146,.088,.005,pi/2);
    }
    for(const face of [-1,1]){
      const z=-.151+face*.066;
      for(const xi of [.089,1.129])
        box(rails,s*xi,1.151,z,2.264,.137,.055,.007,pi/2);
      for(const y of [.13,2.17]) box(rails,s*.609,y,z,.901,.212,.055,.007);
      const a=Math.atan2(1.783,.822);
      box(brace,s*.608,1.151,z,1.958,.138,.053,.007,s*a);
      for(const [x,y] of [[.084,.49],[.084,1.78],[1.13,.49],[1.13,1.78],[.25,.37],[.966,1.925]]) {
        stud(s*x,y,z+.028*face,.0165,darkGold,face);
      }
      if(face<0){
        for(const y of [.218,2.087]) box(graphite,.603*s,y,z-.034,1.143,.072,.019,.004);
        for(const xi of [.083,.391,.79,1.125])
          for(const y of [.218,2.087]) stud(s*xi,y,z-.044,.015,iron,-1);
      }
    }

    // Forged strap hinges with broad pintles, shouldered points and bolts.
    for(const y of [.22,2.089]){
      const pts=[[.015,-.057],[.117,-.057],[.16,-.045],[.656,-.031],[.728,-.047],
        [.815,0],[.728,.047],[.656,.031],[.16,.045],[.117,.057],[.015,.057]];
      casting(graphite,pts.map(([x,v])=>[s*x,v]),.037,0,y,-.041);
      box(graphite,.035*s,y,-.02,.075,.107,.056,.005);
      bar(graphite,[0,y-.058,0],[0,y+.058,0],.038);
      for(const x of [.083,.226,.449,.722]) stud(x*s,y,-.022,.0175,gold);
    }
    const pullX=s*1.113;
    box(graphite,pullX,1.058,-.044,.129,.18,.03,.012);
    for(const dy of [-.069,.069]) stud(pullX,1.058+dy,-.028,.012,iron);
    bar(gold,[pullX,1.058,-.033],[pullX,1.058,.013],.034);
    loop(gold,pullX,.992,.013,.061,.011,1.22);
    bar(graphite,[pullX,1.069,.008],[pullX,1.069,.034],.018);

    box(graphite,s*1.081,1.335,-.039,.239,.122,.033,.007);
    box(iron,s*1.128,1.335,-.004,.066,.09,.064,.01);
    for(const dy of [-.036,.036]) stud(s*.997,1.335+dy,-.02,.013,gold);
    b.finish();
    if(s>0){
      const bolt=makeGroup('Sliding bolt',door);
      b=batch(bolt);
      bar(gold,[.872,1.335,.012],[1.32,1.335,.012],.021);
      bar(darkGold,[.918,1.335,.012],[.918,1.335,.074],.019);
      bar(gold,[.918,1.302,.072],[.918,1.368,.072],.022);
      b.finish();
    }
  }

  b=batch(gantry);
  // Riveted projection with twin triangular cheek brackets. The suspended
  // hook remains clear of the arc of each leaf.
  box(teal,0,2.61,.498,.224,.05,1.634,.006);
  box(teal,0,2.716,.498,.06,.174,1.613,.006);
  box(trim,0,2.812,.498,.216,.04,1.645,.006);
  box(teal,0,2.718,1.301,.223,.196,.034);
  box(red,0,2.721,1.325,.176,.147,.02,.008);
  for(const s of [-1,1]){
    for(const y of [2.68,2.764]) stud(.05*s,y,1.337,.014,gold);
    box(graphite,.12*s,2.443,.191,.079,.278,.035);
    casting(trim,[[-.193,2.364],[-.193,2.598],[-.925,2.598],[-.876,2.559],[-.324,2.372]],
      .029,.085*s,0,0,.006,pi/2);
    bar(iron,[.1*s,2.369,.214],[.1*s,2.583,.921],.024,8);
    box(graphite,.117*s,2.626,1.114,.038,.093,.299,.005);
    casting(red,[[-.123,.135],[.123,.135],[.115,-.02],[.082,-.089],
      [.049,-.108],[-.049,-.108],[-.082,-.089],[-.115,-.02]],
      .044,.096*s,2.474,1.114,.007,pi/2);
    bar(gold,[.11*s,2.468,1.114],[.13*s,2.468,1.114],.064,20);
    bar(graphite,[.13*s,2.468,1.114],[.15*s,2.468,1.114],.037,6);
  }
  bar(iron,[-.081,2.469,1.114],[.081,2.469,1.114],.097,24);
  bar(graphite,[-.096,2.396,1.116],[.096,2.396,1.116],.023);
  for(let j=0;j<4;j++) loop(graphite,0,2.34-j*.074,1.116,.035,.011,1.56,(j+1)%2*pi/2);
  bar(gold,[0,2.035,1.116],[0,2.076,1.116],.04);
  const hook=new THREE.CatmullRomCurve3([[0,2.063],[0,2.01],[-.058,1.957],[-.062,1.894],
    [-.009,1.866],[.05,1.888],[.073,1.949]].map(([x,y])=>vec(x,y,1.116)));
  const curved=new THREE.TubeGeometry(hook,26,.021,9,false);
  const pos=curved.attributes.position;
  for(let i=0;i<=26;i++){
    const centre=hook.getPointAt(i/26);
    const scale=i<18?1:1-(i-18)*.11;
    for(let j=0;j<10;j++){
      const k=i*10+j, point=vec().fromBufferAttribute(pos,k).sub(centre).multiplyScalar(scale).add(centre);
      pos.setXYZ(k,point.x,point.y,point.z);
    }
  }
  curved.computeVertexNormals();
  b.put(curved,iron);
  b.put(new THREE.SphereGeometry(.003,8,6),iron,.073,1.949,1.116);
  b.finish();
  return root;
}
