import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.61, 0.475, 1];

export function setState(root, active) {
  root.getObjectByName('Door hinge').rotation.y = active ? -1.88 : 0;
  root.getObjectByName('Door interlock').rotation.z = active ? -0.82 : 0;
  for (const name of ['Entry lamp', 'Signal lamp']) {
    root.getObjectByName(name).material.emissiveIntensity = active ? 2.4 : 0.26;
  }
  root.updateMatrixWorld(true);
}

export function createProp() {
  const V = T.Vector3;
  const PI = Math.PI;
  const root = new T.Group();
  root.name = 'Octagonal concrete observation post';
  const branch = (parent, name, x = 0, y = 0, z = 0, yaw = 0) => {
    const o = new T.Group();
    o.name = name;
    o.position.set(x, y, z);
    o.rotation.y = yaw;
    parent.add(o);
    return o;
  };
  let seed = 233;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function material(name, color, roughness = 0.96, metalness = 0) {
    return new T.MeshStandardMaterial({ name, color, roughness, metalness, flatShading: true });
  }
  const stone = material('Ash concrete', 0x989a8b);
  const stone2 = material('Cast concrete', 0x888d80);
  const cap = material('Roof concrete', 0xa5a596);
  const lip = material('Limestone edges', 0xbabeab);
  const skirt = material('Damp aggregate', 0x666e61);
  const shade = material('Concrete returns', 0x535a51);
  const course = material('Lower olive wash', 0x505e48);
  const patina = material('Faded wash', 0x69745b);
  const dirt = material('Runoff', 0x7b8172);
  const patch = material('Mortar repairs', 0xa9ab9a);
  const soot = material('Exposed stone', 0x414b42);
  const crack = material('Fracture', 0x333933);
  const deep = material('Inner room', 0x242b2c);
  const gap = material('Recess', 0x121b1c);
  const steel = material('Blackened steel', 0x303c42, 0.63, 0.46);
  const metal = material('Galvanized edges', 0x71817f, 0.48, 0.57);
  const darkOlive = material('Forest enamel', 0x37463c, 0.71, 0.25);
  const olive = material('Sage enamel', 0x657453, 0.74, 0.28);
  const bright = material('Worn enamel', 0x899575, 0.67, 0.3);
  const red = material('Oxide primer', 0x8b4c32, 0.8, 0.25);
  const ochre = material('Safety ochre', 0xe49639, 0.7, 0.16);
  const pale = material('Old white paint', 0xe8dfbf);
  const amber = material('Amber glass', 0xf27f24, 0.25, 0.1);
  amber.emissive.set(0xff570d);
  amber.emissiveIntensity = 0.26;

  // Collect the fixed geometry in each local part into single-material batches.
  const buffers = new Map();
  function batch(parent, mat) {
    if (!buffers.has(parent)) buffers.set(parent, new Map());
    const byMaterial = buffers.get(parent);
    if (!byMaterial.has(mat)) byMaterial.set(mat, { shapes: [], vertices: [], uv: [] });
    return byMaterial.get(mat);
  }
  function add(parent, mat, geo, x, y, z, rx = 0, ry = 0, rz = 0) {
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    batch(parent, mat).shapes.push(geo.index ? geo.toNonIndexed() : geo);
  }
  function block(parent, mat, x, y, z, w, h, d, bevel = 0, rx = 0, ry = 0, rz = 0) {
    const geo = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d);
    add(parent, mat, geo, x, y, z, rx, ry, rz);
  }
  function pipe(parent, mat, a, b, radius, segments = 8) {
    const p = new V(...a), q = new V(...b), delta = q.clone().sub(p);
    const geo = new T.CylinderGeometry(radius, radius, delta.length(), segments);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), delta.normalize()));
    const mid = p.lerp(q, 0.5);
    add(parent, mat, geo, mid.x, mid.y, mid.z);
  }
  function bolt(parent, x, y, z, r = 0.025, mat = metal) {
    pipe(parent, mat, [x, y, z - 0.012], [x, y, z + 0.014], r, 6);
  }
  function tri(parent, mat, a, b, c) {
    const normal = new V().crossVectors(new V().subVectors(b, a), new V().subVectors(c, a));
    const buf = batch(parent, mat);
    const axis = normal.toArray().map(Math.abs);
    const major = axis.indexOf(Math.max(...axis));
    for (const p of [a, b, c]) {
      buf.vertices.push(p.x, p.y, p.z);
      buf.uv.push(0.5 + (major === 0 ? p.z : p.x) / 8, 0.5 + (major === 1 ? p.z : p.y) / 8);
    }
  }
  function quad(parent, mat, a, b, c, d) {
    tri(parent, mat, a, b, c);
    tri(parent, mat, a, c, d);
  }
  function paint(parent, mat, z, points, horizontal = false) {
    const pts = points.map(p => new T.Vector2(...p));
    const vertices = pts.map(p => horizontal ? new V(p.x, z, -p.y) : new V(p.x, p.y, z));
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(pts, [])) {
      tri(parent, mat, vertices[a], vertices[b], vertices[c]);
    }
  }
  function finish() {
    for (const [parent, byMaterial] of buffers) {
      for (const [mat, { shapes, vertices, uv }] of byMaterial) {
        if (vertices.length) {
          const geo = new T.BufferGeometry();
          geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
          geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
          geo.computeVertexNormals();
          shapes.push(geo);
        }
        const mesh = new T.Mesh(shapes.length === 1 ? shapes[0] : mergeGeometries(shapes), mat);
        const uvCoords = mesh.geometry.attributes.uv.array;
        for (let i = 0; i < uvCoords.length; i++) uvCoords[i] = T.MathUtils.clamp(uvCoords[i], 0, 1);
        mesh.name = mat === amber ? parent.name + ' lamp' : parent.name + ' / ' + mat.name;
        parent.add(mesh);
      }
    }
  }

  // The polygon is offset at every change of profile, preserving the mitres.
  const shell = branch(root, 'Cast shell');
  const profile = [[-1.72, 2.2], [1.72, 2.2], [2.93, 0.99], [2.93, -1.21],
    [1.94, -2.2], [-1.94, -2.2], [-2.93, -1.21], [-2.93, 0.99]];
  const corner = Math.SQRT2 - 1;
  const edges = profile.map(([x, z], i) => {
    const [u, v] = profile[(i + 1) % 8];
    const len = Math.hypot(u - x, v - z);
    const tx = (u - x) / len, tz = (v - z) / len;
    const half = len / 2, mx = (x + u) / 2, mz = (z + v) / 2;
    const point = (s, y, d) => new V(mx + s * tx - d * tz, y, mz + s * tz + d * tx);
    const end = (sign, y, d) => point(sign * (half + d * corner), y, d);
    const group = branch(root, ['Front', 'East cheek', 'East flank', 'East shoulder',
      'Entry wall', 'West shoulder', 'West flank', 'West cheek'][i], mx, 0, mz, Math.atan2(-tz, tx));
    return { half, point, end, group };
  });
  const opening = 0.655;
  function band(y1, d1, y2, d2, mat, rearGap = false, inside = false) {
    for (const [i, { point, end }] of edges.entries()) {
      const l = inside ? 1 : -1;
      const m = mat instanceof Array ? mat[i % mat.length] : mat;
      if (i === 4 && rearGap) {
        for (const s of [l, -l]) {
          const a = end(s, y1, d1), b = point(s * opening, y1, d1);
          const c = point(s * opening, y2, d2), d = end(s, y2, d2);
          if (s === l) quad(shell, m, a, b, c, d);
          else quad(shell, m, b, a, d, c);
        }
      } else {
        quad(shell, m, end(l, y1, d1), end(-l, y1, d1), end(-l, y2, d2), end(l, y2, d2));
      }
    }
  }
  function closeSlab(y, d, mat, top) {
    for (const { end } of edges) {
      const s = top ? -1 : 1;
      tri(shell, mat, end(s, y, d), end(-s, y, d), new V(0, y, 0));
    }
  }
  closeSlab(0, 0.18, soot, false);
  band(0, 0.18, 0.095, 0.24, soot);
  band(0.095, 0.24, 0.2, 0.24, skirt);
  band(0.2, 0.24, 0.235, 0.205, stone2);
  closeSlab(0.235, 0.205, deep, true);
  band(0.235, 0.19, 0.42, 0.19, course, true);
  band(0.42, 0.19, 0.6, 0.08, patina, true);
  band(0.6, 0.08, 0.61, 0.05, soot, true);
  band(0.61, 0.05, 0.635, 0.05, soot, true);
  band(0.635, 0.05, 0.675, 0.068, stone2, true);
  band(0.675, 0.068, 1.355, 0.068, [stone, stone2, stone], true);
  band(1.355, 0.068, 1.415, 0, lip, true);
  band(0.235, -0.635, 1.415, -0.635, deep, true, true);
  const topY = 2.195, bottomY = 1.415;
  // A hollow, walkable interior. The flared returns run all the way through the wall.
  for (const [i, { point, end, group }] of edges.entries()) {
    const width = [1.555, 0.625, 0.625, 0, 0, 0, 0.625, 0.625][i];
    const offset = i === 2 ? -0.14 : i === 6 ? 0.14 : 0;
    if (!width) {
      for (const inner of [true, false]) {
        const d = inner ? -0.635 : 0;
        const mat = inner ? deep : stone2;
        const s = inner ? 1 : -1;
        if (i === 4) {
          for (const q of [-1, 1]) {
            const a = end(q, bottomY, d), b = point(q * opening, bottomY, d);
            const c = point(q * opening, topY, d), e = end(q, topY, d);
            if (s === q) quad(shell, mat, a, b, c, e);
            else quad(shell, mat, b, a, e, c);
          }
        } else quad(shell, mat, end(s, bottomY, d), end(-s, bottomY, d), end(-s, topY, d), end(s, topY, d));
      }
      continue;
    }
    const recess = [
      [0, width, bottomY, topY, stone2],
      [-0.065, width - 0.05, 1.46, 2.15, shade],
      [-0.35, width - 0.22, 1.585, 2.045, steel],
      [-0.395, width - 0.25, 1.61, 2.02, gap],
      [-0.635, width - 0.25, 1.61, 2.02, deep]
    ];
    for (const [index, [d, w, y, h, mat]] of recess.entries()) {
      if (index === 0 || index === recess.length - 1) {
        const inv = index !== 0;
        const a = offset - w, b = offset + w;
        const face = (p, q, r, s) => inv ? quad(shell, deep, q, p, s, r) : quad(shell, mat, p, q, r, s);
        face(end(-1, bottomY, d), point(a, bottomY, d), point(a, topY, d), end(-1, topY, d));
        face(point(b, bottomY, d), end(1, bottomY, d), end(1, topY, d), point(b, topY, d));
        if (inv) {
          for (const [low, high] of [[bottomY, y], [h, topY]]) {
            face(point(a, low, d), point(b, low, d), point(b, high, d), point(a, high, d));
          }
        }
        if (inv) break;
      }
      const [d2, w2, y2, h2] = recess[index + 1];
      const p = (s, level) => point(offset + s * w, level, d);
      const q = (s, level) => point(offset + s * w2, level, d2);
      quad(shell, index === 0 ? lip : mat, p(-1, y), p(1, y), q(1, y2), q(-1, y2));
      quad(shell, mat, p(1, h), p(-1, h), q(-1, h2), q(1, h2));
      quad(shell, mat, p(-1, y), q(-1, y2), q(-1, h2), p(-1, h));
      quad(shell, mat, q(1, y2), p(1, y), p(1, h), q(1, h2));
    }
    block(group, steel, offset, 1.607, -0.385, 2 * (width - 0.219), 0.046, 0.1, 0.009);
    block(group, metal, offset, 1.627, -0.342, 2 * (width - 0.238), 0.012, 0.025);
    block(group, gap, offset, 2.013, -0.382, 2 * (width - 0.22), 0.068, 0.1);
    for (const s of [-1, 1]) {
      const x = offset + s * (width - 0.259);
      block(group, steel, x, 1.808, -0.39, 0.062, 0.397, 0.104);
      bolt(group, x, 1.675, -0.336, 0.014);
    }
  }
  closeSlab(topY, 0, deep, false);
  band(topY, 0, 2.215, 0.079, soot);
  band(2.215, 0.079, 2.265, 0.215, shade);
  band(2.265, 0.215, 2.355, 0.306, stone2);
  band(2.355, 0.306, 2.595, 0.306, [cap, stone, cap, stone2]);
  band(2.595, 0.306, 2.615, 0.277, shade);
  band(2.615, 0.277, 2.647, 0.277, soot);
  band(2.647, 0.277, 2.675, 0.29, stone);
  band(2.675, 0.29, 2.74, 0.29, cap);
  band(2.74, 0.29, 2.86, 0.115, lip);
  closeSlab(2.86, 0.115, cap, true);

  // Old pour lines, formwork holes, flecks of aggregate and occasional spalls.
  function fissure(parent, depth, path, thickness, horizontal = false, mat = crack) {
    const left = [], right = [];
    for (let i = 0; i < path.length; i++) {
      const [x, y] = path[i];
      const a = path[Math.max(i - 1, 0)], b = path[Math.min(i + 1, path.length - 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const f = thickness * (1 - i / (path.length - 1)) / (Math.hypot(dx, dy) || 1);
      left.push([x - dy * f, y + dx * f]);
      if (i !== path.length - 1) right.push([x + dy * f, y - dx * f]);
    }
    paint(parent, mat, depth, left.concat(right.reverse()), horizontal);
  }
  function fleck(parent, mat, z, x, y, w, h, flat = false) {
    paint(parent, mat, z, [[x - w, y], [x - w * 0.32, y - h * 0.91], [x + w * 0.5, y - h],
      [x + w, y + h * 0.31], [x + w * 0.24, y + h], [x - w * 0.86, y + h * 0.41]], flat);
  }
  function tieHole(parent, x, y, z) {
    fleck(parent, lip, z, x + 0.003, y - 0.006, 0.034, 0.032);
    fleck(parent, soot, z + 0.002, x, y, 0.028, 0.028);
    fleck(parent, crack, z + 0.004, x, y + 0.006, 0.018, 0.015);
  }
  for (const [i, { half, group: wall }] of edges.entries()) {
    const usable = half - 0.085;
    for (const sign of [-1, 1]) {
      for (const y of [0.79, 1.23]) tieHole(wall, sign * (half - 0.15), y, 0.071);
      tieHole(wall, sign * (half - 0.09), 2.477, 0.309);
      if (i === 0 || i === 4) {
        const x = sign * (i === 0 ? 0.855 : 1.22);
        block(wall, skirt, x, 1.015, 0.0685, 0.016, 0.68, 0.003);
        block(wall, lip, x + 0.012, 1.015, 0.0685, 0.007, 0.68, 0.003);
        for (const y of [0.79, 1.23]) tieHole(wall, x - sign * 0.135, y, 0.071);
      }
    }
    if (i % 2 === 0) {
      for (const x of [-half * 0.555, half * 0.555]) {
        block(wall, skirt, x, 2.475, 0.306, 0.019, 0.24, 0.005);
        block(wall, lip, x + 0.015, 2.475, 0.306, 0.009, 0.24, 0.005);
      }
    }
    for (let j = 0; j < Math.round(24 * half); j++) {
      const x = (rand() * 2 - 1) * usable;
      const y = 0.715 + rand() * 0.596;
      if (i === 4 && Math.abs(x) < 0.85) continue;
      fleck(wall, j % 5 === 0 ? skirt : j % 3 === 1 ? patch : dirt,
        0.0702 + j * 0.00008, x, y, 0.009 + rand() ** 3 * 0.043, 0.006 + rand() * 0.016);
    }
    for (let j = 0; j < 6; j++) {
      const x = (rand() * 2 - 1) * usable;
      const l = 0.06 + 0.13 * rand();
      const w = 0.015 + 0.086 * rand();
      paint(wall, dirt, 0.308 + j * 0.0004, [[x - w, 2.595], [x + w, 2.595], [x + 0.85 * w, 2.583],
        [x + 0.2 * w, 2.561], [x + 0.11 * w, 2.595 - l], [x - 0.18 * w, 2.586 - l * 0.81],
        [x - w * 0.22, 2.565], [x - w * 0.7, 2.558]]);
      if (i === 4 && Math.abs(x) < 0.84) continue;
      const h = 0.048 + 0.22 * rand();
      paint(wall, j % 2 ? patina : dirt, 0.071 + 0.0007 * j, [[x - w, 0.675], [x - w * 0.8, 0.688],
        [x - w * 0.42, 0.7], [x - w * 0.38, 0.675 + h * 0.82], [x, 0.675 + h],
        [x + w * 0.32, 0.706], [x + w * 0.82, 0.71], [x + w, 0.675]]);
    }
    for (let j = 0; j < 5; j++) {
      const x = (rand() * 2 - 1) * usable;
      if (i === 4 && Math.abs(x) < 0.86) continue;
      fleck(wall, j % 2 ? patina : darkOlive, 0.192 + 0.0004 * j, x, 0.27 + rand() * 0.11,
        0.053 + rand() * 0.073, 0.01 + rand() * 0.028);
    }
    if ([0, 2, 5, 7].includes(i)) {
      const x = [-1.25, 0, -0.44, 0, 0, 0.11, 0, 0.21][i];
      paint(wall, skirt, 0.077, [[x - 0.19, 1.355], [x + 0.144, 1.355], [x + 0.089, 1.293],
        [x + 0.04, 1.301], [x - 0.042, 1.233], [x - 0.121, 1.314]]);
      fleck(wall, shade, 0.079, x - 0.035, 1.318, 0.069, 0.029);
      fissure(wall, 0.081, [[x, 1.319], [x - 0.029, 1.247], [x - 0.003, 1.156],
        [x - 0.086, 1.067], [x - 0.085, 1.012], [x - 0.193, 0.89], [x - 0.226, 0.788]], 0.015);
      fissure(wall, 0.081, [[x - 0.003, 1.156], [x + 0.085, 1.133], [x + 0.145, 1.064],
        [x + 0.233, 1.038]], 0.009);
      fleck(wall, shade, 0.078, x - 0.153, 1.213, 0.045, 0.02);
    }
  }

  // Faded recognition bars and the painted corner of the overhanging slab.
  for (const i of [1, 7]) {
    const wall = edges[i].group;
    const g = i === 1 ? -1 : 1;
    for (const [x, width, mat] of [[0.424, 0.235, ochre], [0.188, 0.073, pale]]) {
      const a = x - width / 2, b = x + width / 2;
      paint(wall, mat, 0.078, [[a * g, 0.675], [b * g, 0.675], [(b - 0.19) * g, 1.355],
        [(a - 0.19) * g, 1.355]]);
      for (let j = 0; j < 8; j++) {
        const y = 0.695 + rand() * 0.635;
        fleck(wall, stone2, 0.079 + 0.0003 * j, (x + (rand() - 0.5) * width - (y - 0.675) * 0.28) * g,
          y, 0.012 + rand() * 0.035, 0.011 + rand() * 0.02);
      }
    }
    for (const [x, w, mat] of [[0.24, 0.24, ochre], [0.005, 0.071, pale]]) {
      paint(wall, mat, 0.313, [[g * (x - w / 2), 2.355], [g * (x + w / 2), 2.355],
        [g * (x + w / 2 - 0.07), 2.595], [g * (x - w / 2 - 0.07), 2.595]]);
    }
  }

  // Small shutter guides and a shadowed internal shelf behind the main port.
  const front = edges[0].group;
  block(front, steel, 0, 1.521, -0.755, 3.06, 0.087, 0.33, 0.018);
  for (const x of [-1.115, 1.115]) {
    pipe(front, steel, [x, 1.616, -0.469], [x, 2.019, -0.469], 0.048);
    for (const y of [1.657, 1.977]) {
      block(front, metal, x, y, -0.471, 0.143, 0.054, 0.136, 0.01);
    }
    block(front, darkOlive, x, 1.06, 0.102, 0.13, 0.19, 0.077, 0.014);
    for (const y of [0.992, 1.125]) bolt(front, x, y, 0.144, 0.02);
    pipe(front, steel, [x, 1.059, 0.115], [x, 1.059, 0.187], 0.033);
    add(front, red, new T.TorusGeometry(0.077, 0.017, 6, 10), x, 0.999, 0.177);
  }

  const entry = edges[4].group;
  // Recessed rear hatch. All the moving hardware stays in hinge coordinates.
  block(entry, stone2, 0, 0.068, 0.381, 1.91, 0.136, 0.48, 0.03);
  block(entry, stone, 0, 0.178, 0.231, 1.69, 0.111, 0.419, 0.023);
  block(entry, steel, 0, 0.247, -0.238, 1.31, 0.031, 0.83, 0.009);
  for (const s of [-1, 1]) {
    block(entry, shade, s * 0.66, 1.211, -0.24, 0.05, 1.951, 0.795);
    block(entry, steel, s * 0.66, 1.212, 0.08, 0.124, 1.953, 0.182, 0.014);
    block(entry, metal, s * 0.712, 1.223, 0.176, 0.021, 1.888, 0.018);
    for (const y of [0.384, 0.946, 1.604, 2.067]) bolt(entry, s * 0.664, y, 0.172, 0.025);
  }
  block(entry, steel, 0, 2.149, 0.032, 1.45, 0.11, 0.293, 0.018);
  block(entry, gap, 0, 2.133, -0.254, 1.31, 0.114, 0.5);
  block(entry, ochre, 0, 2.15, 0.18, 0.415, 0.05, 0.012);
  const pivot = branch(entry, 'Door hinge', -0.592, 0, 0.196);
  const leaf = branch(pivot, 'Armoured rear door', 0.592);
  block(leaf, darkOlive, 0, 1.179, -0.12, 1.179, 1.799, 0.142, 0.03);
  block(leaf, olive, 0, 1.178, -0.047, 1.088, 1.709, 0.04, 0.015);
  block(leaf, olive, 0, 1.178, -0.193, 1.071, 1.694, 0.037, 0.014);
  for (const x of [-0.478, 0.478]) {
    block(leaf, bright, x, 1.184, -0.023, 0.026, 1.562, 0.014);
    for (const y of [0.436, 0.92, 1.44, 1.897]) bolt(leaf, x, y, -0.016, 0.023);
  }
  for (const y of [0.587, 1.718]) {
    pipe(entry, steel, [-0.592, y - 0.164, 0.196], [-0.592, y + 0.164, 0.196], 0.057);
    pipe(pivot, metal, [0, y - 0.087, 0], [0, y + 0.087, 0], 0.064);
    block(leaf, steel, -0.404, y, 0.001, 0.376, 0.112, 0.072, 0.016);
    for (const x of [-0.456, -0.284]) bolt(leaf, x, y, 0.039);
    block(entry, steel, 0.618, y, 0.193, 0.137, 0.151, 0.069, 0.014);
    block(leaf, metal, 0.441, y, 0, 0.208, 0.063, 0.058, 0.01);
  }
  block(leaf, steel, 0.04, 1.753, -0.009, 0.422, 0.239, 0.064, 0.023);
  block(leaf, gap, 0.04, 1.753, 0.027, 0.356, 0.169, 0.02);
  for (let i = 0; i < 3; i++) block(leaf, metal, 0.04, 1.697 + 0.054 * i, 0.048, 0.344, 0.022, 0.051, 0, -0.33);
  block(leaf, darkOlive, 0, 0.518, -0.011, 0.799, 0.289, 0.04, 0.016);
  for (let i = 0; i < 6; i++) block(leaf, olive, 0.1 * (i - 2.5), 0.509, 0.01, 0.043, 0.186, 0.033);
  for (const y of [1.04, 1.3]) pipe(leaf, steel, [0.405, y, -0.03], [0.405, y, 0.098], 0.032);
  pipe(leaf, metal, [0.405, 1.013, 0.096], [0.405, 1.325, 0.096], 0.029);
  const wheel = branch(leaf, 'Door interlock', 0.035, 1.147, 0.103);
  pipe(leaf, steel, [0.035, 1.147, -0.24], [0.035, 1.147, 0.021], 0.123, 12);
  pipe(wheel, metal, [0, 0, -0.103], [0, 0, 0.047], 0.06, 10);
  add(wheel, red, new T.TorusGeometry(0.244, 0.031, 8, 20), 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const a = 2 * PI * i / 3;
    pipe(wheel, ochre, [0, 0, 0], [0.244 * Math.sin(a), 0.244 * Math.cos(a), 0], 0.021);
  }
  bolt(wheel, 0, 0, 0.049, 0.039, steel);
  for (let i = 0; i < 22; i++) {
    fleck(leaf, i % 2 ? bright : darkOlive, -0.023 + i * 0.0002, rand() * 0.8 - 0.4,
      0.36 + rand() * 1.625, 0.01 + rand() * 0.025, 0.008 + rand() * 0.008);
  }

  function bulkhead(parent, name, x, y) {
    const light = branch(parent, name, x, y);
    block(light, steel, 0, 0, 0.044, 0.206, 0.33, 0.108, 0.028);
    block(light, amber, 0, 0, 0.124, 0.141, 0.227, 0.097, 0.034);
    for (const t of [-1, 1]) {
      block(light, metal, t * 0.058, 0, 0.17, 0.011, 0.221, 0.024);
      for (const off of [-0.042, 0.072]) {
        block(light, steel, 0, t * off, 0.176, 0.158, 0.012, 0.019);
      }
    }
    block(light, darkOlive, 0, 0.151, 0.093, 0.253, 0.048, 0.235, 0.011, 0.117);
    pipe(light, steel, [0, -0.152, 0.05], [0, -0.419, 0.05], 0.021);
  }
  bulkhead(entry, 'Entry', 1.033, 1.801);
  bulkhead(edges[2].group, 'Signal', 0.752, 1.791);
  const east = edges[2].group;
  for (const [wall, x] of [[entry, 1.033], [east, 0.752]]) {
    block(wall, darkOlive, x, 1.158, 0.112, 0.285, 0.414, 0.116, 0.018);
    block(wall, olive, x, 1.16, 0.181, 0.264, 0.387, 0.043, 0.013);
    block(wall, steel, x, 1.206, 0.205, 0.165, 0.085, 0.013);
    block(wall, ochre, x, 1.206, 0.222, 0.094, 0.041, 0.027);
    for (const t of [-1, 1]) bolt(wall, x + t * 0.088, 1.023, 0.207, 0.017);
    pipe(wall, steel, [x, 1.344, 0.058], [x, 1.41, 0.058], 0.034);
  }
  // Angled louvres on the closed shoulders.
  for (const i of [3, 5]) {
    const wall = edges[i].group;
    block(wall, shade, 0, 1.753, 0.022, 0.879, 0.512, 0.074, 0.023);
    block(wall, gap, 0, 1.753, 0.064, 0.758, 0.397, 0.035);
    for (let j = 0; j < 5; j++) block(wall, steel, 0, 1.59 + 0.082 * j, 0.108, 0.759, 0.035, 0.115, 0, 0.41);
    for (const s of [-1, 1]) {
      block(wall, metal, s * 0.391, 1.75, 0.099, 0.043, 0.458, 0.091);
      for (const y of [1.54, 1.96]) bolt(wall, s * 0.39, y, 0.149, 0.014);
    }
  }

  // Weathered panels of the roof. Coordinates in this plan run towards the rear.
  const roof = branch(root, 'Roof seams and weathering');
  for (const s of [-1, 1]) {
    const x = s * 0.954;
    block(roof, skirt, x, 2.859, 0, 0.021, 0.006, 4.625);
    block(roof, lip, x + 0.018, 2.8595, 0, 0.012, 0.006, 4.625);
    block(roof, skirt, s * 2.002, 2.859, -0.194, 2.083, 0.006, 0.021);
    block(roof, lip, s * 2.002, 2.8595, -0.212, 2.083, 0.006, 0.011);
  }
  for (let j = 0; j < 116; j++) {
    const x = 5.91 * (rand() - 0.5), z = 4.459 * (rand() - 0.5);
    if (Math.abs(x) + Math.abs(z) > 3.91) continue;
    fleck(roof, [stone, lip, patch, stone][j % 4], 2.862 + j * 0.000026,
      x, z, 0.02 + 0.059 * rand(), 0.012 + 0.033 * rand(), true);
  }
  fissure(roof, 2.868, [[-2.814, -1.237], [-2.409, -1.182], [-2.256, -0.957],
    [-2.146, -0.956], [-1.909, -0.771], [-1.645, -0.703], [-1.541, -0.586]], 0.017, true, shade);
  fissure(roof, 2.868, [[-2.256, -0.957], [-2.307, -0.815], [-2.265, -0.535], [-2.387, -0.411]], 0.011, true, shade);
  fissure(roof, 2.867, [[1.6, 2.31], [1.536, 2.056], [1.633, 1.941],
    [1.701, 1.942], [1.786, 1.776]], 0.014, true, shade);
  for (const x of [-1.432, 1.432]) {
    for (const z of [-1.819, 1.819]) {
      const loop = branch(root, 'Steel lifting eye', x, 2.862, z, x * z > 0 ? -0.309 : 0.309);
      add(loop, steel, new T.TorusGeometry(0.112, 0.028, 6, 9, PI), 0, 0.034, 0);
      for (const s of [-1, 1]) {
        pipe(loop, red, [s * 0.112, -0.006, 0], [s * 0.112, 0.041, 0], 0.063);
        pipe(loop, steel, [s * 0.112, 0.034, 0], [s * 0.112, 0.052, 0], 0.041);
      }
    }
  }
  const vent = branch(root, 'Armoured exhaust cowl', -1.489, 2.856, -0.873);
  function round(parent, mat, y, rt, rb, h, count = 12) {
    add(parent, mat, new T.CylinderGeometry(rt, rb, h, count), 0, y, 0, 0, PI / count);
  }
  round(vent, skirt, 0.06, 0.584, 0.655, 0.135, 8);
  round(vent, stone2, 0.136, 0.532, 0.584, 0.057, 8);
  round(vent, steel, 0.19, 0.47, 0.489, 0.066);
  round(vent, gap, 0.355, 0.314, 0.314, 0.279);
  for (let j = 0; j < 12; j++) {
    const a = 2 * PI * j / 12;
    const x = Math.sin(a), z = Math.cos(a);
    block(vent, darkOlive, x * 0.345, 0.357, z * 0.345, 0.041, 0.282, 0.084, 0, 0, a);
    pipe(vent, metal, [x * 0.422, 0.213, z * 0.422], [x * 0.422, 0.239, z * 0.422], 0.025, 6);
  }
  round(vent, steel, 0.354, 0.388, 0.388, 0.035);
  round(vent, steel, 0.498, 0.533, 0.533, 0.058);
  round(vent, olive, 0.58, 0.376, 0.536, 0.113);
  round(vent, bright, 0.643, 0.357, 0.376, 0.017);
  round(vent, darkOlive, 0.657, 0.104, 0.104, 0.02, 8);
  round(vent, metal, 0.682, 0.065, 0.071, 0.032, 6);

  const grate = branch(root, 'Roof air inlet', 1.506, 2.852, -0.853, 0);
  block(grate, stone2, 0, 0.066, 0, 1.338, 0.151, 0.848, 0.043);
  block(grate, steel, 0, 0.152, 0, 1.177, 0.076, 0.716, 0.014);
  block(grate, gap, 0, 0.189, 0, 0.99, 0.038, 0.588);
  for (let j = 0; j < 9; j++) block(grate, olive, (j - 4) * 0.107, 0.228, 0, 0.067, 0.073, 0.573, 0, 0, 0, 0.41);
  for (const s of [-1, 1]) {
    block(grate, metal, 0, 0.235, s * 0.286, 1.017, 0.077, 0.051);
    for (const q of [-1, 1]) {
      pipe(grate, metal, [s * 0.54, 0.184, q * 0.255], [s * 0.54, 0.212, q * 0.255], 0.032, 6);
    }
  }
  finish();
  const bounds = new T.Box3().setFromObject(root, true);
  const pivotOffset = bounds.getCenter(new V());
  pivotOffset.y = bounds.min.y;
  for (const part of root.children) part.position.sub(pivotOffset);
  root.updateMatrixWorld(true);
  return root;
}
