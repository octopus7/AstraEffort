import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.49,.365,1];
const pi=Math.PI,tau=pi*2;

// Darker edges, stray scuffs and saddle stitches on hand-fitted leather.
function hide(band){
  if(typeof document==='undefined')return null;
  const cv=document.createElement('canvas');cv.width=1024;cv.height=band?96:768;
  const ctx=cv.getContext('2d'),h=cv.height;
  let seed=688;
  const pick=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const glaze=ctx.createLinearGradient(0,0,0,h);
  for(const [t,v] of [[0,'#937258'],[.06,'#d4bca0'],[.24,'#ffedd8'],[.8,'#f3e4cf'],[1,'#9b826e']])
    glaze.addColorStop(t,v);
  ctx.fillStyle=glaze;ctx.fillRect(0,0,1024,h);
  for(let i=0;i<12000;i++){
    const x=pick()*1024,y=pick()*h;
    ctx.fillStyle=i%2?'rgba(89,54,23,.095)':'rgba(255,242,198,.32)';
    ctx.fillRect(x,y,pick()*3+1,pick()*3+1);
  }
  for(let i=0;i<136;i++){
    const x=pick()*1024,y=pick()*h;
    ctx.strokeStyle=i%2?'rgba(255,244,215,.46)':'rgba(81,56,32,.12)';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+pick()*14-4,y+pick()*19);ctx.stroke();
  }
  if(band) {
    for(const y of [15,81]) {
      ctx.fillStyle='#976540';ctx.fillRect(0,y-3,1024,6);
      for(let x=0;x<1024;x+=16){
        ctx.fillStyle='#fff4c6';ctx.fillRect(x,y-2,11,4);
      }
    }
  }else{
    ctx.fillStyle='#a58c76';ctx.fillRect(495,0,34,h);
    for(const x of [492,528])for(let y=0;y<h;y+=13){
      ctx.fillStyle='#69442b';ctx.fillRect(x-1,y-2,6,9);
      ctx.fillStyle='#ffefbc';ctx.fillRect(x,y,3,9);
    }
  }
  const t=new THREE.CanvasTexture(cv);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  t.wrapS=THREE.RepeatWrapping;return t;
}

function combine(part){
  const sets=new Map();
  for(const p of [...part.children]){
    if(!p.isMesh)continue;
    p.updateMatrix();
    const g=p.geometry.index?p.geometry.toNonIndexed():p.geometry.clone();
    g.applyMatrix4(p.matrix);g.clearGroups();
    if(!sets.has(p.material))sets.set(p.material,[]);
    sets.get(p.material).push(g);part.remove(p);
  }
  for(const [m,geos] of sets){
    const o=new THREE.Mesh(mergeGeometries(geos,false),m);
    o.name=m.name;part.add(o);
  }
}

export function setState(root,active) {
  root.getObjectByName('Lock tongue').rotation.x=active?-1.41:0;
  root.getObjectByName('Hinged cap').rotation.x=active?-1.98:0;
}

export function createProp(){
  const root=new THREE.Group();root.name='Confidential dispatch cylinder';
  function group(parent,name,x=0,y=0,z=0){
    const part=new THREE.Group();part.position.set(x,y,z);
    part.name=name;parent.add(part);return part;
  }
  const barrel=group(root,'Leather case and mounts');
  const cap=group(root,'Hinged cap',0,.385,-.092);
  const lock=group(cap,'Lock tongue',0,.025,.194);
  const seal=group(root,'Embossed admiralty seal',-.006,.226,.109);
  seal.rotation.z=-.115;
  const pigment=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const teal=pigment('Pressed green morocco leather',0x296363,.035,.5,hide(false));
  const lining=pigment('Oxidized tin lining',0x536363,.44,.55);
  const saddle=pigment('Stitched saddle leather bands',0xc87138,.025,.44,hide(true));
  const brown=pigment('Burnished chestnut grip',0x9d4b2a,.02,.4);
  const dark=pigment('Dark hide cut edges',0x623720,.03,.58);
  const brass=pigment('Aged brass',0xca903f,.71,.34);
  const bright=pigment('Polished brass beads',0xf0bd72,.75,.26);
  const bronze=pigment('Cast bronze hinge plates',0x906039,.68,.42);
  const iron=pigment('Blue black lock steel',0x303c44,.61,.38);
  const recess=pigment('Keyway',0x24201b,.25,.67);
  const enamel=pigment('Petrol blue enamel',0x194749,.31,.31);
  const wax=pigment('Red vermilion sealing wax',0xb4271e,.01,.385);
  const stamp=pigment('Raised wax impression',0xe34c2e,.045,.32);
  const tape=pigment('Oxblood silk tape',0x812022,.01,.6);
  const cord=pigment('Ochre silk cord',0xe2ae59,.05,.51);
  const paper=pigment('Rolled parchment',0xe5c698,.01,.73);
  const edge=pigment('Parchment edges',0xf8e6bf,.01,.66);
  function put(owner,g,m,x=0,y=0,z=0){
    const p=new THREE.Mesh(g,m);p.position.set(x,y,z);owner.add(p);return p;
  }
  function spun(owner,m,profile,n=56,x=0,z=0){
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n);
    if(m.map){
      const uv=g.attributes.uv,ys=profile.map(p=>p[1]),y0=Math.min(...ys),h=Math.max(...ys)-y0;
      for(let i=0;i<=n;i++)for(let j=0;j<profile.length;j++)
        uv.setXY(i*profile.length+j,i/n,(profile[j][1]-y0)/h);
    }
    return put(owner,g,m,x,0,z);
  }
  function ring(owner,m,r,t,y,n=48){
    return put(owner,new THREE.TorusGeometry(r,t,5,n).rotateX(pi/2),m,0,y);
  }
  function round(owner,m,r,len,x,y,z,axis='z',n=16){
    const g=new THREE.CylinderGeometry(r,r,len,n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(pi/2);
    return put(owner,g,m,x,y,z);
  }
  function box(owner,m,x,y,z,w,h,d,r=.002){
    return put(owner,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function plate(owner,m,points,z,d,b=.001){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2+.4,uv.getY(i)*2+.45);
    return put(owner,g,m,0,0,z);
  }
  function line(owner,m,points,r,n=16){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return put(owner,new THREE.TubeGeometry(path,n,r,6,false),m);
  }
  // The barrel is open from above. A recessed metal sole keeps the leather off the desk.
  spun(barrel,brass,[[0,.004],[.069,.004],[.073,0],[.09,0],[.094,.004],
    [.094,.014],[.09,.021],[.088,.033],[.083,.037],[0,.037]]);
  ring(barrel,bright,.092,.002,.016);
  ring(barrel,bronze,.088,.002,.031);
  spun(barrel,teal,[[.085,.028],[.086,.037],[.086,.356],[.084,.372]],64);
  spun(barrel,lining,[[0,.032],[.083,.032],[.083,.381],[.078,.381],[.078,.038],[0,.038]],48);
  for(const y of [.046,.354])ring(barrel,brass,.086,.0014,y);
  spun(barrel,brass,[[.081,.354],[.087,.356],[.089,.363],[.089,.377],[.093,.38],
    [.093,.384],[.078,.384],[.077,.38],[.078,.363],[.081,.354]]);
  ring(barrel,bronze,.089,.0018,.376);
  // The belt loops are riveted through the hide into the liner. The grip bows out to the side.
  for(const y of [.081,.319]){
    spun(barrel,saddle,[[.085,y-.017],[.09,y-.017],[.092,y-.014],
      [.092,y+.014],[.09,y+.017],[.085,y+.017]],56);
    box(barrel,bronze,.089,y,0,.014,.038,.049,.004);
    box(barrel,brass,.097,y,0,.012,.032,.042,.003);
    round(barrel,bronze,.011,.05,.11,y,0,'z');
    round(barrel,bright,.007,.056,.11,y,0,'z',12);
    for(const z of [-.019,.019])box(barrel,brass,.105,y,z,.022,.019,.008,.003);
    for(const s of [-1,1]) {
      const a=pi/2+s*.409;
      const stud=round(barrel,bright,.005,.005,.092*Math.sin(a),y,.092*Math.cos(a),'z',10);
      stud.rotation.y=a;
    }
  }
  const curve=p=>new THREE.CatmullRomCurve3(p.map(([x,y])=>new THREE.Vector3(x,y,0)))
    .getPoints(34).map(v=>[v.x,v.y]);
  const grip=[
    ...curve([[.11,.072],[.134,.077],[.149,.091],[.159,.113],[.16,.132],
      [.161,.2],[.16,.264],[.16,.286],[.151,.306],[.134,.321],[.11,.328]]),
    ...curve([[.105,.314],[.129,.305],[.139,.293],[.144,.282],[.144,.265],
      [.143,.2],[.144,.131],[.144,.116],[.138,.104],[.128,.094],[.105,.087]])
  ];
  plate(barrel,brown,grip,-.014,.028,.0025);
  for(const z of [-.017,.017]){
    line(barrel,dark,[[.111,.081,z],[.136,.091,z],[.151,.114,z],
      [.152,.2,z],[.151,.284,z],[.135,.307,z],[.111,.318,z]],.0021,32);
    for(let i=0;i<16;i++){
      put(barrel,new THREE.BoxGeometry(.00115,.0048,.0005),cord,
        .1524,.14+.008*i,z*1.12).rotation.z=.1;
    }
  }
  for(const y of [.126,.274])box(barrel,brass,.152,y,0,.024,.011,.039,.003);

  // Openable cap. All lid coordinates are relative to the hinge at the rear tangent.
  const cover=group(cap,'Lid shell',0,0,.092);
  spun(cover,brass,[[.078,0],[.091,0],[.094,.003],[.094,.014],[.09,.018],
    [.086,.018],[.086,.056],[.09,.056],[.092,.063],[.091,.07],[.083,.077],
    [.069,.08],[0,.08],[0,.071],[.078,.071],[.078,0]]);
  spun(cover,teal,[[.086,.013],[.089,.016],[.089,.055],[.086,.06]],56);
  ring(cover,bright,.092,.0018,.011);
  ring(cover,bright,.091,.002,.065);
  ring(cover,bronze,.066,.002,.08);
  round(cover,enamel,.065,.003,0,.08,0,'y',56);
  ring(cover,bright,.057,.0014,.082);
  for(const s of [-1,1]){
    box(barrel,bronze,s*.025,.365,-.086,.023,.042,.009);
    round(barrel,brass,.009,.023,s*.025,.385,-.092,'x');
    round(barrel,bright,.005,.009,s*.025,.353,-.089);
  }
  round(barrel,iron,.005,.079,0,.385,-.092,'x');
  round(cap,bright,.009,.025,0,0,0,'x');
  box(cap,brass,0,.022,.004,.023,.044,.011);
  box(cover,bronze,0,.032,.087,.054,.04,.012,.003);
  for(const s of [-1,1]){
    round(cover,bright,.004,.006,s*.019,.044,.094);
    box(cover,brass,s*.021,.025,.097,.009,.017,.014);
  }
  round(cover,iron,.004,.054,0,.025,.102,'x');
  round(lock,bright,.008,.032,0,0,0,'x');
  // Hinged hasp, fixed escutcheon and inset warded key slot.
  box(barrel,bronze,0,.356,.088,.061,.061,.014,.006);
  box(barrel,iron,0,.356,.097,.056,.047,.009,.005);
  plate(lock,brass,[[-.013,0],[-.013,-.026],[-.022,-.034],[-.022,-.064],
    [-.015,-.072],[.015,-.072],[.022,-.064],[.022,-.034],[.013,-.026],[.013,0]],
    -.002,.007,.0018);
  round(lock,bright,.017,.006,0,-.051,.007,'z',24);
  round(lock,recess,.005,.001,0,-.047,.0105);
  plate(lock,recess,[[-.002,-.048],[-.004,-.061],[.004,-.061],[.002,-.048]],.0101,.001,0);
  for(const s of [-1,1]){
    round(barrel,bright,.0045,.008,s*.024,.339,.099);
    put(barrel,new THREE.TorusGeometry(.006,.002,6,16),brass,s*.024,.327,.101);
    line(barrel,cord,[[s*.024,.33,.102],[s*.026,.318,.105],[s*.021,.291,.111],
      [s*.012-.006,.251,.11],[s*.006-.006,.229,.111]],.0028);
    line(barrel,tape,[[s*.026,.325,.102],[s*.031,.318,.101],[s*.025,.288,.104],
      [s*.015-.006,.25,.11]],.0016);
  }
  // Two rolled dispatches nested below the lid. Spirals show the rolled edges in the open state.
  for(const s of [-1,1]){
    const x=s*.036,y=s>0?.422:.412;
    spun(barrel,paper,[[.011,.043],[.033,.043],[.033,y-.002],[.031,y],
      [.011,y],[.01,y-.002],[.01,.043]],32,x,0);
    const path=[];
    for(let i=0;i<=50;i++){
      const a=tau*i/14,r=.011+i*.000404;
      path.push([x+r*Math.cos(a),y+.0003,r*Math.sin(a)]);
    }
    line(barrel,edge,path,.00082,72);
  }
  // Pendant, split ribbon ends and an embossed harbour anchor repeated on the lid.
  for(const s of [-1,1]){
    plate(seal,s>0?wax:tape,[[-.01,0],[.01,0],[.01,-.089],[0,-.078],[-.01,-.087]],
      -.009,.002,.0006).rotation.z=s*.26;
  }
  const irregular=[];
  for(let i=0;i<48;i++){
    const a=tau*i/48,r=.037+.0012*Math.sin(5*a)+.0015*Math.cos(9*a);
    irregular.push([r*Math.sin(a),r*Math.cos(a)]);
  }
  plate(seal,wax,irregular,-.007,.013,.0015);
  put(seal,new THREE.TorusGeometry(.03,.0031,7,40),stamp,0,0,.006);
  round(seal,tape,.026,.002,0,0,.007,'z',40);
  function anchor(owner,m,k){
    put(owner,new THREE.TorusGeometry(.0037*k,.0014*k,6,16),m,0,.015*k,0);
    box(owner,m,0,-.002*k,0,.0038*k,.03*k,.003*k,.0009*k);
    box(owner,m,0,.007*k,0,.021*k,.003*k,.003*k,.0009*k);
    const p=[[-.017,-.004],[-.011,-.008],[-.014,-.009],[-.008,-.014],[0,-.016],
      [.008,-.014],[.014,-.009],[.011,-.008],[.017,-.004],[.016,-.013],
      [.014,-.011],[.01,-.016],[0,-.02],[-.01,-.016],[-.014,-.011],[-.016,-.013]];
    plate(owner,m,p.map(([x,y])=>[x*k,y*k]),-.001*k,.002*k,.0004*k);
  }
  const impression=group(seal,'Wax stamp',0,0,.0091);
  const badge=group(cover,'Port authority badge',0,.0835,0);
  badge.rotation.x=-pi/2;
  anchor(impression,stamp,1.06);anchor(badge,bright,2.03);
  for(const piece of [barrel,cover,cap,lock,seal,impression,badge])combine(piece);
  return root;
}
