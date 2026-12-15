// Run from warfare with node tools/game/portrait-atlas.mjs [--verify]
// The studio, model factories and palette are the same ones used by plates.mjs.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { catalog } from '../../src/catalog.js';

const dir = '.work/portrait-atlas';
const ids = catalog.map(item => item.id);
const config = { ids, w: 230, h: 180, columns: 6 };
const output = 'public/game/portrait-atlas.js';

// Two exposures with exactly the same geometry, lighting, shadows and camera.
// Custom faction dark and light swatches are affine in linear RGB. Their
// shaded response is zero on all unaffected surfaces, including white decals.
function gallery({ ids, w, h, columns }) {
  const { Studio, measure, contactShadow, createPalette, setTeamColor, factories } = window.gallery;
  const canvas = document.createElement('canvas');
  const studio = new Studio(canvas, { capture: true });
  studio.grid.visible = studio.floor.visible = false;
  studio.scene.background = null;
  studio.size(w, h);
  const paints = createPalette();
  const sheet = document.createElement('canvas');
  sheet.width = columns * w;
  sheet.height = Math.ceil(ids.length / columns) * 2 * h;
  const atlas = sheet.getContext('2d', { willReadFrequently: true });
  const scratch = document.createElement('canvas');
  scratch.width = w;
  scratch.height = h;
  const ctx = scratch.getContext('2d', { willReadFrequently: true });
  ctx.globalCompositeOperation = 'copy';

  const gl = studio.renderer.getContext(), packed = new Uint8Array(4 * w * h);
  function render(id, colors, raw = false) {
    const model = factories[id](paints);
    const info = measure(model, id);
    const shadow = contactShadow(info.extent.x, info.extent.z);
    studio.subject.add(model.root, shadow);
    model.root.traverse(node => {
      if (!node.isMesh) return;
      node.castShadow = !node.material.transparent;
      node.receiveShadow = true;
    });
    model.update(0, 1, Number(['drone', 'jet', 'vtol', 'jetpack'].includes(id)));
    studio.target.copy(info.target);
    studio.az = info.az;
    studio.el = info.el;
    studio.height = Math.max(info.w / studio.aspect, info.h) * 1.12;
    studio.lights(Math.max(info.w, info.h) * .86, info.target);
    const frames = colors.map(hex => {
      setTeamColor(paints, hex);
      studio.draw();
      if (raw) {
        // Studio converts to sRGB after MSAA. At partially covered edges
        // channels can exceed alpha, so read before the canvas clips them.
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, packed);
        const frame = ctx.createImageData(w, h);
        for (let row = 0; row < h; row++) {
          const start = 4 * w * (h - row - 1);
          frame.data.set(packed.subarray(start, start + 4 * w), row * w * 4);
        }
        return frame;
      }
      ctx.drawImage(canvas, 0, 0);
      return ctx.getImageData(0, 0, w, h);
    });
    studio.subject.clear();
    model.root.traverse(node => node.geometry?.dispose());
    shadow.material.dispose();
    return frames;
  }

  window.reference = (id, hex) => render(id, [hex])[0];
  window.response = i => atlas.getImageData(i % columns * w, (Math.floor(i / columns) * 2 + 1) * h, w, h).data;
  window.bake = index => {
    const [base, gain] = render(ids[index], ['#000000', '#ffffff'], true);
    const a = base.data, b = gain.data;
    let changed = 0;
    for (let i = 0; i < b.length; i += 4) {
      if (b[i + 3] !== a[i + 3]) throw Error('Mismatched portrait silhouette');
      for (let c = i; c < i + 3; c++) b[c] -= a[c];
      if (b[i] | b[i + 1] | b[i + 2]) changed++;
      // Store coverage on the response plane to preserve every base byte.
      a[i + 3] = 255;
    }
    const x = index % columns * w, y = Math.floor(index / columns) * 2 * h;
    atlas.putImageData(base, x, y);
    atlas.putImageData(gain, x, y + h);
    return changed;
  };
  window.encodedSheet = () => sheet.toDataURL('image/png').split(',')[1];
}

async function verify({ ids, w, h }) {
  const { paintPortraits } = window.gallery;
  const base = document.createElement('base');
  base.href = '../../';
  document.head.append(base);
  const host = document.body;
  const images = ids.map(id => {
    const img = new Image();
    img.dataset.model = id;
    img.src = 'public/thumbs/' + id + '.png';
    host.append(img);
    return img;
  });
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const original = images.map(img => img.src);
  const results = [], baseline = [];
  paintPortraits(host, '#2354DE');
  if (document.querySelector('script[src*="portrait-atlas.js"]')) throw Error('Unnecessary default load');
  for (const hex of ['#fd6421', '#14e4a2', '#8732ce']) {
    const previous = images.map(img => img.src);
    const t = performance.now();
    paintPortraits(host, '#cc33aa');
    for (let n = 0; n < 10; n++) paintPortraits(host, hex);
    while (images.some((img, i) => img.src === previous[i])) {
      if (performance.now() - t > 5000) throw Error('Portrait update timed out');
      await new Promise(requestAnimationFrame);
    }
    await Promise.all(images.map(img => img.decode()));
    const ms = Math.round(performance.now() - t);
    let changed = 0, error = 0, max = 0, fixedMax = 0;
    for (const [i, img] of images.entries()) {
      const expected = window.reference(ids[i], hex).data;
      const mask = window.response(i);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0);
      const actual = ctx.getImageData(0, 0, w, h).data;
      baseline[i] ??= actual;
      for (let p = 0; p < actual.length; p += 4) {
        const alpha = expected[p + 3];
        if (alpha !== actual[p + 3]) throw Error('Alpha changed on ' + ids[i]);
        const painted = mask[p] | mask[p + 1] | mask[p + 2];
        for (let c = p; c < p + 3; c++) {
          const diff = Math.abs(actual[c] - expected[c]) * alpha / 255;
          if (!painted) {
            if (baseline[i][c] !== actual[c]) throw Error('Non-faction pixel was recolored on ' + ids[i]);
            if (alpha === 255 && diff) throw Error('Opaque finish differs from Studio on ' + ids[i]);
            fixedMax = Math.max(fixedMax, diff);
          } else {
            error += diff; changed++; max = Math.max(max, diff);
          }
        }
      }
    }
    // The canvas can round premultiplied alpha by one display level.
    if (fixedMax > 1 || !changed || error / changed > 2) throw Error('Studio color mismatch for ' + hex);
    results.push({ hex, ms, meanPaintError: +(error / changed).toFixed(3), maxPaintError: +max.toFixed(2) });
  }
  paintPortraits(host, '#2354de');
  if (images.some((img, i) => img.src !== original[i])) throw Error('Cobalt source restoration failed');
  return results;
}

mkdirSync(dir, { recursive: true });
mkdirSync('public/game', { recursive: true });
const imports = ids.map(id => 'import ' + id + " from './src/models/" + id + ".js';");
await build({
  stdin: { resolveDir: process.cwd(), contents: [
    ...imports,
    "import { Studio, measure, contactShadow } from './src/studio.js';",
    "import { createPalette, setTeamColor } from './src/materials.js';",
    "import { paintPortraits } from './src/portraits.js';",
    'window.gallery = { Studio, measure, contactShadow, createPalette, setTeamColor, paintPortraits, factories: {'
      + ids.join(',') + '} };'
  ].join('\n') },
  outfile: dir + '/gallery.js', bundle: true, format: 'iife'
});
writeFileSync(dir + '/gallery.html', '<!doctype html><meta charset="utf-8"><body><script src="gallery.js"></script>');
const browser = await chromium.launch({
  headless: true, channel: process.env.CHROME_CHANNEL || 'chrome', args: ['--use-angle=swiftshader']
});
try {
  const page = await browser.newPage();
  page.on('pageerror', error => console.error(error));
  await page.goto(pathToFileURL(resolve(dir, 'gallery.html')).href);
  await page.evaluate(gallery, config);
  for (let i = 0; i < ids.length; i++) {
    const changed = await page.evaluate(index => window.bake(index), i);
    if (!changed) throw Error('No faction color on ' + ids[i]);
    console.log(ids[i], changed, 'painted pixels');
  }
  const input = Buffer.from(await page.evaluate(() => window.encodedSheet()), 'base64');
  // Encode all tiles losslessly in one pass. The script transports the image
  // even under file:// without tainting the canvas used to read its pixels.
  const bytes = execFileSync('ffmpeg', [
    '-v', 'error', '-i', 'pipe:0', '-frames:v', '1', '-c:v', 'libwebp',
    '-lossless', '1', '-compression_level', '6', '-pix_fmt', 'bgra', '-f', 'image2pipe', '-'
  ], { input, maxBuffer: 32 << 20, windowsHide: true });
  const src = 'data:image/webp;base64,' + bytes.toString('base64');
  const script = 'document.currentScript.atlas=' + JSON.stringify({ ...config, src }) + ';\n';
  writeFileSync(output, script);
  console.log(output, script.length, 'bytes');
  if (process.argv.includes('--verify')) {
    let loads = 0;
    page.on('request', req => { if (req.url().endsWith('/portrait-atlas.js')) loads++; });
    const results = await page.evaluate(verify, config);
    console.table(results);
    if (loads !== 1) throw Error('Expected one portrait script load, got ' + loads);
  }
} finally {
  await browser.close();
}
