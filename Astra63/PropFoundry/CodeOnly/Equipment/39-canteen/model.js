import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The Morning Well | a sun-tooled goat-hide flask
export const view = [0.436, 0.307, 1];

const PI = Math.PI, TAU = 2 * PI, { sin, cos, sqrt, abs, pow, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const bell = (x, w) => exp(-(x * x) / (w * w));
const fract = x => x - Math.floor(x);
const lerp = (a, b, t) => a + (b - a) * t;

function paper(w, h = w) {
  const surface = document.createElement('canvas');
  surface.width = w;
  surface.height = h;
  return surface.getContext('2d');
}

function texture(ctx, name, data = false) {
  const map = new THREE.CanvasTexture(ctx.canvas);
  map.name = name;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 8;
  if (!data) map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function pigment() {
  let seed = 391221;
  const grid = new Float32Array(65536);
  for (let i = 0; i < grid.length; ++i) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    grid[i] = seed / 4294967296 - 0.5;
  }
  return (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let u = x - ix, v = y - iy;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const a = ix & 255, b = (ix + 1) & 255, i = (iy & 255) * 256, j = ((iy + 1) & 255) * 256;
    return lerp(lerp(grid[i + a], grid[i + b], u), lerp(grid[j + a], grid[j + b], u), v);
  };
}

const sunX = 0.197, sunY = 0.382;

function tooling(ctx, relief) {
  const cut = relief ? '#393939' : '#732d19', lip = relief ? '#c6c6c6' : '#f4a04f';
  const amber = relief ? '#797979' : '#c3602b', low = relief ? '#606060' : '#96411e';
  ctx.save();
  ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
  ctx.scale(ctx.canvas.width / 2, -ctx.canvas.height / 2);
  ctx.lineJoin = 'round';
  const circle = (r, w, color, x = 0, y = 0) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  };
  const path = (points, fill) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const punch = (x, y, r, h) => {
    path([[x, y + h], [x + r, y], [x, y - h - .005], [x - r, y]], lip);
    path([[x, y + h], [x + r, y], [x, y - h], [x - r, y]], cut);
  };
  // Paired wheel impressions, and the seam channel.
  for (const [r, width] of [[.939, .015], [.891, .008], [.817, .006]]) {
    circle(r - .006, width, lip);
    circle(r, width, cut);
  }
  ctx.save();
  for (let i = 0; i < 64; i++) {
    ctx.rotate(TAU / 64);
    punch(0, .854, .023, .026);
    punch(.042, .853, .0075, .009);
  }
  ctx.restore();
  // Sun rosette, pressed while the hide was wet. Each ray has two bevels.
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(.19);
  circle(.222, .007, lip);
  circle(.226, .008, low);
  for (let i = 0; i < 16; ++i) {
    ctx.rotate(PI / 8);
    if (i % 2) {
      punch(0, .175, .012, .02);
      punch(0, .249, .01, .01);
      continue;
    }
    const r = i % 4 ? .257 : .307;
    path([[0, r + .009], [.05, .119], [0, .046], [-.05, .119]], lip);
    path([[0, r], [.047, .122], [0, .063], [-.047, .122]], cut);
    path([[0, r - .031], [.033, .122], [0, .082], [-.033, .122]], amber);
    path([[0, .092], [-.033, .122], [0, r - .031]], low);
    path([[0, r - .054], [0, .118], [.02, .128]], lip);
  }
  circle(.114, .007, lip);
  circle(.108, .009, cut);
  circle(.089, .016, low);
  ctx.restore();
  ctx.translate(-.145, -.663);
  ctx.rotate(-.218);
  for (const i of [-1, 0, 1]) {
    const h = i === 0 ? .071 : .035;
    punch(i * .090, 0, .72 * h, h);
    if (!i) {
      path([[0, .053], [.036, 0], [0, -.053], [-.036, 0]], lip);
      punch(0, 0, .016, .027);
    }
  }
  ctx.restore();
}

function hideMaps(noise) {
  const n = 1024, ctx = paper(n), relief = paper(n);
  const color = ctx.createImageData(n, n), height = relief.createImageData(n, n);
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) {
    const x = 2 * k / n - 1, y = 1 - 2 * j / n;
    const r = sqrt(x * x + y * y);
    const grain = noise(x * 314, y * 372);
    const spots = 28 * noise(x * 5, y * 5) + 16 * noise(x * 14, y * 14)
      + 9 * noise(x * 41, y * 41) + 7 * noise(x * 99, y * 99) + 13 * grain;
    const localX = cos(.365) * x - sin(.365) * y;
    const localY = sin(.365) * x + cos(.365) * y;
    const a = Math.atan2(localX, sqrt(Math.max(0, 1 - r * r)));
    const d = localY + .236 + .022 * cos(2 * a) - .012 * sin(3 * a + .5 * Math.sign(localY + .236));
    const cast = 32 * bell(d + .287, .049) + 20 * bell(d - .278, .036);
    const burnish = 15 * y - 7 * x + 19 * bell(r - .77, .093) - 65 * bell(r - .985, .074) - cast;
    const warmth = 10 * noise(x * 7, y * 7 + 40);
    color.data[i] = 182 + spots + burnish;
    color.data[i + 1] = 87 + .96 * (spots + burnish) + warmth;
    color.data[i + 2] = 39 + .58 * (spots + burnish) + warmth;
    color.data[i + 3] = height.data[i + 3] = 255;
    height.data[i] = height.data[i + 1] = height.data[i + 2] = 133 + 22 * grain + spots * .74;
  }
  ctx.putImageData(color, 0, 0);
  relief.putImageData(height, 0, 0);
  tooling(ctx, false);
  tooling(relief, true);
  return { map: texture(ctx, 'Cognac hide and tooled sun'), bumpMap: texture(relief, 'Stamped skin relief', true), bumpScale: .009 };
}

function kilimMaps(noise) {
  // A single loom repeat, including its two bound selvedges.
  const w = 720, h = 672, ctx = paper(w, h), relief = paper(w, h);
  const yarns = [
    [10, 46, 59], [11, 84, 93], [27, 146, 143], [255, 222, 152],
    [218, 72, 33], [241, 153, 53], [142, 37, 31], [100, 204, 177]
  ];
  function knot(x, y) {
    const a = Math.abs(x), b = Math.abs(y);
    if (b >= 26) return 0;
    if (b === 25) return 5;
    if (b === 24) return 6;
    if (b === 23) return 4;
    if (b === 22) return 0;
    if (b > 17) {
      const tooth = Math.abs((x + 32) % 8 - 4);
      return tooth === b - 18 || tooth === b - 17 ? 3 : (tooth < b - 18 ? 0 : 2);
    }
    if (b === 17) return 0;
    const d = Math.floor((a + 1) / 2) + Math.floor((b + 1) / 2);
    if (d <= 1) return 3;
    if (d <= 2) return 0;
    if (d <= 4) return a === 0 || b === 0 ? 5 : 4;
    if (d === 5) return 6;
    if (d === 6 || d === 7) return 3;
    if (d === 8) return 0;
    if (d === 9 && b < 15) return 2;
    const small = Math.floor((31 - a) / 2) + Math.floor((b + 1) / 2);
    if (small < 2) return 3;
    if (small === 2) return 4;
    if (small === 3) return 0;
    if (small === 4) return 7;
    if (small === 5) return 0;
    if (Math.abs(a - 22) + Math.abs(b - 12) < 4) return 5;
    if (Math.abs(a - 14) + Math.abs(b - 13) < 3) return 3;
    return 1;
  }
  const color = ctx.createImageData(w, h), bump = relief.createImageData(w, h);
  for (let j = 0, i = 0; j < h; ++j) for (let k = 0; k < w; ++k, i += 4) {
    const u = k / w * 60, v = (j / h - .5) * 55;
    const rgb = yarns[knot(Math.round(u - 30), Math.round(v))];
    const warp = u * 2 + .054 * sin(v * 2);
    const weft = v * 2 + .32 * (Math.floor(warp) % 2);
    const tufts = sin(PI * fract(warp)) * sin(PI * fract(weft));
    const dye = 1.012 + .12 * noise(.35 * u, .35 * v) + .094 * noise(u * 2, v * 2)
      + .048 * noise(u * .13, v * 6) + .22 * (tufts - .41) - .19 * pow(v / 27.5, 8);
    for (let s = 0; s < 3; ++s) {
      color.data[i + s] = rgb[s] * dye;
      bump.data[i + s] = 75 + tufts * 111 + .132 * rgb[0];
    }
    color.data[i + 3] = bump.data[i + 3] = 255;
  }
  ctx.putImageData(color, 0, 0);
  relief.putImageData(bump, 0, 0);
  return { map: texture(ctx, 'Sunrise diamond tapestry'), bumpMap: texture(relief, 'Crossed weft and warp', true), bumpScale: .002 };
}

function ivoryMaps(noise) {
  const w = 768, h = 320, c = paper(w, h), b = paper(w, h);
  const image = c.createImageData(w, h), bumps = b.createImageData(w, h);
  for (let j = 0, i = 0; j < h; ++j) for (let k = 0; k < w; ++k, i += 4) {
    const u = k / w, v = j / h;
    const grain = noise(112 * u + sin(v * PI), v * 3) * 14 + noise(u * 403, v * 71) * 8;
    const tooth = abs(fract(12 * u) - .5) * 2;
    const d = abs(tooth * .32 - .15) + abs(v - .52);
    const incise = Math.max(bell(d - .15, .024), bell(v - .3, .017), bell(v - .74, .017));
    const gold = 30 * bell(v - .82, .13) + 15 * bell(v - .13, .08);
    const t = grain - gold - 135 * incise;
    image.data[i] = 255 + t;
    image.data[i + 1] = 232 + 1.17 * t;
    image.data[i + 2] = 175 + t;
    image.data[i + 3] = bumps.data[i + 3] = 255;
    bumps.data[i] = bumps.data[i + 1] = bumps.data[i + 2] = 152 + grain - 108 * incise;
  }
  c.putImageData(image, 0, 0);
  b.putImageData(bumps, 0, 0);
  return { map: texture(c, 'Honey-stained camel bone'), bumpMap: texture(b, 'Incised diamond chain', true), bumpScale: .007 };
}

// Surface tools. Both seams of a periodic patch share their shading normal.
function patch(n, m, sample, periodic = true, poles = false) {
  const pos = [], uv = [], indices = [], colors = [];
  const stride = n + 1;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const u = i / n, v = j / m;
    const p = sample(u, v);
    pos.push(p.x, p.y, p.z);
    uv.push(p.u ?? u, p.v ?? v);
    if (p.tint !== undefined) colors.push(p.tint, p.tint, p.tint);
    if (i < n && j < m) {
      const k = j * stride + i;
      if (!poles || j !== 0) indices.push(k, k + 1, k + stride);
      if (!poles || j !== m - 1) indices.push(k + 1, k + stride + 1, k + stride);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (colors.length) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normal = geometry.attributes.normal;
  if (periodic) for (let row = 0; row <= m; row++) {
    const a = row * stride, b = a + n;
    const N = V().fromBufferAttribute(normal, a).add(V().fromBufferAttribute(normal, b)).normalize();
    normal.setXYZ(a, N.x, N.y, N.z);
    normal.setXYZ(b, N.x, N.y, N.z);
  }
  if (poles) for (let i = 0; i <= n; i++) {
    normal.setXYZ(i, 0, 0, -1);
    normal.setXYZ(i + m * stride, 0, 0, 1);
  }
  return geometry;
}

function material(name, color, roughness = .565, metalness = 0, properties = {}) {
  return new THREE.MeshStandardMaterial({ name, color, roughness, metalness, ...properties });
}

function part(parent, name, geo, mat) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function group(parent, name, pos = V()) {
  const g = new THREE.Group();
  g.name = name;
  g.position.copy(pos);
  parent.add(g);
  return g;
}

function coil(parent, name, mat, R, r, pos, x = 0, z = 0, segments = 36, edges = 8) {
  const obj = part(parent, name, new THREE.TorusGeometry(R, r, edges, segments), mat);
  obj.position.copy(pos);
  obj.rotation.set(x, 0, z);
  return obj;
}

function ring(parent, mat, radius, thickness, y, segments = 40) {
  return coil(parent, 'Turned binding', mat, radius, thickness, V(0, y), PI / 2, 0, segments);
}

function oval(parent, name, mat, scale, pos, n = 24, m = 12) {
  const mesh = part(parent, name, new THREE.SphereGeometry(1, n, m), mat);
  mesh.scale.copy(scale);
  mesh.position.copy(pos);
  return mesh;
}

function turned(parent, name, mat, profile, n = 40) {
  return part(parent, name, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), n), mat);
}

function line(points, radius, seg, edges = 7, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.TubeGeometry(curve, seg, radius, edges, closed);
}

function trace(sample, r, count = 144, segs = 6) {
  const points = Array.from({ length: count }, (_, i) => sample(TAU * i / count));
  return line(points, r, count, segs, true);
}

const throat = PI / 2 + .253, port = 2.588, starboard = .439;

function sidePiping(z, pos, radius, sides) {
  // Cut the welt off inside the lapped spout instead of running it through the cuff.
  const span = abs(z) < .2 ? .250 : .211;
  const start = throat + span, stop = throat + TAU - span;
  const path = Array.from({ length: 145 }, (_, i) => {
    const a = lerp(start, stop, i / 144);
    const tuck = Math.max(0, 1 - Math.min(a - start, stop - a) / .115);
    return perimeter(a, z, pos - .069 * tuck * tuck);
  });
  return line(path, radius, 144, sides);
}

function join(parent, name, mat, parts) {
  const merged = mergeGeometries(parts);
  for (const geometry of parts) geometry.dispose();
  return part(parent, name, merged, mat);
}

function pointOnFlask(x, y, z, offset = 0) {
  const a = Math.atan2(y, x), b = abs(z), rho = sqrt(x * x + y * y);
  const swell = rho * (.008 * sin(5 * a + .5) + .008 * sin(3 * a + 2) + .003 * cos(9 * a));
  const gather = .005 * bell(b - .418, .166) *
    (sin(38 * a + 4 * sin(9 * a + z) + 3 * z) + .63 * cos(56 * a + 2 * sin(6 * a) + 5 * z));
  const size = 1 + swell + gather;
  const p = V(x * size, y * size * .98, .515 * z * (1.22 - .22 * z * z) + gather * 1.18 * Math.sign(z));
  const normal = V(x, y, z / (.628 - .338 * z * z)).normalize();
  return p.addScaledVector(normal, offset);
}

function perimeter(a, z, offset = 0) {
  const r = sqrt(1 - z * z);
  return pointOnFlask(cos(a) * r, sin(a) * r, z, offset);
}

function anchor(root, name, x, y, offset, side = 1) {
  const z = side * sqrt(1 - x * x - y * y);
  const g = group(root, name, pointOnFlask(x, y, z, offset));
  g.quaternion.setFromUnitVectors(V(0, 1), V(x, y, z / (.628 - .338 * z * z)).normalize());
  return g;
}

function body(root, M) {
  part(root, 'Moulded goat hide', patch(136, 58, (u, v) => {
    const a = u * TAU, f = PI * (v - .5);
    const p = perimeter(a, sin(f));
    p.u = .5 + .5 * cos(f) * cos(a);
    p.v = .5 + .5 * cos(f) * sin(a);
    const az = Math.min(abs(a - port), abs(a - starboard));
    const shadow = f > 0 ? .58 * bell(Math.max(0, az - .102), .048) * bell(Math.max(0, .76 - cos(f)), .055) : 0;
    p.tint = 1 - shadow - .38 * bell(Math.max(0, abs(a - throat) - .19), .073) * bell(Math.max(0, .77 - cos(f)), .092);
    return p;
  }, true, true), M.skin);
  part(root, 'Oxblood gusset', patch(128, 10, (u, v) => {
    const z = (v - .5) * .49;
    const p = perimeter(TAU * u, z, .012 + .004 * cos(z * 25));
    p.tint = (.86 + .12 * cos(u * TAU * 8) + .12 * sin(TAU * u)) * (1 - .34 * pow(2 * v - 1, 4));
    return p;
  }), M.gusset);
  const holes = [], stitches = [], laces = [], rim = [], welt = [];
  for (const s of [-1, 1]) {
    rim.push(sidePiping(.246 * s, .012, .026, 8));
    welt.push(sidePiping(.272 * s, .019, .009, 6));
    welt.push(sidePiping(.149 * s, .015, .008, 6));
    for (let i = 0; i < 81; i++) {
      const a = TAU * i / 81;
      if (abs(a - throat) < .216 || (s > 0 && Math.min(abs(a - port), abs(a - starboard)) < .081)) continue;
      const marks = [perimeter(a - .026, s * .341, -.003),
        perimeter(a, s * .344, .005), perimeter(a + .026, s * .347, -.003)];
      stitches.push(line(marks, .007, 4, 5));
      holes.push(line([perimeter(a + .02, s * .347), perimeter(a + .029, s * .347)], .010, 1, 5));
    }
    for (let i = 0; i < 49; i++) {
      const a = TAU * i / 49;
      if (abs(a + .025 - throat) < .301) continue;
      laces.push(line([perimeter(a, s * .107, .009), perimeter(a + .022, s * .058, .021),
        perimeter(a + .055, -s * .004, .021)], .008, 3, 5));
    }
  }
  join(root, 'Rolled leather piping', M.chestnut, rim);
  join(root, 'Stained edge bead', M.rawEdge, welt);
  join(root, 'Awl impressions', M.dark, holes);
  join(root, 'Waxed saddle stitching', M.flax, stitches);
  join(root, 'Gusset herringbone stitches', M.wheat, laces);

  for (const s of [1, -1]) {
    const sun = anchor(root, 'Sunstone setting', sunX, sunY, .002, s);
    turned(sun, 'Antique brass rosette', M.bronze, [[.083, -.012], [.089, .001], [.087, .014], [.063, .032], [0, .032]], 24);
    ring(sun, M.gold, .079, .007, .016, 24);
    ring(sun, M.gold, .054, .0075, .031, 24);
    oval(sun, 'Polished blue matrix turquoise', M.jewel, V(.051, .031, .051), V(0, .031), 16, 8);
  }
}

function sling(root, M) {
  const angle = -.365;
  function sample(a, q, lift = 0) {
    const y = -.236 + .265 * q - .022 * cos(2 * a) + .012 * sin(3 * a + .5 * q);
    const r = sqrt(1 - y * y), x = r * sin(a), z = r * cos(a);
    const crease = .0016 * sin(q * 16 + 2 * a) + .0015 * sin(q * 23 - a);
    const gap = .023 + .034 * bell(abs(z) - .236, .22) + crease + lift;
    return pointOnFlask(x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle), z, gap);
  }
  const n = 156, ribbon = [0];
  for (let i = 1; i <= n; i++) {
    const p = sample(i * TAU / n, 0), prev = sample((i - 1) * TAU / n, 0);
    ribbon.push(ribbon[i - 1] + p.distanceTo(prev));
  }
  part(root, 'Handwoven sling', patch(n, 16, (u, v) => {
    const p = sample(u * TAU, 2 * v - 1);
    p.u = 8 * ribbon[Math.round(u * n)] / ribbon[n] + .255;
    p.tint = 1 + .085 * cos(u * TAU * 9) - .18 * pow(2 * v - 1, 6);
    return p;
  }), M.kilim);
  for (const side of [-1, 1]) {
    part(root, 'Petrol wool piping', trace(a => sample(a, side, -.008), .017, n, 7), M.deep);
    part(root, 'Doubled saffron selvedge', trace(a => sample(a, .947 * side, .005), .0055, n, 6), M.wheat);
  }
}

function spout(root, M) {
  const neck = group(root, 'Flared spout and stopper');
  neck.rotation.z = .253;
  turned(neck, 'Sealed leather throat', M.dark, [[.288, .775], [.275, .866], [.223, .961],
    [.194, 1.022], [.178, 1.075], [.178, 1.191], [.153, 1.222], [.106, 1.222]], 40);
  // The lower end laps onto the body in front and behind, the sides terminate higher.
  function apron(a, q, lift = 0) {
    const c = cos(a), s = sin(a);
    const y0 = .720 + .243 * pow(abs(s), 1.1), r0 = .421 - .110 * abs(s);
    const y = lerp(y0, 1.056, q), r = lerp(r0, .201, q) - .012 * sin(q * PI) + lift;
    return V(s * r, y, c * r);
  }
  part(neck, 'Saddle-cut leather cuff', patch(48, 7, (u, v) => {
    const p = apron(u * TAU, v);
    p.tint = 1.18 - .28 * v + .065 * cos(u * TAU * 13);
    return p;
  }), M.gusset);
  part(neck, 'Rolled throat hem', trace(a => apron(a, 0), .015, 72), M.chestnut);
  part(neck, 'Gold-tooled edge', trace(a => apron(a, .088, .006), .005, 72, 5), M.wheat);
  for (const s of [-1, 1]) {
    const rivet = group(neck, 'Cuff rivet', V(0, .835, .339 * s));
    rivet.rotation.x = s * 1.01;
    ring(rivet, M.bronze, .044, .011, .009, 16);
    oval(rivet, 'Domed brass nail', M.gold, V(.036, .021, .036), V(0, .013), 12, 6);
  }
  turned(neck, 'Cast brass pouring lip', M.bronze, [[.187, 1.017], [.207, 1.027], [.214, 1.04], [.214, 1.063],
    [.196, 1.073], [.196, 1.159], [.218, 1.172], [.220, 1.199], [.205, 1.216], [.126, 1.216]], 40);
  ring(neck, M.gold, .207, .009, 1.042);
  ring(neck, M.gold, .214, .009, 1.189);
  for (let i = 0; i < 4; i++) ring(neck, i === 2 ? M.teal : M.deep, .199, .016, 1.08 + i * .023, 36);
  turned(neck, 'Cork seal', M.dark, [[.121, 1.209], [.136, 1.222], [.134, 1.265]], 32);
  // A warm central core at the base, chevron engraving and a fluted crown.
  const profile = [[.117, 1.246], [.154, 1.254], [.165, 1.266], [.165, 1.283],
    [.147, 1.297], [.143, 1.314], [.149, 1.376], [.164, 1.423], [.167, 1.438],
    [.160, 1.454], [.182, 1.463], [.189, 1.478], [.183, 1.501], [.162, 1.518], [.092, 1.534], [.01, 1.536]];
  part(neck, 'Carved camel bone stopper', patch(72, profile.length - 1, (u, v) => {
    const [r, y] = profile[Math.round(v * (profile.length - 1))];
    const a = u * TAU, radius = r + .006 * cos(a * 12) * bell(y - 1.482, .036);
    const p = V(radius * sin(a), y, radius * cos(a));
    p.v = (y - 1.246) / .29;
    return p;
  }), M.ivory);
  ring(neck, M.gold, .157, .009, 1.452, 40);
  ring(neck, M.bronze, .15, .007, 1.296, 40);
  turned(neck, 'Crown socket', M.bronze, [[.098, 1.522], [.1, 1.536], [.081, 1.546], [0, 1.546]], 24);
  ring(neck, M.gold, .077, .007, 1.545, 24);
  oval(neck, 'Stopper turquoise', M.jewel, V(.070, .032, .070), V(0, 1.544), 20, 9);
}

function pad(root, M, a) {
  const lug = group(root, 'Reinforced sling lug');
  lug.rotation.z = a - PI / 2;
  const ringCenter = V(0, 1.104, .213);
  coil(lug, 'Forged brass strap ring', M.gold, .125, .025, ringCenter, 0, 0, 32, 10);
  const path = [[.73, .406, .05], [.754, .394, .090], [.81, .364, .104], [.908, .284, .087],
    [.967, .255, .071], [.993, .251, .067], [1.017, .232, .066], [1.016, .202, .066],
    [.998, .178, .066], [.962, .163, .073], [.939, .162, .072]];
  function sample(u, v) {
    const [y, z, w] = path[Math.round(v * (path.length - 1))];
    const x = 2 * u - 1;
    return V(x * w, y, z - .008 * x * x);
  }
  part(lug, 'Folded leather loop', patch(6, path.length - 1, sample, false), M.chestnut);
  const edges = [0, 1].map(u => line(path.map((_, i) => sample(u, i / (path.length - 1))), .011, 18, 6));
  edges.push(line([sample(0, 0), V(0, .72, .409), sample(1, 0)], .011, 5, 6));
  join(lug, 'Burnished cut edges', M.rawEdge, edges);
  const rivet = group(lug, 'Hammered fastener', V(0, .818, .357));
  rivet.rotation.x = .88;
  ring(rivet, M.bronze, .053, .011, .006, 20);
  oval(rivet, 'Polished brass stud', M.gold, V(.045, .023, .045), V(0, .010), 16, 7);
  return ringCenter.clone().applyQuaternion(lug.quaternion);
}

function wristLoop(root, M, left, right) {
  const start = left.clone().add(V(-.071, .117, -.006));
  const end = right.clone().add(V(.064, .117, -.006));
  const arch = new THREE.CatmullRomCurve3([
    start, V(-.921, .834, .095), V(-.685, 1.039, -.160), V(-.375, 1.243, -.306), V(-.132, 1.351, -.276),
    V(.352, 1.514, -.148), V(.767, 1.497, -.108), V(1.052, 1.297, -.024),
    V(1.133, 1.026, .099), V(1.086, .748, .18), end
  ]);
  const tangent = t => arch.getTangentAt(t);
  function strand(t, phase) {
    const ctr = arch.getPointAt(t), dir = tangent(t);
    const across = V().crossVectors(dir, V(0, 0, 1)).normalize();
    const depth = V().crossVectors(across, dir).normalize();
    const theta = t * 10 * TAU + phase;
    return ctr.addScaledVector(across, .037 * sin(theta)).addScaledVector(depth, .021 * sin(2 * theta));
  }
  const cords = [M.wheat, M.rawEdge, M.flax];
  for (let k = 0; k < 3; k++) {
    const plait = Array.from({ length: 201 }, (_, i) => strand(i / 200, k * TAU / 3));
    part(root, 'Three-strand braid', line(plait, .0215, 240, 6), cords[k]);
  }
  for (let k = 0; k < 2; k++) {
    const t = k ? .966 : .034, axis = tangent(t).multiplyScalar(k ? -1 : 1);
    const tie = group(root, 'Wrapped braid end', arch.getPointAt(t));
    tie.quaternion.setFromUnitVectors(V(0, 1), axis);
    turned(tie, 'Bound cord loop', M.deep, [[.033, -.093], [.051, -.08], [.056, -.062],
      [.058, .061], [.053, .079], [.037, .087]], 18);
    for (let i = 0; i < 5; ++i) ring(tie, [M.gold, M.teal, M.teal, M.teal, M.gold][i], .053, .009, (i - 2) * .032, 18);
    const c = k ? end : start;
    part(root, 'Braided eye', line([c.clone().addScaledVector(axis, .074),
      c.clone().add(V(0, .014, .046)), c.clone().add(V(0, -.042, .006)),
      c.clone().add(V(0, .013, -.048)), c.clone().addScaledVector(axis, .038)], .026, 16, 8), M.chestnut);
  }
}

function pendant(root, M, center) {
  const charm = group(root, 'Well-keeper tassel', center.clone().add(V(.145, -.019, .012)));
  charm.rotation.z = .165;
  coil(charm, 'Jump ring', M.gold, .059, .013, V(0, -.038), 0, 0, 20, 6).rotation.y = .96;
  oval(charm, 'Coral glass bead', M.coral, V(.061, .068, .061), V(0, -.147), 16, 9);
  for (const h of [-.203, -.092]) ring(charm, M.gold, .035, .012, h, 16);
  ring(charm, M.wheat, .060, .007, -.148, 16);
  turned(charm, 'Tassel bell', M.bronze, [[.089, -.335], [.093, -.318], [.081, -.298],
    [.071, -.252], [.049, -.223], [.02, -.212]], 24);
  ring(charm, M.gold, .085, .012, -.324, 24);
  ring(charm, M.gold, .066, .009, -.25, 20);
  function thread(a, t, delta = 0) {
    const r = .079 + .055 * t * t + .005 * sin(17 * a) + delta;
    const angle = a - t * .246 + .065 * sin(4 * a) * t;
    return V(r * sin(angle) + .068 * t * t,
      -.322 - t * (.293 + .018 * sin(7 * a) + .012 * sin(19 * a)),
      r * cos(angle) + t * .013);
  }
  part(charm, 'Teal silk fringe', patch(85, 9, (u, v) => {
    const t = 1 - v, a = u * TAU;
    const p = thread(a, t);
    p.tint = (.72 + .30 * sin(17 * a) + .16 * cos(4 * a)) * (.50 + .84 * t);
    return p;
  }), M.silk);
  part(charm, 'Knotted tassel ends', patch(85, 1, (u, v) => {
    const p = thread(-u * TAU, 1);
    if (v) p.set(.068 + (p.x - .068) * .005, -.584, .013 + (p.z - .013) * .005);
    return p;
  }), M.deep);
  const threads = [];
  for (let i = 0; i < 17; i++) {
    const a = TAU * (i + .21) / 17;
    threads.push(line([0, .24, .5, .77, 1].map(t => thread(a, t, .001)), .0055, 6, 5));
  }
  join(charm, 'Twisted tassel highlights', M.teal, threads);
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Morning Well';
  const noise = pigment();
  const M = {
    skin: material('Sun-tooled cognac goat hide', 0xffffff, .55, 0, { ...hideMaps(noise), vertexColors: true }),
    gusset: material('Oxblood saddle leather', 0x884027, .60, 0, { vertexColors: true, side: THREE.DoubleSide }),
    chestnut: material('Chestnut leather welting', 0x82361f, .5, 0, { side: THREE.DoubleSide }),
    dark: material('Charred umber edge stain', 0x46201b, .68),
    rawEdge: material('Burnished cinnamon cut leather', 0xc66b32, .52),
    kilim: material('Indigo and madder kilim weave', 0xffffff, .86, 0, { ...kilimMaps(noise), vertexColors: true }),
    deep: material('Midnight petrol yarn', 0x0b444c, .78),
    teal: material('Bright peacock yarn', 0x20a6a1, .71),
    silk: material('Lagoon silk fringe', 0x159792, .63, 0, { vertexColors: true, side: THREE.DoubleSide }),
    flax: material('Ivory waxed linen', 0xffdda0, .69),
    wheat: material('Honey flax cord', 0xe29c48, .64),
    bronze: material('Smoked bell bronze', 0xb05c25, .38, .62),
    gold: material('Polished desert brass', 0xf3b74f, .31, .68),
    ivory: material('Engraved camel bone', 0xffffff, .43, 0, ivoryMaps(noise)),
    jewel: material('Water-blue turquoise cabochons', 0x18b9ac, .22, .12),
    coral: material('Red coral beads', 0xe94e29, .27, .05)
  };
  body(root, M);
  sling(root, M);
  spout(root, M);
  const left = pad(root, M, port), right = pad(root, M, starboard);
  wristLoop(root, M, left, right);
  pendant(root, M, right);
  root.scale.setScalar(.12);
  return root;
}
