import * as T from 'three';
import { group, box, cylinder, beam } from '../kit.js';

// One model unit is one metre. +Z faces the dig site. The body rebounds on
// its axles, while the blade, tipping body and ore ride on the chassis.
const TAU = Math.PI * 2;
const SIDES = [-1, 1];
const AXLES = [.69, -.89];
const TYRE = .687;

function facets(parent, material, faces) {
  const positions = [];
  for (const face of faces) {
    for (let i = 2; i < face.length; i++) positions.push(...face[0], ...face[i-1], ...face[i]);
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  mesh.computeVertexNormals();
  const obj = new T.Mesh(mesh, material);
  parent.add(obj);
  return obj;
}

// Sweep corresponding corners of successive cross-sections. The first
// and last profiles can also describe the outside/inside of an open shell.
function sweep(parent, material, rings, caps = true) {
  const faces = [];
  for (let k = 1; k < rings.length; k++) {
    const a = rings[k-1], b = rings[k];
    for (let i = 0; i < a.length; i++) {
      const j = (i+1) % a.length;
      faces.push([a[i],a[j],b[j],b[i]]);
    }
  }
  if (caps) faces.push([...rings[0]].reverse(),rings[rings.length-1]);
  return facets(parent,material,faces);
}

function ring([y,w,back,front,c]) {
  const r = w / 2;
  return [[-r+c,y,front],[r-c,y,front],[r,y,front-c],[r,y,back+c],
    [r-c,y,back],[-r+c,y,back],[-r,y,back+c],[-r,y,front-c]];
}
function shell(parent,mat,profile) { return sweep(parent,mat,profile.map(ring)); }

// Side outlines are in (height, depth) coordinates, including concave
// silhouettes such as the underside of the front wheel arches.
function plate(parent,mat,x0,x1,outline) {
  const path = outline.map(([y,z])=>new T.Vector2(y,z));
  if (T.ShapeUtils.isClockWise(path)) path.reverse();
  const a = path.map(p=>[x0,p.x,p.y]), b = path.map(p=>[x1,p.x,p.y]);
  const faces = [];
  for (const [i,j,k] of T.ShapeUtils.triangulateShape(path,[])) {
    faces.push([a[k],a[j],a[i]],[b[i],b[j],b[k]]);
  }
  for (let i=0;i<a.length;i++) {
    const j=(i+1)%a.length;
    faces.push([a[i],a[j],b[j],b[i]]);
  }
  return facets(parent,mat,faces);
}

// Collapse rigid details by palette slot within each pivot. This preserves
// team-colour binding and keeps the four rotating tread assemblies cheap.
function batch(parent) {
  const byMaterial = new Map();
  for (const part of [...parent.children]) {
    if (!part.isMesh) continue;
    const g = part.geometry;
    part.updateMatrix();
    const attr = g.attributes, index = g.index;
    let arrays = byMaterial.get(part.material);
    if (!arrays) byMaterial.set(part.material,arrays={p:[],n:[]});
    const v = new T.Vector3(), normal = new T.Matrix3().getNormalMatrix(part.matrix);
    for (let i=0;i<(index ? index.count : attr.position.count);i++) {
      const id = index ? index.getX(i) : i;
      v.fromBufferAttribute(attr.position,id).applyMatrix4(part.matrix);
      arrays.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(attr.normal,id).applyNormalMatrix(normal);
      arrays.n.push(v.x,v.y,v.z);
    }
    parent.remove(part);
    g.dispose();
  }
  for (const [mat,{p,n}] of byMaterial) {
    const geom = new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geom.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    const mesh = new T.Mesh(geom,mat);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = parent.name+'_'+mat.name;
    parent.add(mesh);
  }
}

function wheel(m) {
  const hub = new T.Group();
  hub.name = 'Tread';
  const profile = (mat,list) => sweep(hub,mat,list.map(([x,r]) =>
    Array.from({length:20},(_,i)=>[x,r*Math.cos(i*TAU/20),r*Math.sin(i*TAU/20)])));
  profile(m.dark,[[-.266,.47],[-.264,.558],[-.184,.607],[.182,.607],[.263,.558],[.266,.46]]);
  // Faceted blocks wrap over both shoulders of the tyre.
  for (let i=0; i<14; i++) {
    const ribs = [-.282,-.24,.24,.282].map(x=>{
      const bevel = Math.abs(x)>.25 ? .04 : 0;
      const r = TYRE-bevel;
      return [[x,.531,-.095],[x,r-.032,-.137],[x,r,-.119],
        [x,r,.119],[x,r-.032,.137],[x,.531,.095]];
    });
    sweep(hub,m.rubber,ribs).rotation.x=i*TAU/14;
  }
  profile(m.rubber,[[.236,.516],[.268,.467],[.273,.382],[.267,.342]]);
  profile(m.teamDark,[[.258,.357],[.276,.357],[.284,.323]]);
  profile(m.team,[[.277,.34],[.304,.316],[.304,.218],[.282,.193]]);
  profile(m.navy,[[.279,.205],[.29,.192],[.29,.13]]);
  profile(m.amber,[[.288,.126],[.311,.12]]);
  profile(m.gold,[[.301,.12],[.324,.109],[.329,.096]]);
  batch(hub);
  return hub;
}

// The construction carrier uses the same industrial tyre and hard-surface
// profile helpers at a smaller gauge. No geometry or palette state is shared.
export { batch, facets, plate, shell, wheel };

function makeRunningGear(parent,m) {
  const template=wheel(m);
  const axles=[];
  for (const [a,z] of AXLES.entries()) {
    const axle = group(parent,a===0?'ForeAxle':'RearAxle',0,TYRE,z);
    cylinder(axle,m.navy,.163,.163,1.58,0,0,0,12).rotation.z=Math.PI/2;
    box(axle,m.dark,.63,.39,.4,0,0,0,.082);
    for (const s of SIDES) {
      const name = axle.name+(s>0?'R':'L');
      const tyre = template.clone();
      tyre.name = name;
      tyre.children.forEach(mesh=>mesh.name=name+'_'+mesh.material.name);
      tyre.position.x = s*.985;
      tyre.rotation.y = s>0?0:Math.PI;
      axle.add(tyre);
    }
    batch(axle);
    axles.push(axle);
  }
  return axles;
}

function makeFrame(parent,m) {
  const frame = group(parent,'Drivetrain');
  box(frame,m.dark,1.235,.675,3.087,0,.894,-.113,.11);
  box(frame,m.navy,1.33,.251,3.02,0,1.19,-.153,.065);
  box(frame,m.dark,.57,.179,1.513,0,1.354,-.908,.052);
  box(frame,m.navy,.436,.304,.326,0,.991,1.406,.051);
  box(frame,m.navy,1.552,.257,.293,0,.846,-1.69,.055);
  box(frame,m.dark,.571,.187,.165,0,.79,-1.815,.033);
  box(frame,m.steel,.258,.083,.086,0,.789,-1.916,.018);
  for (const s of SIDES) {
    box(frame,m.navy,.177,.213,.315,s*.514,1.329,-1.559,.034);
    cylinder(frame,m.steel,.102,.102,.234,s*.527,1.415,-1.599,12).rotation.z=Math.PI/2;
    box(frame,m.navy,.17,.545,.26,s*.66,1.05,-.077,.024);
    box(frame,m.navy,.187,.218,.33,s*.662,1.336,-.108,.02);
    box(frame,m.dark,.174,.48,.29,s*.695,1.579,-.082,.058);
    box(frame,m.navy,.121,.421,.19,s*.79,1.614,.021,.045);
    box(frame,m.dark,.054,.258,.09,s*.837,1.619,.021,.017);
    box(frame,m.gold,.095,.276,.128,s*.827,1.473,-.171,.023);
    box(frame,m.dark,.314,.169,.127,s*.545,1.172,-1.681,.025);
    box(frame,m.red,.217,.095,.048,s*.545,1.184,-1.755,.019);
    box(frame,m.ivory,.213,.124,.047,s*.537,.857,-1.826,.014);
    beam(frame,m.steel,[s*.59,.766,-1.044],[s*.59,1.263,-1.491],.076);
    beam(frame,m.navy,[s*.59,.766,-1.044],[s*.59,1.061,-1.31],.105);
  }
  batch(frame);
}

function makeCab(parent,m) {
  const cab = group(parent,'Cab');
  shell(cab,m.team,[
    [1.114,1.15,.09,1.41,.115],[1.179,1.298,.067,1.511,.116],
    [1.439,1.308,.067,1.511,.119],[1.532,1.266,.082,1.391,.123],
    [1.558,1.23,.134,1.354,.117]
  ]);
  shell(cab,m.navy,[[1.536,1.224,.17,1.364,.098],[2.11,1.147,.16,1.104,.087]]);
  shell(cab,m.glass,[[1.564,1.24,.212,1.359,.101],[2.079,1.174,.213,1.131,.095]]);

  // The windshield wraps over the raked corners. The glint is a geometric
  // inset on its front plane, independent of the faction's livery.
  const glassZ = y => 1.359 - (y - 1.564) * .228/.515;
  const pane = (mat,outline,d=.003) =>
    facets(cab,mat,[outline.map(([x,y])=>[x,y,glassZ(y)+d])]);
  pane(m.oreLight,[[-.22,1.569],[.06,1.569],[.418,2.075],[.138,2.075]]);
  for (const s of SIDES) {
    const jamb = [[s*.468,1.552],[s*.535,1.552],[s*.514,2.091],[s*.448,2.091]];
    pane(m.navy,s<0 ? jamb.reverse() : jamb,.009);
    plate(cab,m.team,s*.566-.064,s*.566+.064,[[1.48,.089],[1.48,.365],[2.09,.365],[2.09,.09]]);
    box(cab,m.navy,.062,.55,.05,s*.598,1.796,.392,.008);
    box(cab,m.team,.057,.072,.819,s*.609,1.566,.807,.008);
    box(cab,m.dark,.173,.625,.22,s*.634,1.711,.064,.032);
    const arch = [[1.162,.135],[1.512,.135],[1.574,.26],[1.574,.876],
      [1.496,1.148],[1.332,1.342],[1.121,1.432],[1.087,1.27],
      [1.252,1.197],[1.394,1.029],[1.445,.853],[1.445,.37],[1.102,.309]];
    plate(cab,m.ivory,s*.745-.109,s*.745+.109,arch);
    box(cab,m.ivory,.355,.327,.246,s*.459,1.316,1.503,.04);
    box(cab,m.navy,.245,.215,.045,s*.459,1.317,1.631,.022);
    box(cab,m.amber,.205,.17,.031,s*.459,1.317,1.659,.014);
    box(cab,m.light,.169,.128,.022,s*.459,1.317,1.678,.011);
  }
  shell(cab,m.navy,[[2.035,1.224,.131,1.205,.107],[2.088,1.315,.098,1.237,.111]]);
  shell(cab,m.team,[
    [2.069,1.36,.078,1.289,.111],[2.104,1.445,.053,1.317,.12],
    [2.163,1.445,.053,1.292,.118],[2.287,1.228,.163,1.069,.104]
  ]);
  for (const s of SIDES) {
    box(cab,m.navy,.269,.263,.343,s*.492,2.412,.624,.042);
    box(cab,m.amber,.222,.205,.043,s*.492,2.42,.792,.024);
    box(cab,m.glass,.195,.18,.039,s*.492,2.42,.812,.023);
    box(cab,m.light,.16,.144,.022,s*.492,2.42,.833,.019);
  }
  for (const x of [.02,.231]) {
    const mark=[[x,2.291,.643],[x+.128,2.291,.643],
      [x+.128,2.291,1.069],[x,2.291,1.069]];
    const lip=[[x,2.291,1.069],[x+.128,2.291,1.069],
      [x+.128,2.191,1.25],[x,2.191,1.25]];
    facets(cab,m.white,[mark.reverse(),lip.reverse()]);
  }
  batch(cab);
}

function makeHopper(parent,m) {
  const pivot = group(parent,'HopperHinge',0,1.415,-1.599);
  const tray = group(pivot,'Tipper',0,-1.415,1.599);
  shell(tray,m.ivory,[
    [1.423,1.26,-1.599,-.36,.07],[1.489,1.412,-1.673,-.287,.089],
    [2.075,1.552,-1.945,-.102,.116],[2.134,1.552,-1.945,-.102,.116],
    [2.134,1.417,-1.86,-.18,.104],[1.548,1.255,-1.593,-.359,.09]
  ]);
  // The flanged lip and liner leave the hopper visibly hollow from above.
  shell(tray,m.ivory,[
    [2.055,1.615,-1.973,-.068,.126],[2.09,1.678,-2.006,-.044,.131],
    [2.329,1.678,-2.006,-.044,.131],[2.367,1.61,-1.975,-.077,.123],
    [2.367,1.398,-1.864,-.183,.087],[2.051,1.398,-1.864,-.183,.087]
  ]);
  for(const s of SIDES) {
    const panel = (mat,coords,offset=0) => {
      const points=coords.map(([y,z])=>[s*(.711+(y-1.489)*.07/.586+offset),y,z]);
      facets(tray,mat,[s>0?points:points.reverse()]);
    };
    panel(m.teamDark,[[1.562,-.415],[1.562,-1.467],[2.084,-1.698],[2.084,-.282]]);
    panel(m.team,[[1.593,-.439],[1.593,-1.451],[2.05,-1.651],[2.05,-.319]],.005);
    for (const z of [-.782,-1.061]) {
      panel(m.white,[[1.643,z],[1.643,z-.172],[1.989,z-.335],[1.989,z-.163]],.011);
    }
    plate(tray,m.ivory,s*.792-.047,s*.792+.047,
      [[1.944,-.127],[1.944,-.418],[2.078,-.56],[2.313,-.56],[2.313,-.171]]);
    box(tray,m.sand,.164,.117,.08,s*.531,2.164,-1.998,.015);
    box(tray,m.sand,.125,.114,1.044,s*.407,1.421,-.96,.025);
    box(tray,m.navy,.176,.131,.241,s*.429,1.407,-.445,.024);
    cylinder(tray,m.navy,.098,.098,.185,s*.492,1.442,-1.599,10).rotation.z=Math.PI/2;
  }
  const tail = box(tray,m.team,.947,.328,.058,0,1.781,-1.816,.036);
  tail.rotation.x=-Math.atan(.272/.586);
  for (const x of [-.208,.021]) {
    box(tray,m.white,.147,.217,.022,x,1.781,-1.859,.005).rotation.x=tail.rotation.x;
  }
  batch(tray);
  const cargo = group(tray,'OreLoad',0,2.176,-1.017);
  const pieces = [
    // x, y, z, radii and orientation
    [-.421,.108,.396,.268,.29,.346,.16],
    [-.449,.211,-.037,.304,.369,.328,.98],
    [-.423,.112,-.515,.278,.334,.331,2.15],
    [-.055,.079,.586,.231,.231,.235,1.34],
    [.103,.145,.334,.306,.324,.341,.52],
    [.407,.111,.474,.238,.279,.291,.9],
    [.464,.196,.051,.245,.34,.287,.23],
    [.388,.164,-.476,.31,.301,.343,1.54],
    [-.078,.24,-.572,.337,.336,.297,1.3],
    [-.08,.398,-.11,.45,.482,.431,.26],
  ];
  box(cargo,m.oreDark,1.207,.226,1.445,0,-.121,0,.087);
  const geom = new T.IcosahedronGeometry(1,0);
  for (const [i,[x,y,z,rx,ry,rz,spin]] of pieces.entries()) {
    const rot = new T.Euler(spin*.53,spin,.9*spin);
    const points = geom.attributes.position;
    const colored = [[],[],[]];
    for (let j=0; j<points.count; j+=3) {
      const tri = [j,j+1,j+2].map(k=>new T.Vector3().fromBufferAttribute(points,k)
        .multiply(new T.Vector3(rx,ry,rz)).applyEuler(rot).add(new T.Vector3(x,y,z)));
      const n = T.Triangle.getNormal(...tri,new T.Vector3());
      const grade = n.y>.61 && (i+j)%3!==1 ? 2 : (n.y<-.18 || (i+j)%7===4 ? 0 : 1);
      colored[grade].push(tri.map(v=>v.toArray()));
    }
    colored.forEach((faces,k)=>{if(faces.length) facets(cargo,[m.oreDark,m.ore,m.oreLight][k],faces);});
  }
  geom.dispose();
  batch(cargo);
  return {pivot,cargo};
}

// Both rams share one aiming axis. Their barrels stay on the chassis;
// only the chromed rods translate, meeting the moving eyes on the bed.
function makeHoist(parent,m,pivot) {
  const mount=group(parent,'HoistAxis',0,1.297,-1.077);
  const rods=group(mount,'HoistRods');
  for(const s of SIDES) {
    const x=s*.429;
    cylinder(mount,m.navy,.092,.092,.433,x,.207,0,12);
    cylinder(mount,m.gold,.092,.094,.086,x,.398,0,12);
    cylinder(mount,m.dark,.113,.113,.23,x,.026,0,12).rotation.z=Math.PI/2;
    cylinder(rods,m.steel,.059,.059,.527,x,-.254,0,12);
    cylinder(rods,m.navy,.087,.087,.212,x,0,0,12).rotation.z=Math.PI/2;
  }
  batch(mount);
  batch(rods);
  const eye = new T.Vector3(0,1.398,-.445).sub(pivot.position);
  const target = new T.Vector3();
  return function updateHoist() {
    target.copy(eye).applyQuaternion(pivot.quaternion).add(pivot.position).sub(mount.position);
    mount.rotation.x=Math.atan2(target.z,target.y);
    rods.position.y=target.length();
  };
}

function makeBlade(parent,m) {
  const arm = group(parent,'LoaderArms',0,.742,1.141);
  for (const s of SIDES) {
    beam(arm,m.navy,[s*.436,0,0],[s*.436,-.155,.294],.089);
    cylinder(arm,m.steel,.095,.095,.14,s*.436,-.155,.294,10).rotation.z=Math.PI/2;
  }
  batch(arm);
  const curl = group(arm,'BucketCurl',0,-.155,.294);
  const bucket=group(curl,'Bucket',0,-.587,-1.435);
  plate(bucket,m.gold,-.614,.614,
    [[.361,1.365],[.311,1.482],[.311,2.028],[.406,2.028],[.413,1.732],[.81,1.509],[.81,1.384]]);
  for(const s of SIDES) {
    plate(bucket,m.gold,s*.656-.091,s*.656+.091,
      [[.319,1.404],[.296,2.039],[.414,2.039],[1.028,1.679],[1.055,1.424],[.997,1.371]]);
  }
  for(const x of [-.392,0,.392]) {
    plate(bucket,m.gold,x-.103,x+.103,
      [[.301,1.763],[.301,2.147],[.396,2.147],[.483,2.043],[.483,1.853],[.387,1.763]]);
  }
  batch(bucket);
  return {arm,curl};
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Harvester';
  const axles = makeRunningGear(root,m);
  const body = group(root,'Suspension');
  makeFrame(body,m);
  makeCab(body,m);
  const {pivot,cargo} = makeHopper(body,m);
  const updateHoist = makeHoist(body,m,pivot);
  const {arm,curl} = makeBlade(body,m);

  // One six-second drive, dig and lift cycle. The wheel speed falls to
  // zero as the load rises. All channels are absolute and seekable.
  function update(t,build=1,motion=1) {
    const f = ((t/6)%1+1)%1;
    const phase = f * TAU;
    const step = (a,b) => T.MathUtils.smootherstep(f,a,b);
    const scoop = step(.035,.189)-step(.209,.347);
    const carry = step(.218,.394)-step(.469,.61);
    const dump = step(.53,.698)-step(.741,.909);
    const rotation = 3*(phase+Math.sin(phase-1.36)+Math.sin(1.36))*motion;
    // Project the lowest tread corner onto the floor, allowing the
    // suspension to absorb the small change in the rolling radius.
    const theta = Math.abs(Math.atan2(Math.sin(14*rotation),Math.cos(14*rotation)))/14;
    for (const axle of axles) {
      axle.position.y = TYRE*Math.cos(theta)+.119*Math.sin(theta);
      for(const child of axle.children) if(child.isGroup) child.rotation.x=rotation;
    }
    const road = (1-dump)*motion;
    body.position.y=.012*Math.sin(phase*9)*road-.012*scoop*motion +
      .006*Math.sin(phase*6)*(1-motion);
    body.rotation.z=.012*Math.sin(phase*7)*road;
    body.rotation.x=.009*Math.sin(phase*6)*road+.023*(scoop-dump)*motion;
    arm.rotation.x=(.134*scoop-.283*carry)*motion+.012*Math.sin(phase*2)*(1-motion);
    curl.rotation.x=(.116*scoop-.067*carry)*motion;
    pivot.rotation.x=-.624*dump*motion;
    updateHoist();
    cargo.position.y=2.176+.009*Math.sin(phase*11)*road-.055*dump*motion;
    cargo.position.z=-1.017-.062*dump*motion;
  }
  update(0);
  return {root,update};
}
