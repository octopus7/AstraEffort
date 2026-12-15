import * as T from 'three';
import { box, cylinder, group } from '../kit.js';

// All animated pivots are in deck coordinates. The apron points along +Z.
const HALF_PI = Math.PI / 2;
const smooth = (a, b, v) => T.MathUtils.smootherstep(v, a, b);
const travel = (a, b, v) => 0.001 + 0.999 * smooth(a, b, v);

function part(parent, geometry, mat, name, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Faceted armor with an independent top shoulder and clipped vertical corners.
export function casing(parent, mat, name, w, h, d, x, y, z, corner, shoulder = 0, foot = 0) {
  const rings = [];
  function ring(alt, inset) {
    const a = w / 2 - inset, b = d / 2 - inset;
    const c = Math.min(a * .95, b * .95, Math.max(.012, corner - inset * .4));
    rings.push([
      [-a + c, alt, b], [a - c, alt, b], [a, alt, b - c], [a, alt, -b + c],
      [a - c, alt, -b], [-a + c, alt, -b], [-a, alt, -b + c], [-a, alt, b - c],
    ]);
  }
  ring(-h / 2, foot);
  if (foot) ring(-h / 2 + foot, 0);
  if (shoulder) ring(h / 2 - shoulder, 0);
  ring(h / 2, shoulder);
  const p = [], lower = rings[0], upper = rings[rings.length - 1];
  for (let i = 0; i < 8; ++i) {
    const j = (i + 1) % 8;
    p.push(0, -h / 2, 0, ...lower[j], ...lower[i]);
    p.push(0, h / 2, 0, ...upper[i], ...upper[j]);
    for (let k = 1; k < rings.length; ++k) {
      const a = rings[k - 1], b = rings[k];
      p.push(...a[i], ...a[j], ...b[j], ...b[j], ...b[i], ...a[i]);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.computeVertexNormals();
  return part(parent, geo, mat, name, x, y, z);
}

export function profile(parent, mat, name, points, thickness, bevel = 0) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  const geo = new T.ExtrudeGeometry(shape, {
    depth: thickness, bevelEnabled: !!bevel,
    bevelSegments: 1, bevelThickness: bevel, bevelSize: bevel,
  });
  geo.translate(0, 0, -thickness / 2);
  return part(parent, geo, mat, name);
}

export function louvre(parent, m, x, y, z, w, h, d, count) {
  const inset = Math.min(h * .52, w * .16);
  casing(parent, m.navy, 'Duct', w, h, d, x, y + h / 2, z, .04, inset);
  const step = (d - inset * 2.3) / count;
  for (let i = 0; i < count; ++i) {
    box(parent, m.dark, w - inset * 2 - .083, .028, step * .61,
      x, y + h - .004, z + (i - (count - 1) / 2) * step, 0, 'VentSlot');
  }
}

function makeApron(deck, m) {
  // The ramp is also the shutter when folded up. Its underside faces the player.
  const ramp = group(deck, 'Factory_ApronHinge', 0, -.006, 1.24);
  box(ramp, m.navy, 2.94, .09, 2.08, 0, -.037, 1.04, .017, 'RampDeck');
  box(ramp, m.steel, 2.39, .027, .105, 0, .004, .08, .009, 'Sill');
  box(ramp, m.rubber, 2.38, .016, .018, 0, .01, 1.929, 0, 'NoseSeam');
  box(ramp, m.rubber, .012, .012, 1.94, 0, .006, 1.105, 0, 'PanelSeam');
  for (const pos of [.71, 1.4]) {
    const mark = profile(ramp, m.white, 'InboundChevron',
      [[-.67, .068], [0, -.29], [.67, .068], [.67, .326], [0, -.026], [-.67, .326]], .012);
    mark.rotation.x = HALF_PI;
    mark.position.set(0, .021, pos);
  }
  const braces = group(deck, 'Factory_ApronBraces', 0, 0, 1.248);
  for (const s of [-1, 1]) {
    box(ramp, m.gold, .306, .233, 2.074, s * 1.331, .04, 1.04, .021, 'RampCurb');
    box(ramp, m.team, .251, .035, 1.64, s * 1.06, -.083, 1.04, .01, 'ShutterLock');
    cylinder(deck, m.steel, .093, .093, .246, s * 1.49, .005, 1.217, 10, 'Hinge').rotation.z = HALF_PI;
    const prop = profile(braces, m.dark, 'RampSupport',
      [[0, -.43], [1.96, -.43], [1.96, -.421], [0, -.091]], .31);
    prop.position.x = s * 1.28;
    prop.rotation.y = -HALF_PI;
  }
  return (build, deckHeight) => {
    const opening = smooth(.786, 1, build);
    ramp.scale.z = .018 + .982 * smooth(.603, .785, build);
    ramp.position.y = -.006 - .042 * (1 - smooth(.557, .603, build));
    ramp.rotation.x = T.MathUtils.lerp(-HALF_PI, .1689, opening);
    braces.scale.z = travel(.898, .999, build);
    braces.scale.y = deckHeight / .44;
  };
}

function makeCrane(deck, m) {
  const structure = group(deck, 'Factory_Runway');
  for (const s of [-1, 1]) {
    box(structure, m.dark, .186, 1.96, .184, s * 1.465, .98, .679, .018, 'RailColumn');
    box(structure, m.steel, .137, .96, .084, s * 1.465, .59, .771, .01, 'ColumnSleeve');
    box(structure, m.navy, .221, .238, 3.518, s * 1.457, 2.023, -.929, .036, 'RunwayRail');
    box(structure, m.light, .055, .054, 1.51, s * 1.414, 1.894, -1.166, .009, 'WorkLight');
  }
  const bridge = group(structure, 'Factory_Bridge', 0, 1.784, .662);
  box(bridge, m.gold, 2.78, .278, .297, 0, 0, 0, .029, 'CraneBeam');
  for (const s of [-1, 1]) {
    box(bridge, m.amber, .274, .36, .368, s * 1.362, .007, 0, .043, 'Carriage');
    box(bridge, m.gold, .181, .222, .138, s * 1.362, .174, .009, .015, 'Runner');
  }
  const trolley = group(bridge, 'Factory_Crab');
  casing(trolley, m.gold, 'Hoist', .526, .544, .591, 0, .02, .016, .041, .036, .027);
  box(trolley, m.amber, .355, .014, .365, 0, .291, .016, 0, 'Cover');
  cylinder(trolley, m.dark, .115, .097, .083, 0, -.277, .042, 10, 'CableGuide');
  const swivel = group(trolley, 'Factory_Swivel', 0, -.304, .042);
  const cable = cylinder(swivel, m.dark, .034, .034, 1, 0, 0, 0, 8, 'Factory_Cable');
  const hook = group(swivel, 'Factory_Hook');
  cylinder(hook, m.gold, .114, .088, .155, 0, -.054, 0, 10, 'Collar');
  const curve = new T.CatmullRomCurve3([
    [0, -.102], [0, -.167], [-.113, -.26], [-.124, -.35],
    [-.065, -.411], [.046, -.414], [.136, -.344], [.136, -.25],
  ].map(([x, y]) => new T.Vector3(x, y, 0)));
  part(hook, new T.TubeGeometry(curve, 15, .049, 7, false), m.gold, 'CargoHook');
  cylinder(hook, m.gold, .012, .049, .083, .13, -.214, 0, 7, 'HookTip').rotation.z = .161;
  return (phase, build, motion) => {
    const lift = travel(.146, .423, build);
    const reach = smooth(.465, .787, build);
    const load = .5 - .5 * Math.cos(phase);
    const run = motion * smooth(.83, 1, build);
    structure.scale.y = lift;
    bridge.position.z = -2.23 + reach * 2.892 - run * load * .91;
    trolley.position.x = .077 + run * .731 * Math.sin(phase);
    const drop = .083 + run * .677 * load ** 3;
    cable.position.y = -drop / 2;
    cable.scale.y = drop;
    hook.position.y = -drop;
    hook.rotation.y = .219 + run * .25 * Math.sin(phase);
    swivel.rotation.z = run * .087 * Math.sin(phase - .37);
  };
}

function makeSide(deck, m, s) {
  const id = s < 0 ? 'L' : 'R';
  const wall = group(deck, 'Factory_Bulkhead' + id);
  casing(wall, m.ivory, 'HallSide', .65, 2.989, 3.376, s * 1.881, 1.4945, -1.537, .141, .267);
  box(wall, m.navy, .135, 2.223, 3.511, s * 1.553, 1.119, -.988, .036, 'InnerPanel');
  const clerestory = group(wall, 'Clerestory' + id, s * 2.164, 2.356, -1.568);
  clerestory.rotation.y = s * HALF_PI;
  const trim = profile(clerestory, m.team, 'HighWindowFrame',
    [[-1.419, -.399], [1.419, -.399], [1.419, .149], [1.232, .377],
      [-1.232, .377], [-1.419, .149]], .177, .016);
  trim.position.z = .036;
  box(clerestory, m.dark, 2.481, .444, .055, 0, -.005, .122, .022, 'WindowRecess');
  for (let i = -1; i <= 1; ++i) {
    box(clerestory, m.glass, .677, .306, .033, i * .781, -.008, .151, .008, 'Glass');
  }

  // Telescoping side pods carry their own removable cooling plenums.
  const pod = group(deck, 'Factory_Pod' + id, s * 2.045, 0, -.627);
  const panel = group(pod, 'Factory_PodWall' + id);
  const cap = group(pod, 'Factory_PodCap' + id);
  casing(panel, m.ivory, 'PodArmor', 1.092, 1.649, 3.069, s * .546, .818, 0, .209, .018, .066);
  const slot = s * .551;
  box(panel, m.sand, .479, .809, .053, slot, .868, 1.546, .022, 'LightBezel');
  box(panel, m.dark, .394, .743, .051, slot, .869, 1.569, .018, 'LightRecess');
  box(panel, m.glass, .252, .552, .039, slot, .867, 1.589, .013, 'BayStatus');
  box(panel, m.sand, .081, .851, 1.691, s * 1.091, .932, .104, .035, 'WindowBezel');
  box(panel, m.dark, .041, .722, 1.535, s * 1.133, .938, .104, .016, 'WindowRecess');
  for (const k of [-1, 1]) {
    box(panel, m.glass, .031, .502, .572, s * 1.153, .934, .104 + k * .347, .011, 'SideGlass');
  }
  box(panel, m.navy, .516, .923, .042, slot, .955, -1.534, .014, 'PodReturn');
  for (let k = -1; k <= 1; ++k) {
    box(panel, m.dark, .373, .127, .036, slot, .955 + k * .233, -1.557, 0, 'ReturnSlot');
  }
  casing(cap, m.ivory, 'PodShoulder', 1.099, .434, 3.074, s * .546, .217, 0, .21, .23, .018);
  louvre(cap, m, s * .554, .427, .375, .485, .117, 1.304, 5);

  // The canopy's two solid leaves rotate down from vertical rather than growing
  // out of a single box. The exhaust units and aerials ride on the leaves.
  const leaf = group(deck, 'Factory_RoofHinge' + id, s * 1.592, 2.594, 0);
  casing(leaf, m.ivory, 'Canopy', 1.591, .374, 3.237, -s * .796, .187, -1.602, .091, .043);
  const ducts = group(leaf, 'Factory_Intakes' + id, 0, .364, 0);
  let aerial;
  if (s > 0) {
    for (const x of [.372, 1.05]) louvre(ducts, m, x - 1.592, 0, -2.293, .563, .344, 1.579, 5);
    box(ducts, m.navy, .721, .105, .442, -.976, .043, -.552, .032, 'AccessPanel');
  } else {
    louvre(ducts, m, .308, 0, -1.089, .476, .14, 1.58, 5);
    aerial = group(leaf, 'Factory_RadioMast', .747, .364, -1.323);
    cylinder(aerial, m.navy, .147, .165, .249, 0, .124, 0, 8, 'AerialBase');
    cylinder(aerial, m.dark, .078, .096, 1.217, 0, .792, 0, 9, 'Aerial');
    cylinder(aerial, m.gold, .079, .081, .216, 0, 1.483, 0, 9, 'AerialTip');
    cylinder(aerial, m.navy, .102, .115, .27, .292, .134, 0, 9, 'StubBase');
    cylinder(aerial, m.dark, .048, .068, .417, .292, .47, 0, 9, 'Stub');
  }

  const pier = group(deck, 'Factory_Pier' + id);
  const arch = profile(pier, m.team, 'Jamb',
    [[1.675, .008], [2.147, .008], [2.147, 2.336], [1.725, 2.816],
      [1.345, 2.816], [1.345, 2.375], [1.675, 1.97]].map(([x, y]) => [s * x, y]), 1.158, .014);
  arch.position.z = .598;
  const boot = group(pier, 'JambFoot' + id, s * 1.91, 0, 1.174);
  boot.rotation.y = -HALF_PI;
  const toe = [[-.269, .011], [.412, .011], [.412, .416], [.019, .636], [-.269, .636]];
  profile(boot, m.team, 'BlueGuard', toe, .446, .014);
  profile(boot, m.ivory, 'WhiteGuard', toe, .176, .01).position.z = -s * .331;
  const arm = group(deck, 'Factory_ArchHinge' + id, s * 1.337, 2.361, .598);
  box(arm, m.team, 1.143, .469, 1.178, -s * .5715, .2345, 0, .012, 'Cantilever');
  cylinder(pier, m.teamDark, .127, .127, .095, s * 1.337, 2.361, .016, 10, 'Pivot').rotation.x = HALF_PI;

  // Each cantilever carries half the lock. The two halves stay retracted
  // until the hinged arms line up, then slide inward to close the lintel.
  const key = group(arm, 'Factory_Header' + id, -s * 1.337, 0, .027);
  box(key, m.teamDark, .216, .484, 1.135, s * .108, .237, -.037, .016, 'ArchLock');
  const cover = profile(key, m.team, 'Header',
    [[.511, .011], [.71, .011], [.71, .587], [.628, .676],
      [-.538, .676], [-.591, .599], [-.591, .465], [.511, .465]], .915, .008);
  cover.rotation.y = -HALF_PI;
  cover.position.x = s * .466;
  if (s > 0) {
    for (const x of [.223, .627]) {
      box(key, m.white, .247, .018, 1.135, x, .689, .046, .003, 'FactoryStripe').rotation.y = -.107;
    }
  }

  return build => {
    const lift = travel(.095, .407, build);
    const post = travel(.239, .489, build);
    const extension = travel(.161, .31, build);
    const walls = travel(.298, .541, build);
    wall.scale.y = lift;
    pod.scale.x = extension;
    cap.scale.y = extension;
    panel.scale.y = walls;
    cap.position.y = 1.645 * walls;
    leaf.position.y = 2.594 * lift;
    leaf.scale.x = travel(.171, .405, build);
    leaf.scale.y = travel(.138, .325, build);
    leaf.rotation.z = -s * HALF_PI * (1 - smooth(.389, .609, build));
    ducts.scale.y = travel(.611, .797, build);
    if (aerial) aerial.scale.y = travel(.777, .985, build);
    pier.scale.y = post;
    arm.position.y = 2.361 * post;
    arm.scale.x = post;
    arm.scale.y = post;
    arm.rotation.z = s * HALF_PI * (1 - smooth(.447, .651, build));
    key.position.x = s * (-1.337 + .283 * (1 - smooth(.633, .765, build)));
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Factory';
  const foundation = group(root, 'Factory_Lift');
  casing(foundation, m.dark, 'Plinth', 4.535, .431, 4.448, 0, .2155, -1.023, .233, .047, .028);
  const deck = group(root, 'Factory_Deck');
  box(deck, m.navy, 3.216, .068, 4.229, 0, -.034, -.862, .017, 'ShopFloor');
  const rear = group(deck, 'Factory_RearLift');
  casing(rear, m.ivory, 'ServiceEnd', 3.69, 2.68, .496, 0, 1.331, -3.008, .114, .068);
  box(rear, m.dark, 3.031, 2.426, .091, 0, 1.206, -2.743, .019, 'BayBulkhead');
  box(rear, m.rubber, 1.96, 1.897, .083, 0, .955, -2.666, .029, 'InnerGate');
  box(rear, m.navy, 1.438, 1.935, .105, 0, .971, -3.258, .04, 'ServiceOpening');
  box(rear, m.team, 1.239, 1.815, .074, 0, .915, -3.312, .03, 'ServiceDoor');
  box(rear, m.teamDark, .039, 1.758, .018, 0, .924, -3.351, 0, 'CenterSeal');
  box(rear, m.navy, 1.552, .208, .178, 0, 2.045, -3.273, .03, 'DoorHead');
  box(rear, m.light, .825, .086, .044, 0, 2.034, -3.368, .014, 'ServiceLight');
  for (const s of [-1, 1]) {
    casing(foundation, m.navy, 'WingFoot', 1.73, .455, 3.381, s * 2.328, .2315, -.628, .296, .076, .028);
    casing(foundation, m.navy, 'GateBoot', .876, .438, 1.049, s * 1.994, .227, 1.111, .13, .043, .018);
    box(deck, m.gold, .184, .026, 3.62, s * 1.176, .003, -.656, .006, 'LaneMarker');
    box(rear, m.navy, .568, .85, .084, s * 1.17, 1.342, -3.266, .022, 'RearFrame');
    for (const i of [-1, 1]) {
      box(rear, m.glass, .387, .248, .054, s * 1.17, 1.342 + i * .179, -3.314, .012, 'RearWindow');
    }
  }
  const left = makeSide(deck, m, -1);
  const right = makeSide(deck, m, 1);
  const crane = makeCrane(deck, m);
  const apron = makeApron(deck, m);

  function update(t, build = 1, motion = 1) {
    const phase = t * Math.PI / 3;
    const lift = .257 + .743 * smooth(0, .175, build);
    foundation.scale.y = lift;
    deck.position.y = .44 * lift;
    rear.scale.y = travel(.067, .346, build);
    left(build);
    right(build);
    crane(phase, build, motion);
    apron(build, deck.position.y);
  }
  update(0);
  return {root, update};
}
