import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.78,.41,1];

function planedWood(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=512;c.height=192;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f8e6d2';ctx.fillRect(0,0,512,192);
  for(let j=0;j<108;j++){
    ctx.beginPath();
    ctx.strokeStyle=j%4?'rgba(89,34,10,.12)':'rgba(255,255,219,.55)';
    ctx.lineWidth=1+.65*Math.sin(14.17*j);
    for(let i=0;i<=64;i++){
      const y=j*1.9-6+2*Math.cos(i*.1+j*.27)+1.5*Math.sin(j*3.71)+Math.sin(i*.27-j*.32)+2*Math.sin(j*.05+i*.21);
      ctx.lineTo(i*8,y);
    }
    ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  const group=new THREE.Group();
  group.name='Hand-cranked twin roll laundry wringer';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=2*Math.PI;
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const material=(name,color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const green=material('Bottle green japanned cast iron',0x18605a,.36,.32);
  const raised=material('Worn edges in lighter green lacquer',0x388175,.32,.31);
  const dark=material('Recesses in the iron casting',0x163c3d,.5,.36);
  const brass=material('Buffed brass oil cups and unions',0xd29a48,.29,.77);
  const rim=material('Machine gold lining',0xf1bf66,.31,.57);
  const copper=material('Bronze bearing faces',0x9c5b2d,.37,.6);
  const iron=material('Cast steel gearing',0x526170,.37,.78);
  const silver=material('Bright machined steel',0xa3adb0,.28,.7);
  const recess=material('Oiled bearing recess',0x343738,.5,.48);
  const rubber=material('Cream gum rubber',0xd6bf9d,.69);
  const lower=material('Worn honey rubber',0xbf9d77,.72);
  const seal=material('Oxidized rubber edges',0xa67e53,.68);
  const oak=material('Oil finished honey oak',0xb26936,.44);
  const pale=material('Maple feed board',0xcc8950,.49);
  const walnut=material('Polished walnut crank grip',0x874129,.31);
  const veins=material('Oak grain in relief',0x95562a,.54);
  pale.map=oak.map=planedWood();
  const batches=new Map();
  function add(g,m,p,dir){
    if(dir)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,dir.clone().normalize()));
    if(p)g.translate(p.x,p.y,p.z);
    if(!m.map)g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(m,x,y,z,a,b,c,r=.003,tilt=0)=>
    add(new RoundedBoxGeometry(a,b,c,1,r).rotateX(tilt),m,V(x,y,z));
  function rod(m,a,b,r,n=12){
    const d=b.clone().sub(a);
    add(new THREE.CylinderGeometry(r,r,d.length(),n),m,a.clone().lerp(b,.5),d);
  }
  function cap(m,p,dir,profile,n=16){
    add(new THREE.LatheGeometry(profile.map(([height,r])=>new THREE.Vector2(r,height)),n),m,p,dir);
  }
  function ball(m,p,r){
    add(new THREE.SphereGeometry(r,10,6),m,p);
  }
  function bend(m,points,r,n=12,s=6){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,s),m);
  }
  function fastener(p,dir,r=.01){
    rod(brass,p,p.clone().addScaledVector(dir,.004),r,12);
    rod(silver,p.clone().addScaledVector(dir,.004),p.clone().addScaledVector(dir,.01),r*.73,6);
  }
  // One continuous fine steel helix on each adjusting screw.
  function screw(x,z,low,high,r,turns){
    rod(iron,V(x,low,z),V(x,high,z),r,16);
    const path=[];
    for(let i=0;i<=turns*10;i++){
      const t=i/(turns*10);
      path.push(V(x+Math.cos(t*turns*TAU)*r,low+t*(high-low),z+Math.sin(t*turns*TAU)*r));
    }
    bend(silver,path,r*.2,turns*10,5);
  }
  // Swept side frames with a broad saddle for each roll and a curved clamp below.
  function side(m,s,x,w,b=.0025){
    const g=new THREE.ExtrudeGeometry(s,{depth:w,curveSegments:4,bevelSize:b,bevelThickness:b,bevelSegments:1});
    g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);
    add(g,m,V(x,0,0));
  }
  const cheek=new THREE.Shape();
  cheek.moveTo(-.068,.124);cheek.lineTo(.068,.124);
  cheek.lineTo(.068,.164);cheek.quadraticCurveTo(.037,.18,.048,.214);
  cheek.quadraticCurveTo(.055,.232,.051,.258);
  cheek.quadraticCurveTo(.042,.29,.051,.325);
  cheek.quadraticCurveTo(.059,.361,.046,.397);
  cheek.lineTo(.046,.524);cheek.lineTo(-.046,.524);
  cheek.lineTo(-.046,.397);cheek.quadraticCurveTo(-.059,.361,-.051,.325);
  cheek.quadraticCurveTo(-.042,.29,-.051,.258);
  cheek.quadraticCurveTo(-.055,.232,-.048,.214);
  cheek.quadraticCurveTo(-.037,.18,-.068,.164);cheek.closePath();
  const clamp=new THREE.Shape();
  clamp.moveTo(-.06,.134);clamp.lineTo(.056,.134);clamp.lineTo(.056,.11);
  clamp.lineTo(-.023,.11);clamp.quadraticCurveTo(-.036,.11,-.036,.098);
  clamp.lineTo(-.036,.073);clamp.quadraticCurveTo(-.036,.064,-.023,.064);
  clamp.lineTo(.029,.064);clamp.lineTo(.029,.043);clamp.lineTo(-.034,.043);
  clamp.quadraticCurveTo(-.06,.043,-.06,.067);clamp.closePath();
  for(const sign of [-1,1]){
    const x=.216*sign;
    side(green,cheek,x,.043);
    side(green,clamp,x,.031);
    box(raised,x,.143,0,.064,.046,.154,.006);
    box(green,x,.504,0,.063,.063,.113,.007);
    box(dark,x,.535,0,.057,.008,.104);
    for(const z of [-.027,.027])fastener(V(x,.539,z),Y);
    for(const f of [1,-1]){
      box(raised,x,.33,.052*f,.039,.297,.013,.006);
      box(dark,x,.326,.059*f,.023,.242,.003,.0014);
      box(brass,x,.326,.061*f,.004,.221,.002,.001);
      for(const y of [.143,.505])fastener(V(x,y,(y>.4?.056:.077)*f),V(0,0,f),.011);
    }
    // Captive swivel pad and tommy bar for gripping a tub rim.
    screw(x,.013,.019,.083,.007,8);
    cap(brass,V(x,0,.013),Y,[[.073,.007],[.08,.013],[.081,.018],[.088,.018],[.088,0]]);
    cap(iron,V(x,0,.013),Y,[[0,0],[0,.008],[.003,.011],[.018,.011],[.021,.008]],12);
    rod(silver,V(x,.011,-.026),V(x,.011,.051),.0038,8);
    for(const z of [-.026,.051])ball(brass,V(x,.011,z),.0065);
    cap(brass,V(x,.04,.013),Y,[[0,.006],[0,.012],[.028,.012],[.028,.007]],8);
  }
  // Mortised head and lower rail, and a sloping removable wooden feed table.
  box(oak,0,.503,0,.426,.06,.094,.006);
  for(const f of [-1,1]){
    box(veins,0,.502,.047*f,.37,.044,.002,.0009);
    box(pale,0,.502,.049*f,.353,.036,.004,.0018);
  }
  box(oak,0,.141,0,.421,.045,.118,.005);
  box(pale,0,.147,.121,.374,.022,.157,.005,.122);
  for(const s of [-1,1]){
    const x=.156*s;
    bend(green,[V(.2*s,.135,.042),V(x,.105,.08),V(x,.115,.18)],.009,8);
    for(const z of [.086,.181]){
      const y=.158-(z-.121)*.122;
      rod(brass,V(x,y-.005,z),V(x,y+.001,z),.005,8);
    }
  }
  // Natural rubber pressed onto steel mandrels. The two rolls meet at y=.29.
  for(const [i,y] of [.23,.35].entries()){
    cap(i?rubber:lower,V(0,y,0),X,[[-.182,.014],[-.182,.052],[-.181,.056],[-.178,.059],
      [-.17,.0598],[-.11,.06],[.11,.06],[.17,.0598],[.178,.059],[.181,.056],[.182,.052],[.182,.014]],36);
    rod(iron,V(-.26,y,0),V(.28,y,0),.015);
    for(const s of [-1,1]){
      const out=V(s,0,0);
      cap(seal,V(0,y,0),out,[[.165,.0596],[.166,.0602],[.17,.0602],[.171,.0596]],36);
      cap(copper,V(0,y,0),out,[[.182,.034],[.185,.032],[.186,.026],[.194,.026],[.197,.03]]);
      cap(iron,V(0,y,0),out,[[.236,.042],[.24,.041],[.245,.036],[.245,.026]]);
      cap(brass,V(0,y,0),out,[[.244,.028],[.249,.028],[.252,.024],[.252,.014]]);
    }
    cap(silver,V(0,y,0),V(-1,0,0),[[.251,.014],[.261,.014],[.264,.012],[.264,0]],6);
  }
  // Bowed leaf spring that couples the pressure screw to both bearing blocks.
  function spring(y,span){
    const p=[],idx=[];
    for(let j=0;j<=16;j++){
      const t=j/8-1,x=t*span,h=y-.030*(x/.207)**2;
      for(const [dh,z] of [[-.003,.019],[.003,.019],[.003,-.019],[-.003,-.019]])p.push(x,h+dh,z);
      for(let k=0;k<4&&j>0;k++){
        const a=(j-1)*4+k,b=(j-1)*4+(k+1)%4;
        idx.push(a,a+4,b,b,a+4,b+4);
      }
    }
    idx.push(0,1,2,0,2,3,64,66,65,64,67,66);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);
    const flat=g.toNonIndexed();flat.computeVertexNormals();add(flat,iron);
  }
  spring(.444,.209);spring(.451,.153);spring(.458,.101);
  screw(0,0,.46,.582,.012,12);
  box(green,0,.504,0,.067,.071,.106,.005);
  for(const f of [-1,1])fastener(V(0,.506,.053*f),V(0,0,f),.014);
  cap(brass,V(0,0,0),Y,[[.458,.032],[.465,.031],[.471,.019],[.471,.013]]);
  cap(brass,V(0,.539,0),Y,[[0,.026],[.006,.027],[.009,.022],[.016,.022],[.017,.012]],12);
  cap(green,V(0,.578,0),Y,[[0,.013],[.004,.017],[.022,.016],[.026,.012],[.026,0]]);
  for(const s of [-1,1]){
    bend(green,[V(0,.592,0),V(.024*s,.594,0),V(.049*s,.608,0),V(.066*s,.61,0)],.009,10);
    ball(brass,V(.067*s,.61,0),.012);
  }

  // Two equal-pitch open spur wheels. Their phase differs by half a tooth.
  function gear(y,phase){
    const outer=new THREE.Shape();
    for(let j=0;j<18;j++){
      for(const [u,r] of [[-.43,.055],[-.3,.056],[-.19,.064],[.19,.064],[.3,.056],[.43,.055]]){
        const t=TAU*(j+u+phase)/18;
        const a=Math.sin(t)*r,b=Math.cos(t)*r;
        if(j===0&&u<-.4)outer.moveTo(a,b);else outer.lineTo(a,b);
      }
    }
    outer.closePath();
    const cut=new THREE.Path();cut.absarc(0,0,.044,0,TAU,false);outer.holes.push(cut);
    const g=new THREE.ExtrudeGeometry(outer,{depth:.015,curveSegments:14,bevelThickness:.001,bevelSize:.001,bevelSegments:1});
    g.rotateY(-Math.PI/2);add(g,iron,V(.272,y,0));
    for(let j=0;j<6;j++){
      const t=TAU*j/6+phase*.3;
      box(silver,.2645,y+.031*Math.cos(t),.031*Math.sin(t),.012,.035,.009,.002,t);
    }
    cap(silver,V(0,y,0),X,[[.272,.051],[.2735,.05],[.2735,.0445],[.272,.044]],36);
    cap(brass,V(0,y,0),X,[[.253,.02],[.271,.02],[.275,.018],[.275,.012]]);
  }
  gear(.23,0);gear(.35,.5);
  cap(silver,V(0,.35,0),X,[[.274,.012],[.281,.012],[.283,.01],[.283,0]],6);

  // Forged offset crank and free-turning wooden handle.
  const crank=[V(.285,.23,0),V(.287,.208,-.026),V(.303,.189,-.051),
    V(.315,.162,-.102),V(.316,.132,-.168)];
  bend(green,crank,.0145,16,10);
  bend(raised,crank.map(p=>p.clone().add(V(.013,0,0))),.0038,14);
  cap(green,V(0,.23,0),X,[[.274,.022],[.302,.022],[.305,.018],[.305,0]]);
  fastener(V(.305,.23,0),X,.013);
  cap(green,V(0,.132,-.168),X,[[.298,0],[.298,.017],[.304,.021],[.33,.021],[.333,.014],[.333,0]]);
  cap(brass,V(0,.132,-.168),X,[[.332,.014],[.338,.016],[.343,.013],[.343,0]]);
  cap(walnut,V(0,.132,-.168),X,[[.342,.011],[.347,.018],[.352,.02],[.362,.019],
    [.375,.015],[.42,.018],[.439,.022],[.45,.02],[.457,.015],[.459,.009]]);
  cap(brass,V(0,.132,-.168),X,[[.458,.009],[.462,.011],[.467,.008],[.467,0]]);
  for(const [m,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;group.add(mesh);
  }
  return group;
}
