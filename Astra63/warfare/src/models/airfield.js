import * as T from 'three';
import { beam, box, cylinder, group } from '../kit.js';
import { casing, louvre, profile } from './factory.js';

const HALF_PI = Math.PI / 2;
const DECK = .538;
const LANE = .323;
const ease = (a, b, v) => T.MathUtils.smootherstep(v, a, b);
const extend = (a, b, v) => .001 + .999 * ease(a, b, v);
const sideName = s => s < 0 ? 'L' : 'R';

// Four plates ride out of the stack below the hangar. Each plate rises to
// runway level only after the preceding plate has cleared its front edge.
function makeRunway(root, m) {
  const plates = [];
  const guide = box(root, m.dark, 4.215, .044, 5.319, LANE, .023, 0, .017, 'Airfield_GuideBed');
  for (let i = 0; i < 4; ++i) {
    const plate = group(root, 'Airfield_Runway' + i, LANE, 0, 0);
    const jack = group(plate, 'Airfield_Jack' + i, 0, -.075, 0);
    const sides = [];
    casing(jack, m.navy, 'RunwayBed', 4.488, .449, 1.336, 0, -.2245, 0, .059, .008, .018);
    box(plate, m.navy, 4.432, .08, 1.342, 0, -.04, 0, .009, 'Pavement');
    box(plate, m.white, .329, .017, .691, 0, .004, 0, .003, 'CenterMark');
    for (const s of [-1, 1]) {
      box(plate, m.gold, .271, .019, 1.341, s * 1.68, .004, 0, .004, 'Boundary');
      const curb = box(plate, m.ivory, .413, .166, 1.336, s * 2.035, .031, 0, .029,
        'Airfield_Shoulder' + i + sideName(s));
      const edge = casing(jack, m.navy, 'Airfield_Armor' + i + sideName(s), .571, .484, 1.321, s * 2.204,
        -.201, 0, .086, .05);
      if (i === 3) {
        box(jack, m.navy, .61, .53, .298, s * 1.546, -.183, .672, .031, 'EndStop');
        box(jack, m.ivory, .577, .12, .267, s * 1.546, .107, .675, .021, 'EndCap');
      }
      sides.push({curb, edge, s});
    }
    plates.push({plate, jack, sides, i});
  }
  return build => {
    const roll = ease(.044, .408, build);
    guide.scale.z = .001 + .999 * roll;
    guide.position.z = -1.421 + 2.6595 * roll;
    const width = ease(.427, .612, build);
    for (const {plate, jack, sides, i} of plates) {
      const up = ease(.406 + i * .022, .525 + i * .022, build);
      plate.position.z = T.MathUtils.lerp(-2.216, -.726 + 1.348 * i, roll);
      plate.position.y = DECK - (.102 * (i + 1)) * (1 - up);
      jack.scale.y = (.009 + .991 * (i === 3 ? roll : ease(.302, .408, build))) * (plate.position.y - .075) / .463;
      for (const {curb, edge, s} of sides) {
        curb.scale.y = .004 + .996 * width;
        curb.position.y = -.023 + .054 * width;
        edge.position.x = s * (1.876 + .328 * width);
      }
    }
    return plates[plates.length - 1].plate.position.z;
  };
}

function makeThreshold(root, m, s) {
  const id = sideName(s);
  const carriage = group(root, 'Airfield_Outrigger' + id);
  casing(carriage, m.navy, 'BeaconFoot', 1.335, .576, 1.938, 0, .288, 0, .227, .108, .038);
  const block = group(carriage, 'Airfield_BeaconBlock' + id, 0, .539, 0);
  casing(block, m.ivory, 'BeaconHousing', 1.07, .65, 1.738, 0, .325, 0, .176, .249, .017);
  box(block, m.navy, .607, .378, .063, 0, .252, .874, .027, 'ThresholdLamp');
  box(block, m.glass, .462, .274, .063, 0, .249, .911, .024, 'GuidanceLight');
  const pivot = group(block, 'Airfield_BeaconHinge' + id, s * .093, .789, -.231);
  casing(block, m.navy, 'LampBase', .46, .243, .527, s * .093, .71, -.231, .071, .033);
  cylinder(pivot, m.dark, .087, .117, .752, 0, .362, 0, 10, 'Mast');
  cylinder(pivot, m.gold, .143, .145, .139, 0, .706, 0, 10, 'BeaconCollar');
  cylinder(pivot, m.glass, .134, .14, .504, 0, 1.004, 0, 10, 'BeaconLens');
  cylinder(pivot, m.light, .106, .135, .046, 0, 1.269, 0, 10, 'LensCap');
  const sleeve = cylinder(pivot, m.navy, .148, .152, .404, 0, .523, 0, 10, 'Airfield_Shutter' + id);
  return (build, z, phase, run) => {
    const extendArm = ease(.398, .608, build);
    carriage.position.x = LANE + s * (1.39 + 1.259 * extendArm);
    carriage.position.z = z - .294;
    carriage.scale.y = .01 + .99 * ease(.333, .622, build);
    block.scale.y = extend(.548, .729, build);
    pivot.rotation.x = -HALF_PI * (1 - ease(.653, .88, build));
    const beacon = ease(.08, .81, .5 - .5 * Math.cos(phase * 4));
    sleeve.position.y = .528 + run * .428 * beacon;
  };
}

function makeControlTower(root, m) {
  const tower = group(root, 'Airfield_ControlTower', -2.723, .004, -2.127);
  function oct(parent, mat, rt, rb, h, y, name) {
    const item = cylinder(parent, mat, rt, rb, h, 0, y, 0, 8, name);
    item.rotation.y = Math.PI / 8;
    return item;
  }
  const base = group(tower, 'Airfield_TowerBase');
  oct(base, m.navy, .909, 1.017, .69, .345, 'Foundation');
  oct(base, m.ivory, .76, .839, .831, 1.008, 'LowerDrum');
  box(base, m.ivory, .444, .951, .443, -.044, .632, .699, .059, 'AccessColumn');
  const neck = group(tower, 'Airfield_TowerLift');
  oct(neck, m.team, .702, .688, .888, .427, 'SignalCabinet');
  for (let k = 0; k < 4; ++k) {
    const lamp = group(neck, 'CabinetLamp' + k);
    lamp.rotation.y = k * HALF_PI;
    box(lamp, m.teamDark, .361, .464, .092, 0, .433, .65, .029, 'LampSeal');
    box(lamp, m.glass, .249, .323, .069, 0, .433, .703, .02, 'FlightLamp');
  }
  const cabin = group(tower, 'Airfield_CabinLift');
  oct(cabin, m.ivory, .908, .852, .344, .159, 'WatchFloor');
  oct(cabin, m.dark, .921, .836, .155, .383, 'Sill');
  oct(cabin, m.glass, 1.098, .909, .603, .751, 'WatchGlass');
  for (let k = 0; k < 8; ++k) {
    const angle = (k + .5) * Math.PI / 4;
    const x = Math.sin(angle), z = Math.cos(angle);
    beam(cabin, m.navy, [.896 * x, .397, .896 * z], [1.115 * x, 1.111, 1.115 * z], .049, 6, 'Mullion');
  }
  oct(cabin, m.navy, 1.138, 1.092, .146, 1.109, 'Fascia');
  const cap = group(tower, 'Airfield_CabinRoof');
  oct(cap, m.ivory, 1.142, 1.158, .102, .046, 'RoofLip');
  oct(cap, m.ivory, .867, 1.143, .241, .215, 'Roof');
  const sensor = group(cap, 'Airfield_WatchSensor', -.236, .337, .314);
  casing(sensor, m.navy, 'Sensor', .552, .214, .393, 0, .093, 0, .041, .071);
  box(sensor, m.dark, .277, .079, .032, 0, .087, .197, .007, 'Lens');
  const mast = group(cap, 'Airfield_TowerRadio', .23, .321, -.136);
  cylinder(mast, m.navy, .188, .207, .224, 0, .112, 0, 8, 'Socket');
  cylinder(mast, m.dark, .084, .107, .702, 0, .552, 0, 9, 'Radio');
  cylinder(mast, m.gold, .087, .088, .231, 0, .992, 0, 9, 'RadioTip');
  return (build, phase, run) => {
    const low = .229 + .771 * ease(.079, .337, build);
    const mid = extend(.309, .55, build);
    const high = extend(.496, .764, build);
    base.scale.y = low;
    neck.position.y = 1.392 * low;
    neck.scale.y = mid;
    cabin.position.y = neck.position.y + .854 * mid;
    cabin.scale.y = high;
    cap.position.y = cabin.position.y + 1.168 * high;
    cap.scale.y = extend(.125, .402, build);
    mast.scale.y = extend(.761, .999, build);
    sensor.rotation.y = run * .834 * Math.sin(phase);
  };
}

function makeShutter(deck, m, s) {
  const id = sideName(s);
  const cassette = group(deck, 'Airfield_Door' + id, 0, 0, -1.794);
  const leaves = [];
  for (let i = 0; i < 3; ++i) {
    const panel = group(cassette, 'Airfield_Panel' + id + i, 0, 0, -.109 * i);
    box(panel, m.navy, .623, 1.802, .084, 0, .914, 0, .021, 'Shutter');
    box(panel, m.steel, .567, 1.313, .027, 0, .971, .041, .012, 'Armor');
    box(panel, m.team, .575, .184, .027, 0, .194, .04, .006, 'DoorTrim');
    if (i === 0) {
      box(panel, m.dark, .221, .857, .062, -s * .125, .882, .052, .016, 'Latch');
      box(panel, m.glass, .09, .552, .042, -s * .125, .88, .087, .019, 'LatchLamp');
    }
    leaves.push(panel);
  }
  return (height, slide, close) => {
    cassette.scale.y = height;
    cassette.position.z = -1.794 - .278 * (1 - slide);
    leaves.forEach((panel, i) => {
      const pos = T.MathUtils.lerp(2.109, .308 + .614 * i, close);
      panel.position.x = s * pos;
      // The head of each leaf retracts into the sloping side pocket.
      panel.scale.y = Math.min(1, (1.237 + (2.128 - pos) * 1.096) / 1.816);
    });
  };
}

function makeHangar(root, m) {
  const foundation = group(root, 'Airfield_Foundation', LANE, 0, -2.718);
  casing(foundation, m.navy, 'HangarBase', 5.38, DECK, 2.637, 0, DECK / 2, 0, .169, .023, .019);
  const deck = group(root, 'Airfield_Hangar', LANE, DECK, 0);
  box(deck, m.navy, 4.075, .081, 2.296, 0, -.031, -2.55, .016, 'Apron');
  for (const s of [-1, 1]) {
    box(deck, m.gold, .271, .023, 2.247, s * 1.68, .01, -2.527, .004, 'GuidanceLine');
  }
  const hall = group(deck, 'Airfield_Hall');
  casing(hall, m.ivory, 'BackWall', 4.597, 1.787, .426, 0, .879, -3.771, .121, .117);
  box(hall, m.dark, 3.958, 1.607, .988, 0, .808, -3.149, .036, 'BayEnd');
  for (let i = -1; i <= 1; ++i) {
    const w = i === 0 ? .851 : .62;
    box(hall, m.navy, w + .216, .42, .166, i * 1.073, .674, -2.596, .039, 'BayLamp');
    box(hall, m.glass, w, .222, .091, i * 1.073, .674, -2.494, .024, 'GuideLight');
  }
  box(hall, m.navy, 2.216, .904, .094, 0, .93, -3.996, .042, 'ServiceGrille');
  for (const i of [-1, 0, 1]) {
    box(hall, m.dark, 1.923, .125, .042, 0, .938 + .238 * i, -4.05, 0, 'Louvre');
  }
  const pods = [];
  for (const s of [-1, 1]) {
    casing(hall, m.navy, 'Buttress', .635, 1.518, 2.198, s * 2.175, .764, -2.873, .107, .19);
    box(hall, m.dark, .091, 1.307, 1.503, s * 1.859, .639, -2.83, .024, 'Interior');
    box(hall, m.team, .591, .897, .074, s * 1.682, .897, -3.986, .03, 'SidePlate');
    box(hall, m.glass, .288, .143, .039, s * 1.682, .887, -4.03, .016, 'StatusLight');
    const pod = group(deck, 'Airfield_SideBay' + sideName(s), s * 2.428, 0, -2.974);
    pod.rotation.y = s * HALF_PI;
    const outer = s > 0 ? .737 : .395;
    casing(pod, m.navy, 'Heel', 1.994, .636, outer + .251, 0, -.194, outer * .39, .111, .129);
    const flank = profile(pod, m.ivory, 'SideCover',
      [[0, -.063], [outer, -.063], [outer * .636, .881], [0, .955]], 1.494, .038);
    flank.rotation.y = -HALF_PI;
    const grille = group(pod, 'AirIntake', 0, .429, outer * .815);
    grille.rotation.x = -Math.atan2(outer * .364, .944);
    box(grille, m.sand, 1.046, .578, .119, 0, 0, .012, .042, 'IntakeFrame');
    for (const k of [-1, 1]) {
      box(grille, m.dark, .808, .144, .061, 0, k * .128, .065, .019, 'Vent');
    }
    pods.push(pod);
  }

  const roof = group(deck, 'Airfield_HangarRoof');
  const crown = profile(roof, m.ivory, 'Shell',
    [[-2.344, 0], [2.344, 0], [2.344, .334], [1.783, .986],
      [-1.783, .986], [-2.344, .334]], 1.639, .044);
  crown.position.z = -3.123;
  const vents = group(roof, 'Airfield_Vents', 0, 1.017, -3.148);
  for (const s of [-1, 1]) {
    const vent = group(vents, 'Airflow' + sideName(s), .631 * s, 0, 0);
    vent.rotation.y = HALF_PI;
    louvre(vent, m, 0, 0, 0, .982, .274, 1.096, 2);
  }

  // A fixed-width front frame rides forward on the hangar rails as the
  // shutter bundle rises. Its upper paint stripes share the roof pitch.
  const portal = group(deck, 'Airfield_Arch');
  const arch = profile(portal, m.team, 'Arch',
    [[-2.413, .018], [-2.413, 1.308], [-1.678, 2.103], [1.678, 2.103],
      [2.413, 1.308], [2.413, .018], [1.824, .018], [1.824, 1.041],
      [1.355, 1.759], [-1.355, 1.759], [-1.824, 1.041], [-1.824, .018]], .837, .017);
  arch.position.z = -.435;
  // Loft the extrusion's rear rim to the higher hangar roof.
  const positions = arch.geometry.attributes.position;
  for (let i = 0; i < positions.count; ++i) {
    const back = (.435 - positions.getZ(i)) / .87;
    positions.setY(i, positions.getY(i) * (1 + back * .113));
  }
  arch.geometry.computeVertexNormals();
  for (const s of [-1, 1]) {
    const mark = box(portal, m.white, .247, .018, .833, s * .184, 2.245, -.435, .004, 'TeamStripe');
    mark.rotation.set(.269, -.101, 0);
  }
  const doorL = makeShutter(deck, m, -1);
  const doorR = makeShutter(deck, m, 1);
  return (build, phase, run) => {
    const base = .91 + .09 * ease(0, .151, build);
    foundation.scale.y = base;
    deck.position.y = DECK * base;
    const up = extend(.148, .446, build);
    hall.scale.y = up;
    for (const pod of pods) pod.scale.y = extend(.142, .392, build);
    roof.position.y = up * 1.388;
    roof.scale.y = extend(.303, .576, build);
    vents.scale.y = extend(.569, .759, build);
    const slide = ease(.298, .535, build);
    portal.position.z = -2.332 + .915 * slide;
    portal.scale.y = .52 * extend(.247, .461, build) + .48 * ease(.489, .668, build);
    const closed = 1 - ease(.689, .94, build) + run * ease(.417, .906, .5 - .5 * Math.cos(phase));
    doorL(portal.scale.y, slide, closed);
    doorR(portal.scale.y, slide, closed);
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Airfield';
  const runway = makeRunway(root, m);
  const hangar = makeHangar(root, m);
  const tower = makeControlTower(root, m);
  const left = makeThreshold(root, m, -1);
  const right = makeThreshold(root, m, 1);
  function update(t, build = 1, motion = 1) {
    const phase = Math.PI * t / 3;
    const run = ease(.942, 1, build) * motion;
    const end = runway(build);
    hangar(build, phase, run);
    tower(build, phase, run);
    left(build, end, phase, run);
    right(build, end, phase, run);
  }
  update(0);
  return {root, update};
}
