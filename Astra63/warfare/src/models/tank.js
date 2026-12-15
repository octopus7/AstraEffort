import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { group, box, cylinder } from '../kit.js';

const TAU = 2 * Math.PI;
const sides = [-1, 1];

// Lofts let the hull change section while retaining the broad flat faces
// and clipped silhouette of the concept. Each section is [station, outline].
function loft(axis, sections) {
  const project = axis === 'x' ? (d,u,v) => [d,u,v] :
                  axis === 'y' ? (d,u,v) => [u,d,v] : (d,u,v) => [u,v,d];
  const cw = T.ShapeUtils.isClockWise(sections[0][1].map(([x,y]) => new T.Vector2(x,y)));
  const rings = sections.map(([d,shape]) => {
    const ring = shape.map(([u,v]) => project(d,u,v));
    return cw === (axis === 'y') ? ring : ring.reverse();
  });
  const data = [], count = rings[0].length;
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i-1], b = rings[i];
    for (let j = 0; j < count; j++) {
      const k = (j + 1) % count;
      data.push(...a[j], ...a[k], ...b[k], ...a[j], ...b[k], ...b[j]);
    }
  }
  for (const i of [0, rings.length - 1]) {
    const ring = rings[i];
    const cap = sections[i][1].map(([x,y]) => new T.Vector2(x,y));
    if (cw !== (axis === 'y')) cap.reverse();
    for (const [a,b,c] of T.ShapeUtils.triangulateShape(cap, [])) {
      if ((i === 0) !== (axis === 'y')) data.push(...ring[a], ...ring[c], ...ring[b]);
      else data.push(...ring[a], ...ring[b], ...ring[c]);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function part(parent, material, geometry, x=0, y=0, z=0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

function octagon(r, rear, front, cut) {
  return [
    [r-cut,rear], [r,rear+cut], [r,front-cut], [r-cut,front],
    [cut-r,front], [-r,front-cut], [-r,rear+cut], [cut-r,rear]
  ];
}

function shell(parent, mat, rows) {
  return part(parent, mat, loft('y', rows.map(([y,...shape]) => [y, octagon(...shape)])));
}

// Consolidate static pieces *within a joint*, so that articulation and
// recolouring remain independent. Never copy or bake the team's material.
function batch(joint) {
  const sets = new Map();
  for (const mesh of [...joint.children]) {
    if (!mesh.isMesh) continue;
    mesh.updateMatrix();
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    g.deleteAttribute('uv');
    g.applyMatrix4(mesh.matrix);
    if (!sets.has(mesh.material)) sets.set(mesh.material, []);
    sets.get(mesh.material).push(g);
    joint.remove(mesh);
  }
  for (const [mat, pieces] of sets) {
    const geometry = mergeVertices(mergeGeometries(pieces));
    const mesh = part(joint, mat, geometry);
    mesh.name = joint.name + '_' + mat.name;
    mesh.castShadow = mesh.receiveShadow = true;
  }
}

// Paired, split rubber pads. Both runs share a transform for every link.
function beltSpec(links,radius,wheelbase,offset,halfPad,thickness) {
  const travel = wheelbase*2 + TAU*radius;
  return {links,radius,wheelbase,offset,halfPad,thickness,travel,
    pitch:travel/links,axleY:radius+thickness};
}
const lightBelt = beltSpec(24,.369,2.32,.931,.134,.056);
const {links,axleY,wheelbase,pitch} = lightBelt;

function treadGeometry({pitch,offset,halfPad,thickness}) {
  const half = pitch * .494;
  const shoe = loft('y', [
    [-thickness,octagon(halfPad-.010,-half+.026, half-.026,.013)],
    [thickness-.012,octagon(halfPad,-half,half,.010)],
    [thickness,octagon(halfPad-.012,-half+.012,half-.012,.008)]
  ]);
  const pads = [];
  for (const x of sides) for (const inner of sides) {
    pads.push(shoe.clone().translate(x*offset + inner*(halfPad+.002),0,0));
  }
  return mergeVertices(mergeGeometries(pads));
}

function beltPose(mesh,distance,{travel,radius,wheelbase,pitch,axleY,thickness}) {
  const d = distance % travel, bend = Math.PI * radius;
  let z, angle;
  if (d < wheelbase) {
    angle = 0;
    z = d - wheelbase/2;
  } else if (d < wheelbase + bend) {
    angle = (d-wheelbase)/radius;
    z = wheelbase/2 + radius*Math.sin(angle);
  } else if (d < 2*wheelbase + bend) {
    angle = Math.PI;
    z = wheelbase*1.5 + bend - d;
  } else {
    angle = Math.PI + (d-2*wheelbase-bend)/radius;
    z = -wheelbase/2 + radius*Math.sin(angle);
  }
  // Roll the corners clear of the ground as each pad enters the curve.
  const c = Math.cos(angle), s = Math.abs(Math.sin(angle));
  const support = Math.max(thickness*Math.abs(c) + (pitch*.494-.012)*s, (thickness-.012)*Math.abs(c) + pitch*.494*s);
  mesh.position.set(0, Math.max(support, axleY + radius*c), z);
  mesh.rotation.x = angle;
}

function chassis(root, m) {
  const base = group(root,'Tank_Keel');
  box(base,m.dark,1.48,.52,2.85,0,.61,0,.10);
  const outline = [];
  for (const end of sides) {
    for (let i=0; i<=10; i++) {
      const a = i*Math.PI/10;
      outline.push([axleY + end*.387*Math.cos(a), end*(wheelbase/2 + .387*Math.sin(a))]);
    }
  }
  for (const side of sides) {
    const offset = side * .916;
    part(base,m.dark,loft('x', [[offset-.248,outline],[offset+.248,outline]]));
  }
  batch(base);

  const pair = new T.Group();
  pair.name = 'Tank_Roller';
  for (const side of sides) {
    const disk = (mat,r,depth,x) => {
      const wheel = cylinder(pair,mat,r,r,depth,side*x,0,0,16);
      wheel.rotation.z = Math.PI/2;
    };
    disk(m.rubber,.286,.130,1.119);
    disk(m.navy,.227,.045,1.172);
    disk(m.dark,.159,.032,1.185);
    disk(m.navy,.103,.016,1.199);
    box(pair,m.steel,.012,.033,.081,side*1.206,.187,0);
  }
  batch(pair);
  const wheels = [];
  for (let i=0;i<5;i++) {
    const roller = pair.clone();
    roller.name += '_' + i;
    roller.children.forEach(mesh => { mesh.name += '_' + i; });
    roller.position.set(0,axleY,(i-2)*wheelbase/4);
    root.add(roller);
    wheels.push(roller);
  }
  const pad = treadGeometry(lightBelt);
  const shoes = Array.from({length:links}, (_,i) => {
    const mesh=part(root,m.navy,pad);
    mesh.name = 'Tank_Belt_' + i;
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  });
  return { wheels, shoes };
}

// The inside of the skirt is hollow. At the nose the upper edge turns
// downward to form a short brow over the moving belt.
function skirt(parent,m,sign) {
  const section = ([z, top, bottom, width]) => {
    const inner = .593, ceiling = .895;
    return [z, [
      [inner,ceiling+.028], [inner,top-.05], [inner+.05,top],
      [width-.075,top], [width,top-.066], [width,bottom+.019],
      [width-.021,bottom], [1.216,bottom+.022],
      [1.216,ceiling-.043], [1.173,ceiling], [inner+.036,ceiling]
    ].map(([x,y]) => [sign*x,y])];
  };
  for (const rows of [
    [[-1.648,1.027,.738,1.256],[-1.352,1.265,.528,1.273],[-.981,1.278,.51,1.273]],
    [[-.969,1.279,.508,1.275],[.852,1.279,.508,1.275]],
    [[.864,1.278,.509,1.273],[1.232,1.251,.564,1.273],[1.397,1.171,.608,1.273],[1.581,1.042,.733,1.266],[1.597,1.018,.769,1.249]]
  ]) part(parent,m.team,loft('z',rows.map(section)));
  for (const z of [-.975,.858]) {
    part(parent,m.teamDark,loft('z',[
      section([z-.008,1.267,.519,1.262]),
      section([z+.008,1.267,.519,1.262])
    ]));
  }
}

// Two diagonal enamel strips. The same mark fits flat skirts and sloped
// upper panels. The x positions follow the inclination of the surface.
function insignia(parent,m,side,x0,x1,y0,y1,zCenter,w,slant) {
  for (const place of sides) {
    const z = zCenter + place*w*.735;
    const near = z+side*slant/2, far = z-side*slant/2;
    const strip = (y,x,k) => [y,[
      [side*(x-.006), k-w/2],[side*(x+.004), k-w/2],
      [side*(x+.004), k+w/2],[side*(x-.006), k+w/2]
    ]];
    part(parent,m.white,loft('y',[strip(y0,x0,near),strip(y1,x1,far)]));
  }
}

function bodywork(root,m) {
  const body=group(root,'Tank_SuspendedBody');
  shell(body,m.ivory,[
    [.610,.493,-1.318,1.414,.089],
    [1.043,.674,-1.571,1.666,.105],
    [1.389,.674,-1.493,1.524,.083],
    [1.522,.652,-1.271,.929,.079]
  ]);
  box(body,m.navy,.502,.290,.110,0,.792,1.508,.021).rotation.x=.527;
  box(body,m.navy,.517,.125,.395,0,1.537,.833,.028).rotation.x=.157;
  for (const s of sides) {
    skirt(body,m,s);
    insignia(body,m,s,1.275,1.275,.723,1.104,-.237,.207,.417);
    // Front marker lights and the two small fastener plates on the bonnet.
    const light=group(body,'Tank_Lamp_'+(s>0?'R':'L'),s*.424,1.213,1.592);
    light.rotation.x = -.389;
    box(light,m.navy,.275,.235,.047,0,0,.004,.021);
    box(light,m.gold,.226,.185,.045,0,0,.024,.018);
    box(light,m.glass,.178,.136,.036,0,0,.045,.015);
    box(body,m.navy,.163,.035,.127,s*.408,1.453,1.278,.011).rotation.x=.220;
    box(body,m.ivory,.323,.24,2.184,s*.728,1.368,-.105,.054);
    box(body,m.navy,.10,.222,.766,s*.874,1.364,.535,.025);
    box(body,m.glass,.065,.102,.612,s*.921,1.368,.535,.014);
    box(body,m.navy,.084,.168,.552,s*.879,1.343,-.599,.022);
    box(body,m.ivory,.379,.433,.366,s*.892,1.377,-1.352,.061);
    box(body,m.gold,.078,.258,.209,s*1.079,1.398,-1.362,.027);
    box(body,m.red,.215,.096,.069,s*.887,1.417,-1.538,.015);
    box(body,m.navy,.151,.243,.251,s*.516,1.127,-1.478,.019);
  }
  box(body,m.dark,.781,.410,.085,0,1.088,-1.534,.033);
  for (let i=-1; i<=1; i++) box(body,m.navy,.682,.05,.047,0,1.088+i*.104,-1.578,.009);
  // Consolidate lamp details into the rigid body before batching it.
  for (const lamp of body.children.filter(child => child.isGroup)) {
    lamp.updateMatrix();
    for (const item of [...lamp.children]) {
      item.applyMatrix4(lamp.matrix);
      body.add(item);
    }
    body.remove(lamp);
  }
  cylinder(body,m.dark,.622,.673,.17,0,1.557,-.469,12);
  batch(body);
  return body;
}

function crown(body,m) {
  const cap = group(body,'Tank_Crown',0,1.591,-.469);
  shell(cap,m.teamDark,[
    [.018,.646,-.830,.831,.191],
    [.114,.749,-.903,.954,.217]
  ]);
  shell(cap,m.team,[
    [.107,.749,-.903,.954,.217],
    [.349,.806,-.966,1.006,.233],
    [.824,.696,-.827,.752,.192],
    [.855,.654,-.797,.721,.184]
  ]);
  for (const side of sides) {
    const width = y => .806-(y-.349)*.110/.475;
    insignia(cap,m,side,width(.418),width(.794),.418,.794,.035,.191,.310);
  }
  shell(cap,m.ivory,[
    [.848,.47,-.699,.275,.170],
    [.884,.471,-.702,.280,.173],
    [.977,.408,-.624,.207,.145]
  ]);
  box(cap,m.navy,.433,.122,.596,0,1.026,-.22,.036);
  box(cap,m.dark,.763,.362,.248,0,.418,-.946,.046);
  for (let k=-2;k<=2;k++) box(cap,m.navy,.072,.25,.08,k*.131,.423,-1.071,.016);
  // Twin golden windows give the tank a friendly expression.
  box(cap,m.navy,.46,.186,.134,0,.732,.802,.025).rotation.x=-.491;
  for (const s of sides) {
    box(cap,m.glass,.143,.089,.100,s*.093,.756,.859,.016).rotation.x=-.491;
  }
  box(cap,m.navy,.254,.41,.226,.504,.675,-.835,.035);
  batch(cap);
  const aerial = group(cap,'Tank_Aerial',.504,.813,-.835);
  cylinder(aerial,m.dark,.072,.085,.191,0,.055,0,10);
  cylinder(aerial,m.navy,.049,.057,.386,0,.266,0,10);
  cylinder(aerial,m.gold,.055,.056,.193,0,.548,0,10);
  batch(aerial);

  const nose = group(cap,'Tank_Nose',0,.418,.848);
  box(nose,m.ivory,.585,.505,.355,0,0,.179,.065);
  const stack = (mat,front,back,length,z) => {
    cylinder(nose,mat,front,back,length,0,0,z,12).rotation.x=Math.PI/2;
  };
  // Chunky concentric toy silhouette.
  stack(m.navy,.241,.248,.119,.393);
  stack(m.ivory,.167,.180,.522,.699);
  stack(m.sand,.208,.169,.083,.935);
  stack(m.ivory,.217,.218,.324,1.116);
  stack(m.ivory,.192,.217,.034,1.295);
  stack(m.navy,.187,.193,.027,1.320);
  stack(m.dark,.121,.134,.015,1.338);
  batch(nose);
  return {cap,aerial,nose};
}

export default function create(m) {
  const root = new T.Group();
  root.name='Tank';
  const {wheels, shoes} = chassis(root,m);
  const body = bodywork(root,m);
  const {cap,aerial,nose} = crown(body,m);

  function update(t, build=1, motion=1) {
    const cycle = ((t % 6) + 6) % 6 / 6, phase = TAU*cycle;
    const drive = T.MathUtils.clamp(motion,0,1);
    const roll = cycle*drive;
    for (let i=0;i<links;i++) beltPose(shoes[i], (i+2*roll*links)*pitch, lightBelt);
    for (const wheel of wheels) wheel.rotation.x = 8*TAU*roll;
    body.position.y = drive*.016*Math.sin(phase*11);
    body.rotation.x = drive*.012*Math.sin(phase*7);
    body.rotation.z = drive*.009*Math.sin(phase*5+.2);
    cap.rotation.y = -.31 + .403*Math.sin(phase) - .073*Math.sin(phase*2);
    nose.rotation.x = -.115 + .045*Math.sin(phase*2) + drive*.012*Math.sin(phase*7+.2);
    aerial.rotation.x = -.061 + .051*Math.sin(phase*3) + drive*.071*Math.sin(phase*11-.5);
    aerial.rotation.z = .044*Math.sin(phase*5);
  }
  update(0,1,1);
  return {root,update};
}

// Shared by the four-pod heavy variant. Its dimensions and rig remain separate.
export { part, loft, octagon, shell, batch, insignia, beltSpec, treadGeometry, beltPose };
