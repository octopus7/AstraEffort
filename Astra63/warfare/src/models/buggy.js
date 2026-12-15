import * as T from 'three';
import { group, box, cylinder, torus, beam } from '../kit.js';

// The exposed tire, fender and cage profiles are deliberately faceted.
// Sections wind counterclockwise looking back from the end of the sweep.
function surface() {
  const positions = [];
  function triangle(a, b, c) {
    positions.push(...a, ...b, ...c);
  }
  function sweep(sections, cap = true) {
    const n = sections[0].length;
    for (let k = 1; k < sections.length; k++) {
      const a = sections[k - 1], b = sections[k];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        triangle(a[i], a[j], b[j]);
        triangle(a[i], b[j], b[i]);
      }
    }
    if (cap) {
      const a = sections[0], b = sections.at(-1);
      for (let i = 1; i < n - 1; i++) {
        triangle(a[0], a[i + 1], a[i]);
        triangle(b[0], b[i], b[i + 1]);
      }
    }
  }
  function quad(a, b, c, d) {
    triangle(a, b, c);
    triangle(a, c, d);
  }
  function geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }
  return { sweep, quad, geometry };
}

function part(parent, material, geometry, name) {
  const mesh = new T.Mesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function profile(parent, material, sections, name) {
  const faces = surface();
  faces.sweep(sections);
  return part(parent, material, faces.geometry(), name);
}

// A clipped rectangle normal to +Z.
function crossSection(z, w, low, high, cut) {
  return [
    [-w + cut, low, z], [w - cut, low, z], [w, low + cut, z],
    [w, high - cut, z], [w - cut, high, z], [-w + cut, high, z],
    [-w, high - cut, z], [-w, low + cut, z],
  ];
}

function radialSections(profile, start, end, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const theta = start + (end - start) * i / count;
    return profile.map(([x, r]) => [x, r * Math.cos(theta), r * Math.sin(theta)]);
  });
}

const tau = Math.PI * 2;
const track = 0.8, wheelbase = 0.845, radius = 0.5;

function wheelGeometry() {
  const tire = surface(), tread = surface(), rim = surface();
  tire.sweep(radialSections([
    [-.185, .188], [.185, .188], [.196, .248], [.196, .36], [.169, .452],
    [-.169, .452], [-.196, .36], [-.196, .248],
  ], 0, tau, 28), false);
  // One mesh for all fourteen tread blocks, with a narrow groove between each.
  const step = tau / 14;
  for (let i = 0; i < 14; i++) {
    const treadSection = (angle, bevel) => [
      [-.193, .379], [.193, .379], [.193, .455 - bevel], [.15, radius - bevel],
      [-.15, radius - bevel], [-.193, .455 - bevel],
    ].map(([x, r]) => [x, r * Math.cos(angle), r * Math.sin(angle)]);
    tread.sweep([
      treadSection((i - .052) * step, .011),
      treadSection(i * step, 0),
      treadSection((i + .837) * step, 0),
      treadSection((i + .889) * step, .011),
    ]);
  }
  rim.sweep(radialSections([
    [.161, .144], [.213, .144], [.232, .156], [.232, .215],
    [.217, .233], [.16, .233],
  ], 0, tau, 20), false);
  const arch = (w, from, to, segments) => {
    const fender = surface();
    fender.sweep(radialSections([
      [-w, .548], [w, .548], [w, .606], [w - .013, .621],
      [-w + .013, .621], [-w, .606],
    ], from, to, segments));
    return fender.geometry();
  };
  return {
    tire: tire.geometry(), tread: tread.geometry(), rim: rim.geometry(),
    front: arch(.12, -1.17, .073, 4),
    rear: arch(.137, -1.01, 1.115, 6),
  };
}

function makeWheel(root, m, geo, side, front) {
  const label = (front ? 'Front' : 'Rear') + (side > 0 ? 'Left' : 'Right');
  const z = front ? wheelbase : -wheelbase;
  const axle = group(root, label + 'Axle', side * track, radius, z);
  const steer = group(axle, label + 'Steering');
  const roll = group(steer, label + 'Roll');
  const wheel = group(roll, label + 'Rim');
  if (side < 0) wheel.rotation.y = Math.PI;
  part(wheel, m.dark, geo.tire, 'Sidewall');
  part(wheel, m.rubber, geo.tread, 'Treads');
  part(wheel, m.team, geo.rim, 'WheelRim');
  cylinder(wheel, m.navy, .203, .203, .337, 0, 0, 0, 20, 'Hub').rotation.z = -Math.PI / 2;
  cylinder(wheel, m.gold, .089, .099, .078, .205, 0, 0, 14, 'HubCap').rotation.z = -Math.PI / 2;
  // Steering knuckles carry the wheel arch. It steers but does not rotate with the tire.
  part(steer, m.ivory, front ? geo.front : geo.rear, 'Mudguard');
  const bracket = group(steer, 'GuardBracket');
  bracket.rotation.x = front ? -.84 : -.56;
  box(bracket, m.navy, .104, .562, .082, -side * .255, .258, 0, .014);
  box(bracket, m.navy, .214, .049, .105, -side * .177, .546, 0, .009);
  const pin = new T.Vector3(-side * .351, .149, .145);
  if (front) {
    beam(steer, m.navy, [-side * .218, .008, 0], pin.toArray(), .052, 10, 'Knuckle');
    beam(steer, m.navy, [-side * .398, .006, -.038], pin.toArray(), .034, 10, 'Brace');
    cylinder(steer, m.navy, .056, .056, .138, pin.x, pin.y, pin.z, 12, 'DamperPin')
      .rotation.z = Math.PI / 2;
  }
  return { axle, steer, roll, side, front, pin };
}

function makeLamps(parent, m, separation, y, z) {
  for (const s of [-1, 1]) {
    const lamp = group(parent, 'DrivingLight', s * separation, y, z);
    box(lamp, m.navy, .257, .223, .192, 0, 0, 0, .038, 'LampHousing');
    box(lamp, m.dark, .207, .174, .03, 0, 0, .092, .014, 'LampMask');
    box(lamp, m.amber, .176, .141, .03, 0, 0, .107, .014, 'LensGasket');
    box(lamp, m.glass, .156, .121, .025, 0, 0, .117, .012, 'HoneyLens');
  }
}

function makeNose(body, m) {
  const nose = group(body, 'Bonnet');
  const height = z => 1.27 - .26 * z;
  profile(nose, m.team, [
    crossSection(-.03, .393, .676, height(-.03), .075),
    crossSection(.245, .416, .675, height(.245), .085),
    crossSection(.981, .296, .731, height(.981), .049),
    crossSection(1.064, .268, .744, .986, .04),
  ], 'TaperedHood');
  const insignia = surface();
  for (const s of [-1, 1]) {
    const x = s * .077;
    const point = (dx, z) => [x + dx, height(z) + .003, z];
    insignia.quad(point(-.062, .826), point(.038, .826), point(.062, .398), point(-.038, .398));
  }
  part(nose, m.white, insignia.geometry(), 'TwinHoodBars');
  // Angular gold windscreen with a narrow highlight following the sloped glass.
  function glassSection(y, w, front, rear) {
    const c = .032;
    return [
      [-w + c, y, front], [w - c, y, front], [w, y, front - c],
      [w, y, rear + c], [w - c, y, rear], [-w + c, y, rear],
      [-w, y, rear + c], [-w, y, front - c],
    ];
  }
  profile(nose, m.glass, [
    glassSection(1.195, .291, .254, .031),
    glassSection(1.58, .258, -.074, -.242),
  ], 'Windscreen');
  const gleam = surface();
  const highlight = (x, y) => [x, y, .257 - (y - 1.195) * (.328 / .385)];
  gleam.quad(highlight(-.201, 1.216), highlight(-.06, 1.216),
    highlight(.136, 1.575), highlight(-.011, 1.575));
  part(nose, m.oreLight, gleam.geometry(), 'GlassGlint');

  const bumper = group(body, 'BrushGuard', 0, .651, 1.178);
  box(bumper, m.dark, 1.056, .29, .311, 0, 0, 0, .049);
  box(bumper, m.navy, .684, .221, .10, 0, .059, .166, .019);
  box(bumper, m.navy, .572, .112, .164, 0, .276, -.019, .02);
  for (const s of [-1, 1]) {
    box(bumper, m.ivory, .24, .092, .248, s * .418, .149, -.003, .014);
    box(bumper, m.ivory, .085, .265, .152, s * .30, .19, -.019, .016).rotation.z = s * .49;
  }
  const plate = group(bumper, 'SkidPlate', 0, -.179, .138);
  plate.rotation.x = .562;
  box(plate, m.sand, .53, .211, .105, 0, 0, 0, .016);
  for (const s of [-1, 1]) box(plate, m.dark, .068, .153, .014, s * .103, -.027, .05);
  makeLamps(bumper, m, .227, .121, .171);
}

function makeCage(body, m) {
  const cage = group(body, 'RollCage');
  const path = [
    [1.17, .253], [1.681, -.223], [1.712, -.30],
    [1.712, -1.103], [1.681, -1.169], [1.426, -1.361],
  ];
  const bars = surface();
  for (const s of [-1, 1]) {
    const x = s * .378;
    bars.sweep(path.map(([y, z], i) => {
      const prev = path[Math.max(0, i - 1)], next = path[Math.min(path.length - 1, i + 1)];
      const a = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
      const rim = crossSection(0, .057, -.055, .055, .013);
      return rim.map(([u, v]) => [x + u, y + v * Math.cos(a), z - v * Math.sin(a)]);
    }));
    box(cage, m.navy, .111, .11, 1.12, x, 1.155, -.329, .015);
    box(cage, m.navy, .107, .109, 1.049, x, .777, -.328, .012);
    box(cage, m.navy, .106, .77, .125, x, 1.03, -.768, .014).rotation.x = -.35;
    box(cage, m.navy, .098, .478, .094, x, 1.464, -.865, .012).rotation.x = .483;
    box(cage, m.ivory, .208, .11, .297, x, 1.159, .206, .022).rotation.x = .175;
    box(cage, m.ivory, .19, .46, .127, x + s * .015, .973, .091, .017).rotation.x = .647;
  }
  part(cage, m.navy, bars.geometry(), 'RoofRails');
  box(cage, m.navy, .738, .104, .111, 0, 1.714, -.581, .013);
  box(cage, m.navy, .729, .092, .11, 0, 1.713, -1.063, .014);
  makeLamps(cage, m, .309, 1.866, -.59);

  const seat = group(body, 'BucketSeat', 0, .821, -.742);
  box(seat, m.dark, .626, .164, .583, 0, .055, .123, .065);
  box(seat, m.gold, .542, .113, .523, 0, .145, .117, .039);
  const back = group(seat, 'Backrest', 0, .112, -.043);
  back.rotation.x = -.159;
  box(back, m.dark, .583, .626, .17, 0, .259, -.071, .061);
  box(back, m.gold, .509, .406, .158, 0, .201, .007, .041);
  box(back, m.gold, .453, .167, .178, 0, .492, .019, .039);
  const column = group(body, 'SteeringColumn', 0, 1.136, -.264);
  column.rotation.x = .634;
  cylinder(column, m.dark, .042, .042, .289, 0, 0, .122, 10).rotation.x = Math.PI / 2;
  const wheel = group(column, 'SteeringWheel');
  torus(wheel, m.navy, .156, .025, 0, 0, 0, 12);
  box(wheel, m.dark, .301, .046, .029);
  box(wheel, m.dark, .047, .141, .026, 0, -.069, 0);
  cylinder(wheel, m.gold, .042, .042, .043, 0, 0, -.009, 10).rotation.x = Math.PI / 2;
  return wheel;
}

function makeTail(body, m) {
  const tail = group(body, 'RearFairing');
  profile(tail, m.team, [
    crossSection(-1.415, .514, 1.026, 1.435, .063),
    crossSection(-1.352, .554, .986, 1.467, .046),
    crossSection(-.873, .554, .986, 1.467, .046),
    crossSection(-.793, .483, 1.046, 1.402, .064),
  ], 'CargoShell');
  profile(tail, m.ivory, [
    crossSection(-1.423, .517, 1.438, 1.55, .043),
    crossSection(-1.324, .545, 1.424, 1.606, .069),
    crossSection(-.898, .545, 1.424, 1.606, .069),
    crossSection(-.822, .478, 1.38, 1.532, .042),
  ], 'CargoLid');
  const slash = surface();
  for (const s of [-1, 1]) {
    const x = s * .557;
    for (const z of [-1.173, -1.004]) {
      const bar = [[x, 1.096, z + .069], [x, 1.096, z - .035],
        [x, 1.356, z - .135], [x, 1.356, z - .031]];
      slash.quad(...(s > 0 ? bar : bar.reverse()));
    }
    box(tail, m.navy, .195, .159, .088, s * .391, 1.203, -1.414, .024);
    box(tail, m.red, .131, .087, .042, s * .391, 1.203, -1.457, .013);
    box(tail, m.ivory, .176, .247, .126, s * .423, .779, -1.286, .024);
  }
  part(tail, m.white, slash.geometry(), 'CargoBars');
  box(tail, m.navy, .531, .258, .062, 0, 1.219, -1.421, .019);
  for (let i = -1; i <= 1; i++) {
    box(tail, m.dark, .436, .037, .033, 0, 1.219 + i * .067, -1.446, .008);
  }
  box(tail, m.navy, .966, .163, .194, 0, .632, -1.29, .03);

  const aerial = group(tail, 'AerialMount', .423, 1.575, -1.307);
  box(aerial, m.navy, .147, .151, .161, 0, .069, 0, .018);
  const base = group(aerial, 'AntennaBase', 0, .13, 0);
  const middle = group(base, 'AntennaMid', 0, .207, 0);
  const tip = group(middle, 'AntennaTip', 0, .203, 0);
  cylinder(base, m.navy, .037, .043, .235, 0, .1, 0, 8);
  cylinder(middle, m.navy, .034, .037, .218, 0, .101, 0, 8);
  cylinder(tip, m.navy, .031, .034, .134, 0, .056, 0, 8);
  cylinder(tip, m.gold, .042, .045, .151, 0, .187, 0, 8);
  return [base, middle, tip];
}

const up = new T.Vector3(0, 1, 0);

function makeShock(root, m, body, wheel) {
  // The lower mount moves with the front knuckle, the upper mount with the cab.
  const s = wheel.side;
  const mount = new T.Vector3(s * .481, .992, .595);
  const rod = group(root, s > 0 ? 'LeftDamper' : 'RightDamper');
  const sleeve = group(rod, 'UpperSleeve');
  box(body, m.navy, .243, .136, .168, s * .393, .981, .58, .04);
  cylinder(rod, m.steel, .048, .048, .286, 0, .14, 0, 10);
  cylinder(rod, m.navy, .079, .079, .112, 0, .041, 0, 10);
  cylinder(sleeve, m.navy, .075, .075, .201, 0, -.054, 0, 12);
  cylinder(sleeve, m.gold, .068, .068, .27, 0, -.211, 0, 12);
  for (const y of [-.115, -.221, -.311]) {
    cylinder(sleeve, m.gold, .091, .091, .068, 0, y, 0, 12);
  }
  const delta = new T.Vector3();
  return function updateShock() {
    rod.position.copy(wheel.pin)
      .applyQuaternion(wheel.steer.quaternion).add(wheel.axle.position);
    delta.copy(mount).applyQuaternion(body.quaternion).add(body.position).sub(rod.position);
    sleeve.position.y = delta.length();
    rod.quaternion.setFromUnitVectors(up, delta.normalize());
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Buggy';
  const body = group(root, 'SprungBody');
  profile(body, m.dark, [
    crossSection(-1.332, .437, .558, 1.083, .085),
    crossSection(-.931, .49, .37, 1.109, .069),
    crossSection(.163, .436, .37, .91, .072),
    crossSection(1.211, .329, .42, .757, .053),
  ], 'Keel');
  for (const s of [-1, 1]) {
    box(body, m.navy, .118, .15, 1.302, s * .453, .593, -.21, .025);
  }
  makeNose(body, m);
  const steeringWheel = makeCage(body, m);
  const antenna = makeTail(body, m);
  const geo = wheelGeometry();
  const wheels = [], shocks = [];
  for (const front of [true, false]) {
    const z = front ? wheelbase : -wheelbase;
    cylinder(root, m.navy, .108, .108, 1.37, 0, radius, z, 12, 'AxleTube').rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) {
      const wheel = makeWheel(root, m, geo, side, front);
      wheels.push(wheel);
      if (front) shocks.push(makeShock(root, m, body, wheel));
    }
  }

  function update(t, build = 1, motion = 1) {
    const p = tau * t / 6;
    const drive = T.MathUtils.clamp(motion, 0, 1);
    const yaw = drive * (.182 * Math.sin(p) + .071 * Math.sin(3 * p));
    const pitch = drive * (.024 * Math.sin(4 * p) + .011 * Math.sin(9 * p));
    const bank = yaw * .175 + drive * .009 * Math.sin(7 * p);
    const heave = drive * (.021 * Math.sin(8 * p) + .009 * Math.sin(13 * p));
    // Roll about the axle line, leaving the four contact patches on the ground.
    body.rotation.set(pitch, 0, bank, 'ZXY');
    body.position.set(radius * Math.sin(bank), heave, -radius * Math.sin(pitch));
    steeringWheel.rotation.z = -yaw * 3.2;
    for (const wheel of wheels) {
      const s = wheel.side;
      wheel.steer.rotation.y = wheel.front ? yaw / (1 - s * .475 * yaw) : 0;
      const travel = .46 * Math.sin(2 * p) - s * .31 * (1 - Math.cos(p));
      wheel.roll.rotation.x = Math.round(6 * drive) * p + drive * travel;
    }
    for (const shock of shocks) shock();
    for (let i = 0; i < antenna.length; i++) {
      const delay = i * .51;
      antenna[i].rotation.x = (i === 0 ? -.084 : -.026)
        - drive * (.056 * Math.sin(8 * p - delay) + .019 * Math.sin(13 * p - delay));
      antenna[i].rotation.z = -.035 + .32 * yaw + drive * .042 * Math.sin(5 * p - delay);
    }
  }
  update(0, 1, 1);
  return { root, update };
}
