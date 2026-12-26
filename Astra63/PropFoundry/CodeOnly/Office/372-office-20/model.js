import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1.04,.40,1];

// Oil-fired magic lantern with a sliding carrier for three hand-coloured plates.
// Millimetres. Projection axis y=164, condenser at the front of the lamp house.
export function createProp(){
  const lantern=new THREE.Group(), parts=new Map(), pi=Math.PI;
  function paint(name,color,roughness=.45,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const green=paint('Bottle green stove enamel',0x215352,.34,.39),
    sage=paint('Green enamel raised edges',0x396e65,.36,.35),
    dark=paint('Baked black japan',0x202e32,.41,.48),
    iron=paint('Blue grey blued steel',0x3e4b4f,.36,.58),
    voids=paint('Soot darkened vents',0x101b1e,.68),
    brass=paint('Lacquered brass',0xe3a34b,.31,.77),
    pale=paint('Buffed brass lips',0xf4c971,.24,.78),
    oxide=paint('Oxidised brass seams',0x936034,.5,.66),
    copper=paint('Heat toned copper',0xb55c39,.39,.72),
    mahogany=paint('French polished mahogany',0x8a3821,.34),
    cherry=paint('Cherry end grain',0xba6133,.42),
    ebony=paint('Ebonised wood',0x372625,.33),
    ruby=paint('Red inspection glass',0x952b25,.19,.41),
    hot=paint('Amber safety window',0xe2652c,.22,.21),
    lens=paint('Polished blue crown glass',0x296877,.12,.48),
    deep=paint('Condensing lens reflections',0x102e3b,.15,.57),
    gleam=paint('Glancing light on optics',0x91ced0,.17,.44);
  function add(g,m,x=0,y=0,z=0,a=0,b=0,d=0){
    if(a)g.rotateX(a);if(b)g.rotateY(b);if(d)g.rotateZ(d);
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,l,r=1,a=0,b=0,d=0){
    const geo=r?new RoundedBoxGeometry(w,h,l,1,r):new THREE.BoxGeometry(w,h,l);
    add(geo,m,x,y,z,a,b,d);
  }
  function cyl(m,x,y,z,r,l,axis='z',segments=20){
    add(new THREE.CylinderGeometry(r,r,l,segments),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function lathe(m,x,y,z,profile,axis='z',n=40,from=0,len=2*pi){
    const geo=new THREE.LatheGeometry(profile.map(([a,b])=>new THREE.Vector2(a,b)),n,from,len);
    add(geo,m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function rivet(x,y,z,r=3,s=0){
    const axis=s?'x':'z';
    cyl(oxide,x,y,z,r+.7,1.4,axis,12);
    cyl(pale,x+s,y,z+(s?0:1),r,1.7,axis,12);
    if(s)box(dark,x+s*1.9,y,z,.23,1,r*1.54,0,.6);
    else box(dark,x,y,z+1.9,1,r*1.54,.23,0,0,0,-.71);
  }
  // Integral lamp tray, ogee moulding and four turned feet.
  for(const x of [-83,83])for(const z of [-226,6]){
    lathe(ebony,x,0,z,[[0,0],[15,0],[17,3],[17,6],[14,9],[11,9],[11,13],[17,16],[17,20]],'y',18);
    cyl(brass,x,16,z,17.6,3,'y',20);
  }
  box(mahogany,0,24,-110,236,14,295,5);
  box(cherry,0,31,-110,231,6,290,2.6);
  box(mahogany,0,38,-110,222,13,282,3.8);
  box(oxide,0,44,-110,221,6,276,2);
  box(brass,0,45,-110,223,3,278,1.2);
  box(dark,0,60,-132,210,29,236,4.5);
  box(green,0,170,-132,204,200,232,6);
  box(sage,0,76,-132,209,7,237,2);
  box(brass,0,79,-132,208,2,236,.8);
  for(const s of [-1,1]){
    // Four split hinges and an enamelled inspection hatch on either cheek.
    box(dark,s*102,171,-132,5,161,199,2.4);
    box(sage,s*105,171,-132,5,155,192,2.3);
    box(green,s*108,171,-132,4,145,182,1.7);
    for(const y of [115,225]){
      box(oxide,s*111,y,-223,4,18,32,1);
      cyl(brass,s*114,y,-229,5.3,27,'y',14);
      for(const k of [-1,1])cyl(pale,s*114,y+10*k,-229,5.7,3.5,'y',14);
      rivet(s*113,y,-213,2.5,s);
    }
    // Fireproof ruby glass and shutter, surrounded by a bolted brass ring.
    cyl(dark,s*110,187,-143,45,5,'x',36);
    cyl(oxide,s*114,187,-143,41,7,'x',36);
    cyl(brass,s*117,187,-143,39,5,'x',36);
    cyl(dark,s*120,187,-143,32,4,'x',36);
    cyl(ruby,s*122,187,-143,28,4,'x',36);
    cyl(hot,s*124,187,-143,22,2,'x',36);
    lathe(pale,s*125,187,-143,[[19,.1*s],[16,.3*s]],'x',8,-1.3,.9);
    for(let j=0;j<6;j++){
      const t=j*pi/3;
      rivet(s*119.8,187+35.4*Math.sin(t),-143+35.4*Math.cos(t),1.9,s);
    }
    box(brass,s*125,187,-143,3,57,4.3,1);
    box(brass,s*125,187,-143,3,4.3,57,1);
    // Cam latch with a turned rosewood knob.
    box(oxide,s*111,169,-46,4,23,37,1.5);
    box(brass,s*115,169,-49,6,10,51,2);
    cyl(brass,s*119,169,-67,9,10,'x');
    cyl(ebony,s*130,169,-67,11,15,'x');
    cyl(cherry,s*137,169,-67,9,4,'x');
    rivet(s*139,169,-67,3,s);
    for(let i=0;i<6;i++){
      const z=-192+i*20;
      box(voids,s*110,120,z,2,22,9,.9);
      box(sage,s*112.5,121,z+2,6,22,8,2.8,0,-s*.36);
    }
    for(let j=0;j<12;j++)box(voids,s*105.5,60,-226+j*17.2,2,16,8,0);
    for(const z of [-242,-23]){
      box(oxide,s*101,171,z,5,177,9,1.3);
      for(const y of [90,252])rivet(s*104,y,z,2.45,s);
    }
  }
  // Removable rear reflector panel, air damper and pull handle.
  box(dark,0,170,-248,178,165,9,3);
  box(green,0,170,-253,166,154,7,2);
  for(const y of [118,132,146,160]){
    box(voids,0,y,-257,117,8,2,1);
    box(sage,0,y+3,-260,124,6,10,2,.3);
  }
  for(const x of [-55,55]){
    cyl(oxide,x,210,-258,13,6);
    cyl(brass,x,211,-269,7,25);
    cyl(brass,x,211,-280,10,10,'x');
  }
  cyl(ebony,0,211,-280,9,104,'x');
  for(const s of [-1,1])cyl(pale,s*47,211,-280,10,5,'x');
  cyl(brass,0,60,-256,11,18);
  cyl(ebony,0,60,-268,15,10);
  // Folded and seamed pyramidal hood. Eight-sided rings keep the corners soft.
  box(dark,0,269,-132,215,12,243,4);
  box(brass,0,274,-132,217,4,246,1.6);
  function rim(w,d,y,k){
    return [[w-k,d],[k-w,d],[-w,d-k],[-w,k-d],[k-w,-d],[w-k,-d],[w,k-d],[w,d-k]].map(([x,z])=>[x,y,z-132]);
  }
  function slope(m,a,b){
    const v=[];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      v.push(...a[j],...a[i],...b[i],...b[i],...b[j],...a[j]);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();
    const uv=[];
    for(let k=0;k<v.length;k+=3)uv.push(.5+v[k]/212,.5+(v[k+2]+132)/242);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    add(geo,m);
  }
  slope(green,rim(106,121,275,6),rim(68,71,309,8));
  slope(sage,rim(69,72,308,8),rim(65,68,312,8));
  box(dark,0,312,-132,133,6,139,3);
  // Black telescopic flue and its double-wall ventilator.
  const cap=(m,arr)=>lathe(m,0,0,-132,arr,'y',36);
  cap(oxide,[[64,314],[64,318],[61,321],[54,321]]);
  cap(copper,[[54,320],[55,323],[51,328],[48,329],[48,347],[47,348]]);
  cap(pale,[[50,343],[50,347],[49,348],[47,348]]);
  cap(dark,[[47,347],[47,370],[50,373],[55,374],[55,380],[53,382],[42,382],[42,397]]);
  for(let i=0;i<12;i++){
    const t=i*pi/6;
    box(iron,49*Math.sin(t),389,-132+49*Math.cos(t),10,19,7,1.6,0,t);
  }
  cap(brass,[[58,397],[59,399],[59,402],[56,404]]);
  cap(dark,[[57,403],[55,407],[30,419],[23,420],[0,420]]);
  cap(copper,[[19,419],[19,423],[16,425],[0,425]]);
  // Optical bench, condenser and brass runners above and below the slide.
  box(iron,0,164,-13,174,176,11,4);
  box(oxide,0,164,-6,160,163,8,3);
  cyl(dark,0,164,7,72,30,'z',44);
  cyl(copper,0,164,19,70,13,'z',44);
  cyl(brass,0,164,28,71,10,'z',44);
  for(const s of [-1,1]){
    box(oxide,0,164+s*63,41,188,20,54,3);
    box(pale,0,164+s*66,44,190,7,55,1.5);
    box(dark,0,164+s*57,43,191,6,49,1.8);
    for(const x of [-83,83])rivet(x,164+s*66,72,3);
    box(brass,s*58,75,14,14,65,22,3);
    box(oxide,s*58,51,12,30,9,28,2);
  }
  // Two exposed glass positives. The translucent colours are painted directly
  // onto each reusable plate, including its circular black projection mask.
  function positive(s){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    function polygon(col,coords){
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(...coords[0]);
      for(const p of coords.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();
    }
    const disc=(r,c,x=128,y=128)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()};
    ctx.fillStyle='#231d19';ctx.fillRect(0,0,256,256);
    disc(122,'#d8a24f');disc(117,'#372d23');disc(112,'#f2c981');ctx.clip();
    if(s>0){
      disc(25,'#fff2b9',72,87);
      polygon('#988d76',[[0,150],[56,118],[99,135],[177,111],[256,147],[256,212],[0,212]]);
      ctx.fillStyle='#41858a';ctx.fillRect(0,154,256,106);
      polygon('#813a23',[[39,159],[203,159],[173,184],[68,184]]);
      polygon('#ecdebc',[[82,154],[128,46],[129,145]]);
      polygon('#c2492c',[[135,60],[193,150],[135,137]]);
      polygon('#fcf0c2',[[47,153],[101,89],[73,146]]);
      ctx.fillStyle='#4b3421';ctx.fillRect(128,34,6,133);
      polygon('#be412f',[[129,34],[80,44],[129,51]]);
      for(let k=0;k<4;k++)polygon('#9fc5aa',[[39+15*k,193+10*k],[160+22*k,191+10*k],[129,197+10*k]]);
    }else{
      disc(36,'#f7edd0',166,91);
      polygon('#688989',[[0,157],[84,48],[117,110],[144,95],[256,170],[256,256],[0,256]]);
      polygon('#ffffe0',[[42,103],[84,48],[113,104],[80,78],[71,100],[69,82]]);
      for(let i=0;i<7;i++){
        const x=5+i*41;
        polygon('#2f5450',[[x-55,223],[x,99+28*Math.sin(i)],[x+41,223]]);
      }
      polygon('#41747a',[[0,184],[256,185],[256,256],[0,256]]);
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    const picture=paint(s===1?'Hand painted harbour lantern slide':'Hand painted mountain lantern slide',0xffffff,.38);
    picture.map=map;
    const x=s*135;
    box(mahogany,x,164,43,107,104,14,2);
    box(cherry,x,164,43,94,93,15.3,1.7);
    box(oxide,x,164,43,87,87,16,1.4);
    box(picture,x,164,43,83,83,16.5,0);
    for(const y of [122,206])rivet(x+s*47,y,50,2.4);
  }
  box(mahogany,0,164,43,185,104,14,2);
  positive(-1);positive(1);
  for(const s of [-1,1])box(cherry,s*191,164,43,9,108,21,2.7);
  // Rack-and-pinion objective with a recessed, curved front element.
  box(dark,0,164,60,144,115,16,4);
  const optics=(m,p)=>lathe(m,0,164,0,p,'z',44);
  cyl(oxide,0,164,69,62,10,'z',44);
  cyl(brass,0,164,74,60,8,'z',44);
  for(let j=0;j<6;j++)rivet(55*Math.cos(pi*j/3),164+55*Math.sin(pi*j/3),78);
  optics(copper,[[50,76],[50,82],[46,88],[45,94]]);
  optics(brass,[[45,93],[48,94],[48,99],[46,100],[46,151],[48,153],[48,160],[44,162],[42,162]]);
  optics(pale,[[47,156],[49,157],[49,161],[45,163],[42,163]]);
  optics(oxide,[[42,162],[42,174],[41,176]]);
  optics(brass,[[41,174],[41,227],[43,232],[46,233],[46,240],[45,244],[42,244]]);
  optics(dark,[[42,242],[44,244],[44,258],[45,259],[45,264],[43,265],[37,265],[36,263],[36,251]]);
  optics(pale,[[45,259],[46,260],[46,263],[44,265],[42,265]]);
  optics(lens,[[36.2,252],[33,254],[27,256],[21,257.4]]);
  optics(deep,[[21,257.4],[14,258.3],[0,259.2]]);
  lathe(gleam,0,164,0,[[30,255.6],[26,257]],'z',9,-2.96,.91);
  cyl(gleam,-13,177,258.4,2.9,.85,'z',16);
  box(oxide,0,120,163,17,9,132,1.5);
  for(let i=0;i<10;i++)box(pale,0,115,171+i*5,17,2.6,2,0);
  box(dark,0,112,136,32,18,25,4);
  cyl(oxide,31,112,136,6.5,79,'x');
  cyl(brass,69,112,136,17,13,'x',26);
  for(let i=0;i<20;i++)cyl(pale,69,112+17*Math.sin(i*pi/10),136+17*Math.cos(i*pi/10),1.05,11,'x',6);
  cyl(oxide,76,112,136,12,2,'x');
  rivet(78,112,136,5,1);
  for(const [m,group] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(group),m);mesh.name=m.name;
    lantern.add(mesh);
  }
  lantern.scale.setScalar(.001);
  return lantern;
}
