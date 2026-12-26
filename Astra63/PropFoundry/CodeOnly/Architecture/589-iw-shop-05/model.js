import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Stallriser for a 4 m display bay. Cut ends x = +/-2, floor datum y = 0.
// 250 mm wall body, 900 mm sill height. Glazing rebate centred on z = 0.
// The weathered sill and kick moulding project towards the street (+Z).
export const view=[.72,.34,1];

function finish(stone){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  const w=512,h=256;canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),p=ctx.createImageData(w,h);
  let seed=18381;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=2*Math.PI*i/w,v=2*Math.PI*j/h,id=(j*w+i)*4;
    const ridge=v+.008*Math.sin(5*u+12*v)+.02*Math.sin(3*u+4*v)+.006*Math.cos(2*u+19*v);
    const t=stone?231+6*Math.sin(23*u+3*Math.cos(22*v))+18*(random()-.5)-
      (random()<.042?random()*67:0)+10*random():
      241+3*Math.sin(115*ridge)+4*Math.cos(26*ridge+Math.cos(4*u))+8*(random()-.5)-5*Math.pow(Math.sin(41*ridge),8);
    p.data[id]=t;p.data[id+1]=t+2;p.data[id+2]=t+3;p.data[id+3]=255;
  }
  ctx.putImageData(p,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.name=stone?'Fine granite crystals':'Brush laid oil paint';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group(),parts=new Map(),pi=Math.PI;
  root.name='Palmette stallriser with rebated sill';
  const wood=finish(false),granite=finish(true);
  function mat(name,color,metalness=0,roughness=.52,map=null){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,map});m.name=name;return m;
  }
  const frame=mat('Dark teal joinery',0x255052,.08,.43,wood),
    field=mat('Emerald enamel panels',0x24685f,.09,.39,wood),
    edge=mat('Sage green raised mouldings',0x43877a,.08,.4,wood),
    shadow=mat('Deep bottle green rebates',0x12363a,.04,.64,wood),
    reveal=mat('Holly green beads',0x307268,.08,.44,wood),
    sill=mat('Worn copper sill cover',0x567e71,.47,.43),
    bronze=mat('Oxidised brass',0x955f35,.53,.49),
    brass=mat('Satin gilt brass',0xe2a24b,.64,.34),
    gilt=mat('Polished brass high points',0xffcf78,.64,.29),
    porcelain=mat('Warm ivory enamel',0xffe6b7,.1,.28),
    stone=mat('Warm granite footing',0x998f80,0,.83,granite),
    stoneLight=mat('Dressed granite nose',0xb4a38a,.02,.75,granite),
    mortar=mat('Lime joints',0x716b5f,0,.91),
    oak=mat('Oiled oak lining',0xad6c41,.04,.55,wood),
    oakTrim=mat('Chestnut interior rails',0x74442c,.05,.55,wood);
  function place(g,m,x,y,z,rx=0,ry=0,rz=0,vertical=false){
    if(g.index)g=g.toNonIndexed();
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    const a=g.attributes.position,n=g.attributes.normal,uv=[];
    for(let i=0;i<a.count;i++){
      const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      const a1=nx>nz&&nx>ny?Z:X;
      const a2=ny>nz&&ny>nx?Z:Y;
      uv.push((vertical?a2:a1)*1.07+.013,(vertical?a1:a2)*2.14+.37);
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  const path=p=>new THREE.Shape(p.map(q=>new THREE.Vector2(...q)));
  function relief(m,x,y,z,p,d,b=0,angle=0,vertical=false){
    const g=new THREE.ExtrudeGeometry(Array.isArray(p)?path(p):p,{
      depth:d,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:5
    });
    place(g,m,x,y,z,0,0,angle,vertical);
  }
  function block(m,x,y,z,w,h,d,b=0,angle=0){
    if(!b)return place(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,angle,h>w);
    b=Math.min(b,.465*Math.min(w,h,d));
    const u=w/2-b,v=h/2-b;
    relief(m,x,y,z-d/2+b,[[-u,-v],[u,-v],[u,v],[-u,v]],d-2*b,b,angle,h>w);
  }
  function run(m,section){
    const g=new THREE.ExtrudeGeometry(path(section.map(([y,z])=>[-z,y])),{depth:4,bevelEnabled:false});
    place(g,m,-2,0,0,0,pi/2);
  }
  function disc(m,x,y,z,r,d,ratio=1,n=20){
    place(new THREE.CylinderGeometry(r,r,d,n).scale(ratio,1,1),m,x,y,z,pi/2);
  }
  function stud(x,y,z,r){
    disc(bronze,x,y,z,r*1.28,.007,1,12);
    place(new THREE.SphereGeometry(1,10,6).scale(r,r,r*.6),brass,x,y,z+.004);
  }
  // The body sits back from the dressed granite kick. Slightly raked upper
  // faces and a drip on the bottom of the sill keep rain off the panels.
  block(mortar,0,.071,0,3.994,.14,.26);
  for(const x of [-1.5,-.5,.5,1.5])block(stone,x,.067,.015,.996,.134,.32,.007);
  run(stoneLight,[[.131,-.144],[.131,.174],[.141,.18],[.157,.18],[.177,.146],[.177,-.14],[.169,-.144]]);
  block(frame,0,.471,0,4,.587,.25);
  run(shadow,[[.176,-.13],[.176,.145],[.186,.16],[.216,.155],[.23,.14],[.23,-.134]]);
  run(reveal,[[.201,.114],[.201,.155],[.208,.168],[.223,.168],[.239,.151],[.242,.119]]);
  run(bronze,[[.19,.151],[.19,.16],[.204,.161],[.209,.15]]);
  run(frame,[[.692,-.144],[.692,.129],[.724,.167],[.761,.174],[.812,.174],[.819,-.145]]);
  run(edge,[[.708,.145],[.717,.174],[.728,.178],[.739,.172],[.744,.151]]);
  run(brass,[[.734,.169],[.734,.177],[.744,.177],[.744,.16]]);
  run(shadow,[[.779,.157],[.779,.185],[.792,.192],[.807,.192],[.812,.153]]);
  run(frame,[[.807,-.163],[.807,.206],[.821,.219],[.851,.219],[.87,.202],[.883,.027],[.883,-.15]]);
  run(sill,[[.83,.211],[.83,.222],[.845,.229],[.865,.227],[.879,.207],[.9,.022],[.9,.011],[.879,.011],[.867,.146]]);
  run(bronze,[[.823,.213],[.823,.221],[.831,.227],[.843,.227],[.843,.217]]);
  run(edge,[[.83,-.167],[.859,-.167],[.9,-.143],[.9,-.012],[.88,-.012],[.865,-.126]]);
  block(shadow,0,.8825,0,4,.005,.024);
  // Four fluted stiles. Adjacent bays share a full-width stile at the seam.
  for(const x of [-1.951,-.826,.826,1.951]){
    const end=Math.abs(x)>1,w=end?.098:.151;
    block(shadow,x,.465,.14,w,.494,.058,.007);
    block(reveal,x,.472,.173,w*.88,.394,.023,.006);
    const count=end?2:3;
    for(let i=0;i<count;i++){
      const xx=x+.034*(i-(count-1)*.5);
      block(frame,xx,.47,.186,.021,.307,.01,.004);
      block(edge,xx+.008,.47,.19,.006,.302,.006,.002);
    }
    for(const s of [-1,1]){
      block(frame,x,.47+s*.208,.167,w,.072,.052,.006);
      block(bronze,x,.47+s*.173,.193,w,.011,.008,.003);
      block(brass,x,.47+s*.212,.195,.031,.031,.012,.003,pi/4);
    }
  }
  function fieldShape(w,h,bite){
    const a=w/2,b=h/2,t=bite;
    return [[-a,b-t],[-a+t,b],[a-t,b],[a,b-t],[a,-b+t],[a-t,-b],[-a+t,-b],[-a,-b+t]];
  }
  function panel(x,w){
    for(const [m,k,h,z,d,b,cut] of [[shadow,0,.43,.123,.014,.005,.049],[edge,.022,.412,.137,.012,.005,.045],
      [brass,.045,.39,.15,.005,.002,.042],[frame,.063,.372,.155,.008,.003,.039],
      [shadow,.078,.357,.162,.006,.002,.038],[field,.132,.302,.164,.013,.013,.034]]){
      relief(m,x,.472,z,fieldShape(w-k,h,cut),d,b);
    }
    for(const s of [-1,1]){
      const span=w/2-.156;
      const start=x===0?.376:.13;
      block(brass,x+s*(start+span)/2,.472,.193,span-start,.009,.006,.002);
      block(brass,x+s*(span+.026),.472,.194,.034,.034,.009,.003,pi/4);
      for(const t of [-1,1])stud(x+s*(w/2-.103),.472+t*.098,.19,.009);
    }
  }
  for(const [x,w] of [[-1.4,.966],[0,1.466],[1.4,.966]])panel(x,w);
  // Stamped corner rosettes and a raised central fan. The brass petals have
  // separate highlights rather than an emissive layer.
  function leaf(m,x,y,z,w,h,angle){
    const q=new THREE.Shape();
    q.moveTo(0,0);q.quadraticCurveTo(-w*.43,h*.2,-w*.49,h*.62);
    q.quadraticCurveTo(-w*.51,h*.82,0,h);q.quadraticCurveTo(w*.51,h*.82,w*.49,h*.62);
    q.quadraticCurveTo(w*.43,h*.2,0,0);q.closePath();
    relief(m,x,y,z,q,.004,.0016,angle);
  }
  for(const x of [-1.4,1.4]){
    block(frame,x,.472,.192,.187,.187,.014,.006,pi/4);
    block(bronze,x,.472,.202,.166,.166,.012,.005,pi/4);
    block(brass,x,.472,.209,.143,.143,.009,.004,pi/4);
    block(shadow,x,.472,.215,.126,.126,.007,.003,pi/4);
    for(let i=0;i<4;i++)leaf(gilt,x,.472,.22,.032,.071,i*pi/2);
    disc(porcelain,x,.472,.23,.021,.013);
  }
  const cy=.472;
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const a=s*(t>0?-1.04:-2.10);
      leaf(brass,s*.177,cy,.19,.043,.178,a);
      leaf(gilt,s*.293,cy,.191,.022,.095,s*(t>0?-1.25:-1.895));
      block(gilt,s*.457,cy+t*.056,.191,.122,.006,.006,.0016,-s*t*.132);
    }
  }
  for(const [m,z,r] of [[shadow,.192,.147],[bronze,.2,.139],[brass,.208,.129],
      [porcelain,.215,.116],[frame,.221,.107]])disc(m,0,cy,z,r,.012,1.566,40);
  for(let i=-3;i<=3;i++){
    const theta=i*.393;
    leaf(i%2===0?gilt:brass,-.021*Math.sin(theta),cy-.038+.024*Math.cos(theta),.23,
       .032,.099+.016*Math.abs(i)/3,theta);
  }
  disc(bronze,0,cy-.033,.233,.036,.01,1.33);
  disc(brass,0,cy-.033,.24,.028,.009,1.33);
  block(gilt,0,cy-.067,.243,.135,.015,.012,.004);
  // Fitted timber lining facing the shop interior.
  for(const [x,w] of [[-1.4,1.063],[0,1.567],[1.4,1.063]]){
    block(oakTrim,x,.488,-.135,w,.558,.031,.005);
    block(oak,x,.488,-.152,w-.092,.464,.021,.006);
    block(oakTrim,x,.488,-.164,w-.134,.425,.015,.005);
    block(oak,x,.488,-.173,w-.168,.392,.016,.004);
  }
  for(const x of [-1.96,-.826,.826,1.96])block(oakTrim,x,.488,-.14,.078,.597,.056,.005);
  for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
