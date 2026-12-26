import * as THREE from 'three';

// The colour of the buried growth zones is quite different from that of the
// polished outer crystal. Paint the former on a set of cut, refracting planes.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (s, k = 1) => new THREE.Color(s).multiplyScalar(k);
const mix = (a, b, t) => a.clone().lerp(b, t);
const sub = (a, b) => a.clone().sub(b);
const add = (a, b, s = 1) => a.clone().addScaledVector(b, s);
const full = Math.PI * 2;

function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Column variants represent a face reflecting the skylight, a face looking
// through the stone and a face in total internal reflection, respectively.
function growthZones() {
  const rand = randomStream(793073);
  const canvas = document.createElement('canvas');
  const w = 192, h = 896;
  canvas.width = w * 12;
  canvas.height = h;
  const g = canvas.getContext('2d');
  const palettes = [
    ['#fff4ff', '#ff93f5', '#c863ff', '#8d3aee', '#c638ff', '#7626ed', '#392ab4', '#211641'],
    ['#ffe2fe', '#d065ff', '#902af8', '#5c13d0', '#a824ef', '#5715c1', '#2e2197', '#180e41'],
    ['#e9d7ff', '#8455ff', '#4623c2', '#300984', '#560faf', '#351394', '#16186a', '#120e2f']
  ];
  for (let i = 0; i < 12; i++) {
    g.save();
    g.translate(w * i, 0);
    g.scale(w, h);
    g.beginPath();
    g.rect(0, 0, 1, 1);
    g.clip();
    const poly = (pts, col, a) => {
      g.globalAlpha = a;
      g.fillStyle = col;
      g.beginPath();
      for (let j = 0; j < pts.length; j += 2) g.lineTo(pts[j], pts[j + 1]);
      g.closePath();
      g.fill();
    };
    const grad = (x, y, xx, yy, stops) => {
      const f = g.createLinearGradient(x, y, xx, yy);
      stops.forEach(([v, col]) => f.addColorStop(v, col));
      return f;
    };
    const stops = [0, .14, .24, .35, .49 + rand() * .1, .67, .83, 1];
    g.fillStyle = grad(0, 0, 0, 1, palettes[i % 3].map((c, j) => [stops[j], c]));
    g.fillRect(0, 0, 1, 1);
    if (i % 2) { g.translate(1, 0); g.scale(-1, 1); }
    const azur = '#85baff', rose = '#fe81f9', light = '#fff0ff';
    const veil = grad(0, .28, 0, .91, [[0, '#ffffffff'], [.38, rose], [1, '#cd49fd00']]);
    poly([0, .23, .69, .37, .96, .97, 0, .72], '#351179', .28);
    poly([1, .25, 1, .8, rand() * .45, .68], veil, .34);
    poly([0, .9, 1, .61, 1, .9, .2, .94], azur, .22);
    poly([0, .34, 1, .23, 1, .28, .35, .52], '#6222be', .28);
    // A sequence of nested, interrupted phantom terminations in the body.
    const x = -.22 + 1.43 * rand(), y = .335 + rand() * .29;
    for (const [d, a] of [[0,.35],[.026,.22],[.038,.12],[.16,.14]]) {
      const p = y + d;
      const ref = grad(x, p, x, p + .235, [[0, light], [.32, rose], [1, '#ff71df00']]);
      poly([-.1,p+.32*x, x,p, 1.1,p+.19*(1-x), 1.1,p+.35, -.1,p+.42], ref, i%3===1 ? a*.65 : a);
      poly([-.1,p+.32*x, x,p, 1.1,p+.19*(1-x), x,p+.004], light, a * .74);
    }
    for (let j = 0; j < 8; j++) {
      const u = rand(), v = .29 + rand() * .62, s = (rand() - .5) * .75;
      poly([u,v, u+s,v+.17*rand(), u+s*.8,v+.16*rand()], j % 3 ? rose : azur, .08 + rand() * .18);
    }
    // Crown facets and reflected slivers along the long edges.
    poly([0,.24, .52,0, .61,.167], light, .28);
    poly([1,.24, .52,0, .61,.167], '#371c9a', .32);
    poly([0,.24, .61,.167, 1,.24], rose, .23);
    poly([0,.24, .61,.167, .22,.225], light, .32);
    poly([0,.24, 0,.68, .085,.39, .073,.25], light, .68);
    poly([1,.26, .948,.56, .965,.74, 1,.82], azur, .72);
    const bounce = grad(0,.6,0,.87,[[0,'#110d6a00'],[.65,'#638dff'],[1,'#5136e300']]);
    poly([0,.63, .55,.82, 1,.51, 1,.71, .36,.91, 0,.78],bounce,.48);
    poly([.2,.69, .84,.57, .68,.696], '#48109b',.35);
    const shine = grad(0,.245,.18,.8,[[0,'#ffffff'],[.23,'#ffe4ff'],[1,'#ff36f000']]);
    poly([.12,.28, .147,.321, .107,.76],shine,.60);
    poly([.17,.333, .165,.36, .158,.58],shine,.39);
    poly([.98,.66, .91,.75, .95,.55],light,.43);
    for (let j = 0; j < 26; j++) {
      const u = rand(), v = .16 + .72 * rand(), s = .006 + .024 * rand();
      poly([u,v, u+rand()*.045,v+.11*rand(), u+s,v+.24*rand()], j % 2 ? '#c495ff' : '#251067', rand() * .15);
    }
    for (let j = 0; j < 18; j++) {
      const u = rand(), v = y - .04 + .21 * rand() + Math.abs(x-u) * .15;
      const s = .002 + .009 * rand() ** 3;
      poly([u,v-s, u+s*1.9,v, u,v+s*.79, u-s*1.8,v], light, .34 + .53 * rand());
    }
    g.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'Amethyst • phantom growth and internal reflections';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function stoneGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const g = canvas.getContext('2d');
  const rand = randomStream(214426);
  g.fillStyle = '#cbd0e0';
  g.fillRect(0,0,768,768);
  function flake(x,y,l,w,col) {
    const u = l*(.17+.16*rand());
    g.beginPath();
    g.moveTo(x-l,y);
    g.lineTo(x-u,y-w*.76);
    g.lineTo(x+l*.82,y-w);
    g.lineTo(x+l,y+w*.18);
    g.lineTo(x+u,y+w*.45);
    g.closePath();
    g.fillStyle=col;
    g.fill();
  }
  g.translate(384,384);
  g.rotate(-.192);
  for (let i=0; i<78; i++) {
    const x=920*rand()-460, y=920*rand()-460;
    const len = 18+rand()*150, width=3+rand()*31;
    const brush = g.createLinearGradient(x,y-width,x,y+width*.4);
    brush.addColorStop(0,'#40446e23'); brush.addColorStop(1,'#66648100');
    flake(x,y,len,width,brush);
    if (i%2) flake(x-len*.12,y-width*.82,len*.86,width*.14,'#f7e3fc51');
  }
  for (let i=0; i<43; i++) {
    const x=920*rand()-460, y=920*rand()-460;
    for (let j=0; j<6; j++) {
      const a=x+rand()*61, b=y+rand()*20;
      const len=2+rand()*8;
      flake(a,b,len,len*.74,'#40436a4d');
      flake(a,b+len*.22,len*.8,len*.32,'#fbe8ff99');
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'Basalt • chipped strata';
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Batch the stone cuts by surface finish. Every triangle retains its own
// plane normal, including the tiny ground facets on the quartz edges.
class Cuts {
  constructor(name, options) {
    this.material = new THREE.MeshStandardMaterial({name, vertexColors:true, ...options});
    this.p = []; this.n = []; this.c = []; this.uv = [];
  }
  tri(a, b, c, col, out, uv = [[0,0],[1,0],[0,1]]) {
    const vertices = [a,b,c];
    const n = sub(b,a).cross(sub(c,a));
    if (n.lengthSq() < 1e-20) return;
    n.normalize();
    const invert = n.dot(out) < 0;
    if (invert) n.negate();
    for (const k of invert ? [0,2,1] : [0,1,2]) {
      const p = vertices[k], v = col.isColor ? col : col[k];
      this.p.push(p.x,p.y,p.z);
      this.n.push(n.x,n.y,n.z);
      this.c.push(v.r,v.g,v.b);
      this.uv.push(...uv[k]);
    }
  }
  quad(a,b,c,d,cols,out,uv = [[0,0],[1,0],[1,1],[0,1]]) {
    const cs = cols.isColor ? [cols,cols,cols,cols] : cols;
    this.tri(a,b,c,cs,out,uv);
    this.tri(a,c,d,[cs[0],cs[2],cs[3]],out,[uv[0],uv[2],uv[3]]);
  }
  build(group) {
    if (!this.p.length) return;
    const geo = new THREE.BufferGeometry();
    for (const [name,data,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2]]) {
      geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    }
    const mesh = new THREE.Mesh(geo,this.material);
    mesh.name = this.material.name;
    group.add(mesh);
  }
}

export const view = [.28, .43, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'The amethyst seam';
  prop.rotation.y = Math.atan2(view[0], view[2]);
  const atlas = growthZones();
  const heart = new Cuts('Amethyst • violet phantom quartz', {
    map:atlas, roughness:.29, metalness:.09,
    emissiveMap:atlas, emissive:0xffffff, emissiveIntensity:.39
  });
  const glass = new Cuts('Amethyst • translucent outer growth', {
    transparent:true, opacity:.23, depthWrite:false, roughness:.13, metalness:.31
  });
  const bevel = new Cuts('Amethyst • ground crystal arrises', {roughness:.18, metalness:.15});
  const sun = new Cuts('Quartz • reflected skylight', {roughness:.12, emissive:0xffe2ff, emissiveIntensity:.42});
  const matrix = new Cuts('Basalt • plum slate and weathered blue rind', {roughness:.78});
  matrix.material.map = stoneGrain();
  const agate = new Cuts('Chalcedony • banded pearl and lilac', {roughness:.44, metalness:.09});
  const gold = new Cuts('Native gold • honeyed mineral seam', {roughness:.33, metalness:.59});

  const rand = randomStream(617923);
  const jitter = span => span * (2 * rand() - 1);
  const up = V(0,1,0);
  const faceUV = (i,u,v) => [(i+.036+.928*u)/12, .008+.984*v];

  function crystal(root,tip,r,turn,tint = 0xffffff) {
    const base = V(...root), crown = V(...tip);
    const axis = sub(crown,base);
    const length = axis.length();
    axis.normalize();
    const U = axis.clone().cross(V(0,0,1)).normalize();
    const W = U.clone().cross(axis).normalize();
    const broad = r > .115;
    const A = [], B = [], D = [];
    // The tip grows off-centre and meets six shoulders at unequal heights.
    const point = add(add(crown,U,jitter(.21)*r),W,jitter(.16)*r);
    const reach = Math.min(r * (1.42 + jitter(.17)), length*.47);
    const variation = Math.floor(rand()*4);
    const inset = broad ? .026 : .048;
    for (let i = 0; i < 6; i++) {
      const theta = turn + full*i/6 + jitter(.065);
      const d = add(U.clone().multiplyScalar(Math.cos(theta)),W,Math.sin(theta));
      const size = r * (1 + jitter(.055));
      const gap = reach * (1 + (i % 2 ? .105 : -.105) + jitter(.074));
      D.push(d);
      A.push(add(base,d,size));
      B.push(add(add(crown,axis,-gap), d, size*.962));
    }
    const buried = p => add(mix(base,p,.977),axis,.005*r);
    const inside = (p,i) => add(buried(p),D[i],-r*(broad ? .029 : .018));
    const peak = buried(point);
    const gleam = C(0xffeaff,1.55);
    for (let i = 0; i < 6; i++) {
      const j = (i+1)%6, k = (i+5)%6;
      const radial = mix(D[i],D[j],.5).normalize();
      const out = add(radial,axis,.68);
      const kind = radial.x < -.28 ? 0 : radial.x > .46 ? 2 : 1;
      const col = 3*((variation+i)%4)+kind;
      const hue = C(tint,1 + jitter(.075));
      const ca = inside(A[i],i), cb = inside(A[j],j);
      const cc = inside(B[j],j), cd = inside(B[i],i);
      // Subsurface cut. The side and the terminal pyramid share an atlas.
      heart.quad(ca,cb,cc,cd,hue,radial,
        [faceUV(col,0,0),faceUV(col,1,0),faceUV(col,1,.76),faceUV(col,0,.76)]);
      const cap = 3*((variation+i+1)%4)+(kind + (i%2 === 0 ? 1 : 0))%3;
      heart.tri(cd,cc,peak,[C(tint,.65),C(tint,.58),C(tint,1.18)],out,
        [faceUV(cap,0,.76),faceUV(cap,1,.76),faceUV(cap,.51,1)]);
      bevel.tri(ca,cb,base,C(0x331458),axis.clone().negate());

      const a = mix(A[i],A[j],inset), b = mix(A[j],A[i],inset);
      const c = mix(B[j],B[i],inset), d = mix(B[i],B[j],inset);
      const outerA = mix(A[i],A[k],inset), outerB = mix(B[i],B[k],inset);
      const low = C(0x2c196f), high = C([0xc385fb,0x9948f7,0x471b95][kind]);
      glass.quad(a,b,c,d,[low,low,high,high],radial);
      glass.tri(mix(d,point,inset*.45),mix(c,point,inset*.45),point,[high,high,C(0xffccfa)],out);

      const brightEdge = (variation+i)%3 !== 1;
      const edgeLo = C(brightEdge ? 0x5d39af : 0x38217c);
      const edgeMid = C(brightEdge ? 0xb06dfa : 0x6c3ed6);
      const edgeHi = C(brightEdge ? 0xf497ff : 0x966dff,1.18);
      const u = mix(a,d,.55), v = mix(outerA,outerB,.55);
      bevel.quad(a,outerA,v,u,[edgeLo,edgeLo,edgeMid,edgeMid],D[i]);
      bevel.quad(u,v,outerB,d,[edgeMid,edgeMid,edgeHi,edgeHi],D[i]);
      bevel.tri(d,outerB,point,[edgeHi,edgeHi,gleam],add(D[i],axis,.73));
      const glint = C(i%2 ? 0xbfa9ff : 0xffc4fa,1.1);
      bevel.quad(d,c,mix(c,point,inset*.45),mix(d,point,inset*.45),
        [glint,edgeHi,edgeHi,glint],out);
      // Thin flashes breaking up the bevel. Keep each one on its cut plane.
      if (brightEdge && broad) {
        const p = mix(a,d,.63+jitter(.16)), q = mix(outerA,outerB,.91);
        sun.tri(add(p,D[i],.0004),add(q,D[i],.0004),add(d,D[i],.0004),gleam,D[i]);
        const r1 = mix(c,d,.82+jitter(.12));
        sun.tri(add(d,out,.00035),add(r1,out,.00035),add(mix(d,point,.10),out,.00035),gleam,out);
      }
    }
  }

  // Slice the actual rock triangles with continuous fields. Branches flow
  // across changing face normals and right round the back of the specimen.
  const sunDir = V(-.45,.85,.28).normalize();
  function oreNode(p,c) {
    const {x,y,z} = p;
    const m = .76 + .34*Math.sin(7*x-5*z+3*y) + .17*Math.cos(16*x+4*y);
    const offset = .081*Math.sin(6*x+4*z) + .039*Math.sin(22*x+12*z);
    return {p,c,
      f:(y+.23*x-.36 + .065*z + offset)/m,
      g:(y-.72*x-.095-.17*z+.061*Math.sin(13*z-5*x+15*y))/(1.42-m*.4),
      h:y-.44*x-.54-.15*z + .08*Math.cos(17*z+11*x)};
  }
  function bisect(poly,key,t) {
    const left = [], right = [];
    let a = poly[poly.length-1];
    for (const b of poly) {
      if ((a[key]<t) !== (b[key]<t)) {
        const k = (t-a[key])/(b[key]-a[key]);
        const e = {p:mix(a.p,b.p,k), c:mix(a.c,b.c,k)};
        for (const f of ['f','g','h']) e[f] = a[f]+k*(b[f]-a[f]);
        left.push(e); right.push(e);
      }
      (b[key] < t ? left : right).push(b);
      a=b;
    }
    return [left,right];
  }
  const oreBeds = [
    ['f',[-.037,-.025,-.018,.007,.014,.019,.025,.039],
      [0x352033,0x935027,0xe18c32,0xffdf74,0xffb239,0x8d4927,0x42273c]],
    ['g',[-.018,-.011,.001,.006,.013],
      [0x382138,0xcb7424,0xffce60,0x69382a]],
    ['h',[-.014,-.007,.002,.005],
      [0x251a32,0x38283d,0x96747d]]
  ];
  const pockets = [];
  function outcrop(poly,n,level=0) {
    if (poly.length < 3) return;
    if (level === oreBeds.length) {
      for (let i=1; i<poly.length-1; i++) {
        const a=poly[0], b=poly[i], c=poly[i+1];
        matrix.tri(a.p,b.p,c.p,[a.c,b.c,c.c],n);
      }
      return;
    }
    const [key,limits,colors] = oreBeds[level];
    let rest = poly;
    for (let j=0; j<limits.length && rest.length; j++) {
      const [slice,extra] = bisect(rest,key,limits[j]);
      rest=extra;
      if (j === 0) { outcrop(slice,n,level+1); continue; }
      const ochre = level < 2 && j > 1 && j < limits.length-1;
      const layer = ochre ? gold : matrix;
      const shade = C(colors[j-1],(.88+.32*Math.max(0,sunDir.dot(n))) * (1+jitter(.1)));
      if (level===0 && j===3 && slice.length>=3 && n.y>-.4) {
        const p = slice.reduce((result,v)=>result.add(v.p),V(0,0,0)).multiplyScalar(1/slice.length);
        const reach = Math.max(...slice.map(v=>v.p.distanceTo(p)));
        if (reach>.042) pockets.push({p,n,reach});
      }
      for (let i=1; i<slice.length-1; i++) {
        layer.tri(slice[0].p,slice[i].p,slice[i+1].p,shade,n);
      }
    }
    outcrop(rest,n,level+1);
  }

  const rockShadow = C(0x231d35), rockLight = C(0x787ba1);
  function slate(a,b,c,out,dye=1,seam=true) {
    const n = sub(b,a).cross(sub(c,a)).normalize();
    if (n.dot(out)<0) n.negate();
    const k = (.73+.31*Math.max(0,n.dot(sunDir))+jitter(.095))*dye;
    const pigment = p => {
      const v = Math.min(1,Math.max(0, .08+.57*p.y+.38*n.y+.13*Math.cos(4*p.z-6*p.x)));
      const c = mix(rockShadow,rockLight,v).multiplyScalar(k);
      if (p.y>.42) c.lerp(C(0x9f61c7), Math.min(.27, (p.y-.42)*1.44));
      return c;
    };
    if (seam) outcrop([a,b,c].map(p=>oreNode(p,pigment(p))),n);
    else matrix.tri(a,b,c,[pigment(a),pigment(b),pigment(c)],n);
  }

  // The rim is a broken lithic crust, highest at the back. Its concentric
  // mineral layers follow the same fractures as the darker host rock.
  const perimeter = [
    [1.09,-.1,.58], [1.01,.25,.54], [.83,.54,.58], [.61,.71,.55],
    [.25,.81,.49], [.016,.78,.52], [-.26,.9,.46], [-.54,.76,.54],
    [-.84,.63,.57], [-.98,.38,.63], [-1.11,.06,.61], [-1.02,-.27,.56],
    [-.82,-.52,.6], [-.60,-.69,.67], [-.22,-.82,.61], [.22,-.78,.68],
    [.52,-.71,.58], [.81,-.53,.55], [1.03,-.36,.55]
  ];
  const top = perimeter.map(([x,z,y])=>V(x*.90,y,z*.86));
  const lobe = (width,y,offset) => perimeter.map(([x,z],i)=>{
    const r = width+jitter(.045);
    return V(r*x+offset,jitter(.036)+y+.047*Math.sin(i*1.8+y),r*z);
  });
  const bottom = perimeter.map(([x,z])=>V(x*.77+.044,.014,z*.73));
  const layers = [bottom,lobe(.92,.115,.03),lobe(1,.316,.035),top];
  const root = V(0,.275,0);
  for (let i=0; i<top.length; i++) {
    const j=(i+1)%top.length;
    slate(bottom[i],bottom[j],V(0,.014,0),V(0,-1,0),.8,false);
    for (let row=1; row<layers.length; row++) {
      const [a,b,c,d] = [layers[row-1][i],layers[row-1][j],layers[row][j],layers[row][i]];
      const out = sub(mix(a,c,.5),root);
      if (i%3 === row-1) {
        slate(a,b,d,out); slate(b,c,d,out);
      } else {
        slate(a,b,c,out); slate(a,c,d,out);
      }
    }
  }

  const bowl = V(-.04,.475,-.052);
  let prev = top;
  for (const [s,raise,color] of [
    [.048,.031,0x71547c], [.091,.022,0xc18fb4], [.109,.031,0x70405f], [.16,.022,0xffd9bb],
    [.194,.004,0x865999], [.235,.016,0xebadf3], [.32,-.042,0x9152bd],
    [.43,-.051,0x543185], [.88,-.04,0x2a164a]
  ]) {
    const next = top.map((p,i)=>{
      const a = mix(p,bowl,s+.012*Math.cos(i*2.18+s*7));
      a.y+=raise+.009*Math.sin(i*4.12+s*8);
      return a;
    });
    for (let i=0; i<top.length; i++) {
      const j=(i+1)%top.length;
      const tint = C(color,1+jitter(.16));
      agate.quad(prev[i],prev[j],next[j],next[i],tint,up);
      if (s>.8) agate.tri(next[i],next[j],bowl,tint,up);
    }
    prev = next;
  }

  const crags = [];
  function crag(x,z,w,h,d,angle,count=7) {
    const start = matrix.p.length;
    const floor = .017+.001*crags.length;
    const center = V(x,.014+h*.36,z);
    const bank = [[],[],[],[]];
    const cap = C(0x746788,1+jitter(.18));
    const slope = jitter(.23);
    const spin = rand();
    const dye = .86+jitter(.17);
    const corners = [[.74,0],[1,.41],[.81,.88],[.66,1]];
    const right = V(Math.cos(angle),0,-Math.sin(angle));
    const deep = V(Math.sin(angle),0,Math.cos(angle));
    for (let i=0; i<count; i++) {
      const theta = full*i/count + spin + jitter(.14);
      const rad = 1+jitter(.15), dx = rad*Math.cos(theta), dz = rad*Math.sin(theta);
      const position = add(right.clone().multiplyScalar(w*dx),deep,d*dz);
      for (let k=0; k<4; k++) {
        const [scale,f] = corners[k];
        const foot = V(x,(k===0 ? floor : .014)+h*f*(1+slope*dx+.07*dz),z);
        bank[k].push(add(add(foot,right,.18*w*f),position,scale+jitter(.05)));
      }
    }
    for (let i=0; i<count; i++) {
      const j = (i+1)%count;
      for (let k=1; k<4; k++) {
        const [a,b,c,d] = [bank[k-1][i],bank[k-1][j],bank[k][j],bank[k][i]];
        const out = sub(mix(a,c,.5),center);
        slate(a,b,c,out,dye,h>.17); slate(a,c,d,out,dye,h>.17);
      }
      matrix.tri(bank[3][i],bank[3][j],add(V(x,.014+h,z),right,w*.18),cap,up);
      matrix.tri(bank[0][i],bank[0][j],V(x,floor,z),rockShadow,V(0,-1,0));
    }
    crags.push({x,z,w,h,d,right,deep,start,end:matrix.p.length});
  }
  crag(-.91,.34,.4,.50,.288,-.55);
  crag(-.78,.57,.292,.32,.235,.34);
  crag(-.54,.73,.245,.172,.18,.23,6);
  crag(-.97,-.26,.221,.34,.33,-.26);
  crag(.66,.56,.39,.329,.268,.5);
  crag(.99,.235,.292,.42,.239,.7);
  crag(.34,.746,.26,.19,.207,.12,6);
  crag(.81,-.5,.38,.22,.24,-.48);
  crag(-.16,-.72,.41,.29,.25,-.4);

  // Small, angular gold masses exposed inside the richest seams.
  for (const {p,n,reach} of pockets) {
    if (rand()<.5) continue;
    const t = n.clone().cross(up).normalize(), w = n.clone().cross(t);
    const s = Math.min(.051,reach*.62);
    for (let k=0; k<3; k++) {
      const q = add(add(p,t,jitter(s*.98)),w,jitter(s*.39));
      const v = s*(k===0 ? .95 : .49);
      const anchor = add(q,n,-v*.093);
      const ring = [add(anchor,t,v),add(anchor,w,v*.51),add(anchor,t,-v),add(anchor,w,-v*.8)];
      const center = add(q,n,v*.47);
      for (let i=0; i<4; i++) {
        const a = ring[i], b=ring[(i+1)%4];
        const c = mix(b,center,.59),d = mix(a,center,.48);
        gold.quad(a,b,c,d,C(i%2 ? 0xf0a137 : 0xae6122),n);
        gold.tri(c,d,center,C(0xffde74,1+jitter(.2)),n);
      }
    }
  }

  // Main habit, followed by smaller intergrown crystals at the shoulders.
  crystal([-.09,.405,-.122],[.186,2.51,-.109],.382,-.33);
  crystal([-.392,.392,-.194],[-.992,1.923,-.321],.253,.302);
  crystal([.305,.394,-.337],[.666,1.735,-.635],.185,.16,0xf0e5ff);
  crystal([.34,.418,-.024],[1.046,1.655,.034],.255,-.38);
  crystal([.547,.452,-.192],[1.284,1.032,-.225],.16,.393,0xf1dfff);
  crystal([-.579,.446,.088],[-1.185,1.14,.169],.184,-.34,0xf9e7ff);
  crystal([-.129,.376,.15],[-.347,1.543,.443],.206,.23);
  crystal([-.315,.404,.136],[-.688,1.024,.413],.141,-.12,0xffd7ff);
  crystal([.157,.404,.151],[.443,1.284,.471],.178,-.46);
  crystal([.335,.411,.124],[.803,1.035,.37],.126,.19,0xe9e6ff);
  crystal([.065,.404,.28],[.02,.957,.639],.114,-.216,0xffd8fc);
  crystal([-.25,.434,-.349],[-.446,1.196,-.771],.176,.21);
  crystal([.024,.404,-.305],[.053,1.425,-.804],.18,-.30,0xf3deff);
  crystal([-.47,.407,-.27],[-.927,1.197,-.62],.122,-.11);
  crystal([.516,.401,-.269],[1.02,1.146,-.59],.135,-.35,0xdcd8ff);
  // Drusy quartz fills the crevices where the geode was split open.
  for (let i=0; i<top.length; i++) {
    const a=top[i], b=top[(i+1)%top.length];
    const buds = 4+Math.floor(rand()*4);
    for (let k=0; k<buds; k++) {
      const seed = mix(mix(a,b,(k+rand()*.35)/buds),bowl,.285+rand()*.18);
      const r = .023 + .042*rand();
      const axis = sub(seed,bowl);
      axis.y = 1.03+jitter(.38);
      axis.x+=jitter(.46); axis.z+=jitter(.47); axis.normalize();
      seed.y-=.063;
      const peak = add(seed,axis,r*(2.2+rand()*2.38)+.065);
      const shade = [0xf6d9ff,0xffbce3,0xc1ddff,0xffffff][k%4];
      crystal(seed.toArray(),peak.toArray(),r,rand(),shade);
    }
  }

  // A small daughter pocket broke through the right-hand slab.
  const splinter = V(.755,.357,.671);
  const fracture = [[-.201,-.038],[-.113,-.081],[.046,-.081],[.136,-.058],[.198,.022],
    [.123,.084],[.069,.073],[.009,.122],[-.033,.086],[-.118,.083],[-.173,.031]];
  const rim = fracture.map(([dx,dz],i)=>add(splinter,V(dx,.011*Math.sin(i*4)-dz*.49,dz*.87)));
  for (let i=0; i<rim.length; i++) {
    const a=rim[i], b=rim[(i+1)%rim.length];
    const shell= i%3===0 ? gold : agate;
    const edge= i%3===0 ? C(0xcd7a24) : C(0x684682);
    const wall = sub(mix(a,b,.5),splinter);
    const u = add(mix(a,splinter,.19),up,.018), v = add(mix(b,splinter,.19),up,.018);
    matrix.tri(a,b,V(.713,.232,.605),C(0x493755),wall);
    shell.quad(a,b,v,u,edge,up);
    agate.tri(u,v,splinter,C(0x4d2568),up);
  }
  crystal([.718,.23,.614],[.818,.61,.739],.077,.23,0xc4cdff);
  crystal([.755,.23,.589],[.988,.512,.701],.069,.33,0xc0dcff);
  crystal([.776,.25,.635],[.889,.437,.821],.049,.1);
  crystal([.685,.25,.641],[.672,.504,.778],.06,-.35,0xedcaff);
  crystal([.648,.207,.641],[.568,.411,.776],.042,-.12);

  // Project the sedimentary grain parallel to each major split face.
  for (let i=0; i<matrix.p.length; i+=3) {
    const x=matrix.p[i], y=matrix.p[i+1], z=matrix.p[i+2];
    const nx=Math.abs(matrix.n[i]), ny=Math.abs(matrix.n[i+1]), nz=Math.abs(matrix.n[i+2]);
    matrix.uv[2*i/3] = (nx>nz && nx>ny ? z : x)*1.23;
    matrix.uv[2*i/3+1] = (ny>nx && ny>nz ? z : y)*1.23;
    // Contact shading where small broken slabs nest into the sides of the host.
    let occlusion = 1;
    for (const r of crags) {
      if (i>=r.start && i<r.end) continue;
      const u = ((x-r.x)*r.right.x + (z-r.z)*r.right.z)/r.w;
      const v = ((x-r.x)*r.deep.x + (z-r.z)*r.deep.z)/r.d;
      const h = (y-.5*r.h)/(.6*r.h);
      const d = Math.sqrt(u*u + v*v + h*h);
      occlusion = Math.min(occlusion,.53+Math.max(0,d-.76)*.68);
    }
    matrix.c[i]*=occlusion;
    matrix.c[i+1]*=occlusion;
    matrix.c[i+2]*=.19+.81*occlusion;
  }
  for (const part of [matrix,agate,gold,heart,bevel,sun,glass]) part.build(prop);
  return prop;
}
