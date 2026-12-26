import * as THREE from 'three';

// 벽난로 불쏘시개 • Small split billets and dry twigs in a double flax binding.
// Built in centimetres, placed on the lower turns of the cord.
export const view = [.93, .61, 1];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = color => new THREE.Color(color);
const { sin, cos, PI, abs, min, max, sqrt } = Math;
const TAU = 2 * PI;
const clamp = x => min(1, max(0, x));
const blend = (a, b, t) => C(a).lerp(C(b), clamp(t));

function pattern(end) {
  const n = 256, data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = i / n, v = j / n;
      let k;
      if (end) {
        const x = u - .54, y = v - .48;
        const r = Math.hypot(x, y) + .011 * sin(12 * x + 9 * y) + .009 * cos(19 * y);
        const wave = r * 86 + 1.23 * sin(11 * x + 13 * y);
        const crack = abs(x - y * .38 - .012 * sin(29 * y));
        k = 234 - 53 * clamp((sin(wave) - .22) * 1.66) - 58 * clamp(1 - 8 * r)
          - 160 * clamp((.013 + .023 * y - crack) * 86) * clamp((y - .145) * 8);
      } else {
        const p = TAU * v + .061 * sin(TAU * (u + v * 3)) + .027 * sin(TAU * (2 * u - v));
        const flake = clamp((sin(26 * p + .61 * cos(3 * TAU * u)) - .67) * 3);
        k = 186 + 16 * sin(7 * p) + 21 * cos(19 * p + 1.6 * sin(7 * p)) + 12 * sin(41 * p)
          + 9 * cos(87 * p + sin(u * TAU * 6)) - 61 * flake;
      }
      const offset = (i + j * n) * 4;
      data[offset] = min(255, k + 13);
      data[offset + 1] = max(0, k);
      data[offset + 2] = max(0, k - 12);
      data[offset + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, n, n);
  texture.name = end ? 'Wavy end grain and seasoning checks' : 'Fibrous split and bark grain';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function createProp() {
  const group = new THREE.Group();
  group.name = '벽난로 불쏘시개';
  group.scale.setScalar(.01);
  const batches = [];
  function finish(name, map = null, roughness = .8) {
    const material = new THREE.MeshStandardMaterial({ name, vertexColors: true, map, roughness });
    const batch = { material, p: [], c: [], uv: [], idx: [], seams: [] };
    batches.push(batch);
    return batch;
  }
  const wood = finish('Dry hazel bark and cleft pine', pattern(false));
  const face = finish('Fresh golden end grain', pattern(true));
  const rope = finish('Three-ply flax cord', null, .92);
  const bark = finish('Cinnamon twigs and bud scars');
  const curls = finish('Thin curls of shaved sapwood');
  let lowest = Infinity;

  function patch(batch, nu, nv, sample, reverse = false, wrap = false) {
    const { p, c, uv, idx, seams } = batch;
    const base = p.length / 3;
    for (let j = 0; j <= nv; ++j) {
      const start = base + j * (nu + 1);
      for (let i = 0; i <= nu; ++i) {
        const [q, hue, s = i / nu, t = j / nv] = sample(i / nu, j / nv, i, j);
        lowest = min(lowest, q.y);
        p.push(q.x, q.y, q.z);
        c.push(hue.r, hue.g, hue.b);
        uv.push(s, t);
        if (j === nv || i === nu) continue;
        const a = start + i, b = a + nu + 1;
        if (reverse) idx.push(a, b, a + 1, a + 1, b, b + 1);
        else idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
      if (wrap) seams.push([start, start + nu]);
    }
  }
  function tube(batch, points, radius, paint, steps, sides = 6, loop = false) {
    const spline = new THREE.CatmullRomCurve3(points, loop);
    const frames = spline.computeFrenetFrames(steps, loop);
    const centers = spline.getPoints(steps);
    patch(batch, sides, steps, (u, t, i, j) => {
      const a = u * TAU;
      const axis = frames.normals[j].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[j], sin(a));
      const r = typeof radius === 'number' ? radius : radius(t);
      return [centers[j].clone().addScaledVector(axis, r), paint(t, axis)];
    }, false, true);
  }

  // Hexagonal stack, with a few shorter, angular clefts and a crooked end on each billet.
  const pitch = 3.24, side = pitch * sqrt(3) / 2;
  const palette = [0x794129, 0x9b5837, 0xb36d3a, 0x864530, 0x653325];
  const section = [[1, -.52], [1, .5], [.80, .83], [-.6, .86], [-.83, .7],
    [-.91, -.38], [-.58, -.78], [.45, -.91], [.84, -.8]];
  let id = 0;
  function stick(x0, y0, z0, size, len, cut, branch = false) {
    const index = id++;
    const phase = index * 2.39996;
    const turn = phase + .32 * sin(index * 9);
    const dark = palette[index % palette.length];
    const sap = blend(0xd48743, 0xf5c778, .36 + .31 * cos(3.18 * index));
    const count = cut ? section.length : branch ? 7 : 10;
    const outline = [];
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count;
      const r = 1 + .074 * sin(3 * a + phase) + .031 * cos(5 * a - phase);
      const [u, v] = cut ? section[i] : [r * cos(a), r * sin(a)];
      outline.push([u * cos(turn) - v * sin(turn), u * sin(turn) + v * cos(turn)]);
    }
    const center = t => V(x0 + (t - .5) * len,
      y0 + .122 * sin(6 * t + phase) + .38 * sin(phase) * (2 * t - 1) ** 3,
      z0 + .113 * cos(7 * t + phase) - .43 * cos(phase * 2) * (2 * t - 1) ** 3);
    function surface(t, i, factor = 1) {
      const [u, v] = outline[i % count];
      const ease = (t - .5) * 2;
      const scale = size * factor * (1 + .056 * sin(t * 5 + phase) + .053 * ease * cos(phase));
      const rough = .122 * sin(i % count * 19.76 + 7 * phase);
      const slope = .31 * u * sin(phase + t * 3) + .27 * v * cos(2 * phase - t * 3);
      return center(t).add(V(size * (slope + rough) * factor * ease ** 4, scale * u, scale * v));
    }
    const rings = [0, .061, .254, .5, .735, .936, 1];
    const hueAt = (j, t, exposed) => {
      const h = exposed ? C(sap) : C(dark);
      const [u, v] = outline[j % count];
      const up = .09 * u + .09 * v;
      const grain = sin(4.8 * j + phase) * .137 + .109 * cos(11 * t + phase - j * .8);
      const contact = (abs(y0) + abs(z0)) < 4.5 ? .74 : 1;
      return h.multiplyScalar(contact * (.97 + up + grain + .17 * Number(t === 0 || t === 1)));
    };
    for (let i = 0; i < count; i++) {
      const exposed = cut && i !== 2 && i !== 3 && i !== 4;
      patch(wood, 1, rings.length - 1, (u, v, di, j) => {
        const k = i + di, t = rings[j];
        return [surface(t, k), hueAt(k, t, exposed), t * .925 + .162 * index, k / count + .29 * index];
      });
    }
    for (const t of [0, 1]) {
      const sign = t > 0 ? 1 : -1;
      patch(face, count, 4, (u, v, i, j) => {
        const ring = [1, .9, .766, .43, .0001][j];
        const [a, b] = outline[i % count];
        const cap = surface(t, i, ring);
        cap.x += (j === 0 ? 0 : .104 * size) * sign;
        const fill = [cut ? sap : C(dark), cut ? C(0xf2bd71) : blend(dark, 0xc0834c, .46),
          C(0xf7c17d), sap, blend(sap, 0xb06032, .38)][j];
        const bias = cut ? sin(phase) * .129 : 0;
        return [cap, fill, .5 + ring * a * .37 + bias, .5 + ring * b * .37 + .037 * cos(phase)];
      }, t === 0, true);
    }
    if (!cut && !branch && z0 + y0 > 1.5 && index % 2) {
      const t = index % 3 ? .858 : .12;
      const anchor = center(t);
      const dir = V(t > .5 ? 1.43 : -1.43, .72 + y0 * .12, .24 + z0 * .19).normalize();
      const sprout = [0, 1.61, 2.79, 3.68].map((v, j) =>
        anchor.clone().addScaledVector(dir, v).add(V(0, .09 * j * j, sin(j) * .19)));
      tube(bark, sprout, u => .86 - .5 * u, (u, n) => C(dark).multiplyScalar(1 + .28 * n.y), 8, 8);
      const end = sprout[3], tip = end.clone().addScaledVector(dir, .074);
      tube(bark, [end.clone().lerp(sprout[2], .067), end, tip], u => .374 * (1 - u) + .004,
        () => C(0xf6ba73), 3, 8);
    }
  }
  for (let b = -2; b <= 2; ++b) {
    for (let a = -2; a <= 2; ++a) {
      if (abs(a + b) > 2) continue;
      const len = 31.7 + 4.52 * cos(id * 2.146) + 1.39 * sin(5.483 * id);
      const cut = [0, 2, 4, 6, 7, 9, 10, 12, 14, 17].includes(id);
      stick(1.38 * sin(id * 3.77), b * side, (a + b * .5) * pitch,
        1.53 + .09 * cos(id * 1.31), len, cut);
    }
  }
  for (const [y, z, len, x] of [[.93, 4.8, 35.6, .5], [3.74, 0, 39.04, 1.21],
    [-3.7, 3.27, 33.8, -2.02], [1.86, -3.22, 37.3, -1.75], [3.73, 3.22, 36.9, 2.65]]) {
    stick(x, y, z, .455, len, false, true);
  }

  // The binding follows the rounded outer hexagon, not a circular cylinder.
  function bound(x, a, thickness = 1.918) {
    const corner = PI / 3, d = abs(a - Math.round(a / corner) * corner);
    const limit = Math.atan2(thickness * .5, pitch * 2 + thickness * sqrt(3) / 2);
    const r = d < limit ? pitch * 2 * cos(d) + sqrt(thickness ** 2 - (pitch * 2 * sin(d)) ** 2)
      : (side * 2 + thickness) / cos(PI / 6 - d);
    return V(x, r * sin(a), r * cos(a));
  }
  const hemp = (t, n) => blend(0x9f5625, 0xf3c16c, .63 + .21 * n.y + .081 * sin(35 * t));
  for (const sign of [-1, 1]) {
    const x = sign * 6.62;
    for (const lateral of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const path = [];
        for (let i = 0; i < 108; ++i) {
          const a = TAU * i / 108;
          const turn = 17 * a + TAU * j / 3;
          const drift = sin(2 * a + sign) * .148 + cos(5 * a + sign) * .049;
          path.push(bound(x + .415 * lateral + drift + .192 * sin(turn), a, 1.919 + .186 * cos(turn)));
        }
        tube(rope, path, .197, hemp, 108, 5, true);
      }
    }
    const knotAngle = sign > 0 ? .75 : 1.81;
    const at = (dx, da, r) => bound(x + dx, knotAngle + da, r);
    const knot = [
      at(-.2, -.23, 1.99), at(.59, -.124, 2.34), at(.88, -.035, 2.77), at(.68, .069, 2.78),
      at(-.21, .095, 2.31), at(-.92, .013, 2.1), at(-.63, -.078, 2.67),
      at(.08, -.047, 3.07), at(.42, .058, 2.78), at(.11, .25, 2.04),
    ];
    tube(rope, knot, .346, hemp, 30, 8);
    const ends = [
      [at(-.33, -.052, 2.75), at(-1.05, -.12, 2.32), at(-1.4, -.263, 2.03),
        at(-1.98, -.423, 2.09), at(-2.36, -.644, 2.51)],
      [at(.37, .037, 2.56), at(1.04, .12, 2.11), at(2.41, .143, 1.94),
        at(3.53, .048, 1.92), at(4.47, -.059, 2)],
    ];
    for (const strand of ends) {
      tube(rope, strand, t => .291 - .069 * t + .015 * cos(31 * t), hemp, 21, 7);
      const tip = strand[4], axis = tip.clone().sub(strand[3]).normalize();
      for (let j = 0; j < 3; j++) {
        const tuft = tip.clone().addScaledVector(axis, .71 + .24 * cos(j * 2.31));
        tuft.add(V(.253 * (j - 1), .28 * sin(j * 2.4), .36 * cos(j * 2.4)));
        tube(rope, [tip.clone().lerp(strand[3], .16), tip, tuft], t => .148 * (1 - .79 * t),
          (t, n) => hemp(t, n).multiplyScalar(1.16), 4, 5);
      }
    }
  }

  // Paper-thin sapwood shavings tucked under one of the bindings.
  function shaving(start, heading, width, size, turns, hue) {
    const across = V(-sin(heading), 0, cos(heading));
    const forward = V(cos(heading), 0, sin(heading));
    const steps = 28;
    const sample = (u, t) => {
      const a = t * turns;
      const r = size * (1 - t * .63);
      const side = (u - .5) * width * (1 + .091 * sin(18 * t));
      const p = start.clone().addScaledVector(forward, 2.7 * t + sin(a) * r)
        .addScaledVector(across, side + t * .67);
      p.y += size - cos(a) * r + t * .84 + side * (.4 * sin(a + .7));
      return [p, C(hue).multiplyScalar(.87 + .16 * u + .11 * cos(11 * t))];
    };
    for (const back of [false, true]) patch(curls, 3, steps, sample, back);
  }
  shaving(V(-5.96, 6.52, 1.47), .19, 1.34, 1.78, 8.6, 0xf0b76a);
  shaving(V(-5.98, 6.7, 2.77), .46, .88, 1.14, 7.92, 0xffce83);
  shaving(V(7.34, 6.73, -.89), -.25, .95, 1.13, 8.74, 0xeca554);

  for (const { p, c, uv, idx, material, seams } of batches) {
    if (!idx.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const normals = geo.attributes.normal;
    for (const [a, b] of seams) {
      const normal = V().fromBufferAttribute(normals, a).add(V().fromBufferAttribute(normals, b)).normalize();
      normals.setXYZ(a, normal.x, normal.y, normal.z);
      normals.setXYZ(b, normal.x, normal.y, normal.z);
    }
    geo.translate(0, -lowest, 0);
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = material.name;
    group.add(mesh);
  }
  return group;
}
