import { DT, rules, research, maxWaypoints } from './rules.js';

const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const bool = x => typeof x === 'boolean';
const finite = Number.isFinite;
const count = x => Number.isSafeInteger(x) && x >= 0;
const positiveInt = x => count(x) && x > 0;
const positive = x => finite(x) && x > 0;
const fraction = x => finite(x) && x >= 0 && x <= 1;
const team = x => x === 0 || x === 1;
const point = p => record(p) && finite(p.x) && finite(p.z);
const known = kind => typeof kind === 'string' && Object.hasOwn(rules, kind);
const statuses = new Set(['idle','move','attack','work','return','train','build','hold','repair','capture']);
const veinId = (value, map) => Number.isInteger(value) && value < 0 && -value <= map.veins.length;
const job = q => record(q) && fraction(q.progress) && positive(q.duration);
const counters = (values, building) => record(values) && Object.entries(values).every(
  ([kind, n]) => known(kind) && rules[kind].building === building && count(n)
);

// Extra fields are preserved by the simulation. Check those too before any
// copied entity is assigned to a reusable scene object.
function safeTree(root) {
  const stack = [root], seen = new Set();
  while (stack.length) {
    const item = stack.pop();
    const proto = Object.getPrototypeOf(item);
    const array = Array.isArray(item);
    const validProto = array ? proto === Array.prototype : proto === Object.prototype || proto === null;
    if (seen.has(item) || !validProto) return false;
    seen.add(item);
    const keys = Object.keys(item);
    if (array && keys.length !== item.length) return false;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (array && key !== String(i)) return false;
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') return false;
      const value = item[key];
      if (value === null || bool(value) || finite(value) || typeof value === 'string') continue;
      if (typeof value !== 'object') return false;
      stack.push(value);
    }
  }
  return true;
}

function validOrder(o, map, nextId) {
  if (o === null) return true;
  if (!record(o)) return false;
  switch (o.mode) {
    case 'hold': case 'assault': return true;
    case 'return': return o.id == null || (positiveInt(o.id) && o.id < nextId);
    case 'harvest': return veinId(o.id, map);
    case 'capture': return Number.isInteger(o.id) && o.id <= -1000 && -1000-o.id < map.sites.length && point(o);
    case 'attack': case 'repair': case 'follow': return positiveInt(o.id) && o.id < nextId && point(o);
    case 'patrol': return point(o) && finite(o.backX) && finite(o.backZ);
    case 'move': case 'attackMove': return point(o);
    default: return false;
  }
}

function validRoster(s, map, inside) {
  const ids = new Set();
  function entity(e, carrier = null) {
    if (!inside(e) || !known(e.kind) || !team(e.team) || !positiveInt(e.id) || e.id >= s.nextId || ids.has(e.id)) return false;
    ids.add(e.id);
    const spec = rules[e.kind];
    if (carrier && (carrier.team !== e.team || !spec.foot || e.air)) return false;
    if (e.building !== spec.building || e.air !== !!spec.air || !fraction(e.build) || (!e.building && e.build !== 1) ||
        !positive(e.hp) || !positive(e.maxHp) || e.hp > e.maxHp || !finite(e.yaw) ||
        !positive(e.w) || !positive(e.d) || !positive(e.r) || !finite(e.speed) || e.speed < 0 ||
        !finite(e.cd) || e.cd < 0 || !count(e.capacity) || !count(e.cargo) || e.cargo > e.capacity ||
        !bool(e.moving) || !bool(e.active) || !bool(e.visible) || !statuses.has(e.status)) return false;
    if (e.waypoints != null && (e.building || e.team || !Array.isArray(e.waypoints) ||
        e.waypoints.length > maxWaypoints || !e.waypoints.every(o => o && o.mode !== 'assault' &&
          o.mode !== 'hold' && validOrder(o, map, s.nextId)))) return false;
    if (!validOrder(e.order, map, s.nextId) || (e.team && !point(e.origin)) || (e.rally != null && !point(e.rally)) ||
        (e.guardOrigin != null && !point(e.guardOrigin)) || (e.fixing != null && !bool(e.fixing)) ||
        (e.ore != null && !veinId(e.ore, map)) || (e.avoid != null && !veinId(e.avoid, map)) ||
        (e.wave != null && !positiveInt(e.wave)) || (e.lock != null && (!positiveInt(e.lock) || e.lock >= s.nextId))) return false;
    for (const key of ['stalled', 'repairClock', 'skipAuto', 'lastHit', 'lastWarn', 'spawnTime']) {
      if (e[key] != null && !finite(e[key])) return false;
    }
    if (!Array.isArray(e.queue) || e.queue.length > 6 ||
        !e.queue.every(q => job(q) && known(q.kind) && rules[q.kind].producer === e.kind)) return false;
    if (!spec.transport) return e.passengers == null;
    return Array.isArray(e.passengers) && e.passengers.length <= spec.transport &&
      e.passengers.every(rider => entity(rider, e));
  }
  return Array.isArray(s.entities) && s.entities.every(e => entity(e)) &&
    s.entities.some(e => e.kind === 'hq' && e.team === 0);
}

/** Validate the JSON snapshot before restoring it. No simulation ticks or mutations. */
export function isValidSave(s, map) {
  if (!record(s) || !record(map) || s.version !== 1 || s.mapId !== map.id || !positiveInt(map.id) || map.id > 4 ||
      !Array.isArray(map.sites) || !Array.isArray(map.veins) || !safeTree(s)) return false;
  if (s.lost !== false || !bool(s.won) || !bool(s.recon) || !positiveInt(s.nextId) ||
      (Object.hasOwn(s, 'drillActive') && !bool(s.drillActive)) ||
      ![s.steps, s.credits, s.deliveries, s.earned, s.tech, s.wave, s.cleared, s.assaults,
        s.checkpoint, s.stats?.lost, s.stats?.defeated].every(count) ||
      ![s.time, s.lastAlarm, s.lastBlocked, s.tensionUntil, s.recovery].every(finite) ||
      Math.abs(s.time - s.steps * DT) > 1e-6 || s.time < 0 || s.recovery < 0 || s.tensionUntil < 0 ||
      s.tech > research.length || s.wave > 3 || s.cleared > s.wave || s.checkpoint > (map.id === 4 ? 2 : 3) ||
      (s.waveAt !== null && (!finite(s.waveAt) || s.waveAt < 0))) return false;
  if (!counters(s.built, true) || !counters(s.trained, false) ||
      (s.project !== null && (!job(s.project) || !known(s.project.kind) || s.project.kind !== research[s.tech]))) return false;

  const inside = p => point(p) && p.x >= 0 && p.x < map.w && p.z >= 0 && p.z < map.h;
  if (!Array.isArray(s.fog) || s.fog.length !== map.w * map.h || !s.fog.every(v => v === 0 || v === 1 || v === 2)) return false;
  if (!Array.isArray(s.sites) || s.sites.length !== map.sites.length || !s.sites.every((p, i) =>
    inside(p) && p.id === -1000-i && p.kind === map.sites[i].kind && p.target === map.sites[i].target &&
    bool(p.captured) && fraction(p.progress) && p.team === (p.captured ? 0 : -1) &&
    (p.contested == null || bool(p.contested)))) return false;
  if (!Array.isArray(s.veins) || s.veins.length !== map.veins.length || !s.veins.every((v, i) =>
    inside(v) && v.id === -1-i && positive(v.r) && positiveInt(v.initial) && count(v.amount) && v.amount <= v.initial &&
    (v.discovered == null || bool(v.discovered)))) return false;
  // A target can disappear while an impact is still in flight.
  if (!Array.isArray(s.impacts) || !s.impacts.every(h => record(h) && team(h.team) && positiveInt(h.id) &&
    h.id < s.nextId && positive(h.damage) && finite(h.at) && h.at >= 0)) return false;
  return validRoster(s, map, inside);
}
