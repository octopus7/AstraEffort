// node tools/verify-glb.mjs [hq power ...] — import the shipped GLBs and replay them.
// node tools/verify-glb.mjs --blender — also verify Blender import and write validation.json.
// Set BLENDER_BIN to override the Blender executable.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AnimationMixer, Box3, REVISION, Triangle, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { byId, catalog } from '../src/catalog.js';
import { bindTeam, createPalette, setTeamColor, teamSlots } from '../src/materials.js';
import { buildings, fps, loadModel, modelIds, nodeList, outputDir, seconds, setPose } from './export.mjs';

function checkPaint(scene) {
  // Verify that a recoloured clone and the original can share geometry at the same time.
  const second = scene.clone(true);
  const palette = createPalette();
  const original = createPalette();
  bindTeam(second, palette);
  setTeamColor(palette, '#ce2934');
  const slots = new Set();
  for (const root of [second, scene]) {
    root.traverse(node => {
      if (!node.isMesh) return;
      for (const m of [node.material].flat()) {
        const team = teamSlots.includes(m.name);
        const reference = root === second && team ? palette : original;
        const expected = reference[m.name];
        assert(expected, 'Unexpected material ' + m.name);
        assert.equal(m.color.getHex(), expected.color.getHex(), 'Colour mismatch on ' + m.name);
        for (const key of ['roughness', 'metalness', 'opacity', 'transparent', 'side']) {
          assert.equal(m[key], expected[key], m.name + ' mismatched ' + key);
        }
        for (const c of ['r', 'g', 'b']) {
          const source = expected.emissive[c] * expected.emissiveIntensity;
          assert(Math.abs(m.emissive[c] * m.emissiveIntensity - source) < 1e-5, 'Emission mismatch on ' + m.name);
        }
        if (team) {
          assert.equal(m.userData.teamSlot, m.name, 'Missing slot metadata on ' + m.name);
          slots.add(m.name);
        }
      }
    });
  }
  assert(slots.has('team'), 'Missing primary team paint');
  assert.deepEqual(scene.children[0].userData.teamMaterials, [...slots].sort());
}

function countTriangles(scene) {
  let count = 0;
  const checked = new Set();
  const face = new Triangle();
  const normal = new Vector3(), mean = new Vector3();
  scene.traverse(node => {
    if (!node.isMesh) return;
    const g = node.geometry;
    count += (g.index || g.attributes.position).count / 3;
    if (checked.has(g)) return;
    checked.add(g);
    for (const attribute of Object.values(g.attributes)) {
      assert(attribute.array.every(Number.isFinite), 'Invalid geometry in ' + node.name);
    }
    if (g.index) assert(g.index.array.every(n => n < g.attributes.position.count), 'Invalid triangle index');
    const { position, normal: normals } = g.attributes;
    for (let i = 0; i < normals.count; ++i) {
      if (Math.abs(normal.fromBufferAttribute(normals, i).length() - 1) > 0.001) {
        throw new Error(node.name + ': invalid normal at vertex ' + i);
      }
    }
    for (let i = 0; i < (g.index || position).count; i += 3) {
      const a = g.index ? g.index.getX(i) : i;
      const b = g.index ? g.index.getX(i+1) : i+1;
      const c = g.index ? g.index.getX(i+2) : i+2;
      face.setFromAttributeAndIndices(position, a, b, c);
      if (face.getArea() < 1e-12) throw new Error(node.name + ': degenerate triangle ' + i/3);
      mean.fromBufferAttribute(normals, a).add(normal.fromBufferAttribute(normals, b))
        .add(normal.fromBufferAttribute(normals, c));
      if (face.getNormal(normal).dot(mean) < -0.5) throw new Error(node.name + ': opposed normals at triangle ' + i/3);
    }
  });
  assert(count > 0 && Number.isInteger(count), 'Invalid triangles');
  return count;
}

function checkMesh(src, dst) {
  // Index buffers may differ after welding. Compare the actual triangle stream.
  assert(dst.isMesh, 'Lost mesh: ' + dst.name);
  assert.equal(dst.material.name, src.material.name, 'Wrong material on ' + dst.name);
  const a = src.geometry, b = dst.geometry;
  const count = (a.index || a.attributes.position).count;
  assert.equal((b.index || b.attributes.position).count, count, dst.name);
  for (const key of ['position', 'normal', 'uv']) {
    const from = a.attributes[key], to = b.attributes[key];
    if (!from) continue;
    assert.equal(to?.itemSize, from.itemSize, 'Missing ' + key + ' on ' + dst.name);
    for (let i = 0; i < count; ++i) {
      const left = (a.index ? a.index.getX(i) : i) * from.itemSize;
      const right = (b.index ? b.index.getX(i) : i) * to.itemSize;
      for (let j = 0; j < from.itemSize; ++j) {
        if (Math.abs(from.array[left+j] - to.array[right+j]) > 1e-5) {
          throw new Error(dst.name + ': ' + key + ' changed at vertex ' + i);
        }
      }
    }
  }
}

const collapsed = new Vector3(0, 0, 0);

function poseError(src, dst) {
  const a = src.quaternion, b = dst.quaternion;
  const sign = a.dot(b) < 0 ? -1 : 1;
  const rotation = Math.hypot(a.x - sign*b.x, a.y - sign*b.y, a.z - sign*b.z, a.w - sign*b.w);
  return Math.max(rotation, dst.position.distanceTo(src.position), dst.scale.distanceTo(src.visible ? src.scale : collapsed));
}

function replay(scene, clips, model, id) {
  const mixer = new AnimationMixer(scene);
  const loaded = new Map();
  scene.traverse(node => loaded.set(node.name, node));
  const nodes = nodeList(id, model.root).map(({ node, name }) => {
    assert(loaded.has(name), 'Missing node ' + name);
    if (node.isMesh) checkMesh(node, loaded.get(name));
    return [node, loaded.get(name)];
  });
  let worst = 0;
  const check = label => {
    for (const [src, dst] of nodes) {
      const error = poseError(src, dst);
      worst = Math.max(worst, error);
      if (!(error < 0.001)) throw new Error(label + ' ' + dst.name + ' pose error: ' + error);
    }
  };
  check('Rest pose');
  // Measure imported vertices so placement tools can use the real footprint and height.
  const dimensions = () => {
    scene.updateMatrixWorld(true);
    const size = new Box3().setFromObject(scene, true).getSize(new Vector3());
    return size.toArray().map(value => Number(value.toFixed(5)));
  };
  const restSizeXYZ = dimensions();
  const construction = [];
  for (const clip of clips) {
    assert.equal(clip.duration, seconds, clip.name + ' duration');
    assert(clip.validate(), 'Invalid tracks in ' + clip.name);
    const action = mixer.clipAction(clip).play();
    // Scrub the imported clip at every sampled timestamp, including construction in reverse.
    const end = fps * seconds;
    for (let i = 0; i <= (clip.name === 'Build' ? end * 2 : end); ++i) {
      const t = (i > end ? end * 2 - i : i) / fps;
      action.time = t;
      mixer.update(0);
      setPose(model, clip.name, t);
      check(clip.name + '@' + t);
      if (clip.name === 'Build' && i <= end && i % (end / 4) === 0) {
        construction.push({ progress: i / end, height: dimensions()[1] });
      }
    }
    if (clip.name !== 'Build') {
      setPose(model, clip.name, 0);
      check(clip.name + ' loop seam');
    }
    action.stop();
  }
  return {
    meshes: nodes.filter(([node]) => node.isMesh).length,
    restSizeXYZ, ...(construction.length ? { construction } : {}), maxLocalPoseError: worst
  };
}

export async function verify(id, bytes, model) {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const { scene, animations } = await new GLTFLoader().parseAsync(buffer, '');
  const clips = animations.map(a => a.name);
  const metadata = scene.children[0].userData;
  assert.equal(metadata.modelId, id);
  assert.equal(metadata.labelKo, byId[id]?.ko);
  assert.equal(metadata.labelEn, byId[id]?.en);
  assert.equal(metadata.kind, byId[id]?.type);
  assert.equal(clips.includes('Build'), buildings.has(id), 'Incorrect construction clip');
  assert(clips.includes('Active'), 'Missing active clip');
  const triangles = countTriangles(scene);
  assert.equal(triangles, countTriangles(model.root), 'Triangle count changed on export');
  checkPaint(scene);
  const motion = replay(scene, animations, model, id);
  return {
    id, label: byId[id]?.ko, kind: scene.children[0].userData.kind,
    file: id + '.glb', bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'),
    triangles, ...motion, teamMaterials: scene.children[0].userData.teamMaterials,
    clips, tracks: Object.fromEntries(animations.map(a => [a.name, a.tracks.length]))
  };
}

// Import into a separate unsaved factory scene per model. Compare the very same
// bytes across both readers, even if another tool is concurrently writing files.
function blenderAudit(records) {
  const win = join(process.env.ProgramFiles || 'C:/Program Files', 'Blender Foundation', 'Blender 5.0', 'blender.exe');
  const exe = process.env.BLENDER_BIN || (process.platform === 'win32' && existsSync(win) ? win : 'blender');
  const python = `
import bpy, hashlib, json, pathlib, sys
args = sys.argv[sys.argv.index('--')+1:]
models = {}
for model_id in args[1:]:
    path = pathlib.Path(args[0]) / (model_id + '.glb')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    assert bpy.ops.import_scene.gltf(filepath=str(path)) == {'FINISHED'}, model_id
    models[model_id] = {
        'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
        'meshes': sum(o.type == 'MESH' for o in bpy.context.scene.objects),
        'clips': sorted(a.name for a in bpy.data.actions),
        'teamMaterials': sorted(m.name for m in bpy.data.materials if m.name.startswith('team'))
    }
print('AUDIT ' + json.dumps({'version': bpy.app.version_string, 'models': models}))
`;
  const job = spawnSync(exe, [
    '--background', '--factory-startup', '--disable-autoexec', '--threads', '1',
    '--python-exit-code', '1', '--python-expr', python, '--',
    fileURLToPath(outputDir), ...records.map(row => row.id)
  ], { windowsHide: true, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 120000 });
  if (job.error) throw job.error;
  assert.equal(job.status, 0, job.stderr + job.stdout.slice(-1500));
  const line = job.stdout.split(/\r?\n/).find(s => s.startsWith('AUDIT '));
  assert(line, 'Missing Blender import results');
  const report = JSON.parse(line.slice(6));
  for (const row of records) {
    const actual = report.models[row.id];
    assert.equal(actual.sha256, row.sha256, row.id + ' changed during import');
    assert.equal(actual.meshes, row.meshes, row.id + ' Blender meshes');
    assert.deepEqual(actual.clips, [...row.clips].sort(), row.id + ' Blender clips');
    assert.deepEqual(actual.teamMaterials, row.teamMaterials, row.id + ' Blender paint');
    row.blenderImport = 'passed';
  }
  return report.version;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2);
  const useBlender = args.includes('--blender');
  const requested = args.filter(a => a !== '--blender');
  const ids = await modelIds(requested);
  const records = [];
  let size = 0, triangles = 0, builds = 0, clips = 0;
  for (const id of ids) {
    const bytes = await readFile(new URL(id + '.glb', outputDir));
    const result = await verify(id, bytes, await loadModel(id));
    records.push(result);
    size += bytes.length;
    triangles += result.triangles;
    builds += Number(result.clips.includes('Build'));
    clips += result.clips.length;
    console.log(id + '.glb OK', result.triangles + ' triangles, team paint, ' + result.clips.join(' / '));
  }
  console.log('Verified', ids.length, 'GLBs ·', builds, 'buildings ·', ids.length - builds, 'units ·',
    clips, 'clips ·', triangles, 'triangles ·', size, 'bytes');
  if (useBlender) {
    const blender = blenderAudit(records);
    console.log('Blender', blender, 'accepted all', records.length, 'models');
    // A subset run should never replace the audit for the complete collection.
    if (!requested.length) {
      assert.deepEqual(ids, catalog.map(item => item.id).sort(), 'Mismatched asset catalog');
      const report = {
        verifiedAt: new Date().toISOString(), status: 'passed',
        tools: { node: process.version, threeRevision: REVISION, blender },
        totals: { models: ids.length, buildings: builds, units: ids.length - builds, clips, triangles, bytes: size },
        checks: {
          three: ['GLB 2 header', 'triangle positions, normals, UVs and materials', 'face area and normal orientation',
            'material roughness, metalness, opacity, sidedness and emission', 'independent team colours',
            'sampled local transforms', 'reverse construction', 'animation loop endpoints'],
          blender: ['import', 'file hash', 'mesh count', 'action names', 'team material names'],
          fps, clipSeconds: seconds, localPoseTolerance: 0.001
        },
        models: records
      };
      await writeFile(new URL('validation.json', outputDir), JSON.stringify(report, null, 2) + '\n');
      console.log('Saved public/models/validation.json');
    }
  }
}
