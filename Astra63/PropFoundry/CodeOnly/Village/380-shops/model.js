import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// 약초상 간판. Double-sided hanging trade sign, mounted to a wall at
// x=-0.600 m. Set the origin at the desired clearance above the street.
export const view=[.39,.19,1];
const TAU=Math.PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

// A translucent-looking brush grain shared by the frame and painted boards.
function grain(){
  let state=6033;
  const rand=()=>((state=Math.imul(state,16807)>>>0)/4294967296);
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#ebebeb';c.fillRect(0,0,768,512);
  function wave(x,y) {
    const a=Math.exp(-(((x-160)**2)/5700+((y-165)**2)/2800));
    const b=Math.exp(-(((x-544)**2)/7600+((y-405)**2)/2100));
    return y+Math.sin(x*.035+y*.023)*2+Math.cos(x*.014-y*.012)*4+a*(y-165)*.94+b*(y-405)*.87;
  }
  for(let i=0;i<1540;i++){
    const x=rand()*940-210,y=rand()*560-20;
    const w=22+rand()**2*450,h=.32+rand()**3*3.8;
    c.beginPath();
    for(let j=0;j<=16;j++){
      const t=j/16;
      c.lineTo(x+t*w,wave(x+t*w,y)-Math.sin(t*Math.PI)*h);
    }
    for(let j=16;j>=0;j--) {
      const t=j/16;
      c.lineTo(x+t*w,wave(x+t*w,y)+Math.sin(t*Math.PI)*h*.52);
    }
    c.fillStyle=rand()<.55?'#4838301a':'#ffffff66';c.fill();
  }
  for(const [x,y] of [[160,164],[544,404]]){
    for(let k=0;k<5;k++){
      c.beginPath();c.ellipse(x+3*Math.sin(k),y,8+k*6,2+k*2.1,-.13,rand()*.9,TAU-rand()*1.3);
      c.lineWidth=2+rand()*2;c.strokeStyle='#4a2e292c';c.stroke();
    }
  }
  for(let j=0;j<170;j++){
    const x=768*rand(),y=512*rand();
    c.fillStyle=rand()<.44?'#76493342':'#ffffffe0';
    c.fillRect(x,y,2+rand()*12,.42+rand()*1.32);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Brushed oak grain and worn paint';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='약초상 간판';
  const batches=new Map();
  function palette(name,opts={}){
    const mat=new THREE.MeshStandardMaterial({name,roughness:.66,vertexColors:true,...opts});
    batches.set(mat,[]);return mat;
  }
  const oak=palette('Oiled chestnut and deep teal milk paint',{map:grain(),roughness:.79});
  const icon=palette('Hand carved painted herbalist emblem',{roughness:.71,side:THREE.DoubleSide});
  const steel=palette('Forged black iron',{metalness:.58,roughness:.51});
  const brass=palette('Aged brass fittings',{metalness:.64,roughness:.41});
  const bronze=0xb46a2c,gold=0xe4a84f,iron=0x34404a;
  let reverse=false;
  function add(material,geometry,tint,shade){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    const p=g.attributes.position,n=g.attributes.normal;
    const rgb=[],base=new THREE.Color(tint);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const f=shade?shade(x,y,z,n.getX(i),n.getY(i),n.getZ(i),i):1;
      rgb.push(base.r*f,base.g*f,base.b*f);
      if(material===oak){
        const plank=tint===0x14605b;
        const u=Math.abs(n.getX(i))>.8?.5+2*z:.5+x*.96;
        const v=Math.abs(n.getY(i))>.8?.5+3*z:.01+1.44*y;
        g.attributes.uv.setXY(i,plank?v:u,plank?u:v);
      }
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    if(reverse)g.rotateY(Math.PI);
    batches.get(material).push(g);
  }
  function disc(mat,col,p,r,scale=[1,1,1],rot=0,segments=10) {
    const g=new THREE.SphereGeometry(r,segments,6).scale(...scale).rotateZ(rot).translate(...p);
    add(mat,g,col);
  }
  function rod(mat,col,a,b,r,rb=r,segs=12){
    const d=b.clone().sub(a),center=a.clone().lerp(b,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());
    const g=new THREE.CylinderGeometry(rb,r,d.length(),segs).applyQuaternion(q).translate(...center);
    add(mat,g,col);
  }
  function bend(mat,col,points,r,n=9) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    add(mat,new THREE.TubeGeometry(curve,n,r,7,false),col);
  }
  function torus(mat,col,x,y,z,r,t,stretch=1,ry=0) {
    const g=new THREE.TorusGeometry(r,t,7,18);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=p.getY(i);
      p.setY(i,a+Math.sign(a)*Math.max(0,(stretch-1)*r)*Math.min(1,Math.abs(a)*400));
    }
    if(stretch!==1)g.computeVertexNormals();
    add(mat,g.rotateY(ry).translate(x,y,z),col);
  }
  function block(mat,col,w,h,d,b,x,y,z) {
    add(mat,new RoundedBoxGeometry(w,h,d,1,b).translate(x,y,z),col);
  }
  function carve(mat,col,shape,z,depth,b,shade){
    const g=new THREE.ExtrudeGeometry(shape,{steps:1,curveSegments:7,bevelEnabled:true,
      bevelSegments:2,bevelSize:b,bevelThickness:b,depth:depth-2*b});
    add(mat,g.translate(0,0,z+b),col,shade);
  }
  function shield(s) {
    const path=new THREE.Shape();
    const p=(x,y)=>[s*x,.33+s*(y-.33)];
    path.moveTo(...p(0,.648));
    for(const side of [1,-1]){
      const q=(x,y)=>p(x*side,side>0?y:.66-y);
      path.bezierCurveTo(...q(.155,.648),...q(.233,.594),...q(.336,.585));
      path.lineTo(...q(.373,.583));
      path.bezierCurveTo(...q(.377,.516),...q(.412,.49),...q(.471,.477));
      path.lineTo(...q(.471,.183));
      path.bezierCurveTo(...q(.412,.17),...q(.377,.144),...q(.373,.077));
      path.lineTo(...q(.336,.075));
      path.bezierCurveTo(...q(.233,.066),...q(.155,.012),...q(0,.012));
    }
    path.closePath();return path;
  }
  carve(oak,0x965129,shield(1),-.047,.094,.012,(x,y,z,nx,ny,nz)=>.74+.28*Math.abs(nz)+.1*ny);
  function plankColor(x,y,z,nx,ny,nz){
    return .8+.24*y+.08*Math.sin(22*x)+.07*Math.cos(10*y)+.07*ny+.073*Math.abs(nz);
  }
  function face(){
    carve(oak,0x60341d,shield(.935),.045,.016,.005);
    carve(oak,0xcf8038,shield(.897),.056,.015,.004);
    carve(icon,0xe1ad58,shield(.879),.068,.009,.003);
    carve(oak,0x14605b,shield(.849),.073,.012,.003,plankColor);
    for(const x of [-.283,-.095,.095,.283]){
      const bottom=Math.abs(x)>.20?.116:.077;
      const top=.66-bottom;
      block(icon,0x0c383c,.0031,top-bottom,.0014,.0005,x,.33,.0851);
      block(icon,0x397770,.0019,top-bottom,.0012,.0004,x+.0024,.33,.0851);
    }
    for(const s of [-1,1]){
      for(const [x,y,r] of [[.457,.33,.014],[.351,.568,.011],[.351,.092,.011]]){
        rod(steel,iron,V(s*x,y,.045),V(s*x,y,.055),r*1.24,r*1.05,10);
        disc(brass,gold,[s*x,y,.056],r,[1,1,.52],.1,10);
      }
    }
    emblem();
  }
  // Low carved relief. Each leaf has two curved fields meeting in a keel.
  function leaf(a,b,w,col,z,curve,vein=true){
    const vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy);
    const dx=-vy/len,dy=vx/len;
    const p=[],uv=[],idx=[],colors=[],line=[];
    const color=new THREE.Color(col);
    for(let j=0;j<=7;j++){
      const t=j/7,arch=Math.sin(t*Math.PI),sw=arch**.74*w+.0004;
      const x=a[0]+vx*t+dx*curve*arch,y=a[1]+vy*t+dy*curve*arch;
      line.push([x,y,z+.004+arch*.009]);
      for(const side of [-1,0,1]){
        p.push(x+dx*sw*side,y+dy*sw*side,z+.004+arch*(side===0?.009:.001));
        uv.push(t,(side+1)*.5);
        const light=.42+t*.57+side*.15+(side===0?.09:0);
        colors.push(color.r*light,color.g*light,color.b*light);
      }
      if(j){
        const i=j*3;
        idx.push(i-3,i,i-2,i-2,i,i+1,i-2,i+1,i-1,i-1,i+1,i+2);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);g.computeVertexNormals();
    if(reverse)g.rotateY(Math.PI);
    batches.get(icon).push(g.toNonIndexed());
    if(vein)bend(icon,0xd4d56a,line.slice(0,-1),.0019,6);
  }
  function flower(x,y,z,r){
    for(let k=0;k<9;k++){
      const a=k*TAU/9;
      disc(icon,0xffe4aa,[x+.61*r*Math.cos(a),y+.61*r*Math.sin(a),z],r,[.455,.21,.105],a,8);
    }
    disc(icon,0xe98c20,[x,y,z+.005],.395*r,[1,1,.47],0,10);
    disc(icon,0xffc651,[x-.05*r,y+.04*r,z+.01],.26*r,[1,1,.35],0,8);
  }
  function emblem(){
    // Pestle emerging behind the foliage.
    const start=V(.062,.327,.101),end=V(.213,.482,.101);
    rod(icon,0xce8644,start,end,.023,.031);
    disc(icon,0xe9a35e,[.214,.482,.101],.031,[1.2,1,.69],.75);
    rod(icon,0xfcce7f,V(.187,.456,.101),V(.196,.465,.101),.031,.033);
    leaf([-.096,.322],[-.307,.43],.046,0x5c9f3c,.088,-.022);
    leaf([-.13,.322],[-.296,.302],.035,0xacc14a,.089,-.032);
    leaf([-.088,.334],[-.16,.51],.040,0x60a64e,.092,.018);
    leaf([.014,.339],[.103,.535],.042,0x9dbd3f,.09,.017);
    leaf([.12,.322],[.296,.404],.035,0x6bb351,.092,-.004);
    leaf([-.05,.327],[-.02,.479],.031,0x81bc42,.097,-.025);
    bend(icon,0x99bc46,[[-.076,.339,.106],[-.137,.411,.106],[-.19,.462,.106]],.005);
    flower(-.189,.463,.111,.052);
    // Lavender whorl, with opposing pairs of bracts.
    bend(icon,0x95b548,[[.007,.343,.105],[-.044,.437,.107],[-.083,.549,.106]],.0047);
    for(let k=0;k<5;k++){
      const x=-.048-k*.007,y=.445+.021*k;
      for(const s of [-1,1]){
        disc(icon,[0x8869b3,0xab7cca,0xbb8ee3,0xc39ce8,0xd0abea][k],
          [x+s*(.014-k*.001),y+.004*s,.111],.018-k*.001,[1.26,.65,.49],s*.79,8);
      }
    }
    disc(icon,0xdcb8ee,[-.084,.554,.112],.015,[.68,1.23,.6],.21,8);
    leaf([.039,.344],[.153,.433],.03,0x75b349,.115,.007);
    // Ivory stone mortar with a softly bellied side and turned foot.
    const bowl=new THREE.Shape();
    bowl.moveTo(-.158,.313);
    bowl.bezierCurveTo(-.154,.232,-.119,.186,-.063,.17);
    bowl.lineTo(-.063,.15);bowl.lineTo(.063,.15);bowl.lineTo(.063,.17);
    bowl.bezierCurveTo(.119,.186,.154,.232,.158,.313);
    bowl.closePath();
    carve(icon,0xf5d69a,bowl,.084,.047,.007,
      (x,y,z,nx,ny,nz)=>.74+1.43*(y-.15)-x*x*4+.06*ny);
    block(icon,0xc48a4b,.195,.032,.042,.009,0,.14,.113);
    block(icon,0xf2ca88,.186,.017,.05,.007,0,.159,.113);
    block(icon,0xb07437,.335,.029,.036,.01,0,.302,.12);
    block(icon,0xffdf9f,.369,.047,.060,.016,0,.331,.116);
    leaf([0,.203],[-.069,.265],.018,0x24745e,.13,-.009,false);
    leaf([-.003,.204],[.064,.269],.021,0x317852,.13,.009,false);
  }
  face();reverse=true;face();reverse=false;

  // Upswept wrought bracket, with a return brace and a proper mounting plate.
  block(steel,iron,.038,.327,.144,.012,-.581,.934,0);
  block(steel,0x4c5153,.026,.278,.113,.009,-.557,.934,0);
  for(const y of [.819,1.050])for(const z of [-.038,.038]){
    rod(brass,bronze,V(-.547,y,z),V(-.534,y,z),.012,.011,6);
  }
  rod(steel,iron,V(-.564,.911,0),V(.522,.911,0),.021,.017,14);
  for(const x of [-.503,.469]){
    rod(brass,gold,V(x-.011,.911,0),V(x+.011,.911,0),.026,.026);
  }
  bend(steel,iron,[[-.556,1.034,0],[-.425,1.025,0],[-.299,.955,0],[-.146,.922,0]],.014,17);
  disc(steel,0x3a4341,[.524,.911,0],.031,[1.14,1,1]);
  disc(brass,gold,[.552,.911,0],.012);
  for(const x of [-.261,.261]){
    rod(steel,0x41484b,V(x-.023,.911,0),V(x+.023,.911,0),.028,.028);
    rod(brass,gold,V(x-.011,.911,0),V(x+.011,.911,0),.029,.029);
    torus(steel,iron,x,.867,0,.025,.007);
    rod(steel,iron,V(x,.575,0),V(x,.635,0),.01);
    rod(brass,gold,V(x,.604,0),V(x,.618,0),.026,.022);
    torus(steel,iron,x,.653,0,.025,.007);
    for(let k=0;k<3;k++){
      torus(steel,0x4a4b47,x,.704+.056*k,0,.022,.0068,k===1?1.47:1.88,k%2===0?1.30:.08);
    }
  }
  for(const [mat,parts] of batches){
    const piece=new THREE.Mesh(mergeGeometries(parts),mat);
    piece.name=mat.name;root.add(piece);
    for(const g of parts)g.dispose();
  }
  return root;
}
