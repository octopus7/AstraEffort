import * as T from 'three';
import {rules,unitOrder} from './rules.js';
import { createPalette } from '../materials.js';

const producers=new Set(unitOrder.map(k=>rules[k].producer));
const SIDE = 20;
const TAU = Math.PI * 2;
const noPick = () => {};

// One floor pass. Per-cell corners keep the grid anchored to whole world metres,
// even when a footprint has a half-tile centre or a fractional depth.
function makeGrid() {
  const positions = [], uvs = [], indices = [];
  for (let j = 0; j < SIDE; ++j) {
    for (let i = 0; i < SIDE; ++i) {
      const x = i - SIDE / 2, z = j - SIDE / 2, v = positions.length / 3;
      positions.push(x, 0, z, x, 0, z + 1, x + 1, 0, z + 1, x + 1, 0, z);
      uvs.push(0, 0, 0, 1, 1, 1, 1, 0);
      indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
  }
  const grid = new T.BufferGeometry();
  grid.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  grid.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  grid.setAttribute('cell', new T.Uint8BufferAttribute(SIDE * SIDE * 4, 1).setUsage(T.DynamicDrawUsage));
  grid.setAttribute('zone', new T.Float32BufferAttribute(SIDE * SIDE * 16, 4).setUsage(T.DynamicDrawUsage));
  grid.setIndex(indices);
  return grid;
}

function sampleTiles(grid, sim, x0, z0) {
  const { w, h, tiles } = sim.map;
  const cells = grid.attributes.cell;
  let changed = false;
  for (let j = 0; j < SIDE; ++j) {
    for (let i = 0; i < SIDE; ++i) {
      const x = x0 + i, z = z0 + j, index = x + z * w;
      // Hidden terrain is identical to off-map space. Never query occupancy
      // across the shroud, including cells remembered from an earlier visit.
      let state = 0;
      if (x >= 0 && x < w && z >= 0 && z < h && (!sim.fog || sim.fog[index] === 2)) {
        if (tiles[index] > 2) state = 1;
        else state = sim.tileVacant(x, z) ? 3 : 2;
      }
      const offset = (i + j * SIDE) * 4;
      if (cells.array[offset] === state) continue;
      cells.array.fill(state, offset, offset + 4);
      changed = true;
    }
  }
  if (changed) cells.needsUpdate = true;
}

// Sample the union, so adjacent buildings extend the perimeter instead of
// drawing overlapping rings. Each cell also carries the local arc coordinates
// of the nearest zone for continuous, world-anchored dashes.
function sampleZones(grid, distances, zones, x0, z0) {
  const stride = SIDE + 1;
  const arc = grid.attributes.zone;
  const corners = [0, stride, stride + 1, 1];
  for (let j = 0; j <= SIDE; ++j) {
    for (let i = 0; i <= SIDE; ++i) {
      let distance = 1000;
      for (const base of zones) {
        const dx = x0 + i - base.x, dz = z0 + j - base.z;
        distance = Math.min(distance, Math.sqrt(dx * dx + dz * dz) - base.r);
      }
      distances[j * stride + i] = distance;
    }
  }
  for (let j = 0; j < SIDE; ++j) {
    for (let i = 0; i < SIDE; ++i) {
      let closest, best = Infinity;
      for (const base of zones) {
        const dx = x0 + i + .5 - base.x, dz = z0 + j + .5 - base.z;
        const d = Math.sqrt(dx * dx + dz * dz) - base.r;
        if (d < best) { best = d; closest = base; }
      }
      const count = closest ? Math.round(TAU * closest.r / 1.23) / TAU : 0;
      for (let k = 0; k < 4; ++k) {
        const index = j * stride + i + corners[k];
        const dx = closest ? x0 + i + (k >= 2 ? 1 : 0) - closest.x : 0;
        const dz = closest ? z0 + j + (k === 1 || k === 2 ? 1 : 0) - closest.z : 0;
        arc.setXYZW((j * SIDE + i) * 4 + k, distances[index], dx, dz, count);
      }
    }
  }
  arc.needsUpdate = true;
}

const floorVertex = /* glsl */`
  attribute float cell;
  attribute vec4 zone;
  uniform vec2 offset;
  varying vec2 local;
  varying vec2 tile;
  varying float state;
  varying vec4 boundary;
  void main() {
    local = position.xz - offset;
    tile = uv;
    state = cell;
    boundary = zone;
    gl_Position = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
  }
`;

const floorFragment = /* glsl */`
  uniform vec2 halfSize;
  uniform vec2 heading;
  uniform vec3 tint;
  uniform vec3 ink;
  uniform float pulse;
  uniform float denied;
  varying vec2 local;
  varying vec2 tile;
  varying float state;
  varying vec4 boundary;
  void main() {
    vec2 px = max(fwidth(local), vec2(0.0001));
    float aa = max(px.x, px.y) * 0.74;
    float radius = length(local);
    float fade = 1.0 - smoothstep(4.9, 9.46, radius);
    vec2 delta = abs(local) - halfSize;
    float edge = max(delta.x, delta.y);
    float dist = abs(edge);
    if (fade <= 0.0 || (state < 1.5 && edge > 0.46)) discard;

    // Consistent hairline width at all orthographic zoom levels.
    vec2 pin = min(tile, 1.0 - tile) / px;
    float grid = 1.0 - smoothstep(0.06, 1.04, min(pin.x, pin.y));
    float dotLight = 1.0 - smoothstep(0.88, 2.24, length(pin));
    float inRange = 1.0 - smoothstep(-0.07, 0.07, boundary.x);
    vec3 gridTint = mix(vec3(0.18, 0.26, 0.31), vec3(0.52, 0.99, 0.88), inRange);
    float vacant = step(2.5, state);
    vec3 rgb = mix(vec3(0.003, 0.041, 0.051), gridTint, grid);
    float alpha = fade * step(1.5, state) * (0.54 + 0.46 * vacant)
      * (0.065 + (0.17 + 0.12 * inRange) * grid + 0.20 * dotLight);

    // The build boundary is distinct from the moving footprint. No rings on
    // water, cliffs or fogged cells. The complete revolution has integral dashes.
    if (state > 1.5 && abs(boundary.x) < 0.28 && boundary.w > 0.0) {
      float arc = atan(boundary.z, boundary.y) * boundary.w;
      float dash = 1.0 - smoothstep(0.29 - aa, 0.29 + aa, abs(fract(arc) - 0.5));
      float dark = 1.0 - smoothstep(0.088, 0.147 + aa, abs(boundary.x));
      float shine = 1.0 - smoothstep(0.034, 0.063 + aa, abs(boundary.x));
      float band = dash * dark * (1.0 - smoothstep(6.6, 9.46, radius));
      rgb = mix(rgb, mix(vec3(0.004, 0.09, 0.14), vec3(0.56, 1.0, 0.94), shine), band);
      alpha = max(alpha, 0.83 * band);
    }

    if (edge < 0.44) {
      float interior = 1.0 - smoothstep(-aa, aa, edge);
      float blocked = denied * step(0.5, state) * (1.0 - vacant);
      float stripe = 1.0 - smoothstep(0.072, 0.072 + aa * 2.0,
        abs(fract((tile.x + tile.y) * 2.0) - 0.5));
      rgb = mix(rgb, mix(ink, tint, 0.52 + 0.48 * grid), interior * 0.89);
      alpha = max(alpha, interior * (0.205 + blocked * (0.16 + 0.23 * stripe)));

      // The line stays exactly on the footprint. Offset the four brackets
      // outward slightly so they're legible around a suggested site's beacons.
      float reach = clamp(min(halfSize.x, halfSize.y) * 0.39, 0.26, 0.91);
      float bracket = 1.0 - smoothstep(reach - aa, reach + aa, max(-delta.x, -delta.y));
      float corner = abs(edge - 0.145);
      float halo = max(1.0 - smoothstep(0.035, 0.167 + aa, dist),
        bracket * (1.0 - smoothstep(0.087, 0.210 + aa, corner)));
      float rim = max(1.0 - smoothstep(0.017, 0.017 + aa, dist),
        bracket * (1.0 - smoothstep(0.064, 0.064 + aa, corner)));
      vec3 bright = mix(tint, vec3(1.0), bracket * (0.56 + 0.20 * pulse));
      rgb = mix(rgb, ink, halo);
      rgb = mix(rgb, bright, rim);
      alpha = max(alpha, halo * (0.56 + 0.17 * bracket));
      alpha = max(alpha, rim * (0.89 + 0.11 * bracket));
    }
    // A paired chevron indicates the unit exit. Its axis turns with the model.
    if(length(heading)>.5 && state>1.5) {
      float lateral=abs(dot(local,vec2(heading.y,-heading.x)));
      float ahead=dot(local,heading)-dot(halfSize,abs(heading));
      float mark=ahead+lateral*.58-.10*pulse;
      float chevron=max(lateral-.70,min(abs(mark-.97),abs(mark-1.48))-.12);
      float shape=1.-smoothstep(-aa,aa,chevron);
      float outline=1.-smoothstep(.045,.045+aa,chevron);
      alpha=max(alpha,outline*.93);
      rgb=mix(rgb,mix(ink,mix(tint,vec3(1.),.68),shape),outline);
    }
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(rgb, alpha);
    #include <colorspace_fragment>
  }
`;

// Flatten the fully deployed pose once per building type. Preserve the source
// material contrast in a single byte so windows, team panels and trim stay
// distinguishable through the hologram, without changing any team material.
function bake(factory, palette) {
  const model = factory(palette);
  const parts = [];
  const original = new Set();
  let vertices = 0, elements = 0;
  try {
    model.update(0, 1, 0);
    model.root.updateMatrixWorld(true);
    model.root.traverse(o => { if (o.isMesh) original.add(o.geometry); });
    model.root.traverseVisible(o => {
      if (!o.isMesh || !o.material.visible || o.material.opacity < .5) return;
      const g = o.geometry;
      vertices += g.attributes.position.count;
      elements += (g.index ?? g.attributes.position).count;
      parts.push(o);
    });
    if (!vertices) return null;
    const pos = new T.BufferAttribute(new Float32Array(vertices * 3), 3);
    const normal = new T.BufferAttribute(new Int8Array(vertices * 3), 3, true);
    const level = new T.BufferAttribute(new Uint8Array(vertices), 1, true);
    const index = vertices < 65535 ? new Uint16Array(elements) : new Uint32Array(elements);
    const v = new T.Vector3(), nm = new T.Matrix3();
    let vertex = 0, element = 0;
    for (const { geometry, material, matrixWorld } of parts) {
      const p = geometry.attributes.position, n = geometry.attributes.normal;
      const { r, g, b } = material.color;
      const light = Math.sqrt(.2126 * r + .7152 * g + .0722 * b);
      const lamp = material.name === 'white' ||
        (material.emissiveIntensity > 0 && material.emissive?.getHex() > 0);
      const shade = lamp ? 1 : material.name === 'team' ? .47 : Math.min(.92, light + .048);
      nm.getNormalMatrix(matrixWorld);
      for (let i = 0; i < p.count; ++i) {
        v.fromBufferAttribute(p, i).applyMatrix4(matrixWorld);
        pos.setXYZ(vertex + i, v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyNormalMatrix(nm);
        normal.setXYZ(vertex + i, v.x, v.y, v.z);
        level.setX(vertex + i, shade);
      }
      const count = geometry.index?.count ?? p.count;
      for (let i = 0; i < count; ++i) {
        index[element++] = vertex + (geometry.index ? geometry.index.getX(i) : i);
      }
      vertex += p.count;
    }
    const merged = new T.BufferGeometry();
    merged.setAttribute('position', pos);
    merged.setAttribute('normal', normal);
    merged.setAttribute('level', level);
    merged.setIndex(new T.BufferAttribute(index, 1));
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    return merged;
  } finally {
    if (model.dispose) model.dispose();
    else for (const geometry of original) geometry.dispose();
  }
}

const modelVertex = /* glsl */`
  invariant gl_Position;
  attribute float level;
  uniform float denied;
  varying vec4 shading;
  void main() {
    float key = max(0.0, dot(normal, vec3(-0.47, 0.77, 0.43)));
    float edge = 1.0 - clamp((normalMatrix * normal).z, 0.0, 1.0);
    shading = vec4(0.59 * level + 0.41 * key, edge * edge, position.y, step(0.97, level));
    gl_Position = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
    // A small rejected building can fit entirely inside an existing one.
    // Bring only that ghost toward the camera in depth, keeping its screen
    // projection and the relative depths of its own surfaces unchanged.
    gl_Position.z = mix(gl_Position.z, -gl_Position.w, 0.24 * denied);
  }
`;

const modelFragment = /* glsl */`
  uniform vec3 tint;
  uniform vec3 ink;
  uniform float scan;
  varying vec4 shading;
  void main() {
    float sweep = 1.0 - smoothstep(0.022, 0.158, abs(shading.z - scan));
    float level = smoothstep(0.19, 0.88, shading.x);
    vec3 rgb = mix(ink, tint, level);
    float shine = 0.26 * shading.y + 0.14 * smoothstep(0.83, 1.0, shading.x);
    rgb = mix(rgb, vec3(1.0), shine + sweep * 0.35 + shading.w * 0.24);
    float alpha = 0.57 + 0.105 * level + 0.09 * shading.y + 0.135 * sweep + 0.08 * shading.w;
    gl_FragColor = vec4(rgb, alpha);
    #include <colorspace_fragment>
  }
`;

export function createPlacement(scene, factories) {
  const root = new T.Group();
  root.name = 'ConstructionPreview';
  root.visible = false;
  scene.add(root);
  const uniforms = {
    heading:{value:new T.Vector2()},
    offset: { value: new T.Vector2() }, halfSize: { value: new T.Vector2() },
    tint: { value: new T.Color() }, ink: { value: new T.Color() },
    denied: { value: 0 }, pulse: { value: 0 }, scan: { value: 0 },
  };
  const grid = makeGrid();
  const distances = new Float32Array((SIDE + 1) ** 2);
  const floor = new T.ShaderMaterial({
    name: 'Local build grid', vertexShader: floorVertex, fragmentShader: floorFragment,
    uniforms, transparent: true, depthWrite: false, toneMapped: false,
  });
  // A depth-only pass and an exact-depth tint pass stop overlapping pieces
  // from accumulating opacity. The preview is drawn after the world and fog.
  const options = {
    vertexShader: modelVertex, uniforms, transparent: true, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  };
  const depth = new T.ShaderMaterial({
    ...options, name: 'Preview depth', depthWrite: true, colorWrite: false,
    blending: T.NoBlending, fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
  });
  const tint = new T.ShaderMaterial({
    ...options, name: 'Preview tint', depthWrite: false, depthFunc: T.EqualDepth,
    fragmentShader: modelFragment,
  });
  function addMesh(geometry, material, order) {
    const mesh = new T.Mesh(geometry, material);
    mesh.name = material.name;
    mesh.renderOrder = order;
    mesh.raycast = noPick;
    root.add(mesh);
    return mesh;
  }
  const patch = addMesh(grid, floor, 31);
  const cache = new Map();
  let palette, mask, ghost, kind, valid, map, lastSample = -Infinity;
  let zones = [], disposed = false;

  function select(id) {
    let geometry = cache.get(id);
    if (!geometry && Object.hasOwn(factories, id)) {
      palette ??= createPalette();
      geometry = bake(factories[id], palette);
    }
    if (!geometry) {
      if (ghost) mask.visible = ghost.visible = false;
      return;
    }
    // Retain a small working set while the player switches or cancels builds.
    cache.delete(id);
    cache.set(id, geometry);
    if (cache.size > 4) {
      const first = cache.keys().next().value;
      cache.get(first).dispose();
      cache.delete(first);
    }
    mask ??= addMesh(geometry, depth, 36);
    ghost ??= addMesh(geometry, tint, 37);
    mask.visible = ghost.visible = true;
    mask.geometry = ghost.geometry = geometry;
  }

  function update(sim, placement, seconds) {
    if (disposed) return;
    if (!placement) { root.visible = false; return; }
    const { kind: id, x, z, w, d } = placement;
    const cx = Math.round(x), cz = Math.round(z);
    const moved = !root.visible || map !== sim.map || patch.position.x !== cx || patch.position.z !== cz;
    const refresh = moved || kind !== id || valid !== placement.valid ||
      seconds < lastSample || seconds - lastSample >= .1;
    if (id !== kind) select(id);
    kind = id;
    map = sim.map;
    if (refresh) {
      const x0 = cx - SIDE / 2, z0 = cz - SIDE / 2;
      const next = sim.buildZones();
      const changed = next.length !== zones.length ||
        next.some((p, i) => p.x !== zones[i].x || p.z !== zones[i].z || p.r !== zones[i].r);
      if (moved || changed) sampleZones(grid, distances, next, x0, z0);
      zones = next;
      sampleTiles(grid, sim, x0, z0);
      lastSample = seconds;
    }
    root.visible = true;
    patch.position.set(cx, .052, cz);
    uniforms.offset.value.set(x - cx, z - cz);
    uniforms.halfSize.value.set(w / 2, d / 2);
    const angle=placement.yaw||0;
    if(producers.has(id))uniforms.heading.value.set(Math.sin(angle),Math.cos(angle));
    else uniforms.heading.value.set(0,0);
    if (valid !== placement.valid) {
      valid = placement.valid;
      uniforms.denied.value = valid ? 0 : 1;
      uniforms.tint.value.setHex(valid ? 0x23ffbd : 0xff3852);
      uniforms.ink.value.setHex(valid ? 0x07403f : 0x660e29);
    }
    uniforms.pulse.value = .5 + .5 * Math.sin(4.5 * seconds);
    if (ghost?.visible) {
      ghost.position.set(x, .061, z);
      mask.position.copy(ghost.position);
      mask.rotation.y=ghost.rotation.y=placement.yaw||0;
      uniforms.scan.value = (seconds * .39 % 1) * (ghost.geometry.boundingBox.max.y + 1) - .5;
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    root.clear();
    for (const geometry of cache.values()) geometry.dispose();
    cache.clear();
    if (palette) for (const material of Object.values(palette)) material.dispose();
    for (const resource of [grid, floor, depth, tint]) resource.dispose();
  }
  return { update, dispose };
}
