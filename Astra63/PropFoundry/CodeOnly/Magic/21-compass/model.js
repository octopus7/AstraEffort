import * as THREE from 'three';

// Wayfinder's pocket compass. Coordinates in the workshop have +Z out of the dial.
const PI = Math.PI, TAU = 2 * PI;
const { sin, cos } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const polar = (r, a) => [r * cos(a), r * sin(a)];
const bearing = PI / 6, elevation = 50 * PI / 180;
const needleAngle = .982;
export const view = [sin(bearing), Math.tan(elevation), cos(bearing)];

// The painted layers sit in recesses behind the metal and stonework.
function paintedSurface(draw) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = 1024;
  const c = canvas.getContext('2d');
  c.setTransform(size / 2, 0, 0, -size / 2, size / 2, size / 2);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const stroke = (color, w) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  };
  function path(ps, color, w = 0) {
    c.beginPath();
    for (const [x, y] of ps) c.lineTo(x, y);
    if (w) stroke(color, w);
    else {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
  }
  function arc(r, color, width, x = 0, y = 0, a = 0, b = TAU) {
    c.beginPath();
    c.arc(x, y, r, a, b);
    if (width) stroke(color, width);
    else {
      c.fillStyle = color;
      c.fill();
    }
  }
  function turn(count, action) {
    for (let i = 0; i < count; ++i) {
      c.save();
      c.rotate(i * TAU / count);
      action(i);
      c.restore();
    }
  }
  function gradient(g, stops) {
    for (const [t, color] of stops) g.addColorStop(t, color);
    return g;
  }
  draw(c, path, arc, turn, gradient);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function paintDial(c, path, arc, turn, gradient) {
  const ink = '#132b44', gold = '#986030', pale = '#ffedc6';
  const paper = gradient(c.createRadialGradient(-.06, .06, .1, 0, 0, 1), [
    [0, '#bc834c'], [.45, '#f6d799'], [.69, '#ffedc5'],
    [.77, '#edbc78'], [.9, '#ffe3a2'], [.959, '#ca8b48'], [1, '#552b1b']
  ]);
  c.fillStyle = paper;
  c.fillRect(-1, -1, 2, 2);
  // Broken, lightly washed paper fibers.
  for (let i = 1; i < 540; ++i) {
    const x = .98 * sin(23.72 * i), y = .98 * cos(45.27 * i);
    path([[x, y], [x + .023, y + .008], [x + .07, y + .013]],
      i % 2 ? '#8e50200c' : '#fffff41c', .002 + .005 * sin(i) ** 2);
  }
  for (const r of [.22, .37, .39, .535, .555, .73, .756, .936]) arc(r, gold, .0055);
  arc(.957,'#753519',.013);
  arc(.773, ink, .009);
  arc(.915, ink, .006);
  turn(32, i => {
    path([[0, .2], [0, .725]], '#b76f32a0', .0038);
    if (i % 4 === 2) arc(.013, gold, 0, 0, .684);
    if (i % 2 === 0) arc(.012, gold, 0, 0, .575);
  });
  turn(96, i => {
    const long = !(i % 6);
    path([[0, .9], [0, long ? .78 : i % 3 ? .857 : .815]],
      long || i % 3 ? ink : gold, long ? .02 : .011);
  });
  turn(8, i => {
    if (i % 2 === 0) return;
    path([[0, .76], [-.041, .85], [0, .93], [.041, .85]], ink);
    path([[0, .797], [-.017, .85], [0, .893], [.017, .85]], '#ffc96d');
  });
  // Sixteen-point rose, with opposite sides of each spear in different inks.
  function leaf(l, r, w, left, right, border, stripe) {
    const outline = [[0, l], [-w, r], [0, .055], [w, r], [0, l]];
    path(outline, border, .023);
    path([[0, l], [-w, r], [0, .055]], left);
    path([[0, l], [w, r], [0, .055]], right);
    path([[0, l], [0, .06]], stripe, .006);
    path([[0, l - .063], [-w * .73, r + .01], [-w * .56, r]], stripe);
  }
  turn(16, i => {
    if (i % 2) leaf(.479, .24, .062, gold, '#f8cb79', '#ae702e', pale);
  });
  turn(8, i => {
    if (i % 2) leaf(.617, .235, .102, '#184258', '#60b1a5', '#64492e', pale);
  });
  turn(4, () => {
    leaf(.751, .21, .145, ink, '#217887', '#122b44', '#ffdb89');
    path([[-.076, .91], [0, .755], [.076, .91]], '#f9dc9c', .022);
    path([[-.076, .91], [0, .755], [.076, .91]], ink);
    path([[-.07, .902], [0, .778], [0, .902]], '#337a81');
    path([[0, .385], [-.026, .297], [0, .245], [.026, .297]], '#ffd781');
  });
  // Painted occlusion at the hub and on the parchment below the raised lance.
  c.save();
  c.rotate(needleAngle);
  c.translate(.031,-.028);
  const shade = gradient(c.createRadialGradient(0, 0, .12, 0, 0, .294),
    [[0, '#341b16bb'], [1, '#40160600']]);
  arc(.3, shade, 0);
  for (let i = 0; i < 9; ++i) {
    const dx = .0021 * i, w = .12 + i * .005;
    path([[dx, .868], [w + dx, .265], [dx + .093, -.1], [dx + w, -.54],
      [dx, -.737], [dx - w, -.54], [dx - .093, -.1], [dx - w, .265]], '#2c161715');
  }
  c.restore();
}

function paintSky(c, path, arc, turn, gradient) {
  const wash = gradient(c.createLinearGradient(0, .98, 0, -.97), [
    [0, '#0b0a32'], [.23, '#162863'], [.47, '#075581'], [.63, '#44c1b9'],
    [.69, '#ffce77'], [.72, '#177a80'], [1, '#101c41']
  ]);
  c.fillStyle = wash;
  c.fillRect(-1, -1, 2, 2);
  const gleam = gradient(c.createRadialGradient(0, .18, .06, 0, .18, .68),
    [[0, '#ffdc7bc1'], [.45, '#10878d70'], [1, '#2a388e08']]);
  arc(.68, gleam, 0, 0, .18);
  arc(.932, '#eab862', .007);
  arc(.894, '#ce8b3b', .003);
  turn(80, i => path([[0, .93], [0, i % 5 ? .911 : .865]], '#ffe2a4', i % 5 ? .004 : .01));
  c.save();
  c.translate(0, .18);
  arc(.556, '#ffc275b0', .0045);
  arc(.464, '#8edac3c8', .003);
  arc(.393, '#eab861', .009);
  arc(.359, '#d19d5b', .004);
  turn(48, i => {
    path([[0, .387], [0, i % 6 === 0 ? .55 : i % 2 ? .405 : .431]],
      '#ffcf7d', i % 6 === 0 ? .008 : .0042);
    if (!(i % 6)) arc(.019, '#ffe7a2', 0, 0, .556);
  });
  turn(8, () => path([[0, .34], [-.072, .091], [0, .045], [.072, .091]], '#15506c95'));
  c.restore();
  for (const s of [-1, 1]) {
    const thread = [[s * .81, .12], [s * .67, .274], [s * .71, .433],
      [s * .5, .535], [s * .4, .68], [s * .206, .76]];
    if (s > 0) thread[2] = [.56, .352];
    path(thread, '#ffe4a77d', .004);
    for (const [x, y] of thread) arc(.012, '#ffe09a', 0, x, y);
  }
  for (const [x, y, r] of [[-.686,.28,.058],[.49,.54,.065],[.759,.06,.045],
    [-.345,.688,.034],[-.819,-.05,.038],[.296,.777,.032],[-.48,.038,.026]]) {
    path([[x,y+r*1.3], [x-r*.245,y+r*.21], [x-r,y], [x-r*.245,y-r*.21],
      [x,y-r*1.3], [x+r*.245,y-r*.21], [x+r,y], [x+r*.245,y+r*.21]], '#fce7a2');
  }
  for (const [x, y, w] of [[-.76,-.108,.22],[.68,-.064,.25],[.45,-.128,.18],
    [-.57,-.175,.196],[.254,-.31,.181],[-.287,-.304,.138]]) {
    path([[x-w,y], [x-.4*w,y+.011], [x-.08*w,y+.034], [x+.36*w,y+.007],
      [x+w,y], [x,y-.009]], '#ffebad');
  }
  // Cloisonné in the lower half of the lid, with contrasting planes on each ridge.
  function peak(x, y, w, dark, light, gild) {
    const floor = -.48;
    const h = y - floor;
    const ridge = [[x - w, floor], [x-w*.71, y-h*.64], [x-w*.55,y-h*.57],
      [x-w*.43,y-h*.33], [x-w*.36,y-h*.37], [x,y],
      [x+w*.3,y-h*.34], [x+w*.36,y-h*.294], [x+w*.66,y-h*.711], [x+w,floor]];
    path(ridge, dark);
    path([ridge[5],...ridge.slice(6), [x-w*.204,floor], [x+w*.093,y-h*.41],
      [x-w*.063,y-h*.45]], light);
    path([ridge[3],ridge[4],ridge[5],ridge[6],ridge[7], [x+w*.49,y-h*.48],
      [x+w*.196,y-h*.29], [x+w*.234,y-h*.49], [x,y-h*.163], [x-w*.228,y-h*.42],
      [x-w*.179,y-h*.273], [x-w*.39,y-h*.5]], gild);
    path(ridge, '#f5c267', .005);
  }
  peak(-.196, -.206, .329, '#225571','#4ea9ac','#cee7bf');
  peak(.223,-.199,.301, '#23506a','#2eb7b2','#d6e6b5');
  peak(-.582,-.026,.411, '#183656','#2d8696','#ffdf99');
  peak(.636,.042,.437, '#143650','#247989','#ffe4a7');
  peak(-.819,-.137,.379, '#102440','#175a72','#adccae');
  peak(.876,-.165,.322,'#152c4a','#195e7b','#b9e0c3');
  path([[-1,-.337],[-.768,-.285],[-.54,-.396],[-.41,-.381],[-.17,-.489],
    [-.82,-.523],[-1,-.43]], '#11213d');
  path([[1,-.192],[.66,-.337],[.592,-.321],[.325,-.441],[.1,-.477],
    [.79,-.51],[1,-.475]], '#102640');
  path([[-.907,-.497],[.05,-.482],[.897,-.501],[0,-.497]], '#f8bd5b');
  for (let i = 0; i < 11; ++i) {
    const y = -.51-i*.029, x = .051*sin(i*2.1), w = .14-.008*i + .059*cos(i * 2);
    path([[x-w,y],[x,y+.008],[x+w,y],[x+.019,y-.008]], i < 6 ? '#ffdc92' : '#57cdc5');
    for (const s of [-1, 1]) {
      const q = s * (.34+.093*sin(i*5.4+s));
      path([[q-w,y-.007],[q,y],[q+w,y-.007],[q,y-.012]], '#74dad29d');
    }
  }
  arc(1, gradient(c.createRadialGradient(0, 0, .8, 0, 0, 1), [
    [0, '#0b0f2400'], [.71, '#07092223'], [1, '#0d051acf']]), 0);
}

function node(parent, x = 0, y = 0, z = 0) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

function mount(parent, geometry, mat, x = 0, y = 0, z = 0) {
  if (mat.vertexColors && !geometry.getAttribute('color')) {
    const length = geometry.getAttribute('position').count;
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * length).fill(1), 3));
  }
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.name = mat.name;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function metalwork(parent, material, profile, slices = 96, lobes = 0) {
  const p = [], colors = [], uv = [], indices = [], n = profile.length;
  for (let i = 0; i <= slices; i++) {
    const t = i / slices, a = TAU * t;
    const tone = .95 + .085 * cos(5*a+.34) + .035 * sin(17*a) + .022 * sin(a*27);
    const bump = lobes ? (1-cos(a*lobes))*.5 : 0;
    for (let j = 0; j < n; j++) {
      const [base, z, light = 1, flute = 0] = profile[j];
      const r = base + flute * bump;
      p.push(cos(a)*r,sin(a)*r,z);
      uv.push(t, j / (n-1));
      const f = light * tone;
      colors.push(f, f * (.85+.15*f), f * (.71+.29*f));
      if (i < slices && j < n-1) {
        const k = i*n+j;
        if (base) indices.push(k, k+n, k+1);
        if (profile[j+1][0]) indices.push(k+n, k+n+1, k+1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const normals = geo.getAttribute('normal');
  // Smooth the longitudinal seam and close the poles of solid profiles.
  for (let j = 0; j < n; ++j) {
    if (profile[j][0] === 0) {
      for (let i = 0; i <= slices; ++i) normals.setXYZ(i*n+j,0,0,j === 0 ? -1 : 1);
    } else {
      const a = new THREE.Vector3().fromBufferAttribute(normals,j);
      const b = new THREE.Vector3().fromBufferAttribute(normals,n*slices+j);
      a.add(b).normalize();
      normals.setXYZ(j,a.x,a.y,a.z);
      normals.setXYZ(n*slices+j,a.x,a.y,a.z);
    }
  }
  return mount(parent, geo, material);
}

function wire(parent, mat, r, tube, z, sections = 72, detail = 8) {
  return mount(parent, new THREE.TorusGeometry(r,tube,detail,sections), mat, 0,0,z);
}

function relief(parent, mat, points, z, height, bevel = .005) {
  const shape = new THREE.Shape(points.map(([x,y]) => new THREE.Vector2(x,y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth:height, bevelThickness:bevel, bevelSize:bevel, bevelSegments:1, steps:1
  });
  return mount(parent, geometry, mat, 0,0,z);
}

// Flat-cut stones and chased metal. Each triangle has its own reflected color.
function facets(parent, material, triangles) {
  const points = [], uv = [], colors = [];
  for (const [a,b,c,ink] of triangles) {
    for (const p of [a,b,c]) {
      points.push(...p);
      uv.push(.5+p[0]*.5, .5+p[1]*.5);
      const color = typeof ink === 'number' ? new THREE.Color(ink) : new THREE.Color(ink[0],ink[1],ink[2]);
      colors.push(color.r,color.g,color.b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return mount(parent,geo,material);
}

function gem(parent, mat, rx, ry, z, height, count = 10) {
  const tris = [], t = TAU/count;
  const ring = (i,f,h) => [sin(-i*t)*rx*f, cos(i*t)*ry*f, z+h*height];
  const shades = [0x34decd,0x70ffe0,0x14a7b6,0x15708b,0x116085,0x0c9aa8];
  for (let i = 0; i < count; ++i) {
    const a = ring(i,1,0), b = ring(i+1,1,0);
    const p = ring(i-.18,.54,.78), q = ring(i+.82,.54,.78);
    tris.push([a,b,p,shades[(i+1)%6]], [p,b,q,shades[i%6]],
      [p,q,[0,0,z+height],i%3 === 1 ? 0x40e6cb : 0x1ab6b6]);
  }
  return facets(parent,mat,tris);
}

function sunburst(parent, mat, z, length, width, neck, height, minor = .54) {
  const rim = [], ridge = [], tris = [];
  const scale = [1,.98,.87,.95];
  for (let i = 0; i < 16; ++i) {
    const r = i % 2 ? neck : i % 4 ? minor : 1;
    const t = PI/2 + i*PI/8;
    const tip = [cos(t)*r*width,sin(t)*r*length];
    rim.push(tip);
    ridge.push([...tip,z + (i%2 ? .002 : .006)]);
  }
  relief(parent,mat,rim,z-.016,.014,.004);
  for (let i = 0; i < 16; ++i) {
    const light = (i%2 ? .64 : 1.22) * scale[(i>>2)%4];
    tris.push([ridge[i],ridge[(i+1)%16],[0,0,z+height],[light,light**1.4,light**2]]);
  }
  return facets(parent,mat,tris);
}

function repeat(parent, n, radius, z, callback, phase = 0) {
  for (let i = 0; i < n; i++) {
    const a = TAU*i/n+phase;
    const item = node(parent,-radius*sin(a),radius*cos(a),z);
    item.rotation.z = a;
    callback(item,i);
  }
}

function material(name, color, metalness, roughness, props = {}) {
  const m = new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true,...props});
  m.name = name;
  return m;
}

function palette() {
  const dial = paintedSurface(paintDial), sky = paintedSurface(paintSky);
  return {
    gold:material('Honey gold • polished chamfers',0xf6ab4c,.75,.29),
    gild:material('Pale electrum • chased ornaments',0xffcd73,.67,.255),
    brass:material('Warm antique brass • casework',0xc17536,.7,.34),
    dark:material('Umber patina • casement reveals',0x6a3526,.58,.42),
    seam:material('Blackened bronze • hairline',0x321e24,.6,.415),
    ink:material('Peacock enamel • midnight',0x143c51,.32,.25),
    teal:material('Baked turquoise enamel • edging',0x0b727f,.32,.26),
    gem:material('Lagoon beryl • rose cut',0xffffff,.29,.148,{emissive:0x004f57,emissiveIntensity:.42}),
    lance:material('Lodestone • vermilion and ice',0xffffff,.3,.24),
    dial:material('Vellum • pen and ink wind rose',dial ? 0xead8bf : 0xffdf95,.04,.76,{map:dial}),
    sky:material('Cloisonné • beyond the north pass',sky ? 0xdce6f7 : 0x185088,.12,.455,{map:sky}),
  };
}

function makeCase(parent,m,isLid) {
  // Thin lid and deep instrument case share the same crimped lip.
  const depth = isLid ? .63 : 1;
  const turning = (mat, profile, steps = 96) =>
    metalwork(parent,mat,profile.map(([r,z,f]) => [r,z < .058 ? .058+(z-.058)*depth : z,f]),steps);
  turning(m.brass,[
    [0,-.233,.54],[.74,-.233,.65],[.781,-.232,1],[.824,-.228,1.21],
    [.876,-.209,1],[.937,-.183,.78],[.957,-.173,.73],[.973,-.16,1.3],
    [.994,-.136,1.08],[.999,-.117,.61],[.985,-.103,.4],[.978,.031,.51],
    [1,.055,.82],[1.011,.062,1.14],[1.015,.077,1.2],[1.01,.101,1],
    [1,.113,.62],[.903,.118,.65],[.849,.093,.64],[.805,.047,.5],[0,.047,.39]
  ]);
  turning(m.ink,[
    [.979,-.111,.35],[.99,-.107,.67],[1.002,-.085,1],[1.007,-.062,1.1],
    [1.007,.011,1.18],[1.001,.031,.8],[.991,.046,.5],[.981,.05,.35]
  ]);
  turning(m.gold,[
    [.98,-.125,.5],[1.002,-.117,.82],[1.009,-.105,1.14],[1.009,-.095,1.1],[.997,-.083,.68]
  ]);
  turning(m.gold,[
    [.992,.025,.62],[1.01,.036,1.1],[1.014,.046,1.25],[1.011,.056,.79],[.984,.063,.58]
  ]);
  metalwork(parent,m.dark,[
    [.826,.061,.37],[.98,.08],[.989,.12,.62],[.983,.134,.69],
    [.937,.152,1],[.844,.144,.58],[.826,.117,.5],[.826,.061,.28]
  ]);
  metalwork(parent,m.gold,[
    [.938,.12,.56],[.978,.113,.7],[.989,.126,.86],[.987,.143,1.27],
    [.975,.158,1.37],[.968,.16,1.02],[.946,.16,.97],[.938,.154,.67],[.938,.122,.42]
  ]);
  metalwork(parent,isLid ? m.ink : m.teal,[
    [.869,.137,.5],[.946,.137,.4],[.939,.157,.82],[.93,.163,1.15],
    [.895,.163,1.21],[.879,.154,.72],[.875,.137,.4]
  ]);
  metalwork(parent,m.gild,[
    [.821,.061,.4],[.879,.117,.7],[.89,.153,.74],[.888,.166,1.12],
    [.876,.174,1.32],[.859,.172,1.21],[.847,.162,1.07],[.841,.142,.7],
    [.827,.088,.63],[.821,.067,.39],[.82,.057,.38]
  ]);
  wire(parent,m.dark,.839,.009,.117,96,6);
  // The radial spacers and bosses are individually fitted to the rims.
  repeat(parent,32,.913,.165,(piece,i)=>{
    if (i%4 !== 0) {
      const bead = mount(piece,new THREE.SphereGeometry(i%2 ? .012 : .017,8,5),m.gild);
      bead.scale.z = .62;
    } else {
      relief(piece,m.brass,[[0,.058],[-.085,0],[0,-.062],[.085,0]],-.021,.027,.008);
      relief(piece,m.gild,[[0,.049],[-.07,0],[0,-.049],[.07,0]],.006,.007,.004);
      gem(piece,m.gem,.044,.029,.017,.016,4);
    }
  },PI/8);
  const side = node(parent,0,0,.058-.088*depth);
  side.scale.z = depth;
  repeat(side,24,1.004,0,(piece,i)=>{
    piece.rotation.order = 'ZXY';
    piece.rotation.x = -PI/2;
    if (i%2) {
      relief(piece,m.gold,[[0,.039],[-.042,0],[0,-.039],[.042,0]],-.003,.008,.005);
    } else {
      relief(piece,m.brass,[[-.12,0],[-.045,-.027],[0,-.063],[.045,-.027],
        [.12,0],[.045,.027],[0,.063],[-.045,.027]],-.012,.018,.004);
      relief(piece,m.gild,[[-.102,0],[0,-.037],[.102,0],[0,.037]],.003,.009,.003);
      gem(piece,m.gem,.043,.028,.015,.012,4);
    }
  });
  // Back is an inset medallion with a second, quieter version of the polar star.
  const back = node(parent,0,0,.058-.291*depth);
  back.rotation.y = PI;
  metalwork(back,m.ink,[
    [0,-.018],[.81,-.018],[.809,.001,.4],[.776,.017,.6],
    [.722,.024,.95],[.62,.03,1.23],[.24,.04,1.12],[0,.04,.83]
  ]);
  wire(back,m.gold,.801,.019,.002);
  wire(back,m.brass,.694,.01,.029);
  wire(back,m.gild,.457,.009,.04);
  wire(back,m.teal,.426,.017,.036);
  repeat(back,16,.6,.034,(piece,i)=>{
    const l = i % 4 ? .053 : .082;
    relief(piece,m.gold,[[0,l],[-.024,0],[0,-l],[.024,0]],-.007,.012,.003);
  });
  sunburst(back,m.brass,.058,.53,.53,.247,.069,.71);
  wire(back,m.dark,.127,.021,.105,32);
  wire(back,m.gild,.112,.014,.128,32);
  gem(back,m.gem,.104,.104,.128,.03);
}

function jewelSetting(parent, m, r, z) {
  const boss = node(parent,0,0,z);
  boss.scale.setScalar(r);
  metalwork(boss,m.dark,[
    [0,-.34],[.86,-.34],[1,-.16],[1,-.04],[.9,.047],[.66,.091],[0,.09]
  ],40);
  metalwork(boss,m.gold,[
    [0,-.12],[.92,-.12],[1,.005,.72],[1.01,.1,1.1],[.97,.165,1.46],
    [.9,.178,1.09],[.79,.172,1],[.714,.225,1.22],[.675,.197,.63],[0,.185,.5]
  ],40);
  wire(boss,m.seam,.692,.033,.222,32,6);
  wire(boss,m.gild,.687,.043,.266,32,6);
  gem(boss,m.gem,.65,.65,.257,.36,10);
}

function makeLid(parent, m) {
  makeCase(parent,m,true);
  mount(parent,new THREE.CircleGeometry(.835,96),m.sky,0,0,.082);
  const sky = node(parent,0,.15,.088);
  wire(sky,m.gold,.33,.010,.005,64,6);
  wire(sky,m.gild,.463,.006,.001,72,6);
  repeat(sky,8,.462,.009,(item,i)=>{
    const r = i % 2 ? .014 : .026;
    relief(item,m.gild,[[0,r*1.6],[-r,0],[0,-r*1.6],[r,0]],-.008,.009,.003);
  });
  sunburst(sky,m.gild,.017,.406,.313,.264,.064,.59);
  jewelSetting(sky,m,.097,.069);
}

function pointer(parent,m) {
  const arm = node(parent,0,0,.116);
  arm.rotation.z = needleAngle;
  const lancet = (isNorth) => {
    const blade = node(arm);
    if (!isNorth) blade.rotation.z = PI;
    const outline = isNorth ?
      [[.078,.049],[.089,.193],[.121,.238],[.092,.366],[.002,.711]] :
      [[.076,.049],[.069,.262],[.117,.466],[.002,.616]];
    const rim = outline.map(([x,y]) => [-x,y]).concat([...outline].reverse());
    relief(blade,m.gold,rim,-.003,.023,.006);
    const tris = [];
    const cols = isNorth ? [0xff3e2b,0xb50b21,0xff7350,0xe91622] :
      [0xc9f8ee,0x497697,0xedffff,0x47bdd3];
    const pieces = isNorth ?
      [[.069,.07,.048],[.077,.193,.067],[.108,.24,.072],[.081,.36,.062],[.001,.679,.028]] :
      [[.064,.068,.045],[.056,.267,.067],[.102,.46,.052],[.001,.597,.028]];
    for (let n = 0; n < pieces.length-1; ++n) {
      const [x,y,h] = pieces[n], [x1,y1,h1] = pieces[n+1];
      for (const q of [-1,1]) {
        const a = [x*q,y,.026], b = [x1*q,y1,.026];
        const c = [0,y,h], d = [0,y1,h1], k = q < 0 ? 0 : 1;
        const face = isNorth && n === 1 ? cols[k+2] : cols[k];
        tris.push(q > 0 ? [a,b,d,face] : [b,a,d,face]);
        tris.push(q > 0 ? [a,d,c,cols[k]] : [d,a,c,cols[k]]);
      }
    }
    facets(blade,m.lance,tris);
  };
  lancet(true);
  lancet(false);
  metalwork(arm,m.ink,[
    [0,-.04],[.139,-.04],[.152,-.02],[.152,-.001],[.135,.019],[0,.019]
  ],40);
  wire(arm,m.gild,.144,.01,-.002,40,6);
  jewelSetting(arm,m,.123,.071);
}

function hinge(base, lid, pivot, m) {
  const axle = node(pivot);
  axle.rotation.y = PI/2;
  metalwork(axle,m.seam,[[0,-.414],[.056,-.414],[.056,.414],[0,.414]],26);
  for (let i = -2; i <= 2; ++i) {
    const isLid = i % 2 !== 0;
    const sleeve = node(axle,0,0,.15*i);
    metalwork(sleeve,isLid ? m.gold : m.brass,[
      [.039,-.072,.55],[.075,-.072,.7],[.084,-.065,1.26],[.084,-.046,1.08],
      [.079,-.039,.73],[.081,-.032,.94],[.081,.032,1.08],[.079,.039,.64],
      [.084,.046,1.12],[.084,.065,1.26],[.075,.072,.7],[.039,.072,.52]
    ],32);
    const place = node(isLid ? lid : base, .15*i, isLid ? -1.035 : 1.035, .189);
    if (isLid) place.rotation.z = PI;
    const shape = [[-.061,0],[-.061,-.117],[-.05,-.163],[0,-.202],[.05,-.163],[.061,-.117],[.061,0]];
    relief(place,m.brass,shape,-.052,.071,.009);
    wire(place,m.dark,.024,.007,.024,16,6).position.y = -.138;
    mount(place,new THREE.SphereGeometry(.021,12,6),m.gild,0,-.138,.024);
  }
  for (const dir of [-1,1]) {
    const cap = node(axle,0,0,dir*.372);
    if (dir < 0) cap.rotation.x = PI;
    metalwork(cap,m.gild,[
      [0,0],[.093,0],[.098,.013],[.094,.032],[.068,.044],[0,.044]
    ],28);
    wire(cap,m.dark,.054,.008,.045,24,6);
    gem(cap,m.gem,.046,.046,.046,.02,8);
  }
}

function catchPlate(parent,m,lid) {
  const plate = node(parent,0,lid ? .994 : -.994,.163);
  if (!lid) plate.rotation.z = PI;
  const tab = [[0,.106],[-.12,.072],[-.182,.007],[-.172,-.039],
    [-.092,-.074],[0,-.131],[.092,-.074],[.172,-.039],[.182,.007],[.12,.072]];
  relief(plate,m.brass,tab,-.041,.06,.014);
  relief(plate,m.gold,tab.map(([x,y])=>[x*.87,y*.81]),.014,.019,.009);
  relief(plate,m.ink,[[0,.066],[-.137,0],[0,-.086],[.137,0]],.029,.01,.006);
  relief(plate,m.gild,[[0,.056],[-.087,0],[0,-.066],[.087,0]],.035,.014,.004);
  if (lid) gem(plate,m.gem,.055,.045,.052,.026,6);
  else {
    relief(plate,m.dark,[[0,.042],[-.057,0],[0,-.051],[.057,0]],.045,.008,.005);
    gem(plate,m.gem,.039,.028,.057,.012,4);
  }
}

function chainLink(parent, m, half, width, section, segments = 28) {
  const loop = [];
  for (let i = 0; i < 16; ++i) {
    const a = i*PI/8;
    loop.push(V(half*cos(a),width*sin(a),0));
  }
  return mount(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop,true),
    segments,section,8,true),m);
}

function makeChain(parent,m) {
  const post = node(parent,0,0,-.024);
  post.rotation.z = bearing;
  const neck = node(post);
  neck.rotation.y = PI/2;
  metalwork(neck,m.brass,[
    [0,.961],[.151,.961],[.165,1.006],[.165,1.024,1.23],
    [.154,1.041,.99],[.131,1.057,.75],[.101,1.068,.65],[.09,1.102],
    [.092,1.159],[.108,1.166],[.099,1.214],[.068,1.239],[0,1.239]
  ],48);
  wire(neck,m.gold,.147,.012,1.046,40);
  wire(neck,m.seam,.094,.015,1.102,32);
  metalwork(neck,m.gold,[
    [.083,1.105,.41],[.113,1.109,.7],[.122,1.122,1.15,.008],
    [.122,1.183,1,.008],[.113,1.198,1.16],[.092,1.198,.8]
  ],72,18);
  const bow = node(post,1.383);
  bow.rotation.x = .31;
  chainLink(bow,m.gold,.167,.192,.037,40);
  const keeper = node(post,1.238);
  keeper.rotation.x = .31;
  relief(keeper,m.brass,[[-.065,.088],[.016,.08],[.059,0],[.016,-.08],[-.065,-.088]],-.06,.122,.01);
  wire(keeper,m.gild,.048,.01,.074,20);
  gem(keeper,m.gem,.04,.04,.074,.02,8);

  // Alternate the planes of adjacent links to actually thread the oval eyes.
  const strand = node(post);
  strand.rotation.x = PI/2-elevation;
  const path = new THREE.CatmullRomCurve3([
    V(1.59,.006,0),V(1.845,.054,.029),V(2.107,-.009,.081),
    V(2.285,-.156,.131),V(2.28,-.355,.184),V(2.125,-.565,.259),V(2.05,-.669,.3)
  ]);
  const n = 9, front = V(0,0,1);
  for (let i = 0; i < n; i++) {
    const t = i/(n-1);
    const a = path.getPointAt(t), dx = path.getTangentAt(t);
    const dy = front.clone().cross(dx).normalize();
    const link = node(strand, a.x,a.y,a.z);
    link.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dx,dy,dx.clone().cross(dy)));
    link.rotateX((i%2 ? .47 : -1.09)+.16*sin(i*.8));
    chainLink(link,i % 2 ? m.gild : m.gold,.102,.064,.022);
  }
  const last = path.getPointAt(1);
  const charm = node(strand,last.x,last.y,last.z);
  charm.rotation.z = -.36;
  charm.rotation.y = .21;
  const eye = node(charm,0,-.129);
  chainLink(eye,m.gold,.048,.065,.017,22);
  const stone = node(charm,0,-.372);
  const outline = [[0,.221],[-.066,.1],[-.12,.036],[-.069,-.067],
    [0,-.251],[.069,-.067],[.12,.036],[.066,.1]];
  relief(stone,m.brass,outline,-.034,.068,.008);
  for (const sign of [-1,1]) {
    const mountPoint = node(stone,0,0,sign*.039);
    if (sign < 0) mountPoint.rotation.y = PI;
    relief(mountPoint,m.gild,outline.map(([x,y])=>[x*.88,y*.9]),-.011,.02,.005);
    relief(mountPoint,m.ink,[[0,.152],[-.086,.031],[0,-.172],[.086,.031]],.009,.009,.004);
    gem(mountPoint,m.gem,.071,.139,.02,.044,4);
  }
}

export function createProp() {
  const group = new THREE.Group(), base = node(group);
  group.name = 'Wayfinder’s pocket compass';
  // 96 mm case diameter including the brass lip.
  base.scale.setScalar(.0473);
  base.rotation.x = -PI/2;
  const m = palette();
  makeCase(base,m,false);
  mount(base,new THREE.CircleGeometry(.835,96),m.dial,0,0,.078);
  pointer(base,m);
  const pivot = node(base,0,1.035,.205);
  const joint = node(pivot);
  joint.rotation.x = 59*PI/180;
  const lid = node(joint,0,1.035,-.205);
  makeLid(lid,m);
  hinge(base,lid,pivot,m);
  catchPlate(base,m,false);
  catchPlate(lid,m,true);
  makeChain(base,m);
  return group;
}
