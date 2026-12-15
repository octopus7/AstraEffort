// node tools/game/test-profile.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { Profile } from '../../src/game/profile.js';

class Store {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) {
    if (this.full) throw new Error('Quota exceeded');
    this.data.set(key, String(value));
  }
  removeItem(key) { this.data.delete(key); }
}

const save = (id, time = 5.5) => ({
  sim: { version: 1, mapId: id, time, entities: [{ id: 1, kind: 'hq', queue: [] }], fog: [0, 1, 2] },
  camera: { x: 0, z: 41.5, height: 30 }, speed: 1.5
});

test('default values and isolated fallback when browser storage is blocked', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true, get() { throw new Error('Denied'); }
    });
    const p = new Profile();
    assert.equal(p.persistent, false);
    assert.deepEqual(p.prefs, {
      music: .74, sfx: .9, muted: false, edge: false, quality: 'auto', teamColor: '#2354de', enemyColor:'auto', tips: true
    });
    assert.equal(p.last, 0);
    assert.equal(p.unlocked, 1);
    p.complete(1);
    p.save(1, save(1));
    assert.deepEqual(p.load(1), save(1));
    assert.equal(new Profile().load(1), null);
    assert.deepEqual(new Profile(null).completed, []);
    const storage = new Store();
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
    new Profile().change({ muted: true });
    assert.equal(new Profile().prefs.muted, true);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  }
});

test('settings update live, validate individual fields and share paint with the viewer', () => {
  const store = new Store();
  store.setItem('warfare.team', '#08A889');
  const p = new Profile(store);
  const live = p.prefs;
  assert.equal(p.persistent, true);
  assert.equal(live.teamColor, '#08a889');
  p.change({ music: -2, sfx: 3, muted: true, edge: true, tips: false, quality: 'low', teamColor: '#AABBCC' });
  assert.equal(store.getItem('warfare.team'), '#aabbcc');
  p.change({ music: NaN, sfx: '0', muted: 1, edge: 'false', quality: 'bad', teamColor: '#ff0', extra: 1 });
  assert.equal(p.prefs, live);
  assert.deepEqual(live, {
    music: 0, sfx: 1, muted: true, edge: true, tips: false, quality: 'low', teamColor: '#aabbcc', enemyColor:'auto'
  });
  assert.deepEqual(new Profile(store).prefs, live);
  store.setItem('warfare.team', '#e63c49');
  p.change({ music: .45 });
  assert.equal(new Profile(store).prefs.teamColor, '#e63c49');
});

test('mission slots are independent, sorted and retain no mutable references', t => {
  const store = new Store();
  const p = new Profile(store);
  t.mock.method(Date, 'now', () => 1720000000000);
  for (const id of [4, 1, 3, 2]) assert.equal(p.save(id, save(id)), true);
  const replacement = save(3, 0);
  assert.equal(p.save(3, replacement), true);
  replacement.sim.entities.length = 0;
  p.load(3).sim.entities[0].queue.push('changed');
  p.list()[0].time = 99;
  assert.deepEqual(p.load(3), save(3, 0));
  const loaded = new Profile(store);
  assert.equal(loaded.last, 3);
  assert.deepEqual(loaded.list().map(s => s.id), [3, 2, 1, 4]);
  assert.deepEqual(loaded.list()[0], { id: 3, updated: 1720000000004, time: 0 });
  assert.deepEqual(loaded.load(1), save(1));
  loaded.clear(3);
  assert.equal(loaded.load(3), null);
  assert.equal(new Profile(store).last, 2);
});

test('campaign progress is monotonic, bounded and independent of slot deletion', () => {
  const store = new Store();
  const p = new Profile(store);
  for (const id of [0, 5, null, 2.3, '2', NaN]) {
    p.complete(id);
    assert.equal(p.save(id, save(1)), false);
  }
  assert.deepEqual(p.completed, []);
  for (let id = 1; id <= 4; id++) {
    p.complete(id);
    p.complete(id);
    assert.equal(p.unlocked, Math.min(id + 1, 4));
  }
  p.save(4, save(4));
  p.clear(4);
  const next = new Profile(store);
  assert.deepEqual(next.completed, [1, 2, 3, 4]);
  assert.equal(next.last, 0);
  assert.equal(next.unlocked, 4);
});

test('invalid snapshots are rejected without replacing playable data', () => {
  const p = new Profile(new Store());
  p.save(1, save(1));
  const circular = save(1);
  circular.self = circular;
  const good = save(1);
  for (const payload of [
    null, {}, save(2), save(1, -2), save(1, Infinity), circular,
    { ...good, sim: { ...good.sim, version: 9 } }, { ...good, sim: { ...good.sim, entities: null } },
    { ...good, sim: { ...good.sim, entities: [null] } },
    { ...good, camera: { x: 0, z: 0, height: null } }, { ...good, speed: -1 }
  ]) assert.equal(p.save(1, payload), false);
  assert.deepEqual(p.load(1), good);
});

test('malformed stored values do not invalidate other slots', () => {
  const store = new Store();
  const p = new Profile(store);
  for (let i = 1; i <= 4; i++) p.save(i, save(i));
  store.setItem('warfare.save.v1.1', '{broken');
  store.setItem('warfare.save.v1.2', store.getItem('warfare.save.v1.4'));
  store.setItem('warfare.save.v1.3', JSON.stringify({ payload: save(3), updated: 'bad' }));
  store.setItem('warfare.completed.v1', '[2, 1, 2, -1, "4", null]');
  store.setItem('warfare.team', 'not a colour');
  store.setItem('warfare.prefs.v1', '{"music":0.2,"edge":"invalid","__proto__":{"x":1}}');
  const q = new Profile(store);
  assert.deepEqual(q.list().map(s => s.id), [4]);
  assert.deepEqual(q.completed, [1, 2]);
  assert.equal(q.prefs.music, .2);
  assert.equal(q.prefs.edge, false);
  assert.equal(q.prefs.teamColor, '#2354de');
  assert.equal(q.prefs.x, undefined);
});

test('quota failure preserves old disk data and new in-memory state', () => {
  const store = new Store();
  const p = new Profile(store);
  p.save(1, save(1));
  store.full = true;
  p.save(1, save(1, 12));
  p.complete(1);
  p.change({ sfx: 0 });
  assert.equal(p.persistent, false);
  assert.equal(p.load(1).sim.time, 12);
  assert.equal(p.unlocked, 2);
  assert.equal(p.prefs.sfx, 0);
  const restored = new Profile(store);
  assert.equal(restored.persistent, false);
  assert.deepEqual(restored.load(1), save(1));
  assert.equal(restored.unlocked, 1);
});

test('read denial never overwrites inaccessible data, even when writes still work', () => {
  const store = new Store();
  const first = new Profile(store);
  first.save(1, save(1));
  first.save(2, save(2));
  const before = [...store.data];
  store.getItem = key => {
    if (key === 'warfare.save.v1.1') throw new Error('Blocked');
    return store.data.get(key) ?? null;
  };
  const p = new Profile(store);
  assert.equal(p.persistent, false);
  assert.deepEqual(p.load(2), save(2));
  p.save(1, save(1, 30));
  assert.equal(p.load(1).sim.time, 30);
  p.clear(1);
  assert.equal(p.last, 2);
  assert.deepEqual([...store.data], before);
});
test('independent opponent palette and recovery before a wave',()=>{
  const store=new Store(),p=new Profile(store);
  p.change({teamColor:'#ef3445',enemyColor:'#45AADD'});
  p.checkpoint(save(4,81));p.save(4,save(4,95));
  const q=new Profile(store);
  assert.equal(q.prefs.teamColor,'#ef3445');
  assert.equal(q.prefs.enemyColor,'#45aadd');
  assert.equal(q.recover().sim.time,81);
  assert.equal(q.load(4).sim.time,95);
  q.change({enemyColor:'auto'});
  assert.equal(new Profile(store).prefs.enemyColor,'auto');
});
