// node tools/game/test-construction.mjs [--raw] [1 2 3 4]
// M1 by default. Pass 2, 3 or 4 to play every opening through victory.
// --raw includes legal cells normally redirected by the suggested-site magnet.
import assert from 'node:assert/strict';
import { DT, rules, snap } from '../../src/game/rules.js';
import { Session } from '../../src/game/session.js';
import { Simulation } from '../../src/game/sim.js';

const args = process.argv.slice(2);
const raw = args.includes('--raw');
const ids = args.filter(a => a !== '--raw').map(Number);
if (!ids.length) ids.push(1);
assert(ids.every(id => [1, 2, 3, 4].includes(id)), 'Usage: node tools/game/test-construction.mjs [--raw] [1 2 3 4]');

function openings(id) {
  const sim = new Simulation(id), kind = sim.mission.facility;
  const preview = { sim, placing: kind, canvas: { dataset: {} } };
  const cells = new Map();
  for (let j = 0; j < sim.map.h; ++j) for (let i = 0; i < sim.map.w; ++i) {
    const x = snap(i, rules[kind].w), z = snap(j, rules[kind].d);
    // Run the actual preview logic at each grid center, without a renderer.
    if (!raw) Session.prototype.setPreview.call(preview, x, z);
    const p = raw ? sim.canPlace(kind, x, z) : preview.preview;
    if (p.ok) cells.set(p.x + ',' + p.z, p);
  }
  assert(cells.size, 'No opening construction sites in mission ' + id);
  return cells.values();
}

const army = sim => sim.mine().filter(e => !e.building && rules[e.kind].damage).map(e => e.id);

function defend(sim) {
  // Queue a pair at the starting factory, then use the map's radar marker.
  for (let i = 0; i < 2; ++i) {
    const queued = sim.train('tank');
    assert(queued.ok, queued.reason);
  }
  let wave = 0, next = 0;
  while (sim.time < 240 && !sim.won && !sim.lost) {
    sim.tick(DT);
    if (sim.wave <= sim.cleared) continue;
    if (wave !== sim.wave) {
      wave = sim.wave;
      next = sim.time + .35;
    }
    if (sim.time >= next && sim.focus) {
      const order = sim.order(army(sim), 'attackMove', sim.focus.x, sim.focus.z);
      assert(order.ok, order.reason);
      // The third wave has two entrances. Check for a new heading every 10s.
      next += 10;
    }
  }
  assert(sim.won && sim.cleared === 3, 'Defense failed in wave ' + sim.wave);
}

function play(sim, p) {
  function wait(seconds, until, label) {
    for (let i = 0; i < Math.round(seconds / DT) && !until() && !sim.lost; ++i) sim.tick(DT);
    assert(!sim.lost && until(), label);
  }
  const built = sim.place(p.kind, p.x, p.z);
  assert(built.ok, built.reason);
  if (sim.mapId === 1) {
    // No commands after placing the refinery. The starting squad stays put.
    wait(60, () => sim.deliveries > 0, 'Automatic delivery stalled');
    assert(sim.earned > 0 && sim.veins.some(v => v.amount < v.initial), 'No mined income');
    return;
  }
  wait(15, () => sim.has(p.kind), 'Construction stalled');
  if (sim.mapId === 4) return defend(sim);
  wait(1, () => sim.stage === 1, 'Production objective missing');
  for (let i = 0; i < 2; ++i) {
    const queued = sim.train(sim.mapId === 2 ? 'scout' : 'tank', built.id);
    assert(queued.ok, queued.reason);
  }
  wait(65, () => sim.stage === 2, 'Production stalled');
  for (let i = 0; i < (sim.mapId === 2 ? 1 : 2); ++i) {
    // Typical pause to select the army, center the camera and click the site.
    for (let j = 0; j < Math.round(1.4 / DT); ++j) sim.tick(DT);
    const site = sim.currentTarget;
    assert(site, 'Missing relay');
    const order = sim.order(army(sim), 'capture', site.x, site.z, site.id);
    assert(order.ok, order.reason);
    wait(70, () => site.captured, 'Relay ' + (i + 1) + ' stalled');
  }
  wait(1, () => sim.won, 'Victory did not trigger');
}

for (const id of ids) {
  const times = [];
  let failed = 0, maxLoss = 0;
  for (const p of openings(id)) {
    const sim = new Simulation(id);
    try {
      play(sim, p);
      times.push(sim.time);
      maxLoss = Math.max(maxLoss, sim.stats.lost);
    } catch (error) {
      failed++;
      process.exitCode = 1;
      console.error('FAIL', JSON.stringify({
        id, kind: p.kind, x: p.x, z: p.z, time: sim.time, reason: error.message,
        units: sim.mine().filter(e => !e.building).map(e =>
          [e.kind, +e.x.toFixed(2), +e.z.toFixed(2), e.status, e.cargo]),
      }));
    }
  }
  times.sort((a, b) => a - b);
  const n = times.length;
  const median = (times[Math.floor((n - 1) / 2)] + times[Math.floor(n / 2)]) / 2;
  console.log(failed ? 'FAIL' : 'PASS', JSON.stringify({
    id, raw, goal: id === 1 ? 'first delivery' : 'victory',
    passed: n, total: n + failed, maxLoss,
    minMedianMaxSeconds: n ? [times[0], median, times.at(-1)].map(t => +t.toFixed(3)) : null,
  }));
}
