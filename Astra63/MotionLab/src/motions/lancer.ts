import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// A single staff line drives both arms. The hands can slide apart or together
// along it, but the support hand never has to chase the animated weapon.
export type Beat = [
  time: number,
  hips: V,       // world x, drop from standing, z
  thorax: V,     // forward lean, heading, roll toward -X (degrees)
  center: V,     // midpoint of hands in the horizontal chest frame
  lance: V,      // elevation, heading, distance between hands
  gaze?: V,      // world pitch, yaw, roll
]
export type Step = [time: number, x: number, z: number, lift: number, pitch: number, yaw: number]
type Contact = {
  end: 'tip' | 'butt'
  point: V
  times: [approach: number, hit: number, release: number, free: number]
}
export type Footwork = {
  L?: Step[]
  R?: Step[]
  contact?: Contact
  accents?: [time: number, hipTurn: number, trailingElbow: number][]
}
const ready = (time: number): Beat =>
  [time, [0, .108, 0], [8, -43, 2], [-.045, -.26, .385], [10, 4, .44], [2, 1, -2]]
const front = (time: number): Step => [time, .165, .29, 0, 0, 5]
const back = (time: number): Step => [time, -.18, -.275, 0, 0, -56]
const sides = ['L', 'R'] as const
const degrees = 180 / Math.PI
const up = new Vector3(0, 1, 0)
const euler = new Euler(0, 0, 0, 'YXZ')
const angles = (q: Quaternion): V => {
  euler.setFromQuaternion(q, 'YXZ')
  return [euler.x * degrees, euler.y * degrees, euler.z * degrees]
}
const rotation = (v: V) =>
  new Quaternion().setFromEuler(euler.set(rad(v[0]), rad(v[1]), rad(v[2]), 'YXZ'))
const relative = (parent: Quaternion, child: Quaternion) => angles(parent.clone().invert().multiply(child))

function setFoot(p: Pose, side: 'L' | 'R', hip: Vector3, foot: V, anchor: V) {
  // Rotate about the toe on push-off and the heel on landing. Step data gives
  // positions for a flat boot so a raised heel does not drag the toe backwards.
  const [x, lift, z] = anchor
  const pitch = rad(foot[0]), yaw = rad(foot[1])
  const pivot = pitch >= 0 ? .156 : -.072
  const dz = pivot * (1 - Math.cos(pitch)) + .08 * Math.sin(pitch)
  const h = Math.max(
    .08 * Math.cos(pitch) + pivot * Math.sin(pitch),
    .062 * Math.cos(pitch) + .19 * Math.sin(pitch),
  ) + lift
  const sx = Math.sin(yaw), sz = Math.cos(yaw)
  const target: V = [x + sx * dz, h, z + sz * dz]
  p[`ankle${side}`] = target
  p[`foot${side}`] = foot
  p[`pole${side}`] = [hip.x + sx, hip.y, hip.z + sz]
  // Limit pelvis height before leg IK, preserving a little bend at extension.
  const span2 = (target[0] - hip.x) ** 2 + (target[2] - hip.z) ** 2
  return h + Math.sqrt(Math.max(0, .872 ** 2 - span2)) - hip.y
}

const basis = new Matrix4()
function arm(p: Pose, side: 'L' | 'R', torso: Quaternion, axis: Vector3, reach: Vector3, elevation: number, extraFlare = 0) {
  const a = .30, b = .265, palm = .075
  const length = reach.length()
  reach.divideScalar(length)
  const outward = side === 'L' ? 1 : -1
  const pole = new Vector3(1.25 * outward, -.9, -.64).applyQuaternion(torso)
  // Flare the trailing elbow out so the butt passes under the arm on thrusts.
  if (side === 'R') {
    const flare = -66 + 27 * smooth((elevation - 20) / 68) - 40 * smooth((4 - elevation) / 25)
    pole.applyAxisAngle(reach, rad(flare + extraFlare))
  } else if (elevation > 72) {
    // Brace outside the breastplate as the spear comes up to vertical.
    pole.applyAxisAngle(reach, rad(56 * smooth((elevation - 72) / 18)))
  }
  const bend = pole.addScaledVector(reach, -pole.dot(reach)).normalize()

  // Estimate the grip angle with a straight wrist. As the shaft approaches
  // the forearm, bend the wrist away to clear the vambrace. The new effective
  // elbow-to-grip length keeps the final solve exact, even at full extension.
  const straight = b + palm
  const along = (straight ** 2 + length ** 2 - a ** 2) / (2 * straight * length)
  const incidence = along * axis.dot(reach) - Math.sqrt(1 - along ** 2) * axis.dot(bend)
  const tilt = Math.max(-.47, Math.min(.47, .55 * incidence))
  const sin = Math.sin(tilt), cos = Math.cos(tilt)
  const link = palm * cos + Math.sqrt(b * b - (palm * sin) ** 2)
  const cosine = (a * a + length * length - link * link) / (2 * a * length)
  const y = reach.clone().multiplyScalar(-cosine).addScaledVector(bend, -Math.sqrt(1 - cosine * cosine))
  const line = reach.multiplyScalar(length).addScaledVector(y, a).normalize()
  const lateral = axis.clone().addScaledVector(line, -axis.dot(line)).normalize()
  const hand = lateral.multiplyScalar(-sin).addScaledVector(line, cos)
  const forearm = line.multiplyScalar(link).addScaledVector(hand, -palm).normalize()
  const x = new Vector3().crossVectors(y, forearm).normalize()
  const z = new Vector3().crossVectors(x, y)
  const upper = new Quaternion().setFromRotationMatrix(basis.makeBasis(x, y, z))
  const elbow = -Math.acos(-y.dot(forearm))
  p[`upperArm${side}`] = relative(torso, upper)
  p[`forearm${side}`] = [degrees * elbow, 0, 0]
  const lower = upper.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), elbow))
  const wrist = new Quaternion().setFromUnitVectors(forearm, hand).multiply(lower)
  p[`hand${side}`] = relative(lower, wrist)
  // Both thumbs point up the shaft. Let the grip roll with the wrist.
  x.crossVectors(axis, hand).normalize()
  y.crossVectors(axis, x)
  const grip = new Quaternion().setFromRotationMatrix(basis.makeBasis(x, y, axis))
  p[`grip${side}`] = relative(wrist, grip)
}

function smooth(x: number) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

// Round the join at a reach limit to avoid a sudden change in joint velocity.
function softMin(a: number, b: number, width: number) {
  const h = Math.max(0, 1 - Math.abs(a - b) / width)
  return Math.min(a, b) - width * h * h / 4
}

export function technique(beats: Beat[], steps: Footwork = {}, stance = ready) {
  // Use the shared shape-preserving splines for the control tracks. The pose
  // returned by this sampler contains only actual rig channels.
  const keys: [number, Pose][] = [stance(0), ...beats, stance(1)].map(
    ([t, move, root, gripL, gripR, head]) => [t, { move, root, gripL, gripR, head }],
  )
  if (steps.accents) {
    for (const [t, turn, flare] of steps.accents) keys.push([t, { neck: [turn, flare, 0] }])
  }
  for (const side of sides) {
    const rest = side === 'L' ? front : back
    for (const [t, x, z, h, pitch, yaw] of [rest(0), ...(steps[side] ?? []), rest(1)]) {
      keys.push([t, { [`ankle${side}`]: [x, h, z], [`foot${side}`]: [pitch, yaw, 0] }])
    }
  }
  const control = track(keys)
  return (t: number): Pose => {
    const k = control(t)
    const [x, drop, z] = k.move!
    const [lean, heading, roll] = k.root!
    const [elevation, aim, spacing] = k.gripR!
    const body = (bend: number, turn: number, offset = 0) => new Quaternion().setFromEuler(
      euler.set(rad(lean * bend), rad(heading * turn + offset), rad(roll * bend), 'XZY'),
    )
    const pelvis = body(.27, .58, k.neck?.[0]), spine = body(.68, .81), chest = body(1, 1)
    const gaze = rotation(k.head!)
    const neck = chest.clone().slerp(gaze, .55)
    const p: Pose = {
      root: angles(pelvis), spine: relative(pelvis, spine), chest: relative(spine, chest),
      neck: relative(chest, neck), head: relative(neck, gaze),
    }
    let height = .96 - drop
    for (const side of sides) {
      const hip = new Vector3(side === 'L' ? .103 : -.103, 0, 0).applyQuaternion(pelvis)
      hip.x += x
      hip.z += z
      height = softMin(height, setFoot(p, side, hip, k[`foot${side}`]!, k[`ankle${side}`]!), .016)
    }
    p.move = [x, height - .96, z]
    p.poleL![1] += height
    p.poleR![1] += height

    const center = new Vector3(...k.gripL!).applyAxisAngle(up, rad(heading))
    const shaft = rotation([-elevation, aim, 0])
    const axis = new Vector3(0, 0, 1).applyQuaternion(shaft)
    if (steps.contact) {
      // Hold the chosen end in world space as the legs absorb the impact.
      const { end, point, times: [a, b, c, d] } = steps.contact
      if (t > a && t < d) {
        const shoulders = new Vector3(x, height, z)
          .addScaledVector(up.clone().applyQuaternion(pelvis), .12)
          .addScaledVector(up.clone().applyQuaternion(spine), .18)
          .addScaledVector(up.clone().applyQuaternion(chest), .20)
        const anchored = new Vector3(...point).sub(shoulders)
          .addScaledVector(axis, spacing / 2 + (end === 'tip' ? -1.42 : .54))
        center.lerp(anchored, smooth((t - a) / (b - a)) * smooth((d - t) / (d - c)))
      }
    }
    // Both hands share a translation. Shorten it along its ray if either
    // shoulder would exceed its reach, preserving grip spacing and direction.
    const delta = axis.clone().multiplyScalar(.5 * spacing)
      .sub(new Vector3(.205, 0, 0).applyQuaternion(chest))
    const dot = Math.abs(center.dot(delta))
    const size = center.lengthSq()
    const limit = (Math.sqrt(dot * dot + size * (.627 ** 2 - delta.lengthSq())) - dot) / size
    center.multiplyScalar(softMin(1, limit, .03))
    arm(p, 'L', chest, axis, center.clone().add(delta), elevation)
    arm(p, 'R', chest, axis, center.sub(delta), elevation, k.neck?.[1])
    return p
  }
}

const motions: Motion[] = [
  {
    id: 'starbreaker-thrust', title: '별을 꿰는 창', en: 'Starbreaker Thrust',
    group: 'lancer', weapon: 'spear', duration: 1.62, loop: false,
    yaw: -54, focus: [0, .93, .85], height: 3.1, tags: ['찌르기', '돌진', '관통'],
    markers: [
      { at: .12, label: '조준' }, { at: .25, label: '당기기' },
      { at: .425, label: '관통' }, { at: .64, label: '회수' },
    ],
    cues: [
      { at: .17, end: .38, kind: 'lightning', anchor: 'tipR', scale: .45 },
      { at: .35, end: .55, kind: 'dust', anchor: 'footL', scale: .65 },
      { at: .415, end: .57, kind: 'burst', anchor: 'tipR', color: '#9af9ff', scale: .62 },
    ],
    sample: technique([
      [.12, [-.035, .15, -.06], [11, -54, 6], [-.12, -.29, .365], [6, 3, .46], [5, 0, -3]],
      [.25, [-.086, .235, -.155], [16, -69, 10], [-.215, -.205, .305], [3, 1, .49], [0, -3, -4]],
      [.335, [-.04, .183, .035], [21, -53, 4], [-.07, -.21, .405], [1, 3, .455]],
      [.385, [.005, .196, .237], [28, -55, -2], [.135, -.14, .45], [3, 2, .41]],
      [.425, [.045, .214, .36], [34, -66, -5], [.316, -.075, .443], [4, 2, .34], [-1, 1, -1]],
      [.47, [.055, .242, .375], [36, -67, -4], [.29, -.084, .44], [2, 3, .35]],
      [.54, [.036, .213, .322], [30, -59, -2], [.195, -.14, .426], [4, 1, .39]],
      [.64, [-.012, .182, .177], [18, -50, 5], [-.085, -.225, .382], [0, -5, .46], [7, -3, 0]],
      [.78, [-.046, .134, -.025], [6, -48, 4], [-.093, -.26, .36], [13, 0, .46]],
      [.9, [-.009, .121, -.018], [7, -41, 2], [-.035, -.245, .39], [12, 7, .44]],
    ], {
      L: [front(.185), [.26, .161, .323, .04, 9, 4], [.322, .164, .51, .089, -7, 1],
        [.379, .17, .716, 0, -9, 0], [.404, .17, .716, 0, 0, 0], [.651, .17, .716, 0, 0, 0],
        [.745, .166, .489, .082, 12, 3], front(.84)],
      R: [back(.29), [.426, -.18, -.275, 0, 26, -56], [.5, -.18, -.275, 0, 24, -56], back(.705)],
    }),
  },
  {
    id: 'crescent-reap', title: '월륜 횡참', en: 'Crescent Reap',
    group: 'lancer', weapon: 'spear', duration: 2.08, loop: false,
    yaw: -12, focus: [0, .97, .23], height: 2.88, tags: ['쓸기', '가로베기', '광역'],
    markers: [
      { at: .23, label: '뒤틀기' }, { at: .335, label: '가속' },
      { at: .445, label: '횡참' }, { at: .62, label: '제동' }, { at: .82, label: '복귀' },
    ],
    cues: [
      { at: .305, end: .59, kind: 'slash', anchor: 'tipR', color: '#7fffea', scale: 1.02 },
      { at: .44, end: .565, kind: 'spark', anchor: 'tipR', scale: .73 },
      { at: .48, end: .65, kind: 'dust', anchor: 'footR', scale: .52 },
    ],
    sample: technique([
      [.115, [-.039, .136, -.04], [7, -64, 5], [-.10, -.19, .38], [17, -18, .47], [3, -28, -3]],
      [.23, [-.115, .202, -.131], [11, -95, 13], [-.176, -.125, .355], [13, -66, .49], [8, -42, -6]],
      [.307, [-.105, .25, -.106], [16, -98, 16], [-.135, -.165, .391], [8, -72, .495], [10, -36, -2]],
      [.38, [-.056, .238, -.005], [21, -77, 10], [.012, -.16, .46], [3, -44, .456], [5, -15, 2]],
      [.445, [.035, .205, .127], [20, -37, 1], [.082, -.175, .495], [-3, 2, .415], [4, 19, 5]],
      [.517, [.115, .164, .221], [16, 9, -10], [.075, -.22, .438], [-8, 57, .39], [6, 45, 4]],
      [.585, [.127, .138, .209], [10, 26, -14], [.032, -.254, .386], [-4, 81, .42], [3, 51, 1]],
      [.65, [.091, .155, .149], [6, 20, -9], [.012, -.27, .37], [3, 72, .44], [3, 24, 2]],
      [.785, [.005, .162, .03], [9, -19, 0], [-.064, -.29, .36], [19, 25, .455], [1, 3, -1]],
      [.912, [-.015, .123, -.015], [11, -48, 4], [-.072, -.275, .371], [13, 1, .45]],
    ], {
      L: [front(.354), [.411, .165, .29, .023, 8, 16], [.466, .205, .325, 0, 0, 31],
        [.793, .205, .325, 0, 0, 31], [.841, .19, .311, .028, 6, 18], front(.9)],
      R: [back(.339), [.467, -.18, -.275, 0, 19, -56], [.521, -.202, -.244, .025, 31, -23],
        [.59, -.232, -.196, 0, 24, -5], [.653, -.232, -.196, 0, 16, -5],
        [.711, -.204, -.218, .036, 27, -32], back(.786)],
    }),
  },
  {
    id: 'azure-vigil', title: '청람 경계세', en: 'Azure Vigil',
    group: 'lancer', weapon: 'spear', duration: 4.2, loop: true,
    yaw: -64, focus: [0, .93, .37], height: 2.36, tags: ['대기', '호흡', '준비 자세', 'idle'],
    markers: [
      { at: 0, label: '경계' }, { at: .29, label: '들숨' },
      { at: .58, label: '탐색' }, { at: .83, label: '날숨' },
    ],
    sample: technique([
      [.145, [-.014, .09, -.029], [6, -47, 3], [-.078, -.245, .38], [14, -2, .45], [0, -11, -1]],
      [.29, [-.021, .076, -.046], [4, -48, 2], [-.072, -.226, .373], [18, -6, .45], [-2, -14, 1]],
      [.392, [-.018, .085, -.039], [6, -46, 2], [-.07, -.229, .375], [16, -5, .449], [1, -6, 0]],
      [.58, [.024, .128, .046], [11, -38, -1], [-.014, -.256, .397], [7, 11, .427], [4, 15, -4]],
      [.725, [.03, .138, .06], [12, -37, -2], [-.011, -.275, .395], [4, 13, .43], [5, 10, -3]],
      [.83, [.014, .123, .028], [9, -41, 0], [-.033, -.277, .39], [6, 8, .44], [3, 3, -1]],
      [.935, [.002, .108, .003], [8, -43, 2], [-.046, -.262, .385], [10, 4, .44]],
    ]),
  },
  {
    id: 'dragon-ascent', title: '솟구치는 용', en: 'Dragon Ascent',
    group: 'lancer', weapon: 'spear', duration: 1.97, loop: false,
    yaw: -76, focus: [0, 1.27, .42], height: 3.25, tags: ['올려베기', '띄우기', '대공'],
    markers: [
      { at: .18, label: '낮추기' }, { at: .315, label: '축력' },
      { at: .458, label: '올려치기' }, { at: .575, label: '정점' }, { at: .79, label: '착지' },
    ],
    cues: [
      { at: .306, end: .415, kind: 'dust', anchor: 'tipR', scale: .42 },
      { at: .329, end: .587, kind: 'slash', anchor: 'tipR', color: '#59f6db', scale: .93 },
      { at: .45, end: .654, kind: 'lightning', anchor: 'tipR', scale: .69 },
    ],
    sample: technique([
      [.115, [-.042, .174, -.06], [16, -57, 8], [-.102, -.307, .37], [-3, -7, .45], [12, -8, -3]],
      [.22, [-.117, .313, -.142], [27, -67, 13], [-.121, -.342, .34], [-19, -21, .47], [19, -11, -6]],
      [.315, [-.094, .369, -.102], [32, -68, 14], [-.079, -.374, .36], [-26, -17, .47], [10, -3, -5]],
      [.387, [-.028, .298, .044], [26, -57, 8], [.036, -.315, .423], [-19, -4, .455], [2, 4, -1]],
      [.458, [.061, .158, .213], [10, -43, 2], [.087, -.109, .467], [14, 7, .424], [-15, 10, 0]],
      [.521, [.123, .043, .283], [-8, -32, -6], [-.054, .093, .408], [55, 15, .38], [-24, 12, 4]],
      [.575, [.145, .016, .298], [-15, -26, -8], [-.128, .171, .374], [72, 19, .335], [-30, 10, 5]],
      [.648, [.129, .04, .268], [-11, -27, -5], [-.131, .14, .374], [65, 16, .365], [-22, 8, 3]],
      [.742, [.062, .115, .138], [2, -34, 2], [-.052, -.097, .391], [42, 5, .44], [-6, 2, 1]],
      [.818, [.004, .18, .032], [15, -47, 5], [-.063, -.253, .39], [16, 0, .46], [6, -3, -3]],
      [.921, [-.012, .113, -.008], [9, -46, 4], [-.052, -.269, .39], [7, 2, .45]],
    ], {
      R: [back(.351), [.448, -.18, -.275, 0, 25, -56], [.51, -.186, -.257, .103, 41, -41],
        [.588, -.164, -.202, .252, 54, -13], [.665, -.159, -.211, .217, 52, -22],
        [.779, -.18, -.275, 0, 21, -56], back(.838)],
    }),
  },
  {
    id: 'threefold-flash', title: '삼연 섬광', en: 'Threefold Flash',
    group: 'lancer', weapon: 'spear', duration: 2.43, loop: false,
    yaw: -52, focus: [.1, .96, .91], height: 3.07, tags: ['연속 찌르기', '콤보', '속공'],
    markers: [
      { at: .1, label: '디딤' }, { at: .21, label: '상단' }, { at: .382, label: '하단' },
      { at: .527, label: '축력' }, { at: .651, label: '결정타' }, { at: .815, label: '회수' },
    ],
    cues: [
      { at: .201, end: .289, kind: 'spark', anchor: 'tipR', color: '#a0ffff', scale: .65 },
      { at: .374, end: .463, kind: 'spark', anchor: 'tipR', color: '#a0ffff', scale: .74 },
      { at: .506, end: .656, kind: 'lightning', anchor: 'tipR', scale: .63 },
      { at: .621, end: .757, kind: 'dust', anchor: 'footL', scale: .58 },
      { at: .645, end: .784, kind: 'burst', anchor: 'tipR', color: '#fff1be', scale: .6 },
    ],
    sample: technique([
      [.1, [-.054, .189, -.097], [14, -51, 8], [-.149, -.204, .34], [6, 3, .45], [-3, 10, -3]],
      [.156, [.012, .149, .058], [15, -35, -2], [.012, -.142, .42], [11, 14, .392]],
      [.21, [.093, .117, .21], [17, -44, -7], [.288, -.056, .463], [11, 19, .352], [-5, 18, 2]],
      [.237, [.086, .135, .198], [18, -43, -6], [.251, -.078, .455], [9, 16, .362]],
      [.296, [-.003, .192, .07], [21, -62, 5], [-.142, -.259, .34], [-5, -2, .455], [11, -11, -5]],
      [.333, [-.029, .207, .071], [22, -65, 5], [-.033, -.273, .369], [-8, -9, .432]],
      [.382, [-.06, .254, .232], [30, -74, 7], [.28, -.227, .443], [-11, -12, .36], [14, -16, -3]],
      [.41, [-.066, .26, .235], [29, -73, 6], [.213, -.22, .43], [-9, -12, .38]],
      [.489, [-.061, .207, .038], [13, -56, 11], [-.137, -.152, .333], [-2, -5, .454], [3, 1, -4]],
      [.527, [-.07, .238, -.032], [15, -62, 12], [-.198, -.174, .323], [2, -1, .482]],
      [.593, [.01, .172, .164], [22, -49, 4], [.004, -.157, .406], [1, 4, .44]],
      [.651, [.07, .227, .432], [33, -62, -7], [.322, -.108, .463], [6, 6, .336], [-3, 5, 1]],
      [.689, [.076, .26, .441], [35, -63, -6], [.285, -.113, .46], [3, 5, .35]],
      [.742, [.055, .204, .371], [23, -57, -3], [.178, -.14, .42], [2, 3, .393]],
      [.815, [-.013, .188, .176], [13, -45, 6], [-.102, -.219, .376], [11, 0, .458], [4, -1, -3]],
      [.925, [-.023, .12, -.016], [9, -48, 4], [-.074, -.268, .373], [15, 1, .45]],
    ], {
      L: [front(.072), [.131, .195, .382, .069, -5, 11], [.177, .204, .479, 0, 0, 12],
        [.529, .204, .479, 0, 0, 12], [.578, .185, .602, .072, 2, 6],
        [.627, .173, .782, 0, 0, 2], [.774, .173, .782, 0, 0, 2],
        [.853, .177, .563, .09, 7, 1], front(.927)],
      R: [back(.129), [.21, -.18, -.275, 0, 14, -56], back(.293),
        [.379, -.18, -.275, 0, 8, -56], back(.49), [.654, -.18, -.275, 0, 33, -56],
        [.711, -.18, -.275, 0, 27, -56], back(.865)],
    }),
  },
  {
    id: 'meteor-lance', title: '유성 낙창', en: 'Meteor Dive',
    group: 'lancer', weapon: 'spear', duration: 2.34, loop: false,
    yaw: -76, focus: [0, 1.53, .49], height: 3.99, tags: ['도약', '점프 공격', '내리찍기', '공중'],
    markers: [
      { at: .15, label: '웅크리기' }, { at: .245, label: '도약' }, { at: .402, label: '정점' },
      { at: .59, label: '낙창' }, { at: .66, label: '회수' }, { at: .86, label: '복귀' },
    ],
    cues: [
      { at: .229, end: .372, kind: 'dust', anchor: 'footR', scale: .83 },
      { at: .283, end: .571, kind: 'fire', anchor: 'tipR', scale: .54 },
      { at: .428, end: .605, kind: 'slash', anchor: 'tipR', scale: .85, color: '#ffb464' },
      { at: .589, end: .738, kind: 'burst', anchor: 'tipR', scale: 1, color: '#ffc27d' },
      { at: .594, end: .76, kind: 'dust', anchor: 'footL', scale: .82 },
    ],
    sample: technique([
      [.08, [-.027, .185, -.053], [17, -53, 5], [-.085, -.298, .351], [1, -5, .46], [10, -4, -3]],
      [.15, [-.064, .342, -.117], [34, -66, 9], [-.168, -.294, .32], [-9, -16, .481], [2, -1, -4]],
      [.211, [-.045, .159, -.058], [14, -54, 6], [-.135, -.155, .371], [11, -11, .459], [-13, 1, -1]],
      [.245, [-.028, -.009, .014], [1, -46, 1], [-.064, -.045, .381], [31, -6, .427]],
      [.305, [.008, -.399, .141], [-12, -41, -6], [.031, .087, .375], [44, 2, .399], [-4, 5, 4]],
      [.356, [.024, -.594, .244], [-11, -51, -1], [-.038, .218, .343], [32, 5, .426], [9, 2, 2]],
      [.402, [.042, -.646, .329], [2, -68, 11], [-.062, .334, .346], [12, -7, .46], [23, -2, -3]],
      [.46, [.06, -.546, .419], [17, -70, 13], [-.135, .201, .357], [-14, -5, .48], [32, -3, -2]],
      [.505, [.067, -.345, .469], [26, -58, 9], [-.091, -.024, .396], [-29, -2, .47], [36, 0, 1]],
      [.551, [.082, -.004, .504], [36, -48, 4], [-.036, -.181, .391], [-41, 0, .443]],
      [.59, [.09, .285, .521], [43, -49, 3], [.026, -.158, .402], [-46, 2, .441], [40, 0, -3]],
      [.626, [.085, .351, .497], [46, -52, 4], [.014, -.169, .39], [-42, 1, .453]],
      [.681, [.065, .293, .454], [40, -54, 6], [-.031, -.115, .391], [-42, 3, .456], [24, -1, -1]],
      [.748, [.025, .183, .32], [20, -59, 9], [-.164, -.15, .325], [-18, -7, .47], [6, -4, -2]],
      [.803, [-.03, .162, .169], [12, -48, 5], [-.091, -.201, .374], [8, 4, .45]],
      [.894, [-.016, .148, .033], [11, -42, 2], [-.022, -.255, .389], [17, 8, .438], [0, 4, -1]],
    ], {
      L: [front(.186), [.223, .165, .29, 0, 17, 5], [.254, .167, .321, .097, 26, 8],
        [.304, .18, .458, .485, 10, 12],
        [.356, .195, .624, .873, 6, 18], [.402, .216, .766, 1.075, 14, 17],
        [.478, .207, .809, .611, 9, 12], [.545, .192, .837, .164, 4, 6],
        [.571, .192, .84, 0, 8, 5], [.594, .192, .84, 0, 0, 5],
        [.751, .192, .84, 0, 0, 5], [.818, .189, .612, .096, 11, 4], front(.915)],
      R: [back(.178), [.245, -.18, -.275, 0, 28, -56], [.265, -.18, -.276, .127, 39, -54],
        [.303, -.18, -.28, .44, 47, -48],
        [.38, -.147, -.28, .734, 65, -34], [.445, -.12, -.202, .691, 61, -27],
        [.522, -.102, -.085, .409, 54, -31], [.568, -.1, -.09, .127, 45, -34],
        [.603, -.102, -.097, 0, 35, -36], [.66, -.102, -.097, 0, 15, -36],
        [.706, -.143, -.185, .056, 19, -44], [.748, -.18, -.275, 0, 21, -56], back(.815)],
      contact: { end: 'tip', point: [-.245, .001, 1.776], times: [.553, .59, .66, .72] },
    }),
  },
  {
    id: 'glacier-riposte', title: '빙하 반격', en: 'Glacier Riposte',
    group: 'lancer', weapon: 'spear', duration: 2.18, loop: false,
    yaw: -39, focus: [-.17, 1.15, .32], height: 2.97, tags: ['쳐내기', '방어', '반격', '회피'],
    markers: [
      { at: .11, label: '옆걸음' }, { at: .245, label: '막기' }, { at: .367, label: '흘리기' },
      { at: .55, label: '반격' }, { at: .75, label: '회수' },
    ],
    cues: [
      { at: .23, end: .377, kind: 'frost', anchor: 'gripL', scale: .58 },
      { at: .247, end: .352, kind: 'spark', anchor: 'gripL', scale: .68 },
      { at: .457, end: .635, kind: 'slash', anchor: 'tipR', color: '#b4dfff', scale: .81 },
      { at: .539, end: .693, kind: 'frost', anchor: 'tipR', scale: .5 },
    ],
    sample: technique([
      [.07, [.026, .141, .049], [12, -40, -1], [-.055, -.211, .374], [17, 8, .444], [2, 10, -3]],
      [.155, [-.113, .164, -.026], [5, -23, -3], [-.119, -.124, .374], [44, 32, .463], [0, 12, 2]],
      [.209, [-.249, .187, -.106], [-5, -4, 6], [-.115, -.018, .419], [60, 64, .49]],
      [.245, [-.322, .214, -.158], [-8, 13, 13], [.008, .068, .462], [68, 88, .506], [0, 22, -6]],
      [.277, [-.344, .24, -.181], [-12, 18, 15], [.077, .024, .458], [65, 96, .506], [3, 22, -8]],
      [.367, [-.357, .18, -.173], [-4, -8, 13], [-.123, .097, .454], [72, 46, .476], [1, 15, -4]],
      [.439, [-.325, .155, -.103], [1, -49, 9], [-.121, .053, .353], [48, -19, .44], [-3, 8, 2]],
      [.486, [-.268, .154, .004], [14, -51, 3], [-.035, .011, .43], [26, -10, .426]],
      [.55, [-.155, .225, .209], [29, -29, -10], [.158, -.159, .485], [-7, 21, .382], [8, 23, 3]],
      [.611, [-.144, .245, .219], [32, -13, -14], [.095, -.252, .421], [-16, 36, .399], [14, 22, 5]],
      [.691, [-.23, .209, .123], [22, -18, -8], [-.039, -.295, .372], [-5, 27, .445]],
      [.786, [-.154, .142, .024], [10, -38, 1], [-.083, -.217, .355], [19, 5, .46], [1, 5, -3]],
      [.904, [-.02, .143, .009], [11, -49, 6], [-.087, -.269, .369], [13, 0, .454]],
    ], {
      R: [back(.066), [.125, -.354, -.232, .074, 6, -49], [.191, -.562, -.214, 0, 0, -39],
        [.446, -.562, -.214, 0, 0, -39], [.563, -.562, -.214, 0, 26, -39],
        [.683, -.562, -.214, 0, 0, -39], [.765, -.562, -.214, 0, 0, -39],
        [.817, -.384, -.264, .072, 8, -49], back(.892)],
      L: [front(.192), [.244, .034, .258, .04, 14, 15], [.313, -.025, .245, 0, 0, 18],
        [.431, -.025, .245, 0, 0, 18], [.472, .013, .363, .062, -4, 20],
        [.526, .081, .524, 0, 0, 22], [.646, .081, .524, 0, 0, 22],
        [.7, .134, .418, .057, 8, 13], front(.76)],
    }),
  },
  {
    id: 'oath-of-stone', title: '대지의 맹세', en: 'Oath of Stone',
    group: 'lancer', weapon: 'spear', duration: 3.08, loop: false,
    yaw: -14, focus: [-.08, 1.19, .24], height: 3.12, tags: ['창자루', '지면 강타', '수호', '결계'],
    markers: [
      { at: .15, label: '세우기' }, { at: .317, label: '들어 올리기' },
      { at: .445, label: '강타' }, { at: .568, label: '공명' }, { at: .741, label: '해제' },
    ],
    cues: [
      { at: .219, end: .443, kind: 'spark', anchor: 'tipR', color: '#ffe099', scale: .51 },
      { at: .444, end: .591, kind: 'dust', anchor: 'floor', scale: .94 },
      { at: .443, end: .84, kind: 'rune', anchor: 'floor', color: '#ffcf80', scale: 1.05 },
      { at: .471, end: .754, kind: 'heal', anchor: 'chest', color: '#ffe7a7', scale: .64 },
    ],
    sample: technique([
      [.089, [-.013, .125, -.018], [6, -49, 4], [-.097, -.227, .371], [23, -3, .451], [-5, -10, -2]],
      [.15, [.014, .117, -.015], [2, -43, 4], [-.152, -.054, .373], [52, 15, .445], [-11, -15, -1]],
      [.235, [.012, .074, -.006], [-4, -33, 1], [-.082, .03, .36], [84, 8, .422], [-17, -13, 2]],
      [.317, [-.024, .039, .008], [-9, -30, -3], [-.052, .077, .345], [89, 4, .41], [-22, -10, 2]],
      [.365, [-.044, .089, .014], [0, -32, 2], [-.048, .005, .354], [89, 5, .413], [7, -15, -1]],
      [.402, [-.059, .238, .026], [12, -33, 5], [-.033, -.16, .375], [89, 6, .423]],
      [.445, [-.073, .415, .057], [22, -35, 9], [-.052, -.222, .329], [90, 6, .432], [36, -19, -3]],
      [.483, [-.085, .458, .07], [27, -36, 10], [-.065, -.195, .321], [90, 6, .446], [40, -19, -5]],
      [.568, [-.066, .427, .051], [20, -33, 7], [-.048, -.22, .334], [90, 6, .454], [22, -12, -3]],
      [.68, [-.055, .416, .049], [16, -30, 6], [-.038, -.215, .345], [90, 6, .45], [2, 0, -2]],
      [.741, [-.065, .422, .045], [18, -32, 8], [-.041, -.204, .348], [90, 6, .439], [6, -4, -3]],
      [.785, [-.053, .277, .029], [10, -36, 6], [-.071, -.117, .364], [84, 0, .437]],
      [.819, [-.034, .153, .018], [6, -42, 3], [-.145, -.027, .391], [70, 15, .427], [1, -8, -2]],
      [.855, [-.013, .123, .011], [4, -44, 1], [-.14, -.078, .39], [53, 19, .438]],
      [.91, [.007, .097, .006], [4, -40, 2], [-.06, -.189, .392], [28, 6, .438], [-1, 1, -1]],
    ], {
      R: [back(.12), [.168, -.242, -.306, .048, 5, -59], [.219, -.294, -.345, 0, 0, -65],
        [.364, -.294, -.345, 0, 0, -65], [.471, -.294, -.345, 0, 18, -65],
        [.718, -.294, -.345, 0, 18, -65], [.814, -.294, -.345, 0, 5, -65],
        [.866, -.241, -.321, .052, 8, -60], back(.924)],
      contact: { end: 'butt', point: [-.38, .001, .341], times: [.401, .445, .741, .801] },
    }),
  },
]

export default motions
