import {asset} from './assets.js';
import { defaultTeam } from './materials.js';

async function decodeSheet(src) {
  // Drawing a large HTML image to a CPU canvas can otherwise trigger a
  // second full decode on the first pixel read.
  if (typeof createImageBitmap === 'function') {
    const binary = atob(src.slice(src.indexOf(',') + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
  }
  const sheet = new Image();
  sheet.src = src;
  await sheet.decode();
  return sheet;
}

// Only custom colors need the atlas. An external classic script also works
// from file://, where reading local thumbnail files into a canvas is blocked.
async function loadAtlas() {
  const script = document.createElement('script');
  script.src = asset('public/game/portrait-atlas.js');
  const { ids, columns, w, h, src } = await new Promise((resolve, reject) => {
    script.onload = () => resolve(script.atlas);
    script.onerror = () => reject(new Error('Portrait atlas unavailable'));
    document.head.append(script);
  });
  script.remove();
  const sheet = await decodeSheet(src);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.globalCompositeOperation = 'copy';
  const tiles = new Map();
  const linear = new Float32Array(256), srgb = new Uint8ClampedArray(8193);
  for (let i = 0; i < linear.length; i++) {
    const c = i / 255;
    linear[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  }
  for (let i = 0; i < srgb.length; i++) {
    const c = i / 8192;
    srgb[i] = 255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055);
  }

  function unpack(index) {
    const x = index % columns * w, y = Math.floor(index / columns) * 2 * h;
    ctx.drawImage(sheet, x, y, w, h, 0, 0, w, h);
    const image = ctx.getImageData(0, 0, w, h);
    ctx.drawImage(sheet, x, y + h, w, h, 0, 0, w, h);
    const delta = ctx.getImageData(0, 0, w, h).data;
    // Restore coverage from the response plane. WebGL stores premultiplied
    // channels, so undo premultiplication only after interpolation.
    const changed = [];
    for (let i = 0; i < delta.length; i += 4) {
      const alpha = image.data[i + 3] = delta[i + 3];
      if (!alpha) continue;
      if (!(delta[i] | delta[i + 1] | delta[i + 2])) {
        if (alpha < 255) for (let j = i; j < i + 3; j++) image.data[j] *= 255 / alpha;
        continue;
      }
      changed.push(i, 255 / alpha);
      for (let j = i; j < i + 3; j++) {
        const base = image.data[j];
        const lo = linear[base], hi = linear[Math.min(255, base + delta[j])];
        changed.push(lo, hi - lo);
      }
    }
    return { image, changes: new Float32Array(changed) };
  }

  return (id, color) => {
    const index = ids.indexOf(id);
    if (index < 0) return null;
    if (!tiles.has(id)) {
      tiles.set(id, unpack(index));
      if (tiles.size === ids.length) sheet.close?.();
    }
    const { image, changes } = tiles.get(id);
    const rgb = parseInt(color.slice(1), 16);
    const r = linear[rgb >> 16], g = linear[(rgb >> 8) & 255], b = linear[rgb & 255];
    const data = image.data;
    for (let i = 0; i < changes.length; i += 8) {
      const p = changes[i], scale = changes[i + 1];
      data[p] = scale * srgb[Math.round(8192 * (changes[i + 2] + r * changes[i + 3]))];
      data[p + 1] = scale * srgb[Math.round(8192 * (changes[i + 4] + g * changes[i + 5]))];
      data[p + 2] = scale * srgb[Math.round(8192 * (changes[i + 6] + b * changes[i + 7]))];
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL();
  };
}

const requests = new WeakMap(), pending = new Map(), cache = new Map();
let loading, scheduled = false, failed = false;

// Color pickers may deliver several requests before a frame is drawn. Keep
// only the newest one per element, and bound the work for a full gallery.
function schedule() {
  if (scheduled || !pending.size) return;
  scheduled = true;
  loading ??= loadAtlas();
  loading.then(paint => requestAnimationFrame(() => {
    scheduled = false;
    const deadline = performance.now() + 5;
    for (const [img, request] of pending) {
      pending.delete(img);
      const { id, color } = request;
      if (img.dataset.model !== id || (request.mounted && !img.isConnected)) {
        request.color = null;
        continue;
      }
      const recent = cache.get(id) ?? new Map();
      if (!recent.has(color)) {
        const url = paint(id, color);
        if (!url) continue;
        if (recent.size >= 2) recent.delete(recent.keys().next().value);
        recent.set(color, url);
        cache.set(id, recent);
      }
      img.src = recent.get(color);
      if (performance.now() >= deadline) break;
    }
    schedule();
  })).catch(error => {
    failed = true;
    pending.clear();
    console.warn('Keeping original portraits', error);
  });
}

/** Apply the current faction paint to existing and newly inserted model icons. */
export function paintPortraits(root, hex) {
  if (/^#[a-f0-9]{3}$/i.test(hex)) hex = hex.replace(/[a-f0-9]/gi, '$&$&');
  const color = /^#[a-f0-9]{6}$/i.test(hex) ? hex.toLowerCase() : defaultTeam;
  const standard = color === defaultTeam;
  if (failed) return;
  for (const img of root.querySelectorAll('img[data-model]')) {
    const old = requests.get(img);
    if (standard && !old) continue;
    const id = img.dataset.model;
    if (old?.id === id && old.color === color) continue;
    const fallback = asset('public/thumbs/' + id + '.png');
    const original = old ? (old.id === id ? old.original : fallback) : img.getAttribute('src') || fallback;
    if (standard) {
      pending.delete(img);
      img.src = original;
      requests.delete(img);
      continue;
    }
    const request = { id, original, color, mounted: img.isConnected };
    requests.set(img, request);
    const url = cache.get(id)?.get(color);
    if (url) {
      pending.delete(img);
      img.src = url;
    } else pending.set(img, request);
  }
  schedule();
}
