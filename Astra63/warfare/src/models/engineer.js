import * as T from 'three';
import { box, cylinder, group, sphere } from '../kit.js';

const V = T.Vector3;
const down = new V(0, -1, 0);
const TAU = Math.PI * 2;
const sides = [-1, 1];

function part(parent, material, geometry, name) {
  const mesh = new T.Mesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Shallow planar facets and a broad, flat brow keep the markings legible overhead.
const profile = [
  [-.43, 1], [.43, 1], [.74, .83], [.94, .52], [1, .1], [.96, -.39],
  [.78, -.74], [.43, -.95], [0, -1], [-.43, -.95], [-.78, -.74],
  [-.96, -.39], [-1, .1], [-.94, .52], [-.74, .83],
];
const octagon = [[-.6, 1], [.6, 1], [1, .52], [1, -.62], [.58, -1], [-.58, -1], [-1, -.62], [-1, .52]];

function facets(parent, material, name, triangles) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(triangles, 3));
  geo.computeVertexNormals();
  return part(parent, material, geo, name);
}

// Rings: elevation, X radius, Z radius, optional Z offset.
function shell(parent, mat, name, rings, outline = profile) {
  const layers = rings.map(([y, w, d, z = 0]) => outline.map(([a,b]) => [a*w, y, z+b*d]));
  const triangles = [];
  for (let i = 0; i < outline.length; i++) {
    const next = (i+1)%outline.length;
    for (let j = 1; j < layers.length; j++) {
      const bottom = layers[j-1], top = layers[j];
      triangles.push(...bottom[i], ...bottom[next], ...top[i], ...top[i], ...bottom[next], ...top[next]);
    }
    const bottom = layers[0], top = layers.at(-1);
    if (i > 0 && next !== 0) {
      triangles.push(...bottom[0], ...bottom[next], ...bottom[i], ...top[0], ...top[i], ...top[next]);
    }
  }
  return facets(parent, mat, name, triangles);
}

// The ribbon follows the front facets, instead of hovering on a flat badge.
function ribbon(parent, mat, name, path) {
  const vertices = [];
  for (let i = 1; i < path.length; ++i) {
    const [a,b] = path[i-1], [c,d] = path[i];
    vertices.push(...a, ...b, ...c, ...c, ...b, ...d);
  }
  return facets(parent, mat, name, vertices);
}

function sideDisk(parent, mat, x, y, z, r, length) {
  const obj = cylinder(parent, mat, r, r, length, x, y, z, 16);
  obj.rotation.z = Math.PI/2;
  return obj;
}

function makeHead(body, m) {
  const head = group(body,'Engineer_Head',0,.539,.014);
  shell(head, m.team, 'ChinGuard', [
    [.006,.134,.145,.018], [.029,.167,.186,.027], [.077,.191,.188,.027], [.095,.185,.177,.027]
  ]);
  shell(head, m.dark, 'Seal', [
    [.067,.165,.17,.03], [.107,.196,.186,.029], [.276,.216,.198,.035], [.307,.199,.184,.032]
  ], octagon);
  shell(head, m.glass, 'GoldVisor', [
    [.076,.095,.1,.137], [.119,.169,.128,.137], [.269,.189,.132,.137],
  ], octagon);
  ribbon(head, m.oreLight,'VisorReflection',[
    [[-.085,.121,.267],[-.048,.121,.267]], [[.03,.259,.271],[.071,.259,.271]]
  ]);
  box(head,m.navy,.106,.084,.066,0,.056,.229,.017,'Respirator').rotation.x=-.25;
  shell(head,m.team,'SafetyBrim',[
    [.258,.217,.258,.041],[.269,.244,.27,.048],[.312,.244,.27,.048],[.325,.222,.242,.047]
  ]);
  const dome = [
    [.304,.237,.236,.012],[.356,.226,.22,.012],[.412,.206,.19,.012],
    [.461,.17,.145,.012],[.489,.128,.096,.012],[.503,.071,.048,.012],
  ];
  shell(head,m.team,'HardHat',dome);
  for (const s of sides) {
    const path = [[.334,.24], [.356,.232], [.412,.202], [.461,.157], [.489,.108]];
    ribbon(head,m.white,'HelmetStripe',path.map(([y,z]) => {
      const x = s*.035;
      return [[x-.023,y+.001,z+.0018],[x+.023,y+.001,z+.0018]];
    }));
    sideDisk(head,m.dark,.21*s,.199,-.006,.112,.072);
    sideDisk(head,m.navy,.247*s,.199,-.006,.096,.029);
    sideDisk(head,m.dark,.262*s,.199,-.006,.069,.01);
    sideDisk(head,m.gold,.267*s,.199,-.006,.06,.018);
  }
  return head;
}

function makePack(body, m) {
  const pack = group(body,'ToolPack',0,.32,-.241);
  box(pack,m.dark,.428,.462,.178,0,0,.012,.04);
  box(pack,m.gold,.414,.512,.237,0,.002,-.062,.042,'Case');
  box(pack,m.navy,.439,.081,.251,0,.071,-.063,.016,'RetainingStrap');
  for (const s of sides) {
    box(pack,m.navy,.034,.11,.078,s*.222,.073,-.072,.009);
    box(pack,m.gold,.035,.112,.14,s*.213,-.105,-.068,.01);
    box(pack,m.amber,.035,.102,.019,s*.127,-.084,-.18,.006);
    box(pack,m.dark,.041,.089,.025,s*.12,.067,-.19,.005);
  }
  box(pack,m.navy,.189,.112,.03,0,-.096,-.183,.009);
  for (const dy of [-.024,.024]) box(pack,m.dark,.144,.018,.01,0,dy-.096,-.2);
  const antenna = group(pack,'Engineer_Antenna',.154,.244,-.059);
  box(antenna,m.navy,.087,.075,.084,0,.025,0,.01);
  cylinder(antenna,m.rubber,.017,.023,.24,0,.177,0,9);
  cylinder(antenna,m.gold,.026,.026,.073,0,.33,0,9);
  return antenna;
}

function makeBody(body,m) {
  shell(body,m.dark,'Overalls',[
    [-.069,.159,.12],[.045,.222,.15],[.347,.221,.135],[.456,.172,.12],
  ],octagon);
  shell(body,m.teamDark,'Jacket',[
    [.086,.185,.156],[.285,.237,.18],[.392,.23,.142],
  ],octagon);
  shell(body,m.ivory,'ChestPlate',[
    [.258,.185,.17,.019],[.306,.216,.187,.022],[.423,.212,.157,.018],[.465,.18,.14,.008]
  ],octagon);
  for (const s of sides) {
    const strap = box(body,m.navy,.06,.214,.313,.167*s,.35,.015,.026,'Harness');
    strap.rotation.x=-.19;
    box(body,m.dark,.106,.098,.08,s*.172,.034,.136,.012);
  }
  box(body,m.navy,.119,.082,.056,0,.275,.198,.011);
  cylinder(body,m.dark,.139,.16,.112,0,.496,.008,12);
  shell(body,m.navy,'WorkBelt',[
    [-.04,.228,.163],[.056,.232,.173],[.081,.218,.161]
  ],octagon);
  box(body,m.steel,.134,.092,.041,0,.026,.176,.013);
  box(body,m.dark,.083,.048,.015,0,.026,.199,.005);
  const kit = group(body,'BeltPouch',.259,-.056,.008);
  box(kit,m.dark,.122,.202,.234,0,0,0,.018);
  for (const s of sides) {
    box(kit,m.gold,.108,.2,.106,.044,.02,.058*s,.016);
    box(kit,m.navy,.117,.075,.049,.044,.087,.058*s,.009);
    box(kit,m.gold,.125,.025,.109,.048,.044,.058*s,.005);
  }
}

// A thick forged silhouette with a through-hole in the end of the grip.
function plate(parent, mat, name, points, thickness, bevel) {
  const shape = new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geometry = new T.ExtrudeGeometry(shape, {
    depth:thickness, bevelEnabled:true, bevelThickness:bevel, bevelSize:bevel,
    bevelSegments:1, curveSegments:10
  });
  geometry.translate(0,0,-thickness/2);
  return part(parent,mat,geometry,name);
}

function makeTool(body,m) {
  const tool = group(body,'Engineer_Spanner');
  const jaw = plate(tool,m.steel,'OpenJaw',[
    [-.174,.083],[-.13,.155],[-.036,.202],[.081,.189],[.167,.127],[.196,.066],
    [.196,-.067],[.154,-.142],[.091,-.19],[-.022,-.203],[-.127,-.16],[-.174,-.085],
    [-.005,-.085],[.042,-.049],[.042,.049],[-.005,.083],
  ],.102,.008);
  jaw.position.x=-.478;
  plate(tool,m.steel,'Handle',[
    [-.311,-.074],[.257,-.069],[.257,.069],[-.311,.074],
  ],.087,.005);
  const eye = new T.Shape();
  eye.absarc(.328,0,.096,0,TAU,false);
  const hole = new T.Path();
  hole.absarc(.328,0,.051,0,TAU,true);
  eye.holes.push(hole);
  const eyeMesh = new T.ExtrudeGeometry(eye, {
    depth:.092, bevelSegments:1, bevelThickness:.005, bevelSize:.005, curveSegments:10
  });
  eyeMesh.translate(0,0,-.046);
  part(tool,m.gold,eyeMesh,'GoldSocket');
  for (const s of sides) {
    box(tool,m.navy,.291,.079,.014,-.025,0,.05*s,.006);
    box(tool,m.gold,.222,.038,.009,-.025,0,.059*s,.004);
    const hand = group(tool, s>0?'OverhandGrip':'UnderhandGrip',.201*s,0,0);
    box(hand,m.rubber,.161,.176,.156,0,.017*s,-.024,.042);
    for (let j=0; j<4; ++j) {
      const digit = box(hand,m.navy,.039,.138,.093,(j-1.5)*.041,.035*s,.061,.016);
      digit.rotation.x=.38*s;
    }
    box(hand,m.navy,.059,.058,.128,-.069*s,-.049*s,-.031,.019);
  }
  return tool;
}

// Solve in the parent's coordinate system. Both hands remain locked onto the
// handle while the elbows follow an out-and-down pole. Knees use a forward pole.
function chain(upper, lower, a, b, hint, distal) {
  const axis = new V(), bend = new V(), link = new V();
  return function solve(start,end) {
    axis.subVectors(end,start);
    const d = axis.length();
    axis.multiplyScalar(1/d);
    const h = (a*a-b*b+d*d)/(2*d);
    bend.copy(hint).addScaledVector(axis,-axis.dot(hint)).normalize();
    upper.position.copy(start);
    lower.position.copy(start).addScaledVector(axis,h).addScaledVector(bend, Math.sqrt(Math.max(0,a*a-h*h)));
    link.subVectors(lower.position,start);
    upper.scale.y = link.length()/a;
    upper.quaternion.setFromUnitVectors(down,link.normalize());
    link.subVectors(end,lower.position);
    lower.scale.y = link.length()/b;
    lower.quaternion.setFromUnitVectors(down,link.normalize());
    if (distal) distal.position.copy(lower.position);
  };
}

// Integrate the slanted insignia into the same curved panels as the armor:
// no detached decals, coplanar seams or projection distortion when the arm moves.
function pauldron(cap,m,s) {
  const shellFaces = [], stripes = [];
  const angles = [-2.9,-2.5,-2.1,-1.7,-1.3,-.9,-.5,-.25,.03,.31,.45,.73,1.09,1.44,1.83,2.22,2.61,Math.PI];
  const rings = [
    [-.04,.153,.174,0],[-.015,.16,.178,0],[.045,.149,.168,.2],
    [.105,.124,.138,.389],[.141,.082,.096,.389],[.153,.043,.054,.389]
  ].map(([y,w,d,tilt])=>angles.map((angle,i)=>{
    const a = angle+tilt*Math.max(0,1-Math.max(8-i,i-11,0)*.25);
    const arch = Math.max(0,Math.sin(a))**6*Math.max(0,.043-y)*.47;
    return [s*w*Math.sin(a),y+arch,d*Math.cos(a)];
  }));
  function tri(list,a,b,c) {
    if (s>0) list.push(...a,...b,...c);
    else list.push(...a,...c,...b);
  }
  for (let i=0; i<angles.length; ++i) {
    const k = (i+1)%angles.length;
    for (let j=1;j<rings.length;++j) {
      const bottom=rings[j-1], top=rings[j];
      const dest=(i===8 || i===10) && (j===2 || j===3) ? stripes : shellFaces;
      tri(dest,bottom[i],bottom[k],top[i]);
      tri(dest,top[i],bottom[k],top[k]);
    }
    tri(shellFaces,[0,-.04,0],rings[0][k],rings[0][i]);
    tri(shellFaces,[0,.153,0],rings.at(-1)[i],rings.at(-1)[k]);
  }
  facets(cap,m.ivory,'ShoulderPlate',shellFaces);
  facets(cap,m.team,'TeamBars',stripes);
}

function makeArm(body, tool, m, s) {
  const side = s>0 ? 'L' : 'R';
  const shoulder = new V(s*.284,.405,.002);
  const cap = group(body,'Pauldron_'+side,...shoulder);
  shell(cap,m.sand,'ShoulderLining',[
    [-.06,.134,.148],[-.043,.149,.163],[-.025,.152,.167]
  ]);
  pauldron(cap,m,s);
  const upper = group(body,'UpperArm_'+side);
  cylinder(upper,m.teamDark,.088,.076,.217,0,-.135,0,10);
  const lower = group(body,'Forearm_'+side);
  sphere(lower,m.navy,.087,.088,.086);
  cylinder(lower,m.team,.094,.089,.132,0,-.065,0,10);
  cylinder(lower,m.ivory,.096,.083,.103,0,-.168,0,10);
  cylinder(lower,m.rubber,.075,.072,.056,0,-.23,0,10);
  const solve = chain(upper,lower,.25,.253,new V(.74*s,-1,-.28));
  const wrist = new V();
  return function setArm(action,pull) {
    cap.rotation.z = s*(-.09+.12*action+.07*pull);
    cap.rotation.x = -.12-.23*action;
    wrist.set(s*.226,.02*s,-.07).applyQuaternion(tool.quaternion).add(tool.position);
    solve(shoulder,wrist);
  };
}

function makeLeg(root,body,m,s) {
  const side = s>0 ? 'L' : 'R';
  const boot = group(root,'Boot_'+side,s*.292,0,-s*.034);
  boot.rotation.y=s*.23;
  shell(boot,m.dark,'Heel',[
    [0,.12,.06,-.084],[.056,.121,.06,-.084],
  ],octagon);
  shell(boot,m.dark,'Sole',[
    [0,.124,.109,.126],[.054,.124,.109,.126],
  ],octagon);
  shell(boot,m.navy,'Boot',[
    [.036,.125,.19,.045],[.094,.12,.183,.044],[.143,.104,.147,.035],[.166,.092,.104,-.008],
  ],octagon);
  shell(boot,m.ivory,'InstepGuard',[
    [.077,.126,.056,.098],[.119,.126,.056,.098],[.188,.089,.051,.08],[.199,.06,.042,.085],
  ],octagon);
  const upper = group(root,'Thigh_'+side);
  const lower = group(root,'Shin_'+side);
  const knee = group(root,'Knee_'+side);
  cylinder(upper,m.navy,.117,.095,.283,0,-.145,0,10);
  cylinder(lower,m.rubber,.101,.104,.31,0,-.151,0,10);
  cylinder(knee,m.sand,.135,.128,.119,0,0,0,10);
  const guard = plate(knee,m.ivory,'KneeGuard',[
    [-.082,-.039],[-.055,-.078],[.055,-.078],[.082,-.039],
    [.082,.04],[.052,.077],[-.052,.077],[-.082,.04]
  ],.071,.01);
  guard.position.set(0,.011,.117);
  knee.rotation.y=s*.19;
  const solve = chain(upper,lower,.301,.302,new V(s*.2,0,1),knee);
  const ankle = new V(s*.292,.134,-s*.034);
  const hip = new V();
  return function setLeg() {
    hip.set(s*.122,.006,0).applyQuaternion(body.quaternion).add(body.position);
    solve(hip,ankle);
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Engineer';
  const body = group(root,'Engineer_Torso');
  makeBody(body,m);
  const head = makeHead(body,m);
  const antenna = makePack(body,m);
  const tool = makeTool(body,m);
  const arms = sides.map(s=>makeArm(body,tool,m,s));
  const legs = sides.map(s=>makeLeg(root,body,m,s));
  const anchor = new V();
  function update(t,build=1,motion=1) {
    const u = (t/6)%1;
    const ease = (a,b)=>T.MathUtils.smootherstep(u,a,b);
    const work = motion*(ease(.125,.308)-ease(.738,.924));
    const pull = motion*(ease(.32,.425)-ease(.451,.523)+ease(.542,.65)-ease(.688,.757));
    const look = motion*(ease(.062,.23)-ease(.802,.963));
    const air = Math.sin(TAU*u*2);
    body.position.set(-.014*work+.021*pull,.694+.006*air-.02*work-.036*pull,.015*work+.013*pull);
    body.rotation.set(.014+.067*work+.041*pull,-.06*work+.052*pull,.024*work-.071*pull);
    head.rotation.set(-.024+.151*look+.061*pull+.01*air,-.082-.29*look+.034*Math.sin(TAU*u),.015+.03*pull);
    antenna.rotation.z=-.05+.079*pull+.015*Math.sin(TAU*u*4);
    // Rotate around the center of the open jaw during two short wrench strokes.
    tool.rotation.set(-.054,.014-.057*work,-.46+.615*work-.67*pull);
    tool.position.set(.478,0,0).applyQuaternion(tool.quaternion);
    tool.position.add(anchor.set(-.459+.102*work,.421+.022*work+.04*pull,.387+.059*work-.017*pull));
    for(const setArm of arms) setArm(work,pull);
    for(const setLeg of legs) setLeg();
  }
  update(0,1,1);
  return {root,update};
}
