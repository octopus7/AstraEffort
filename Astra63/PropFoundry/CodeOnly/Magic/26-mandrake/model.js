import * as THREE from 'three';

// A bell-mandrake, and the ward jar that was supposed to contain it.
// Sculpt in centimetres. Front is +Z and the mandrake pitches its head back.
export const view = [0.32, 0.30, 1];

const { sin, cos, exp, PI, abs, pow, sqrt } = Math;
const TAU = 2 * PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = value => new THREE.Color(value);
const clamp = x => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => C(a).lerp(C(b), clamp(t));
const bell = x => exp(-x * x);
const polar = (a, r, y) => V(r * sin(a), y, r * cos(a));
const point = p => p.isVector3 ? p.clone() : V(...p);
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

function sampleList(sequence, t, blend = mix) {
  const address = clamp(t) * (sequence.length - 1);
  const i = Math.min(sequence.length - 2, Math.floor(address));
  return blend(sequence[i], sequence[i + 1], address - i);
}

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Bell mandrake • fractured ward jar';
  group.scale.setScalar(.01);
  const parts = [];
  function finish(name, roughness, metalness = 0, emissive = 0) {
    const mat = new THREE.MeshStandardMaterial({
      name, vertexColors: true, roughness, metalness, emissive,
    });
    const batch = { mat, p: [], c: [], uv: [], ix: [], seams: [] };
    parts.push(batch);
    return batch;
  }
  const skin = finish('Honey mandrake • striated peel', .68);
  const throat = finish('Black cherry • inside mouth', .47);
  const soft = finish('Rose tongue', .38);
  const brow = finish('Burnt umber • eyes and furrows', .73);
  const ivory = finish('Milk teeth', .39);
  const tears = finish('Sky blue sap • tear drops', .15, .15, 0x064461);
  const gleam = finish('Dew glints', .25, 0, 0x85988c);
  const green = finish('Folded malachite foliage', .56);
  const ribs = finish('Citron leaf ribs and stems', .61);
  const berry = finish('Lacquer red nightshade fruit', .29);
  const clay = finish('Abyss blue glazed earthenware', .32, .12);
  const chip = finish('Fractures • bisque and shadow', .87);
  const brass = finish('Burnished antique gold', .34, .63);
  const mint = finish('Luminous turquoise ward smoke inlay', .24, .13, 0x087e76);
  const dirt = finish('Dark loam and river pebbles', .92);
  const moss = finish('Velvet club moss', .93);

  // Batch all parametric patches by finish, keeping UV cuts for each surface.
  function grid(batch, nu, nv, sample, flip = false, wrap = false, omit) {
    const { p, c, uv, ix, seams } = batch;
    const base = p.length / 3;
    for (let j = 0; j <= nv; ++j) {
      const start = base + j * (nu + 1);
      for (let i = 0; i <= nu; ++i) {
        const [pos, color] = sample(i / nu, j / nv, i, j);
        const rgb = color.isColor ? color : C(color);
        p.push(pos.x, pos.y, pos.z);
        c.push(rgb.r, rgb.g, rgb.b);
        uv.push(i / nu, j / nv);
        if (i >= nu || j >= nv || (omit && omit(i, j))) continue;
        const a = start + i, b = a + nu + 1;
        if (flip) ix.push(a, b, a + 1, b, b + 1, a + 1);
        else ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
      if (wrap) seams.push([start, start + nu]);
    }
  }
  function blob(batch, center, sizes, color, rotation = [0, 0, 0], nu = 12, nv = 8, shape) {
    const pivot = point(center);
    const e = new THREE.Euler(...rotation);
    grid(batch, nu, nv, (u, v) => {
      const a = TAU * u, b = PI * (v - .5);
      const n = polar(a, cos(b), sin(b));
      const p = n.clone().multiply(V(...sizes));
      if (shape) shape(p, n, a, b);
      const col = typeof color === 'function' ? color(n, a, b) : color;
      return [p.applyEuler(e).add(pivot), col];
    }, false, true);
  }
  // Parallel-transport the radial frame so curled and forked roots have no twist seam.
  function shoot(batch, list, widths, color, segments = 12, sides = 7, relief = 0) {
    const spline = new THREE.CatmullRomCurve3(list.map(point));
    const path = spline.getPoints(segments);
    const frames = [];
    let ax, az;
    grid(batch, sides, segments, (u, t, i, j) => {
      if (i === 0) {
        const tangent = path[Math.min(segments, j + 1)].clone()
          .sub(path[Math.max(0, j - 1)]).normalize();
        if (!ax) ax = abs(tangent.z) > .91 ? V(1) : V(0, 0, 1);
        az = tangent.clone().cross(ax).normalize();
        ax = az.clone().cross(tangent);
        frames.push([ax, az]);
      }
      const angle = TAU * u;
      const n = ax.clone().multiplyScalar(cos(angle)).addScaledVector(az, sin(angle));
      const flute = sin(5 * angle + 6 * t) * .52 + cos(3 * angle - 4 * t) * .48;
      const r = Math.max(.001, sampleList(widths, t)) * (1 + flute * relief);
      const col = typeof color === 'function' ? color(t, n, flute) : color;
      return [path[j].clone().addScaledVector(n, r), col];
    }, false, true);
    if (relief && sides === 15) {
      // Short growth scars and their curled lips wrap around the limb frame.
      const hand = segments === 30;
      const sign = Math.sign(path[0].x);
      const eye = V(.28, hand ? .36 : .86, path[2].z < 0 ? -1 : 1);
      const creases = hand ? [[.274, -.24], [.448, .38], [.67, .23]] :
        [[.174, -.16], [.313, .32], [.362, .22], [.53, -.32]];
      for (let k = 0; k < creases.length; k++) {
        const [t, drift] = creases[k];
        const [x, z] = frames[Math.round(t * segments)];
        const angle = Math.atan2(eye.dot(z), eye.dot(x)) + drift * sign;
        for (let j = 0; j < 2; ++j) {
          const curve = [-1, -.56, -.08, .45, 1].map(f => {
            const a = angle + f * (k === 2 ? .49 : .77);
            const u = t + .011 * j - f * f * .016 + .007 * sin(3 * f + k);
            const p = u * segments, b = Math.floor(p);
            const n = i => frames[i][0].clone().multiplyScalar(cos(a)).addScaledVector(frames[i][1], sin(a));
            const radial = n(b).lerp(n(b + 1), p - b).normalize();
            const flute = sin(5 * a + 6 * u) * .52 + cos(3 * a - 4 * u) * .48;
            const r = sampleList(widths, u) * (1 + flute * relief);
            return spline.getPoint(u).addScaledVector(radial, r + .008);
          });
          shoot(skin, curve, [.013, .081, .108, .073, .009], j ? 0xffbb68 : 0xac4d21, 7, 5);
        }
      }
    }
  }
  const gold = (t, n) => tint(0xb1692a, 0xffdd79, .48 + n.y * .43 + .12 * sin(13 * t));
  const wood = (t, n, f) => {
    const c = tint(0xa94820, 0xf7a84b, .51 + .30 * n.y + .24 * f + .14 * sin(4 * t));
    c.multiplyScalar(.96 + .065 * sin(t * 35 + .7 * f) + .055 * cos(t * 17 + n.z));
    return c.lerp(C(0xba4c21), smooth((t - .71) / .29) * .82);
  };
  const root = (p, w, seg = 20, sides = 12) => shoot(skin, p, w, wood, seg, sides, .105);
  const leafStalk = (t, n) => tint(0x46741b, 0xcbde4b, .38 + n.y * .38 + .17 * t);

  // The head and body are one tapering root. Reserve a rectangular opening in
  // the parameter domain for the concentric sculpted patches around the howl.
  const profile = [3.7, 4.65, 5.32, 5.84, 6.17, 6.52, 6.98, 7.72,
    8.43, 9.03, 9.65, 10.15, 10.43, 10.51, 10.59, 10.62, 10.47, 10.25,
    9.85, 9.36, 8.75, 8.06, 7.10, 5.8, 4.46, 3.34, 2.34, .02];
  const radius = y => sampleList(profile, (y - 18) / 27);
  const tilt = new THREE.Euler(-.116, .108, .117, 'YXZ');
  const head = p => p.clone().sub(V(0, 31, 0)).applyEuler(tilt).add(V(0, 31, .82));
  function peel(a, y, lift = 0) {
    const side = 1 - bell(a * 1.35);
    const corrugation = .51 * sin(a * 7 + .19 * y) + .24 * sin(12 * a - y * .24)
      + .16 * sin(19 * a + sin(y * .7)) + .12 * cos(4 * a + y * .39);
    const cheek = bell((abs(a) - .72) / .29) * bell((y - 32.75) / 2.45);
    const r = radius(y) * (1 + corrugation * (.011 + .069 * side)) + .74 * cheek;
    const p = polar(a, r, y);
    p.z *= .808;
    return head(p.add(polar(a, lift, 0)));
  }
  function bark(a, y) {
    const c = tint(0x984317, 0xf2a64e, smooth((y - 18.8) / 9.8));
    c.lerp(C(0xffc864), .56 * bell((y - 37) / 6));
    c.lerp(C(0x9e531c), .73 * smooth((y - 39.7) / 4.9));
    const blush = bell((abs(a) - .77) / .30) * bell((y - 32.55) / 1.98);
    c.lerp(C(0xf26542), blush * .93);
    c.lerp(C(0xb43b22), .38 * bell((y - 36.44) / 1.32) * bell((abs(a) - .49) / .36));
    const grooves = .07 * cos(19 * a + sin(.76 * y)) + .055 * sin(a * 39 - y * .47)
      + .17 * sin(7 * a + .19 * y) + .055 * cos(4 * y + 1.65 * sin(8 * a));
    return c.multiplyScalar(1 + grooves * (.15 + .85 * (1 - bell(1.4 * a))));
  }
  grid(skin, 96, 54, (u, v) => {
    const a = (u - .5) * TAU, y = 18 + 27 * v;
    return [peel(a, y), bark(a, y)];
  }, false, true, (i, j) => i >= 36 && i < 60 && j >= 10 && j < 37);

  const border = [];
  for (let i = 0; i < 27; i++) border.push([PI / 4, 23 + i * .5]);
  for (let i = 0; i < 24; i++) border.push([(12 - i) * PI / 48, 36.5]);
  for (let i = 0; i < 27; i++) border.push([-PI / 4, 36.5 - i * .5]);
  for (let i = 0; i <= 24; i++) border.push([(i - 12) * PI / 48, 23]);
  function lip(i, scale) {
    const [a, h] = border[i];
    const phi = Math.atan2((h - 29.75) / 6.75, a / (PI / 4));
    const x = cos(phi), y = sin(phi);
    const level = 29.62 + scale * (5.2 * y + x * .28 - .38 * bell(x * 4) * Math.max(0, y));
    const width = scale * 4.41 * x * (1 + .083 * y + .05 * cos(3 * phi + .2));
    return [Math.asin(width / radius(level)), level];
  }
  const apron = [
    [1, 0, 0], [.68, 0, -.02], [.41, .13, .09], [.21, .27, .41],
    [.11, .54, .78], [.035, .67, .92], [0, .58, .85],
  ];
  grid(skin, border.length - 1, apron.length - 1, (u, v, i, j) => {
    const [t, height, warmth] = apron[j], [a, y] = lip(i, 1);
    const b = mix(a, border[i][0], t), level = mix(y, border[i][1], t);
    const color = tint(bark(b, level), j >= 6 ? 0xbc4725 : 0xdd672d, warmth);
    return [peel(b, level, height), color];
  }, false, true);
  const lips = [
    [1, .58, 0xbe4126], [.973, .43, 0x8a2026], [.935, .095, 0x621423],
    [.88, -.65, 0x461427], [.77, -1.6, 0x351329], [.55, -2.7, 0x2e1125],
    [.22, -3.1, 0x271020], [.0001, -3.15, 0x271020],
  ];
  grid(throat, border.length - 1, lips.length - 1, (u, v, i, j) => {
    const [s, d, color] = lips[j], [a, y] = lip(i, s);
    const p = peel(a, y);
    p.add(V(0, 0, d).applyEuler(tilt));
    if (!j) return [peel(a, y, d), color];
    return [p, color];
  }, false, true);

  // Local face coordinates allow the eyelids, cheeks and teeth to follow the pitch.
  const face = (x, y, d = 0) => peel(Math.asin(x / radius(y)), y, d);
  const lineOnFace = (material, points, widths, color, n = 13) =>
    shoot(material, points.map(p => face(...p)), widths, color, n, 8);
  function ovalOnFace(batch, x, y, d, size, col, roll = 0) {
    blob(batch, face(x, y, d), size, col, [-.11, .11 + Math.asin(x / radius(y)), roll + .115]);
  }
  blob(soft, head(V(.29, 26.2, 5.27)), [3.12, 1.53, 1.79],
    n => tint(0xad2442, 0xff7180, .35 + .63 * n.y), [.18, .09, .12], 30, 16,
    (p, n) => { p.y -= .23 * bell(n.x / .14) * Math.max(0, n.y); });
  shoot(soft, [[.4, 27.5, 5.1], [.35, 27.41, 5.82], [.37, 27.22, 6.36]]
    .map(p => head(point(p))), [.015, .108, .015], 0xa92744, 9);
  for (const [x, y, z, w, h, turn] of [
    [-1.76, 33.83, 7.51, .89, .96, -.13], [.14, 34.05, 7.99, .79, .67, .19],
    [2.52, 33.57, 7.64, .53, .73, -.22],
  ]) {
    blob(ivory, head(V(x, y, z)), [w, h, .57], n => tint(0xe8a578, 0xffefbe, .63 - n.y * .43),
      [-.105, x * .06, turn], 14, 12, (p, n) => { p.x *= .9 + n.y * .27; });
  }
  for (const s of [-1, 1]) {
    const lids = (mat, points, w, col) =>
      lineOnFace(mat, points.map(([x, y, d]) => [s * x, y + (s > 0 ? .13 : 0), d]), w, col);
    lids(skin, [[2.03, 36.44, .04], [3.6, 37.13, .09], [5.1, 37.55, .03], [6.9, 37.22, 0]],
      [.01, .5, .48, .02], 0xe99036);
    lids(brow, [[1.94, 36.09, .2], [3.25, 36.4, .35], [5.12, 36.86, .43], [6.48, 36.75, .3], [7.42, 37, .09]],
      [.06, .49, .53, .36, .015], 0x462020);
    lids(brow, [[2.05, 36.12, .27], [3.68, 36.02, .38], [5.46, 35.61, .26], [6.13, 35.13, .06]],
      [.04, .315, .21, .012], 0x622121);
    lids(skin, [[2.63, 35.58, .03], [4.04, 35.41, .19], [5.8, 34.74, .1], [6.92, 34.74, .025]],
      [.022, .36, .32, .01], 0xffab49);
    lids(brow, [[1.32, 39.24, .08], [2.32, 39.39, .25], [3.83, 38.94, .3],
      [5.25, 38.56, .2], [6.09, 38.78, .01]], [.045, .43, .36, .23, .016], 0x82331f);
    lids(skin, [[.97, 38.39, .01], [1.42, 38.02, .08], [1.59, 37.24, .03]],
      [.015, .19, .01], 0xffca67);
    for (const [x, y, size] of [[6.25, 32.42, .246], [7.14, 32.99, .172], [7.61, 32.16, .205], [5.97, 33.25, .125]]) {
      ovalOnFace(skin, s * x, y, .045, [size, size * .74, .075], 0xba4827, s * .25);
    }
    for (const [x, y, size] of [[5.4, 33.51, .201], [6.48, 33.88, .123]]) {
      ovalOnFace(skin, s * x, y, .09, [size * 1.42, size * .68, .08], 0xffdb80, -s * .24);
    }
    // A bead collects at each pinched eye. One side has begun streaming down.
    const eyeWater = [[5.61, 36.05, .29], [6.59, 36.03, .41], [7.08, 35.55, .38],
      [7.34, 34.79, .43]];
    if (s < 0) eyeWater.push([7.62, 33.66, .52], [7.8, 32.72, .51]);
    lids(tears, eyeWater, s < 0 ? [.04, .39, .37, .28, .32, .48] : [.046, .44, .5, .54], 0x5ee0f7);
    const [tx, ty] = s < 0 ? [-7.78, 32.43] : [7.33, 34.68];
    ovalOnFace(tears, tx, ty, .58, [.62, .89, .59],
      n => tint(0x159fdb, 0xadfaff, .54 - n.y * .48), .12 * s);
    ovalOnFace(gleam, tx, ty + .26, 1.105, [.20, .216, .11], 0xfffff4);
    ovalOnFace(gleam, s * 6.62, 36.19, .815, [.28, .12, .105], 0xfffff4, -.28 * s);
  }
  ovalOnFace(skin, -.12, 35.23, .31, [1.43, .93, 1.10],
    n => tint(0xc65b27, 0xffb657, .48 + n.y * .49));
  for (const s of [-1, 1]) ovalOnFace(brow, -.11 + .59 * s, 34.91, 1.14,
    [.263, .135, .102], 0x8d321d, .25 * s);
  for (const [y, w] of [[40.39, 2.48], [41.06, 1.49]]) {
    lineOnFace(skin, [[-w, y, .02], [-.35, y + .28, .05], [w, y + .06, .02]],
      [.01, .115, .01], 0xc47b2b);
  }

  // The shoulders grow sideways into tapering, three-pronged hands.
  root([[6.35, 28.4, 1.54], [10.5, 28.05, 1.4], [14.41, 28.35, 1.73],
    [16.07, 30.30, 2.63], [16.4, 32.9, 3.19], [17.15, 34.98, 3.78], [18, 35.8, 4]],
    [2.44, 1.93, 1.56, 1.44, 1.16, 1.44, .34], 30, 15);
  root([[16.51, 33.6, 3.36], [16.37, 35.45, 3.95], [15.41, 36.6, 4.7],
    [14.6, 37.36, 4.86], [14.85, 38.31, 4.48]], [1, .89, .61, .33, .009], 18, 10);
  root([[16.86, 34.6, 3.54], [17.92, 36.31, 3.85], [17.94, 38.76, 3.3],
    [18.67, 40.13, 3.06], [19.38, 40.55, 3.24]], [1.16, .91, .57, .265, .008], 19, 10);
  root([[16.85, 34.96, 3.67], [18.9, 35.12, 4.23], [20.49, 36.46, 4.24],
    [21.6, 37.29, 4.93], [22.65, 37.09, 5.49]], [1, .95, .49, .25, .009], 18, 10);
  root([[18.6, 35.14, 4.36], [19.93, 34.85, 4.64], [20.9, 34.72, 5.08],
    [21.74, 34.23, 5.36]], [.62, .46, .25, .009], 11, 9);
  root([[-5.45, 27.65, 2.35], [-9.67, 26.28, 2.27], [-13.22, 26.56, 3.18],
    [-15.5, 28.22, 4.89], [-17.02, 30.2, 5.27], [-18.23, 31.6, 5.75],
    [-18.56, 32.42, 5.93]], [2.35, 1.94, 1.47, 1.34, 1.15, 1.47, .44], 30, 15);
  root([[-17.66, 31.11, 5.26], [-17.34, 33.1, 6.04], [-16.46, 34.6, 6.93],
    [-16.72, 35.69, 7.31], [-17.32, 36.04, 7.16]], [1.05, .86, .57, .32, .01], 17, 10);
  root([[-18, 31, 5.65], [-19.27, 32.92, 5.79], [-20.62, 34.78, 5.98],
    [-20.76, 36.13, 5.54], [-21.06, 36.97, 5.13]], [1.04, .96, .62, .28, .009], 17, 10);
  root([[-18.07, 31.48, 5.7], [-20.64, 31.33, 6.12], [-22.73, 32.65, 6.64],
    [-23.92, 32.7, 7.14], [-24.51, 32.17, 7.25]], [1.08, .88, .5, .24, .01], 18, 10);
  root([[-18, 30.93, 5.8], [-19.4, 29.96, 6.49], [-20.41, 29.67, 7.34],
    [-21.48, 29.55, 7.62]], [.86, .62, .32, .01], 12, 9);
  // Forked legs spill over the rim and curl back under it.
  root([[-1.7, 21.69, 3], [-4.62, 22.46, 6.12], [-6.98, 22.87, 10.87],
    [-7.73, 21.56, 14.32], [-8.68, 19.3, 15.16], [-9.55, 16.42, 14.68],
    [-9.47, 14.09, 13.32], [-8.19, 12.86, 12.04], [-7.89, 11.58, 11.44]],
    [3.01, 2.86, 2.27, 1.79, 1.34, .97, .73, .42, .008], 34, 15);
  root([[-8.14, 20, 14.98], [-8.4, 18.52, 15.97], [-7.4, 16.9, 16.12],
    [-6.6, 16.12, 15.81], [-6.34, 14.45, 14.46]], [1, .7, .57, .28, .008], 17, 9);
  root([[-9.45, 16.92, 14.44], [-10.85, 15.25, 13.41], [-11.61, 14.21, 12.79],
    [-12.08, 12.83, 11.4], [-12.73, 12.58, 10.05]], [.78, .63, .39, .26, .01], 17, 9);
  root([[3.21, 22.64, 2.79], [6.97, 22.32, 4.9], [10.05, 22.17, 7.37],
    [12.33, 21.48, 9.32], [14.58, 20.89, 9.34], [15.78, 19.09, 8.71],
    [16.41, 17.2, 7.48], [16.22, 15.88, 6.13], [15.46, 15.45, 5.19]],
    [2.8, 2.75, 2.31, 1.69, 1.28, 1.07, .77, .5, .01], 34, 15);
  root([[15.36, 19.46, 8.85], [15.4, 18, 9.87], [14.89, 16.39, 9.94],
    [13.72, 14.88, 9.49], [13.86, 13.49, 8.37]], [1, .77, .54, .25, .009], 17, 9);
  root([[5.19, 21.34, 4.46], [6.15, 20.8, 8.68], [5.73, 20.15, 11.37],
    [4.15, 19.69, 12.17]], [1.47, .95, .53, .09], 17, 10);
  root([[-3.65, 23.43, -1.79], [-7.43, 21.27, -2.78], [-10.9, 20.53, -3.5],
    [-11.49, 20.04, -6.09], [-11.94, 19.4, -6.89]], [2.41, 2.19, 1.16, .58, .018], 22);
  root([[1.52, 24.39, -1.78], [2.81, 23.17, -5.3], [5.6, 22.24, -8.92],
    [6.91, 21.99, -13.6], [6.8, 20.09, -16.09], [5.68, 16.79, -16.03],
    [5.55, 14.2, -13.49], [5.99, 12.61, -13.2]],
    [2.47, 2.81, 2.15, 1.31, .86, .61, .28, .01], 33, 15);
  root([[6.95, 20.12, -15.78], [8.54, 18.4, -14.79],
    [9.7, 16.4, -13.97], [10.21, 15.94, -13.13]], [.74, .62, .29, .01], 14, 9);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; ++i) {
      const a = s * (1.15 + .324 * i), w = .23 + .39 * abs(sin(i * 8 + s));
      const path = [43.64, 41.9, 40.5, 38.9, 36.1, 32 + 4 * sin(i)].map((y, j) =>
        peel(a + s * (.11 * sin(i + j) + .141 * (j - 4) / 4), y, -.04));
      shoot(skin, path, [.33, w, w * .89, w * .55, w * .22, .007],
        (t, n) => tint(0xb65c23, 0xffc764, .18 + t + n.y * .15), 17, 8);
    }
    for (let i = 0; i < 13; i++) {
      const a = s * (1.05 + ((i * .822) % 2.05)), y = 25.5 + ((i * 5.32 + s) % 12);
      const w = .09 + .068 * abs(sin(i * 13));
      const line = j => [-1, -.55, 0, .54, 1].map(t =>
        peel(a + w * t, y + j + .15 * sin(t * 1.9 + i) + .21 * t * t, .025));
      shoot(brow, line(0), [.007, .082, .135, .08, .006], 0xa84e21, 6, 5);
      shoot(skin, line(-.21), [.012, .114, .14, .08, .01], 0xffc867, 6, 5);
    }
  }
  // Thrown jar. The same profile drives the paint, stepped cracks and repairs.
  const belly = [
    [.01, 1.49, 0x203657], [9.43, 1.49, 0x19233e], [10.12, 2.26, 0x172a50],
    [10.88, 2.75, 0x15405e], [11.67, 3.52, 0x265a78], [12.34, 4.46, 0x234470],
    [12.96, 5.74, 0x293e71], [13.47, 7.22, 0x224574], [13.9, 8.91, 0x224e83],
    [14.22, 10.52, 0x2f5a8f], [14.45, 12.26, 0x337193], [14.53, 13.91, 0x245880],
    [14.54, 14.84, 0x192f54], [14.52, 15.82, 0x13223b], [13.48, 16.1, 0x122337],
    [13.19, 12.26, 0x102133], [11.95, 8.11, 0x0e1827], [.01, 5.48, 0x110f1b],
  ];
  const rim = [
    [14.24, 15.12, 0x182340], [15.43, 15.27, 0x122540], [16, 15.68, 0x215779],
    [16.13, 16.06, 0x327e91], [16.1, 16.4, 0x215078], [16.04, 16.65, 0x12395b],
    [16.13, 17.09, 0x286d89], [16.2, 18.65, 0x34899b], [16.25, 19.01, 0x226681],
    [16.38, 19.4, 0x318499], [16.27, 19.91, 0x51a6ad], [15.85, 20.29, 0x5aa3ac],
    [15.16, 20.43, 0x478ba1], [14.42, 20.34, 0x387b8c], [13.97, 20.08, 0x2b516d],
    [13.76, 19.54, 0x182a42], [13.7, 16.24, 0x17213b], [14.24, 15.12, 0x182340],
  ];
  const chipHeight = (a, y) => {
    const notch = x => Math.max(0, 1 - abs(x));
    return (1.35 * notch((a - .491) / .109) + .89 * notch((a + 1.129) / .089)
      + 1.15 * notch((a - 2.55) / .092)) * smooth((y - 17.86) / 2.24);
  };
  function thrown(batch, profile, resolution = 96) {
    grid(batch, resolution, profile.length - 1, (u, v, i, j) => {
      const a = (u - .5) * TAU;
      const [r, y, hue] = profile[j];
      const damage = chipHeight(a, y);
      const brush = .09 * sin(8 * a + .24 * y) + .075 * sin(16 * a - .38 * y)
        + .035 * sin(41 * a + .8 * sin(3 * y));
      const color = tint(hue, 0xd47d4b, smooth(damage * 1.78)).multiplyScalar(1 + brush);
      return [polar(a, r, y - damage), color];
    }, false, true);
  }
  const gild = (r, y, w, h, n = 96) => {
    const strip = [];
    for (let j = 0; j <= 7; j++) {
      const a = j * TAU / 7;
      strip.push([r + cos(a) * w, y + sin(a) * h, tint(0xc87b2d, 0xffdc83, .48 + sin(a) * .48)]);
    }
    thrown(brass, strip, n);
  };
  thrown(clay, belly);
  thrown(clay, rim, 128);
  thrown(clay, [[8.13, 1.54, 0x273259], [8.35, .45, 0x272648], [8.79, .07, 0x152d53],
    [9.86, 0, 0x224979], [10.46, .29, 0x326489], [10.68, .74, 0x27728b],
    [10.68, 1.22, 0x337b92], [10.48, 1.62, 0x183458], [10.29, 2.13, 0x143353],
    [10.39, 2.38, 0x21466e], [9.8, 2.53, 0x293551], [8.13, 1.54, 0x273259]], 72);
  gild(10.47, 1.73, .22, .218, 72);
  gild(12.13, 4.1, .22, .17);
  gild(14.48, 14.29, .19, .135);
  gild(16.04, 16.18, .23, .222);
  gild(16.26, 19.23, .217, .193, 128);
  const wall = y => {
    for (let i = 2; i <= 13; ++i) {
      const [r0, h0] = belly[i - 1], [r1, h1] = belly[i];
      if (h1 >= y) return mix(r0, r1, (y - h0) / (h1 - h0));
    }
    return 14.5;
  };
  function inset(batch, angle, x, y, halfWidth, halfHeight, layers, baseR) {
    grid(batch, 8, layers.length - 1, (u, v, i, j) => {
      const [scale, depth, hue] = layers[j];
      const a = u * TAU;
      const h = y + halfHeight * sin(a) * scale * (i % 2 ? .825 : 1);
      const theta = angle + (x + halfWidth * cos(a) * scale * (i % 2 ? .825 : 1)) / 14;
      const color = tint(hue, 0xffdfa2, .24 * Math.max(0, sin(a)) * (j === 1 ? 1 : 0));
      return [polar(theta, (baseR || wall(h)) + depth, h), color];
    }, false, true);
  }
  const setting = [[1, -.04, 0x9b5123], [.962, .32, 0xefaa40], [.85, .55, 0xffd776],
    [.787, .38, 0xb76120], [.725, .32, 0x44334b], [.001, .32, 0x1f2236]];
  const front = .055;
  inset(brass, front, 0, 9.31, 4.02, 5.07, setting);
  inset(clay, front, 0, 9.31, 2.97, 3.8, [[1, .34, 0x17304f], [.85, .46, 0x1d4970], [.001, .5, 0x183855]]);
  function mark(a, path, width = .145, depth = .115) {
    for (let i = 1; i < path.length; i++) {
      const [x1, h1] = path[i - 1], [x2, h2] = path[i];
      const excess = width * .94 / Math.hypot(h2 - h1, x2 - x1);
      const points = [-excess, .5, 1 + excess].map(t => {
        const h = mix(h1, h2, t);
        return polar(a + mix(x1, x2, t) / 14, wall(h) + depth, h);
      });
      shoot(mint, points, [width * .98, width, width * .98], 0x6cffe1, 3, 7);
    }
  }
  mark(front, [[0, 6.33], [-1.34, 9.18], [0, 10.86], [1.34, 9.18], [0, 6.33]], .22, .62);
  mark(front, [[-1.86, 10.26], [0, 11.96], [1.86, 10.26]], .165, .59);
  inset(mint, front, 0, 9.01, .53, .93, [[1, .54, 0x22aeac], [.68, .8, 0x5af4e3], [.001, 1.02, 0xd3ffe7]]);
  const runes = [
    [[[-1.41, 11.78], [0, 9.75], [1.41, 11.78]], [[0, 9.78], [0, 6.5]], [[-1.31, 9.07], [0, 7.77], [1.31, 9.07]]],
    [[[-1.15, 10.07], [0, 12], [1.66, 9.48], [0, 6.47], [-1.66, 9.48]], [[0, 10.14], [0, 8.62]]],
    [[[-1.42, 9.87], [0, 11.48], [1.48, 9.86], [0, 8.4], [-1.46, 9.86]], [[0, 8.46], [0, 6.68], [1.29, 7.77]]],
  ];
  for (let i = 0; i < 12; i++) {
    const a = front + i * TAU / 12;
    if (i) {
      for (const path of runes[i % 3]) mark(a, path);
      inset(brass, a + PI / 12, 0, 9.11, .36, .75, setting.slice(0, 3).concat([[.002, .53, 0xffdc92]]));
    }
    if (i !== 1 && i !== 10) inset(brass, a, 0, 17.88, .62, .86,
      [[1, -.02, 0xaf5928], [.85, .18, 0xe79739], [.01, .39, 0xffe18a]], 16.18);
  }
  function fracture(rows) {
    // Dark core, conchoidal terracotta edge, narrow light-catching bevel.
    const offsets = [-1, -.76, .44, .76, 1];
    const colors = [0x72453a, 0x1b1424, 0x201428, 0xce7341, 0xffbd77];
    grid(chip, 4, rows.length - 1, (u, v, i, j) => {
      const [angle, y, width, radial] = rows[j];
      const r = radial || wall(y);
      const a = angle + offsets[i] * width / r;
      const height = y - chipHeight(a, y);
      return [polar(a, r + .062, height + (y > 20.05 ? .066 : 0)), colors[i]];
    }, false);
  }
  function split(a, s) {
    fracture([[a + .003, 15.12, .19, 14.24], [a + .003, 15.27, .21, 15.43],
      [a + .026 * s, 15.68, .22, 16.0], [a + .05 * s, 16.06, .244, 16.13],
      [a + .056 * s, 16.4, .21, 16.1], [a + .071 * s, 16.65, .19, 16.04],
      [a - .011 * s, 17.09, .21, 16.13], [a - .06 * s, 17.86, .25, 16.18],
      [a - .01 * s, 18.65, .27, 16.2], [a - .005 * s, 19.01, .31, 16.25],
      [a, 19.4, .33, 16.38], [a, 19.91, .35, 16.27], [a - .011 * s, 20.29, .39, 15.85],
      [a, 20.43, .33, 15.16], [a + .026 * s, 20.34, .23, 14.42],
      [a + .033 * s, 20.08, .17, 13.97], [a + .039 * s, 19.54, .2, 13.76]]);
    const line = rows => fracture(rows.map(([x, y, w]) => [a + x * s, y, w]));
    line([[-.06, 4.9, .006], [-.078, 5.72, .073], [-.036, 6.23, .12],
      [-.13, 7.29, .145], [-.143, 8.71, .195], [-.055, 9.42, .18], [-.104, 10.39, .19],
      [-.076, 11.18, .19], [-.123, 12.28, .21], [-.019, 13.52, .236],
      [-.025, 14.11, .185], [.008, 14.78, .228], [.005, 15.38, .225]]);
    line([[-.324, 9.76, .01], [-.254, 10.78, .079], [-.218, 10.71, .112],
      [-.168, 11.36, .147], [-.09, 11.18, .158]]);
    line([[.096, 7.24, .008], [.027, 8.06, .09], [.031, 8.57, .11], [-.058, 9.42, .134]]);
  }
  split(.491, 1);
  split(-1.129, -1);
  split(2.55, -1);
  for (const [a, y] of [[.406, 12.87], [.405, 10.07], [-1.02, 8.51], [2.66, 12.12]]) {
    const staple = [[-.76, -.19, -.19], [-.75, -.18, .35], [-.55, -.18, .47],
      [.55, .18, .48], [.73, .19, .3], [.73, .19, -.17]];
    shoot(brass, staple.map(([x, h, r]) => polar(a + x / 14, wall(y + h) + r, y + h)),
      [.15, .18, .184, .184, .18, .15], gold, 12, 7);
  }

  blob(dirt, [0, 18.75, 0], [13.89, 1.79, 13.9], (n, a) =>
    tint(0x372034, 0x744034, .34 + .22 * cos(a * 12 + 22 * n.y) + .21 * n.y), [0, 0, 0], 54, 16);
  for (let i = 0; i < 39; ++i) {
    const a = i * 2.39996, r = 7.1 + (i * 7.714) % 6.27;
    const k = .46 + .68 * abs(sin(9 * i + .43));
    const height = 18.74 + 1.76 * sqrt(1 - (r / 13.9) ** 2);
    const mat = i % 3 ? moss : dirt;
    blob(mat, polar(a, r, height), [k * 1.69, k * .89, k * 1.2], n =>
      mat === moss ? tint(0x356522, 0xacbf32, .26 + n.y * .62) :
        tint(0x452634, 0xa47657, .43 + .36 * n.y), [.08, a, .19 * cos(i)], 8, 5);
  }
  // Cross-sections of the blades run from a folded midrib to wavy, nicked margins.
  // The measured width is along a twisting frame, so a blade can turn back over itself.
  const crown = [-1.43, 42.48, -.61];
  const palettes = [
    [0x0b5344, 0x129355, 0x77c434, 0xcbdf53], [0x10584c, 0x1b9164, 0x47af51, 0x96d557],
    [0x326023, 0x68ad29, 0xadda35, 0xe9e660], [0x094549, 0x087762, 0x2c9a65, 0x7ac84a],
  ];
  function blade(index, list, width, axis, twist, palette, little = false) {
    const spine = new THREE.CatmullRomCurve3(list.map(point));
    const rows = little ? 10 : 22;
    const cols = little ? 6 : 10;
    const [shade, base, tip, hem] = palettes[palette];
    const phase = index * 2.22;
    const row = (t, q, under = false) => {
      const c = spine.getPoint(t);
      const tangent = spine.getTangent(t);
      const side = point(axis).projectOnPlane(tangent).normalize();
      side.applyAxisAngle(tangent, twist * (t - .48) + .22 * sin(7.8 * t + phase));
      const n = side.clone().cross(tangent).normalize();
      const fold = abs(q), edge = fold ** 3;
      const swell = sampleList([.058, .34, .76, .98, 1, .93, .75, .413, .008], t);
      const notch = (q < 0 ? .46 : .74) + .08 * sin(phase);
      const bite = .24 * bell((t - notch) / .027);
      const w = width * swell;
      const wave = sin(t * 23 + phase + q * 2);
      c.addScaledVector(side, q * w * (1 + .087 * wave * edge - bite * edge));
      c.addScaledVector(n, w * (-.36 * fold + .2 * q * q + edge * .144 * wave
        + .046 * fold * sin(23 * t - 5 * fold) - (under ? .047 * (1 - edge) : 0)));
      const hue = tint(shade, base, smooth(3.8 * t));
      hue.lerp(C(tip), smooth(t - .073) * .9 + .17 * fold);
      hue.lerp(C(hem), .54 * edge * (.41 + .59 * t) + .12 * bell(q * 5));
      const stripe = sin(24.5 * t - 5 * fold + phase);
      hue.multiplyScalar((.95 + .106 * stripe + q * .094) * (under ? .68 : 1));
      return [c, hue, n];
    };
    for (const under of [false, true]) {
      grid(green, cols, rows, (u, t) => row(t, u * 2 - 1, under), under);
    }
    const line = (t, q, under = false) => {
      const [p, , n] = row(t, q, under);
      return p.addScaledVector(n, under ? -.021 : .035);
    };
    const rib = Array.from({ length: 13 }, (_, i) => line(i / 13, 0));
    shoot(ribs, rib, [.098 * width, .077 * width, .034 * width, .005], leafStalk,
      little ? 9 : 22, little ? 5 : 7);
    if (little) return;
    const underside = Array.from({ length: 15 }, (_, i) => line(i / 15, 0, true));
    const deepRib = t => tint(0x428235, 0x8fbb42, t);
    shoot(ribs, underside, [.088 * width, .057 * width, .032 * width, .007],
      deepRib, 21, 6);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const t = .195 + k * .185 + .022 * s;
        const branch = [0, .19, .41, .6, .79].map(q => line(t + q * .26 - .056 * q * q, q * s));
        shoot(ribs, branch, [.021 * width, .018 * width, .012 * width, .007],
          (u, n) => tint(0xa4c635, 0x70ad2b, u + .2 * n.z), 5, 5);
        if (index < 8) {
          const low = [0, .22, .43, .63, .79].map(q => line(t + q * .26 - .056 * q * q, q * s, true));
          shoot(ribs, low, [.023 * width, .014 * width, .006], deepRib, 5, 5);
        }
      }
    }
  }
  const leaves = [
    // deep, backlit layer
    [[-4.3, 47, -4.8], [-10, 49.2, -10], [-14, 47.3, -12.3], [-17, 42.8, -12.8], 4.7, [0, .5, -1], .7, 3],
    [[-.3, 47, -6], [2.6, 50.9, -12], [5.9, 49.6, -16.3], [9.3, 43.2, -17.5], 4.3, [-1, -.12, 0], .49, 1],
    [[1, 46.1, -2.7], [8.9, 48.8, -5.6], [15.8, 48.4, -9.4], [20.2, 40.65, -8.11], 4.4, [0, -.51, 1], -.45, 3],
    [[-2.4, 47.6, -3.52], [-4.84, 54.74, -6.24], [-6.33, 60.6, -7.34], [-11.03, 63.2, -9.14], 4.23, [1, -.2, .25], .2, 1],
    // high fan
    [[-.35, 48.2, -.84], [2.93, 56.1, -.73], [7.6, 61.96, -.1], [13.43, 62.83, .83], 4.75, [1, 0, .48], .87, 0],
    [[-4.5, 48.2, .11], [-9.24, 54.48, .52], [-15.47, 56.4, 1.74], [-20.79, 53.65, 1.1], 4.19, [.66, .35, -1], -.96, 0],
    [[1, 46.6, .57], [7.17, 51.4, 1.23], [13.74, 54.38, 2.81], [20.92, 54.64, 3.22], 4.35, [0, -.91, 1], .82, 2],
    // drooping front flounce
    [[-4.87, 45.75, 1.66], [-11.7, 47.21, 4.31], [-16.73, 45.6, 6.18], [-19.97, 40.41, 6.1], 4.06, [0, .81, -1], .81, 1],
    [[.89, 45.76, 2.67], [6.32, 47.31, 5.68], [11.46, 46.28, 7.28], [13.98, 42.28, 8.35], 3.93, [0, -.49, 1], -.67, 0],
    [[-2.29, 46.31, 3.15], [-4.32, 48.85, 7.51], [-7.87, 47.89, 11.3], [-9.82, 44.11, 13.32], 3.45, [.75, .25, .83], -.68, 2],
    [[-1.89, 46.38, .94], [-1.72, 50.39, 4.17], [-.76, 55.17, 6.23], [2.35, 57.64, 8.2], 3.37, [.95, 0, -.4], .85, 1],
  ];
  leaves.forEach(([a, b, c, d, width, axis, twist, palette], i) => {
    blade(i, [crown, a, b, c, d], width, axis, twist, palette);
  });
  for (let j = 0; j < 7; ++j) {
    const a = j * TAU / 7;
    const p = (r, y) => polar(a, r, y).add(V(-1.35, 0, -.49));
    blade(12 + j, [p(1.62, 42.03), p(2.76, 43.22), p(4.54, 44.94), p(6.92, 44.76)],
      1.56, V(cos(a), 0, -sin(a)), .72, 2, true);
  }
  // Whip-like new growth curves out above the fan.
  shoot(ribs, [[-1.6, 44.13, -1.3], [-5.9, 50.27, -1.54], [-11.69, 57.26, -1.98],
    [-16.3, 61.17, -.47], [-17.62, 64.41, .6], [-15.34, 66.22, 1.57],
    [-13.06, 65.55, 1.99], [-12.53, 63.65, 2.2], [-13.79, 62.63, 2.73], [-14.94, 63.29, 2.91]],
    [.47, .57, .46, .39, .32, .23, .105, .006], leafStalk, 46, 8);
  shoot(ribs, [[-1.61, 44, 1.47], [1.31, 48.8, 3.63], [4.66, 52.02, 7.75], [7.45, 51.63, 10.26]],
    [.45, .37, .28, .13], leafStalk, 17, 8);
  const fruits = [[5.02, 49.25, 10.59, 1.46], [7.87, 49.61, 10.26, 1.57], [6.66, 47.78, 12.43, 1.15]];
  fruits.forEach(([x, y, z, r], k) => {
    shoot(ribs, [[6.53, 51.87, 9.52], [x, y + r * 1.35, z], [x, y + .7 * r, z]],
      [.2, .15, .24], leafStalk, 9, 6);
    blob(berry, [x, y, z], [r, r * 1.04, r],
      n => tint(0x941235, 0xff5531, .64 + .53 * n.y), [0, 0, k * .41], 18, 11);
    blob(gleam, [x - .08 * r, y + .56 * r, z + .82 * r], [.17 * r, .12 * r, .06 * r], 0xffdfac);
    blob(ribs, [x, y + .9 * r, z], [.69 * r, .26 * r, .69 * r], 0x78a127, [0, k, 0], 10, 4,
      (p, n, a) => { const f = .84 + .27 * cos(a * 5); p.x *= f; p.z *= f; });
  });
  for (const [i, x, z] of [[0, 4, 8.68], [1, -11.86, 2.7], [2, 9.91, -4.79], [3, -7.32, -9]]) {
    for (const s of [-1, 1]) {
      blade(i + 1, [[x, 19.49, z], [x + s * .51, 21.14, z + .48],
        [x + s * 1.81, 22.64, z + s], [x + s * 2.46, 23.3 + s * .83, z + s * 1.5]],
        .94, [1, 0, -.5], .51, 2, true);
    }
  }

  for (const { mat, p, c, uv, ix, seams } of parts) {
    if (!ix.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    const normal = geo.attributes.normal;
    for (const [a, b] of seams) {
      const n = V().fromBufferAttribute(normal, a).add(V().fromBufferAttribute(normal, b)).normalize();
      normal.setXYZ(a, n.x, n.y, n.z);
      normal.setXYZ(b, n.x, n.y, n.z);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = mat.name;
    group.add(mesh);
  }
  return group;
}
