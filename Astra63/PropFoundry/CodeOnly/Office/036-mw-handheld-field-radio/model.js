import * as T from 'three';

export const view = [.59, .39, 1];

// Colours of the backlight, the dark LCD segments, the cursor and the pilot lens.
const states = {
  'Backlit crystal': [[0x8de7d8, 0x42ad99, .46], [0x223b42, 0x000000, 0]],
  'Liquid crystal segments': [[0x133942, 0x000000, 0], [0x213940, 0x000000, 0]],
  'Tuning indicator': [[0xf26931, 0xff5a1b, .22], [0x213940, 0x000000, 0]],
  'Pilot light': [[0xff5726, 0xff340a, 1.5], [0x602a21, 0x000000, 0]],
  'Pilot highlight': [[0xffd798, 0xffb630, 1.2], [0x854636, 0x000000, 0]]
};

export function setState(root, active) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const palette = states[o.material.name];
    if (!palette) return;
    const [tint, emission, power] = palette[active ? 1 : 0];
    o.material.color.setHex(tint);
    o.material.emissive.setHex(emission);
    o.material.emissiveIntensity = power;
  });
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Handheld field radio';
  // Work in millimetres, emit all vertex positions in metres.
  const paint = (name, color, roughness = .58, metalness = .1) =>
    new T.MeshStandardMaterial({ name, color, roughness, metalness });
  const shell = paint('Olive resin', 0x6b7654);
  const sage = paint('Sage high ridges', 0x919873);
  const dark = paint('Pine guard', 0x444f3c);
  const seam = paint('Seal recess', 0x121d21, .86, 0);
  const grip = paint('Charcoal elastomer', 0x283237, .71, .03);
  const rubber = paint('Graphite rubber', 0x3c4648, .63, .04);
  const blackSteel = paint('Blued fittings', 0x34454a, .4, .55);
  const steel = paint('Brushed spring steel', 0x86989a, .34, .65);
  const edge = paint('Worn edges', 0xb8bda2, .46, .44);
  const brass = paint('Anodised bronze', 0xc29855, .32, .61);
  const pale = paint('Bone inlay', 0xf5e7c6, .44, .12);
  const orange = paint('Safety orange', 0xe56128, .47, .12);
  const amber = paint('Amber edge', 0xf7ae43, .41, .17);
  const glass = paint('Backlit crystal', 0x8de7d8, .26, .12);
  const ink = paint('Liquid crystal segments', 0x133942, .26, .12);
  const cursor = paint('Tuning indicator', 0xf26931, .26, .12);
  const led = paint('Pilot light', 0xff5726, .23, .08);
  const glow = paint('Pilot highlight', 0xffd798, .23, .08);

  // Batch each named component by finish. A new flat normal and planar UVs per
  // face keep the stamped facets crisp even on the tiny clips and fasteners.
  const parts = [];
  let batch;
  function part(name) {
    batch = new Map();
    parts.push({name, batch});
  }
  function face(material, a, b, c) {
    if (!batch.has(material)) batch.set(material, []);
    batch.get(material).push(...a, ...b, ...c);
  }
  function emit() {
    for (const {name, batch} of parts) {
      const group = new T.Group();
      group.name = name;
      root.add(group);
      for (const [mat, positions] of batch) {
        const geo = new T.BufferGeometry();
        const pos = new T.Float32BufferAttribute(positions.map(v => v / 1000), 3);
        geo.setAttribute('position', pos);
        geo.computeVertexNormals();
        const normals = geo.getAttribute('normal'), uv = [];
        for (let i = 0; i < pos.count; ++i) {
          const a = Math.abs(normals.getX(i)), b = Math.abs(normals.getY(i)), c = Math.abs(normals.getZ(i));
          const u = a >= b && a >= c ? pos.getZ(i) : pos.getX(i);
          const v = b > a && b >= c ? pos.getZ(i) : pos.getY(i);
          uv.push(.5 + 2*u, .05 + 2*v);
        }
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        const mesh = new T.Mesh(geo, mat);
        mesh.name = name + ' / ' + mat.name;
        group.add(mesh);
      }
    }
  }
  const point = (axis, u, v, n) => axis === 'y' ? [u,n,-v] : axis === 'x' ? [n,v,-u] : [u,v,n];
  function ring(w, h, corner) {
    const a = w/2, b = h/2, c = Math.min(corner, a*.87, b*.87);
    return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
  }
  function circle(r, count) {
    return Array.from({length: count}, (_,i) => {
      const t = i*2*Math.PI/count;
      return [Math.cos(t)*r, Math.sin(t)*r];
    });
  }
  function loft(mat, axis, x, y, z, rows, turn = 0) {
    const co = Math.cos(turn), si = Math.sin(turn);
    const ends = rows.map(([n,pts]) => pts.map(([u,v]) => {
      const p = point(axis, u*co-v*si,u*si+v*co,n);
      return [x+p[0],y+p[1],z+p[2]];
    }));
    const first = ends[0], last = ends[ends.length-1], len = first.length;
    for (let i = 2; i < len; ++i) {
      face(mat, first[0], first[i], first[i-1]);
      face(mat, last[0], last[i-1], last[i]);
    }
    for (let k = 1; k < ends.length; ++k) {
      const low = ends[k-1], high = ends[k];
      for (let i = 0; i < len; ++i) {
        const j = (i+1)%len;
        face(mat, low[i], low[j], high[j]);
        face(mat, low[i], high[j], high[i]);
      }
    }
  }
  function plate(m,x,y,z,w,h,d,cut,bevel,axis = 'z',turn = 0) {
    const b = Math.min(bevel, d*.46, w*.28, h*.28);
    const outer = ring(w,h,cut);
    const inner = ring(w-2*b,h-2*b,Math.max(.06,cut-b*.56));
    const rows = b ? [[-d/2,inner],[-d/2+b,outer],[d/2-b,outer],[d/2,inner]] : [[-d/2,outer],[d/2,outer]];
    loft(m,axis,x,y,z,rows,turn);
  }
  function disk(m,x,y,z,r,d,b = .24,axis = 'z',count = 16) {
    b = Math.min(b, d*.45, r*.55);
    const a = circle(r,count), e = circle(r-b,count);
    loft(m,axis,x,y,z, b ? [[-d/2,e],[-d/2+b,a],[d/2-b,a],[d/2,e]] : [[-d/2,a],[d/2,a]]);
  }
  // Stepped cross sections along the upright body. Offset profiles also form
  // the folded spring clip and the slightly swept antenna.
  function body(m,rows) {
    loft(m,'y',0,0,0,rows.map(([y,w,d,c,x=0,z=0]) => [y,ring(w,d,c).map(([a,b])=>[x+a,b-z])]));
  }
  function fastener(x,y,z,axis='z',s=1,r=1.95) {
    const step = (v) => axis === 'x' ? [x+s*v,y,z] : [x,y,z+s*v];
    disk(seam,...step(.04),r+.48,.48,.13,axis,12);
    disk(steel,...step(.28),r,.57,.17,axis,12);
    disk(blackSteel,...step(.58),r*.53,.12,0,axis,6);
    plate(seam,...step(.65),r*1.38,.58,.13,.16,0,axis,(x+y)*.19);
  }

  part('Sealed chassis');
  body(shell, [
    [6,65,40,6],[12,71,46,7],[40,71,46,7],[48,68,44,6],
    [84,68,44,6],[93,72,46,7],[144,72,46,7],[151,66,42,6]
  ]);
  body(grip, [[0,66,43,6],[2.7,74,50,7],[10,74,50,7],[13.2,71,46.5,6.5]]);
  body(seam, [[10.6,73.7,49.7,7],[12.2,72.8,48.3,7]]);
  body(dark, [[13,71.4,46.4,7],[14.4,72,47,7],[16.2,72,47,7],[17.2,71.1,46.1,7]]);
  body(grip, [[144,72.2,46.2,7],[146,75,49,7],[153,75,49,7],[157,68,43,6]]);
  body(seam, [[145.2,74.7,48.7,7],[146.7,75.3,49.3,7]]);
  plate(dark,0,157,0,63,38,2.1,5,.78,'y');
  for (const side of [-1,1]) {
    plate(rubber,side*26,150,24,14,7,2.3,1.6,.8);
    plate(blackSteel,side*21,5.6,24.85,21,4.4,1.2,1,.52);
    plate(dark,side*34.7,64,-9,9,52,2.4,2,.8,'x');
    plate(dark,side*35.7,118,-10.5,8,52,2.6,2,.8,'x');
  }
  part('Wraparound grip ribs');
  for (let i=0; i<4; i++) {
    const y = 18.7+i*7;
    body(dark, [[y,70.9,45.9,7],[y+1.3,75,50,7.5],[y+4,75,50,7.5],[y+5.6,70.9,45.9,7]]);
    plate(shell,0,y+2.9,25.04,56-i*1.8,2.55,.95,1,.38);
  }
  for (const s of [-1,1]) {
    plate(grip,s*30,67,19.8,5.6,43,5.7,2,.84);
    plate(rubber,s*30,67,22.34,3.6,29,1.5,1,.55);
  }

  part('Loudspeaker and grille');
  plate(dark,0,68,22,58,45,4,7.2,1.5);
  plate(sage,0,68,23.7,54,42,2,7,.76);
  plate(seam,0,68,24.47,51.7,39.7,2.3,6.3,.9);
  for (const x of [-13,0,13]) plate(grip,x,68,25.54,2.2,35,.85,.62,.35);
  for (let i=0; i<7; i++) {
    const w = [34,42,46,46,46,42,34][i];
    const y = 68+(i-3)*5.15;
    plate(dark,0,y,26.12,w,3.14,2.35,1.03,.68);
    plate(shell,0,y+.38,27.13,w-1.15,2.15,.83,.75,.35);
  }
  for (const s of [-1,1]) {
    fastener(28*s,88,22.62);
    fastener(28*s,47,22.14);
  }

  part('Display cowl');
  plate(dark,0,118.3,22.9,65,56,4.4,6.4,1.35);
  plate(sage,0,118.5,24.38,62.3,53.2,3.65,5.5,1.15);
  plate(grip,0,124,26.64,57.4,30.4,4.45,4.1,1.18);
  plate(blackSteel,0,124,28.59,54,26.95,1.95,2.7,.68);
  plate(seam,0,124,29.31,52,24.75,1.4,2,.47);
  plate(glass,0,124,29.92,49.3,22.1,1.02,1.6,.43);
  for (const s of [-1,1]) fastener(24.5*s,141.8,26.18,'z',1,1.51);
  // Raised lips protect the display without obstructing the glass.
  for (const s of [-1,1]) {
    plate(dark,s*31.5,123.4,23.38,5.7,36.6,6.52,2.3,1.35);
    plate(shell,s*31.55,124,26.2,3.8,32.3,1.94,1.25,.72);
  }

  part('Spectrum display');
  const pixel = (x,y,w,h,mat=ink) => plate(mat,x,y,30.46,w,h,.15,.12,0);
  for (let i=0; i<5; i++) pixel(-20.7+2.1*i,129.7+.42*i,1.42,1.65+.84*i);
  for (let i=0; i<3; i++) pixel(-4+i*3.6,131.1,2.42,1.35);
  for (const y of [129.12,132.9]) pixel(16.4,y,9.1,.77);
  for (const x of [12.21,20.59]) pixel(x,131,.72,3.44);
  for (let i=0; i<3; i++) pixel(13.89+i*2.41,131,1.65,2.08);
  pixel(21.72,131,1.1,1.93);
  pixel(0,127.18,43.4,.59);
  const bars = [2.6,3.7,5,2.3,3,6.2,8.9,6,3.5,2,4,7.2,10,6.9,5,3.2,5.5,3.1,2,4.6,2.3];
  bars.forEach((h,i)=>pixel((i-10)*2.08,120.59,1.44,h,i===12?cursor:ink));
  for(let i=0;i<11;i++) pixel((i-5)*4.16,115.19,.67,i%5===0?1.1:.57);

  part('Control keys and pilot lamp');
  plate(dark,0,100.38,26.38,54.5,14.7,1.96,4,.8);
  for (const s of [-1,1]) {
    const x = s*16.47;
    plate(seam,x,100.36,27.1,17.38,11.36,2.13,3,.7);
    plate(grip,x,100.36,28.59,15.91,10.05,3.77,2.8,1.26);
    const points = s === 1 ? [[-2,-2.55],[2.33,0],[-2,2.55]] : [[2,-2.55],[2,2.55],[-2.33,0]];
    loft(pale,'z',x,100.36,30.46,[[0,points],[.24,points]]);
  }
  disk(seam,0,100.35,27.5,6.9,2.3,.73);
  disk(orange,0,100.35,29.19,5.9,3.97,1);
  disk(amber,0,100.35,31.06,3, .57,.19);
  disk(orange,0,100.35,31.29,1.65,.27,.09);
  for (let i=0;i<4;i++) plate(seam,-14+i*3,142.05,26.15,1.52,3.1,.64,.65,.25);
  disk(blackSteel,14.2,142.11,26.21,3.1,1.24,.32);
  disk(led,14.2,142.11,27,2.37,1.82,.7);
  disk(glow,13.86,142.59,27.89,1.04,.18,0,'z',12);

  part('Flexible whip and strain relief');
  const aerial = (mat,profile,n=16) => loft(mat,'y',-22,0,-3,profile.map(([y,r,dx=0]) =>
    [y,circle(r,n).map(([u,v])=>[u+dx,v])]));
  aerial(blackSteel,[[157,11.8],[160,11.8],[162,10.3],[163,10.3]],12);
  aerial(brass,[[162.6,10.45],[164.6,10.45],[165.15,9.8]],12);
  aerial(grip,[[164.6,9.8],[166,10.2],[173,10.2],[175,9],[182,8],[184.5,6.6]]);
  for (let i=0;i<4;i++) {
    const y = 166.6+i*3.63, r= i<2?10.57:10.5-(i-1)*.7;
    aerial(rubber,[[y,r-.4],[y+.4,r],[y+1.76,r],[y+2.2,r-.4]]);
  }
  aerial(blackSteel,[[182.7,7.47],[185.4,7.47],[188,5.9]]);
  aerial(amber,[[185.2,7.52],[186.4,7.14]]);
  aerial(grip,[[187.6,5.92],[191,5.2],[209,4.18,-.4],[241,3.65,-3.6],[267,3.28,-8],[287,3.16,-12.6]]);
  aerial(rubber,[[284,3.26,-11.88],[285,3.69,-12.12],[289,3.69,-13.05],[290.5,2.4,-13.39]]);
  aerial(blackSteel,[[190.4,5.56],[191.8,5.4],[192.4,5.16]]);

  part('Knurled selector dials');
  for (const [x,z,r,h] of [[1,-4,8.15,170],[22,-3,9.58,174]]) {
    disk(blackSteel,x,159,z,r+2.1,3.85,.83,'y',16);
    disk(x===22?orange:brass,x,161,z,r+.45,2.14,.52,'y',20);
    disk(grip,x,(h+161)/2,z,r,h-161,1.12,'y',24);
    for(let i=0; i<12; i++){
      const a = i*Math.PI/6;
      plate(rubber,x+Math.cos(a)*r,(h+161.5)/2,z-Math.sin(a)*r,1.68,1.97,h-163.4,.37,.42,'y',a);
    }
    disk(blackSteel,x,h,z,r-1.35,1.51,.5,'y',16);
    const dir = x===22?.67:2.17;
    plate(pale,x+r*.47*Math.cos(dir),h+.78,z-r*.47*Math.sin(dir),r*.67,1.83,.42,.4,.14,'y',dir);
  }
  plate(grip,1,158.19,12.3,17.7,10,3.8,2.5,1,'y');
  plate(orange,1,160.07,12.3,13.6,7.97,3.3,2,1.08,'y');
  for (let i=-1;i<=1;i++) plate(amber,1+i*2.7,161.71,12.3,1.04,4.25,.5,.41,.19,'y');

  part('Side talk paddle');
  plate(dark,-35.45,116,1,29.4,47,4.6,5,1,'x');
  plate(seam,-37.75,116,1,24.65,43.9,3.67,4,1.2,'x');
  plate(grip,-39.72,116,1,22,39.9,4.76,3.8,1.67,'x');
  plate(orange,-41.74,129.7,1,16.5,5,1.68,1.5,.68,'x');
  for(let i=0;i<4;i++) plate(rubber,-41.91,106.3+i*4.52,1,15,2.55,1.77,1,.7,'x');
  for(const y of [58,78]){
    plate(seam,-34.64,y,2,22,15,3.15,3,1.27,'x');
    plate(rubber,-36.16,y,2,18.9,12.65,4.02,2.72,1.12,'x');
    plate(pale,-38.17,y,2,6.73,1.44,.36,.42,.13,'x');
    if(y===78) plate(pale,-38.17,y,2,1.44,6.73,.36,.42,.13,'x');
  }

  part('Pocket clip bracket');
  plate(dark,36.17,126.6,0,29.54,35.2,4.86,4.6,1.51,'x');
  plate(blackSteel,39.45,128,0,25.1,27.8,5.9,3.43,1.18,'x');
  plate(steel,42.15,129.9,0,22.7,20.29,3.48,2.68,1.02,'x');
  plate(blackSteel,43.69,130,0,19.7,14.1,1.8,2,.63,'x');
  for (const z of [-5.44,5.44]) fastener(44.52,130,z,'x',1,2.18);
  part('Slotted spring clip');
  for(const z of [-7.18,7.18]) {
    body(steel,[
      [61,3.8,6.5,1,39.5,z],[72,3.45,6.5,.84,45.32,z],[110,3.45,6.5,.84,45.32,z],
      [118,3.45,6.5,.84,44.21,z],[124,3.45,6.5,.84,42,z]
    ]);
  }
  body(steel,[
    [50,2.5,15,.8,42.2],[51.8,3.4,19.8,1,41.6],[58.3,3.4,21,1,37.05],
    [61,3.8,21,1,39.5],[68,3.43,21,.82,43.3]
  ]);
  body(steel,[[115,3.37,20.8,.86,44.56],[119.4,3.7,21,1,43.78],[122,3.26,21,.94,42.85]]);
  plate(grip,35.4,59,0,20,12,3.92,2.5,1,'x');
  for(const z of [-1,1]) {
    plate(dark,35,84,14.38*z,4.58,47,3.4,1.29,1,'x');
    plate(shell,36.35,84,14.38*z,3.2,40,1.8,1,.62,'x');
  }

  part('Rear accessory panel');
  plate(dark,0,126,-22.5,62,35,4.58,5.1,1.5);
  plate(blackSteel,0,126,-24.73,53.48,28.91,3.9,4.4,1.23);
  plate(grip,0,126.27,-26.74,45.74,23.1,3.2,3.52,1.23);
  for (let i=0;i<3;i++) plate(rubber,0,120.4+i*5.79,-28.08,35-i*3,2.91,1.94,1.04,.7);
  for (const x of [-28.3,28.3]) fastener(x,138,-24.15,'z',-1,1.69);

  part('Battery and release latch');
  plate(seam,0,57.6,-22.29,62.33,100.55,5.25,6.72,1.6);
  plate(dark,0,57.4,-25.13,59.8,97.24,5.4,6.2,1.83);
  plate(shell,0,60,-27.69,53.55,74.65,4.9,5.1,1.84);
  for(const s of [-1,1]){
    plate(grip,s*25,59,-29.55,4.98,57.55,3.6,1.87,1.23);
    fastener(s*22,99,-27.87,'z',-1);
    fastener(s*22,16,-27.83,'z',-1);
  }
  plate(seam,0,99.52,-28.55,30,13,5.79,2.91,1.11);
  plate(rubber,0,99,-31.09,24.2,9.33,3,1.74,1.1);
  plate(orange,0,99,-32.58,16.2,2.89,1,.63,.38);
  for (let i=0; i<5; ++i) {
    plate(dark,0,41.36+8.32*i,-30.15,36.3,4.89,1.1,1.82,.42,'z',.22);
    plate(sage,0,40.7+8.32*i,-30.62,33.8,1.39,.69,.58,.26,'z',.22);
  }
  plate(grip,0,17.36,-28.16,31.6,12,3.57,2.62,1.36);
  for (const x of [-10.4,-3.56,3.56,10.4]) plate(brass,x,17.2,-29.91,4.11,7.84,1,1.16,.37);

  part('Mould scuffs');
  for(const [x,y,z,w,a] of [[-8,42.6,25.52,7.2,.022],[23,35.6,25.51,3.89,-.06],[-18,28.6,25.51,5.66,.12],
    [-10,79.36,27.55,6,.036],[7.4,68.82,27.55,3.28,-.06],[19.4,63.4,27.55,3,.08],
    [-24,150.65,25.12,3.13,.05],[30.7,119.7,27.17,4.9,1.56],[30.9,115.5,27.18,1.5,1.56]]) {
    plate(edge,x,y,z,w,.43,.17,.17,0,'z',a);
  }
  emit();
  setState(root,false);
  return root;
}
