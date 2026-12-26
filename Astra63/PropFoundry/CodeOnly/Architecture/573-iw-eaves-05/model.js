import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Outside eaves corner. Arms meet the adjoining half-round gutters at
// (-2,0,0) and (0,0,-2), flush cuts, 180 mm OD. The rolled rim is at y=0.
// Mounting saddles face in toward the building, street on the +Z side.
export const view = [-.31,.86,1];

export function createProp() {
  const group=new THREE.Group();
  group.name='Cast iron gutter return';
  const V=THREE.Vector3, pi=Math.PI;
  const turn=.245, straight=2-turn, bend=turn*pi/2, length=2*straight+bend;
  const buckets=new Map();
  function finish(name,color,roughness=.5,metalness=.35,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  function coating(interior) {
    if(typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=1536; canvas.height=160;
    const c=canvas.getContext('2d');
    let seed=interior?1890:1901;
    function rand() {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    const gradient=c.createLinearGradient(0,0,0,160);
    const colors=interior?
      ['#9dafa9','#799490','#546e70','#73908e','#9cb1a9']:
      ['#336563','#2d605c','#204947','#285655','#406d69'];
    colors.forEach((color,i)=>gradient.addColorStop(i/4,color));
    c.fillStyle=gradient;c.fillRect(0,0,1536,160);
    for(let j=0;j<9500;j++){
      c.fillStyle=rand()<.5?'#173e3917':'#cbe3d41d';
      c.fillRect(rand()*1536,rand()*160,.8+rand()*6,rand()*1.9);
    }
    for(let j=0;j<250;j++){
      const u=rand()*1536, v=rand()*160;
      const streak=c.createLinearGradient(u,v,u,v+70);
      streak.addColorStop(0,rand()<.4?'#a461393f':'#dcddaf24');
      streak.addColorStop(1,'#b1c8a000');
      c.fillStyle=streak;c.fillRect(u,v,1+rand()*4,77);
    }
    for(const x of [.194,.819,1.452,straight]){
      for(const d of [x,length-x]) {
        const u=d*1536/length;
        for(let j=0;j<74;j++){
          c.fillStyle=rand()<.6?'#ad71474d':'#7c432e54';
          c.fillRect(u+(rand()-.5)*21,rand()*160,.4+rand()*3,1+rand()*5);
        }
      }
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=6;
    return t;
  }
  const wash=coating(true), enamel=coating(false);
  const zinc=finish('Weathered zinc lining',wash?'#ffffff':'#799390',.56,.37,wash);
  const wall=finish('Baked green enamel',enamel?'#ffffff':'#255052',.51,.33,enamel);
  const casting=finish('Bottle green cast iron','#255052',.5,.39);
  const edge=finish('Worn cast edges','#497c76',.46,.36);
  const shadow=finish('Blackened iron','#354446',.54,.54);
  const brass=finish('Bronze coach bolts','#dbab60',.41,.55);
  const copper=finish('Aged copper joints','#b16b43',.42,.52);
  const bright=finish('Rolled copper hems','#d79459',.39,.48);
  const pale=finish('Tin solder','#b2beb2',.45,.52);
  const oxide=finish('Oxidized bronze collars','#805038',.58,.41);
  function add(g,m) {
    if(!buckets.has(m)) buckets.set(m,[]);
    buckets.get(m).push(g.index?g.toNonIndexed():g);
  }
  // The local frame follows the two straight runs through a quarter-circle.
  // b points toward the outside of the corner, t runs along the gutter.
  function frame(s) {
    const angle=Math.max(0,Math.min(pi/2,(s-straight)/turn));
    const sn=Math.sin(angle), cs=Math.cos(angle);
    const x=-turn+turn*sn+Math.min(0,s-straight);
    const z=-turn+turn*cs-Math.max(0,s-straight-bend);
    return {angle,pos:(b,y,t=0)=>new V(x+sn*b+cs*t,y,z+cs*b-sn*t)};
  }
  function surface(m,rows,coords) {
    const p=[],uv=[],index=[];
    const n=rows[0].length;
    rows.forEach((row,j)=>row.forEach((v,k)=>{
      p.push(v.x,v.y,v.z); uv.push(coords[j],k/(n-1));
      if(j&&k){
        const i=j*n+k;
        index.push(i-n-1,i-1,i, i-n-1,i,i-n);
      }
    }));
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index); g.computeVertexNormals(); add(g,m);
  }
  function section(radius,b=0,y=0,half=true) {
    const steps=half?22:10,alpha=half?1.493:pi;
    return Array.from({length:steps+1},(_,i)=>{
      const t=-alpha+i*2*alpha/steps;
      return [b+radius*Math.sin(t),y-radius*Math.cos(t)];
    });
  }
  function sample(s,profile) {
    const {pos}=frame(s);
    return profile.map(([b,y])=>pos(b,y));
  }
  function sweep(m,start,end,profile) {
    const d=[start,end];
    for(let i=0;i<=24;i++){
      const s=straight+bend*i/24;
      if(s>start+.00001&&s<end-.00001)d.push(s);
    }
    d.sort((a,b)=>a-b);
    surface(m,d.map(s=>sample(s,profile)),d.map(s=>s/length));
  }
  function close(m,s,a,b) {
    surface(m,[sample(s,a),sample(s,b)],[0,1]);
  }
  const outside=section(.09),inside=section(.0845);
  sweep(wall,0,length,outside);
  sweep(zinc,0,length,[...inside].reverse());
  close(pale,0,inside,outside); close(pale,length,outside,inside);
  // Cover the sheet edges under the two rolled beads.
  for(const i of [0,outside.length-1]){
    sweep(shadow,0,length,i===0?[inside[i],outside[i]]:[outside[i],inside[i]]);
  }
  for(const sign of [-1,1]){
    const b=sign*.082,y=-.008;
    const bead=section(.008,b,y,false);
    sweep(sign>0?bright:edge,0,length,bead);
    piece(0,new THREE.CircleGeometry(.008,10,pi/2),oxide,b,y);
    piece(length,new THREE.CircleGeometry(.008,10,pi/2).rotateY(pi),oxide,b,y);
  }
  function collar(m,s0,s1,r,base=.089) {
    const outer=section(r),inner=section(base);
    sweep(m,s0,s1,outer);
    close(m,s0,inner,outer); close(m,s1,outer,inner);
    sweep(m,s0,s1,[inner[0],outer[0]]);
    sweep(m,s0,s1,[outer.at(-1),inner.at(-1)]);
  }
  // The return is cast as one thickened sweep with sealed side joints.
  collar(casting,straight-.006,straight+bend+.006,.095);
  for(const sign of [-1,1]){
    sweep(edge,straight,straight+bend,
      section(.0031,sign*.091,-.029,false));
  }
  function rod(m,p,q,r,n=8) {
    const axis=q.clone().sub(p);
    const g=new THREE.CylinderGeometry(r,r,axis.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
    g.translate(...p.clone().lerp(q,.5).toArray()); add(g,m);
  }
  function piece(s,g,m,b=0,y=0,t=0) {
    const f=frame(s);
    g.rotateY(f.angle-pi/2);
    g.translate(...f.pos(b,y,t).toArray());add(g,m);
  }
  function strip(s,m,b,y,t,w,h,d,r=.003) {
    piece(s,new RoundedBoxGeometry(w,h,d,1,r),m,b,y,t);
  }
  function bolt(s,b,y,r=.012,t=0) {
    const {pos}=frame(s);
    rod(shadow,pos(b-.003,y,t),pos(b+.005,y,t),r*1.48,12);
    rod(brass,pos(b+.004,y,t),pos(b+.015,y,t),r,6);
  }
  function joint(s) {
    collar(oxide,s-.047,s+.047,.098);
    collar(copper,s-.04,s+.04,.101,.097);
    for(const aim of [-1,1]){
      collar(bright,s+.034*aim-.004,s+.034*aim+.004,.105,.10);
      strip(s,copper,aim*.091,-.022,0,.023,.034,.076,.004);
      strip(s,bright,aim*.093,-.009,0,.024,.013,.085,.003);
    }
    bolt(s,.102,-.024,.0095);
    const seal=section(.0828);
    sweep(pale,s-.012,s+.012,[...seal].reverse());
    close(pale,s-.012,seal,inside);close(pale,s+.012,inside,seal);
  }
  joint(straight-.041);joint(straight+bend+.041);
  function bracket(s) {
    const {pos}=frame(s);
    collar(shadow,s-.031,s+.031,.098);
    collar(edge,s-.022,s+.022,.101,.097);
    collar(casting,s-.015,s+.015,.103,.1);
    strip(s,casting,-.124,-.179,0,.031,.317,.076,.006);
    strip(s,edge,-.134,-.178,0,.018,.261,.089,.004);
    strip(s,casting,-.106,-.046,0,.038,.051,.061,.005);
    strip(s,copper,.089,-.037,0,.024,.058,.054,.006);
    strip(s,bright,.09,-.013,0,.025,.018,.063,.005);
    bolt(s,.102,-.036,.0099);
    bolt(s,-.108,-.303,.014);
    bolt(s,-.108,-.113,.012);
    // Cast ogee with an open return scroll and a drilled wall shoe.
    const sh=new THREE.Shape();
    sh.moveTo(-.119,-.283);sh.lineTo(-.091,-.283);
    sh.bezierCurveTo(-.066,-.171,.013,-.174,.072,-.094);
    sh.lineTo(.081,-.066); sh.lineTo(.048,-.079);
    sh.bezierCurveTo(.011,-.145,-.08,-.145,-.116,-.212);
    sh.closePath();
    const strut=new THREE.ExtrudeGeometry(sh,{depth:.026,bevelEnabled:true,
      bevelThickness:.004,bevelSize:.003,bevelSegments:1,curveSegments:8});
    piece(s,strut,casting,0,0,.013);
    const scroll=[
      [-.101,-.266],[-.06,-.257],[-.013,-.225],[.031,-.186],
      [.064,-.183],[.081,-.203],[.077,-.228],[.051,-.237],
      [.035,-.22],[.041,-.206],[.052,-.205]
    ].map(([b,y])=>pos(b,y));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scroll),31,.0093,7,false),edge);
    rod(copper,pos(.052,-.205,-.015),pos(.052,-.205,.015),.014,12);
    rod(brass,pos(.052,-.205,-.02),pos(.052,-.205,.02),.008,8);
    strip(s,edge,-.112,-.266,0,.034,.027,.068,.004);
    rod(casting,pos(-.086,-.246),pos(-.042,-.168),.009);
    // A pair of flat lugs catches the rolled outside edge.
    for(const t of [-.017,.017]){
      rod(oxide,pos(.078,-.093,t),pos(.093,-.046,t),.0055,6);
    }
  }
  for(const s of [.194,.819,1.452]) {
    bracket(s); bracket(length-s);
  }
  // Corner lug and two small peened fasteners in the outer curve.
  const middle=length*.5;
  strip(middle,casting,.092,-.039,0,.019,.061,.079,.006);
  strip(middle,edge,.093,-.014,0,.023,.018,.09,.004);
  for(const t of [-.019,.019])bolt(middle,.101,-.039,.009,t);
  for(const [m,parts] of buckets) {
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
