import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.79,.46,1];

// Straight grain with wandering growth bands and broken oak pores.
function timber(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=768;c.height=256;
  const ctx=c.getContext('2d'), buf=ctx.createImageData(768,256);
  let seed=305;
  function random(){seed=(16807*seed)%2147483647;return seed/2147483647}
  for(let j=0;j<256;j++){
    let pore=0;
    for(let i=0;i<768;i++){
      const k=4*(j*768+i);
      const u=i/768,v=j+.8*Math.sin(j*.031+u*9)+3*Math.sin(j*.067+u*5)+.1*Math.sin(u*50+j);
      pore=random()<.1?random()**5*35:pore*.9;
      const l=229+9*Math.sin(v*.61)+5*Math.sin(v*2.11)-pore+8*random();
      buf.data.set([l,l*.996,l*.977,255],k);
    }
  }
  ctx.putImageData(buf,0,0);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}
// Face of the wound stock. Very fine concentric shadows trace the cut paper edges.
function paperCrossSection(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d');g.fillStyle='#f4deb2';g.fillRect(0,0,1024,1024);
  let seed=423;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(let r=90;r<513;r+=2+random()*3){
    g.lineWidth=.7+random()*1.6;
    g.strokeStyle=r%81<5?'#bd905b':random()<.35?'#fff6d8':'#d5b987';
    g.beginPath();g.arc(512+random(),512+random(),r,0,Math.PI*2);g.stroke();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

export function createProp(){
  const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
  const prop=new THREE.Group(), batches=new Map();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=.1,roughness=.52,options={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Bake transforms and share draw calls across pieces with the same finish.
  function finish(){
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name; prop.add(mesh);
    }
    return prop;
  }
  function box(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  }
  function cyl(m,x,y,z,r,l,ax='y',n=24,r2=r){
    put(new THREE.CylinderGeometry(r,r2,l,n),m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?-PI/2:0);
  }
  function ring(m,x,y,z,r,t,ax='z',n=36,k=6){
    put(new THREE.TorusGeometry(r,t,k,n),m,x,y,z,ax==='y'?PI/2:0,ax==='x'?PI/2:0);
  }
  function ball(m,x,y,z,r,sy=1,sz=1,n=12){
    put(new THREE.SphereGeometry(r,n,8).scale(1,sy,sz),m,x,y,z);
  }
  function rod(m,a,b,r,n=10,r2=r){
    const A=V(...a), B=V(...b), D=B.clone().sub(A), C=A.clone().lerp(B,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.clone().normalize());
    put(new THREE.CylinderGeometry(r2,r,D.length(),n).applyQuaternion(q),m,C.x,C.y,C.z);
  }
  function tube(m,pts,r,n=12,k=6){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k,false),m);
  }

  const green=mat('Green oxide cast iron',0x2b655b,.35,.42);
  const glaze=mat('Weathered malachite enamel',0x538978,.27,.42);
  const dark=mat('Blue black oil finish',0x284142,.49,.4);
  const iron=mat('Hammered steel',0x57666d,.56,.41);
  const steel=mat('Honed steel edges',0xc4cdc9,.73,.26);
  const bronze=mat('Oxidized bronze bushes',0xa0602d,.59,.4);
  const gold=mat('Rubbed brass',0xe4ab54,.65,.32);
  const red=mat('Claret enamel on knife beam',0x9c3727,.26,.38);
  const orange=mat('Vermilion enamel ridge',0xcf5938,.29,.36);
  const grip=mat('Varnished pearwood',0x8c391d,.06,.33);
  const oak=mat('Maple table boards',0xb07545,.03,.51,{map:timber()});
  const rubber=mat('Feed roller rubber',0x2f3034,.03,.49);
  const stock=mat('Coiled ivory machine paper',0xe4cfa9,.01,.69,{side:THREE.DoubleSide});
  const roll=mat('Exposed winding edges',0xe6ceaa,0,.76,{map:paperCrossSection()});
  // A cast side piece extruded across X, with its profile drawn in the ZY plane.
  function cheek(m,x,profile,w,b=.006){
    const path=new THREE.Shape(profile.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(path,{depth:w-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1});
    put(g,m,x-w/2+b,0,0,0,PI/2);
  }
  const shaftY=1.381,shaftZ=-.304;
  // Splayed legs, load-bearing side yokes, and an open braced undercarriage.
  for(const s of [-1,1]){
    const x=.648*s;
    for(const v of [-1,1]){
      const z=.494*v;
      box(dark,x,.028,z,.183,.056,.27,.016);
      box(green,x,.064,z,.147,.041,.205,.012);
      for(const q of [-1,1])cyl(bronze,x,.062,z+q*.108,.022,.024,'y',6);
      cheek(green,x,[[.56,.078],[.445,.754],[.514,.817],[.203,.817],[.294,.717],[.379,.217],[.386,.078]].map(([a,b])=>[v*a,b]),.098,.012);
      const inset=[[.51,.123],[.415,.694],[.374,.742],[.34,.715],[.414,.185],[.414,.123]];
      cheek(dark,x+.051*s,inset.map(([a,b])=>[v*a,b]),.013,.004);
      rod(glaze,[x+.057*s,.15,.457*v],[x+.057*s,.672,.377*v],.013,7);
      for(const y of [.139,.712])cyl(gold,x+.064*s,y,(y>.2?.375:.459)*v,.015,.013,'x',6);
      box(glaze,x,.105,z-.03*v,.13,.024,.161,.006);
      rod(green,[x,.197,.408*v],[x,.464,.026*v],.032,10,.049);
      rod(green,[x,.448,.052*v],[x,.757,.379*v],.044,10,.033);
    }
    box(green,x,.786,.026,.127,.088,1.148,.018);
    box(glaze,x,.823,.026,.144,.032,1.162,.008);
    cheek(green,x,[[-.568,.84],[-.505,.949],[-.379,1.354],[-.352,1.394],
      [-.238,1.395],[-.201,1.279],[-.017,.956],[.073,.844]],.092,.011);
    cheek(dark,.697*s,[[-.475,.923],[-.362,1.235],[-.297,1.278],[-.231,1.23],[-.078,.923]],.009,.004);
    rod(glaze,[.702*s,1.253,-.296],[.702*s,.924,-.298],.02,8,.035);
    for(const z of [-.447,-.118])cyl(gold,.712*s,.954,z,.02,.02,'x',6);
    box(green,x,1.326,shaftZ,.117,.118,.238,.025);
    box(glaze,x,1.406,shaftZ,.132,.047,.251,.012);
    cyl(bronze,.663*s,shaftY,shaftZ,.092,.14,'x',24);
    cyl(gold,.733*s,shaftY,shaftZ,.069,.029,'x',24);
    for(const v of [-1,1]){
      const zz=shaftZ+v*.099;
      cyl(bronze,x,1.439,zz,.024,.032,'y',6);
      cyl(steel,x,1.457,zz,.012,.013,'y',10);
    }
    cyl(green,x,.45,0,.096,.118,'x',20);
    cyl(dark,.713*s,.45,0,.074,.023,'x',20);
    cyl(gold,.733*s,.45,0,.045,.025,'x',16);
    cyl(steel,.748*s,.45,0,.026,.02,'x',6);
  }
  cyl(iron,0,.45,0,.049,1.398,'x',20);
  cyl(green,0,.207,-.417,.054,1.385,'x',20);
  for(const s of [-1,1]){
    rod(glaze,[s*.594,.207,-.418],[s*.344,.762,-.432],.032,10);
    cyl(gold,s*.568,.207,-.417,.063,.033,'x',14);
    box(green,0,.795,s*.448,1.246,.088,.087,.012);
    box(glaze,0,.767,s*.49,1.245,.018,.016,.004);
  }
  // The foot treadle operates the hold-down via two links.
  cyl(iron,0,.232,.412,.033,1.412,'x',16);
  for(const s of [-1,1]){
    cyl(bronze,.711*s,.232,.412,.055,.052,'x',14);
    rod(dark,[.452*s,.232,.412],[.452*s,.155,.658],.029,10);
    rod(dark,[.58*s,.232,.412],[.58*s,.265,.229],.029,10);
    cyl(bronze,.452*s,.232,.412,.045,.065,'x',14);
    cyl(gold,.58*s,.232,.412,.043,.037,'x',14);
    rod(bronze,[.58*s,.265,.229],[.58*s,.943,.229],.014,10);
    cyl(gold,.579*s,.265,.229,.039,.08,'x',12);
  }
  box(green,0,.153,.621,1.029,.048,.18,.015,.303);
  box(dark,0,.18,.63,.94,.019,.135,.009,.303);
  for(let j=0;j<6;j++)box(iron,0,.204-.006*j,.585+.018*j,.895,.01,.009,.002,.303);

  // Paper reel on a removable spindle, with retaining cones.
  cyl(steel,0,shaftY,shaftZ,.046,1.586,'x',24);
  cyl(stock,0,shaftY,shaftZ,.367,1.04,'x',64);
  for(const s of [-1,1]){
    put(new THREE.CircleGeometry(.367,64),roll,.5207*s,shaftY,shaftZ,0,s*PI/2);
    cyl(oak,.526*s,shaftY,shaftZ,.102,.024,'x',32);
    cyl(dark,.542*s,shaftY,shaftZ,.079,.019,'x',24);
    cyl(bronze,.566*s,shaftY,shaftZ,.062,.044,'x',20);
    cyl(dark,.795*s,shaftY,shaftZ,.053,.031,'x',8);
    cyl(steel,.817*s,shaftY,shaftZ,.028,.019,'x',18);
  }
  box(dark,0,.851,.237,1.493,.051,.945,.01);
  box(oak,0,.893,.239,1.478,.059,.923,.012);
  box(green,0,.856,.201,1.507,.032,.162,.008);
  for(const s of [-1,1]){
    box(bronze,s*.701,.896,.694,.064,.044,.029,.005);
    cyl(gold,s*.701,.898,.711,.012,.009,'z',6);
    box(iron,s*.679,.931,.501,.066,.021,.378,.004);
    box(gold,s*.679,.943,.501,.058,.004,.369);
    for(let j=0;j<35;j++){
      const w=j%5?.018:.038;
      box(dark,s*(.656+w/2),.946,.331+.01*j,w,.002,.002);
    }
    box(green,s*.681,.968,.564,.086,.044,.042,.006);
    cyl(gold,s*.681,.993,.564,.019,.023,'y',12);
    box(glaze,s*.61,.941,.564,.081,.028,.042,.005);
  }
  // Unwinding tangent, feed nip and shallow curl at the loose leading edge.
  const web=[],uv=[],tri=[],nrow=46,ncol=24;
  for(let j=0;j<=nrow;j++){
    const t=j/nrow;
    for(let i=0;i<=ncol;i++){
      const u=i/ncol;
      let y,z;
      if(t<.5){
        z=-.371+1.02*t;
        y=1.0202-.186*(z+.371)+.0026*(2*t)**5;
      }else{
        z=.139+1.061*(t-.5);
        const fold=Math.max(0,(t-.828)/.172)**2.3;
        z-=.032*fold*u**3;
        y=.928+.0008*cos(u*9)+fold*(.024+.047*u**5);
      }
      web.push(1.04*(u-.5),y,z);
      uv.push(u,t);
      if(i&&j){
        const k=j*(ncol+1)+i,d=ncol+1;
        tri.push(k-d-1,k-1,k,k-d-1,k,k-d);
      }
    }
  }
  const paper=new THREE.BufferGeometry();
  paper.setAttribute('position',new THREE.Float32BufferAttribute(web,3));
  paper.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  paper.setIndex(tri);paper.computeVertexNormals();put(paper,stock);

  cyl(steel,0,.993,.11,.03,1.712,'x',22);
  cyl(rubber,0,.993,.11,.062,1.098,'x',32);
  cyl(iron,-.777,.993,.11,.063,.133,'x',16);
  cyl(bronze,-.834,.993,.11,.068,.032,'x',16);
  cyl(steel,-.859,.993,.11,.042,.04,'x',8);
  for(const s of [-1,1]){
    box(green,s*.63,.987,.108,.136,.16,.146,.022);
    cyl(gold,s*.684,.993,.11,.062,.06,'x',20);
    cyl(bronze,s*.626,1.078,.108,.043,.03,'y',14);
    cyl(steel,s*.626,1.112,.108,.018,.059,'y',14);
    cyl(red,s*.626,1.147,.108,.044,.033,'y',14);
    cyl(steel,s*.626,1.166,.108,.015,.014,'y',6);
    cyl(bronze,s*.55,.993,.11,.064,.046,'x',24);
    box(iron,s*.576,.948,.229,.08,.09,.089,.012);
    cyl(gold,s*.576,.992,.229,.025,.018,'y',6);
  }
  box(bronze,0,.946,.229,1.161,.035,.048,.006);
  box(gold,0,.966,.229,1.17,.014,.056,.003);
  // Fly crank for metering paper through the rubber roller.
  const X=.83,Y=.993,Z=.11;
  ring(dark,X,Y,Z,.17,.022,'x',36,8);
  ring(gold,X+.019,Y,Z,.17,.005,'x',36,5);
  for(let i=0;i<5;i++){
    const a=i*TAU/5+.37;
    rod(green,[X,Y,Z],[X,Y+.17*cos(a),Z+.17*sin(a)],.021,10,.014);
  }
  cyl(green,X,Y,Z,.053,.089,'x',22);
  cyl(gold,X+.049,Y,Z,.038,.029,'x',16);
  cyl(iron,X+.068,Y,Z,.023,.024,'x',6);
  cyl(steel,X+.055,.871,-.008,.015,.114,'x',12);
  cyl(grip,X+.115,.871,-.008,.026,.104,'x',14);
  cyl(gold,X+.172,.871,-.008,.021,.016,'x',14);

  // Pivoting shear arm; the sharp lower edge meets a flush steel counter-knife.
  box(steel,0,.918,.319,1.353,.013,.09,.003);
  box(green,-.662,.962,.339,.157,.171,.12,.019);
  cyl(bronze,-.661,1.017,.341,.085,.209,'z');
  const angle=.176;
  const convert=(a,b,z)=>[-.661+a*cos(angle)-b*sin(angle),1.017+a*sin(angle)+b*cos(angle),z];
  function beam(m,u,v,z,w,h,d,b=0){box(m,...convert(u,v,z),w,h,d,b,0,0,angle)}
  beam(iron,.66,-.05,.374,1.34,.081,.029,.004);
  beam(steel,.66,-.081,.39,1.34,.018,.007,.002);
  beam(red,.677,.017,.364,1.398,.105,.067,.013);
  beam(orange,.68,.052,.397,1.303,.015,.009,.003);
  beam(bronze,.698,.025,.399,1.167,.004,.004);
  for(let i=0;i<8;i++){
    const u=.13+.155*i;
    cyl(bronze,...convert(u,-.004,.403),.016,.014,'z',12);
    cyl(gold,...convert(u,-.004,.414),.011,.015,'z',6);
  }
  cyl(red,-.661,1.017,.446,.071,.036,'z',20);
  cyl(gold,-.661,1.017,.47,.047,.021,'z',20);
  cyl(iron,-.661,1.017,.489,.029,.021,'z',6);
  rod(red,convert(1.325,.014,.364),convert(1.501,.014,.364),.054,16,.026);
  rod(gold,convert(1.451,.014,.364),convert(1.498,.014,.364),.041,16,.039);
  rod(grip,convert(1.495,.014,.364),convert(1.758,.014,.364),.035,18,.046);
  rod(bronze,convert(1.736,.014,.364),convert(1.756,.014,.364),.048,16);
  ball(grip,...convert(1.756,.014,.364),.046);
  // Slotted guide for the moving end of the knife.
  for(const r of [1.276,1.36]){
    const pts=[];
    for(let i=0;i<=12;i++){
      const t=-.049+i*.026;
      pts.push([-.661+r*cos(t),1.017+r*sin(t),.295]);
    }
    tube(green,pts,.022,12,8);
  }
  box(green,.654,.969,.293,.162,.1,.087,.01);
  box(glaze,.613,1.351,.295,.149,.046,.067,.009,0,0,.246);
  cyl(iron,...convert(1.316,0,.34),.02,.161,'z',14);
  cyl(bronze,...convert(1.316,0,.415),.042,.032,'z',14);
  cyl(gold,...convert(1.316,0,.439),.025,.023,'z',6);
  return finish();
}
