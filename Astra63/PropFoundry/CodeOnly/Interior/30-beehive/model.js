import * as THREE from 'three';

// The bee-keeper's sun jar. The working unit here is a decimetre.
export const view = [0.48, 0.42, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Nectar of the sun queen';
  prop.scale.setScalar(0.106);
  prop.rotation.y = 0.35;
  const { sin, cos, sqrt, pow, PI, exp, abs, max, min } = Math;
  const TAU = PI * 2;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const mix = (a, b, f) => a + (b - a) * f;
  const clamp = f => min(1, max(0, f));
  const smooth = f => (f = clamp(f), f * f * (3 - 2 * f));
  const colors = new Map();
  function C(k) {
    if (k.isColor) return k;
    if (!colors.has(k)) colors.set(k, new THREE.Color(k));
    return colors.get(k);
  }
  const blend = (a, b, f) => C(a).clone().lerp(C(b), clamp(f));
  const shade = (a, f) => C(a).clone().multiplyScalar(f);
  function ramp(keys, t) {
    const u = clamp(t) * (keys.length - 1);
    const i = min(keys.length - 2, Math.floor(u));
    return blend(keys[i], keys[i+1], u - i);
  }

  const batches = new Map();
  function material(name, roughness, metalness, extra = {}) {
    const mat = new THREE.MeshStandardMaterial({
      name, roughness, metalness, vertexColors: true, ...extra
    });
    batches.set(mat, { p: [], n: [], c: [], uv: [], ix: [] });
    return mat;
  }
  const pot = material('Peacock glaze over fluted stoneware', 0.30, 0.12);
  const enamel = material('Pearl and turquoise cloisonne', 0.25, 0.20);
  const gilt = material('Burnished marigold brass', 0.30, 0.63);
  const wood = material('Turned strawberry tree wood', 0.42, 0.03);
  const wax = material('Sunlit comb wax', 0.50, 0.02);
  const amber = material('Dark amber nectar', 0.21, 0.05, {
    emissive: 0xed6100, emissiveIntensity: 0.13
  });
  const honey = material('Translucent wildflower honey', 0.17, 0.04, {
    transparent: true, opacity: 0.79, depthWrite: false,
    emissive: 0xff7104, emissiveIntensity: 0.16
  });
  const glint = material('Honey reflections', 0.21, 0, {
    emissive: 0xffec94, emissiveIntensity: 0.40
  });
  const fluff = material('Velvet bee stripes', 0.57, 0);
  const eye = material('Glossy obsidian eyes', 0.16, 0.05);
  const wing = material('Opaline bee wings', 0.27, 0.15, {
    transparent: true, opacity: 0.83, depthWrite: false,
    emissive: 0x99e5ff, emissiveIntensity: 0.12
  });

  // Each patch is smooth on its own, including the duplicate UV seam.
  // Bake its coordinates into one indexed mesh per finish.
  const identity = v => v;
  let warp = identity;
  function patch(mat, n, m, position, paint, loop = true, reverse = false) {
    const batch = batches.get(mat);
    const offset = batch.p.length / 3;
    const points = [], normals = [];
    const edge1 = V(), edge2 = V();
    function tri(a, b, c) {
      const normal = edge1.subVectors(points[b], points[a])
        .cross(edge2.subVectors(points[c], points[a]));
      if (reverse) normal.negate();
      if (normal.lengthSq() > 1e-24) {
        normals[a].add(normal);
        normals[b].add(normal);
        normals[c].add(normal);
        if (reverse) batch.ix.push(offset + a, offset + c, offset + b);
        else batch.ix.push(offset + a, offset + b, offset + c);
      }
    }
    for (let j = 0; j <= m; ++j) {
      for (let i = 0; i <= n; ++i) {
        const u = i / n, v = j / m;
        const raw = position(u, v, i, j);
        const color = C(typeof paint === 'function' ? paint(u, v, i, j, raw) : paint);
        const p = warp(raw);
        batch.p.push(p.x, p.y, p.z);
        batch.c.push(color.r, color.g, color.b);
        batch.uv.push(u, v);
        const index = points.push(p) - 1;
        normals.push(V());
        if (i && j) {
          const a = index - n - 2;
          tri(a, a + 1, index);
          tri(a, index, index - 1);
        }
      }
    }
    if (loop) {
      for (let i = 0; i < normals.length; i += n + 1) {
        normals[i].add(normals[i + n]);
        normals[i + n].copy(normals[i]);
      }
    }
    for (const normal of normals) {
      if (!normal.lengthSq()) normal.y = 1;
      normal.normalize();
      batch.n.push(normal.x, normal.y, normal.z);
    }
  }
  function local(map, work) {
    const prior = warp;
    warp = p => prior(map(p));
    work();
    warp = prior;
  }
  function polar(a, r, y) {
    return V(sin(a) * r, y, cos(a) * r);
  }
  function turn(mat, profile, n = 64, paint = null) {
    patch(mat, n, profile.length - 1,
      (u, v, i, j) => polar(TAU * u, profile[j][0], profile[j][1]),
      paint ?? ((u, v, i, j) => profile[j][2]));
  }
  function bead(mat, pos, radius, paint, n = 12, m = 7, tilt = 0) {
    const r = typeof radius === 'number' ? V(radius, radius, radius) : radius;
    patch(mat, n, m, (s, t) => {
      const a = s * TAU, b = PI * (t - 0.5), f = max(0.001, cos(b));
      const x = r.x * f * sin(a), y = r.y * sin(b);
      return V(pos.x + x * cos(tilt) - y * sin(tilt),
        pos.y + y * cos(tilt) + x * sin(tilt), pos.z + r.z * f * cos(a));
    }, paint);
  }
  function tube(mat, points, radii, color, steps = 12, around = 7) {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    const frames = [];
    let side;
    for (let i = 0; i <= steps; ++i) {
      const t = i / steps, dir = curve.getTangent(t);
      if (!side) side = abs(dir.z) < 0.99 ? V(dir.y, -dir.x, 0) : V(1, 0, 0);
      side = side.clone().addScaledVector(dir, -side.dot(dir)).normalize();
      const size = typeof radii === 'function' ? radii(t) : radii;
      frames.push([curve.getPoint(t), side.clone().multiplyScalar(size),
        V().crossVectors(side, dir).multiplyScalar(size)]);
    }
    patch(mat, around, steps, (s, t, i, j) => {
      const [origin, x, z] = frames[j];
      return origin.clone().addScaledVector(x, sin(TAU*s)).addScaledVector(z, cos(TAU*s));
    }, color);
  }
  function petals(mat, start, end, width, depth, lift, color, leaf = false, n = 10, m = 7) {
    const dir = end.clone().sub(start).normalize();
    const side = V(dir.y, -dir.x, 0).normalize();
    const front = V().crossVectors(side, dir);
    patch(mat, n, m, (s, t) => {
      const k = max(0.001, sin(PI*t));
      const w = leaf ? pow(k, 0.84) : pow(k, 0.52) * (0.65 + t * 0.67);
      return start.clone().lerp(end, t)
        .addScaledVector(side, sin(TAU*s) * w * width)
        .addScaledVector(front, lift * k + sqrt(k) * depth * cos(TAU*s));
    }, color);
  }
  const gold = [0x8d4019, 0xd98526, 0xffcd5d, 0xffe59a, 0xc8691b];
  function band(radius, y, w, h, palette = gold, mat = gilt, segments = 80) {
    // Rolled moulding tucked into the surrounding surface at each end.
    const shape = [[-0.75,-1], [0.26,-1], [0.94,-0.62], [1,0.36], [0.54,0.91], [-0.75,1]];
    turn(mat, shape.map(([a,b],i) => [radius + a*w, y + b*h,
      ramp(palette, i / (shape.length - 1))]), segments);
  }
  const body = [
    [0.0001,0.079,0x16404d], [0.43,0.079,0x1e6263], [0.59,0.060,0x184952],
    [0.62,0.025,0x0a303c], [0.63,0.006,0x123645], [0.692,0.006,0x205459],
    [0.735,0.025,0x276967], [0.75,0.070,0x21706d], [0.74,0.112,0x144455],
    [0.697,0.144,0x11384a], [0.704,0.180,0x14505c], [0.769,0.212,0x155666],
    [0.841,0.271,0x13616f], [0.900,0.346,0x146974], [0.953,0.447,0x167782],
    [0.996,0.568,0x19878b], [1.015,0.715,0x219695], [1.01,0.865,0x25a09a],
    [0.987,0.991,0x23a69b], [0.948,1.106,0x2aaf9f], [0.882,1.217,0x37b49f],
    [0.805,1.300,0x20988c], [0.729,1.360,0x167b7b], [0.689,1.401,0x126068],
    [0.681,1.434,0x0f4558], [0.687,1.49,0x0f3750], [0.734,1.534,0x175062]
  ];
  function lobes(y, a) {
    return 1 + (0.009*cos(16*a) - 0.0025*cos(32*a))
      * smooth((y - 0.19)/0.24) * smooth((1.41 - y)/0.24)
      * (0.10 + 0.90*smooth((abs(sin(a))-0.52)/0.23));
  }
  function radius(y, a) {
    let i = 8;
    while (i < body.length - 2 && body[i+1][1] < y) ++i;
    const [r0,y0] = body[i], [r1,y1] = body[i+1];
    return mix(r0,r1,clamp((y-y0)/(y1-y0))) * lobes(y,a);
  }
  patch(pot, 128, body.length-1, (s,t,i,j) => {
    const [r,y] = body[j];
    return polar(s*TAU, r * lobes(y,s*TAU), y);
  }, (s,t,i,j) => {
    const a = s*TAU, y = body[j][1];
    const brush = 0.036*sin(11*a + y*4) + 0.022*cos(6*a - y*13) + 0.015*sin(29*a - y*5);
    return shade(body[j][2], 0.94 + 0.072*cos(16*a + 0.43) + brush);
  });
  band(0.738,0.047,0.022,0.025);
  band(0.728,0.136,0.022,0.014);
  band(0.756,0.204,0.029,0.023);
  band(0.702,1.406,0.026,0.022);
  band(0.690,1.470,0.026,0.018);
  turn(enamel, [
    [0.691,1.48,0x8c541f], [0.757,1.503,0xbe792d], [0.818,1.534,0xe9983c],
    [0.848,1.581,0xffce76], [0.851,1.647,0xffe9ac], [0.837,1.70,0xffefbc],
    [0.810,1.748,0xffefbc], [0.774,1.773,0xfffbdf], [0.729,1.773,0xffeabd],
    [0.691,1.753,0xe69a3e], [0.671,1.697,0x9d5517], [0.673,1.58,0x9d4b12]
  ], 96);
  band(0.818,1.542,0.037,0.031);
  band(0.835,1.694,0.012,0.011);
  band(0.783,1.752,0.025,0.018);

  // A rounded hexagonal bezel and a cast queen bee on both faces.
  function hex(p) {
    const k = Math.floor(p), t = p - k;
    const v = i => V(sin(i*PI/3), -cos(i*PI/3), 0);
    const a = v(k), b = v(k+1);
    const w = 0.125;
    if (t > w && t < 1-w) return a.lerp(b,t);
    const j = t <= w ? k : k + 1;
    const q = (p-j+w)/(2*w);
    const left = v(j).lerp(v(j-1), w), right = v(j).lerp(v(j+1), w);
    return left.lerp(v(j),q).lerp(v(j).lerp(right,q),q);
  }
  function plaque(mat, layers) {
    patch(mat,96,layers.length-1,(s,t,i,j) => {
      const p = hex(s*6), [r,z] = layers[j];
      return V(p.x*r*1.02, p.y*r*0.995, z);
    },(s,t,i,j) => layers[j][2]);
  }
  function queen() {
    plaque(pot, [[0.602,-0.025,0x0b414f],[0.593,0.022,0x0e5257],[0.565,0.046,0x123d46],
      [0.53,0.048,0x0a2634]]);
    plaque(gilt, [[0.572,0.024,0x86431c],[0.565,0.056,0xd58032],[0.547,0.079,0xffdd7a],
      [0.521,0.076,0xffc347],[0.504,0.055,0x813911],[0.49,0.038,0x7b3517]]);
    plaque(enamel, [[0.51,0.047,0x0b333b],[0.493,0.056,0x12515b],[0.465,0.064,0x0c424f],
      [0.383,0.068,0x0e4b5b],[0.22,0.071,0x175b64],[0.001,0.073,0x0f5863]]);
    plaque(gilt, [[0.470,0.059,0xae6128],[0.463,0.071,0xffdd6d],[0.453,0.065,0xba681f]]);
    for (const side of [-1,1]) {
      for (const k of [0,1]) {
        const root = V(0.038*side, k ? -0.02 : 0.053,0.092);
        const tip = V((k ? 0.306 : 0.372)*side,k ? -0.154 : 0.217,0.095);
        const w = k ? 0.067 : 0.094;
        petals(gilt,root,tip,w,0.030,0.012,
          (s,t) => ramp([0xc27220,0xffbc39,0xffed9a],t));
        petals(enamel,root.clone().lerp(tip,0.08).add(V(0,0,0.027)),
          tip.clone().lerp(root,0.038).add(V(0,0,0.023)),w-0.017,0.031,0.016,
          (s,t) => ramp([0x63cbbb,0xc4eee5,0xfff9d5],t));
      }
      const path = [V(0.025*side,0.172,0.134),V(0.063*side,0.257,0.112),
        V(0.121*side,0.283,0.094)];
      tube(gilt,path,0.010,0xffc662,8,6);
      bead(gilt,path[2],0.023,0xffd55b,9,6);
    }
    local(p => V(p.x,p.y,p.z+0.132), () => {
      turn(gilt,[
        [0.002,-0.304,0xe89022],[0.053,-0.254,0xffba20],
        [0.085,-0.209,0xffda4e],[0.091,-0.19,0x723010],
        [0.106,-0.15,0x4a231c],[0.108,-0.143,0x9b4c0e],
        [0.111,-0.133,0xffae1a],[0.12,-0.079,0xffd445],
        [0.119,-0.073,0x9a4b15],[0.118,-0.041,0x492223],
        [0.108,-0.021,0x54241b],[0.109,-0.014,0xffaf1a],
        [0.103,0.024,0xffdf61],[0.077,0.064,0xcf701e],[0.004,0.075,0x9c4221]
      ], 20);
    });
    bead(gilt,V(0,0.134,0.15),V(0.092,0.089,0.079),
      (s,t) => ramp([0xa55113,0xffb923,0xffe988],t),18,10);
    bead(amber,V(0,0.335,0.104),V(0.036,0.052,0.031),0xff9a0b,10,6);
    bead(gilt,V(0,-0.37,0.087),0.025,0xffdb67,10,5);
  }
  function applied(angle, work) {
    local(p => {
      const a = angle + p.x;
      const y = 0.794+p.y;
      return polar(a, radius(y,a)+p.z, y);
    }, work);
  }
  for (const side of [0,PI]) applied(side,queen);

  // A sprig of apple blossom on either side of the beekeeper's seal.
  function sprig(sign) {
    const at = (x,y,z=0.026) => V(sign*x,y,z);
    const stem = [at(0.425,-0.39),at(0.642,-0.292),at(0.793,-0.115),
      at(0.842,0.073),at(0.914,0.233),at(1.137,0.361)];
    tube(gilt,stem,t=>0.005+0.012*sin(PI*t),0xffc454,22,6);
    const leaves = [
      [0.526,-0.339,0.543,-0.174],[0.646,-0.286,0.844,-0.33],
      [0.745,-0.186,0.641,-0.025],[0.795,-0.107,1.004,-0.184],
      [0.836,0.026,0.675,0.147],[0.84,0.048,1.017,0.008],
      [0.966,0.275,0.924,0.435],[1.052,0.332,1.238,0.315]
    ];
    for (const [x,y,x1,y1] of leaves) {
      const a = at(x,y,0.023), b = at(x1,y1,0.029);
      const luminance = (s,t) => ramp([0xa75b13,0xffbc3a,0xffed8e],0.15*t + 0.42 + 0.39*sin(TAU*s));
      petals(gilt,a,b,0.046,0.014,0.016,luminance,true,8,5);
    }
    const center = at(0.9,0.204,0.057);
    for (let i = 0; i < 8; i++) {
      const a = i * PI/4 + 0.2;
      const tip = center.clone().add(at(0.136*sin(a),0.133*cos(a),0.023));
      petals(enamel,center,tip,0.037,0.021,0.021,
        (s,t) => ramp([0xeea33d,0xffefbb,0xffffe3],t),false,8,5);
    }
    bead(gilt,center.clone().add(V(0,0,0.043)),0.059,0xe38e1a,12,6);
    bead(amber,center.clone().add(V(0,0,0.062)),0.047,0xffbb18,12,6);
    for (const [x,y,r] of [[0.394,-0.413,0.028],[1.155,0.37,0.026],[0.70,0.284,0.025]]) {
      bead(gilt,at(x,y,0.022),r,0xffdc7c,8,5);
    }
  }
  for (const a of [0,PI]) applied(a, () => {
    sprig(1);
    sprig(-1);
  });

  // The pool has a dark meniscus and a narrow sunlit edge.
  turn(amber,[
    [0.699,1.685,0x96320a],[0.684,1.738,0xffa308],[0.657,1.742,0xffc724],
    [0.625,1.732,0xe47704],[0.49,1.731,0xff9900],[0.245,1.735,0xf88101],
    [0.0001,1.735,0xffb211]
  ],80);
  function shine(points, size = 0.012, steps = 8) {
    tube(glint,points,t => size * (0.06 + sqrt(sin(PI*t))),0xfff1a5,steps,6);
  }
  function arc(a0, a1, r, y, size, offset = V()) {
    const points = Array.from({length:7}, (_,i) => polar(mix(a0,a1,i/6),r,y).add(offset));
    shine(points,size);
  }
  arc(-0.45,0.5,0.574,1.741,0.009);
  arc(0.16,0.6,0.47,1.742,0.005);
  arc(-2.3,-0.95,0.123,1.746,0.011,V(0.543,0,0.255));
  const syrup = [0xffd42a,0xffad02,0xf57800,0xff9c00,0xffd437];
  function overflow(a, span, bias) {
    const path = [[0.637,1.724],[0.676,1.752],[0.717,1.782],
      [0.759,1.787],[0.798,1.775],[0.831,1.740],[0.856,1.698],
      [0.866,1.645],[0.866,1.584],[0.859,1.54],[0.842,1.516],
      [0.811,1.505],[0.775,1.524]];
    for (const mat of [amber,honey]) {
      patch(mat,48,17,(u,t) => {
        const k = u*2-1;
        const fall = pow(max(0,1-k*k),0.66);
        const lobes = exp(-pow((abs(k)-0.405)/0.148,2));
        const run = (0.16 + (9.97 + bias*cos(k*8) + 0.34*sin(11*k) + 1.74*lobes)*fall)*t;
        const j = min(path.length-2,Math.floor(run));
        const [r0,y0] = path[j], [r1,y1] = path[j+1];
        const bulge = (0.025+0.014*cos(k*6))*fall - (mat===amber ? 0.016 : 0.0)
          - 0.036*smooth((t-0.83)/0.17);
        return polar(a+span*k,mix(r0,r1,run-j) + bulge*smooth((run-3)/3),
          mix(y0,y1,run-j) + bulge*(1-smooth((run-4)/3))*smooth(run));
      },(u,t) => {
        if (mat===amber) return ramp([0xfbaa02,0xe67600,0xea6500],t);
        return blend(ramp(syrup,0.84*t),0xffd525,0.25*pow(abs(2*u-1),3));
      },false,true);
    }
  }
  overflow(0.653,0.628,0.74);
  overflow(-1.076,0.407,0.35);
  overflow(2.67,0.539,0.51);
  // Shaped cross-sections allow the stream to bend over the rolled lip, hang
  // free very briefly, and widen into a pendant bead as it reaches the glaze.
  function liquid(rows, highlight = false, n = 20) {
    function section(a,j,k=1) {
      const [p,r] = rows[j];
      return p.clone().add(polar(a,k*r,0));
    }
    for (const [finish,k] of [[amber,0.80],[honey,1]]) {
      patch(finish,n,rows.length-1,(s,t,i,j) => section(TAU*s,j,k),
        (s,t) => {
          const inner = ramp([0xe75700,0xed6500,0xc84100,0xff9801],t);
          const outer = ramp([0xffdc34,0xffa202,0xf87701,0xffa101],t);
          return finish === honey ? blend(outer,0xffdb1d,0.25*cos(TAU*s-0.5)) : inner;
        });
    }
    if (highlight) {
      const a = highlight[0], w = highlight[1];
      shine([section(a,1),section(a-0.15,2),section(a-0.21,3),section(a-0.16,4)],w);
      bead(glint,section(a,5),w*0.72,0xffef9a,8,5);
    }
  }
  function spill(a,y0,size,angleChange=0) {
    const shape = [[0.0,0.012],[0.022,0.59],[0.077,0.925],[0.156,1],
      [0.245,0.81],[0.395,0.606],[0.61,0.62],[0.76,0.71],[0.82,0.78],
      [0.88,0.89],[0.93,0.96],[1,0.91]];
    const rows = shape.map(([k,w]) => {
      const y = mix(y0,1.69,k);
      const submerge = smooth((y-1.548)/0.126);
      const edge = 0.804+0.042*smooth((y-1.34)/0.16);
      const rr = radius(y,a)-0.018;
      const r = max(edge,rr) + 0.022*pow(clamp(1-abs(edge-rr)/0.089),2);
      return [polar(a+angleChange*(1-k)+0.008*cos(TAU*k),r-0.055*submerge,y),
        size*w*(1-0.58*submerge)];
    });
    liquid(rows,[a-0.48,size*0.133]);
  }
  spill(0.657,0.821,0.105,0.002);
  spill(0.397,1.216,0.060,-0.014);
  spill(0.894,1.405,0.074);
  spill(-1.129,1.148,0.088,-0.081);
  spill(-0.919,1.394,0.053,0.016);
  spill(2.57,0.981,0.097,-0.042);
  spill(2.423,1.348,0.067);

  // Open hexagonal comb, with a wax septum and different fill depths in each
  // pocket. Both sides carry sculpted faces.
  function cell(x,y,r,id) {
    const h = 0.105 + 0.015*sin(id*3.5);
    const front = id%4 === 2 ? 0.006 : 0.025 + 0.056*(0.5 + 0.5*cos(9.6*id));
    const back = 0.014 + 0.024*(1 + cos(6.8*id));
    local(p => p.add(V(x,y,0)),() => {
      const layers = [
        [0.002,-back,0xba5002],[0.60,-back,0xe66f04],[0.691,-back-0.006,0xffab0b],
        [0.707,-h+0.022,0xe89727],[0.759,-h,0xffd45c],[0.899,-h,0xffeb93],
        [0.976,-h+0.012,0xffc147],[1.006,-h+0.042,0xee9e2e],
        [1.006,h-0.039,0xe49026],[0.97,h-0.012,0xffcc4b],
        [0.904,h,0xffe886],[0.765,h,0xffef9a],
        [0.704,h-0.015,0xffbf36],[0.688,front+0.006,0xe48205],
        [0.639,front,0xe68201],[0.48,front,0xc44d01],[0.001,front,0xb44102]
      ];
      patch(wax,18,layers.length-1,(s,t,i,j) => {
        const [f,z] = layers[j];
        const k = Math.floor(i/3), w = i%3;
        const p = hex(k + [0.0,0.16,0.84][w]);
        if (w === 0 && (j === 7 || j === 8)) p.multiplyScalar(1.032);
        return V(p.x*r*f,p.y*r*f,z + f*f*0.0025*cos(3*TAU*s+id));
      },(s,t,i,j) => shade(layers[j][2],0.993+0.051*cos(TAU*s*2+id)));
      if (id%4 !== 2) {
        bead(honey,V(0,0,front+0.001),V(0.098,0.106,0.016),
          (s,t) => ramp([0xffb101,0xff8d01,0xe46b01],t),12,6);
        shine([V(-0.079,0.011,front+0.012),V(-0.068,0.044,front+0.012),
          V(-0.033,0.068,front+0.012)],0.008,5);
      }
      if (id%3 === 1) {
        bead(honey,V(0,0,-back),V(0.099,0.101,0.013),0xff8900,12,6);
        shine([V(0.073,0.004,-back-0.013),V(0.066,0.039,-back-0.012),
          V(0.044,0.059,-back-0.013)],0.007,5);
      }
    });
  }
  const combTurn = new THREE.Euler(-0.117,-0.31,0.24,'YXZ');
  local(p => p.applyEuler(combTurn).add(V(-0.420,2.138,-0.115)),() => {
    const r = 0.172, dx = sqrt(3)*r;
    const rows = [[-1,0,1],[-0.5,0.5],[-1,0,1],[-0.5,0.5]];
    let index = 0;
    for (let j=0;j<rows.length;j++) {
      for (const i of rows[j]) cell(i*dx,(j-1.5)*1.5*r,r,++index);
    }
    liquid([
      [V(-0.164,0.151,0.130),0.001],[V(-0.164,0.157,0.131),0.024],
      [V(-0.162,0.171,0.129),0.033],[V(-0.161,0.193,0.127),0.032],
      [V(-0.158,0.218,0.121),0.026],[V(-0.154,0.247,0.116),0.019],
      [V(-0.152,0.274,0.104),0.031],[V(-0.15,0.299,0.080),0.043],
      [V(-0.149,0.324,0.038),0.028]
    ],[-0.52,0.005],14);
  });

  // Turned hardwood dipper. Its five deep grooves remain exposed above the
  // film, which spans the low side of the grooves and gathers into threads.
  const ax = V(0.713,0.701,0).normalize(), side = V(ax.y,-ax.x,0);
  const anchor = V(-0.108,1.694,0.126);
  const shaft = p => V().copy(anchor).addScaledVector(side,p.x).addScaledVector(ax,p.y)
    .add(V(0,0,p.z));
  const grain = (u,t,i,j,p) => {
    const a = u*TAU;
    const marks = 0.054*cos(a*13+3*p.y) + 0.084*sin(a*6+sin(21*p.y+a)*0.6);
    return 0.72+marks+0.066*cos(25*a-4*p.y);
  };
  const woodWash = C(0xffd2bd);
  local(shaft, () => {
    const stick = [
      [0.083,-0.15,0x67260c],[0.091,0.053,0x8d3710],[0.097,0.183,0xc25f23],
      [0.084,0.34,0xde8437],[0.085,0.463,0xd67b2f],[0.098,0.548,0xb0501d],
      [0.123,0.59,0xf3a249],[0.114,0.628,0x9e4316],[0.132,0.664,0x8d3d0f],
      [0.128,0.719,0xd66b1b],[0.115,0.79,0xb1430c]
    ];
    turn(wood,stick,36,(u,t,i,j,p) => shade(stick[j][2],grain(u,t,i,j,p)).multiply(woodWash));
    band(0.115,0.561,0.015,0.023,gold,gilt,36);
    band(0.127,0.631,0.014,0.049,[0x154f51,0x23958d,0x49d7b2,0x117476],enamel,36);
    band(0.137,0.691,0.015,0.018,gold,gilt,36);
    const head = [[0.112,0.706,0x7c310f]];
    for (const [j,r] of [0.226,0.286,0.309,0.289,0.235].entries()) {
      const t = 0.809 + j*0.163;
      head.push(
        [0.117,t-0.078,0x7a320c],[r*0.81,t-0.066,0xb2480e],
        [r*0.956,t-0.048,0xe47a20],[r,t-0.019,0xfda03c],
        [r,t+0.019,0xffb64c],[r*0.956,t+0.049,0xf79c3f],
        [r*0.815,t+0.066,0xce6016],[0.116,t+0.074,0x7e300d]);
    }
    head.push([0.115,1.548,0xac4e16],[0.106,1.568,0xdf7f20],
      [0.073,1.587,0xffb34b],[0.002,1.594,0xffbd57]);
    turn(wood,head,40,(u,t,i,j,p) => shade(head[j][2],grain(u,t,i,j,p)).multiply(woodWash));
    function film(s,t) {
      const y = mix(0.726,1.551,t);
      const a0 = 0.46+0.206*cos(15*y)+0.13*sin(7*y-0.3);
      const a1 = PI-0.23+0.21*sin(12*y);
      const envelope = 0.329*sqrt(1-pow((y-1.134)/0.508,2));
      const edge = smooth(12*min(s,1-s))*smooth(14*min(t,1-t));
      const r = envelope*(0.41+0.59*edge);
      return polar(mix(a0,a1,s),r,y);
    }
    patch(honey,36,48,film,
      (s,t) => ramp([0xffdd23,0xff9902,0xf97300,0xffca12],0.5+0.39*sin(13*t+5*s)),false);
    shine([film(0.12,0.51),film(0.122,0.59),film(0.124,0.661)],0.009);
    shine([film(0.168,0.762),film(0.17,0.812),film(0.184,0.842)],0.006);
    for (const [j,r] of [0.226,0.286,0.309,0.289,0.235].entries()) {
      arc(-1.056,-0.633,r+0.001,0.821 + j*0.163,0.010);
    }
  });
  liquid([
    [V(0.549,1.717,0.240),0.119],[V(0.562,1.759,0.231),0.086],
    [V(0.574,1.809,0.219),0.052],[V(0.583,1.899,0.196),0.038],
    [V(0.589,2.009,0.188),0.035],[V(0.596,2.091,0.184),0.048],
    [V(0.609,2.144,0.178),0.071],[V(0.603,2.207,0.172),0.112],
    [V(0.603,2.256,0.171),0.135]
  ],[-0.42,0.007]);
  function pendent(base, len, w) {
    const rows = [[0,0.006],[0.039,0.608],[0.137,0.99],[0.239,0.933],
      [0.38,0.622],[0.57,0.489],[0.763,0.567],[0.9,0.974],[1,1.62]];
    liquid(rows.map(([f,r]) => [base.clone().add(V(0.007*sin(f*PI),len*(f-1),0)),r*w]),
      [-0.50,0.14*w],16);
  }
  pendent(V(0.912,2.327,0.202),0.355,0.059);
  pendent(V(1.059,2.548,0.145),0.162,0.044);

  function bee(center, size, heading, tilt) {
    const rotation = new THREE.Euler(0, heading, tilt, 'YZX');
    local(p => p.multiplyScalar(size).applyEuler(rotation).add(center),() => {
      // Rounded tufts and a tapering velvet abdomen, turned along local X.
      const stripes = [
        [0.001,-0.276,0x31192b],[0.027,-0.218,0x391f23],[0.058,-0.198,0x552423],
        [0.072,-0.182,0xc55809],[0.088,-0.161,0xffaa14],[0.104,-0.128,0xffc21b],
        [0.106,-0.119,0x512124],[0.115,-0.077,0x391b21],[0.117,-0.068,0x5b2923],
        [0.120,-0.061,0xff9a0a],[0.120,-0.014,0xffde4c],[0.121,-0.007,0xffb80c],
        [0.115,0.001,0x562821],[0.104,0.031,0x422128],[0.092,0.045,0x30181d],
        [0.098,0.055,0xffae15],[0.084,0.085,0xffce3b],[0.005,0.11,0xfeab13]
      ];
      local(p => V(p.y,-p.x,p.z),() => turn(fluff,stripes,20));
      bead(fluff,V(0.109,0.009,0),V(0.104,0.103,0.105),
        (s,t) => ramp([0x301723,0x401d20,0x6b3c28],t),16,10);
      for (const s of [-1,1]) {
        const pos = V(0.163,0.022,s*0.076);
        bead(eye,pos,V(0.044,0.055,0.038),0x181223,12,7);
        bead(glint,pos.clone().add(V(0.016,0.025,s*0.029)),0.013,0xfffbe6,8,5);
        const antenna = [V(0.134,0.085,s*0.034),V(0.16,0.152,s*0.063),
          V(0.204,0.165,s*0.086)];
        tube(fluff,antenna,0.0075,0x451f19,7,5);
        bead(fluff,antenna[2],0.016,0x66331b,8,5);
        for (const i of [-1,1]) {
          const foot = [V(i*0.055,-0.070,s*0.064),V(i*0.068,-0.122,s*0.083),
            V(i*0.068+0.035,-0.148,s*0.072)];
          tube(fluff,foot,t => 0.013*(1-0.6*t),0x3e1a1b,7,5);
        }
        const start = V(-0.008,0.088,s*0.022);
        const tip = V(s < 0 ? (heading>0 ? 0.138 : 0.033) : -0.231,
          s < 0 ? 0.334 : 0.282,s*0.136);
        petals(wing,start,tip,0.086,0.026,0.006,
          (u,t) => ramp([0x49b7bf,0x93edfa,0xf2ffff],t),false,12,9);
        const offset = V(0,0,s*0.024);
        tube(enamel,[start.clone().add(offset),start.clone().lerp(tip,0.52).add(offset),
          tip.clone().lerp(start,0.16).add(offset)],t=>0.003*(1.5-t),0xd1f7f7,6,5);
      }
    });
  }
  bee(V(-1.146,2.082,0.334),0.95,-0.41,-0.26);
  bee(V(1.213,1.458,0.263),0.854,PI+0.39,0.26);

  for (const [mat, { p, n, c, uv, ix }] of batches) {
    if (!ix.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);
    const mesh = new THREE.Mesh(geo,mat);
    mesh.name = mat.name;
    prop.add(mesh);
  }
  return prop;
}
