import * as T from 'three';
import { box, group } from '../kit.js';
import { casing, panels } from '../refineryGeometry.js';

const TAU = Math.PI * 2;
const FLAT = Math.sqrt(3) * 0.5;
const smooth = T.MathUtils.smoothstep;

// Extrude along +Z, so the six-sided apertures are open towards the launch apron.
function hex(parent, material, profile, name, caps = true) {
  const rows = profile.map(([z,r]) => Array.from({length:6},(_,i) => [
    Math.cos(i*TAU/6)*r, Math.sin(i*TAU/6)*r, z
  ]));
  return panels(parent, material, rows, name, true, caps);
}

function launchPort(parent, m, id) {
  const port = group(parent,'LaunchPort'+id);
  hex(port,m.ivory,[[0.985,0.794],[1.103,0.841],[1.488,0.841],
    [1.547,0.791],[1.547,0.69],[1.504,0.65],[0.989,0.65],[0.985,0.794]],'CeramicCollar',false);
  hex(port,m.navy,[[0.979,0.659],[1.494,0.659],[1.529,0.628],[1.529,0.56],
    [1.474,0.543],[0.979,0.543],[0.979,0.659]],'BaySeal',false);
  hex(port,m.amber,[[0.18,0.569],[1.482,0.569],[1.482,0.541],[0.18,0.541],
    [0.18,0.569]],'LaunchTunnel',false);
  hex(port,m.dark,[[0.154,0.546],[0.211,0.546]],'RearBulkhead');
  hex(port,m.amber,[[0.203,0.468],[0.237,0.459]],'RearLight');

  // Six rigid triangular leaves fold back into the walls. The rails retreat
  // before closure, leaving room for the lowest leaf to sweep across the floor.
  const leaves = [];
  for (let i=0;i<6;i++) {
    const mount = group(port,'IrisMount'+id+'_'+i,0,0,1.404);
    mount.rotation.z = i*TAU/6;
    const hinge = group(mount,'IrisLeaf'+id+'_'+i,0,0.467,0);
    const rows = [-0.012,0.012].map(z=>[
      [-0.267,0,z],[0,-0.462,z],[0.267,0,z]
    ]);
    panels(hinge,m.navy,rows,'Shutter');
    const ridge = [0.01,0.02].map(z=>[
      [-0.23,-0.018,z],[0,-0.417,z],[0.23,-0.018,z]
    ]);
    panels(hinge,m.gold,ridge,'ShutterPlate');
    leaves.push(hinge);
  }
  for (const i of [0,2,4]) {
    const mount = group(port,'GuideLamp'+id+'_'+i,0,0,1.467);
    mount.rotation.z = i * TAU/6;
    box(mount,m.amber,0.51,0.083,0.092,0,0.434,0,0.012,'LampCasing');
    box(mount,m.glass,0.441,0.073,0.093,0,0.396,0.018,0.017,'GuideLight');
  }
  const tray = group(port,'LaunchRail'+id,0,-0.413,1.136);
  box(tray,m.gold,0.538,0.06,0.64,0,0,0,0.017,'LaunchTray');
  for (let i=-1;i<=1;i++)
    box(tray,m.light,0.084,0.012,0.508,0.153*i,0.033,-0.011,0.004,'LaunchStripe');

  return function deployPort(p, t, activity) {
    const lock = smooth(p,0.308+id*0.105,0.639+id*0.097);
    const open = smooth(p,0.638+id*0.083,0.808+id*0.076);
    const out = smooth(p,0.79+id*0.062,0.877+id*0.061);
    port.position.z = -0.587*(1-lock);
    port.rotation.z = (id===0 ? -1:1)*(1-lock)*Math.PI/3;
    const local = (t+6-id*2)%6;
    const retract = smooth(local,0,0.283) - smooth(local,0.998,1.36);
    const shut = smooth(local,0.304,0.568) - smooth(local,0.677,0.981);
    const launch = smooth(local,1.368,1.571) - smooth(local,1.618,1.997);
    tray.position.z = 0.362 + 0.774*out + (0.411*launch - 0.774*retract)*activity;
    for (const hinge of leaves) hinge.rotation.x = Math.PI/2 * open * (1-activity*shut);
  };
}

function chamber(root, m, id) {
  const upper = id===2;
  const side = id===0 ? -1 : 1;
  const carrier = group(root,'PodLift'+id);
  const core = group(carrier,'Pod'+id,0,upper ? 0.912 : 0.795,0);
  const back = upper ? -1.411 : -1.631;
  const z = upper ? 1.127 : 1.097;
  const radius = upper ? 1.168 : 1.036;
  // Open annular outer jacket with a continuous internal launch bore.
  hex(core,m.team,[[back,radius-0.072],[back+0.108,radius],[0.11,radius],
    [z,0.945],[z+0.074,0.884],[z+0.074,0.69],[back,0.69],[back,radius-0.072]],
  'EnamelCell',false);
  hex(core,m.navy,[[back-0.063,0.773],[back+0.018,0.802]],'RearVentSeal');
  hex(core,m.teamDark,[[back-0.106,0.629],[back-0.051,0.693]],'RearDamper');
  for (let j=-1;j<=1;j++)
    box(core,m.navy,0.74-Math.abs(j)*0.072,0.084,0.077,0,0.195*j,back-0.105,0.017,'RearLouver');
  if (upper) {
    const top = z0 => FLAT*T.MathUtils.lerp(radius,0.945,(z0-0.11)/(z-0.11))+0.009;
    for (const s of [-1,1]) {
      const rows = [1.014,0.273].map((z0,k)=>[-1,1].map(a=>[
        0.138*s + 0.092*a + (k===0 ? -0.096:0.096), top(z0), z0
      ]));
      panels(core,m.white,rows,'RoofStripe',false,false);
    }
    casing(core,m.ivory,0,-0.647,[[0.992,1.386,1.112,0.163],
      [1.183,1.221,0.988,0.139],[1.247,1.111,0.861,0.103]],'Crown');
    casing(core,m.navy,0,-0.647,[[1.225,0.841,0.632,0.073],
      [1.31,0.804,0.601,0.066],[1.344,0.734,0.535,0.056]],'ServiceHatch');
  }
  const animatePort = launchPort(core,m,id);

  return function lift(p, t, activity) {
    const up = smooth(p,0.16+id*0.16,0.513+id*0.166);
    carrier.position.x = upper ? 0 : side*(0.541+0.337*smooth(p,0.057,0.304));
    carrier.position.y = upper ? 0.146 + 1.464*smooth(p,0.248,0.566)
      : 0.098+0.226*smooth(p,0.057,0.238);
    carrier.scale.y = 0.009 + 0.991*up;
    animatePort(p,t,activity);
  };
}

function flank(root,m,s) {
  const name = s<0 ? 'Left' : 'Right';
  const outrigger = group(root,name+'Outrigger');
  casing(outrigger,m.navy,0,-0.109,[[0,1.505,3.283,0.412],[0.294,1.414,3.229,0.352],
    [0.417,1.262,3.079,0.301]],'WingBase');
  casing(outrigger,m.navy,-s*0.177,1.541,[[0,0.617,0.774,0.073],
    [0.323,0.533,0.657,0.063]],'Pylon');
  const skirt = group(outrigger,name+'LowerArmor');
  casing(skirt,m.ivory,s*0.15,-0.021,[[0,0.934,2.979,0.165],[0.651,0.808,2.833,0.142],
    [0.824,0.613,2.636,0.087]],'ArmoredWing');
  for (const j of [-1,1]) {
    const y = 0.383 + j*0.118;
    const slot = group(skirt,name+'SideDuct'+j,s*(0.618-y*0.096),y,-0.212);
    slot.rotation.z = s*0.096;
    box(slot,m.sand,0.045,0.176,1.356,0,0,0,0.021,'SideVentBevel');
    box(slot,m.navy,0.043,0.115,1.243,0.015*s,0,0,0.019,'SideVent');
    const front = group(skirt,name+'FrontDuct'+j,s*0.075,y,1.467-y*0.112);
    front.rotation.x = -0.111;
    box(front,m.sand,0.514,0.153,0.061,0,0,0,0.017,'FrontVentBevel');
    box(front,m.navy,0.455,0.098,0.045,0,0,0.025,0.012,'FrontVent');
  }

  const pilot = group(outrigger,name+'PilotLamp',-s*0.177,0,1.527);
  casing(pilot,m.ivory,0,0,[[0,0.465,0.572,0.066],[0.483,0.404,0.47,0.068,-0.046],
    [0.603,0.331,0.366,0.045,-0.065]],'GuidePedestal');
  const beacon = group(pilot,name+'Beacon',0,0.245,0.241);
  beacon.rotation.x = -0.187;
  box(beacon,m.navy,0.26,0.402,0.074,0,0,0,0.035,'LampFrame');
  box(beacon,m.glass,0.139,0.298,0.058,0,0,0.032,0.017,'ApronLight');

  const rise = group(outrigger,name+'CoolingColumn',-s*0.323,0,-0.342);
  // Channel the inner edge around the lower tunnels, then widen above their roofs.
  casing(rise,m.ivory,0,0,[[0,0.578,2.358,0.091,0,s*0.342],
    [0.462,0.569,2.305,0.092,0,s*0.338],[0.597,1.243,2.279,0.169],
    [1.182,1.227,2.214,0.176],
    [1.457,1.018,1.974,0.101]],'CoolingPod');
  box(rise,m.sand,0.041,0.56,1.14,s*0.625,0.671,-0.242,0.018,'PanelSeat');
  box(rise,m.steel,0.061,0.389,0.938,s*0.634,0.66,-0.242,0.019,'PumpPanel');
  const grille = group(rise,name+'Grille',s*0.008,1.433,0.01);
  casing(grille,m.navy,0,0,[[0,0.598,1.568,0.058],[0.176,0.526,1.465,0.049],
    [0.211,0.473,1.394,0.049]],'VentHousing');
  for (let i=0;i<4;i++)
    box(grille,m.dark,0.341,0.039,0.204,0,0.213,(i-1.5)*0.328,0.013,'CoolingVent');

  return function deployFlank(p) {
    const slide = smooth(p,0.008,0.208);
    const raise = smooth(p,0.095,0.37);
    outrigger.position.x = s*(0.925 + 0.864*slide);
    outrigger.scale.x = 0.16 + 0.84*slide;
    outrigger.scale.y = 0.332 + 0.668*slide;
    skirt.position.y = 0.217 + 0.186*slide;
    skirt.scale.y = 0.008 + 0.992*raise;
    pilot.position.y = 0.189 + 0.124*slide;
    pilot.scale.y = 0.011 + 0.989*raise;
    rise.position.y = skirt.position.y + 0.803*skirt.scale.y;
    rise.scale.y = 0.009 + 0.991*smooth(p,s===1 ? 0.341:0.287,s===1 ? 0.656:0.604);
    grille.scale.y = 0.01 + 0.99*smooth(p,0.539,0.765);
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Hive';
  const plate = group(root,'HiveFoundation');
  casing(plate,m.navy,0,-0.06,[[0,3.809,3.611,0.291],[0.303,3.735,3.461,0.226],
    [0.395,3.612,3.323,0.198]],'LandingBase');
  casing(plate,m.navy,0,1.656,[[0,1.058,0.759,0.091],[0.271,0.972,0.682,0.082],
    [0.346,0.842,0.569,0.067]],'CenterShoe');
  const column = group(root,'CentralSupport');
  casing(column,m.ivory,0,0.021,[[0,1.011,2.968,0.109],[0.784,0.389,2.916,0.068],
    [1.426,1.051,2.831,0.071]],'HoneycombWeb');
  const stop = group(root,'LandingStop',0,0,1.609);
  casing(stop,m.ivory,0,0,[[0,0.794,0.491,0.038],[0.144,0.715,0.464,0.036],
    [0.203,0.63,0.374,0.027]],'GuideBlock');
  const wings = [flank(root,m,-1),flank(root,m,1)];
  const cells = [0,1,2].map(i=>chamber(root,m,i));

  function update(t,build=1,motion=1) {
    const p = T.MathUtils.clamp(build,0,1);
    const localTime = t - 6*Math.floor(t/6);
    const activity = T.MathUtils.clamp(motion,0,1)*smooth(p,0.96,1);
    plate.scale.y = 0.479+0.521*smooth(p,0,0.21);
    column.position.y = 0.323*plate.scale.y;
    column.scale.y = 0.008+0.992*smooth(p,0.155,0.539);
    stop.position.y = 0.323*plate.scale.y;
    stop.scale.y = 0.004+0.996*smooth(p,0.268,0.519);
    for (const deploy of wings) deploy(p);
    for (const lift of cells) lift(p,localTime,activity);
  }
  update(0,1,1);
  return {root,update};
}
