import * as THREE from 'three';

// Dawnheart cordial. Measurements below are in centimetres.
export const view = [0.375, 0.228, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Dawnheart • restorative cordial';
  group.scale.setScalar(0.01);
  group.rotation.y = 0.105;

  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const C = c => c.isColor ? c : new THREE.Color(c);
  const mix = (a, b, t) => C(a).clone().lerp(C(b), t);
  const tint = (c, k) => C(c).clone().multiplyScalar(k);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = x => Math.max(0, Math.min(1, x));
  function ramp(stops, x, color = true) {
    for (let i = 1; i < stops.length; ++i) {
      const [x0, a] = stops[i - 1], [x1, b] = stops[i];
      if (x <= x1) return (color ? mix : lerp)(a, b, clamp((x - x0) / (x1 - x0)));
    }
    return stops.at(-1)[1];
  }
  const batches = [];
  function batch(name, roughness, metalness, params = {}, order = 0) {
    const mat = new THREE.MeshStandardMaterial({ name, roughness, metalness, vertexColors: true, ...params });
    const b = { mat, order, pos: [], col: [], uv: [], indices: [] };
    batches.push(b);
    return b;
  }
  const gold = batch('Gilded brass • sunlit burnished edges', .28, .65);
  const suede = batch('Aubergine saddle hide • burnished cut edges', .71, .03);
  const stitches = batch('Waxed honey linen and braided suspension cord', .62, .04);
  const cork = batch('Toasted flecked cork', .82, 0);
  const ruby = batch('Heart stopper • rose-cut spinel', .19, .25, { emissive: 0x4a0010 });
  const elixir = batch('Dawnheart • ruby cordial with coral caustics', .43, .21, { emissive: 0x38000c });
  const glimmer = batch('Sunlight caught in cut glass', .18, .15, { emissive: 0x43302b });
  const froth = batch('Effervescence • trapped air', .19, .1, { emissive: 0x500413 });
  const jade = batch('Verdigris enamel cabochon', .23, .31, { emissive: 0x002425 });
  const wax = batch('Sea-green sealing wax', .42, .03);
  const glassBack = batch('Blown crystal • thick back wall', .24, .16,
    { transparent: true, opacity: .71, side: THREE.BackSide, depthWrite: false }, 1);
  const glass = batch('Bevelled crystal • clear facets', .16, .24,
    { transparent: true, opacity: .102, depthWrite: false }, 2);
  const edgeGlass = batch('Bevelled crystal • thick prismatic cuts', .17, .24,
    { transparent: true, opacity: .53, depthWrite: false }, 3);
  const glints = batch('Long window reflections on crystal', .17, .09,
    { transparent: true, opacity: .69, depthWrite: false, emissive: 0x393340, side: THREE.DoubleSide }, 4);
  const vertex = (b, p, c, u, v) => {
    const k = b.pos.length / 3;
    b.pos.push(p.x, p.y, p.z);
    const rgb = C(c);
    b.col.push(rgb.r, rgb.g, rgb.b);
    b.uv.push(u, v);
    return k;
  };
  function tri(b, a, d, e, ca, cd = ca, ce = ca) {
    const k = vertex(b, a, ca, 0, 0);
    vertex(b, d, cd, 1, 0);
    vertex(b, e, ce, .5, 1);
    b.indices.push(k, k + 1, k + 2);
  }
  function surface(b, n, m, point, color, flat = false, reverse = false) {
    const first = b.pos.length / 3;
    const sample = (i, j) => {
      const u = i / n, v = j / m;
      return vertex(b, point(u, v, i, j),
        typeof color === 'function' ? color(u, v, i, j) : color, u, v);
    };
    if (!flat) for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) sample(i, j);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      let a, d, e, f;
      if (flat) {
        a = sample(i, j); d = sample(i + 1, j); e = sample(i + 1, j + 1); f = sample(i, j + 1);
      } else {
        a = first + i + (n + 1) * j; d = a + 1; e = d + n + 1; f = e - 1;
      }
      if (reverse) b.indices.push(a, e, d, a, f, e);
      else b.indices.push(a, d, e, a, e, f);
    }
  }
  function pipe(b, pts, radius, color, segments = pts.length * 2, sides = 7, closed = false) {
    const c = new THREE.CatmullRomCurve3(pts, closed);
    const frames = c.computeFrenetFrames(segments, closed);
    const centers = c.getSpacedPoints(segments);
    surface(b, sides, segments, (u, v, i, j) => {
      const w = typeof radius === 'function' ? radius(v) : radius;
      return centers[j].clone().addScaledVector(frames.normals[j], w * cos(TAU * u))
        .addScaledVector(frames.binormals[j], w * sin(TAU * u));
    }, color);
  }
  function ball(b, center, radius, color, w = 10, h = 6, stretch = [1, 1, 1]) {
    const g = new THREE.SphereGeometry(radius, w, h), a = g.attributes.position;
    const k = b.pos.length / 3;
    for (let i = 0; i < a.count; i++) {
      const p = V(a.getX(i) * stretch[0], a.getY(i) * stretch[1], a.getZ(i) * stretch[2]).add(center);
      vertex(b, p, typeof color === 'function' ? color(a.getY(i) / radius) : color,
        g.attributes.uv.getX(i), g.attributes.uv.getY(i));
    }
    for (const idx of g.index.array) b.indices.push(k + idx);
    g.dispose();
  }
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / (n - 1), i));
  const polar = (a, y, r) => V(r * sin(a), y, r * cos(a));
  function plane(center, normal, roll = 0) {
    const z = normal.clone().normalize(), x = V(0, 1, 0).cross(z).normalize().applyAxisAngle(z, roll);
    const y = z.clone().cross(x);
    return (u, v, d) => center.clone().addScaledVector(x, u).addScaledVector(y, v).addScaledVector(z, d);
  }
  // Each row runs from the underside around the rim and back to the centre.
  function turned(b, rows, n = 48, frame = null, flat = false, shape = null) {
    const pos = (u, j) => {
      const [r, y] = rows[j], a = TAU * u, k = shape ? shape(a, j) : 1;
      return frame ? frame(r * k * sin(a), -r * k * cos(a), y) : polar(a, y, r * k);
    };
    for (let j = 0; j < rows.length - 1; j++) {
      const c0 = rows[j][2], c1 = rows[j + 1][2];
      if (rows[j][0] === 0 || rows[j + 1][0] === 0) {
        for (let i = 0; i < n; i++) {
          const u = i / n, v = (i + 1) / n;
          if (!rows[j][0]) tri(b, pos(u,j), pos(v,j+1), pos(u,j+1), c0, c1, c1);
          else tri(b, pos(u,j), pos(v,j), pos(u,j+1), c0, c0, c1);
        }
      } else {
        surface(b, n, 1, (u,v) => pos(u, j + v), (u,v) => v ? c1 : c0, flat);
      }
    }
  }
  const brass = 0xd68b39, gild = 0xffc65c, light = 0xffe6a0, bronze = 0x86442d;
  const deep = 0x391728, wine = 0x6e2a35, hide = 0x974037, edge = 0xda8247;
  const sides = 12, step = TAU / sides;
  const contour = [[0,3.05],[.36,3.67],[.86,4.53],[1.7,5.43],[2.93,6.27],[4.3,6.74],
    [5.5,6.90],[6.85,6.83],[7.25,6.75],[8.66,6.08],[8.92,5.91],[10.16,4.64],
    [10.36,4.36],[11.36,2.62],[11.62,2.30],[12.38,2.30],[12.57,2.53],[13.17,2.58]];
  const R = y => ramp(contour, y, false);
  function facet(a) {
    const t = Math.abs(a - step * Math.round(a / step));
    const l = .442 * step;
    if (t <= l) return cos(step / 2) / cos(t);
    return cos(step / 2) * cos(step / 2 - l) / (cos(l) * cos(step / 2 - t));
  }
  const on = (a, y, delta = 0) => polar(a, y, R(y) * facet(a) + delta);
  const cuts = [];
  for (let i = 0; i < sides; i++) cuts.push(step * (i - .442), step * (i + .442));
  cuts.push(cuts[0] + TAU);
  function bottle(b, rows, offset, shade) {
    surface(b, cuts.length - 1, rows.length - 1,
      (u, v, i, j) => on(cuts[i], rows[j], offset),
      (u, v, i, j) => shade(cuts[i], rows[j], j), true);
  }
  const wall = contour.map(p => p[0]);
  const crystalColor = (a, y) => tint(ramp([[0, 0x71356b],[4, 0xdf3456],[7, 0xc73668],
    [9,0xaeb4ec],[10.2,0xcff3ff],[11.37,0x70aecb],[12,0xc1ebff],[13.2,0xfefbf2]], y),
    .89 + .14 * sin(3*a-1) + .19 * cos(4*a+.3));
  bottle(glassBack, wall, -.15, crystalColor);
  bottle(glass, wall, 0, crystalColor);

  // The warmest light collects just above the floor of the bottle.
  const level = 8.87, liquidInset = -.40;
  const fluid = [[0,0x6b0a21],[2,0x8d0e1a],[2.93,0xff3521],[3.68,0xff4120],[4.3,0xff1513],
    [5.5,0xdf001d],[6.85,0xad001a],[7.25,0x96001a],[8.3,0x66001d],[8.66,0xac0027],[level,0xff182f]];
  const fluidHue = (a,y) => {
    const t = .88 + .23 * sin(3*a + .5*y) + .18 * cos(5*a - .4*y);
    const k = Math.pow(.5 + .5 * cos(6*a + 1.42*y), 3) * Math.exp(-Math.pow((y-3.82)*1.18,2));
    return tint(mix(ramp(fluid, y), 0xff9430, .58 * k), t*(1 + 1.1*k));
  };
  bottle(elixir, [...wall.filter(y => y < level), 3.68, 8.3, level].sort((a,b)=>a-b), liquidInset, fluidHue);
  const ringR = R(level);
  const meniscus = [[ringR,level,0xff4361],[ringR-.08,level+.02,0xff8a92],
    [ringR-.18,level-.06,0xff2142],[ringR-.36,level-.1,0xc5082d],
    [ringR-.69,level-.11,0xbb001b],[ringR-1.4,level-.115,0xea001e],[.5,level-.115,0xff412d]];
  surface(elixir, cuts.length-1, meniscus.length-1, (u,v,i,j) =>
    polar(cuts[i],meniscus[j][1],meniscus[j][0]*facet(cuts[i])+liquidInset),
    (u,v,i,j) => tint(meniscus[j][2], 1+.13*cos(cuts[i]*3)), true);
  turned(elixir, [[.2,level-.12,0xff412d],[0,level-.12,0xff412d]], 24);
  for (let i = 0; i < sides; i++) {
    const a = step * (i + .5);
    const highlights = [3,4.3,5.5,6.85,7.25,8.66,8.92,10.16,10.36,11.36,11.62];
    surface(edgeGlass,1,highlights.length-1,(u,v,k,j) =>
      on(a + (u-.5)*(.039+.073*v*v)*step, highlights[j], .012),
      (u,v,k,j) => tint(crystalColor(a,highlights[j]), .5+.6*v+.22*cos(2*a)), true);
  }
  // Soft, broken reflections, with occasional small pin lights at the cuts.
  function reflection(a, bottom, top, width, slant, color, power = .37) {
    surface(glints, 2, 18, (u,v) => on(a + slant * (v-.5) +
      width * (u-.5) * (.002 + Math.pow(Math.max(0, sin(PI*v)), power)),
      lerp(bottom,top,v) + .14 * (u-.5), .033),
      (u,v) => mix(color,0xfff7dc,.65*v));
  }
  for (const a of [0,PI]) {
    reflection(a-.54,5.91,8.48,.094,.027,0xffb3ce,.21);
    reflection(a-.652,6.91,8.32,.022,.012,0xffdbe1,.19);
    reflection(a-.51,8.75,10.28,.121,.042,0xf5faff,.16);
    reflection(a-.995,4.73,7.17,.038,-.006,0xffbbc1);
    reflection(a+.96,5.94,7.73,.039,.037,0xffb7cc);
    reflection(a+.92,4.86,5.56,.025,.002,0xffe3db);
    reflection(a+.09,10.17,10.83,.127,.025,0xfff8f1,.17);
    reflection(a-1.12,9.35,10.24,.083,.048,0xc8ecff);
    // Curved ribbons of amber light pool against the thick lower facets.
    for (const [from,to,y,rise,w] of [[-.99,-.53,3.9,.79,.11],[-.88,-.63,3.71,.46,.045],
        [-.38,.08,4.08,-.29,.078],[.27,.84,3.58,.45,.123],[.64,.95,3.85,.33,.052]]) {
      surface(froth,24,3,(u,v) => on(a+lerp(from,to,u),y+rise*(u-.5)-.16*sin(PI*u)+
        w*(2*v-1)*(.014+sin(PI*u)),liquidInset+.022),
        (u,v)=>mix(0xff4a1d,0xffc04e,(.25+.67*v)*Math.pow(sin(PI*u),2)));
    }
    for (const [from,to,y,r] of [[-.72,-.39,level-.076,1.15],[-.32,.24,level-.073,1.4],
        [.72,1.03,level-.075,.88]]) {
      pipe(froth,seq(15,t=>polar(a+lerp(from,to,t),y,ringR-r-.21*sin(PI*t))),
        t=>.002+.038*sin(PI*t),0xff8d74,19,5);
    }
    for (const [aa,y,s] of [[.68,6.2,.33],[.60,6.72,.12],[.44,7.64,.185],
        [.29,8.45,.067],[-.28,4.66,.235],[-.21,5.2,.12],[-.15,5.45,.052],
        [-.83,5.75,.095],[-.125,7.86,.083],[.83,4.68,.113],[-.79,8.62,.142]]) {
      const t = a + aa;
      const p = on(t,y,liquidInset-.055*s);
      ball(froth,p,s,v => ramp([[-1,0xffdf83],[-.61,0xff6441],[.2,0xab002a],[1,0xff7890]],v),12,7);
      if (s > .1) ball(glimmer,p.clone().add(polar(t-.46,.49*s,.78*s)),.235*s,0xffecd8,7,4);
    }
    for (const [aa,y,w] of [[-.53,8.23,.24],[.95,7.11,.15],[-.22,8.93,.19],
        [.49,5.14,.147],[-.19,4.18,.095]]) {
      const center = on(a+aa,y,.043);
      const fr = plane(center,polar(a+aa,y>7?.56:-.21,1));
      for (let j=0;j<8;j++) {
        const q = i => fr(w*cos(i*PI/4)*(i%2?.2:1),w*1.45*sin(i*PI/4)*(i%2?.2:1),0);
        tri(glints,center,q(j),q(j+1),0xfff6d8);
      }
    }
  }
  for (const [a,b] of [[-.85,-.3],[-.23,.13],[.36,.67],[1.82,2.64],[3,3.38],[4.21,4.53]]) {
    pipe(glimmer,seq(15,t => on(lerp(a,b,t),level+.032,liquidInset-.025)),
      t=>.008+.04*sin(PI*t),0xffcdb2,17,5);
  }

  // Hide boot. The shell wraps the bottom and turns up into a pair of ears.
  const ear = a => Math.pow(Math.abs(sin(a)), 18);
  const bootHeight = a => 2.74 + 1.08*Math.pow(Math.abs(cos(a)),9) + 2.32*ear(a);
  const bootRows = [[0,.12,deep],[.22,.19,wine],[.58,.23,hide],[.83,.235,0x832d2d],
    [.94,.25,0xa94939],[.96,.30,edge],[.988,.29,0xce6b3c],[1,.22,0xac4d38],[1,-.035,deep]];
  surface(suede,144,bootRows.length-1,(u,v,i,j) => {
    const [f,d] = bootRows[j], a = TAU*u;
    return on(a, .35+f*(bootHeight(a)-.35), d);
  },(u,v,i,j) => tint(bootRows[j][2],.92+.095*sin(6*TAU*u)+.053*cos(9*TAU*u)));
  turned(suede,[[0,-.025,0x481c2a],[2.5,-.025,wine],[2.66,-.05,0xac5436],
    [2.83,-.11,hide],[3.33,-.11,0x873436],[3.52,-.046,0xba5a39],[3.86,.25,wine],
    [4.19,.52,deep],[4.36,.74,0xbd5936],[4.44,.86,0xb6603a]],48);
  turned(gold,[[3.43,-.055,bronze],[3.64,.015,brass],[3.74,.11,light],
    [3.77,.19,gild],[3.76,.28,bronze]],48);
  turned(gold,[[1.25,-.032,brass],[1.39,-.054,gild],[1.47,-.028,bronze]],36);
  for (let j=0;j<4;j++) {
    const p = polar(j*PI/2,-.041,.66);
    ball(gold,p,.28,gild,8,4,[j%2 ? 1.25 : .46,.19,j%2 ? .46 : 1.25]);
  }
  const bootPoint = (a, below, offset) => on(a,bootHeight(a)-below,offset);
  pipe(suede,seq(121,t => bootPoint(t*TAU,.20,.25)).slice(0,-1),.045,deep,144,6,true);
  for (let i=0;i<68;i++) {
    const a0 = TAU * (i+.17)/68, a1 = TAU*(i+.81)/68;
    pipe(stitches,seq(4,t => bootPoint(lerp(a0,a1,t),.35-.022*t,.253)),
      t => .015+.027*sin(PI*t), 0xe9a862,4,5);
  }
  // Raised side straps, with a skived edge and two lines of piping.
  for (const sign of [-1,1]) {
    const center = sign*PI/2;
    const strap = (s, y, d) => on(center+s*(.65+.19*clamp((y-9)/2.3)+.29*clamp((5.5-y)/2))/R(y), y, d);
    const folds = [[-1,-.04,deep],[-1,.16,wine],[-.938,.22,edge],[-.802,.225,0xa14230],
      [-.74,.23,deep],[-.67,.24,wine],[0,.265,hide],[.67,.24,0x782c33],[.74,.23,deep],
      [.802,.225,0xa14230],[.938,.22,edge],[1,.16,wine],[1,-.04,deep]];
    const ys = [3.3,4.3,5.5,6.85,7.25,8.66,8.92,10.16,10.36,11.36,11.65,11.93];
    surface(suede,folds.length-1,ys.length-1,(u,v,i,j) =>
      strap(folds[i][0],ys[j],folds[i][1]), (u,v,i,j)=>tint(folds[i][2],.89+.17*sin(PI*v)));
    for (const edgeSign of [-1,1]) for (let i=0; i<13; i++) {
      const y = 5.28+.45*i;
      pipe(stitches,seq(3,t => strap(.61*edgeSign,y+.24*t,.25)),
        t=>.017+.017*sin(t*PI),0xfab879,3,5);
    }
    for (const [y,r] of [[4.21,.41],[6.53,.27],[9.04,.29]]) {
      const fr = plane(on(center,y,.26),polar(center,y>8?.78:(y<5?-.21:.04),1));
      turned(gold,[[r,-.11,bronze],[r,.034,brass],[r*.85,.09,light],[r*.67,.094,bronze],
        [r*.60,.115,gild],[0,.21,light]],16,fr);
    }
    // Shoulder loops for attaching the flask to a satchel.
    const loop = plane(on(center,8.13,.21),polar(center,.28,1));
    const ring = seq(28,t=>loop(.84*cos(t*TAU),.57*sin(t*TAU),
      .24+.37*sin(t*TAU))).slice(0,-1);
    pipe(gold,ring,.137,brass,32,9,true);
    for (const s of [-1,1]) {
      ball(gold,loop(s*.81,-.18,.13),.205,gild,10,6);
    }
  }

  turned(gold,[[2.52,11.36,bronze],[2.72,11.42,brass],[2.76,11.53,light],
    [2.72,11.62,gild],[2.51,11.72,bronze],[2.28,11.75,bronze]],48);
  turned(suede,[[2.36,11.59,deep],[2.56,11.67,edge],[2.55,11.77,hide],[2.51,12.19,wine],
    [2.53,12.34,edge],[2.32,12.42,wine]],48);
  turned(gold,[[2.46,12.24,bronze],[2.62,12.30,brass],[2.65,12.39,light],
    [2.59,12.48,gild],[2.33,12.52,bronze]],48);
  turned(edgeGlass,[[2.33,12.4,0x7397cb],[2.67,12.46,0x88acd9],[2.89,12.63,0xadd3eb],
    [2.93,12.81,0xf3e7f0],[2.91,13.09,0x91c1d7],[2.76,13.30,0xd4f5fb],
    [2.59,13.36,0xb5eeff],[1.82,13.36,0xc7f5fd],[1.62,13.18,0x91c1d7],
    [1.64,12.47,0x7686af]],24,null,true);
  for (const a of [0,PI]) {
    for (const [start,end] of [[-.99,-.32],[-.19,-.04],[.72,1.13]]) {
      pipe(glints,seq(11,t=>polar(a+lerp(start,end,t),13.285,2.775)),
        t=>.003+.052*sin(PI*t),0xd7faff,14,6);
    }
  }
  for (let k=0;k<2;k++) {
    const path = seq(97,t=>polar(TAU*t,11.97+.068*cos(11*t*TAU+PI*k),
      2.57+.065*sin(11*t*TAU+PI*k))).slice(0,-1);
    pipe(stitches,path,.083,k ? 0xf6c369 : 0xb65f32,156,6,true);
  }
  const corkR = [[12.5,1.61],[13.33,1.71],[13.48,1.79],[14.16,1.94],[14.32,1.92]];
  turned(cork,[[0,12.5,0x642f24],[1.61,12.5,0x773423],[1.71,13.33,0x934125],
    [1.79,13.48,0xc3713e],[1.94,14.16,0xe79e58],[1.92,14.32,0xa64e2c],
    [0,14.32,0xc2733c]],32,null,true);
  for (let i=0;i<52;i++) {
    const a = i*2.3999632, y = 13.45+.70*(.5+.45*sin(i*7.44+.2));
    const f = plane(polar(a,y,ramp(corkR,y,false)-.011),polar(a,-.19,1),.22*sin(i));
    const len = .029+.078*(.5+.5*cos(29*i));
    surface(cork,4,1,(u,v) => f(len*(2*u-1), (2*v-1)*(.003+.032*sin(u*PI)),.021),
      (i%3===0)?0xf2ba74:0x9b4b28);
  }
  turned(gold,[[1.76,14.11,bronze],[1.99,14.15,brass],[2.04,14.24,gild],
    [2.02,14.36,light],[1.88,14.43,brass],[1.79,14.48,bronze],[1.81,14.56,light],
    [1.62,14.68,brass],[1.26,14.72,0x9a512d],[0,14.74,bronze]],40);

  // Contours are in the front plane. Mitering the offsets preserves the cleft
  // of the heart, as well as the inside corners of the seal stamp.
  function inset(poly, distance) {
    const n = poly.length;
    return poly.map(([x,y],i) => {
      const [xp,yp] = poly[(i+n-1)%n], [xn,yn] = poly[(i+1)%n];
      const h = Math.hypot(x-xp,y-yp), l = Math.hypot(xn-x,yn-y);
      const nx=(yp-y)/h, ny=(x-xp)/h, mx=(y-yn)/l, my=(xn-x)/l;
      const d=distance/Math.max(.37,1+nx*mx+ny*my);
      return [x+(nx+mx)*d,y+(ny+my)*d];
    });
  }
  function relief(b, fr, poly, rows, caps = false, flat = true) {
    const rings = rows.map(([r,z])=>inset(poly,r).map(([x,y])=>fr(x,y,z)));
    const n = poly.length;
    for (let j=0;j<rows.length-1;j++) {
      surface(b,n,1,(u,v,i,k)=>rings[j+k][i%n],(u,v)=>rows[j+v][2],flat);
    }
    if (caps) {
      for (const j of [0,rows.length-1]) {
        const ring=rings[j];
        const vertices = inset(poly,rows[j][0]).map(p=>new THREE.Vector2(...p));
        for (const [a,d,e] of THREE.ShapeUtils.triangulateShape(vertices,[]))
          tri(b,ring[a],ring[j ? d : e],ring[j ? e : d],rows[j][2]);
      }
    }
  }
  const heartHalf = [[0,-2.43],[.55,-1.98],[1.5,-1.21],[2.09,-.6],[2.54,.04],
    [2.76,.69],[2.74,1.26],[2.49,1.82],[2.05,2.2],[1.48,2.35],
    [.92,2.29],[.42,2.02],[0,1.54]];
  const heart = [...heartHalf,...heartHalf.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const heartFrame = plane(V(0,16.72,0),polar(.09,.035,1));
  relief(gold,heartFrame,heart,[[.31,-.45,bronze],[.25,-.52,brass],[.175,-.56,light],
    [.05,-.48,gild],[0,-.34,brass],[0,.34,0xe09b43],[.05,.48,gild],[.175,.56,light],
    [.25,.52,brass],[.31,.45,bronze]]);
  const border = inset(heart,.30);
  const cutColors = [0xffac84,0xff3f5d,0xd80038,0x9c0d43,0xdc0636,0xff455e,0xff2546,
    0xff8d95,0xffc393,0xff6b73,0xe70042,0x940036,0xb60038,0xfa1043,
    0xff958d,0xffe6bf,0xffa398,0xfe3044,0xe00846,0xa5003f,0xc7003d,0xea1042,0xff5174,0xff2745];
  for (const sign of [1,-1]) {
    const f = (x,y,d) => heartFrame(x*sign,y,d*sign);
    const outer = border.map(([x,y])=>f(x,y,.44));
    const crown = border.map(([x,y])=>f(x*.82,y*.81+.06,.82));
    const table = border.map(([x,y])=>f(x*.49,y*.46+.13,1.045));
    const n = border.length;
    for (let i=0;i<n;i++) {
      const k = (i+1)%n, base = cutColors[i], darker = tint(cutColors[k],.59);
      tri(ruby,outer[i],outer[k],crown[k],tint(base,.59),base,base);
      tri(ruby,crown[k],crown[i],outer[i],base,darker,darker);
      const c = mix(base,0xff1748,.49), h = mix(cutColors[k],0xe70038,.5);
      tri(ruby,crown[i],crown[k],table[i],c,h,c);
      tri(ruby,crown[k],table[k],table[i],darker,h,h);
      const radial = l => ramp([[-2,0xff3856],[-.6,0xff2747],[.26,0xe5003c],[1.15,0xb50042]],border[l][1]);
      tri(ruby,table[i],table[k],f(0,.18,1.045),radial(i),radial(k),0xf00636);
    }
    pipe(glimmer,[f(-1.87,1.06,.855),f(-1.72,1.37,.864),f(-1.39,1.58,.883),
      f(-1.04,1.58,.875)],t=>.008+.066*sin(PI*t),0xffded1,12,6);
    ball(glimmer,f(-1.81,.84,.89),.064,0xfff6c5,8,5);
    // A three-pronged collet holds the point just above the cork.
    const prong = [[0,-.24],[.23,-.11],[.195,.18],[0,.57],[-.195,.18],[-.23,-.11]];
    for (const x of [-1,0,1]) {
      const ff = (u,v,z)=>f(u+x*(.66+.56*v),v-1.93+Math.abs(x)*.08,z);
      relief(gold,ff,prong,[[.068,-.45,bronze],[0,.52,brass],[.055,.65,light],[.096,.69,gild]],true);
    }
  }

  // The brass chape follows the belly. Inset lozenges repeat the seal colour.
  for (const a of [0,PI]) {
    const fr = plane(on(a,2.57,.25),polar(a,-.53,1));
    const diamond = [[0,-1.03],[.72,-.23],[.8,.02],[.64,.32],[0,1.15],
      [-.64,.32],[-.8,.02],[-.72,-.23]];
    relief(gold,fr,diamond,[[.07,-.21,bronze],[0,.04,brass],[.11,.18,light],
      [.18,.21,gild],[.23,.18,bronze],[.25,.12,bronze]],true);
    relief(jade,fr,diamond,[[.25,.117,0x00535e],[.28,.25,0x008578],[.41,.37,0x44eee5],
      [.48,.404,0x1abbb3]],true);
    for (const sign of [-1,1]) {
      const wp = (x,y,d) => on(a+sign*x/R(y+.17),y+.17,d);
      const folded = [[-1,.19,bronze],[-1,.32,brass],[-.69,.411,gild],[-.07,.439,0xf5a343],
        [.24,.45,light],[.74,.396,gild],[1,.315,brass],[1,.16,bronze]];
      surface(gold,24,folded.length-1,(u,v,i,j) => {
        const [t,d] = folded[j];
        const y = 2.47-.51*u+.16*sin(2*PI*u)+.44*u**6;
        const h = (.18+.05*sin(2*PI*u))*(1-.94*u**3);
        return wp(.48+2.52*u,y+t*h,d);
      },(u,v,i,j)=>folded[j][2],false,sign<0);
      pipe(gold,[[.5,2.23],[1.12,1.95],[1.48,1.74],[1.9,1.62],[2.11,1.69]].map(([x,y])=>
        wp(x,y,.296)),t=>.017+.113*(1-t),gild,13,7);
      ball(gold,wp(2.10,1.68,.292),.057,gild,8,5);
      for (const [x,y,r] of [[1.08,1.62,.11],[3.28,1.92,.136],[3.75,1.84,.087]]) {
        ball(gold,wp(x,y,.245),r,gild,10,5);
      }
    }
  }
  // Folded ribbon ends and twisted cords carry the guild's wax seal.
  const theta = .72;
  const seal = plane(on(theta,10.25,.68),polar(.55,.85,1),-.23);
  for (const s of [-1,1]) {
    const ribbon = (u,t,d) => {
      const a = theta + (s*(.038+t*.103)+.067*(2*u-1))+.05*t;
      const y = 10.66-t*(s===1?2.65:2.98)+t*t*t*(.29*(1-Math.abs(2*u-1)));
      return on(a,y,d+.118+.25*(1-t)+.045*sin(TAU*t)+.031*sin(PI*u));
    };
    surface(suede,8,14,(u,v)=>ribbon(u,v,0),
      u=>ramp([[0,edge],[.12,0xc85b39],[.14,deep],[.55,0x83203b],[.85,wine],[.9,0xe29349],[1,edge]],u),
      false,true);
    surface(suede,8,14,(u,v)=>ribbon(u,v,-.066),deep);
    for (const e of [0,1]) {
      surface(suede,1,14,(u,v)=>ribbon(e,v,-.066*u),wine,false,!!e);
      surface(suede,10,1,(u,v)=>ribbon(u,e,-.066*v),edge,false,!e);
    }
    pipe(stitches,[polar(theta+s*.24,12.02,2.62),on(theta+s*.23,11.58,.44),
      on(theta+s*.137,11.11,.48),seal(s*.36,.71,-.12),seal(0,.21,-.14)],
      .097,0xeaa043,15,7);
  }
  const stampShape = angle => 1+.038*sin(angle*5+.3)+.039*cos(7*angle-1)+.027*sin(11*angle+.6);
  turned(wax,[[0,-.23,0x006262],[.93,-.23,0x006d6a],[1.18,-.178,0x00776e],
    [1.29,-.075,0x00827d],[1.31,.068,0x029a91],[1.24,.17,0x28bcaa],
    [1.12,.208,0x55d6bb],[.99,.17,0x159389],[.92,.117,0x027367],[.86,.104,0x12685e],
    [0,.118,0x0bad99]],64,seal,false,(a,j)=> j>=8?1:stampShape(a));
  turned(wax,[[.78,.11,0x08635e],[.814,.15,0x159487],[.86,.174,0x45cfb6],
    [.89,.11,0x026258]],40,seal);
  for (const [u,v,r] of [[-.34,-1.17,.21],[-.28,-1.33,.105],[1.18,.09,.181],[-.91,.87,.14]]) {
    ball(wax,seal(u,v,.007),r,0x06948a,12,6);
  }
  const arm = .246, end = .684;
  const cross = [[-arm,-end],[arm,-end],[arm,-arm],[end,-arm],[end,arm],[arm,arm],[arm,end],
    [-arm,end],[-arm,arm],[-end,arm],[-end,-arm],[-arm,-arm]];
  relief(wax,seal,cross,[[-.06,.093,0x05675f],[-.04,.155,0x084f51],[.015,.188,0x1b7564]],true);
  relief(gold,seal,cross,[[.01,.159,brass],[.01,.222,gild],[.065,.292,0xffedb1]],true);
  for (const f of [-1,1]) for (const g of [-1,1])
    ball(wax,seal(f*.433,g*.433,.134),.078,0x52d9bf,9,5);

  for (const b of batches) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo,b.mat);
    mesh.name = b.mat.name;
    mesh.renderOrder = b.order;
    group.add(mesh);
  }
  return group;
}
