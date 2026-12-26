import * as T from 'three';

export const view = [.52, .61, 1];

// Equipment coordinates are in mm. A panel's local +Z is its working face.
export function createProp() {
  const root = new T.Group();
  root.name = 'Twin-scope field command console';
  const batches = new Map([[root, new Map()]]);
  const pi = Math.PI, tau = pi * 2;
  const finish = (name, color, roughness = .62, metalness = .14, power = 0) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness,
      emissive: power ? color : 0, emissiveIntensity: power});
  const shell = finish('Sage enamel', 0x738263);
  const mid = finish('Olive drab', 0x59674e);
  const rim = finish('Rubbed olive edges', 0x99a17c, .52);
  const shade = finish('Shaded olive', 0x3d493d);
  const armor = finish('Reinforced graphite', 0x2b3537, .57);
  const rubber = finish('Black elastomer', 0x1d2528, .87, 0);
  const slot = finish('Recess', 0x0e171b, .92, 0);
  const gun = finish('Anodized metal', 0x48565b, .44, .48);
  const steel = finish('Worn steel', 0x90a1a1, .35, .63);
  const light = finish('Nickel highlights', 0xcad3c7, .35, .66);
  const brass = finish('Warm alloy', 0xb39a68, .43, .48);
  const keys = finish('Graphite keycaps', 0x465156, .69, .04);
  const tan = finish('Khaki keycaps', 0xaea482, .72, .04);
  const bone = finish('Cream paint', 0xede3bf, .57, .06);
  const red = finish('Safety vermilion', 0xe5572e, .43, .17);
  const amber = finish('Saffron', 0xf9ae3d, .47, .11);
  const roller = finish('Amber phenolic', 0xf08e2f, .26, .15);
  const glass = finish('Polarized glass', 0x0c1a22, .27, .27);
  const reflection = finish('Glass sheen', 0x182931, .25, .22);
  const display = (name, color, level = .54) => finish(name, color, .57, .05, level);
  const green = display('Powered indicator', 0x79fbb7, .9);
  const status = display('Standby amber', 0xff7e23, .64);
  const ice = display('LCD ivory', 0xffedbd, .9);
  const mint = display('LCD turquoise', 0x65eedb, .78);
  const hot = display('LCD amber', 0xff9d2d, .67);
  const coral = display('LCD warning', 0xff5934, .78);
  const sea = display('Coastal chart', 0x092739, .31);
  const shelf = display('Tidal shelf', 0x195369, .32);
  const land = display('Contour lowlands', 0x277e80, .3);
  const hill = display('Contour highlands', 0x399986, .31);
  const chart = display('Chart lines', 0x63c0ae, .49);
  const night = display('Scope ground', 0x0b2d29, .23);
  const scope = display('Scope grid', 0x237763, .41);
  const phosphor = display('Scope trace', 0x80f997, .81);
  const sweep = [0x124135, 0x184d3a, 0x1c613f, 0x21794c, 0x309656, 0x54bc67]
    .map((c,i) => display('Sweep '+i, c, .42));

  function part(name, parent = root, x=0, y=0, z=0, rx=0, ry=0, rz=0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x/1000, y/1000, z/1000);
    g.rotation.set(rx, ry, rz);
    parent.add(g);
    batches.set(g,new Map());
    return g;
  }
  function tri(g, m, a, b, c) {
    const table = batches.get(g);
    if (!table.has(m)) table.set(m, []);
    table.get(m).push(...a, ...b, ...c);
  }
  function quad(g,m,a,b,c,d) {
    tri(g,m,a,b,c);
    tri(g,m,a,c,d);
  }
  function join(g,m,back,front) {
    for (let i=0;i<back.length;i++) {
      const j = (i+1) % back.length;
      quad(g,m,back[i],back[j],front[j],front[i]);
    }
  }
  function cap(g,m,pts) {
    for (let i=1;i<pts.length-1;i++) tri(g,m,pts[0],pts[i],pts[i+1]);
  }
  function cut(x,y,z,w,h,r=0,a=0) {
    const u=w/2, v=h/2, c=Math.cos(a), s=Math.sin(a);
    const points = r ? [[r-u,-v],[u-r,-v],[u,r-v],[u,v-r],[u-r,v],[r-u,v],[-u,v-r],[-u,r-v]] :
      [[-u,-v],[u,-v],[u,v],[-u,v]];
    return points.map(([i,j])=>[x+i*c-j*s,y+i*s+j*c,z]);
  }
  function tile(g,m,x,y,z,w,h,d,r=0,b=0,a=0) {
    const back = cut(x,y,z-d,w,h,r,a), edge = cut(x,y,z-b,w,h,r,a);
    join(g,m,back,edge);
    cap(g,m,back.reverse());
    if (b) {
      const face = cut(x,y,z,w-2*b,h-2*b,r ? Math.max(.6,r-.586*b) : 0,a);
      join(g,m,edge,face);
      cap(g,m,face);
    } else cap(g,m,edge);
  }
  function frame(g,m,x,y,z,w,h,d,r,t,b=0) {
    const outer = cut(x,y,z-d,w,h,r);
    const top = cut(x,y,z-b,w,h,r);
    const bevel = b ? cut(x,y,z,w-2*b,h-2*b,r-.586*b) : top;
    const inner = cut(x,y,z,w-2*t,h-2*t,Math.max(1,r-.586*t));
    const base = inner.map(([u,v])=>[u,v,z-d]);
    join(g,m,outer,top);
    if (b) join(g,m,top,bevel);
    join(g,m,bevel,inner);
    join(g,m,inner,base);
    join(g,m,base,outer);
  }
  function circle(x,y,z,r,n=20,a=0) {
    return Array.from({length:n},(_,i)=>[x+r*Math.cos(a+i*tau/n),y+r*Math.sin(a+i*tau/n),z]);
  }
  function disc(g,m,x,y,z,r,d,b=0,n=16) {
    const base=circle(x,y,z-d,r,n), edge=circle(x,y,z-b,r,n);
    const face=b ? circle(x,y,z,r-b,n) : edge;
    join(g,m,base,edge);
    if (b) join(g,m,edge,face);
    cap(g,m,base.reverse()); cap(g,m,face);
  }
  function ring(g,m,x,y,z,r,t,n=24,d=0) {
    const outer=circle(x,y,z,r,n), inner=circle(x,y,z,r-t,n);
    join(g,m,outer,inner);
    if(d) {
      join(g,m,circle(x,y,z-d,r,n),outer);
      join(g,m,inner,circle(x,y,z-d,r-t,n));
    }
  }
  function line(g,m,x,y,u,v,z,w) {
    const width = Math.hypot(u-x,v-y);
    quad(g,m,...cut((x+u)/2,(y+v)/2,z,width,w,0,Math.atan2(v-y,u-x)));
  }
  function patch(g,m,pts,z) {
    const shape=pts.map(([u,v])=>new T.Vector2(u,v));
    const faces=T.ShapeUtils.triangulateShape(shape,[]);
    for(const [a,b,c] of faces) tri(g,m,[...pts[a],z],[...pts[b],z],[...pts[c],z]);
  }
  function path(g,m,pts,z,w,closed=false) {
    for(let i=0;i<pts.length-1+Number(closed);i++)
      line(g,m,...pts[i],...pts[(i+1)%pts.length],z,w);
  }
  function rod(g,m,a,b,r,n=10) {
    const axis = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis);
    const disk = p => circle(0,0,0,r,n).map(v=>new T.Vector3(...v)
      .applyQuaternion(rotation).add(new T.Vector3(...p)).toArray());
    const one=disk(a), two=disk(b);
    join(g,m,one,two); cap(g,m,one.reverse()); cap(g,m,two);
  }
  function screw(g,x,y,z,r=4,m=steel) {
    disc(g,m,x,y,z+1.35,r,1.54,0,8);
    const a=(x+y)*.13;
    line(g,slot,x-.64*r*Math.cos(a),y-.64*r*Math.sin(a),x+.64*r*Math.cos(a),y+.64*r*Math.sin(a),z+1.47,r*.35);
  }
  const sides=[-1,1];

  // The two case halves share compression seals and chunky replaceable corner boots.
  const tub=part('Lower transport shell',root,0,0,0,-pi/2);
  tile(tub,rubber,0,0,26,776,427,17,32,4);
  tile(tub,shade,0,0,47,785,434,28,32,5);
  tile(tub,mid,0,0,114,790,438,80,31,5);
  tile(tub,rubber,0,0,118,794,442,10,32,2);
  tile(tub,shell,0,0,132,792,440,14,31,4);
  frame(tub,rim,0,0,134,768,416,3,25,5,1.4);
  tile(tub,shade,0,0,134,754,402,4,21,1);
  for (const s of sides) for(const f of sides) {
    const x=349*s,y=174*f;
    tile(tub,rubber,x,y,20,87,81,20,21,4);
    tile(tub,armor,x,y,53,103,101,37,30,7);
    tile(tub,shade,x,y,110,94,97,62,29,3);
    tile(tub,armor,x,y,140,106,104,35,33,6);
    tile(tub,gun,x,y,142,72,73,4,21,1.5);
    for (let i=-1;i<=1;i++) tile(tub,armor,x+i*15,y,145,9,48,4,2,1);
  }
  const fascia=part('Front lock rail',root,0,0,219);
  for(const s of sides) {
    const x=s*251;
    tile(fascia,shade,x,72,7,88,83,10,10,3);
    tile(fascia,armor,x,75,12,67,74,8,7,2);
    tile(fascia,gun,x,96,18,49,23,9,4,2);
    tile(fascia,steel,x,69,20,43,48,10,6,2);
    tile(fascia,gun,x,70,21,32,25,2,3);
    tile(fascia,light,x,52,23,38,9,5,2,1);
    rod(fascia,steel,[x-25,92,20],[x+25,92,20],5,8);
    for (const t of sides) screw(fascia,x+t*26,102,12,3);
    disc(fascia,rubber,s*172,75,6,22,7,2);
    disc(fascia,gun,s*172,75,11,16,6,1);
    for(let j=-1;j<=1;j++) line(fascia,slot,s*172-9,75+j*5,s*172+9,75+j*5,11.15,2.5);
    for(let i=0;i<3;i++) tile(fascia,shade,s*(300+i*10),78,4,5,45,5,1,1);
  }
  const handle=part('Floating grip with pivot brackets',root,0,0,219);
  for(const s of sides) {
    tile(handle,armor,s*106,73,12,49,65,14,8,2);
    for(const y of [50,96]) screw(handle,s*106,y,12);
    tile(handle,gun,s*106,73,30,37,34,20,5,3);
    tile(handle,rubber,s*106,73,66,25,29,42,6,3);
    rod(handle,steel,[s*84,73,25],[s*128,73,25],8);
  }
  tile(handle,armor,0,73,80,231,35,30,8,6);
  tile(handle,rubber,0,73,83,166,39,36,8,4);
  for(let i=-5;i<=5;i++) tile(handle,armor,i*13,73,84,5,31,3,1,1);
  for(const s of sides) tile(handle,brass,s*89,73,81,8,32,32,3,1);

  for(const s of sides) {
    const band=part(s>0?'Starboard cooling grille':'Service hatch',root,s*394,0,0,0,s*pi/2);
    tile(band,shade,0,72,6,232,75,8,10,2);
    tile(band,armor,0,72,9,208,60,5,7,1.5);
    for (const t of sides) for (const k of sides) screw(band,t*94,72+k*19,9,3);
    if(s>0) {
      tile(band,slot,0,72,10,168,48,2,4);
      for(let i=-5;i<=5;i++) tile(band,gun,i*14,72,15,8,44,6,1,1.5,-.18);
    } else {
      for(const x of [-57,0,57]) {
        disc(band,gun,x,72,14,24,6,2,8);
        disc(band,rubber,x,72,21,19,9,1);
        tile(band,keys,x,72,25,30,8,5,3,1);
      }
    }
  }
  const rear=part('Rear sealed connector panel',root,0,0,-218,0,pi);
  tile(rear,shade,0,72,6,358,71,8,8,2);
  tile(rear,armor,0,72,10,333,57,6,6,2);
  for(const s of sides) {
    for(let i=0;i<6;i++) tile(rear,shade,s*(202+17*i),76,10,11,64,12,3,2);
    for(const x of [32,93]) {
      disc(rear,brass,x*s,72,16,23,8,2,8);
      disc(rear,rubber,x*s,72,21,17,7,1);
      disc(rear,gun,x*s,72,23,13,3,1);
      for (const a of [0,tau/3,-tau/3]) disc(rear,slot,x*s+6*Math.sin(a),72+6*Math.cos(a),24,3,2,0,8);
    }
    for(const t of sides) screw(rear,150*s,72+t*15,10);
  }

  // Tilted lid, hinge knuckles, and a stiffened rear panel.
  const lid=part('Hinged display housing',root,0,139,-167,-.258);
  tile(lid,shade,0,190,0,781,336,50,30,6);
  tile(lid,mid,0,190,8,790,344,42,29,4);
  tile(lid,rubber,0,190,14,794,348,11,31,2);
  tile(lid,shell,0,190,24,790,344,10,30,3);
  frame(lid,rim,0,190,26,772,326,4,24,5,1);
  const panel=part('Vented lid spine',lid,0,0,-49,0,pi);
  tile(panel,mid,0,190,8,719,296,10,23,5);
  frame(panel,shade,0,190,14,681,262,7,19,11,3);
  tile(panel,shade,0,190,14,190,211,7,23,4);
  tile(panel,shell,0,190,18,170,190,6,19,3);
  tile(panel,armor,0,190,20,122,92,4,11,1);
  for(let j=-3;j<=3;j++) {
    tile(panel,slot,0,190+j*11,21,106,8,2,2);
    tile(panel,gun,0,192+j*11,25,106,5,5,1,1);
  }
  for(const s of sides) {
    for(let i=0;i<4;i++) {
      const x=s*(131+i*52);
      tile(panel,shell,x,190,22,30,213,17,10,6);
      tile(panel,rim,x,190,23,10,174,2,3);
    }
    for(const t of sides) screw(panel,63*s,190+t*76,18);
    for(let i=-1;i<=1;i++) tile(panel,brass,i*22,190+s*70,19,12,6,2,1);

    const x=231*s;
    tile(tub,armor,x,171,145,149,52,12,8,2);
    tile(lid,armor,x,36,30,70,44,9,5,3);
    rod(root,gun,[x-75,152,-167],[x+75,152,-167],12);
    rod(root,shell,[x-32,152,-167],[x+32,152,-167],21,12);
    for (const t of sides) {
      rod(root,armor,[x+t*36,152,-167],[x+t*69,152,-167],18,12);
      rod(root,steel,[x+t*32,152,-167],[x+t*36,152,-167],18,12);
      screw(lid,x+t*20,42,30,4);
    }
    for(const y of [62,318]) {
      tile(lid,armor,374*s,y,33,55,76,88,16,6);
      tile(lid,gun,377*s,y,35,30,54,5,7,2);
      for(let j=-1;j<=1;j++) tile(lid,armor,377*s,y+j*13,39,23,7,5,2,1);
      tile(panel,armor,350*s,y,13,77,63,16,15,4);
      screw(panel,337*s,y,13,6);
    }

    // The glass remains visible underneath the illuminated graphics.
    const monitor=part(s<0?'Navigation display':'Surveillance display',lid,s*179,201,24);
    tile(monitor,shade,0,0,6,355,254,9,13,3);
    tile(monitor,armor,0,0,11,346,245,8,11,3);
    frame(monitor,gun,0,8,16,337,210,8,8,8,3);
    tile(monitor,rubber,0,8,12,322,195,4,5);
    tile(monitor,glass,0,8,13,316,189,2,3);
    patch(monitor,reflection,[[-146,-85],[-88,-85],[1,101],[-57,101]],13.12);
    patch(monitor,reflection,[[-72,-85],[-63,-85],[26,101],[17,101]],13.12);
    for(const t of sides) {
      screw(monitor,t*159,116,11,3);
      screw(monitor,t*159,-110,11,3);
    }
    for(let j=0;j<5;j++) tile(monitor,j===4?tan:keys,48+j*19,-109,16,15,12,6,2,1.4);
    for(let i=0;i<7;i++) tile(monitor,slot,-131+i*9,-109,12,5,13,2,2);
    const strip=part('Display pilot lights',monitor);
    strip.userData.powered=true;
    tile(strip,green,-49,-109,12,13,4,2,1);
    tile(strip,green,-32,-109,12,7,4,2,1);
    tile(monitor,brass,0,116,12,42,4,2,1);
    const graphics=part(s<0?'Topographic plot':'Search scope',monitor,0,8,0);
    graphics.userData.powered=true;
    if (s<0) drawChart(graphics);
    else drawScope(graphics);
  }
  tile(lid,shade,0,339,46,700,15,24,6,3);
  tile(lid,rim,0,339,47,676,5,3,1);
  tile(lid,shade,0,52,27,305,30,4,7,1);
  for(let j=-1;j<=1;j++) tile(lid,slot,0,52+7*j,28,236,4,2,1);
  for(const s of sides) screw(lid,138*s,52,27);

  function drawChart(g) {
    quad(g,sea,...cut(0,0,13.5,315,188));
    const coast=[[-157,93], [52,93], [46,79], [18,74], [9,52], [32,42], [49,48],
      [72,32], [65,9], [23,-5], [15,-23], [-12,-18],[-55,-37],[-91,-31],[-96,-47],
      [-72,-63],[-86,-93],[-157,-93]];
    const inland=coast.map(([x,y])=>[x===-157?x:x-12,y===93||y===-93?y:y+6]);
    patch(g,shelf,coast,13.7);
    patch(g,land,inland,13.8);
    path(g,chart,inland.slice(1,-1),13.9,1.8);
    const contours=[[-151,7],[-132,36],[-93,41],[-78,67],[-52,78],[-22,61],[-35,38],
      [-8,26],[-3,11],[-24,-2],[-54,7],[-87,-16],[-125,-14]];
    patch(g,hill,contours,14);
    for(let j=0;j<4;j++) {
      const loop=contours.map(([x,y])=>[-72+(x+72)*(1-j*.203),25+(y-25)*(1-j*.203)]);
      path(g,chart,loop,14.15,1.3,true);
    }
    const isle=[[46,-93],[59,-62],[83,-49],[92,-22],[131,-29],[157,-5],[157,-93]];
    patch(g,shelf,isle,13.7);
    const island=[[63,-93],[73,-71],[91,-58],[101,-34],[133,-38],[157,-19],[157,-93]];
    patch(g,land,island,13.8);
    path(g,chart,island,13.9,1.6);
    patch(g,hill,[[71,61],[86,72],[107,62],[108,44],[91,38]],13.9);
    for(let i=-4;i<=4;i++) line(g,shelf,i*32,-92,i*32,93,14.24,.72);
    for(let i=-2;i<=2;i++) line(g,shelf,-156,i*32,156,i*32,14.24,.72);
    const points=[[-114,-53],[-74,-4],[-11,15],[41,7],[100,55]];
    for(let j=1;j<points.length;j++) {
      const [x,y]=points[j-1], [u,v]=points[j];
      const n=Math.round(Math.hypot(u-x,v-y)/13);
      for(let i=0;i<n;i++) {
        const step=t=>[x+t*(u-x)/n,y+t*(v-y)/n];
        line(g,ice,...step(i+.1),...step(i+.78),14.55,3);
      }
    }
    points.forEach(([x,y],i)=>{
      ring(g,sea,x,y,14.75,10,9,12);
      ring(g,i===4?coral:hot,x,y,14.94,7.5,6.8,12);
    });
    ring(g,ice,100,55,15,16,2);
    for (const s of sides) for(const t of sides) {
      path(g,mint,[[100+12*s,55+22*t],[100+22*s,55+22*t],[100+22*s,55+12*t]],15,2);
    }
    patch(g,ice,[[-121,-69],[-115,-38],[-92,-58],[-110,-57]],15.1);
    line(g,sea,-132,74,-53,74,14.6,21);
    for(let j=0;j<6;j++) line(g,j===5?hot:mint,-126+j*12,73,-118+j*12,73,14.8,7);
    line(g,ice,12,-76,58,-76,14.6,3);
    for(let j=0;j<4;j++) line(g,ice,12+j*15,-80,12+j*15,-70,14.7,2);
  }

  function drawScope(g) {
    quad(g,night,...cut(0,0,13.5,315,188));
    const x=-41;
    for(let j=0;j<6;j++) {
      const a=.15+j*.18, b=a+.18;
      tri(g,sweep[j],[x,0,13.8],[x+81*Math.cos(a),81*Math.sin(a),13.8],
        [x+81*Math.cos(b),81*Math.sin(b),13.8]);
    }
    for(let j=0;j<8;j++) {
      const a=j*pi/4;
      line(g,scope,x,0,x+85*Math.cos(a),85*Math.sin(a),14,.97);
    }
    for(let r=20;r<=80;r+=20) ring(g,r===80?mint:scope,x,0,14.12,r,1.6,48);
    for(let j=0;j<36;j++) {
      const c=Math.cos(j*tau/36), s=Math.sin(j*tau/36);
      const r=j%3?84:88;
      line(g,phosphor,x+78*c,78*s,x+r*c,r*s,14.3,1.55);
    }
    line(g,phosphor,x,0,x+27,76,14.4,2.7);
    for (const [u,v,r] of [[-36,25,5],[33,41,6],[51,23,4],[-14,-41,4],[-52,-30,3],[16,-12,3]])
      quad(g,phosphor,...cut(x+u,v,14.58,r*1.6,r*1.6,0,pi/4));
    ring(g,coral,x-36,25,14.66,12,2.6,16);
    ring(g,ice,x,0,14.75,5,4,10);
    for(let j=0;j<11;j++) line(g,j>7?hot:scope,-143,-62+j*12,-134,-62+j*12,14,7);
    line(g,scope,59,-81,59,81,14,2);
    for(let j=0;j<4;j++) {
      const y=65-j*28;
      quad(g,j===1?coral:mint,...cut(78,y,14,8,8,0,pi/4));
      line(g,chart,94,y+4,142,y+4,14,3);
      line(g,j===1?hot:phosphor,94,y-4,108+[22,31,8,16][j],y-4,14,4);
    }
    for(let i=0;i<11;i++) line(g,i===7?hot:scope,74+i*7,-71,74+i*7,-68+[8,10,23,13,6,16,18,31,9,11,10][i],14,4);
    line(g,mint,70,-75,148,-75,14,2);
  }

  // Recessed keyboard, palm rail and service screws.
  const deck=part('Operator deck',tub,0,0,134);
  tile(deck,mid,0,-32,5,584,313,6,17,2);
  for(const s of sides) {
    for(const y of [111,-175]) screw(deck,s*277,y,5);
    tile(deck,mid,327*s,-2,5,67,226,6,8,2);
    for(const y of [98,-102]) screw(deck,327*s,y,5);
  }
  const board=part('Rugged keyboard',deck,-60,-55,5);
  tile(board,armor,0,0,6,330,184,7,9,3);
  tile(board,slot,0,0,7,316,169,3,6);
  for(let row=0;row<6;row++) {
    const y=67.5-row*27;
    for(let i=0;i<12;i++) {
      if(row===5 && i>=3 && i<=8) continue;
      const x=(i-5.5)*26;
      const color=row===0 ? (i===0 ? red : (i>=9 ? tan : gun)) :
        (i===0||i===11||row===5 ? (i===11&&row===3?amber:tan) : keys);
      tile(board,color,x,y,17,23,23,11,0,3);
      if(i>0&&i<11&&row<5) {
        line(board,row===0?bone:steel,x-5,y+3,x+1,y+3,17.12,2);
        if((row+i*3)%5===0) line(board,steel,x-5,y-1,x+4,y-1,17.12,1.2);
      } else line(board,armor,x-4,y,x+4,y,17.12,2);
    }
  }
  tile(board,keys,0,-67.5,17,153,23,11,3,2.5);
  tile(deck,rubber,-60,-165,13,320,24,10,8,4);
  for(let j=-8;j<=8;j++) tile(deck,armor,-60+j*16,-165,14,11,11,2,1,1);

  const ball=part('Trackball and cursor paddles',deck,195,-57,5);
  tile(ball,shade,0,-12,5,158,199,6,12,2);
  disc(ball,armor,0,0,11,68,7,3,28);
  disc(ball,steel,0,0,14,56,5,2,28);
  disc(ball,rubber,0,0,20,50,7,3,28);
  disc(ball,slot,0,0,21,44,3,1,28);
  const geom=new T.IcosahedronGeometry(41,3);
  const vertices=geom.getAttribute('position');
  for(let i=0;i<vertices.count;i+=3) {
    const coords=j=>[vertices.getX(j),vertices.getY(j),vertices.getZ(j)+16];
    tri(ball,roller,coords(i),coords(i+1),coords(i+2));
  }
  geom.dispose();
  for(let i=0;i<24;i++) {
    const a=i*pi/12, c=Math.cos(a), s=Math.sin(a);
    line(ball,i%6?steel:amber,58*c,58*s,64*c,64*s,11.1,i%6?1.8:4);
  }
  for(const t of sides) {
    tile(ball,rubber,t*34,-88,8,65,34,5,5,2);
    tile(ball,t>0?tan:keys,t*34,-88,17,58,27,10,5,3);
    for(let j=-1;j<=1;j++) line(ball,t>0?gun:steel,t*34+7*j,-92,t*34+7*j,-84,17.12,1.8);
    screw(ball,t*65,62,5,3);
  }

  function selector(g,x,y,z,r,a) {
    disc(g,rubber,x,y,z+4,r+6,5,1);
    disc(g,gun,x,y,z+17,r,14,2);
    disc(g,armor,x,y,z+25,r-2,9,2);
    line(g,bone,x,y,x+(r-5)*Math.sin(a),y+(r-5)*Math.cos(a),z+25.2,3);
    for(let j=-4;j<=4;j++) {
      const b=j*.5, c=Math.sin(b), s=Math.cos(b);
      line(g,j===0?amber:bone,x+(r+1)*c,y+(r+1)*s,x+(r+5)*c,y+(r+5)*s,z+4.15,2);
    }
  }
  const mode=part('Mode control bank',deck,-257,-7,5);
  tile(mode,shade,0,0,4,54,292,5,9,2);
  selector(mode,0,114,4,18,.53);
  selector(mode,0,53,4,18,-.99);
  for(let i=0;i<5;i++) {
    const y=5-i*30;
    tile(mode,slot,0,y,8,39,26,5,3,1);
    tile(mode,i===4?red:i===0?amber:keys,0,y,16,32,21,9,2,2);
    line(mode,i%2?tan:armor,-6,y,6,y,16.12,3);
  }
  const statusBar=part('Function strip',deck,-60,80,5);
  tile(statusBar,shade,0,0,4,331,75,6,9,2);
  tile(statusBar,armor,-81,0,7,147,54,5,5,1);
  for(let i=0;i<12;i++) {
    const x=-141+11*i;
    tile(statusBar,slot,x,0,8,8,35,2,1);
    tile(statusBar,i<7?green:i<9?amber:i===9?red:gun,x,0,9,6,28,2,1);
  }
  for(let i=0;i<4;i++) {
    const x=19+39*i;
    tile(statusBar,rubber,x,0,8,36,49,5,4,2);
    tile(statusBar,i===3?red:tan,x,0,16,30,42,10,4,2);
    for(let j=-1;j<=1;j++) line(statusBar,shade,x-8,j*4-8,x+8,j*4-8,16.16,1.8);
  }
  const control=part('Screen power and tuning',deck,195,80,5);
  tile(control,shade,0,0,5,158,76,7,8,2);
  selector(control,-39,0,5,24,.6);
  tile(control,brass,35,0,9,57,65,6,5,1);
  tile(control,rubber,35,0,13,46,56,5,4,1);
  const rocker=part('Display master rocker',control,35,0,16,.29);
  tile(rocker,red,0,0,6,34,47,15,5,2);
  line(rocker,bone,-7,-13,7,-13,6.1,3);
  ring(rocker,bone,0,9,6.1,5,2,12);

  // Offset safety rails leave room to grasp the toggle levers.
  for(const s of sides) {
    const bank=part(s<0?'Guarded toggles':'Trim controls',deck,327*s,0,5);
    tile(bank,shade,0,0,4,57,172,5,6,2);
    for(let j=-1;j<=1;j++) {
      const y=55*j;
      if(s>0) selector(bank,0,y,4,18,.5-j);
      else {
        disc(bank,rubber,0,y,7,17,4,1,12);
        disc(bank,steel,0,y,12,12,6,1,6);
        const tilt=j===0?-1:1;
        rod(bank,light,[0,y,11],[0,y+10*tilt,33],4,8);
        rod(bank,j===0?red:armor,[0,y+7*tilt,27],[0,y+13*tilt,40],7,8);
      }
    }
    if(s<0) for(const k of sides) {
      const x=23*k;
      rod(bank,steel,[x,-77,34],[x,77,34],4,8);
      for(const t of sides) rod(bank,steel,[x,t*75,3],[x,t*75,35],4,8);
    }
  }

  // Small interruptions in the painted edges expose the alloy undercoat.
  for(const [g,x,y,z,w] of [[lid,-241,68,24,23],[lid,173,49,24,14],[lid,-85,340,47,26],
      [lid,226,338,47,18],[lid,298,69,24,13],[deck,-201,120,5,16],[deck,138,-179,5,18],
      [deck,83,-184,5,21],[fascia,133,95,0,13],[fascia,-215,50,0,12]]) {
    patch(g,light,[[x,y],[x+w*.62,y+1.5],[x+w,y+.6],[x+w*.31,y-1.5]],z+.19);
  }

  // Batch by part and finish. A face-aligned projection gives even scale on
  // the sidewalls as well as the front panels, including small chamfer faces.
  for (const [group,table] of batches) for (const [material,coords] of table) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(coords.map(v=>v*.001),3));
    geometry.computeVertexNormals();
    const normals=geometry.getAttribute('normal');
    const uv=[];
    for(let j=0;j<normals.count;j++) {
      const x=Math.abs(normals.getX(j)), y=Math.abs(normals.getY(j)), z=Math.abs(normals.getZ(j));
      const u=x>z&&x>y?2:0, v=y>z&&y>=x?2:1;
      uv.push(coords[j*3+u]/128,coords[j*3+v]/128);
    }
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mesh=new T.Mesh(geometry,material);
    mesh.name=group.name+' / '+material.name;
    group.add(mesh);
  }
  return root;
}

export function setState(root,active) {
  root.traverse(part=>{
    if(part.userData.powered) part.position.z=active ? -.006 : 0;
  });
  root.getObjectByName('Display master rocker').rotation.x=active ? -.29 : .29;
}
