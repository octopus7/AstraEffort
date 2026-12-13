import * as THREE from 'three';

// All dimensions are metres. Each lot's local +Z points towards the street.
const HALF_PI = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const fract = x => x - Math.floor(x);

function noise(x, y) {
  let n = Math.imul(x, 1177543) ^ Math.imul(y, 9518167);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Make repeatable albedo and relief together, with physical tile sizes. The
// separate height field keeps the aggregate from sparkling in direct sun.
function surfaces() {
  const result = {};
  function add(id, params, w = 1, h = 1, relief = 0, sample, size = 512) {
    if (sample) {
      const color = new Uint8Array(size * size * 4);
      const height = new Uint8Array(size * size);
      for (let y = 0, i = 0; y < size; ++y) {
        for (let x = 0; x < size; ++x, ++i) {
          const sand = noise(x, y) - .5;
          const grain = noise(x >> 1, y >> 1) - .5;
          const [a, b] = sample(x / size, y / size, sand, grain);
          const g = Math.min(255, Math.max(0, Math.round(a * 255)));
          color[i * 4] = color[i * 4 + 1] = color[i * 4 + 2] = g;
          color[i * 4 + 3] = 255;
          height[i] = Math.min(255, Math.max(0, Math.round(b * 255)));
        }
      }
      function tile(bytes, format, srgb) {
        const tex = new THREE.DataTexture(bytes, size, size, format);
        tex.name = 'Residential ' + id + (srgb ? ' color' : ' height');
        if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = 4;
        tex.generateMipmaps = true;
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.needsUpdate = true;
        return tex;
      }
      params.map = tile(color, THREE.RGBAFormat, true);
      params.bumpMap = tile(height, THREE.RedFormat, false);
      params.bumpScale = relief;
    }
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, ...params });
    material.name = 'Houses / ' + id;
    result[id] = { material, w, h };
  }
  add('paint', { roughness: .62 });
  add('metal', { roughness: .33, metalness: .57 });
  add('light', { emissive: 0xffd99b, emissiveIntensity: .32, roughness: .35 });
  add('glass', { roughness: .135, metalness: .48, envMapIntensity: 1.45 });
  add('blinds', { roughness: .19, metalness: .32, envMapIntensity: 1.25 },
    1.06, 1.06, .0008, (u, v) => {
      const y = fract(v * 23);
      const edge = y < .13 ? -.24 : .035 - y * .09;
      return [.89 + edge, y * .22 + .25];
    }, 256);
  add('stucco', { roughness: .87 }, 1.09, 1.09, .0046, (u, v, a, b) =>
    [.96 + a * .09 + b * .033, .5 + .52 * a + .24 * b], 256);
  add('concrete', { roughness: .88 }, 2.78, 2.78, .0058, (u, v, a, b) => {
    const cloud = Math.sin(19 * u + 3 * Math.sin(v * 19)) * Math.sin(23 * v);
    const pores = a > .47 ? -.14 : 0;
    return [.94 + .094 * a + .055 * b + .018 * cloud + pores, .5 + .4 * b + .5 * a + pores];
  });
  add('lap', { roughness: .7 }, 2.5, 1.52, .017, (u, v, a) => {
    const row = Math.floor(v * 10), t = fract(v * 10);
    const streak = noise(Math.floor(21 * u), Math.floor(v * 480));
    const light = .96 + a * .038 + streak * .014 + .039 * (noise(row, 30) - .5);
    const lip = t > .964 ? .51 : t < .031 ? 1.04 : 1 - .23 * Math.pow(t, 8);
    return [light * lip, t > .97 ? .08 : .91 - .72 * t + .028 * a];
  });
  add('wood', { roughness: .56 }, 1.32, 2.6, .0065, (u, v, a) => {
    const warp = .0029 * Math.sin(2 * Math.PI * (v + u * 7)) + .0017 * Math.sin(19 * v);
    const grain = noise(Math.floor(480 * (u + warp)), 44) - .5;
    const edge = fract(u * 9) < .017 ? -.23 : 0;
    return [.87 + grain * .12 + .052 * a + noise(Math.floor(u * 9), 81) * .1 + edge, .69 + edge * 2 + .08 * grain];
  });
  function units(id, w, h, count, rows, relief, masonry, shake) {
    add(id, { roughness: .89 }, w, h, relief, (u, v, a, b) => {
      const j = Math.floor(v * rows);
      const p = u * count + (j % 2) * .5 + (masonry ? 0 : noise(j, 5) * .4);
      const i = Math.floor(p) % count, x = fract(p), y = fract(v * rows);
      const tone = noise(i + 1, j + 33);
      if (masonry) {
        const mortar = Math.min(x * 2.42, y, (1 - x) * 2.42, 1 - y) + .018 * a;
        if (mortar < .043) return [.73 + .1 * b, .18 + .08 * b];
        const bevel = mortar < .066 ? .86 : 1;
        return [(.73 + .24 * tone + .16 * a + .045 * b) * bevel, .71 * bevel + .18 * a + .16 * tone];
      }
      const seam = x < .022 ? .53 : y > .94 ? .61 : 1 - .21 * Math.pow(y, 7);
      const streak = shake ? noise(Math.floor(u * 492), j) * .09 : .034;
      return [(.77 + .16 * tone + streak + (shake ? .055 : .24) * a + .08 * b) * seam,
        seam < .65 ? .06 : .79 - .41 * y + .08 * tone + .15 * a];
    });
  }
  units('shingle', 3.24, 1.81, 10, 11, .015, false, false);
  units('shake', 1.65, 1.54, 11, 7, .018, false, true);
  units('brick', 2.28, 1.14, 10, 14, .014, true, false);
  add('tile', { roughness: .78 }, 2.3, 1.84, .095, (u, v, a) => {
    const y = fract(v * 5), i = Math.floor(u * 10);
    const round = .5 + .5 * Math.cos(20 * Math.PI * u);
    const seam = y > .915 ? .65 : 1 - .13 * Math.pow(y, 6);
    return [(.70 + .19 * round + .13 * noise(i, Math.floor(v * 5)) + a * .06) * seam,
      round * .61 + (1 - y) * .28];
  });
  return result;
}

// Static, indexed batches are split once down the street. UVs are projected
// onto each surface's horizontal and uphill axes, including hip roof planes.
function builder(surfaces) {
  const groups = new Map();
  const colors = new Map();
  let ox = 0, oz = 0, c = 1, s = 0;
  function frame(x, z, yaw, body) {
    const x0 = ox, z0 = oz, c0 = c, s0 = s;
    ox += x * c + z * s;
    oz += z * c - x * s;
    c = c0 * Math.cos(yaw) - s0 * Math.sin(yaw);
    s = s0 * Math.cos(yaw) + c0 * Math.sin(yaw);
    body();
    ox = x0; oz = z0; c = c0; s = s0;
  }
  function face(type, tint, points, brightness = 1) {
    let batch = groups.get(type);
    if (!batch) {
      batch = { position: [], normal: [], color: [], uv: [], index: [] };
      groups.set(type, batch);
    }
    const { w, h } = surfaces[type];
    const normal = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
    const right = Math.abs(normal.y) > .99999 ? V(1, 0, 0) : Y.clone().cross(normal).normalize();
    const up = normal.clone().cross(right);
    if (!colors.has(tint)) colors.set(tint, new THREE.Color(tint));
    const col = colors.get(tint);
    const base = batch.position.length / 3;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      batch.position.push(ox + c * p.x + s * p.z, p.y, oz + c * p.z - s * p.x);
      batch.normal.push(c * normal.x + s * normal.z, normal.y, c * normal.z - s * normal.x);
      const b = Array.isArray(brightness) ? brightness[i] : brightness;
      batch.color.push(col.r * b, col.g * b, col.b * b);
      batch.uv.push(p.dot(right) / w, p.dot(up) / h);
    }
    for (let i = 2; i < points.length; ++i) batch.index.push(base, base + i - 1, base + i);
  }
  function solid(type, col, origin, a, b, d, shade) {
    const corner = (i, j, k) => origin.clone().addScaledVector(a, i * .5)
      .addScaledVector(b, j * .5).addScaledVector(d, k * .5);
    const p = [corner(-1,-1,1), corner(1,-1,1), corner(1,1,1), corner(-1,1,1),
      corner(-1,-1,-1), corner(1,-1,-1), corner(1,1,-1), corner(-1,1,-1)];
    for (const [i,j,k,l] of [[0,1,2,3],[1,5,6,2],[5,4,7,6],[4,0,3,7],[3,2,6,7],[4,5,1,0]]) {
      face(type, col, [p[i], p[j], p[k], p[l]], shade);
    }
  }
  function box(type, col, x, y, z, w, h, d, shade = 1) {
    solid(type, col, V(x,y,z), V(w,0,0), V(0,h,0), V(0,0,d), shade);
  }
  function beam(type, col, start, end, h, d) {
    const a = end.clone().sub(start);
    const depth = a.clone().cross(Y).normalize();
    if (depth.lengthSq() < .001) depth.set(0,0,1);
    const height = depth.clone().cross(a).normalize();
    solid(type, col, start.clone().lerp(end, .5), a, height.multiplyScalar(h), depth.multiplyScalar(d), 1);
  }
  function finish(scene, side) {
    for (const [type, group] of groups) {
      const geometry = new THREE.BufferGeometry();
      for (const key of ['position', 'normal', 'color', 'uv']) {
        geometry.setAttribute(key, new THREE.Float32BufferAttribute(group[key], key === 'uv' ? 2 : 3));
      }
      geometry.setIndex(group.index);
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, surfaces[type].material);
      mesh.name = (side < 0 ? 'West' : 'East') + ' residences / ' + type;
      mesh.castShadow = !['glass', 'blinds', 'light'].includes(type);
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
  return { frame, face, box, beam, finish };
}

// Each elevation has its own colors, section, and roof line. Palettes are
// ordered along the route from south to north on each side of the street.
const lots = [
  // style, cladding, upper gables, trim, shingles, entry, garage, joinery, masonry
  [
    ['colonial', 0xe6d6b7, 0xebdfc6, 0xfff9e9, 0x615c54, 0x4b625d, 0xe1d7be, 0x415248, 0x9a5942],
    ['bungalow', 0x94a49a, 0x748673, 0xfff0d8, 0x625855, 0x8f4f2f, 0xe6dcce, 0x434a40, 0xa17a5f],
    ['craftsman', 0xb4c6c7, 0x829b9f, 0xfff8e8, 0x545354, 0x995531, 0xf4edda, 0x3f514f, 0x9e705c],
    ['mission', 0xffe8bd, 0xf5dbaf, 0xffedce, 0xc16a49, 0x77442a, 0xaf815d, 0x513b32, 0xa96c4e],
    ['ranch', 0xdbd2b2, 0xb5ae8c, 0xfff4dd, 0x69635e, 0x35585a, 0xb4aa8d, 0x505c54, 0xae765b],
  ], [
    ['bungalow', 0x9eadb6, 0x738391, 0xfff8eb, 0x555659, 0xa75a32, 0xe5e2d9, 0x394f58, 0x98695d],
    ['colonial', 0xece8d7, 0xede9d8, 0xfffcef, 0x504f50, 0x844334, 0xebe6d3, 0x304440, 0xab6551],
    ['mission', 0xf7e3c3, 0xf8e6c8, 0xfff4dd, 0xba6243, 0x834828, 0xa77251, 0x4e3e36, 0xad7051],
    ['craftsman', 0xb2b89c, 0x87977b, 0xfff4df, 0x665952, 0x664632, 0xded6bd, 0x4b5747, 0x9f765f],
    ['ranch', 0xebe0bd, 0xaf9167, 0xf7eed7, 0x524c48, 0x83583d, 0xa77b58, 0x4b4640, 0xad7359],
  ],
];

function house(b, palette, index, side) {
  const { frame, face, box, beam } = b;
  const [style, body, gable, trim, roofTone, doorTone, garageTone, sash, brick] = palette;
  const spanish = style === 'mission', colonial = style === 'colonial';
  const low = style === 'ranch', craftsman = style === 'craftsman';
  const tall = spanish || colonial || craftsman;
  const wall = spanish || low && side === 1 ? 'stucco' : 'lap';
  const covering = spanish ? 'tile' : 'shingle';
  const floor = low ? .46 : spanish ? .49 : .62;
  const dark = 0x363330, bronze = 0x48413a, foundation = 0xc8bba8;
  const left = colonial ? -7.83 : -8.11;
  const right = 2.49, middle = (left + right) / 2;
  const depth = 10.53 + (index % 2) * .57;
  const eave = tall ? (spanish ? 6.38 : 6.55) : (low ? 3.36 : 3.69);
  const garageFront = [1.06, 1.35, .62, .92, 1.47][(index + (side > 0 ? 2 : 0)) % 5];

  // Shallow details are single front-facing quads sandwiched between solid
  // trim. Four vertex colors provide soft recess and sky gradients in glass.
  function panel(type, color, x, y, z, w, h, shade = 1) {
    const a = x - w * .5, b = x + w * .5, f = y - h * .5, t = y + h * .5;
    face(type, color, [V(a,f,z), V(b,f,z), V(b,t,z), V(a,t,z)], shade);
  }
  function casing(x, y, z, w, h, t, d, color = trim, material = 'paint') {
    for (const s of [-1, 1]) {
      box(material, color, x + s * (w - t) / 2, y, z, t, h, d);
      box(material, color, x, y + s * (h - t) / 2, z, w - 2 * t, t, d);
    }
  }
  function lantern(x, y, z) {
    box('metal', bronze, x, y, z + .038, .128, .255, .066);
    box('metal', bronze, x, y + .08, z + .111, .053, .057, .168);
    box('light', 0xffe8c1, x, y, z + .194, .137, .236, .137);
    for (const s of [-1, 1]) {
      box('metal', bronze, x, y + s * .131, z + .194, .181, .043, .181);
      box('metal', bronze, x + s * .068, y, z + .259, .014, .239, .014);
    }
    box('metal', bronze, x, y + .167, z + .194, .114, .038, .114);
    box('metal', bronze, x, y + .207, z + .194, .04, .055, .04);
  }
  function windowUnit(x, sill, z, w, h, panes, id, shutters = false, simplified = false) {
    const y = sill + h * .5;
    const edge = spanish ? sash : trim;
    const sillTone = spanish ? 0xe2c9a8 : trim;
    const pitch = w / panes;
    panel('paint', 0x5a5043, x, y, z + .005, w + .203, h + .187, [.72,.75,.45,.55]);
    casing(x, y, z + .052, w + .17, h + .17, .09, .111, spanish ? trim : edge);
    box('paint', sillTone, x, sill - .073, z + .091, w + .29, .086, .19);
    if (!simplified) {
      box('paint', sillTone, x, sill - .151, z + .045, w + .136, .084, .095, .89);
      box('paint', sillTone, x, sill + h + .104, z + .068, w + .246, .059, .15);
    }
    const upper = sill + h * (low ? .78 : craftsman ? .64 : .51);
    for (let i = 0; i < panes; ++i) {
      const a = x - w * .5 + (i + .5) * pitch;
      const random = noise(id + i * 8, index * 3 + side);
      const tint = random < .35 ? 0x344343 : random < .7 ? 0x27383f : 0x3d494c;
      panel('glass', tint, a, y, z + .021, pitch, h, [.51,.42,1.32,1.06]);
      if (random > .23) {
        const blindHeight = (.15 + .61 * random) * h;
        panel('blinds', random < .7 ? 0x697272 : 0x8b8980, a, sill + h - blindHeight * .5,
          z + .024, pitch - .032, blindHeight, [.69,.8,.54,.49]);
      } else if (!simplified) {
        for (const s of [-1,1]) panel('glass', 0x74766e, a + s * pitch * .386,
          y, z + .025, pitch * .158, h, [.56,.51,1,.96]);
      }
      casing(a, y, z + .044, pitch - .009, h, .043, .039, edge);
      box('paint', edge, a, upper, z + .057, pitch, .057, .039);
      if (!simplified && !low) {
        const divided = colonial || spanish;
        const count = colonial || craftsman ? 3 : 2;
        for (let j = 1; j < count; j++) {
          box('paint', edge, a + pitch * (j / count - .5), divided ? y : (upper + sill + h) * .5,
            z + .049, .023, divided ? h - .067 : sill + h - upper - .031, .029);
        }
        if (colonial) for (const s of [-1, 1]) {
          box('paint', edge, a, y + s * h * .24, z + .049, pitch, .024, .029);
        }
      }
    }
    if (shutters) {
      const sw = Math.min(.407, w * .32);
      for (const s of [-1,1]) {
        const a = x + s * (w * .5 + .114 + sw * .5);
        box('wood', sash, a, y, z + .041, sw, h + .09, .066);
        casing(a, y, z + .091, sw, h + .104, .048, .039, sash);
        box('paint', sash, a, y, z + .095, sw - .062, .068, .036);
        for (let i = 0; i < 19; i++) {
          panel('paint', sash, a, sill + .045 + (h - .09) * i / 18, z + .076,
            sw - .079, .025, [.48,.48,.96,.96]);
        }
      }
    }
  }

  function walls(x, front, w, d, top, material = wall, color = body, base = .10) {
    const bottom = Math.max(floor - .12, base);
    if (bottom > base) box('concrete', foundation, x, (bottom + base) * .5, front - d * .5,
      w - .026, bottom - base, d - .026, .8);
    box(material, color, x, (bottom + top) * .5, front - d * .5, w, top - bottom, d, [.82,.85,.83,.79]);
    box('paint', spanish ? gable : trim, x, bottom + .056, front - d * .5, w + .052, .124, d + .052, .9);
    if (material === 'lap') {
      for (const s of [-1,1]) {
        box('paint', trim, x + s * (w * .5 - .059), (top + bottom) * .5,
          front - .047, .158, top - bottom, .167);
      }
    }
    if (top > 5 && !spanish) {
      box('paint', trim, x, 3.538, front - d * .5, w + .086, .16, d + .086);
      box('paint', trim, x, 3.634, front - d * .5, w + .136, .056, d + .136);
    }
  }

  // Model just the rolled clay edges in silhouette. The pitched surface
  // behind them continues the profile with the regular tiled height field.
  function barrelEnds(x, z, yaw, y, width) {
    frame(x, z, yaw, () => {
      const count = Math.floor(width / .23);
      for (let i = 0; i < count; i++) {
        const center = (i - (count - 1) * .5) * .23;
        const point = (j, v) => {
          const t = j * Math.PI / 5;
          return V(center - Math.cos(t) * .099, y + Math.sin(t) * .064 - .011 + v * .012, .084 - .172 * v);
        };
        const shade = .84 + .17 * noise(i, count);
        for (let j = 0; j < 5; j++) {
          const a = point(j, 0), p = point(j + 1, 0);
          face('paint', roofTone, [a,p,point(j + 1,1),point(j,1)], shade);
          face('paint', 0x6c3726, [V(center,y - .022,.084),p,a], shade);
        }
      }
    });
  }

  // In the roof's frame the ridge follows +Z. Hip is the setback of each
  // ridge end. Facing gables get a full boxed return, rake and attic grille.
  function roof(x, z, span, length, y, rise, { turn = false, hip = 0, detail = '', setback = .42 } = {}) {
    frame(x, z, turn ? HALF_PI : 0, () => {
      const a = span * .5, d = length * .5, peak = y + rise;
      const end = d - hip;
      const tileTrim = spanish ? 0x934937 : roofTone;
      const fascia = spanish ? sash : trim;
      const eave0 = V(-a,y,-d), eave1 = V(-a,y,d), eave2 = V(a,y,d), eave3 = V(a,y,-d);
      const ridge0 = V(0,peak,-end), ridge1 = V(0,peak,end);
      face(covering, roofTone, [eave0, eave1, ridge1, ridge0]);
      face(covering, roofTone, [eave2, eave3, ridge0, ridge1]);
      if (hip) {
        face(covering, roofTone, [eave1, eave2, ridge1]);
        face(covering, roofTone, [eave3, eave0, ridge0]);
        for (const p of [eave0,eave1,eave2,eave3]) {
          beam('paint', tileTrim, p, p.z > 0 ? ridge1 : ridge0, .075, .147);
        }
      }
      box('paint', tileTrim, 0, peak + .012, 0, .164, .077, end * 2 + .092);
      box('paint', trim, 0, y - .131, 0, span - .038, .083, length - .07, .7);
      for (const s of [-1, 1]) {
        if (spanish && hip) {
          barrelEnds(s * a, 0, s * HALF_PI, y, length);
          barrelEnds(0, s * d, s > 0 ? 0 : Math.PI, y, span);
        }
        box('paint', fascia, s * (a - .04), y - .095, 0, .092, .194, length);
        box('metal', fascia, s * (a + .056), y - .059, 0, .114, .096, length + .017);
        box('metal', fascia, s * (a + .113), y - .011, 0, .023, .024, length + .018);
        if (hip) {
          box('paint', fascia, 0, y - .099, s * (d - .038), span, .203, .087);
          box('metal', fascia, 0, y - .049, s * (d + .041), span, .082, .115);
          continue;
        }
        frame(0, 0, s > 0 ? 0 : Math.PI, () => {
          const f = d - setback;
          const fill = detail === 'pediment' ? trim : gable;
          const clad = detail === 'pediment' ? 'paint' : spanish ? 'stucco' : 'shake';
          face(clad, fill, [V(-a,y - .091,f), V(a,y - .091,f), V(0,peak,f)], [.86,.86,.61]);
          box('paint', fascia, 0, y - .058, f, span - .16, .153, .141);
          for (const side of [-1,1]) {
            const foot = V(side * (a + .025), y - .068, d);
            beam('paint', fascia, foot, V(0,peak - .059,d), .187, .123);
            beam('paint', tileTrim, V(side * (a + .049),y + .018,d), V(0,peak + .028,d), .052, .167);
          }
          if (s === 1 && detail === 'timber') {
            const extent = a * .615;
            box('paint', trim, 0, y + rise * .319, f + .101, extent * 2.1, .112, .157);
            box('paint', trim, 0, y + rise * .47, f + .135, .127, rise * .97, .128);
            for (const q of [-1,1]) {
              beam('paint', trim, V(q * extent * .71,y + rise * .332,f + .133),
                V(0,y + rise * .79,f + .133), .077, .097);
            }
          } else if (rise > .98 && !spanish) {
            const h = Math.min(.58, rise * .329);
            const ventY = y + rise * .41;
            panel('paint', dark, 0, ventY, f + .023, .58, h);
            casing(0, ventY, f + .056, .669, h + .093, .058, .075);
            for (let i = 0; i < 6; i++) box('paint', trim, 0, ventY + (i - 2.5) * h / 6,
              f + .077, .571, .028, .09);
          }
        });
      }
    });
  }

  function downspout(x, z, top, offset = 0) {
    const color = spanish ? 0x88725d : trim;
    const pipe = (a, b) => beam('metal', color, a, b, .081, .084);
    pipe(V(x,top - .39,z + .076), V(x + offset,top - .094,z + .445));
    pipe(V(x,top - .37,z + .076), V(x,.32,z + .076));
    pipe(V(x,.351,z + .076), V(x,.216,z + .226));
    for (const y of [.53, top - .63]) box('metal', color, x, y, z + .075, .108, .048, .108);
  }

  function entry() {
    frame(-2, 0, 0, () => {
      const h = 2.146, y = floor + h * .5;
      const t = spanish ? sash : trim;
      box('paint', dark, 0, y, .035, 1.588, h + .045, .076);
      box('wood', doorTone, 0, y, .083, 1.006, h, .056);
      casing(0, y, .111, 1.631, h + .107, .084, .151, t);
      box('paint', trim, 0, floor + h + .082, .116, 1.763, .098, .178);
      box('metal', 0x948679, 0, floor + .021, .157, 1.672, .047, .184);
      for (const sign of [-1,1]) {
        const x = sign * .636;
        panel('glass', 0x354540, x, y, .086, .226, h, [.49,.55,1.17,1.05]);
        box('paint', t, sign * .51, y, .095, .063, h, .086);
        for (let i = 1; i < 5; i++) box('paint', t, x, floor + h * i / 5, .115, .213, .034, .039);
        for (let row = 0; row < 2; row++) {
          const center = floor + .422 + row * .692;
          panel('paint', doorTone, sign * .215, center, .113, .314, .527, .66);
          casing(sign * .215, center, .131, .364, .581, .039, .044, doorTone);
          panel('wood', doorTone, sign * .215, center, .117, .252, .462, [.85,.8,1.05,1.12]);
        }
      }
      panel('glass', 0x495557, 0, floor + 1.799, .114, .776, .401);
      casing(0, floor + 1.799, .132, .857, .477, .045, .038, doorTone);
      for (const s of [-1, 1]) box('wood', doorTone, s * .137, floor + 1.799, .132, .031, .408, .041);
      box('metal', bronze, .407, floor + 1.036, .135, .073, .267, .053);
      box('metal', 0xbf9962, .383, floor + 1.023, .197, .114, .034, .107);
      box('metal', 0xaf8c57, .407, floor + 1.122, .167, .038, .039, .032);
      lantern(.979, floor + 1.731, .012);
    });
  }

  function garage() {
    frame(5.1, garageFront, 0, () => {
      const top = low ? 3.097 : spanish ? 3.303 : 3.263;
      const w = 5.794, d = 7.963;
      const door = 4.929, height = 2.31, y = .165 + height / 2;
      const wood = spanish || (low && side > 0);
      box(wall, body, 0, (top + .1) * .5, -d * .5, w, top - .1, d, [.77,.8,.84,.82]);
      box('paint', dark, 0, y, .018, door + .121, height + .106, .039);
      box(wood ? 'wood' : 'paint', garageTone, 0, y, .04, door, height, .024, .81);
      for (const s of [-1,1]) {
        box('paint', trim, s * (door * .5 + .078), y, .092, .122, height + .092, .222);
        if (!spanish) box('paint', trim, s * (w * .5 - .047), top * .5, .026, .137, top, .103);
        lantern(s * 2.733, 1.959, .016);
      }
      box('paint', trim, 0, y + height / 2 + .091, .086, door + .251, .186, .204);
      box('paint', trim, 0, y + height / 2 + .196, .112, door + .394, .064, .259);
      const count = wood ? 6 : 4, cell = door / count;
      for (let row = 0; row < 4; row++) {
        const centerY = .165 + height * (row + .5) / 4;
        if (row > 0) panel('paint', dark, 0, centerY - height / 8, .055, door, .016, .61);
        for (let j = 0; j < count; j++) {
          const x = (j + .5) * cell - door * .5;
          if (row === 3) {
            panel('glass', 0x3b4b4c, x, centerY, .063, cell - .123, .337, [.46,.47,1.1,1.06]);
            casing(x, centerY, .085, cell - .058, .409, .049, .075, garageTone);
            const div = wood ? 2 : 3;
            for (let i = 1; i < div; i++) {
              box('paint', garageTone, x + (cell - .14) * (i / div - .5), centerY, .077, .032, .344, .043);
            }
            if (colonial) box('paint', garageTone, x, centerY, .078, cell - .123, .035, .037);
          } else {
            const mat = wood ? 'wood' : 'paint';
            panel('paint', garageTone, x, centerY, .055, cell - .058, .491, [.78,.73,.54,.58]);
            casing(x, centerY, .076, cell - .056, .491, .044, .057, garageTone);
            box(mat, garageTone, x, centerY, .059, cell - .195, .362, .048, [.82,.83,.96,.91]);
          }
        }
      }
      if (wood || craftsman) {
        for (const sign of [-1, 1]) {
          box('metal', dark, sign * .093, 1.014, .12, .029, .179, .068);
          for (const hinge of [.47,1.611]) {
            box('metal', dark, sign * 2.267, hinge, .121, .338, .052, .03);
          }
        }
      }
      const hip = spanish || low || colonial ? 2.112 : 0;
      roof(0, -d * .5, w + .837, d + .84, top, spanish ? 1.25 : low ? 1.081 : 1.541,
        { hip, detail: craftsman ? 'timber' : 'vent' });
      if (spanish || craftsman) {
        // Bracketed trellis above the overhead door.
        box('paint', sash, 0, 2.885, .512, 5.482, .092, .118);
        for (let i = -7; i <= 7; i++) {
          box('paint', sash, i * .354, 2.979, .32, .077, .127, .767);
        }
        for (const q of [-1, 1]) {
          beam('paint', sash, V(q * 2.516,2.566,.054), V(q * 2.516,2.882,.508), .081, .103);
        }
      }
      frame(w / 2, -4.17, HALF_PI, () => {
        windowUnit(1.469, 1.277, 0, 1.742, 1.193, 2, 10, false, true);
        const x = -1.146, color = spanish ? sash : trim;
        box('paint', dark, x, 1.293, .021, 1.076, 2.186, .058);
        box('wood', garageTone, x, 1.28, .051, .95, 2.128, .049);
        casing(x, 1.28, .081, 1.158, 2.308, .091, .142, color);
        panel('blinds', 0x495452, x, 1.785, .088, .756, .846, [.43,.53,.93,.95]);
        casing(x, 1.785, .108, .831, .923, .046, .047, garageTone);
        casing(x, .827, .108, .831, .861, .049, .047, garageTone);
        box('metal', bronze, x + .393, 1.191, .158, .079, .087, .154);
        box('concrete', foundation, x, .179, .437, 1.381, .136, .889);
        lantern(x + .82, 1.962, 0);
        if (spanish) {
          box('stucco', 0xc89c77, 0, .279, .002, d - .452, .268, .048);
          for (let i = -7; i <= 7; i++) {
            box('paint', sash, .152 + i * .539, top - .227, .174, .097, .158, .422);
          }
        }
        downspout(3.873, 0, top);
      });
    });
  }

  function rail(x0, x1, y, z, h, iron) {
    const mat = iron ? 'metal' : 'paint', tint = iron ? dark : trim;
    const w = x1 - x0, center = (x0 + x1) * .5;
    const n = Math.ceil(w / (iron ? .135 : .159));
    for (const f of [.134, h]) box(mat, tint, center, y + f, z, w, iron ? .048 : .074, iron ? .064 : .108);
    for (let i = 1; i < n; i++) {
      const x = x0 + i * w / n, r = iron ? .022 : .047;
      box(mat, tint, x, y + (h + .134) * .5, z, r, h - .13, r);
    }
    for (const x of [x0,x1]) box(mat, tint, x, y + h * .5, z, .085, h + .025, .085);
  }

  function pier(x, z, top) {
    if (colonial || low) {
      const w = colonial ? .249 : .176;
      box('paint', low ? sash : trim, x, (top + floor) * .5, z, w, top - floor, w);
      for (const y of [floor + .095, top - .099]) {
        box('paint', trim, x, y, z, w + .111, .192, w + .111);
        box('paint', trim, x, y + (y < 1 ? .088 : -.088), z, w + .139, .058, w + .139);
      }
      return;
    }
    if (spanish) {
      box('stucco', body, x, (floor + top) * .5, z, .409, top - floor, .427);
      box('stucco', trim, x, floor + .134, z, .494, .279, .519);
      box('stucco', trim, x, top - .61, z, .457, .098, .496);
      return;
    }
    box('brick', brick, x, floor + .413, z, .578, .829, .542);
    box('concrete', foundation, x, floor + .846, z, .667, .116, .663);
    box('paint', trim, x, floor + .955, z, .471, .132, .443);
    box('paint', trim, x, top - .09, z, .398, .16, .401);
    for (let i = 0; i < 4; i++) frame(x, z, i * HALF_PI, () => {
      const a = floor + .969;
      face('paint', trim, [V(-.191,a,.191),V(.191,a,.191),V(.127,top,.127),V(-.127,top,.127)]);
    });
  }

  function arch(x0, x1, z, top) {
    const r = (x1 - x0 - .397) * .5, mid = (x0 + x1) * .5;
    const at = (i, depth) => {
      const t = Math.PI * i / 18;
      return V(mid - r * Math.cos(t), top - .613 + .512 * Math.sin(t), z + depth);
    };
    for (let i = 0; i < 18; i++) {
      const a = at(i,.21), p = at(i + 1,.21), c = at(i,-.21), q = at(i + 1,-.21);
      face('stucco', body, [a,p,V(p.x,top,p.z),V(a.x,top,a.z)]);
      face('stucco', body, [q,c,V(c.x,top,c.z),V(q.x,top,q.z)]);
      face('stucco', trim, [p,a,c,q], .72);
    }
  }

  function porch() {
    const z = colonial ? 1.795 : low ? 1.718 : 2.073;
    const posts = colonial ? [-3.389,-.611] : [-3.263,-.639,1.738];
    const top = spanish ? 3.399 : low ? 3.057 : 3.279;
    const x0 = posts[0] - .326, x1 = posts[posts.length - 1] + .326;
    const mid = (x0 + x1) * .5, w = x1 - x0;
    box('concrete', foundation, mid, (floor + .068) * .5, z / 2, w, floor - .106, z);
    box(spanish ? 'brick' : 'concrete', spanish ? brick : 0xe0d7c4,
      mid, floor - .054, z * .5, w + .119, .108, z + .093);
    const steps = low || spanish ? 2 : 3;
    for (let i = 0; i < steps; i++) {
      const h = floor - i * (floor - .15) / steps;
      box('concrete', foundation, -2, (h + .102) * .5, z + .335 * i + .143, 1.908, h - .127, .371);
      box(spanish ? 'brick' : 'concrete', spanish ? brick : 0xded5c5,
        -2, h - .028, z + .335 * i + .158, 1.987, .056, .374);
    }
    const front = z - .284;
    for (const x of posts) pier(x, front, top - .138);
    if (spanish) {
      for (let i = 0; i < 2; i++) arch(posts[i], posts[i + 1], front, top - .138);
      box('stucco', trim, mid, top - .065, z * .5, w + .203, .241, z + .112);
      box('paint', sash, mid, top + .058, z * .5, w + .191, .145, z + .134);
      for (let i = 0; i <= 12; i++) box('paint', sash, x0 + w * i / 12, top - .105, z + .076, .128, .168, .263);
      rail(x0, x1, top + .13, z - .062, .972, true);
      for (const q of [x0,x1]) frame(q, z - .062, HALF_PI, () => rail(0, z - .062, top + .13, 0, .972, true));
      windowUnit(-1.946, top + .185, 0, 1.688, 2.231, 2, 9);
      windowUnit(.784, 4.137, 0, 1.351, 1.526, 2, 10);
    } else {
      box('paint', trim, mid, top - .181, front, w + .033, .265, .266);
      for (const q of [posts[0], posts[posts.length - 1]]) {
        box('paint', trim, q, top - .184, front * .5, .213, .244, front);
      }
      const extension = tall ? .52 : 2.816;
      const end = z + .278;
      roof(mid, (end - extension) * .5, w + .601, end + extension, top,
        low ? .652 : colonial ? .896 : tall ? .979 : 1.297,
        { detail: colonial ? 'pediment' : 'timber', hip: low ? .963 : 0, setback: .514 });
      if (!colonial && !low) {
        rail(posts[1] + .259, posts[2] - .263, floor, front, .881, false);
        for (const x of [posts[0], posts[2]]) {
          frame(x, front - .249, HALF_PI, () => rail(0, front - .301, floor, 0, .881, false));
        }
      }
    }
  }

  function chimney(height) {
    const x = left - .084, z = -depth * .51;
    const material = spanish ? 'stucco' : 'brick', color = spanish ? body : brick;
    box(material, color, x, 1.697, z, .812, 3.196, 1.718);
    box(material, color, x, height * .5 + 1.517, z, .703, height - 3.034, 1.125);
    box(material, color, x, 3.353, z, .767, .234, 1.379);
    box(material, color, x, height - .154, z, .793, .152, 1.213);
    box('concrete', foundation, x, height, z, .931, .124, 1.326);
    for (const sign of [-1,1]) {
      const flue = z + sign * .294;
      box('brick', 0xb57451, x, height + .181, flue, .327, .239, .354);
      box('metal', dark, x, height + .332, flue, .319, .106, .335);
      box('metal', bronze, x, height + .403, flue, .433, .053, .458);
    }
  }

  function frontWing() {
    const x = -5.967, front = spanish ? (side === 1 ? 1.14 : .596) : craftsman ? 1.106 : .779;
    const w = 4.261, top = eave + (spanish ? .182 : 0);
    const hip = spanish || low ? 1.792 : 0;
    const back = spanish ? 3.537 : low ? 3.602 : 5.241;
    walls(x, front, w, front + back, top, wall, body);
    roof(x, (front - back) * .5, w + .809, front + back + .84, top,
      spanish ? 1.139 : low ? .968 : craftsman ? 1.826 : 1.601,
      { hip, detail: side === -1 ? 'timber' : 'vent' });
    if (!spanish) {
      box('brick', brick, x, .586, front + .019, w + .114, .961, .142);
      box('concrete', foundation, x, 1.045, front + .031, w + .179, .089, .215);
      for (const sign of [-1, 1]) {
        box('brick', brick, x + sign * w * .5, .591, front * .5, .096, .965, front);
        box('concrete', foundation, x + sign * w * .5, 1.045, front * .5, .159, .089, front);
      }
    }
    if (spanish && side < 0) {
      for (const sign of [-1,1]) windowUnit(x + sign * .98, 1.08, front, 1.103, 1.81, 1, 5 + sign);
    } else {
      windowUnit(x, spanish ? .919 : 1.184, front, low ? 3.391 : 2.953, 1.631, low ? 4 : 3, 5);
    }
    if (tall) {
      if (spanish) {
        windowUnit(x, 4.137, front, 2.155, 1.633, 2, 7, true);
        rail(x - 1.303, x + 1.303, 3.986, front + .276, .739, true);
        box('stucco', trim, x, 3.934, front + .152, 2.831, .139, .416);
      } else {
        windowUnit(x, 4.265, front, side === -1 ? 2.49 : 1.874, 1.601, side === -1 ? 3 : 2, 7, side > 0);
        // A small pitched canopy and exposed brackets protect the lower sash.
        roof(x, front - .277, 4.489, 2.052, 3.171, .586, { hip: .722 });
        for (const s of [-1,1]) {
          const p = x + s * 1.766;
          beam('paint', trim, V(p,2.518,front + .031), V(p,3.074,front + .607), .097, .113);
        }
      }
    }
    frame(x - w * .5, front - .199, -HALF_PI, () => downspout(0, 0, top));
  }

  function pavement() {
    function slab(x, z0, width, cols, rows, tone) {
      const dz = (7.2 - z0) / rows, dx = width / cols;
      box('concrete', 0x7c7468, x, .114, (z0 + 7.2) * .5, width, .062, 7.2 - z0);
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const cx = x + (col + .5 - cols * .5) * dx;
          const cz = z0 + (row + .5) * dz;
          box('concrete', tone, cx, .125, cz, dx - .012, .05, dz - .014,
            .911 + noise(index + row * 5, col + side) * .082);
        }
      }
    }
    slab(5.1, garageFront - .017, 5.6, 2, 3, index % 2 ? 0xd2ccbe : 0xd4cec5);
    slab(-2, 1.697, 1.4, 1, 4, 0xdbd4c5);
  }

  function fencing() {
    const stain = index % 2 ? 0xd4c4aa : 0xe1d4bd;
    function run(length, count) {
      const span = length / count;
      for (let i = 0; i < count; i++) {
        const x = span * (i + .5);
        box('wood', stain, x, .932, 0, span - .015, 1.554, .057, .94);
        box('paint', stain, x, 1.692, 0, span, .088, .148);
        for (const y of [.43,1.441]) box('wood', stain, x, y, .051, span, .103, .062, .79);
      }
      for (let i = 0; i <= count; i++) {
        box('paint', stain, span * i, .958, 0, .138, 1.733, .138);
        box('paint', trim, span * i, 1.825, 0, .176, .064, .176);
      }
    }
    frame(-11, -14.331, 0, () => run(22, 11));
    // Only one copy on shared lot lines.
    frame(-11, -.781, HALF_PI, () => run(13.55, 7));
    if (index === (side > 0 ? 4 : 0)) frame(11, -.781, HALF_PI, () => run(13.55, 7));
  }

  const rise = low ? 1.692 : spanish ? 1.777 : colonial ? 2.671 : 2.29;
  const mainHip = low || spanish || colonial && side < 0 ? 3.726 : 0;
  walls(middle, 0, right - left, depth, eave);
  roof(middle, -depth * .5, depth + .922, right - left + .886, eave, rise,
    { turn: true, hip: mainHip, setback: .443 });
  chimney(eave + rise + .497);
  frame(left, 0, -HALF_PI, () => {
    for (const pos of [-2.374, -depth + 2.418]) {
      windowUnit(pos, 1.257, 0, 1.427, 1.479, 2, 18 + Math.floor(pos), false, true);
      if (tall) windowUnit(pos, 4.219, 0, 1.472, 1.538, 2, 22 + Math.floor(pos), false, true);
    }
  });
  if (tall) {
    frame(right, 0, HALF_PI, () => {
      for (let i = 0; i < 3; i++) windowUnit(1.774 + i * 3.336, 4.484, 0, 1.31, 1.362, 2, i + 16, false, true);
    });
  }
  frame(middle, -depth, Math.PI, () => {
    for (let i = -1; i <= 1; i++) {
      windowUnit(i * 3.16, 1.23, 0, 1.861, 1.476, 2, 27 + i, false, true);
      if (tall) windowUnit(i * 3.16, 4.241, 0, 1.517, 1.524, 2, 30 + i, false, true);
    }
  });
  if (colonial) {
    for (const x of [-6.478, -4.213, -1.946, .495]) {
      windowUnit(x, 4.366, 0, 1.148, 1.513, 1, Math.round(16 + x), true);
      if (x !== -1.946) windowUnit(x, 1.216, 0, 1.154, 1.654, 1, Math.round(23 + x), true);
    }
    downspout(left + .095, 0, eave);
  } else {
    frontWing();
    if (craftsman) {
      windowUnit(-1.919, 4.405, 0, 1.498, 1.441, 2, 12);
      windowUnit(.69, 4.259, 0, 1.714, 1.583, 2, 13);
    }
    windowUnit(.585, 1.15, 0, 1.533, 1.519, 2, 14);
  }
  downspout(right - .365, 0, eave);
  entry();
  porch();
  garage();
  pavement();
  fencing();
}

export function addResidences(scene) {
  const materials = surfaces();
  for (const side of [-1, 1]) {
    const b = builder(materials);
    lots[side === -1 ? 0 : 1].forEach((palette, i) => {
      b.frame(side * 15.6, -44 + i * 22, -side * HALF_PI, () => house(b, palette, i, side));
    });
    b.finish(scene, side);
  }
}
