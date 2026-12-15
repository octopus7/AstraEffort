// node tools/game/test-campaign.mjs [--variants] [1 2 3 4]
// --variants also runs cache-first, early-relay, reversed-relays and extra-raid cases.
// One simulated player, 20 Hz. Never grant credits, teleport units or mark goals.
import assert from 'node:assert/strict';
import { Simulation } from '../../src/game/sim.js';
import { DT, missions, rules, dist } from '../../src/game/rules.js';

const own = (sim, kind) => sim.entities.filter(e => e.team === 0 && e.hp > 0 && (!kind || e.kind === kind));
const squad = sim => own(sim).filter(e => !e.building && rules[e.kind].damage > 0);
const byId = (sim, id) => sim.entities.find(e => e.id === id);
const round = n => Math.round(n * 1e5) / 1e5;
const seconds = t => `${t.toFixed(2)}s`;
const targets = sim => sim.sites.filter(s => s.target);

// Check durable gameplay state. Navigation caches and effects need not serialize.
function persistentState(sim) {
  return {
    map: [sim.map.id, sim.map.w, sim.map.h, sim.map.seed],
    time: round(sim.time), credits: sim.credits, color: sim.teamColor,
    progress: [sim.won, sim.lost, sim.freeplay, sim.wave, sim.cleared, sim.tech, sim.waveAt, sim.assaults],
    income: [sim.earned, sim.deliveries],
    project: sim.project ? [sim.project.kind, round(sim.project.progress)] : null,
    goals: sim.objectives().map(o => o.done),
    sites: sim.sites.map(s => [s.id, s.captured, round(s.progress)]),
    ore: sim.veins.map(v => [v.id, round(v.amount)]),
    entities: sim.entities.map(e => [
      e.id, e.kind, e.team, round(e.x), round(e.z), round(e.hp), round(e.build), e.cargo,
      e.order?.mode, e.queue?.map(q => [q.kind, round(q.progress)]),
    ]).sort((a, b) => a[0] - b[0]),
  };
}

class Playthrough {
  constructor(id) {
    this.id = id;
    this.sim = new Simulation(id);
    this.mission = missions[id];
    this.starters = new Set(own(this.sim).map(e => e.id));
    this.recruits = new Set();
    this.saves = [];
    this.waves = [];
    this.deposit = 0;
    this.initialOre = this.sim.veins.reduce((sum, v) => sum + v.amount, 0);
    this.commands = 0;
    assert.equal(this.sim.map.id, id);
    assert.equal(this.sim.credits, this.mission.cash);
    assert.equal(this.sim.won, false);
    if(id<4)assert.equal(this.sim.unlocked(missions[id+1].facility),false);
    assert.equal(this.sim.lost, false);
    assert(own(this.sim, 'hq').length, 'No starting HQ');
    const goals = this.sim.objectives();
    assert(goals.length && goals.some(o => !o.done), 'No outstanding initial objective');
    assert(goals.every(o => o.label && typeof o.done === 'boolean'), 'Invalid objective data');
    const kind = id === 1 ? 'cache' : 'relay';
    const expected = [0, 1, 1, 2, 0][id];
    assert.equal(targets(this.sim).length, expected, 'Incorrect number of required capture sites');
    assert(targets(this.sim).every(s => s.kind === kind && !s.captured));
    if (id === 4) {
      assert(!this.sim.researchNext().ok, 'Post-campaign research was accepted on mission start');
      this.commands++;
      assert.equal(this.sim.credits, this.mission.cash, 'Locked research charged credits');
    }
  }

  resume(label) {
    const before = persistentState(this.sim);
    const save = JSON.parse(JSON.stringify(this.sim.snapshot()));
    const restored = new Simulation(this.id, save);
    assert.deepEqual(persistentState(restored), before, `Resume lost state at ${label}`);
    assert(this.sim.fog.every((v, i) => !v || restored.fog[i]), `Resume forgot explored ground at ${label}`);
    this.sim = restored;
    this.saves.push(label);
  }

  tick() {
    const s = this.sim;
    const time = s.time, money = s.credits, wave = s.wave;
    const hauler = this.id === 1 && own(s, 'harvester').find(e => e.cargo > 0);
    const load = hauler?.cargo;
    s.tick(DT);
    assert(Math.abs(s.time - time - DT) < 1e-6, 'Simulation clock stalled or jumped');
    assert(Number.isFinite(s.credits) && s.credits >= 0, 'Invalid credit balance');
    assert(!s.lost && own(s, 'hq').length, 'Player lost the HQ');
    if (hauler && byId(s, hauler.id)?.cargo === 0) {
      // A periodic base stipend can arrive on this same simulation tick.
      assert(s.credits - money >= load, 'Ore was unloaded without full payment');
      this.deposit += load;
    }
    for (const e of own(s)) {
      if (!this.starters.has(e.id) && e.kind === (this.id === 2 ? 'scout' : 'tank')) this.recruits.add(e.id);
    }
    if (this.id === 4) {
      assert(Number.isInteger(s.wave) && s.wave >= s.cleared && s.wave <= 3, 'Invalid wave count');
      if (s.wave !== wave) {
        assert.equal(s.wave, wave + 1);
        assert(s.entities.some(e => e.team === 1 && e.wave === s.wave), 'Empty enemy wave');
      }
      if (s.cleared !== this.waves.length) {
        assert.equal(s.cleared, this.waves.length + 1, 'Skipped or repeated a wave');
        assert(!s.entities.some(e => e.team === 1 && e.wave === s.cleared), 'Wave cleared with enemies alive');
        this.waves.push(seconds(s.time));
      }
    }
    if (this.victoryTime != null) {
      assert(s.won && s.freeplay, 'Lost the victory state in free play');
      return;
    }
    if (!s.won) {
      assert(!s.freeplay, 'Free play unlocked before victory');
      return;
    }
    // Independent prerequisites catch early wins even if the UI also claims success.
    assert(own(s, this.mission.facility).some(e => e.build >= 1), 'Won before facility completion');
    if (this.id === 1) assert(this.deposit > 0, 'Won without unloading ore');
    if (this.id === 2 || this.id === 3) assert(this.recruits.size >= 2, 'Won before two units were produced');
    if (this.id === 4) assert.equal(s.cleared, 3, 'Won before three waves were cleared');
    assert(targets(s).every(site => site.captured), 'Won before capturing all designated sites');
    assert(s.objectives().every(o => o.done), 'Victory with unfinished objectives');
    assert(s.freeplay, 'Victory did not enable free play');
    this.victoryTime ??= s.time;
  }

  until(label, limit, ready, act) {
    for (let i = 0; i < Math.ceil(limit / DT); ++i) {
      if (ready(this.sim)) return;
      if (act && i % 40 === 0) act(this.sim); // At most one tactical decision per two seconds.
      this.tick();
    }
    assert(ready(this.sim), `Timed out after ${limit}s: ${label}`);
  }

  build(kind, spot) {
    const s = this.sim;
    const cash = s.credits;
    const result = s.place(kind, spot.x, spot.z);
    this.commands++;
    assert(result.ok, `Cannot build ${kind}: ${result.reason}`);
    assert.equal(s.credits, cash - rules[kind].cost, `Incorrect price for ${kind}`);
    const site = own(s, kind).find(e => e.build < 1 && (result.id == null || result.id === e.id));
    assert(site, `${kind} did not start construction`);
    const id = site.id;
    const balance = s.credits;
    assert(!s.place(kind, site.x, site.z).ok, 'Duplicate footprint was accepted');
    this.commands++;
    assert.equal(s.credits, balance, 'Rejected construction charged credits');
    const start = s.time;
    this.until('mid-construction', rules[kind].duration + 2, sim => byId(sim, id)?.build >= .33);
    assert(byId(this.sim, id).build < 1, 'Construction skipped from foundation to complete');
    this.resume(kind + ' construction');
    this.until(kind + ' completion', rules[kind].duration + 8, sim => byId(sim, id)?.build >= 1);
    assert(this.sim.time - start >= rules[kind].duration - DT, 'Construction finished too early');
    return id;
  }

  train(kind, producer) {
    const s = this.sim;
    const cash = s.credits;
    const result = s.train(kind, producer);
    this.commands++;
    assert(result.ok, `Cannot train ${kind}: ${result.reason}`);
    assert.equal(s.credits, cash - rules[kind].cost, `Incorrect price for ${kind}`);
    assert(byId(s, producer).queue.some(entry => entry.kind === kind), 'Unit was not queued');
  }

  order(units, mode, destination, id) {
    assert(units.length, `No units available for ${mode}`);
    const result = this.sim.order(units.map(e => e.id), mode, destination.x, destination.z, id);
    this.commands++;
    assert(result.ok, `Order ${mode} rejected: ${result.reason}`);
  }

  supply() {
    // No harvest command: the introductory mission promises automatic mining.
    this.until('automatic mining', 90, s => own(s, 'harvester').some(e => e.cargo > 0));
    this.resume('loaded harvester');
    this.until('first ore return', 90, () => this.deposit > 0);
    assert(this.sim.veins.reduce((sum, v) => sum + v.amount, 0) < this.initialOre, 'Ore was deposited without mining');
  }

  producePair(kind, producer, earlyRelay = false) {
    for (let i = 1; i <= 2; ++i) {
      this.train(kind, producer);
      if (i === 1) {
        this.until('training progress', 8, s => byId(s, producer).queue[0]?.progress > 0);
        this.resume(kind + ' training');
      }
      this.until('produce ' + kind + ' ' + i, rules[kind].duration + 12, () => this.recruits.size >= i);
      if (i === 1 && earlyRelay) {
        this.captureSites();
        assert(!this.sim.won && this.recruits.size === 1, 'One scout incorrectly satisfied the training goal');
        this.resume('relay before second scout');
      }
    }
  }

  captureSites(reverse = false) {
    const home = this.sim.map.home;
    const sites = targets(this.sim).sort((a, b) => dist(a, home) - dist(b, home));
    if (reverse) sites.reverse();
    for (const [index, site] of sites.entries()) {
      const current = s => s.sites.find(other => other.id === site.id);
      assert(!current(this.sim).captured, 'Site secured before dispatch');
      this.order(squad(this.sim), 'attackMove', site);
      const dispatchedAt = this.sim.time;
      let sent = false;
      this.until('capture ' + site.kind + ' ' + (index + 1), 150, s => current(s).captured, s => {
        const party = squad(s);
        assert(party.length, 'All units sent to the site were lost');
        const nearby = party.some(e => dist(e, site) < 7);
        const idle = party.every(e => e.status === 'idle');
        if (nearby && s.canSee(site.x, site.z) && (!sent || idle)) {
          this.order(party, 'capture', site, site.id);
          sent = true;
        } else if (idle && s.time > dispatchedAt) {
          this.order(party, 'attackMove', site);
        }
      });
      if (index + 1 < sites.length) {
        assert(!this.sim.won, 'A single relay ended mission 3');
        this.resume('first relay');
      }
    }
  }

  intercept(s) {
    const home = this.sim.map.home;
    const closest = s.entities.filter(e => e.team === 1 && e.visible && !e.building)
      .sort((a, b) => dist(a, home) - dist(b, home))[0];
    const defenders = squad(s).filter(e => e.status !== 'attack');
    if (closest && dist(closest, home) <= 27 && defenders.length) {
      this.order(defenders, 'attackMove', closest);
    }
  }

  defend() {
    const reserve = 150 + rules.silo.cost;
    let trained = 0, savedWave = false;
    this.until('three defense waves', 420, s => s.won, s => {
      if (!savedWave && s.cleared === 1) {
        this.resume('between waves');
        savedWave = true;
        return;
      }
      const factory = own(s, 'factory').find(e => e.build >= 1 && !e.queue.length);
      if (factory && trained < 6 && s.credits >= rules.tank.cost + reserve) {
        this.train('tank', factory.id);
        trained++;
      }
      this.intercept(s);
    });
    assert(trained && this.recruits.size, 'No reinforcements produced');
    assert(savedWave, 'No interval between first and final wave');
  }

  freePlay() {
    // A real post-campaign action, including one save while research is running.
    this.resume('victory');
    const start = this.sim.time, balance = this.sim.credits;
    assert.equal(this.sim.tech, 0);
    const result = this.sim.researchNext();
    this.commands++;
    assert(result.ok, `Research blocked: ${result.reason}`);
    assert.equal(this.sim.credits, balance - 150, 'Incorrect first research price');
    this.until('five seconds of research', 6, s => s.time >= start + 5);
    assert.equal(this.sim.tech, 0, 'Research unlocked too soon');
    this.resume('research');
    this.until('silo unlock', 6, s => s.tech === 1);
    const { x, z } = this.sim.map.home;
    let spot;
    for (let r = 5; r <= 20 && !spot; r++) {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        const preview = this.sim.canPlace('silo', x + r * Math.cos(a), z + r * Math.sin(a));
        if (preview.ok) { spot = preview; break; }
      }
    }
    assert(spot, 'No legal site for a post-campaign silo');
    const silo = this.build('silo', spot);
    this.resume('new technology');
    assert(byId(this.sim, silo)?.build >= 1 && this.sim.tech === 1);
    assert(this.sim.freeplay && this.sim.won && this.sim.cleared === 3);
  }

  raid() {
    assert(this.sim.startRaid().ok, 'Optional raid did not start');
    assert(this.sim.entities.some(e => e.team === 1 && e.wave), 'No raid units spawned');
    assert(!this.sim.startRaid().ok, 'Two optional raids overlapped');
    this.commands += 2;
    this.resume('active raid');
    this.until('optional raid', 180, s => !s.entities.some(e => e.wave), s => this.intercept(s));
    assert.equal(this.sim.cleared, 3, 'Optional raid overwrote campaign progress');
  }

  run(variant) {
    if (variant && this.id === 1) {
      this.captureSites();
      assert(!this.sim.won && this.deposit === 0, 'Cache incorrectly satisfied the mining goal');
      this.resume('cache before refinery');
    }
    const facility = this.build(this.mission.facility, this.sim.map.suggested);
    if (this.id === 1) this.supply();
    if (this.id === 2) this.producePair('scout', facility, variant);
    if (this.id === 3) this.producePair('tank', facility);
    if (this.id === 4) this.defend();
    else if (!variant || this.id === 3) this.captureSites(variant);
    this.until('victory', 3, s => s.won);
    if(this.id<4){
      assert(this.sim.unlocked(missions[this.id+1].facility),'Staying should unlock the next facility');
      if(this.id<3)assert(!this.sim.unlocked(missions[this.id+2].facility),'Only one milestone may open at once');
    }
    if (this.id === 4) {
      this.freePlay();
      if (variant) this.raid();
    } else {
      this.resume('victory');
    }
    return {
      mission: this.id, variant, name: this.mission.name, victory: seconds(this.victoryTime),
      credits: this.sim.credits, commands: this.commands, saves: this.saves,
      ...(this.id === 1 && { deposits: this.deposit }),
      ...(this.id === 4 && { cleared: this.waves, tech: this.sim.tech }),
    };
  }
}

const args = process.argv.slice(2);
const ids = args.filter(arg => arg !== '--variants').map(Number);
if (!ids.length) ids.push(1, 2, 3, 4);
const variants = args.includes('--variants') ? [false, true] : [false];
for (const variant of variants) for (const id of ids) {
  assert(missions[id], 'Usage: node tools/game/test-campaign.mjs [--variants] [1 2 3 4]');
  let run;
  try {
    run = new Playthrough(id);
    console.log('PASS', JSON.stringify(run.run(variant)));
  } catch (error) {
    const s = run?.sim;
    console.error('FAIL', id, variant ? 'variant' : 'standard', error);
    if (s) console.error(JSON.stringify({
      time: seconds(s.time), credits: s.credits, goals: s.objectives(),
      wave: s.wave, cleared: s.cleared, saves: run.saves,
      player: own(s).map(e => [e.id, e.kind, e.status, round(e.x), round(e.z), round(e.hp)]),
    }));
    process.exitCode = 1;
  }
}
