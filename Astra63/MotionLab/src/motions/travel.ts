import { Euler, Quaternion } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'

type Side = 'L' | 'R'
type Pace = { seconds: number; speed: number }
type Arc = (phase: number) => V
type Travel = Omit<Motion, 'group' | 'loop' | 'duration'>
const sides = ['L', 'R'] as const
const sign = (side: Side) => side === 'L' ? 1 : -1
const wrap = (t: number) => t - Math.floor(t)
const phase = (t: number, side: Side) => wrap(t - (side === 'L' ? 0 : .5))
const stride = (pace: Pace) => pace.seconds * pace.speed

function cycle(pace: Pace, data: Travel): Motion {
  return {
    ...data, group: 'travel', loop: true, duration: pace.seconds,
    tags: [...(data.tags ?? []), Math.abs(pace.speed).toFixed(2) + ' m/s'],
  }
}

// Each knot specifies contact phase, boot pitch, clearance and lateral sweep.
function arc(...knots: [number, number, number, number?][]): Arc {
  const curve = track(knots.map(([t, pitch, height, out = 0]) => [t, {move: [pitch, height, out]}]))
  return t => curve(t).move!
}

// The upturned front of the boot takes over from the ball at this angle.
const toeAngle = Math.atan2(.018, .034)
const toeShift = .018 * Math.sin(toeAngle) - .034 * (1 - Math.cos(toeAngle))

/** World ankle offset from a rolling sole. Shared by cycles and their joins. */
export function bootOffset(pitch: number, yaw: number): V {
  const a = rad(pitch), facing = rad(yaw)
  const tip = a > toeAngle
  const depth = tip ? .062 : .080
  const pivot = tip ? .190 : a > 0 ? .156 : -.072
  const roll = depth * Math.sin(a) + pivot * (1 - Math.cos(a)) + (tip ? toeShift : 0)
  return [roll * Math.sin(facing), depth * Math.cos(a) + pivot * Math.sin(a), roll * Math.cos(facing)]
}

/**
 * Solve the ankle from a moving ground contact. In stance, a planted point
 * travels backwards at exactly the tagged speed. In swing, a cubic returns
 * one full stride while matching both endpoint velocities. Heel, ball and
 * toe rotations are about the sole, so the ankle rises AND travels forward.
 */
function step(
  pose: Pose, side: Side, p: number, support: number, curve: Arc,
  x: number, z: number, yaw: number, dx: number, dz: number,
) {
  const [pitch, lift, sweep] = curve(p)
  const u = clamp((p - support) / (1 - support))
  const travel = u * u * (3 - 2 * u) - p
  const offset = bootOffset(pitch, yaw)
  pose[`ankle${side}`] = [
    x + dx * travel + sign(side) * sweep + offset[0],
    lift + offset[1],
    z + dz * travel + offset[2],
  ]
  pose[`foot${side}`] = [pitch, yaw, 0]
}

function straight(
  pose: Pose, t: number, pace: Pace, duty: number, shape: Arc,
  width: number, landing: number, turnout: number, knee: number,
) {
  for (const side of sides) {
    const s = sign(side)
    step(pose, side, phase(t, side), duty, shape, s * width, landing, s * turnout, 0, stride(pace))
    pose[`pole${side}`] = [s * knee, .49, .83]
  }
}

// Convert a deliberate weapon bearing into the grip's local frame. The
// wrist can articulate and the shoulders can counter-rotate independently.
const orientation = new Quaternion(), joint = new Quaternion()
const euler = new Euler(0, 0, 0, 'YXZ')
function aim(pose: Pose, side: Side, pitch: number, yaw: number, roll: number) {
  orientation.identity()
  const chain = ['root', 'spine', 'chest', `upperArm${side}`, `forearm${side}`, `hand${side}`] as const
  for (const name of chain) {
    const angles = pose[name]
    if (angles) orientation.multiply(joint.setFromEuler(euler.set(rad(angles[0]), rad(angles[1]), rad(angles[2]))))
  }
  orientation.invert().multiply(joint.setFromEuler(euler.set(rad(pitch), rad(yaw), rad(roll))))
  euler.setFromQuaternion(orientation, 'YXZ')
  pose[`grip${side}`] = [euler.x * 180 / Math.PI, euler.y * 180 / Math.PI, euler.z * 180 / Math.PI]
}

const walkPace = {seconds: 1.08, speed: 1.32}
const walkBoot = arc(
  [0, -12, 0], [.105, 0, 0], [.415, 0, 0], [.51, 11, 0], [.615, 41, 0],
  [.685, 48, .042, .008], [.79, 15, .070, .016], [.90, -7, .059, .007], [1, -12, 0],
)
const walk = cycle(walkPace, {
  id: 'wayfarer-walk', title: '나그네의 걸음', en: 'Wayfarer Walk', weapon: 'none',
  tags: ['걷기', '전진'], yaw: -61, height: 2.24, focus: [0, .93, .045],
  markers: [{at: 0, label: '왼발 착지'}, {at: .25, label: '중심 이동'}, {at: .5, label: '오른발 착지'}, {at: .75, label: '중심 이동'}],
  sample(t) {
    const load = wave(2 * t, .63), sway = wave(t, -.015), twist = wave(t, .265)
    const pose: Pose = {
      move: [.041 * sway, -.048 + .022 * load, .011 * wave(2 * t, .35)],
      root: [3 + load, -8 * twist, 3.1 * sway],
      spine: [2 - 1.4 * load, 6 * wave(t, .24), -4.6 * sway],
      chest: [1.5 + wave(2 * t, .57), 9 * wave(t, .21), -1.6 * wave(t, -.05)],
      neck: [-4.5, -4 * wave(t, .20), 1.5 * sway],
      head: [-1.8 + 1.1 * wave(2 * t, .045), -2 * twist, .8 * sway],
    }
    straight(pose, t, walkPace, .615, walkBoot, .088, .355, 6, .152)
    for (const side of sides) {
      const s = sign(side), p = phase(t, side), arm = wave(p, .225)
      pose[`upperArm${side}`] = [6 + 23 * arm, -s * (7 - 4 * arm), s * (13 + 3 * wave(p, .06))]
      pose[`forearm${side}`] = [-22 + 10 * wave(p, .175), -s * 5, -s * 3]
      pose[`hand${side}`] = [4 + 5 * wave(p, .12), -s * 5, s * 3]
    }
    return pose
  },
})

export const runPace = {seconds: .76, speed: 3.10}
const sprintPace = {seconds: .61, speed: 5.30}
const runBoot = arc(
  [0, 4, 0], [.07, 0, 0], [.15, 0, 0], [.25, 16, 0], [.345, 44, 0],
  [.43, 64, .106, .012], [.56, 77, .240, .029], [.68, 49, .191, .023],
  [.805, 10, .171, .012], [.91, -5, .121, .003], [.95, 0, .067], [1, 4, 0],
)
const sprintBoot = arc(
  [0, 14, 0], [.096, 3, 0], [.175, 16, 0], [.265, 51, 0],
  [.361, 79, .175, .015], [.505, 95, .395, .036], [.63, 62, .362, .028],
  [.755, 17, .298, .017], [.865, 0, .160, .006], [.93, 5, .068], [1, 14, 0],
)

function running(t: number, sprint: boolean): Pose {
  // At the faster cadence more of the stride is airborne. Flatten the
  // pelvis arc to account for the weight of the heel and driving knee.
  const push = wave(2 * t, sprint ? .49 : .44)
  const sway = wave(t, .055), drive = wave(t, sprint ? .35 : .32)
  const lean = sprint ? 14 : 7, turn = sprint ? 15 : 10
  const pose: Pose = {
    move: [(sprint ? .018 : .027) * sway, (sprint ? -.066 : -.073) + (sprint ? .036 : .042) * push, .015 * wave(2 * t, .48)],
    root: [lean + 1.8 * push, -turn * drive, 3.2 * sway],
    spine: [lean * .7 + 1.8 * wave(2 * t, .16), turn * .96 * wave(t, .315), -5.2 * sway],
    chest: [lean * .39 + 1.4 * wave(2 * t, .305), turn * 1.28 * wave(t, .275), -3.8 * wave(t, .01)],
    neck: [-lean * 1.2, -turn * .75 * wave(t, .24), 3.3 * sway],
    head: [-lean * .61 + 2 * wave(2 * t, .05), -turn * .36 * wave(t, .30), 1.7 * wave(t, -.04)],
  }
  straight(pose, t, sprint ? sprintPace : runPace, sprint ? .265 : .345, sprint ? sprintBoot : runBoot,
    sprint ? .062 : .08, sprint ? .259 : .287, sprint ? 2 : 4, sprint ? .108 : .136)
  for (const side of sides) {
    const s = sign(side), p = phase(t, side)
    const arm = wave(p, sprint ? .317 : .302)
    const recovery = wave(p, .20)
    pose[`upperArm${side}`] = [
      (sprint ? -1 : 7) + (sprint ? 66 : 47) * arm,
      s * (1 + 3 * arm), s * ((sprint ? 22 : 20) + 2 * recovery),
    ]
    pose[`forearm${side}`] = [-(sprint ? 85 : 82) + (sprint ? 19 : 14) * recovery, -s * 4, -s * 5]
    pose[`hand${side}`] = [5 + 8 * wave(p, .135), s * 3, s * (2 + 3 * recovery)]
  }
  return pose
}

export const run = cycle(runPace, {
  id: 'ridgeline-run', title: '능선 달리기', en: 'Ridgeline Run', weapon: 'none',
  tags: ['달리기', '전진'], yaw: -60, height: 2.33, focus: [0, .95, .035],
  markers: [{at: 0, label: '왼발 착지'}, {at: .15, label: '충격 흡수'}, {at: .345, label: '도약'}, {at: .5, label: '오른발 착지'}, {at: .845, label: '도약'}],
  cues: [{at: 0, end: .19, kind: 'dust', anchor: 'footL', scale: .44}, {at: .5, end: .69, kind: 'dust', anchor: 'footR', scale: .44}],
  sample: t => running(t, false),
})
const sprint = cycle(sprintPace, {
  id: 'dawn-sprint', title: '여명 전력 질주', en: 'Dawn Sprint', weapon: 'none',
  tags: ['전력 질주', '전진'], yaw: -65, height: 2.32, focus: [0, .89, .08],
  markers: [{at: 0, label: '앞꿈치 착지'}, {at: .265, label: '차고 나가기'}, {at: .39, label: '공중 전환'}, {at: .5, label: '오른발 착지'}, {at: .765, label: '차고 나가기'}],
  cues: [{at: 0, end: .24, kind: 'dust', anchor: 'footL', scale: .62}, {at: .5, end: .74, kind: 'dust', anchor: 'footR', scale: .62}],
  sample: t => running(t, true),
})

// Step out and gather. The leading leg opens the stance while the trailing
// foot supplies the impulse. The buckler always remains in the left hand.
const strafePace = {seconds: .80, speed: 1.02}
const leadBoot = arc([0, 2, 0], [.06, 0, 0], [.56, 0, 0], [.73, 8, .069], [.87, 3, .064], [1, 2, 0])
const trailBoot = arc([0, 3, 0], [.075, 0, 0], [.405, 0, 0], [.54, 15, 0], [.74, 10, .073], [.88, 5, .040], [1, 3, 0])
function strafe(direction: 1 | -1): Motion {
  const left = direction === 1
  const lead = left ? 'L' : 'R'
  const stepSize = stride(strafePace) * direction
  return cycle(strafePace, {
    id: left ? 'shield-strafe-left' : 'shield-strafe-right',
    title: left ? '방패걸음 · 좌' : '방패걸음 · 우',
    en: left ? 'Shield Strafe Left' : 'Shield Strafe Right',
    weapon: 'shield', tags: ['횡이동', left ? '왼쪽' : '오른쪽', '방어'],
    yaw: left ? 4 : -14, focus: [-.11, .87, .13], height: 2.22,
    markers: [{at: 0, label: '앞발 디딤'}, {at: .22, label: '체중 이동'}, {at: .50, label: '뒷발 모으기'}, {at: .78, label: '옆으로 뻗기'}],
    sample(t) {
      const shift = wave(t, .012), sink = wave(t, .625), pulse = wave(t * 2, .48)
      const pose: Pose = {
        move: [direction * .045 * shift, -.147 + .037 * sink + .014 * pulse, -.032 + .016 * shift],
        root: [7 + pulse, -11 + direction * 5 * shift, direction * 4 * shift],
        spine: [6 - pulse, -6 - direction * 3 * shift, -direction * (5 + 4.5 * shift)],
        chest: [2 + 1.7 * pulse, -5 + 3.3 * sink, -direction * (1 + 3.5 * shift)],
        neck: [-7, 14 + direction * 5, direction * 3],
        head: [-4.5 + pulse, 8 + direction * 7 - 2.7 * sink, direction * (3 + shift)],
        upperArmL: [-25 + 5 * shift, -3, 15 + 3 * pulse], forearmL: [-78 - 6 * shift, -15, -7],
        handL: [7, 1, 0], upperArmR: [5 + 7 * sink, -8, -31 + 4 * shift],
        forearmR: [-80 - 7 * pulse, 6, 10], handR: [3 - shift, -4, 1],
      }
      for (const side of sides) {
        const first = side === lead, s = sign(side)
        const duty = first ? .56 : .54
        step(pose, side, wrap(t - (first ? 0 : .5)), duty, first ? leadBoot : trailBoot,
          s * .297 + stepSize * duty * .5, s * .097, s * 14 + direction * 4, stepSize, 0)
        pose[`pole${side}`] = [s * .46 + direction * .09, .42, .76]
      }
      aim(pose, 'L', -5 + 3 * pulse, (left ? 4 : 0) + 3 * sink, direction * 5 + 4 * shift)
      aim(pose, 'R', (left ? -53 : -42) + 4 * pulse, -49 + 6 * shift, -42)
      return pose
    },
  })
}

const limpPace = {seconds: 1.48, speed: .55}
const soundBoot = arc([0, -8, 0], [.12, 0, 0], [.58, 0, 0], [.725, 28, 0], [.828, 25, .07, .024], [.935, -3, .047], [1, -8, 0])
const soreBoot = arc([0, 9, 0], [.155, 0, 0], [.17, 0, 0], [.46, 22, 0], [.63, 17, .017, .03], [.82, 6, .031, .035], [1, 9, 0])
// A short, painful support interval on the right. The pelvis falls late
// and recovers in two beats while the left hand braces the injured flank.
const limpWeight = track([
  [-.071, {move: [-.019, -.103, .016]}], [0, {move: [-.006, -.081, .013]}],
  [.11, {move: [.081, -.115, .008]}], [.35, {move: [.094, -.042, -.017]}],
  [.493, {move: [.069, -.036, -.016]}], [.61, {move: [.023, -.056, -.010]}],
  [.745, {move: [-.047, -.145, .021]}], [.815, {move: [-.043, -.156, .029]}],
  [.929, {move: [-.019, -.103, .016]}], [1, {move: [-.006, -.081, .013]}],
  [1.11, {move: [.081, -.115, .008]}],
])
const limp = cycle(limpPace, {
  id: 'wounded-return', title: '부상자의 귀환', en: 'Wounded Return', weapon: 'none',
  tags: ['절뚝임', '전진', '부상'], yaw: -34, focus: [0, .81, .105], height: 2.12,
  markers: [{at: 0, label: '왼발 지지'}, {at: .35, label: '몸 일으키기'}, {at: .605, label: '오른발 디딤'}, {at: .815, label: '휘청임'}],
  sample(t) {
    const move = limpWeight(t).move!
    const pain = (.5 - .5 * wave(t, -.05)) ** 4, rock = wave(t, -.034)
    const pose: Pose = {
      move, root: [9 + 3 * pain, -6 * wave(t, .205), 4.5 * rock],
      spine: [11 + 6 * pain, -10 + 5 * wave(t, .155), 4 - 11 * rock],
      chest: [6 + 4 * pain, -6 + 4 * wave(t, .19), 5 - 4 * rock],
      neck: [-8 + 5 * pain, 9, -5 + 4 * rock], head: [-6 + 10 * pain, 9 - 4 * rock, -4 + 4 * rock],
      upperArmL: [-34 - 5 * pain, 0, 11 + 2 * pain], forearmL: [-83 + 2 * pain, -84 + 5 * pain, -5],
      handL: [4, -12, 6], upperArmR: [-13 - 16 * wave(t, .17), 5, -24 - 17 * pain],
      forearmR: [-25 - 16 * pain, 7, 5], handR: [10 + 8 * wave(t, .095), 3, -4],
      poleL: [.17, .46, .82], poleR: [-.31, .46, .82],
    }
    step(pose, 'L', wrap(t), .725, soundBoot, .115, .295, 6, 0, stride(limpPace))
    step(pose, 'R', wrap(t - .605), .46, soreBoot, -.137, .105, -14, 0, stride(limpPace))
    return pose
  },
})

const stealthPace = {seconds: 1.53, speed: .75}
const stealthBoot = arc(
  [0, 13, 0], [.156, 0, 0], [.23, 0, 0], [.49, 24, 0], [.665, 43, 0],
  [.748, 41, .063, .022], [.84, 18, .113, .048], [.944, 7, .036, .009], [1, 13, 0],
)
const stealth = cycle(stealthPace, {
  id: 'shadow-stalk', title: '그림자 잠행', en: 'Shadow Stalk', weapon: 'daggers',
  tags: ['은신', '전진', '단검'], yaw: -61, height: 1.99, focus: [0, .73, .135],
  markers: [{at: 0, label: '앞꿈치 디딤'}, {at: .156, label: '뒤꿈치 내림'}, {at: .5, label: '오른발 전환'}, {at: .84, label: '낮게 접근'}],
  sample(t) {
    const sway = wave(t, -.034), rise = wave(t * 2, .44), look = wave(t, .14)
    const pose: Pose = {
      move: [.062 * sway, -.233 + .024 * rise, -.071 + .018 * wave(2 * t, .21)],
      root: [15 + rise, -10 * wave(t, .2), 4 * sway],
      spine: [13 - 2 * rise, 9 * wave(t, .17), -8 * sway],
      chest: [8 + rise, 11 * wave(t, .14) - 7, -4.7 * sway],
      neck: [-18, 4 - 5 * look, 4 * sway], head: [-14 + 1.5 * rise, 4 + 7 * wave(t, .29), 2 * sway],
      upperArmL: [-26 + 23 * look, 8, 40 + 5 * sway], forearmL: [-84 - 10 * sway, -6, -4],
      handL: [-6, -5, 4], upperArmR: [-31 - 34 * look, -8, -27 + 7 * sway],
      forearmR: [-43 + 10 * sway, 10, 8], handR: [5, 6, -1],
      // Forward guard on the left, reversed low blade on the right.
      gripL: [23, 21, 13], gripR: [0, 162, 35],
    }
    straight(pose, t, stealthPace, .665, stealthBoot, .141, .309, 12, .376)
    return pose
  },
})

const backPace = {seconds: 1.0, speed: -1.10}
const backBoot = arc(
  [0, 27, 0], [.26, 0, 0], [.5, 0, 0], [.605, -7, 0], [.72, -4, .094, .018],
  [.815, 11, .078, .032], [.936, 22, .035, .013], [1, 27, 0],
)
const retreat = cycle(backPace, {
  id: 'guarded-retreat', title: '검사의 뒷걸음', en: 'Guarded Retreat', weapon: 'sword',
  tags: ['후퇴', '방어', '뒷걸음'], yaw: -62, height: 2.34, focus: [0, .90, .17],
  markers: [{at: 0, label: '왼발 뒤로'}, {at: .14, label: '중심 낮추기'}, {at: .5, label: '오른발 뒤로'}, {at: .78, label: '거리 확보'}],
  sample(t) {
    const shift = wave(t, -.022), sink = wave(2 * t, .49), turn = wave(t, .246)
    const pose: Pose = {
      move: [.046 * shift, -.099 + .032 * sink, -.05 + .015 * wave(2 * t, .33)],
      root: [6 - sink, 12 + 7 * turn, 3 * shift],
      spine: [5 + 1.4 * sink, 6 - 7 * turn, -6 * shift],
      chest: [4 + sink, 5 - 6 * turn, -2.4 * shift],
      neck: [-8, -12 + 4 * turn, 3 * shift], head: [-5 - sink, -10 + 4 * turn, 2 * shift],
      upperArmL: [-15 - 14 * turn, 3, 30 - 6 * shift], forearmL: [-64 - 12 * shift, -20, -6],
      handL: [-11, -5, 4], upperArmR: [-19 + 6 * turn, -5, -22 + 4 * shift],
      forearmR: [-77 + 5 * sink, 9, 6], handR: [6 - 3 * shift, 8, -2],
    }
    straight(pose, t, backPace, .605, backBoot, .147, -.41, 11, .28)
    aim(pose, 'R', -44 + 5 * sink, 2 + 8 * turn, -27 + 5 * shift)
    return pose
  },
})

const marchPace = {seconds: 1.25, speed: .96}
const marchBoot = arc(
  [0, -8, 0], [.06, 0, 0], [.435, 0, 0], [.57, 23, 0], [.689, 35, .137, .012],
  [.79, 19, .263, .013], [.855, 2, .262, .008], [.932, -6, .165], [1, -8, 0],
)
const march = cycle(marchPace, {
  id: 'sentinel-march', title: '파수꾼의 행진', en: 'Sentinel March', weapon: 'spear',
  tags: ['행진', '전진', '창'], yaw: 42, height: 2.93, focus: [0, 1.24, .07],
  markers: [{at: 0, label: '왼발 구르기'}, {at: .31, label: '오른 무릎 높이'}, {at: .5, label: '오른발 구르기'}, {at: .81, label: '왼 무릎 높이'}],
  cues: [{at: 0, end: .13, kind: 'dust', anchor: 'footL', scale: .36}, {at: .50, end: .63, kind: 'dust', anchor: 'footR', scale: .36}],
  sample(t) {
    const beat = wave(t * 2, .624), swing = wave(t, .266), shift = wave(t, .008)
    const pose: Pose = {
      move: [.043 * shift, -.055 + .029 * beat, .006 * wave(t * 2, .38)],
      root: [3 + beat, -5 * swing, 3 * shift],
      spine: [-1 - beat, 5 * swing, -4.4 * shift], chest: [-2, 5 * swing, -1.6 * shift],
      neck: [1, -3 * swing, 1.7 * shift], head: [-5 + .8 * beat, -2 * swing, shift],
      upperArmL: [-8 + 48 * swing, -5, 13 + 2 * shift], forearmL: [-12 + 5 * swing, -3, -3],
      handL: [4, 0, -3], upperArmR: [3 + 3 * beat, 0, -27 + 2 * shift],
      forearmR: [-91 - 6 * beat, -4, 4], handR: [-5, 0, 0],
    }
    straight(pose, t, marchPace, .57, marchBoot, .105, .315, 4, .166)
    aim(pose, 'R', -86 + 1.6 * beat, -10 + 3 * shift, 1.5 * swing)
    return pose
  },
})

export default [walk, run, sprint, strafe(1), strafe(-1), limp, stealth, retreat, march] satisfies Motion[]
