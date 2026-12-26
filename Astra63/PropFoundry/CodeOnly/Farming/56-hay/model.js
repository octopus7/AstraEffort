import * as THREE from 'three';

// Last light of the harvest
export const view = [0.235, 0.332, 1];

const { sin, cos, PI, sqrt, abs, pow } = Math;
const TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const clamp = x => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const add = (p, d, t = 1) => p.clone().addScaledVector(d, t);
const dir = (a, b) => b.clone().sub(a).normalize();
const curve = points => {
  const c = new THREE.CatmullRomCurve3(points);
  return t => c.getPoint(clamp(t));
};
const tangent = (p, t) => dir(p(clamp(t - .001)), p(clamp(t + .001)));
const between = (a, b) => t => a.clone().lerp(b, t);

export function createProp() {
  const group = new THREE.Group();
  group.name = 'The last sheaf';
  let seed = 56912;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const range = (a, b) => mix(a, b, rnd());
  const palette = new Map();
  function color(h) {
    if (typeof h !== 'number') return h;
    if (!palette.has(h)) palette.set(h, new THREE.Color(h));
    return palette.get(h);
  }
  const tint = (h, s) => color(h).clone().multiplyScalar(s);
  const blend = (a, b, f) => color(a).clone().lerp(color(b), clamp(f));
  const ramp = (stops, x) => {
    const t = clamp(x) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(t));
    return blend(stops[i], stops[i + 1], t - i);
  };

  // One indexed surface batch per finish. Keep split UV seams smooth.
  const batches = [];
  function batch(name, roughness, metalness = 0, doubleSided = false) {
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness, metalness,
      side: doubleSided ? THREE.DoubleSide : THREE.FrontSide
    });
    material.name = name;
    const b = { material, pos: [], col: [], uv: [], index: [], seams: [] };
    batches.push(b);
    return b;
  }
  function vertex(b, p, c, u, v) {
    const C = color(c);
    b.pos.push(p.x, p.y, p.z);
    b.col.push(C.r, C.g, C.b);
    b.uv.push(u, v);
    return b.pos.length / 3 - 1;
  }
  function grid(b, n, m, sample, reverse = false, loop = false) {
    const origin = b.pos.length / 3;
    for (let j = 0; j <= m; j++) {
      for (let i = 0; i <= n; i++) {
        const [p, c] = sample(i / n, j / m, i, j);
        const k = vertex(b, p, c, i / n, j / m);
        if (loop && i === n) b.seams.push([k - n, k]);
        if (!i || !j) continue;
        if (reverse) b.index.push(k - n - 2, k - 1, k - n - 1, k - 1, k, k - n - 1);
        else b.index.push(k - n - 2, k - n - 1, k - 1, k - 1, k - n - 1, k);
      }
    }
    return origin;
  }
  function endCap(b, base, n, center, c, flip) {
    const mid = vertex(b, center, c, .5, .5);
    for (let i = 0; i < n; i++) {
      const p = V().fromArray(b.pos, (base + i) * 3);
      vertex(b, p, c, .5 + .5 * cos(i * TAU / n), .5 + .5 * sin(i * TAU / n));
      const x = mid + 1 + i, y = mid + 1 + (i + 1) % n;
      if (flip) b.index.push(mid, y, x);
      else b.index.push(mid, x, y);
    }
  }
  // Parallel transported sections for crooked stalks, turned wood and chased wire.
  function sweep(b, path, radius, paint, n, m, ref = X, cap = false) {
    let p, axis, side = ref.clone(), bin;
    const start = grid(b, n, m, (u, t, i, j) => {
      if (!i) {
        p = path(t);
        axis = tangent(path, t);
        side.addScaledVector(axis, -axis.dot(side));
        if (side.lengthSq() < .00001) side.copy(Z).cross(axis);
        side.normalize();
        bin = axis.clone().cross(side);
      }
      const a = u * TAU;
      const r = typeof radius === 'function' ? radius(t, a, j) : radius;
      const q = add(p, side, (r[0] ?? r) * cos(a)).addScaledVector(bin, (r[1] ?? r) * sin(a));
      return [q, typeof paint === 'function' ? paint(t, a, j) : paint];
    }, false, true);
    if (cap) {
      endCap(b, start, n, path(0), typeof paint === 'function' ? paint(0, 0, 0) : paint, true);
      endCap(b, start + (n + 1) * m, n, path(1), typeof paint === 'function' ? paint(1, 0, m) : paint, false);
    }
    return start;
  }
  function turned(b, center, axis, profile, segments = 16) {
    const last = profile.length - 1;
    const R = abs(axis.x) > .85 ? Y : X, D = axis.clone().cross(R).normalize();
    const A = D.clone().cross(axis);
    const start = grid(b, segments, last, (u, t, i, j) => {
      const [h, r, c] = profile[j], a = u * TAU;
      return [add(center, axis, h).addScaledVector(A, r * cos(a)).addScaledVector(D, r * sin(a)), c];
    }, false, true);
    for (const j of [0, last])
      endCap(b, start + j * (segments + 1), segments, add(center, axis, profile[j][0]), profile[j][2], !j);
  }

  const husks = batch('Wheat | honeyed husks', .64);
  const straw = batch('Wheat | sun-dried stalks', .76);
  const leaves = batch('Wheat | folded flag leaves', .68, 0, true);
  const velvet = batch('Sash | deep peacock linen', .65, 0, true);
  const piping = batch('Sash | woven marigold braid', .53, .18, true);
  const brass = batch('Scythe | chased antique gold', .31, .66);
  const steel = batch('Scythe | moon blue tempered steel', .27, .70);
  const walnut = batch('Scythe | flame walnut', .43);
  const leather = batch('Scythe | waxed teal leather', .56);
  const jewel = batch('Sunburst | honey garnet', .22, .22);
  const rind = batch('Squash | painted fluted rind', .51);
  const stems = batch('Squash | twisted cork and vines', .72);
  const foliage = batch('Squash | curling sage foliage', .64, 0, true);

  const brassDark = 0x864019, brassMid = 0xd3842d, gold = 0xffbe51, glint = 0xffe5a0;
  const turquoise = 0x138989, darkTeal = 0x073641;

  function collar(center, axis, r, w, n = 16) {
    turned(brass, center, axis, [
      [-w * .5, r * .84, brassDark], [-w * .37, r, brassMid],
      [w * .22, r, gold], [w * .41, r * .95, glint], [w * .5, r * .84, brassMid]
    ], n);
  }

  // Each spikelet is a small faceted, asymmetric teardrop. Some carry a whisker.
  function kernel(p, top, out, size, tone, whisker) {
    const along = dir(p, top);
    const side = out.clone().cross(along).normalize();
    const front = along.clone().cross(side);
    const sections = [.06, .89, 1, .72, .03];
    const ts = [0, .23, .51, .77, 1];
    const cereal = [0x783714, 0xb76518, 0xec9822, 0xffca46, 0xffe996];
    grid(husks, 6, 4, (u, v, i, j) => {
      const a = u * TAU + PI / 6;
      const t = ts[j], r = size * sections[j];
      const q = p.clone().lerp(top, t).addScaledVector(side, r * cos(a))
        .addScaledVector(front, r * (.86 * sin(a) + .31));
      return [q, tint(cereal[j], tone * (.89 + .12 * sin(a) + .08 * cos(a)))];
    }, false, true);
    if (whisker) {
      const a = p.clone().lerp(top, .8).addScaledVector(front, .26 * size);
      const b = add(top, along, whisker).addScaledVector(out, -whisker * .12);
      sweep(husks, between(a, b), t => size * (.128 - .119 * t),
        t => tint(t ? 0xffefaf : 0xf7c45c, tone), 3, 1);
    }
  }
  function ear(base, axis, s, tone, azimuth) {
    const A = axis.clone().cross(Z).normalize();
    const B = axis.clone().cross(A);
    const L = .196 * s;
    sweep(straw, between(base, add(base, axis, L)), t => (.013 - t * .006) * s,
      t => blend(0x975123, 0xf9be46, t), 5, 2, A);
    const offset = range(-.36, .36);
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 3; k++) {
        const a = TAU * k / 3 + offset + azimuth + row * .115;
        const d = A.clone().multiplyScalar(cos(a)).addScaledVector(B, sin(a));
        const z = (.042 * row + .008 * k) * s;
        const start = add(base, axis, z).addScaledVector(d, .004 * s);
        const end = add(start, axis, range(.061, .071) * s)
          .addScaledVector(d, (.036 - row * .003) * s);
        const w = row > 1 && k !== row - 1 ? range(.027, .065) * s : 0;
        kernel(start, end, d, .0205 * s * [1, 1.13, 1, .86][row], tone * range(.89, 1.06), w);
      }
    }
    kernel(add(base, axis, .163 * s), add(base, axis, .233 * s), A, .016 * s, tone, .042 * s);
  }

  // Blades curve around the bundle and fold sharply down the midrib.
  function flag(path, radial, width, hue, droop) {
    const side = radial.clone().cross(Y).normalize();
    const shades = droop ? [0x775119, 0xac7a22, 0xdeb249, 0xffdb77] :
      [0x61401d, 0xb27321, 0xe5ad36, 0xffdd71];
    grid(leaves, 4, 8, (u, t) => {
      const k = u * 2 - 1;
      const w = width * (.012 + pow(sin(PI * pow(t, .81)), .8));
      const twist = .63 * t + hue;
      const p = path(t).addScaledVector(side, k * w * cos(twist))
        .addScaledVector(radial, w * (k * sin(twist) + .36 * (1 - abs(k))));
      const c = blend(ramp(shades, t), 0x95ab47, droop ? .05 : .18 * (1 + sin(hue * 7)));
      return [p, tint(c, (k === 0 ? 1.38 : k > 0 ? 1 : .78) * (.88 + hue * .12))];
    });
  }

  function bunch(base, s, lean, small) {
    const waist = .54;
    const center = y => add(base, Y, s * y).addScaledVector(X, s * lean * y);
    const radial = a => V(cos(a), 0, sin(a));
    const point = (y, d, r) => add(center(y), d, s * r);
    // Shadowed inner bundle, closely fluted in line with the outer straw.
    const profile = [[.005, .245], [.07, .236], [.31, .165], [.48, .13],
      [.54, .125], [.605, .134], [.71, .156], [.78, .161], [.84, .12], [.895, .044]];
    const count = small ? 21 : 29;
    const root = grid(straw, 2 * count, profile.length - 1, (u, t, i, j) => {
      const [y, r] = profile[j], a = u * TAU;
      const c = ramp([0xad651d, 0xc58321, 0x56311b, 0xb76d20, 0x8c3914], t);
      return [point(y, radial(a), r - (i % 2) * .016), tint(c, (i % 2) ? .65 : .83)];
    }, true, true);
    endCap(straw, root, count * 2, center(.005), 0xba792e, false);
    const rows = small ? [1, 6, 11] : [1, 6, 11, 16];
    const offsets = small ? [0, .15, .273] : [0, .112, .213, .305];
    const stalkPaint = [0x9c5825, 0xf7b340, 0xe6a239, 0xac6121, 0x8c4216, 0xb26318, 0xf2aa30, 0xf9c750, 0xe6a239];
    for (let i = 0; i < count; i++) {
      const a = TAU * (i + .5) / count, d = radial(a);
      const L = .93 + .061 * sin(7.72 * i);
      const hue = .8 + .16 * cos(5.84 * i);
      const path = curve([point(.61, d, .119), point(.784, d, .199), point(L, radial(a - .13), .224)]);
      sweep(straw, path, t => .017 * s * (1 - .85 * t * t),
        (t, u) => tint(ramp([0x7d3e1a, 0xd88524, 0xfeb942, 0xffdf71], t),
          hue + .17 * cos(u)), 4, 4);
    }
    for (let layer = 0; layer <= rows.length; layer++) {
      const filler = layer === rows.length;
      const n = filler ? count : rows[layer];
      for (let k = 0; k < n; k++) {
        const a = (k + (filler ? 0 : .38 * layer)) / n * TAU + range(-.06, .06);
        const d = radial(a);
        const f = filler ? 1 : offsets[layer] / .305;
        const flare = filler ? range(.224, .284) : offsets[layer] + range(-.013, .013);
        const foot = f * range(.247, .284);
        const y = filler ? range(.795, .968) :
          1.143 - .173 * f * f + range(-.072, .059) + .026 * sin(a * 3.5);
        const low = range(.0006, .024);
        const z = filler ? .143 : .122 * f;
        const path = curve([
          point(low, radial(a - .1), foot), point(.18, radial(a - .055), foot * .81),
          point(.41, d, z * 1.105), point(waist, d, z),
          point(.68, d, z + (flare - z) * .25), point(y, d, flare)
        ]);
        const h = range(.80, 1.09), w = (filler ? .019 : .016) * range(.88, 1.22) * s;
        const first = sweep(straw, path, t => w * (1.2 - .49 * t),
          (t, u) => tint(ramp(stalkPaint, t), h * (1 + .19 * cos(u * 2))), 5, 8);
        endCap(straw, first, 5, path(0), 0xffd97b, true);
        if (!filler) {
          const axis = tangent(path, 1);
          axis.addScaledVector(d, range(-.07, .16)).normalize();
          ear(path(1), axis, s * range(.91, 1.13), range(.83, 1.07), a * .5);
        } else {
          const droop = k % 3 === 0;
          const tip = droop ? range(.74, .91) : range(.94, 1.149);
          const end = radial(a + range(-.26, .26));
          const p = curve([
            point(.56, d, .14), point(.715, d, .21),
            point(droop ? .851 : mix(.72, tip, .53), d, droop ? .294 : .263),
            point(droop ? .856 : mix(.72, tip, .77), d, droop ? .361 : .297),
            point(tip, end, droop ? range(.371, .43) : range(.315, .40))
          ]);
          flag(p, d, s * range(.022, .043), range(-.83, .6), droop);
        }
      }
    }
    return { center, s };
  }

  function giltLeaf(a, b, normal, width, height, roll = 0) {
    const L = dir(a, b), A = normal.clone().cross(L).normalize(), B = L.clone().cross(A);
    const w = [.03, .85, 1, .63, .016];
    grid(brass, 4, 4, (u, t, i, j) => {
      const s = w[j], ang = u * TAU;
      const p = a.clone().lerp(b, t)
        .addScaledVector(A, (s * cos(ang) + roll * sin(PI * t)) * width)
        .addScaledVector(B, s * (sin(ang) + .28) * height);
      return [p, j === 1 && i === 1 ?
        glint : tint([brassDark, gold, gold, glint, brassMid][j], .87 + .15 * sin(ang + .71))];
    }, false, true);
  }

  function sunburst(center, normal, r, stone) {
    const A = Y.clone().cross(normal).normalize(), B = normal.clone().cross(A);
    const p = (x, y, h) => add(center, normal, r * h).addScaledVector(A, r * x).addScaledVector(B, r * y);
    turned(brass, center, normal, [
      [-.11 * r, .64 * r, brassDark], [.02 * r, .86 * r, brassMid],
      [.15 * r, .79 * r, gold], [.16 * r, .70 * r, brassDark]
    ], 24);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      const d = i % 3 ? .93 : 1.18;
      giltLeaf(p(.43 * cos(a), .43 * sin(a), .18),
        p(d * cos(a), d * sin(a), .19), normal, .166 * r, .105 * r, .18);
    }
    collar(p(0, 0, .226), normal, .585 * r, .28 * r);
    turned(jewel, p(0, 0, .34), normal, [
      [-.04 * r, .485 * r, stone[0]], [.08 * r, .44 * r, stone[1]],
      [.184 * r, .31 * r, stone[2]], [.22 * r, .165 * r, stone[3]]
    ], 10);
  }

  function tiedSash(bundle) {
    const { center } = bundle;
    const tieColor = [0x05272e, 0x157879, 0x209792, 0x10535a, 0x15686a, 0x28a499, 0x073541];
    const cloth = (a, v, lift = 0) => {
      const h = .54 + (v - .5) * .136 + .011 * sin(a + .6) + .008 * sin(2 * a);
      const r = .171 + .016 * pow(abs(2 * v - 1), 2) + .004 * sin(12 * v + a) + lift;
      return add(center(h), V(cos(a), 0, sin(a)), r);
    };
    grid(velvet, 36, 12, (u, v) => [
      cloth(u * TAU, v), tint(ramp(tieColor, v), 1 + .08 * sin(14 * u + v))
    ], true, true);
    for (const v of [.085, .914]) {
      grid(piping, 36, 1, (u, f) => [cloth(u * TAU, v + .039 * (f - .5), .0018), f ? gold : 0xf2b34c], true, true);
    }
    const brooch = add(center(.55), V(.034, -.005, .212));
    const offset = (x, y, z) => add(brooch, V(x, y, z));
    // A continuous fold around each wing, darkening inside the loop.
    for (const sign of [-1, 1]) {
      const left = sign === -1;
      const length = left ? .242 : .214;
      const h = left ? .092 : .063;
      const loop = curve([
        offset(0, .008, .003), offset(sign * length * .49, h * .52, .034),
        offset(sign * length * .946, h, .018), offset(sign * length * 1.04, h - .008, -.029),
        offset(sign * length * .887, h - .04, -.085), offset(sign * length * .56, .004, -.087),
        offset(.015 * sign, -.004, -.03)
      ]);
      const bow = (t, u, extra = 0) => {
        const k = u * 2 - 1, w = .033 + .054 * sin(t * PI);
        const a = dir(loop(clamp(t - .005)), loop(clamp(t + .005)));
        const fold = (.014 * cos(k * PI * 1.53 + t) + .008 * k) * (.9 - .51 * sin(t * PI));
        const c = add(loop(t), Y, w * k);
        c.x -= sign * w * k * mix(.22, .46, t);
        return c.addScaledVector(a.cross(Y).normalize(), sign * (fold + extra));
      };
      const silk = [0x0e4a54, 0x189388, 0x0b7079, 0x07323c, 0x106566, 0x1d9d8d, 0x0b5b62];
      grid(velvet, 20, 12, (t, u) => [bow(t, u),
        tint(ramp(silk, u), .28 + .89 * sin(clamp(t * 1.55) * PI))], left);
      for (const k of [.068, .93]) {
        grid(piping, 20, 1, (t, v) => [bow(t, k + .049 * (v - .5), .0022),
          tint(gold, .38 + .69 * sin(clamp(t * 1.5) * PI))], left);
      }
      const tailPath = curve(left ? [
        offset(-.012, -.01, -.01), offset(-.10, -.09, .007), offset(-.112, -.18, .048),
        offset(-.165, -.27, .062), offset(-.227, -.34, .06)
      ] : [
        offset(.024, -.023, -.01), offset(.049, -.119, .029),
        offset(.103, -.206, .058), offset(.095, -.285, .097)
      ]);
      const tail = (u, t, extra = 0) => {
        const k = 2 * u - 1;
        const v = t - pow(t, 6) * (.14 * (1 - abs(k)) + .044 * k * sign);
        const w = .033 + .024 * t + .017 * sin(PI * t);
        const p = tailPath(v);
        p.x += w * k;
        p.y += w * k * sign * .39;
        p.z += .011 * cos(k * PI * 1.37 + t * 4) - .016 * k * sign + extra;
        return p;
      };
      grid(velvet, 10, 14, (u, t) => [tail(u, t),
        tint(ramp(silk, u), .3 + .68 * smooth(clamp(t * 2)))], true);
      for (const k of [.077, .921]) {
        grid(piping, 1, 14, (u, t) => [tail(k + .032 * (u - .5), t, .0017), tint(gold, .41 + t * .64)], true);
      }
    }
    sunburst(add(brooch, Z, .021), Z, .076, [0x74220e, 0xcd380e, 0xff711d, 0xffc957]);
  }

  function boundCord({ center, s }) {
    for (let i = -1; i <= 1; i++) {
      const base = u => {
        const a = u * TAU;
        return center(.533 + .051 * i + .021 * i * cos(a + .8)).addScaledVector(
          V(cos(a), 0, sin(a)), s * (.176 + .003 * i * i));
      };
      sweep(walnut, base, .024 * s, (t, a) => tint(0xa6401d, .82 + .3 * cos(4 * a + t * TAU * 13)), 8, 44, Y);
      for (let j = 0; j < 2; j++) {
        const thread = t => {
          const a = t * TAU, b = a * 13 + PI * j;
          return base(t).addScaledVector(V(cos(a) * cos(b), sin(b), sin(a) * cos(b)), .0205 * s);
        };
        sweep(straw, thread, .011 * s, j ? 0xffba48 : 0xe9852d, 4, 90, Y);
      }
    }
  }

  function harvestBlade() {
    // The offset between these two cubics creates a long hooked cutting edge.
    const heel = V(.588, 1.39, -.235);
    const tip = V(-1.032, 1.045, -.098);
    const edge = new THREE.CubicBezierCurve3(heel, V(.004, 1.619, -.231), V(-.542, 1.544, -.17), tip);
    const spine = new THREE.CubicBezierCurve3(V(.588, 1.665, -.235),
      V(-.109, 1.946, -.231), V(-.815, 1.663, -.155), tip);
    const bands = [0, .035, .293, .354, .385, .411, .66, .868, .935, .975, 1];
    const relief = [.0002, .004, .021, .028, .026, .022, .028, .031, .031, .027, .019];
    const face = (u, v, sign, extra = 0, thick = .029) =>
      edge.getPoint(u).lerp(spine.getPoint(u), v).addScaledVector(Z, sign * (extra + thick * sqrt(1 - u)));
    const colors = [0xe2fdff, 0xffffff, 0xaedcef, 0xe4fbff, 0x42637a, 0x183b56,
      0x36657c, 0x1d3e58, 0x274a59, 0x9bcece, 0xd6e8d6];
    for (const side of [1, -1]) {
      const N = V(0, 0, side);
      grid(steel, 38, bands.length - 1, (u, y, i, j) => {
        const v = bands[j], a = u * 9 + v * .91;
        const flash = pow(.5 + .5 * cos(2 * a), 12);
        const light = .76 + .24 * cos(1.9 * a) + .44 * flash + .09 * sin(a * 5);
        const c = blend(colors[j], 0xa4eaf5, (j <= 3 ? 0 : .17) * flash);
        return [face(u * .9998, v, side, 0, relief[j]), tint(c, j <= 3 ? .94 + .32 * light : light)];
      }, side > 0);
      const goldTrack = (v, w, limit) => {
        grid(brass, 30, 3, (t, f, i, j) => {
          const u = limit * t;
          return [face(u, v + (f - .5) * w * (1 - .99 * t * t), side,
            -.0003 + .003 * sin(f * PI), v > .5 ? .031 : .023),
            [brassDark, gold, glint, brassMid][j]];
        }, side > 0);
      };
      goldTrack(.916, .052, .929);
      goldTrack(.441, .019, .811);
      // Repoussé frond set into each face of the fuller.
      const line = u => .635 + .051 * sin(11 * u);
      const frond = u => face(u, line(u), side, .0008, .027);
      sweep(brass, t => frond(mix(.017, .575, t)), t => .006 * (1 - .85 * t), gold, 6, 25, Y);
      for (let j = 0; j < 6; j++) {
        for (const d of [-1, 1]) {
          const u = .067 + j * .070 + .012 * d;
          const length = (.072 - .0035 * j);
          giltLeaf(frond(u), face(u + length, line(u + length) + .132 * d, side, .0006, d < 0 ? .025 : .029),
            N, (.0176 - .00167 * j), .0055, .48 * d);
        }
      }
      giltLeaf(frond(.46), face(.584, line(.584), side, .0006, .027), N, .012, .005, -.22);
      for (let i = 0; i < 3; i++) {
        const u = .614 + .061 * i;
        const c = face(u, .674, side, .0038);
        turned(brass, c, N, [[-.004, .012 - .0026 * i, brassMid], [.0024, .01 - .0026 * i, glint]], 4);
      }
    }
    grid(steel, 38, 1, (u, v) => [face(u * .9998, 1, v * 2 - 1, 0, .019),
      v ? 0xaacbcc : 0x638a9c]);
    grid(steel, 1, bands.length - 1, (u, y, i, j) => [
      face(0, bands[j], u * 2 - 1, 0, relief[j]), colors[j]
    ], true);
  }

  function snath() {
    const p = curve([V(.197, .027, -.195), V(.30, .46, -.23), V(.505, .807, -.257),
      V(.589, 1.017, -.262), V(.555, 1.274, -.246), V(.589, 1.54, -.235), V(.600, 1.714, -.23)]);
    const wood = (t, a) => {
      const grain = a * 6 + .8 * sin(t * 15 + .9 * cos(a));
      const stripe = .50 + .30 * cos(grain) + .18 * sin(grain * 2 - t * 3);
      return tint(blend(0x491c14, 0xce6829, stripe), .86 + .15 * sin(26 * t));
    };
    sweep(walnut, p, t => .039 + .008 * sin(t * PI * 4) + .012 * pow(t, 3) + .021 * (1 - t),
      wood, 24, 37, X, true);
    const cuff = (t, r, w) => collar(p(t), tangent(p, t), r, w);
    cuff(.012, .071, .061);
    cuff(.331, .056, .035);
    cuff(.504, .06, .035);
    // Wrapped leather on the oak and the short projecting grip.
    function grip(path, R, coils, ref) {
      sweep(leather, path, R * .973, darkTeal, 14, 8, ref);
      for (let j = 0; j < coils; j++) {
        grid(leather, 13, 4, (u, f, i, k) => {
          const a = u * TAU;
          const t = (j + f + .21 * cos(a)) / coils;
          const P = path(t), normal = tangent(path, clamp(t));
          const B = normal.clone().cross(ref).normalize(), A = B.clone().cross(normal);
          const r = R * [.96, 1.02, 1.043, 1.04, .97][k];
          return [P.addScaledVector(A, r * cos(a)).addScaledVector(B, r * sin(a)),
            tint([0x042f38, 0x124f56, turquoise, 0x29aaa1, 0x093e48][k], .76 + .06 * cos(j))];
        }, false, true);
      }
      for (const t of [0, 1]) collar(path(t), tangent(path, t), R * 1.125, .029);
    }
    grip(t => p(mix(.337, .501, t)), .056, 7, X);
    const peg = p(.611);
    collar(peg, tangent(p, .611), .068, .103);
    for (const t of [.577, .646]) cuff(t, .056, .021);
    const side = V(.9, .30, .57).normalize();
    const at = d => add(peg, side, d);
    turned(walnut, peg, side, [
      [.031, .053, 0x5c2116], [.074, .055, 0xb25322], [.1, .03, 0x813720],
      [.145, .037, 0xc56329], [.297, .035, 0x812e13], [.332, .056, 0xc36c35],
      [.359, .052, 0x993917], [.371, .036, 0x702211]
    ]);
    collar(at(.069), side, .059, .031);
    grip(between(at(.116), at(.314)), .045, 5, Y);
    collar(at(.353), side, .060, .034);
    turned(brass, at(.368), side, [
      [0, .036, brassDark], [.011, .028, gold], [.014, .019, glint]
    ], 10);
    // Split ferrule and sun fastener on the blade joint.
    cuff(.77, .057, .021);
    cuff(.792, .062, .042);
    const jointAxis = dir(p(.81), p(1));
    const socket = V(.586, 1.536, -.235);
    turned(brass, socket, jointAxis, [
      [-.163, .051, brassDark], [-.152, .066, gold], [-.138, .071, glint],
      [-.124, .063, brassMid], [-.085, .07, brassDark], [0, .078, 0xcf7d27],
      [.081, .068, 0xb75d22], [.108, .066, brassDark], [.124, .076, gold],
      [.147, .073, glint], [.158, .049, brassMid], [.189, .032, gold], [.195, .017, glint]
    ], 18);
    for (const sign of [-1, 1]) {
      const norm = V(0, 0, sign);
      const boss = add(socket, norm, .078);
      sunburst(boss, norm, .122, [0x052d3f, 0x047977, 0x17c4b0, 0x8cffe1]);
    }
  }

  function vineLeaf(origin, direction, size, hue) {
    const D = direction.clone().normalize();
    const A = Y.clone().cross(D).normalize();
    const N = D.clone().cross(A).normalize();
    const half = [[.014, .005], [.235, -.119], [.228, -.069], [.414, -.085], [.388, -.019],
      [.557, .06], [.430, .11], [.410, .186], [.559, .236], [.541, .29],
      [.68, .425], [.519, .417], [.528, .51], [.402, .476], [.292, .499],
      [.333, .636], [.247, .613], [.20, .753], [.145, .72], [0, 1]];
    const count = half.length - 1;
    const pos = (x, y, lift = 0) => {
      const bend = .18 * y - .49 * y * y + .055 * sin(y * 6) - x * x * .249 + .061 * x;
      return add(origin, D, size * y).addScaledVector(A, size * x)
        .addScaledVector(N, size * (bend + lift));
    };
    const paint = [0x112e27, 0x244e33, 0x357334, 0x91a633];
    grid(foliage, 2 * count, 5, (u, t, i) => {
      const k = count - abs(i - count), [x, y] = half[k];
      const vein = (k === count || k === 10 || k === 5) ? 1 : 0;
      const f = .012 + t * .988;
      return [pos((i > count ? -x : x) * f, y * f, (.028 * vein + .017 * sin(14 * u)) * sin(PI * t)),
        tint(ramp(paint, t), hue * (.85 + .13 * sin(4.7 * i) + .20 * vein))];
    });
    for (const [x, y] of [[0, 1], [.68, .425], [-.68, .425], [.557, .06], [-.557, .06]]) {
      sweep(stems, t => pos(x * t, y * t, .032 * sin(t * PI) + .008),
        t => (.014 - .012 * t) * size, t => blend(0xe7c66a, 0x92b545, t), 4, 6, N);
    }
  }

  function pumpkin(o, R, H, lobes, type, tilt) {
    const sections = [
      [.008, .075], [.172, .036], [.31, .009], [.477, .006], [.653, .05],
      [.84, .152], [.955, .293], [.997, .462], [.988, .597], [.949, .736],
      [.88, .836], [.776, .924], [.65, .98], [.535, .998], [.406, .985],
      [.286, .94], [.16, .853], [.06, .823], [.005, .822]
    ];
    const basePaint = [
      [0x70211d, 0x9e2712, 0xd7380b, 0xf05c0b, 0xff8e1a, 0xffba36, 0x962a0e],
      [0x8b4b25, 0xb5682e, 0xe89743, 0xffb95b, 0xfcd382, 0xffe6a8, 0xab692d],
      [0x0e2e2e, 0x143f3b, 0x23604d, 0x38785c, 0x4b936d, 0x7faa69, 0x354e27]
    ][type];
    const valley = [0x992512, 0xa65e25, 0x152d2d][type];
    const phase = range(0, TAU);
    const gain = Array.from({ length: lobes }, () => range(.85, 1.07));
    const steps = type === 2 ? 12 : 16;
    const segmentCount = lobes * steps;
    const base = grid(rind, segmentCount, sections.length - 1, (u, t, i, j) => {
      const [r, h] = sections[j];
      const a = u * TAU + phase + .157 * sin(3 * t + .8) + .034 * sin(u * TAU * 3 + t);
      const f = i % steps / steps;
      const lobe = .5 + .5 * cos(TAU * f);
      const groove = lobe * lobe * .76 + .24 * lobe;
      const radius = R * r * (1 - groove * (.099 + .117 * (1 - r))) *
        (1 + .021 * sin(3 * a - t) + .022 * cos(a * 5 + .37));
      const y = H * (h - .052 * groove * smooth(clamp(2.2 * h - .89))
        + .018 * sin(a * 3 + t) * r * h + .021 * cos(a + phase) * r * h);
      const p = add(o, V(radius * cos(a) + tilt * h * R, y, -radius * sin(a) * (type === 2 ? .96 : .90)));
      const exposure = .17 * r + (j < 13 ? h * .75 : .86 + .14 * (j - 13) / 5 - .17 * r);
      const flank = i % steps;
      const lobeIndex = Math.floor(i / steps) % lobes;
      const drift = sin((lobeIndex + 1) * 31.2);
      const stroke = clamp(1 - abs(t - .54 - .11 * drift) * 3.7);
      const streak = flank === 5 || flank === 12 ? (.085 + .11 * stroke) * (.79 + .21 * sin(a + 2 * j)) :
        flank === 4 || flank === 11 ? -.064 * stroke : .027 * sin(7 * f + j * .56);
      const rim = blend(ramp(basePaint, exposure), valley, .76 * groove);
      const stripe = type === 2 ? .57 * pow(.5 + .5 * cos(2 * TAU * f + .34), 5) * (.3 + .7 * h) : 0;
      const col = blend(rim, 0xdcd477, stripe);
      const variation = f ? gain[lobeIndex] : .96;
      return [p, tint(col, variation + streak + .037 * sin(i * .73 + t * 4))];
    }, false, true);
    endCap(rind, base, segmentCount, add(o, Y, .075 * H), valley, true);
    const center = add(o, V(tilt * R, H * .827, 0));
    endCap(rind, base + (segmentCount + 1) * (sections.length - 1), segmentCount, center, valley, false);
    // A five fluted cork stem with a pale sawn end.
    const sign = type === 1 ? -1 : 1;
    const stem = curve([add(center, Y, -.044 * R), add(center, V(0, .185, .03), R),
      add(center, V(.052 * sign, .361, -.041), R),
      add(center, V(.184 * sign, .489, -.052), R),
      add(center, V(.199 * sign, .592, .01), R)]);
    const cork = [0x45341d, 0x7c631f, 0x999031, 0x766125, 0x7b6326, 0xb68d3e, 0x60431e];
    const radii = [.295, .321, .192, .144, .126, .112, .112, .121, .119, .119, .135, .146, .126];
    const bottom = sweep(stems, stem,
      (t, a, j) => R * radii[j] * (1 + (.34 - .23 * t) * cos(5 * a - 4 * t)),
      (t, a) => tint(ramp(cork, t), .86 + .35 * cos(5 * a - 4 * t)), 20, 12);
    endCap(stems, bottom + 21 * 12, 20, stem(1), 0xecc474, false);
    const axis = tangent(stem, 1);
    turned(stems, stem(1), axis, [[0, .087 * R, 0x844e21], [.004 * R, .06 * R, 0xbc8837]], 10);
    const twist = V(.96 * sign, 0, .17).normalize();
    const basis = Y.clone().cross(twist).normalize();
    const sprout = add(stem(.53), twist, .63 * R).addScaledVector(Y, .214 * R);
    const climb = curve([stem(.47), add(stem(.63), twist, .102 * R),
      add(sprout, twist, -.238 * R).addScaledVector(Y, .183 * R), add(sprout, Y, .216 * R)]);
    const loop = t => {
      if (t <= .42) return climb(t / .42);
      const u = (t - .42) / .58;
      const a = u * TAU * 1.26;
      const r = (.216 - .184 * u) * R;
      return add(sprout, twist, r * sin(a))
        .addScaledVector(Y, r * cos(a)).addScaledVector(basis, .119 * R * u);
    };
    sweep(stems, loop, t => R * (.029 - .017 * t), t => blend(0x466322, 0xbaba48, t), 6, 32, X, true);
    if (type !== 2) {
      vineLeaf(stem(.455), V(.72 * sign, -.045, .90), R * 1.023, 1);
      vineLeaf(stem(.41), V(-.64 * sign, .055, .59), R * .833, .87);
    }
  }

  harvestBlade();
  snath();
  const small = bunch(V(-.499, 0, -.172), .715, -.232, true);
  boundCord(small);
  const main = bunch(V(-.09, 0, .012), 1, -.081, false);
  tiedSash(main);
  pumpkin(V(.436, 0, .132), .399, .512, 11, 0, .033);
  pumpkin(V(-.666, 0, .227), .224, .296, 9, 1, .082);
  pumpkin(V(-.021, 0, .519), .203, .224, 9, 2, .056);

  for (const b of batches) {
    if (!b.index.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    g.setIndex(b.index);
    g.computeVertexNormals();
    const normals = g.getAttribute('normal');
    const a = V(), c = V();
    for (const [i, j] of b.seams) {
      a.fromBufferAttribute(normals, i).add(c.fromBufferAttribute(normals, j)).normalize();
      normals.setXYZ(i, a.x, a.y, a.z);
      normals.setXYZ(j, a.x, a.y, a.z);
    }
    const obj = new THREE.Mesh(g, b.material);
    obj.name = b.material.name;
    group.add(obj);
  }
  return group;
}
