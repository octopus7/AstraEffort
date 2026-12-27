import { Matrix4, Quaternion, Vector3, type Mesh } from 'three'
import { createRig, type Rig } from './rig'
import type { Motion, V } from './types'
import { Batch, finishes } from './weapons/forge'

/** Names of the five local TRS tracks baked by the glTF exporter. */
export const bowNodes = ['bowUpper', 'bowLower', 'bowStringUpper', 'bowStringLower', 'bowArrow'] as const

const gold = 0xedb55d, honey = 0xb97431, glint = 0xffe4a0
const deep = 0x10465b, ink = 0x1b2442, teal = 0x0b858b
const white = 0xe1eeef, ice = 0x7efbff, pool = 0x1dc9dc, silk = 0x9fccdf
const prism = [0xdaffff, ice, 0x138daf, pool]
const paint = finishes([gold, honey, glint], [deep, ink], [...prism, silk])
const pivot = .128, tipY = .49, brace = .15
const rest = new Vector3(0, .045, 0)
const neutral = new Vector3(0, rest.y, -brace)
const forward = new Vector3(0, 0, 1)
const hidden = 1e-5

function riser() {
  const body = new Batch(), lit = new Batch()
  // Wrap an octagonal leather grip along the local Y axis.
  const grip: V[] = [
    [-.103,.024,honey],[-.089,.026,gold],[-.082,.022,deep],[-.077,.019,ink],
    [-.014,.018,deep],[.003,.02,gold],[.009,.024,glint],[.016,.022,gold],[.016,0,glint],
  ]
  for (let k = 0; k < 8; k++) {
    const at = ([y, radius]: V, i: number): V =>
      [radius * Math.cos(i*Math.PI/4), y, -radius * Math.sin(i*Math.PI/4)]
    for (let j = 1; j < grip.length; j++) {
      const a = grip[j-1], b = grip[j]
      body.quad(at(a,k), at(a,k+1), at(b,k+1), at(b,k), a[2])
    }
  }
  // The sight window is open at the arrow rest. Its bridge is on the far side.
  body.plate([[-.019,.076],[.019,.076],[.024,.125],[-.024,.125]], -.018, .018, ink, deep)
  body.plate([[-.019,-.004],[.018,-.004],[.031,.046],[.018,.094],[-.019,.094],[-.027,.046]],
    .017, .032, deep, gold)
  body.plate([[-.004,.015],[.019,.046],[-.004,.075],[-.017,.046]], .0322, .0322, gold)
  body.plate([[0,.026],[.013,.046],[0,.066],[-.009,.046]], .0325, .0325, teal)
  for (const s of [-1,1]) {
    const y = s * pivot
    body.plate([[0,y-.054],[.037,y-.023],[.052,y],[.037,y+.023],[0,y+.054],[-.044,y]],
      -.032, .032, gold, honey)
    body.plate([[0,y-.047],[.037,y],[0,y+.047],[-.036,y]], -.033, .033, deep)
    body.plate([[0,y-.04],[.029,y],[0,y+.04],[-.028,y]], -.034, .034, glint)
    lit.stone([0,y], [.023,.035], .034, .048, prism)
  }
  return body.mesh('bow', lit, paint)
}

function limb() {
  const body = new Batch(), lit = new Batch()
  // Laminated arms. Each section is [height, offset Z, half-depth, half-width].
  const sections: [number, number, number, number][] = [
    [-.012,0,.027,.018],[.04,.004,.032,.022],[.082,.006,.031,.021],
    [.137,-.004,.029,.019],[.19,-.023,.027,.018],[.251,-.049,.025,.017],
    [.31,-.082,.023,.015],[.366,-.109,.020,.013],[.411,-.129,.018,.012],
    [.455,-.143,.015,.011],[tipY,-brace,.014,.011],[.512,-.145,.012,.010],
    [.532,-.122,0,0],
  ]
  for (const x of [-1,1]) for (const z of [-1,1]) {
    const rings = sections.map(([y, center, w, d]): V[] => [
      [x*d,y,center],[x*d*.98,y,center+z*w*.14],
      [x*d*.86,y,center+z*w*.57],[x*d*.78,y,center+z*w*.74],
      [x*d*.49,y,center+z*w*.93],[0,y,center+z*w],
    ])
    const colors = [pool, z > 0 ? teal : deep, gold, z > 0 ? glint : honey, gold]
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j-1], b = rings[j]
      for (let k = 0; k < colors.length; k++) {
        const batch = k === 0 ? lit : body
        batch.quad(a[k], a[k+1], b[k+1], b[k], colors[k], x*z > 0)
      }
    }
  }
  // A pair of swept pinions folds with each limb. Two enamel valleys separate
  // the long outer feather from the small, brightly bevelled inner blade.
  body.plate([
    [.003,.02],[.058,.051],[.097,.104],[.059,.09],[.079,.152],
    [.067,.207],[.029,.151],[-.003,.132],[-.016,.086],
  ], -.016, .016, gold, honey)
  body.plate([[.021,.055],[.048,.076],[.069,.146],[.063,.18],[.037,.142],[.012,.13]],
    -.0175, .0175, deep)
  body.plate([[.024,.081],[.057,.135],[.062,.169],[.043,.139]],
    -.018, .018, teal)
  body.plate([[.022,.036],[.057,.057],[.083,.094],[.054,.077]],
    -.017, .017, glint)
  body.plate([[-.009,.067],[-.063,.129],[-.075,.195],[-.038,.162]],
    -.012, .012, white, honey)
  body.plate([[-.022,.086],[-.055,.13],[-.068,.178],[-.049,.146]],
    -.013, .013, teal)
  // The recurved hook is gilded around the point where the silk attaches.
  body.plate([[-.111,.393],[-.131,.438],[-.113,.476],[-.072,.526],
    [-.123,.512],[-.164,.48],[-.161,.45],[-.144,.406]], -.013, .013, gold, honey)
  body.plate([[-.129,.444],[-.122,.481],[-.088,.516],[-.119,.502],[-.148,.479]],
    -.014, .014, white)
  body.plate([[-.14,.419],[-.12,.457],[-.14,.49],[-.163,.457]],
    -.015, .015, deep)
  lit.stone([-.141,.457], [.014,.024], .015, .023, prism)
  return body.mesh(bowNodes[0], lit, paint)
}

function string() {
  const body = new Batch(), lit = new Batch()
  body.turn([[0,.005,deep],[.018,.005,gold],[.029,.005,honey],[.033,.003,white]], 6)
  lit.turn([[.033,.003,silk],[.958,.003,silk]], 6)
  body.turn([[.958,.003,honey],[.964,.005,gold],[.977,.005,deep],[1,.005,deep]], 6)
  return body.mesh(bowNodes[2], lit, paint)
}

function arrow() {
  const body = new Batch(), lit = new Batch()
  body.turn([
    [0,0,gold],[0,.011,gold],[.027,.011,teal],[.042,.009,deep],
    [.165,.009,gold],[.18,.009,glint],[.753,.008,gold],[.768,.012,deep],
    [.793,.012,gold],[.802,.017,glint],[.824,.012,white],[.92,0,white],
  ], 8)
  lit.turn([[.776,.0123,ice],[.784,.0123,ice]], 8)
  // Three swept vanes and a trihedral head remain readable from any angle.
  for (let i = 0; i < 3; i++) {
    const angle = Math.PI + i * Math.PI * 2 / 3, x = Math.cos(angle), y = Math.sin(angle)
    const at = (z: number, r: number, side = 0): V => [x*r-y*side, y*r+x*side, z]
    for (const s of [-1,1]) {
      const a = at(.041,.008,s*.003), b = at(.032,.032)
      const c = at(.092,.028), d = at(.168,.008,s*.003)
      const rib = at(.089,.018,s*.004)
      body.tri(a,b,rib,gold,s > 0)
      body.tri(b,c,rib,0xf47641,s > 0)
      body.tri(c,d,rib,0xd44939,s > 0)
      body.tri(d,a,rib,0xb52d35,s > 0)
      const p = at(.92,0), q = at(.787,.035), root = at(.812,.01,s*.009)
      const bevel = at(.825,.018,s*.008)
      body.tri(p,bevel,q,white,s > 0)
      body.tri(root,q,bevel,gold,s > 0)
      lit.tri(bevel,p,root,ice,s > 0)
    }
  }
  return body.mesh(bowNodes[4], lit, paint)
}

function models() {
  return { bow: riser(), arm: limb(), thread: string(), bolt: arrow() }
}

type Shot = NonNullable<Motion['shots']>[number]
/** Seconds from release until the arrow loses contact with the string. */
export function springDuration(motion: Motion, shot: Shot): number {
  return Math.min(.04, Math.max(0, (shot.end-shot.release)*motion.duration*.5))
}

interface Flight {
  shot: Shot
  motion: Motion
  origin: Vector3
  direction: Vector3
  rotation: Quaternion
  recoil: Vector3
  draw: number
  springTime: number
}
interface Bow {
  base: Mesh
  upper: Mesh
  lower: Mesh
  stringUpper: Mesh
  stringLower: Mesh
  arrow: Mesh
  flight?: Flight
}
let templates: ReturnType<typeof models> | undefined
const equipped = new WeakMap<Rig, Bow>()

export function equipBow(rig: Rig): void {
  if (equipped.has(rig)) return
  const { bow, arm, thread, bolt } = templates ??= models()
  const parts: Bow = {
    base: bow.clone(), upper: arm.clone(), lower: arm.clone(),
    stringUpper: thread.clone(), stringLower: thread.clone(), arrow: bolt.clone(),
  }
  const moving = [parts.upper, parts.lower, parts.stringUpper, parts.stringLower, parts.arrow]
  moving.forEach((node, i) => {
    node.name = bowNodes[i]
    node.matrixAutoUpdate = true
  })
  parts.base.add(parts.upper, parts.lower, parts.stringUpper, parts.stringLower)
  rig.bones.gripL.add(parts.base)
  rig.group.add(parts.arrow)
  parts.arrow.scale.setScalar(hidden)
  tension(parts, neutral)
  equipped.set(rig, parts)
}

const segment = new Vector3()

/** Both limbs flex toward the archer. Solve a fixed total string length even
 * with an off-centre nocking point and a partly canted bow. */
function tension(parts: Bow, nock: Vector3) {
  let lo = 0, hi = 1.05
  if (nock.equals(neutral)) hi = 0
  for (let i = 0; i < 17 && hi > 0; i++) {
    const angle = (lo + hi) / 2, c = Math.cos(angle), s = Math.sin(angle)
    const y = pivot + tipY*c - brace*s, dz = -tipY*s - brace*c - nock.z
    const d2 = nock.x*nock.x + dz*dz
    const total = Math.sqrt(d2 + (y-nock.y)**2) + Math.sqrt(d2 + (y+nock.y)**2)
    if (total > 2 * (pivot + tipY)) lo = angle
    else hi = angle
  }
  const angle = (lo + hi) / 2
  for (const sign of [-1,1]) {
    const arm = sign > 0 ? parts.upper : parts.lower
    const cord = sign > 0 ? parts.stringUpper : parts.stringLower
    arm.position.set(0, sign * pivot, 0)
    arm.rotation.set(-sign * angle, 0, sign > 0 ? 0 : Math.PI)
    segment.set(0, tipY, -brace).applyQuaternion(arm.quaternion).add(arm.position).sub(nock)
    cord.position.copy(nock)
    cord.scale.z = Math.max(hidden, segment.length())
    cord.quaternion.setFromUnitVectors(forward, segment.normalize())
  }
  parts.base.updateMatrixWorld(true)
  parts.arrow.updateMatrixWorld(true)
}

const toBow = new Matrix4(), toGroup = new Matrix4(), bowLocal = new Matrix4()
const nock = new Vector3(), aim = new Vector3()
const alignment = new Quaternion(), spin = new Quaternion()
let sampler: Rig | undefined

// Preserve cant when nocking. Merely aligning the shaft with its tangent
// would make the fletching twist unpredictably when aiming over a shoulder.
function orient(rotation: Quaternion, from: Vector3, frame: Matrix4) {
  aim.copy(rest).sub(from)
  if (aim.lengthSq() < 1e-10) aim.copy(forward)
  rotation.setFromRotationMatrix(frame)
    .multiply(alignment.setFromUnitVectors(forward, aim.normalize())).normalize()
}

// Take the launch point from the authored release instant, never the previous
// animation frame. Reverse playback and seeking straight to flight stay exact.
function launch(source: Rig, motion: Motion, shot: Shot): Flight {
  const rig = sampler ??= createRig()
  rig.group.matrixAutoUpdate = false
  rig.group.matrix.copy(source.group.matrixWorld)
  rig.apply(motion.sample(shot.release))
  const frame = new Matrix4().multiplyMatrices(toGroup, rig.bones.gripL.matrixWorld)
  const origin = new Vector3().setFromMatrixPosition(rig.bones.gripR.matrixWorld).applyMatrix4(toGroup)
  const from = origin.clone().applyMatrix4(frame.clone().invert())
  const rotation = new Quaternion()
  orient(rotation, from, frame)
  const direction = forward.clone().applyQuaternion(rotation)
  const draw = Math.max(.01, rest.distanceTo(from) - brace)
  const springTime = springDuration(motion, shot)
  // Even over 40 ms a jumping archer can move several centimetres. Measure
  // where the nock leaves the moving bow, then damp that offset continuously.
  rig.apply(motion.sample(shot.release + springTime/motion.duration))
  const exit = frame.copy(rig.bones.gripL.matrixWorld).invert()
  const recoil = origin.clone().addScaledVector(direction,draw)
    .applyMatrix4(source.group.matrixWorld).applyMatrix4(exit).sub(neutral)
  return { shot, motion, origin, direction, rotation, recoil, draw, springTime }
}

/** Apply after the pose solver. The arrow is a sibling of the skeleton, so it
 * continues on its launch axis when the bow recoils or the archer turns. */
export function updateBow(rig: Rig, motion: Motion, t: number): void {
  const parts = equipped.get(rig)
  if (!parts) return
  const { arrow } = parts
  const left = rig.bones.gripL.matrixWorld, right = rig.bones.gripR.matrixWorld
  toGroup.copy(rig.group.matrixWorld).invert()
  bowLocal.multiplyMatrices(toGroup, left)
  toBow.copy(bowLocal).invert()
  // A looping aim hold has no flight phase, including its final sample.
  const shot = motion.shots?.find(s =>
    s.start <= t && (t < s.end || (t === 1 && s.release === 1 && s.end === 1)))
  nock.copy(neutral)
  if (!shot) {
    arrow.scale.setScalar(hidden)
    arrow.position.copy(neutral).applyMatrix4(bowLocal)
    arrow.quaternion.setFromRotationMatrix(bowLocal).normalize()
  } else if (t <= shot.release) {
    arrow.scale.setScalar(1)
    arrow.position.setFromMatrixPosition(right).applyMatrix4(toGroup)
    nock.copy(arrow.position).applyMatrix4(toBow)
    orient(arrow.quaternion, nock, bowLocal)
  } else {
    if (parts.flight?.shot !== shot || parts.flight.motion !== motion) parts.flight = launch(rig, motion, shot)
    const { origin, direction, rotation, recoil, draw, springTime } = parts.flight
    const seconds = (t - shot.release) * motion.duration
    const phase = Math.min(1, seconds / springTime)
    const lag = Math.max(0, seconds - springTime)
    const speed = Math.PI * draw / (2 * springTime)
    const distance = draw * (1 - Math.cos(phase * Math.PI / 2)) + speed * lag
    arrow.scale.setScalar(1)
    arrow.position.copy(origin).addScaledVector(direction, distance)
    arrow.position.y -= 4.905 * lag * lag
    aim.copy(direction).multiplyScalar(speed)
    aim.y -= 9.81 * lag
    arrow.quaternion.setFromUnitVectors(direction, aim.normalize()).multiply(rotation)
      .multiply(spin.setFromAxisAngle(forward, lag * 19))
    if (phase < 1) {
      nock.copy(arrow.position).applyMatrix4(toBow)
    } else {
      const u = Math.max(0, 1 - lag / ((shot.end-shot.release)*motion.duration - springTime))
      const fade = u*u*(3-2*u)
      nock.addScaledVector(recoil, fade * (1 + 72*lag) * Math.exp(-72*lag))
      nock.z += .034 * Math.sin(180 * lag) * Math.exp(-53 * lag) * fade
    }
  }
  tension(parts, nock)
}
