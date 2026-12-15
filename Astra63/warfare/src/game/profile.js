const defaults = {
  music: .74, sfx: .9, muted: false, edge: false, quality: 'auto', teamColor: '#2354de', enemyColor:'auto', tips: true
};
const teamKey = 'warfare.team'; // Also used by the model viewer.
const prefsKey = 'warfare.prefs.v1';
const progressKey = 'warfare.completed.v1';
const slotKey = id => 'warfare.save.v1.' + id;
const mission = id => Number.isInteger(id) && id >= 1 && id <= 4;
const positive = n => Number.isFinite(n) && n > 0;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function parse(raw) {
  try { return JSON.parse(raw); } catch { return null; }
}

function preferences(values) {
  const valid = {};
  if (!record(values)) return valid;
  for (const [key, value] of Object.entries(values)) {
    if (key === 'music' || key === 'sfx') {
      if (Number.isFinite(value)) valid[key] = Math.max(0, Math.min(1, value));
    } else if (key === 'muted' || key === 'edge' || key === 'tips') {
      if (typeof value === 'boolean') valid[key] = value;
    } else if (key === 'quality' && ['auto', 'low', 'medium', 'high'].includes(value)) {
      valid.quality = value;
    } else if(key==='enemyColor'&&value==='auto'){
      valid.enemyColor=value;
    } else if ((key === 'teamColor'||key==='enemyColor') && typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) {
      valid[key] = value.toLowerCase();
    }
  }
  return valid;
}

// Keep each snapshot and its timestamp in one key. Validate the serialized form
// so a failed save cannot replace a previous, playable snapshot.
function decode(id, raw) {
  const { updated, payload } = parse(raw) ?? {};
  const { sim, camera, speed } = payload ?? {};
  if (!Number.isSafeInteger(updated) || updated < 0 || updated > 8.64e15 ||
      sim?.version !== 1 || sim.mapId !== id || !Number.isFinite(sim.time) || sim.time < 0 ||
      !Array.isArray(sim.entities) || !sim.entities.every(record) ||
      !Number.isFinite(camera?.x) || !Number.isFinite(camera?.z) || !positive(camera.height) ||
      !positive(speed)) return null;
  return { id, updated, time: sim.time, raw };
}

export class Profile {
  #storage;
  #slots = new Map();
  #fallback = null;

  constructor(storage) {
    // Even reading localStorage can throw for a restricted or file:// origin.
    try { this.#storage = storage === undefined ? globalThis.localStorage : storage; } catch {}
    let readable = true;
    const read = key => {
      try { return this.#storage?.getItem(key) ?? null; } catch { readable = false; return null; }
    };
    this.prefs = { ...defaults, ...preferences(parse(read(prefsKey))),
      ...preferences({ teamColor: read(teamKey) }) };
    this.#fallback=decode(4, read('warfare.defense.v1'));
    const done = parse(read(progressKey));
    this.completed = Array.isArray(done) ? [...new Set(done.filter(mission))].sort() : [];
    for (let id = 1; id <= 4; id++) {
      const slot = decode(id, read(slotKey(id)));
      if (slot) this.#slots.set(id, slot);
    }

    // Load existing data before probing. Readable storage may be at quota.
    this.persistent = false;
    if (!readable) this.#storage = null; // Never overwrite inaccessible saves.
    if (!this.#storage) return;
    const probe = 'warfare.probe.v1';
    try {
      const previous = this.#storage.getItem(probe);
      this.#storage.setItem(probe, previous ?? '1');
      try { this.persistent = this.#storage.getItem(probe) === (previous ?? '1'); }
      finally { if (previous == null) this.#storage.removeItem(probe); }
    } catch { this.persistent = false; }
  }

  #write(key, raw) {
    // The instance retains its own copies if a browser rejects this write.
    try {
      if (raw === null) this.#storage?.removeItem(key);
      else this.#storage?.setItem(key, raw);
    } catch { this.persistent = false; }
  }

  get unlocked() { return Math.min(4, Math.max(0, ...this.completed) + 1); }
  get last() { return this.list()[0]?.id ?? 0; }

  change(partial) {
    const patch = preferences(partial);
    Object.assign(this.prefs, patch);
    if (patch.teamColor) this.#write(teamKey, patch.teamColor);
    if (Object.keys(patch).some(k => k !== 'teamColor')) {
      const { teamColor, ...rest } = this.prefs;
      this.#write(prefsKey, JSON.stringify(rest));
    }
    return this.prefs;
  }

  complete(id) {
    if (!mission(id) || this.completed.includes(id)) return;
    this.completed.push(id);
    this.completed.sort();
    this.#write(progressKey, JSON.stringify(this.completed));
  }

  save(id, payload) {
    if (!mission(id)) return false;
    const updated = Math.max(Date.now(), (this.list()[0]?.updated ?? 0) + 1);
    let raw;
    try { raw = JSON.stringify({ updated, payload }); } catch { return false; }
    const slot = decode(id, raw);
    if (!slot) return false;
    this.#slots.set(id, slot);
    this.#write(slotKey(id), raw);
    return true;
  }

  load(id) {
    const slot = this.#slots.get(id);
    return slot ? JSON.parse(slot.raw).payload : null;
  }

  clear(id) {
    if (!mission(id)) return;
    this.#slots.delete(id);
    this.#write(slotKey(id), null);
    if(id===4) {
      this.#fallback=null;
      this.#write('warfare.defense.v1',null);
    }
  }

  // Keep a separate pre-wave slot so a retreat never overwrites the base.
  checkpoint(payload) {
    const raw=JSON.stringify({updated:Date.now(),payload});
    const slot=decode(4,raw);
    if(!slot)return false;
    this.#fallback=slot;
    this.#write('warfare.defense.v1',raw);
    return true;
  }

  recover() {
    return this.#fallback?JSON.parse(this.#fallback.raw).payload:null;
  }

  list() {
    return [...this.#slots.values()].map(({ id, updated, time }) => ({ id, updated, time }))
      .sort((a, b) => b.updated - a.updated);
  }
}
