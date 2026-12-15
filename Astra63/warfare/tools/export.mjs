// node tools/export.mjs [hq power ...]   — no browser or graphics context required.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createPalette } from '../src/materials.js';
import {encodeGLB} from '../src/encode.js';
export {buildings, fps, seconds, nodeList, setPose} from '../src/encode.js';

const sourceDir = new URL('../src/models/', import.meta.url);
export const outputDir = new URL('../public/models/', import.meta.url);
// GLTFExporter reads the two binary chunks via FileReader, even in Node.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

export async function modelIds(args = process.argv.slice(2)) {
  const files = (await readdir(sourceDir)).filter(f => f.endsWith('.js')).sort();
  const ids = args.length ? [...new Set(args)] : files.map(f => f.slice(0, -3));
  assert(ids.length, 'No source models found');
  for (const id of ids) {
    assert(/^[\w-]+$/.test(id) && files.includes(id + '.js'), 'Unknown model ID: ' + id);
  }
  return ids;
}

export async function loadModel(id) {
  const { default: create } = await import(new URL(id + '.js', sourceDir));
  const palette = createPalette();
  const model = create(palette);
  model.update(0, 1, 0);
  return { ...model, palette };
}

// Share identical geometry even when independently created or using different paint.
// Weld repeated vertices on bevelled non-indexed parts without losing UV/normal seams.
function compactGeometry(nodes) {
  const shared = new Map();
  const buffers = new Map();
  function intern(name, attr) {
    // Standard shape families often reuse normals, UVs and topology despite different sizes.
    const hash = createHash('sha256').update(attr.array).digest('hex');
    const key = [name, attr.array.constructor.name, attr.itemSize, attr.normalized, hash].join(':');
    if (!buffers.has(key)) buffers.set(key, attr);
    return buffers.get(key);
  }
  for (const { node } of nodes) {
    if (!node.isMesh) continue;
    const g = node.geometry;
    const hash = createHash('sha256').update(JSON.stringify([g.groups, g.drawRange]));
    for (const [name, attr] of Object.entries({ ...g.attributes, indices: g.index })) {
      if (!attr) continue;
      hash.update([name, attr.array.constructor.name, attr.itemSize, attr.count, attr.normalized].join(':'));
      hash.update(attr.array);
    }
    const key = hash.digest('hex');
    if (!shared.has(key)) {
      let output = g;
      if (!g.index) {
        const welded = mergeVertices(g, 1e-6);
        if (welded.attributes.position.count < 0.85 * g.attributes.position.count) output = welded;
      }
      for (const [name, attr] of Object.entries(output.attributes)) {
        output.setAttribute(name, intern(name, attr));
      }
      if (output.index) output.setIndex(intern('indices', output.index));
      shared.set(key, output);
    }
    node.geometry = shared.get(key);
  }
}

export async function makeGLB(id,model) {
  const {bytes,animations}=await encodeGLB(id,model,compactGeometry);
  return {bytes:Buffer.from(bytes),animations};
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const ids = await modelIds();
  await mkdir(outputDir, { recursive: true });
  for (const id of ids) {
    const { bytes, animations } = await makeGLB(id, await loadModel(id));
    await writeFile(new URL(id + '.glb', outputDir), bytes);
    const clips = animations.map(a => a.name + ':' + a.tracks.length).join(' ');
    console.log(id + '.glb', Math.round(bytes.length / 1024) + ' KiB', clips);
  }
}
