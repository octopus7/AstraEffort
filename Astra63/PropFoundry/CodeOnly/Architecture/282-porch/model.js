import * as THREE from 'three';

// 나무 발코니 • 3.60 m wide, 1.76 m projection. Set the back (z = -.88)
// against the wall. Brackets start at y = 0, deck top and door sill at y = 1.15.
export const view = [.61, .41, 1];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, abs, min, max } = Math;
const C = hex => new THREE.Color(hex);
const clamp = x => max(0, min(1, x));

// A tile of narrow and broad growth rings distorted around a few pin knots.
function grain() {
  const size = 512, data = new Uint8Array(size * size * 4);
  const tau = PI * 2;
  for (let j = 0; j < size; ++j) {
    for (let i = 0; i < size; ++i) {
      const u = i / size, v = j / size;
      const y = v + .01 * sin(tau * (v * 3 + u)) + .006 * cos(tau * (u * 2 - v * 4))
        + .0023 * sin(tau * (u * 5 - v * 2));
      const u0 = sin(PI * (u * 2 - y + .2)), v0 = 2.78 * sin(PI * (y * 3 + .14));
      const knot = Math.sqrt(u0 * u0 + v0 * v0);
      const warp = Math.exp(-knot * knot * 2.72);
      const f = y * tau + .18 * warp * cos(3 * y * tau);
      const broad = sin(6 * f + 1.61 * sin(f * 2)) * 13 + cos(f * 13) * 13 + sin(f * 29) * 7;
      const hard = clamp((sin(38 * f + 1.2 * cos(8 * f) + .35 * cos(5 * u * tau)) - .67) * 3);
      const rings = (34 + 25 * cos(29 * knot)) * warp;
      const ray = 7 * sin(89 * f + .96 * cos(5 * u * tau)) + 6 * cos(141 * f - .75 * sin(3 * u * tau));
      const a = min(255, 183 + 1.2 * broad + ray - 57 * hard - rings - 63 * clamp(1 - 4 * knot));
      const o = (i + j * size) * 4;
      data[o] = min(255, a * .92 + 17);
      data[o + 1] = a;
      data[o + 2] = max(0, a * 1.05 - 12);
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.name = 'Planed oak grain';
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createProp() {
  const group = new THREE.Group();
  group.name = '나무 발코니';
  const batches = [];
  function finish(name, roughness, metalness, map = null) {
    const material = new THREE.MeshStandardMaterial({ name, roughness, metalness, map, vertexColors: true });
    const batch = { material, pos: [], normal: [], colors: [], uv: [] };
    batches.push(batch);
    return batch;
  }
  const oak = finish('Weathered oak • heartwood and edge grain', .72, 0, grain());
  const metal = finish('Forged blue iron • waxed edges', .43, .63);
  const peg = finish('Worn bronze bolt heads', .37, .51);
  let index = 0;

  // Project the grain separately onto long faces and end cuts, before placement.
  function put(geo, center, rotation, color, batch, along, weather = 1) {
    const euler = new THREE.Euler(...rotation);
    const { position, normal } = geo.attributes;
    const cursor = geo.index;
    const id = ++index;
    const length = along === 'x' ? 'x' : along === 'z' ? 'z' : 'y';
    const width = length === 'x' ? 'y' : 'x';
    const depth = length === 'z' ? 'y' : 'z';
    const count = cursor ? cursor.count : position.count;
    for (let i = 0; i < count; ++i) {
      const k = cursor ? cursor.getX(i) : i;
      const p = V().fromBufferAttribute(position, k), n = V().fromBufferAttribute(normal, k);
      const edge = max(abs(n.x), abs(n.y), abs(n.z)) < .996;
      const end = abs(n[length]) > .93;
      const s = end ? p[depth] * 1.38 : p[length] * .49;
      const t = end ? p[width] * 1.42 : (abs(n[depth]) >= abs(n[width]) ? p[width] : p[depth]) * 1.58;
      batch.uv.push(s + .3743 * id, t + .7431 * id);
      n.applyEuler(euler);
      p.applyEuler(euler).add(center);
      const bright = edge ? 1.23 : end ? .78 : 1;
      const c = C(color).multiplyScalar(bright * weather);
      if (batch === oak) {
        c.multiplyScalar(.89 + .13 * clamp(p.y * .93) + .043 * sin(5.78 * p.x - p.y + .47 * id));
        c.lerp(C(0x533024), .18 * clamp((1.05 - p.y) * 2.45));
      }
      batch.pos.push(p.x, p.y, p.z);
      batch.normal.push(n.x, n.y, n.z);
      batch.colors.push(c.r, c.g, c.b);
    }
    geo.dispose();
  }

  function shapeOf(points) {
    return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  }
  function cut(shape, depth, bevel, center, rotation, color, batch = oak, along = 'y', weather = 1) {
    const core = depth - 2 * bevel;
    const geo = new THREE.ExtrudeGeometry(shape, { steps: 1, depth: core, bevelEnabled: true,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 3 });
    geo.translate(0, 0, -core / 2);
    put(geo, center, rotation, color, batch, along, weather);
  }
  function beam(c, size, color, along, bevel = .008, batch = oak, rotation = [0, 0, 0], weather = 1) {
    const [x, y, z] = size;
    const a = x / 2 - bevel, b = y / 2 - bevel;
    const r = min(.92 * bevel, .4 * min(a, b));
    const section = shapeOf([[-a, -b + r], [-a + r, -b], [a - r, -b], [a, -b + r],
      [a, b - r], [a - r, b], [-a + r, b], [-a, b - r]]);
    cut(section, z, bevel, V(...c), rotation, color, batch, along, weather);
  }
  function button(c, r, angle, bronze = false) {
    const geo = new THREE.CylinderGeometry(.78 * r, r, .52 * r, 8);
    geo.rotateX(PI / 2);
    put(geo, V(...c), [0, angle, 0], bronze ? 0xc0965d : 0x677082, bronze ? peg : metal, 'z');
  }
  const dark = 0x683122, chestnut = 0x92512d, honey = 0xc38248, rail = 0xad6334;
  const iron = 0x3c4654;
  const quarter = PI / 2;

  // Three matching wall shoes, shaped projecting knees and pegged joists.
  for (const x of [-1.58, 0, 1.58]) {
    beam([x, .49, -.793], [.22, .98, .174], dark, 'y', .016);
    beam([x, .93, -.012], [.194, .254, 1.73], dark, 'z', .013);
    const knee = shapeOf([
      [.753, .085], [.642, .089], [.607, .117], [.607, .161], [.571, .196],
      [.42, .315], [.222, .433], [-.029, .546], [-.234, .626], [-.455, .679],
      [-.603, .681], [-.649, .706], [-.656, .828], [.753, .828],
      [.753, .703], [.101, .703], [.254, .649], [.411, .578], [.532, .494],
      [.622, .414], [.681, .306], [.753, .268],
    ]);
    cut(knee, .142, .012, V(x, 0, 0), [0, quarter, 0], chestnut, oak, 'x');
    beam([x, .195, -.795], [.238, .091, .17], iron, 'y', .006, metal);
    beam([x, .756, .554], [.221, .093, .197], 0x7e472d, 'z', .01);
    for (const sign of [-1, 1]) {
      button([x + sign * .12, .195, -.783], .025, sign * quarter, true);
      button([x + sign * .098, .935, .545], .028, sign * quarter);
      button([x + sign * .098, .935, -.739], .028, sign * quarter);
      button([x + sign * .073, .615, .027], .024, sign * quarter, true);
    }
  }
  beam([0, .943, -.801], [3.47, .181, .156], chestnut, 'x', .011);
  beam([0, .969, .753], [3.565, .176, .163], chestnut, 'x', .014);
  beam([0, .882, .785], [3.545, .049, .104], dark, 'x', .009);
  for (const x of [-1.58, 0, 1.58]) {
    beam([x, .939, .846], [.169, .181, .027], iron, 'y', .004, metal);
    button([x, .94, .866], .042, 0, true);
  }
  // Individual floorboards sit flush against the wall. The nosing is uneven.
  const planks = 19;
  for (let i = 0; i < planks; ++i) {
    const x = 3.6 * ((i + .5) / planks - .5);
    const length = 1.749 + .009 * sin(5.6 * i);
    const height = .092 + .002 * cos(1.83 * i);
    beam([x, 1.057 + height / 2, length / 2 - .88], [3.6 / planks - .004, height, length],
      honey, 'z', .007, oak, [0, 0, 0], .92 + .128 * sin(2.31 * i));
    for (const z of [-.79, .763]) {
      const nail = new THREE.CylinderGeometry(.011, .013, .0043, 7);
      put(nail, V(x + .023 * sin(i), 1.057 + height, z), [0, 0, 0], 0x625046, metal, 'y');
    }
  }

  // Broad saw-cut oak balusters with through-mortises, identical at all three runs.
  function baluster(x, z, turn, number) {
    const side = [
      [.057, -.35], [.057, -.27], [.076, -.264], [.076, -.236], [.055, -.218],
      [.047, -.175], [.058, -.139], [.095, -.105], [.112, -.067], [.112, .056],
      [.098, .084], [.066, .121], [.052, .162], [.055, .201], [.074, .23],
      [.074, .256], [.057, .267], [.057, .35],
    ];
    const shape = shapeOf([...side, ...side.slice().reverse().map(([a, b]) => [-a, b])]);
    shape.holes.push(new THREE.Path([new THREE.Vector2(0, -.098), new THREE.Vector2(-.038, -.013),
      new THREE.Vector2(0, .087), new THREE.Vector2(.038, -.013)]));
    cut(shape, .068, .0055, V(x, 1.693, z), [0, turn, 0], 0xc3844a, oak,
      'y', .91 + .115 * cos(number * 2.37));
  }
  for (const sign of [-1, 1]) {
    const frontCenter = sign * .805;
    const sideX = sign * 1.61;
    const sideCenter = -.014;
    for (let j = 0; j < 5; j++) {
      baluster(frontCenter + (j - 2) * .274, .72, 0, sign * (j + 1));
      baluster(sideX, sideCenter + (j - 2) * .251, quarter, 5 + sign * j);
    }
    for (const [y, h, depth, color] of [
      [1.288, .117, .119, chestnut], [2.072, .091, .123, chestnut],
      [2.143, .079, .195, rail],
    ]) {
      beam([frontCenter, y, .72], [1.427, h, depth], color, 'x', .0115);
      beam([sideX, y, sideCenter], [depth, h, 1.29], color, 'z', .0115);
    }
  }
  for (const [x, z] of [[-1.61, .72], [0, .72], [1.61, .72], [-1.61, -.748], [1.61, -.748]]) {
    beam([x, 1.696, z], [.194, 1.1, .194], 0x8a4e2f, 'y', .014);
    beam([x, 1.221, z], [.233, .143, .226], dark, 'y', .012);
    beam([x, 1.305, z], [.222, .072, .22], iron, 'y', .005, metal);
    beam([x, 2.151, z], [.217, .101, .217], iron, 'y', .006, metal);
    beam([x, 2.23, z], [.263, .072, .263], rail, 'x', .011);
    const cap = new THREE.CylinderGeometry(.061, .166, .071, 4, 1, false, PI / 4);
    put(cap, V(x, 2.301, z), [0, 0, 0], 0xcc8b51, oak, 'x');
    for (let j = 0; j < 4; j++) {
      if (j === 2 && z < 0) continue;
      const a = j * quarter;
      for (const y of [1.305, 2.151]) {
        button([x + sin(a) * .112, y, z + cos(a) * .112], y > 2 ? .024 : .019, a, true);
      }
    }
  }

  for (const { pos, normal, uv, colors, material } of batches) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = material.name;
    group.add(mesh);
  }
  return group;
}
