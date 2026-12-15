import * as T from 'three';

const TAU = Math.PI * 2;
const corner = Math.tan(Math.PI / 8);
const ease = (u, a, b) => {
  const s = Math.max(0, Math.min(1, (u - a) / (b - a)));
  return s * s * (3 - 2 * s);
};

// Author the hard-edged shells in joint-local coordinates. Each joint gets
// one batch per finish, including its bevels, reveals and painted details.
export default function create(m) {
  const root = new T.Group();
  root.name = 'HQ';
  const batches = new Map();
  function joint(parent, name, x = 0, y = 0, z = 0, yaw = 0) {
    const g = new T.Group();
    g.name = 'HQ_' + name;
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    parent.add(g);
    return g;
  }
  function face(g, mat, pts) {
    if (!batches.has(g)) batches.set(g, new Map());
    const byMat = batches.get(g);
    if (!byMat.has(mat)) byMat.set(mat, []);
    const data = byMat.get(mat);
    for (let i = 2; i < pts.length; i++) data.push(...pts[0], ...pts[i - 1], ...pts[i]);
  }
  function loft(g, mat, rings, caps = true) {
    if (caps) face(g, mat, [...rings[0]].reverse());
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1], b = rings[i];
      for (let j = 0; j < a.length; j++) {
        const k = (j + 1) % a.length;
        face(g, mat, [a[j], a[k], b[k], b[j]]);
      }
    }
    if (caps) face(g, mat, rings[rings.length - 1]);
  }
  function rectangle(x, y, z, u, v, c) {
    return [[-u + c, v], [u - c, v], [u, v - c], [u, -v + c],
      [u - c, -v], [-u + c, -v], [-u, -v + c], [-u, v - c]]
      .map(([a, b]) => [x + a, y, z + b]);
  }
  function oct(g, mat, rows, x = 0, z = 0) {
    loft(g, mat, rows.map(([y, r]) => rectangle(x, y, z, r, r, r * (1 - corner))));
  }
  function lathe(g, mat, rows, n = 12, x = 0, z = 0) {
    loft(g, mat, rows.map(([y, r]) => Array.from({ length: n }, (_, i) => {
      const a = (i + 0.5) * TAU / n;
      return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
    })));
  }
  function block(g, mat, x, y, z, w, h, d, bevel = 0) {
    const u = w / 2, v = d / 2, q = h / 2;
    const b = Math.min(bevel, q * .75, u * .72, v * .72);
    const slice = (dy, inset = 0) =>
      rectangle(x, y + dy, z, u - inset, v - inset, b - inset * .66);
    if (b) loft(g, mat, [slice(-q, b), slice(-q + b), slice(q - b), slice(q, b)]);
    else loft(g, mat, [-q, q].map(k => rectangle(x, y + k, z, u, v, 0).filter((_, i) => !(i % 2))));
  }
  // Front elevations are counter-clockwise from outside (+Z).
  function facade(g, mat, outline, z0, z1) {
    loft(g, mat, [z0, z1].map(z => outline.map(([x, y]) => [x, y, z])));
  }
  function mirror(points, side) {
    return side === 1 ? points : points.map(([x, y]) => [-x, y]).reverse();
  }
  // The recessed skirt remains exposed before deployment.
  oct(root, m.dark, [[0, 2.24], [.055, 2.32], [.23, 2.32], [.31, 2.23]]);
  oct(root, m.steel, [[.304, 2.21], [.349, 2.13]]);
  oct(root, m.navy, [[.343, 2.05], [.374, 2.02]]);
  const drum = joint(root, 'CentralLift', 0, .365);
  oct(drum, m.sand, [[0, 2.14], [1.2, 2.14], [1.35, 2.04]]);
  const collar = joint(root, 'Terrace');
  oct(collar, m.ivory, [[0, 2.12], [.095, 2.12], [.205, 2.01]]);
  oct(collar, m.white, [[.2, 1.96], [.227, 1.92]]);
  oct(collar, m.navy, [[.22, 1.78], [.375, 1.70], [.416, 1.65]]);
  oct(collar, m.dark, [[.41, 1.61], [.465, 1.61]]);

  // Each of the seven outrigger bays rides its own radial carriage. The
  // eighth side is occupied by the extending entrance and folding ramp.
  const bays = [], whips = [];
  function bayShape(g, mat, rows) {
    loft(g, mat, rows.map(([y, r, bevel, inset = .016]) => {
      const x = r * corner - inset;
      return [[-x + bevel, y, r], [x - bevel, y, r], [x - bevel * .4, y, r - bevel],
        [.643, y, 1.66], [-.643, y, 1.66], [-x + bevel * .4, y, r - bevel]];
    }));
  }
  function aerial(parent, id, x, y, z, height) {
    const socket = joint(parent, 'Socket' + id, x, y, z);
    lathe(socket, m.navy, [[0, .174], [.24, .174], [.28, .14]], 8);
    lathe(socket, m.steel, [[.28, .095], [.306, .095]], 8);
    const mast = joint(socket, 'Mast' + id, 0, .29);
    lathe(mast, m.navy, [[0, .072], [height, .051]], 8);
    const tip = joint(socket, 'MastCap' + id, 0, .29);
    lathe(tip, m.gold, [[0, .059], [.197, .059], [.22, .04]], 8);
    whips.push({ socket, mast, tip, height, delay: whips.length * .028 });
  }
  for (let i = 1; i <= 7; ++i) {
    const bearing = joint(root, 'Bearing' + i, 0, 0, 0, TAU * i / 8);
    const shoe = joint(bearing, 'Slide' + i);
    const radio = i === 2 || i === 6;
    const rear = i === 4;
    const reach = radio ? 2.94 : rear ? 2.70 : 2.79;
    bayShape(shoe, m.navy, [[.005, reach - .055, .17], [.05, reach, .15],
      [.32, reach - .054, .15], [.405, reach - .154, .12]]);
    const walls = joint(shoe, 'Wall' + i, 0, .397);
    const cap = joint(shoe, 'Cornice' + i);
    const h = radio ? 1.18 : 1.015;
    const r = reach - .18;
    bayShape(walls, m.ivory, [[0, r, .122], [h, r - .152, .12]]);
    bayShape(cap, m.ivory, [[0, r - .152, .12], [.092, r - .252, .089, .076]]);
    // Sloped window reveals follow the rake of the outer armor.
    function pane(mat, x0, x1, y0, y1, depth, shear = 0) {
      const z = y => r - .152 * y / h + depth;
      face(walls, mat, [[x0, y0, z(y0)], [x1, y0, z(y0)],
        [x1 + shear, y1, z(y1)], [x0 + shear, y1, z(y1)]]);
    }
    if (radio) {
      pane(m.sand, -.275, .275, .08, .842, .005);
      pane(m.navy, -.225, .225, .117, .80, .012);
      pane(m.glass, -.147, .147, .173, .724, .021);
      aerial(cap, i, 0, .09, 2.32, 1.151);
    } else if (rear) {
      pane(m.navy, -.68, .68, .12, .77, .008);
      for (let j = 0; j < 4; ++j) pane(m.steel, -.609, .609, .173 + j * .148, .238 + j * .148, .017);
      block(cap, m.dark, 0, .103, 2.185, 1.37, .049, .291, .018);
    } else {
      const frame = (w, y0, y1, dz) =>
        [[-w, y0], [w, y0], [w, y1], [-w, y1]]
          .map(([x, y]) => [x, y, r - .152 * y / h + dz]);
      loft(walls, m.sand, [frame(.55, .016, .740, .002), frame(.50, .036, .675, .038)], false);
      pane(m.navy, -.50, .50, .036, .675, .038);
      for (const side of [-1, 1]) {
        const x = side * .237;
        pane(m.amber, x - .174, x + .174, .062, .605, .044);
        pane(m.glass, x - .17, x + .117, .062, .55, .051);
      }
      block(cap, m.navy, 0, .106, 2.215, 1.565, .046, .288, .018);
    }
    bays.push({ shoe, walls, cap, h, delay: Math.abs(i - 4) * .021 });
  }

  const lobby = joint(root, 'Lobby');
  block(lobby, m.navy, 0, .192, 2.245, 2.24, .374, .773, .079);
  const entry = joint(lobby, 'PortalLift', 0, .30);
  // Wide bevelled shoulders around the thick central arch.
  facade(entry, m.ivory, [[-1.26, 0], [1.26, 0], [1.08, 1.13], [.918, 1.332],
    [-.918, 1.332], [-1.08, 1.13]], 1.775, 2.355);
  block(entry, m.ivory, 0, 1.36, 2.009, 2.0, .306, .635, .119);
  facade(entry, m.dark, [[-.65, 0], [.65, 0], [.65, .833], [.422, 1.105],
    [-.422, 1.105], [-.65, .833]], 2.347, 2.401);
  const doors = [];
  for (const s of [-1, 1]) {
    const panel = joint(entry, s === 1 ? 'DoorR' : 'DoorL');
    block(panel, m.amber, s * .244, .39, 2.437, .48, .786, .066, .021);
    block(panel, m.glass, s * .239, .367, 2.474, .451, .719, .024, .009);
    doors.push({ panel, s });
    const jamb = (z, d, upper) => mirror(upper
      ? [[.51 + d, .845], [.921 - d, .845], [.541 - d, 1.297 - d],
        [.332, 1.297 - d], [.332, 1.055 + d]]
      : [[.51 + d, 0], [.921 - d, 0], [.921 - d, .845], [.51 + d, .845]], s)
      .map(([x, y]) => [x, y, z]);
    for (const upper of [false, true])
      loft(entry, m.navy, [jamb(2.361, 0, upper), jamb(2.633, 0, upper), jamb(2.663, .03, upper)]);
    block(entry, m.dark, s * .701, .462, 2.662, .177, .597, .049, .018);
    block(entry, m.gold, s * .701, .462, 2.683, .124, .506, .046, .015);
    block(entry, m.light, s * .701, .462, 2.706, .067, .425, .013);
  }
  block(entry, m.navy, 0, 1.222, 2.508, .831, .286, .464, .057);
  block(entry, m.steel, 0, 1.368, 2.493, .733, .025, .346, .009);
  facade(entry, m.amber, [[-.495, .761], [.495, .761], [.347, .984], [-.347, .984]], 2.34, 2.569);
  facade(entry, m.gold, [[-.41, .795], [.41, .795], [.34, .947], [-.34, .947]], 2.553, 2.582);
  block(lobby, m.steel, 0, .258, 2.598, 1.06, .093, .45, .034);
  const ramp = joint(lobby, 'RampHinge', 0, .299, 2.745);
  block(ramp, m.navy, 0, -.049, .298, 1.177, .097, .59, .027);
  block(ramp, m.gold, 0, .004, .407, .564, .012, .118);
  for (const s of [-1, 1]) block(ramp, m.ivory, s * .494, .031, .294, .169, .189, .65, .038);

  // Cantilevered command deck. Eight facets and warm highlights read as
  // glazing from the high RTS camera even at thumbnail scale.
  const bridge = joint(root, 'WatchDeck');
  oct(bridge, m.glass, [[0, 1.492], [.612, 1.553]]);
  for (let i = 0; i < 8; ++i) {
    const angle = i * TAU / 8;
    const pane = (x, y, depth = .005) => {
      const z = 1.492 + .061 * y / .612 + depth;
      return [x * Math.cos(angle) + z * Math.sin(angle), y, z * Math.cos(angle) - x * Math.sin(angle)];
    };
    face(bridge, m.gold, [pane(-.54, .008), pane(-.217, .008), pane(.259, .605), pane(-.057, .605)]);
    face(bridge, m.amber, [pane(-.62, .55, .011), pane(.62, .55, .011), pane(.63, .612, .011), pane(-.63, .612, .011)]);
    const phi = angle + TAU / 16;
    const mullion = [[-.047, -.077], [.047, -.077], [.047, .027], [-.047, .027]].reverse();
    loft(bridge, m.navy, [[0, 1.615], [.612, 1.681]].map(([y, r]) =>
      mullion.map(([a, b]) => [a * Math.cos(phi) + (r + b) * Math.sin(phi), y,
        (r + b) * Math.cos(phi) - a * Math.sin(phi)])));
  }
  const roof = joint(root, 'Crown');
  oct(roof, m.teamDark, [[0, 1.60], [.074, 1.676]]);
  oct(roof, m.team, [[.069, 1.673], [.097, 1.687], [.416, 1.558], [.471, 1.484]]);
  oct(roof, m.team, [[.468, 1.47], [.522, 1.118]]);
  // The insignia wraps continuously over the crown's upper bevel.
  for (const sign of [1, -1]) {
    for (const offset of [-.164, .164]) {
      const path = [[.116, 1.684, -.122], [.416, 1.565, .067],
        [.471, 1.491, .098], [.481, 1.46, .101], [.51, 1.29, .14]];
      const pt = (i, dx) => [sign * (offset + path[i][2] + dx), path[i][0], sign * path[i][1]];
      for (let i = 1; i < path.length; ++i)
        face(roof, m.white, [pt(i - 1, -.098), pt(i - 1, .098), pt(i, .098), pt(i, -.098)]);
    }
  }
  aerial(roof, 'Roof', -1.248, .475, -.323, .617);
  oct(roof, m.sand, [[.484, .926], [.555, .94]], .12, -.275);
  oct(roof, m.ivory, [[.548, .947], [.586, .947], [.733, .801]], .12, -.275);
  const hub = joint(root, 'Azimuth', .12, 0, -.275);
  oct(hub, m.navy, [[0, .498], [.117, .48], [.159, .408]]);
  const lift = joint(hub, 'DishPiston', 0, .146);
  lathe(lift, m.dark, [[0, .353], [.319, .269]], 12);
  lathe(lift, m.navy, [[.314, .286], [.37, .286]], 12);
  for (const side of [-1, 1])
    block(lift, m.navy, side * .213, .466, 0, .113, .286, .233, .038);
  const hingePivot = joint(hub, 'Elevation');
  const hingePins = joint(hingePivot, 'Trunnion');
  hingePins.rotation.z = Math.PI / 2;
  lathe(hingePins, m.steel, [[-.293, .096], [-.27, .119], [.27, .119], [.293, .096]], 10);
  const bowl = joint(hingePivot, 'Reflector', 0, .109);
  lathe(bowl, m.navy, [[-.14, .206], [-.037, .34], [.041, .29], [.074, .191]], 12);
  lathe(bowl, m.ivory, [[.058, .266], [.103, .235]], 16);
  lathe(bowl, m.navy, [[.094, .203], [.171, .163]], 12);
  const feed = joint(bowl, 'FeedStem', 0, .164);
  lathe(feed, m.navy, [[0, .096], [.539, .069]], 10);
  const receiver = joint(bowl, 'Receiver');
  lathe(receiver, m.gold, [[0, .092], [.139, .092], [.165, .065]], 10);

  // Stow the reflector as a folded crown. The hinges are tangent to the
  // hub. Adjust chord width as the petals swing, keeping the tips together.
  const petals = [];
  const segments = 16, arc = Math.PI / segments, hinge = .157;
  for (let i = 0; i < segments; ++i) {
    const angle = TAU * i / segments;
    const arm = joint(bowl, 'Rib' + i, hinge * Math.sin(angle), .092, hinge * Math.cos(angle), angle);
    const flap = joint(arm, 'Petal' + i);
    const point = (side, r, h) => [side * r * Math.tan(arc), h, r - hinge];
    const profile = [[hinge, 0], [.477, .054], [.877, .22], [.952, .22],
      [.952, .095], [.901, .062], [.890, .017], [.501, -.115], [hinge, -.145]];
    for (let j = 1; j < profile.length; j++) {
      const a = profile[j - 1], b = profile[j];
      face(flap, j <= 3 ? m.ivory : j <= 5 ? m.sand : m.navy,
        [point(-1, ...a), point(-1, ...b), point(1, ...b), point(1, ...a)]);
    }
    for (let j = 0; j < 2; ++j) {
      for (const s of [-1, 1]) {
        const edge = [profile[j], profile[j + 1], profile[7 - j], profile[8 - j]];
        face(flap, m.sand, (s > 0 ? edge : edge.reverse()).map(p => point(s, ...p)));
      }
    }
    for (const s of [-1, 1]) {
      const end = profile.slice(2, 7);
      face(flap, m.sand, (s > 0 ? end : end.reverse()).map(p => point(s, ...p)));
    }
    petals.push(flap);
  }

  const names = new Map(Object.entries(m).map(([key, material]) => [material, key]));
  for (const [g, byMat] of batches) {
    for (const [mat, data] of byMat) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(data, 3));
      geo.computeVertexNormals();
      const part = new T.Mesh(geo, mat);
      part.name = g.name + '_' + names.get(mat);
      g.add(part);
    }
  }
  batches.clear();
  function update(t, build = 1, motion = 1) {
    const b = build, phase = (t % 6 + 6) % 6 / 6, wave = phase * TAU;
    const live = motion * ease(b, .895, 1);
    const core = ease(b, .12, .481);
    drum.scale.y = .014 + .986 * core;
    collar.position.y = .365 + 1.339 * drum.scale.y;
    collar.scale.y = .052 + .948 * ease(b, .266, .523);
    for (const { shoe, walls, cap, h, delay } of bays) {
      const slide = ease(b, delay, .186 + delay);
      shoe.position.z = -.601 * (1 - slide);
      shoe.scale.x = .747 + .253 * slide;
      walls.scale.y = .025 + .975 * ease(b, .168 + delay, .412 + delay);
      cap.position.y = .397 + h * walls.scale.y;
    }
    lobby.position.z = -.613 * (1 - ease(b, .071, .265));
    entry.scale.y = .025 + .975 * ease(b, .241, .521);
    ramp.scale.z = .068 + .932 * ease(b, .275, .423);
    ramp.rotation.x = -1.49 * ease(b, .195, .375) + 1.854 * ease(b, .461, .625);
    for (const { panel, s } of doors)
      panel.position.x = s * .341 * live * (ease(phase, .12, .235) - ease(phase, .37, .49));
    bridge.position.y = collar.position.y + .457 * collar.scale.y;
    bridge.scale.y = .017 + .983 * ease(b, .511, .72);
    roof.position.y = bridge.position.y + .602 * bridge.scale.y;
    roof.scale.y = .028 + .972 * ease(b, .405, .584);
    for (const { socket, mast, tip, height, delay } of whips) {
      socket.scale.y = .008 + .992 * ease(b, .418 + delay, .571 + delay);
      mast.scale.y = .012 + .988 * ease(b, .548 + delay, .755 + delay);
      tip.position.y = .29 + height * mast.scale.y;
    }
    hub.position.y = roof.position.y + .726 * roof.scale.y;
    hub.scale.setScalar(.012 + .988 * ease(b, .615, .741));
    hub.rotation.y = -.319 + .764 * Math.sin(wave) * live;
    lift.scale.y = .18 + .82 * ease(b, .707, .868);
    hingePivot.position.y = .146 + .535 * lift.scale.y;
    hingePivot.rotation.x = ease(b, .799, 1) * (.84 + .098 * Math.sin(wave * 2) * live);
    feed.scale.y = .114 + .886 * ease(b, .796, .96);
    receiver.position.y = .161 + .539 * feed.scale.y;
    const fold = .855 * (1 - ease(b, .728, .931));
    const chord = (hinge + (.952 - hinge) * Math.cos(fold) - .22 * Math.sin(fold)) / .952;
    for (const flap of petals) {
      flap.rotation.x = -fold;
      flap.scale.x = chord;
    }
  }
  update(0);
  return { root, update };
}
