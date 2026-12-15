import { AnimationClip, Quaternion, QuaternionKeyframeTrack, Scene, VectorKeyframeTrack } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildings as buildingIds, byId } from './catalog.js';
import {teamSlots} from './materials.js';
function assert(ok, message) { if (!ok) throw new Error(message); }

export const buildings = new Set(buildingIds);
export const seconds = 6;
export const fps = 30;
const frames = seconds * fps;
const tiny = 1e-6;

// Stable unique names support binding in Three, Blender and independent glTF players.
// Do not rename the artist's nodes until all procedural updates have been sampled.
export function nodeList(id, root) {
  const nodes = [];
  const names = new Set();
  root.traverse(node => {
    const suffix = node.name.replace(/[^\w-]+/g, '_') || (node.isMesh ? 'mesh' : 'joint');
    const base = node === root ? id : id + '_' + suffix;
    let name = base;
    for (let i = 2; names.has(name); ++i) name = base + '_' + i;
    names.add(name);
    nodes.push({ node, name });
  });
  return nodes;
}

export function setPose(model, clip, time) {
  model.update(time, clip === 'Build' ? time / seconds : 1, clip === 'Active' ? 1 : 0);
}

const props = ['position', 'quaternion', 'scale'];

function readTransform(node, prop, dst, start) {
  // Core glTF has no animated visibility. A near-zero local scale also hides children.
  if (prop === 'scale' && !node.visible) dst.fill(tiny, start, start + 3);
  else node[prop].toArray(dst, start);
}

// Collapse flat spans and constant velocities. Retain a key wherever glTF's LINEAR
// interpolation would exceed the error bound, including a spinning joint's full turns.
function reduceKeys(values, size) {
  const rot = size === 4;
  const result = [0];
  const predicted = [];
  // Never interpolate across 180 degrees: float32 rounding could reverse the spin.
  const arc = [0];
  if (rot) for (let f = 1; f <= frames; ++f) {
    let dot = 0;
    for (let j = f * 4; j < f * 4 + 4; ++j) dot += values[j] * values[j - 4];
    arc.push(arc[f - 1] + 2 * Math.acos(Math.min(1, dot)));
  }
  function segment(a, b) {
    if (rot && b > a + 1 && arc[b] - arc[a] > 2.9) {
      const middle = Math.floor((a + b) / 2);
      segment(a, middle);
      segment(middle, b);
      return;
    }
    let worst = 0.0002;
    let split = -1;
    for (let f = a + 1; f < b; ++f) {
      const k = (f - a) / (b - a);
      if (rot) Quaternion.slerpFlat(predicted, 0, values, a * 4, values, b * 4, k);
      for (let j = 0; j < size; ++j) {
        const estimate = rot ? predicted[j] : values[a * size + j] * (1 - k) + values[b * size + j] * k;
        const error = Math.abs(estimate - values[f * size + j]);
        if (error > worst) { worst = error; split = f; }
      }
    }
    if (split < 0) result.push(b);
    else { segment(a, split); segment(split, b); }
  }
  segment(0, frames);
  return result;
}

function sampleClip(model, nodes, clipName) {
  model.update(0, 1, 0);
  const channels = nodes.flatMap(({ node, name }) => props.map(prop => {
    const size = prop === 'quaternion' ? 4 : 3;
    const base = new Float64Array(size);
    readTransform(node, prop, base, 0);
    return { node, name, prop, size, base, data: new Float64Array(size * (frames + 1)) };
  }));
  for (let f = 0; f <= frames; ++f) {
    setPose(model, clipName, f / fps);
    for (const { node, prop, size, data } of channels) {
      const offset = f * size;
      readTransform(node, prop, data, offset);
      if (size === 4 && f) {
        // q and -q describe the same orientation. Keep successive samples continuous.
        let dot = 0;
        for (let i = offset; i < offset + 4; ++i) dot += data[i] * data[i - 4];
        if (dot < 0) for (let i = offset; i < offset + 4; ++i) data[i] *= -1;
      }
    }
  }
  const tracks = [];
  for (const { name, prop, size, base, data } of channels) {
    assert(data.every(Number.isFinite), name + '.' + prop + ': non-finite sample');
    // A constant offset relative to the default pose still needs an animation channel.
    if (data.every((v, i) => Math.abs(v - base[i % size]) < 1e-7)) continue;
    const keys = reduceKeys(data, size);
    const Track = size === 4 ? QuaternionKeyframeTrack : VectorKeyframeTrack;
    const values = keys.flatMap(f => Array.from(data.subarray(f * size, (f + 1) * size)));
    tracks.push(new Track(name + '.' + prop, keys.map(f => f / fps), values));
  }
  return tracks.length ? new AnimationClip(clipName, seconds, tracks) : null;
}

export async function encodeGLB(id, model, compactGeometry = () => {}) {
  const { root } = model;
  const nodes = nodeList(id, root);
  const isBuilding = buildings.has(id);
  const names = isBuilding ? ['Build', 'Idle', 'Active'] : ['Idle', 'Active'];
  const animations = names.map(name => sampleClip(model, nodes, name)).filter(Boolean);
  if (isBuilding) assert(animations.some(a => a.name === 'Build'), id + ' has no construction tracks');
  assert(animations.some(a => a.name === 'Active'), id + ' has no active animation');

  model.update(0, 1, 0);
  compactGeometry(nodes);
  const teamMaterials = new Set();
  for (const { node, name } of nodes) {
    node.name = name;
    if (!node.visible) node.scale.setScalar(tiny);
    if (node.isMesh) for (const m of [node.material].flat()) {
      if (teamSlots.includes(m.name)) teamMaterials.add(m.name);
    }
  }
  assert(teamMaterials.has('team'), id + ' has no team material');
  Object.assign(root.userData, {
    modelId: id, labelKo: byId[id]?.ko, labelEn: byId[id]?.en,
    kind: isBuilding ? 'building' : 'unit', teamMaterials: [...teamMaterials].sort(),
    loopClips: animations.map(a => a.name).filter(n => n !== 'Build'),
    ...(isBuilding ? { constructionClip: 'Build' } : {})
  });
  const scene = new Scene();
  scene.name = 'Warfare_' + id;
  scene.add(root);
  const data = await new GLTFExporter().parseAsync(scene, {
    binary: true, animations, onlyVisible: false, trs: true
  });
  return { bytes: data, animations };
}


