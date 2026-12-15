import * as T from 'three';
import { group } from '../kit.js';

// A six-wheel carrier. Bake each rigid piece into one indexed mesh per palette
// slot, leaving the wheels, suspension, loading doors, hatch and aerial free.
const TAU = 2 * Math.PI;
const AXLES = [1.095, -0.142, -1.379];
const HALF_TRACK = 1.065;
const TYRE_R = 0.572;
const BLOCK_COUNT = 14;
const CARRIER_LIFT = .055;
const SIDES = [-1, 1];

// Horizontal octagon, counter-clockwise seen from above. Independent front
// and rear corner cuts let the same sections form the cab and bumper.
export function plan(y, w, front, back, fc, bc = fc) {
  return [
    [-w + fc,y,front], [w - fc,y,front], [w,y,front - fc], [w,y,back + bc],
    [w - bc,y,back], [-w + bc,y,back], [-w,y,back + bc], [-w,y,front - fc],
  ];
}

export function batch(parent) {
  const bins = new Map();
  const v = new T.Vector3();
  const a = new T.Vector3();
  const b = new T.Vector3();

  function face(mat, poly, reverse = false, triangles, normalX) {
    if (reverse) poly = poly.slice().reverse();
    let bin = bins.get(mat);
    if (!bin) {
      bin = { p: [], n: [], i: [] };
      bins.set(mat, bin);
    }
    const base = bin.p.length / 3;
    v.fromArray(poly[0]);
    a.fromArray(poly[1]).sub(v);
    b.fromArray(poly[2]).sub(v);
    if (normalX) a.set(normalX,0,0);
    else a.cross(b).normalize();
    for (const point of poly) {
      bin.p.push(...point);
      bin.n.push(a.x, a.y, a.z);
    }
    if (triangles) {
      for (const [x,y,z] of triangles) bin.i.push(base+x, base+y, base+z);
    } else {
      for (let i = 2; i < poly.length; i++) bin.i.push(base, base + i - 1, base + i);
    }
  }

  function bridge(mat, low, high, reverse = false) {
    for (let i = 0; i < low.length; i++) {
      const j = (i + 1) % low.length;
      face(mat, [low[i],low[j],high[j],high[i]], reverse);
    }
  }

  function loft(mat, sections) {
    face(mat, sections[0], true);
    for (let i = 1; i < sections.length; i++) bridge(mat, sections[i-1], sections[i]);
    face(mat, sections.at(-1));
  }

  // Sweep a side elevation, potentially concave at the wheel cutouts, in X.
  function side(mat, left, right, zy, inset, chamfer=0) {
    const contour = (inset || zy).map(([z,y]) => new T.Vector2(y,z));
    const reverse = T.ShapeUtils.isClockWise(contour);
    if (reverse) contour.reverse();
    const triangles = T.ShapeUtils.triangulateShape(contour, []);
    const first = contour.map(p => [left, p.x, p.y]);
    const last = contour.map(p => [right, p.x, p.y]);
    face(mat, first, false, triangles.map(([i,j,k]) => [i,k,j]), -1);
    if (inset) {
      const rim = x => (reverse ? [...zy].reverse() : zy).map(([z,y])=>[x,y,z]);
      const l = rim(left+chamfer), r = rim(right-chamfer);
      bridge(mat,first,l);
      bridge(mat,l,r);
      bridge(mat,r,last);
    } else bridge(mat, first, last);
    face(mat, last, false, triangles, 1);
  }

  function block(mat, x,y,z, width,height,depth, cut = 0) {
    const hw = width/2, hh = height/2, hd = depth/2;
    const c = Math.min(cut, hw*.92, hh*.92, hd*.92);
    const row = (h,r) => plan(y+h, hw-r, z+hd-r, z-hd+r, c - r)
      .map(([u,v,w]) => [x+u,v,w]);
    if (c) loft(mat,[row(-hh,c*.8),row(-hh+c,0),row(hh-c,0),row(hh,c*.8)]);
    else loft(mat,[-hh,hh].map(h => [
      [x-hw,y+h,z+hd],[x+hw,y+h,z+hd],[x+hw,y+h,z-hd],[x-hw,y+h,z-hd],
    ]));
  }

  function bake() {
    for (const [mat,bin] of bins) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(bin.p, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(bin.n, 3));
      geo.setIndex(bin.i);
      const mesh = new T.Mesh(geo,mat);
      mesh.name = parent.name + '_' + mat.name;
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    }
  }
  return {face, bridge, loft, side, block, bake};
}

function wheelTemplate(m) {
  const wheel = new T.Group();
  wheel.name = 'Roll';
  const g = batch(wheel);
  const n = 24;
  function ring(x,r) {
    return Array.from({ length:n }, (_,i) => {
      const u = TAU * i / n;
      return [x, Math.cos(u) * r, Math.sin(u) * r];
    });
  }
  function rim(mat,profile) {
    for (let i=1; i<profile.length; i++) {
      g.bridge(mat, ring(...profile[i-1]), ring(...profile[i]));
    }
  }
  // Chunky continuous sidewall and broad tread blocks with visible grooves.
  g.face(m.rubber, ring(-.226,.443), true);
  rim(m.rubber, [[-.226,.443],[-.197,.522],[.192,.522],[.224,.484],[.227,.351]]);
  rim(m.dark, [[.227,.351],[.209,.324],[.209,.312]]);
  rim(m.team, [[.209,.312],[.232,.294],[.232,.218],[.214,.2]]);
  rim(m.teamDark, [[.214,.2],[.183,.2],[.183,.108]]);
  rim(m.gold, [[.183,.124],[.233,.124],[.252,.102]]);
  g.face(m.gold, ring(.252,.102));
  const count = BLOCK_COUNT;
  for (let i=0; i<count; i++) {
    const angle = TAU * i / count;
    const section = (x,r,span) => {
      const pt = (u,d) => [x, Math.cos(u)*d, Math.sin(u)*d];
      return [
        pt(angle-span,.489),pt(angle-span,r),
        pt(angle+span,r),pt(angle+span,.489),
      ];
    };
    g.loft(m.navy, [
      section(-.232,.528,.192),section(-.179,TYRE_R,.208),
      section(.179,TYRE_R,.208),section(.232,.528,.192),
    ]);
  }
  g.bake();
  return wheel;
}

// The field ambulance and carrier share the same wheel family. Build once,
// clone the rigid geometry, and compensate for each faceted contact edge.
export function wheelRig(root, m, axles=AXLES, halfTrack=HALF_TRACK, radius=TYRE_R) {
  const wheel = wheelTemplate(m);
  wheel.scale.setScalar(radius/TYRE_R);
  const wheels = [];
  for (const s of SIDES) {
    axles.forEach((z,i) => {
      const id = (s<0 ? 'L' : 'R') + (i+1);
      const pivot = group(root,'Steering_'+id,s*halfTrack,radius,z);
      const roll = wheel.clone();
      roll.name = 'Roll_'+id;
      for (const child of roll.children) child.name += '_' + id;
      pivot.add(roll);
      wheels.push({pivot,roll,s,i});
    });
  }
  return (angle,steering) => {
    const edge = Math.PI / BLOCK_COUNT - Math.abs((Math.abs(angle) % (TAU/BLOCK_COUNT)) - Math.PI/BLOCK_COUNT);
    const height = radius * Math.cos(edge - .208);
    for (const {pivot,roll,s,i} of wheels) {
      pivot.position.y = height;
      pivot.rotation.y = (s<0 ? Math.PI : 0) + steering * (i===0 ? 1 : i===1 ? 0 : -.26);
      roll.rotation.x = s * angle;
    }
  };
}

function chassis(g,m) {
  g.block(m.dark,0,.76,.065,1.48,.604,3.515,.125);
  g.block(m.navy,0,.531,-.073,1.06,.216,3.59,.067);
  for (const z of AXLES) g.block(m.steel,0,TYRE_R,z,2.01,.172,.177,.034);

  // Front impact bar and chamfered grille, with two recessed sockets.
  g.loft(m.navy, [
    plan(.473,.953,2.072,1.729,.105,.051),
    plan(.534,1.023,2.137,1.68,.13,.062),
    plan(.799,1.023,2.137,1.68,.13,.062),
    plan(.853,.985,2.102,1.68,.109,.064),
  ]);
  g.block(m.dark,0,.869,2.061,.704,.756,.145,.052);
  g.block(m.navy,0,.898,2.11,.678,.673,.103,.046);
  g.block(m.dark,0,.797,2.151,.546,.533,.064,.026);
  g.block(m.navy,0,.738,2.193,.13,.346,.09,.018);
  g.block(m.navy,0,.546,2.197,.659,.104,.092,.018);
  g.block(m.navy,0,.926,2.197,.659,.117,.092,.018);
  for (const s of SIDES) {
    g.block(m.navy,s*.273,.741,2.197,.113,.349,.092,.017);
    g.block(m.gold,s*.511,.65,2.158,.194,.346,.164,.032);
    g.block(m.navy,s*.663,1.01,2.067,.368,.195,.062,.033);
    g.block(m.amber,s*.663,1.01,2.098,.31,.148,.032,.014);
    g.block(m.glass,s*.663,1.01,2.114,.275,.121,.026,.012);
  }

  // Lower cab flares above the first axle. The side profile also defines
  // the hood plane. Keep a small dark recess under each extended wheel arch.
  g.side(m.ivory,-.951,.951,[
    [2.059,.809],[2.059,1.133],[1.975,1.215],[1.489,1.404],
    [.591,1.404],[.591,1.205],[1.401,1.205],[1.688,.84],
  ], [
    [2.014,.83],[2.014,1.115],[1.949,1.152],[1.474,1.342],
    [.609,1.342],[.609,1.229],[1.424,1.229],[1.716,.86],
  ], .065);
  g.side(m.steel,-.267,.267,[[1.791,1.28],[1.791,1.295],[1.524,1.399],[1.524,1.378]]);
  for (const s of SIDES) {
    const edge = s * .971, inner = s * .716;
    g.side(m.navy,Math.min(inner,edge), Math.max(inner,edge), [
      [1.738,.848],[1.691,.808],[1.404,1.154],[.83,1.154],[.709,1.073],
      [.222,1.073],[.088,1.154],[-.432,1.154],[-.555,1.049],
      [-.939,1.049],[-1.09,1.154],[-1.654,1.154],[-1.887,.946],
      [-2.01,.946],[-2.01,1.233],[1.408,1.233],
    ]);
  }
}

function canopy(g,m) {
  // The windshield and corner glass sit on a continuous, sloping navy gasket.
  const low = plan(1.377,.937,1.566,.65,.375,.072);
  const high = plan(1.853,.898,1.257,.641,.34,.07);
  g.loft(m.navy,[low,high]);
  const window = (i,sideMargin) => {
    const j = (i+1) % low.length;
    const at = (u,v) => {
      const point = low[i].map((a,k) =>
        T.MathUtils.lerp(T.MathUtils.lerp(a,low[j][k],u),
          T.MathUtils.lerp(high[i][k],high[j][k],u), v));
      point[0] += (i===1 ? 1 : i===7 ? -1 : 0)*.008;
      point[2] += .008;
      return point;
    };
    const l = sideMargin, r = 1-l;
    g.face(m.glass,[at(l,.074),at(r,.074),at(r,.927),at(l,.927)]);
    if (i===0) {
      const shine = (u,v) => { const p = at(u,v); p[2] += .004; return p; };
      g.face(m.oreLight,[shine(.286,.076),shine(.492,.076),shine(.736,.925),shine(.53,.925)]);
    }
  };
  window(0,.028); window(1,.058); window(7,.058);
  g.loft(m.ivory, [
    plan(1.822,.942,1.312,.655,.338,.076),
    plan(1.903,.957,1.343,.647,.317,.084),
    plan(1.97,.91,1.287,.683,.325,.065),
  ]);
  for (const s of SIDES) {
    g.block(m.navy,s*.896,1.654,.872,.232,.547,.312,.064);
    g.block(m.ivory,s*.908,1.76,1.002,.235,.356,.255,.049);
    g.block(m.navy,s*.913,1.496,1.021,.207,.217,.21,.037);
    g.block(m.navy,s*.627,2.004,1.263,.402,.242,.263,.055);
    g.block(m.amber,s*.627,2.004,1.386,.304,.166,.046,.022);
    g.block(m.glass,s*.627,2.004,1.41,.262,.128,.031,.014);
  }
}

function cabin(g,m) {
  g.block(m.navy,0,1.562,-.428,1.893,.866,2.374,.06);
  for (const s of SIDES) {
    // Mirrored chamfered passenger panels, hinges and framed amber glass.
    g.block(m.sand,s*.815,1.564,-.677,.248,.836,2.645,.053);
    for (const z of [.261,-.573,-1.407]) {
      g.block(m.ivory,s*.984,1.583,z,.173,.857,.817,.079);
      g.block(m.navy,s*1.071,1.747,z,.034,.229,.448,.016);
      g.block(m.amber,s*1.089,1.747,z,.016,.178,.394,.007);
      g.block(m.glass,s*1.098,1.747,z,.015,.145,.36,.006);
      g.block(m.navy,s*1.07,1.402,z+.398,.084,.224,.133,.024);
    }
    g.block(m.sand,s*1.071,1.442,-1.655,.03,.186,.034,.009);
    g.block(m.ivory,s*.87,1.558,-1.917,.314,.774,.273,.061);
    g.block(m.sand,s*1.027,1.544,-1.936,.023,.233,.032,.006);
    g.block(m.navy,s*.973,2.038,-.594,.074,.177,1.199,.022);
    for (const z of [.287,-1.365]) {
      g.block(m.navy,s*1.011,2.086,z,.108,.2,.695,.039);
      g.block(m.amber,s*1.065,2.087,z,.031,.134,.55,.012);
      g.block(m.glass,s*1.082,2.087,z,.016,.107,.513,.007);
    }
  }

  // Three sections of armour, separated by narrow recessed seams.
  g.loft(m.teamDark, [
    plan(1.937,.978,1.154,-2.015,.123,.09),
    plan(2.057,.978,.935,-2.015,.113,.09),
    plan(2.219,.827,.61,-1.937,.041,.065),
  ]);
  g.loft(m.team, [
    plan(1.942,.991,1.261,.332,.114,.029),
    plan(2.036,1.004,1.233,.332,.12,.029),
    plan(2.228,.844,.69,.332,.093,.016),
  ]);
  for (const [front,back] of [[.317,-.526],[-.542,-1.375],[-1.391,-1.899]]) {
    g.loft(m.team,[
      plan(1.942,1.003,front,back,.023),
      plan(2.077,1.003,front,back,.023),
      plan(2.228,.844,front,back,.017),
    ]);
  }
  for (const x of [-.157,.059]) {
    const mark = (x,z) => [x,2.234-(z-.69)*(.192/.543),z];
    g.face(m.white,[mark(x,1.174),mark(x+.146,1.174),mark(x+.23,.776),mark(x+.084,.776)]);
  }
  g.loft(m.ivory, [
    plan(1.932,.997,-1.91,-2.067,.037),
    plan(2.067,.997,-1.91,-2.067,.037),
    plan(2.215,.837,-1.91,-2.023,.029),
  ]);

  // High air exchanger with a golden intake, three recessed roof louvres
  // and a separate rear hatch with a properly framed dark opening.
  g.block(m.navy,0,2.233,-.293,.981,.112,1.09,.05);
  g.loft(m.ivory, [
    plan(2.243,.395,.299,-.806,.069),
    plan(2.443,.327,.176,-.722,.054),
    plan(2.474,.281,.129,-.68,.044),
  ]);
  const grille = (x,y,d) => [x,y,.299-.615*(y-2.243)+d];
  for (const [mat,width,a,b,d] of [[m.navy,.255,2.266,2.402,.008],[m.glass,.207,2.291,2.371,.015]]) {
    g.face(mat,[grille(-width,a,d),grille(width,a,d),grille(width,b,d),grille(-width,b,d)]);
  }
  g.block(m.steel,0,2.48,-.263,.409,.033,.518,.013);
  for (const z of [-.111,-.263,-.415]) g.block(m.dark,0,2.501,z,.309,.022,.085,.009);
  g.block(m.teamDark,0,2.231,-1.345,.932,.111,.802,.042);
  g.block(m.sand,0,2.296,-1.341,.829,.098,.712,.043);
  g.block(m.dark,0,2.348,-1.34,.647,.024,.555,.01);
  g.block(m.navy,.727,2.332,-1.917,.159,.248,.157,.022);
}

function rearBay(g,m) {
  // An actual recessed bay stays inside the chassis as its twin leaves part.
  g.block(m.dark,0,1.407,-1.658,1.517,1.18,.172,.041);
  g.block(m.navy,0,.935,-1.807,1.43,.183,.481,.049);
  g.block(m.navy,0,1.986,-1.918,1.402,.158,.386,.05);
  g.block(m.gold,0,1.85,-1.822,.461,.06,.065,.015);
  for (const s of SIDES) {
    g.block(m.navy,s*.714,1.456,-1.85,.172,1.141,.459,.046);
    g.block(m.steel,s*.435,1.281,-1.77,.26,.417,.103,.034);
    g.block(m.teamDark,s*.407,1.51,-1.767,.29,.358,.132,.055);
    g.block(m.gold,s*.583,1.461,-1.889,.052,.724,.057,.014);
    g.block(m.navy,s*.894,1.432,-2.045,.209,.511,.107,.045);
    g.block(m.red,s*.894,1.511,-2.103,.123,.176,.049,.019);
    g.block(m.glass,s*.894,1.336,-2.1,.123,.085,.04,.014);
    g.block(m.navy,s*.684,.901,-2.027,.367,.2,.184,.039);
    g.block(m.gold,s*.684,.887,-2.12,.162,.133,.045,.017);
  }
  g.block(m.navy,0,.813,-1.988,1.296,.196,.151,.04);
  g.block(m.steel,0,.76,-2.061,1.033,.089,.132,.021);
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'APC';
  const body = group(root,'CarrierSuspension');
  const g = batch(body);
  chassis(g,m);
  canopy(g,m);
  cabin(g,m);
  rearBay(g,m);
  g.bake();

  const drive = wheelRig(root,m);
  const aerial = group(body,'FlexAerial',.727,2.44,-1.917);
  const mast = batch(aerial);
  mast.block(m.navy,0,.19,0,.072,.41,.072,.018);
  mast.block(m.gold,0,.426,0,.083,.139,.083,.014);
  mast.bake();

  const hatch = group(body,'VentHatch',0,2.343,-1.642);
  const lid = batch(hatch);
  lid.loft(m.navy, [
    plan(.001,.335,.606,-.008,.057),
    plan(.15,.286,.558,.041,.038),
    plan(.169,.25,.521,.079,.028),
  ]);
  lid.bake();

  const shutters = SIDES.map(s => {
    const door = group(body, s<0 ? 'BayDoor_L' : 'BayDoor_R');
    const panel = batch(door);
    panel.block(m.ivory,0,0,0,.632,.954,.106,.048);
    panel.block(m.navy,0,.226,-.058,.401,.195,.041,.018);
    panel.block(m.glass,0,.226,-.081,.322,.131,.032,.014);
    panel.block(m.steel,-s*.216,-.067,-.062,.061,.171,.045,.015);
    panel.block(m.team,0,-.348,-.046,.567,.133,.038,.016);
    panel.bake();
    return {door,s};
  });

  // Six-second loop: pull out, bank gently, brake, open the bay and close.
  // Integrate a trapezoidal speed curve to avoid skating as the doors part.
  function update(t, build=1, motion=1) {
    const u = T.MathUtils.euclideanModulo(t,6);
    const active = T.MathUtils.clamp(motion,0,1);
    const ease = (a,b) => T.MathUtils.smootherstep(u,a,b);
    const speed = active * (ease(0,.6)-ease(3.02,3.62));
    const distance = (u<.6 ? u*u/1.2 : u<3.02 ? u-.3 :
      u<3.62 ? 3.02-(3.62-u)**2/1.2 : 3.02) / 3.02;
    const steering = .106 * Math.sin(TAU * u/3.62) * speed;
    drive(TAU * 3 * distance * active,steering);
    const sway = Math.sin(TAU * u * 2);
    const brake = ease(2.98,3.48)-ease(3.48,3.93);
    body.position.y = CARRIER_LIFT + speed * (.011 + .011*sway) - active*.013*brake;
    body.rotation.x = .004*sway*speed + active*(.014*brake-.009*(ease(0,.32)-ease(.32,.79)));
    body.rotation.z = .109 * steering;
    aerial.rotation.x = -.105*speed + .054*sway*speed + active*.141*brake;
    aerial.rotation.z = -.77*steering;
    hatch.rotation.x = -.48 * active * (ease(3.53,4.31)-ease(4.97,5.67));
    const slide = active * (ease(3.89,4.48)-ease(5.04,5.63));
    const release = Math.min(active*4,1) * (ease(3.6,3.89)-ease(5.63,5.92));
    for (const {door,s} of shutters) {
      door.position.set(s*(.325+.494*slide),1.461,-2.055-.16*release);
    }
  }
  update(0);
  return {root,update};
}
