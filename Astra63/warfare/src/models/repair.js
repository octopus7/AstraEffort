import * as T from 'three';
import { box, cylinder, group } from '../kit.js';
import { casing, profile, louvre } from './factory.js';

const HALF_PI = Math.PI / 2;
const ease = (a, b, v) => T.MathUtils.smootherstep(v, a, b);
const extend = (a, b, v) => .001 + .999 * ease(a, b, v);
const sideName = s => s < 0 ? 'L' : 'R';

// The full portal is hinged to the front of the work floor. Its two work
// lights and striped trim remain attached while the frame swings upright.
function makePortal(deck, m) {
  const portal = group(deck, 'Repair_PortalPivot');
  const face = profile(portal, m.team, 'Portal', [
    [-2.444, .016], [-2.444, 2.504], [-1.607, 3.498], [1.607, 3.498],
    [2.444, 2.504], [2.444, .016], [2.034, .016], [2.034, 2.293],
    [1.374, 3.034], [-1.374, 3.034], [-2.034, 2.293], [-2.034, .016],
  ], 1.052, .014);
  face.position.z = .541;
  box(portal, m.team, 1.903, .49, 1.13, 0, 3.277, .575, .021, 'Crown');
  const brow = profile(portal, m.navy, 'LampHousing',
    [[-1.467, 3.085], [1.467, 3.085], [1.238, 2.612], [-1.238, 2.612]], .55, .023);
  brow.position.z = .682;
  for (const s of [-1, 1]) {
    box(portal, m.white, .216, .022, 1.061, s * .169, 3.527, .573, .005, 'PortalStripe').rotation.y = -.135;
    box(portal, m.dark, .819, .239, .074, s * .63, 2.799, .97, .027, 'WorkLamp');
    box(portal, m.glass, .659, .153, .057, s * .63, 2.799, 1.018, .021, 'WorkLight');
  }
  return build => {
    const up = ease(.047, .351, build);
    portal.position.z = .652 - .413 * up;
    portal.rotation.x = (up - 1) * HALF_PI;
    portal.scale.z = .035 + .965 * ease(.111, .355, build);
  };
}

function makeRear(deck, m) {
  const end = group(deck, 'Repair_Bulkhead');
  casing(end, m.ivory, 'BackWall', 4.18, 3.159, .49, 0, 1.5795, -2.704, .136, .144);
  box(end, m.navy, 3.504, 2.798, .132, 0, 1.395, -2.458, .054, 'WorkshopLining');
  box(end, m.dark, .049, 2.561, .036, 0, 1.314, -2.384, 0, 'BulkheadJoint');
  box(end, m.navy, 3.359, .192, .329, 0, 3.049, -2.42, .029, 'RoofSpine');
  box(end, m.team, 2.375, .711, .119, 0, 2.362, -2.969, .053, 'ObservationTrim');
  box(end, m.dark, 2.107, .511, .072, 0, 2.364, -3.027, .031, 'ObservationSeal');
  for (const s of [-1, 1]) {
    box(end, m.glass, .887, .336, .039, s * .499, 2.367, -3.068, .018, 'ObservationGlass');
    casing(end, m.navy, 'UtilityCabinet', 1.235, 1.593, .234, s * .726, .808, -2.954, .086, .079);
    box(end, m.steel, .932, .226, .039, s * .726, 1.151, -3.069, .015, 'ServicePanel');
    box(end, m.gold, .277, .093, .032, s * .448, 1.151, -3.094, .011, 'ServiceLatch');
  }
  const roof = group(deck, 'Repair_RoofHinge', 0, 3.074, -2.433);
  casing(roof, m.ivory, 'ShopRoof', 3.32, .571, 2.724, 0, .2855, 1.362, .131, .164, .023);
  const vents = group(roof, 'Repair_Extractors', 0, .559, 0);
  for (const s of [-1, 1]) {
    const fan = group(vents, 'Extractor' + sideName(s), s * .688, 0, 1.357);
    fan.rotation.y = HALF_PI;
    louvre(fan, m, 0, 0, 0, .891, .337, .972, 3);
  }
  return build => {
    const rise = extend(.215, .479, build);
    end.scale.y = rise;
    roof.position.y = 3.074 * rise;
    roof.scale.y = rise;
    roof.scale.z = rise;
    roof.rotation.x = HALF_PI * (1 - ease(.455, .704, build));
    vents.scale.y = extend(.697, .839, build);
  };
}

function makeWing(deck, m, s) {
  const id = sideName(s);
  const wall = group(deck, 'Repair_Wall' + id);
  casing(wall, m.ivory, 'SideShell', .691, 3.239, 3.159, s * 2.019, 1.62, -1.241, .166, .175);
  box(wall, m.dark, .084, 2.528, 2.783, s * 1.675, 1.267, -1.091, .037, 'WorkshopLining');
  box(wall, m.navy, .111, .164, 2.032, s * 2.368, 2.842, -1.345, .021, 'RoofRail');
  const pod = group(deck, 'Repair_SidePod' + id, s * 2.722, 0, -1.055);
  casing(pod, m.ivory, 'EquipmentBay', 1.045, 2.019, 3.673, 0, 1.0095, 0, .181, .197, .041);
  box(pod, m.sand, .451, .936, .066, 0, 1.014, 1.842, .024, 'FrontBezel');
  box(pod, m.dark, .359, .81, .056, 0, 1.014, 1.866, .021, 'Slot');
  box(pod, m.glass, .192, .618, .045, 0, 1.014, 1.89, .016, 'BayLamp');
  box(pod, m.sand, .059, .718, 1.434, s * .517, 1.035, -.107, .026, 'WindowTrim');
  box(pod, m.dark, .061, .601, 1.283, s * .549, 1.035, -.107, .022, 'Seal');
  for (const i of [-1, 1]) {
    box(pod, m.glass, .039, .398, .497, s * .581, 1.035, -.107 + i * .292, .012, 'Window');
  }
  box(pod, m.navy, .547, 1.017, .068, 0, 1.168, -1.842, .026, 'Intake');
  for (let i = -1; i <= 1; ++i) {
    box(pod, m.dark, .406, .161, .05, 0, 1.168 + i * .252, -1.872, 0, 'VentSlot');
  }
  const cabin = group(deck, 'Repair_Station' + id, s * 2.747, 2.002, s > 0 ? -.312 : -1.978);
  const radio = group(cabin, 'Repair_Aerial' + id, 0, 1.204, .003);
  if (s > 0) {
    // One glazed controller's cabin, opposite the extraction duct.
    casing(cabin, m.navy, 'Cab', .926, .833, 1.297, 0, .409, 0, .058, .034, .017);
    for (const i of [-1, 1]) {
      box(cabin, m.glass, .312, .481, .047, i * .192, .391, .657, .016, 'ControlGlass');
      box(cabin, m.glass, .047, .481, .461, .463, .391, i * .276, .012, 'ControlGlass');
    }
    box(cabin, m.glass, .686, .458, .045, 0, .394, -.653, .014, 'ControlGlass');
    casing(cabin, m.team, 'ControlCap', 1.041, .432, 1.436, 0, 1.003, 0, .075, .221, .025);
    box(cabin, m.navy, .442, .048, .694, 0, 1.221, 0, .017, 'AerialFoot');
  } else {
    casing(cabin, m.ivory, 'RadioBlock', .966, 1.235, 1.166, 0, .612, 0, .127, .154);
    box(cabin, m.navy, .07, .279, .633, -.478, .649, 0, .025, 'StatusPanel');
    box(cabin, m.gold, .035, .125, .405, -.515, .649, 0, .016, 'Status');
    casing(cabin, m.ivory, 'DuctHousing', .944, .634, 1.719, 0, .311, 1.697, .121, .181);
    louvre(cabin, m, 0, .614, 1.687, .474, .104, 1.11, 4);
  }
  cylinder(radio, m.navy, .138, .164, .232, 0, .119, 0, 8, 'Base');
  cylinder(radio, m.dark, .074, .103, 1.198, 0, .749, 0, 10, 'Aerial');
  cylinder(radio, m.gold, .079, .081, .282, 0, 1.436, 0, 10, 'Beacon');
  return build => {
    wall.scale.y = extend(.327, .543, build);
    const lift = extend(.365, .623, build);
    pod.scale.y = lift;
    cabin.position.y = 2.002 * lift;
    cabin.scale.y = extend(.587, .789, build);
    radio.scale.y = extend(.785, .974, build);
  };
}

function makeApron(deck, m) {
  const ramp = group(deck, 'Repair_Threshold');
  box(ramp, m.navy, 3.227, .085, 1.06, 0, -.0425, .53, .014, 'Apron');
  for (let i = 0; i < 4; ++i) {
    const stripe = profile(ramp, m.gold, 'HazardStripe', [
      [-.249, 1.043], [.084, 1.043], [.249, .028], [-.084, .028],
    ], .014);
    stripe.rotation.x = HALF_PI;
    stripe.position.set(.669 * (i - 1.5), .007, 0);
  }
  for (const s of [-1, 1]) {
    const curb = profile(ramp, m.gold, 'ApronCurb',
      [[0, -.077], [1.059, -.077], [1.059, .078], [.119, .092], [0, .037]], .284, .011);
    curb.position.x = s * 1.524;
    curb.rotation.y = -HALF_PI;
  }
  return (build, base) => {
    const slide = ease(.56, .775, build);
    const down = ease(.76, .925, build);
    ramp.position.z = 1.017 + 1.062 * slide;
    ramp.position.y = base * (-.228 + .199 * down);
    ramp.scale.y = base;
    ramp.rotation.x = .243 * down;
  };
}

// The rail lift uses constant-length crossed arms. Both moving shoes follow
// the shortening horizontal projection as the bed rises.
function makeBed(deck, m) {
  const rails = group(deck, 'Repair_LiftBed');
  const scissors = [];
  const length = 2.591;
  for (const s of [-1, 1]) {
    const id = sideName(s);
    const x = s * 1.013;
    box(deck, m.dark, .517, .029, 3.461, x, -.009, .19, .011, 'LiftWell');
    box(rails, m.navy, .558, .217, 3.628, x, .108, .173, .034, 'Track');
    box(rails, m.gold, .582, .252, .209, x, .121, 1.914, .024, 'TrackNose');
    box(rails, m.gold, .571, .077, 3.498, x, .201, .078, .017, 'TrackEdge');
    box(rails, m.rubber, .346, .061, 3.227, x, .235, .09, .012, 'AntiSlip');
    const center = group(deck, 'Repair_ScissorJoint' + id, x, 0, .185);
    const bars = [];
    for (const k of [-1, 1]) {
      const beam = box(center, k > 0 ? m.steel : m.navy, .124, .132, length,
        k * .085, 0, 0, .024, 'Repair_Link' + id + (k > 0 ? 'A' : 'B'));
      bars.push(beam);
    }
    cylinder(center, m.gold, .084, .084, .355, 0, 0, 0, 10, 'Pivot').rotation.z = HALF_PI;
    const shoe = box(deck, m.steel, .348, .102, .306, x, .024, 0, .029, 'Repair_Roller' + id);
    scissors.push({center, bars, shoe});
  }
  return (build, rise) => {
    const out = extend(.392, .678, build);
    const lift = .027 + .857 * rise;
    const height = lift + .071;
    const reach = Math.sqrt(length * length - height * height);
    const angle = Math.asin(height / length);
    rails.position.y = lift * out;
    rails.scale.y = out;
    for (const {center, bars, shoe} of scissors) {
      center.position.y = -.035 + height * out / 2;
      center.position.z = -1.115 + reach / 2;
      center.scale.y = out;
      bars[0].rotation.x = angle;
      bars[1].rotation.x = -angle;
      shoe.position.z = -1.115 + reach;
      shoe.position.y = .024 * out;
      shoe.scale.y = out;
    }
  };
}

function makeArm(deck, m, s) {
  const id = sideName(s);
  const stand = group(deck, 'Repair_ArmStand' + id, 2.04 * s, 0, 1.767);
  casing(stand, m.ivory, 'ArmMount', .935, .667, 1.136, 0, .328, -.041, .106, .114, .022);
  box(stand, m.navy, .583, .298, .599, 0, .733, 0, .049, 'RotaryPedestal');
  const yaw = group(deck, 'Repair_ArmYaw' + id, 2.04 * s, 1.048, 1.767);
  const upper = group(yaw, 'Repair_Shoulder' + id);
  const a = .921, b = .791;
  const elbow = group(upper, 'Repair_Elbow' + id, 0, a, 0);
  const wrist = group(elbow, 'Repair_Wrist' + id, 0, b, 0);
  function hub(parent, radius, depth, mat) {
    cylinder(parent, mat, radius, radius, depth, 0, 0, 0, 12, 'Knuckle').rotation.x = HALF_PI;
    for (const k of [-1, 1]) {
      const pin = cylinder(parent, m.navy, radius * .671, radius * .671, .046,
        0, 0, k * (depth / 2 + .004), 12, 'GripPin');
      pin.rotation.x = HALF_PI;
    }
  }
  hub(upper, .246, .411, m.gold);
  hub(elbow, .263, .433, m.gold);
  box(upper, m.gold, .316, a, .292, 0, a * .5, -.029, .042, 'Boom');
  box(elbow, m.gold, .257, b, .251, 0, b * .5, .024, .039, 'Forearm');
  cylinder(elbow, m.gold, .153, .153, .309, 0, b, .024, 10, 'ToolJoint').rotation.x = HALF_PI;
  cylinder(wrist, m.navy, .086, .083, .217, 0, -.151, .019, 10, 'Bit');
  box(wrist, m.gold, .244, .136, .221, 0, -.271, .019, .037, 'Gripper');
  const fingers = [];
  for (const k of [-1, 1]) {
    const tip = profile(wrist, m.steel, 'Repair_Claw' + id + (k < 0 ? 'A' : 'B'), [
      [-.017, .028], [.053, .038], [.145, -.066], [.146, -.236],
      [.096, -.286], [.079, -.115], [-.021, -.042],
    ].map(([x, y]) => [x * k, y]), .106, .008);
    tip.position.set(k * .058, -.315, .02);
    fingers.push(tip);
  }
  return (build, phase, rise) => {
    const base = extend(.292, .582, build);
    stand.scale.y = base;
    yaw.position.y = 1.048 * base;
    yaw.scale.y = base;
    const deploy = ease(.548, .829, build);
    const curl = ease(.649, .941, build);
    const sweep = Math.sin(phase * 2 + s * .63) * rise;
    const close = .5 + .5 * Math.cos(phase * 4 + s * .52);
    // Two-link analytic IK keeps the hands clear of both rails at every height.
    const dx = 1.018 + rise * .166 + .049 * sweep;
    const dy = .567 + rise * .458 - .081 * sweep;
    const elbowAng = Math.acos(T.MathUtils.clamp((dx * dx + dy * dy - a * a - b * b) / (2 * a * b), -1, 1));
    const aim = Math.atan2(dx, dy) - Math.atan2(b * Math.sin(elbowAng), a + b * Math.cos(elbowAng));
    const first = T.MathUtils.lerp(1.36, aim, deploy);
    const end = T.MathUtils.lerp(.777, aim + elbowAng, curl);
    yaw.rotation.y = -s * (.338 * rise + .105 * sweep);
    upper.rotation.z = s * first;
    elbow.rotation.z = s * (end - first);
    wrist.rotation.z = s * (-end - .107 - .218 * sweep);
    const pinch = .129 - .444 * close * rise;
    fingers[0].rotation.z = -pinch;
    fingers[1].rotation.z = pinch;
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Repair';
  const base = group(root, 'Repair_Foundation');
  casing(base, m.dark, 'FloorBase', 4.265, .354, 4.991, 0, .177, -.422, .113, .032, .026);
  const deck = group(root, 'Repair_Deck');
  box(deck, m.navy, 3.97, .069, 4.696, 0, -.0345, -.267, .019, 'WorkshopFloor');
  box(deck, m.dark, .013, .012, 4.178, 0, 0, -.154, 0, 'CenterJoint');
  box(deck, m.dark, 3.221, .012, .017, 0, .001, .394, 0, 'CrossJoint');
  for (const s of [-1, 1]) {
    casing(base, m.navy, 'SidePlinth', 1.583, .471, 3.958, s * 2.51, .2395, -1.014, .248, .098, .026);
    casing(base, m.navy, 'FrontFoot', .898, .531, 1.797, s * 2.166, .2725, 1.533, .116, .026, .021);
  }
  const portal = makePortal(deck, m);
  const rear = makeRear(deck, m);
  const left = makeWing(deck, m, -1);
  const right = makeWing(deck, m, 1);
  const apron = makeApron(deck, m);
  const bed = makeBed(deck, m);
  const armL = makeArm(deck, m, -1);
  const armR = makeArm(deck, m, 1);

  function update(t, build = 1, motion = 1) {
    const phase = Math.PI * t / 3;
    const run = ease(.902, 1, build) * motion;
    const rise = ease(.022, .704, .5 - .5 * Math.cos(phase)) * run;
    const lift = .245 + .755 * ease(0, .181, build);
    base.scale.y = lift;
    deck.position.y = .375 * lift;
    portal(build);
    rear(build);
    left(build);
    right(build);
    apron(build, lift);
    bed(build, rise);
    armL(build, phase, rise);
    armR(build, phase, rise);
  }
  update(0);
  return {root, update};
}
