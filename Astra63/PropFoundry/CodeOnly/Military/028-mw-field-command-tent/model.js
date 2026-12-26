import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.82, .56, 1.04];
const PI = Math.PI, end = 3.39, bay = 2.26;
const up = new T.Vector3(0, 1, 0);

// The entrance uses the same pleated fabric and edge binding in both poses.
function drape(mesh, dir, trim, closed) {
  const geo = mesh.geometry, {position, uv} = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const s = uv.getX(i), v = uv.getY(i);
    const edge = closed ? .008 : 1.004 - 2.10 * (v - .424) ** 2 - .215 * v ** 5;
    const u = trim ? (.057 * s - .008) / (1.283 - edge) : s;
    const x = edge + u * (1.283 - edge);
    const wave = Math.sin(PI * (6 * u + .27 * v));
    const z = 3.509 + (closed ? .022 : .066) * wave + .028 * Math.sin(v * PI);
    position.setXYZ(i, dir * x, .049 + 2.084 * v, z + (trim ? .022 : 0));
  }
  position.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

export function setState(root, closed) {
  for (const d of [-1, 1]) {
    drape(root.getObjectByName('Entrance curtain ' + d), d, false, closed);
    drape(root.getObjectByName('Zipper binding ' + d), d, true, closed);
    const tie = root.getObjectByName('Curtain keeper ' + d);
    tie.position.set(d * (closed ? 1.366 : 1.153), .949, closed ? 3.524 : 3.61);
    tie.rotation.z = closed ? PI * .5 : d * -.117;
  }
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Field command shelter';
  const mat = (name, color, roughness = .84, metalness = 0, side = T.FrontSide) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness, side});
  const cloth = (name, color) => mat(name, color, .94, 0, T.DoubleSide);
  const canvas = cloth('Army duck', 0x687252), olive = cloth('Deep moss tarp', 0x545f45);
  const light = cloth('Sun faded olive', 0x778060), shade = cloth('Fern shadow', 0x404c3d);
  const rope = cloth('Flax line', 0xd4b47c), sand = cloth('Khaki webbing', 0xb49764);
  const ivory = cloth('Worn ivory markings', 0xece0b9), gold = cloth('Ochre paint', 0xe99f3e);
  const red = mat('Signal lacquer', 0xc95432), rubber = mat('Tread rubber', 0x22292b);
  const steel = mat('Enamel steel', 0x38444b, .47, .44), edge = mat('Burnished rims', 0x869292, .38, .58);
  const brass = mat('Brass hardware', 0xb18a54, .46, .46), black = mat('Deep recesses', 0x161e23);
  const pane = mat('Tinted flexible glazing', 0x315365, .29, .12);
  const blue = mat('Skylight in vinyl', 0x497385, .31, .09, T.DoubleSide);
  const glint = cloth('Cloud reflection', 0x72939a);
  const display = mat('Radio display', 0x54b3b6, .27);
  display.emissive.setHex(0x165353);
  const lamp = mat('Warm lamp lens', 0xffedba, .38);
  lamp.emissive.setHex(0xffbf57);

  // Collect the fixed pieces of each assembly into one surface per material.
  const pending = new Map();
  function add(g, m) {
    if (!pending.has(m)) pending.set(m, []);
    pending.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish(name, parent = root) {
    const unit = new T.Group();
    unit.name = name;
    for (const [m, geometries] of pending) {
      const mesh = new T.Mesh(mergeGeometries(geometries), m);
      mesh.name = name + ' / ' + m.name;
      unit.add(mesh);
    }
    pending.clear();
    parent.add(unit);
    return unit;
  }
  function box(m, x, y, z, w, h, l, radius = 0, rx = 0, ry = 0, rz = 0) {
    const g = radius ? new RoundedBoxGeometry(w, h, l, 1, radius) : new T.BoxGeometry(w, h, l);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    add(g.translate(x, y, z), m);
  }
  function rod(m, a, b, radius, n = 8, tip = radius) {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), axis = q.clone().sub(p);
    const g = new T.CylinderGeometry(tip, radius, axis.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, axis.normalize()));
    p.lerp(q, .5);
    add(g.translate(...p.toArray()), m);
  }
  function pole(m, x, z, y0, y1, r, n = 8, tip = r) {
    rod(m, [x, y0, z], [x, y1, z], r, n, tip);
  }
  function panel(nx, ny, fn) {
    const g = new T.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; ++i) p.setXYZ(i, ...fn(uv.getX(i), uv.getY(i)));
    g.computeVertexNormals();
    return g;
  }
  function quad(m, a, b, c, d) {
    add(panel(1, 1, (u, v) => v ? (u ? c : d) : (u ? b : a)), m);
  }

  // A shallow catenary between each pair of roof bows and a reinforced ridge.
  const bows = [-end, -bay / 2, bay / 2, end];
  const pitch = u => 3.572 - 1.352 * u - .052 * Math.sin(u * PI);
  const roofPoint = (d, i, u, v, lift = 0) => {
    const sag = Math.sin(v * PI);
    const fold = .024 * Math.cos(PI * u * 8) * sag ** 2 * u ** 4;
    return [d * (2.978 * u - .039 * sag * u),
      pitch(u) - (.052 + .076 * u) * sag + fold + lift, bows[i] + v * bay];
  };
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; ++i) {
      add(panel(8, 8, (u, v) => roofPoint(d, i, u, v)), [canvas, light, canvas][i]);
      for (const u0 of [.43, .91]) {
        add(panel(1, 8, (u, v) => roofPoint(d, i, u0 + .012 * u, v, .022)), olive);
      }
      add(panel(1, 8, (u, v) => roofPoint(d, i, .069 * u, v, .021)), shade);
      add(panel(1, 8, (u, v) => roofPoint(d, i, .054 + .01 * u, v, .026)), sand);
      // Suspended perimeter lip with a bound hem.
      const valance = (u, v, pad = 0) => {
        const [x, y, z] = roofPoint(d, i, 1, v);
        return [x + d * (.021 * u + pad), y - u * (.176 - .045 * Math.sin(v * PI)), z];
      };
      add(panel(1, 8, valance), olive);
      add(panel(1, 8, (u, v) => valance(.77 + .23 * u, v, .008)), shade);
    }
    for (const z of bows) {
      const ribbon = (u, v) => [d * 3.013 * u, pitch(u) + .036, z + .132 * (v - .5)];
      add(panel(8, 1, ribbon), olive);
      add(panel(8, 1, (u, v) => [d * 3.016 * u, pitch(u) + .046, z + .023 * (v - .5)]), light);
      box(shade, d * 2.983, 2.14, z, .09, .273, .133, .018);
      box(sand, d * 3.033, 2.158, z, .016, .133, .096);
    }
    for (const e of [-1, 1]) {
      add(panel(8, 1, (u, v) => [d * 2.98 * u, pitch(u) - .156 * v, e * 3.45]), olive);
      add(panel(8, 1, (u, v) => [d * 2.98 * u, pitch(u) - .16 + .032 * v, e * 3.455]), shade);
    }
    // Bright pair of navigation bands across the forward roof panel.
    for (const [v0, width, m] of [[.731, .055, sand], [.822, .024, ivory]]) {
      add(panel(8, 1, (u, v) => roofPoint(d, 2, u * .919 + .077, v0 + width * v, .021)), m);
    }
  }
  rod(shade, [0, 3.573, -3.49], [0, 3.573, 3.49], .054);
  finish('Tensioned fly and storm seams');

  box(rubber, 0, .019, 0, 5.69, .038, 6.82);
  for (const d of [-1, 1]) {
    // Stitched sidewalls descend into flared waterproof ground skirts.
    for (let i = 0; i < 3; ++i) {
      add(panel(5, 6, (u, v) => {
        const hollow = .04 * Math.sin(PI * u) * Math.sin(PI * v);
        return [d * (2.832 - hollow), .145 + 2.051 * v, bows[i] + u * bay];
      }), i === 1 ? canvas : olive);
    }
    quad(shade, [d * 2.922, .01, -3.455], [d * 2.922, .01, 3.455],
      [d * 2.846, .37, 3.39], [d * 2.846, .37, -3.39]);
    box(olive, d * 2.853, .377, 0, .04, .063, 6.78);
    box(rubber, d * 2.919, .035, 0, .047, .068, 6.946);
    for (const z of bows) {
      box(shade, d * 2.84, 1.242, z, .068, 1.78, .136);
      box(light, d * 2.879, 1.24, z, .017, 1.77, .032);
      rod(steel, [d * 2.759, .052, z], [d * 2.759, 2.2, z], .041);
      rod(steel, [d * 2.759, 2.19, z], [0, 3.48, z], .043);
      box(sand, d * 2.884, .432, z, .04, .185, .104);
      box(steel, d * 2.91, .441, z, .028, .094, .135);
      box(rope, d * 2.926, .429, z, .014, .051, .077);
    }
    for (const e of [-1, 1]) {
      add(panel(8, 1, (u, v) => [d * 2.833 * u, 2.068 + (pitch(.953 * u) - 2.069) * v, e * end]), canvas);
    }
    box(canvas, 2.039 * d, 1.091, end, 1.591, 2.111, .044);
    box(shade, 2.039 * d, .182, 3.424, 1.624, .336, .091);
    box(shade, 2.759 * d, 1.185, 3.426, .152, 1.733, .079);
    box(shade, 1.319 * d, 1.091, 3.442, .168, 2.131, .092);
    box(olive, 1.328 * d, 1.081, 3.5, .068, 2.105, .037);
    box(shade, d * 1.501, 1.104, -3.419, .119, 2.159, .063);
  }
  box(olive, 0, 1.094, -end, 5.661, 2.12, .05);
  box(shade, 0, .167, -3.434, 5.759, .317, .078);
  for (const e of [-1, 1]) {
    box(shade, 0, 2.131, e * 3.448, 5.772, .139, .093);
    box(light, 0, 2.171, e * 3.501, 5.723, .024, .028);
    box(shade, 0, 2.715, e * 3.422, 1.157, .475, .067, .03);
    box(black, 0, 2.706, e * 3.471, 1.022, .344, .053);
    for (let k = 0; k < 4; k++) {
      box(olive, 0, 2.582 + .081 * k, e * 3.518, 1.033, .039, .084, 0, e * .32);
    }
    box(olive, 0, 2.945, e * 3.499, 1.246, .078, .204, .014, e * .19);
    for (const d of [-1, 1]) {
      rod(shade, [d * .42, 3.178, e * 3.414], [d * 1.427, 2.158, e * 3.415], .029, 6);
    }
  }
  finish('Canvas walls, end vents and inner frame');

  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; ++i) {
      const z = bay * (i - 1);
      box(shade, d * 2.832, 1.236, z, .082, .917, 1.62, .036);
      box(rubber, d * 2.878, 1.236, z, .046, .79, 1.49);
      box(pane, d * 2.907, 1.236, z, .021, .688, 1.378);
      for (let k = -1; k <= 1; k++) {
        const left = z + k * .459 - .215;
        quad(blue, [d * 2.92, 1.579, left], [d * 2.92, 1.579, left + .429],
          [d * 2.92, 1.298, left + .429], [d * 2.92, 1.195, left]);
        if (k !== 0) {
          quad(glint, [d * 2.925, 1.558, left + .241], [d * 2.925, 1.558, left + .389],
            [d * 2.925, 1.055, left + .151], [d * 2.925, 1.055, left + .006]);
        }
      }
      for (const s of [-1, 1]) {
        box(steel, d * 2.938, 1.236, z + s * .23, .045, .726, .034);
        box(canvas, d * 2.914, 1.236, z + s * .721, .045, .774, .049);
      }
      box(steel, d * 2.94, 1.219, z, .047, .036, 1.422);
      box(light, d * 2.902, .843, z, .082, .055, 1.553);
      rod(light, [d * 2.929, 1.734, z - .854], [d * 2.929, 1.734, z + .854], .115, 10);
      for (const s of [-1, 1]) {
        const tieZ = z + s * .547;
        rod(sand, [d * 2.929, 1.734, tieZ - .049], [d * 2.929, 1.734, tieZ + .049], .124, 10);
        box(steel, d * 3.053, 1.701, tieZ, .04, .086, .11);
        box(rope, d * 3.076, 1.695, tieZ, .012, .037, .077);
        rod(olive, [d * 2.929, 1.734, z + s * .848], [d * 2.929, 1.734, z + s * .869], .083);
      }
    }
  }
  finish('Six vinyl windows and rolled rain shutters');

  for (const d of [-1, 1]) {
    for (const trim of [false, true]) {
      const sheet = new T.Mesh(new T.PlaneGeometry(1, 1, trim ? 2 : 18, 12), trim ? shade : light);
      sheet.name = (trim ? 'Zipper binding ' : 'Entrance curtain ') + d;
      root.add(sheet);
    }
    box(sand, 0, 0, 0, .428, .123, .066, .018);
    box(steel, -.027 * d, 0, .038, .112, .135, .034);
    box(rope, -.027 * d, 0, .061, .057, .084, .025);
    finish('Curtain keeper ' + d);
  }
  setState(root, false);
  box(olive, 0, 2.183, 3.606, 2.967, .097, .458, .032, .142);
  box(shade, 0, 2.109, 3.821, 2.967, .127, .054);
  box(rope, 0, 2.133, 3.852, 2.973, .044, .016);
  for (const d of [-1, 1]) {
    rod(steel, [d * 1.419, 1.875, 3.447], [d * 1.419, 2.15, 3.787], .029);
    box(steel, d * 1.566, 1.928, 3.492, .124, .259, .153, .025);
    box(lamp, d * 1.566, 1.929, 3.576, .089, .155, .066, .015);
    for (let k = 0; k < 2; k++) {
      box(k ? ivory : gold, d * (2.065 + .194 * k), 1.669, 3.425, k ? .102 : .173, .421, .024, 0, 0, 0, -d * .35);
    }
  }
  finish('Entrance visor, work lights and identification bands');

  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; ++i) {
      const z = bows[i], stakeX = d * 4.002;
      const stakeZ = z + (i === 3 ? .476 : i === 0 ? -.476 : 0);
      const point = t => [d * (3.013 + .989 * t), 2.164 - 2.021 * t - .038 * Math.sin(t * PI),
        z + (stakeZ - z) * t];
      rod(rope, point(0), point(.52), .017, 6);
      rod(rope, point(.52), point(1), .017, 6);
      rod(steel, point(.65), point(.74), .044, 6);
      rod(gold, point(.672), point(.701), .048, 6);
      rod(steel, [stakeX + d * .046, .022, stakeZ], [stakeX - d * .021, .223, stakeZ], .045, 6);
      pole(rubber, stakeX, stakeZ, 0, .063, .091, 6, .058);
      pole(red, stakeX - d * .021, stakeZ, .199, .25, .068);
    }
  }
  finish('Flax guys, tension clips and capped pegs');

  // Shock protected transit cases. The closure strip wraps all four sides.
  function caseBox(x, y, z, w, h, l, paint) {
    box(paint, x, y + .491 * h, z, w, .963 * h, l, .045);
    box(steel, x, y + .709 * h, z, w + .021, .043, l + .021);
    for (const d of [-1, 1]) {
      const tx = x + d * .335 * w;
      box(shade, tx, y + .477 * h, z, .078, .952 * h, l + .039);
      box(shade, tx, y + h - .023, z, .078, .046, l + .021);
      box(steel, tx, y + .674 * h, z + l / 2 + .027, .103, .139, .052);
      box(brass, tx, y + .694 * h, z + l / 2 + .058, .067, .075, .021);
      for (const s of [-1, 1]) {
        box(rubber, x + d * (w / 2 - .052), y + .062, z + s * (l / 2 - .052), .125, .124, .126);
      }
    }
    box(rubber, x, y + h * .483, z + l / 2, w * .303, .095, .032);
    box(edge, x, y + h * .486, z + l / 2 + .028, w * .228, .034, .041);
    box(ivory, x, y + h * .819, z + l / 2 + .009, w * .241, .055, .017);
  }
  caseBox(-2.012, 0, 3.887, 1.186, .625, .724, light);
  caseBox(-2.119, .625, 3.893, .926, .424, .561, sand);
  caseBox(-1.776, .04, 1.081, .948, .568, .702, shade);
  caseBox(.839, .04, 1.093, .8, .598, .594, light);
  finish('Stacked communications cases');

  // A map desk, radio bank and task light are visible through the tied curtains.
  const deskX = -.731;
  box(sand, deskX, .91, 2.421, 2.181, .091, .816, .024);
  box(steel, deskX, .838, 2.421, 2.083, .07, .73);
  for (const d of [-1, 1]) {
    const x = deskX + d * .815;
    for (const e of [-1, 1]) {
      rod(edge, [x, .075, 2.421 + e * .338], [x, .851, 2.421 - e * .265], .037);
      pole(rubber, x, 2.421 + e * .338, .039, .118, .053);
    }
  }
  rod(steel, [-1.551, .476, 2.42], [.082, .476, 2.42], .04);
  box(ivory, -.299, .963, 2.572, .84, .015, .377, 0, 0, -.13);
  box(olive, -.265, .974, 2.525, .216, .011, .16, 0, 0, -.32);
  box(red, -.203, .982, 2.532, .026, .01, .13, 0, 0, .331);
  box(steel, -.126, 1.209, 2.165, .728, .477, .14, .034, -.143);
  box(display, -.126, 1.211, 2.24, .604, .344, .015, 0, -.143);
  for (let i = 0; i < 3; i++) {
    box(pane, -.278, 1.135 + i * .074, 2.269 - i * .011, .253 - i * .043, .022, .021, 0, -.143);
  }
  box(gold, .053, 1.267, 2.252, .077, .068, .019);
  for (let k = 0; k < 2; k++) {
    const y = 1.069 + k * .217;
    box(steel, -.944, y, 2.382, .702, .204, .481, .035);
    box(black, -.944, y, 2.629, .636, .155, .031);
    box(k ? display : gold, -.995, y, 2.647, .178, .068, .017);
    for (let n = 0; n < 2; n++) {
      const x = -.816 + n * .103;
      rod(edge, [x, y, 2.656], [x, y, 2.698], .041);
    }
  }
  pole(steel, -1.248, 2.253, 1.373, 1.941, .018);
  pole(steel, .238, 2.308, .948, 1.592, .026);
  rod(steel, [.238, 1.568, 2.308], [-.108, 1.768, 2.397], .027);
  pole(steel, -.108, 2.397, 1.646, 1.783, .15, 10, .039);
  pole(lamp, -.108, 2.397, 1.627, 1.651, .117, 10);
  finish('Operations desk and field radio');

  // A slim telescoping mast above the roofline, clamped to the doorway post.
  const mx = 2.634, mz = 3.607;
  pole(steel, mx, mz, 0, .176, .14, 8, .078);
  pole(steel, mx, mz, .157, 2.477, .055);
  pole(edge, mx, mz, 2.463, 3.547, .038);
  pole(steel, mx, mz, 3.528, 4.56, .023);
  for (const h of [.514, 1.855]) {
    box(steel, mx, h, 3.508, .219, .097, .227);
    pole(brass, mx, mz, h - .043, h + .043, .083);
  }
  for (const h of [2.412, 3.503]) pole(rubber, mx, mz, h, h + .138, .062);
  pole(gold, mx, mz, 4.439, 4.572, .037);
  pole(red, mx, mz, 4.568, 4.659, .049, 8, .028);
  for (const s of [-1, 1]) {
    rod(edge, [mx, 3.549, mz], [mx + .333 * s, 3.162, mz], .015, 6);
    rod(rubber, [mx + .321 * s, 3.179, mz], [mx + .346 * s, 3.148, mz], .024, 6);
  }
  box(olive, 2.018, .405, 3.773, .61, .81, .445, .059);
  box(shade, 2.018, .223, 3.778, .634, .115, .47);
  box(shade, 2.018, .654, 3.778, .634, .115, .47);
  box(steel, 2.018, .846, 3.775, .429, .065, .161);
  box(steel, 2.018, .441, 4.003, .404, .235, .04);
  box(black, 2.018, .44, 4.028, .331, .152, .02);
  box(display, 1.951, .44, 4.047, .122, .062, .017);
  rod(red, [2.1, .438, 4.041], [2.1, .438, 4.079], .041);
  const cord = [[2.22,.827,3.75],[2.27,1.058,3.658],[2.424,1.146,3.611],[mx,1.111,mz]];
  for (let i = 0; i < cord.length - 1; i++) rod(rubber, cord[i], cord[i + 1], .023, 6);
  finish('Mast and portable relay pack');

  // Rear service bay. A ribbed air hose joins the frame to the wall collar.
  box(olive, -.872, 1.23, -3.432, 1.024, 1.241, .094, .043);
  box(shade, -.872, 1.511, -3.498, .813, .497, .065);
  for (let i = 0; i < 5; i++) {
    box(light, -.872, 1.308 + .095 * i, -3.555, .752, .049, .094, 0, -.35);
  }
  rod(shade, [-.872,.753,-3.438], [-.872,.753,-3.653], .38, 12);
  rod(rubber, [-.872,.753,-3.632], [-.872,.753,-4.014], .291, 12);
  for (let i = 0; i < 5; ++i) {
    const z = -3.675 - i * .064;
    rod(steel, [-.872, .753, z], [-.872, .753, z - .026], .318, 12);
  }
  box(sand, -.551, .584, -4.375, 1.666, .992, .754, .072);
  box(steel, -.541, .501, -4.759, 1.546, .706, .047);
  box(black, -.87, .514, -4.785, .777, .548, .024);
  for (let i = 0; i < 7; ++i) {
    box(edge, -.87, .291 + i * .074, -4.807, .711, .024, .042);
  }
  box(rubber, -.099, .62, -4.794, .476, .255, .034);
  for (let i = 0; i < 3; ++i) {
    const x = -.229 + .134 * i;
    rod([gold, red, edge][i], [x,.624,-4.811], [x,.624,-4.872], .044);
  }
  for (const s of [-1, 1]) {
    const x = -.551 + s * .837;
    box(rubber, x, .062, -4.375, .18, .124, .95);
    for (const q of [-1, 1]) {
      pole(steel, x, -4.375 + q * .413, .078, 1.153, .041);
    }
    rod(steel, [x,1.131,-4.833], [x,1.131,-3.928], .044);
  }
  for (const z of [-4.786, -3.969]) {
    rod(steel, [-1.412,1.133,z], [.315,1.133,z], .041);
  }
  for (const z of [-3.388, -3.563]) {
    box(olive, 1.486, 1.111, z, 1.61, 1.764, .089);
  }
  box(shade, 1.486, 1.873, -3.509, 1.774, .399, .253, .041);
  box(shade, 1.486, .951, -3.44, 1.755, 1.665, .186);
  for (const d of [-1,1]) {
    box(sand, 1.486 + .581 * d, 1.116, -3.618, .077, 1.732, .03);
    box(steel, 1.486 + .581 * d, 1.504, -3.642, .129, .151, .035);
  }
  rod(light, [.634,.282,-3.626], [2.338,.282,-3.626], .082, 10);
  finish('Rear cooling unit and lowered service blind');
  return root;
}
