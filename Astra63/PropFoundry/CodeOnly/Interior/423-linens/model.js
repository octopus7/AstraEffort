import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 물레 | A treadle spinning wheel. +Z is the spinner's side.
export const view = [.53, .395, 1];
const { cos, sin, PI } = Math;
const TAU = 2 * PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const up = V(0, 1, 0);

function grain() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const pen = c.getContext('2d'), img = pen.createImageData(256, 512);
  for (let y = 0, i = 0; y < 512; y++) for (let x = 0; x < 256; x++, i += 4) {
    const u = x / 256 * TAU, v = y / 512 * TAU;
    const t = u + .041 * sin(v + sin(5 * u)) + .013 * sin(v * 2 + 4 * u);
    const a = sin(6 * t + 2 * sin(t * 4)) + .36 * cos(17 * t);
    const b = Math.pow(.5 + .5 * sin(17 * t + sin(t * 9) + 1.5 * cos(v)), 8);
    const g = 238 + 8 * a + 4 * sin(49 * t + 3 * cos(v)) - 29 * b;
    img.data[i] = g + 5;
    img.data[i + 1] = g - 2 * b;
    img.data[i + 2] = g - 8 * b;
    img.data[i + 3] = 255;
  }
  pen.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.name = 'Oiled hardwood figure';
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '물레';
  const batches = new Map(), wood = grain();
  function finish(name, color, roughness, metalness = 0, map = null) {
    const m = new THREE.MeshStandardMaterial({ name, color, roughness, metalness, map });
    batches.set(m, []);
    return m;
  }
  const walnut = finish('Oil-rubbed black walnut', 0x70361f, .50, 0, wood);
  const elm = finish('Honey elm', 0xbb7136, .47, 0, wood);
  const pear = finish('Turned golden pearwood', 0xe5a357, .42, 0, wood);
  const heart = finish('Burnt umber end grain', 0x442014, .58, 0, wood);
  const brass = finish('Worn brass bushings', 0xd99438, .35, .63);
  const iron = finish('Blued wrought iron', 0x43454b, .42, .5);
  const flax = finish('Waxed linen drive band', 0xf5d493, .74);
  const wool = finish('Teal homespun wool', 0x197d83, .88);
  const yarn = finish('Turquoise twisted yarn', 0x54bcb0, .85);
  function add(geo, mat, at = V(), axis = up) {
    if (axis !== up) geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, axis.clone().normalize()));
    geo.translate(at.x, at.y, at.z);
    batches.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function rotate(mat, at, axis, p, segments = 12, radialGrain = false) {
    const points = p.map(([h, r]) => new THREE.Vector2(r, h));
    const geo = new THREE.LatheGeometry(points, segments);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), idx = i % p.length;
      if (radialGrain) uv.setXY(i, v * .43, u * 5);
      else uv.setXY(i, u * .5, (p[idx][0] - p[0][0]) * 2.7);
    }
    add(geo, mat, at, axis);
  }
  function spindle(mat, p, q, profile, n = 12) {
    const d = q.clone().sub(p), h = d.length();
    rotate(mat, p, d, profile.map(([t, r]) => [h * t, r]), n);
  }
  function pin(mat, a, b, r, n = 12) {
    const d = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(r, r, d.length(), n);
    add(g, mat, a.clone().lerp(b, .5), d);
  }
  function bead(mat, p, rx, ry = rx, rz = rx, n = 12) {
    add(new THREE.SphereGeometry(1, n, 7).scale(rx, ry, rz), mat, p);
  }
  function washer(mat, p, r, t, n = 18) {
    add(new THREE.TorusGeometry(r, t, 6, n), mat, p);
  }
  function cord(mat, pts, r, steps, sides = 6, closed = false) {
    const c = new THREE.CatmullRomCurve3(pts, closed);
    add(new THREE.TubeGeometry(c, steps, r, sides, closed), mat);
  }
  // An apron or board in the XZ plane with the edge eased on both faces.
  function board(mat, center, path, h, fillet, pitch = 0) {
    const shape = new THREE.Shape(path.map(([x, z]) => new THREE.Vector2(x, -z)));
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: h - 2 * fillet, bevelSegments: 2, bevelSize: fillet, bevelThickness: fillet, bevelEnabled: true
    });
    g.translate(0, 0, fillet - h / 2);
    g.rotateX(-PI / 2);
    const uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 1.23 * (pos.getZ(i) + pos.getY(i)), 1.46 * pos.getX(i));
    if (pitch) g.rotateX(pitch);
    add(g, mat, center);
  }
  function plank(mat, center, w, h, d, cut, r) {
    const x = w / 2 - r, z = d / 2 - r;
    board(mat, center, [[x-cut,z],[x,z-cut],[x,-z+cut],[x-cut,-z],[-x+cut,-z],
      [-x,-z+cut],[-x,z-cut],[-x+cut,z]], h, r);
  }
  const wx = -.234, wy = .757, R = .359, X = .352, Y = .752, wheel = V(wx, wy, 0);
  const alongZ = V(0, 0, 1);
  // Four raked feet and a tenoned treadle stretcher.
  const leg = [[0,0],[0,.025],[.033,.031],[.07,.030],[.092,.023],[.12,.022],
    [.158,.028],[.22,.026],[.38,.019],[.55,.018],[.655,.023],[.701,.031],
    [.752,.033],[.788,.028],[.803,.025],[.848,.025],[.865,.033],[.897,.037],[1,.037]];
  for (const s of [-1, 1]) for (const k of [-1, 1]) {
    const a = V(.435 * s, .010, .205 * k), b = V(.371 * s, .311, .074 * k);
    spindle(walnut, a, b, leg, 12);
    spindle(elm, a, b, [[.10,.021],[.106,.026],[.13,.026],[.135,.021]], 12);
    spindle(pear, a, b, [[.796,.026],[.805,.027],[.829,.027],[.846,.025]], 12);
    pin(heart, V(a.x, 0, a.z), V(a.x, .014, a.z), .024);
  }
  for (const s of [-1, 1]) {
    pin(walnut, V(.411 * s, .127, -.16), V(.411 * s, .127, .16), .013);
  }
  pin(walnut, V(-.428,.088,.173), V(.428,.088,.173), .014);
  pin(elm, V(-.406,.126,-.155), V(.406,.126,-.155), .014);
  // Bench with a shaped table edge and contrasting exposed wooden tenons.
  plank(walnut, V(0,.295,0), 1.046,.044,.218,.043,.007);
  plank(elm, V(0,.329,0), 1.070,.038,.237,.044,.008);
  for (const s of [-1,1]) for (const t of [-1,1]) {
    pin(heart, V(s*.369,.345,t*.070), V(s*.369,.349,t*.070), .016);
  }
  const pedal = [[-.177,-.063],[-.185,.071],[-.151,.096],[.139,.096],
    [.165,.077],[.166,-.043],[.119,-.097],[-.157,-.097]];
  board(elm, V(-.119,.108,.261), pedal, .026, .006, -.16);
  for (const x of [-.252, .001]) {
    pin(heart, V(x-.036,.088,.173), V(x+.036,.088,.173), .022);
    pin(brass, V(x-.005,.088,.173), V(x+.005,.088,.173), .0225);
  }
  for (let i = 0; i < 4; ++i) {
    const z = .253 + i * .024;
    pin(walnut, V(-.195,.121 + (z-.261)*.161,z), V(.008,.121 + (z-.261)*.161,z), .0037, 7);
  }
  // Turned flywheel. The shallow central groove carries the linen band.
  const rim = [[-.027,.311],[-.034,.316],[-.034,.347],[-.030,.356],[-.014,.361],[-.006,.36],
    [0,.355],[.006,.36],[.014,.361],[.030,.356],[.034,.347],[.034,.316],[.027,.311],[-.027,.311]];
  rotate(walnut, wheel, alongZ, rim, 72, true);
  for (const sign of [-1,1]) {
    const at = wheel.clone();
    rotate(elm, at, V(0,0,sign), [[.030,.316],[.036,.316],[.038,.320],[.038,.325],
      [.035,.328],[.035,.341],[.036,.344],[.036,.347],[.029,.351]].reverse(), 72, true);
    washer(pear, V(wx,wy,sign*.035), .344, .0022, 72);
  }
  const spoke = [[0,.012],[.081,.014],[.099,.018],[.136,.018],[.157,.014],[.176,.012],
    [.35,.009],[.546,.0085],[.72,.011],[.76,.015],[.83,.015],[.86,.010],[.903,.011],[1,.012]];
  for (let i = 0; i < 12; i++) {
    const a = (i+.5) * TAU / 12;
    const p = r => V(wx + cos(a) * r, wy + sin(a) * r, 0);
    spindle(elm, p(.052), p(.321), spoke, 9);
    spindle(pear, p(.052), p(.321), [[.148,.014],[.156,.016],[.171,.016],[.180,.012]], 8);
    for (const s of [-1,1]) {
      const peg = p(.334);
      peg.z = .0355 * s;
      pin(heart, peg, peg.clone().add(V(0,0,-s*.003)), .0045, 8);
    }
  }
  rotate(walnut, wheel, alongZ, [[-.067,0],[-.067,.041],[-.058,.054],[-.04,.055],
    [-.031,.066],[-.023,.068],[.023,.068],[.031,.066],[.04,.055],[.058,.054],
    [.067,.041],[.067,0]], 32);
  for (const s of [-1,1]) {
    washer(pear, V(wx,wy,s*.030), .062, .005, 28);
    washer(brass, V(wx,wy,s*.054), .051, .005, 28);
  }
  // Axle saddles and fore/aft standards.
  const standard = [[0,.035],[.046,.039],[.084,.039],[.104,.031],[.127,.029],[.162,.032],
    [.19,.031],[.231,.024],[.32,.019],[.528,.016],[.625,.019],[.697,.026],
    [.749,.03],[.802,.028],[.855,.023],[.887,.03],[.907,.033],[1,.033]];
  for (const s of [-1, 1]) {
    const a = V(wx+.057,.342,s*.079), b = V(wx,.729,s*.099);
    spindle(walnut,a,b,standard,14);
    for (const t of [.112,.852]) spindle(elm,a,b,[[t-.014,.028],[t,.032],[t+.018,.032],[t+.027,.027]],12);
    plank(elm, V(wx,wy,s*.099), .074,.075,.052,.01,.005);
    pin(iron, V(wx,wy,s*.108), V(wx,wy,s*.139), .024, 16);
    washer(brass,V(wx,wy,s*.137),.019,.005,16);
    bead(walnut,V(wx,.802,s*.099),.017,.018,.017);
  }
  pin(iron, V(wx,wy,-.160), V(wx,wy,.177), .012);
  bead(brass,V(wx,wy,-.159),.015,.015,.01);
  // Throw, footman and the leather treadle eye.
  const crank = V(wx-.057, wy-.031, .174), toe = V(-.265, .151, .327);
  pin(iron,V(wx,wy,.167),crank,.011);
  pin(brass,crank.clone().add(V(0,0,-.014)),crank.clone().add(V(0,0,.027)),.012);
  spindle(elm,crank,toe,[[0,.016],[.045,.014],[.059,.012],[.103,.009],[.8,.0085],[.93,.010],[.98,.015],[1,.016]],10);
  for (const p of [crank,toe]) {
    bead(heart,p,.021,.023,.016);
    pin(brass,p.clone().add(V(0,0,.011)),p.clone().add(V(0,0,.024)),.009,10);
  }
  // Sliding mother-of-all, with tension screw and its small cross handle.
  spindle(elm,V(X,.342,.024),V(X,.544,.024),[[0,.047],[.091,.05],[.157,.046],[.18,.039],
    [.242,.04],[.29,.046],[.42,.045],[.50,.031],[.70,.027],[.82,.032],[.87,.045],[1,.048]],16);
  plank(walnut,V(X,.552,.05),.151,.048,.405,.025,.008);
  plank(elm,V(X,.579,.05),.155,.018,.412,.023,.004);
  pin(heart,V(.503,.315,0),V(.589,.315,0),.021);
  spindle(elm,V(.542,.315,0),V(.611,.315,0),[[0,.023],[.10,.028],[.23,.027],[.42,.018],[.68,.026],[.88,.028],[1,.018],[1,0]]);
  pin(walnut,V(.589,.254,-.025),V(.589,.376,.025),.008,9);
  for (const s of [-1,1]) bead(pear,V(.589,.315+.061*s,.025*s),.011,.012,.011);
  for (const z of [-.101,.213]) {
    spindle(walnut,V(X,.584,z),V(X,.737,z),standard.map(([t,r])=>[t,r*.78]));
    bead(elm,V(X,Y,z),.028,.034,.027);
    bead(pear,V(X,Y+.034,z),.015,.017,.015);
  }
  pin(iron,V(X,Y,-.147),V(X,Y,.258),.010);
  washer(brass,V(X,Y,.244),.012,.004,14);
  // Whorl and bobbin, both carried by the same spindle.
  rotate(walnut,V(X,Y,0),alongZ,[[-.052,0],[-.052,.023],[-.041,.031],[-.033,.03],[-.03,.049],
    [-.021,.059],[-.008,.059],[0,.053],[.008,.059],[.018,.059],[.024,.047],[.024,0]],28);
  for (const z of [.036,.155]) {
    rotate(elm,V(X,Y,z),alongZ,[[-.006,0],[-.006,.054],[-.003,.059],[.004,.059],[.007,.054],[.007,0]],24);
    washer(pear,V(X,Y,z+.003),.058,.002,24);
  }
  const fleece = [[.038,.039]];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    fleece.push([.041+.109*t,.047 + .0012*sin(2.9*i)+.003*cos(t*TAU)]);
  }
  fleece.push([.151,.035]);
  rotate(wool,V(X,Y,0),alongZ,fleece,20);
  const wraps = [];
  for (let j = 0; j <= 110; j++) {
    const t = j / 110, a = t * TAU * 10, r = .0475+.003*cos(t*TAU);
    wraps.push(V(X+r*sin(a),Y+r*cos(a),.042+t*.107));
  }
  cord(yarn,wraps,.002,132,5);
  pin(heart,V(X-.08,Y,.177),V(X+.08,Y,.177),.010);
  for (const s of [-1,1]) {
    const x = X+.079*s;
    pin(walnut,V(x,Y,.024),V(x,Y,.178),.011);
    bead(elm,V(x,Y,.175),.012,.014,.013);
    for (const z of [.046,.081,.116,.149]) washer(brass,V(x,Y+.013,z),.006,.0018,8);
  }
  cord(yarn,[V(X+.043,Y+.018,.094),V(X+.079,Y+.019,.08),V(X+.079,Y+.019,.152),
    V(X+.062,Y+.016,.176),V(X+.013,Y+.013,.187)],.00225,14,5);
  // Solve both external tangents, then sample the portions in contact with each wheel.
  const small = .056, distance = Math.hypot(X-wx,Y-wy);
  const phi = Math.acos((R-small)/distance), theta = Math.atan2(Y-wy,X-wx);
  const route = [];
  for (let i = 0; i <= 46; i++) {
    const a = theta + phi + (TAU - 2*phi)*i/46;
    route.push(V(wx + R*cos(a), wy + R*sin(a), 0));
  }
  for (let i = 0; i <= 18; ++i) {
    const a = theta - phi + 2*phi*i/18;
    route.push(V(X + small*cos(a), Y + small*sin(a), 0));
  }
  const string = new THREE.CurvePath();
  for (let i = 0; i < route.length; ++i) string.add(new THREE.LineCurve3(route[i],route[(i+1)%route.length]));
  add(new THREE.TubeGeometry(string, 170, .0037, 6, true),flax);
  for (const [mat, parts] of batches) {
    const geometry = mergeGeometries(parts);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = mat.name;
    root.add(mesh);
    for (const g of parts) g.dispose();
  }
  const bb = new THREE.Box3().setFromObject(root);
  for (const obj of root.children) {
    obj.geometry.translate(-(bb.min.x+bb.max.x)/2, -bb.min.y, -(bb.min.z+bb.max.z)/2);
  }
  return root;
}
