import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.32,.99,1];

// Empty the catch pouch, or restore the fruit resting in it.
export function setState(root,active) {
  root.getObjectByName('Harvest in pouch').visible=!active;
}

function ashGrain(){
  const c=document.createElement('canvas');c.width=256;c.height=768;
  const g=c.getContext('2d');
  g.fillStyle='#d59852';g.fillRect(0,0,c.width,c.height);
  for(let i=-6;i<162;i++){
    g.strokeStyle=i%3===0?'rgba(250,209,135,.34)':'rgba(96,50,18,.23)';
    g.lineWidth=.45+(Math.sin(24*i)+1)*.53;
    g.beginPath();
    for(let j=0;j<=128;j++){
      const x=i*1.7+2.4*Math.sin(j*.17+i*.09)+2*Math.sin(j*.037+i*.2)+
        4*Math.sin(i*.08)*Math.exp(-Math.pow((j-64)*.132,2));
      if(j)g.lineTo(x,j*6);else g.moveTo(x,j*6);
    }
    g.stroke();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=THREE.RepeatWrapping;return t;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Orchard picking pole';root.scale.setScalar(.001);
  const bag=new THREE.Group();bag.name='Fixed comb and canvas pouch';root.add(bag);
  const fruit=new THREE.Group();fruit.name='Harvest in pouch';fruit.position.set(181,1660,0);bag.add(fruit);
  const V=(...p)=>new THREE.Vector3(...p),pi=Math.PI,tau=2*pi;
  const batches=new Map();
  function material(name,color,metalness,roughness,params={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...params});
  }
  const ash=material('Oiled honey ash',0xffffff,.025,.43,{map:ashGrain()});
  const leather=material('Chestnut saddle leather',0x8b4328,.04,.56);
  const dark=material('Dark rolled leather edge',0x59321f,.055,.54);
  const thread=material('Waxed flax stitches',0xe7bb7c,.02,.72);
  const steel=material('Blued iron',0x526d72,.63,.35);
  const teal=material('Bottle green enamel',0x1a5754,.39,.32);
  const gold=material('Worn yellow brass',0xd59a51,.69,.335);
  const copper=material('Red oxide lacquer',0x99472b,.32,.4);
  const cord=material('Flax cord binding',0xca9558,.025,.7);
  const canvas=material('Caramel ticking canvas',0xffffff,.01,.82,{vertexColors:true,side:THREE.DoubleSide});
  const welt=material('Folded cotton piping',0xe7c993,.015,.72);
  const appleSkin=material('Blushed orchard apple skin',0xffffff,.02,.36,{vertexColors:true});
  const leaf=material('Apple leaf',0x548038,.01,.54,{side:THREE.DoubleSide});
  function add(g,m,host=root){
    if(!batches.has(host))batches.set(host,new Map());
    const groups=batches.get(host);
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,profile,n=24){
    add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m);
  }
  function tube(m,points,r,n=18,k=7,host=root,closed=false){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    add(new THREE.TubeGeometry(curve,n,r,k,closed),m,host);
  }
  function pin(m,x,y,z,r,host=root){
    add(new THREE.SphereGeometry(r,9,6).translate(x,y,z),m,host);
  }
  function helix(m,r,y,pitch,turns,radius){
    const path=[];
    for(let i=0;i<=turns*12;i++)path.push([r*Math.sin(i*pi/6),y+i*pitch/12,r*Math.cos(i*pi/6)]);
    tube(m,path,radius,turns*16,6);
  }
  // The pole narrows gently towards the cold-forged socket.
  turn(ash,[[0,32],[21,32],[22,69],[23,362],[22,411],[21.5,468],[21,631],[20.2,884],
    [19.4,1123],[18.7,1370],[18.3,1520],[18,1622],[0,1622]]);
  turn(steel,[[0,0],[20,0],[24,3],[26,10],[26,27],[24,32],[0,32]]);
  turn(gold,[[22,20],[26,21],[27,24],[27,42],[24,46],[19,47]]);
  turn(leather,[[20,41],[24,42],[27,53],[27,62],[24,70],[23,100],[23,310],
    [24,322],[26,330],[26,345],[23,350],[22,350]]);
  helix(dark,23,74,26,9,1.75);
  turn(dark,[[23,52],[27,52],[28,55],[28,61],[27,65],[24,65]]);
  turn(teal,[[22,341],[26,341],[27,346],[27,380],[24,386],[21,389]]);
  turn(gold,[[23,341],[27,342],[27.5,348],[25,350]]);
  turn(gold,[[24,378],[27.5,379],[27.5,385],[24,388],[22,388]]);
  turn(copper,[[19,395],[22.6,395],[22.6,412],[20,412]]);
  // Through eye and wrist thong tied at the upper grip band.
  for(const d of [-1,1]){
    add(new THREE.CylinderGeometry(9.4,9.4,5,16).rotateX(pi/2).translate(0,364,d*27),gold);
    add(new THREE.CylinderGeometry(5.6,5.6,2,12).rotateX(pi/2).translate(0,364,d*29.2),dark);
  }
  tube(leather,[[0,364,-29],[-17,357,-41],[-32,333,-43],[-58,242,-39],[-71,169,-26],
    [-69,133,-8],[-51,126,10],[-39,144,26],[-31,217,33],[-22,318,38],[-16,351,41],[0,364,29]],5.4,42,7);
  for(const d of [-1,1])pin(dark,-14,355,d*40,7.1);
  // Socket straps, pins and bright hemp lashing prevent the ash from splitting.
  turn(copper,[[18,1338],[19,1338],[19.6,1437],[18,1437]]);
  turn(gold,[[18,1341],[20,1343],[20,1353],[19,1355]]);
  turn(teal,[[17,1433],[22,1435],[22,1452],[21,1465],[22,1515],[23,1540],[21,1582],
    [23,1630],[23,1713],[25,1719],[23,1734],[19,1738],[0,1738]]);
  helix(cord,21.7,1453,6.8,9,3.5);
  for(const y of [1437,1515,1596,1695]){
    turn(gold,[[19,y],[24,y],[25,y+2],[25,y+10],[23,y+13],[20,y+13]],20);
  }
  for(const d of [-1,1])for(const y of [1553,1652,1724])pin(gold,0,y,21*d,6.5);

  // The oval mouth is pitched down at the comb and fastened directly to the socket.
  const rim=(a,dx=0,dy=0)=>[181+(161+dx)*Math.sin(a),1696-28*Math.sin(a)+dy,(134+dx)*Math.cos(a)];
  const circle=(fn,n=44)=>Array.from({length:n},(_,i)=>fn(i*tau/n));
  tube(teal,circle(a=>rim(a,0,0)),10,60,9,bag,true);
  tube(gold,circle(a=>rim(a,-1,5)),5.75,60,7,bag,true);
  tube(dark,circle(a=>rim(a,0,-17)),7,56,7,bag,true);
  for(const d of [-1,1]){
    tube(teal,[[0,1572,17*d],[23,1582,68*d],[55,1615,108*d],[82,1664,124*d],[108,1707,122*d]],8.2,22,8,bag);
    pin(gold,107,1706,d*128,8.3,bag);
  }
  // Seven individual bent wire loops. Their curved ends trap the stem without spearing fruit.
  for(let i=0;i<7;i++){
    const a=.48+i*.38,delta=.105,H=128+45*Math.sin(i*pi/6);
    const pts=[[a-delta,-2,-9],[a-delta,1,23],[a-delta,4,H*.56],
      [a-delta*.82,-3,H*.84],[a-delta*.63,-21,H*.97],[a,-37,H],
      [a+delta*.63,-21,H*.97],[a+delta*.82,-3,H*.84],[a+delta,4,H*.56],
      [a+delta,1,23],[a+delta,-2,-9]].map(p=>rim(...p));
    tube(steel,pts,5.9,30,8,bag);
    tube(gold,[rim(a-delta*.82,-3,H*.84),rim(a-delta*.63,-21,H*.97),rim(a,-37,H),
      rim(a+delta*.63,-21,H*.97),rim(a+delta*.82,-3,H*.84)],6.55,12,7,bag);
    for(const s of [-1,1]){
      tube(copper,[rim(a+s*delta,0,-1),rim(a+s*delta,1,10),rim(a+s*delta,2,19)],7.5,3,7,bag);
    }
  }
  tube(teal,Array.from({length:25},(_,i)=>rim(.368+i*2.51/24,4,43)),5.8,36,7,bag);
  // Gathered, sewn cloth. Each row describes the height, radii, fold depth and dyed band.
  const sections=[
    [1395,7,6,0,0x855038],[1399,50,42,2,0xa76445],[1419,94,77,4,0xb67952],
    [1440,118,97,6,0xc99966],[1464,135,110,7,0xdabe8b],
    [1471,139,114,7,0xe6c899],[1474,140,115,7,0x873c28],[1481,142,118,8,0x9e4226],
    [1484,143,119,8,0xeac88e],[1492,146,121,8,0xe4c18c],[1495,147,122,8,0x9b4026],
    [1517,151,127,8,0xb45532],[1521,152,127,8,0xefcea2],[1558,155,132,8,0xe4c590],
    [1609,154,131,9,0xefdbac],[1647,155,131,6,0xd3b17e],[1679,160,133,2,0xf0dbac],
    [1695,160,134,0,0xb6926a]
  ];
  function cloth(i,a){
    const [y,rx,rz,f]=sections[i],t=(y-1395)/300;
    const fold=f*(.7*Math.sin(11*a+1.9*t)+.4*Math.sin(7*a-3*t)+.2*Math.sin(17*a+t));
    return [181+(rx+fold)*Math.sin(a)-19*(1-t),y-28*t*Math.sin(a)+f*.34*Math.sin(a*5), (rz+fold)*Math.cos(a)];
  }
  const p=[],idx=[],rgb=[],uv=[],sides=60;
  for(let j=0;j<sections.length;j++)for(let i=0;i<=sides;i++){
    const a=tau*i/sides,q=p.length/3;
    p.push(...cloth(j,a));uv.push(i/sides,(sections[j][0]-1395)/300);
    const c=new THREE.Color(sections[j][4]).multiplyScalar(.94+.058*Math.sin(11*a+2*j/sections.length));
    rgb.push(c.r,c.g,c.b);
    if(i&&j)idx.push(q-sides-2,q-sides-1,q,q-sides-2,q,q-1);
  }
  const g=new THREE.BufferGeometry();
  for(const [name,data,stride] of [['position',p,3],['color',rgb,3],['uv',uv,2]]) {
    g.setAttribute(name,new THREE.Float32BufferAttribute(data,stride));
  }
  g.setIndex(idx);g.computeVertexNormals();add(g,canvas,bag);
  add(new THREE.SphereGeometry(10,12,6).scale(1,.5,1).translate(162,1396,0),leather,bag);
  for(const a of [-.4,pi-.4]){
    tube(welt,sections.map((_,j)=>cloth(j,a)),3.55,25,6,bag);
  }
  // Leather tabs fold over the wire ring, stitched through the folded canvas edge.
  for(let i=0;i<13;i++){
    const a=tau*i/13;
    const p=cloth(15,a);
    const strap=[p,rim(a,7,-34),rim(a,12,-9),rim(a,10,7),rim(a,0,12),rim(a,-12,6),rim(a,-12,-18)];
    tube(leather,strap,8,12,7,bag);
    pin(thread,...rim(a,14,-34),4,bag);
  }
  // The last two apples sit on the smaller fruit already in the bottom of the pouch.
  function apple(x,y,z,r,shade,blush,under=false){
    const geo=under?new THREE.SphereGeometry(r,12,9):new THREE.SphereGeometry(r,24,16);
    const attr=geo.attributes.position,colors=[];
    for(let i=0;i<attr.count;i++){
      const a=attr.getX(i)/r,b=attr.getY(i)/r,c=attr.getZ(i)/r,phi=Math.atan2(c,a);
      const d=(1+.024*Math.sin(5*phi)*b*b)*(1+.095*b);
      const t=b*(.97-.19*b**10);
      attr.setXYZ(i,a*d*r,t*r,c*d*r);
      const color=new THREE.Color(shade).lerp(new THREE.Color(blush),.4+.19*b+.2*a+.14*Math.sin(phi*4-.7));
      colors.push(color.r,color.g,color.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    add(geo.translate(x,y,z),appleSkin,fruit);
    if(!under)tube(dark,[[x,y+r*.74,z],[x-4,y+r,z],[x-2,y+r+19,z-3]],3.8,6,6,fruit);
  }
  apple(-19,-210,0,65,0x96371b,0xd96e21,true);
  apple(-58,-110,34,53,0xbc7a18,0xed9821,true);
  apple(45,-109,33,53,0x9b2314,0xe05821,true);
  apple(-5,-107,-59,57,0xb63721,0xf08b41,true);
  apple(-49,-4,41,65,0x991a16,0xf05820);
  apple(33,-10,-48,55,0xbc6623,0xf5bb41);
  const blade=new THREE.SphereGeometry(1,12,7).scale(32,5,14).rotateZ(.42).rotateX(-.33);
  add(blade.translate(-78,61,42),leaf,fruit);
  for(const [host,materials] of batches)for(const [m,parts] of materials){
    const geo=mergeGeometries(parts,false);
    for(const attr of Object.values(geo.attributes))if(!attr.array.every(Number.isFinite))throw Error(m.name);
    const obj=new THREE.Mesh(geo,m);obj.name=m.name;host.add(obj);
  }
  return root;
}
