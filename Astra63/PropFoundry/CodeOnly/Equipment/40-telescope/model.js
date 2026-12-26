import * as THREE from 'three';

// The Meridian — the captain's chart-reading glass. All dimensions below are mm.
export const view = [0.56, 0.34, 1];
const TAU = Math.PI * 2;
const { sin, cos, PI } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const polar = (x, r, a) => V(x, r * sin(a), r * cos(a));
const lerp = (a, b, t) => a + (b - a) * t;

// Painted surfaces are drawn in the unfolded coordinates of each sleeve.
function paintwork() {
  let state = 57423;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  function panel(w, h, length, girth, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const p = c.getContext('2d');
    p.scale(w / length, h / girth);
    p.translate(0, girth / 2);
    draw(p, length, girth);
    const map = new THREE.CanvasTexture(c);
    map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }
  function graduated(p, w, h, colors) {
    const g = p.createLinearGradient(0, 0, w, 0);
    for (const [n, c] of colors) g.addColorStop(n, c);
    p.fillStyle = g;
    p.fillRect(0, -h / 2, w, h);
  }
  function mottling(p, w, h, scale, weight) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w / scale);
    c.height = Math.ceil(h / scale);
    const a = c.getContext('2d');
    const data = a.createImageData(c.width, c.height);
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] = data.data[i + 1] = data.data[i + 2] = random() * 255;
      data.data[i + 3] = 255;
    }
    a.putImageData(data, 0, 0);
    p.save();
    p.globalAlpha = weight;
    p.globalCompositeOperation = 'soft-light';
    p.drawImage(c, 0, -h / 2, w, h);
    p.restore();
  }
  function stroke(p, color, width, path) {
    p.strokeStyle = color;
    p.lineWidth = width;
    p.beginPath();
    path(p);
    p.stroke();
  }
  function line(p, color, width, ...pts) {
    stroke(p, color, width, a => {
      a.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) a.lineTo(pts[i], pts[i + 1]);
    });
  }
  function dot(p, x, y, r, color) {
    p.fillStyle = color;
    p.beginPath();
    p.arc(x, y, r, 0, TAU);
    p.fill();
  }
  function spark(p, x, y, r, color, angle = 0) {
    p.save();
    p.translate(x, y);
    p.rotate(angle);
    p.fillStyle = color;
    p.beginPath();
    p.moveTo(0, -r);
    for (let j = 0; j < 4; j++) {
      p.quadraticCurveTo(r * 0.11, -r * 0.11, r, 0);
      p.rotate(PI / 2);
    }
    p.fill();
    p.restore();
  }
  const leather = panel(768, 1536, 194, 400, (p, w, h) => {
    graduated(p, w, h, [[0, '#32151a'], [.06, '#632320'], [.16, '#9b3f24'],
      [.4, '#84311d'], [.62, '#97351d'], [.85, '#ae4929'], [.95, '#6e291e'], [1, '#371b20']]);
    mottling(p, w, h, 16, .35);
    mottling(p, w, h, 4, .17);
    // Stretched pores and broken scuffs following the grain of the hide.
    for (let i = 0; i < 27000; i++) {
      const x = w * random(), y = h * (random() - .5);
      const r = .4 + random() ** 6 * 3.3;
      line(p, i % 3 ? '#44161843' : '#ffad6652', .15 + random() * .55,
        x, y, x + r, y + sin(x * .28 + y * .045) * r * .3 + random() * .55);
    }
    for (const side of [1, -1]) {
      p.save();
      if (side < 0) { p.translate(w, 0); p.scale(-1, 1); }
      for (let x of [9, 19, 22]) {
        line(p, '#e58747', .8, x + .8, -200, x + .8, 200);
        line(p, '#461e1a', 1.25, x, -200, x, 200);
      }
      for (let y = -200; y < 200; y += 8) {
        line(p, '#481a1a', 2.9, 13, y + .6, 14, y + 6.5);
        line(p, '#e8ac63', 1.35, 12.7, y + .8, 13.7, y + 5.9);
      }
      // A stamped scalloped border with little gilt lozenges.
      for (let y = -200; y < 200; y += 40) {
        for (const [d, c] of [[1.1, '#d76a37'], [0, '#511c17']]) {
          stroke(p, c, 1.2, a => {
            a.moveTo(22, y);
            a.bezierCurveTo(22, y + 14, 25 + d, y + 15, 32 + d, y + 20);
            a.bezierCurveTo(25 + d, y + 25, 22, y + 26, 22, y + 40);
          });
        }
        spark(p, 37, y + 20, 3.3, '#efab57');
      }
      p.restore();
    }
    for (const y of [-69, 131]) {
      line(p, '#571f1b', 13, 0, y, w, y);
      line(p, '#30151a', 3, 0, y, w, y);
      for (const s of [-1, 1]) line(p, '#db743f', .8, 0, y + 6 * s, w, y + 6 * s);
      for (let x = 10; x < w - 13; x += 11) {
        dot(p, x, y - 4, 1.85, '#32161b');
        dot(p, x + 5.5, y + 4, 1.85, '#32161b');
      }
    }
    mottling(p, w, h, .46, .21);
  });

  function chart(p, w, h, night) {
    const ink = night ? '#efba64' : '#633723';
    const pale = night ? '#fff4b2' : '#fff2a3';
    const muted = night ? '#74cbc49e' : '#672d1a9e';
    const stops = night ?
      [[0, '#061529'], [.17, '#0c394a'], [.46, '#104364'], [.82, '#0c3853'], [1, '#061a29']] :
      [[0, '#60371f'], [.1, '#d48a38'], [.2, '#efb957'], [.5, '#d99540'], [.84, '#f0b758'], [1, '#8b4220']];
    graduated(p, w, h, stops);
    mottling(p, w, h, 19, .25);
    mottling(p, w, h, 2, .12);
    for (let i = 0; i < 850; i++) {
      const y = (random() - .5) * h, x = random() * w;
      line(p, i % 2 ? '#27100c0e' : '#ffd88417', .2 + random() * .8, x, y, x, y + 24 * random());
    }
    const cell = night ? h / 6 : h / 3;
    // Inclined ecliptic, paired meridians and latitude grid.
    for (let j = 1; j < 8; j++) {
      const x = j / 8 * w;
      stroke(p, muted, j % 2 ? .38 : .7, a => {
        for (let i = -160; i <= 160; i++) a.lineTo(x + 4.5 * sin(i * PI / 80), i / 320 * h);
      });
    }
    for (let i = -16; i <= 16; i++) {
      const y = i / 32 * h;
      stroke(p, muted, .48, a => {
        a.moveTo(0, y);
        a.quadraticCurveTo(w * .48, y + 17 * cos(i * TAU / 16), w, y);
      });
    }
    for (const offset of [-1.2, 1.2]) {
      stroke(p, night ? '#73c0bd' : '#844122', .78, a => {
        for (let i = -192; i <= 192; i++)
          a.lineTo(w * (.5 + .32 * sin(i / 192 * TAU + .8)) + offset, i / 384 * h);
      });
    }
    for (let i = 0; i < (night ? 170 : 68); i++) {
      const x = w * (.14 + .72 * random()), y = h * (random() - .5);
      const radius = random() ** 5;
      if (radius > .63) spark(p, x, y, 2.8 * radius, ink);
      else dot(p, x, y, .28 + 1.05 * radius, ink);
    }
    // The captain uses a private seven-star constellation for navigation.
    const nodes = [[.16, .06], [.29, -.13], [.49, -.06], [.59, .16], [.77, .23], [.86, -.06], [.72, -.21]];
    for (let c = -3; c <= 3; c++) {
      const spots = nodes.map(([x, y]) => [w * x, cell * (c + (c % 2 ? -y : y))]);
      line(p, ink, 1.25, ...spots.flat());
      line(p, ink, .95, ...spots[6], ...spots[2]);
      for (let i = 0; i < spots.length; i++) {
        const [x, y] = spots[i];
        const r = i === 2 ? 8.5 : i % 2 ? 3.8 : 5.6;
        if (i === 2) stroke(p, ink, 1, a => a.arc(x, y, 6.2, 0, TAU));
        spark(p, x, y, r, ink);
        dot(p, x, y, 1.84, ink);
        dot(p, x, y, 1.1, pale);
      }
    }
    for (const x of [w * .09, w * .91]) {
      line(p, ink, 1.5, x, -h / 2, x, h / 2);
      const t = Math.sign(w * .5 - x);
      line(p, ink, .65, x + 3 * t, -h / 2, x + 3 * t, h / 2);
      if (!night) for (let j = -40; j < 40; j++) {
        const y = j * h / 80;
        line(p, ink, j % 5 === 0 ? 1.45 : .8, x, y, x + (j % 5 === 0 ? 9 : 5) * t, y);
      }
    }
    mottling(p, w, h, .66, .12);
  }
  const constellations = panel(512, 2048, 107, 482, (p, w, h) => chart(p, w, h, true));
  const astrolabe = panel(768, 1024, 140, 258, (p, w, h) => chart(p, w, h, false));
  const gold = panel(512, 512, 100, 100, (p, w, h) => {
    graduated(p, w, h, [[0, '#bd6b31'], [.13, '#efaa53'], [.42, '#ffc964'],
      [.85, '#eeaa4d'], [.97, '#ffda83'], [1, '#b16429']]);
    mottling(p, w, h, 6, .24);
    mottling(p, w, h, .8, .15);
    for (let i = 0; i < 1600; i++) {
      const x = random() * 100, y = random() * 100 - 50;
      line(p, i % 2 ? '#5c250c10' : '#ffffb218', .22, x, y, x + .18, y + random() * 13);
    }
  });
  const optics = panel(768, 768, 200, 200, p => {
    p.translate(100, 0);
    const g = p.createRadialGradient(15, 43, 0, 0, 0, 99);
    for (const [v, c] of [[0, '#25cfcf'], [.35, '#009ebb'], [.63, '#096697'],
      [.83, '#123364'], [.91, '#14244b'], [.97, '#157295'], [1, '#081828']]) g.addColorStop(v, c);
    p.fillStyle = g;
    p.fillRect(-100, -100, 200, 200);
    const highlight = (x, y, r, color, alpha) => {
      const g = p.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      p.globalAlpha = alpha;
      p.fillStyle = g;
      p.fillRect(-100, -100, 200, 200);
      p.globalAlpha = 1;
    };
    p.globalCompositeOperation = 'screen';
    highlight(-32, -42, 51, '#46e8ff', .72);
    highlight(24, 62, 43, '#2effd0', .8);
    p.fillStyle = '#a4feff70';
    p.beginPath();
    p.moveTo(-70, -32);
    p.bezierCurveTo(-50, -77, -9, -90, 27, -72);
    p.quadraticCurveTo(-18, -67, -43, -23);
    p.quadraticCurveTo(-69, -17, -70, -32);
    p.fill();
    for (const [r, start, end, width, color] of [[84, .21, 1.76, 3.2, '#4ac8c7'], [77, .54, 1.22, 1.6, '#85e5df'],
      [93, 2.2, 3.4, 2, '#499ec6'], [71, 3.57, 4.41, 2.5, '#b1ecff'], [68, 1.72, 2.64, .9, '#32bed9']]) {
      stroke(p, color, width, a => a.arc(0, 0, r, start, end));
    }
    for (const [x, y, r] of [[-47, -49, 14], [-27, -59, 4.8], [51, 56, 6.3], [66, -22, 2.1]]) {
      highlight(x, y, r * 2, '#c1fffa', .65);
      spark(p, x, y, r, '#e2ffff', -.31);
      dot(p, x, y, r * .19, '#fffffe');
    }
    dot(p, -64, -15, 3.3, '#c1effd');
    dot(p, -56, -20, 1.9, '#c1effd');
  });
  return { leather, astrolabe, constellations, gold, optics };
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Meridian | Captain’s spyglass';
  root.scale.setScalar(.00082);
  const scope = new THREE.Group();
  scope.name = 'Draw tubes, grip and objective';
  scope.rotation.set(.073, 0, .64);
  root.add(scope);
  const maps = paintwork();
  function material(name, color, metalness, roughness, map, extra = {}) {
    return new THREE.MeshStandardMaterial({
      name, color, metalness, roughness, map: map || null, vertexColors: true, ...extra,
    });
  }
  const brass = material('Satin spun brass', 0xffffff, .67, .33, maps.gold);
  const gilt = material('Light catching gilt relief', 0xffcd69, .65, .275);
  const pale = material('Burnished champagne gold', 0xffe4a1, .6, .27);
  const amber = material('Old honey brass', 0xda8436, .62, .37);
  const tarnish = material('Shadowed bronze', 0x85401f, .58, .42);
  const dark = material('Blued steel in the recesses', 0x101f30, .52, .37);
  const blue = material('Midnight marine enamel', 0x104265, .34, .25);
  const teal = material('Turquoise cloisonné', 0x13aea9, .34, .235);
  const gem = material('Luminous sea opal', 0x1ce0c9, .23, .18, null, {
    emissive: 0x047870, emissiveIntensity: .58,
  });
  const glass = material('Curved blue quartz optics', 0xffffff, .24, .18, maps.optics, {
    emissive: 0xffffff, emissiveMap: maps.optics, emissiveIntensity: .45,
  });
  const leather = material('Tooled chestnut calfskin', 0xffffff, .035, .61, maps.leather);
  const mahogany = material('Polished rosewood eyecup', 0x51221e, .12, .38);
  const chart = material('Ecliptic engraved in the second draw', 0xffffff, .54, .38, maps.astrolabe);
  const celestial = material('Gold constellations on indigo lacquer', 0xffffff, .28, .33, maps.constellations);
  const thread = material('Waxed linen stitches', 0xedb46d, .035, .62);
  const silk = material('Deep blue woven lanyard', 0x195173, .08, .56);

  function mesh(geometry, mat, parent = scope, name = mat.name) {
    if (!geometry.hasAttribute('color')) {
      const colors = new Float32Array(geometry.attributes.position.count * 3).fill(1);
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
    const m = new THREE.Mesh(geometry, mat);
    m.name = name;
    parent.add(m);
    return m;
  }
  function surface() {
    const xyz = [], uv = [], shades = [], faces = [], normals = [];
    function vert(point, u, v, light = 1, normal) {
      xyz.push(point.x, point.y, point.z);
      uv.push(u, v);
      shades.push(light, light, light);
      if (normal) normals.push(normal.x, normal.y, normal.z);
      return xyz.length / 3 - 1;
    }
    function fill(rows, cols, flip = false) {
      for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
        const a = i * cols + j, b = a + cols;
        if (flip) faces.push(a, b + 1, b, a, a + 1, b + 1);
        else faces.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    function finish(mat, parent, name) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
      g.setIndex(faces);
      if (normals.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      else g.computeVertexNormals();
      return mesh(g, mat, parent, name);
    }
    return { vert, faces, fill, finish };
  }
  // Turned profiles include small coves and highlights on the rims.
  function turn(mat, profile, n = 72, parent = scope, name, lens = 0) {
    const s = surface();
    const xs = profile.map(p => p[0]), xmin = Math.min(...xs), xmax = Math.max(...xs);
    const count = profile.length;
    for (let i = 0; i < count; i++) {
      const [x, r, shade = 1] = profile[i];
      const [x0, r0] = profile[Math.max(0, i - 1)], [x1, r1] = profile[Math.min(count - 1, i + 1)];
      const a0 = Math.atan2(r - r0, x - x0), a1 = Math.atan2(r1 - r, x1 - x);
      let dx = (i ? cos(a0) : 0) + (i + 1 < count ? cos(a1) : 0);
      let dr = (i ? sin(a0) : 0) + (i + 1 < count ? sin(a1) : 0);
      if (r === 0) dx = 0;
      const norm = Math.hypot(dx, dr) || 1;
      for (let j = 0; j <= n; j++) {
        const v = j / n, a = TAU * (v - .5);
        const p = polar(x, r, a);
        const light = lens ? 1 : shade * (.98 + .037 * sin(a * 3 + x * .015) + .023 * sin(a * 9 - x * .036));
        s.vert(p, lens ? .5 - p.z / (2 * lens) : (x - xmin) / (xmax - xmin || 1),
          lens ? .5 + p.y / (2 * Math.abs(lens)) : v, light, polar(-dr / norm, dx / norm, a));
        if (i && j) {
          const b = i * (n + 1) + j - 1, k = b - n - 1;
          if (r !== 0) s.faces.push(k, b, b + 1);
          if (r0 !== 0) s.faces.push(k, b + 1, k + 1);
        }
      }
    }
    return s.finish(mat, parent, name);
  }
  function rim(x, w, r, base, mat = brass, n = 72, parent = scope) {
    const l = x - w * .5, h = x + w * .5, d = Math.min(.24 * w, (r - base) * .5);
    return turn(mat, [[l, base, .56], [l, r - d, .88], [l + d, r, 1.12],
      [h - d, r], [h, r - d, .86], [h, base, .57]], n, parent);
  }
  function tube(path, r, mat, n = 16, sides = 7, parent = scope, closed = false) {
    const curve = new THREE.CatmullRomCurve3(path, closed);
    return mesh(new THREE.TubeGeometry(curve, n, r, sides, closed), mat, parent);
  }
  function orb(p, scale, mat, parent = scope, n = 12, k = 8) {
    const obj = mesh(new THREE.SphereGeometry(1, n, k), mat, parent);
    obj.scale.set(...scale);
    obj.position.copy(p);
    return obj;
  }
  function filletRing(pos, normal, major, minor, mat, parent = scope, n = 40) {
    const obj = mesh(new THREE.TorusGeometry(major, minor, 8, n), mat, parent);
    obj.position.copy(pos);
    obj.quaternion.setFromUnitVectors(V(0, 0, 1), normal.clone().normalize());
    return obj;
  }
  function lens(x, r, sag, side) {
    const profile = [];
    for (let j = 0; j <= 14; j++) {
      const ratio = side > 0 ? 1 - j / 14 : j / 14;
      profile.push([x + side * sag * (1 - ratio * ratio), ratio * r]);
    }
    turn(glass, profile, side > 0 ? 96 : 56, scope, 'Convex optical surface', r * side);
  }
  // A separate turned hardwood eyecup and its small recessed ocular.
  lens(-365, 21.8, 4.3, -1);
  turn(dark, [[-363, 21.7], [-370, 21.7], [-372, 23.5], [-371, 27], [-364, 28]], 56);
  turn(mahogany, [[-368, 24], [-373, 26], [-376, 30], [-376, 33], [-373.5, 36, 1.3],
    [-370, 37], [-365, 36], [-361, 32], [-355, 29.5], [-348, 29], [-343, 31], [-341, 34]], 56);
  rim(-365, 3, 36.8, 32, gilt, 56);
  rim(-342, 6, 35.4, 26, amber, 56);
  turn(brass, [[-341, 25], [-340, 37], [-337, 40], [-333, 40], [-330, 37], [-314, 37],
    [-311, 40], [-308, 40], [-304, 37], [-303, 32], [-295, 31], [-293, 28]], 64);
  rim(-322, 15, 38, 36, blue, 64);
  for (const x of [-330, -314]) rim(x, 2.7, 39, 36, pale, 64);
  rim(-299, 2.4, 32.6, 30, gilt, 56);
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    const tack = orb(polar(-322, 38.1, a), [3.6, 4.1, 2.1], gilt, scope, 8, 5);
    tack.rotation.x = -a;
  }

  turn(brass, [[-306, 28.4, .47], [-289, 28.4, .79], [-277, 28.4],
    [-247, 28.65], [-221, 28.8], [-205, 29, .64], [-197, 29, .44]], 56, scope, 'First draw');
  for (const x of [-281, -276, -228, -223]) rim(x, 1.7, 29.2, 27.8, tarnish, 56);
  turn(amber, [[-211, 28.7], [-210, 34], [-207, 36], [-201, 36], [-199, 42],
    [-197, 44], [-173, 44], [-170, 42.4], [-169, 39.8]], 64);
  rim(-208, 4.3, 36.6, 30, gilt, 64);
  rim(-191, 14, 45, 41, dark, 64);
  rim(-180, 7, 46.7, 42, gilt, 64);
  rim(-172, 5.2, 44.7, 39, brass, 64);
  turn(chart, [[-180, 40, .6], [-167, 40], [-148, 40.4], [-129, 40.9], [-106, 41.4],
    [-87, 41.7], [-68, 42], [-54, 42.2, .77], [-40, 42.4, .45]], 72, scope, 'Second draw • star atlas');
  rim(-164, 3, 42, 39, gilt);
  turn(tarnish, [[-65, 42], [-63, 49], [-59, 51], [-54, 51], [-47, 55], [-42, 62],
    [-37, 64], [-22, 64], [-15, 62], [-13, 57]], 72);
  rim(-60, 6.5, 52.3, 42, brass);
  rim(-51.5, 5.8, 54, 48, gilt);
  rim(-40, 6, 64.6, 54, brass);
  rim(-31, 13.5, 65.1, 61, blue);
  rim(-21, 9, 67.2, 60, brass);
  rim(-15.4, 3, 65.5, 61, pale);
  // The grip widens gently where it butts against the objective housing.
  const gripRad = x => 62.8 + .018 * (x + 25) + 1.6 * sin((x + 25) / 194 * PI);
  turn(leather, Array.from({ length: 17 }, (_, j) => {
    const x = -25 + j * 194 / 16;
    return [x, gripRad(x), .8 + Math.min(1, j / 2, (16 - j) / 2) * .2];
  }), 80, scope, 'Saddle-stitched leather handgrip');
  for (const a of [69 * TAU / 400, -131 * TAU / 400]) {
    for (let x = -4; x < 148; x += 11) {
      tube([polar(x, gripRad(x) - .4, a + .064), polar(x + 2.75, gripRad(x) + 1.15, a),
        polar(x + 5.5, gripRad(x + 5.5) - .4, a - .064)], 1, thread, 5, 5);
    }
  }
  rim(159, 9, 69.6, 62, gilt, 80);
  rim(168, 10, 72.5, 64, brass, 80);
  rim(175.5, 6, 71.6, 65, dark, 80);
  const bellRad = x => 68.9 + 20.6 * ((x - 173) / 107) ** 1.63;
  turn(celestial, Array.from({ length: 15 }, (_, j) => {
    const x = 173 + 107 * j / 14;
    return [x, bellRad(x)];
  }), 96, scope, 'Lacquered celestial globe');
  rim(180.4, 4.5, 71.6, 68, pale, 80);
  rim(273.3, 6.5, 90.7, 85, gilt, 96);
  // Heavy lens cell, undercut to leave three crisp inner concentric reveals.
  turn(brass, [[276, 85], [276, 93], [278, 95], [283, 95],
    [286, 92], [295, 92], [301, 96], [309, 97], [313, 97], [320, 97.8],
    [323, 99.4], [327, 99.4], [330, 97.5], [332.5, 95], [333, 87.5], [331, 85],
    [327, 83], [320, 83, .67], [318, 79, .49]], 96, scope, 'Turned bell rim');
  rim(290, 9, 93.2, 90, dark, 96);
  rim(290, 4.4, 93.8, 91, teal, 96);
  rim(297.7, 5.8, 96.8, 90, gilt, 96);
  rim(311, 16, 98.1, 95, blue, 96);
  rim(321, 4.6, 99.2, 95, pale, 96);
  turn(dark, [[325, 85], [329, 84], [330.2, 82], [329, 79.8], [325, 78],
    [320, 78], [318, 75.5], [316, 71.5], [309, 71.5]], 96);
  turn(gilt, [[318, 78.4], [322.5, 78], [323.5, 76.6], [322.5, 74.9],
    [318, 74.9, .77], [313, 74.2, .48]], 96);
  lens(314.5, 75, 13.5, 1);

  // Relief is formed in local coordinates then bent around the relevant sleeve.
  // Each compass point has a high ridge between a light and an amber facet.
  function rose(map, axisX, axisY, waist, diagonal, h, rise, mat, count = 8) {
    const s = surface();
    const position = (a, rx, ry, z) => V(rx * cos(a), ry * sin(a), z);
    function tri(a, b, c, shade) {
      const divisions = count === 8 ? 7 : 1;
      const index = [];
      for (let i = 0; i <= divisions; i++) {
        index[i] = [];
        for (let j = 0; j <= divisions - i; j++) {
          const u = i / divisions, v = j / divisions;
          const q = a.clone().multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v);
          const dip = .23 * Math.max(0, Math.abs(q.x) - 44) + .44 * Math.max(0, Math.abs(q.y) - 44);
          index[i][j] = s.vert(map(q.x, q.y, q.z - dip), u, v, shade);
          if (i && j) {
            s.faces.push(index[i-1][j-1], index[i][j-1], index[i-1][j]);
            s.faces.push(index[i][j-1], index[i][j], index[i-1][j]);
          }
        }
        if (i) {
          const j = divisions - i;
          s.faces.push(index[i-1][j], index[i][j], index[i-1][j+1]);
        }
      }
    }
    for (let i = 0; i < count; i++) {
      const a = TAU * i / count, half = PI / count;
      const short = i % 2 && count > 4;
      const tip = position(a, short ? diagonal : axisX, short ? diagonal : axisY, h + .8);
      const left = position(a - half, waist, waist, h);
      const right = position(a + half, waist, waist, h);
      const peak = V(0, 0, h + rise);
      tri(peak, left, tip, 1.24);
      tri(peak, tip, right, .56);
      const drop = count === 8 ? 3.3 : 2;
      const base = position(a, short ? diagonal : axisX, short ? diagonal : axisY, h - drop);
      const down = position(a + half, waist, waist, h - drop);
      const prev = position(a - half, waist, waist, h - drop);
      tri(base, tip, left, .45);
      tri(prev, base, left, .47);
      tri(base, down, right, .5);
      tri(base, right, tip, .5);
    }
    s.finish(mat, scope, 'Cut-gold star');
  }
  function bezel(map, shape, mat, n = 64) {
    const s = surface();
    for (let j = 0; j < shape.length; j++) {
      const [r, z, val = 1] = shape[j];
      for (let i = 0; i <= n; i++) {
        const a = TAU * i / n;
        s.vert(map(cos(a) * r, sin(a) * r, z), j / (shape.length - 1), i / n, val);
      }
    }
    s.fill(shape.length, n + 1);
    return s.finish(mat);
  }
  function markers(map, n, r, major, minor, width, h, mat) {
    const s = surface();
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n, length = i % 4 ? minor : major;
      const w = (i % 4 ? .62 : 1) * width * .5;
      const coords = [[r - length, -w], [r, -w], [r, w], [r - length, w]];
      const points = coords.map(([x, y]) => s.vert(map(x * cos(a) - y * sin(a),
        x * sin(a) + y * cos(a), h), x / r, y / width + .5));
      const [a0, b, c, d] = points;
      s.faces.push(a0, b, c, a0, c, d);
    }
    s.finish(mat);
  }
  function compass(a) {
    const center = 72;
    const map = (u, v, h) => polar(center + u, gripRad(center + u) + h, a + v / 65.5);
    bezel(map, [[.01, 3.5], [11, 3.5], [25, 3.5], [39.3, 3.5], [42, 2], [43, -.5]], blue);
    bezel(map, [[37, 2.6, .55], [37, 4.3], [38.8, 5.7, 1.24], [41.3, 5.7],
      [43.5, 3.6, .75], [43.5, -.3, .39]], brass, 72);
    bezel(map, [[27, 3.6], [28, 4.15], [29, 3.6]], gilt);
    markers(map, 64, 36.4, 6.7, 3.8, 1.65, 4.09, pale);
    // Four gilded needles overlay the eight shorter rhumbs.
    rose(map, 65, 54, 12.5, 29.5, 6.6, 8, gilt);
    bezel(map, [[7, 12], [9, 13.7], [11.5, 13.3], [12.5, 10.8], [12.5, 6]], amber, 40);
    bezel(map, [[8.3, 12], [8.6, 14.3], [9.9, 14.9], [11, 13]], pale, 40);
    const jewel = orb(map(0, 0, 13.2), [8.8, 8.8, 6.4], gem, scope, 24, 12);
    jewel.rotation.x = -a;
    for (let i = 0; i < 4; i++) {
      const u = (i % 2 ? -1 : 1) * 49, v = (i < 2 ? -1 : 1) * 25;
      rose((x, y, h) => map(u + x, v + y, h), 5.3, 7.2, 2.2, 0, .9, 2.2, gilt, 4);
    }
  }
  compass(0);
  compass(PI);
  for (let i = 0; i < 12; i++) {
    const angle = i * TAU / 12;
    const big = i % 3 === 0;
    rose((u, v, h) => polar(311 + u, 98.2 + h, angle + v / 98),
      7, big ? 16 : 10, 3.4, 0, .36, 2.45, big ? pale : gilt, 4);
    const tack = orb(polar(-31, 65, angle), [3.2, 3.7, 2], gilt, scope, 10, 6);
    tack.rotation.x = -angle;
  }
  // Six arched brass leaves separate the panels of the celestial globe.
  for (let i = 0; i < 6; i++) {
    const a = TAU * (i + .5) / 6;
    const s = surface();
    const widths = [[178, 6], [183, 10], [189, 8], [197, 5], [212, 2.1],
      [229, 1.75], [239, 2], [251, 4], [259, 6], [266, 11], [275, 13]];
    const sections = [[-1, -.85, .36], [-1, 1.7, .76], [-.66, 2.9, 1.15], [0, 3.8, 1.2],
      [.66, 2.9, .9], [1, 1.7, .73], [1, -.85, .36]];
    for (const [x, w] of widths) for (const [f, z, shade] of sections) {
      const radius = bellRad(x);
      s.vert(polar(x, radius + z, a + f * w / radius), (x - 178) / 97, .5 + f * .5, shade);
    }
    s.fill(widths.length, sections.length);
    s.finish(gilt, scope, 'Swept retaining leaf');
    const tack = orb(polar(266, bellRad(266) + 3.3, a), [5.7, 4.05, 2.45], teal, scope, 12, 8);
    tack.rotation.x = -a;
  }
  // Minute divisions on the face and eight blue steel lens-cell screws.
  const face = (u, v, h) => V(333 + h, v, -u);
  markers(face, 96, 94.8, 6.8, 3, 1.9, .13, tarnish);
  for (let i = 0; i < 8; i++) {
    const a = TAU * i / 8;
    const p = polar(332.5, 91.3, a);
    orb(p, [1.65, 4.2, 4.2], dark, scope, 14, 8);
    orb(p.clone().add(V(.85, 0, 0)), [1.8, 3.3, 3.3], gilt, scope, 10, 6);
    const slot = orb(p.clone().add(V(2.5, 0, 0)), [.39, .54, 2.65], tarnish, scope, 8, 5);
    slot.rotation.x = -a - .55;
  }
  // Machined knurling on the focus wheel.
  {
    const s = surface(), n = 40;
    const prof = [[-198, 43.8], [-196, 45.3], [-186, 45.3], [-184, 43.8]];
    for (const [x, r] of prof) for (let i = 0; i <= 4 * n; i++) {
      const d = i % 4;
      s.vert(polar(x, r + (d === 0 ? 0 : 1.45), TAU * i / (4 * n) + (x + 198) * .003),
        (x + 198) / 14, i / (4 * n), d === 0 ? .37 : d === 1 ? 1.18 : .83);
    }
    s.fill(prof.length, 4 * n + 1);
    s.finish(brass, scope, 'Knurled focusing collar');
  }

  // The swivel is fixed to the heavy collar, leaving the draws free to slide.
  const below = -1.36;
  const eye = polar(-31, 80, below);
  const post = orb(polar(-31, 66, below), [6.2, 6.2, 8.1], amber);
  post.rotation.x = -below;
  filletRing(eye, V(1, 0, 0), 11.25, 3.45, gilt);
  const token = new THREE.Group();
  token.name = 'Sailor’s luck | anchor and braided pendant';
  token.position.copy(eye).applyQuaternion(scope.quaternion);
  token.rotation.set(-.06, .38, .04);
  root.add(token);
  const cord = [
    V(-6.8, -12, -3), V(-3.8, -6, -2), V(0, -4.6, 0), V(4.7, -5.3, 2),
    V(7.3, -13, 3.6), V(9.1, -27, 3), V(5.6, -44, 2.1),
    V(3.6, -59, 2), V(4.1, -68, 6.6), V(1.3, -76, 5.9),
    V(0, -78, 0), V(-1, -76, -6.3), V(-3.5, -68, -7.2), V(-3.6, -57, -2),
    V(-6, -41, -2), V(-9.1, -25, -3)
  ];
  tube(cord, 3.7, silk, 70, 10, token, true);
  const cable = new THREE.CatmullRomCurve3(cord, true);
  const frames = cable.computeFrenetFrames(216, true);
  for (const offset of [0, PI]) {
    const path = [];
    for (let i = 0; i < 216; i++) {
      const t = i / 216, a = t * TAU * 19 + offset;
      path.push(cable.getPointAt(t).addScaledVector(frames.normals[i], 3.6 * cos(a))
        .addScaledVector(frames.binormals[i], 3.6 * sin(a)));
    }
    tube(path, .66, offset ? teal : thread, 216, 5, token, true);
  }
  const knot = new THREE.Group();
  token.add(knot);
  knot.rotation.z = -PI / 2;
  turn(brass, [[42, 6.4], [42, 9], [44, 10], [47, 9.6], [51, 9.1], [57, 10], [60, 9.2],
    [61, 6.5]], 28, knot, 'Crimped gold binding');
  rim(51.7, 5, 10, 8.8, teal, 28, knot);
  for (const x of [46, 57.5]) rim(x, 2.5, 10.7, 9, pale, 28, knot);
  filletRing(V(0, -83, 0), V(0, 0, 1), 10.7, 3.5, gilt, token);
  const anchor = new THREE.Shape();
  anchor.moveTo(5, -92);
  anchor.lineTo(5.5, -108);
  anchor.bezierCurveTo(4.1, -123, 3.3, -151, 8, -159.5);
  anchor.quadraticCurveTo(23.5, -155.5, 32.5, -140.5);
  anchor.lineTo(24.7, -140.7);
  anchor.lineTo(43.5, -121);
  anchor.lineTo(48.5, -147.5);
  anchor.lineTo(40.8, -144.4);
  anchor.quadraticCurveTo(31, -163.7, 13.5, -171);
  anchor.lineTo(0, -181.2);
  anchor.lineTo(-13.5, -171);
  anchor.quadraticCurveTo(-31, -163.7, -40.8, -144.4);
  anchor.lineTo(-48.5, -147.5);
  anchor.lineTo(-43.5, -121);
  anchor.lineTo(-24.7, -140.7);
  anchor.lineTo(-32.5, -140.5);
  anchor.quadraticCurveTo(-23.5, -155.5, -8, -159.5);
  anchor.bezierCurveTo(-3.3, -151, -4.1, -123, -5.5, -108);
  anchor.lineTo(-5, -92);
  anchor.closePath();
  const casting = new THREE.ExtrudeGeometry(anchor, {
    depth: 5, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 1.85, bevelSegments: 3, curveSegments: 9
  });
  casting.translate(0, 0, -2.5);
  mesh(casting, gilt, token, 'Forged anchor');
  const stock = new THREE.Group();
  stock.position.y = -109;
  stock.position.z = -2;
  token.add(stock);
  turn(brass, [[-35, 0], [-35, 4], [-31, 6.7], [-18, 5.3], [0, 5.7],
    [18, 5.3], [31, 6.7], [35, 4], [35, 0]], 28, stock);
  for (const side of [-1, 1]) {
    rim(side * 28, 5.6, 7.2, 5.4, blue, 24, stock);
    rim(side * 31.2, 2.3, 7.45, 6, pale, 24, stock);
    const z = side * 5.3;
    filletRing(V(0, -109, z), V(0, 0, 1), 8.1, 3, amber, token, 28);
    orb(V(0, -109, z), [6.6, 6.6, 5.6], gem, token, 16, 10);
    tube([V(0, -117, z), V(0, -140, z), V(0, -167, z)], 1.3, amber, 5, 6, token);
    for (const sign of [-1, 1]) {
      tube([V(0, -171, z), V(sign * 8, -166, z), V(sign * 23, -158, z),
        V(sign * 35, -143, z), V(sign * 40, -132, z)], 1.2, amber, 14, 6, token);
    }
  }
  return root;
}
