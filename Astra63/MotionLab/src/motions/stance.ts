import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'

type Side = 'L' | 'R'
type Idle = Omit<Motion, 'group' | 'loop'>
const sides = ['L', 'R'] as const
const sign = (side: Side) => side === 'L' ? 1 : -1
const xyz = (v: V) => new Vector3(...v)
const degrees = 180 / Math.PI
const temporary = new Euler(0, 0, 0, 'YXZ')
const basis = new Matrix4()

function idle(data: Idle): Motion {
  return {...data, group: 'stance', loop: true, tags: ['대기', 'idle', ...(data.tags ?? [])]}
}

function key(...keys: [number, V][]) {
  const curve = track(keys.map(([time, value]) => [time, {move: value}]))
  return (t: number) => curve(t).move!
}

// Ease into a gesture, sustain it while the breathing continues, then release.
function gesture(t: number, start: number, open: number, close: number, end: number) {
  const u = clamp(Math.min((t - start) / (open - start), (end - t) / (end - close)))
  return u * u * (3 - 2 * u)
}

function stance(halfWidth: number, stagger: number, turnout: number, knee: number): Pose {
  return {
    ankleL: [halfWidth, .08, stagger], ankleR: [-halfWidth, .08, -stagger],
    footL: [0, turnout, 0], footR: [0, -turnout, 0],
    poleL: [knee, .48, .9], poleR: [-knee, .48, .9],
  }
}

function rotation([x, y, z]: V) {
  return new Quaternion().setFromEuler(temporary.set(rad(x), rad(y), rad(z)))
}

function angles(q: Quaternion): V {
  temporary.setFromQuaternion(q, 'YXZ')
  return [temporary.x * degrees, temporary.y * degrees, temporary.z * degrees]
}

// Resolve shoulder positions after the breath and weight shift. A long prop
// has one world transform, so the second hand can slide on its actual shaft.
function torso(pose: Pose) {
  const pelvis = xyz(pose.move!)
  pelvis.y += .96
  const root = rotation(pose.root!)
  const spine = root.clone().multiply(rotation(pose.spine!))
  const chest = spine.clone().multiply(rotation(pose.chest!))
  const shoulders = pelvis.clone()
    .add(new Vector3(0, .12, 0).applyQuaternion(root))
    .add(new Vector3(0, .18, 0).applyQuaternion(spine))
    .add(new Vector3(0, .20, 0).applyQuaternion(chest))
  return {pose, pelvis, root, chest, shoulders}
}
type Torso = ReturnType<typeof torso>
function shaft(origin: Vector3, bearing: Quaternion, distance: number) {
  return new Vector3(0, 0, distance).applyQuaternion(bearing).add(origin)
}

// Split a glance between neck and helmet. Recompute the sightline after
// moving the neck so a close blade or strap remains in front of the visor.
function glanceAt(body: Torso, target: Vector3, weight: number) {
  const neck = body.pose.neck!, head = body.pose.head!
  const point = target.clone().sub(body.shoulders).applyQuaternion(body.chest.clone().invert())
  point.y -= .06
  const turn = (joint: V, v: Vector3, share: number) => {
    const pitch = Math.atan2(-v.y, Math.hypot(v.x, v.z)) * degrees
    const yaw = Math.atan2(v.x, v.z) * degrees
    joint[0] += (Math.max(-37, Math.min(42, pitch * share)) - joint[0]) * weight
    joint[1] += (Math.max(-53, Math.min(53, yaw * share)) - joint[1]) * weight
  }
  turn(neck, point.clone().sub(new Vector3(0, .09, 0)), .38)
  point.applyQuaternion(rotation(neck).invert())
  point.y -= .09
  turn(head, point, 1)
}

/**
 * Two-link reach to the grip, including the closed hand in the second
 * link. The local elbow flexes about -X. The pole sets the elbow plane
 * independently of wrist rotation and the direction of the implement.
 */
function arm(
  body: Torso, side: Side, target: Vector3, pole: V,
  bearing?: Quaternion, contact = 1,
) {
  const {pose, shoulders, chest} = body
  const shoulder = new Vector3(sign(side) * .205, 0, 0).applyQuaternion(chest).add(shoulders)
  const axis = target.clone().sub(shoulder)
  const a = .30, b = .265 + .075
  const d = Math.max(.08, Math.min(a + b - .001, axis.length()))
  axis.normalize()
  const out = xyz(pole)
  out.addScaledVector(axis, -axis.dot(out)).normalize()
  const along = (a * a + d * d - b * b) / (2 * d)
  const height = Math.sqrt(Math.max(0, a * a - along * along))
  const y = axis.clone().multiplyScalar(-along).addScaledVector(out, -height).normalize()
  const x = new Vector3().crossVectors(y, axis).normalize()
  const z = new Vector3().crossVectors(x, y)
  const upper = new Quaternion().setFromRotationMatrix(basis.makeBasis(x, y, z))
  const bend = -Math.acos((d * d - a * a - b * b) / (2 * a * b))
  pose[`upperArm${side}`] = angles(chest.clone().invert().multiply(upper))
  pose[`forearm${side}`] = [bend * degrees, 0, 0]
  if (bearing) {
    const hand = upper.multiply(new Quaternion().setFromEuler(temporary.set(bend, 0, 0)))
    const local = hand.invert().multiply(bearing)
    pose[`grip${side}`] = angles(contact === 1 ? local : new Quaternion().slerp(local, contact))
  }
}

// The deep recovery leans on the upper edge of each knee guard. Compute
// the actual knee from the planted ankle, without depending on rig state.
function knee(body: Torso, side: Side) {
  const hip = new Vector3(sign(side) * .103, 0, 0).applyQuaternion(body.root).add(body.pelvis)
  const axis = xyz(body.pose[`ankle${side}`]!).sub(hip)
  const half = axis.length() * .5
  axis.normalize()
  const pole = xyz(body.pose[`pole${side}`]!).sub(hip)
  pole.addScaledVector(axis, -axis.dot(pole)).normalize()
  return hip.addScaledVector(axis, half).addScaledVector(pole, Math.sqrt(Math.max(0, .44 * .44 - half * half)))
}

export const wind = idle({
  id: 'breeze-at-rest', title: '바람에 귀 기울이기', en: 'Listening to the Wind', weapon: 'none',
  duration: 6.8, yaw: -31, focus: [0, .93, .015], height: 2.22,
  tags: ['휴식', '맨손', '평상시', 'relaxed'],
  markers: [{at: 0, label: '편한 자세'}, {at: .24, label: '귀 기울이기'}, {at: .51, label: '체중 이동'}, {at: .72, label: '어깨 풀기'}],
  sample(t) {
    const breath = wave(2 * t, -.09), sway = wave(t, .06)
    const listen = gesture(t, .16, .31, .45, .63), shrug = gesture(t, .62, .717, .735, .855)
    const lag = gesture(t, .68, .772, .79, .927)
    return {
      ...stance(.168, .067, 11, .24),
      move: [.065 * sway, -.049 + .01 * breath - .012 * shrug, -.015 + .011 * wave(t, .24)],
      root: [3 + .9 * sway, -8 + 5 * sway, 4 * sway],
      spine: [-1 - 1.6 * breath, 3 + 4 * listen, -6.3 * sway],
      chest: [-1 - 1.7 * breath + 4 * lag, 3 + 6 * listen - 3 * sway, -3 * sway + 6 * shrug],
      neck: [2 + breath - 2.5 * listen, 13 * listen - 2 * sway, 2 * sway - 4 * shrug],
      head: [1 + 1.5 * wave(2 * t, -.17) - 5 * listen + 4 * lag, 15 * listen - 4 * sway, 2 * sway - 7 * listen],
      upperArmL: [1 + 4 * wave(t, .16) - 13 * lag, -9, 17 + 2 * breath + 7 * shrug],
      forearmL: [-16 - 5 * listen - 7 * lag, -4, -3], handL: [5 - 8 * lag, -12, 4],
      upperArmR: [6 - 5 * sway, 8, -19 - 2 * wave(2 * t, -.15)],
      forearmR: [-21 + 5 * sway - 7 * listen, 5, 2], handR: [3 + 4 * sway, 9, -3],
    }
  },
})

const winded = idle({
  id: 'spent-breath', title: '가쁜 숨 고르기', en: 'Catching Breath', weapon: 'none',
  duration: 4.65, yaw: -44, focus: [0, .75, .12], height: 2.02,
  tags: ['피로', '전투 후', '회복', 'exhausted'],
  markers: [{at: 0, label: '무릎 짚기'}, {at: .23, label: '숨 내쉬기'}, {at: .51, label: '고개 들기'}, {at: .81, label: '숨 고르기'}],
  sample(t) {
    const breath = wave(3 * t, .05), sway = wave(t, -.21)
    const glance = gesture(t, .42, .57, .654, .8)
    const pose: Pose = {
      ...stance(.265, .055, 17, .41),
      move: [.034 * sway, -.227 + .015 * breath + .019 * glance, -.11 + .01 * wave(3 * t, .22)],
      root: [17 - breath, -4 + 3 * sway, 2 * sway],
      spine: [21 - 3.4 * breath - 4 * glance, 2, -4 * sway],
      chest: [15 - 4 * wave(3 * t, -.025) - 5 * glance, 2 + 3 * glance, 3 * wave(3 * t, -.08)],
      neck: [-9 - 12 * glance - 2 * breath, 4 * glance, 1.5 * sway],
      head: [4 - 20 * glance + 5 * wave(3 * t, -.13), 10 * glance, -3 * wave(3 * t, -.15)],
    }
    const body = torso(pose)
    for (const side of sides) {
      const s = sign(side)
      // Follow the bevel on the staggered knee guards as the weight shifts.
      const support = knee(body, side).add(new Vector3(s * .036, .121 - .003 * s, .050 - .002 * s + .0038 * s * sway))
      arm(body, side, support, [s * .96, -.08, -.77])
    }
    return pose
  },
})

const bladeHand = key(
  [0, [-.361, .902, .169]], [.174, [-.368, .903, .18]], [.305, [-.44, 1.023, .284]],
  [.448, [-.314, 1.221, .389]], [.590, [-.265, 1.267, .407]], [.688, [-.301, 1.198, .381]],
  [.796, [-.42, 1.061, .297]], [.924, [-.362, .887, .172]], [1, [-.361, .902, .169]],
)
const bladeTurn = key(
  [0, [31, -61, -26]], [.216, [34, -62, -30]], [.311, [-16, -49, -11]],
  [.375, [-60, 2, -10]], [.45, [-24, 74, 5]], [.536, [-18, 83, 39]], [.61, [-16, 86, -26]],
  [.683, [-18, 76, -13]], [.736, [-61, 12, -5]], [.804, [-18, -53, -12]],
  [.92, [30, -66, -31]], [1, [31, -61, -26]],
)
const sword = idle({
  id: 'blade-in-the-light', title: '빛에 비춘 검날', en: 'Reading the Edge', weapon: 'sword',
  duration: 6.45, yaw: -19, focus: [0, .92, .24], height: 2.32,
  tags: ['장비 점검', '한손검', '검사', 'inspect'],
  markers: [{at: 0, label: '검 내리기'}, {at: .305, label: '검 들기'}, {at: .536, label: '날 살피기'}, {at: .683, label: '손목 돌리기'}, {at: .924, label: '이완'}],
  sample(t) {
    const breath = wave(2 * t, .04), raise = gesture(t, .19, .43, .68, .92)
    const look = gesture(t, .128, .34, .68, .847), tilt = gesture(t, .45, .542, .573, .667)
    const pose: Pose = {
      ...stance(.184, -.112, 13, .264),
      move: [.045 - .095 * raise, -.069 + .008 * breath - .014 * tilt, -.016 + .017 * raise],
      root: [4 + breath, 8 - 5 * raise, 2 - 5 * raise],
      spine: [2 - 2 * breath, -3 - 5 * raise, -2 + 6 * raise],
      chest: [1 - 1.5 * breath + 3 * tilt, 3 - 12 * raise, -3 + 3 * raise],
      neck: [-5 + 8 * look, -4 + 9 * look, 1 + 4 * tilt],
      head: [2 + 16 * look - 8 * raise, -4 + 16 * look + 7 * tilt, 1 + 6 * tilt],
      upperArmL: [17 + 7 * raise, -3, 29 + 6 * raise],
      forearmL: [-45 - 28 * raise, -11, -5], handL: [5, -6, 2],
    }
    const hand = xyz(bladeHand(t))
    hand.y += .011 * breath
    const bearing = bladeTurn(t)
    bearing[0] += 1.3 * wave(2 * t, -.085)
    const body = torso(pose), blade = rotation(bearing)
    arm(body, 'R', hand, [-1.26 + 1.03 * raise, -.51 - .32 * raise, -.28 - .96 * raise], blade)
    glanceAt(body, shaft(hand, blade, .419 + .069 * tilt), .84 * look)
    return pose
  },
})

const attention = idle({
  id: 'standard-bearer', title: '의장대의 차렷', en: 'Spear at Attention', weapon: 'spear',
  duration: 6.15, yaw: 34, focus: [0, 1.25, .093], height: 2.92,
  tags: ['의장', '경례', '창', 'attention'],
  markers: [{at: 0, label: '차렷'}, {at: .26, label: '창 세우기'}, {at: .42, label: '받쳐 들기'}, {at: .544, label: '목례'}, {at: .79, label: '원위치'}],
  sample(t) {
    const breath = wave(2 * t, -.12), lift = gesture(t, .206, .385, .693, .851)
    const catchPole = gesture(t, .27, .425, .656, .798)
    const bow = gesture(t, .447, .544, .573, .662)
    const pose: Pose = {
      ...stance(.129, .017, 8, .155),
      move: [.008 * wave(t, .07), -.018 + .006 * breath - .009 * bow, -.006 + .006 * lift],
      root: [2, -3 + 3 * lift, .6 * wave(t, .24)],
      spine: [-1 - breath, 1, .6 * wave(t, -.19)],
      chest: [-2 - 1.2 * breath + 4 * bow, 1 + 2 * lift, 1.4 * wave(t, .10)],
      neck: [1 + 6 * bow, 1 - 2 * lift, 0], head: [-3 + .7 * breath + 10 * bow, 3 * wave(t, -.075), 0],
    }
    const body = torso(pose)
    const grip = new Vector3(-.352 + .283 * lift, 1.062 + .072 * lift + .009 * breath, .244 + .145 * lift)
    const pole = rotation([-87.5 - 2.2 * lift + .44 * breath, -11, 4 - 4 * lift])
    arm(body, 'R', grip, [-.77, -.64, -1], pole)
    const offhand = new Vector3(.306, .863 + .006 * breath, .091)
    offhand.lerp(shaft(grip, pole, .286), catchPole)
    offhand.z += .53 * catchPole * (1 - catchPole)
    arm(body, 'L', offhand, [.83, -.72, -.96], pole, catchPole)
    return pose
  },
})

const daggers = idle({
  id: 'paired-temper', title: '쌍날의 균형', en: 'Testing the Twins', weapon: 'daggers',
  duration: 4.72, yaw: 5, focus: [0, .89, .13], height: 2.23,
  tags: ['쌍단검', '균형', '손목', 'balance'],
  markers: [{at: 0, label: '낮은 경계'}, {at: .16, label: '오른날 들기'}, {at: .39, label: '왼날 들기'}, {at: .59, label: '무게 가늠'}, {at: .83, label: '다시 경계'}],
  sample(t) {
    const breath = wave(2 * t, .02), shift = wave(t, -.19)
    const right = gesture(t, .095, .287, .573, .746)
    const left = gesture(t, .294, .471, .682, .872)
    const pose: Pose = {
      ...stance(.241, .179, 16, .354),
      move: [.052 * shift, -.152 + .018 * breath + .046 * (right + left) * .5, -.055 + .011 * shift],
      root: [9 - 2 * shift, -13 + 5 * shift, 2.4 * shift],
      spine: [8 - 3 * shift - breath, 3 + 4 * shift, -4 * shift],
      chest: [3 - 2 * breath, 5 + 9 * (left - right), -4 * shift],
      neck: [-10 + 3 * shift, 5 + 7 * (left - right), 3 * shift],
      head: [-5 + 10 * (right + left) * .5, 4 + 13 * (left - right), 3 * shift + 5 * (right - left)],
    }
    const body = torso(pose)
    const sight = new Vector3(), switchSides = gesture(t, .34, .502, .79, .928)
    for (const side of sides) {
      const s = sign(side), lift = side === 'L' ? left : right
      const roll = gesture(t, side === 'L' ? .49 : .31, side === 'L' ? .577 : .386, side === 'L' ? .60 : .408, side === 'L' ? .69 : .508)
      const hand = new Vector3(
        s * (.45 - .162 * lift + .028 * roll), .852 + .367 * lift + .018 * breath,
        .202 + .202 * lift + s * .065,
      )
      const blade = rotation([-18 - 53 * lift + 5 * roll, s * (58 - 76 * lift), s * (43 + 43 * roll)])
      arm(body, side, hand, [s * .93, -.71, -.91], blade)
      sight.addScaledVector(shaft(hand, blade, .219), side === 'L' ? switchSides : 1 - switchSides)
    }
    glanceAt(body, sight, .78 * gesture(t, .11, .29, .662, .80))
    return pose
  },
})

const staff = idle({
  id: 'crystal-whisper', title: '수정의 속삭임', en: 'A Whisper in Crystal', weapon: 'staff',
  duration: 6.24, yaw: -21, focus: [0, .98, .10], height: 2.38,
  tags: ['지팡이', '감응', '수정', 'focus'],
  markers: [{at: 0, label: '지팡이 받치기'}, {at: .27, label: '끌어당기기'}, {at: .48, label: '귀 기울이기'}, {at: .73, label: '가볍게 놓기'}],
  sample(t) {
    const breathe = wave(2 * t, -.18), balance = wave(t, -.24)
    const listen = gesture(t, .198, .405, .622, .827), tip = gesture(t, .35, .5, .535, .687)
    const pose: Pose = {
      ...stance(.183, .094, 14, .264),
      move: [.055 * balance, -.066 + .012 * breathe - .014 * listen, -.02 + .017 * tip],
      root: [4 - breathe, -7 + 8 * listen, 3 * balance],
      spine: [3 - 1.6 * breathe, 6 + 6 * listen, -5 * balance],
      chest: [1 + 3 * tip, 5 + 4 * listen, -3 * balance - 6 * tip],
      neck: [-6 + 3 * tip, 10 + 11 * listen, -5 * tip],
      head: [-8 + 13 * listen, 11 + 12 * listen, 2 - 9 * tip],
    }
    const body = torso(pose)
    const hand = new Vector3(-.401 - .06 * listen, .951 + .105 * listen + .011 * breathe, .239 + .085 * listen)
    const bearing = rotation([-48 + 15 * listen + 1.4 * breathe, 73 + 10 * listen, -21 + 23 * tip])
    arm(body, 'R', hand, [-.84, -.66, -.9], bearing)
    arm(body, 'L', shaft(hand, bearing, .515 + .132 * listen), [.93, -.84, -.51], bearing)
    glanceAt(body, shaft(hand, bearing, 1.06), .82 - .29 * tip)
    return pose
  },
})

const axe = idle({
  id: 'iron-counterweight', title: '도끼자루 고쳐 쥐기', en: 'Hefting the Axe', weapon: 'axe',
  duration: 5.31, yaw: -14, focus: [0, .89, .13], height: 2.31,
  tags: ['도끼', '양손', '무게 중심', 'regrip'],
  markers: [{at: 0, label: '무게 싣기'}, {at: .23, label: '반동'}, {at: .38, label: '들어 올리기'}, {at: .545, label: '손 옮기기'}, {at: .826, label: '받아 내기'}],
  sample(t) {
    const breath = wave(2 * t, -.134), sway = wave(t, .17)
    const load = gesture(t, .117, .226, .245, .354)
    const raise = gesture(t, .236, .403, .682, .829)
    const settle = gesture(t, .732, .823, .84, .945)
    const slide = gesture(t, .432, .541, .643, .909)
    const pose: Pose = {
      ...stance(.255, -.122, 16, .398),
      move: [.053 * sway, -.119 + .01 * breath - .055 * load + .032 * raise - .049 * settle, -.057 + .021 * raise],
      root: [8 + 3 * load, 9 - 13 * raise, 3 * sway],
      spine: [5 + 3 * settle - 3 * raise, -6 + 10 * raise, -5 * sway],
      chest: [4 - 1.4 * breath - 4 * raise + 3 * load, 1 + 6 * slide, -4 * sway + 5 * raise],
      neck: [-6 + 2 * load, 6 + 4 * slide, 4 * sway], head: [2 - 8 * raise, 8 + 11 * slide, 2 * sway - 3 * raise],
    }
    const body = torso(pose)
    const rear = new Vector3(-.263 - .041 * raise, .907 + .134 * raise - .047 * load - .045 * settle + .008 * breath, .38 + .036 * raise)
    const iron = rotation([-7 - 28 * raise + 5 * load + 6 * settle, 79 + 9 * slide, -6 - 23 * slide + 2 * breath])
    arm(body, 'R', rear, [-.86, -.7, -.83], iron)
    arm(body, 'L', shaft(rear, iron, .427 + .059 * slide), [.92, -.83, -.68], iron)
    glanceAt(body, shaft(rear, iron, .71 - .14 * slide), .43 + .42 * raise)
    return pose
  },
})

const shield = idle({
  id: 'shield-strap-check', title: '방패끈 점검', en: 'Checking the Straps', weapon: 'shield',
  duration: 5.74, yaw: -29, focus: [-.026, .93, .138], height: 2.26,
  tags: ['검방패', '장비 점검', '준비', 'inspect'],
  markers: [{at: 0, label: '가벼운 경계'}, {at: .198, label: '방패 들기'}, {at: .42, label: '끈 확인'}, {at: .616, label: '팔 당기기'}, {at: .786, label: '경계 복귀'}],
  sample(t) {
    const breathe = wave(2 * t, .12), shift = wave(t, -.198)
    const lift = gesture(t, .14, .35, .647, .818), look = gesture(t, .105, .315, .602, .742)
    const tug = gesture(t, .509, .579, .59, .67), release = gesture(t, .613, .682, .692, .792)
    const pose: Pose = {
      ...stance(.207, .141, 13, .302),
      move: [.048 * shift, -.089 + .01 * breathe - .025 * tug, -.037 + .014 * lift],
      root: [6 - breathe, -11 + 8 * lift, 3 * shift],
      spine: [3 + 2 * look, 2 + 6 * lift, -4 * shift],
      chest: [1 - 1.2 * breathe + 3 * look - 4 * tug, -6 + 10 * lift, -3 * shift + 5 * tug],
      neck: [-4 + 8 * look, 7 + 5 * look, 2 * shift],
      head: [-4 + 20 * look, 8 + 6 * look, 2 * shift - 6 * look + 8 * release],
    }
    const body = torso(pose)
    const guard = new Vector3(.194 - .031 * lift, 1.019 + .114 * lift - .049 * tug + .011 * breathe, .395 + .094 * lift - .077 * tug + .058 * release)
    const guardAngle = rotation([-5 + 41 * lift + 5 * release, 20 - 9 * lift + 8 * tug, -9 + 28 * lift - 19 * tug + 6 * release])
    arm(body, 'L', guard, [1.31, -.36, -.58], guardAngle)
    // Keep the hand's yaw continuous as the shield rolls through 180 degrees.
    if (pose.gripL![1] < 0) pose.gripL![1] += 360
    glanceAt(body, new Vector3(.076, .13, .058).applyQuaternion(guardAngle).add(guard), .89 * look)
    const hand = new Vector3(-.404 - .047 * lift, .998 - .057 * lift + .009 * breathe, .205 + .05 * lift)
    const blade = rotation([-43 + 20 * lift + 3 * breathe, -51 - 5 * lift, -36 + 11 * lift])
    arm(body, 'R', hand, [-.92, -.53, -.96], blade)
    return pose
  },
})

export default [wind, winded, sword, attention, daggers, staff, axe, shield] satisfies Motion[]
