import * as THREE from 'three';

// Dimensions in this file are millimetres, converted to metres on upload.
// Neck pivot at (0, 0, 0), nose towards -Z.
const V = THREE.Vector3;
const TAU = Math.PI * 2;
const { sin, cos, sqrt, abs, exp, pow } = Math;
const { lerp, clamp, smoothstep } = THREE.MathUtils;
const shade = (hex, brightness = 1) => new THREE.Color(hex).multiplyScalar(brightness);
const bell = (distance, radius) => exp(-((distance / radius) ** 2));
const v = (x, y, z) => new V(x, y, z);

class Surface {
  points = [];
  colors = [];
  uvs = [];
  indices = [];
  blendNormals = [];

  push(p, color, u = 0, t = 0) {
    this.points.push(p.x * 0.001, p.y * 0.001, p.z * 0.001);
    this.colors.push(color.r, color.g, color.b);
    this.uvs.push(u, t);
  }

  grid(cols, rows, sample, flip = true, loop = false) {
    const span = loop ? cols : cols + 1;
    const start = this.points.length / 3;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < span; i++) {
        const u = i / cols, t = j / rows;
        const [p, col, s = u, h = t] = sample(u, t);
        this.push(p, col, s, h);
        if (!j || (!loop && i === cols)) continue;
        const a = start + (j - 1) * span + i;
        const b = i + 1 === span ? a + 1 - span : a + 1;
        if (flip) this.indices.push(a, a + span, b, b, a + span, b + span);
        else this.indices.push(a, b, a + span, b, b + span, a + span);
      }
    }
  }

  oval(center, scale, color, sides = 10, bands = 6) {
    this.grid(sides, bands, (u, t) => {
      const a = u * TAU, b = (t - 0.5) * Math.PI;
      const offset = v(sin(a) * cos(b), sin(b), -cos(a) * cos(b)).multiply(scale);
      return [offset.add(center), color];
    }, true, true);
  }

  // Small round cords for seams, lid rims and the outer cartilage of the ear.
  cord(points, radius, color, sides = 4) {
    let tangent, n1, n2, length = 0, r;
    this.grid(sides, points.length - 1, (u, t) => {
      const k = Math.round(t * (points.length - 1));
      if (!u) {
        tangent = points[Math.min(k + 1, points.length - 1)].clone()
          .sub(points[Math.max(k - 1, 0)]).normalize();
        if (!k) n1 = abs(tangent.x) > 0.84 ? v(0, 1, 0) : v(1, 0, 0);
        else length += points[k].distanceTo(points[k - 1]);
        n1.addScaledVector(tangent, -n1.dot(tangent)).normalize();
        n2 = new V().crossVectors(tangent, n1);
        r = typeof radius === 'function' ? radius(t) : radius;
      }
      const p = points[k].clone().addScaledVector(n1, cos(TAU * u) * r)
        .addScaledVector(n2, sin(TAU * u) * r);
      return [p, color, u, length / 20];
    }, false, true);
  }

  wisp(start, end, width, color) {
    const i = this.points.length / 3;
    this.push(start.clone().sub(width), color);
    this.push(start.add(width), color);
    this.push(end, color);
    this.indices.push(i, i + 1, i + 2);
  }

  finish(group, name, options) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.points, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const normal = new V();
    for (const [index, target, amount] of this.blendNormals) {
      normal.fromBufferAttribute(g.attributes.normal, index).lerp(target, amount).normalize();
      g.attributes.normal.setXYZ(index, normal.x, normal.y, normal.z);
    }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, ...options });
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

const line = (n, sample) => Array.from({ length: n + 1 }, (_, i) => sample(i / n));

// Height, half width, front, back, and Z at the widest point of each ring.
// The narrow underside meets the neck behind the chin.
const sections = [
  [-12,  3, -79, -70, -75], [-10, 21, -87, -43, -64], [-5, 36, -94, -21, -47],
  [  1, 46, -96,   3, -32], [  9, 56, -95,  24, -18], [16, 61, -92,  42, -11],
  [ 25, 65, -95,  56,  -6], [ 33, 67, -96,  64,  -3], [42, 68, -96,  71,  -1],
  [ 54, 70, -95,  82,   2], [ 67, 73, -94,  91,   4], [79, 76, -94,  99,   5],
  [ 91, 77, -92, 104,   6], [102, 77, -93, 107,   6], [115, 78, -97, 109,  6],
  [123, 79, -98, 109,   6], [137, 80, -96, 109,   6], [153, 81, -92, 108,  6],
  [169, 80, -87, 105,   7], [186, 74, -81,  98,   8], [201, 61, -67,  85,  8],
  [214, 39, -42,  61,   9], [221,  4,   4,  15,   9],
];

function profile(y) {
  let k = 0;
  while (k < sections.length - 2 && y > sections[k + 1][0]) k++;
  const a = sections[k], b = sections[k + 1];
  const f = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), lerp(a[3], b[3], f), lerp(a[4], b[4], f)];
}

const lipLine = x => 32.7 + 0.81 * bell(abs(x) - 7, 4.7) - 1.2 * (x / 25) ** 2;
const upperLip = x => (4.47 + 2.12 * bell(abs(x) - 6, 3.88)) * Math.max(0, 1 - (x / 25) ** 2);
const lowerLip = x => 6.27 * Math.max(0, 1 - (x / 24.5) ** 2);

// Soft-tissue offsets are shared by the head mesh and every facial detail.
function faceDepth(x, y) {
  const [width, front, , center] = profile(y);
  const q = abs(x), t = Math.min(1, q / width);
  const plain = center + (front - center) * pow(1 - t * t, 0.424);
  const cheek = 5.2 * bell(q - 45, 18) * bell(y - 78, 15)
    - 4.8 * bell(q - 46, 13) * bell(y - 49, 15);
  const brow = 4.8 * bell(q - 29, 25) * bell(y - 119, 7.7);
  const socket = -8.7 * bell(q - 31, 19.5) * bell(y - 102, 9.2);
  const bridge = 15.2 * bell(x, 9.6) * bell(y - 84, 25);
  const nose = 12.9 * bell(x, 10.6) * bell(y - 68, 8.3)
    + 9.2 * bell(q - 12.5, 6.3) * bell(y - 63, 6.15)
    + 3.8 * bell(x, 4.7) * bell(y - 59, 4.15);
  const muzzle = 2.7 * bell(q - 13, 17) * bell(y - 38, 17)
    - 1.85 * bell(q - 18 - (60 - y) * 0.35, 3.5) * bell(y - 47, 16);
  const mouth = 2.39 * bell(x, 19.8) * (bell(y - 28.5, 3.5) + bell(y - 36.2, 3.9))
    + 1.04 * bell(q - 4, 2.3) * bell(y - 47, 6);
  const chin = 2.6 * bell(x, 22) * bell(y - 6, 9.1);
  return plain - (cheek + brow + socket + bridge + nose + muzzle + mouth + chin) * (1 - t ** 10);
}

function skull(a, y, lift = 0) {
  const [width, , back, center] = profile(y);
  const x = width * sin(a);
  const z = cos(a) >= 0 ? faceDepth(x, y) : center - cos(a) * (back - center);
  return v(x + lift * sin(a), y, z - lift * cos(a));
}

function facial(x, y, lift = 0) {
  return v(x, y, faceDepth(x, y) - lift);
}

function facialNormal(x, y) {
  const dx = faceDepth(x + 1, y) - faceDepth(x - 1, y);
  const dy = faceDepth(x, y + 1) - faceDepth(x, y - 1);
  return v(dx, dy, -2).normalize();
}

function whiskers(x, y) {
  const q = abs(x);
  const edge = 21.3 + 0.82 * q + 0.55 * Math.max(0, q - 49);
  const jaw = (1 - smoothstep(y, edge - 7.5, edge + 6)) * smoothstep(q, 17, 37);
  const chin = (1 - smoothstep(y, 14, 27)) * (1 - smoothstep(q, 21, 40));
  const moustache = bell(y - (43.3 - (x / 12) ** 2), 4.5)
    * (1 - smoothstep(q, 19, 27)) * (1 - 0.59 * bell(q, 4));
  return Math.max(jaw, chin, moustache);
}

function eyeTone(x, y, color) {
  return color.lerp(shade(0x5a3024), 0.57 * bell(abs(x) - 32, 22) * bell(y - 103, 12));
}

function sculpt(skin, hair, rand) {
  const complexion = shade(0xba7b54);
  skin.grid(112, 72, (u, t) => {
    // Allocate more rings to the nose and eyelids than to the hidden crown.
    const y = t < 0.85 ? lerp(-12, 138, t / 0.85) : lerp(138, 221, (t - 0.85) / 0.15);
    const a = u < 0.75 ? (u / 0.75 - 0.5) * Math.PI : ((u - 0.75) * 4 + 0.5) * Math.PI;
    const pos = skull(a, y), x = abs(pos.x);
    const col = complexion.clone();
    if (cos(a) > 0) {
      const warmth = 0.32 * bell(x - 43, 18) * bell(y - 71, 18)
        + 0.45 * bell(x, 18) * bell(y - 65, 11);
      col.lerp(shade(0xc06a50), warmth);
      col.lerp(shade(0x493932), 0.42 * whiskers(x, y));
      eyeTone(x, y, col);
      col.lerp(shade(0x4f291c), 0.5 * bell(x, 17) * bell(y - 59, 4.4));
      col.multiplyScalar(1 - 0.24 * smoothstep(y, 113, 144));
    }
    if (y < 17) col.multiplyScalar(0.62 + 0.38 * smoothstep(y, -12, 15));
    return [pos, col.multiplyScalar(rand(0.968, 1.032))];
  }, true, true);

  // Two dark nostril insets follow the base of the nose.
  for (const sign of [-1, 1]) {
    skin.grid(13, 4, (u, t) => {
      const x = 9.1 + (u - 0.5) * 8.4;
      const y = 60.32 + (x - 9) * 0.24 + (t - 0.5) * 3.22 * sin(Math.PI * u);
      return [facial(x * sign, y, 0.87), shade(0x442219, 0.65 + t * 0.7)];
    }, sign > 0);
  }

  for (const upper of [false, true]) {
    skin.grid(32, 5, (u, t) => {
      const x = (u - 0.5) * 50;
      const y = lipLine(x) + t * (upper ? upperLip(x) : -lowerLip(x));
      const hue = shade(upper ? 0x94513e : 0xad6250).lerp(complexion, t ** 3 * 0.63);
      return [facial(x, y, 0.64 + 1.1 * sin(t * Math.PI) * sin(u * Math.PI)), hue];
    }, upper);
  }
  hair.cord(line(32, t => {
    const x = 51 * (t - 0.5);
    return facial(x, lipLine(x), 0.95);
  }), t => 0.29 + 0.41 * sin(t * Math.PI), shade(0x50261f));

  for (let i = 0; i < 4900; i++) {
    const y = rand(-7.2, 84.5), x = rand(-0.98, 0.98) * profile(y)[0];
    if (rand() > whiskers(x, y) * 0.83 || (abs(x) < 25
      && y > lipLine(x) - lowerLip(x) - 1 && y < lipLine(x) + upperLip(x) + 1)) continue;
    const start = facial(x, y, rand(0.13, 0.43));
    const end = start.clone().add(v(rand(-0.35, 0.35), -rand(0.58, 1.63), -rand(0.23, 0.69)));
    hair.wisp(start, end, v(rand(0.086, 0.16), 0, 0), shade(0x594232, rand(0.78, 1.41)));
  }
}
function expression(side, skin, hair, eyes, rand) {
  function aperture(u, v) {
    const x = 16.3 + u * 30.4;
    const sy = Math.max(0, sin(Math.PI * u)) ** 0.77;
    const y = 100.23 + 1.75 * u + sy * v * (v > 0 ? 4.65 : 3.38);
    const lift = 0.81 + sy * (5.54 - v * v * 2.14);
    return facial(x * side, y, lift);
  }

  eyes.grid(41, 15, (u, t) => {
    const p = aperture(u, 2 * t - 1);
    const dx = abs(p.x) - 30.72, dy = p.y - 101.82;
    const r = Math.hypot(dx, dy);
    const col = shade(0xd8c6af);
    if (r < 6.19) {
      col.setHex(r < 2.68 ? 0x100f13 : r > 5.54 ? 0x2a1a15 : 0x634028);
      col.multiplyScalar(rand(0.64, 1.18) * (1.1 - dy * 0.061));
    }
    col.multiplyScalar((0.76 + 0.24 * sin(u * Math.PI)) * (1 - 0.45 * t * t));
    if (r > 6) col.lerp(shade(0x925049), 1 - smoothstep(u, 0.05, 0.24));
    return [p, col];
  }, side > 0);
  const glint = aperture(0.47 + side * 0.045, 0.44);
  glint.z -= 0.48;
  eyes.oval(glint, v(0.81, 0.77, 0.45), shade(0xffefda, 1.73), 6, 4);

  for (const sign of [-1, 1]) {
    skin.grid(28, 6, (u, t) => {
      const rim = aperture(u, sign);
      const y = rim.y + sign * t * (2.8 + 4.8 * sin(Math.PI * u));
      const outer = facial(rim.x + side * (u - 0.51) * 4.32 * t, y);
      outer.z -= (1 - t) ** 1.71 * (faceDepth(rim.x, rim.y) - rim.z + 0.36)
        + 0.24 * sin(Math.PI * t) - 0.15 * t ** 5;
      // Fade the lid back into the socket at the rim of the secondary mesh.
      skin.blendNormals.push([skin.points.length / 3, facialNormal(outer.x, y),
        Math.max(smoothstep(t, 0.06, 0.8), 1 - sin(Math.PI * u) ** 0.6)]);
      const col = shade(sign > 0 ? 0x98583e : 0xa8624a);
      col.lerp(eyeTone(rim.x, y, shade(0xba7b54)), t);
      if (sign > 0 && t === 0.5) col.multiplyScalar(0.76);
      return [outer, col];
    }, sign * side > 0);
    const curve = line(26, f => {
      const p = aperture(f, sign);
      p.z -= 0.51;
      return p;
    });
    hair.cord(curve, t => (0.17 + 0.51 * sin(Math.PI * t)) * (sign > 0 ? 1 : 0.55),
      shade(sign > 0 ? 0x341f19 : 0x744032));
  }

  const arch = u => 115.5 + 5.9 * sin(Math.PI * u) - 3.32 * u + 1.4 * sin(Math.PI * (u - 0.3));
  hair.grid(26, 3, (u, t) => {
    const x = (12 + u * 42) * side;
    const y = arch(u) + (t - 0.5) * (6.4 - 4.5 * u) * (0.51 + 0.58 * sin(Math.PI * u) ** 0.45);
    return [facial(x, y, 0.85), shade(0x39241c, rand(0.58, 1.15))];
  }, side > 0);
  for (let i = 0; i < 159; i++) {
    const u = rand(), x = (11.6 + u * 42) * side;
    const y = arch(u) + rand(-0.6, 0.42) * (6.93 - 4.5 * u);
    hair.wisp(facial(x, y, 1.21), facial(x + side * rand(1.1, 3.8), y + 2.37 - u * 3.8, 1.2),
      v(0, 0.28, 0), shade(0x281912, rand(0.7, 1.8)));
  }
}

function ear(side, skin) {
  // A tilted outer helix, sunken concha and branching inner fold.
  const offset = (x, y, z) => v(side * (77.7 + 0.89 * x + (y - 80) * 0.045), y, 4 + z + (y - 80) * 0.17);
  const pattern = [
    [1, 51, -8], [7, 52, -5], [10, 59, 0], [12, 69, 6], [14, 78, 11],
    [16, 93, 12], [14, 106, 7], [10, 111, 1], [4, 112, -8],
    [0, 108, -14], [-1, 100, -16], [1, 95, -12], [3, 92, -6],
  ];
  const path = pattern.map(([x, y, z]) => offset(x, y, z));
  const curve = new THREE.CatmullRomCurve3(path);
  const skinTone = shade(0xb87350);
  for (const back of [false, true]) {
    skin.grid(32, 4, (u, t) => {
      const edge = curve.getPoint(u);
      const p = offset(back ? -0.6 : 3.3, 83, -3).lerp(edge, t);
      p.x -= side * (back ? 3.2 : 0.72) * sin(t * Math.PI);
      return [p, skinTone.clone().multiplyScalar(0.63 + 0.37 * t)];
    }, back ? side > 0 : side < 0);
  }
  skin.oval(offset(2, 80, 0), v(9.1, 30, 15.6), skinTone, 14, 12);
  skin.oval(offset(3, 59, -3), v(7.65, 10.5, 9), shade(0xb36d4d));
  skin.oval(offset(9, 82, -1), v(2.48, 15.3, 9.7), shade(0x82412d));
  skin.oval(offset(11.5, 80, -5), v(1.09, 4.3, 3.8), shade(0x54291f));
  skin.cord(curve.getPoints(32), t => 1.9 + 1.68 * sin(Math.PI * t), skinTone, 7);
  skin.cord(new THREE.CatmullRomCurve3([
    offset(9, 63, -1), offset(11.5, 72, 4), offset(13, 88, 6),
    offset(11.6, 97, -4), offset(8.5, 103, -9),
  ]).getPoints(13), t => 1.43 + sin(t * Math.PI), shade(0xbf7954), 5);
  skin.cord([offset(13, 86, 5), offset(12, 96, 4), offset(10, 102, 5)], 1.7, skinTone);
  skin.oval(offset(9, 77, -10), v(3.8, 6.1, 4), skinTone);
}

function hairline(a) {
  const f = abs(a);
  const slope = 153 - 18 * smoothstep(f, 0.4, 1.15) - 52 * smoothstep(f, 1.07, 1.28)
    + 24 * smoothstep(f, 1.31, 1.55) - 56 * smoothstep(f, 1.75, 2.3)
    - 14 * smoothstep(f, 2.3, 2.93);
  return slope + 1.81 * sin(7 * a) + 1.25 * sin(19 * a);
}

function haircut(hair, rand) {
  const base = shade(0x261d19);
  const locks = (a, y) => {
    const f = smoothstep(y - hairline(a), -3, 31);
    return 1.25 + f * (3.24 + 1.64 * sin(11 * a + y * 0.053)
      + 0.64 * sin(31 * a - y * 0.079));
  };
  hair.grid(100, 13, (u, t) => {
    const a = (u - 0.5) * TAU;
    const y = lerp(hairline(a), 191, t);
    const color = base.clone().lerp(shade(0x61402e), (1 - smoothstep(t, -0.02, 0.18)) * 0.72);
    const p = skull(a, y, locks(a, y));
    const inset = 1 - 0.13 * smoothstep(y, 146, 190);
    p.x *= inset;
    p.z *= inset;
    return [p, color.multiplyScalar(rand(0.71, 1.27))];
  }, true, true);

  for (let i = 0; i < 1650; i++) {
    const a = rand(1.05, Math.PI) * (rand() < 0.5 ? -1 : 1);
    const y = lerp(hairline(a), 155, rand() ** 1.4);
    const lift = locks(a, y) + rand(0.1, 1.58) - 3.25 * smoothstep(y, 127, 150);
    const from = skull(a, y, lift);
    const to = skull(a + rand(-0.037, 0.054), y - rand(1.29, 8.6), lift + rand(-1.5, 1.3));
    const width = rand(0.21, 1.08);
    hair.wisp(from, to, v(width * cos(a), 0, width * sin(a)),
      shade(0x30221a, rand(0.49, 1.76)));
  }
}
function clothTexture(rand) {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) {
    const x = i / 4 % size, y = Math.floor(i / 4 / size);
    const twill = 219 + 14 * sin(TAU * (x + y) / 8) + 6 * cos(x * Math.PI) + rand(-12, 12);
    data[i] = data[i + 1] = data[i + 2] = twill;
    data[i + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// Six-panel crown with a higher front and an arc cut into the nape.
function cap(a, t, lift = 0) {
  const f = sin(t * Math.PI * 0.5), front = cos(a);
  const h = 133.2 + 7.7 * front;
  const d = Math.acos(clamp(-front, -1, 1));
  const cut = d < 0.45 ? 32.8 * sqrt(1 - (d / 0.45) ** 2) : 0;
  const seam = (1 - cos(6 * a)) * 0.61;
  const curve = sqrt(Math.max(0, 1 - f ** (2.43 + 0.4 * front)));
  const radius = (seam + lift) * curve;
  const x = (89.5 * curve + radius) * sin(a);
  const y = lerp(h, 241.4, f) + cut * (1 - f) ** 1.32 + lift * f;
  const z = 5 - front * (112.8 * curve + radius);
  return v(x, y, z);
}

function brim(u, t, lift = 0) {
  const s = 2 * u - 1;
  const x = s * (80.3 + 4.3 * sin(Math.PI * t) - 21 * t ** 5);
  const band = 132.4 + 7.7 * sqrt(1 - (s * 0.89) ** 2);
  const y = band - s * s * (13.7 * t - 4.2 * t ** 4) - 6.9 * t - 5.2 * t * t + lift;
  const z = lerp(8 - 112.8 * sqrt(1 - (s * 0.89) ** 2), -178.5 + 10.5 * s * s, t);
  return v(x, y, z);
}

function embroidery(thread) {
  const outline = shade(0xa76a36);
  const cream = shade(0xf3deb4);
  function mark(t, radius, lift) {
    const bevel = x => Math.sign(x) * abs(x) ** 0.73;
    const x = bevel(cos(TAU * t)) * (0.145 + radius * 0.037);
    const y = bevel(sin(TAU * t)) * (0.115 + radius * 0.025);
    return cap(x + y * 0.07, 0.305 + y, lift);
  }
  thread.grid(52, 3, (u, t) => {
    const r = t * 2 - 1;
    return [mark(u, r, 1.95 + 0.72 * sin(t * Math.PI)), cream];
  }, false, true);
  for (const r of [-1, 1]) {
    thread.cord(line(52, f => mark(f, r, 1.74)), 1.13, outline);
    thread.cord(line(52, f => mark(f, r * 0.91, 2.15)), 0.61, cream);
  }
  for (let j = 0; j < 59; j++) {
    const t = j / 59;
    thread.cord([mark(t, -0.84, 2.35), mark(t + 0.004, 0, 2.86), mark(t + 0.009, 0.83, 2.35)],
      0.22, shade(0xffedce), 3);
  }
}

function baseballCap(cloth, trim, hardware) {
  const navy = shade(0x263853);
  const binding = shade(0x1b2c44);
  const stitch = shade(0x40506a);
  cloth.grid(96, 15, (u, t) => {
    const a = TAU * u;
    const col = navy.clone().multiplyScalar(0.92 + 0.08 * sin(3 * a) ** 2 + 0.05 * t);
    return [cap(a, t), col, u * 17, t * 4.5];
  });
  trim.grid(96, 1, (u, t) => {
    const p = cap(u * TAU, 0, -12 * t);
    p.y -= 1.3 * t;
    return [p, binding];
  });
  trim.cord(line(96, t => cap(t * TAU, 0)), 1.6, binding, 5);
  trim.cord(line(96, t => cap(t * TAU, 0.03, 0.5)), 0.39, stitch);
  for (let j = 0; j < 6; j++) {
    const angle = TAU * j / 6;
    trim.cord(line(15, t => cap(angle, t, 0.22)), 0.96, binding, 5);
    for (const sign of [-1, 1]) {
      trim.cord(line(15, t => cap(angle + sign * 0.028, t * 0.94, 0.44)), 0.34, stitch, 3);
    }
    const vent = (u, t) => cap(angle + Math.PI / 6 + t * 0.043 * cos(TAU * u), 0.41 + t * 0.02 * sin(TAU * u), 0.86);
    trim.grid(12, 1, (u, t) => [vent(u, t), shade(0x0b101a)], true, true);
    trim.cord(line(12, u => vent(u, 0.94)), 0.94, stitch, 4);
  }
  trim.oval(v(0, 241.9, 5), v(7, 3.2, 7), binding, 16, 7);

  // Sandwich visor with a bound edge and two curved rows of stitching.
  for (const top of [true, false]) {
    cloth.grid(30, 9, (u, t) => {
      const p = brim(u, t, top ? 1.86 : -1.86);
      return [p, top ? navy : shade(0x1a2734), p.x / 36, p.z / 36];
    }, !top);
  }
  for (const u of [0, 1]) {
    trim.grid(9, 1, (t, h) => [brim(u, t, 3.72 * (h - 0.5)), binding], u === 1);
    trim.cord(line(12, t => brim(u, t, 0)), 1.93, binding);
  }
  trim.grid(30, 1, (u, h) => [brim(u, 1, 3.72 * (h - 0.5)), binding]);
  trim.cord(line(30, u => brim(u, 1)), 1.91, binding);
  for (const offset of [0.049, 0.1]) {
    trim.cord(line(30, u => brim(u, 1 - offset, 2.07)), 0.34, stitch, 3);
  }

  // Canvas strap spans the back opening, with a darkened brass slider.
  function strap(x, y, lift = 0) {
    return v(x, 125.25 + y, 118.82 - x * x * 0.007 + lift);
  }
  trim.grid(28, 1, (u, t) => [strap(94 * (u - 0.5), t * 12.7), binding], false);
  for (const h of [0, 12.7]) {
    trim.cord(line(24, u => strap(94 * (u - 0.5), h)), 1.14, binding);
    trim.cord(line(24, u => strap(94 * (u - 0.5), h === 0 ? 2.2 : 10.5, 0.54)), 0.36, stitch);
  }
  const brass = shade(0x997453);
  const buckle = [[18, -0.9], [29, -0.9], [31, 0.7], [31, 12], [29, 13.6],
    [18, 13.6], [16, 11.9], [16, 0.7], [18, -0.9]];
  hardware.cord(buckle.map(([x, y]) => strap(x, y, 2.02)), 1.32, brass, 6);
  hardware.cord([strap(23, -0.9, 2.19), strap(23, 13.6, 2.19)], 1.64, brass, 6);
  embroidery(trim);
}

export function makeHead() {
  let seed = 4735021;
  function rand(lo = 0, hi = 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return lerp(lo, hi, seed / 4294967296);
  }
  const root = new THREE.Group();
  root.name = 'Head';
  const skin = new Surface(), eyes = new Surface(), hair = new Surface();
  const cloth = new Surface(), trim = new Surface(), hardware = new Surface();
  sculpt(skin, hair, rand);
  for (const side of [-1, 1]) {
    ear(side, skin);
    expression(side, skin, hair, eyes, rand);
  }
  haircut(hair, rand);
  baseballCap(cloth, trim, hardware);
  const map = clothTexture(rand);
  skin.finish(root, 'Complexion', { roughness: 0.69 });
  eyes.finish(root, 'Eyes', { roughness: 0.27 });
  hair.finish(root, 'Hair and stubble', { side: THREE.DoubleSide });
  cloth.finish(root, 'Indigo twill', { map, bumpMap: map, bumpScale: 0.00031, roughness: 0.91 });
  trim.finish(root, 'Binding and embroidery', { side: THREE.DoubleSide });
  hardware.finish(root, 'Strap hardware', { roughness: 0.36, metalness: 0.65 });
  return root;
}
