import { Euler, Quaternion } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip, hold } from './common'

type Side = 'L' | 'R'
type Curve = (t: number) => V
const sides = ['L', 'R'] as const
const sign = (s: Side) => s === 'L' ? 1 : -1

function curve(...keys: [number, number, number, number][]): Curve {
  const sample = track(keys.map(([t, x, y, z]) => [t, { move: [x, y, z] }]))
  return t => sample(t).move!
}

// The X/Z channels identify a sole contact at neutral pitch. Preserve that
// point through heel strike and toe-off, even on a turned-out boot.
function boot(p: Pose, side: Side, x: number, z: number, yaw: number, pitch: number, lift: number) {
  const a = rad(pitch), h = rad(yaw)
  const edge = pitch < 0 ? -.072 : .156
  const roll = .08 * Math.sin(a) + edge * (1 - Math.cos(a))
  p[`ankle${side}`] = [
    x + roll * Math.sin(h),
    lift + .08 * Math.cos(a) + edge * Math.sin(a),
    z + roll * Math.cos(h),
  ]
  p[`foot${side}`] = [pitch, yaw, 0]
}

// All five cycles are in place. Add the tagged linear velocity in gameplay:
// stance has equal and opposite velocity, swing returns a full stride with
// continuous velocity at both contacts. Foot profile = pitch, lift, sweep.
function stride(p: Pose, t: number, duty: number, dx: number, dz: number, width: number,
  lead: number, stagger: number, toe: number, knee: number, profile: Curve) {
  for (const side of sides) {
    const s = sign(side)
    const phase = (t + (s > 0 ? 0 : .5)) % 1
    const u = clamp((phase - duty) / (1 - duty))
    const travel = u * u * (3 - 2 * u) - phase
    const [pitch, lift, sweep] = profile(phase)
    boot(p, side, s * (width + sweep) + dx * (travel + duty / 2),
      lead + s * stagger + dz * travel, s * toe, pitch, lift)
    p[`pole${side}`] = [s * knee + (p.move?.[0] ?? 0), .46, .80]
  }
}

function weld(p: Pose, bearing: V, weight: number) {
  // Transfer from open guard to a cheek weld. The returning head yaw
  // counters the neck turn, bringing the right eye behind the optic.
  const u = clamp(weight), w = u*u*(3 - 2*u)
  const n = p.neck!, h = p.head!
  p.neck = [n[0]+5*w, n[1]-10*w, n[2]+24*w]
  p.head = [h[0]-3*w, h[1]+10*w, h[2]-7*w]
  return hold(p, 'rifle', bearing, [.024*w,.038*w,0])
}

// Lock the sight line in world space while the hips and chest move below it.
function sight(p: Pose, [pitch, yaw, roll]: V, weight = 1) {
  const angles = new Euler(0, 0, 0, 'YXZ')
  const q = new Quaternion()
  const turn = (v: V) => q.setFromEuler(angles.set(rad(v[0]), rad(v[1]), rad(v[2])))
  const torso = new Quaternion()
  for (const v of [p.root, p.spine, p.chest]) if (v) torso.multiply(turn(v))
  angles.setFromQuaternion(torso.invert().multiply(turn([pitch, yaw, roll])), 'YXZ')
  return weld(p, [angles.x / rad(1), angles.y / rad(1), angles.z / rad(1)], weight)
}

const patrolFoot = curve(
  [0, -11, 0, 0], [.105, 0, 0, 0], [.43, 0, 0, 0], [.53, 9, 0, 0],
  [.61, 35, 0, 0], [.68, 43, .046, .008], [.79, 15, .075, .021],
  [.92, -7, .043, .006], [1, -11, 0, 0],
)
const patrol = clip('tactical', 'rifle', 'tactical-patrol', '경계 순찰', 'Patrol Walk', 1.18, true, t => {
  const sway = wave(t, -.02), rise = wave(2*t, -.34), turn = wave(t, .24)
  const p: Pose = {
    move: [.041*sway, -.074 + .020*rise, .011*wave(2*t, .32)],
    root: [3 + rise, -6*turn, 2.7*sway],
    spine: [3 - rise, 5*turn, -3*sway],
    chest: [2 + .7*wave(2*t), -9 + 4*turn, -2*sway],
    neck: [-4, 7 + 5*wave(t, .06), 1.2*sway],
    head: [-2 + wave(2*t, .1), 5 + 12*wave(t, .11), .6*sway],
  }
  stride(p, t, .61, 0, 1.05 * 1.18, .112, .316, 0, 6, .19, patrolFoot)
  return hold(p, 'rifle', [16 + 2*wave(2*t, .04), 15 + 3*wave(t, .18), -8 + 3*sway])
}, [[0, '왼발 착지'], [.22, '주변 확인'], [.5, '오른발 착지'], [.81, '전방 주시']],
['걷기', '전진', '순찰', '1.05 m/s'], { yaw: -53, height: 2.24 })

const sprintFoot = curve(
  [0, -3, 0, 0], [.046, 0, 0, 0], [.192, 0, 0, 0],
  [.262, 10, 0, 0], [.345, 43, 0, 0], [.454, 73, .157, .016],
  [.53, 77, .266, .027], [.665, 51, .235, .021], [.79, 9, .158, .012],
  [.89, -6, .083, .004], [1, -3, 0, 0],
)
const sprint = clip('tactical', 'rifle', 'tactical-sprint', '소총 전력 질주', 'Rifle Sprint', .66, true, t => {
  // Compression peaks at mid-stance, ascent peaks halfway through flight.
  const bounce = wave(2*t, -.095), drive = wave(t, .275), sway = wave(t, .045)
  const p: Pose = {
    move: [.03*sway, -.098 - .032*bounce, .017*wave(2*t, -.21)],
    root: [9 + 2*bounce, -11*drive, 4*sway],
    spine: [8 - 2.5*bounce, 10*drive, -5*sway],
    chest: [6 + 2*wave(2*t, -.1), -8 + 9*drive, -3.5*sway],
    neck: [-12, 5 - 4*drive, 2*sway],
    head: [-8 + 2*wave(2*t, -.15), 4 - 3*drive, 2*sway],
  }
  stride(p, t, .345, 0, 3.52 * .66, .087, .258, 0, 4, .165, sprintFoot)
  return hold(p, 'rifle', [5 + 4*wave(2*t, -.14), 32 + 5*wave(t, .185), -25 + 6*sway],
    [0, -.039 - .014*wave(2*t, .07), .01])
}, [[0, '왼발 디딤'], [.345, '도약'], [.5, '오른발 디딤'], [.845, '도약']],
['달리기', '질주', '전진', '3.52 m/s'], { yaw: -65, focus: [0,.9,.12], height: 2.26 })

const sneakFoot = curve(
  [0, -3, 0, 0], [.073, 0, 0, 0], [.54, 0, 0, 0], [.68, 12, 0, 0],
  [.765, 19, .033, .022], [.846, 5, .057, .032], [.946, -2, .022, .009], [1, -3, 0, 0],
)
const sneak = clip('tactical', 'rifle', 'tactical-creep', '저자세 전진', 'Crouched Approach', 1.42, true, t => {
  const shoulder = wave(t, -.078), rise = wave(2*t, -.38), twist = wave(t, .216)
  const p: Pose = {
    move: [.065*shoulder, -.298 + .016*rise, -.04 + .009*wave(2*t)],
    root: [7 + rise, -9 - 4*twist, 2*shoulder],
    spine: [6 - rise, 3*twist, -4*shoulder],
    chest: [5, -2 + 2*twist, -2*shoulder],
    neck: [-10, 6, 2*shoulder],
    head: [-6 + .5*rise, 4 + 7*wave(t, .248), 3 + 1.6*shoulder],
  }
  stride(p, t, .68, 0, .55 * 1.42, .155, .195, .059, 12, .36, sneakFoot)
  return sight(p, [1 + .67*wave(2*t, .16), 6*wave(t, .185), -3 + .88*shoulder])
}, [[0, '낮은 디딤'], [.32, '체중 이동'], [.5, '발 교대'], [.84, '조준 유지']],
['앉기', '은밀 이동', '조준', '0.55 m/s'], { yaw: -58, focus: [0,.75,.12], height: 2.05 })

const retreatFoot = curve(
  [0, 17, 0, 0], [.14, 0, 0, 0], [.50, 0, 0, 0], [.6, -6, 0, 0],
  [.695, -11, .06, .013], [.78, 3, .085, .026], [.91, 18, .038, .01], [1, 17, 0, 0],
)
const retreat = clip('tactical', 'rifle', 'tactical-retreat', '경계 후퇴', 'Covering Retreat', 1.02, true, t => {
  const check = ((1 + wave(t, -.388)) / 2) ** 2, transfer = wave(t), tilt = wave(2*t, -.34)
  const p: Pose = {
    move: [.049*transfer, -.114 + .022*tilt, .018*wave(2*t, .32)],
    root: [3, -7 + 7*wave(t, .22), 2*transfer],
    spine: [4 - tilt, -5*wave(t,.22) - 7*check, -3*transfer],
    chest: [4 + tilt, -3 - 16*check, -transfer],
    neck: [-5, 5 - 13*check, transfer],
    head: [-4 + 4*check, 5 - 26*check, 2 + 3*check],
  }
  stride(p, t, .60, 0, -1.04 * 1.02, .133, -.322, .032, 7, .21, retreatFoot)
  return sight(p, [1.5 + 12*check + wave(2*t), -17*check + 2*transfer, -4 - 10*check], 1 - 1.8*check)
}, [[0, '발끝 착지'], [.31, '거리 확보'], [.5, '오른발 교대'], [.64, '후방 확인']],
['뒷걸음', '후퇴', '엄호', '1.04 m/s'], { yaw: -49, height: 2.24 })

const shuffleFoot = curve(
  [0, 0, 0, 0], [.545, 0, 0, 0], [.66, 7, .043, 0],
  [.786, 5, .092, 0], [.9, 1, .046, 0], [1, 0, 0, 0],
)
const shuffle = clip('tactical', 'rifle', 'tactical-strafe', '좌측 조준 이동', 'Left Aim Strafe', .85, true, t => {
  const load = wave(2*t, .08), shift = wave(t, .015)
  const p: Pose = {
    move: [.041*shift, -.176 - .029*load, .008*wave(2*t,.24)],
    root: [4, -9 + 3*shift, -3 + 3*shift],
    spine: [4 - load, 3 - 4*shift, 2 - 3*shift],
    chest: [4 + load, 1 + shift, -4 - 2*shift],
    neck: [-6, 6, 2],
    head: [-5, 7 + 2*wave(t,.17), 4 + shift],
  }
  stride(p, t, .545, .73 * .85, 0, .245, 0, .087, 10, .385, shuffleFoot)
  return sight(p, [-.5 + .6*wave(2*t,.08), 7 + 1.4*wave(t,.108), -4 + shift])
}, [[0, '왼발 착지'], [.25, '옆으로 이동'], [.5, '발 모으기'], [.77, '보폭 열기']],
['횡이동', '왼쪽', '조준', '0.73 m/s'], { yaw: -19, height: 2.22 })

// Authored one-shots carry their own root motion. The boot curves are
// independent of the body so there is no horizontal drift during a brace.
function landing(p: Pose, side: Side, path: V, rotation: V) {
  const [x, clearance, z] = path
  const [pitch, yaw] = rotation
  boot(p, side, x, z, yaw, pitch, clearance)
}

const rushBody = track([
  [0, { move: [.024,-.123,-.739], root: [8,-9,3], spine: [8,6,-4], chest: [6,-1,-3],
    neck: [-12,2,3], head: [-7,2,2] }],
  [.1, { move: [.048,-.167,-.514], root: [10,-3,1], spine: [8,4,-3], chest: [7,-9,-1] }],
  [.224, { move: [-.018,-.102,-.17], root: [6,9,-4], spine: [7,-9,5], chest: [5,-13,2],
    neck: [-10,6,-1], head: [-6,8,-2] }],
  [.31, { move: [-.07,-.181,.054], root: [7,4,-2], spine: [8,-4,2], chest: [7,-11,3] }],
  [.417, { move: [-.025,-.128,.269], root: [2,-9,3], spine: [3,6,-2], chest: [5,-3,-2],
    neck: [-7,2,.5], head: [-4,4,2] }],
  [.49, { move: [.026,-.196,.366], root: [-2,-16,4], spine: [5,7,-4], chest: [4,0,-5],
    neck: [-3,6,3], head: [-2,3,4] }],
  [.62, { move: [.112,-.398,.485], root: [6,-20,6], spine: [8,8,-6], chest: [10,-2,-6],
    neck: [-12,8,3], head: [-7,8,5] }],
  [.76, { move: [.059,-.316,.433], root: [6,-18,2], spine: [6,9,-3], chest: [5,-3,-3],
    neck: [-9,7,2], head: [-8,5,4] }],
  [.872, { move: [.069,-.334,.456], root: [6,-19,3], spine: [6,9,-3], chest: [6,-3,-4] }],
  [1, { move: [.063,-.329,.45], root: [6,-19,3], spine: [6,9,-3], chest: [5,-3,-4],
    neck: [-9,7,2], head: [-6,6,4] }],
])
const rushLeft = curve([0,.124,0,-.416], [.199,.124,0,-.416],
  [.302,.142,.173,-.105], [.403,.186,.093,.581], [.478,.206,0,.778])
const rushLeftBoot = curve([0,-5,5,0], [.064,0,5,0], [.146,0,5,0], [.199,25,5,0],
  [.274,54,7,0], [.438,-11,12,0], [.478,-11,12,0], [.535,0,12,0])
const rushRight = curve([0,-.116,.028,-.965], [.09,-.12,.194,-.563], [.2,-.152,.09,.089],
  [.259,-.156,0,.286], [.509,-.156,0,.286], [.574,-.196,.055,.227], [.646,-.197,0,.159])
const rushRightBoot = curve([0,33,-3,0], [.072,66,-3,0], [.221,-7,-6,0], [.259,-7,-6,0],
  [.313,0,-6,0], [.472,0,-6,0], [.544,13,-12,0], [.646,0,-22,0])
const rushBearing = curve([0,27,24,-24], [.18,22,19,-22], [.292,28,14,-14], [.44,10,8,-7],
  [.54,2,3,-4], [.63,6,0,-7], [.763,-1,-1,-2], [.887,1,0,-4], [1,.5,0,-4])
const rush = clip('tactical', 'rifle', 'tactical-brake', '돌진 후 급정지', 'Rush to Low Guard', 1.23, false, t => {
  const p = rushBody(t)
  landing(p, 'L', rushLeft(t), rushLeftBoot(t))
  landing(p, 'R', rushRight(t), rushRightBoot(t))
  const [, , z] = p.move!
  p.poleL = [.34, .46, z + .77]
  p.poleR = [-.48, .43, z + .77]
  return sight(p, rushBearing(t), (t - .39) / .34)
}, [[0, '돌진'], [.259, '오른발 디딤'], [.478, '제동'], [.62, '자세 낮추기'], [.82, '조준']],
['질주', '급정지', '엄폐'], { yaw: -66, height: 2.3, focus: [0,.91,.08],
  cues: [{ at: .478, end: .83, kind: 'dust', anchor: 'footL', scale: .52, color: '#b9b4a6' }] })

const boundBody = track([
  [0, { move: [.49,-.109,0], root: [4,-9,0], spine: [4,2,0], chest: [4,-1,-2],
    neck: [-6,5,0], head: [-5,4,3] }],
  [.12, { move: [.556,-.19,-.015], root: [7,-12,3], spine: [6,1,7], chest: [5,-2,4],
    neck: [-9,-9,0], head: [-7,-13,-3] }],
  [.204, { move: [.488,-.271,-.024], root: [7,-17,4], spine: [8,3,10], chest: [7,-6,4],
    neck: [-11,-9,-5], head: [-6,-6,-6] }],
  [.328, { move: [.239,-.101,.016], root: [3,-17,7], spine: [4,5,5], chest: [6,-7,2],
    neck: [-7,-3,-5], head: [-3,-4,-6] }],
  [.471, { move: [-.052,.011,.044], root: [1,-14,9], spine: [5,3,-1], chest: [5,-1,-2],
    neck: [-6,4,-4], head: [-3,8,-3] }],
  [.622, { move: [-.353,-.125,.072], root: [2,-7,0], spine: [5,-2,-3], chest: [4,-1,-6],
    neck: [-6,7,4], head: [-5,8,6] }],
  [.723, { move: [-.536,-.306,.112], root: [5,-3,-7], spine: [8,-2,5], chest: [9,-7,11],
    neck: [-11,7,-4], head: [-7,8,-4] }],
  [.841, { move: [-.523,-.169,.078], root: [4,-10,0], spine: [4,4,2], chest: [5,-3,1],
    neck: [-6,5,-2], head: [-6,4,1] }],
  [1, { move: [-.49,-.144,.056], root: [4,-12,1], spine: [4,5,0], chest: [4,-3,-2],
    neck: [-6,5,1], head: [-5,5,3] }],
])
const boundLeft = curve([0,.678,0,.12], [.332,.678,0,.12], [.479,.347,.198,.179],
  [.618,-.104,.113,.229], [.741,-.303,0,.221])
const boundLeftBoot = curve([0,0,8,0], [.228,0,8,0], [.332,24,8,0], [.453,47,4,0],
  [.672,4,3,0], [.741,2,8,0], [.786,0,8,0])
const boundRight = curve([0,.304,0,-.116], [.189,.304,0,-.116], [.325,-.039,.129,.012],
  [.466,-.411,.206,.034], [.614,-.73,0,-.066])
const boundRightBoot = curve([0,0,-14,0], [.13,0,-14,0], [.189,8,-14,0],
  [.38,11,-23,0], [.565,-5,-22,0], [.614,-5,-22,0], [.68,0,-22,0])
const boundCarry = curve([0,-10,9,-3], [.201,5,18,-20], [.343,9,26,-38],
  [.505,4,27,-31], [.625,-6,16,-21], [.729,-15,14,-14], [.857,-14,10,-3], [1,-12,10,-4])
const bound = clip('tactical', 'rifle', 'tactical-bound', '우측 회피 도약', 'Right Evasive Bound', 1.08, false, t => {
  const p = boundBody(t), x = p.move![0]
  landing(p, 'L', boundLeft(t), boundLeftBoot(t))
  landing(p, 'R', boundRight(t), boundRightBoot(t))
  p.poleL = [x + .31,.47,.84]
  p.poleR = [x - .48,.44,.75]
  return weld(p, boundCarry(t), Math.max(1 - t/.15, (t - .635)/.25))
}, [[0, '경계'], [.204, '추진 준비'], [.332, '도약'], [.614, '착지'], [.723, '충격 흡수'], [.91, '자세 회복']],
['회피', '오른쪽', '점프'], { yaw: 18, height: 2.34, focus: [0,.98,.11],
  cues: [{ at: .614, end: .977, kind: 'dust', anchor: 'footR', scale: .47, color: '#b9b4a6' }] })

const pivotBody = track([
  [0, { move: [0,-.104,0], root: [4,-9,1], spine: [4,3,-2], chest: [4,-3,-2],
    neck: [-6,6,2], head: [-5,4,3] }],
  [.102, { move: [-.037,-.135,-.022], root: [5,-9,1], spine: [4,5,-2], chest: [4,7,-2],
    neck: [-8,17,1], head: [-5,30,-2] }],
  [.225, { move: [-.09,-.192,-.067], root: [5,1,3], spine: [6,12,-3], chest: [4,21,-3],
    neck: [-9,22,1], head: [-6,28,2] }],
  [.374, { move: [-.005,-.134,-.067], root: [4,21,0], spine: [6,21,-2], chest: [4,19,-4],
    neck: [-7,17,2], head: [-6,13,4] }],
  [.478, { move: [.092,-.176,-.081], root: [5,39,-3], spine: [5,24,-2], chest: [5,13,-3],
    neck: [-8,9,3], head: [-6,6,4] }],
  [.623, { move: [.157,-.131,-.08], root: [5,66,0], spine: [4,11,-2], chest: [4,6,-1],
    neck: [-6,5,3], head: [-5,2,3] }],
  [.762, { move: [.078,-.154,-.004], root: [4,82,2], spine: [5,2,-1], chest: [4,-2,-2],
    neck: [-7,4,2], head: [-5,4,3] }],
  [1, { move: [.061,-.12,.009], root: [4,78,1], spine: [4,5,-1], chest: [4,-3,-2],
    neck: [-6,6,1], head: [-5,4,3] }],
])
const pivotLeft = curve([0,.16,0,.142], [.179,.16,0,.142], [.32,.357,.121,.024], [.462,.314,0,-.166])
const pivotLeftBoot = curve([0,0,7,0], [.14,0,7,0], [.179,8,7,0], [.28,12,35,0],
  [.424,-7,94,0], [.462,-7,98,0], [.509,0,98,0])
const pivotRight = curve([0,-.16,0,-.124], [.489,-.16,0,-.124], [.615,-.104,.104,.074], [.757,-.153,0,.194])
const pivotRightBoot = curve([0,0,-6,0], [.359,0,-6,0], [.489,18,-6,0], [.593,21,41,0],
  [.722,4,77,0], [.757,0,77,0])
const pivotBearing = curve([0,23,0,-8], [.112,27,17,-11], [.257,24,61,-25],
  [.389,9,81,-18], [.52,1,89,-9], [.632,-1,92,-7], [.785,2,89,-5], [1,0,90,-4])
const pivot = clip('tactical', 'rifle', 'tactical-pivot', '좌향 90도 전환', 'Left Quarter Turn', 1.06, false, t => {
  const p = pivotBody(t)
  landing(p, 'L', pivotLeft(t), pivotLeftBoot(t))
  landing(p, 'R', pivotRight(t), pivotRightBoot(t))
  // Each knee anticipates its foot's heading instead of snapping with the hip.
  for (const s of sides) {
    const h = rad(.62*p.root![1] + .38*p[`foot${s}`]![1] + sign(s)*6)
    p[`pole${s}`] = [p.move![0] + .88*Math.sin(h), .49, p.move![2] + .88*Math.cos(h)]
  }
  return sight(p, pivotBearing(t), (t - .34) / .31)
}, [[0, '경계'], [.108, '시선 전환'], [.32, '회전'], [.462, '왼발 고정'], [.757, '오른발 정렬'], [.93, '조준']],
['회전', '왼쪽', '방향 전환'], { yaw: 38, height: 2.26, focus: [.08,.91,.09] })

const tactical: Motion[] = [patrol, sprint, sneak, retreat, shuffle, rush, bound, pivot]
export default tactical
