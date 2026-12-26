import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.31,.29,1];

// Double-gauze, bonneted mine lamp. The turned profiles are in millimetres.
export function createProp(){
  const lamp = new THREE.Group(), V = THREE.Vector3, tau = 2*Math.PI;
  lamp.name='Bonneted flame safety lamp';
  lamp.scale.setScalar(.001);
  const batches = new Map();
  function part(g,m,x=0,y=0,z=0,spin=0){
    if(spin)g.rotateY(spin);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function mat(name,color,metalness,roughness,extra={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  }
  function paint(w,h,painter){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    painter(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
    return t;
  }
  let seed=5749;
  function roll(){seed=seed*16807%2147483647;return seed/2147483647}
  const wear=paint(512,256,(c,w,h)=>{
    c.fillStyle='#faf8f3';c.fillRect(0,0,w,h);
    for(let i=0;i<750;i++){
      const x=roll()*w,y=roll()*h,r=3+roll()*19;
      const f=c.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,i%3?'#7439120d':'#10455515');f.addColorStop(1,'#61431900');
      c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<1000;i++){
      c.fillStyle=i%3?'#4a241018':'#ffffff72';
      c.fillRect(roll()*w,roll()*h,roll()**5*15+1,roll()+.25);
    }
  });
  const net=paint(128,128,(c,w,h)=>{
    c.fillStyle='#201f21';c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){
      c.fillStyle='#8c7252';c.fillRect(i*8,0,2,h);
      c.fillStyle='#6a6357';c.fillRect(0,i*8,w,2);
    }
  });
  net.repeat.set(14,4);
  const gild=mat('Hand polished brass lips',0xf6c576,.78,.26);
  const brass=mat('Aged spun brass',0xd4974a,.74,.37,{map:wear});
  const old=mat('Oxidised brass recesses',0x875533,.7,.44);
  const green=mat('Petrol enamel bonnet',0x276263,.42,.31,{map:wear});
  const red=mat('Oxblood lacquer oil reservoir',0xa9412a,.44,.33,{map:wear});
  const black=mat('Blued iron collars',0x30393a,.59,.39);
  const iron=mat('Worn forged hook steel',0x697675,.7,.33,{map:wear});
  const gauze=mat('Woven copper flame arrestor',0xffffff,.37,.63,{map:net});
  const coal=mat('Charred wick',0x241e1a,0,.96);
  const reflector=mat('Amber burner reflector',0xd67925,.65,.32,{emissive:0xa43b07,emissiveIntensity:.36});
  const glassMap=paint(512,128,(c,w,h)=>{
    const f=c.createLinearGradient(0,0,0,h);
    for(const [a,v] of [[0,'#93512bad'],[.12,'#ffa73949'],[.48,'#ffeb9820'],[.78,'#ffb23437'],[1,'#ffa414a2']])f.addColorStop(a,v);
    c.fillStyle=f;c.fillRect(0,0,w,h);
    for(const [x,b,y,l] of [[94,5,10,93],[103,2,9,70],[226,13,22,69],[332,6,13,64],[460,10,17,78],[475,2,25,39]]){
      c.fillStyle='#fffef4bc';c.beginPath();c.roundRect(x,y,b,l,b/2);c.fill();
    }
  });
  const glass=mat('Heavy amber crown glass',0xfff5da,.09,.13,{map:glassMap,transparent:true,depthWrite:false,side:THREE.DoubleSide,emissiveMap:glassMap,emissive:0xffdfa5,emissiveIntensity:.18});
  const fire=mat('Luminous oil vapour',0xffd15d,0,.96,{emissive:0xffad22,emissiveIntensity:1.55});
  const halo=mat('Sodium orange flame mantle',0xff8612,0,1,{emissive:0xff5100,emissiveIntensity:1.1,transparent:true,opacity:.52,depthWrite:false});

  const sin=Math.sin,cos=Math.cos;
  function turn(m,p,n=48,x=0,z=0){
    part(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n),m,x,0,z);
  }
  function bead(m,r,t,y,steps=48){
    part(new THREE.TorusGeometry(r,t,6,steps).rotateX(Math.PI/2),m,0,y);
  }
  function pipe(m,points,r,steps=16,sides=8){
    part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new V(...p))),steps,r,sides),m);
  }
  function button(m,x,y,z,r,depth,rot=0){
    part(new THREE.SphereGeometry(r,10,6).scale(1,1,depth/r),m,x,y,z,rot);
  }

  // Tank, rolled brass foot, flush service plug and lock.
  turn(brass,[[0,2],[35,2],[37,0],[45,0],[48,1.4],[49,3.4],[49,6],[48,7.4],[45,8],[45,33],[49,35],[49,40],[47,42],[0,42]]);
  turn(old,[[0,1],[17,1],[18,2.1],[18,3],[0,3]],32);
  turn(red,[[45,7],[46.5,9],[47,13],[47,29],[46,34],[44,35]]);
  bead(gild,48.35,.88,6.5);bead(old,46.3,.95,9);
  bead(brass,47,.65,12);bead(brass,47,.65,30);
  bead(gild,48.8,.95,35.8);bead(black,48.5,1,39);
  const lockA=1.04;
  function onLock(g,m,h,s){part(g,m,s*sin(lockA),h,s*cos(lockA),lockA)}
  onLock(new THREE.CylinderGeometry(8,8,6,20).rotateX(Math.PI/2),old,22,48);
  onLock(new THREE.CylinderGeometry(7,8,2,20).rotateX(Math.PI/2),gild,22,51);
  onLock(new THREE.CylinderGeometry(5.5,5.5,2,6).rotateX(Math.PI/2),brass,22,53);
  onLock(new THREE.BoxGeometry(7,1.3,.7).rotateZ(-.41),black,22,53.9);
  for(const angle of [-.56,2.6,4.1]){
    button(gild,47*sin(angle),21,47*cos(angle),1.9,1.3,angle);
  }

  // Six stand-off rods leave an unobstructed sight line to the wick.
  turn(brass,[[0,41],[48,41],[48.8,42],[48.8,46],[47.5,48],[0,48]]);
  turn(gild,[[48.5,42.5],[49.3,43],[49.3,45.2],[48.5,45.8]]);
  turn(brass,[[0,115],[46,115],[48.7,117],[49,122.5],[47,125],[0,125]]);
  bead(gild,48.5,1,117.5);
  for(let i=0;i<6;i++){
    const a=.26+(i+.5)*tau/6,x=43*sin(a),z=43*cos(a);
    turn(gild,[[2.15,48],[2.15,115]],12,x,z);
    for(const [h,s] of [[48,1],[115,-1]]){
      const p=[[4.2,0],[4.2,2],[3.2,2.8],[3.2,5],[2.4,6],[2,6]].map(([r,y])=>[r,h+y*s]);
      turn(brass,s===1?p:p.reverse(),12,x,z);
    }
    turn(old,[[4,124],[4,126],[3.4,126.8],[0,126.8]],6,x,z);
  }
  for(const [h,s] of [[48,1],[115,-1]]){
    const p=[[37,0],[37,2],[35.5,4],[32,4],[31,1],[0,1]].map(([r,y])=>[r,h+s*y]);
    turn(black,s===1?p:p.reverse());
    bead(gild,36.3,.85,h+s*2.5);
  }
  turn(glass,[[32.5,51],[33.8,53],[34.2,58],[34.2,110],[33.5,113],[31,114]],64);
  turn(reflector,[[0,49],[32,49],[31,52],[28,51],[17,52],[15,55],[14,57],[0,57]]);
  turn(brass,[[0,53],[12,53],[12,58],[10,59],[8,60],[8,65],[6.8,66],[0,66]],24);
  bead(gild,8,1,63.8,24);
  turn(coal,[[4.5,65],[4.1,70],[0,70]],12);
  turn(old,[[0,109],[12,109],[29,111],[32,110],[32,114],[0,114]],36);
  turn(gauze,[[0,108.8],[12,108.8],[13,110]],24);
  // Bent teardrop, with a transparent outer mantle.
  function flame(m,p){
    const curve=new THREE.SplineCurve(p.map(q=>new THREE.Vector2(...q)));
    const g=new THREE.LatheGeometry(curve.getPoints(22),20);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const t=(pos.getY(i)-69)/35;
      pos.setX(i,pos.getX(i)+t*t*6-2*Math.sin(t*5));
    }
    g.computeVertexNormals();part(g,m);
  }
  flame(fire,[[0,68],[4,69],[6.1,74],[5.4,79],[3.2,84],[1.3,89],[0,93]]);
  flame(halo,[[0,67],[5,68],[9,73],[9.5,79],[7,85],[3,93],[0,101]]);

  // The vent slots go through a rolled double-wall steel shroud.
  turn(gauze,[[39,123],[39,178]]);
  function piercing(height,mid,r,count,shift){
    const radius=43,b=radius*tau/count/2,top=height/2;
    const shape=new THREE.Shape();
    shape.moveTo(-b,-top);shape.lineTo(b,-top);shape.lineTo(b,top);shape.lineTo(-b,top);shape.closePath();
    const h=new THREE.Path();
    h.absarc(0,mid,r,0,Math.PI,false);
    h.lineTo(-r,-mid);h.absarc(0,-mid,r,Math.PI,tau,false);h.lineTo(r,mid);
    shape.holes.push(h);
    const g=new THREE.ExtrudeGeometry(shape,{depth:1.5,bevelEnabled:false,curveSegments:3});
    const v=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<v.count;i++){
      const a=v.getX(i)/radius,rad=radius-1.5+v.getZ(i),y=v.getY(i);
      v.setXYZ(i,rad*sin(a),y,rad*cos(a));uv.setXY(i,a,y/64);
    }
    g.computeVertexNormals();
    for(let j=0;j<count;j++){
      const piece=g.clone(),map=piece.attributes.uv;
      for(let i=0;i<map.count;i++)map.setX(i,map.getX(i)+j/count);
      part(piece,green,0,shift,0,tau*j/count);
    }
  }
  piercing(20,4,3.5,20,135);
  piercing(13,.7,3,20,168.5);
  turn(green,[[42.7,144.9],[43.5,146],[43.5,161],[42.7,162.1]],60);
  bead(old,43,.75,125);bead(brass,43,.85,145);bead(gild,43.2,.62,161.7);
  for(let j=0;j<10;j++){
    const a=(j+.5)*tau/10;
    button(brass,43.3*sin(a),153.5,43.3*cos(a),1.65,1.15,a);
  }
  turn(brass,[[0,175],[45,174.5],[47,176],[47,178],[45.5,179.5],[0,179.5]]);
  turn(green,[[44,179],[43,181.5],[35,185],[24,188],[11,189],[0,189]]);
  bead(gild,45.8,1,178.7);
  turn(brass,[[12,188],[12,190],[10,192],[8,193],[0,193]],24);
  // Eye lies across the plane of the hook, allowing it to swivel.
  part(new THREE.TorusGeometry(7,2.6,9,24).rotateY(Math.PI/2),brass,0,198);
  const path=[[7,208],[9,202],[5,197],[-2,197],[-8,202],[-6,209],[1,215],[13,221],[17,232],[13,242],[2,247],[-10,244],[-17,235],[-20,226],[-24,223]];
  pipe(iron,path.map(([x,y])=>[x,y,-x*.23]),2.7,54,10);
  for(const [x,y] of [path[0],path.at(-1)])button(iron,x,y,-x*.23,2.75,2.75);
  for(const [m,geos] of batches){
    const all=geos.map(g=>g.index?g.toNonIndexed():g);
    const piece=new THREE.Mesh(all.length===1?all[0]:mergeGeometries(all),m);
    if(m===glass)piece.renderOrder=2;
    if(m===halo)piece.renderOrder=1;
    lamp.add(piece);
  }
  return lamp;
}
