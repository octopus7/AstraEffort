import * as THREE from 'three';

const V = THREE.Vector3;
const TAU = 2 * Math.PI;
const PHI = Math.PI * (3 - Math.sqrt(5));
const Y = 0.14;
const polar = (a, r, h = 0) => new V(r * Math.cos(a), h, r * Math.sin(a));
const lerp = THREE.MathUtils.lerp;
const tint = (c, s = 1) => new THREE.Color(c).multiplyScalar(s);

function sampler(seed) {
  return (min = 0, max = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return lerp(min, max, seed / 4294967296);
  };
}

function texture(name, data, w, h, repeat = false) {
  const map = new THREE.DataTexture(data, w, h);
  map.name = name;
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

// Each cell has a stem at the bottom edge. All painting, including the colour
// under transparent pixels, happens in memory so mip edges don't turn black.
function makeFoliage() {
  const rand = sampler(556019);
  const size = 512, width = size * 3;
  const bytes = new Uint8ClampedArray(width * width * 4);
  const twig = [156, 126, 92];
  const grey = v => [v, v, 0.96 * v];
  const green = v => [0.48 * v, 0.58 * v, 0.25 * v];
  for (let cell = 0; cell < 9; cell++) {
    const ox = cell % 3 * size, oy = Math.floor(cell / 3) * size;
    const under = cell === 4 || cell === 7 ? 93 : 190;
    for (let y = 0; y < size; y++) {
      for (let i = ((oy + y) * width + ox) * 4, end = i + size * 4; i < end; i += 4) {
        bytes[i] = bytes[i + 1] = bytes[i + 2] = under;
      }
    }

    // Rasterise a pointed blade along a local axis. The two folded halves
    // pick up light differently. Radius is the half width at the midrib.
    function blade(x0, y0, x1, y1, radius, rgb, bend = 0, stem = false, lobes = 0) {
      if (cell < 5 || cell === 7) {
        x0 = 256 + (x0 - 256) * 0.93;
        x1 = 256 + (x1 - 256) * 0.93;
        y0 *= 0.95;
        y1 *= 0.95;
      }
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      const nx = dx / len, ny = dy / len, pad = radius + Math.abs(bend) + 2;
      const left = Math.max(5, Math.floor(Math.min(x0, x1) - pad));
      const right = Math.min(507, Math.ceil(Math.max(x0, x1) + pad));
      const bottom = Math.max(5, Math.floor(Math.min(y0, y1) - pad));
      const top = Math.min(507, Math.ceil(Math.max(y0, y1) + pad));
      const fold = rand(-0.16, 0.16);
      for (let y = bottom; y < top; y++) {
        let i = 4 * ((oy + y) * width + ox + left);
        for (let x = left; x < right; x++, i += 4) {
          const t = ((x - x0) * nx + (y - y0) * ny) / len;
          if (t < 0 || t > 1) continue;
          const arch = 4 * t * (1 - t);
          const across = (y - y0) * nx - (x - x0) * ny - arch * bend;
          let r = radius * (stem ? 1 - t * 0.6 : arch * (1.2 - 0.35 * t));
          if (Math.abs(across) > r + 1) continue;
          if (lobes) r *= 0.91 + Math.sin(t * lobes) * 0.09;
          const alpha = 255 * (0.6 + r - Math.abs(across));
          if (alpha < 10) continue;
          const value = (across > 0 ? 1 + fold : 1 - fold) * (0.86 + t * 0.23)
            + (Math.abs(across) < 0.62 && !stem ? 0.15 : 0);
          bytes[i] = rgb[0] * value;
          bytes[i + 1] = rgb[1] * value;
          bytes[i + 2] = rgb[2] * value;
          bytes[i + 3] = Math.max(bytes[i + 3], alpha);
        }
      }
    }

    if (cell < 5 || cell === 7) {
      const flower = cell === 4 || cell === 7;
      const count = [14, 12, 14, 17, 14, 0, 0, 16][cell];
      const spread = [1.05, 0.84, 1.09, 1.13, 1, 0, 0, 1][cell];
      const leafSize = [46, 58, 39, 59, 52, 0, 0, 53][cell];
      const slope = rand(-0.09, 0.09);
      blade(256, 5, 256 + slope * 460, 460, 4.8, twig, 0, true);
      const sprigs = [];
      for (let j = 0; j < count; j++) {
        const f = j / count;
        const y = rand(16, 33) + f * 392;
        const x = 256 + slope * y;
        const side = j % 2 ? -1 : 1;
        const extent = (135 + 60 * Math.sin(f * Math.PI) - 90 * f * f) * spread;
        const ex = x + side * extent * rand(0.8, 1.02);
        const ey = y + rand(63, 139) * (1 - 0.49 * f);
        blade(x, y, ex, ey, 2.9, twig, 0, true);
        sprigs.push({ x, y, ex, ey, side });
      }
      for (const { x, y, ex, ey, side } of sprigs) {
        for (let n = 0; n < 7; n++) {
          const f = n / 7;
          const bx = lerp(x, ex, f), by = lerp(y, ey, f);
          const angle = Math.atan2(ey - y, ex - x) + side * (n % 2 ? 1 : -1) * rand(0.6, 1.4);
          const l = rand(24, 66);
          const cx = bx + Math.cos(angle) * l, cy = by + Math.sin(angle) * l;
          blade(bx, by, cx, cy, 1.6, twig, 0, true);
          const baseTone = rand(132, 210) + by * 0.068;
          for (let k = 0; k < 4; k++) {
            const a = angle + rand(-1.46, 1.46), length = leafSize * rand(0.63, 1.24);
            const px = lerp(bx, cx, k * 0.28), py = lerp(by, cy, k * 0.28);
            const tone = baseTone + rand(-24, 23);
            blade(px, py, px + length * Math.cos(a), py + length * Math.sin(a),
              length * (cell === 1 ? 0.15 : cell === 3 ? 0.28 : 0.23),
              flower ? green(tone) : grey(tone), rand(-4, 5), false, cell === 0 ? 25 : 0);
          }
        }
      }
      if (flower) {
        for (let k = 0; k < 16; k++) {
          const { ex, ey } = sprigs[k % count];
          const x = ex * rand(0.65, 0.9) + rand(23, 79), y = ey + rand(-21, 5);
          for (let j = 0; j < 5; j++) {
            const a = TAU * j / 5, r = rand(9, 19), v = rand(0.75, 1.1);
            blade(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.395,
              cell === 4 ? [252 * v, 108 * v, 91 * v] : [255 * v, 246 * v, 224 * v]);
          }
          blade(x - 4, y, x + 4, y, 3.8, [249, 195, 67]);
        }
      }
    } else if (cell === 5) {
      // Arched pinnate frond. Geometry bends the central vein in 3D.
      for (let j = 0; j < 57; j++) {
        const t = j / 57;
        for (const side of [-1, 1]) {
          const x = 256, y = 42 + t * 433 + rand(-4, 4);
          const reach = 229 * rand(0.84, 1.06) * (0.25 + 0.75 * (1 - t * t)) * Math.min(1, t * 6);
          const lift = (29 + t * 34) * rand(0.67, 1.1);
          blade(x, y, x + side * reach, y + lift, rand(5, 9.5),
            grey(rand(148, 248)), side * rand(-16, 3));
        }
      }
      blade(256, 4, 256, 503, 8.4, [250, 229, 155], 0, true);
    } else if (cell === 6) {
      for (let k = 0; k < 115; k++) {
        const x = rand(114, 398), dx = rand(-129, 129);
        blade(x, 5, x + dx, rand(140, 490) - Math.abs(dx) * 0.87,
          rand(3, 9), grey(rand(146, 255)), dx * rand(0.12, 0.47));
      }
    } else {
      blade(256, 4, 256, 193, 5.5, twig, 0, true);
      blade(256, 76, 256, 505, 182, grey(228), 12, false, 39);
      for (let i = 0; i < 8; i++) {
        const y = 110 + i * 40;
        for (const side of [-1, 1]) {
          blade(246, y, 246 + side * 140 * Math.sin((y - 55) * Math.PI / 456),
            y + 60, 2.3, grey(182), side * 7, true);
        }
      }
    }
  }
  return texture('Botanical atlas', new Uint8Array(bytes.buffer), width, width);
}

// Periodic, anisotropic value noise. Long, warped fissures on the shade trees
// and narrow, slightly uneven horizontal leaf scars on the palm trunks.
function makeBark(palm) {
  const rand = sampler(358);
  const n = 512, bytes = new Uint8ClampedArray(n * n * 4);
  function field(w, h) {
    const noise = Float32Array.from({ length: w * h }, () => rand(-1, 1));
    return (u, v) => {
      let x = (u + 1) * w, y = (v + 1) * h;
      const ix = Math.floor(x), iy = Math.floor(y);
      x -= ix;
      y -= iy;
      const x1 = ix % w, x2 = (ix + 1) % w;
      const y1 = iy % h * w, y2 = (iy + 1) % h * w;
      return lerp(lerp(noise[y1 + x1], noise[y1 + x2], x),
        lerp(noise[y2 + x1], noise[y2 + x2], x), y);
    };
  }
  const bend = field(5, 5), grain = field(58, 15), fine = field(145, 32);
  const knot = field(13, 12), speckle = field(124, 128);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n;
      const warp = u + bend(u, v) * 0.017 + knot(u, v) * 0.006 + speckle(u, v) * 0.0017;
      const fissure = grain(warp, v);
      const ridge = Math.sin(TAU * (14 * v + bend(u, v) * 0.08 + knot(u, v) * 0.055));
      const base = palm ? 196 + 16 * ridge - 55 * Math.max(0, -ridge) ** 7 + 14 * fissure
        : 174 + 34 * fissure - 64 * Math.max(0, 1 - Math.abs(fissure) * 5)
          + 22 * fine(warp, v) + 15 * bend(u, v);
      const value = base + rand(-19, 19) + 16 * speckle(u, v);
      const i = (y * n + x) * 4;
      bytes[i] = value;
      bytes[i + 1] = value + knot(u, v) * 5;
      bytes[i + 2] = value - 3;
      bytes[i + 3] = 255;
    }
  }
  return texture(palm ? 'Palm scars' : 'Furrowed bark', new Uint8Array(bytes.buffer), n, n, true);
}

function makeContact() {
  const n = 64, bytes = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      const r = Math.hypot(x - 31.5, y - 31.5) / 31.5;
      bytes[i] = bytes[i + 1] = bytes[i + 2] = 255;
      bytes[i + 3] = Math.round(255 * Math.max(0, 1 - r * r) ** 2.5);
    }
  }
  return texture('Root contact', bytes, n, n);
}

// Static indexed batches keep the scene graph small while allowing independent
// culling of the two sides of the street and the surrounding tree line.
class Batch {
  p = [];
  n = [];
  c = [];
  uv = [];
  faces = [];

  point(p, normal, color, u, v) {
    const i = this.p.length / 3;
    this.p.push(p.x, p.y, p.z);
    this.n.push(normal.x, normal.y, normal.z);
    this.c.push(color.r, color.g, color.b);
    this.uv.push(u, v);
    return i;
  }

  quad(a, b, c, d) {
    this.faces.push(a, b, c, c, d, a);
  }

  addTo(scene, name, mat, cast, receive) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.faces);
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.name = name;
    scene.add(mesh);
  }
}

const up = new V(0, 1, 0);
const east = new V(1, 0, 0);

// Parallel-transport the ring frame down the limb so bent tubes keep a smooth
// silhouette. A radial flare and uneven cross sections break up the trunk base.
function limb(batch, path, radii, color, sides = 6, bark = 1, flare = 0) {
  const dir = new V(), across = new V(), radial = new V(), p = new V();
  let h = 0;
  for (let k = 0; k < path.length; k++) {
    dir.subVectors(path[Math.min(k + 1, path.length - 1)], path[Math.max(0, k - 1)]).normalize();
    if (!k) across.copy(Math.abs(dir.y) < 0.85 ? up : east);
    else h += path[k].distanceTo(path[k - 1]);
    across.addScaledVector(dir, -dir.dot(across)).normalize();
    const around = new V().crossVectors(dir, across);
    const col = tint(color, flare ? 0.58 + 0.42 * Math.min(1, h / 0.42) : 1);
    for (let j = 0; j <= sides; j++) {
      const a = j * TAU / sides;
      radial.copy(across).multiplyScalar(Math.cos(a)).addScaledVector(around, Math.sin(a));
      const scale = 1 + Math.sin(3 * a + k * 0.4) * 0.045 + Math.cos(5 * a) * flare / (1 + h * 6);
      p.copy(path[k]).addScaledVector(radial, radii[k] * scale);
      const idx = batch.point(p, radial, col, j / sides, h * bark);
      if (k && j) batch.quad(idx - sides - 2, idx - sides - 1, idx, idx - 1);
    }
  }
}

function contact(batch, pos, rx, rz = rx) {
  const col = tint(0x241a0c);
  const y = Y + 0.003;
  const i = batch.point(new V(pos.x - rx, y, pos.z - rz), up, col, 0, 0);
  batch.point(new V(pos.x - rx, y, pos.z + rz), up, col, 0, 1);
  batch.point(new V(pos.x + rx, y, pos.z + rz), up, col, 1, 1);
  batch.point(new V(pos.x + rx, y, pos.z - rz), up, col, 1, 0);
  batch.quad(i, i + 1, i + 2, i + 3);
}

// Orient cutouts in three dimensions along their supporting shoot. Normals
// follow the envelope of the whole cluster rather than the plane of a card.
function spray(batch, cell, base, direction, halfWidth, normal, color, shade = 0.57) {
  const u = (cell % 3 + 0.008) / 3, v = (Math.floor(cell / 3) + 0.008) / 3;
  const span = 0.984 / 3;
  const root = tint(color, shade);
  const tip = base.clone().add(direction);
  const left = normal.clone().addScaledVector(halfWidth, -0.55).normalize();
  const right = normal.clone().addScaledVector(halfWidth, 0.55).normalize();
  const i = batch.point(base.clone().sub(halfWidth), left, root, u, v);
  batch.point(base.clone().add(halfWidth), right, root, u + span, v);
  batch.point(tip.clone().add(halfWidth), right, color, u + span, v + span);
  batch.point(tip.sub(halfWidth), left, color, u, v + span);
  batch.quad(i, i + 1, i + 2, i + 3);
}
const leaves = [0x789447, 0x869950, 0x6e8948, 0x829b4d, 0x71905a, 0x8a9b50];
const shrubs = [0x567545, 0x708c42, 0x889749, 0x5a8348, 0x8b975b];
const grasses = [0x94a05d, 0x8b983b, 0x9fa850, 0xc0ad62, 0x72894c];
const litter = [0x9e663d, 0x827238, 0x8e542e, 0xc09751, 0x989544];
const select = (rand, palette) => palette[Math.floor(rand(0, palette.length))];

function makeMaterials() {
  function wood(map) {
    return new THREE.MeshStandardMaterial({
      map, bumpMap: map, bumpScale: 0.012, roughness: 0.96, vertexColors: true,
    });
  }
  const map = makeFoliage();
  const leaf = new THREE.MeshStandardMaterial({
    map, roughness: 0.91, side: THREE.DoubleSide, vertexColors: true, alphaTest: 0.39,
  });
  // These foliage normals describe the crown rather than the winding of
  // each leaf card. Keep the shading normal on the visible hemisphere.
  leaf.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin
        .replace('normal *= faceDirection;', 'if(dot(normal,vViewPosition)<0.) normal = -normal;'))
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment
        .replace('vec3 irradiance = dotNL * directLight.color;', `
          float backlight = max(-dot(geometryNormal, directLight.direction), 0.0);
          vec3 irradiance = (vec3(dotNL) + vec3(0.36, 0.39, 0.18) * backlight) * directLight.color;
        `));
  };
  const shadow = new THREE.MeshBasicMaterial({
    map: makeContact(), vertexColors: true, transparent: true, opacity: 0.65,
    polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false,
  });
  return { oak: wood(makeBark(false)), palm: wood(makeBark(true)), leaf, shadow };
}

class Grove {
  oak = new Batch();
  palm = new Batch();
  foliage = new Batch();
  fine = new Batch();
  shadow = new Batch();

  constructor(rand, obstacles, far = false) {
    this.rand = rand;
    this.obstacles = obstacles;
    this.far = far;
  }

  register(p, radius, shadeRadius, height = 10) {
    if (this.far) return;
    this.obstacles.push({ x: p.x, z: p.z, r: radius, height: p.y + height });
    contact(this.shadow, p, shadeRadius);
  }

  // Shoots spring from the branching tips. The roll and the elevation of each
  // little spray are independent, avoiding a repeating crossed-card outline.
  crown(p, outward, length, count, color, species) {
    const rand = this.rand;
    const angle = rand(0, TAU);
    for (let n = 0; n < count; n++) {
      const a = angle + PHI * n;
      const elevation = rand(-0.75, 1);
      const dir = polar(a, Math.sqrt(1 - elevation * elevation), elevation)
        .addScaledVector(outward, 0.37).normalize();
      const normal = outward.clone().addScaledVector(dir, 0.63).addScaledVector(up, 0.68).normalize();
      const side = polar(a + Math.PI / 2, 1).applyAxisAngle(dir, rand(-1.33, 1.33));
      const l = length * rand(0.74, 1.3);
      const shade = rand(0.79, 1.26) * (0.81 + 0.29 * normal.y);
      const cell = rand() < 0.7 ? species : Math.floor(rand(0, 3));
      spray(this.foliage, cell, p, dir.multiplyScalar(l), side.multiplyScalar(l * rand(0.42, 0.63)),
        normal, tint(color, shade));
    }
  }

  tree(p, radius, trunkHeight, color, species) {
    const { rand, far, oak } = this;
    const a = rand(0, TAU);
    const r = radius * rand(0.055, 0.078);
    const wood = tint(select(rand, [0x988573, 0x988677, 0x766958, 0x857568]));
    const drift = polar(a, radius * rand(0.05, 0.13));
    const trunk = [], widths = [];
    this.register(p, r * 1.25, r * 4.2);
    for (const t of [0, 0.045, 0.13, 0.37, 0.63, 0.73, 0.83, 0.92, 1]) {
      const point = p.clone().addScaledVector(drift, t * t);
      point.y += t * trunkHeight - 0.047;
      point.add(polar(a + 8 * t, 0.28 * r * t));
      trunk.push(point);
      widths.push(r * (1.07 - 0.21 * t + 0.45 * Math.exp(-21 * t) - Math.max(0, t - 0.6) * 1.1));
    }
    limb(oak, trunk, widths, wood, far ? 6 : 16, 0.74, 0.17);
    if (!far) {
      // Short buttress roots blend the trunk into the grassy verge.
      for (let j = 0; j < 7; j++) {
        const b = a + TAU * j / 7 + rand(-0.25, 0.25);
        limb(oak, [p.clone().add(polar(b, r * 0.69, r * 1.62)),
          p.clone().add(polar(b, r * 1.38, r * 0.22)),
          p.clone().add(polar(b + 0.24, r * rand(1.82, 2.45), -0.054))],
        [0.38 * r, 0.32 * r, 0.035], wood, 7, 1.8);
      }
    }

    const arms = far ? 8 : 11;
    for (let i = 0; i < arms; i++) {
      const t = i / (arms - 1);
      const joint = trunk[4 + Math.round(t * 4)];
      const bearing = a + PHI * i + rand(-0.25, 0.25);
      const elevation = 0.27 + t * 1.2 + rand(-0.12, 0.12);
      const reach = radius * rand(0.89, 1.15);
      const arm = polar(bearing, Math.cos(elevation), Math.sin(elevation));
      const elbow = joint.clone().addScaledVector(arm, reach * 0.21)
        .add(polar(bearing + 1.57, rand(-0.11, 0.11) * reach, rand(0.015, 0.12) * reach));
      const end = joint.clone().addScaledVector(arm, reach * 0.48);
      const split = elbow.clone().lerp(end, 0.55).add(polar(rand(0, TAU), reach * 0.041, -reach * 0.025));
      const gauge = r * rand(0.4, 0.58);
      limb(oak, [joint, elbow, split, end], [gauge, gauge * 0.79, gauge * 0.64, gauge * 0.31],
        wood, far ? 4 : 8, 1.1);
      const forks = far ? 3 : 4;
      for (let j = 0; j < forks; j++) {
        const from = j < 2 ? split : end;
        const side = j % 2 ? -1 : 1;
        const secondary = arm.clone()
          .add(polar(bearing + side * Math.PI / 2, rand(0.3, j < 2 ? 1.41 : 0.84), rand(-0.32, 0.7)))
          .normalize();
        const tip = from.clone().addScaledVector(secondary, reach * rand(0.28, 0.41));
        const mid = from.clone().lerp(tip, 0.46).add(polar(rand(0, TAU), reach * 0.048, -0.035 * reach));
        limb(oak, [from, mid, tip], [0.46 * gauge, 0.29 * gauge, 0.145 * gauge], wood, far ? 4 : 5, 2.6);
        const col = tint(color, 0.74 + t * 0.32 + rand(-0.13, 0.13));
        if (far) {
          this.crown(tip, secondary, radius * 0.42, 12, col, species);
          continue;
        }
        for (let k = 0; k < 3; k++) {
          const start = k === 0 ? mid : tip;
          const axis = secondary.clone().add(polar(bearing + k * PHI, rand(0.52, 1.19), rand(-0.36, 0.67)))
            .normalize();
          const bud = start.clone().addScaledVector(axis, reach * rand(0.15, 0.258));
          const crook = start.clone().lerp(bud, 0.49).add(polar(rand(0, TAU), reach * 0.026, 0.03));
          limb(oak, [start, crook, bud], [0.19 * gauge, 0.116 * gauge, 0.039 * gauge], wood, 4, 3.5);
          this.crown(bud, axis, radius * rand(0.212, 0.316), k === 0 ? 6 : 9, col, species);
        }
      }
    }
  }

  datePalm(p, height, span) {
    const { rand, far, palm } = this;
    const base = rand(0.16, 0.22);
    const lean = polar(rand(0, TAU), height * rand(0.016, 0.075));
    this.register(p, base * 1.31, base * 4.3);
    const stem = [], radii = [];
    for (const f of [0, 0.015, 0.059, 0.19, 0.35, 0.51, 0.65, 0.8, 0.91, 0.965, 1]) {
      const pos = p.clone().addScaledVector(lean, f * (1.75 - 0.75 * f));
      pos.y += f * height - 0.058;
      stem.push(pos);
      radii.push(base * (1.03 - 0.2 * f + Math.exp(-49 * f) * 0.52 + 0.66 * f ** 38));
    }
    limb(palm, stem, radii, tint(0xb0977e), far ? 8 : 14, 0.68, 0.07);
    const head = stem[stem.length - 1];
    const count = far ? 31 : 43;
    const segments = far ? 4 : 8;
    const phase = rand(0, TAU);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const old = t < 0.21;
      const a = phase + PHI * i + rand(-0.22, 0.22);
      const axis = polar(a, 1), side = polar(a + 1.571, 1);
      const length = span * rand(0.78, 1.14) * (old ? 0.64 : 1);
      const slope = lerp(-0.95, 1.61, Math.sqrt(t)) + rand(-0.18, 0.18);
      const drop = rand(1.02, 1.89) * (old ? 0.77 : 1);
      const color = tint(old ? select(rand, [0x8d602e, 0xb79053, 0x866535])
        : select(rand, [0x6a8742, 0x7d9447, 0x80934f, 0x658550]), 0.73 + t * 0.4);
      const norm = axis.clone().multiplyScalar(0.42).addScaledVector(up, 0.45 + t).normalize();
      const bend = rand(-0.19, 0.19);
      const width = length * rand(0.147, 0.225);
      const root = head.clone().addScaledVector(up, (t - 0.59) * 0.56);
      const spine = [root];
      for (let k = 1; k <= segments; k++) {
        const f = (k - 0.5) / segments;
        const elevation = slope - f * drop;
        const point = spine[k - 1].clone().addScaledVector(axis, length * Math.cos(elevation) / segments)
          .addScaledVector(up, length * Math.sin(elevation) / segments)
          .addScaledVector(side, f * length * bend / segments);
        spine.push(point);
      }
      for (let k = 0; k <= segments; k++) {
        const f = k / segments;
        for (let col = -1; col <= 1; col++) {
          const pos = spine[k].clone().addScaledVector(side, col * width)
            .addScaledVector(up, -Math.abs(col) * width * 0.42);
          const normal = norm.clone().addScaledVector(side, col * 0.5).normalize();
          const i = this.foliage.point(pos, normal, tint(color, (col ? 0.81 : 1.14) * (0.57 + 0.52 * f)),
            (2.5 + col * 0.493) / 3, (1.008 + 0.984 * f) / 3);
          if (k && col > -1) this.foliage.quad(i - 4, i - 3, i, i - 1);
        }
      }
    }
  }
  shrub(p, radius, h, color, flowers = -1) {
    const { rand, far } = this;
    if (h > 0.65) this.register(p, 0.74 * radius, radius * 1.6, h);
    else if (!far) contact(this.shadow, p, radius * 1.6);
    const shoots = far ? 29 : h > 0.6 ? 61 : 37;
    const phase = rand(0, TAU);
    for (let i = 0; i < shoots; i++) {
      const a = phase + PHI * i, t = (i + 0.5) / shoots;
      const spread = Math.sqrt(1 - t * t);
      const axis = polar(a, 1);
      const root = p.clone().addScaledVector(axis, radius * spread * 0.24);
      root.y -= 0.016;
      const dir = axis.clone().multiplyScalar(radius * spread * rand(0.68, 0.94));
      dir.y = h * (0.24 + 0.83 * t) * rand(0.82, 1.11);
      const width = polar(a + Math.PI / 2, radius * rand(0.27, 0.45))
        .applyAxisAngle(dir.clone().normalize(), rand(-0.65, 0.65));
      const cell = flowers !== -1 && rand() < 0.38 ? flowers : 3;
      const col = tint(cell === 3 ? color : 0xffffff, rand(0.76, 1.19) * (0.69 + t * 0.42));
      spray(this.foliage, cell, root, dir, width, polar(a, spread, t + 0.33).normalize(), col, 0.29);
    }
  }

  cypress(p, radius, height) {
    const { rand, far } = this;
    const drift = polar(rand(0, TAU), rand(0.12, 0.27));
    this.register(p, radius * 0.76, radius * 1.43);
    limb(this.oak, [p, p.clone().addScaledVector(up, height * 0.81).add(drift)],
      [radius * 0.16, radius * 0.045], tint(0x817164), 6);
    const hue = select(rand, [0x4c6942, 0x5b7748, 0x5c7241, 0x44634b]);
    const n = far ? 74 : 156;
    const phase = rand(0, TAU);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const a = phase + PHI * i;
      const spread = (1 - t ** 2.5) * radius * rand(0.84, 1.11);
      const root = p.clone().addScaledVector(up, 0.14 + height * t * 0.88)
        .addScaledVector(drift, t);
      const length = height * rand(0.12, 0.24) * (1 - t * 0.47);
      const dir = polar(a, spread, length);
      const width = polar(a + Math.PI / 2, (0.32 * radius + 0.37 * spread) * (1 - 0.64 * t ** 5));
      spray(this.foliage, i % 2 ? 1 : 3, root, dir, width,
        polar(a, 1, t * 0.72 + 0.28).normalize(), tint(hue, rand(0.65, 1.34)), 0.44);
    }
  }

  tuft(p, h, color, count) {
    const rand = this.rand, phase = rand(0, TAU);
    for (let i = 0; i < count; i++) {
      const a = phase + PHI * i;
      const dir = polar(a, rand(0.18, 0.74) * h, rand(0.88, 1.38) * h);
      spray(this.fine, 6, p, dir, polar(a + Math.PI / 2, rand(0.43, 0.78) * h),
        polar(a, 0.49, 0.85), tint(color, rand(0.68, 1.29)), 0.32);
    }
  }

  groundCover(p, palm) {
    const { rand } = this;
    const count = palm ? 7 : 21;
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), radial = rand(0.29, 0.62);
      const root = p.clone().add(polar(a, radial));
      this.tuft(root, rand(0.067, 0.19), select(rand, grasses), 4);
    }
    if (palm) return;
    for (let i = 0; i < 51; i++) {
      const root = p.clone().add(polar(rand(0, TAU), rand(0.23, 2.84), rand(0.005, 0.01)));
      if (Math.abs(root.x) < 5.18 || Math.abs(root.x) > 6.63) continue;
      const a = rand(0, TAU), len = rand(0.056, 0.137);
      spray(this.fine, 8, root, polar(a, len, rand(0, 0.012)), polar(a + 1.571, len * 0.44),
        up, tint(select(rand, litter), rand(0.61, 1.12)));
    }
  }

  garden(side, center, id) {
    const { rand } = this;
    const at = (depth, lateral) => new V(side * depth, Y, center + side * lateral);
    const parkway = at(rand(5.81, 5.97), rand(-7.98, -6.46));
    const isPalm = id === 1 || id === 8;
    if (isPalm) this.datePalm(parkway, rand(10.5, 14.3), rand(2.74, 3.39));
    else this.tree(parkway, rand(3.68, 4.52), rand(4, 4.42), leaves[id % leaves.length], id % 3);
    this.groundCover(parkway, isPalm);

    // Planting windows fit the front wall and stay clear of both access paths.
    // A few yards have a specimen tree or a pair of Italian cypresses.
    const flower = id % 3 === 0 ? -1 : id % 3 === 1 ? 4 : 7;
    const foundation = select(rand, shrubs);
    const edge = select(rand, shrubs);
    if ([0, 5, 7].includes(id)) {
      this.datePalm(at(11.9, -8.34), rand(6.7, 9.81), rand(2.22, 2.65));
    } else if ([2, 4, 9].includes(id)) {
      this.tree(at(11.45, -8.23), rand(2.02, 2.57), rand(2.21, 2.72), select(rand, leaves), 1);
    } else {
      this.cypress(at(12.5, -8.91), 0.73, rand(4.2, 6.6));
      this.cypress(at(14.21, -8.98), 0.69, rand(5.6, 7.4));
    }
    for (let i = 0; i < 6; i++) {
      const x = -7.53 + 0.806 * i;
      this.shrub(at(rand(13.05, 13.38), x), rand(0.49, 0.69),
        i === 0 ? rand(0.95, 1.4) : rand(0.59, 0.91), foundation, i % 3 ? -1 : flower);
    }
    for (let i = 0; i < 3; i++) {
      this.shrub(at(rand(12.97, 13.42), -0.47 + i * 0.84), rand(0.49, 0.61),
        rand(0.66, 1.01), edge, flower);
    }
    if (id % 2) {
      for (let i = 0; i < 5; i++) {
        this.shrub(at(rand(9.43, 9.55) + 0.67 * i, -3.13), 0.34, rand(0.32, 0.46), edge, flower);
      }
    }
    // Irregular lower border, including small flowering shrubs, dry bunchgrass
    // and the taller hedge that partially separates neighboring gardens.
    const size = id % 3 === 1 ? 7 : 3;
    for (let i = 0; i < size; i++) {
      const q = at(9.54 + i * 0.74, 9.32 + rand(-0.13, 0.18));
      this.shrub(q, rand(0.58, 0.79), rand(0.71, 1.28), edge);
      for (let j = 0; j < 3; j++) {
        this.tuft(q.clone().add(new V(rand(-0.31, 0.31), 0, -side * rand(0.57, 0.86))),
          rand(0.21, 0.45), select(rand, grasses), 6);
      }
    }
    for (let i = 0; i < 8; i++) {
      const f = i / 7;
      const base = at(12.32 - Math.sin(f * Math.PI * 0.8) * rand(0.36, 0.71), -3.32 - f * 3.91);
      if (i % 3 === id % 3) this.shrub(base, rand(0.31, 0.51), rand(0.31, 0.53), edge, flower);
      else this.tuft(base, rand(0.29, 0.59), select(rand, grasses), 9);
    }
    for (let i = 0; i < 145; i++) {
      const x = rand(-10.8, 10.8);
      if ((x > 2.1 && x < 8.1) || Math.abs(x + 2) < 0.81) continue;
      const depth = select(rand, [5.26, 6.56, 8.57]) + rand(-0.089, 0.089);
      this.tuft(at(depth, x), rand(0.037, 0.115), select(rand, grasses), 2);
    }
  }

  addTo(scene, mats, label) {
    this.oak.addTo(scene, label + ' / boughs', mats.oak, !this.far, !this.far);
    this.palm.addTo(scene, label + ' / palms', mats.palm, !this.far, !this.far);
    this.foliage.addTo(scene, label + ' / leaves', mats.leaf, !this.far, !this.far);
    this.fine.addTo(scene, label + ' / verge', mats.leaf, false, true);
    this.shadow.addTo(scene, label + ' / root shade', mats.shadow, false, false);
  }
}

export function addGardens(scene) {
  const mats = makeMaterials();
  const obstacles = [];
  for (const side of [-1, 1]) {
    for (const [start, end] of [[0, 2], [2, 3], [3, 5]]) {
      const grove = new Grove(sampler(71589 + side * 92 + start * 37), obstacles);
      for (let i = start; i < end; i++) {
        grove.garden(side, (i - 2) * 22, i + (side === 1 ? 5 : 0));
      }
      grove.addTo(scene, mats, 'Gardens ' + side + '.' + start);
    }
    const rand = sampler(41312 + 313 * side);
    const back = new Grove(rand, obstacles, true);
    for (let i = 0; i < 21; i++) {
      const pos = new V(side * rand(29, 46), Y, (i - 10) * 6.55 + rand(-2, 2));
      back.tree(pos, rand(4.1, 6.4), rand(3.48, 6.89), select(rand, leaves), i % 3);
      if (i % 6 === 0) back.datePalm(pos.clone().add(new V(side * 3, 0, 4)), rand(13, 21), 3.14);
      if (i % 3 === 0) back.cypress(pos.clone().add(new V(-side * 1.2, 0, 2.1)), 1.13, rand(6.4, 11.7));
    }
    back.addTo(scene, mats, 'Backyards ' + side);
    const end = new Grove(rand, obstacles, true);
    for (const shoulder of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const pos = new V(shoulder * rand(8.8, 23), Y, side * (68 + i * 6.13 + rand(-2, 2)));
        end.tree(pos, rand(3.8, 5.81), rand(3.61, 5.4), select(rand, leaves), i % 3);
        end.shrub(pos, rand(2.7, 4.4), rand(2.3, 4.41), select(rand, shrubs));
        if (i % 3 === 0) end.datePalm(new V(shoulder * rand(6.1, 9.2), Y, pos.z + side * 3.2),
          rand(11, 16), rand(2.36, 3.4));
      }
    }
    // The avenue disappears behind a small grove at the foot of the hills.
    for (let i = 0; i < 7; i++) {
      const point = new V((i - 3) * 3.15 + rand(-1, 1), 0, side * rand(102, 109));
      end.tree(point, rand(3.8, 5.6), rand(3.5, 6.3), select(rand, leaves), i % 3);
      end.shrub(point, rand(2.2, 3.2), rand(1.5, 3.5), select(rand, shrubs));
      if (i === 2 || i === 6) end.datePalm(point, rand(12.6, 16), 2.38);
    }
    end.addTo(scene, mats, 'Distant avenues ' + side);
  }
  return obstacles;
}
