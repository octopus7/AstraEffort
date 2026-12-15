import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

// Profiles run counter-clockwise in the XY plane. Loft the same outline
// through the depth of a housing to give its rims a deliberate, flat bevel.
function surface(parent, material, vertices, name) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function loft(parent, material, sections, name) {
  const vertices = [];
  const rings = sections.map(([z, outline]) => outline.map(([x, y]) => [x, y, z]));
  const n = rings[0].length;
  for (let i = 1; i < rings.length; i++) {
    const previous = rings[i - 1], current = rings[i];
    for (let a = 0; a < n; a++) {
      const b = (a + 1) % n;
      vertices.push(...previous[a], ...previous[b], ...current[b],
        ...previous[a], ...current[b], ...current[a]);
    }
  }
  for (const i of [0, rings.length - 1]) {
    const points = sections[i][1].map(([x, y]) => new T.Vector2(x, y));
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(points, [])) {
      const ring = rings[i];
      vertices.push(...ring[a], ...ring[i ? b : c], ...ring[i ? c : b]);
    }
  }
  return surface(parent, material, vertices, name);
}

function prism(parent, material, outline, start, end, name) {
  return loft(parent, material, [[start, outline], [end, outline]], name);
}

function octagon(w, d, c) {
  const x = w / 2, y = d / 2;
  return [[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]];
}

function plinth(parent, material, name, x, z, w, d, y, h, cut, bevel) {
  const top = octagon(w - 2*bevel, d - 2*bevel, cut*.87);
  const base = octagon(w, d, cut);
  const o = loft(parent, material, [[y, base], [y+h-bevel, base], [y+h, top]], name);
  o.rotation.x = -Math.PI/2;
  o.position.set(x, 0, z);
  return o;
}

// A continuous strip of rigid fabric links, each fitted with a clipped
// section of the emblem. The wave bakes to ordinary glTF rotation tracks.
function makeStandard(parent, m) {
  const links = [];
  const length = 1.55, height = .94, count = 10, span = length / count;
  const cloth = group(parent, 'Pennant', .088, -.17, .012);
  const hem = x => .04*Math.sin(x*5 - 1) - .035*x;
  const panel = (joint, left, poly, mat, depth, name) => {
    const vertices = [];
    const upper = hem(left), slope = (hem(left+span) - upper) / span;
    for (const side of [1, -1]) {
      const points = poly.map(([x,y]) => [x-left, upper+(x-left)*slope+y, side*depth]);
      if (side < 0) points.reverse();
      for (let i = 1; i + 1 < points.length; i++) {
        vertices.push(...points[0], ...points[i], ...points[i+1]);
      }
    }
    if (vertices.length) surface(joint, mat, vertices, name);
  };
  function clip(poly, boundary, sign) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const [x, y] = poly[i], [u, v] = poly[(i + 1) % poly.length];
      const inside = sign*(x-boundary) >= 0;
      if (inside) out.push([x, y]);
      if (inside !== (sign*(u-boundary) >= 0)) {
        out.push([boundary, y + (v-y)*(boundary-x)/(u-x)]);
      }
    }
    return out;
  }
  for (let i = 0; i < count; i++) {
    const joint = group(links.at(-1) ?? cloth, 'ClothJoint'+i, i ? span : 0);
    const x = i * span;
    panel(joint, x, [[x,-height],[x+span,-height],[x+span,0],[x,0]], m.team, 0, 'Fly'+i);
    for (const [index, s] of [.34,.69].entries()) {
      const slash = [[s,-.745],[s+.20,-.745],[s+.51,-.19],[s+.31,-.19]];
      const piece = clip(clip(slash, x, 1), x+span, -1);
      panel(joint, x, piece, m.white, .005, 'Emblem'+index+'P'+i);
    }
    links.push(joint);
  }
  return function wave(phase, opening, motion) {
    cloth.scale.x = cloth.scale.z = .004+.996*opening;
    let last = 0;
    for (let i=0; i<count; i++) {
      const angle = .85 + .13*Math.cos(phase*2)*motion
        + .49*(1-motion)*Math.sin(.78*i+.4) + .59*motion*Math.sin(.78*i+.4-phase*3)
        + .09*motion*Math.sin(phase*5-1.1*i);
      links[i].rotation.y = angle-last;
      last = angle;
    }
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Barracks';
  const base = group(root, 'Foundation');
  plinth(base, m.navy, 'Footing', 0, -.38, 5.04, 3.86, 0, .45, .23, .09);
  plinth(base, m.dark, 'Dock', 0, -.38, 4.60, 3.54, .448, .04, .18, .015);
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'West' : 'East';
    for (const [i, z] of [1.13,-1.93].entries()) {
      plinth(base, m.navy, side+'Foot'+i, 2.33*s, z, .83, .89, 0, .52, .14, .11);
    }
    box(base, m.gold, .09,.016,2.77, 1.86*s,.489,-.38, .004);
    box(base, m.steel, .07,.02,3.14, .17*s,.49,-.38, .004);
  }

  const walls = group(root,'WallLift');
  const shell = group(walls,'LowerQuarters',0,-.43);
  plinth(shell, m.ivory, 'Housing', 0,-.395,4.82,3.68,.43,.94,.19,.10);
  plinth(shell, m.ivory, 'Lintel', 0,-.395,4.99,3.82,1.13,.29,.17,.09);

  // The six window panels lie face-up in the transport deck. Each swings
  // upright on a bottom hinge before the structural core rises behind it.
  const shutters = group(root, 'WindowDeck');
  const hinges = [];
  function windows(parent, name, x, y, z, yaw, w, h, n) {
    const folds = parent === shutters;
    const frame = group(parent, name, x,y-(folds?h/2:0),z);
    frame.rotation.order = 'YXZ';
    frame.rotation.y = yaw;
    if (folds) hinges.push(frame);
    const pivot = folds ? h/2 : 0;
    box(frame,m.navy,w,h,.066,0,pivot,0,.024);
    const pw = (w-.13)/n;
    for (let i=0;i<n;i++) {
      box(frame,m.glass,pw-.064,h-.16,.046,pw*(i-(n-1)/2),pivot,.034,.015);
    }
  }

  function lamp(parent, name, x, y, z) {
    box(parent, m.navy,.255,.585,.064,x,y,z,.032,name+'Bezel');
    box(parent, m.amber,.169,.495,.039,x,y,z+.038,.018,name+'Rim');
    box(parent, m.glass,.127,.449,.026,x,y,z+.061,.012,name+'Glass');
  }

  const bays = [];
  for (const s of [-1,1]) {
    const label = s < 0 ? 'West' : 'East';
    windows(shutters, label+'Front',1.68*s,.835,1.451,0,1.02,.626,2);
    windows(shutters, label+'Side',2.424*s,.835,-.35,Math.PI*s/2,2.2,.625,3);
    windows(shutters, label+'Rear',1.17*s,.835,-2.235,Math.PI,1.31,.61,3);
    plinth(shell, m.ivory, label+'Retainer', 2.36*s,1.172,.56,.74,.5,.92,.08,.102);
    plinth(shell, m.ivory, label+'RearPost', 2.34*s,-1.91,.59,.78,.496,1.24,.105,.102);
    const intake = group(shell, label+'Intake', 2.628*s,1.09,-1.91);
    intake.rotation.y = s*Math.PI/2;
    box(intake,m.sand,.45,.59,.05,0,0,0,.024);
    for (const y of [-.15,0,.15]) box(intake,m.navy,.354,.075,.05,0,y,.025,.015);

    // A pair of separate rear cassettes house the extending cobalt roofs.
    const pedestal = group(root,label+'Riser',1.06*s);
    const cap = group(pedestal,label+'Cowl',0,0,-1.785);
    const crown = (r, h, c) => [[-r,0],[r,0],[r,h-c-.13],[r-.10,h-c],[r-c,h],
      [c-r,h],[.10-r,h-c],[-r,h-c-.13]];
    const lip = crown(1.02,1.012,.425), collar = crown(1.053,1.064,.428);
    loft(cap,m.ivory,[[-.525,lip],[-.46,collar],[.434,collar],[.509,lip]],label+'Collar');
    prism(cap,m.sand, crown(1.055,1.068,.428),-.21,-.169,label+'Seam');
    windows(cap,label+'BackGlass',0,.445,-.529,Math.PI,1.55,.522,3);
    plinth(cap,m.navy,label+'Vent',0,.066,.684,.586,1.059,.163,.044,.044);
    for (const z of [-.075,.066,.207]) box(cap,m.dark,.451,.012,.073,0,1.224,z);

    const pod = group(pedestal,label+'RoofSlide',0,0,-1.36);
    const roof = (r,h) => [[-r,0],[r,0],[r,h-.417],[r-.11,h-.237],[r-.397,h],
      [.397-r,h],[.11-r,h-.237],[-r,h-.417]];
    const rim = roof(.965,.84), main = roof(1.018,.973);
    loft(pod,m.team,[[0,main],[2.3,main],[2.48,rim]],label+'Roof');
    const glazing = [[-.837,.025],[.837,.025],[.837,.551],[.676,.706],[-.676,.706],[-.837,.551]];
    prism(pod,m.navy,glazing,2.478,2.516,label+'GlassFrame');
    for (let i=-2;i<=2;i++) {
      const x=.299*i;
      const pane = [[x-.123,.11],[x+.123,.11],[x+.123,.61-(i===2?.078:0)],
        [x-.123,.61-(i===-2?.078:0)]];
      prism(pod,m.glass,pane,2.512,2.54,label+'Light'+(i+2));
    }
    windows(pod,label+'Dormer',1.022*s,.302,1.125,s*Math.PI/2,2.057,.478,3);
    // Two painted slashes on the flat crown of each roof.
    for (const dx of [-.15,.15]) {
      const decal = [[dx-.03,-1.725],[dx+.16,-1.725],[dx+.03,-.855],[dx-.16,-.855]];
      const mark = prism(pod,m.white,decal,.971,.981,label+'RoofStripe');
      mark.rotation.x = -Math.PI/2;
    }
    bays.push({pedestal,pod});
  }

  const gateBase = group(root,'GatePlatform');
  plinth(gateBase,m.navy,'GatePlinth',0,1.464,2.75,1.073,0,.506,.125,.104);
  const gateLift = group(root,'PorticoLift');
  const gate = group(gateLift,'Portico',0,-.49);
  const arch = (w,h,cut,iw,ih,ic) => [
    [-w,.49],[-iw,.49],[-iw,ih-ic],[-iw+ic,ih],[iw-ic,ih],[iw,ih-ic],
    [iw,.49],[w,.49],[w,h-cut],[w-cut,h],[cut-w,h],[-w,h-cut]
  ];
  const frame = arch(1.149,2.112,.635,.682,1.819,.338);
  const face = arch(1.112,2.077,.624,.711,1.85,.344);
  loft(gate,m.ivory,[[1.11,frame],[1.922,frame],[1.984,face]],'Portal');
  prism(gate,m.navy,arch(.696,1.834,.335,.469,1.596,.218),1.435,1.884,'Threshold');
  plinth(gate,m.ivory,'Header',0,1.404,.89,.822,2.047,.217,.07,.092);
  box(gate,m.navy,.611,.047,.233,0,2.269,1.512,.017,'HeaderSlot');
  prism(gate,m.gold,[[-.428,1.408],[.428,1.408],[.29,1.578],[-.29,1.578]],1.755,1.886,'Canopy');
  prism(gate,m.glass,[[-.365,1.443],[.365,1.443],[.268,1.551],[-.268,1.551]],1.88,1.9,'CanopyLight');
  box(gate,m.dark,1.26,1.04,.117,0,1.004,1.509,.026,'Hall');
  box(gate,m.steel,1.03,.059,.595,0,.522,1.777,.014,'Sill');
  const doors = [];
  for (const s of [-1,1]) {
    const label = s<0 ? 'Left' : 'Right';
    lamp(gate,label+'Light',.907*s,.89,1.988);
    const leaf = group(gate,label+'Door',.244*s,0,1.64);
    box(leaf,m.amber,.492,.9,.106,0,.977,0,.02);
    box(leaf,m.glass,.475,.868,.04,0,.98,.06,.012);
    doors.push(leaf);
  }
  const stairs = group(root,'Steps');
  const curb = [[1.798,0],[2.577,0],[2.577,.116],[2.206,.535],[1.925,.621],[1.798,.621]];
  for (const s of [-1,1]) {
    const edge = prism(stairs,m.ivory,curb,-.127,.127,'StairCurb');
    edge.rotation.y = -Math.PI/2;
    edge.position.x = .606*s;
  }
  for (let i=0;i<4;i++) {
    const h = .127*(i+1), z = 2.478-i*.169;
    box(stairs,m.navy,1,h,.184,0,h/2,z,.014,'Tread'+i);
    if(i<3) box(stairs,m.gold,.911,.013,.078,0,h+.004,z+.019,.003,'Nosing'+i);
  }

  // The flag begins furled in the mast head and unfurls after the lift locks.
  const post = group(root,'MastLift',-2.336,0,.845);
  plinth(post,m.ivory,'FlagTower',0,0,.663,.712,0,1.23,.115,.091);
  lamp(post,'Beacon',0,.705,.355);
  cylinder(post,m.navy,.174,.191,.306,0,1.375,0,12,'Socket');
  const shaft = group(post,'Mast',0,1.494);
  cylinder(shaft,m.navy,.097,.111,1.574,0,.787,0,12,'Pole');
  cylinder(shaft,m.dark,.102,.106,.034,0,.495,0,12,'Ferrule');
  const head = group(post,'Hoist');
  cylinder(head,m.gold,.15,.158,.251,0,0,0,12,'Finial');
  cylinder(head,m.gold,.128,.15,.04,0,.145,0,12,'Cap');
  const wave = makeStandard(head,m);

  function update(t, build=1, motion=1) {
    const progress = (lo, hi) => T.MathUtils.smootherstep(build,lo,hi);
    const phase = Math.PI*t/3;
    const deploy = progress(0,.19);
    base.scale.set(.78+.22*deploy,.37+.63*deploy,.77+.23*deploy);
    const floor = .43*base.scale.y;
    shutters.scale.copy(base.scale);
    hinges.forEach((hinge,i)=>{
      const delay = .027*(i%3);
      hinge.rotation.x = (progress(.09+delay,.269+delay)-1)*Math.PI/2;
    });
    const wallRise = .003+.997*progress(.255,.471);
    walls.position.y = floor;
    walls.scale.set(base.scale.x,wallRise,base.scale.z);
    bays.forEach(({pedestal,pod},i)=>{
      const delay = .058*i;
      pedestal.position.y = floor+.966*wallRise;
      pedestal.scale.y = .002+.998*progress(.346+delay,.564+delay);
      pedestal.scale.x = base.scale.x;
      pedestal.position.x = (i?1:-1)*1.06*base.scale.x;
      pedestal.scale.z = base.scale.z;
      pod.scale.z = .003+.997*progress(.405+delay,.709+delay);
    });
    gateBase.position.z = -.95*(1-progress(.10,.30));
    gateBase.scale.y = .98*base.scale.y+.02;
    gateLift.position.y = (.356+.134*progress(.322,.5))*gateBase.scale.y;
    gateLift.position.z = -.966*(1-progress(.382,.721));
    gateLift.scale.y = .004+.996*progress(.375,.708);
    const extend = progress(.566,.804);
    stairs.position.z = -1.532*(1-extend);
    stairs.position.y = .055*(1-extend);
    stairs.scale.y = .005+.995*progress(.605,.827);
    const doorTravel = T.MathUtils.smootherstep(-Math.cos(phase),.24,.78)*motion*progress(.87,.999);
    doors[0].position.x = -(.244+.501*doorTravel);
    doors[1].position.x = -doors[0].position.x;
    post.position.x = -2.336*base.scale.x+.37*(1-wallRise);
    post.position.y = .385*base.scale.y+.625*wallRise;
    post.scale.y = .001+.999*progress(.539,.789);
    shaft.scale.y = .002+.998*progress(.713,.925);
    head.position.y = 1.494+1.566*shaft.scale.y;
    const unfurl = progress(.855,1);
    head.scale.y = .006+.994*progress(.721,.936);
    wave(phase,unfurl,motion);
  }
  update(0,1,1);
  return {root,update};
}
