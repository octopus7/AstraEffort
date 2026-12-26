import * as THREE from 'three';

// 갈라진 검은 바위 • Three weathered faces of a single piece of black basalt.
// Ground is y = 0. All construction dimensions are in metres.
export const view = [.46, .48, 1];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = hex => new THREE.Color(hex);
const { abs, sin, cos, min, max } = Math;
const clamp = x => max(0, min(1, x));
const blend = (a, b, t) => C(a).lerp(C(b), clamp(t));

function plane(x, y, z, d, split = false) {
  const n = V(x, y, z);
  return { d: d / n.length(), n: n.normalize(), split };
}

// The common parent hull is cut by a tall open fracture and a tight diagonal one.
const stone = [
  plane(0, -1, 0, 0),
  plane(-.16, 1, -.08, 1.60), plane(.24, 1, .06, 1.61),
  plane(-1, .08, -.12, 1.24), plane(1, .07, -.06, 1.26),
  plane(.09, .17, 1, 1.01), plane(-.14, .05, -1, .95),
  plane(-1, .14, 1.12, 1.86), plane(1, .02, .86, 1.63),
  plane(-.84, .2, -1, 1.63), plane(.8, -.07, -1, 1.48),
  plane(-1, .83, -.12, 1.98), plane(1, 1.18, .11, 2.34),
  plane(.07, 1, .88, 1.96), plane(.08, 1, -.74, 1.94),
  plane(-.99, .8, .73, 2.23), plane(.84, .78, -.77, 2.02),
  plane(-.89, -.68, .23, 1.21), plane(1, -.72, -.06, 1.1),
  plane(.03, -.61, 1, .81), plane(-.15, -.63, -1, .72),
];
const left = plane(1, -.186, -.151, -.143, true);
const right = plane(-1, .261, .151, .12, true);
const lower = plane(1, -.84, -.06, -.856, true);
const upper = plane(-1, .84, .06, .816, true);
const fault = [-.021, .038, -.054, .041, -.076, -.021, .047, -.039, .006, .026];

function erode(v) {
  const { x, y, z } = v;
  const layer = clamp((y + .18 + z * .16) / 2.01) * (fault.length - 1);
  const k = min(fault.length - 2, Math.floor(layer));
  const shear = THREE.MathUtils.lerp(fault[k], fault[k + 1], layer - k);
  return V(
    x + shear * (.36 + .78 * Math.exp(-x * x * 2)) + .037 * sin(4.9 * z + y) + .022 * cos(8 * z - 2 * y),
    y * (1 + .017 * sin(5.2 * x + 2.4 * z) + .014 * cos(7.4 * z + .41 * x) + .006 * sin(15 * x - 4 * z)),
    z + .038 * cos(3.8 * x + 2.2 * y) + .021 * sin(9.8 * x - 3 * y) + .012 * sin(15.3 * y + 4 * x),
  );
}

function paint(p, n, wear, split) {
  const { x, y, z } = p;
  const seam = y - x * .21 + z * .09 + .018 * sin(x * 5.52 + 8 * z);
  const dust = sin(seam * 22 + .9 * cos(6 * x - 2 * y)) + .51 * cos(5.9 * x + 11 * z + 7 * y);
  const band = sin(5.6 * seam) + .55 * sin(13.1 * seam) + .18 * dust;
  const sun = .31 + .34 * n.y + .13 * n.z - .13 * n.x + .085 * band;
  const hue = blend(0x191b26, 0x475364, sun);
  hue.lerp(C(0x86765c), max(0, .165 * n.y + .07 * dust));
  hue.multiplyScalar(.66 + .36 * clamp(y * 2.8) + .08 * band);
  hue.lerp(C(0x433938), .39 * clamp(1 - y * 3.1));
  if (split) hue.lerp(C(0x12121d), .83 - .16 * n.y + .032 * dust);
  return hue.lerp(C(0x99a2a7), wear * (.28 + .105 * dust) * (split ? .42 : 1));
}

// Broad, broken bands and scattered light feldspar in a charcoal ground.
function grain() {
  const size = 384;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 154;
  const values = Float32Array.from({ length: 128 * 128 }, () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  function noise(x, y, count) {
    x *= count; y *= count;
    const i = Math.floor(x), j = Math.floor(y);
    const at = (r, s) => values[(r & (count - 1)) + 128 * (s & (count - 1))];
    const a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v)
      + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  }
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = i / size, y = j / size;
      const field = noise(x, y, 8) * .51 + noise(x, y, 16) * .29 + noise(x, y, 32) * .2;
      const fleck = noise(x, y, 128);
      const band = noise(x + .07 * field, 3 * y - x + .17 * field, 8);
      const shine = clamp((field + .36 * fleck - .943) * 11);
      const value = 90 + 81 * field + band * 52 + fleck * 20;
      const o = (i + size * j) * 4;
      pixels[o] = min(255, value + 95 * shine);
      pixels[o + 1] = min(255, value + 49 * shine);
      pixels[o + 2] = min(255, value - 41 * shine);
      pixels[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(pixels, size, size);
  tex.name = 'Basalt flow bands and mineral inclusions';
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function buildHull(planes, bevel) {
  const faces = planes.map((p, id) => ({ ...p, id, vs: [], d: p.d - bevel }));
  const nodes = [];
  for (let i = 0; i < faces.length; i++) {
    const a = faces[i];
    for (let j = i + 1; j < faces.length; j++) {
      const b = faces[j];
      for (let k = j + 1; k < faces.length; k++) {
        const c = faces[k];
        const bc = b.n.clone().cross(c.n), den = a.n.dot(bc);
        if (abs(den) < 1e-7) continue;
        const p = bc.multiplyScalar(a.d).addScaledVector(c.n.clone().cross(a.n), b.d)
          .addScaledVector(a.n.clone().cross(b.n), c.d).divideScalar(den);
        if (faces.some(f => f.n.dot(p) > f.d + .000001)) continue;
        const node = { p, id: nodes.length, faces: [a, b, c] };
        nodes.push(node);
        for (const f of node.faces) f.vs.push(node);
      }
    }
  }
  for (const f of faces) {
    if (f.vs.length < 3) continue;
    f.center = f.vs.reduce((p, v) => p.add(v.p), V()).divideScalar(f.vs.length);
    const u = f.vs[0].p.clone().sub(f.center).normalize();
    const v = f.n.clone().cross(u);
    const angle = node => {
      const offset = node.p.clone().sub(f.center);
      return Math.atan2(offset.dot(v), offset.dot(u));
    };
    f.vs.sort((a, b) => angle(a) - angle(b));
  }
  return { faces: faces.filter(f => f.center), nodes };
}

export function createProp() {
  const group = new THREE.Group();
  group.name = '갈라진 검은 바위';
  const pos = [], colors = [], uv = [], normals = [];
  const vertex = (p, n, wear, split, override) => {
    const q = erode(p);
    const col = override || paint(q, n, wear, split);
    return { q, col, n, u: q.x * .67 + q.z * .48, v: q.y * .86 - q.z * .47 };
  };
  function tri(a, b, c) {
    const cross = b.q.clone().sub(a.q).cross(c.q.clone().sub(a.q)).normalize();
    const front = cross.dot(a.n) >= 0;
    if (!front) cross.negate();
    for (const p of front ? [a, b, c] : [a, c, b]) {
      const n = p.n.clone().lerp(cross, .59).normalize();
      pos.push(...p.q.toArray());
      colors.push(...p.col.toArray());
      normals.push(...n.toArray());
      uv.push(p.u, p.v);
    }
  }
  function stripe(arc, normal, width) {
    let last;
    for (let i = 0; i < arc.length; i++) {
      const tangent = arc[min(arc.length - 1, i + 1)].clone().sub(arc[max(0, i - 1)]);
      const span = tangent.cross(normal).normalize().multiplyScalar(width * (1 - .97 * i / (arc.length - 1)));
      const next = [-1, 1].map(s => ({
        q: arc[i].clone().addScaledVector(normal, .005).addScaledVector(span, s),
        n: normal, col: C(0x11121c), u: .1, v: .1,
      }));
      if (i) {
        tri(...last, next[0]);
        tri(...next, last[1]);
      }
      last = next;
    }
  }
  const subdivisions = 7;
  function block(planes, bevel) {
    const { faces, nodes } = buildHull(planes, bevel);
    const rims = new Map();
    for (const f of faces) {
      const origin = f.center.clone().addScaledVector(f.n, bevel);
      const corner = node => node.p.clone().addScaledVector(f.n, bevel);
      const outline = f.vs.map(corner);
      for (let i = 0; i < f.vs.length; i++) {
        const j = (i + 1) % f.vs.length;
        const start = outline[i], end = outline[j];
        let inner;
        const arc = [];
        for (let k = 0; k <= subdivisions; k++) {
          const t = k / subdivisions, row = [];
          for (let l = 0; l <= k; l++) {
            const p = origin.clone().multiplyScalar(1 - t).addScaledVector(start, (k - l) / subdivisions)
              .addScaledVector(end, l / subdivisions);
            row.push(vertex(p, f.n, t ** 8 * .135, f.split));
            if (l) tri(inner[l - 1], row[l - 1], row[l]);
            if (l && l < k) tri(inner[l - 1], inner[l], row[l]);
          }
          inner = row;
          if (!f.split && i === 0 && !planes.includes(lower) && [1, 5, 9, 12].includes(f.id)) {
            const l = k * [.5, .55, .45, .63, .47, .51, .58, .51][k];
            arc.unshift(row[Math.floor(l)].q.clone().lerp(row[Math.ceil(l)].q, l % 1));
          }
        }
        if (arc.length && arc[0].distanceTo(arc[7]) > .24) stripe(arc, f.n, .012);
        const a = f.vs[i].id, b = f.vs[j].id;
        const edge = min(a, b) * nodes.length + max(a, b);
        if (!rims.has(edge)) {
          rims.set(edge, { f, start, end });
          continue;
        }
        const other = rims.get(edge);
        const mid = f.n.clone().add(other.f.n).normalize();
        const dark = f.split && other.f.split;
        let last;
        for (let k = 0; k <= subdivisions; k++) {
          const a0 = start.clone().lerp(end, k / subdivisions);
          const b0 = other.end.clone().lerp(other.start, k / subdivisions);
          const next = [vertex(a0, mid, .83, dark), vertex(b0, mid, .6, dark)];
          if (k) {
            tri(last[0], next[0], last[1]);
            tri(last[1], next[0], next[1]);
          }
          last = next;
        }
      }
    }
    for (const node of nodes) {
      const normal = node.faces.reduce((c, f) => c.add(f.n), V()).normalize();
      const points = node.faces.map(f => vertex(node.p.clone().addScaledVector(f.n, bevel), normal, .85, false));
      tri(...points);
    }
  }
  block([...stone, right], .032);
  block([...stone, left, upper], .027);
  block([...stone, left, lower], .024);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mat = new THREE.MeshStandardMaterial({ name: 'Blue-black basalt with worn mineral edges', vertexColors: true, map: grain(), roughness: .94 });
  const rock = new THREE.Mesh(geo, mat);
  rock.name = 'Fractured basalt';
  group.add(rock);
  return group;
}
