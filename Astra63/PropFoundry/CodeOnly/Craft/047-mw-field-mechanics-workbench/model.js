import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.61, .64, 1];

// A deployed field chest. The three independent trays have different stops.
const drawers = [
  ['Bulk spares drawer', -421, 729, 451, 203, 0, .32],
  ['Socket drawer', 237, 782, 833, 94, .108, .36],
  ['Driver drawer', 237, 674, 833, 94, .049, .167]
];

export function setState(root, active) {
  for (const [name, , , , , rest, stop] of drawers)
    root.getObjectByName(name).position.z = active ? stop : rest;
}

export function createProp() {
  const pi = Math.PI, half = pi / 2, up = new T.Vector3(0, 1, 0);
  const root = new T.Group();
  root.name = 'Folding motor pool workshop';

  function finish(name, color, metalness = .26, roughness = .59) {
    return new T.MeshStandardMaterial({name, color, metalness, roughness});
  }
  const green = finish('Field enamel', 0x637456);
  const sage = finish('Sun faded paint', 0x88916a);
  const moss = finish('Dark green armour', 0x374638);
  const slate = finish('Parkerized steel', 0x35434a, .58);
  const black = finish('Rubber', 0x202830, .02, .88);
  const recess = finish('Deep recesses', 0x141c22, .03);
  const gun = finish('Forging', 0x59656a, .6, .42);
  const alloy = finish('Brushed alloy', 0xa1acae, .63, .38);
  const bright = finish('Polished edges', 0xdce0d7, .67, .31);
  const ochre = finish('Orange safety paint', 0xf4a32b);
  const red = finish('Vermilion dip', 0xc34228, .13);
  const rust = finish('Tray felt', 0x722f26, .01, .94);
  const cream = finish('Ivory paint', 0xf4e1ac, .04);
  const brass = finish('Brass', 0xc79249, .55, .41);
  const blue = finish('Petrol blue casting', 0x346375);
  const mat = finish('Nitrile insert', 0x2d3c3f, .01, .88);
  const ply = finish('Oiled beech', 0xbe8f58, .01, .74);
  const lightPly = finish('Worn beech', 0xcda16e, .01, .69);
  const stack = [];

  // Millimetres within each assembly. Bake each material once, in metres, at the end.
  function group(parent, name, x=0, y=0, z=0, rz=0, ry=0, rx=0) {
    const p = new T.Group();
    p.name = name; p.position.set(x,y,z); p.rotation.set(rx,ry,rz);
    parent.add(p);
    if (parent === root) stack.push(p);
    return p;
  }
  function put(p, g, m, x,y,z, rz=0,ry=0,rx=0) {
    const o = new T.Mesh(g,m);
    o.position.set(x,y,z); o.rotation.set(rx,ry,rz);
    p.add(o);
    return o;
  }
  // A single flat chamfer per edge gives the painted hardware a crisp highlight.
  function chamferBox(w,h,d,b) {
    const radius=Math.min(b,w*.45,h*.45,d*.45);
    const points=[], uvs=[], size=[w*.5,h*.5,d*.5];
    function vertex(corner,axis) {
      return new T.Vector3(...size.map((v,j)=>(corner&(1<<j)?1:-1)*(v-(axis===j?0:radius))));
    }
    function face(...corners) {
      const [a,b,c]=corners;
      const normal=b.clone().sub(a).cross(c.clone().sub(a));
      if(normal.dot(a)<0)corners.reverse();
      const u=corners[1].clone().sub(corners[0]).normalize();
      const v=normal.normalize().cross(u);
      for(const i of corners.length===3?[0,1,2]:[0,1,2,0,2,3]) {
        const pt=corners[i];
        points.push(...pt.toArray());
        uvs.push(pt.dot(u)/1000,pt.dot(v)/1000);
      }
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const s of [0,1<<i])
        face(vertex(s,i),vertex(s|1<<j,i),vertex(s|1<<j|1<<k,i),vertex(s|1<<k,i));
      for(const s of [0,1<<j,1<<k,1<<j|1<<k])
        face(vertex(s,j),vertex(s,k),vertex(s|1<<i,k),vertex(s|1<<i,j));
    }
    for(let s=0;s<8;s++)face(vertex(s,0),vertex(s,1),vertex(s,2));
    const result=new T.BufferGeometry();
    result.setAttribute('position',new T.Float32BufferAttribute(points,3));
    result.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    result.computeVertexNormals();
    return result;
  }
  function box(p,m, x,y,z, w,h,d, bevel=0, rz=0,ry=0,rx=0) {
    return put(p,bevel ? chamferBox(w,h,d,bevel) : new T.BoxGeometry(w,h,d),
      m,x,y,z,rz,ry,rx);
  }
  function cylinder(p,m,x,y,z,r,h,n=10,axis='y',rt=r) {
    return put(p,new T.CylinderGeometry(rt,r,h,n),m,x,y,z,0,0,axis==='z'?half:0)
      .rotateZ(axis==='x' ? -half : 0);
  }
  function span(p,m,a,b,r,n=8,rt=r,square=false) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b);
    const v=end.clone().sub(start), mid=start.add(end).multiplyScalar(.5);
    const o=square ? box(p,m,...mid.toArray(),r,v.length(),rt) :
      cylinder(p,m,...mid.toArray(),r,v.length(),n,'y',rt);
    o.quaternion.setFromUnitVectors(up,v.normalize());
    return o;
  }
  function bar(p,m,a,b,w,d=w) { return span(p,m,a,b,w,0,d,true); }
  function arc(r,n, x=0,y=0,offset=0) {
    return Array.from({length:n},(_,i)=>{
      const a = i*2*pi/n + offset;
      return [x+r*Math.cos(a), y+r*Math.sin(a)];
    });
  }
  function profile(p,m,x,y,z,points,depth,holes=[],axis='z',bevel=0) {
    const vecs = list=>list.map(([a,b])=>new T.Vector2(a,b));
    const outline=new T.Shape(vecs(points));
    for(const cut of holes) outline.holes.push(new T.Path(vecs(cut)));
    const g=new T.ExtrudeGeometry(outline,{depth:depth-2*bevel,
      bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,steps:1});
    g.translate(0,0,bevel-depth/2);
    return put(p,g,m,x,y,z,0,axis==='x'?half:0,axis==='y'?-half:0);
  }
  function clipped(w,h,k) {
    const x=w/2, y=h/2;
    return [[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]];
  }
  function plate(p,m,x,y,z,w,h,d,k,axis='z',bevel=0) {
    return profile(p,m,x,y,z,clipped(w,h,k),d,[],axis,bevel);
  }
  function ring(p,m,x,y,z,ro,ri,h,n=12,axis='y',ni=n) {
    return profile(p,m,x,y,z,arc(ro,n),h,[arc(ri,ni)],axis);
  }
  function fastener(p,x,y,z,r,axis='z',s=1) {
    const v = new T.Vector3(x,y,z);
    v[axis] += s*r*.11;
    cylinder(p,slate,...v.toArray(),r*1.3,r*.28,10,axis);
    v[axis] += s*r*.27;
    cylinder(p,alloy,...v.toArray(),r,r*.43,6,axis);
  }
  function stripe(p,m,x,y,z,w,h,n=3) {
    for(let j=0;j<n;j++) {
      const dx=(j-(n-1)/2)*w*1.67;
      profile(p,m,x+dx,y,z,[[-w,-h/2],[0,-h/2],[w,h/2],[0,h/2]],1.3);
    }
  }

  // Crossed pairs of rectangular tubes with offset knuckles and hinged stretchers.
  const legs = group(root,'Scissor trestles');
  const braces = group(root,'Locking spreaders');
  for (const s of [-1,1]) {
    for (const t of [-1,1]) {
      const x=s*(759+t*28);
      const rail=group(legs,'Folding rail',x,430,0,0,0,-t*Math.atan2(606,758));
      box(rail,green,0,0,0,49,976,65,5);
      box(rail,sage,0,0,t*32.6,35,808,1.5);
      for(const j of [-1,1]) {
        box(rail,moss,0,j*425,0,55,106,71,4);
        box(rail,gun,0,j*377,0,56,14,72);
        cylinder(rail,gun,s*30,j*432,0,16,10,10,'x');
        cylinder(rail,alloy,s*37,j*432,0,9,5,6,'x');
      }
      box(rail,ochre,0,-310,0,50,18,66);
      box(rail,black,0,-288,0,50,10,66);
      box(legs,black,x,22,t*313,93,44,142,10);
      box(legs,slate,x,49,t*313,75,25,111,5);
      for(let j=-1;j<=1;j++)box(legs,gun,x+s*46.5,21,t*313+j*30,2,15,14);
      box(legs,moss,x,810,-t*297,78,65,113,7);
      cylinder(legs,gun,x+s*44,801,-t*297,25,21,12,'x');
      fastener(legs,x+s*54,801,-t*297,13,'x',s);
    }
    cylinder(legs,slate,s*760,430,0,59,130,12,'x');
    cylinder(legs,gun,s*829,430,0,44,14,12,'x');
    cylinder(legs,ochre,s*838,430,0,31,8,12,'x');
    cylinder(legs,slate,s*845,430,0,17,10,6,'x');
    const ex=s*822;
    for (const t of [-1,1]) {
      bar(braces,gun,[ex,650,t*178],[ex,641,0],13,27);
      fastener(braces,ex+s*7,650,t*178,11,'x',s);
    }
    box(braces,ochre,ex,641,0,22,41,70,4);
    fastener(braces,ex+s*11,641,0,12,'x',s);
    bar(braces,moss,[s*733,192,-192],[s*218,599,-289],35,34);
    bar(braces,sage,[s*719,200,-182],[s*436,425,-236],17,13);
  }
  box(braces,moss,0,180,-195,1475,49,43,4);
  for(const s of [-1,1]) {
    box(braces,gun,s*657,180,-195,98,55,49);
    fastener(braces,s*646,180,-220,11,'z',-1);
  }

  const shell = group(root,'Enclosed drawer runners');
  box(shell,moss,0,610,0,1378,25,664,5);
  box(shell,moss,0,727,-322,1374,231,24,5);
  box(shell,recess,0,728,-306,1336,211,12);
  for(const x of [-668,-186,670]) {
    box(shell,moss,x,727,0,x===-186?18:34,219,657,3);
    box(shell,slate,x,727,331,x===-186?15:28,211,13);
  }
  box(shell,slate,237,728,0,831,10,663);
  for(const x of [-440,0,440]) {
    plate(shell,green,x,727,-337,394,156,12,19);
    for(const k of [-1,0,1]) box(shell,moss,x,727+31*k,-345,286,11,5);
  }
  for(const x of [-665,665])for(const y of [645,808])
    fastener(shell,x,y,-334,10,'z',-1);

  function driver(p,x,y,z,length,color,rz=0,ry=0,rx=0) {
    const q=group(p,'Driver',x,y,z,rz,ry,rx);
    const l=length*.44, r=length*.073;
    cylinder(q,alloy,0,-l/2,0,r*.3,length-l,8);
    cylinder(q,gun,0,-length/2+8,0,r*.32,17,6);
    cylinder(q,color,0,(length-l)/2,0,r,l,10,'y',r*1.08);
    for (const pos of [length/2-9,length/2-l+10])
      cylinder(q,black,0,pos,0,r*1.12,13,10);
    for(const i of [-1,1]) box(q,black,i*r*.63,(length-l)/2,r*.73,4,l*.58,5);
  }
  for (const [name,x,y,w,h] of drawers) {
    const q=group(root,name,x,y,0);
    const wide=w>500;
    const floor=-h/2+10;
    box(q,gun,0,floor,21,w-12,13,600);
    box(q,rust,0,floor+8,23,w-44,5,572);
    box(q,slate,0,3,-270,w-10,h-20,16);
    for(const s of [-1,1]) {
      box(q,slate,s*(w/2-13),1,21,16,h-15,596);
      box(q,alloy,s*(w/2-4),-8,10,5,19,578);
    }
    box(q,moss,0,0,329,w, h, 24,5);
    plate(q,green,0,0,342,w-12,h-11,11,9,'z',2);
    if(!wide) {
      for(const yy of [-62,62])
        box(q,sage,0,yy,348,w-90,9,5);
      stripe(q,cream,-155,0,348,17,54);
      for (let i=0;i<3;i++)for(let j=0;j<2;j++) {
        const dx=118*(i-1),dz=111+j*123;
        cylinder(q,i===1?blue:slate,dx,floor+71,dz,49,121,12);
        cylinder(q,alloy,dx,floor+137,dz,52,12,12);
        cylinder(q,gun,dx,floor+144,dz,22,6,8);
        cylinder(q,black,dx,floor+148,dz,11,4,8);
      }
    } else if(y>730) {
      for(let j=0;j<2;j++){
        box(q,black,0,floor+17,233-j*95,w-74,13,81);
        for(let i=0;i<10;i++){
          const r=18+1.55*i;
          const px=72*(i-4.5), pz=233-j*95;
          cylinder(q,j===1?gun:alloy,px,floor+43,pz,r,41,10);
          cylinder(q,bright,px,floor+62,pz,r+1,7,10);
          cylinder(q,recess,px,floor+66,pz,r*.66,2,6);
        }
      }
    } else {
      for(let i=0;i<3;i++) {
        driver(q,-162,floor+32,248-i*61,301-i*9,ochre,-half);
        driver(q, 162,floor+32,248-i*61,301-i*9,red,half);
      }
    }
    const mounts=wide?[-197,197]:[16];
    for(const dx of mounts) {
      plate(q,slate,dx,0,350,177,56,9,8);
      for(const s of [-1,1]) {
        box(q,alloy,dx+s*65,0,367,18,26,36,3);
        cylinder(q,bright,dx+s*79,0,355,6,4,6,'z');
      }
      box(q,alloy,dx,0,386,146,23,20,4);
      box(q,black,dx,0,386,95,26,24,4);
    }
    const latchX = wide ? 0 : 161;
    plate(q,slate,latchX,0,351,70,62,8,9);
    plate(q,ochre,latchX,0,358,48,44,8,5);
    box(q,gun,latchX,0,365,23,8,8);
    for(const s of [-1,1])for(const ty of [-1,1])
      cylinder(q,alloy,s*(w/2-24),ty*(h/2-22),349,5,5,6,'z');
  }

  const bench=group(root,'Beech deck and armoured lip');
  plate(bench,moss,0,852,0,1770,731,49,40,'y',5);
  plate(bench,sage,0,879,0,1788,747,15,41,'y',2);
  plate(bench,slate,0,896,0,1786,746,27,40,'y',3);
  plate(bench,ply,0,910,0,1740,693,20,33,'y',2);
  for(let j=-2;j<=2;j++) {
    plate(bench,j%2===0?lightPly:ply,0,919,136*j,1727,132,6,20,'y');
  }
  for(const s of [-1,1]) {
    for(const t of [-1,1]) {
      plate(bench,gun,s*808,879,t*309,177,136,77,36,'y',4);
      fastener(bench,s*773,917,t*312,11,'y');
      fastener(bench,s*781,875,t*377,11,'z',t);
    }
    for(const z of [-148,148]) box(bench,gun,s*916,870,z,69,43,37,5);
    cylinder(bench,alloy,s*947,870,0,14,329,10,'z');
    cylinder(bench,black,s*947,870,0,21,194,10,'z');
    box(bench,slate,s*849,866,0,81,89,220,7);
    for(const z of [-68,68]) fastener(bench,s*890,865,z,11,'x',s);
    stripe(bench,ochre,s*621,854,366,25,35,4);
    for(const x of [480,702])fastener(bench,s*x,852,365,8);
  }

  // Hinged lid with two recessed tool cards and exposed transport hardware.
  const lid=group(root,'Hinged chest lid');
  plate(lid,moss,0,1194,-334,1636,527,68,52,'z',6);
  plate(lid,sage,0,1196,-297,1604,493,11,37);
  plate(lid,green,0,1196,-289,1580,469,10,31);
  box(lid,moss,0,1194,-277,26,454,25,4);
  for(const s of [-1,1]) {
    plate(lid,slate,s*392,1194,-282,721,416,12,15);
    plate(lid,moss,s*392,1194,-273,701,399,8,13);
    plate(lid,green,s*390,1194,-372,713,418,17,23,'z',3);
    plate(lid,moss,s*390,1194,-382,589,291,8,16);
    plate(lid,green,s*390,1194,-386,558,258,8,12);
    for(let j=-1;j<=1;j++)
      plate(lid,sage,s*390,1194+68*j,-395,477,28,14,11);
    for(const k of [-1,1]) {
      plate(lid,gun,s*764,1194+211*k,-332,119,111,89,25,'z',3);
      fastener(lid,s*758,1194+202*k,-287,11);
      fastener(lid,s*758,1194+202*k,-377,11,'z',-1);
      fastener(lid,s*72,1194+211*k,-380,10,'z',-1);
    }
    for(const z of [-370,-306]) {
      box(lid,slate,s*158,1472,z,31,48,13,2);
    }
    box(lid,gun,s*158,1479,-338,27,69,40,5);
    for(const x of [198,638]) {
      box(lid,gun,s*x,955,-272,115,68,14,3);
      cylinder(lid,slate,s*x,931,-265,24,164,12,'x');
      cylinder(lid,alloy,s*x,931,-265,26,83,12,'x');
      box(lid,gun,s*x,928,-228,88,12,64,3);
      fastener(lid,s*x,934,-215,9,'y');
      fastener(lid,s*x,975,-265,9);
    }
    bar(lid,gun,[s*796,1172,-286],[s*796,940,-104],22,25);
    box(lid,slate,s*796,935,-105,40,28,70,4);
    box(lid,slate,s*796,1172,-281,40,61,27,4);
    cylinder(lid,ochre,s*797,1054,-192,26,34,10,'x');
    fastener(lid,s*815,1054,-192,12,'x',s);
    stripe(lid,cream,s*592,1418,-283,18,22,3);
    for(let j=-1;j<=1;j++)
      box(lid,slate,s*779,1196+60*j,-282,14,32,7);
  }
  cylinder(lid,alloy,0,1508,-338,14,341,10,'x');
  cylinder(lid,black,0,1508,-338,21,239,10,'x');
  plate(lid,gun,0,1196,-379,84,278,23,12);
  stripe(lid,ochre,0,1196,-391,17,49,2);

  const tools=group(root,'Hanging combination spanners');
  for(const yy of [1085,1290]) {
    box(tools,slate,-386,yy,-256,632,47,27,6);
    box(tools,gun,-386,yy+19,-239,622,6,7);
  }
  for(let i=0;i<5;i++) {
    const x=-636+125*i, top=1376-i*14, foot=1048+i*8;
    const w=50-i*3, throat=w*.5;
    const pts=[[-w*.36,foot+29],[-w*.31,top-86],[-w*.82,top-62],[-w,top-34],
      [-w*.79,top-3],[-throat,top],[-throat,top-36],[-w*.16,top-48],
      [throat,top-40],[throat,top], [w*.82,top-6],[w,top-38],
      [w*.76,top-68],[w*.33,top-88],[w*.36,foot+28]];
    const r=w*.7;
    for(let k=0;k<=10;k++){
      const a=pi/3-k*(5*pi/3)/10;
      pts.push([r*Math.cos(a),foot+r*Math.sin(a)]);
    }
    for(const y of [1085,1290]) {
      box(tools,black,x,y,-233,w+12,28,21);
      for(const s of [-1,1])box(tools,ochre,x+s*(.38*w+4),y,-218,9,21,14);
    }
    profile(tools,i%2===0?bright:alloy,x,0,-212,pts,20,[arc(r*.61,10,0,foot)],'z',1.6);
    plate(tools,gun,x,(top+foot-50)/2,-201,w*.36,top-foot-150,4,6);
    box(tools,i<2?ochre:red,x,foot+64,-200,w*.69,14,5);
  }

  const rack=group(root,'Pliers, mallet and screwdrivers');
  box(rack,slate,386,1196,-254,648,68,31,4);
  box(rack,gun,386,1225,-237,640,8,8);
  for(let i=0;i<3;i++) {
    const x=126+89*i;
    box(rack,black,x,1197,-224,45,32,37);
    driver(rack,x,1209-i*11,-204,333-i*29,i===0?red:ochre);
    box(rack,gun,x,1190,-187,43,21,15,2);
  }
  const pliers=group(rack,'Combination pliers',444,1210,-209);
  box(pliers,black,0,-8,-25,131,43,22,3);
  for(const s of [-1,1]) {
    profile(pliers,alloy,0,0,8*s,[[s*12,2],[s*35,39],[s*27,126],[s*3,137],
      [s*3,70],[s*14,49],[-s*22,-10],[-s*49,-105],[-s*28,-111]],16);
    span(pliers,red,[s*25,-42,0],[s*56,-160,0],21,10,17);
    span(pliers,black,[s*52,-145,0],[s*57,-162,0],19);
  }
  cylinder(pliers,gun,0,0,0,33,39,10,'z');
  cylinder(pliers,bright,0,0,23,14,11,6,'z');
  const hammer=group(rack,'Dead blow mallet',630,1198,-206);
  box(hammer,gun,0,0,-26,57,50,19);
  box(hammer,ochre,0,-26,0,39,318,34,6);
  box(hammer,black,0,-113,0,54,153,47,7);
  box(hammer,gun,0,132,0,153,73,74,9);
  for(const s of [-1,1]) {
    cylinder(hammer,black,s*82,132,0,45,35,10,'x');
    cylinder(hammer,ochre,s*104,132,0,39,16,10,'x');
  }
  for(let i=-1;i<=1;i++)box(hammer,gun,0,-109+i*22,24,46,9,3);

  // Cast swivel vise and sliding tommy bar, at the edge of the bench.
  const vise=group(root,'Blue machinist vise',-614,922,137,0,.13);
  cylinder(vise,slate,0,11,0,142,22,12);
  cylinder(vise,blue,0,36,0,121,34,12,'y',92);
  for (const s of [-1,1]) for (const t of [-1,1])
    fastener(vise,s*93,22,t*83,12,'y');
  cylinder(vise,gun,0,55,0,91,10,12);
  box(vise,blue,0,103,-14,143,103,201,21);
  box(vise,slate,0,102,123,98,69,132,7);
  for(const s of [-1,1])box(vise,alloy,s*49,110,120,5,23,105);
  const jaw=[[-132,79],[-81,48],[19,58],[33,131],[36,190],[-60,190],[-69,151],[-128,134]];
  profile(vise,blue,0,0,-74,jaw.map(([z,y])=>[-z,y]),142,[],'x',5);
  box(vise,alloy,0,140,-174,143,18,78,4);
  box(vise,blue,0,120,158,144,132,86,15);
  for(const [z,s] of [[-57,1],[140,-1]]) {
    box(vise,blue,0,175,z,217,65,66,9);
    box(vise,gun,0,201,z,222,22,68,4);
    box(vise,bright,0,193,z+s*37,224,41,12,2);
    for(const x of [-81,81])cylinder(vise,slate,x,192,z+s*44,7,4,6,'z');
  }
  cylinder(vise,slate,0,106,197,40,52,12,'z');
  cylinder(vise,gun,0,106,227,31,42,12,'z');
  cylinder(vise,alloy,0,106,246,23,6,12,'z');
  span(vise,bright,[-76,55,233],[143,202,233],10);
  for(const [x,y] of [[-76,55],[143,202]]) cylinder(vise,gun,x,y,233,17,28,10,'z');
  for(const s of [-1,1]) {
    plate(vise,gun,s*73,108,-34,111,28,7,9,'x');
    for (const z of [-65,0]) fastener(vise,s*77,108,z,7,'x',s);
  }

  const work=group(root,'Nitrile pad and rule',1,922,57);
  plate(work,black,0,3,0,793,487,7,25,'y');
  plate(work,mat,0,8,0,771,466,4,21,'y');
  for(let j=0;j<6;j++) box(work,slate,0,10.5,-202+j*10,709,2,4);
  box(work,gun,0,11,205,728,3,29);
  for(let j=-24;j<=24;j++) {
    const d=j%4===0?21:11;
    box(work,cream,j*14.4,13,191+d/2,2,1.2,d);
  }

  const parts=group(root,'Transmission gears and socket wrench',0,932,57);
  function gear(x,z,n,r,thick,color) {
    const shape=[];
    for(let i=0;i<n;i++)for(const [ratio,k] of [[.84,0],[1,.16],[1,.57],[.84,.72]]) {
      const a=(i+k)*2*pi/n;
      shape.push([r*ratio*Math.cos(a),r*ratio*Math.sin(a)]);
    }
    const cuts=[arc(r*.202,12)];
    for(const [px,py] of arc(r*.525,5)) cuts.push(arc(r*.132,7,px,py));
    profile(parts,color,x,thick/2,z,shape,thick,cuts,'y');
    ring(parts,gun,x,thick+5,z,r*.321,r*.202,11);
    ring(parts,bright,x,thick+12,z,r*.283,r*.202,4);
  }
  gear(-197,-18,18,114,26,alloy);
  gear(-26,-47,12,65,23,brass);
  for(const [x,z] of [[220,-98],[282,-70],[209,-26],[280,-4]])
    ring(parts,alloy,x,12,z,29,14,24,6,'y',8);
  const ratchet=group(parts,'Ratchet',64,0,96,0,.18);
  box(ratchet,alloy,-10,17,0,306,23,38,6);
  cylinder(ratchet,alloy,-172,18,0,43,36,12);
  cylinder(ratchet,gun,-172,38,0,32,7,12);
  cylinder(ratchet,bright,-172,44,0,13,8,10);
  box(ratchet,red,125,18,0,209,36,51,10);
  for(const x of [32,186,202])box(ratchet,black,x,18,0,11,38,52,3);
  for(const s of [-1,1])box(ratchet,slate,102,36,s*11,94,3,5);

  const oil=group(root,'Pump oiler',595,922,-71,0,.78);
  cylinder(oil,gun,0,7,0,90,14,14);
  cylinder(oil,red,0,79,0,85,134,14,'y',77);
  cylinder(oil,cream,0,69,0,84,24,14,'y',82);
  cylinder(oil,red,0,166,0,77,41,14,'y',47);
  cylinder(oil,gun,0,192,0,46,15,12);
  cylinder(oil,brass,0,206,0,34,18,10);
  span(oil,brass,[0,210,0],[-84,303,0],12,8,8);
  span(oil,brass,[-83,302,0],[-163,337,0],8,8,5);
  span(oil,gun,[-144,329,0],[-175,342,0],9);
  for(const [a,b] of [[[67,48,0],[138,75,0]],[[138,75,0],[129,177,0]],[[129,177,0],[56,164,0]]])
    span(oil,red,a,b,15);
  bar(oil,gun,[21,204,0],[110,226,0],17,26);
  const spares=group(root,'Loose filter and washers',569,922,212);
  cylinder(spares,black,0,7,0,63,14,12);
  cylinder(spares,ochre,0,79,0,57,131,12);
  for(let i=0;i<12;i++) {
    const a=i*pi/6;
    box(spares,brass,56*Math.sin(a),78,56*Math.cos(a),6,126,5,0,0,a);
  }
  cylinder(spares,gun,0,143,0,61,12,12);
  cylinder(spares,alloy,0,150,0,42,7,10);
  cylinder(spares,recess,0,154,0,21,4,10);
  for(const [x,z] of [[104,18],[135,-42],[-95,-66]])
    ring(spares,brass,x,5,z,29,15,10);

  for(const unit of stack) {
    unit.updateWorldMatrix(true,true);
    const inverse = unit.matrixWorld.clone().invert();
    const byMaterial = new Map();
    unit.traverse(child=>{
      if(!child.isMesh)return;
      const source=child.geometry;
      const geom=source.index ? source.toNonIndexed() : source;
      geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,child.matrixWorld));
      geom.scale(.001,.001,.001);
      geom.clearGroups();
      if(!byMaterial.has(child.material))byMaterial.set(child.material,[]);
      byMaterial.get(child.material).push(geom);
    });
    unit.clear(); unit.position.multiplyScalar(.001);
    for(const [material,list] of byMaterial) {
      const mesh = new T.Mesh(mergeGeometries(list),material);
      mesh.name = unit.name + ' / ' + material.name;
      unit.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
