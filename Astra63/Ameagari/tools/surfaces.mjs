// Run "node tools/surfaces.mjs" to rebuild these original, periodic PBR textures.
// ImageMagick 7 writes the JPEG containers. All samples are synthesized here.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/surfaces/', import.meta.url));
mkdirSync(out, { recursive: true });
let seed = 706160;
const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const grain = () => random() + random() + random() - 1.5;
const clamp = x => Math.max(0, Math.min(1, x));
const s = t => t * t * (3 - 2 * t);
const mask = (v, a, b) => s(clamp((v - a) / (b - a)));
const mix = (a, b, t) => a + t * (b - a);
const frac = x => x - Math.floor(x);

// Lattice wraps in both directions, including warped coordinates at knots.
function noise(nx, ny = nx) {
  const data = Float32Array.from({length:nx * ny}, () => 2 * random() - 1);
  return (u, v) => {
    const x = frac(u) * nx, y = frac(v) * ny;
    const ix = x | 0, iy = y | 0, i2 = (ix + 1) % nx;
    const j = iy * nx, j2 = (iy + 1) % ny * nx;
    const a = s(x - ix), b = s(y - iy);
    return mix(mix(data[j + ix], data[j + i2], a), mix(data[j2 + ix], data[j2 + i2], a), b);
  };
}

// Flowing rain dissolves old dirt. Long deposits taper into vertical capillaries.
function rain(count) {
  const a = noise(count, 4), b = noise(count * 4, 11), c = noise(16, 6);
  return (u, v, fine) => {
    const x = u + 0.0016 * c(u, v) + 0.00045 * fine;
    return mask(a(x,v) + b(x,v) * 0.74 + fine * 0.16, 0.55, 1.4);
  };
}

function mineral(kind) {
  const a = noise(5), b = noise(11), c = noise(31), d = noise(74), e = noise(163), f = noise(411);
  const line = noise(6, 8), rough = noise(105, 62), stain = rain(59), drip = rain(162);
  const block = kind === 'concrete', stone = kind === 'stone';
  return (u,v) => {
    const grit = grain(), grit2 = grain();
    const fine = e(u,v) + 0.7 * f(u,v) + grit * 0.55;
    const mid = c(u,v) + d(u,v) * 0.66 + fine * 0.52;
    const x = u + 0.013 * mid, y = v + 0.009 * d(u,v);
    const macro = a(x,y) + 0.68 * b(x,y) + 0.44 * mid;
    const pits = mask(f(u,v) + grit2 * 0.82 - 0.2 * mid, 0.91, 1.54);
    const flow = stain(u,v,fine) * 0.7 + drip(u,v,grit) * 0.49;
    const oxide = mask(macro * 0.76 + mid * 0.42 + grit * 0.44 + flow, 0.72, 1.68);
    const moss = mask(b(x,y) + mid * 0.51 + fine * 0.28 + grit * 0.25 + 0.65 * flow, 1.08, 1.65);
    const salt = mask(0.5 * fine + 0.72 * mid - macro + flow, 0.9, 1.7);
    // Fissures only occupy part of faintly warped contour lines.
    const path = line(u + 0.008 * mid, v + 0.011 * d(u,v) + 0.0026 * fine);
    const crack = mask(Math.abs(path), 0.018, 0.003) * mask(macro, 0.12, 0.8);
    const gritScale = stone ? 21 : block ? 29 : 12;
    const base = 212 + gritScale * grit + mid * 8 + fine * 7 + macro * 7
      - pits * (block ? 93 : 69) - flow * (stone ? 17 : 39)
      - oxide * (stone ? 41 : 32) + salt * 22 - crack * 65;
    const patina = moss * (block ? 1 : stone ? 0.84 : 0.38);
    const h = 0.55 + (grit2 * 0.12 + 0.08 * mid + 0.057 * fine)
      * (stone ? 0.96 : block ? 1 : 0.79) - 0.35 * pits + patina * 0.09 - crack * 0.38;
    const r = 0.95 - 0.21 * flow - 0.14 * oxide + 0.08 * rough(u,v) + 0.08 * grit2;
    return [base - patina * 72 + 5 * oxide, base - patina * 59, base - patina * 106 - 15 * oxide, h, r];
  };
}

function timber(bark) {
  const bend = noise(5,3), warp = noise(28,8), checks = noise(340,11), grainA = noise(167,24);
  const cap = noise(31,8), layers = noise(74,16), fibres = noise(421,57), plates = noise(25,19);
  const swale = noise(65,48), stain = rain(91);
  const knots = Array.from({length:14}, () => [random(), random(), 0.008 + random() * 0.022]);
  return (u,v) => {
    const fine = grain(), flake = swale(u,v);
    let x = u + (bark ? 0.011 : 0.0042) * bend(u,v) + 0.0012 * warp(u,v) + 0.00029 * fine;
    let knot = 0;
    for (const [ku,kv,r] of knots) {
      const dx = frac(u - ku + 0.5) - 0.5, dy = frac(v - kv + 0.5) - 0.5;
      const t = (dx * dx + 2.7 * dy * dy) / (r * r);
      if (t < 19) {
        x -= 1.05 * dx * (1 - mask(t,0,19)) / (1 + t * 0.45);
        knot += mask(t + flake * 0.22, 0.96, 0.3) * (0.77 + 0.18 * Math.sin(t * 26));
      }
    }
    const splits = mask(checks(x,v) - 0.21 * layers(x,v) + fine * 0.1, 0.75, 1.1);
    const filaments = fibres(x,v), ribbons = grainA(x,v);
    const bands = Math.pow(frac(x * 140 + 0.47 * layers(x,v)), 4);
    const rainTrack = stain(u,v,fine);
    const grainValue = layers(x,v) * 19 + 18 * ribbons + 22 * filaments + 9 * fine - 28 * bands;
    const rot = mask(0.69 * cap(x,v) + 0.3 * ribbons + 0.3 * fine + 0.4 * rainTrack, 0.42, 0.93);
    const rs = 0.94 + 0.08 * ribbons - 0.1 * rainTrack + 0.07 * fine;
    if (bark) {
      const split = x + .0034 * flake + .0014 * ribbons;
      const platesMask = mask(.73 * layers(split,v) + .7 * cap(split,v) + .215 * ribbons
        + .31 * plates(split,v) + .12 * fine, -.91, -.055);
      const grooves = mask(Math.abs(cap(split,v)) + .14 * ribbons, .22, .021);
      const lichen = mask(flake + 0.55 * cap(x,v) + 0.37 * fine, 0.91, 1.32);
      const base = 157 + 76 * platesMask + grainValue * 0.84 - 44 * splits + lichen * 15 - 28 * grooves;
      return [base - lichen * 32, base + lichen * 25, base - lichen * 39,
        0.17 + platesMask * 0.5 + 0.0015 * grainValue - splits * 0.14 - .16 * grooves, rs];
    }
    const value = 213 + grainValue - 70 * splits - 76 * knot - 25 * rainTrack - 33 * rot;
    return [value + 4 * cap(x,v), value, value - 12 * rot - 4 * cap(x,v),
      0.56 + 0.0033 * grainValue - 0.27 * splits - 0.16 * rot - 0.18 * knot, rs];
  };
}

function glaze(metal) {
  const a = noise(7), b = noise(27), c = noise(88), d = noise(304);
  const stain = rain(47), scuff = noise(8,387);
  return (u,v) => {
    const grit = grain(), mid = b(u,v) * 0.47 + c(u,v) * 0.32 + d(u,v) * 0.28 + 0.18 * grit;
    const sweep = stain(u,v,mid);
    const rust = mask(a(u,v) + mid + 0.25 * grit, 1.1, 1.57);
    const scratch = mask(scuff(u,v + 0.0013 * a(u,v)) - 0.2 * mid, 0.87, 1);
    const value = 204 + grit * 7 + mid * 11 - 24 * sweep - 13 * scratch;
    const wear = (metal ? 1 : 0.65) * rust;
    return [value - 17 * wear, value - 53 * wear, value - 88 * wear,
      0.45 + mid * 0.13 + grit * 0.055 + 0.18 * rust - 0.09 * scratch,
      0.94 - 0.35 * sweep + 0.22 * rust + 0.1 * mid + 0.06 * grit];
  };
}

function jpeg(name, n, pixels, quality, mono = false) {
  execFileSync('magick', ['-size', n + 'x' + n, '-depth', '8', mono ? 'gray:-' : 'rgb:-',
    '-sampling-factor', '4:4:4', '-quality', String(quality), out + name + '.jpg'],
    {input:Buffer.from(pixels), windowsHide:true});
}

function bake(type, n, width, height, relief, sample) {
  const rgb = new Uint8ClampedArray(n * n * 3), normal = new Uint8ClampedArray(rgb.length);
  const roughness = new Uint8ClampedArray(n * n), h = new Float32Array(n * n);
  for (let y = 0, i = 0; y < n; y++) {
    for (let x = 0; x < n; x++, i++) {
      const texel = sample(x / n, y / n);
      rgb[i*3] = texel[0]; rgb[i*3+1] = texel[1]; rgb[i*3+2] = texel[2];
      h[i] = texel[3] * relief; roughness[i] = texel[4] * 255;
    }
  }
  // +Y normals (OpenGL). The JPEG top scanline maps to the upper edge in Three.
  for (let y = 0, i = 0; y < n; y++) {
    for (let x = 0; x < n; x++, i++) {
      const dx = (h[y*n + (x+n-1)%n] - h[y*n + (x+1)%n]) * n / (2 * width);
      const dy = (h[(i+n) % h.length] - h[(i+h.length-n) % h.length]) * n / (2 * height);
      const t = 127.5 / Math.hypot(dx,dy,1);
      normal[i*3] = 127.5 + dx*t; normal[i*3+1] = 127.5 + dy*t; normal[i*3+2] = 127.5 + t;
    }
  }
  jpeg(type, n, rgb, 93); jpeg(type + '-n', n, normal, 93); jpeg(type + '-r', n, roughness, 86, true);
  const mean = a => (a.reduce((t,v) => t+v,0) / a.length / 255).toFixed(3);
  console.log(type, 'mean sRGB', mean(rgb), 'roughness', mean(roughness));
}

bake('concrete', 1024, 2.15, 2.15, 0.009, mineral('concrete'));
bake('stone', 1024, 1.42, 1.42, 0.0075, mineral('stone'));
bake('stucco', 1536, 3.72, 3.72, 0.0071, mineral('stucco'));
bake('wood', 1024, 1.13, 2.26, 0.0058, timber(false));
bake('bark', 768, 1.02, 2.04, 0.015, timber(true));
bake('roof', 512, 1.28, 1.28, 0.0027, glaze(false));
bake('metal', 512, 1.04, 1.04, 0.0019, glaze(true));
