import * as THREE from 'three';

// 보라색 가시풀 • Three ripening seed spikes above a rosette of hooked leaves.
// Root collar at the origin. Construction units are centimetres.
export const view = [.32, .41, 1];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = c => new THREE.Color(c);
const { abs, PI, sin, cos, min, max } = Math;
const TAU = PI * 2;
const saturate = x => min(1, max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => C(a).lerp(C(b), saturate(t));
const radial = a => V(sin(a), 0, cos(a));
const right = a => V(cos(a), 0, -sin(a));
const at = (p, d, l, e, w) => p.clone().addScaledVector(d, l).addScaledVector(e, w);
const weight = h => saturate(h / 62) ** 1.39;
const sample = (a, t) => {
  const k = saturate(t) * (a.length - 1), i = min(a.length - 2, Math.floor(k));
  return lerp(a[i], a[i + 1], k - i);
};

export function createProp() {
  const group = new THREE.Group();
  group.name = '보라색 가시풀';
  group.scale.setScalar(.01);
  const batches = [];
  function surface(name, roughness, emissive = 0) {
    const material = new THREE.MeshStandardMaterial({ name, roughness, emissive, vertexColors: true });
    const data = { material, p: [], rgb: [], uv: [], wind: [], triangles: [], seams: [] };
    batches.push(data);
    return data;
  }
  const blade = surface('Amethyst leaves • folded lamina and ribs', .53, 0x04010b);
  const thorn = surface('Rose enamel • hooked edges', .4, 0x11000b);
  const stem = surface('Mulberry stems and basal sheaths', .63);
  const husk = surface('Wine-purple spikelet bracts', .46, 0x0f010a);
  const kernel = surface('Luminous amber seeds', .36, 0x9a2704);

  function patch(target, cols, rows, fn, flip = false, close = false) {
    const { p, rgb, uv, wind, triangles, seams } = target;
    const offset = wind.length;
    for (let j = 0; j <= rows; ++j) {
      const start = offset + j * (cols + 1);
      for (let i = 0; i <= cols; ++i) {
        const [q, color, w] = fn(i / cols, j / rows, i, j);
        p.push(q.x, max(0, q.y), q.z);
        rgb.push(color.r, color.g, color.b);
        wind.push(q.y <= .02 ? 0 : saturate(w));
        uv.push(i / cols, j / rows);
        if (i === cols || j === rows) continue;
        const a = start + i, b = a + cols + 1;
        if (flip) triangles.push(a, b, a + 1, a + 1, b, b + 1);
        else triangles.push(a, a + 1, b, a + 1, b + 1, b);
      }
      if (close) seams.push([start, start + cols]);
    }
  }

  // A tapering four- to seven-sided sheath. Width and keel depth vary separately.
  function spur(target, path, axis, widths, depths, palette, w0, w1, facets = 4) {
    let wide, keel;
    patch(target, facets, path.length - 1, (u, v, i, j) => {
      if (i === 0) {
        const along = path[min(j + 1, path.length - 1)].clone()
          .sub(path[max(0, j - 1)]).normalize();
        wide = axis.clone().projectOnPlane(along).normalize();
        keel = along.clone().cross(wide);
      }
      const a = u * TAU;
      const q = at(path[j], wide, widths[j] * cos(a), keel, depths[j] * sin(a));
      const c = C(palette[j]).multiplyScalar(1 + .17 * sin(a) - .08 * cos(a));
      return [q, c, lerp(w0, w1, v)];
    }, false, true);
  }

  // Every leaf is a twisted V in section. The lower skin returns all the
  // way to the upper margin so its silhouette holds up from below.
  function leaf(index, angle, reach, crest, tip, sweep, width, twist, tier) {
    const phase = index * 2.399963;
    const out = radial(angle), lateral = right(angle);
    const p = (r, y, x) => at(V(0, y, 0), out, r * reach, lateral, x * sweep);
    const path = new THREE.CatmullRomCurve3([
      p(.016, 0, 0), p(.113, crest * .43, -.065), p(.378, crest * .835, .25),
      p(.69, crest, .79), p(.9, lerp(crest, tip, .57), 1.05), p(1, tip, 1),
    ]);
    const n = tier === 2 ? 11 : 14;
    const frames = [];
    for (let j = 0; j <= n; ++j) {
      const t = j / n, c = path.getPoint(t), d = path.getTangent(t);
      const b = lateral.clone().projectOnPlane(d).normalize();
      b.applyAxisAngle(d, twist * (.12 + t) + .22 * sin(phase + 7 * t));
      const normal = d.clone().cross(b).normalize();
      const w = width * sample([.15, .48, .86, 1, .927, .7, .46, .217, .001], t);
      const sw = (.61 + .14 * tier + .05 * sin(phase)) * t ** 1.4;
      frames.push({ t, c, d, b, normal, w, sw });
    }
    const tint = .5 + .5 * sin(phase);
    const baseColor = blend(0x201747, 0x381743, tint);
    const mid = blend(0x34238c, 0x921e9c, tint * .78 + tier * .095);
    const fresh = blend(0x7852db, 0xe144a6, .79 * tint);
    function skin(j, q, back) {
      const { t, c, d, b, normal, w, sw } = frames[j];
      const side = abs(q);
      const ripple = sin(18.4 * t + phase + q * 2.6);
      const distance = w * q * (1 + .052 * ripple * side);
      const flute = .29 * side ** 1.5 + .083 * ripple * side;
      const keel = back ? -.224 * (1 - side) : .149 * max(0, 1 - 10 * side);
      const pos = at(c, b, distance, normal, w * (flute + keel))
        .addScaledVector(d, -.17 * w * side ** 2);
      const color = blend(baseColor, mid, 2.52 * t);
      color.lerp(fresh, saturate((t - .295) * 1.06) * .81);
      color.multiplyScalar(.83 + .145 * cos(17 * t - 3 * side + phase) + .12 * q);
      if (back) color.lerp(C(0x37217a), .38);
      if (side < .01) {
        color.lerp(C(back ? 0x7753bd : 0xe379ce), (.25 + .47 * t) * min(1, 3.5 * t));
      }
      if (side >= .999) color.lerp(C(0xf576a7), .12 + t * .67);
      color.lerp(C(0xffbf70), .88 * saturate((t - .9) * 10));
      return [pos, color, sw];
    }
    const lower = [-1, -.55, 0, .55, 1];
    // Integrate narrow parallel veins into the skin so they track every fold.
    patch(blade, 12, n, (u, t, i, j) => {
      const s = Math.sign(i - 6), band = abs(i - 6);
      const w = .32 + .34 * t + .027 * sin(phase + 8 * t);
      const q = [0, .09, w - .067, w, w + .067, .84, 1][band];
      const [pos, color, sw] = skin(j, q * s, false);
      if (band === 3) {
        const relief = sin(t * PI) ** 1.6;
        pos.addScaledVector(frames[j].normal, relief * .041);
        color.lerp(C(0xf989dc), .25 * relief);
      }
      return [pos, color, sw];
    }, true);
    patch(blade, lower.length - 1, n, (u, v, i, j) => skin(j, lower[i], true));
    // Hooked marginal teeth alternate along the left and right margins.
    for (const s of [-1, 1]) {
      const teeth = tier === 2 ? [4, 7] : [4, 7, 10];
      for (const k of teeth) {
        const j = k + ((s + 1) / 2 + index) % 2;
        const { d, b, normal, w, sw } = frames[j];
        const edge = skin(j, s, false)[0];
        const len = width * (.625 + .137 * sin(phase + k) + .04 * tier);
        const pathPoint = (u, v, rise) => at(edge, b, s * u * len, d, v * len).addScaledVector(normal, rise * len);
        const taper = min(w * .46, len * .57);
        spur(thorn, [pathPoint(-.23, -.08, -.037), pathPoint(.29, .02, .09),
          pathPoint(.65, .37, .14), pathPoint(.83, 1.02, .24)],
        d, [taper, .68 * taper, .34 * taper, .004], [.121 * w, .11 * w, .063 * w, .004],
        [0x7134a4, 0xd4449e, 0xff897e, 0xffdd7e], sw, sw + .063);
      }
    }
  }
  // Outward leaves shelter the collar. Each successive flush is more vertical.
  const rosette = [
    [.23, 28.5, 9.9, 4.2, 4.6, 3.32, -.69],
    [.95, 32.8, 13.5, 3.42, -4.12, 3.42, .51],
    [1.62, 34.1, 13.2, 8.09, 4.2, 3.73, -.65],
    [2.31, 29.6, 16, 6.41, -5.38, 3.5, .52],
    [3.13, 27.1, 12.4, 4.5, -4.13, 3.26, -.44],
    [3.9, 29.1, 15.3, 6.8, 6.71, 3.81, -.51],
    [4.82, 30.5, 11.7, 3.13, 4.43, 3.87, .62],
    [5.56, 28.3, 10.9, 5.3, -6.21, 3.44, .83],
    [.54, 21.4, 18, 17.1, -3.72, 3.22, -.71],
    [1.24, 26.7, 21.9, 16.58, 4.26, 3.53, -.88],
    [2.13, 20.3, 21.5, 22.7, 8.86, 3.37, .62],
    [3.07, 20.4, 21.51, 16.1, -5.65, 3.65, -.43],
    [3.72, 25.74, 24.72, 23.04, 5.34, 3.04, -.27],
    [4.6, 27.95, 21.08, 17.45, -4.21, 3.28, .82],
    [5.61, 24.02, 18.62, 12.41, 2.64, 3.38, .26],
    [.088, 14.94, 20.3, 26.88, -4.7, 2.65, .81],
    [1.77, 11.45, 27.5, 34.45, -1.98, 2.21, -.61],
    [3.65, 14.23, 24.41, 31.26, 3.58, 2.2, -.44],
    [4.81, 13.38, 23.15, 27.01, 3.4, 2.53, .7],
  ];
  rosette.forEach((leafData, i) => leaf(i, ...leafData, i < 8 ? 0 : i < 15 ? 1 : 2));

  // Flexible stems stiffen at each node. The mature spike retains the hooked
  // leaf silhouette in its overlapping husks and reveals its burning seeds.
  function spike(points, scale, phase) {
    const path = new THREE.CatmullRomCurve3(points.map(p => V(...p)));
    const strata = 16, frames = path.computeFrenetFrames(strata, false);
    const spline = path.getPoints(strata);
    patch(stem, 8, strata, (u, v, i, j) => {
      const a = TAU * u;
      const r = (.95 - .45 * v + .18 * sin(v * PI) + .12 * cos(6 * PI * v)) * scale;
      const pos = at(spline[j], frames.normals[j], r * cos(a), frames.binormals[j], r * sin(a));
      const hue = blend(0x25174c, 0xa63281, v ** 1.63).multiplyScalar(1 + .15 * cos(3 * a));
      return [pos, hue, weight(spline[j].y)];
    }, false, true);
    for (let i = 0; i < 7; i++) {
      const j = 6 + i;
      const a = i * 2.4 + phase;
      const off = at(V(), frames.normals[j], cos(a), frames.binormals[j], sin(a));
      const up = frames.tangents[j];
      const q = (r, h) => at(spline[j], off, r * scale, up, h * scale);
      const sw = weight(spline[j].y);
      spur(thorn, [q(.36, 0), q(.98, -.06), q(1.59, .39), q(2.01, 1.76)], up,
        [.85, .62, .33, .005].map(x => x * scale), [.48, .31, .15, .005].map(x => x * scale),
        [0x6f2476, 0xcc326f, 0xff7064, 0xffc05e], sw, sw + .052, 5);
    }
    const base = spline[strata];
    const up = frames.tangents[strata].clone().lerp(V(0, 1), .37).normalize();
    const x = V(1, 0, 0).projectOnPlane(up).normalize(), z = x.clone().cross(up);
    const radialAxis = a => at(V(), x, sin(a), z, cos(a));
    const head = (height, radius, a) => at(base, up, height * scale, radialAxis(a), radius * scale)
      .addScaledVector(x, .011 * height * height * sin(phase + .52) * scale);
    const sw = weight(base.y);
    const wind = h => lerp(sw, min(1, sw + .31), saturate((h + 1.5) / 13.8));
    const kernelShape = [[-.74, .51], [.92, 1.52], [3.53, 1.96], [5.93, 1.72],
      [7.75, 1.51], [9.25, 1.08], [10.63, .57], [12.18, .006]];
    patch(kernel, 12, kernelShape.length - 1, (u, t, i, j) => {
      const [h, r] = kernelShape[j];
      const a = u * TAU + phase + t * 1.27;
      const pos = head(h, r * (i % 2 ? .79 : 1), a);
      const c = blend(0xc52c48, 0xff8b1b, t * 1.28).lerp(C(0xffef66), saturate(2.7 * t - 1.65));
      return [pos, c.multiplyScalar(i % 2 ? .73 : 1.19), wind(h)];
    }, false, true);
    for (let row = 0; row < 3; row++) {
      const n = row ? 5 : 4;
      for (let j = 0; j < n; j++) {
        const a = phase + TAU * j / n + 1.83 * row;
        const h = [-1.62, .68, 2.93][row] + .28 * sin(5 * a + phase);
        const r = [4.74, 3.87, 2.78][row] + .36 * cos(a * 7 - phase);
        const height = [4.83, 6.06, 7.35][row] + .69 * sin(a * 6);
        const profile = [head(h, row ? 1.25 : .37, a), head(h + 1.56, 1.93, a + .17),
          head(h + 2.61, 2.29, a + .21), head(h + height * .73, r * .87, a + .22),
          head(h + height, r, a + .45)];
        const w = (1.08 - .105 * row) * scale;
        spur(husk, profile, radialAxis(a + PI / 2), [.59, 1.31, 1.14, .48, .005].map(t => t * w),
          [.47, .79, .57, .31, .005].map(t => t * w),
          [0x47175a, 0x87227b, 0xc72b87, 0xf95278, row === 2 ? 0xffde65 : 0xffaf77],
          wind(h), wind(h + height), 6);
      }
    }
  }
  spike([[0, 0, -.44], [1.4, 12.23, .47], [1.85, 25.03, -1.9], [1.13, 35.37, -2.51],
    [3.23, 43.56, -2.67], [6.26, 50.31, -3.54]], 1, .44);
  spike([[-.42, 0, .27], [-1.87, 12.61, 1.2], [-4.22, 22.62, 2.34], [-7.1, 30.52, 3.63],
    [-12.82, 36.91, 4.79], [-16.46, 40.14, 5.28]], .81, 3.74);
  spike([[1, 0, -1.82], [5.04, 13.57, -3.61], [11.65, 19.56, -3.48], [16.04, 27.28, -.3],
    [18.7, 34.24, 3.06], [21.53, 38.64, 5.59]], .75, 2.04);

  for (const { material, p, rgb, uv, wind, triangles, seams } of batches) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setAttribute('windWeight', new THREE.Float32BufferAttribute(wind, 1));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    const normal = geometry.attributes.normal;
    for (const [a, b] of seams) {
      const average = V().fromBufferAttribute(normal, a).add(V().fromBufferAttribute(normal, b)).normalize();
      normal.setXYZ(a, average.x, average.y, average.z);
      normal.setXYZ(b, average.x, average.y, average.z);
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = material.name;
    group.add(mesh);
  }
  return group;
}
