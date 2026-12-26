import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 x 4 m loading bay. The toe at Z=+2 meets street grade Y=0.
// The back lip at Z=-2 mates flush with the warehouse deck at Y=1.2 m.
export const view=[1.09,.68,1];

function surfaces(){
  if(typeof document==='undefined')return [null,null];
  let seed=158347;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const p=c.getContext('2d');
  function finish(){
    const copy=document.createElement('canvas');
    copy.width=1024;copy.height=512;
    copy.getContext('2d').drawImage(c,0,0);
    const map=new THREE.CanvasTexture(copy);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  p.fillStyle='#fcfaf7';p.fillRect(0,0,1024,512);
  for(let i=0;i<9500;i++){
    p.fillStyle='rgba(45,31,16,.105)';
    p.fillRect(rand()*1024,rand()*512,1+rand()*6,1+rand()**5*25);
    if(i%3===0){
      p.fillStyle='rgba(82,51,25,.4)';
      p.fillRect(rand()*1024,rand()*512,rand()*4,1.4);
    }
  }
  const scale=finish();
  p.fillStyle='#fefaf5';p.fillRect(0,0,1024,512);
  for(let i=0;i<4600;i++){
    const x=rand()*1040-80,y=rand()*512,w=rand()**3*260+17;
    p.strokeStyle=i%5?'rgba(80,42,10,.116)':'rgba(255,255,242,.27)';
    p.lineWidth=.5+rand()**4*4;
    p.beginPath();p.moveTo(x,y);
    p.bezierCurveTo(x+w*.4,y+rand()*5-2,x+w*.8,y+rand()*6-3,x+w,y+rand()*3-1);
    p.stroke();
  }
  for(let i=0;i<32;i++){
    const x=rand()*920+48,y=rand()*490+11,s=.45+rand()*.6;
    for(let j=1;j<6;j++){
      p.beginPath();p.ellipse(x+j,y,s*(j*j*1.4+3),s*(1.1*j+1),0,0,Math.PI*2);
      p.strokeStyle='rgba(81,35,12,.34)';p.lineWidth=1.2;p.stroke();
      if(j===1){p.fillStyle='rgba(78,40,6,.55)';p.fill()}
    }
  }
  return [finish(),scale];
}

export function createProp(){
  const root=new THREE.Group(),bins=new Map(),[grain,scale]=surfaces();
  root.name='Warehouse cart ramp';
  const material=(name,color,metalness=.44,roughness=.5,map=scale)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  const oak=material('Seasoned dock oak',0xb77e4d,.04,.73,grain);
  const batten=material('Polished oak cleats',0xdfa365,.04,.63,grain);
  const timber=material('Tarred trestle timber',0x9b623d,.05,.73,grain);
  const teal=material('Warehouse green enamel',0x255052,.34);
  const rail=material('Rubbed green handrails',0x397374,.4);
  const iron=material('Graphite cast iron',0x40515e);
  const oxide=material('Oxide red bracket plates',0xb35034,.36);
  const track=material('Cold rolled wheel strips',0x72818a,.58,.4);
  const gleam=material('Scuffed iron bolt heads',0xc3bba5,.62,.35);
  const gold=material('Brass stanchion rings',0xd39a52,.63,.35);
  const pi=Math.PI,theta=Math.atan(.3),cs=Math.cos(theta),sn=Math.sin(theta);
  const deck=z=>.6-.3*z;
  let order=0;
  function put(geom,m,x,y,z,rx=0,ry=0,rz=0,tone=1){
    if(geom.index)geom=geom.toNonIndexed();
    const {position:p,normal:n,uv}=geom.attributes,colors=[];
    const timberFace=m===oak||m===batten||m===timber;
    const offset=(order++*.1831)%1;
    for(let i=0;i<p.count;i+=3){
      const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));
      const edge=X+Y+Z>1.23;
      for(let j=i;j<i+3;j++){
        const u=X>.72?p.getZ(j):p.getX(j),v=Y>.72?p.getZ(j):p.getY(j);
        uv.setXY(j,u*(timberFace?.29:.61)+offset,v*(timberFace?.58:1.22)+offset);
        const tint=tone*(edge?1.19:1)*(timberFace&&X>.9?.74:1);
        colors.push(tint,tint,tint);
      }
    }
    geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geom.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(geom);
  }
  function box(m,x,y,z,w,h,d,b=.008,rx=0,ry=0,rz=0,tone=1){
    put(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z,rx,ry,rz,tone);
  }
  function slat(m,x,z,lift,w,h,d,b=.006,tone=1){
    box(m,x,deck(z)+cs*lift,z+sn*lift,w,h,d/cs,b,theta,0,0,tone);
  }
  function cheek(m,x,width,points,b=.004){
    const shape=new THREE.Shape(points.map(([z,y])=>new THREE.Vector2(-z,y)));
    const geom=new THREE.ExtrudeGeometry(shape,{depth:width-b*2,bevelSize:b,
      bevelThickness:b,bevelSegments:1,bevelEnabled:b>0}).translate(0,0,b-width/2);
    put(geom,m,x,0,0,0,pi/2);
  }
  function lathe(m,x,y,z,profile,rx=0,rz=0,N=12){
    put(new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),N),m,x,y,z,rx,0,rz);
  }
  function nail(x,z,h){
    lathe(gleam,x,deck(z)+h*cs,z+h*sn,[[.019,-.001],[.018,.004],[0,.006]],theta,0,8);
  }
  function stud(x,y,z,s){
    lathe(gleam,x,y,z,[[.027,-.002],[.026,.008],[.017,.016],[0,.018]],0,-s*pi/2,9);
  }
  // Eighteen individually sawn transverse boards with two polished cart tracks.
  for(let j=0;j<18;j++){
    const z=1.6-j*.2;
    slat(oak,0,z,-.039,4,.078,.198,.007,[.94,1.12,.86,1,.9,1.08,.98][j%7]);
    for(const s of [-1,1])nail(s*1.678,z,.0001);
    if(j%2===0){
      slat(batten,0,z,.013,1.20,.027,.066,.007);
      for(const s of [-1,1]){
        slat(batten,s*1.309,z,.013,.602,.027,.066,.007);
        nail(s*.512,z,.026);
        nail(s*1.309,z,.026);
      }
    }
  }
  for(const s of [-1,1]){
    slat(iron,s*.806,-.10,.006,.263,.014,3.6,.003);
    slat(track,s*.806,-.10,.017,.224,.012,3.59,.003);
    for(let i=0;i<10;i++)for(const d of [-1,1]){
      nail(s*.806+.084*d,-1.8+i*.377,.023);
    }
  }
  // The toe tapers to street grade. The docking edge finishes in an iron nosing.
  cheek(iron,0,4,[[1.673,0],[1.7,.09],[2,0]],0);
  cheek(track,0,4,[[-2,1.2],[-1.9,1.17],[-1.923,1.077],[-1.995,1.077],[-2,1.082]],0);
  for(let i=-5;i<=5;i++){
    nail(.366*i,1.791,-.001);
    nail(.366*i,-1.952,-.001);
  }
  // The freestanding trestle underneath bears on longitudinal timber sleepers.
  for(const x of [-1.837,-.806,.806,1.837]){
    cheek(teal,x,.202,[[-1.984,1.107],[1.67,.011],[1.667,.005],[.822,.005],[-1.984,.846]]);
    box(timber,x,.073,-.666,2.624,.146,.222,.012,0,pi/2);
    for(const z of [-1.786,-.579]){
      const y1=deck(z)-.333;
      box(timber,x,(y1+.138)/2,z,y1-.138,.187,.205,.009,0,0,pi/2);
    }
    const strut=(z1,y1,z2,y2)=>{
      const dz=z2-z1,dy=y2-y1;
      box(timber,x,(y1+y2)/2,(z1+z2)/2,Math.hypot(dy,dz),.137,.164,.009,
        0,-Math.atan2(dz,dy),pi/2);
    };
    strut(-1.687,.185,-.662,.471);
    strut(-.484,.169,.292,.196);
  }
  for(const y of [.098,.92])box(timber,0,y,-1.861,3.686,.17,.157,.009);
  for(const s of [-1,1]){
    box(timber,1.313*s,.49,-1.858,1.087,.134,.151,.008,0,0,s*.64);
    for(const x of [.806,1.837]){
      box(iron,x*s,.906,-1.955,.208,.259,.041,.009);
      for(const y of [.832,.98])lathe(gleam,x*s,y,-1.975,[[.028,0],[.026,.011],[0,.023]],-pi/2);
    }
    for(const z of [-1.786,-.579,.49]){
      const end=deck(z)-.169;
      box(oxide,s*1.955,.13,z,.035,.21,.253);
      for(const v of [-.076,.076])stud(s*1.972,.129,z+v,s);
      if(z<0){
        cheek(oxide,s*1.954,.032,[[z-.155,end+.06],[z+.155,end-.033],[z+.105,end-.234],[z-.097,end-.234]]);
        for(const v of [-.083,.083])stud(s*1.97,end-.03-v*.3,z+v,s);
        stud(s*1.97,end-.17,z,s);
      }
    }
    // Raised wheel stops and vertical handrail sockets.
    const x=s*1.851;
    slat(teal,x,-.071,.064,.216,.134,3.492,.012);
    slat(rail,x,-.071,.134,.224,.018,3.50,.005);
    const z0=-1.736,z1=1.596;
    for(let i=0;i<4;i++){
      const z=z0+(z1-z0)*i/3,y=deck(z);
      lathe(iron,x,y,z,[[.102,.11],[.102,.191],[.087,.209],[.072,.214],[.069,.268],[.063,.278],[0,.278]]);
      lathe(gold,x,y,z,[[.073,.247],[.073,.27],[.067,.276],[0,.276]]);
      const h=i===0||i===3?.893:1.036;
      lathe(rail,x,y,z,[[.049,.266],[.049,h],[0,h]]);
      for(const t of [.555,...(i===1||i===2?[1.035]:[])]){
        lathe(teal,x,y+t,z,[[.048,-.075],[.062,-.064],[.062,.044],[.052,.056],[.034,.066],[0,.066]],0,0,14);
        stud(x+.060*s,y+t,z,s);
      }
      lathe(gold,x,y,z,[[.054,.802],[.054,.827],[.048,.833]]);
    }
    const pipe=(za,zb,h,r,m)=>{
      put(new THREE.CylinderGeometry(r,r,(zb-za)/cs,14),m,x,deck((za+zb)/2)+h,(za+zb)/2,pi/2+theta);
    };
    pipe(z0,z1,.555,.032,teal);
    // Rolled end bends allow a clean return, without exposed pipe cuts.
    const curve=new THREE.CurvePath(),R=.145,h=1.042;
    const v=(z,lift)=>new THREE.Vector3(x,deck(z)+lift,z);
    const p0=v(z0,.886),p1=v(z0+R,h),p2=v(z1-R,h),p3=v(z1,.886);
    curve.add(new THREE.QuadraticBezierCurve3(p0,v(z0,h),p1));
    curve.add(new THREE.LineCurve3(p1,p2));
    curve.add(new THREE.QuadraticBezierCurve3(p2,v(z1,h),p3));
    put(new THREE.TubeGeometry(curve,72,.049,12,false),rail,0,0,0);
  }
  for(const [surface,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts),surface);
    mesh.name=surface.name;root.add(mesh);
  }
  return root;
}
