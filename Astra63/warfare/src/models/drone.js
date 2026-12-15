import * as T from 'three';
import { group, box, cylinder, sphere } from '../kit.js';

// The casing, optics and cuffs use low-sided polygon sweeps. Each section winds
// counterclockwise when viewed from the forward end of the part.
function panels(parent, material, name, sections, caps = true) {
  const coords = [];
  const front = sections.at(-1), rear = sections[0];
  for (let s = 1; s < sections.length; s++) {
    const a = sections[s - 1], b = sections[s];
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      coords.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i]);
    }
  }
  if (caps === 'arch') {
    // Corresponding positions on inside and outside curves of a hollow cowl.
    for (let i = 0; i < front.length / 2 - 1; i++) {
      const j = front.length - i - 1;
      coords.push(...front[i], ...front[i + 1], ...front[j - 1],
        ...front[i], ...front[j - 1], ...front[j]);
      coords.push(...rear[i], ...rear[j - 1], ...rear[i + 1],
        ...rear[i], ...rear[j], ...rear[j - 1]);
    }
  } else if (caps) {
    for (let i = 1; i < front.length - 1; i++) {
      coords.push(...front[0], ...front[i], ...front[i + 1]);
      coords.push(...rear[0], ...rear[i + 1], ...rear[i]);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  geo.computeVertexNormals();
  const part = new T.Mesh(geo, material);
  part.name = name;
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

function barrel(parent, material, name, contour, n = 16) {
  return panels(parent, material, name, contour.map(([r, z]) =>
    Array.from({ length: n }, (_, i) => {
      const a = i * Math.PI * 2 / n;
      return [r * Math.cos(a), r * Math.sin(a), z];
    })
  ), false);
}

function octagon(z, w, h, cut) {
  return [
    [-w + cut, -h, z], [w - cut, -h, z], [w, -h + cut, z],
    [w, h - cut, z], [w - cut, h, z], [-w + cut, h, z],
    [-w, h - cut, z], [-w, -h + cut, z],
  ];
}

function makeShell(body, m) {
  panels(body, m.navy, 'Chassis', [
    octagon(-.35, .212, .216, .102), octagon(-.267, .292, .273, .119),
    octagon(.144, .312, .293, .132), octagon(.246, .261, .229, .094),
  ]);
  // z, half-width, crown height, and height of the lower lip.
  const stations = [
    [-.371, .211, .234, .035], [-.336, .265, .29, .018],
    [-.196, .317, .354, .008], [-.032, .33, .373, .003],
    [.071, .33, .367, .003], [.184, .324, .341, .005],
    [.279, .314, .297, .008], [.346, .297, .254, .016],
    [.371, .29, .225, .025],
  ];
  const cross = [[1, 0], [.918, .35], [.761, .714], [.5, 1],
    [-.5, 1], [-.761, .714], [-.918, .35], [-1, 0]];
  // One continuous open arch above the lens, including the inside of its lip.
  const arch = stations.map(([z, w, top, lip]) =>
    cross.map(([sx, sy]) => [w * sx, lip + sy * (top - lip), z])
  );
  const inner = arch.map(row => row.map(([x, y, z]) =>
    [x * .92, y - .026, z]
  ));
  panels(body, m.team, 'Cowl', arch.map((row, j) => [...row, ...inner[j].reverse()]), 'arch');
  // Follow the exact roof slope so the insignia stays attached all the way
  // over the brow, and remains ivory after any team recolour.
  for (const s of [-1, 1]) {
    const stripe = stations.slice(4, 8).map(([z, , top]) => {
      const x = s * .049 + (.18 - z) * .048;
      return [[x - .032, top + .001, z], [x + .032, top + .001, z],
        [x + .032, top + .003, z], [x - .032, top + .003, z]];
    });
    panels(body, m.white, 'CrownMark', stripe);
  }
  const hatch = group(body, 'RoofHatch', 0, .358, -.113);
  panels(hatch, m.ivory, 'TopShell', [
    octagon(-.144, .141, .044, .029), octagon(-.097, .169, .067, .041),
    octagon(.096, .169, .067, .041), octagon(.13, .132, .042, .023),
  ]);
  box(hatch, m.navy, .201, .041, .158, 0, .057, -.002, .019);

  // The blue service hatch wraps around the back of the body.
  panels(body, m.team, 'ServiceHatch', [
    octagon(-.402, .177, .164, .061), octagon(-.36, .246, .217, .102),
    octagon(-.25, .276, .23, .114),
  ]);
  box(body, m.ivory, .295, .151, .06, 0, .001, -.392, .029);
  box(body, m.dark, .241, .096, .034, 0, .001, -.412, .015);
  for (let i = -1; i <= 1; i++) {
    box(body, m.glass, .054, .052, .015, i * .073, .001, -.426, .006);
  }
  box(body, m.ivory, .169, .29, .228, .211, .209, -.268, .061);
  const antenna = group(body, 'Whip', .22, .375, -.276);
  cylinder(antenna, m.navy, .056, .057, .097, 0, .002, 0, 12);
  cylinder(antenna, m.navy, .027, .032, .231, 0, .153, 0, 10);
  cylinder(antenna, m.gold, .032, .034, .108, 0, .289, 0, 10);
  return antenna;
}

function makeEye(body, m) {
  const socket = group(body, 'LensHousing', 0, -.026, .18);
  barrel(socket, m.ivory, 'Bezel', [
    [.204, -.04], [.237, .062], [.233, .17], [.199, .235],
    [.192, .242], [.168, .242], [.157, .234], [.157, .16],
  ], 28);
  barrel(socket, m.sand, 'InsetChamfer', [
    [.203, .229], [.197, .237], [.194, .239], [.191, .236],
  ], 28);
  barrel(socket, m.dark, 'LensSeal', [
    [.164, .154], [.164, .222], [.155, .228], [.139, .228],
    [.123, .209], [.122, .161],
  ], 28);
  const eye = group(socket, 'OpticalGimbal', 0, 0, .092);
  sphere(eye, m.glass, .156, .156, .091, 0, 0, .095, 24, 'GoldenLens');
  barrel(eye, m.amber, 'AmberIris', [
    [.123, .135], [.117, .158], [.107, .164], [.102, .162],
  ], 24);
  sphere(eye, m.ore, .057, .057, .015, 0, -.002, .18, 16, 'Iris');
  sphere(eye, m.light, .032, .035, .018, -.029, .05, .18, 14, 'Catchlight');
  return eye;
}

function makeSide(body, m, s) {
  // Twin cheek pods are mirrored by rotating their local frames, not by
  // applying a negative scale. Their amber strips both face forward.
  const pod = group(body, 'Cheek', s * .286, .034, -.012);
  pod.rotation.y = s * Math.PI / 2;
  panels(pod, m.ivory, 'SideShell', [
    octagon(-.055, .218, .162, .06), octagon(.037, .254, .188, .074),
    octagon(.13, .244, .175, .073), octagon(.166, .199, .137, .062),
  ]);
  box(pod, m.sand, .252, .17, .034, 0, .003, .154, .016);
  box(pod, m.dark, .229, .153, .028, 0, .003, .163, .013);
  for (const y of [-.026, .032]) {
    box(pod, m.ivory, .232, .016, .026, 0, y, .176, .006);
  }
  const signal = group(pod, 'SideLamp', -s * .25, .003, .082);
  signal.rotation.y = -s * Math.PI / 2;
  box(signal, m.navy, .079, .168, .027, 0, 0, 0, .012);
  box(signal, m.glass, .052, .138, .031, 0, 0, .009, .013);
  box(body, m.team, .108, .125, .303, s * .352, -.153, -.062, .042);
  box(body, m.ivory, .173, .086, .186, s * .251, -.033, .173, .028);
}

function makeArm(body, m, side) {
  const name = side > 0 ? 'Left' : 'Right';
  const arm = group(body, name + 'Shoulder', side * .276, -.156, .137);
  const shaft = group(arm, name + 'Forearm');
  shaft.rotation.y = side * Math.PI / 2;
  cylinder(shaft, m.dark, .062, .062, .39, 0, 0, .149, 12).rotation.x = Math.PI / 2;
  barrel(shaft, m.navy, 'BaseCollar', [
    [.072, -.032], [.093, .017], [.093, .071], [.08, .091], [.056, .091],
  ]);
  barrel(shaft, m.ivory, 'Cuff', [
    [.057, .074], [.087, .074], [.099, .088], [.099, .169],
    [.086, .185], [.057, .185], [.057, .165],
  ]);
  const wrist = group(arm, name + 'Wrist', side * .352, 0, 0);
  box(wrist, m.dark, .166, .116, .089, 0, -.002, .014, .029);
  cylinder(wrist, m.navy, .073, .073, .14, 0, 0, .012, 12).rotation.x = Math.PI / 2;
  cylinder(wrist, m.gold, .042, .046, .026, 0, 0, .088, 12).rotation.x = Math.PI / 2;
  const pincers = [];
  for (const dir of [-1, 1]) {
    const hinge = group(wrist, name + (dir > 0 ? 'JawA' : 'JawB'), dir * .048, -.021, 0);
    // Each of the fingers rotates about its own hinge. Short gold tips
    // point inwards and stop just short of each other at full closure.
    box(hinge, m.ivory, .075, .126, .104, dir * .047, -.041, 0, .014).rotation.z = dir * .765;
    box(hinge, m.ivory, .072, .105, .102, dir * .078, -.116, 0, .012).rotation.z = -dir * .19;
    box(hinge, m.gold, .055, .089, .083, dir * .053, -.173, 0, .008).rotation.z = -dir * .71;
    pincers.push({ hinge, dir });
  }
  const aim = new T.Quaternion(), rotation = new T.Euler();
  return function pose(p, motion) {
    const reach = motion * ((1 + side * Math.sin(p)) / 2) ** 4;
    const sway = motion * Math.sin(3 * p + side * .73);
    arm.rotation.set(0, -side * (.435 + .438 * reach), -side * (.348 - .391 * reach + .061 * sway), 'YXZ');
    rotation.set(-.051 - reach * .63, side * (.083 - reach * .25),
      side * (.213 + sway * .107 + reach * .11), 'YXZ');
    aim.setFromEuler(rotation);
    wrist.quaternion.copy(arm.quaternion).invert().multiply(aim);
    const pinch = reach ** 2 * (.5 + .5 * Math.cos(8 * p));
    for (const { hinge, dir } of pincers) {
      hinge.rotation.z = dir * (.033 + .044 * sway + .1 * reach - .362 * pinch);
    }
  };
}

function makeThrusters(body, m) {
  const belly = group(body, 'Undertray', 0, -.303, -.004);
  panels(belly, m.ivory, 'BellyShell', [
    octagon(-.251, .184, .041, .024), octagon(-.133, .276, .071, .032),
    octagon(.152, .267, .078, .029), octagon(.262, .167, .064, .023),
  ]);
  box(belly, m.dark, .206, .056, .017, 0, 0, .264, .007);
  box(belly, m.glass, .175, .036, .012, 0, 0, .275, .004);
  const thrust = [];
  for (const s of [-1, 0, 1]) {
    const center = s === 0;
    const motor = group(belly, center ? 'CoreJet' : 'SteeringJet',
      s * .267, center ? -.068 : -.024, center ? .133 : .127);
    if (!center) box(motor, m.ivory, .158, .101, .184, 0, .034, 0, .027);
    const k = center ? 1 : .719;
    const nozzle = group(motor, 'Nozzle');
    nozzle.rotation.x = Math.PI / 2;
    nozzle.scale.setScalar(k);
    barrel(nozzle, m.dark, 'ThrusterNeck', [
      [.072, -.031], [.084, .029], [.084, .112], [.062, .119],
    ]);
    barrel(nozzle, m.navy, 'ThrusterBell', [
      [.073, .064], [.095, .086], [.114, .144], [.109, .151],
      [.082, .151], [.08, .134],
    ]);
    const plume = group(motor, 'Exhaust', 0, -.141 * k, 0);
    cylinder(plume, m.glass, .087 * k, .073 * k, .039 * k, 0, -.015 * k, 0, 14);
    cylinder(plume, m.light, .074 * k, .007 * k, .183 * k, 0, -.125 * k, 0, 14);
    thrust.push({ plume, s });
  }
  return function throttle(p, motion) {
    for (const { plume, s } of thrust) {
      plume.scale.y = 1 + motion * (.104 * Math.cos(12 * p + s * 1.3)
        + .066 * Math.sin(17 * p + s * 2.1) + .083 * s * Math.sin(p));
    }
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Drone';
  const body = group(root, 'Hover');
  const aerial = makeShell(body, m);
  const eye = makeEye(body, m);
  const throttle = makeThrusters(body, m);
  const arms = [-1, 1].map(s => {
    makeSide(body, m, s);
    return makeArm(body, m, s);
  });
  function update(t, build = 1, motion = 1) {
    const p = t * Math.PI / 3;
    const amount = T.MathUtils.clamp(motion, 0, 1);
    const scan = amount * Math.sin(p);
    const nod = amount * Math.sin(3 * p);
    body.position.set(.035 * scan, .936 + amount * (.049 * Math.sin(2 * p) + .018 * Math.sin(5 * p)), 0);
    body.rotation.set(.048 * nod, .223 * scan, -.054 * scan, 'YXZ');
    eye.rotation.set(.074 * nod, .132 * scan, 0, 'YXZ');
    aerial.rotation.set(.056 * amount * Math.sin(5 * p), 0, .107 * scan);
    for (const pose of arms) pose(p, amount);
    throttle(p, amount);
  }
  update(0, 1, 1);
  return { root, update };
}
