import assert from 'node:assert/strict';
import test from 'node:test';
import { createMap } from '../../src/game/maps.js';
import { Simulation } from '../../src/game/sim.js';
import { isValidSave } from '../../src/game/validate-save.js';

function advance(sim, ticks) {
  for (let i = 0; i < ticks; i++) sim.tick();
}

function rejectChanges(sim, changes) {
  const original = sim.snapshot();
  assert.equal(isValidSave(original, sim.map), true);
  for (const change of changes) {
    const copy = structuredClone(original);
    change(copy);
    assert.equal(isValidSave(copy, sim.map), false, String(change));
  }
}

test('every operation round-trips during construction and accepts additional fields', () => {
  for (let id = 1; id <= 4; id++) {
    const sim = new Simulation(id), map = createMap(id);
    const { x, z } = map.suggested;
    assert.ok(isValidSave(sim.snapshot(), map));
    assert.ok(sim.place(sim.mission.facility, x, z).ok);
    advance(sim, 70);
    const save = JSON.parse(JSON.stringify(sim.snapshot()));
    assert.ok(save.entities.some(e => e.build > 0 && e.build < 1));
    save.extra = { label: 'v1', data: [3, null] };
    save.entities[0].custom = true;
    delete save.drillActive; // Earlier v1 snapshots predate extra defense drills.
    const before = JSON.stringify(save);
    assert.ok(isValidSave(save, map));
    assert.equal(JSON.stringify(save), before);
    assert.equal(isValidSave(save, createMap(id % 4 + 1)), false);
    const restored = new Simulation(id, save);
    advance(restored, 120);
    assert.equal(restored.built[sim.mission.facility], 1);
    assert.ok(isValidSave(restored.snapshot(), map));
  }
});

test('rejects broken clocks, ids, mission counters and world data', () => {
  const sim = new Simulation(4);
  for (const bad of [undefined, null, false, 4, [], {}]) assert.equal(isValidSave(bad, sim.map), false);
  assert.throws(() => new Simulation(4, { ...sim.snapshot(), impacts: null }));
  rejectChanges(sim, [
    s => s.version++, s => s.lost = true, s => delete s.steps, s => s.steps += 1,
    s => s.time = Infinity, s => s.credits = -1, s => s.nextId--, s => s.stats = null,
    s => s.deliveries = .5, s => s.trained.scout = '1', s => s.built.scout = 1,
    s => s.built.unknown = 1, s => s.cleared = 1, s => s.wave = 4, s => s.waveAt = {},
    s => s.drillActive = 'false', s => s.project = { kind: 'orb', duration: 10, progress: 0 },
    s => s.impacts = null, s => s.impacts.push({ id: 1, at: 3, team: 1, damage: -5 }),
    s => s.fog.pop(), s => s.fog[5] = 3, s => delete s.fog[0],
    s => s.sites.pop(), s => s.sites[0].progress = -1,
    s => s.sites[0].target = !s.sites[0].target, s => s.veins[0].amount++,
    s => s.entities[0].id = s.entities[1].id, s => s.entities[0].kind = 'toString',
    s => s.entities[0].x = sim.map.w, s => s.entities[0].hp = 0,
    s => s.entities[0].queue = null, s => s.entities[0].order = { mode: 'patrol', x: 1, z: 1 },
    s => s.entities[0].order = { mode: 'follow', id: s.nextId, x: 1, z: 1 },
    s => s.entities = s.entities.filter(e => e.kind !== 'hq'),
  ]);
});

test('real production queues and embarked infantry survive a save', () => {
  const sim = new Simulation(4);
  assert.ok(sim.train('apc').ok);
  advance(sim, 1);
  const job = s => s.entities.find(e => e.queue.length).queue[0];
  rejectChanges(sim, [
    s => job(s).kind = 'constructor', s => job(s).kind = 'scout',
    s => job(s).duration = 0, s => job(s).progress = 2,
  ]);
  advance(sim, 130);
  const apc = sim.mine('apc')[0], scout = sim.mine('scout')[0];
  assert.ok(sim.order([apc.id], 'move', scout.x, scout.z).ok);
  advance(sim, 85);
  assert.equal(sim.board(apc.id).count, 2);
  const riders = s => s.entities.find(e => e.id === apc.id).passengers;
  rejectChanges(sim, [
    s => riders(s)[0].id = apc.id, s => riders(s)[0].kind = 'tank',
    s => riders(s)[0].team = 1, s => riders(s).push(null),
  ]);
  const restored = new Simulation(4, sim.snapshot());
  assert.equal(restored.unload(apc.id).count, 2);
  assert.ok(isValidSave(restored.snapshot(), restored.map));
});

test('unsafe keys, inherited objects and cyclic data cannot enter through extensions', () => {
  rejectChanges(new Simulation(1), [
    s => s.extra = JSON.parse('{"__proto__":{"poison":1}}'),
    s => s.entities[0].extra = { constructor: { prototype: { poison: 1 } } },
    s => s.extra = Object.create({ poison: 1 }),
    s => s.extra = s,
  ]);
  assert.equal(({}).poison, undefined);
});
