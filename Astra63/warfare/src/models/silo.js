import * as T from 'three';
import { box, group } from '../kit.js';
import { casing, panels, slashes, turned } from '../refineryGeometry.js';

const TAU = Math.PI * 2;
const smooth = T.MathUtils.smoothstep;
const TOWER_X = -0.63;
const TOWER_Z = -0.13;

// A front-facing octagonal extrusion. Each section describes z, width, height and cut.
function surround(parent, material, x, y, levels, name) {
  const rows = levels.map(([z,w,h,c]) => {
    const a = w/2, b = h/2;
    return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],
      [a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]].map(([u,v]) => [x+u,y+v,z]);
  });
  return panels(parent, material, rows, name);
}

function stabilizers(tower, m) {
  const feet = [];
  // The service side is left open for the feed pipes.
  for (const k of [0,1,3,4,5,6,7]) {
    const rail = group(tower, 'RadialTrack' + k);
    rail.rotation.y = k === 1 ? 0.615 : k*TAU/8;
    const foot = group(rail, 'FootSlide' + k);
    const width = k === 0 ? 0.92 : 0.76;
    casing(foot, m.navy, 0, 0, [[0,width,0.665,0.117],[0.215,width-0.036,0.626,0.12],
      [0.281,width-0.112,0.563,0.087]], 'Outrigger');
    const strut = group(foot, 'Buttress' + k, 0, 0.27, 0);
    // Slight inward lean puts the upper end against the lower tank collar.
    const padWidth = k === 0 ? 0.583 : 0.445;
    casing(strut, m.ivory, 0, 0, [[0,padWidth,0.51,0.057],
      [0.645,padWidth-0.028,0.478,0.046,-0.151],
      [0.736,padWidth-0.083,0.407,0.045,-0.197]], 'BraceArmor');
    const lamp = group(strut, 'FootLamp' + k, 0, 0.319, 0.177);
    lamp.rotation.x = -0.25;
    box(lamp,m.navy,0.214,0.49,0.069,0,0,0,0.026,'LampSeat');
    box(lamp,m.glass,0.126,0.392,0.055,0,0,0.031,0.016,'FootLamp');
    feet.push({foot,strut,reach:k === 1 ? 1.415 : 1.305});
  }
  return function moveFeet(p) {
    const extend = smooth(p,0,0.175);
    for (const {foot,strut,reach} of feet) {
      foot.position.z = 0.882 + (reach - 0.882)*extend;
      foot.scale.y = 0.38 + 0.62*extend;
      const raise = smooth(p,0.084,0.34);
      strut.rotation.x = -0.925*(1-raise);
      strut.scale.y = 0.02 + 0.98*raise;
      strut.scale.z = 0.119 + 0.881*raise;
    }
  };
}

function gauge(tower, m) {
  const dial = group(tower, 'LevelGauge', 0, 0.928, 1.086);
  surround(dial,m.ivory,0,1.457,[[-0.16,1.053,2.91,0.21],[0.162,1.053,2.91,0.21],
    [0.209,0.975,2.833,0.184]],'GaugeHousing');
  surround(dial,m.navy,0,1.457,[[0.201,0.683,2.504,0.147],[0.244,0.649,2.468,0.132]],'GaugeBezel');
  surround(dial,m.dark,0,1.457,[[0.242,0.577,2.329,0.102],[0.255,0.557,2.304,0.094]],'GaugeWell');
  const cells = [];
  for (let i = 0; i < 6; i++) {
    const y = 0.392 + i * 0.36;
    box(dial,m.amber,0.407,0.304,0.073,0,y+0.163,0.282,0.026,'EmptyCell' + i);
    const bar = group(dial, 'Level' + (i+1), 0, y, 0.302);
    box(bar,m.glass,0.424,0.326,0.119,0,0.163,0,0.033,'OreIndicator');
    cells.push(bar);
  }
  return function moveDial(p, level, upperEdge) {
    const track = smooth(p,0.24,0.54);
    dial.position.y = Math.min(0.928, upperEdge - 0.016);
    dial.position.z = 0.61 + 0.476 * track;
    dial.scale.y = Math.max(0.008, (upperEdge - dial.position.y) / 2.914);
    const filled = level * smooth(p,0.769,1) * cells.length;
    for (let i = 0; i < cells.length; i++) {
      const f = T.MathUtils.clamp(filled-i,0,1);
      cells[i].scale.y = 0.012 + f*0.988;
      // Translate the empty lens inside its socket instead of leaving a bright sliver.
      cells[i].position.z = 0.17 + 0.132 * smooth(f,0,0.12);
    }
  };
}

function drum(tower, m) {
  const floor = group(tower, 'DrumFoundation');
  turned(floor,m.navy,[[0,1.34],[0.215,1.31],[0.29,1.24]],'Footing');
  const plinth = group(tower, 'DrumPlinth');
  turned(plinth,m.ivory,[[0,1.21],[0.194,1.21],[0.236,1.143]],'BottomBand');
  turned(plinth,m.navy,[[0.203,1.134],[0.465,1.134]],'BaseGasket');
  const courses = [];
  for (let i = 0; i < 3; i++) {
    const body = group(tower,'StorageStage' + i);
    const collar = group(tower,'StageCollar' + i);
    const r = 1.103 - 0.016*i;
    const h = [0.785,0.828,0.902][i];
    turned(body,m.team,[[0,r-0.017],[0.036,r],[h-0.03,r],[h,r-0.014]],'EnamelTank');
    turned(collar,m.ivory,[[0,1.163],[0.033,1.206],[0.215,1.206],
      [0.254,1.163]],'RetainingBand');
    if (i === 2) {
      slashes(body, m, 0.168, 0.742, r, r, 0.73, 16, 1.086);
      slashes(body, m, 0.168, 0.742, r, r, 0.73, 16, -1.086);
    }
    courses.push({body,collar,h});
  }

  const crown = group(tower,'PressureCrown');
  turned(crown,m.navy,[[-0.043,1.048],[0.036,1.047],[0.261,0.82]],'CollarSeal');
  const rotor = group(crown,'CrownLamps');
  for (let i = 0; i < 6; i++) {
    const lamp = group(rotor, 'FlowPort' + i);
    lamp.rotation.y = i*TAU/6;
    const glass = group(lamp,'Port',0,0.133,0.95);
    glass.rotation.x = -0.753;
    box(glass,m.dark,0.474,0.26,0.113,0,0,0,0.022,'PortFrame');
    box(glass,m.glass,0.35,0.177,0.091,0,0,0.047,0.019,'PortWindow');
  }
  turned(crown,m.ivory,[[0.238,0.725],[0.341,0.713],[0.448,0.578]],'LockRing',10);
  turned(crown,m.navy,[[0.435,0.411],[0.465,0.386]],'LidSeal',10);
  turned(crown,m.glass,[[0.458,0.316],[0.493,0.272]],'LidWindow',12);

  return function deployDrum(p, phase, activity) {
    floor.scale.y = 0.55 + 0.45*smooth(p,0,0.149);
    plinth.position.y = 0.041 + 0.2*smooth(p,0.065,0.182);
    plinth.scale.y = 0.014 + 0.986*smooth(p,0.087,0.33);
    let top = plinth.position.y + 0.445*plinth.scale.y;
    courses.forEach(({body,collar,h},i) => {
      const start = 0.19 + i*0.194;
      const lift = smooth(p,start,start+0.247);
      body.position.y = top;
      body.scale.y = 0.005 + 0.995*lift;
      top += (h - 0.014)*body.scale.y;
      collar.position.y = top;
      collar.scale.y = 0.012 + 0.988*smooth(p,start-0.043,start+0.092);
      top += 0.253*collar.scale.y;
    });
    crown.position.y = top;
    crown.scale.y = 0.037 + 0.963*smooth(p,0.656,0.899);
    rotor.rotation.y = (1-smooth(p,0.669,0.926))*Math.PI/3 + (0.22*Math.sin(phase))*activity;
    return top;
  };
}

function pumpHouse(root,m) {
  const house = group(root, 'PumpSkid');
  casing(house,m.navy,0,-0.21,[[0,1.723,2.523,0.225],[0.221,1.662,2.454,0.211],
    [0.291,1.55,2.363,0.19]],'ServiceFoundation');
  casing(house,m.navy,0.245,0.953,[[0,1.052,0.716,0.137],
    [0.213,0.988,0.707,0.127],[0.254,0.93,0.686,0.105]],'Doorstep');
  for (const s of [-1,1])
    casing(house,m.navy,0.245+s*0.36,1.343,[[0,0.249,0.446,0.031],
      [0.225,0.222,0.406,0.042]],'StairEnd');
  box(house,m.ivory,0.497,0.13,0.325,0.245,0.065,1.405,0.016,'LowerStep');
  box(house,m.sand,0.496,0.133,0.268,0.245,0.181,1.33,0.016,'UpperStep');
  const shell = group(house,'ServiceCabin',0,0.246,0);
  casing(shell,m.ivory,0,-0.311,[[0,1.536,2.117,0.164],[0.929,1.536,2.117,0.164],
    [1.146,1.348,1.902,0.134]],'Annex');
  const sideWindow = group(shell,'PumpWindow',0.766,0.511,-0.334);
  sideWindow.rotation.y = Math.PI/2;
  box(sideWindow,m.sand,1.133,0.512,0.049,0,0,0,0.024,'WindowReveal');
  box(sideWindow,m.navy,1.018,0.42,0.064,0,0,0.019,0.031,'WindowFrame');
  for (const sign of [-1,1])
    box(sideWindow,m.glass,0.408,0.275,0.057,sign*0.233,0,0.049,0.015,'AmberPane');
  surround(shell,m.ivory,0.245,0.419,[[0.54,0.83,0.879,0.143],
    [1.207,0.83,0.879,0.143],[1.264,0.763,0.842,0.108]],'ServicePorch');
  box(shell,m.navy,0.528,0.713,0.088,0.245,0.328,1.261,0.041,'ServiceFrame');
  box(shell,m.glass,0.332,0.579,0.082,0.245,0.28,1.285,0.038,'ServiceDoor');
  for (let i = 0; i < 3; i++) {
    box(shell,m.navy,0.708,0.098,0.073,-0.048,0.265 + i*0.171,-1.367,0.019,'RearVent');
  }

  const roof = group(house,'PumpRoof');
  const shutters = [];
  for (const side of [-1,1]) {
    const lid = group(roof,side < 0 ? 'InnerShutter' : 'OuterShutter',side*0.667,0,0);
    shutters.push(lid);
    casing(lid,m.team,-side*0.331,-0.146,[[0,0.658,1.789,0.033],
      [0.184,0.658,1.709,0.052],[0.232,0.594,1.616,0.04]],'EngineCover');
    box(lid,m.navy,0.382,0.092,1.041,-side*0.31,0.265,-0.163,0.036,'Exhaust');
    for (let j = 0; j < 4; j++)
      box(lid,m.dark,0.246,0.042,0.124,-side*0.31,0.311,0.19-j*0.232,0.014,'VentSlot');
  }
  const aerial = group(roof,'Antenna',-0.396,0.015,-1.105);
  casing(aerial,m.ivory,0,0,[[0,0.657,0.806,0.095],[0.372,0.553,0.672,0.082],
    [0.445,0.431,0.528,0.049]],'AerialBase');
  turned(aerial,m.navy,[[0.42,0.132],[0.634,0.132],[0.672,0.088]],'Socket',10);
  const mast = group(aerial,'AerialSlide',0,0.661,0);
  turned(mast,m.navy,[[0,0.065],[0.529,0.056]],'AerialRod',10);
  turned(mast,m.gold,[[0.511,0.07],[0.704,0.07],[0.731,0.057]],'AerialCap',10);

  return function deployHouse(p) {
    const slide = smooth(p,0.028,0.273);
    const lift = smooth(p,0.159,0.439);
    house.position.x = -0.246 + 1.441*slide;
    house.scale.x = 0.28 + 0.72*slide;
    house.scale.y = 0.38 + 0.62*slide;
    house.scale.z = 0.475 + 0.525*slide;
    shell.scale.y = 0.005 + 0.995*lift;
    roof.position.y = 0.229 + 1.14*shell.scale.y;
    roof.scale.y = 0.012 + 0.988*smooth(p,0.386,0.558);
    const lock = smooth(p,0.376,0.621);
    shutters[0].rotation.z = 1.12*(1-lock);
    shutters[1].rotation.z = -1.12*(1-lock);
    mast.scale.y = 0.022 + 0.978*smooth(p,0.686,0.929);
  };
}

function transfer(root,m) {
  const frame = group(root,'PumpConnection',0.146,0,0.686);
  casing(frame,m.ivory,0,0,[[0.202,0.298,0.639,0.076],[1.122,0.291,0.624,0.076],
    [1.311,0.248,0.45,0.064]],'FeedManifold');
  const hoses = [];
  for (const y of [0.543,0.972]) {
    const link = group(frame,'PumpLink',0.112,y,0);
    link.rotation.z = -Math.PI/2;
    turned(link,m.dark,[[-0.05,0.241],[0.036,0.241],[0.091,0.209]],'PipeFlange',12);
    const ram = group(link,'Coupler');
    turned(ram,m.navy,[[0.048,0.165],[0.865,0.165]],'FeedTube',12);
    turned(ram,m.gold,[[0.326,0.186],[0.346,0.202],[0.482,0.202],[0.509,0.183]],'Clamp',12);
    turned(ram,m.dark,[[0.772,0.201],[0.86,0.201]],'ServiceFlange',12);
    hoses.push(ram);
  }
  return function extend(p) {
    frame.position.x = -0.584 + 0.73*smooth(p,0.02,0.299);
    frame.scale.y = 0.065 + 0.935*smooth(p,0.221,0.487);
    hoses[0].scale.y = 0.068 + 0.932*smooth(p,0.383,0.568);
    hoses[1].scale.y = 0.068 + 0.932*smooth(p,0.443,0.633);
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Silo';
  const tower = group(root,'Storage',TOWER_X,0,TOWER_Z);
  const feet = stabilizers(tower,m);
  const raiseDrum = drum(tower,m);
  const readout = gauge(tower,m);
  const cabin = pumpHouse(root,m);
  const pump = transfer(root,m);
  let fill = null;
  // Games can supply storage / capacity directly. Null restores the six-second demo cycle.
  function setFill(value) {
    fill = Number.isFinite(value) ? T.MathUtils.clamp(value,0,1) : null;
  }
  function update(t,build = 1,motion = 1) {
    const p = T.MathUtils.clamp(build,0,1);
    const activity = T.MathUtils.clamp(motion,0,1)*smooth(p,0.91,1);
    const cycle = t/6 - Math.floor(t/6);
    const phase = TAU * cycle;
    // Top off, discharge and refill. All six bars travel in the exported loop.
    const demo = smooth(cycle,0,0.164) - 6*smooth(cycle,0.234,0.527)
      + 5*smooth(cycle,0.621,1);
    const level = fill ?? (5 + activity*demo)/6;
    feet(p);
    const top = raiseDrum(p,phase,activity);
    readout(p,level,top);
    cabin(p);
    pump(p);
  }
  update(0,1,1);
  return {root,update,setFill};
}
