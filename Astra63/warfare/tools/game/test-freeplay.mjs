// node tools/game/test-freeplay.mjs [--deplete]
// --deplete also tests a blocked mining route and runs until all ore is gone.
// An ordinary mission-four campaign earns the snapshot used by every branch.
// Only player commands and fixed ticks change the world.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Profile} from '../../src/game/profile.js';
import {encodeArchive} from '../../src/game/archive.js';
import { Simulation } from '../../src/game/sim.js';
import { DT, buildingOrder, dist, research, rules, unitOrder } from '../../src/game/rules.js';

const buildings = ['hq', ...buildingOrder];
const kinds = [...buildings, ...unitOrder];
const saves = [];
const summary = {};
let sim = new Simulation(4);

function pass(result, label) {
  assert.ok(result.ok, `${label} at ${sim.time}s: ${result.reason}`);
  return result;
}

function reject(action, label) {
  const cash = sim.credits;
  const result = action();
  assert.equal(result.ok, false, label);
  assert.ok(result.reason, 'No explanation for ' + label);
  assert.equal(sim.credits, cash, 'Denied action charged credits: ' + label);
}

function first(kind) {
  const e = sim.mine(kind)[0];
  assert.ok(e, 'Missing ' + kind);
  return e;
}

function tick(seconds = DT) {
  const n = Math.round(seconds / DT);
  const from = sim.steps;
  for (let i=0; i<n; i++) {
    sim.tick(DT);
    assert.ok(!sim.lost, 'HQ lost at ' + sim.time);
    assert.ok(sim.credits >= 0 && Number.isFinite(sim.credits));
  }
  assert.equal(sim.steps, from + n);
}

function until(label, seconds, done) {
  const end = sim.steps + Math.ceil(seconds/DT);
  while (!done() && sim.steps < end) tick();
  assert.ok(done(), `Timeout at ${sim.time}s: ${label} (${sim.credits} credits)`);
}

function earn(cost) {
  until('mining ' + cost, 600, () => sim.credits >= cost);
}

function save(label) {
  const snapshot = JSON.parse(JSON.stringify(sim.snapshot()));
  const loaded = new Simulation(4, snapshot);
  // Visibility is recomputed on load, including between periodic fog updates.
  function durable({fog, entities, ...data}) {
    return {...data, entities:entities.map(({visible, ...entity}) => entity)};
  }
  assert.deepEqual(durable(loaded.snapshot()), durable(snapshot), label);
  assert.ok(sim.fog.every((tile,i) => !tile || loaded.fog[i]), 'Forgot explored terrain');
  assert.deepEqual(loaded.population, sim.population);
  assert.deepEqual(loaded.power, sim.power);
  assert.equal(loaded.bonus, sim.bonus);
  assert.equal(loaded.hasRadar, sim.hasRadar);
  sim = loaded;
  saves.push(label);
  return snapshot;
}

function build(kind, x, z, rig) {
  const cash = sim.credits;
  const {id} = pass(sim.place(kind,x,z,rig?.id), 'place ' + kind);
  assert.equal(sim.credits, cash - rules[kind].cost);
  assert.equal(sim.get(id).build, 0);
  return id;
}

function train(kind) {
  const producer = first(rules[kind].producer);
  const cash = sim.credits;
  const {id} = pass(sim.train(kind, producer.id), 'train ' + kind);
  assert.equal(id, producer.id);
  assert.equal(producer.queue.at(-1).kind, kind);
  assert.equal(sim.credits, cash - rules[kind].cost);
}

function order(units, mode, target = units[0]) {
  return pass(sim.order(units.map(e => e.id), mode, target.x, target.z, target.id), mode);
}

function win() {
  assert.equal(sim.phase, 4);
  reject(() => sim.researchNext(), 'research before winning');
  reject(() => sim.startRaid(), 'premature raid');
  reject(() => sim.train('jet'), 'locked aircraft');
  const {x,z} = sim.map.suggested;
  build('radar',x,z);
  for (let i=0; i<4; i++) train('tank');
  for (let i=0; i<360 && !sim.won; i++) {
    if (i % 2 === 0) {
      const home = sim.map.home;
      const nearest = sim.entities.filter(e => e.team && e.visible && dist(e,home) <= 27)
        .sort((a,b) => dist(a,home) - dist(b,home))[0];
      const ready = sim.mine().filter(e => !e.building && rules[e.kind].damage && e.status !== 'attack');
      if (nearest && ready.length) order(ready,'attackMove',nearest);
    }
    tick(1);
  }
  assert.ok(sim.won && sim.freeplay && sim.hasRadar);
  assert.equal(sim.phase, 5);
  assert.equal(sim.cleared, 3);
  assert.equal(sim.tech, 0);
  assert.ok(sim.objectives().every(goal => goal.done));
  summary.victory = sim.time;
  save('mission victory');
}

function unlockAll() {
  const cache = sim.sites.find(s => s.kind === 'cache' && s.x > sim.map.w/2);
  order(sim.mine().filter(e => !e.building && rules[e.kind].damage), 'capture', cache);
  const refinery = first('refinery');
  if (refinery.hp < refinery.maxHp) order([first('engineer')], 'repair', refinery);

  for (const [i,kind] of research.entries()) {
    assert.equal(sim.tech, i);
    assert.ok(!sim.unlocked(kind));
    const price = 150 + 25*i;
    earn(price);
    const cash = sim.credits;
    pass(sim.researchNext(), 'research ' + kind);
    assert.equal(sim.credits, cash - price);
    assert.equal(sim.project.kind, kind);
    reject(() => sim.researchNext(), 'concurrent research');
    if (i === 1) {
      tick(4);
      assert.ok(sim.project.progress > 0 && sim.project.progress < 1);
      save('research in progress');
    }
    until('research ' + kind, 22, () => !sim.project);
    assert.equal(sim.tech, i + 1);
    assert.ok(sim.unlocked(kind));
    if (kind === 'silo') {
      for (const z of [64,68,72]) build('silo',13.5,z);
    } else if (kind === 'solar') {
      assert.ok(Math.abs(sim.bonus - .6) < 1e-10);
      build('solar',22,56.5);
      build('power',24.5,61.5);
      train('harvester');
      tick(9);
    }
  }
  reject(() => sim.researchNext(), 'past final blueprint');
  assert.ok(kinds.every(k => sim.unlocked(k)));
  assert.ok(sim.sites.find(site => site.id === cache.id).captured);
  reject(() => sim.train('heavy'), 'missing laboratory');
  reject(() => sim.train('jet'), 'missing airfield');
}

function expand() {
  // Preserve the ore routes south of the factory and across the eastern bridge.
  for (const plan of [['lab',24.5,67], ['tower',27,52], ['pylon',54,74],
    ['wall',43.5,54.75], ['gate',39,60.5]]) build(...plan);
  tick(9);
  build('helipad',52,84.5);
  tick(8);
  // This hive's front exit is a closed pocket between the airfield and
  // helipad. The walker in cargo() must emerge at a reachable alternate exit.
  for (const plan of [['airfield',45,83.5], ['repair',36.5,49.5], ['orb',38.5,56],
    ['hive',47,76], ['clinic',50,58.5], ['bunker',19.5,66.5], ['turret',39.5,89.5]]) {
    earn(rules[plan[0]].cost);
    build(...plan);
  }
  tick(1);
  assert.ok(first('turret').build === 1 && sim.mine('turret').some(e => e.build < 1));
  save('expansion under construction');
  tick(9);
  assert.ok(buildings.every(k => sim.has(k)));
  assert.equal(sim.shields.length, 1);
  assert.ok(!sim.power.low);
  assert.ok(sim.nav.free(first('gate').x, first('gate').z, .55));
  assert.ok(!sim.nav.free(first('wall').x, first('wall').z, .55));

  // Rebuild the original production chain in reverse dependency order. Credit
  // only actual completions, never facilities supplied by the mission.
  earn(11700);
  reject(() => sim.sell(first('hq').id), 'sale of headquarters');
  for (const kind of ['turret','factory','barracks','refinery']) {
    const e = first(kind);
    pass(sim.sell(e.id), 'sell ' + kind);
    build(kind,e.x,e.z);
  }
  tick(10);
  train('rig');
  tick(2);
  save('rig assembly');
  until('rig ready', 10, () => sim.has('rig'));
  const rig = first('rig');
  reject(() => sim.place('hq',25,83), 'HQ without a rig');
  reject(() => sim.place('hq',25,83,rig.id), 'HQ too far from the rig');
  order([rig],'move',{x:25,z:83});
  until('rig in deployment area', 30, () => !rig.order);
  assert.ok(dist(rig,{x:25,z:83}) < 1);
  const id = build('hq',rig.x,rig.z,rig);
  assert.equal(sim.get(rig.id), undefined);
  tick(4);
  save('headquarters deployment');
  until('second HQ', 6, () => sim.get(id).build === 1);
  assert.equal(sim.mine('hq',true).length, 2);
  assert.ok(buildings.every(k => sim.built[k] >= 1 && sim.has(k)));
}

function trainAll() {
  const before = {...sim.trained};
  for (const kind of unitOrder) {
    until('production slot for ' + kind, 45, () => !sim.reason(kind));
    train(kind);
  }
  tick(1);
  assert.ok(sim.population.pending > 0);
  save('mixed training queues');
  until('all production completed', 90, () => !sim.population.pending);
  for (const k of unitOrder) assert.equal(sim.trained[k], (before[k] || 0) + 1, k);
  assert.equal(buildings.length, 21);
  assert.equal(unitOrder.length, 21);
  assert.equal(new Set(kinds).size, 42);
  assert.deepEqual(new Set(sim.mine(null,true).map(e => e.kind)), new Set(kinds));
  assert.equal(sim.population.count, sim.mine().filter(e => !e.building).length);
  assert.ok(!sim.power.low && sim.hasRadar && sim.won && sim.freeplay);
  Object.assign(summary,{allReady:+sim.time.toFixed(2), research:sim.tech, buildings:buildings.length,
    units:unitOrder.length, population:sim.population, power:sim.power, credits:sim.credits});
  return save('all 42 types');
}

function powerAndQueues() {
  const airfield = first('airfield');
  pass(sim.sell(first('solar').id), 'remove solar plant');
  assert.ok(sim.power.low && !sim.hasRadar && !sim.shields.length);
  train('jet');
  tick(1);
  const q = airfield.queue[0];
  assert.ok(Math.abs(q.progress * q.duration - .4) < 1e-6);
  assert.ok(!airfield.active && !first('orb').active);
  const cash = sim.credits;
  pass(sim.cancelTraining(airfield.id,0), 'cancel partially trained aircraft');
  assert.equal(sim.credits, cash + rules.jet.cost);
  reject(() => sim.cancelTraining(airfield.id,0), 'double refund');
  build('solar',22,56.5);
  tick(6);
  assert.ok(!sim.power.low && sim.hasRadar && sim.shields.length === 1 && first('orb').active);
  const barracks = first('barracks');
  for (let i=0; i<6; i++) train('scout');
  reject(() => sim.train('scout'), 'seventh item in one queue');
  const refund = Math.round(rules.barracks.cost * .6 * barracks.hp / barracks.maxHp)
    + 6 * rules.scout.cost;
  const balance = sim.credits;
  pass(sim.sell(barracks.id), 'sell building with queue');
  assert.equal(sim.credits, balance + refund);
  assert.equal(sim.population.pending, 0);
  reject(() => sim.train('scout'), 'missing producer');
}

function cargo() {
  const walker = first('walker');
  const ore = sim.veins.find(v => v.amount > 0);
  reject(() => sim.order([first('medic').id],'harvest',ore.x,ore.z,ore.id),'medic harvesting');
  until('walker collecting a full load', 120, () => walker.cargo === walker.capacity);
  const depot = first('refinery');
  order([walker],'return',depot);
  save('returning cargo');
  pass(sim.sell(depot.id), 'remove depot with inbound cargo');
  tick(4);
  assert.equal(first('walker').cargo,walker.capacity);
  save('stranded cargo');
  build('refinery',depot.x,depot.z);
  until('walker deposit', 100, () => !first('walker').cargo);
  const delivery = sim.events.find(e => e.type === 'deposit' && e.kind === 'walker');
  assert.equal(delivery?.value, Math.round(walker.capacity * (1+sim.bonus)));
  order([first('walker')],'hold');
  tick(2);
  assert.equal(first('walker').status,'hold');
  summary.walkerIncome = delivery.value;
}

function transit() {
  const count = sim.population.count;
  function fly(x,z) {
    const ship = first('dropship');
    order([ship],'move',{x,z});
    until('flight', 30, () => !ship.order);
    assert.ok(dist(ship,{x,z}) < 1.4);
  }
  fly(30,61);
  const id = first('dropship').id;
  pass(sim.board(id),'embark');
  const riders = first('dropship').passengers.map(e=>e.id);
  assert.ok(riders.length > 0 && riders.length <= rules.dropship.transport);
  assert.ok(riders.every(i=>!sim.get(i)));
  assert.equal(sim.population.count,count);
  save('transport with passengers');
  fly(64,43);
  reject(() => sim.unload(id),'unload over deep water');
  assert.equal(first('dropship').passengers.length, riders.length);
  const apc = first('apc');
  fly(apc.x,apc.z);
  pass(sim.unload(id),'disembark');
  assert.ok(riders.every(i=>sim.get(i)));
  assert.equal(sim.population.count,count);
  pass(sim.board(apc.id),'load APC');
  assert.ok(apc.passengers.length > 0 && apc.passengers.length <= rules.apc.transport);
  pass(sim.unload(apc.id),'unload APC');
  assert.equal(sim.population.count,count);
  summary.passengers = riders.length;
}

function capacity() {
  // An unfinished foundation is refundable and its space is reusable immediately.
  const canceled = build('silo',19.5,78);
  tick(2);
  reject(() => sim.place('silo',19.5,78), 'overlapping foundation');
  const cash = sim.credits;
  pass(sim.sell(canceled), 'cancel foundation');
  assert.equal(sim.credits, cash + rules.silo.cost);
  reject(() => sim.sell(canceled), 'duplicate foundation refund');
  build('silo',19.5,78);
  for (const [x,z] of [[25,72.5],[30,46.5],[35,85.5]]) build('barracks',x,z);
  tick(7);
  assert.equal(sim.mine('silo',true).length, 4);
  assert.ok(Math.abs(sim.bonus - .6) < 1e-10);
  assert.equal(sim.population.limit, 64);
  const producers = sim.mine('barracks',true);
  for (const b of producers) pass(sim.rally(b.id,31,60.5), 'rally');
  const slots = sim.population.limit - sim.population.count;
  for (let i=0; i<slots; i++) {
    until('a free barracks', 10, () => !sim.reason('scout'));
    const {id} = pass(sim.train('scout'), 'scout without preferred barracks');
    assert.ok(producers.some(b => b.id === id));
    assert.ok(producers.every(b => b.queue.length <= 6));
  }
  assert.ok(producers.every(b => b.queue.length));
  assert.equal(sim.population.count + sim.population.pending, 64);
  reject(() => sim.train('engineer'), 'reserved population across producers');
  save('population reserved by queues');
  pass(sim.cancelTraining(first('barracks').id,0), 'release population');
  train('engineer');
  until('full roster', 30, () => !sim.population.pending);
  assert.equal(sim.population.count, 64);
  reject(() => sim.train('scout'), 'full roster');
  pass(sim.sell(first('barracks').id), 'reduce capacity below roster');
  assert.ok(sim.population.limit < sim.population.count);
  save('above reduced population limit');
  assert.equal(sim.population.count, 64);
  reject(() => sim.train('scout'), 'over the reduced limit');
  summary.maxPopulation = sim.population.count;
}

function flightOrders() {
  const jet = first('jet'), wing = first('vtol');
  const origin = {x:jet.x,z:jet.z};
  reject(() => sim.order([jet.id],'follow',jet.x,jet.z,jet.id), 'self follow');
  reject(() => sim.order([wing.id],'attack',jet.x,jet.z,jet.id), 'friendly target');
  order([jet],'patrol',{x:64,z:43});
  assert.equal(order([wing,wing,jet],'follow',jet).count, 1);
  tick(1);
  save('patrol with escort');
  const leader = first('jet'), escort = first('vtol');
  until('patrol turnaround', 16, () => leader.order?.x === origin.x);
  assert.ok(dist(leader,{x:64,z:43}) < 1.5);
  until('return leg', 16, () => leader.order?.x !== origin.x);
  assert.ok(dist(leader,origin) < 1.5);
  order([leader],'hold');
  until('escort catching up', 15, () => dist(leader,escort) < leader.r + escort.r + 1.5);
  assert.equal(leader.status, 'hold');
  assert.equal(escort.order.mode,'follow');
  order([leader,escort],'stop');
  assert.ok(!leader.order && !escort.order);
}

function support() {
  // The squad dispatched to the eastern cache still carries battle damage.
  const hurt = sim.mine().filter(e => !e.building && e.hp < e.maxHp - 1);
  const foot = hurt.find(e => rules[e.kind].foot);
  const machine = hurt.find(e => !rules[e.kind].foot);
  assert.ok(foot && machine, 'Need injured infantry and a vehicle for this scenario');
  const drone = first('drone'), ambulance = first('ambulance');
  reject(() => sim.order([drone.id],'repair',foot.x,foot.z,foot.id), 'drone treating infantry');
  reject(() => sim.order([ambulance.id],'repair',machine.x,machine.z,machine.id), 'ambulance repairing vehicles');
  order([drone],'repair',machine);
  order([ambulance],'repair',foot);
  tick(1);
  save('support en route');
  until('aid delivered', 45, () => [foot,machine].every(e => sim.get(e.id).hp === e.maxHp));
  tick();
  assert.ok(!first('drone').order && !first('ambulance').order);
}

function depletion() {
  // Exhaust the eastern veins first. This base's repair center obstructs the
  // northern approach. Moving it must let idle workers resume automatically.
  until('reachable veins exhausted', 450, () => sim.veins.filter(v=>v.amount>0).length === 2
    && !sim.mine().some(e => e.cargo));
  tick(5);
  assert.ok(sim.events.some(e=>e.type==='notice' && e.sound==='warning'));
  save('blocked northern approach');
  const paid = sim.earned;
  pass(sim.sell(first('repair').id), 'open the road north');
  build('repair',39.5,75.5);
  until('workers resume production', 90, () => sim.earned > paid);
  until('all ore delivered', 700, () => sim.veins.every(v => !v.amount)
    && !sim.mine().some(e => e.cargo));
  assert.equal(new Set(sim.mine(null,true).map(e => e.kind)).size, 42);
  save('all veins exhausted');
  const cash = sim.credits;
  tick(10);
  assert.ok(sim.credits > cash);
  summary.depleted = +sim.time.toFixed(2);
}

function raid() {
  pass(sim.startRaid(),'extra raid');
  reject(() => sim.startRaid(),'overlapping raids');
  until('orb shielding a defender', 45, () => sim.events.some(e => e.type === 'hit' && e.shield));
  save('post-victory raid');
  const cash = sim.credits, ore = sim.earned, seconds = Math.floor(sim.time);
  const reserve = sim.mine().filter(e=>!e.building && rules[e.kind].damage);
  order(reserve, 'attackMove', sim.map.approaches[0]);
  until('clear optional raid', 180, () => !sim.entities.some(e => e.wave));
  assert.equal(sim.drillActive, false);
  const award = sim.credits - cash - (sim.earned - ore) - 2*(Math.floor(sim.time)-seconds);
  assert.equal(award, 600);
  assert.equal(sim.assaults, 1);
  assert.equal(sim.cleared, 3);
  assert.ok(sim.won && sim.freeplay && sim.tech === research.length);
  summary.raidCleared = +sim.time.toFixed(2);
}

try {
  win();
  unlockAll();
  expand();
  const state = trainAll();
  if(process.argv.includes('--showcase')){
    // A reproducible, earned load test for the most populated part of the game.
    const profile=new Profile(null);
    for(let id=1;id<=4;id++)profile.complete(id);
    profile.save(4,{sim:state,camera:{x:32,z:68,height:47},speed:1});
    profile.checkpoint(profile.load(4));
    mkdirSync('.work/game',{recursive:true});
    writeFileSync('.work/game/expanded-base.json',encodeArchive(profile));
  }
  const scenarios = [powerAndQueues, capacity, cargo, transit, flightOrders, support, raid];
  if (process.argv.includes('--deplete')) scenarios.push(depletion);
  for (const scenario of scenarios) {
    sim = new Simulation(4, state);
    scenario();
  }
  console.log('PASS free play', JSON.stringify({...summary,saves}));
} catch (error) {
  console.error('Free play failed', {time:sim.time,tech:sim.tech,credits:sim.credits,
    power:sim.power,population:sim.population,saves});
  throw error;
}
