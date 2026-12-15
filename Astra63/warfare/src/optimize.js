import { BufferGeometry, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Merge compatible opaque surfaces in the local space of their moving joint.
// Mirrored or collapsed transforms stay on individual meshes, preserving winding.
function canBatch({ geometry: g, material: m }, local) {
  const { position, normal, uv } = g.attributes;
  return m.isMeshStandardMaterial && !m.transparent && local.determinant() > 1e-10 &&
    position?.itemSize === 3 && normal?.itemSize === 3 && (!uv || uv.itemSize === 2) &&
    g.drawRange.start === 0 && g.drawRange.count >= (g.index ?? position).count &&
    !Object.keys(g.morphAttributes).length && !g.morphTargetsRelative &&
    Object.keys(g.attributes).every(k => k === 'position' || k === 'normal' || k === 'uv') &&
    Object.values(g.attributes).every(a => !a.isInterleavedBufferAttribute &&
      a.array instanceof Float32Array && !a.normalized);
}

function combine(parts) {
  const indexed = parts.some(p => p.node.geometry.index);
  const needsUv = parts.some(p => p.node.geometry.attributes.uv);
  return mergeGeometries(parts.map(({ node, local }) => {
    // Transform copies only. A source mesh can share its geometry with another joint.
    const geo = new BufferGeometry().copy(node.geometry);
    const count = geo.attributes.position.count;
    if (indexed && !geo.index) geo.setIndex(Array.from({ length: count }, (_, i) => i));
    if (needsUv && !geo.attributes.uv) geo.setAttribute('uv', new Float32BufferAttribute(count * 2, 2));
    return geo.applyMatrix4(local);
  }));
}

function visible(node) {
  for (; node; node = node.parent) if (!node.visible) return false;
  return true;
}

function shadows(mesh) {
  // An alpha-blended canopy would otherwise cast an opaque silhouette.
  mesh.castShadow = !mesh.material.transparent;
  mesh.receiveShadow = true;
}

function axisDot(e, i, j) {
  return e[i] * e[j] + e[i + 1] * e[j + 1] + e[i + 2] * e[j + 2];
}

// Three handles orthogonal scaled axes in its instancing shader. Shear and
// reflection require the ordinary mesh normal matrix and winding correction.
function canInstance(m) {
  const e = m.elements;
  for (let i = 0; i < 12; i += 4) {
    for (let j = i + 4; j < 12; j += 4) {
      if (axisDot(e, i, j) ** 2 > 1e-14 * axisDot(e, i, i) * axisDot(e, j, j)) return false;
    }
  }
  return m.determinant() > 1e-10;
}

// Left/right pairs may have been authored as separate primitives. All other
// attribute layouts were excluded by canBatch. Require exact equality here.
function identical(a, b) {
  if (a === b) return true;
  function same(x, y) {
    if (x === y) return true;
    if (!x || !y || x.array.length !== y.array.length) return false;
    for (let i = 0; i < x.array.length; i++) if (x.array[i] !== y.array[i]) return false;
    return true;
  }
  return same(a.index, b.index) && same(a.attributes.position, b.attributes.position) &&
    same(a.attributes.normal, b.attributes.normal) && same(a.attributes.uv, b.attributes.uv);
}

// Keep the author's rig private and intact. Only its moving pivots and merged
// surfaces are attached to the scene. This works without a multi-draw extension.
function compile(source, moving, unfit) {
  const view = new Group();
  const pivots = [];
  const owned = new Set();
  const repeated = [];
  const instances = [];
  let count = 0;

  function collect(node, pivot, parentLocal) {
    if (moving.has(node)) {
      const joint = new Group();
      joint.name = node.name;
      joint.matrixAutoUpdate = false;
      view.add(joint);
      pivot = { node, joint, buckets: new Map() };
      pivots.push(pivot);
    }
    const local = pivot.node === node ? new Matrix4() : parentLocal.clone().multiply(node.matrix);
    if (node.isMesh) {
      const key = canBatch(node, local)
        ? [node.material.id, node.layers.mask, node.renderOrder].join('/')
        : node;
      if (!pivot.buckets.has(key)) pivot.buckets.set(key, []);
      pivot.buckets.get(key).push({ node, local });
    }
    for (const child of node.children) collect(child, pivot, local);
  }
  collect(source);

  // A track link or roller has its own moving joint but shares the geometry
  // of its neighbours. Instance those singletons across otherwise rigid batches.
  for (const { buckets } of pivots) {
    for (const [key, parts] of buckets) {
      const node = parts[0].node;
      if (parts.length !== 1 || typeof key !== 'string' || unfit.has(node)) continue;
      const set = repeated.find(([item]) => item.key === key && identical(item.node.geometry, node.geometry));
      const item = { node, buckets, key };
      if (set) set.push(item);
      else repeated.push([item]);
    }
  }
  for (const items of repeated) {
    if (items.length < 2) continue;
    const { geometry, material } = items[0].node;
    const mesh = new InstancedMesh(geometry, material, items.length);
    mesh.name = 'Instances_' + material.name;
    shadows(mesh);
    mesh.layers.mask = items[0].node.layers.mask;
    mesh.renderOrder = items[0].node.renderOrder;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    for (const { buckets, key } of items) buckets.delete(key);
    instances.push({ mesh, nodes: items.map(item => item.node) });
    owned.add(mesh);
    view.add(mesh);
    count++;
  }
  for (const { joint, buckets } of pivots) {
    if (!buckets.size) joint.removeFromParent();
    for (const parts of buckets.values()) {
      const merged = parts.length > 1 ? combine(parts) : null;
      if (merged) owned.add(merged);
      for (const { node, local } of (merged ? [parts[0]] : parts)) {
        const mesh = new Mesh(merged ?? node.geometry, node.material);
        mesh.name = merged ? 'Batch_' + node.material.name : node.name;
        mesh.matrixAutoUpdate = false;
        if (!merged) mesh.matrix.copy(local);
        shadows(mesh);
        mesh.renderOrder = node.renderOrder;
        mesh.layers.mask = node.layers.mask;
        joint.add(mesh);
        count++;
      }
    }
    buckets.clear();
  }
  function sync() {
    for (const { node, joint } of pivots) {
      if (!joint.parent) continue;
      joint.matrix.copy(node.matrixWorld);
      joint.matrixWorldNeedsUpdate = true;
      joint.visible = visible(node);
    }
    for (const { mesh, nodes } of instances) {
      mesh.count = 0;
      for (const node of nodes) {
        if (!visible(node)) continue;
        if (!canInstance(node.matrixWorld)) return false;
        mesh.setMatrixAt(mesh.count++, node.matrixWorld);
      }
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      if (mesh.boundingBox) mesh.computeBoundingBox();
    }
    return true;
  }
  return { view, owned, count, sync };
}

function revision(geometry) {
  if (!geometry) return 0;
  const { position, normal, uv } = geometry.attributes;
  return (position?.version ?? 0) + (normal?.version ?? 0) +
    (uv?.version ?? 0) + (geometry.index?.version ?? 0);
}

/**
 * Optional runtime wrapper for a freshly created, detached MODELING.md rig.
 * Measure or export the original rig first. Attach the returned root to the
 * scene and call its model's update(t, build, motion) as usual. Change faction
 * colors on the shared palette. dispose() leaves that palette available.
 *
 * optimization.before and .after count mesh submissions for this pose before
 * culling or shadow passes. Unexpected changes restore the full authoring rig.
 */
export function optimize(model, isBuilding = false) {
  if (model.optimization || model.root.parent) return model;
  const source = model.root;
  const root = new Group();
  root.name = source.name;
  root.userData = source.userData;
  const nodes = [];
  const geometries = new Set();
  const moving = new Set([source]);
  const unfit = new Set();
  const rotating = new Set(), stretched = new Set();
  const optimization = { before: 0, after: 0, batches: 0, fallback: false };
  source.updateMatrixWorld(true);
  source.traverse(node => {
    if (node.isMesh) {
      shadows(node);
      optimization.before++;
      geometries.add(node.geometry);
    }
    if (node.isInstancedMesh || node.isSkinnedMesh || node.isBatchedMesh || node.isLine ||
        node.isPoints || node.isSprite || node.morphTargetInfluences) optimization.fallback = true;
    if (!node.visible) moving.add(node);
    nodes.push({ node, matrix: node.matrix.clone(), rotation: node.quaternion.clone(),
      visible: node.visible, parent: node.parent,
      children: node.children.length, geometry: node.geometry, material: node.material,
      version: revision(node.geometry) });
  });
  function changed(item) {
    return item.node.visible !== item.visible || !item.matrix.equals(item.node.matrix);
  }
  // The samples only identify candidates. A pose outside this set can never
  // leave a newly animated piece frozen, because update checks every fixed joint.
  function probe(t, build, motion) {
    model.update(t, build, motion);
    source.updateMatrixWorld(true);
    for (const item of nodes) {
      const { node } = item;
      if (changed(item)) moving.add(node);
      if (!node.quaternion.equals(item.rotation)) rotating.add(node);
      if (node.scale.x !== node.scale.y || node.scale.y !== node.scale.z) stretched.add(node);
      if (node.isMesh && !canInstance(node.matrixWorld)) unfit.add(node);
    }
  }
  if (!optimization.fallback) {
    probe(0, 1, 0);
    probe(.419, 1, .56);
    for (const t of [.112, 1.21, 2.78, 3.34, 4.92, 5.79]) probe(t, 1, 1);
    probe(0, 1, 1);
  }
  function plan() {
    if (optimization.fallback) return null;
    // A rotating child under a telescoping parent can briefly shear between
    // two otherwise orthogonal poses. Keep that branch out of instancing.
    for (const joint of rotating) {
      for (let parent = joint.parent; parent; parent = parent.parent) {
        if (!stretched.has(parent)) continue;
        joint.traverse(node => unfit.add(node));
        break;
      }
    }
    const result = compile(source, moving, unfit);
    if (!result.owned.size) return null;
    result.fixed = nodes.filter(({ node }) => !moving.has(node));
    return result;
  }
  const ready = plan();
  let assembly = null;
  if (isBuilding && !optimization.fallback) {
    // Keep every folding, sliding or telescoping section independent until
    // it locks in place. Reuse both plans when the user scrubs the timeline.
    for (let i = 0; i < 16; i++) probe(i * .361, i / 16, i % 2);
    probe(0, 1, 1);
    assembly = plan();
  }
  function invalid({ node, parent, children, geometry, material, version }) {
    return (node !== source && node.parent !== parent) || node.children.length !== children ||
      node.geometry !== geometry || node.material !== material || revision(geometry) !== version;
  }
  let display = null;
  let disposed = false;
  function update(t, build = 1, motion = 1, ...controls) {
    if (disposed) return;
    model.update(t, build, motion, ...controls);
    let active = optimization.fallback ? null : isBuilding && build < 1 ? assembly : ready;
    if (active) {
      source.removeFromParent();
      source.updateMatrixWorld(true);
      if (nodes.some(invalid) || active.fixed.some(changed) || !active.sync()) {
        active = null;
        optimization.fallback = true;
      }
    }
    const next = active?.view ?? source;
    if (next !== display) {
      display?.removeFromParent();
      display = next;
      root.add(display);
      optimization.after = active?.count ?? optimization.before;
      optimization.batches = active?.owned.size ?? 0;
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    if (ready) for (const resource of ready.owned) resource.dispose();
    if (assembly) for (const resource of assembly.owned) resource.dispose();
    if (model.dispose) model.dispose();
    else for (const geometry of geometries) geometry.dispose();
  }
  update(0, 1, 1);
  return { ...model, root, update, dispose, optimization };
}
