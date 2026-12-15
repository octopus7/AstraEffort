import * as T from 'three';
import { byId } from '../catalog.js';
import { createPalette, defaultTeam, setTeamColor, teamSlots } from '../materials.js';
import { optimize } from '../optimize.js';

const altitude = { vtol: 1.4, jet: 2.6, dropship: 2, jetpack: .5, drone: .3 };
// Extra seconds of the authored stride per metre covered. Heavy walkers
// have fewer steps in the six-second source loop than the infantry.
const gait = { scout: .112, engineer: .115, medic: .12, shield: .28, walker: .42, mech: .28 };
const clamp01 = x => Math.max(0, Math.min(1, x));
const TAU = Math.PI * 2;

// The authored palette is a small set of solid PBR finishes. Give each finish
// one texel and every corner of its triangles the same lookup coordinate.
// Three's ordinary standard material then shades different paints on one joint
// in a single draw. Only the base color row varies between factions.
function materialAtlas(palettes) {
  const keys = [...teamSlots, ...Object.keys(palettes[0]).filter(key =>
    !teamSlots.includes(key) && !palettes[0][key].transparent)];
  const width = T.MathUtils.ceilPowerOfTwo(keys.length);
  const indices = new Map(keys.map((key, i) => [palettes[0][key], i]));
  const factionSurface = new WeakMap();

  function row() {
    const map = new T.DataTexture(new Float32Array(width * 4), width, 1, T.RGBAFormat, T.FloatType);
    map.magFilter = map.minFilter = T.NearestFilter;
    map.needsUpdate = true;
    return map;
  }
  const emission = row(), finish = row();
  keys.forEach((key, i) => {
    const m = palettes[0][key], c = m.emissive, k = m.emissiveIntensity;
    emission.image.data.set([c.r * k, c.g * k, c.b * k, 1], 4 * i);
    finish.image.data.set([1, m.roughness, m.metalness, 1], 4 * i);
  });
  const paints = palettes.map((palette, team) => {
    const material = new T.MeshStandardMaterial({
      name: 'Faction_' + team, color: 0xffffff, map: row(),
      metalness: 1, roughness: 1, roughnessMap: finish, metalnessMap: finish,
      emissive: 0xffffff, emissiveMap: emission
    });
    material.userData.team = team;
    material.userData.slots = keys;
    return material;
  });
  function refresh(team) {
    const map = paints[team].map;
    keys.forEach((key, i) => {
      const c = palettes[team][key].color;
      map.image.data.set([c.r, c.g, c.b, 1], 4 * i);
    });
    map.needsUpdate = true;
  }
  palettes.forEach((_, i) => refresh(i));

  // Wrap the private rig's read-only buffers. Never overwrite source UVs:
  // mirrored parts sometimes share geometry with a differently painted part.
  function prepare(root) {
    const surfaces = new Map();
    root.traverse(node => {
      if (!node.isMesh || !indices.has(node.material)) return;
      const original = node.geometry;
      const slot = indices.get(node.material);
      let variants = surfaces.get(original);
      if (!variants) surfaces.set(original, variants = new Map());
      if (!variants.has(slot)) {
        const wrapper = new T.BufferGeometry();
        const uv = new Float32Array(original.attributes.position.count * 2);
        const u = (slot + .5) / width;
        for (let k = 0; k < uv.length; k += 2) {
          uv[k] = u;
          uv[k + 1] = .5;
        }
        for (const [key, attribute] of Object.entries(original.attributes)) {
          if (key !== 'uv') wrapper.setAttribute(key, attribute);
        }
        wrapper.setIndex(original.index);
        wrapper.setAttribute('uv', new T.BufferAttribute(uv, 2));
        wrapper.setDrawRange(original.drawRange.start, original.drawRange.count);
        variants.set(slot, wrapper);
      }
      node.geometry = variants.get(slot);
      node.material = paints[0];
    });
  }
  function resolve(node, team) {
    if (node.material !== paints[0] || team === 0) return node.material;
    const geo = node.geometry;
    if (!factionSurface.has(geo)) {
      const uv = geo.attributes.uv;
      let colored = false;
      for (let i = 0; i < uv.count; i++) {
        if (uv.getX(i) * width < teamSlots.length) { colored = true; break; }
      }
      factionSurface.set(geo, colored);
    }
    return factionSurface.get(geo) ? paints[team] : paints[0];
  }
  return { refresh, prepare, resolve, dispose() {
    emission.dispose();
    finish.dispose();
    for (const material of paints) {
      material.map.dispose();
      material.dispose();
    }
  } };
}

// A soft contact patch under the wheelbase or foundation. The transparent
// outer rim lets the real directional shadow extend past the object.
function contacts() {
  const size = 64;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    const k = i / 4;
    const x = (k % size + .5) * 2 / size - 1;
    const z = (Math.floor(k / size) + .5) * 2 / size - 1;
    const fade = clamp01(1 - x*x - z*z);
    pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
    pixels[i + 3] = Math.round(255 * fade * fade * (3 - 2 * fade));
  }
  const map = new T.DataTexture(pixels, size, size);
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  const geometry = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const paints = [.45, .23].map(opacity => new T.MeshBasicMaterial({
    color: 0x211f37, transparent: true, opacity, map, depthWrite: false, toneMapped: false
  }));
  return { geometry, paints, dispose() {
    map.dispose();
    geometry.dispose();
    for (const material of paints) material.dispose();
  } };
}

// The catalog engineer's workshop animation has planted feet. Interpolate
// the footfalls on the way to a job, steering both leg segments to the ankle.
function engineerStride(root) {
  const legs = [-1, 1].map(side => {
    const get = key => root.getObjectByName(key + (side > 0 ? '_L' : '_R'));
    return { side, foot: get('Boot'), thigh: get('Thigh'), shin: get('Shin'), knee: get('Knee') };
  });
  if (legs.some(leg => !leg.foot || !leg.thigh || !leg.shin || !leg.knee)) return null;
  const ankle = new T.Vector3(), axis = new T.Vector3(), bend = new T.Vector3();
  const down = new T.Vector3(0, -1, 0), vector = new T.Vector3();
  function point(joint, end, length) {
    vector.subVectors(end, joint.position);
    joint.scale.y = vector.length() / length;
    joint.quaternion.setFromUnitVectors(down, vector.normalize());
  }
  return (t, amount) => {
    const phase = t * TAU * 8 / 6;
    for (const { side, foot, thigh, shin, knee } of legs) {
      const swing = Math.max(0, Math.sin(phase) * side);
      const step = -.034 * (1 - amount) - .189 * Math.cos(phase) * amount;
      foot.position.set(side * (.292 - .107 * amount), .115 * swing * swing * amount, side * step);
      ankle.copy(foot.position);
      ankle.y += .134;
      axis.subVectors(ankle, thigh.position);
      const length = axis.length();
      axis.normalize();
      const h = (length * length + .301 ** 2 - .302 ** 2) / (2 * length);
      bend.set(.2 * side, 0, 1);
      bend.addScaledVector(axis, -axis.dot(bend)).normalize();
      shin.position.copy(thigh.position).addScaledVector(axis, h)
        .addScaledVector(bend, Math.sqrt(Math.max(0, .301 ** 2 - h * h)));
      knee.position.copy(shin.position);
      point(thigh, shin.position, .301);
      point(shin, ankle, .302);
    }
  };
}

// Reuse selected joints from a second pose of the authored loop. This lets
// the cargo walker lift with all four feet planted and the transport keep
// its fans spinning through the entire landing and boarding sequence.
function poseLayer(root, update, names) {
  const joints = [];
  root.traverse(node => {
    if (node.isGroup && names.test(node.name)) {
      joints.push({ node, p: new T.Vector3(), q: new T.Quaternion() });
    }
  });
  return (bodyTime, motion, jointTime, strength) => {
    update(jointTime, 1, strength);
    for (const { node, p, q } of joints) {
      p.copy(node.position);
      q.copy(node.quaternion);
    }
    update(bodyTime, 1, motion);
    for (const { node, p, q } of joints) {
      node.position.copy(p);
      node.quaternion.copy(q);
    }
  };
}

// Keep the catalog rigs unchanged. Adapt their presentation loops to real
// activities so a moving truck never unloads or unfolds its stabilizers.
function gameRig(kind, model) {
  const { root, update } = model;
  const stride = kind === 'engineer' && engineerStride(root);
  const arms = kind === 'walker' && poseLayer(root, update, /^(Clamp|Slide|Claw|Jaw)_[LR]$/);
  const tractor = kind === 'dozer' && poseLayer(root, update,
    /^(DozerSuspension|Beacon|PushFrame|CuttingAngle|BladeArms|BladeRods)$/);
  const flight = kind === 'dropship' && root.getObjectByName('Dropship_Flight');
  const fans = flight && poseLayer(root, update, /_Fan$/);
  const truck = kind === 'harvester', crane = kind === 'rig';
  const load = truck && root.getObjectByName('OreLoad');
  const axles = (truck ? ['ForeAxle', 'RearAxle'] : crane ? ['RigAxles'] : [])
    .map(name => root.getObjectByName(name)).filter(Boolean);
  const carrier = kind === 'apc' || kind === 'ambulance';
  const wheels = [];
  if (carrier || kind === 'buggy') root.traverse(node => {
    if (node.isGroup && /Roll(_[LR]\d+)?$/.test(node.name)) wheels.push(node);
  });
  function pose(t, build, motion, actor) {
    if (stride) {
      update(t, build, actor ? actor.working * (1 - motion) : motion);
      stride(t, motion);
    } else if (arms && actor?.working) {
      arms(t, motion, t * 2, 1);
    } else if (tractor && actor) {
      // At t = 3 the belt pose scales linearly over two laps. Drive the
      // pads by distance, leaving the blade free to work while parked.
      const progress = (actor.travel / (10 * Math.PI * .364)) % 1;
      tractor(3, progress, actor.working ? t * 2 : t, actor.working ? 1 : actor.moving ? .16 : 0);
    } else if (fans && actor) {
      // The door is shut at 3 s, fully extended at 6 s and shut at 9 s.
      // Only play the landing segment when the passenger count changes.
      fans((9 - 6 * actor.service) % 6, 1, t, 1);
      const altitudeWeight = clamp01((flight.position.y - 1.474) / .76);
      const hover = Math.sin(t * TAU / 3) * altitudeWeight;
      flight.position.y += .068 * hover - altitude.dropship * (1 - altitudeWeight);
      flight.rotation.z += .037 * hover;
    } else if ((truck || crane) && actor) {
      if (truck && actor.dump > 0) update(3.15 + (1 - actor.dump) * 2.35, build, 1);
      else if (truck && actor.working) update(1.05 - .98 * Math.cos(t * TAU / 2), build, 1);
      else update(t, build, crane && actor.working ? 1 : 0);
      const scale = crane ? .741 : 1;
      const spin = actor.travel / (.687 * scale);
      const theta = Math.abs(Math.atan2(Math.sin(14 * spin), Math.cos(14 * spin))) / 14;
      for (const axle of axles) {
        axle.position.y = scale * (.687 * Math.cos(theta) + .119 * Math.sin(theta));
        for (const wheel of axle.children) if (wheel.isGroup) wheel.rotation.x = spin;
      }
      if (load) {
        const fill = Math.max(actor.fill, actor.dump);
        load.visible = fill > .001;
        load.position.y -= .53 * (1 - fill);
        load.scale.y = .45 + .55 * fill;
      }
    } else if (carrier && actor) {
      const radius = kind === 'apc' ? .572 : .529;
      // Keep doors closed in transit. In service the ambulance flashes its
      // beacons while the rear shutter stays rolled up.
      const u = actor.moving ? (t % 3) / 3 * (kind === 'apc' ? 3.53 : 3.36)
        : actor.working ? 4.62 + .29 * Math.sin(t * TAU) : 6 - 2.6 * actor.service;
      update(u, build, actor.moving || actor.working || actor.service ? 1 : 0);
      const spin = actor.travel / radius;
      const edge = Math.PI / 14 - Math.abs(spin % (TAU / 14) - Math.PI / 14);
      for (const wheel of wheels) {
        wheel.rotation.x = Math.sign(wheel.parent.position.x) * spin;
        wheel.parent.position.y = radius * Math.cos(edge - .208);
      }
    } else {
      update(t, build, motion, kind === 'gate' ? actor?.opening : undefined);
      if (actor) for (const wheel of wheels) wheel.rotation.x = actor.travel / .5;
    }
  }
  return { ...model, update: pose };
}

function prototype(factory, kind, palette, building, atlas) {
  const raw = factory(palette);
  const model = gameRig(kind, raw);
  const bounds = new T.Box3();
  model.update(0, 1, 0);
  bounds.setFromObject(model.root, true);
  const size = bounds.getSize(new T.Vector3());
  for (const t of [0, 1.5, 3, 4.5]) {
    model.update(t, 1, 1);
    bounds.expandByObject(model.root, true);
  }
  if (kind === 'dropship') bounds.min.y -= altitude.dropship;
  model.update(0, 1, 1);
  atlas?.prepare(model.root);
  const y = (bounds.max.y + bounds.min.y) * .5;
  const reach = Math.hypot(Math.max(-bounds.min.x, bounds.max.x), bounds.max.y - y,
    Math.max(-bounds.min.z, bounds.max.z));
  return { model: optimize(model, building), size, y, radius: reach * 1.09 + .3 };
}

// Instance matrices can have different positive axis scales. A folded piece
// with shear needs an ordinary mesh to preserve its inverse-transpose normals.
function dot(m, i, j) {
  return m[i]*m[j] + m[i+1]*m[j+1] + m[i+2]*m[j+2];
}

function instanceable(matrix) {
  const m = matrix.elements;
  for (let i = 0; i < 12; i += 4) {
    for (let j = i + 4; j < 12; j += 4) {
      if (dot(m, i, j) ** 2 > 1e-12 * dot(m, i, i) * dot(m, j, j)) return false;
    }
  }
  return matrix.determinant() > 1e-12;
}

// Each independently animated actor contributes final transforms to shared
// geometry/material buckets. Their capacity grows geometrically and is reused.
function makeBucket(root, geometry, material, shadow, patch) {
  const bucket = { mesh: null, count: 0, previous: 0, dirty: false,
    triangles: (geometry.index ?? geometry.attributes.position).count / 3 };
  bucket.grow = () => {
    const old = bucket.mesh;
    const capacity = old ? old.instanceMatrix.count * 2 : 8;
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.name = patch ? 'Contact' : 'Fleet_' + material.name;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.castShadow = shadow && !material.transparent;
    mesh.receiveShadow = !patch;
    if (patch) mesh.renderOrder = -3;
    if (old) {
      mesh.instanceMatrix.array.set(old.instanceMatrix.array);
      old.removeFromParent();
      old.dispose();
    }
    root.add(mesh);
    bucket.mesh = mesh;
    bucket.dirty = true;
  };
  return bucket;
}

function newActor(id, kind) {
  return {
    id, kind, last: -1, phase: 6 * ((Math.imul(id, 0x9e3779b1) >>> 0) / 4294967296),
    bound: new T.Sphere(), matrix: new T.Matrix4(), slots: [], indices: [],
    travel: 0, fill: 0, dump: 0, service: 0
  };
}

function gateOpening(sim, gate) {
  const override = gate.opening ?? gate.open;
  if (override != null) return clamp01(Number(override));
  // Gate cells stay passable in navigation. Hidden units must never reveal
  // their location through a visible gate's animation.
  for (const unit of sim.entities) {
    if (unit === gate || unit.hp <= 0 || (unit.building ?? byId[unit.kind]?.type === 'building') ||
        (unit.air ?? Object.hasOwn(altitude, unit.kind))) continue;
    const radius = unit.r ?? .5;
    const side = gate.w < gate.d;
    if (Math.abs(unit.x - gate.x) < (side ? 3.3 : 2.2) + radius &&
        Math.abs(unit.z - gate.z) < (side ? 2.2 : 3.3) + radius && known(sim, unit)) return 1;
  }
  return 0;
}

function advance(actor, e, dt, frame, building, flying, sim) {
  const yaw = e.yaw ?? 0;
  const distance = Math.hypot(actor.x - e.x, actor.z - e.z);
  const fresh = actor.last !== frame - 1 || distance > 6 || dt > .3;
  const moving = e.moving ?? (e.status === 'move');
  const working = e.status === 'work' || e.status === 'repair' || e.status === 'build';
  actor.last = frame;
  actor.moving = moving;
  actor.working = Number(working);
  actor.slots.length = actor.indices.length = 0;
  actor.team = e.team === 1 ? 1 : e.team === -1 ? 2 : 0;
  actor.x = e.x;
  actor.z = e.z;
  // The planks stand a few centimetres above the common ground plane.
  const tile = sim.map?.tiles?.[Math.floor(e.z) * sim.map.w + Math.floor(e.x)];
  actor.contactY = tile === 6 ? .034 : .014;
  if (fresh || building) actor.yaw = yaw;
  else {
    const d = yaw - actor.yaw;
    actor.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-18 * dt));
    if (moving) actor.travel += distance;
  }
  actor.matrix.makeRotationY(actor.yaw).setPosition(e.x, flying ? (altitude[e.kind] ?? 1) : 0, e.z);
  const build = actor.build = building ? clamp01(e.build ?? 1) : 1;
  if (building) actor.motion = Number(build === 1 && (e.active ?? true));
  else if (flying) actor.motion = 1;
  else if (Object.hasOwn(gait, e.kind)) {
    actor.motion = fresh ? Number(moving) : T.MathUtils.damp(actor.motion, Number(moving), 18, dt);
  } else actor.motion = moving || working || (e.active && e.status !== 'attack') ? 1 : 0;
  if (e.kind === 'gate') {
    const open = gateOpening(sim, e);
    actor.opening = fresh || Number.isFinite(e.opening)
      ? open : T.MathUtils.damp(actor.opening, open, open > actor.opening ? 13 : 5, dt);
  } else if (e.kind === 'harvester') {
    const fill = e.capacity > 0 && e.cargo != null ? clamp01(e.cargo / e.capacity) : 1;
    if (!fresh && actor.fill > 0 && fill === 0 && !moving) actor.dump = 1;
    else actor.dump = Math.max(0, actor.dump - dt * (moving ? 2.4 : 1.2));
    actor.fill = fill;
  } else if (e.kind === 'apc' || e.kind === 'dropship') {
    const count = e.passengers?.length ?? 0;
    if (!fresh && !moving && count !== actor.passengers) {
      // A second unload during takeoff reverses that phase in place.
      actor.service = Math.max(actor.service, 1 - actor.service);
    } else actor.service = Math.max(0, actor.service - dt * (moving ? 2 : flying ? .47 : .75));
    actor.passengers = count;
  }
}

function known(sim, e) {
  if (e.visible != null) return e.visible;
  if (e.team === 0) return true;
  if (sim.canSee) return sim.canSee(e.x, e.z);
  if (sim.fog && sim.map) return sim.fog[Math.floor(e.z) * sim.map.w + Math.floor(e.x)] === 2;
  return true;
}

/**
 * The simulation owns positions. Only turn smoothing, mechanical animation,
 * load state and pick data live here. All palettes and render buffers below
 * are private to this fleet and can be retired in one call.
 *
 * Set teamColor and enemyColor to override starting colors. sim.teamColor
 * takes priority. shadows, contactShadows and materialAtlas default to true.
 * update returns the live counters for one color pass, excluding shadow maps.
 * pick accepts a world-space Raycaster and returns a visible entity ID or null.
 */
export function createFleet(scene, factories, options = {}) {
  const root = new T.Group();
  root.name = 'Fleet';
  scene.add(root);
  let player = options.teamColor ?? defaultTeam;
  let opponent=options.enemyColor??'#df3347';
  const palettes = [createPalette(player), createPalette(opponent), createPalette('#efa712')];
  const atlas = options.materialAtlas === false ? null : materialAtlas(palettes);
  const templates = new Map(), actors = new Map(), buckets = new Map();
  const active = [], singles = [];
  const patch = contacts();
  const cast = options.shadows !== false;
  const projected = new T.Matrix4(), frustum = new T.Frustum();
  const coarse = new T.Sphere(), world = new T.Matrix4(), local = new T.Matrix4();
  const transform = new T.Matrix4(), scale = new T.Vector3();
  const tester = new T.Mesh(patch.geometry, patch.paints[0]), hits = [];
  let frame = 0, disposed = false, singleCount = 0;
  const stats = { visible: 0, hidden: 0, culled: 0, kinds: 0, drawCalls: 0, triangles: 0, instances: 0 };

  function bucketFor(geometry, material) {
    let paints = buckets.get(geometry);
    if (!paints) buckets.set(geometry, paints = new Map());
    let batch = paints.get(material);
    if (!batch) {
      batch = makeBucket(root, geometry, material, cast, geometry === patch.geometry);
      paints.set(material, batch);
    }
    return batch;
  }

  function put(batch, matrix) {
    if (!batch.count) active.push(batch);
    if (!batch.mesh || batch.mesh.instanceMatrix.count === batch.count) batch.grow();
    // Foundations and parked vehicles often stay fixed across frames. Avoid
    // uploading them again, comparing at the GPU buffer's actual precision.
    if (!batch.dirty) {
      const previous = batch.mesh.instanceMatrix.array;
      const offset = batch.count * 16;
      for (let i = 0; i < 16; i++) {
        if (previous[offset + i] !== Math.fround(matrix.elements[i])) {
          batch.dirty = true;
          break;
        }
      }
    }
    if (batch.dirty) batch.mesh.setMatrixAt(batch.count, matrix);
    return batch.count++;
  }

  function renderPart(actor, geometry, material, matrix) {
    if (material.transparent || !instanceable(matrix)) {
      let mesh = singles[singleCount];
      if (!mesh) {
        mesh = new T.Mesh(geometry, material);
        mesh.matrixAutoUpdate = mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        root.add(mesh);
        singles.push(mesh);
      }
      singleCount++;
      mesh.geometry = geometry;
      mesh.material = material;
      mesh.visible = true;
      mesh.castShadow = cast && !material.transparent;
      mesh.matrix.copy(matrix);
      mesh.matrixWorldNeedsUpdate = true;
      actor.slots.push(mesh);
      actor.indices.push(-1);
      stats.triangles += (geometry.index ?? geometry.attributes.position).count / 3;
    } else {
      const batch = bucketFor(geometry, material);
      actor.slots.push(batch);
      actor.indices.push(put(batch, matrix));
    }
  }

  function renderActor(actor, template, seconds, flying) {
    const { model, size } = template;
    const t = (seconds + actor.phase + actor.travel * (gait[actor.kind] ?? 0)) % 6;
    model.update(t, actor.build, actor.motion, actor);
    model.root.updateMatrixWorld(true);
    model.root.traverseVisible(node => {
      if (!node.isMesh) return;
      const slot = node.material.name;
      const material = atlas ? atlas.resolve(node, actor.team)
        : teamSlots.includes(slot) ? palettes[actor.team][slot] : node.material;
      world.multiplyMatrices(actor.matrix, node.matrixWorld);
      if (node.isInstancedMesh) {
        for (let i = 0; i < node.count; i++) {
          node.getMatrixAt(i, local);
          renderPart(actor, node.geometry, material, transform.multiplyMatrices(world, local));
        }
      } else renderPart(actor, node.geometry, material, world);
    });
    if (options.contactShadows !== false) {
      const spread = (.77 + .23 * actor.build) * (flying ? 1.2 : 1.41);
      scale.set(size.x * spread, 1, size.z * spread);
      transform.makeRotationY(actor.yaw).scale(scale).setPosition(actor.x, actor.contactY, actor.z);
      put(bucketFor(patch.geometry, patch.paints[Number(flying)]), transform);
    }
  }

  function update(sim, seconds = sim.time ?? 0, dt = 1 / 60, camera) {
    if (disposed) return stats;
    frame++;
    stats.visible = stats.culled = stats.hidden = stats.triangles = stats.instances = 0;
    const color = sim.teamColor ?? options.teamColor ?? defaultTeam;
    if (color !== player) {
      setTeamColor(palettes[0], color);
      atlas?.refresh(0);
      player = color;
    }
    if(sim.enemyColor&&opponent!==sim.enemyColor){
      opponent=sim.enemyColor;
      setTeamColor(palettes[1],opponent);
      atlas?.refresh(1);
    }
    if (camera) {
      camera.updateWorldMatrix(true, false);
      projected.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(projected, camera.coordinateSystem, camera.reversedDepth);
    }
    for (const batch of active) {
      batch.previous = batch.count;
      batch.dirty = false;
      batch.count = batch.mesh.count = 0;
      batch.mesh.visible = false;
    }
    active.length = 0;
    for (let i = 0; i < singleCount; i++) singles[i].visible = false;
    singleCount = 0;
    for (const e of sim.entities) {
      if (e.hp <= 0 || !known(sim, e) || !Object.hasOwn(factories, e.kind)) {
        stats.hidden++;
        continue;
      }
      const building = e.building ?? byId[e.kind]?.type === 'building';
      const flying = e.air ?? Object.hasOwn(altitude, e.kind);
      const height = flying ? (altitude[e.kind] ?? 1) : 0;
      let template = templates.get(e.kind);
      if (!template) {
        // Reject distant spawns before paying for geometry or animation probes.
        coarse.center.set(e.x, height + 2.5, e.z);
        coarse.radius = Math.max(8, e.w ?? 0, e.d ?? 0);
        if (camera && !frustum.intersectsSphere(coarse)) { stats.culled++; continue; }
        template = prototype(factories[e.kind], e.kind, palettes[0], building, atlas);
        templates.set(e.kind, template);
      }
      coarse.center.set(e.x, height + template.y, e.z);
      coarse.radius = template.radius;
      if (camera && !frustum.intersectsSphere(coarse)) { stats.culled++; continue; }
      let actor = actors.get(e.id);
      if (!actor || actor.kind !== e.kind) actors.set(e.id, actor = newActor(e.id, e.kind));
      actor.bound.copy(coarse);
      advance(actor, e, Math.max(0, dt), frame, building, flying, sim);
      renderActor(actor, template, seconds, flying);
      stats.visible++;
    }
    for (const [id, actor] of actors) if (actor.last !== frame) actors.delete(id);
    for (const batch of active) {
      const { mesh, count, triangles } = batch;
      mesh.count = count;
      mesh.visible = true;
      if (batch.dirty) mesh.instanceMatrix.needsUpdate = true;
      if (batch.dirty || count !== batch.previous) {
        mesh.computeBoundingSphere();
        if (mesh.boundingBox) mesh.computeBoundingBox();
      }
      stats.instances += count;
      stats.triangles += triangles * count;
    }
    stats.drawCalls = active.length + singleCount;
    stats.kinds = templates.size;
    return stats;
  }

  function pick(raycaster) {
    if (disposed || !root.visible) return null;
    let best = Infinity, id = null;
    root.updateWorldMatrix(true, false);
    for (const actor of actors.values()) {
      if (!raycaster.ray.intersectsSphere(actor.bound)) continue;
      for (let j = 0; j < actor.slots.length; j++) {
        const slot = actor.slots[j], index = actor.indices[j];
        const mesh = index < 0 ? slot : slot.mesh;
        if (!mesh.visible || !raycaster.layers.test(mesh.layers)) continue;
        if (index < 0) tester.matrixWorld.copy(mesh.matrix);
        else mesh.getMatrixAt(index, tester.matrixWorld);
        tester.matrixWorld.premultiply(root.matrixWorld);
        tester.geometry = mesh.geometry;
        tester.material = mesh.material;
        hits.length = 0;
        tester.raycast(raycaster, hits);
        for (const hit of hits) {
          if (hit.distance < best) { best = hit.distance; id = actor.id; }
        }
      }
    }
    return id;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    root.clear();
    tester.geometry = patch.geometry;
    tester.material = patch.paints[0];
    for (const paints of buckets.values()) for (const batch of paints.values()) batch.mesh?.dispose();
    for (const { model } of templates.values()) model.dispose();
    for (const palette of palettes) for (const material of Object.values(palette)) material.dispose();
    atlas?.dispose();
    patch.dispose();
    actors.clear();
    templates.clear();
    buckets.clear();
    singles.length = active.length = hits.length = 0;
  }

  return { root, update, pick, stats, dispose };
}
