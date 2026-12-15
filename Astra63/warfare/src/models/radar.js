// B communications relay. The reflector stows like an umbrella above its turntable.
import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

const tau = 2 * Math.PI;
const { sin, cos } = Math;
const ramp = (a, b, v) => T.MathUtils.smoothstep(v, a, b);

// Make a faceted shell through a series of convex counterclockwise sections.
// One normal per face keeps the distinctive broad chamfers of the cobalt casing.
function shell(parent, mat, sections, name = '') {
  const vertices = [];
  const first = sections[0], last = sections.at(-1);
  for (let i = 1; i < first.length - 1; ++i) {
    vertices.push(...first[0], ...first[i+1], ...first[i]);
    vertices.push(...last[0], ...last[i], ...last[i+1]);
  }
  for (let j = 1; j < sections.length; ++j) {
    const a = sections[j-1], b = sections[j];
    for (let i = 0; i < a.length; ++i) {
      const k = (i + 1) % a.length;
      vertices.push(...a[i], ...a[k], ...b[k], ...a[i], ...b[k], ...b[i]);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, mat);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Horizontal octagons specified bottom to top: height, width, depth, corner cut,
// then optional horizontal offsets for cantilevers and inclined buttresses.
function casing(parent, mat, name, ...rows) {
  return shell(parent, mat, rows.map(([y, w, d, c, x = 0, z = 0]) => {
    const l = x - w/2, r = x + w/2, f = z + d/2, b = z - d/2;
    return [[l+c,y,f],[r-c,y,f],[r,y,f-c],[r,y,b+c],
            [r-c,y,b],[l+c,y,b],[l,y,b+c],[l,y,f-c]];
  }), name);
}

function collar(parent, mat, name, count, ...rows) {
  return shell(parent, mat, rows.map(([y, r]) =>
    Array.from({length: count}, (_, i) => {
      const a = (i + .5) * tau/count;
      return [r*sin(a), y, r*cos(a)];
    })), name);
}

function frontPanel(parent, mat, outline, z0, z1) {
  return shell(parent, mat, [z0,z1].map(z => outline.map(([x,y]) => [x,y,z])));
}

function steps(parent, m) {
  const stairs = group(parent, 'EntrySlide', 0, 0, 1.7);
  for (let i = 0; i < 3; ++i) {
    const h = .12 * (3 - i);
    box(stairs, m.navy, .9, h, .236, 0, h/2, .115 + .23*i, .012);
    if (i > 0) box(stairs, m.gold, .77, .012, .071, 0, h+.002, .168+.23*i);
  }
  for (const s of [-1,1]) {
    // Side profile extruded along X, with the bevel right at the toe.
    const cheek = [[0,0],[0,.47],[.26,.47],[.44,.42],[.72,.15],[.72,0]];
    shell(stairs, m.ivory, [s*.536-.117, s*.536+.117].map(x =>
      cheek.map(([z,y]) => [x,y,z])));
  }
  return stairs;
}

function entrance(parent, m) {
  const door = group(parent, 'Portal', 0, 0, 1.648);
  // Inlaid double slash on the sloping lintel.
  for (const i of [-1,1]) {
    const x = i*.115;
    const mark = [[x-.131,.795,-.022],[x+.014,.795,-.022],[x+.131,1.066,-.415],[x-.014,1.066,-.415]];
    shell(door, m.white, [mark.map(([x,y,z]) => [x,y-.006,z-.004]), mark]);
  }
  const arch = (x, y, notch) => [[-x,-.02],[x,-.02],[x,y-notch],[x-notch,y],[-x+notch,y],[-x,y-notch]];
  frontPanel(door, m.ivory, arch(.49,.727,.155), -.092, .163);
  frontPanel(door, m.dark, arch(.367,.607,.102), .162, .182);
  frontPanel(door, m.amber, arch(.284,.514,.033), .181, .190);
  for (const s of [-1,1]) {
    box(door, m.glass, .243, .466, .031, s*.126, .224, .19, .01);
    const post = group(door, s < 0 ? 'PortLight' : 'StarboardLight', s*1.073,.356,-.004);
    post.rotation.x = -.119;
    box(post, m.navy,.225,.505,.086, 0,0,0,.025);
    box(post, m.amber,.154,.426,.038, 0,0,.046,.017);
    box(post, m.glass,.115,.381,.025, 0,0,.070,.008);
  }
  box(door, m.navy,.83,.042,.302, 0,.000,.189,.006);
  return door;
}

function controlRoom(root, m) {
  const station = group(root, 'RelayCabin', 1.567, 0, -.765);
  casing(station, m.ivory, 'EquipmentCase',
    [0,1.287,1.635,.215],[.896,1.287,1.635,.215],[.991,1.186,1.53,.18]);
  for (let i=0; i<3; ++i) {
    box(station, m.sand, .028,.106,.621, .639,.294+i*.16,0,.011);
    box(station, m.dark, .024,.082,.576, .651,.305+i*.16,0,.011);
    box(station, m.navy,.668,.082,.04,0,.296+i*.154,-.814,.01);
  }
  casing(station, m.ivory, 'WindowCase',
    [.979,1.18,1.498,.191],[1.594,1.18,1.498,.191]);
  // Continuous dark L-shaped gasket and amber glass wrapped around the corner.
  const window = (mat, inset, h) => {
    const x = .625 - inset, z = .788 - inset;
    return shell(station, mat, [1.294-h,1.294+h].map(y =>
      [[-.07,y,z],[x-.249,y,z],[x,y,z-.249],[x,y,-.478],[-.07,y,-.478]]));
  };
  window(m.navy, .009, .243);
  window(m.glass, 0, .185);
  box(station, m.navy, .064,.409,.092, .625,1.298,-.113,.009);
  box(station, m.navy, .058,.449,.069, .370,1.294,.785,.008);
  box(station, m.navy, .052,.452,.064, .625,1.294,.530,.008);
  box(station, m.navy, .058,.473,.059,-.066,1.294,.782,.008);
  box(station, m.navy, .052,.473,.061, .621,1.294,-.476,.008);
  box(station, m.navy, .685,.321,.061,0,1.277,-.75,.018);
  box(station, m.glass,.552,.194,.035,0,1.277,-.784,.009);
  casing(station, m.ivory, 'CabinRoof',
    [1.537,1.301,1.627,.215],[1.669,1.301,1.627,.215],
    [1.846,1.063,1.364,.165],[1.875,.996,1.304,.155]);
  box(station, m.sand, .447,.059,.333, -.047,1.868,.383,.026);
  box(station, m.navy, .372,.048,.243, -.047,1.885,.383,.019);
  const mast = group(station, 'AerialSocket', .042,1.842,-.264);
  collar(mast, m.navy, 'Mount', 12, [0,.217],[.142,.217],[.167,.187]);
  const sleeve = cylinder(mast, m.navy, .131,.155,.49, 0,.36,0,12,'AerialSleeve');
  const whip = group(mast, 'AerialExtension');
  cylinder(whip, m.dark, .063,.075,.988, 0,.493,0,10);
  collar(whip, m.gold, 'AerialCap', 10, [.932,.083],[1.16,.083],[1.181,.071]);
  return {station, sleeve, whip};
}

function reflector(parent, m) {
  const reflector = group(parent, 'ReflectorCradle', 0, .312, 0);
  collar(reflector, m.navy, 'ReceiverBase', 16,
    [-.221,.318],[-.091,.508],[.017,.462],[.076,.368]);
  const sectors = [];
  const count = 16;
  const pivotR = .352;
  const bowl = r => .158*(r*r-pivotR*pivotR);

  function petal() {
    const leaf = new T.Group();
    // Local +Z points out from the rim hinge. Radius layers trace a parabola.
    const wedge = (mat, profile, halfAngle, name) => {
      const edge = sign => profile.map(([r,h]) =>
        [sign*r*sin(halfAngle),bowl(r)+h,r*cos(halfAngle)-pivotR]);
      shell(leaf, mat, [edge(-1),edge(1)], name);
    };
    const angle = Math.PI/count-.00035;
    // Convex quads avoid n-gon triangulation of the curved panels.
    const radii = [.324,.77,1.287,1.811];
    for (let i=1; i<radii.length; ++i) {
      const a=radii[i-1], b=radii[i];
      wedge(m.team, [[a,-.09],[a,0],[b,0],[b,-.09]], angle, 'Bowl');
      wedge(m.navy, [[a,-.157],[a,-.09],[b,-.09],[b,-.157]], angle, 'Backing');
      wedge(m.sand, [[a,-.003],[a,.042],[b,.042],[b,-.003]], .018,'Rib');
    }
    for (const r of [.75,1.275]) {
      wedge(m.sand, [[r-.037,-.006],[r-.037,.037],[r+.037,.037],[r+.037,-.006]], angle,'Brace');
    }
    wedge(m.ivory, [[1.691,-.078],[1.691,.057],[1.713,.074],
                    [1.831,.074],[1.862,.044],[1.862,-.093],[1.839,-.128]],angle-.0015,'CeramicLip');
    // Batch by material so the 16 leaves share just four primitive geometries.
    const panel = new T.Group();
    for (const mat of [m.team, m.navy, m.sand, m.ivory]) {
      const meshes = leaf.children.filter(o => o.material === mat);
      const vertices = meshes.flatMap(o => Array.from(o.geometry.attributes.position.array));
      const g = new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.computeVertexNormals();
      const output = new T.Mesh(g,mat);
      output.name = meshes[0].name;
      output.castShadow = output.receiveShadow = true;
      panel.add(output);
      for(const mesh of meshes) mesh.geometry.dispose();
    }
    return panel;
  }
  const prototype = petal();
  for (let i=0; i<count; ++i) {
    const ring = group(reflector, 'Socket' + i);
    ring.rotation.y = i*tau/count;
    const leaf = prototype.clone();
    leaf.name = 'Petal' + i;
    leaf.position.z = pivotR;
    ring.add(leaf);
    sectors.push(leaf);
  }

  collar(reflector, m.ivory, 'FocalMount', 10,
    [.052,.427],[.226,.427],[.297,.359]);
  const feed = group(reflector, 'FeedExtension', 0,.272,0);
  cylinder(feed, m.navy, .181,.217,.788, 0,.391,0,10);
  collar(feed, m.gold, 'Horn', 12, [.731,.233],[.788,.257],[1.029,.257],[1.077,.218]);
  cylinder(feed, m.glass, .173,.173,.015, 0,1.078,0,12);
  return {reflector, sectors, feed};
}

function turntable(root, m) {
  const deck = group(root, 'GlazedDeck');
  collar(deck, m.ivory, 'DeckCollar', 12, [0,1.127],[.094,1.127],[.18,1.032]);
  collar(deck, m.amber, 'Gaskets', 16, [.169,.884],[.488,.884]);
  collar(deck, m.glass, 'Glazing', 16, [.195,.891],[.462,.891]);
  for (let i=0; i<8; ++i) {
    const a = (i+.5)*tau/8;
    box(deck, m.navy,.071,.311,.089,.868*sin(a),.331,.868*cos(a),.008).rotation.y=a;
  }
  collar(deck, m.navy,'AzimuthRail',16,[.477,.972],[.612,.972],[.667,.917]);
  const azimuth = group(root, 'Azimuth');
  const fork = group(azimuth, 'Yoke');
  collar(fork, m.dark, 'Bearing', 16, [0,.642],[.111,.642],[.135,.56]);
  casing(fork, m.ivory, 'YokeCasting',
    [.112,.845,.939,.106,0,.055],[.28,.845,.939,.106,0,.055],
    [.819,.841,.733,.103,0,-.103]);
  casing(fork, m.dark, 'HingeHousing',
    [.271,.411,.933,.044,0,.096],[.804,.411,.841,.044,0,.015]);
  box(fork,m.navy,.429,.25,.073,0,.507,-.429,.016).rotation.x=-.111;
  box(fork,m.gold,.218,.089,.031,0,.513,-.473,.012).rotation.x=-.111;
  cylinder(fork, m.dark,.338,.338,1.389, 0,.894,0,16).rotation.z=Math.PI/2;
  for (const side of [-1,1]) {
    const end = group(fork, side < 0 ? 'LeftTrunnion' : 'RightTrunnion', side*.545,.894,0);
    end.rotation.z=-side*Math.PI/2;
    collar(end, m.navy,'Joint', 16, [0,.407],[.195,.407],[.268,.351]);
    cylinder(end, m.dark,.279,.279,.025,0,.269,0,16);
    collar(end,m.gold,'JointCap', 16,[.272,.222],[.314,.222],[.336,.199]);
  }
  const elevation = group(azimuth, 'Elevation');
  return {deck, azimuth, fork, elevation, ...reflector(elevation, m)};
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Radar';
  const base = group(root, 'Foundation', -.319,0,-.118);
  casing(base, m.navy,'OctagonalPlinth',
    [0,3.857,3.568,.401],[.312,3.782,3.497,.412],[.434,3.622,3.344,.382]);
  casing(base, m.navy,'CabinFoot',
    [0,1.503,1.823,.245,1.886,-.647],[.329,1.478,1.803,.243,1.886,-.647],
    [.451,1.336,1.675,.218,1.886,-.647]);
  const stairs = steps(base,m);
  const armor = group(root,'CommandShell',base.position.x,0,base.position.z);
  casing(armor, m.team, 'Shield',
    [0,3.566,3.281,.512],[.116,3.566,3.281,.512],[.694,3.304,3.017,.571]);
  const rear = group(armor,'RearLivery');
  rear.rotation.y=Math.PI;
  for (const s of [-1,1]) {
    const x=s*.111;
    const mark=[[x-.169,.149,1.642],[x-.019,.149,1.642],[x+.169,.57,1.546],[x+.019,.57,1.546]];
    shell(rear,m.white,[mark.map(([x,y,z])=>[x,y,z-.012]),mark]);
  }
  const service = group(armor,'ServiceIntake',-1.714,.387,0);
  service.rotation.set(-.226,-Math.PI/2,0,'YXZ');
  box(service,m.teamDark,1.273,.482,.078,0,0,0,.032);
  box(service,m.navy,1.14,.366,.068,0,0,.026,.018);
  for(let i=-1;i<2;i++) box(service,m.dark,.988,.061,.024,0,.109*i,.061,.007);
  casing(armor, m.ivory, 'ShoulderBand',
    [.683,3.354,2.872,.596,0,-.093],[.796,3.354,2.872,.596,0,-.093],
    [1.078,3.071,2.53,.621,0,-.111]);
  casing(armor, m.navy,'Recess',[1.073,2.682,2.354,.619,0,-.107],[1.112,2.606,2.314,.595,0,-.107]);
  // An uninterrupted sloping team panel spans the portal.
  casing(armor, m.team, 'Lintel',
    [0,1.625,.808,.042,0,1.255],[.766,1.625,.808,.042,0,1.255],
    [1.096,1.538,.506,.048,0,.927]);
  const flanks = [];
  for(const s of [-1,1]) {
    const post = group(armor, s<0?'PortShield':'StarboardShield');
    casing(post, m.ivory, 'Pier',
      [0,.654,.761,.088,s*1.108,1.333],[.859,.526,.656,.058,s*1.055,1.279],
      [1.092,.477,.539,.059,s*1.037,1.134]);
    flanks.push(post);
  }
  const portal = entrance(armor,m);
  const {station,sleeve,whip} = controlRoom(root,m);
  const mount = group(root,'CentralMount',base.position.x,0,base.position.z-.125);
  const {deck, azimuth, fork, elevation, reflector: dish, sectors, feed} = turntable(mount,m);

  function update(t, build=1, motion=1) {
    // Bottom-up overlap. Each upper mechanism rides the previous one's height,
    // so scrubbing backwards is identical to advancing the construction clock.
    const lift = (a,b) => .002 + .998*ramp(a,b,build);
    const plinth = .31+.69*ramp(0,.155,build);
    base.scale.y = plinth;
    stairs.position.z = .832+.868*ramp(.095,.276,build);
    stairs.scale.y=.807+.193*ramp(.11,.203,build);
    armor.position.y = .421*plinth-.049*(1-ramp(.093,.18,build));
    armor.scale.y = lift(.098,.381);
    portal.position.z=1.355+.293*ramp(.154,.311,build);
    const extension = .288*(1-ramp(.157,.363,build));
    flanks[0].position.x = extension;
    flanks[1].position.x = -extension;
    station.position.y=.439*plinth-.049*(1-ramp(.144,.22,build));
    station.scale.y=lift(.164,.463);
    sleeve.scale.y = lift(.505,.705);
    sleeve.position.y = .116+.244*sleeve.scale.y;
    whip.position.y = sleeve.position.y+.217*sleeve.scale.y;
    whip.scale.y = lift(.657,.89);

    mount.position.y = armor.position.y+(1.005+.093*ramp(.309,.494,build))*armor.scale.y;
    deck.scale.y = lift(.319,.55);
    azimuth.position.y = (.484+.169*ramp(.475,.591,build))*deck.scale.y;
    fork.scale.y = lift(.465,.684);
    elevation.position.y = .894*fork.scale.y;
    const up = lift(.524,.715);
    dish.scale.y=up;
    dish.scale.x=dish.scale.z=.324+.676*ramp(.507,.643,build);
    dish.position.y=.416*fork.scale.y;
    const fold = .944*(1-ramp(.64,.87,build));
    // Tangential ribs nest together when folded. Their spacing follows the
    // projected radius of the ceramic lip, leaving no gaps when fully open.
    const span = .193+.807*cos(fold)-.326*sin(fold);
    for (const sector of sectors) {
      sector.rotation.x=-fold;
      sector.scale.x=span;
    }
    feed.scale.y=lift(.761,.928);
    const phase=t*tau/6;
    const online=motion*ramp(.892,1,build);
    azimuth.rotation.y = -.798*ramp(.602,.962,build)+.795*(sin(phase-.635)+sin(.635))*online;
    elevation.rotation.x = .635*ramp(.741,.977,build)+.072*sin(2*phase)*online;
  }
  update(0,1,1);
  return {root, update};
}
