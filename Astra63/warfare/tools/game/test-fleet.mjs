// node tools/game/test-fleet.mjs [--missions]
import assert from 'node:assert/strict';
import * as T from 'three';
import { catalog, byId } from '../../src/catalog.js';
import { createPalette, setTeamColor } from '../../src/materials.js';
import { createFleet } from '../../src/game/fleet.js';

const factories = {};
for (const { id } of catalog) factories[id] = (await import('../../src/models/' + id + '.js')).default;
const down = new T.Vector3(0, -1, 0);
const ray = (x, z) => new T.Raycaster(new T.Vector3(x, 30, z), down);
const make = (id, kind, x, z, team = 0) => ({
  id, kind, x, z, team, yaw: 0, hp: 100, visible: true, build: 1,
  moving: false, active: true, building: byId[kind]?.type === 'building', cargo: 36, capacity: 80
});

// Exercise the optional DTO fields, cold culling, ray occlusion, faction
// changes and reuse of the same archetype across instances and frame order.
function visibility() {
  const scene = new T.Scene(), unrelated = new T.Group();
  scene.add(unrelated);
  const camera = new T.OrthographicCamera(-10, 10, 10, -10, .1, 60);
  camera.position.set(0, 30, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  let created = 0;
  function box(m) {
    created++;
    const root = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(.5, 1, 2), m.team);
    body.position.y = .5;
    root.add(body);
    return { root, update(t, b, motion) {
      assert(Number.isFinite(t + b + motion));
      body.scale.y = .2 + .8 * b;
    } };
  }
  const fleet = createFleet(scene, { box, other: box });
  const sim = { canSee: () => false, entities: [
    Object.freeze({ id: 0, kind: 'box', team: 0, x: 0, z: 0 }),
    { id: 1, kind: 'other', team: 0, x: 90, z: 0 },
    { id: 2, kind: 'other', team: 1, x: 3, z: 0 },
    { id: 3, kind: 'box', team: 0, x: 2, z: 1, hp: 0 }
  ] };
  const stats = fleet.update(sim, 0, .016, camera);
  assert.equal(created, 1);
  assert.deepEqual([stats.visible, stats.hidden, stats.culled], [1, 2, 1]);
  assert.equal(fleet.pick(ray(0, 0)), 0);
  assert.equal(fleet.pick(ray(.3, 0)), null, 'contact shadow must be ignored');
  const versions = fleet.root.children.map(mesh => mesh.instanceMatrix.version);
  fleet.update(sim, 0, 0, camera);
  assert.deepEqual(fleet.root.children.map(mesh => mesh.instanceMatrix.version), versions,
    'unchanged matrices should not require uploads');
  const contact = fleet.root.getObjectByName('Contact');
  sim.map = { w: 1, tiles: [6] };
  fleet.update(sim, 0, 0, camera);
  assert(contact.instanceMatrix.array[13] > .03, 'shadow clears the bridge deck');
  delete sim.map;
  const flying = { id: 7, team: 1, kind: 'box', visible: true, air: true, x: 0, z: 0 };
  sim.entities.push(flying);
  fleet.update(sim, 1, .016, camera);
  assert.equal(fleet.pick(ray(0, 0)), 7);
  flying.visible = false;
  sim.entities[0] = { ...sim.entities[0], yaw: Math.PI / 2 };
  fleet.update(sim, 2, 1 / 60, camera);
  assert.equal(fleet.pick(ray(0, .5)), 0, 'one frame of turn smoothing');
  for (let i = 0; i < 24; i++) fleet.update(sim, 2 + i / 60, 1 / 60, camera);
  assert.equal(fleet.pick(ray(.72, 0)), 0, 'completed turn');
  assert.equal(fleet.pick(ray(0, .72)), null);
  camera.position.x = 90;
  fleet.update(sim, 3, .016, camera);
  assert.equal(created, 2);
  assert.equal(fleet.pick(ray(0, 0)), null);
  assert.equal(fleet.pick(ray(90, 0)), 1);
  fleet.update({ entities: [] });
  assert.equal(fleet.stats.drawCalls, 0);
  assert.equal(fleet.pick(ray(90, 0)), null);
  fleet.dispose();
  assert.deepEqual(scene.children, [unrelated]);
}

function checkPalette(material, paints) {
  const { slots, team } = material.userData;
  const base = material.map.image.data;
  const emission = material.emissiveMap.image.data;
  const finish = material.roughnessMap.image.data;
  assert.strictEqual(material.roughnessMap, material.metalnessMap);
  assert.equal(material.map.minFilter, T.NearestFilter);
  for (const [i, name] of slots.entries()) {
    const p = paints[team][name], j = i * 4;
    const color = p.color.toArray();
    const glow = p.emissive.toArray().map(value => value * p.emissiveIntensity);
    for (let c = 0; c < 3; c++) {
      assert(Math.abs(base[j+c] - color[c]) < 1e-6, name + ' base');
      assert(Math.abs(emission[j+c] - glow[c]) < 1e-6, name + ' emission');
    }
    assert(Math.abs(finish[j+1] - p.roughness) < 1e-6, name + ' roughness');
    assert(Math.abs(finish[j+2] - p.metalness) < 1e-6, name + ' metalness');
  }
}

// Compare independent direct-material and lookup-material scenes in world
// space. The signatures include every indexed corner, grouped by actual paint.
function capture(fleet, paints) {
  const result = new Map(), checked = new Set(), world = new T.Matrix4();
  const normalMatrix = new T.Matrix3(), p = new T.Vector3(), n = new T.Vector3();
  const entries = (material, slot) => {
    const name = slot == null ? material.name : material.userData.slots[slot];
    const team = slot == null ? paints.findIndex(pal => pal[name]?.color.equals(material.color)) : material.userData.team;
    const key = name.startsWith('team') ? name + ':' + team : name;
    if (!result.has(key)) result.set(key, new Float64Array(10));
    return result.get(key);
  };
  let calls = 0, triangles = 0;
  fleet.root.updateMatrixWorld(true);
  fleet.root.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    const { material, geometry } = mesh;
    const count = mesh.isInstancedMesh ? mesh.count : 1;
    const { position, normal, uv } = geometry.attributes;
    const total = (geometry.index ?? position).count;
    calls++;
    triangles += total * count / 3;
    if (mesh.name === 'Contact') return;
    const slots = material.userData.slots;
    if (slots && !checked.has(material)) {
      checkPalette(material, paints);
      checked.add(material);
    }
    const sums = slots ? slots.map((_, k) => entries(material, k)) : [entries(material, null)];
    for (let i = 0; i < count; i++) {
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(i, world);
        assert(world.determinant() > 0);
        world.premultiply(mesh.matrixWorld);
      } else world.copy(mesh.matrixWorld);
      normalMatrix.getNormalMatrix(world);
      let prev = 0;
      for (let j = 0; j < total; j++) {
        const k = geometry.index ? geometry.index.getX(j) : j;
        const slot = slots ? Math.floor(uv.getX(k) * material.map.image.width) : 0;
        if (j % 3 && prev !== slot) assert.fail('interpolated palette index across a triangle');
        prev = slot;
        const sum = sums[slot];
        p.fromBufferAttribute(position, k).applyMatrix4(world);
        n.fromBufferAttribute(normal, k).applyNormalMatrix(normalMatrix);
        sum[0]++;
        sum[1] += p.x; sum[2] += p.y; sum[3] += p.z;
        sum[4] += n.x; sum[5] += n.y; sum[6] += n.z;
        sum[7] += p.dot(n); sum[8] += p.lengthSq(); sum[9] += p.x * p.z;
      }
    }
  });
  assert.equal(calls, fleet.stats.drawCalls);
  assert.equal(triangles, fleet.stats.triangles);
  for (const [key, sum] of result) if (sum[0] === 0) result.delete(key);
  return result;
}

function dispose(fleet) {
  const tracked = new Map();
  fleet.root.traverse(obj => {
    if (!obj.isMesh) return;
    const mat = obj.material;
    for (const resource of [obj.geometry, mat, mat.map, mat.emissiveMap, mat.roughnessMap,
      obj.isInstancedMesh ? obj : null]) if (resource) tracked.set(resource, 0);
  });
  for (const key of tracked.keys()) key.addEventListener('dispose', () => tracked.set(key, tracked.get(key) + 1));
  fleet.dispose();
  fleet.dispose();
  assert.equal(fleet.root.parent, null);
  for (const value of tracked.values()) assert.equal(value, 1, 'resource leak or double disposal');
}

function parity() {
  const paints = [createPalette(), createPalette('#df3347'), createPalette('#efa712')];
  const direct = createFleet(new T.Scene(), factories, { materialAtlas: false });
  const fleet = createFleet(new T.Scene(), factories);
  const sim = { entities: catalog.map(({ id }, i) => make(i, id, (i % 7) * 11, Math.floor(i / 7) * 13, i % 3)) };
  const totals = [];
  for (const [t, build, color] of [[0, 1, '#2354de'], [.93, .41, '#8d32cc'], [2.8, 0, '#27bf8a'], [5.2, 1, '#fea554']]) {
    for (const e of sim.entities) {
      e.build = e.building ? build : 1;
      e.moving = !e.building && t > 0;
      e.yaw = e.moving ? t : 0;
      e.cargo = t > 0 ? 0 : 36;
    }
    sim.teamColor = color;
    setTeamColor(paints[0], color);
    const input = JSON.stringify(sim);
    direct.update(sim, t, 1 / 60);
    fleet.update(sim, t, 1 / 60);
    assert.equal(JSON.stringify(sim), input, 'simulation must remain untouched');
    const expected = capture(direct, paints), actual = capture(fleet, paints);
    assert.equal(actual.size, expected.size);
    for (const [key, a] of expected) {
      const b = actual.get(key);
      assert(b, 'missing ' + key);
      assert.equal(a[0], b[0], key + ' corner count');
      for (let i = 1; i < a.length; i++) {
        assert(Math.abs(a[i] - b[i]) < .00001 * Math.max(1, a[0], Math.abs(a[i])),
          key + ' transform channel ' + i + ' at ' + t);
      }
    }
    assert(fleet.stats.drawCalls < direct.stats.drawCalls);
    if (!t) for (const e of sim.entities) assert.equal(fleet.pick(ray(e.x, e.z)), e.id, e.kind);
    totals.push({ build, direct: direct.stats.drawCalls, fleet: fleet.stats.drawCalls, triangles: fleet.stats.triangles });
  }
  console.table(totals);
  dispose(direct);
  dispose(fleet);
}

function population() {
  let starts = 0;
  const fleet = createFleet(new T.Scene(), { scout: p => { starts++; return factories.scout(p); } });
  const sim = { entities: Array.from({ length: 60 }, (_, i) => make(i, 'scout', (i % 10) * 3,
    Math.floor(i / 10) * 3, i % 2)) };
  for (let frame = 0; frame < 90; frame++) {
    for (const e of sim.entities) {
      e.moving = frame > e.id;
      e.x += e.moving ? .02 : 0;
      e.visible = frame < 30 || frame >= 60 || !(e.id % 2);
    }
    fleet.update(sim, frame / 60, 1 / 60);
    assert.equal(fleet.stats.visible, frame < 30 || frame >= 60 ? 60 : 30);
    if (!(frame % 29)) {
      for (const e of sim.entities) assert.equal(fleet.pick(ray(e.x, e.z)), e.visible ? e.id : null);
    }
  }
  assert.equal(starts, 1);
  assert(fleet.stats.drawCalls < 60, 'shared geometry failed to batch');
  console.log('60 scouts', fleet.stats.drawCalls, 'draws with', starts, 'source rig');
  dispose(fleet);
}

// Probe the game motions using short rays confined to a moving section.
// Changing passengers twice should not teleport a landed transport.
function activities() {
  const fleet = createFleet(new T.Scene(), factories);
  const gate = make(1, 'gate', 0, 0);
  const visitor = make(2, 'scout', 0, 3, 1);
  const sim = { entities: [gate, visitor], time: 0 };
  function step(frames = 1) {
    for (let i = 0; i < frames; i++) fleet.update(sim, sim.time += 1 / 60, 1 / 60);
  }
  const door = new T.Raycaster(new T.Vector3(1.1, 1, -6), new T.Vector3(0, 0, 1), .01, 8);
  visitor.visible = false;
  step(6);
  assert.equal(fleet.pick(door), gate.id, 'a hidden unit must not open a gate');
  visitor.visible = true;
  step(20);
  assert.equal(fleet.pick(door), null, 'gate opens for a visible ground unit');
  visitor.z = 8;
  step(30);
  assert.equal(fleet.pick(door), gate.id);
  gate.opening = 1;
  step();
  assert.equal(fleet.pick(door), null, 'explicit control overrides proximity');

  const empty = make(3, 'harvester', 0, 0);
  const full = make(4, 'harvester', 8, 0);
  sim.entities = [empty, full];
  empty.cargo = 0;
  full.cargo = full.capacity;
  const ore = x => new T.Raycaster(new T.Vector3(x, 4, -1), down, 0, 1.65);
  for (let i = 0; i < 3; i++) {
    sim.entities.reverse();
    step();
    assert.equal(fleet.pick(ore(0)), null, 'empty hopper');
    assert.equal(fleet.pick(ore(8)), full.id, 'visible load across shared poses');
  }
  full.cargo = 0;
  step(65);
  assert.equal(fleet.pick(ore(8)), null, 'deposit finished');

  const apc = make(5, 'apc', 0, 0);
  const ship = make(6, 'dropship', 10, 0);
  sim.entities = [apc, ship];
  apc.passengers = [];
  ship.passengers = [];
  const bay = new T.Raycaster(new T.Vector3(.35, 1.35, -3), new T.Vector3(0, 0, 1), .01, 1.1);
  const airborne = new T.Raycaster(new T.Vector3(10, 8, 0), down, .01, 4);
  step();
  assert.equal(fleet.pick(bay), apc.id);
  assert.equal(fleet.pick(airborne), ship.id);
  apc.passengers.push(visitor);
  ship.passengers.push(visitor);
  step(45);
  assert.equal(fleet.pick(bay), null, 'boarding door open');
  assert.equal(fleet.pick(airborne), null, 'ship descended');
  ship.passengers.pop();
  step();
  assert.equal(fleet.pick(airborne), null, 'unload at same height');
  step(140);
  assert.equal(fleet.pick(bay), apc.id);
  assert.equal(fleet.pick(airborne), ship.id);
  dispose(fleet);
}

async function missions() {
  const { Simulation } = await import('../../src/game/sim.js');
  const { CameraRig } = await import('../../src/game/camera.js');
  for (let id = 1; id <= 4; id++) {
    const sim = new Simulation(id);
    const { camera } = new CameraRig(sim.map, 1360, 800);
    const fleet = createFleet(new T.Scene(), factories);
    const { x, z } = sim.map.suggested;
    const site = sim.place(sim.mission.facility, x, z);
    assert(site.ok, site.reason);
    const building = sim.get(site.id);
    let peak = 0, picks = 0;
    for (let i = 0; i < 520; i++) {
      sim.tick();
      const s = fleet.update(sim, sim.time, .05, camera);
      assert.equal(s.visible + s.hidden + s.culled, sim.entities.length);
      peak = Math.max(peak, s.drawCalls);
      if (i % 20 === 0) {
        assert.equal(fleet.pick(ray(building.x, building.z)), site.id);
        picks++;
      }
    }
    assert.equal(building.build, 1);
    console.log('Mission', id, building.kind, picks, 'picks, peak', peak, 'draws');
    dispose(fleet);
  }
}

visibility();
parity();
population();
activities();
if (process.argv.includes('--missions')) await missions();
console.log('Fleet checks passed for', catalog.length, 'catalog models');
