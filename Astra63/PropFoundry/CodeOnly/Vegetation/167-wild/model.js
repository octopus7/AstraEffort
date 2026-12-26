import * as THREE from 'three';

// 덩굴 다발. Hang the woody crown at the lip of a rock or beam.
// Ground pivot is directly under the cluster, at the lowest living tip.
export const view = [.30, .14, 1];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const { sin, cos, PI, pow } = Math;
const TAU = 2 * PI;
const color = hex => new THREE.Color(hex);

// A folded blade, with a cordate shoulder, two prominent lobes and a drip tip.
// Width, height of edge, height at central midrib, and height of the fold.
const outline = [
  [.002, .02, .02, .0], [.205, -.045, .067, .034],
  [.315, .08, .145, .05], [.297, .231, .229, .033],
  [.457, .259, .327, .061], [.30, .469, .460, .049],
  [.204, .529, .557, .03], [.178, .665, .666, .018],
  [.071, .842, .843, .005], [.001, 1, 1, 0],
];

function veins() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const pen = c.getContext('2d');
  pen.scale(256, 256);
  pen.translate(.5, .075);
  pen.scale(1, .9);
  const light = pen.createLinearGradient(-.45, 0, .45, 0);
  for (const [x, col] of [[0, '#fffdca'], [.25, '#e7f7df'], [.47, '#cde8d8'],
    [.5, '#e5fabe'], [.55, '#a5c3bf'], [.88, '#d7f0c3'], [1, '#ffffde']]) light.addColorStop(x, col);
  pen.fillStyle = light;
  pen.fillRect(-.5, -.1, 1, 1.2);
  function stroke(x, y, a, b, c, d, width, pigment) {
    pen.lineCap = 'round';
    pen.lineWidth = width;
    pen.strokeStyle = pigment;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.quadraticCurveTo(a, b, c, d);
    pen.stroke();
  }
  for (const side of [1, -1]) {
    pen.save();
    pen.scale(side, 1);
    for (const [y, x, tip, q] of [[.045,.215,.013,.05],[.09,.292,.13,.113],
      [.14,.425,.278,.21],[.215,.289,.399,.297],[.33,.236,.502,.435],
      [.45,.183,.609,.57],[.58,.139,.726,.672],[.708,.069,.823,.79]]) {
      stroke(0, y + .01, x * .55, q + .012, x, tip, .020, '#5f934533');
      stroke(0, y, x * .55, q, x, tip, .013, '#fbffbeac');
      stroke(0, y, x * .55, q, x, tip, .004, '#fcffe0');
    }
    stroke(.138, .194, .209, .253, .283, .314, .006, '#feffc582');
    stroke(.222, .222, .279, .219, .327, .214, .006, '#feffc582');
    pen.restore();
  }
  stroke(.007, .02, .014, .5, 0, .948, .037, '#45753044');
  stroke(0, .02, 0, .4, 0, .874, .015, '#fffcc8');
  stroke(0, .05, 0, .23, 0, .47, .025, '#ffffcb');
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.name = 'Pale branching ivy veins';
  return map;
}

function stream() {
  const xyz = [], rgb = [], uv = [], indices = [];
  return {
    start() { return xyz.length / 3; },
    put(p, c, u, v) {
      xyz.push(p.x, p.y, p.z);
      rgb.push(c.r, c.g, c.b);
      uv.push(u, v);
    },
    tri(a, b, c) { indices.push(a, b, c); },
    mesh(root, name, opts) {
      const g = new THREE.BufferGeometry();
      for (const [id, values, count] of [['position', xyz, 3], ['color', rgb, 3], ['uv', uv, 2]]) {
        g.setAttribute(id, new THREE.Float32BufferAttribute(values, count));
      }
      g.setIndex(indices);
      g.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ name, vertexColors: true, ...opts });
      const mesh = new THREE.Mesh(g, mat);
      mesh.name = name;
      root.add(mesh);
    }
  };
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '덩굴 다발';
  const stems = stream(), blades = stream();
  let seed = 712887;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const bark = color(0x78432d), fresh = color(0xa3b545), twigs = color(0x77822d);
  function vine(points, r, end, shade, tip, steps, sides) {
    const path = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    path.arcLengthDivisions = steps * 2;
    const frame = path.computeFrenetFrames(steps, false);
    const start = stems.start();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, p = path.getPointAt(t);
      const tint = shade.clone().lerp(tip, t * t);
      for (let j = 0; j < sides; j++) {
        const a = j * TAU / sides;
        const radius = (r * (1 - t) + end * t) * (1 + .057 * sin(t * 20 + a * 2));
        const pt = p.clone().addScaledVector(frame.normals[i], radius * cos(a))
          .addScaledVector(frame.binormals[i], radius * sin(a));
        stems.put(pt, tint.clone().multiplyScalar(.95 + .19 * sin(a * 2 + t * 4)), j / sides, t);
        if (i !== steps) {
          const a0 = start + i * sides + j, b0 = start + i * sides + (j + 1) % sides;
          stems.tri(a0, b0, a0 + sides);
          stems.tri(b0, b0 + sides, a0 + sides);
        }
      }
    }
    const last = start + steps * sides;
    for (let j = 1; j + 1 < sides; ++j) {
      stems.tri(start, start + j + 1, start + j);
      stems.tri(last, last + j, last + j + 1);
    }
    return path;
  }
  function leaf(source, size, turn, lean, shade) {
    const forward = V(sin(turn), 0, cos(turn)), right = V(cos(turn), 0, -sin(turn));
    const start = source.clone().addScaledVector(forward, size * (.31 + rand() * .22))
      .addScaledVector(right, lean * size * .48);
    start.y += size * (rand() * .31 - .055);
    const elbow = source.clone().lerp(start, .56);
    elbow.y += size * .094;
    vine([source, elbow, start], .006, .0035, twigs, fresh, 3, 4);
    const tilt = .065 + rand() * .59;
    const width = right.clone().multiplyScalar(cos(lean));
    width.y += sin(lean);
    const down = right.clone().multiplyScalar(sin(lean) * cos(tilt)).addScaledVector(forward, sin(tilt));
    down.y = -cos(lean) * cos(tilt);
    const out = down.clone().cross(width).normalize();
    const taper = .88 + .24 * rand(), bend = .17 + rand() * .21, twist = (rand() - .5) * .32;
    const first = blades.start();
    for (let j = 0; j < outline.length; j++) {
      const [w, h, v, fold] = outline[j];
      for (let k = -2; k <= 2; ++k) {
        const u = k * .5, f = Math.abs(u), y = v + (h - v) * f;
        const p = start.clone().addScaledVector(width, size * (u * w * taper + twist * v * v))
          .addScaledVector(down, size * y).addScaledVector(out, size * (
            bend * v * (1 - v) * 1.88 - fold * f + u * twist * w - .093 * pow(v, 5)));
        const tint = shade.clone().lerp(color(0xe6ef6c), .077 * v * v + .024 * f);
        tint.multiplyScalar(.66 + .34 * Math.min(v * 2.2, 1) + (u < 0 ? .065 : 0));
        blades.put(p, tint, .5 + u * w, .925 - y * .9);
        if (k < 2 && j < outline.length - 1) {
          const ix = first + j * 5 + k + 2;
          blades.tri(ix, ix + 5, ix + 1);
          blades.tri(ix + 5, ix + 6, ix + 1);
        }
      }
    }
  }
  // The large cords interlace at their crotch, then separate into falls of different lengths.
  const paths = [
    [[-.23,1.52,-.10],[-.12,1.56,.022],[.035,1.455,.11],[.092,1.25,.135],[-.036,1.04,.085],
      [-.068,.826,.122],[.028,.57,.138],[-.035,.363,.110],[-.025,.176,.105],[.06,.059,.112]],
    [[.135,1.535,-.11],[-.091,1.493,-.021],[-.242,1.308,.037],[-.19,1.119,.09],
      [-.296,.929,.112],[-.293,.710,.047],[-.209,.571,-.012],[-.226,.412,-.019]],
    [[-.176,1.508,-.044],[.065,1.512,-.058],[.269,1.357,.064],[.239,1.102,.048],
      [.162,.878,.029],[.249,.655,.096],[.203,.522,.12],[.164,.316,.088]],
    [[.202,1.456,.057],[.03,1.558,-.071],[-.109,1.419,-.131],[-.046,1.181,-.127],
      [.104,.982,-.132],[.031,.779,-.092],[.009,.538,-.047],[.083,.347,-.039]],
    [[-.206,1.387,.035],[-.31,1.358,-.01],[-.391,1.228,-.054],[-.373,1.038,-.08],[-.446,.841,-.104]],
    [[.269,1.346,.062],[.363,1.262,-.057],[.367,1.043,-.09],[.433,.94,-.014],[.452,.81,.021]],
  ];
  const specs = [[12,.213,.022],[9,.188,.018],[10,.203,.019],[10,.208,.018],[5,.154,.012],[5,.147,.012]];
  const colors = [0x337644, 0x246753, 0x629332, 0x207352, 0x7aab34, 0x4d9b49, 0x197457];
  const branches = [];
  for (let b = 0; b < paths.length; b++) {
    const [count, width, radius] = specs[b];
    const path = vine(paths[b].map(p => V(...p)), radius, .004, bark, fresh, count * 3 + 7, 7);
    branches.push(path);
    for (let i = 0; i < count; i++) {
      const f = (i + rand() * .32) / count, t = .062 + .891 * f;
      const size = width * (.84 + .29 * rand()) * (1.03 - .46 * f * f);
      const side = (i % 2 === 0 ? 1 : -1) * (b === 4 ? -1 : 1);
      const turn = (b === 3 ? PI : (b % 2 === 0 ? .16 : -.16)) + side * (.3 + rand() * 1.26);
      const shade = color(colors[Math.floor(rand() * colors.length)]);
      shade.lerp(color(0xc0d940), .006 + .20 * pow(f, 3) + .18 * pow(1 - f, 6));
      leaf(path.getPointAt(t), size, turn, side * (.09 + rand() * .68), shade);
    }
  }
  // New shoots clasp the older wood. Each free end coils around its own axis.
  function spiral(branch, t, side, radius, dz, angle) {
    const start = branches[branch].getPointAt(t), points = [start];
    for (let i = 0; i <= 20; i++) {
      const a = i / 20, theta = TAU * 1.23 * a;
      const r = radius * (1 - .85 * a);
      const x = (1.52 * radius - cos(theta) * r), y = sin(theta) * r;
      points.push(start.clone().add(V(side * (x * cos(angle) + y * sin(angle)),
        y * cos(angle) - x * sin(angle), dz * (.30 + .70 * a))));
    }
    vine(points, .0075, .0018, twigs, fresh, 33, 5);
  }
  spiral(1, .81, -1, .071, .106, .54);
  spiral(2, .82, 1, .061, .07, .72);
  spiral(4, .39, -1, .074, .02, -.57);
  spiral(5, .56, 1, .069, .03, .34);
  spiral(0, .894, -1, .041, .065, .49);
  spiral(2, .18, 1, .057, .047, -.94);
  for (let i = 0; i < 6; i++) {
    const path = branches[i % 3];
    leaf(path.getPointAt(.098 + rand() * .105), .186 + .03 * rand(),
      (i % 2 ? PI : 0) + rand() - .5, (i - 2.5) * .43, color(i % 2 ? 0x679a44 : 0x99bf38));
  }
  const shoots = [
    [0,.245,.231,-.10,-.26,0x43974e], [0,.354,.205,.20,.57,0x79ac30],
    [0,.458,.222,-.18,-.51,0x246d44], [0,.548,.187,.31,.42,0x458b38],
    [0,.699,.172,.2,.34,0x68a935], [0,.807,.151,-.31,-.13,0x37884c],
    [0,.956,.117,.12,.55,0x62a53e], [0,1,.100,.34,.36,0xabc934],
    [1,.275,.202,-.15,-.68,0x2f855b], [1,.437,.197,.34,.24,0x528b37],
    [1,.64,.165,-.43,-.55,0x378c4c], [1,.98,.153,.18,-.51,0x77b03a],
    [2,.3,.181,.69,.41,0x328848], [2,.491,.184,.50,.56,0x548c36],
    [2,.874,.152,-.40,-.24,0x2c8156], [2,1,.121,.40,.35,0x9ebf35],
    [4,.981,.129,.28,.01,0x77af42], [5,1,.133,.54,.29,0x6f9e38],
    [3,1,.115,2.98,.4,0x85b837]
  ];
  for (const [b, t, size, turn, lean, tint] of shoots) {
    leaf(branches[b].getPointAt(t), size, turn, lean, color(tint));
  }
  for (let i = 0; i < 3; ++i) {
    const twig = [];
    for (let j = 0; j < 30; ++j) {
      const a = j * .66 + i * PI, r = .052 - j * .0012;
      twig.push(branches[i].getPointAt(.13 + j * .023).add(V(r * cos(a), 0, r * sin(a))));
    }
    twig[0] = branches[i].getPointAt(.13);
    twig[29] = branches[i].getPointAt(.797);
    vine(twig, .0065, .003, twigs, fresh, 38, 5);
  }
  stems.mesh(root, 'Ochre bark and pale spring growth', { roughness: .77 });
  blades.mesh(root, 'Veined summer ivy', { map: veins(), roughness: .71, side: THREE.DoubleSide });
  const box = new THREE.Box3().setFromObject(root);
  const offset = V(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  for (const child of root.children) child.geometry.translate(offset.x, offset.y, offset.z);
  return root;
}
