import * as T from 'three';

export const view = [.54, .71, 1];
const OPEN = -.293;
const mm = .001;
const halfPi = Math.PI / 2;

export function setState(root, active) {
  const lid = root.getObjectByName('Display hinge');
  lid.rotation.x = active ? halfPi : OPEN;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Field terminal';
  const batches = new Map();
  const finish = (name, color, metalness = .1, roughness = .65, glow = 0) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness,
      emissive: glow ? color : 0, emissiveIntensity: glow });
  const olive = finish('Sage powder coat', 0x777d57, .26, .58);
  const forest = finish('Deep olive', 0x454f3e, .29);
  const honey = finish('Weathered khaki', 0xbba170, .33, .55);
  const brass = finish('Dark anodized bronze', 0x806d49, .6, .45);
  const edge = finish('Exposed aluminium', 0xb9b9a9, .78, .34);
  const steel = finish('Brushed titanium', 0x6b7878, .68, .48);
  const charcoal = finish('Gunmetal', 0x303b42, .55, .45);
  const dark = finish('Rubber', 0x202727, .02, .81);
  const grip = finish('Charcoal thermoplastic', 0x333d3b, .09, .71);
  const black = finish('Gasket', 0x10191b, 0, .8);
  const white = finish('Ivory print', 0xefe4c3);
  const key = finish('Keycaps', 0x384344);
  const accent = finish('Safety orange', 0xe77930, .17);
  const mint = finish('Activity LED', 0x66efb1, 0, .35, .65);
  const amber = finish('Amber indicator', 0xffae47, .05, .42, .65);
  const lens = finish('Coated optics', 0x33566d, .5, .18);
  const screen = finish('Polarized bezel', 0x102126, .35, .23);

  // Shapes are drafted in mm. Bake facets into one mesh per assembly and finish.
  const assembly = (name, parent = root, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const group = new T.Group();
    group.name = name;
    group.position.set(x * mm, y * mm, z * mm);
    group.rotation.set(rx, ry, rz);
    parent.add(group);
    batches.set(group, new Map());
    return group;
  };
  function triangle(group, mat, a, b, c) {
    const bucket = batches.get(group);
    if (!bucket.has(mat)) bucket.set(mat, []);
    bucket.get(mat).push(...a, ...b, ...c);
  }
  function ring(x, y, w, h, c, angle = 0) {
    const r = w / 2, t = h / 2;
    c = Math.min(c, r * .98, t * .98);
    const pts = c > 0 ? [[-r+c,-t],[r-c,-t],[r,-t+c],[r,t-c],[r-c,t],[-r+c,t],[-r,t-c],[-r,-t+c]]
                      : [[-r,-t],[r,-t],[r,t],[-r,t]];
    const s = Math.sin(angle), k = Math.cos(angle);
    return pts.map(([u,v]) => [x + k*u - s*v, y + s*u + k*v]);
  }
  const circle = (x,y,r,n,angle=0) => Array.from({ length:n }, (_,i) => {
    const a = Math.PI*2*i/n + angle;
    return [x+r*Math.cos(a), y+r*Math.sin(a)];
  });
  const layer = (loop, z) => loop.map(([x,y]) => [x,y,z]);
  function cap(g, m, loop, reverse = false) {
    for (let j = 2; j < loop.length; j++)
      triangle(g, m, loop[0], loop[j - (reverse ? 0 : 1)], loop[j - (reverse ? 1 : 0)]);
  }
  function walls(g, m, lo, hi) {
    for (let i = 0; i < lo.length; i++) {
      const j = (i+1) % lo.length;
      triangle(g, m, lo[i], lo[j], hi[j]);
      triangle(g, m, lo[i], hi[j], hi[i]);
    }
  }
  function solid(g, m, layers) {
    cap(g,m,layers[0],true);
    for (let i = 1; i < layers.length; i++) walls(g,m,layers[i-1],layers[i]);
    cap(g,m,layers.at(-1));
  }
  function panel(g,m,x,y,z,w,h,d,c=0,b=0,a=0) {
    const lo = z - d/2, hi = z + d/2;
    const outer = ring(x,y,w,h,c,a);
    if (b > 0) {
      b = Math.min(b, d*.45, w*.32, h*.32);
      const inner = ring(x,y,w-2*b,h-2*b,c*.72,a);
      solid(g,m,[layer(inner,lo),layer(outer,lo+b),layer(outer,hi-b),layer(inner,hi)]);
    } else solid(g,m,[layer(outer,lo),layer(outer,hi)]);
  }
  function cylinder(g,m,x,y,z,r,d,n=12) {
    const pts = circle(x,y,r,n);
    solid(g,m,[layer(pts,z-d/2),layer(pts,z+d/2)]);
  }
  function ink(g,m,x,y,z,w,h,a=0) {
    cap(g,m,layer(ring(x,y,w,h,0,a),z));
  }
  function dot(g,m,x,y,z,r,n=10) {
    cap(g,m,layer(circle(x,y,r,n),z));
  }
  function shape(g,m,points,z,d=0) {
    const p = points.map(([x,y]) => new T.Vector2(x,y));
    if (T.ShapeUtils.isClockWise(p)) p.reverse();
    const xy = p.map(v => v.toArray()), hi = layer(xy,z), lo = layer(xy,z-d);
    for (const [i,j,k] of T.ShapeUtils.triangulateShape(p,[])) {
      triangle(g,m,hi[i],hi[j],hi[k]);
      if (d) triangle(g,m,lo[i],lo[k],lo[j]);
    }
    if (d) walls(g,m,lo,hi);
  }
  function stroke(g,m,pts,z,w) {
    const sides = pts.map(([x,y],i) => {
      const [a,b] = pts[Math.max(0,i-1)], [c,d] = pts[Math.min(pts.length-1,i+1)];
      const l = Math.hypot(c-a,d-b), dx = (b-d)*w*.5/l, dy = (c-a)*w*.5/l;
      return [[x-dx,y-dy,z],[x+dx,y+dy,z]];
    });
    for (let i=1;i<sides.length;i++) {
      const [a,b]=sides[i-1], [c,d]=sides[i];
      triangle(g,m,a,c,d);
      triangle(g,m,a,d,b);
    }
  }
  function bolt(g,x,y,z,r=2.8) {
    dot(g,black,x,y,z+.06,r+1,10);
    cylinder(g,steel,x,y,z+.35,r,.82,8);
    dot(g,black,x,y,z+.82,r*.49,6);
  }

  // Upper deck faces +Y. Its second coordinate runs from the handle to the hinge.
  const base = assembly('Magnesium chassis',root,0,0,0,-halfPi);
  panel(base,forest,0,0,12,385,265,16,19,3.5);
  panel(base,charcoal,0,0,24,391,270,18,17,2);
  panel(base,olive,0,0,32,392,271,8,18,1.6);
  panel(base,black,0,0,36,390,270,3,18,.6);
  panel(base,olive,0,0,39.3,388,267,5.2,18,1.3);
  panel(base,forest,0,0,41.8,377,259,1.1,17,.45);
  panel(base,olive,0,0,42.3,373,255,1.3,15,.5);
  const boots = assembly('Shock mounts',base);
  const axisHeight = 52.95;
  const screenHinge = assembly('Display hinge',root,0,axisHeight,-126,OPEN);
  for (const side of [-1,1]) {
    // Boot geometry wraps the chamfer on both the upper and lower case.
    for (const end of [-1,1]) {
      panel(boots,dark,side*164,end*105,3.5,43,36,7,8,2);
      const outline = [[143,123],[172,123],[182,113],[182,83],[201,83],[201,118],[178,141],[143,141]];
      const footprint = outline.map(([u,v])=>[u*side,v*end]);
      shape(boots,dark,footprint,44.35,40);
      shape(boots,grip,[[145,130],[173,130],[190,113],[190,85],[198,85],[198,116],[176,138],[145,138]].map(([u,v])=>[u*side,v*end]),44.6,4.9);
      bolt(boots,side*184,end*121,44.6,2.35);
      for(const [x,y,w,h] of [[161,134,29,7],[194,99,7,26]]) {
        panel(boots,dark,side*x,end*y,45.27,w,h,2.64,1.8,.58);
      }
      for (let k = 0; k < 3; k++) {
        panel(boots,grip,side*199.6,end*(91+8*k),24,5.5,4,31,1,.7);
        panel(boots,grip,side*(151+8*k),end*139.6,24,4,5.5,31,1,.7);
      }
    }
    const axis = assembly('Clutch pin',root,side*126,axisHeight,-126,0,side*halfPi);
    cylinder(axis,steel,0,0,0,8.8,90,16);
    for (const u of [-33,33]) {
      const x = side*(126+u);
      panel(base,forest,x,123,42,23,23,5.1,4,1.4);
      cylinder(axis,dark,0,0,u,11,20,16);
      cylinder(axis,steel,0,0,u+9,11.2,2.2,16);
      bolt(base,x,114,44.55,2.1);
    }
    cylinder(axis,forest,0,0,0,11.25,43,16);
    cylinder(axis,honey,0,0,-18,11.55,3.5,16);
    cylinder(axis,honey,0,0,18,11.55,3.5,16);
    dot(axis,black,0,0,45.1,6,8);
    dot(axis,edge,0,0,45.2,3,6);
    panel(screenHinge,forest,side*126,11,-2,40,20,13,4,1.4);
  }
  panel(base,dark,0,125,41.5,154,20,7,6,1.5);
  panel(base,grip,0,125,44.5,140,13,2.3,4,.85);
  for (let i=-9;i<=9;i++) ink(base,black,i*6.6,125,45.72,3.9,7.9);
  const vent = assembly('Exhaust',root,0,22,-135,0,Math.PI);
  panel(vent,black,0,0,.45,224,21,2.65,3,.75);
  for(let i=-12;i<=12;i++) panel(vent,grip,i*7,0,1.95,3.2,19,2.4,.85,.6,-.24);
  for(const s of [-1,1]) bolt(vent,s*101,0,1.8,3);
  // Side access doors, sealed sockets and cooling vents.
  for (const s of [-1,1]) {
    const flank = assembly('Interface bay',root,s*195.5,22,0,0,s*halfPi);
    panel(flank,black,0,0,.25,159,22,2.2,3,.45);
    panel(flank,forest,-47,0,1,63,19.8,4,2,1);
    panel(flank,grip,-47,0,3.1,44,14.5,2.6,2,.7);
    panel(flank,steel,-62,0,4.6,6,9,1.6,1,.45);
    for (let i=0;i<5;i++) ink(flank,dark,-51+i*4,0,4.5,1.7,9);
    for (const x of [-73,-21]) bolt(flank,x,0,3,1.95);
    panel(flank,steel,9,0,1.6,40,16,2.9,2,.6);
    for (let i=0;i<2;i++) {
      const x = i*18;
      panel(flank,black,x,0,3,15,8,1.4,1);
      ink(flank,i?accent:lens,x,1.4,3.74,12,2.45);
    }
    panel(flank,olive,55,0,2,46,20,4,3,.95);
    for (let i=0;i<7;i++) ink(flank,black,38+i*5.6,0,4.1,3.6,14,-.18);
  }
  const underside = assembly('Battery tray',root,0,4,0,halfPi);
  panel(underside,charcoal,0,0,.25,278,232,2.5,15,1);
  panel(underside,forest,0,-66,2,258,80,2.1,6,.7);
  for (const s of [-1,1]) {
    for (const t of [-1,1]) bolt(underside,s*130,t*101,1.5);
    for (let i=0;i<10;i++) ink(underside,black,s*(55+i*7),57,1.65,4,60);
  }

  const handle = assembly('Folding carry grip',base);
  const nose = assembly('Latch rail',root,0,22,135.5);
  panel(nose,dark,0,0,1,103,18,4,3,.8);
  panel(nose,forest,0,0,3.1,92,14,2,3,.6);
  for (let i=-4;i<=4;i++) ink(nose,black,6*i,0,4.2,3,8);
  for (const s of [-1,1]) {
    panel(nose,forest,s*69,0,2,37,32,14,6,2.8);
    panel(nose,grip,s*69,0,8,27,24,8,5,2);
    panel(handle,steel,s*69,-161,22,16,42,15,4,2);
    panel(handle,honey,s*69,-176,22,19,30,22,4,2);
    bolt(handle,s*69,-173,33,3.6);
    panel(nose,black,s*112,0,1.3,44,29,5,5,.8);
    panel(nose,honey,s*112,0,4,38,24,5,3,1);
    panel(nose,charcoal,s*112,1,7,27,19,5,3,1.45);
    panel(nose,accent,s*112,-6,9.3,22,3.4,2.2,1,.45);
    for(let i=0;i<3;i++) ink(nose,black,s*112,3.4*i-2,9.65,18,1.6);
    for (const t of [-1,1]) bolt(nose,s*112+t*16,0,6.5,1.75);
  }
  panel(handle,dark,0,-183,22,132,23,23,5,3.6);
  panel(handle,grip,0,-184,22,94,23,24,4,3);
  for(let i=-5;i<=5;i++) panel(handle,dark,i*8,-184,22,3,24.3,24.9,1,.7);
  for(const s of [-1,1]) panel(handle,accent,s*54,-183,22,4,24,24,1.3,.85);

  // Sculpted, staggered keycaps and individual molded legends.
  const keyboard = assembly('Sealed keyboard',base);
  panel(keyboard,forest,0,27,43.05,328,153,1.2,7,.35);
  panel(keyboard,black,0,27,43.6,323,148,1,5,.3);
  function keycap(x,y,w,h,mat,index,arrow=null) {
    const capZ = 47.05;
    solid(keyboard,mat,[
      layer(ring(x,y,w,h,1.6),43.9),
      layer(ring(x,y,w,h,1.6),44.9),
      layer(ring(x,y+.5,w-3.1,h-2.8,1.4),capZ)
    ]);
    const glyph = mat === honey ? black : white;
    if (arrow !== null) {
      const points = [[-4,-1],[0,3],[4,-1]].map(([u,v]) =>
        [x+u*Math.cos(arrow)-v*Math.sin(arrow),y+u*Math.sin(arrow)+v*Math.cos(arrow)]);
      stroke(keyboard,white,points,capZ+.08,2);
    } else if (w > 65) {
      ink(keyboard,steel,x,y-4,capZ+.08,29,1.4);
    } else if (w > 24) {
      ink(keyboard,glyph,x-2,y+1.4,capZ+.08,9,1.35);
      ink(keyboard,glyph,x-5.65,y-.7,capZ+.08,1.7,2.65);
    } else {
      const px=x-w*.17, py=y+h*.12;
      ink(keyboard,glyph,px,py,capZ+.08,3+(index%3),1.25);
      if (index%4!==1) ink(keyboard,glyph,px+(index%2 ? -1.3 : 1.3),py+1.94,capZ+.08,1.2,2.35);
      if (index%5===1) dot(keyboard,steel,x+3,y-2.9,capZ+.08,1.2,6);
    }
  }
  for (let i=0;i<16;i++) {
    const x=(i-7.5)*19.5 + (Math.floor(i/4)-1.5)*2.9;
    keycap(x,89,17.2,15,i===0 ? accent : i>12 ? forest : grip,i);
  }
  const rows = [
    [...Array(13).fill(1),2],
    [1.5,...Array(12).fill(1),1.5],
    [1.8,...Array(11).fill(1),2.2],
    [1.25,...Array(10).fill(1),1.75,1,1],
    [1.25,1,1.25,5.25,1.25,1,1,1,1,1]
  ];
  rows.forEach((row,j)=>{
    let left = -157.5;
    row.forEach((units,i)=>{
      const w=units*21;
      const arrow = j===3 && i===row.length-2 ? 0 : j===4 && i>=row.length-3 ?
        [halfPi,Math.PI,-halfPi][i-row.length+3] : null;
      const mat=j===2 && i===row.length-1 ? honey :
        arrow !== null ? steel :
        (units>1 && units<=2.5 || j===4 && units<5) ? grip : key;
      keycap(left+w*.5,66-25*j,w-2.1,21.8,mat,i+3*j,arrow);
      left+=w;
    });
  });
  const palm = assembly('Palm rests and pointing pad', base);
  panel(palm,forest,0,-85.5,43.1,114,68,1.3,5,.5);
  panel(palm,black,0,-85.5,43.8,109,64,1.2,4,.4);
  panel(palm,steel,0,-77.8,44.4,104,45.5,1.1,3,.4);
  panel(palm,grip,0,-77.8,45,101,42.5,1,2,.2);
  ink(palm,steel,41,-77,45.6,1.1,35);
  for (const s of [-1,1]) {
    panel(palm,key,s*26,-109,44.9,49.5,11,2.6,2,.85);
    ink(palm,steel,s*26,-107.8,46.3,21,1.1);
    panel(palm,forest,s*175.1,26,43.1,17,143,1.1,4,.35);
    panel(palm,grip,s*175.1,26,43.65,13,138,1.15,3,.42);
    for (let i=0;i<21;i++) ink(palm,black,s*175.1,-34+i*6,44.28,9.5,3.6);
    for(const y of [-109,-58,102]) bolt(palm,s*(y===-109?127:172),y,42.96);
    panel(palm,forest,s*110,-80,42.97,88,44,1.25,5,.48);
    panel(palm,olive,s*110,-80,43.6,84,40,1.15,4,.46);
    for(let i=-3;i<=3;i++) {
      ink(palm,forest,s*(110+i*9),-80,44.24,1.5,32,-s*.38);
    }
  }
  panel(palm,dark,-108,-112,43.3,75,12,1.65,3,.45);
  for(let i=0;i<5;i++) ink(palm,[mint,mint,steel,amber,steel][i],-134+i*13,-112,44.23,7,3);
  cylinder(palm,black,156,-66,43.7,8.8,1.6,12);
  cylinder(palm,grip,156,-66,44.65,6.65,1.1,12);
  dot(palm,mint,156,-66,45.27,3.15,12);
  dot(palm,dark,156,-66,45.34,1.6,12);
  for (let i=0;i<3;i++) ink(palm,honey,90+i*9,-110,43.04,4.5,10,-.35);

  // Recessed display, clamshell gasket and sacrificial corner guards.
  const lid = assembly('Display enclosure', screenHinge);
  panel(lid,forest,0,137.5,-7.7,389,247,18.4,18,3);
  panel(lid,black,0,137.5,.4,390,247,3.6,18,1.2);
  const lip = (w,h,ch,z,y=136)=>layer(ring(0,y,w,h,ch),z);
  const bezel = [
    lip(387,244,18,1.6,137.5),lip(387,244,18,3.6,137.5),
    lip(384,241,17,4.7,137.5),lip(360,204,10,4.7),
    lip(355,199,8,5),lip(349,193,5,5),lip(340,185,3,2.5)
  ];
  [olive,olive,olive,forest,forest,dark].forEach((m,i)=>walls(lid,m,bezel[i],bezel[i+1]));
  panel(lid,screen,0,136,2.34,345,192,.85,4,.28);
  const bumpers = assembly('Display edge protectors',screenHinge);
  for (const s of [-1,1]) {
    for (const e of [-1,1]) {
      const corner = [[144,113],[171,113],[181,103],[181,77],[199,77],[199,109],[177,130],[144,130]];
      shape(bumpers,dark,corner.map(([x,y])=>[x*s,137.5+y*e]),6.35,25.3);
      for (let i=0;i<3;i++) {
        panel(bumpers,grip,s*198,137.5+(84+i*8)*e,-6.5,4.6,4.5,24.3,.9,.75);
        panel(bumpers,grip,s*(152+i*8),137.5+129*e,-6.5,4.5,4.8,24.3,.9,.75);
      }
      bolt(bumpers,s*178,137.5+e*115,6.35,2.9);
    }
    for(const y of [56,135,217]) bolt(lid,s*185,y,4.7,2.6);
    panel(lid,dark,s*112,256,1,39,12,8,3,1);
    panel(lid,honey,s*112,258,4.3,27,7,3,1.6,.75);
    panel(lid,grip,s*122,26,4.6,39,13,2.1,3,.6);
    for (let i=0;i<4;i++) ink(lid,black,s*(111+i*7),26,5.76,3.8,8);
  }

  panel(lid,dark,0,249.5,4.51,67,14.6,2.2,6,.55);
  cylinder(lid,steel,0,249.5,5.58,6.25,.65,12);
  cylinder(lid,black,0,249.5,5.94,4.7,.52,12);
  dot(lid,lens,0,249.5,6.27,3.2,10);
  dot(lid,white,-1,250.5,6.33,1,8);
  dot(lid,mint,-16,249.5,5.68,1.6);
  for(let i=0;i<3;i++) dot(lid,steel,13+i*5,249.5,5.68,1);
  panel(lid,dark,0,22.7,4.7,102,11.5,1.1,3,.42);
  for (let i=0;i<5;i++) {
    panel(lid,i===4 ? honey : grip,(i-2)*19,22.7,5.55,16,8.9,1.25,1.7,.46);
    ink(lid,i===4 ? dark : white,(i-2)*19,22.7,6.24,5,1.4);
  }

  // Outer lid: stiffening folds, raised perimeter rails and a recessed ID plate.
  const shell = assembly('Armored back',screenHinge,0,137.5,-16.9,0,Math.PI);
  panel(shell,olive,0,0,.2,363,218,3.4,20,1.4);
  panel(shell,forest,0,0,1.94,321,176,1.25,26,.5);
  panel(shell,olive,0,0,2.6,313,168,1.25,25,.46);
  for(const side of [-1,1]) {
    panel(shell,forest,side*170,0,2,12,135,4.2,4,1.2);
    panel(shell,steel,side*170,0,4.08,4,99,1.1,1,.42);
    panel(shell,forest,0,side*98,1.96,259,10,2.7,4,1.1);
    panel(shell,olive,0,side*98,3.5,230,6,2,2,.6);
    for (const end of [-1,1]) {
      panel(shell,forest,side*99,end*48,3.32,112,19,3.2,6,1.25,side*end*.52);
      panel(shell,olive,side*99,end*48,5,102,13,3.5,4.8,1.45,side*end*.52);
      panel(shell,grip,side*120,end*60,6.56,32,4,1.4,1,.6,side*end*.52);
      bolt(shell,side*150,end*98,1.9);
      bolt(shell,side*184,end*108,2.04,3.5);
      bolt(shell,side*39,end*27,5.72,2);
    }
    for(let i=0;i<3;i++) ink(shell,forest,side*(129-10*i),0,3.32,5,28,.4*side);
    panel(shell,brass,side*112,120,.4,38,12,3.2,3,1);
  }
  panel(shell,charcoal,0,0,3.76,104,68,3.8,12,1.3);
  panel(shell,black,0,0,5.7,68,47,1.3,8,.45);
  panel(shell,honey,0,0,6.42,62,41,1.05,6,.31);
  for(let i=0;i<3;i++) ink(shell,brass,(i-1)*14,0,7.05,7.5,24,-.34);
  const stencil = assembly('Inventory stripes',shell,-57,-60,3.25);
  panel(stencil,grip,0,0,.45,59,23,1.8,3,.56);
  for(let i=0;i<16;i++) ink(stencil,white,-21+2.8*i,1,1.45,(i%3===1?2:1),11);

  // Vector cartography is opaque meshwork, including the coastal contours
  // and telemetry, so the screen also survives a texture-free GLB export.
  const display = assembly('Tactical display',screenHinge,0,136,2.815);
  const phosphor = (name,hex,light=.45)=>finish(name,hex,0,.83,light);
  const ocean = phosphor('Night raster',0x091f2c,.18);
  const chart = phosphor('Land',0x194449,.2);
  const ridge = phosphor('Highlands',0x24575a,.2);
  const contour = phosphor('Contours',0x377273,.2);
  const grid = phosphor('Survey grid',0x35606a,.36);
  const shore = phosphor('Shoreline',0x579891,.35);
  const ice = phosphor('Navigation cyan',0x77d8ca,.65);
  const light = phosphor('Display white',0xd2ebcf,.8);
  const gold = phosphor('Route',0xf6ad4c,.75);
  const red = phosphor('Marker',0xe87937,.6);
  const slate = phosphor('Instruments',0x12313d,.19);
  ink(display,ocean,0,0,0,336,182);
  const northwest = [[30,86],[43,74],[38,66],[18,66],[8,58],[8,49],[-1,40],[-1,28],[-24,22],[-34,28],[-58,17],[-57,0],[-47,-8],[-62,-17],[-79,-18],[-94,-26],[-122,-23],[-126,-36],[-124,-47],[-138,-67],[-136,-86]];
  const southeast = [[107,50],[96,52],[73,40],[70,27],[61,16],[51,19],[42,7],[29,-8],[25,-7],[14,-2],[2,-10],[-12,-22],[-7,-29],[-11,-40],[-35,-42],[-58,-52],[-59,-68],[-72,-86]];
  shape(display,chart,[...northwest,[-164,-86],[-164,86]],.04);
  shape(display,chart,[...southeast,[107,-86]],.04);
  const promontory = [[-23,5],[-14,8],[-10,3],[-16,-4],[-25,-5],[-31,0]];
  const island = [[11,28],[17,32],[23,30],[24,24],[18,20],[13,24]];
  for (const area of [promontory,island]) {
    shape(display,ridge,area,.04);
    stroke(display,shore,[...area,area[0]],.08,1.4);
  }
  for(const path of [northwest,southeast]) stroke(display,shore,path,.08,1.65);
  const hills = [
    [[-162,45],[-139,65],[-117,67],[-107,73],[-71,67],[-53,53],[-62,37],[-89,27],[-95,12],[-112,8],[-120,-1],[-131,6],[-158,6]],
    [[-71,86],[-4,86],[-14,70],[-18,53],[-33,46],[-39,50],[-42,64]],
    [[-30,-85],[-18,-63],[8,-56],[27,-34],[52,-35],[74,-13],[78,2],[97,13],[107,10],[107,-85]]
  ];
  for(const path of hills) {
    shape(display,ridge,path,.085);
    for (const k of [1,.76,.47]) {
      const mean = path.reduce(([u,v],[x,y])=>[u+x/path.length,v+y/path.length],[0,0]);
      const pts = [...path,path[0]].map(([x,y])=>[k*x+(1-k)*mean[0],k*y+(1-k)*mean[1]]);
      stroke(display,contour,pts,.112,.9);
    }
  }
  for(let i=-6;i<=6;i++) ink(display,grid,i*21-28,0,.145,.7,172);
  for(let j=-4;j<=4;j++) ink(display,grid,-28,j*21,.175,271,.7);
  function arc(x,y,r,z,m,w,begin=0,end=Math.PI*2,n=40) {
    const loop=Array.from({length:n+1},(_,i)=>{
      const angle=begin+(end-begin)*i/n;
      return [x+r*Math.cos(angle),y+r*Math.sin(angle)];
    });
    stroke(display,m,loop,z,w);
  }
  const cx=-32, cy=5;
  for(const r of [38,60]) arc(cx,cy,r,.21,shore,1.02,0,2*Math.PI,48);
  for(let i=0;i<4;i++) {
    const a=halfPi*i;
    arc(cx,cy,49,.244,ice,1.6,a+.09,a+.59,9);
    arc(cx,cy,49,.244,ice,1.6,a+.97,a+1.48,9);
    ink(display,light,cx+Math.cos(a)*49,cy+Math.sin(a)*49,.28,14,1.8,a);
  }
  const route = [[-132,-47],[-99,-38],[-81,2],[-57,10],[-32,5],[-5,17],[16,56],[65,56]];
  stroke(display,gold,route,.29,2.25);
  for(const i of [0,2,5,7]) {
    const [x,y]=route[i];
    dot(display,ocean,x,y,.33,5.4);
    dot(display,light,x,y,.365,4.2);
    dot(display,red,x,y,.4,2.6);
  }
  ink(display,ocean,cx,cy,.34,17.5,17.5,Math.PI/4);
  ink(display,gold,cx,cy,.39,14.1,14.1,Math.PI/4);
  ink(display,red,cx,cy,.43,8.6,8.6,Math.PI/4);
  ink(display,light,cx,cy,.47,4,4,Math.PI/4);
  for (const [x,y] of [[42,-29],[66,-35],[79,-21]]) {
    shape(display,ice,[[x-5,y-4],[x+2,y+6],[x+5,y-6],[x,y-3]],.34);
  }
  for(const x of [-163,106]) for(const y of [-85,85]) {
    const sx=x<0 ? 1:-1, sy=y<0 ? 1:-1;
    stroke(display,light,[[x+11*sx,y],[x,y],[x,y+11*sy]],.32,2.4);
  }
  ink(display,slate,-121,72,.36,60,14);
  for(let i=0;i<4;i++) ink(display,i===0?gold:ice,-144+i*10,72,.405,5.8,8,-.26);
  ink(display,light,-102,72,.405,13,2.2);
  for(let i=0;i<7;i++) ink(display,i%2?light:ice,-143+i*7,-74,.39,6.8,i%2?2:4.4);
  ink(display,slate,138,0,.08,48,174);
  ink(display,ice,111,0,.11,1.5,174);
  for(let i=0;i<5;i++) ink(display,i<4?ice:contour,122+i*7.8,65+i*2,.17,4.7,4+4*i);
  for(const y of [54,-6,-42]) ink(display,shore,138,y,.16,40,1.1);
  arc(138,24,16,.21,ice,1.65,0,Math.PI*2,24);
  arc(138,24,11,.21,shore,1.1,0,Math.PI*2,18);
  shape(display,light,[[135,23],[144,37],[141,22],[132,12]],.25);
  shape(display,gold,[[135,23],[144,37],[141,22]],.28);
  for(let i=0;i<3;i++) {
    ink(display,contour,138,-14-10*i,.19,36,3.5);
    const w = [30,17,26][i];
    ink(display,i===1 ? gold : ice,120+w*.5,-14-10*i,.23,w,3.5);
  }
  stroke(display,ice,[[119,-65],[125,-65],[129,-57],[132,-70],[137,-52],[142,-74],[147,-61],[151,-65],[157,-65]],.21,1.9);
  ink(display,shore,138,-78,.22,37,1.1);

  // Localized finish wear at the latch, handle and deck edges.
  shape(palm,edge,[[57,-125],[87,-125.8],[72,-124.1],[69,-123],[65,-124]],43.03);
  shape(palm,edge,[[-145,-64],[-131,-60],[-132,-61.1]],44.26);
  shape(palm,edge,[[180,-51],[184,-72],[184,-59],[182,-57]],43.03);
  ink(palm,edge,-52,-122,43.03,11,1,.17);
  shape(lid,edge,[[-187,89],[-188,125],[-186.5,110],[-185,108]],4.79);
  shape(lid,edge,[[41,257],[73,256.6],[58,255.3],[53,255.8],[49,254.8]],4.79);
  ink(lid,edge,98,23,4.79,9,.86,.1);
  shape(shell,edge,[[-177,50],[-177,23],[-175,36]],1.96);
  ink(shell,edge,71,70,3.32,16,1,.05);
  ink(handle,edge,75,-184,33.08,8,1,-.2);

  for (const [group,materials] of batches) {
    for (const [material,coords] of materials) {
      const geometry = new T.BufferGeometry();
      const pos = new T.Float32BufferAttribute(coords.map(v=>v*mm),3);
      geometry.setAttribute('position',pos);
      geometry.computeVertexNormals();
      // Planar UV projection follows the dominant face normal even on bevels.
      const normals=geometry.attributes.normal, uv=[];
      for(let i=0;i<pos.count;i++) {
        const nx=Math.abs(normals.getX(i)), ny=Math.abs(normals.getY(i)), nz=Math.abs(normals.getZ(i));
        const u=nx>ny && nx>nz ? pos.getZ(i) : pos.getX(i);
        const v=ny>=nx && ny>nz ? pos.getZ(i) : pos.getY(i);
        uv.push(.5+u*1.8,.5+v*1.8);
      }
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const mesh = new T.Mesh(geometry,material);
      mesh.name = group.name + ' - ' + material.name;
      group.add(mesh);
    }
  }
  // Keep the initial footprint centered without moving the ground plane.
  const center = new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  root.children.forEach(part => { part.position.z -= center.z; });
  root.updateMatrixWorld(true);
  return root;
}
