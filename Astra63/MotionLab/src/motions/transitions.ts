import { clamp, rad, track } from '../pose'
import type { Motion, Pose } from '../types'
import { wind } from './stance'
import { bootOffset, run, runPace } from './travel'

type Side = 'L' | 'R'
type Knot = [number, Pose]
type Endpoint = Pose | ((seconds: number) => Pose)
// Phase, ground X/Z, yaw, optional sole pitch and clearance, all world space.
type Step = [number, number, number, number, number?, number?]
type Transition = Omit<Motion, 'group' | 'loop' | 'weapon' | 'sample'>
const sides = ['L', 'R'] as const
const stand = wind.sample(0)

function place(pose: Pose, yaw: number, x = 0, z = 0): Pose {
  const rotated = {...pose}
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw))
  for (const key of ['move', 'ankleL', 'ankleR', 'poleL', 'poleR'] as const) {
    const [u, v, w] = pose[key]!
    rotated[key] = [x + u * c + w * s, v, z - u * s + w * c]
  }
  for (const key of ['root', 'footL', 'footR'] as const) {
    const [pitch, heading, roll] = pose[key]!
    rotated[key] = [pitch, heading + yaw, roll]
  }
  return rotated
}

// Restore the treadmill displacement of the existing run for the approach
// and departure. At zero seconds the pose matches the chosen run contact.
function moving(phase: number, yaw = 0, x = 0, z = 0) {
  return (seconds: number) => {
    const at = phase + seconds / run.duration
    const distance = seconds * runPace.speed
    return place(run.sample(at - Math.floor(at)), yaw,
      x + distance * Math.sin(rad(yaw)), z + distance * Math.cos(rad(yaw)))
  }
}

function contact([time, pose]: Knot, side: Side): Step {
  const [pitch, yaw] = pose[`foot${side}`]!
  const [x, y, z] = pose[`ankle${side}`]!
  const offset = bootOffset(pitch, yaw)
  return [time, x - offset[0], z - offset[2], yaw, pitch, Math.max(0, y - offset[1])]
}

function boot(steps: Step[]) {
  const path = track(steps.map(([t, x, z, yaw, pitch = 0, lift = 0]) =>
    [t, {move: [x, lift, z], footL: [pitch, yaw, 0]}]))
  return (t: number, pose: Pose, side: Side) => {
    const key = path(t)
    const [x, lift, z] = key.move!, foot = key.footL!
    const offset = bootOffset(foot[0], foot[1])
    pose[`ankle${side}`] = [x + offset[0], lift + offset[1], z + offset[2]]
    pose[`foot${side}`] = foot
  }
}

function link(data: Transition, from: Endpoint, to: Endpoint, middle: Knot[], left: Step[], right: Step[]): Motion {
  // Neighbour samples on both sides of a running join retain velocity;
  // a stationary join uses the track's zero-tangent end conditions.
  const edge = (endpoint: Endpoint, at: number): Knot[] => {
    if (typeof endpoint !== 'function') return [[at, endpoint]]
    return [-.032, -.008, -.001, 0, .001, .008, .032].map(dt => [at + dt / data.duration, endpoint(dt)])
  }
  const start = edge(from, 0), end = edge(to, 1)
  const body = track([...start, ...middle, ...end])
  const feet = sides.map(side => boot([
    ...start.map(k => contact(k, side)), ...(side === 'L' ? left : right), ...end.map(k => contact(k, side)),
  ]))
  return {
    ...data, group: 'transitions', weapon: 'none', loop: false,
    sample(t) {
      const pose = body(t)
      // Turning knee poles follow the foot and hip around an arc. A straight
      // interpolation through a half-turn would put the knees behind the leg.
      const f = clamp(Math.min(t, 1 - t) / .135), weight = f * f * (3 - 2 * f)
      for (let i = 0; i < 2; i++) {
        const side = sides[i]
        feet[i](t, pose, side)
        const pole = pose[`pole${side}`]!, footYaw = pose[`foot${side}`]![1]
        const yaw = rad(.5 * (pose.root![1] + footYaw) + (i === 0 ? 12 : -12))
        pole[0] += weight * (pose.move![0] + Math.sin(yaw) * .86 - pole[0])
        pole[1] += weight * (.48 - pole[1])
        pole[2] += weight * (pose.move![2] + Math.cos(yaw) * .86 - pole[2])
      }
      return pose
    },
  }
}

const rearHeel = bootOffset(13, -11)
const low: Pose = {
  move: [.018, -.246, -.037], root: [13, -14, 2], spine: [13, 4, -4], chest: [7, -4, -2],
  neck: [-15, 6, 3], head: [-14, 8, 1],
  upperArmL: [-47, -3, 25], forearmL: [-56, -8, -6], handL: [7, -6, 4],
  upperArmR: [2, 5, -32], forearmR: [-75, 6, 7], handR: [2, 3, -4],
  ankleL: [.228, .08, .198], footL: [0, 18, 0], poleL: [.38, .47, .88],
  ankleR: [-.168 + rearHeel[0], rearHeel[1], -.067 + rearHeel[2]], footR: [13, -11, 0], poleR: [-.34, .47, .88],
}

const lower = link({
  id: 'enter-concealment', title: '은신 자세로', en: 'Enter Stealth', duration: 1.05,
  yaw: -47, focus: [0, .90, .105], height: 2.23, tags: ['서기', '숨기', '웅크리기', 'crouch'],
  markers: [{at: 0, label: '서기'}, {at: .16, label: '오른발 지지'}, {at: .462, label: '왼발 내딛기'}, {at: .715, label: '몸 낮추기'}, {at: 1, label: '은신'}],
}, stand, low, [
  [.13, {move: [-.048, -.077, -.023], root: [5, 1, -3], chest: [4, 5, 3], head: [6, 14, -3]}],
  [.302, {
    move: [-.094, -.135, -.042], root: [8, -7, -4], spine: [6, -6, 5], chest: [8, -6, 4],
    neck: [-11, 7, -2], head: [-4, 19, -5], upperArmL: [-36, -6, 34], forearmL: [-34, -5, -6],
    upperArmR: [18, 4, -29], forearmR: [-30, 9, 3],
  }],
  [.465, {move: [-.053, -.197, -.029], root: [12, -18, -1], upperArmL: [-61, 1, 32], forearmL: [-43, -10, -5]}],
  [.715, {
    move: [.055, -.273, -.008], root: [15, -18, 4], spine: [15, 5, -8], chest: [8, -7, -4],
    neck: [-16, 10, 3], head: [-16, 3, 4], upperArmL: [-56, -3, 23], forearmL: [-61, -6, -6],
    upperArmR: [-7, -2, -38], forearmR: [-65, 6, 6],
  }],
], [
  [.11, .168, .067, 11], [.183, .168, .067, 11, 10],
  [.319, .217, .136, 16, 8, .070], [.462, .228, .198, 18, 8], [.585, .228, .198, 18],
], [[.29, -.168, -.067, -11], [.706, -.168, -.067, -11, 16]])

const rise = link({
  id: 'leave-concealment', title: '경계 풀고 일어서기', en: 'Rise from Stealth', duration: 1.26,
  yaw: 38, focus: [0, .89, .084], height: 2.25, tags: ['은신 해제', '일어나기', 'uncrouch'],
  markers: [{at: 0, label: '은신'}, {at: .143, label: '주변 확인'}, {at: .421, label: '무릎 펴기'}, {at: .736, label: '발 모으기'}, {at: 1, label: '서기'}],
}, low, stand, [
  [.145, {
    move: [.064, -.254, -.011], root: [14, -16, 4], spine: [12, 9, -8], chest: [4, 11, -3],
    neck: [-16, 15, 3], head: [-18, 24, -4], upperArmL: [-53, 2, 33], forearmL: [-72, -7, -5],
  }],
  [.36, {
    move: [.034, -.151, .019], root: [9, -13, 3], spine: [4, 6, -4], chest: [-4, 7, -3],
    neck: [-8, 6, 2], head: [-7, 13, -1], upperArmL: [-17, 3, 35], forearmL: [-54, -8, -7],
    upperArmR: [7, 5, -34], forearmR: [-36, 3, 6],
  }],
  [.555, {move: [-.065, -.085, -.014], root: [5, -8, -4], chest: [-4, -2, 4], head: [3, -7, 1], upperArmL: [9, -6, 26]}],
  [.735, {move: [-.052, -.071, -.013], root: [2, -3, -3], spine: [1, -2, 3], upperArmR: [-3, 5, -24]}],
  [.862, {move: [.031, -.044, .008], chest: [-3, 3, -3], neck: [3, 1, 1], upperArmL: [7, -8, 20]}],
], [
  [.409, .228, .198, 18], [.491, .228, .198, 18, -7],
  [.608, .211, .129, 14, 2, .068], [.736, .168, .067, 11, -5], [.817, .168, .067, 11],
], [[.168, -.168, -.067, -11, 16], [.443, -.168, -.067, -11]])

const leftTurn = link({
  id: 'listening-turn-left', title: '왼쪽으로 돌아보기', en: 'Look and Turn Left', duration: 1.14,
  yaw: -24, focus: [0, .925, .02], height: 2.23, tags: ['왼쪽', '제자리 회전', '90°', 'turn'],
  markers: [{at: 0, label: '정면'}, {at: .14, label: '시선 선행'}, {at: .427, label: '왼발 디딤'}, {at: .785, label: '오른발 정렬'}, {at: 1, label: '왼쪽'}],
}, stand, place(stand, 90), [
  [.145, {
    move: [-.075, -.093, -.024], root: [4, 5, -4], spine: [1, 7, 3], chest: [-1, 10, 5],
    neck: [1, 14, -1], head: [-4, 24, -5], upperArmL: [12, 3, 23], upperArmR: [-9, 6, -23],
  }],
  [.293, {move: [-.092, -.088, -.054], root: [5, 26, -5], chest: [2, 15, 4], head: [-3, 27, -4], forearmR: [-39, 7, 3]}],
  [.445, {
    move: [-.026, -.119, -.087], root: [6, 42, -3], spine: [3, 12, 3], chest: [3, 13, 2],
    neck: [-3, 11, -1], head: [-2, 17, -2], upperArmL: [19, -5, 29], forearmL: [-21, -5, -3],
    upperArmR: [-16, 3, -26], forearmR: [-46, 10, 7],
  }],
  [.61, {move: [.033, -.077, -.092], root: [5, 73, 3], chest: [1, 10, -3], head: [-4, 1, 3], upperArmL: [1, -5, 22]}],
  [.792, {move: [.016, -.084, -.026], root: [4, 92, 3], spine: [1, 6, -4], chest: [1, 1, -2], neck: [-1, -6, 2], head: [0, -4, 2]}],
], [
  [.134, .168, .067, 11], [.257, .208, -.045, 57, 6, .092], [.427, .067, -.168, 101, -6], [.493, .067, -.168, 101],
], [
  [.418, -.168, -.067, -11], [.49, -.168, -.067, -11, 14],
  [.65, -.195, .101, 49, 9, .113], [.785, -.067, .168, 79, -4], [.858, -.067, .168, 79],
])

const rightTurn = link({
  id: 'snap-turn-right', title: '오른쪽 급선회', en: 'Snap Turn Right', duration: .765,
  yaw: 31, focus: [0, .90, .03], height: 2.23, tags: ['오른쪽', '제자리 회전', '90°', 'turn'],
  markers: [{at: 0, label: '정면'}, {at: .128, label: '몸 감기'}, {at: .355, label: '오른발 전환'}, {at: .664, label: '왼발 착지'}, {at: 1, label: '오른쪽'}],
}, stand, place(stand, -90), [
  [.122, {
    move: [.083, -.113, .028], root: [6, -13, 4], spine: [7, -6, -7], chest: [5, -12, -2],
    neck: [-8, -19, 5], head: [-5, -24, 3], upperArmL: [-22, -3, 27], forearmL: [-58, -10, -4],
    upperArmR: [16, 3, -36], forearmR: [-48, 5, 6],
  }],
  [.349, {
    move: [.077, -.173, -.038], root: [9, -44, 3], spine: [8, -18, -4], chest: [6, -21, 4],
    neck: [-10, -8, -1], head: [-10, -5, -4], upperArmL: [-35, -7, 39], forearmL: [-74, -9, -3],
    upperArmR: [7, 13, -41], forearmR: [-61, 1, 8],
  }],
  [.522, {move: [.046, -.135, -.087], root: [8, -87, -4], chest: [3, -9, 7], neck: [-9, 8, -5], head: [-8, 9, -3], upperArmR: [-21, 7, -28]}],
  [.67, {
    move: [-.031, -.108, -.018], root: [6, -103, -3], spine: [1, -3, 4], chest: [-1, 5, 4],
    upperArmL: [11, -6, 29], forearmL: [-36, -8, -4], upperArmR: [-16, 7, -24],
  }],
  [.818, {move: [-.037, -.046, .045], root: [3, -99, 2], chest: [-3, 4, -1], head: [1, 4, 0]}],
], [
  [.329, .168, .067, 11], [.397, .168, .067, 11, 17],
  [.526, .083, .235, -47, 8, .103], [.664, -.067, .168, -79, -6], [.78, -.067, .168, -79],
], [
  [.082, -.168, -.067, -11], [.216, -.083, -.181, -57, 14, .082],
  [.355, .067, -.168, -101, 6], [.426, .067, -.168, -101],
])

const about = link({
  id: 'sentry-about-face', title: '뒤돌아서기', en: 'Sentry About-Face', duration: 1.44,
  yaw: -41, focus: [0, .92, 0], height: 2.23, tags: ['방향 전환', '제자리 회전', '180°', 'turn'],
  markers: [{at: 0, label: '정면'}, {at: .173, label: '뒤쪽 확인'}, {at: .328, label: '왼발 열기'}, {at: .616, label: '오른발 돌리기'}, {at: .862, label: '정렬'}, {at: 1, label: '후방'}],
}, stand, place(stand, 180), [
  [.111, {move: [-.073, -.095, -.022], root: [4, 4, -4], spine: [1, 8, 5], neck: [0, 21, -3], head: [-3, 29, -4]}],
  [.225, {
    move: [-.101, -.086, -.061], root: [4, 22, -5], spine: [2, 16, 6], chest: [4, 21, 5],
    neck: [-4, 24, -3], head: [-2, 32, -3], upperArmL: [21, -3, 24], forearmL: [-32, 2, -4],
    upperArmR: [-13, 4, -29], forearmR: [-45, 7, 5],
  }],
  [.351, {move: [-.041, -.134, -.127], root: [5, 58, -2], spine: [3, 15, 4], chest: [4, 24, 3], neck: [-3, 21, -5], head: [-4, 26, -3]}],
  [.466, {
    move: [.036, -.088, -.132], root: [5, 93, 4], spine: [1, 12, -6], chest: [2, 22, -7],
    neck: [-3, 21, 4], head: [0, 21, 4], upperArmL: [-11, -7, 34], forearmL: [-56, -4, -2],
    upperArmR: [14, 4, -38], forearmR: [-24, 3, 6],
  }],
  [.622, {move: [.12, -.115, -.029], root: [5, 131, 1], spine: [1, 12, 2], chest: [2, 14, -2], neck: [-2, 14, 1], head: [-3, 10, 2]}],
  [.747, {
    move: [.092, -.076, .037], root: [4, 165, -4], spine: [1, 9, 5], chest: [-2, 10, 4],
    upperArmL: [14, -6, 28], forearmL: [-26, -3, -4], upperArmR: [-8, 4, -25], forearmR: [-38, 6, 4],
  }],
  [.878, {move: [-.015, -.079, .024], root: [3, 181, -2], chest: [1, 3, 2], neck: [1, -3, -1], head: [0, -7, -1]}],
], [
  [.101, .168, .067, 11], [.208, .217, -.129, 62, 9, .103], [.328, .06, -.245, 104, -4],
  [.381, .06, -.245, 104], [.60, .06, -.245, 104], [.644, .06, -.245, 104, 12],
  [.758, -.127, -.217, 166, 7, .106], [.862, -.168, -.067, 191, -4], [.931, -.168, -.067, 191],
], [
  [.305, -.168, -.067, -11], [.355, -.168, -.067, -11, 14],
  [.493, -.024, .234, 83, 20, .122], [.616, .168, .067, 169, -4], [.694, .168, .067, 169],
])

const brake = link({
  id: 'running-brake', title: '달리다 멈추기', en: 'Run to Stand', duration: .985,
  yaw: -62, focus: [0, .88, .44], height: 2.23, tags: ['달리기', '감속', '정지', '3.10 m/s', 'stop'],
  markers: [{at: 0, label: '달리기'}, {at: .128, label: '중심 낮추기'}, {at: .26, label: '제동'}, {at: .585, label: '발 모으기'}, {at: 1, label: '서기'}],
  cues: [{at: .26, end: .49, kind: 'dust', anchor: 'footR', scale: .68}],
}, moving(0), place(stand, 0, 0, .86), [
  [.125, {
    move: [.044, -.142, .369], root: [6, 1, 4], spine: [2, 5, -6], chest: [3, 3, -5],
    neck: [-6, -4, 3], head: [-5, -5, 3], upperArmL: [-9, -2, 25], forearmL: [-75, -7, -7],
    upperArmR: [22, 5, -29], forearmR: [-67, 4, 5],
  }],
  [.265, {
    move: [.008, -.191, .623], root: [2, 14, 1], spine: [-7, -12, 3], chest: [-9, -18, 6],
    neck: [8, 11, -4], head: [11, 7, -2], upperArmL: [-49, 1, 42], forearmL: [-52, -7, -6],
    upperArmR: [31, 6, -43], forearmR: [-36, 8, 7],
  }],
  [.396, {
    move: [-.091, -.188, .767], root: [9, 7, -5], spine: [7, -7, 8], chest: [8, -9, 7],
    neck: [-11, 5, -4], head: [-5, 5, -3], upperArmL: [-36, -5, 41], upperArmR: [8, 3, -39],
  }],
  [.585, {move: [-.046, -.097, .893], root: [6, -10, -3], spine: [4, 5, 3], chest: [4, 4, 3], upperArmL: [9, -4, 24], upperArmR: [-24, 3, -24], forearmR: [-28, 4, 4]}],
  [.745, {move: [.041, -.041, .888], root: [3, -9, 3], chest: [-4, 3, -3], neck: [0, 3, 1], head: [-2, 1, 1]}],
], [
  [.072, .08, .287, 4], [.214, .08, .287, 4, 19], [.318, .08, .287, 4, 43],
  [.432, .146, .541, 9, 37, .076], [.536, .174, .863, 12, 7, .062],
  [.585, .168, .927, 11, -6], [.655, .168, .927, 11],
], [
  [.127, -.14, .224, -9, 39, .172], [.203, -.164, .654, -11, 6, .093],
  [.26, -.168, .793, -11, -13], [.34, -.168, .793, -11],
])

const launch = link({
  id: 'drive-into-run', title: '달리기 출발', en: 'Stand to Run', duration: .84,
  yaw: -54, focus: [0, .878, .433], height: 2.24, tags: ['출발', '가속', '달리기', '3.10 m/s', 'start'],
  markers: [{at: 0, label: '서기'}, {at: .215, label: '준비'}, {at: .479, label: '앞으로 기울이기'}, {at: .867, label: '왼발 밀기'}, {at: 1, label: '달리기'}],
  cues: [{at: .7, end: .887, kind: 'dust', anchor: 'footL', scale: .46}],
}, stand, moving(.5, 0, 0, .76), [
  [.166, {move: [-.029, -.093, -.049], root: [8, -1, -2], spine: [4, -4, 2], chest: [2, -6, 5], head: [-8, 6, -3]}],
  [.353, {
    move: [.049, -.192, -.034], root: [13, -15, 4], spine: [12, 13, -6], chest: [7, 15, -5],
    neck: [-17, -8, 4], head: [-12, -6, 2], upperArmL: [35, 5, 28], forearmL: [-51, -5, -5],
    upperArmR: [-46, -6, -25], forearmR: [-81, 5, 6],
  }],
  [.515, {
    move: [.107, -.166, .072], root: [17, -9, 6], spine: [12, 8, -9], chest: [8, 13, -7],
    neck: [-19, -9, 5], head: [-14, -4, 3], upperArmL: [42, 5, 26], upperArmR: [-52, -3, -24],
  }],
  [.692, {move: [.079, -.138, .17], root: [15, 6, 4], spine: [11, -6, -6], chest: [5, -9, -4], upperArmL: [-6, 1, 26], forearmL: [-91, -4, -5], upperArmR: [9, -3, -26]}],
  [.814, {
    move: [.039, -.082, .294], root: [10, 13, 2], spine: [7, -13, -4], chest: [6, -17, -3],
    neck: [-12, 9, 3], head: [-7, 5, 2], upperArmL: [-46, -3, 24], upperArmR: [54, -4, -24], forearmR: [-57, 6, 5],
  }],
  [.906, {move: [.008, -.041, .506], root: [9, 12, 1], spine: [6, -12, -3], chest: [5, -16, -2]}],
], [
  [.618, .168, .067, 11], [.711, .168, .067, 11, 11],
  [.867, .168, .067, 11, 41], [.916, .146, .083, 8, 61, .083],
], [
  [.303, -.168, -.067, -11], [.491, -.168, -.067, -11, 28],
  [.602, -.19, .046, -10, 43, .087], [.758, -.148, .518, -6, 21, .195],
  [.885, -.095, .892, -4, -2, .138],
])

const reverse = link({
  id: 'runner-reversal', title: '달리며 방향 반전', en: 'Running Reversal', duration: 1.075,
  yaw: -53, focus: [.12, .874, .32], height: 2.25, tags: ['급선회', '달리기', '180°', '3.10 m/s', 'reverse'],
  markers: [{at: 0, label: '진입'}, {at: .243, label: '왼발 제동'}, {at: .433, label: '몸 돌리기'}, {at: .547, label: '오른발 지지'}, {at: .893, label: '반대쪽 추진'}, {at: 1, label: '달리기'}],
  cues: [{at: .243, end: .432, kind: 'dust', anchor: 'footL', scale: .68}, {at: .547, end: .774, kind: 'dust', anchor: 'footR', scale: .56}],
}, moving(.5), moving(0, 180, .20, .223), [
  [.125, {
    move: [-.024, -.141, .332], root: [9, 12, -3], spine: [6, 8, 4], chest: [6, 15, 5],
    neck: [-7, 12, -5], head: [-6, 22, -3], upperArmL: [12, -3, 32], forearmL: [-54, -7, -4],
    upperArmR: [-19, 4, -32], forearmR: [-68, 6, 6],
  }],
  [.251, {
    move: [.108, -.203, .495], root: [9, 39, -4], spine: [7, 19, 6], chest: [3, 22, 9],
    neck: [-9, 23, -7], head: [-8, 32, -3], upperArmL: [39, 6, 58], forearmL: [-27, -6, -3],
    upperArmR: [-51, -6, -32], forearmR: [-69, 6, 5],
  }],
  [.425, {
    move: [.239, -.169, .586], root: [14, 82, 7], spine: [10, 23, -11], chest: [7, 31, -9],
    neck: [-16, 22, 8], head: [-9, 22, 3], upperArmL: [19, 5, 49], upperArmR: [-53, -4, -43],
  }],
  [.557, {
    move: [.29, -.211, .716], root: [16, 128, 3], spine: [12, 18, -7], chest: [6, 19, -7],
    neck: [-19, 10, 6], head: [-12, 9, 2], upperArmL: [-28, -4, 38], forearmL: [-77, -3, -5],
    upperArmR: [27, 2, -43], forearmR: [-52, 5, 7],
  }],
  [.701, {move: [.309, -.168, .834], root: [14, 181, -5], spine: [11, -8, 7], chest: [6, -14, 7], upperArmL: [-34, -5, 29], upperArmR: [42, 3, -39]}],
  [.806, {
    move: [.259, -.124, .799], root: [13, 170, -3], spine: [8, 8, 5], chest: [6, 11, 4],
    neck: [-14, -7, -3], head: [-9, -4, -2], upperArmL: [15, 2, 24], forearmL: [-81, -5, -5],
    upperArmR: [-16, 1, -34], forearmR: [-84, 5, 6],
  }],
  [.91, {move: [.214, -.057, .528], root: [8, 168, -1], chest: [5, 16, 3], upperArmL: [53, 5, 23], upperArmR: [-42, 2, -23]}],
], [
  [.138, .224, .211, 32, 31, .155], [.243, .292, .377, 92, 6], [.305, .292, .377, 92],
  [.533, .292, .377, 92], [.596, .292, .377, 92, 23],
  [.705, .136, .503, 148, 30, .116], [.828, .059, .315, 178, 6, .194],
  [.908, .095, .072, 184, -4, .132],
], [
  [.069, -.08, .287, -4], [.169, -.08, .287, -4, 14], [.267, -.08, .287, -4, 36],
  [.409, .069, .698, 80, 33, .131], [.547, .49, .831, 148, 17], [.598, .49, .831, 148, 11],
  [.709, .49, .831, 148, 22], [.893, .49, .831, 148, 43], [.933, .371, .913, 169, 65, .094],
])

export default [lower, rise, leftTurn, rightTurn, about, brake, launch, reverse] satisfies Motion[]
