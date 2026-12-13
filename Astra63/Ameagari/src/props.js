import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { lots, lotGroup, box, cyl, rod, mat, lit, rand, emit, roadX, roadYaw } from './core.js'

export const poles = [
  { s: -22, side: 1 }, { s: -8.8, side: -1 }, { s: 6.8, side: 1 },
  { s: 19.6, side: -1 }, { s: 35.2, side: 1 }, { s: 48, side: -1 }, { s: 60, side: 1 },
]
export const car = { s: 32, offset: .26, width: 1.66, length: 3.64 }
export const poleOffset = 2.23

const pi = Math.PI, tau = 2 * pi, half = pi / 2
const v = a => new THREE.Vector3(...a)
const world = (g, ...xyz) => g.localToWorld(v(xyz)).toArray()

function group(parent, x, y, z, yaw = 0) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  parent.add(g)
  return g
}

function atStreet(scene, s, offset) {
  const a = roadYaw(s)
  return group(scene, roadX(s) + offset * Math.cos(a), 0, -s - offset * Math.sin(a), a)
}

function mesh(g, material, geometry, x = 0, y = 0, z = 0) {
  const obj = new THREE.Mesh(geometry, material)
  obj.position.set(x, y, z)
  g.add(obj)
  return obj
}

function rounded(g, material, x, y, z, w, h, d, radius, segments = 1) {
  return mesh(g, material, new RoundedBoxGeometry(w, h, d, segments, radius), x, y, z)
}

function tube(g, material, path, radius, steps, sides = 5) {
  return mesh(g, material, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(v)), steps, radius, sides))
}

function ring(g, material, x, y, z, radius, thickness, count = 32, arc = tau) {
  return mesh(g, material, new THREE.TorusGeometry(radius, thickness, 5, count, arc), x, y, z)
}

function label(w, h, draw, emissive = 0) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'))
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return new THREE.MeshStandardMaterial({
    map, emissiveMap: emissive ? map : null, emissive: 0xffffff, emissiveIntensity: emissive,
    roughness: .56,
  })
}

function text(ctx, str, x, y, size, color = '#eef5e8', max = 999) {
  ctx.font = 'bold ' + size + 'px "Yu Gothic", "Meiryo", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  ctx.fillText(str, x, y, max)
}

function poleMaterials() {
  const street = label(180, 768, c => {
    c.fillStyle = '#164958'
    c.fillRect(0, 0, 180, 768)
    c.strokeStyle = '#c3d5c4'
    c.lineWidth = 4
    c.strokeRect(7, 7, 166, 754)
    text(c, '青 葉 区', 90, 65, 39)
    c.fillStyle = '#d5dbce'
    c.fillRect(22, 88, 136, 4)
    Array.from('桜台二丁目').forEach((ch, i) => text(c, ch, 90, 183 + 106 * i, 87))
    text(c, 'Sakuradai  2', 90, 657, 21)
    text(c, '16', 90, 740, 88)
  })
  const stripe = label(512, 512, c => {
    c.fillStyle = '#282721'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#f9bb32'
    for (let i = -3; i < 8; ++i) {
      const x = 128 * i
      c.beginPath()
      c.moveTo(x, 5)
      c.lineTo(x + 64, 5)
      c.lineTo(x - 128, 501)
      c.lineTo(x - 192, 501)
      c.fill()
    }
    c.fillStyle = 'rgba(16,25,14,.15)'
    for (let x = 0; x < 512; x += 6) c.fillRect(x, 0, 2, 512)
    const rnd = rand(272)
    for (let i = 0; i < 4400; ++i) c.fillRect(rnd() * 512, rnd() * 512, rnd() * 4, rnd() * 8)
  })
  return { street, stripe }
}

// Parallel high-voltage feeders on one side, lower telephone drops on both.
// The sag varies between bundles, while the conductors in a bundle stay parallel.
function span(scene, material, a, b, sag, radius) {
  const mid = [.25, .5, .75].map(t => v(a).lerp(v(b), t)
    .add(new THREE.Vector3(0, -4 * sag * t * (1 - t), 0)).toArray())
  tube(scene, material, [a, ...mid, b], radius, sag > .45 ? 18 : 10)
}

function lamp(g, side, m) {
  const k = group(g, 0, 0, 0, side > 0 ? pi : 0)
  const enamel = mat('metal', 0x39504a, .32, .32)
  const amber = 0xffb465
  box(k, m.steel, .16, 4.53, 0, .06, .59, .13)
  tube(k, enamel, [[.1, 4.72, 0], [.42, 4.78, 0], [1, 4.99, 0], [1.24, 4.97, 0], [1.28, 4.8, 0]], .035, 18, 8)
  rod(k, m.steel, [.18, 4.32, 0], [.85, 4.94, 0], .019)
  tube(k, m.black, [[.18, 4.7, -.05], [.4, 4.58, -.04], [1, 4.95, -.03], [1.26, 4.8, -.03]], .009, 12)
  cyl(k, enamel, 1.28, 4.77, 0, .07, .099, .14, 16)
  cyl(k, enamel, 1.28, 4.66, 0, .096, .28, .107, 24)
  cyl(k, m.steel, 1.28, 4.604, 0, .285, .285, .021, 24)
  cyl(k, lit(amber, 3), 1.28, 4.586, 0, .258, .242, .018, 24)
  const globe = mesh(k, lit(0xffca87, 12), new THREE.SphereGeometry(.133, 22, 10), 1.28, 4.57, 0)
  globe.scale.y = 1.19
  for (let i = 0; i < 3; ++i) ring(k, m.steel, 1.28, 4.558 - .05 * i, 0, .142 - i * i * .009, .005, 20).rotation.x = half
  emit(k, [1.28, 4.395, 0], amber, 34, 9, 'lamp')
}

function transformer(g, x, m) {
  const shell = mat('metal', 0xa5a89c, .5, .12)
  const y = 8.02
  box(g, m.steel, x * .55, y - .27, 0, Math.abs(x) + .48, .095, .49)
  rod(g, m.steel, [0, y - .86, 0], [x, y - .24, 0], .044)
  cyl(g, shell, x, y + .18, 0, .285, .285, .86, 20)
  for (const dy of [-.235, .05, .51, .606]) cyl(g, m.steel, x, y + dy, 0, .302, .302, .035, 20)
  cyl(g, shell, x, y + .662, 0, .28, .323, .07, 20)
  for (const dx of [-.155, .155]) {
    cyl(g, m.black, x + dx, y + .78, 0, .026, .041, .22, 8)
    for (let i = 0; i < 3; ++i) cyl(g, m.ceramic, x + dx, y + .74 + .044 * i, 0, .039, .064, .031, 8)
    tube(g, m.black, [[x + dx, 8.9, 0], [x + dx, 9.16, 0], [x + dx + .36, 9.02, -.3], [x + dx + .17, 9.61, -.25], [x * 1.3, 10.13, -.12]], .017, 14)
    rod(g, m.black, [x + dx, 8.3, .19], [x + dx, 8.3, .42], .039)
    tube(g, m.black, [[x + dx, 8.3, .42], [x + dx, 7.73, .57], [x + dx, 7.37, .23], [.02, 7.33, .1]], .019, 12)
  }
  box(g, m.black, x, y + .21, .286, .14, .082, .008)
}

function pole(scene, p, i, m) {
  const g = atStreet(scene, p.s, p.side * poleOffset)
  const tall = p.side > 0
  const h = tall ? 10.65 : 8.1
  const radius = y => .19 - .082 * y / h
  cyl(g, mat('concrete', 0xc0beb0), 0, h / 2 - .018, 0, .108, .19, h + .036, 20)
  cyl(g, m.steel, 0, h, 0, .114, .118, .067, 16)
  // The raised concrete plinth straddles the U-channel's load-bearing edges.
  contact(g, m, 0, 0, .85, .91)
  rounded(g, mat('concrete', 0x79796e), .006 * p.side, .028, 0, .495, .103, .568, .021)
  cyl(g, mat('stone', 0x69685b), 0, .113, 0, .20, .217, .134, 24)
  cyl(g, m.steel, 0, .185, 0, .198, .205, .021, 24)
  mesh(g, m.stripe, new THREE.CylinderGeometry(radius(1.18) + .007, radius(.40) + .007, .78, 28, 1, true), 0, .79, 0)
  for (const y of [.38, 1.2, 1.73, 2.22, 3.26, 4.33, 4.74, 5.9, 6.3, 6.95, 7.64, 8.38, 9.42, 10.11]) {
    if (y > h) break
    cyl(g, m.steel, 0, y, 0, radius(y) + .013, radius(y) + .013, .04, 18)
    box(g, m.steel, -.14 * p.side, y, .093, .06, .065, .061)
  }
  if (i % 3 !== 1) {
    const a = -p.side * .93
    mesh(g, m.street, new THREE.PlaneGeometry(.16, .69), .197 * Math.sin(a), 1.99, .197 * Math.cos(a)).rotation.y = a
  }
  const back = .151 * p.side
  rod(g, m.black, [p.side * .187, 0, .045], [back, 6.28, .045], .031)
  rod(g, m.steel, [p.side * .17, .08, -.111], [back, 5.86, -.085], .022)
  for (let i = 0; i < 15; ++i) {
    const y = 2.58 + .408 * i
    if (y > h - .4) break
    rod(g, m.steel, [0, y, 0], [0, y, .305 * Math.pow(-1, i)], .016)
  }
  if (i === 3) {
    box(g, m.steel, .548, 7.816, -.128, 1.59, .083, .085)
    rod(g, m.steel, [0, 7.07, -.116], [1.102, 7.816, -.128], .027)
    for (const x of [.35, .792, 1.22]) {
      rod(g, m.steel, [x, 7.81, -.128], [x, 8.088, -.128], .021)
      for (let j = 0; j < 3; ++j) cyl(g, m.ceramic, x, 7.932 + j * .048, -.128, .051, .077, .031, 10)
    }
  }
  if (tall) {
    box(g, m.steel, .15, 10.13, -.12, 2.6, .087, .118)
    for (const x of [-.98, .37, 1.28]) {
      rod(g, m.steel, [x, 10.13, -.12], [x, 10.44, -.12], .033)
      for (let n = 0; n < 4; ++n) cyl(g, m.ceramic, x, 10.246 + .046 * n, -.12, .049, .087, .035, 10)
    }
    for (const d of [-1, 1]) rod(g, m.steel, [.02, 9.42, -.1], [d * .84 + .09, 10.13, -.12], .024)
    if (i !== 4) transformer(g, -.56, m)
    if (i === 2 || i === 4) transformer(g, .57, m)
  }
  for (const y of [7.33, 6.3, 5.91]) {
    box(g, m.steel, -.1 * p.side, y, .131, .93, .064, .077)
    for (const x of [-.34, .34]) cyl(g, m.black, x - .1 * p.side, y + .075, .131, .047, .047, .11, 8)
  }
  box(g, m.steel, .03, 6.63, .212, .245, .492, .163)
  box(g, m.black, -.32, 5.8, .3, .13, .202, .68)
  for (let j = 0; j < 3; ++j) {
    ring(g, m.black, .33, 6.65, .15 + .026 * j, .23, .015, 20)
    const x = -.33 - j * .04
    tube(g, m.black, [[x, 7.42, .14], [x - .37, 7.2, .13], [x, 6.54, .1], [x, 6, .14], [-.07, 5.58 - j * .07, .16], [.02, 6.55, .3]], .012, 18)
  }
  if (i !== 5) lamp(g, p.side, m)
  return g
}

function utility(scene, m) {
  const anchors = poles.map((p, i) => pole(scene, p, i, m))
  const rng = rand(301)
  // A short diagonal feeder crosses the street to the distribution arm on
  // the opposite verge. It fans into individual insulators at the receiving end.
  const near = anchors[2], far = anchors[3]
  for (const [i, x] of [.35, .792, 1.22].entries()) {
    span(scene, m.black, world(near, -.98 + .164 * i, 10.435, -.12),
      world(far, x, 8.088, -.128), .91 + .05 * i, .016)
    if (i) {
      rod(near, m.steel, [-.98 + .164 * i, 10.13, -.12], [-.98 + .164 * i, 10.435, -.12], .021)
      cyl(near, m.ceramic, -.98 + .164 * i, 10.376, -.12, .051, .067, .076, 8)
    }
  }
  for (const [height, droop, radius] of [[6.38, .58, .022], [6.32, .674, .014], [6.02, .428, .011]]) {
    span(scene, m.black, world(near, -.438, height, .13), world(far, .44, height, .13), droop, radius)
  }
  for (let i = 2; i < anchors.length; ++i) {
    const a = anchors[i - 2], b = anchors[i]
    const spans = [[-.32, 7.41, .87, .021], [.21, 7.4, .78, .012], [.22, 7.52, .76, .016],
      [-.28, 6.38, .62, .022], [-.26, 6.31, .66, .011], [.17, 6, .49, .026], [.26, 6, .71, .012]]
    if (poles[i].side > 0) {
      for (const x of [-.98, .37, 1.28]) spans.push([x, 10.435, 1.05, .014])
    }
    for (const [x, y, sag, r] of spans) {
      const z = y > 10 ? -.12 : .13
      span(scene, m.black, world(a, x, y, z), world(b, x, y, z), sag, r)
    }
    const cross = anchors[i - 1]
    for (let j = 0; j < 2; ++j) {
      span(scene, m.black, world(a, .25, 7.43, .13), world(cross, -.28 + j * .14, 6.3, .13), .67 + j * .19, .012)
    }
  }
  for (const lot of lots) {
    const g = lotGroup(scene, lot)
    const cornerX = Math.sign(-lot.gate || 1) * lot.width * .32
    const a = poles.reduce((n, p, j) => Math.abs(p.s - lot.s) < Math.abs(poles[n].s - lot.s) ? j : n, 0)
    const z = -lot.depth + .24
    rod(g, m.steel, [cornerX, 4.56, z - 1.24], [cornerX, 4.56, z], .026)
    rod(g, m.steel, [cornerX, 5.04, z - 1.24], [cornerX, 5.04, z], .026)
    rod(g, m.steel, [cornerX, 3.42, z], [cornerX, 5.36, z], .024)
    for (let j = 0; j < 2; ++j) {
      const from = world(anchors[a], -.27, j ? 6.34 : 7.41, .13)
      const to = world(g, cornerX, 5.36 - j * .23, z)
      span(scene, m.black, from, to, .33 + rng() * .32, j ? .011 : .015)
    }
    if (lot.side === 1 && lot.index === 4) {
      const x = 3.31
      rod(g, m.steel, [x, 5.33, z - 1.24], [x, 5.33, z], .027)
      rod(g, m.steel, [x, 5.25, z], [x, 5.62, z], .018)
      for (const y of [5.58, 5.43]) {
        span(scene, m.black, world(far, .43, 6.38, .13), world(g, x, y, z), .36, .015)
      }
    }
    tube(g, m.black, [[cornerX, 3.42, z], [cornerX, 3.13, z], [cornerX, 3.1, z - 1.24]], .017, 8)
  }
}

function shadowMaterial() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#000000bf')
  grad.addColorStop(.45, '#0000009c')
  grad.addColorStop(.78, '#00000024')
  grad.addColorStop(1, '#00000000')
  c.fillStyle = grad
  c.fillRect(0, 0, 128, 128)
  return new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false,
  })
}

function contact(g, m, x, z, w, d) {
  const shadow = mesh(g, m.shadow, new THREE.PlaneGeometry(w, d), x, .018, z)
  shadow.rotation.x = -half
  shadow.receiveShadow = shadow.castShadow = false
}

function acLabel() {
  return label(300, 360, c => {
    c.fillStyle = '#d6d7cb'
    c.fillRect(0, 0, 300, 360)
    c.fillStyle = '#2b5569'
    c.fillRect(0, 0, 300, 68)
    text(c, 'K  A  I   •   AIR', 150, 47, 32)
    text(c, '家庭用エアコン', 150, 104, 28, '#32312f')
    const rng = rand(156)
    for (let i = 0; i < 15; ++i) {
      c.fillStyle = '#59594f'
      c.fillRect(6, 117 + i * 10, 115 + rng() * 165, 4)
    }
    c.fillStyle = '#ddb544'
    c.fillRect(4, 278, 292, 40)
    text(c, '⚠  注 意', 150, 310, 33, '#32312f')
    text(c, '冷媒 R32     100V', 150, 345, 22, '#32312f')
  })
}

// Floor-mounted split-system condenser, with the grille standing clear of the fan.
function compressor(parent, x, m, n) {
  const g = group(parent, x, 0, .25)
  const plastic = mat('metal', n % 2 ? 0xf4eeda : 0xd2d6c7, .52, .06)
  const grating = mat('plain', 0xadb0a2, .55, .12)
  const fin = mat('metal', 0x455451, .48)
  contact(g, m, 0, 0, 1.37, .61)
  for (const dx of [-.292, .292]) {
    contact(g, m, dx, 0, .31, .626)
    box(g, mat('concrete', 0x989988), dx, .05, 0, .13, .1, .405)
    box(g, m.black, dx, .108, 0, .105, .016, .29)
    box(g, grating, dx, .126, 0, .125, .02, .367)
  }
  rounded(g, plastic, 0, .432, 0, .846, .59, .341, .025)
  box(g, grating, 0, .707, 0, .855, .012, .346)
  rounded(g, plastic, 0, .727, 0, .867, .039, .356, .012)
  box(g, grating, .182, .424, .171, .006, .544, .005)
  box(g, m.black, .302, .562, .173, .13, .026, .012)
  mesh(g, m.acLabel, new THREE.PlaneGeometry(.118, .142), .311, .344, .172)
  for (const y of [.179, .672]) {
    for (const x of [-.38, .203, .393]) cyl(g, m.steel, x, y, .172, .007, .007, .008, 6, half)
  }
  box(g, fin, -.424, .43, 0, .01, .47, .258)
  for (let j = 0; j < 13; ++j) box(g, grating, -.43, .218 + j * .035, 0, .01, .012, .26)
  for (const z of [-.087, .087]) box(g, plastic, -.432, .432, z, .014, .48, .018)
  const cx = -.115, cy = .424
  cyl(g, m.black, cx, cy, .174, .247, .247, .012, 40, half)
  for (let n = 0; n < 4; ++n) {
    const a = n * half
    const blade = mesh(g, fin, new THREE.CircleGeometry(.098, 12), cx + Math.cos(a) * .134, cy + Math.sin(a) * .134, .183)
    blade.scale.y = .52
    blade.rotation.z = a + .35
  }
  for (let n = 0; n < 11; ++n) ring(g, grating, cx, cy, .203, .054 + .0194 * n, .0034, 24)
  ring(g, plastic, cx, cy, .18, .242, .017, 36)
  for (let n = 0; n < 10; ++n) {
    const a = n * pi / 5
    rod(g, grating, [cx, cy, .207], [cx + .247 * Math.cos(a), cy + .247 * Math.sin(a), .202], .005, 5)
  }
  cyl(g, plastic, cx, cy, .204, .058, .065, .02, 24, half)
  box(g, grating, .424, .292, -.044, .062, .235, .106)
  for (let i = 0; i < 2; ++i) {
    const d = i * .042
    tube(g, plastic, [[.442, .277 + d, -.041], [.54 + d, .277 + d, -.042], [.571 + d, .42, -.086],
      [.571 + d, .888, -.145], [.55 + d, 1, -.178], [.56 + d, 1, -.3]], .02 - d * .15, 14)
  }
  for (const y of [.51, .807]) {
    const z = -.082 - (y - .42) * .131
    box(g, grating, .592, y, z + .019, .102, .029, .009)
    for (const d of [-1, 1]) {
      const x = .592 + d * .049
      box(g, grating, x, y, (z - .225) * .5, .008, .027, z + .279)
      cyl(g, m.steel, x, y, z + .026, .008, .008, .006, 6, half)
    }
  }
  cyl(g, grating, .56, 1, -.235, .087, .081, .044, 14, half)
  tube(g, grating, [[.446, .235, -.05], [.51, .17, -.001], [.503, .031, .14], [.51, .023, .264]], .017, 10)
}

function bicycle(parent, x, m, blue) {
  const g = group(parent, x, 0, .366, blue ? -.038 : .031)
  const paint = mat('metal', blue ? 0x37637a : 0xd6b39b, .34, .42)
  const chrome = mat('plain', 0xd4d3bc, .32, .74)
  const rubber = mat('plain', 0x211f21, .82)
  const leather = mat('plain', 0x4a281e, .62)
  const axle = .328
  for (const cx of [-.514, .514]) {
    contact(g, m, cx, 0, .47, .186)
    contact(g, m, cx, 0, .18, .081)
    ring(g, rubber, cx, axle, 0, .307, .022, 40)
    ring(g, chrome, cx, axle, 0, .284, .011, 40)
    ring(g, paint, cx, axle, 0, .351, .012, 27, pi * .97).rotation.z = cx < 0 ? -.056 : .20
    cyl(g, chrome, cx, axle, 0, .038, .038, .146, 12, half)
    for (let j = 0; j < 28; ++j) {
      const a = j * tau / 28
      rod(g, chrome, [cx + .025 * Math.cos(a + .77), axle + .025 * Math.sin(a + .77), .04 * (j % 2 ? 1 : -1)],
        [cx + .285 * Math.cos(a), axle + .285 * Math.sin(a), 0], .00185, 4)
    }
  }
  const axleJoint = [-.095, .284, 0], headset = [.383, .81, 0]
  rod(g, paint, axleJoint, [-.252, .755, 0], .022)
  rod(g, chrome, [-.232, .705, 0], [-.294, .872, 0], .017)
  for (const d of [-1, 1]) {
    rod(g, paint, [-.514, axle, .063 * d], [-.235, .708, .019 * d], .013)
    rod(g, paint, [-.514, axle, .063 * d], axleJoint, .013)
    rod(g, paint, [.514, axle, .065 * d], [.413, .719, .041 * d], .016)
    rod(g, chrome, [-.514, axle, .077 * d], [-.699, .719, .078 * d], .0075)
    rod(g, chrome, [-.514, axle, .077 * d], [-.394, .719, .078 * d], .0075)
  }
  tube(g, paint, [[-.11, .323, 0], [.106, .379, 0], [.269, .49, 0], [.412, .707, 0]], .024, 12)
  tube(g, paint, [[-.16, .49, 0], [.16, .54, 0], [.384, .791, 0]], .015, 10)
  rod(g, paint, [.416, .679, 0], headset, .025)
  rod(g, chrome, headset, [.338, 1.033, 0], .015)
  tube(g, chrome, [[.164, 1.078, -.251], [.314, 1.057, -.203], [.338, 1.019, 0], [.314, 1.057, .203], [.164, 1.078, .251]], .012, 18)
  for (const d of [-1, 1]) {
    rod(g, leather, [.147, 1.079, .254 * d], [.262, 1.062, .223 * d], .018)
    rod(g, chrome, [.265, 1.057, .219 * d], [.172, 1.014, .251 * d], .006)
    rod(g, chrome, [.172, 1.014, .251 * d], [.145, 1.012, .26 * d], .006)
  }
  cyl(g, m.steel, .288, 1.067, -.199, .014, .029, .031, 10)
  cyl(g, chrome, .288, 1.087, -.199, .016, .029, .016, 10)
  tube(g, rubber, [[.26, 1.05, .228], [.424, .848, .204], [.438, .691, .057], [.452, .541, .039]], .005, 14)
  tube(g, rubber, [[.26, 1.05, -.228], [.459, .806, -.172], [.361, .721, -.045], [.138, .568, -.031],
    [-.161, .485, -.029], [-.348, .438, -.044], [-.516, .371, -.047]], .005, 24)
  rounded(g, leather, -.294, .886, 0, .224, .073, .181, .032)
  rounded(g, leather, -.189, .891, 0, .136, .062, .089, .03)
  cyl(g, chrome, -.095, .284, 0, .091, .091, .033, 20, half)
  box(g, paint, -.296, .319, .081, .495, .09, .037, 0, 0, -.059)
  for (const d of [-1, 1]) {
    rod(g, chrome, [-.095, .284, .092 * d], [-.095 + .131 * d, .284 + .078 * d, .092 * d], .013)
    box(g, rubber, -.095 + .131 * d, .284 + .078 * d, .145 * d, .068, .024, .118)
  }
  box(g, chrome, -.558, .719, 0, .393, .024, .154)
  box(g, mat('plain', 0x962521, .27), -.767, .707, 0, .031, .046, .073)
  rod(g, chrome, [-.4, .307, .082], [-.515, .012, .231], .013)
  box(g, rubber, -.516, .016, .231, .054, .026, .046)
  contact(g, m, -.516, .231, .159, .134)
  rod(g, chrome, [.513, .329, .066], [.613, .767, .079], .01)
  rod(g, chrome, [.513, .329, -.066], [.613, .767, -.079], .01)
  box(g, m.steel, .592, .767, 0, .288, .015, .302)
  // Woven open basket.
  for (let j = 0; j <= 5; ++j) {
    const r = .145 + .006 * j, y = .771 + j * .047
    for (const d of [-1, 1]) {
      box(g, m.steel, .592 + r * d, y, 0, .006, .007, r * 2)
      box(g, m.steel, .592, y, r * d, r * 2, .007, .006)
    }
  }
  for (let j = -5; j <= 5; ++j) {
    for (const d of [-1, 1]) {
      rod(g, m.steel, [.592 + j * .029, .771, d * .145], [.592 + j * .035, 1.006, d * .175], .0028, 4)
      rod(g, m.steel, [.592 + d * .145, .771, j * .029], [.592 + d * .175, 1.006, j * .035], .0028, 4)
    }
  }
}

// Each leaf is a folded, arched blade. Dark roots and bright margins read as
// separate leaves even inside the pools of light cast by the entrance lamps.
function foliage(parent, m, rng, size, kind) {
  const positions = [], colors = [], indices = []
  const point = (x, y, z, color, luminance) => {
    positions.push(size * x, size * y, size * z)
    colors.push(color.r * luminance, color.g * luminance, color.b * luminance)
  }
  const leaf = (x, y, z, angle, spread, height, width, color, droop) => {
    const start = positions.length / 3
    const dx = Math.sin(angle), dz = Math.cos(angle)
    point(x, y, z, color, .4)
    for (let j = 1; j <= 2; j++) {
      const t = j / 3
      const u = x + dx * spread * t, v = y + height * t + droop * .87, w = z + dz * spread * t
      const r = width * (j === 1 ? .94 : .73)
      point(u - dz * r, v + r * .29, w + dx * r, color, .58 + t * .7)
      point(u, v, w, color, .7 + t * .65)
      point(u + dz * r, v + r * .39, w - dx * r, color, .43 + t * .7)
    }
    point(x + dx * spread, y + height, z + dz * spread, color, 1.25)
    for (const j of [0, 1, 2, 0, 2, 3, 1, 4, 2, 4, 5, 2, 2, 5, 3, 5, 6, 3, 4, 7, 5, 5, 7, 6]) indices.push(start + j)
  }
  const leafColor = () => new THREE.Color().setHSL(.205 + rng() * .106, .33 + rng() * .22, .04 + rng() * .09)
  const blossom = kind === 0 ? new THREE.Color(0xb5baf2) : new THREE.Color(0xee86a8)
  const branches = kind === 2 ? 1 : 5
  for (let j = 0; j < branches; ++j) {
    const a = j * 2.4
    const h = kind === 2 ? .1 : (1.1 + rng() * 1.44) * (kind === 3 ? 1.8 : 1)
    const x = j === 0 ? .03 : Math.cos(a) * .81
    const z = j === 0 ? .04 : Math.sin(a) * .76
    if (kind !== 2) rod(parent, m.stem, [0, 0, 0], [x * size, h * size, z * size], .055 * size, 5)
    const count = kind === 2 ? 42 : 13
    for (let i = 0; i < count; ++i) {
      const t = .07 + i / count * .93
      const angle = i * 2.4 + a + rng() * .3
      if (kind === 2) {
        leaf(0, 0, 0, angle, .5 + t * 1.3, t * 3 - .19, .075 + rng() * .078, leafColor(), 1.6 - t)
      } else {
        leaf(x * t, h * t, z * t, angle, .39 + rng() * .69, rng() * .88 - .36, .21 + rng() * .16, leafColor(), .18 + rng() * .24)
      }
    }
    if (kind < 2) {
      for (let i = 0; i < 29; ++i) {
        const angle = i * 2.4
        const r = Math.sqrt(i / 29)
        const cx = x + Math.cos(angle) * r * .41, cz = z + Math.sin(angle) * r * .4
        const cy = h + .18 + Math.sqrt(1 - r * r) * .33
        const col = blossom.clone().multiplyScalar(.44 + .77 * rng())
        const index = positions.length / 3
        for (let j = 0; j < 5; ++j) {
          const b = angle + j * tau * .2
          point(cx + Math.cos(b) * .134, cy + Math.sin(3 * b) * .086, cz + Math.sin(b) * .134, col, j % 2 ? 1 : .73)
        }
        indices.push(index, index + 1, index + 2, index, index + 2, index + 3, index, index + 3, index + 4)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(positions.length / 3 * 2), 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(parent, m.leaf, geo)
}

function planter(g, x, m, rng, size, kind) {
  const z = .09 + size + .04 * rng()
  const h = size * (1.12 + .57 * rng())
  const glaze = m.pots[Math.floor(rng() * m.pots.length)]
  const r = size
  contact(g, m, x, z, size * 3.89, size * 3.51)
  cyl(g, glaze, x, h / 2, z, .97 * r, .69 * r, h, 20)
  cyl(g, glaze, x, h * .112, z, .763 * r, .72 * r, h * .18, 20)
  cyl(g, glaze, x, h * .936, z, 1.05 * r, 1.04 * r, h * .136, 20)
  cyl(g, m.soil, x, h + .002, z, .935 * r, .94 * r, .005, 20)
  ring(g, glaze, x, h + .004, z, .98 * r, .071 * r, 20).rotation.x = half
  foliage(group(g, x, h, z), m, rng, size, kind)
}

function utilityBucket(g, x, m) {
  const plastic = mat('plain', 0x527d8d, .49)
  const z = .25
  contact(g, m, x, z, .56, .49)
  cyl(g, plastic, x, .135, z, .158, .121, .27, 20)
  cyl(g, m.black, x, .27, z, .147, .146, .002, 20)
  ring(g, plastic, x, .271, z, .155, .011, 20).rotation.x = half
  const handle = ring(g, m.steel, x, .231, z, .163, .005, 18, pi)
  handle.rotation.x = 2.5
  rod(g, plastic, [x - .052, .103, z + .096], [x + .052, .103, z + .096], .014)
}

// All of the shop art is local. The labels share a single atlas, with the
// shelf tags beneath each drink matching its price and serving temperature.
const drinks = [
  ['雫ノ町', '天然水', '#59a4bc', '#e8fdff'], ['風芽', '深蒸し茶', '#598437', '#f5efbb'],
  ['夕やけ', 'みかん', '#df6c20', '#fff0a6'], ['朝青', 'ソーダ', '#11477d', '#ddf4fa'],
  ['八穂', '麦茶', '#bc8733', '#261f14'], ['雨宿り', '珈琲', '#312426', '#d3a668'],
  ['月兎', 'いちご', '#c85969', '#f8e5d5'], ['風芽', 'ほうじ茶', '#b48660', '#402417'],
  ['雨宿り', '微糖', '#ede1bc', '#572d1b'], ['星凪', 'ゆず', '#d1a923', '#23593e'],
]
const shelves = [
  [0, 0, 1, 1, 4, 3, 3, 2, 9],
  [4, 1, 9, 0, 2, 6, 6, 5, 8],
  [3, 9, 4, 5, 5, 8, 7, 7, 1],
]

function machineArt() {
  const wrappers = label(2048, 1024, c => {
    drinks.forEach(([brand, name, bg, fg], i) => {
      c.save()
      c.translate(i % 4 * 512, Math.floor(i / 4) * 320)
      c.fillStyle = bg
      c.fillRect(0, 0, 512, 320)
      c.fillStyle = fg
      c.fillRect(0, 17, 512, 9)
      c.fillRect(0, 295, 512, 5)
      text(c, '桜 台 清 涼 飲 料', 256, 61, 19, fg)
      c.beginPath()
      c.arc(256, 150, 79, 0, tau)
      c.fill()
      text(c, brand, 256, 171, 61, bg, 145)
      text(c, name, 256, 271, 38, fg)
      for (let n = 0; n < 10; ++n) {
        c.fillStyle = fg
        c.fillRect(20, 90 + n * 10, 108 + (n % 3) * 16, 4)
        c.fillRect(390 + n * 5, 222, 2 + n % 3, 43)
      }
      c.restore()
    })
  }, .6)
  const prices = label(1800, 216, c => {
    shelves.forEach((row, i) => row.forEach((type, j) => {
      const x = j * 200, y = i * 72
      c.fillStyle = '#ebebe2'
      c.fillRect(x, y, 200, 72)
      const hot = i === 2 && j > 2
      c.fillStyle = hot ? '#c73418' : '#1c638d'
      c.fillRect(x + 3, y + 2, 194, 29)
      text(c, hot ? 'あったか～い' : 'つめた～い', x + 100, y + 26, 23)
      text(c, '¥' + (type % 3 === 0 ? 120 : type === 5 ? 100 : 140), x + 100, y + 66, 35, '#202124')
    }))
  }, .71)
  const poster = label(768, 360, c => {
    const sky = c.createLinearGradient(0, 0, 0, 360)
    sky.addColorStop(0, '#e9e6c6')
    sky.addColorStop(1, '#b2d3cf')
    c.fillStyle = sky
    c.fillRect(0, 0, 768, 360)
    c.fillStyle = '#d77954'
    c.beginPath()
    c.arc(618, 93, 68, 0, tau)
    c.fill()
    for (let k = 0; k < 4; ++k) {
      c.fillStyle = ['#749e9c', '#467e7d', '#2d5f71', '#0e3754'][k]
      c.beginPath()
      for (let x = 0; x <= 768; x += 4) {
        c.lineTo(x, 181 + k * 41 + 22 * Math.sin(x / 58 + k) + 9 * Math.cos(x / 32) - 86 * Math.exp(-((x - 527) ** 2) / 4800))
      }
      c.lineTo(768, 360)
      c.lineTo(0, 360)
      c.fill()
    }
    text(c, '雫ノ町', 194, 119, 96, '#193951')
    text(c, '雨 あ が り の 天 然 水', 206, 174, 28, '#193951')
    text(c, '桜台清涼飲料株式会社', 607, 331, 24)
  }, .18)
  const side = label(512, 1280, c => {
    c.fillStyle = '#28517a'
    c.fillRect(0, 0, 512, 1280)
    c.fillStyle = '#c5dedc'
    c.beginPath()
    c.moveTo(256, 138)
    c.bezierCurveTo(222, 209, 157, 251, 157, 304)
    c.bezierCurveTo(157, 434, 355, 434, 355, 304)
    c.bezierCurveTo(355, 251, 290, 209, 256, 138)
    c.fill()
    text(c, '雫', 256, 353, 107, '#2d527a')
    Array.from('桜台清涼飲料').forEach((char, i) => text(c, char, 256, 544 + 93 * i, 81, '#cee3e6'))
    text(c, 'SAKURADAI', 256, 1100, 35, '#c7d8dc')
    const rng = rand(4857)
    for (let i = 0; i < 3900; ++i) {
      c.fillStyle = i % 2 ? 'rgba(32,33,38,.06)' : 'rgba(224,237,208,.045)'
      c.fillRect(rng() * 512, rng() * 1280, 1 + 7 * rng(), 2 + 59 * rng() ** 4)
    }
  }, .043)
  return { wrappers, prices, poster, side }
}

function vendingMachine(parent, x, m) {
  const g = group(parent, x, 0, 0)
  const blue = mat('metal', 0x376a93, .54, .12)
  const ivory = mat('metal', 0xdce0d5, .48, .15)
  const screen = lit(0xffefd6, 1.34)
  const trim = mat('plain', 0x98a4a4, .38, .5)
  const green = lit(0x72eda7, 1.45)
  const art = machineArt()
  contact(g, m, 0, .406, 1.76, 1.13)
  for (const d of [-1, 1]) {
    box(g, mat('concrete', 0x999d8d), .425 * d, .041, .399, .15, .082, .73)
    for (const z of [.143, .642]) {
      cyl(g, m.steel, .425 * d, .111, z, .039, .057, .079, 10)
      box(g, m.black, .425 * d, .147, z, .108, .038, .106)
    }
  }
  rounded(g, blue, 0, .993, .376, 1.14, 1.666, .627, .028)
  for (const d of [-1, 1]) {
    mesh(g, art.side, new THREE.PlaneGeometry(.574, 1.553), d * .571, .992, .364).rotation.y = d * half
    for (let j = 0; j < 7; ++j) box(g, m.black, d * .571, .228 + j * .012, .336, .009, .005, .289)
  }
  box(g, m.black, 0, .997, .691, 1.128, 1.641, .019)
  rounded(g, blue, 0, .996, .724, 1.141, 1.656, .061, .021)
  rounded(g, ivory, 0, 1.335, .754, 1.062, .896, .051, .021)
  box(g, m.steel, 0, 1.336, .781, 1.019, .854, .009)
  box(g, screen, 0, 1.337, .788, .992, .835, .008)
  for (let row = 0; row < 3; ++row) {
    const bottom = 1.568 - row * .276
    const tag = new THREE.PlaneGeometry(.979, .039)
    const uv = tag.attributes.uv
    for (let k = 0; k < uv.count; ++k) uv.setY(k, (uv.getY(k) + 2 - row) / 3)
    mesh(g, art.prices, tag, 0, bottom - .02, .835)
    box(g, ivory, 0, bottom - .043, .808, .994, .085, .049)
    for (let j = 0; j < 9; ++j) {
      const dx = (j - 4) * .109
      const i = shelves[row][j]
      const bottle = row === 0 || (row === 1 && j < 4)
      const h = bottle ? .128 : (i % 2 ? .11 : .128)
      const r = bottle ? .034 : .036
      const can = new THREE.CylinderGeometry(r, r, h, 16, 1, true)
      const tex = can.attributes.uv
      for (let k = 0; k < tex.count; ++k) {
        tex.setXY(k, (i % 4 + tex.getX(k)) / 4, 1 - (Math.floor(i / 4) + 1 - tex.getY(k)) * 320 / 1024)
      }
      mesh(g, art.wrappers, can, dx, bottom + h / 2, .807).rotation.y = pi
      cyl(g, trim, dx, bottom + .003, .807, r, r, .006, 12)
      if (bottle) {
        cyl(g, ivory, dx, bottom + h + .015, .807, .016, r, .03, 12)
        cyl(g, i % 2 ? blue : ivory, dx, bottom + h + .036, .807, .017, .017, .012, 12)
      } else cyl(g, trim, dx, bottom + h, .807, r * .91, r, .009, 12)
      const knob = cyl(g, m.black, dx, bottom - .061, .834, .017, .018, .012, 12, half)
      knob.scale.x = 2.19
      const soldOut = row === 1 && j === 3
      cyl(g, soldOut ? lit(0xf14024, 1.82) : green, dx, bottom - .061, .841, .011, .011, .006, 12, half).scale.x = 2.4
    }
  }
  box(g, ivory, -.185, .685, .76, .646, .329, .027)
  mesh(g, art.poster, new THREE.PlaneGeometry(.624, .304), -.185, .685, .776)
  rounded(g, m.steel, .347, .696, .765, .339, .335, .061, .022)
  box(g, m.black, .349, .782, .798, .278, .088, .014)
  box(g, green, .275, .796, .806, .081, .009, .003)
  box(g, lit(0xb36d29, .85), .26, .764, .806, .05, .013, .004)
  cyl(g, trim, .435, .674, .808, .054, .057, .035, 16, half)
  box(g, m.black, .435, .674, .829, .008, .057, .008)
  box(g, m.black, .267, .692, .806, .107, .044, .028)
  box(g, ivory, .267, .691, .823, .082, .006, .009)
  box(g, mat('plain', 0xd5792e, .43), .299, .602, .81, .149, .036, .038, 0, 0, -.112)
  rounded(g, m.black, -.07, .369, .766, .754, .184, .067, .023)
  box(g, m.steel, -.07, .392, .802, .696, .103, .009)
  box(g, trim, -.07, .43, .81, .698, .016, .023)
  box(g, m.black, .419, .391, .762, .114, .097, .02)
  emit(g, [0, 1.294, .902], 0xade2ff, 2.1, 3.5, 'sign')
}

function yards(scene, m) {
  for (const lot of lots) {
    const { index, side, width, gate } = lot
    const id = (side > 0 ? 10 : 0) + index
    const rng = rand(6349 + id * 117)
    const g = lotGroup(scene, lot)
    const reserved = [[gate, 1.125]]
    for (const p of poles) {
      if (p.side !== side) continue
      const a = roadYaw(p.s)
      const pos = new THREE.Vector3(roadX(p.s) + side * poleOffset * Math.cos(a), 0, -p.s - side * poleOffset * Math.sin(a))
      g.worldToLocal(pos)
      reserved.push([pos.x, .283])
    }
    function place(x, halfWidth) {
      if (Math.abs(x) + halfWidth > width / 2 - .05) return false
      if (reserved.some(([k, r]) => Math.abs(x - k) < r + halfWidth)) return false
      reserved.push([x, halfWidth])
      return true
    }
    const opposite = -Math.sign(gate)
    if (id === 14 && place(3.835, .615)) vendingMachine(g, 3.835, m)
    if ([3, 12, 15].includes(id)) {
      const x = id === 3 ? .48 : opposite * 1.25
      if (place(x, 1.08)) bicycle(g, x, m, id === 12)
    }
    if ([1, 2, 3, 5, 7, 12, 13, 14, 16, 18].includes(id)) {
      const x = id === 2 ? 1.71 : opposite * (2.4 + rng() * .64)
      if (place(x, .713)) compressor(g, x, m, id)
    }
    if (id % 4 === 2 && place(-.46, .216)) utilityBucket(g, -.46, m)
    const n = Math.floor(rng() * 4) + (index >= 2 && index <= 5 ? 6 : 2)
    let placed = 0
    for (let k = 0; k < 24 && placed < n; ++k) {
      const size = .103 + rng() * .114
      const x = k < 13 ? gate + (k % 2 ? 1 : -1) * (1.16 + size + Math.floor(k / 2) * .39) : (rng() - .5) * width
      if (!place(x, size * 1.23)) continue
      const kind = placed === 0 && id % 3 ? id % 2 : rng() > .49 ? 2 : 3
      planter(g, x, m, rng, size, kind)
      placed++
    }
  }
}

// Loft the fenders and passenger cell along the local wheelbase. The lower
// edge of the painted skin follows the tire cutouts rather than covering them.
function loft(g, material, rows) {
  const positions = [], indices = [], uvs = []
  const stride = rows[0].length
  rows.forEach((row, i) => {
    row.forEach((p, j) => {
      positions.push(...p)
      uvs.push(j / (stride - 1), i / (rows.length - 1))
      const k = i * stride + j
      if (i && j) indices.push(k - stride - 1, k - 1, k, k - stride - 1, k, k - stride)
    })
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(g, material, geo)
}

function wheel(g, m, side, z) {
  const hub = group(g, side * .723, .294, z, side * half)
  const rubber = mat('plain', 0x171818, .69)
  const alloy = mat('plain', 0xbdbdb8, .32, .68)
  mesh(hub, rubber, new THREE.CircleGeometry(.359, 30, 0, pi), 0, 0, -.016)
  ring(hub, rubber, 0, 0, 0, .231, .073, 38).scale.z = 1.31
  cyl(hub, rubber, 0, 0, .011, .277, .277, .147, 32, half)
  for (let i = 0; i < 3; ++i) ring(hub, rubber, 0, 0, .086, .21 + i * .016, .005, 34)
  cyl(hub, m.black, 0, 0, .087, .193, .193, .015, 32, half)
  ring(hub, alloy, 0, 0, .094, .187, .012, 32)
  cyl(hub, alloy, 0, 0, .102, .056, .063, .031, 24, half)
  for (let i = 0; i < 8; ++i) {
    const a = i * pi / 4
    box(hub, alloy, .111 * Math.cos(a), .111 * Math.sin(a), .102, .139, .037, .031, 0, 0, a + .087)
    if (i % 2) cyl(hub, m.steel, .037 * Math.cos(a), .037 * Math.sin(a), .12, .009, .008, .008, 6, half)
  }
  contact(g, m, side * .72, z, .63, .87)
  contact(g, m, side * .72, z, .33, .38)
}

function plate() {
  return label(440, 220, c => {
    c.fillStyle = '#e9ebdb'
    c.fillRect(0, 0, 440, 220)
    text(c, '横 浜  5 0 0', 220, 69, 56, '#113d29')
    text(c, 'せ', 51, 157, 59, '#113d29')
    text(c, '27-56', 249, 197, 133, '#113d29', 322)
  }, .29)
}

let carGlass

// This car is parked. Capture the scene once in linear HDR from just inside
// the cabin; the near planes omit the vehicle itself on all six faces.
export function captureCarProbe(renderer, scene) {
  if (!carGlass) return
  const target = new THREE.WebGLCubeRenderTarget(256, {
    type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
  })
  const probe = new THREE.CubeCamera(2.24, 126, target)
  probe.position.copy(carGlass.userData.probePosition)
  probe.update(renderer, scene)
  carGlass.uniforms.street.value = target.texture
}

function autoGlass(g) {
  const glass = new THREE.ShaderMaterial({
    uniforms: { street: { value: null } },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    premultipliedAlpha: true,
    vertexShader: `
      varying vec3 wp, n;
      varying vec2 st;
      void main(){
        st=uv;
        wp=(modelMatrix*vec4(position,1.)).xyz;
        n=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform samplerCube street;
      varying vec3 wp,n;
      varying vec2 st;
      vec3 hash(vec2 id){
        vec3 p=fract(id.xyx*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yzx+19.19);
        return fract((p.xxy+p.yxx)*p.zyx);
      }
      vec3 droplets(vec2 q){
        vec3 h=hash(floor(q));
        vec2 p=(fract(q)-.18-.64*h.xy)*vec2(1.,.82);
        float r=.021+.147*h.z*h.z;
        float v=length(p)/r;
        float mask=1.-smoothstep(.72,1.03,v);
        return vec3(mask*p/r,mask);
      }
      void main(){
        vec3 normalW=normalize(n);
        vec3 view=normalize(cameraPosition-wp);
        float scale=length(fwidth(st));
        float close=1.-smoothstep(.001,.007,scale);
        // Outside the arcs swept by the wipers, a second population of
        // smaller beads catches pinpoints of light from the local probe.
        vec2 uv=st*vec2(1.42,.85);
        vec3 beads=droplets(uv*53.)+.61*droplets(uv*119.+.37);
        beads*=close;
        normalW=normalize(normalW+vec3(beads.xy*.49,0.));
        float ndv=clamp(abs(dot(normalW,view)),0.,1.);
        float fr=.149+.76*pow(1.-ndv,4.3);
        float tint=.31+.17*smoothstep(1.27,1.51,wp.y);
        fr=mix(fr,.67,beads.z*.57);
        if(!gl_FrontFacing){
          fr*=.075;
          tint=.58;
        }
        vec3 reflected=reflect(-view,normalW);
        vec3 env=textureLod(street,reflected,.29+min(2.,scale*86.)).rgb;
        vec3 c=env*fr*vec3(.77,.91,1.)+vec3(.014,.025,.042)*tint;
        float opacity=fr+(1.-fr)*tint;
        float mist=1.-exp(-dot(wp-cameraPosition,wp-cameraPosition)*.000256);
        gl_FragColor=vec4(mix(c,vec3(.304,.238,.362)*opacity,mist),opacity);
      }
    `,
  })
  glass.userData.probePosition = v(world(g, 0, 1.31, .23))
  return glass
}

function passengerCell(g, m, gloss, chrome) {
  const charcoal = mat('plain', 0x282b2c, .85)
  const cloth = mat('plain', 0x8e8377, .9)
  const leather = mat('plain', 0x564f48, .79)
  const indicator = lit(0xff9744, .39)
  // A shaded parcel shelf and dark upper dash block the painted beltline
  // when looking down through the windows from a pedestrian's eye level.
  rounded(g, charcoal, 0, .905, -.411, 1.455, .105, 2.507, .032)
  rounded(g, charcoal, 0, .968, .575, 1.323, .137, .365, .057, 2)
  rounded(g, m.black, -.355, 1.048, .527, .367, .104, .195, .051, 2)
  rounded(g, charcoal, 0, .988, -1.213, 1.206, .209, .163, .061)
  rounded(g, charcoal, 0, 1.514, -.548, 1.146, .053, 1.261, .025)
  for (const d of [-1, 1]) {
    const x = d * .358
    const seat = group(g, x, .905, -.217)
    seat.rotation.x = -.149
    rounded(seat, leather, 0, .113, 0, .504, .376, .157, .076, 3)
    rounded(seat, cloth, 0, .131, .054, .372, .337, .108, .053, 2)
    for (const s of [-1,1]) {
      rod(seat, chrome, [s*.078,.296,0], [s*.078,.396,0], .009)
      rounded(seat, leather, s * .209, .103, .082, .095, .315, .12, .046, 2)
    }
    rounded(seat, cloth, 0, .411, .017, .277, .195, .162, .073, 3)
    rounded(seat, leather, 0, .41, .021, .282, .201, .033, .016, 2)
    rounded(g, leather, x, 1.173, -1.208, .257, .172, .144, .062, 2)
    box(g, charcoal, d * .674, 1.108, -.378, .039, .533, .086, 0, 0, d * .193)
    rod(g, gloss, [d * .615, 1.326, -.383], [d * .522, .894, -.391], .018)
    rounded(g, leather, d * .339, 1.474, .097, .412, .037, .173, .017)
    for (let j = 0; j < 6; ++j) box(g, gloss, d * .518, 1.038, .513 + j * .017, .118, .006, .007)
  }
  // Right-hand drive. The car's forward axis is +Z.
  const steering = group(g, -.357, 1.032, .327)
  steering.rotation.x = .433
  ring(steering, m.black, 0, 0, 0, .17, .018, 36)
  rounded(steering, charcoal, 0, -.015, -.002, .156, .135, .083, .036)
  for (const a of [.183, pi - .183, -half]) {
    box(steering, m.black, .119 * Math.cos(a), .119 * Math.sin(a), 0, .094, .042, .029, 0, 0, a)
  }
  cyl(steering, m.black, 0, 0, .093, .044, .05, .188, 16, half)
  for (const d of [-1,1]) ring(g, indicator, -.355 + d * .079, 1.032, .427, .049, .0023, 18, 2.73).rotation.z = .201
  rod(g, gloss, [0, 1.509, .174], [0, 1.376, .259], .016)
  rounded(g, charcoal, 0, 1.368, .251, .25, .084, .056, .025, 2).rotation.y = -.074
  rounded(g, gloss, 0, 1.369, .23, .229, .061, .023, .011).rotation.y = -.074
  box(g, m.steel, 0, 1.329, .267, .054, .012, .014)
}

function cabinGlass(g, m, cabin, gloss) {
  carGlass = autoGlass(g)
  const strip = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
  // Keep normals continuous across the gently bowed windshield but separate
  // at the A-pillars. This preserves recognisable reflections of the power lines.
  const windshield = (s, t) => {
    const u = 2 * s - 1, bulge = 1 - u * u
    const x = u * (.614 + .118 * t)
    const y = 1.458 - .632 * t + .055 * t * (1 - t) + bulge * .042
    const z = .267 + .614 * t + t * (1 - t) * .072 + bulge * (.01 + .048 * t)
    return [x, y, z]
  }
  loft(g, carGlass, strip(12, t => strip(28, s => windshield(s, t))))
  const rubber = mat('plain', 0x1b1d1e, .61)
  for (const t of [.017, .975]) {
    tube(g, rubber, strip(12, s => windshield(s, t)), t > .5 ? .038 : .016, 24, 8)
  }
  for (const s of [.019, .981]) {
    tube(g, rubber, strip(8, t => windshield(s, t)), .021, 12, 8)
  }
  for (const d of [-1, 1]) {
    const rows = cabin.map(([z, y, w]) => strip(5, u => {
      const t = d < 0 ? u : 1 - u
      const x = .764 * (1 - t) + (w + .014) * t + .069 * t * (1 - t)
      return [d * x, (.83 - .037 * z) * (1 - t) + (y - .019) * t, z]
    }))
    loft(g, carGlass, rows)
    const edge = cabin.slice(2, 9).map(([z, y, w]) => [d * (w + .016), y - .032, z])
    tube(g, rubber, edge, .021, 18, 8)
  }
  loft(g, carGlass, cabin.slice(0, 3).map(([z, y, w]) =>
    strip(18, s => [w * (2 * s - 1), y + .046 * (1 - (2 * s - 1) ** 2), z])))
  for (let i = 0; i < 11; ++i) {
    const t = i / 10
    const y = .971 + .043 * i
    const z = -1.676 + .229 * t - .098 * t * (1 - t)
    rod(g, m.black, [-.598, y, z], [.598, y, z], .0017, 4)
  }
  // Two offset wiper blades with articulated arms and spring housings.
  for (const [x, spread, t] of [[.052, .481, .837], [.529, .414, .889]]) {
    const blade = strip(10, u => {
      const pos = windshield(x + spread * u, t + .042 * u)
      pos[1] += .006
      pos[2] += .006
      return pos
    })
    tube(g, rubber, blade, .008, 16, 6)
    const pivot = windshield(x + .031, .953)
    const mount = blade[5]
    const elbow = [mount[0] - .181, mount[1] - .009, mount[2] + .046]
    rod(g, gloss, pivot, elbow, .011)
    rod(g, gloss, elbow, mount, .008)
    cyl(g, m.black, ...pivot, .021, .025, .034, 12, .79)
    rounded(g, m.black, mount[0], mount[1] + .003, mount[2] + .012, .071, .022, .029, .008)
  }
}

function hatchback(scene, m) {
  const g = atStreet(scene, car.s, car.offset)
  g.rotation.y += .065
  const paint = mat('plain', 0xb3c1c4, .265, .49)
  const gloss = mat('plain', 0x141a21, .17, .31)
  const chrome = mat('plain', 0xd1d8d3, .21, .74)
  const glazing = mat('plain', 0x1f3542, .069, .46)
  const tail = lit(0xdf281c, 1.88)
  const registration = plate()
  contact(g, m, 0, 0, 2.54, 5.26)
  contact(g, m, 0, 0, 2.16, 4.69)
  box(g, m.black, 0, .382, -.03, 1.356, .356, 3.4)

  // Rear to nose. Closely spaced samples run across each wheel opening.
  const body = []
  for (let i = 0; i <= 112; ++i) {
    const z = (i / 112 - .5) * 3.505
    const curve = Math.max(0, Math.abs(z) - 1.45)
    const width = .834 - curve * curve - .021 * Math.max(0, 1 - z * z)
    const belt = .864 - .035 * z - .39 * Math.max(0, z - 1.36) ** 2
    const wheelDist = Math.abs(Math.abs(z) - 1.087)
    const arch = wheelDist > .347 ? .192 : .303 + Math.sqrt(.347 ** 2 - wheelDist ** 2)
    const fender = wheelDist < .363 ? .009 : 0
    const side = d => [
      [d * (width - .06), arch, z], [d * (width - .021 + fender), arch, z],
      [d * (width - .009 + fender), arch + .032, z], [d * width, arch + (belt - arch) * .47, z],
      [d * (width - .006), belt - .103, z], [d * (width - .022), belt - .043, z],
      [d * (width - .066), belt, z], [d * width * .71, belt + .024, z],
    ]
    body.push([...side(-1), [0, belt + .039, z], ...side(1).reverse()])
  }
  loft(g, paint, body)
  rounded(g, paint, 0, .471, 1.627, 1.573, .554, .386, .117, 3)
  rounded(g, paint, 0, .539, -1.606, 1.602, .703, .416, .114, 3)
  rounded(g, gloss, 0, .357, 1.818, .956, .201, .069, .031)
  rounded(g, gloss, 0, .628, 1.798, .848, .156, .103, .046)
  for (let j = 0; j < 5; ++j) box(g, m.steel, 0, .295 + j * .032, 1.855, .869, .009, .019)
  for (let j = 0; j < 3; ++j) box(g, m.steel, 0, .59 + j * .04, 1.852, .77, .009, .012)
  box(g, chrome, 0, .692, 1.854, .819, .025, .018)
  ring(g, chrome, 0, .651, 1.871, .054, .009, 24).scale.x = 1.54
  box(g, chrome, 0, .65, 1.875, .107, .017, .011, 0, 0, -.27)
  rounded(g, gloss, 0, .433, 1.872, .385, .192, .028, .014)
  mesh(g, registration, new THREE.PlaneGeometry(.344, .172), 0, .433, 1.888)
  mesh(g, registration, new THREE.PlaneGeometry(.344, .172), 0, .49, -1.817).rotation.y = pi
  box(g, chrome, 0, .605, -1.821, .657, .024, .011)
  box(g, gloss, 0, .23, -1.774, 1.338, .069, .086)
  // Curved glass sides and pitched front/rear screens within painted pillars.
  const cabin = [
    [-1.693, .909, .722], [-1.584, 1.238, .681], [-1.401, 1.476, .633],
    [-1.18, 1.533, .597], [-.758, 1.557, .587], [-.377, 1.567, .584],
    [-.104, 1.556, .584], [.181, 1.511, .595], [.28, 1.453, .616],
    [.631, 1.117, .674], [.88, .836, .73],
  ]
  cabinGlass(g, m, cabin, gloss)
  passengerCell(g, m, gloss, chrome)
  loft(g, paint, cabin.slice(2, 9).map(([z, y, w]) => [
    [-w - .043, y - .037, z], [-w - .014, y + .012, z], [0, y + .063, z], [w + .014, y + .012, z], [w + .043, y - .037, z],
  ]))
  rounded(g, paint, 0, 1.477, -1.427, 1.339, .073, .247, .032)
  rounded(g, paint, 0, 1.485, -1.362, 1.234, .123, .199, .048)
  box(g, tail, 0, 1.447, -1.551, .394, .018, .017)
  rod(g, m.black, [0, 1.584, -.812], [0, 1.808, -1.108], .009)
  for (const d of [-1, 1]) {
    for (const z of [-1.087, 1.087]) wheel(g, m, d, z)
    const pillar = ([z, y, w]) => [d * (w + .021), y - .018, z]
    tube(g, paint, [[d * .598, 1.506, .036], ...cabin.slice(7).map(pillar)], .051, 18, 12)
    tube(g, paint, [[d * .726, .79, -1.708], ...cabin.slice(0, 4).map(pillar), [d * .599, 1.501, -.983]], .066, 16, 10)
    rod(g, gloss, [d * .763, .859, -.377], [d * .613, 1.53, -.377], .057)
    rod(g, gloss, [d * .76, .911, -1.338], [d * .636, 1.437, -1.156], .025)
    rod(g, chrome, [d * .765, .908, -1.585], [d * .765, .812, .843], .014)
    for (const z of [-.98, -.132]) rounded(g, chrome, d * .817, .724 - .035 * z, z, .047, .036, .18, .016)
    rod(g, gloss, [d * .72, .846, .578], [d * .92, .959, .601], .038)
    rounded(g, paint, d * .937, .976, .611, .206, .116, .159, .055, 2)
    rounded(g, gloss, d * .941, .977, .546, .172, .091, .045, .021)
    const lens = group(g, d * .582, .637, 1.766, d * .237)
    rounded(lens, chrome, 0, 0, 0, .411, .203, .133, .064, 2)
    rounded(lens, lit(0xffdbc0, 2.74), 0, .003, .039, .378, .149, .08, .038, 2)
    cyl(lens, lit(0xffeacd, 24), -.042 * d, 0, .087, .075, .082, .025, 22, half)
    ring(lens, chrome, -.042 * d, 0, .094, .082, .009, 20)
    rounded(lens, lit(0xff9238, .94), .139 * d, .001, .057, .059, .132, .061, .028)
    rounded(g, gloss, d * .609, .354, 1.777, .211, .142, .085, .04)
    cyl(g, chrome, d * .609, .354, 1.815, .053, .053, .025, 18, half)
    cyl(g, glazing, d * .609, .354, 1.832, .042, .042, .017, 18, half)
    rounded(g, gloss, d * .658, .779, -1.761, .175, .423, .161, .059)
    rounded(g, tail, d * .658, .779, -1.792, .149, .403, .136, .05)
    box(g, chrome, d * .658, .752, -1.864, .134, .061, .012)
    emit(g, [d * .56, .643, 1.918], 0xffdfb5, 12, 6, 'headlight')
  }
}

export function buildProps(scene) {
  const m = {
    ...poleMaterials(),
    shadow: shadowMaterial(), acLabel: acLabel(),
    black: mat('plain', 0x1b1c1d, .63),
    steel: mat('metal', 0x838885, .43, .54),
    ceramic: mat('plain', 0xc4c8b8, .35),
    pots: [mat('stone', 0xc77c57), mat('stone', 0x9d5a42), mat('plain', 0x354a57, .31), mat('metal', 0xe5d9bc, .48)],
    soil: mat('stone', 0x3d3127), stem: mat('plain', 0x364b24),
    leaf: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .59, side: THREE.DoubleSide }),
  }
  utility(scene, m)
  yards(scene, m)
  hatchback(scene, m)
}
