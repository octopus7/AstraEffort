// node tools/test-optimization.mjs [--stress] [hq tank ...]
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Matrix3, Matrix4, Mesh, Vector3 } from 'three';
import { createPalette, setTeamColor, teamSlots } from '../src/materials.js';
import { optimize } from '../src/optimize.js';
import { byId } from '../src/catalog.js';
import { modelIds } from './export.mjs';

const sourceDir = new URL('../src/models/', import.meta.url);
const stress = process.argv.includes('--stress');
const p = new Vector3(), n = new Vector3(), normal = new Matrix3(), world = new Matrix4();
const axes = [new Vector3(), new Vector3(), new Vector3()];

// Batches reorder surfaces. Compare actual indexed world-space triangle corners
// by their material object, count, coordinate/normal moments and joint moments.
function measurements(root, prefix) {
  const results = new Map();
  root.updateMatrixWorld(true);
  root.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    if (!prefix) assert(mesh.castShadow === !mesh.material.transparent && mesh.receiveShadow);
    const { geometry, material } = mesh;
    const { position, normal: normals, uv } = geometry.attributes;
    const { index, drawRange } = geometry;
    const end = Math.min((index ?? position).count, drawRange.start + drawRange.count);
    if (!results.has(material)) {
      results.set(material, { sum: new Float64Array(13), samples: stress ? [] : null });
    }
    const { sum, samples } = results.get(material);
    for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(i, world);
        assert(world.determinant() > 0, 'mirrored or singular instance');
        axes.forEach((axis, k) => axis.setFromMatrixColumn(world, k).normalize());
        axes.forEach((axis, k) => assert(Math.abs(axis.dot(axes[(k + 1) % 3])) < 1e-6, 'sheared instance'));
        world.premultiply(mesh.matrixWorld);
      } else world.copy(mesh.matrixWorld);
      if (prefix) world.premultiply(prefix);
      normal.getNormalMatrix(world);
      for (let j = drawRange.start; j < end; j++) {
        const vertex = index ? index.getX(j) : j;
        p.fromBufferAttribute(position, vertex).applyMatrix4(world);
        n.fromBufferAttribute(normals, vertex).applyNormalMatrix(normal);
        sum[0]++;
        sum[1] += p.x; sum[2] += p.y; sum[3] += p.z;
        sum[4] += n.x; sum[5] += n.y; sum[6] += n.z;
        sum[7] += p.x*p.x; sum[8] += p.y*p.y; sum[9] += p.z*p.z;
        sum[10] += p.x*p.y; sum[11] += p.z*p.y; sum[12] += p.dot(n);
        if (samples) samples.push(.47*p.x + .81*p.y + .53*p.z + .23*n.x + .37*n.y +
          .67*n.z + (uv ? .13*uv.getX(vertex) + .17*uv.getY(vertex) : 0));
      }
    }
  });
  return results;
}

function compare(original, optimized, label) {
  const actual = measurements(optimized.root);
  const expected = measurements(original.root, optimized.root.matrixWorld);
  assert.equal(actual.size, expected.size, label);
  for (const [material, { sum: input, samples }] of expected) {
    const output = actual.get(material)?.sum;
    assert(output, label + ': lost material reference ' + material.name);
    assert.equal(output[0], input[0], label + ': changed triangle count on ' + material.name);
    for (let i = 1; i < input.length; i++) {
      assert(Math.abs(input[i] - output[i]) <= 2e-6 * Math.max(1, input[0], Math.abs(input[i])),
        label + ': transform mismatch on ' + material.name + ', channel ' + i);
    }
    // Compare a projection of every triangle corner even when the aggregate
    // moments might agree, e.g. when two UVs were swapped on a symmetric part.
    if (samples) {
      const a = Float64Array.from(samples).sort();
      const b = Float64Array.from(actual.get(material).samples).sort();
      for (let i = 0; i < a.length; i++) {
        if (Math.abs(a[i] - b[i]) > 1e-5) assert.fail(label + ' corner mismatch on ' + material.name);
      }
    }
  }
}

// A palette is mutable within one faction and isolated between factions, even
// when a player rebuilds the same asset and then retires just one copy.
function verifyFactions(optimized, create, palette, isBuilding) {
  const second = createPalette('#0c8b9f');
  const other = optimize(create(second), isBuilding);
  function verify(model, expected) {
    let primary = false;
    model.root.traverse(node => {
      if (!node.isMesh || !teamSlots.includes(node.material.name)) return;
      assert.strictEqual(node.material, expected[node.material.name]);
      if (node.material === expected.team) primary = true;
    });
    assert(primary);
  }
  for (const progress of [1, .2, .8, 0, 1]) {
    optimized.update(.1, isBuilding ? progress : 1, 1);
    other.update(4.7, isBuilding ? progress : 1, .3);
    setTeamColor(palette, progress > .5 ? '#fa8b25' : '#9058ca');
    verify(optimized, palette);
    verify(other, second);
    assert.equal(second.team.color.getHexString(), '0c8b9f');
  }
  other.dispose();
  verify(optimized, palette);
}

function test(id, create, isBuilding, late = false) {
  const palette = createPalette();
  const original = create(palette);
  // Keep an independent authoring rig, so a mutation during optimization
  // cannot affect both sides of the comparison.
  const input = create(palette);
  const optimized = optimize(input, isBuilding);
  const { root, optimization } = optimized;
  const disposals = new Map();
  let hasTeam = false;
  function track(node) {
    if (node.isMesh) disposals.set(node.geometry, 0);
    if (node.isInstancedMesh) disposals.set(node, 0);
    if (node.isMesh && teamSlots.includes(node.material.name)) {
      assert.strictEqual(node.material, palette[node.material.name], id + ' detached team material');
      if (node.material === palette.team) hasTeam = true;
    }
  }
  input.root.traverse(track);
  assert(hasTeam, id + ' has no primary team panel');
  root.traverse(track);
  optimized.update(.25, isBuilding ? .25 : 1, .5);
  root.traverse(track);
  const assembling = optimization.after;
  root.position.set(2.7, .4, -1.8);
  root.rotation.set(.12, 1.03, -.05);
  root.scale.set(1.15, 1.02, .87);
  const fixedColors = Object.entries(palette).filter(([slot]) => !teamSlots.includes(slot))
    .map(([,material]) => [material, material.color.clone()]);
  setTeamColor(palette, '#db6630');
  assert.equal(palette.team.color.getHexString(), 'db6630');
  for (const [mat, color] of fixedColors) assert(mat.color.equals(color));
  for (const [t, build, motion] of [
    [0,1,1], [1.643,1,0], [2.81,.87,.54], [4.735,0,0], [3.387,.42,1],
    [2.742,1,1], [4.57,1,.2], [0,1,0], [5.99,.999,0], [6,1,1]
  ]) {
    original.update(t, isBuilding ? build : 1, motion);
    optimized.update(t, isBuilding ? build : 1, motion);
    compare(original, optimized, id + ' at ' + t);
    assert(!optimization.fallback, id + ' unexpectedly fell back to the full rig');
  }
  for (let frame = 0; frame < 360; frame++) {
    optimized.update(frame / 60, isBuilding && frame < 180 ? frame / 180 : 1, frame % 2 ? 1 : 0);
    assert(!optimization.fallback, id + ' unexpected fallback on frame ' + frame);
  }
  if (id === 'gate') {
    optimized.update(0, 1, 0, 0);
    const closed = measurements(root);
    optimized.update(0, 1, 0, 1);
    assert.notDeepEqual(measurements(root), closed, 'manual opening control was lost');
  }
  if (stress) {
    verifyFactions(optimized, create, palette, isBuilding);
    let seed = 274335;
    const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    for (let frame = 0; frame < 3000; frame++) {
      const progress = isBuilding && frame % 4 ? random() : 1;
      if (frame % 100 === 0) setTeamColor(palette, Math.floor(random() * 16777216));
      optimized.update(random() * 500, progress, random());
      root.updateMatrixWorld(true);
      assert(!optimization.fallback, id + ' on random pose ' + frame);
    }
    original.update(0, 1, 1);
    optimized.update(0, 1, 1);
    compare(original, optimized, id + ' after stress');
  }
  assert(optimization.after <= optimization.before);
  const result = { model: id, ...optimization, assembling };
  for (const obj of disposals.keys()) obj.addEventListener('dispose', () => {
    disposals.set(obj, disposals.get(obj) + 1);
  });
  for (const material of Object.values(palette)) {
    material.addEventListener('dispose', () => assert.fail('disposed shared palette'));
  }
  if (late) {
    original.update(17, 1, 1);
    optimized.update(17, 1, 1);
    assert(optimization.fallback);
    compare(original, optimized, 'late motion');
  }
  optimized.dispose();
  optimized.dispose();
  for (const count of disposals.values()) assert.equal(count, 1, id + ' resource leak/double disposal');
  return result;
}

// Mixed index layouts, shared geometry, a hidden part, a mirrored panel,
// instanced animated pieces and an unexpected new motion after startup.
const probe = test('fixture', m => {
  const root = new Group(), shape = new BoxGeometry(.4, .5, .6);
  const latch = new Mesh(shape, m.team), mirror = new Mesh(shape, m.team);
  mirror.scale.x = -1;
  const panel = new Mesh(shape.toNonIndexed().deleteAttribute('uv'), m.team);
  panel.position.x = 1;
  root.add(latch, mirror, panel);
  const fans = Array.from({ length: 4 }, () => new Mesh(shape, m.ivory));
  root.add(...fans);
  function update(t, b, motion) {
    root.position.y = b * 1.2;
    latch.position.z = t === 17 ? 2 : 0;
    for (const [i, fan] of fans.entries()) {
      fan.visible = i !== 2 || motion > .6;
      fan.rotation.x = (i + 1) * t;
      fan.position.x = i;
    }
  }
  update(0, 1, 1);
  return { root, update };
}, true, true);
assert.equal(probe.after, 3);

const results = [];
for (const id of await modelIds(process.argv.slice(2).filter(arg => arg !== '--stress'))) {
  assert(byId[id], 'missing catalog entry ' + id);
  const { default: create } = await import(new URL(id + '.js', sourceDir));
  results.push(test(id, create, byId[id].type === 'building'));
}
console.table(results);
const total = key => results.reduce((sum, item) => sum + item[key], 0);
console.log('Deployed mesh submissions per pass:', total('before'), '=>', total('after'));
console.log('With all buildings assembling:', total('before'), '=>', total('assembling'));
