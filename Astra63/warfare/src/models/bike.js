import * as T from 'three';
import { group, box, cylinder, sphere, beam } from '../kit.js';

const tau = 2 * Math.PI;
const halfWheelbase = .811;
const radius = .389;
const step = tau / 12;
const vertical = new T.Vector3(0, 1, 0);

// Swept polygon sections keep the toy-like facets on the helmet, fairings,
// shoulder pads and tires. Every profile is wound toward the next section.
function appendSections(xyz, loops, closed = true) {
  const first = loops[0], last = loops.at(-1);
  for (let k = 1; k < loops.length; k++) {
    const a = loops[k - 1], b = loops[k];
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      xyz.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i]);
    }
  }
  if (closed) {
    for (let i = 1; i < first.length - 1; i++) {
      xyz.push(...first[0], ...first[i + 1], ...first[i], ...last[0], ...last[i], ...last[i + 1]);
    }
  }
  return xyz;
}

function facets(parent, material, name, xyz) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.computeVertexNormals();
  const part = new T.Mesh(geo, material);
  part.name = name;
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

function sections(parent, material, name, loops, closed = true) {
  return facets(parent, material, name, appendSections([], loops, closed));
}

function oct(z, w, low, high, bevel) {
  return [
    [-w + bevel, low, z], [w - bevel, low, z], [w, low + bevel, z],
    [w, high - bevel, z], [w - bevel, high, z], [-w + bevel, high, z],
    [-w, high - bevel, z], [-w, low + bevel, z],
  ];
}

function shell(parent, mat, name, rows) {
  return sections(parent, mat, name, rows.map(row => oct(...row)));
}

function topBars(parent, mat, path, w, gap) {
  for (const s of [-1, 1]) {
    sections(parent, mat, 'TwinSlash', path.map(([z, y, shift = 0]) => {
      const x = s * (w + gap) / 2 + shift;
      return [[x - w / 2, y + .001, z], [x + w / 2, y + .001, z],
        [x + w / 2, y + .0035, z], [x - w / 2, y + .0035, z]];
    }));
  }
}

function hub(parent, mat, x, y, z, r, width, name, n = 16) {
  const disc = cylinder(parent, mat, r, r, width, x, y, z, n, name);
  disc.rotation.z = Math.PI / 2;
  return disc;
}

function makeTire(m) {
  const tire = new T.Group();
  const arc = (path, t) => path.map(([x, r]) => [x, r * Math.cos(t), r * Math.sin(t)]);
  const ring = (path, mat, name, sides) => sections(tire, mat, name,
    Array.from({ length: sides + 1 }, (_, i) => arc(path, tau * i / sides)), false);
  ring([[-.181, .204], [.181, .204], [.186, .258], [.171, .333],
    [.145, .361], [-.145, .361], [-.171, .333], [-.186, .258]], m.dark, 'Sidewall', 24);
  const lug = [[-.173, .301], [.173, .301], [.173, .358],
    [.145, radius], [-.145, radius], [-.173, .358]];
  // One tread geometry, with air between segments and a shallow bevel at each end.
  const vertices = [];
  const cut = lug.map(([x, r]) => [x, r > .312 ? r - .009 : r]);
  for (let i = 0; i < 12; i++) {
    appendSections(vertices, [
      arc(cut, (i - .041) * step), arc(lug, i * step),
      arc(lug, (i + .823) * step), arc(cut, (i + .864) * step),
    ]);
  }
  facets(tire, m.navy, 'Treads', vertices);
  ring([[-.182, .157], [.182, .157], [.195, .17], [.195, .204],
    [.183, .223], [-.183, .223], [-.195, .204], [-.195, .17]], m.team, 'Rim', 20);
  hub(tire, m.navy, 0, 0, 0, .178, .312, 'InnerHub');
  hub(tire, m.dark, 0, 0, 0, .114, .348, 'Bearing');
  hub(tire, m.gold, 0, 0, 0, .068, .387, 'HubCap');
  return tire;
}

// Account for roll, steering and the tread corners. The amount of extra axle
// height is the support of the actual tread in the direction of the floor.
function contactHeight(bank, steer, spin) {
  const a = Math.tan(bank) * Math.cos(steer);
  const b = Math.tan(bank) * Math.sin(steer);
  let support = 0;
  for (let i = 0; i < 12; i++) {
    for (const edge of [0, .823]) {
      const t = spin + (i + edge) * step;
      support = Math.max(support, -Math.cos(t) - b * Math.sin(t));
    }
  }
  return radius * support + .145 * Math.abs(a);
}

function makeBody(frame, m) {
  shell(frame, m.dark, 'Underbone', [
    [-.402, .158, .382, .789, .053], [-.313, .215, .211, .889, .056],
    [.264, .215, .211, .852, .061], [.397, .167, .443, .91, .059],
  ]);
  shell(frame, m.team, 'FlankArmor', [
    [-.39, .218, .492, .833, .061], [-.226, .246, .385, .862, .074],
    [.295, .246, .385, .805, .071], [.416, .19, .546, .752, .05],
  ]);
  shell(frame, m.ivory, 'LowerCasing', [
    [-.342, .18, .287, .422, .034], [-.23, .257, .219, .441, .039],
    [.233, .257, .219, .441, .039], [.342, .181, .327, .492, .036],
  ]);
  shell(frame, m.team, 'TailFairing', [
    [-1.089, .171, .839, .976, .038], [-.883, .224, .821, 1.054, .047],
    [-.496, .239, .78, .988, .048], [-.18, .201, .642, .896, .053],
  ]);
  shell(frame, m.ivory, 'RearTrim', [
    [-1.146, .186, .799, .939, .042], [-1.057, .214, .824, 1.024, .047],
    [-.935, .204, .827, 1.03, .043],
  ]);
  box(frame, m.navy, .269, .083, .042, 0, .869, -1.139, .018);
  box(frame, m.red, .227, .05, .029, 0, .869, -1.162, .014);
  shell(frame, m.rubber, 'Saddle', [
    [-.683, .144, .879, 1.064, .041], [-.526, .18, .864, 1.027, .036],
    [-.14, .168, .796, .943, .044], [.061, .118, .748, .926, .042],
  ]);
  shell(frame, m.team, 'ForwardTank', [
    [-.077, .174, .719, .849, .041], [.16, .216, .755, .963, .049],
    [.409, .205, .707, .991, .045], [.502, .157, .808, .937, .035],
  ]);
  for (const s of [-1, 1]) {
    const side = group(frame, 'EngineTrim', s * .248, .577, .123);
    side.rotation.y = s * Math.PI / 2;
    for (const x of [-.054, .054]) {
      box(side, m.white, .064, .152, .007, x, 0, .002).rotation.z = -s * .34;
    }
    box(frame, m.navy, .023, .094, .263, s * .255, .327, .029, .011);
    box(frame, m.glass, .019, .041, .172, s * .267, .327, .029, .009);
    box(frame, m.ivory, .083, .146, .389, s * .22, .923, -.891, .032).rotation.x = .086;
    box(frame, m.ivory, .084, .145, .363, s * .218, .805, -.587, .027).rotation.x = .641;
    box(frame, m.navy, .04, .091, .249, s * .259, .904, -.919, .018);
    box(frame, m.glass, .018, .051, .199, s * .282, .904, -.919, .008);
    box(frame, m.navy, .189, .065, .283, s * .317, .332, -.158, .022);
  }
}

function makeSteering(steer, fork, m) {
  // Both the headlight and the controls follow the fork. The lower ends of
  // the telescopic links follow the axle, independent of the chassis bounce.
  shell(fork, m.team, 'Flyscreen', [
    [-.513, .164, .906, 1.174, .059], [-.441, .227, .897, 1.193, .063],
    [-.337, .269, .892, 1.154, .058], [-.106, .268, .879, 1.021, .043],
    [-.073, .225, .886, .989, .037],
  ]);
  topBars(fork, m.white, [[-.337, 1.154], [-.135, 1.038]], .078, .044);
  box(fork, m.dark, .403, .181, .159, 0, .919, -.101, .037, 'LampSurround');
  box(fork, m.amber, .329, .122, .061, 0, .917, -.019, .026);
  box(fork, m.glass, .304, .104, .046, 0, .92, .002, .021);
  box(fork, m.navy, .289, .166, .192, 0, 1.114, -.478, .029, 'Console');
  hub(fork, m.navy, 0, 1.14, -.484, .051, .933, 'Handlebar', 12);
  const links = [];
  for (const s of [-1, 1]) {
    const x = s * .283;
    hub(fork, m.rubber, s * .397, 1.14, -.484, .062, .199, 'Grip', 12);
    box(fork, m.ivory, .15, .22, .29, x, .789, -.338, .052, 'ForkCrown').rotation.x = -.341;
    box(fork, m.ivory, .182, .144, .296, s * .231, .827, -.461, .041);
    const axle = group(steer, 'ForkLower', x, 0, 0);
    hub(axle, m.ivory, 0, 0, 0, .148, .131, 'AxleCover', 12);
    hub(axle, m.dark, s * .065, 0, 0, .093, .022, 'AxleRecess');
    hub(axle, m.gold, s * .083, 0, 0, .062, .029, 'AxleBolt');
    const link = group(axle, 'ForkRod');
    cylinder(link, m.navy, .063, .063, 1, 0, .5, 0, 12);
    const sleeve = group(axle, 'ForkSleeve');
    cylinder(sleeve, m.ivory, .095, .095, .204, 0, .103, 0, 10);
    const delta = new T.Vector3();
    links.push((height, heave) => {
      axle.position.y = height;
      delta.set(0, .814 + heave - height, -.343);
      link.scale.y = delta.length();
      link.quaternion.setFromUnitVectors(vertical, delta.normalize());
      sleeve.quaternion.copy(link.quaternion);
    });
  }
  const spindle = hub(steer, m.navy, 0, 0, 0, .097, .612, 'CrossAxle');
  return function update(height, heave) {
    spindle.position.y = height;
    fork.position.y = heave;
    for (const pose of links) pose(height, heave);
  };
}

function makeHelmet(chest, m) {
  const head = group(chest, 'Helmet', 0, .628, .357);
  head.scale.setScalar(1.042);
  shell(head, m.navy, 'HelmetCore', [
    [-.247, .107, -.122, .096, .051], [-.146, .222, -.188, .108, .063],
    [.064, .216, -.203, .083, .049], [.228, .119, -.156, .043, .034],
  ]);
  shell(head, m.glass, 'Visor', [
    [.029, .202, -.149, .058, .026], [.149, .205, -.164, .047, .036],
    [.237, .151, -.151, .037, .031], [.286, .106, -.133, .021, .024],
  ]);
  facets(head, m.oreLight, 'VisorGlint', [
    -.076, -.101, .288, -.031, -.101, .288, .056, -.012, .288,
    -.076, -.101, .288, .056, -.012, .288, .011, -.012, .288,
  ]);
  shell(head, m.team, 'HelmetDome', [
    [-.264, .09, -.049, .112, .05], [-.212, .182, -.042, .182, .092],
    [-.117, .239, -.036, .237, .113], [.018, .251, -.028, .261, .131],
    [.108, .248, -.019, .239, .119], [.198, .223, -.012, .182, .092],
    [.263, .19, -.003, .098, .047], [.285, .158, -.005, .05, .021],
  ]);
  topBars(head, m.white, [[.108, .239], [.198, .182], [.253, .1112]], .054, .034);
  shell(head, m.team, 'HelmetPeak', [
    [.105, .234, -.018, .037, .018], [.263, .216, -.023, .029, .016],
    [.315, .153, -.019, .026, .012],
  ]);
  shell(head, m.team, 'ChinGuard', [
    [-.132, .183, -.216, -.131, .028], [.086, .206, -.221, -.156, .021],
    [.257, .118, -.203, -.144, .025],
  ]);
  box(head, m.navy, .142, .092, .053, 0, -.164, .251, .024, 'ChinPad');
  for (const s of [-1, 1]) {
    hub(head, m.navy, s * .229, -.029, -.011, .128, .078, 'Headset');
    hub(head, m.dark, s * .27, -.029, -.011, .09, .021, 'EarInset');
    hub(head, m.gold, s * .287, -.029, -.011, .06, .029, 'EarLight');
  }
  return head;
}

function makeRider(frame, m) {
  const chest = group(frame, 'Rider', 0, 1.006, -.334);
  const jacket = group(chest, 'Jacket', 0, .185, .113);
  jacket.rotation.x = .46;
  box(jacket, m.navy, .42, .428, .329, 0, 0, 0, .094);
  box(jacket, m.ivory, .475, .248, .319, 0, .059, .045, .073);
  box(jacket, m.dark, .402, .072, .338, 0, -.087, 0, .029);
  cylinder(chest, m.dark, .128, .149, .164, 0, .381, .234, 12);
  const pack = group(chest, 'RiderPack', 0, .345, -.095);
  box(chest, m.dark, .316, .272, .201, 0, .295, .009, .051, 'Harness');
  box(pack, m.navy, .416, .299, .218, 0, -.029, 0, .056);
  box(pack, m.ivory, .427, .119, .227, 0, .095, 0, .046);
  box(pack, m.team, .301, .15, .043, 0, -.049, -.107, .02);
  for (const s of [-1, 1]) {
    for (const y of [-.061, -.011]) box(pack, m.dark, .02, .022, .118, s * .208, y, 0, .006);
  }
  const aerial = group(pack, 'RadioAerial', .163, .148, .003);
  cylinder(aerial, m.navy, .049, .052, .068, 0, .019, 0, 10);
  cylinder(aerial, m.navy, .022, .024, .298, 0, .174, 0, 10);
  cylinder(aerial, m.gold, .03, .031, .105, 0, .357, 0, 10);
  const head = makeHelmet(chest, m);
  for (const s of [-1, 1]) {
    const x = s * .312;
    beam(frame, m.navy, [s * .133, 1.011, -.376], [x, .967, -.054], .125, 10);
    sphere(frame, m.dark, .128, .129, .132, x, .906, -.065, 10);
    box(frame, m.ivory, .209, .198, .19, x, .939, .011, .055, 'KneePad').rotation.x = -.23;
    hub(frame, m.ivory, x + s * .101, .923, -.024, .079, .069, 'KneeDisc', 10);
    beam(frame, m.navy, [x, .853, -.042], [x, .56, -.193], .101, 10);
    box(frame, m.ivory, .196, .116, .224, x, .602, -.168, .031).rotation.x = .354;
    box(frame, m.navy, .201, .219, .254, x, .479, -.145, .051, 'Boot');
    box(frame, m.dark, .212, .068, .303, x, .395, -.126, .024, 'Sole');
  }
  return { chest, head, aerial };
}

function makeArm(frame, fork, m, s) {
  const name = s > 0 ? 'Left' : 'Right';
  const shoulder = group(frame, name + 'Shoulder');
  const pad = group(shoulder, 'Epaulette');
  pad.rotation.set(.39, 0, -s * .815);
  const loop = (y, w, h, c) => oct(y, w, -h, h, c).map(([x, z, height]) => [x, height, -z]);
  sections(pad, m.ivory, 'ShoulderPlate', [
    loop(-.079, .148, .15, .061), loop(-.007, .15, .148, .06),
    loop(.067, .127, .125, .045), loop(.108, .085, .087, .027),
  ]);
  for (const sign of [-1, 1]) {
    box(pad, m.team, .038, .006, .119, sign * .031, .109, 0).rotation.y = -.17;
  }
  const upper = group(frame, name + 'UpperArm');
  cylinder(upper, m.navy, .109, .087, 1, 0, .5, 0, 10);
  const elbow = sphere(frame, m.dark, .101, .101, .101, 0, 0, 0, 10, name + 'Elbow');
  const lower = group(frame, name + 'Forearm');
  cylinder(lower, m.navy, .086, .073, 1, 0, .5, 0, 10);
  cylinder(lower, m.ivory, .106, .101, .522, 0, .566, 0, 10);
  const grip = group(fork, name + 'Glove', s * .396, 1.141, -.484);
  box(grip, m.navy, .184, .16, .194, 0, .009, 0, .043);
  for (let i = -1; i <= 1; i++) {
    box(grip, m.rubber, .051, .091, .06, .055 * i, -.012, .077, .015).rotation.x = .31;
  }
  // Solve both elbow positions in frame space. The wrists stay locked to the
  // grips when the steering angle and rider's weight shift change together.
  const wrist = new T.Vector3(), axis = new T.Vector3(), pole = new T.Vector3();
  function align(link, from, to) {
    axis.subVectors(to, from);
    link.scale.y = axis.length();
    link.position.copy(from);
    link.quaternion.setFromUnitVectors(vertical, axis.normalize());
  }
  return function pose(chest, steer, heave) {
    const origin = shoulder.position.set(s * .266, .363, .229)
      .applyQuaternion(chest.quaternion).add(chest.position);
    wrist.copy(grip.position).add(fork.position).applyQuaternion(steer.quaternion)
      .add(steer.position);
    wrist.y -= heave;
    axis.subVectors(wrist, origin);
    const span = axis.length();
    axis.normalize();
    pole.set(.31 * s, -.77, -.56);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    // A small shoulder reach keeps both limb segments at constant length,
    // including the outside arm during the tightest part of the turn.
    const length = .266;
    const bend = Math.sqrt(T.MathUtils.clamp(length ** 2 - span ** 2 / 4, .0018, .011));
    origin.addScaledVector(axis, span - 2 * Math.sqrt(length ** 2 - bend ** 2));
    elbow.position.copy(origin).lerp(wrist, .5).addScaledVector(pole, bend);
    align(upper, elbow.position, origin);
    align(lower, wrist, elbow.position);
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Bike';
  const lean = group(root, 'Bank');
  const frame = group(lean, 'Suspension');
  const steer = group(lean, 'FrontSteering', 0, 0, halfWheelbase);
  const fork = group(steer, 'UpperFork');
  const front = makeTire(m);
  front.name = 'FrontRoll';
  const rear = front.clone();
  rear.name = 'RearRoll';
  rear.position.z = -halfWheelbase;
  steer.add(front);
  lean.add(rear);
  const swing = group(lean, 'SwingArm', 0, 0, -halfWheelbase);
  for (const s of [-1, 1]) {
    beam(swing, m.navy, [s * .211, .005, .021], [s * .206, .141, .495], .038, 10);
  }
  hub(swing, m.dark, 0, 0, 0, .09, .421, 'RearAxle');
  hub(swing, m.gold, 0, 0, 0, .061, .46, 'RearAxleCap');
  makeBody(frame, m);
  const setFork = makeSteering(steer, fork, m);
  const { chest, head, aerial } = makeRider(frame, m);
  const arms = [-1, 1].map(s => makeArm(frame, fork, m, s));

  function update(t, build = 1, motion = 1) {
    const p = t * tau / 6;
    const drive = T.MathUtils.clamp(motion, 0, 1);
    const turn = drive * (.76 * Math.sin(p) + .32 * Math.sin(2 * p));
    const yaw = .12 * turn;
    const bank = -.202 * turn;
    const bump = drive * (.013 * Math.sin(9 * p) + .008 * Math.sin(13 * p));
    const spin = Math.round(8 * drive) * p + .55 * drive * Math.sin(2 * p);
    lean.rotation.z = bank;
    steer.rotation.y = yaw;
    rear.rotation.x = front.rotation.x = spin;
    front.position.y = contactHeight(bank, yaw, spin);
    rear.position.y = swing.position.y = contactHeight(bank, 0, spin);
    // Let the suspension absorb individual tread impacts. Only the slower
    // body oscillation and tire shoulder lift are transmitted to the rider.
    const heave = bump + .145 * (Math.hypot(Math.tan(bank), .025) - .025);
    frame.position.y = heave;
    setFork(front.position.y, heave);
    chest.rotation.set(.024 * drive * Math.sin(9 * p), .064 * turn, .049 * turn);
    head.rotation.set(.028 * drive * Math.sin(5 * p), .188 * turn, .078 * turn);
    aerial.rotation.set(-.153 - .073 * drive * Math.sin(7 * p), 0, .121 * turn);
    for (const arm of arms) arm(chest, steer, heave);
  }
  update(0, 1, 1);
  return { root, update };
}
