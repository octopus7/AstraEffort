import * as THREE from 'three';

// 돌담 끝단. Garden wall socket at X = -1; the dressed return is at +1.
// Bounds 2 x 1 x 0.5 m. Pitch 2 m; rotate through 180° for the opposite end.
export const view = [.70, .425, 1];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const { sin, cos, min, max, abs, floor } = Math;
const clamp = (x, lo, hi) => max(lo, min(x, hi));
const mix = (x, y, t) => x + (y - x) * t;

function stoneSurface(rand) {
  const n = 512;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const pen = c.getContext('2d');
  const data = pen.createImageData(n, n);
  const grid = Float32Array.from({ length: 65536 }, () => rand() - .5);
  function noise(x, y, frequency) {
    x *= frequency; y *= frequency;
    const i = floor(x), j = floor(y);
    let s = x - i, t = y - j;
    s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t);
    const a = i & (frequency - 1), b = (i + 1) & (frequency - 1);
    const e = (j & (frequency - 1)) * 256, f = ((j + 1) & (frequency - 1)) * 256;
    return mix(mix(grid[e + a], grid[e + b], s), mix(grid[f + a], grid[f + b], s), t);
  }
  for (let j = 0, at = 0; j < n; j++) for (let i = 0; i < n; i++, at += 4) {
    const x = i / n, y = j / n;
    const coarse = noise(x, y, 8), medium = noise(x, y, 32);
    const fine = noise(x, y, 128), grit = noise(x, y, 256);
    const v = .50 * coarse + .26 * noise(x, y, 16) + .12 * medium + .09 * noise(x, y, 64) + .06 * fine;
    const flake = clamp((v - .125) * 38, 0, 1) + clamp((v + .157) * 47, 0, 1) - 1;
    const light = 222 + 44 * v + 10 * flake + 10 * fine + 8 * grit + 8 * medium;
    const moss = noise(x + .25, y, 16) + .37 * medium + .27 * fine + .22 * grit;
    const lichen = clamp((moss - .405) * 15, 0, 1);
    data.data[at] = light - 19 * lichen;
    data.data[at + 1] = light - 9 * lichen;
    data.data[at + 2] = light - 49 * lichen;
    data.data[at + 3] = 255;
  }
  pen.putImageData(data, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.name = 'Weathered mineral flakes and lichen';
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '돌담 끝단';
  let key = 8619;
  function rand() {
    key = (Math.imul(key, 1664525) + 1013904223) >>> 0;
    return key / 4294967296;
  }
  const map = stoneSurface(rand);
  const pos = [], rgb = [], uv = [], normals = [], triangles = [];

  // A cuboid parameterization with rounded, independently battered arrises.
  // Index positions on the shared lattice before cutting texture seams.
  function rock(lo, hi, bottom, top, depth, hex, radius, kind = 'field', z = 0) {
    const half = V((hi - lo) / 2, (top - bottom) / 2, depth / 2);
    const center = V(lo + half.x, bottom + half.y, z);
    const shade = new THREE.Color(hex);
    const seed = rand() * 100;
    const stressed = kind === 'field';
    const socket = lo === -1;
    const warp = stressed ? 1 : .62;
    const lean = (rand() - .5) * .045 * warp;
    const taper = (rand() - .5) * .025 * warp;
    const tilt = (rand() - .5) * .015 * warp;
    const canted = kind === 'coping';
    const q = min(radius * (stressed ? .62 : .67), half.y * .5, half.x * .51, half.z * .49);
    const lattice = new Map();
    const xs = [0, 1, 2];
    const bands = h => [-h, -h + q * .38, -h + q * 1.04, 0, h - q * 1.04, h - q * .38, h];
    const coords = [bands(half.x), bands(half.y), bands(half.z)];
    function vertex(id) {
      const key = id[0] * 49 + id[1] * 7 + id[2];
      if (lattice.has(key)) return lattice.get(key);
      const p0 = V(...xs.map(i => coords[i][id[i]]));
      const a = p0.x / half.x, b = p0.y / half.y, c = p0.z / half.z;
      const n = sin(a * 3.45 + c * 1.64 + seed) * cos(c * 1.46 + b * 2 - seed);
      const m = cos(a * 2.73 - b * 2.11 + seed * 1.62 + c * 2.72);
      const corners = abs(a * b * c);
      const r = q * clamp(.98 + warp * (.16 * n + .23 * m + corners * .21), .64, 1.54);
      const core = half.clone().subScalar(r);
      const inset = p0.clone().clamp(core.clone().negate(), core);
      const point = p0.sub(inset).normalize().multiplyScalar(r).add(inset);
      point.x += b * lean + taper * a * b + warp * .007 * m;
      point.y += a * tilt + .009 * n * warp + .003 * m;
      point.z += .009 * n + .006 * m + .006 * cos(a * 2 + seed);
      if (canted) {
        const slope = clamp((b - .06) / .94, 0, 1);
        point.x -= a * .036 * slope;
        point.z -= c * .036 * slope;
      }
      if (socket && a < -.75) point.x = mix(-half.x, point.x, (a + 1) * 4);
      point.add(center);
      point.x = clamp(point.x, -1, 1);
      point.z = clamp(point.z, -.25, .25);
      if (top === 1 && b > .83 && abs(a) + abs(c) < .7) point.y = 1;
      point.y = clamp(point.y, 0, 1);
      if (bottom === 0 && b < -.93) point.y = 0;
      const patina = clamp(.49 * n + .12 * m + .38 * (1 - point.y), 0, 1);
      const edge = min(1, abs(a * b) + abs(b * c) + abs(c * a));
      const joint = max(0, 1 - (1 - abs(b)) * 3) * (b > 0 && (kind === 'slab' || canted) ? 0 : 1);
      const cut = stressed ? max(0, 1 - (1 - abs(a)) * 4.3) * .27 : 0;
      const light = .94 + .06 * b + .13 * m * warp + .10 * n + .045 * edge
        - .28 * max(0, 1 - 4.5 * point.y) - .27 * joint - cut;
      const tint = shade.clone().lerp(new THREE.Color(0x849048), .45 * patina)
        .multiplyScalar(light);
      const result = { point, tint, normal: V(0, 0, 0) };
      lattice.set(key, result);
      return result;
    }
    const refs = [];
    for (const axis of xs) for (const side of [-1, 1]) {
      const start = pos.length / 3;
      const local = [];
      const u = (axis + 1) % 3, v = (axis + 2) % 3;
      const offX = rand(), offY = rand();
      for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
        const key = [];
        key[axis] = side === 1 ? 6 : 0;
        key[u] = x; key[v] = y;
        const vert = vertex(key), p = vert.point;
        pos.push(p.x, p.y, p.z);
        rgb.push(vert.tint.r, vert.tint.g, vert.tint.b);
        uv.push(p.getComponent(u) * 1.68 + offX, p.getComponent(v) * 1.68 + offY);
        refs.push(vert);
        local.push(vert);
      }
      function triangle(a, b, c) {
        if (side === -1) [b, c] = [c, b];
        triangles.push(start + a, start + b, start + c);
        const pt = local[a].point;
        const normal = local[b].point.clone().sub(pt).cross(local[c].point.clone().sub(pt)).normalize();
        for (const i of [a, b, c]) local[i].normal.add(normal);
      }
      for (let i = 0; i < 42; i++) {
        if (i % 7 === 6) continue;
        if ((i + axis) % 2) {
          triangle(i, i + 1, i + 7);
          triangle(i + 1, i + 8, i + 7);
        } else {
          triangle(i, i + 1, i + 8);
          triangle(i, i + 8, i + 7);
        }
      }
    }
    for (const vert of refs) {
      const n = vert.normal.normalize();
      normals.push(n.x, n.y, n.z);
    }
  }
  // Dark, recessed joints are continuous, even at the modular cut.
  const bed = new THREE.BoxGeometry(1.868, .771, .252);
  bed.translate(-.042, .39, 0);
  const grout = new THREE.Mesh(bed, new THREE.MeshStandardMaterial({name: 'Recessed lime and grit mortar', color: 0x413931, roughness: .99}));
  grout.name = 'Raked mortar bed';
  root.add(grout);
  const field = [0xb4a891,0xb6b197,0x918e86,0xccac85,0xb49778,0x909593,0xaca493,0xb3aa93,0x9d917c];
  const courses = [
    [-1,-.583,-.314,.134,.52],
    [-1,-.734,-.366,.011,.252,.53],
    [-1,-.502,-.114,.286,.525],
    [-1,-.783,-.436,-.021,.166,.52]
  ];
  const y = [0,.215,.401,.604,.779];
  const hues = [[2,3,1,8],[1,6,5,7,2],[4,2,0,6],[0,5,3,8,1]];
  for (let j = 0; j < 4; ++j) {
    const row = courses[j];
    for (let i = 0; i < row.length - 1; ++i) {
      const d = .393 + .026 * (rand() - .5);
      const x0 = row[i] + (i ? .002 : 0), x1 = row[i + 1] - .003;
      const h = y[j] + (j ? .002 : 0), top = y[j + 1] - .002;
      if ((j === 1 && i === 1) || (j === 3 && i === 2)) {
        rock(x0, x1, h, h + .089, d, field[hues[j][i]], .032);
        rock(x0, x1, h + .092, top, d + .014, field[(hues[j][i] + 2) % field.length], .036);
      } else rock(x0, x1, h, top, d, field[hues[j][i]], .046 + rand() * .023);
    }
  }
  // The last stone of every course is keyed under the cap.
  rock(.517, .993, 0, .203, .472, 0xa0927c, .052, 'quoin');
  rock(.543, .973, .202, .413, .432, 0xbaad94, .052, 'quoin');
  rock(.532, .977, .415, .652, .455, 0x9f9b91, .064, 'quoin');
  rock(.538, .98, .654, .814, .451, 0xb7a78b, .038, 'quoin');
  rock(.509, 1, .812, 1, .5, 0xc9b697, .037, 'coping');
  // The slab course gently overhangs both faces.
  rock(-1, -.590, .778, .896, .442, 0xb9ad9b, .036, 'slab');
  rock(-.584, -.231, .780, .906, .436, 0xc3aa88, .041, 'slab');
  rock(-.221, .103, .778, .897, .445, 0xaba999, .034, 'slab');
  rock(.111, .510, .779, .903, .442, 0xc2b193, .048, 'slab');

  const g = new THREE.BufferGeometry();
  for (const [name, list, stride] of [['position',pos,3], ['normal',normals,3], ['uv',uv,2], ['color',rgb,3]]) {
    g.setAttribute(name, new THREE.Float32BufferAttribute(list, stride));
  }
  g.setIndex(triangles);
  const masonry = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    name: 'Garden limestone, ironstone and flecks of lichen', map, vertexColors: true, roughness: .87
  }));
  masonry.name = 'Fieldstone courses and dressed end pier';
  root.add(masonry);
  return root;
}
