import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.82,.34,1];

// Folding roll-film camera, shown with bed deployed and waist-level finder open.
// Drawn in millimetres with the hinge on the lower film spool.
export function createProp(){
  const model=new THREE.Group(), parts=new Map(), pi=Math.PI;
  function finish(name,color,roughness=.42,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const hide=finish('Pebble grained Morocco leather',0x273738,.64),
    frame=finish('Japanned steel',0x20292d,.34,.5),
    bezel=finish('Polished black lacquer',0x101a20,.24,.47),
    silver=finish('Satin nickel',0xbabeb5,.31,.76),
    bright=finish('Polished nickel edges',0xe4e0c9,.24,.74),
    brass=finish('Warm yellow brass',0xe1ad53,.28,.74),
    old=finish('Dark oxidised brass',0x976633,.41,.67),
    russet=finish('Oxblood leather bellows',0xb4462e,.52),
    russetEdge=finish('Leather fold edge',0xd16a42,.5),
    strap=finish('Waxed saddle leather',0x80412a,.55),
    edge=finish('Burnished leather edging',0xb86c3e,.5),
    ruby=finish('Ruby red frame counter glass',0xb71d27,.17,.4),
    blue=finish('Blue green optical glass',0x175366,.115,.64),
    teal=finish('Bevel of optical glass',0x358486,.16,.45),
    pupil=finish('Aperture shadows',0x081219,.55,.16),
    glint=finish('Crown glass highlight',0xa8d9d8,.15,.37),
    cream=finish('Ivory enamel inlay',0xf0dbab,.41);
  const c=document.createElement('canvas');c.width=c.height=192;
  const pen=c.getContext('2d'), pixels=pen.createImageData(192,192);
  let seed=244;
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let i=0;i<pixels.data.length;i+=4){
    const v=157+Math.floor(97*random());pixels.data.set([v,v,v,255],i);
  }
  pen.putImageData(pixels,0,0);
  const grain=new THREE.CanvasTexture(c);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  hide.map=grain;hide.bumpMap=grain;hide.bumpScale=.16;
  function part(g,m,x=0,y=0,z=0,a=0,b=0,d=0){
    if(a)g.rotateX(a);if(b)g.rotateY(b);if(d)g.rotateZ(d);
    g.translate(x,y,z);
    if(m===hide){
      const {position:p,normal:n,uv}=g.attributes;
      for(let k=0;k<p.count;k++){
        uv.setXY(k,(Math.abs(n.getX(k))>.72?p.getZ(k):p.getX(k))/65,
          (Math.abs(n.getY(k))>.72?p.getZ(k):p.getY(k))/65);
      }
    }
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,l,r=.5,a=0,b=0,d=0){
    part(r?new RoundedBoxGeometry(w,h,l,1,r):new THREE.BoxGeometry(w,h,l),m,x,y,z,a,b,d);
  }
  function pin(m,x,y,z,r,length,axis='z',n=20){
    part(new THREE.CylinderGeometry(r,r,length,n),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function die(m,x,y,z,profile,n=40,start=0,arc=2*pi){
    part(new THREE.LatheGeometry(profile.map(([r,d])=>new THREE.Vector2(r,d)),n,start,arc),m,x,y,z,pi/2);
  }
  function slot(x,y,z,r,side=0){
    if(side){
      pin(brass,x,y,z,r,1.65,'x',12);
      box(frame,x+side*.88,y,z,.19,r*1.52,.42,0,.6);
    }else{
      pin(brass,x,y,z,r,1.25,'z',12);
      box(frame,x,y,z+.68,r*1.55,.42,.2,0,0,0,random()*pi);
    }
  }
  function extrude(m,shape,x,y,z,w,b=.5,ry=0){
    const g=new THREE.ExtrudeGeometry(shape,{depth:w-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:9});
    g.translate(0,0,-w/2+b);
    part(g,m,x,y,z,0,ry);
  }
  // The swept ends follow each spool, with narrow bound seams on the case.
  function shell(m,x,r,w){
    const p=new THREE.Shape();
    p.moveTo(-r,26);p.lineTo(-r,176);
    p.absarc(0,176,r,pi,0,true);p.lineTo(r,26);
    p.absarc(0,26,r,0,-pi,true);p.closePath();
    extrude(m,p,x,0,-77,w,.65,pi/2);
  }
  shell(hide,0,25.35,112);
  for(const s of [-1,1]){
    shell(old,s*56,25,2.6);
    shell(frame,s*58,24.3,3.5);
    shell(hide,s*59.8,21,1.9);
    for(const y of [26,176]){
      pin(frame,s*61,y,-77,12,2,'x');
      pin(silver,s*62.6,y,-77,8.6,1.8,'x');
      pin(old,s*63.8,y,-77,5.9,1.4,'x');
      slot(s*65,y,-77,3.7,s);
    }
    for(const y of [48,154])slot(s*61,y,-87,1.5,s);
  }
  // T-shaped film winding key and spool lock.
  pin(brass,67,176,-77,7.7,5,'x');
  box(silver,70,176,-77,3,8,22,1.4);
  for(const k of [-1,1])pin(bright,70,176,-77+11*k,4,3,'x',14);
  slot(71.7,176,-77,2,1);
  box(frame,0,101,-103,106,144,3,1.4);
  box(hide,0,101,-104.5,99,137,2,1);
  for(const x of [-49,49])box(old,x,101,-105.4,1.3,134,1,.4);
  for(const h of [35,167])box(old,0,h,-105.4,99,1.3,1,.4);
  pin(old,0,125,-106,12,2.5);
  pin(brass,0,125,-107.4,10.4,1.5);
  pin(bezel,0,125,-108.2,8.6,1.7);
  pin(ruby,0,125,-109.2,6.8,1.3);
  box(silver,0,41,-106,31,8,4,1.1);
  box(frame,0,40,-109,21,4,2,.75);
  // Raised hide grip secured under riveted nickel cuffs.
  const grip=new THREE.Shape();
  grip.moveTo(-51,200);grip.lineTo(-34,203);
  grip.bezierCurveTo(-25,208,-30,218,-15,219);
  grip.quadraticCurveTo(0,220,15,219);grip.bezierCurveTo(30,218,25,208,34,203);
  grip.lineTo(51,200);grip.lineTo(51,203);grip.lineTo(36,206);
  grip.bezierCurveTo(29,211,33,222,15,223);
  grip.quadraticCurveTo(0,224,-15,223);grip.bezierCurveTo(-33,222,-29,211,-36,206);
  grip.lineTo(-51,203);grip.closePath();
  extrude(strap,grip,0,0,-77,17,.45);
  for(const dz of [-8.5,8.5])extrude(edge,grip,0,0,dz-77,1,.2);
  for(const s of [-1,1]){
    box(silver,44*s,203,-77,16,6,22,1.25);
    pin(brass,s*44,206.4,-77,3.2,1.7,'y',14);
  }
  pin(silver,0,194,-58,5.2,4,'y');
  pin(brass,0,197,-58,4.6,2.5,'y');
  // Dropped front panel, spring catch, focus tracks and the knuckled bed hinge.
  box(frame,0,101,-51,106,155,6,2.7);
  box(old,0,101,-48,97,146,3,1.3);
  box(bezel,0,101,-46,93,142,4,1.8);
  box(frame,0,21,25,107,12,151,4);
  box(hide,0,16,25,99,5,141,2);
  box(old,0,26,25,105,2,146,.8);
  box(frame,0,27.5,25,101,2,143,.9);
  box(hide,0,28.5,25,62,2,133,.7);
  pin(silver,0,25,-47,5,109,'x');
  for(let k=-2;k<=2;k++)pin(k%2===0?frame:old,k*21.5,25,-47,5.8,20,'x');
  pin(old,0,14,68,12,5,'y');
  pin(frame,0,11,68,6,2,'y');
  box(silver,0,21,99,29,8,5,1.6);
  box(brass,0,22,102,15,5,3,.75);
  // The small hinged support keeps the open bed level on a counter.
  for(const s of [-1,1]){
    box(silver,s*17,8,84,4,16,4,1);
    pin(old,s*17,14,84,3.5,6,'x');
    box(silver,s*36,30,29,7,5,121,1);
    box(bright,s*36,32.6,29,3.5,1,117,.45);
    box(old,s*36,33,89,9,3.5,5,.65);
  }
  box(frame,0,2,84,38,4,5,1.3);
  // Eight valley and mountain pairs. Shade tight corners and recessed valleys.
  const P=[],C=[];
  let last,shade;
  function fold(z,width,height,k,v){
    const w=width,h=height;
    const ring=[[w-k,h],[-w+k,h],[-w,h-k],[-w,-h+k],[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k]]
      .map(([x,y])=>[x,y+99,z]);
    if(last)for(let j=0;j<8;j++){
      const t=(j+1)%8;
      P.push(...last[j],...last[t],...ring[t],...ring[t],...ring[j],...last[j]);
      for(const q of [shade,shade,v,v,v,shade]){
        const b=q*(j%2?.69:1);
        C.push(b,b,b);
      }
    }
    last=ring;shade=v;
  }
  for(let k=0;k<=9;k++){
    const w=39-k*1.62,h=58-3.2*k,z=-45+10.4*k;
    fold(z,w,h,1,.12);
    if(k<9){fold(z+4.9,w+4.2,h+4.6,8,1);fold(z+5.45,w+4.2,h+4.6,8,.95);}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  g.computeVertexNormals();russet.vertexColors=true;part(g,russet);
  // Side braces lock at an over-centre elbow. All pivots are through-fastened.
  function stay(m,x,y,z,Y,W,b,t){
    const dy=Y-y,dz=W-z;
    box(m,x,(y+Y)/2,(z+W)/2,t,Math.hypot(dy,dz),b,Math.min(1,t*.32),Math.atan2(dz,dy));
  }
  for(const s of [-1,1]){
    const x=s*53;
    stay(silver,x,149,-48,98,14,9,3.6);
    stay(bright,x+s*3,98,14,29,36,8,3);
    stay(frame,x+s*2,144,-42,103,8,2.5,.6);
    stay(old,x+s*5,93,15.6,37,33.5,1.6,.6);
    for(const [y,z] of [[149,-48],[98,14],[29,36]]){
      pin(frame,x,y,z,7,8,'x');
      pin(bright,x+s*4.1,y,z,6,2.5,'x');
      slot(x+s*5.8,y,z,3.2,s);
    }
    box(silver,s*36,36,53,13,8,34,1.7);
    box(frame,s*35,77,54,7,85,11,2);
    box(silver,s*35,79,59,6,83,3,1);
    box(old,s*35,74,60.5,2,57,1,.42);
    slot(s*35,108,61.6,2.7);
    slot(s*35,41,61.6,2.7);
    stay(silver,40*s,39,65,70,54,5,3);
  }
  box(frame,0,42,53,70,9,17,2);
  box(silver,0,47,61,64,5,5,1);
  box(russetEdge,0,52,56,34,5,5,1);
  box(frame,0,96,53,67,90,10,4);
  box(silver,0,99,58,62,79,6,2.8);
  // Pneumatic leaf shutter with enamelled speed marks and brass index.
  const y=99;
  pin(bezel,0,y,63,35,8,'z',48);
  pin(bright,0,y,68,35.4,3,'z',48);
  pin(frame,0,y,70,33.8,4,'z',48);
  die(brass,0,y,0,[[31,72],[31,73],[30,73],[30,72]]);
  die(cream,0,y,0,[[29,72],[29,72.3],[23,72.3],[23,72]],36,pi-1.9,3.8);
  for(let k=-12;k<=12;k++){
    const t=k*.15,r=k%3===0?26.4:27.15;
    box(bezel,-Math.sin(t)*r,y+Math.cos(t)*r,72.5,k%3===0?.92:.52,k%3===0?4.4:2.7,.5,0,0,0,t);
  }
  for(const k of [-1,1])slot(k*15,76,72.4,2.25);
  die(silver,0,y,0,[[28,72],[28,72.5],[26,72.5],[26,72]],12,-.48,.96);
  box(brass,4,71,73,3.8,14,2,.6,0,0,.13);
  pin(brass,4.9,65,73.5,3.3,2,'z',12);
  box(brass,-13,119,74,3.5,20,1.7,.65,0,0,.58);
  box(brass,24,124,67,6,25,4,1.5,0,0,-.71);
  pin(ruby,32.3,133,69,3.4,2,'z',16);
  pin(silver,0,y,75,22,8,'z',40);
  pin(bezel,0,y,82,21.4,9,'z',40);
  die(brass,0,y,0,[[21,85],[22.3,86],[22.3,88],[21,89],[19,89]]);
  die(frame,0,y,0,[[19,89],[18,88],[16,88],[15,86],[15,85]]);
  die(teal,0,y,0,[[15,85],[12,86.2],[11.5,86.5]]);
  die(blue,0,y,0,[[11.5,86.5],[8,87.5],[6,87.8]]);
  die(pupil,0,y,0,[[6,87.8],[0,88.1]]);
  die(glint,0,y,0,[[12,86.55],[10,87.25]],10,-1.09,.73);
  pin(glint,-4,104,87.95,1.15,.5,'z',12);
  // Reversible brilliant finder with a square skylight and front objective.
  box(old,17,136,55,7,17,8,1.7);
  box(frame,17,148,56,24,20,23,3);
  box(bright,17,158,56,23,2,22,.9);
  box(blue,17,159.25,56,18,1,17,.5);
  pin(bright,17,148,68,8,3);
  pin(bezel,17,148,70,6.7,2);
  pin(teal,17,148,71.2,5,1);
  pin(blue,17,148,71.8,3.7,1);
  pin(glint,15.4,149.5,72.4,1,.3,'z',12);
  // Thumb catch and calibrated focus strip.
  box(brass,-16,30,73,11,1.7,40,.55);
  for(let j=0;j<12;j++)box(old,-16,31,57+j*2.8,j%3===0?9:5,.7,.66,0);
  pin(old,27,35,78,6.3,8,'y');
  pin(brass,27,39,78,7,3,'y');
  for(const [m,geoms] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geoms),m);mesh.name=m.name;model.add(mesh);
  }
  model.scale.setScalar(.001);return model;
}
