import * as T from 'three';
import { box, group } from '../kit.js';
import { casing, elbow, panels, slashes, surface, turned } from '../refineryGeometry.js';

const TAU = 2 * Math.PI;
const SILO_X = 2.18;
const BOWL_Z = -0.72;
const DOCK_Z = 1.71;
const DOCK_Y = 0.53;
const RAMP_D = 1.64;
const stage = (p, lo, hi) => T.MathUtils.smoothstep(p, lo, hi);

function makeSilo(root, m, side) {
  const base = group(root, side > 0 ? 'StarboardTankBase' : 'PortTankBase', side * SILO_X, 0, BOWL_Z);
  turned(base, m.navy, [[0,1.04],[0.34,1.01],[0.44,0.93]], 'TankOutrigger', 12);
  const seat = group(base, 'TankSeat', 0, 0.41, 0);
  turned(seat, m.ivory, [[0,0.95],[0.68,0.95],[0.8,0.84],[0.82,0.8]], 'TankApron', 12);
  turned(seat, m.teamDark, [[0.8,0.77],[0.89,0.77]], 'LowerSeal');
  const barrel = group(base, 'TelescopingTank');
  turned(barrel, m.team, [[0,0.765],[0.045,0.785],[1.085,0.785],[1.12,0.755]], 'SiloShell');
  slashes(barrel, m, 0.32, 0.79, 0.785, 0.785, 0.67, 16);
  const cap = group(base, 'SiloCap');
  turned(cap, m.ivory, [[0,0.795],[0.135,0.79],[0.245,0.67],[0.27,0.57]], 'SiloBezel');
  turned(cap, m.navy, [[0.25,0.53],[0.46,0.5],[0.49,0.46]], 'PipeBase');
  turned(cap, m.gold, [[0.48,0.24],[0.7,0.24]], 'BrassCollar');
  const arm = group(cap, 'SwingPipe', 0, 0.64, 0);
  elbow(arm, m.navy, [[0,0,0],[0,0.29,0],[-side*0.03,0.43,0],
    [-side*0.16,0.55,0],[-side*0.32,0.57,0],[-side*0.62,0.57,0]], 0.196, 'TransferPipe');
  const seal = group(arm, 'Spigot', -side*0.54, 0.57, 0);
  seal.rotation.z = side * Math.PI / 2;
  turned(seal, m.dark, [[-0.036,0.239],[0.102,0.239],[0.142,0.226]], 'Flange', 10);

  const pod = group(base, 'HeatExchanger', 0, 0, 1.53);
  casing(pod, m.navy, 0, 0, [[0,1.08,1.22,0.17],[0.4,1.02,1.2,0.17],[0.47,0.91,1.12,0.12]], 'VentShoe');
  const vent = group(pod, 'VentLift', 0, 0.445, 0);
  casing(vent, m.ivory, 0, 0, [[0,0.92,1.1,0.09],[0.74,0.9,1.05,0.065],[0.82,0.77,0.92,0.045]], 'VentShell');
  for (let j = 0; j < 3; j++) {
    const y = 0.17 + 0.19*j;
    box(vent, m.sand, 0.54, 0.127, 0.042, 0, y, 0.55 - y*0.033, 0.014, 'LouverSeat');
    box(vent, m.dark, 0.485, 0.09, 0.04, 0, y + 0.004, 0.564 - y*0.033, 0.009, 'Louver');
  }

  return function deploy(p) {
    const slide = stage(p, 0.015, 0.21);
    const lift = stage(p, 0.12, 0.345);
    const rise = stage(p, side > 0 ? 0.34 : 0.27, side > 0 ? 0.6 : 0.53);
    const join = stage(p, 0.62, 0.82);
    base.position.x = side * (1.22 + (SILO_X - 1.22) * slide);
    base.scale.x = 0.26 + 0.74 * slide;
    base.scale.y = 0.33 + 0.67 * slide;
    vent.scale.y = seat.scale.y = 0.005 + 0.995 * lift;
    barrel.position.y = 0.41 + 0.86 * seat.scale.y;
    barrel.scale.y = 0.005 + 0.995 * rise;
    cap.position.y = barrel.position.y + 1.115 * barrel.scale.y;
    cap.scale.y = 0.005 + 0.995 * stage(p, 0.25, 0.45);
    // Withdraw the complete elbow inside the tank, then lift and swing it into the collar.
    arm.position.y = -0.57 + 1.21 * stage(p, 0.465, 0.67);
    arm.rotation.y = -side * Math.PI * 0.49 * (1 - join);
  };
}

function makeHopper(root, m) {
  const post = group(root, 'ElevatorBase', 0, 0.3, BOWL_Z);
  turned(post, m.ivory, [[0,1.3],[0.93,1.3],[1.07,1.15]], 'PressSkirt');
  turned(post, m.navy, [[1.04,1.14],[1.41,1.14]], 'Recess');
  turned(post, m.steel, [[1.37,1.02],[1.57,1.02]], 'Piston');
  const bin = group(root, 'HopperLift', 0, 1.79, BOWL_Z);
  turned(bin, m.teamDark, [[0,0.98],[0.13,1.10]], 'HopperHeel');
  turned(bin, m.team, [[0.12,1.09],[1.79,1.63],[1.84,1.63],[1.84,1.42],[1.43,1.28]], 'ConicalBin');
  slashes(bin, m, 0.67, 1.15, 1.268, 1.423, 0.91, 16);
  slashes(bin, m, 0.67, 1.15, 1.268, 1.423, 0.91, 16, Math.PI);

  for (const angle of [0.91, -0.91, Math.PI-0.91, Math.PI+0.91]) {
    const rib = group(bin, 'HopperRib');
    rib.rotation.y = angle;
    casing(rib, m.ivory, 0, 0, [[0.02,0.48,0.31,0.046,1.01],
      [1.24,0.41,0.32,0.05,1.51],[1.81,0.38,0.33,0.045,1.535]], 'Buttress');
  }

  // Each armored arc opens around its own lower tangent and closes over the ore well.
  const petals = [];
  for (let j = 0; j < 8; j++) {
    const hub = group(bin, 'CollarAzimuth');
    hub.rotation.y = j * TAU / 8;
    const petal = group(hub, 'CollarHinge' + j, 0, 1.78, 1.57);
    const corners = [[1.68,0],[1.745,0.057],[1.745,0.422],[1.68,0.5],
      [1.43,0.5],[1.39,0.461],[1.39,0.03],[1.43,0],[1.68,0]];
    const rows = corners.map(([r, y]) => [-1,-0.5,0,0.5,1].map(k => {
      const a = k * (Math.PI / 8 - 0.006);
      return [Math.sin(a)*r, y, Math.cos(a)*r - 1.57];
    }));
    panels(petal, m.ivory, rows, 'Liner', false, false);
    // Close the short cut edges of the removable castings.
    for (const edge of [0,4]) {
      const outline = rows.slice(0, -1).map(row => row[edge]);
      if (edge === 4) outline.reverse();
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(outline.flat(), 3));
      geo.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);
      geo.computeVertexNormals();
      surface(petal, m.sand, geo, 'LinerEdge');
    }
    petals.push(petal);
  }

  const load = group(bin, 'OreLift', 0, 1.44, 0);
  turned(load, m.oreDark, [[-0.025,1.22],[0.15,1.31]], 'OreBed');
  const rocks = [];
  const rockShape = new T.IcosahedronGeometry(1, 0);
  function ore(x, y, z, w, h, d, mat, index) {
    const rock = surface(load, mat, rockShape, 'Nugget' + index);
    rock.position.set(x, y, z);
    rock.scale.set(w, h, d);
    rock.rotation.set(0.45 * index, index * 1.31, 0.74 * index);
    rocks.push({rock, y});
  }
  ore(0.07, 0.58, -0.25, 0.71, 0.81, 0.68, m.ore, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i+0.14)*TAU/8;
    ore(Math.sin(a)*0.885, 0.34 + 0.055*(i%3), Math.cos(a)*0.885,
      0.46, 0.455, 0.473, [m.ore,m.oreLight,m.ore,m.oreDark][i%4], i+1);
  }
  ore(-0.33, 0.44, 0.44, 0.47, 0.5, 0.42, m.ore, 9);
  ore(0.41, 0.38, 0.49, 0.36, 0.44, 0.45, m.oreLight, 10);

  return function deploy(p, phase, activity) {
    post.position.y = 0.08 + 0.22 * stage(p, 0, 0.176);
    post.scale.y = 0.008 + 0.992 * stage(p, 0.155, 0.46);
    bin.position.y = post.position.y + 1.49 * post.scale.y;
    bin.scale.y = 0.005 + 0.995 * stage(p, 0.35, 0.65);
    petals.forEach((petal, j) => {
      const f = stage(p, 0.54 + (j%4)*0.032, 0.745 + (j%4)*0.032);
      petal.rotation.x = -1.21 * (1 - f);
      petal.scale.x = 0.61 + 0.39*f;
    });
    const fill = stage(p, 0.78, 1);
    load.scale.setScalar(0.71 + 0.29 * fill);
    load.position.y = 0.24 + 1.2 * fill;
    load.rotation.y = activity * 0.13 * Math.sin(phase*2);
    rocks.forEach(({rock, y}, j) => {
      const wave = phase*3 + j*1.77;
      rock.position.y = y + (0.058*Math.sin(wave) + 0.022*Math.sin(phase*6+j))*activity;
      rock.rotation.z = 0.74*j + 0.122*Math.sin(wave+0.4)*activity;
      rock.rotation.x = 0.45*j + 0.085*Math.cos(wave)*activity;
    });
  };
}

function makeApron(root, m) {
  // 2.70 clear between rails, sized for the 2.63-wide harvester.
  const ramp = group(root, 'DockHinge', 0, DOCK_Y, DOCK_Z);
  const rise = 0.423;
  const length = Math.hypot(RAMP_D, rise);
  const shoe = [[-1.53,0,0],[1.53,0,0],[1.53,0.0,-RAMP_D],[-1.53,0.0,-RAMP_D]];
  const low = shoe.map(([x, ,z]) => [x, -DOCK_Y + 0.008, z + RAMP_D]);
  const high = low.map(([x, ,z]) => [x, -0.034 - z/RAMP_D*rise, z]);
  panels(ramp, m.dark, [low, high], 'RampWedge');
  const bed = group(ramp, 'ApronSlope');
  bed.rotation.x = Math.atan2(rise, RAMP_D);
  box(bed, m.navy, 2.82, 0.085, length, 0, -0.039, length/2, 0.025, 'UnloadingPad');
  for (const side of [-1, 1]) {
    box(bed, m.gold, 0.236, 0.19, length+0.019, side*1.468, 0, length/2, 0.026, 'WheelGuide');
    box(bed, m.ivory, 0.25, 0.15, 0.285, side*1.468, 0.024, 0.124, 0.028, 'RailEnd');
  }
  // Broad diagonal approach bars stay entirely on the articulated ramp.
  for (const i of [-1,0,1]) {
    const x = i*0.616;
    panels(bed, m.glass, [[[x+0.058,0.009,0.4],[x+0.38,0.009,0.4]],
      [[x-0.38,0.009,1.165],[x-0.058,0.009,1.165]]].reverse(), 'ApronStripe', false, false);
  }
  return function deploy(p) {
    const unfold = stage(p, 0.51, 0.823);
    ramp.position.y = DOCK_Y * (0.14 + 0.86 * stage(p, 0.12, 0.42));
    ramp.rotation.x = -1.31 * (1-unfold);
    ramp.scale.z = 0.012 + 0.988 * stage(p, 0.423, 0.737);
    ramp.scale.y = 0.012 + 0.988 * stage(p, 0.625, 0.827);
  };
}

function makeIntake(root, m) {
  const plinth = group(root, 'DockFoundation');
  casing(plinth, m.navy, 0, 0.82, [[0,3.72,1.87,0.21],[0.414,3.63,1.82,0.19],
    [0.512,3.48,1.74,0.15]], 'DockFront');
  box(plinth, m.steel, 2.24, 0.055, 0.47, 0, 0.505, 1.475, 0.016, 'Threshold');
  const head = group(root, 'IntakeHousing', 0, 0.5, 0);
  casing(head, m.ivory, 0, 0.807, [[0,2.45,1.44,0.12],[0.84,2.45,1.44,0.12],
    [1.33,1.82,1.39,0.09],[1.39,1.725,1.3,0.068]], 'PortalArch');
  casing(head, m.navy, 0, 1.49, [[0,2.02,0.184,0.04],[0.77,2.02,0.184,0.04],
    [1.11,1.55,0.184,0.04]], 'PortalGasket');
  box(head, m.amber, 1.68, 0.796, 0.08, 0, 0.404, 1.596, 0.025, 'FeedWell');
  casing(head, m.gold, 0, 1.61, [[0.812,1.725,0.229,0.034],[1.024,1.431,0.202,0.019]], 'Transom');
  box(head, m.glass, 1.28, 0.119, 0.031, 0, 0.917, 1.715, 0.014, 'IntakeLight');
  box(head, m.navy, 0.674, 0.052, 0.417, 0, 1.39, 1.018, 0.023, 'InspectionPlate');
  box(head, m.steel, 0.545, 0.036, 0.289, 0, 1.409, 1.018, 0.017, 'HatchInset');
  const shutters = [];
  for (const side of [-1, 1]) {
    const door = box(head, m.glass, 0.816, 0.794, 0.037, side*0.414, 0.4, 1.649, 0.014, 'FeedDoor');
    shutters.push({door, side});
    const x = 1.454 * side;
    casing(head, m.ivory, x, 0.8, [[0,0.711,1.7,0.083],[1.13,0.632,1.595,0.082,-0.015],
      [1.468,0.557,1.21,0.067,-0.16]], 'IntakeFin');
    box(head, m.navy, 0.307, 0.689, 0.11, x, 0.549, 1.602, 0.044, 'LampFrame').rotation.x = -0.06;
    box(head, m.glass, 0.185, 0.53, 0.07, x, 0.55, 1.638, 0.022, 'GuideLight').rotation.x = -0.06;
    const pump = group(head, 'HydraulicColumn', side*0.845, 0.854, 0.62);
    casing(pump, m.ivory, 0, 0, [[0,0.788,0.629,0.088],[1.125,0.734,0.553,0.069],
      [1.361,0.474,0.52,0.052]], 'FeedCollar');
    const socket = group(pump, 'PistonSocket', 0, 1.013, 0.298);
    socket.rotation.x = Math.PI / 2;
    turned(socket, m.dark, [[-0.055,0.278],[0.037,0.278],[0.104,0.232]], 'HoseSeal', 10);
    // A broad quarter bend leaves clearance on the inside of the hose.
    elbow(pump, m.navy, [[0,1.015,0.342],[0,0.99,0.511],[0,0.923,0.616],
      [0,0.815,0.685],[0,0.692,0.709],[0,0.535,0.709],[0,0.366,0.709]], 0.169, 'HydraulicFeed');
    turned(group(pump,'LowerSocket',0,0.415,0.709), m.dark, [[-0.075,0.208],[0.097,0.208]], 'RamSeat', 10);
  }

  return function deploy(p, phase, activity) {
    plinth.scale.y = 0.35 + 0.65 * stage(p, 0, 0.23);
    head.position.y = 0.5 * plinth.scale.y - 0.078 * (1-stage(p, 0.09, 0.245));
    head.scale.y = 0.006 + 0.994 * stage(p, 0.205, 0.573);
    const open = Math.pow(0.5 - 0.5 * Math.cos(phase), 3) * activity;
    const gap = Math.max(0.73 * (1-stage(p, 0.65, 0.868)), 0.5*open);
    for (const {door, side} of shutters) {
      door.position.x = side * (0.414 + gap*0.409);
      door.scale.x = 1 - gap;
    }
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Refinery';
  const foot = group(root, 'FoundationSlide');
  casing(foot, m.navy, 0, -0.925, [[0,3.89,4.365,0.38],[0.29,3.815,4.313,0.36],
    [0.365,3.67,4.18,0.354]], 'Footing');
  const casingLift = group(root, 'BackShell', 0, 0.33, -1.078);
  casing(casingLift, m.ivory, 0, -0.135, [[0,3.77,3.51,0.41],[0.815,3.65,3.44,0.38],
    [1.116,3.33,3.085,0.315]], 'LowerShell');
  casing(casingLift, m.navy, 0, -0.184, [[1.104,3.09,2.97,0.31],[1.335,2.93,2.79,0.27]], 'ServiceDeck');
  box(casingLift, m.team, 1.51, 0.807, 0.168, 0, 0.449, -1.856, 0.073, 'RearDoor');
  for (const s of [-1,1]) {
    box(casingLift,m.navy,0.36,0.695,0.189,s*1.086,0.44,-1.827,0.055,'ServiceSocket');
    box(casingLift,m.glass,0.157,0.469,0.096,s*1.086,0.44,-1.904,0.032,'RearLight');
    box(casingLift,m.white,0.143,0.463,0.023,s*0.144,0.434,-1.946,0.005,'RearStripe').rotation.z = 0.43;
  }

  const deploy = [makeSilo(root, m, -1), makeSilo(root, m, 1),
    makeHopper(root, m), makeIntake(root, m), makeApron(root, m)];
  function update(t, build = 1, motion = 1) {
    const p = T.MathUtils.clamp(build, 0, 1);
    const phase = TAU * (t / 6);
    const activity = T.MathUtils.clamp(motion, 0, 1) * stage(p, 0.87, 1);
    foot.scale.y = 0.43 + 0.57 * stage(p, 0, 0.172);
    casingLift.position.y = 0.33 * foot.scale.y;
    casingLift.scale.y = 0.004 + 0.996 * stage(p, 0.08, 0.39);
    for (const move of deploy) move(p, phase, activity);
  }
  update(0, 1, 1);
  return {root, update};
}
