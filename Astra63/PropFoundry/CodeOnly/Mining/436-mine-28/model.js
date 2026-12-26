import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.375,.425,1];

// Open-wick mine lamp with a hat hook and chained filler lid. Dimensions in mm.
export function createProp(){
  const lamp=new THREE.Group();
  lamp.name='Copper miners oil-wick lamp';
  const V=THREE.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos,tau=pi*2;
  const parts=new Map();
  function add(m,g,p=new V()){
    g.translate(p.x,p.y,p.z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  const metal=(name,color,roughness=.37,metalness=.68,extra={})=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  // Copper oxidation built up at the rolled seams and around areas of old solder.
  const sheet=document.createElement('canvas');sheet.width=768;sheet.height=256;
  const ctx=sheet.getContext('2d');
  let seed=674685;
  const chance=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const sky=ctx.createLinearGradient(0,0,0,256);
  for(const [t,color] of [[0,'#68352b'],[.22,'#cf764a'],[.38,'#d18153'],[.54,'#bb6038'],
    [.72,'#cf7845'],[.83,'#c26b3a'],[1,'#794029']])sky.addColorStop(t,color);
  ctx.fillStyle=sky;ctx.fillRect(0,0,768,256);
  for(let i=0;i<2400;i++){
    const x=chance()*768,y=chance()*256,r=chance()**2*26+1;
    const cloud=ctx.createRadialGradient(x,y,0,x,y,r);
    let hue=i%3===0?'#52231330':'#ffcf9a39';
    if(i%5===0&&(y<68||y>197))hue='#245855be';
    cloud.addColorStop(0,hue);cloud.addColorStop(1,'#a6664200');
    ctx.fillStyle=cloud;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<1800;i++){
    const x=chance()*768,y=chance()*256;
    ctx.strokeStyle=i%3?'#5c392132':'#fff2b458';
    ctx.lineWidth=chance()*.8+.24;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+chance()**4*30+1,y+3*chance()-1.5);ctx.stroke();
  }
  const texture=new THREE.CanvasTexture(sheet);
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;
  texture.anisotropy=4;
  const copper=metal('Fire stained beaten copper',0xffffff,.45,.63,{map:texture,bumpMap:texture,bumpScale:.32});
  const warm=metal('Clean copper edges',0xe69463,.35,.68);
  const solder=metal('Blackened solder',0x48352d,.54,.48);
  const bronze=metal('Antique brass',0xbb7e3c,.42,.69);
  const brass=metal('Polished yellow brass',0xf3bf68,.29,.72);
  const verdigris=metal('Green japanned lid',0x286260,.32,.42);
  const iron=metal('Forged blue grey iron',0x495860,.43,.57);
  const steel=metal('Worn tinned rim',0x879493,.37,.71);
  const char=metal('Wick char',0x281f20,.91,0);
  const cotton=metal('Braided flax wick',0xb78354,.85,0);
  const ember=metal('Hot wick',0xc55327,.87,0,{emissive:0xff4504,emissiveIntensity:.58});
  const fire=metal('Light of oil flame',0xffd765,.93,0,{emissive:0xffbe3a,emissiveIntensity:1.83});
  const aura=metal('Translucent flame tip',0xff8c10,.89,0,{emissive:0xff5002,emissiveIntensity:1.05,transparent:true,opacity:.61,depthWrite:false});

  function turn(m,profile,n=48,center=new V(),angle=0){
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n);
    if(angle)g.rotateZ(angle);
    add(m,g,center);
  }
  function ring(m,r,w,y,n=48){
    add(m,new THREE.TorusGeometry(r,w,7,n).rotateX(pi/2),new V(0,y,0));
  }
  function box(m,x,y,z,w,h,d,r=1,a=0){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    add(m,g.rotateZ(a),new V(x,y,z));
  }
  function rivet(m,p,n,r,d){
    const g=new THREE.SphereGeometry(r,12,7).scale(1,1,d/r);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),n.clone().normalize()));
    add(m,g,p);
  }
  function pipe(m,points,w,n=14,s=7){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    add(m,new THREE.TubeGeometry(curve,n,w,s));
  }
  // Folded foot, tapered reservoir and rolled shoulder.
  turn(iron,[[0,2],[37,2],[39,0],[46.5,0],[49.5,1.3],[50,4],[49,6],[46,7],[0,7]]);
  turn(bronze,[[0,.8],[16,.8],[18,1.5],[18,3],[0,3]],24);
  ring(steel,49,1,3.1);
  turn(copper,[[0,6],[45,5],[47,7],[47,11],[46,15],[44.4,31],
    [42.2,49],[40.7,61],[39.7,66],[37,68],[0,68]],64);
  ring(solder,46.78,.77,11.7);ring(warm,46.5,.64,13);
  ring(warm,40.6,.95,61);
  turn(solder,[[39,65],[41.6,65.6],[41.7,68.4],[38,69],[0,69]]);
  turn(bronze,[[0,67],[41,67],[42,68.2],[42,70],[40.6,71],[36,72],[0,72]]);
  ring(brass,41.25,.68,70.1);
  for(const a of [-.95,pi-.95]){
    const s=sin(a),c=cos(a);
    pipe(warm,[[46.6*s,12,46.6*c],[44.6*s,30,44.6*c],[42.2*s,49,42.2*c],[40.1*s,65,40.1*c]],.68,10,5);
    for(const h of [18,39,58]){
      const rr=48.25-.12*h;
      rivet(bronze,new V(rr*sin(a+.065),h,rr*cos(a+.065)),new V(s,.12,c),1.83,1.06);
    }
  }
  // Removable cap and folding brass pull.
  turn(verdigris,[[0,71],[38,71],[39,72.5],[39,75],[37.5,76.5],
    [33,77],[30,80.5],[25,82],[13,83],[0,83]]);
  ring(brass,38.2,.92,75.1);
  ring(iron,26.6,.85,81.5);
  turn(bronze,[[0,82],[10,82],[10,84],[8,85],[0,85]],24);
  pipe(brass,[[-9,83,0],[-9,90,0],[-6,94,0],[6,94,0],[9,90,0],[9,83,0]],1.85,20,8);
  box(verdigris,-.4,77,33,17,4,14,1.7);
  rivet(brass,new V(0,79,33),new V(0,1,0),2.6,1.2);
  // Hook strap, two riveted ferrules and a tapered hand-forged spike.
  box(iron,-44.3,38,0,5.4,55,24,2.2,-.114);
  for(const [x,y] of [[-46.7,19],[-42.7,56]]){
    box(bronze,x-2,y,0,10,10,29,2.1,-.105);
    for(const side of [-1,1])rivet(brass,new V(x-2,y,side*14.25),new V(0,0,side),3.35,1.64);
  }
  const spine=new THREE.CatmullRomCurve3([
    [-51,15],[-49,36],[-46,61],[-45,84],[-47,111],[-54,130],
    [-69,141],[-84,140],[-94,128],[-96,111],[-94,95],[-97,81]
  ].map(([x,y])=>new V(x,y,0)));
  function hook(){
    const pos=[],uv=[],idx=[],n=52,sides=12;
    for(let i=0;i<=n;i++){
      const t=i/n,p=spine.getPointAt(t),v=spine.getTangentAt(t);
      const w=(1-.2*t)*Math.max(.026,1-Math.max(0,t-.71)**1.4/.29**1.4);
      for(let j=0;j<=sides;j++){
        const a=j*tau/sides;
        const b=4.1*w*cos(a),z=4.65*w*sin(a);
        pos.push(p.x-v.y*b,p.y+v.x*b,z);uv.push(j/sides,t);
        if(j<sides&&i<n){
          const q=i*(sides+1)+j,l=q+sides+1;
          idx.push(q,q+1,l,q+1,l+1,l);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(iron,g);
  }
  hook();
  rivet(iron,new V(-51,15,0),new V(0,0,1),4.1,4.6);
  // Eyes and fine alternating links keep the filler cap with the lamp.
  const first=new V(0,76.5,41),last=new V(-42,56,15.7);
  add(brass,new THREE.TorusGeometry(3.25,1.05,6,16).rotateY(pi/2),first);
  add(brass,new THREE.TorusGeometry(3.35,1.08,6,16),last);
  const chain=new THREE.CatmullRomCurve3([new V(0,74,43),new V(.5,54,46),new V(-8,38,47),
    new V(-20,34,43),new V(-34,40,35),new V(-42,51,26),new V(-43,55,18)]);
  const count=Math.round(chain.getLength()/6.7)+1;
  for(let j=0;j<count;j++){
    const t=j/(count-1),p=chain.getPointAt(t),dir=chain.getTangentAt(t);
    const g=new THREE.TorusGeometry(2.67,.85,6,14).scale(1,1.79,1);
    g.rotateY((j%2)*pi/2+.29);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir));
    add(j%2?brass:bronze,g,p);
  }

  // Drawn conical oil spout enters the tank below the oil line.
  const origin=new V(30,24,0),angle=-.815;
  function nozzle(m,profile){turn(m,profile,32,origin,angle)}
  nozzle(copper,[[0,1],[22,1],[23,10],[22.4,23],[19.5,34],[16.8,46],
    [13,63],[11,72],[10.5,81],[10,84],[0,84]]);
  nozzle(solder,[[21.8,20],[23.8,22],[23,24],[21,25]]);
  nozzle(bronze,[[22.5,23.5],[23.3,24.5],[20.8,32],[19,33]]);
  nozzle(bronze,[[19.55,32],[20.4,32.5],[20,36],[18.5,37]]);
  nozzle(warm,[[15.6,49],[16.6,50],[16.5,51.5],[15.3,52]]);
  nozzle(iron,[[11.3,69],[12.2,70],[12.2,77],[11.4,80],[11.4,85],[9,86]]);
  nozzle(brass,[[11,76],[12.5,77],[12.5,78.8],[11,79.5]]);
  nozzle(bronze,[[11,82],[13.3,83],[13.3,86],[12.1,87],[8,87],[7.5,85]]);
  nozzle(char,[[0,83.5],[8.4,84],[8,86.9],[0,86.9]]);
  const mouth=origin.clone().add(new V(-sin(angle),cos(angle),0).multiplyScalar(86));
  const x=mouth.x,y=mouth.y;
  pipe(cotton,[[x-3,y-3,0],[x+3,y+4,0],[x+5.6,y+8.5,0],[x+6,y+10,0]],6.12,12,16);
  for(let j=0;j<7;j++){
    const points=[];
    for(let k=0;k<=10;k++){
      const t=k/10,a=j*tau/7+4*t;
      points.push([x+.5+5.8*t+5.18*cos(a),y-.1+t*9-3.4*cos(a),6.05*sin(a)]);
    }
    pipe(j%2?cotton:solder,points,.65,10,5);
  }
  rivet(char,new V(x+6,y+10.8,0),new V(0,1,0),6.72,5.5);
  rivet(ember,new V(x+6,y+15,0),new V(0,1,0),5.7,2.4);
  function flame(m,profile){
    const path=new THREE.SplineCurve(profile.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.LatheGeometry(path.getPoints(22),24);
    const v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const t=v.getY(i)/46;
      v.setX(i,v.getX(i)-14*t*t+3*sin(t*6));
      v.setZ(i,v.getZ(i)*.85+2*sin(t*pi));
    }
    g.computeVertexNormals();
    add(m,g,new V(x+6,y+14,0));
  }
  flame(fire,[[0,0],[4,1],[7.2,7],[6.9,13],[3.4,23],[0,31]]);
  flame(aura,[[0,-1],[6,1],[10,7],[11,15],[8,24],[4,32],[1.5,40],[0,46]]);
  for(const [m,pieces] of parts){
    const bits=pieces.map(g=>g.index?g.toNonIndexed():g);
    lamp.add(new THREE.Mesh(mergeGeometries(bits),m));
  }
  const box3=new THREE.Box3().setFromObject(lamp,true),ctr=box3.getCenter(new V());
  for(const piece of lamp.children)piece.geometry.translate(-ctr.x,-box3.min.y,-ctr.z);
  lamp.scale.setScalar(.001);
  return lamp;
}
