import { Euler, Quaternion } from 'three'
import {
  ease, hold, local, point, pulse, rad, reach, stand, take, track, wave,
  type Motion, type Pose, type Side,
} from './direction'

const group = 'romanceTalk'

// Keep the palm turn independent of the wrist bend. The actor can rotate
// the thumb into view without rotating the whole hand away from its arc.
function wrist(p: Pose, side: Side, pitch: number, roll: number, turn: number) {
  const q = new Quaternion().setFromEuler(new Euler(rad(pitch), rad(turn), rad(roll), 'XZY'))
  const e = new Euler().setFromQuaternion(q, 'YXZ')
  p[`hand${side}`] = [e.x / rad(1), e.y / rad(1), e.z / rad(1)]
}

// The listener inhales and tips the chin up before the two answers. The
// first nod reaches the chest, the second is just a smaller echo in the neck.
const assent = take(group, 'double-nod', '미소로 끄덕이기', 2.86, [
  [0,'눈 맞추기'], [.17,'턱 들기'], [.317,'첫 끄덕임'], [.536,'두 번째 끄덕임'], [.76,'미소 짓기'],
], t => {
  const inhale = pulse(t, .035, .17, .285)
  const nod = pulse(t, .175, .317, .454) + .65 * pulse(t, .45, .536, .672)
  const follow = pulse(t, .207, .345, .472) + .46 * pulse(t, .483, .567, .72)
  const smile = hold(t, .25, .57, .762, .987)
  const shift = pulse(t, .045, .415, .953)
  const breath = wave(t)
  const p = stand(0, 0, -7, .025 + .012 * follow - .005 * inhale, .118, -.046)
  p.move![0] = -.029 + .049 * shift
  p.move![2] = .015 * follow - .01 * inhale
  p.root = [0, -7 + shift * 2, 1 - 2 * shift]
  p.spine = [1 + 3 * follow, 2, -1 + shift]
  p.chest = [-2 - 3 * inhale + 4 * follow - breath, 4 * shift, 2 * smile]
  p.neck = [1 + 7 * nod - 2 * inhale, -2, -1]
  p.head = [-2 - 5 * inhale + 16 * nod - 4 * pulse(t, .365, .438, .501),
    2 - 3 * shift, 4 * shift - 3 * smile]
  const y = -.228 + .014 * shift + .005 * breath
  // Loose clasp low on the jacket. One hand sits just in front of the other.
  reach(p, 'R', local(p, [-.029, y + .021, .215]), 1, [-.59, -1, -.22], 48)
  reach(p, 'L', local(p, [.043, y - .025, .249]), 1, [.56, -1, -.22], 51)
  return { lead:p, face:{
    smile:.14 + .69 * smile, blink:.81 * pulse(t, .239, .289, .347),
    lookR:.16 * shift, curlR:.4 + .09 * follow, curlL:.58 + .025 * follow,
  } }
}, { preview:.536, loop:true, tags:['동의','맞장구','고개 끄덕이기'], yaw:-29, pitch:5 })

// Break the symmetry of the refusal. The near hand answers first. The far
// hand joins one beat later and the head shakes against the wrist sweeps.
const decline = take(group, 'wave-off', '두 손으로 손사래', 2.62, [
  [.095,'몸 빼기'], [.25,'손바닥 펴기'], [.407,'손사래'], [.626,'고개 젓기'], [.905,'손 내리기'],
], t => {
  const back = hold(t, .045, .231, .637, .961)
  const shake = hold(t, .198, .32, .655, .808) * wave(3.28 * (t - .263))
  const p = stand(0, 0, 3, .023 + .022 * back, .136, .068)
  p.move![0] = -.014 + .044 * back + .009 * shake
  p.move![2] = -.045 * back
  p.root = [-2 * back, 3 - 2 * back, -back]
  p.spine = [-5 * back, 3 * shake, back]
  p.chest = [-3 * back + wave(t), 3 * shake - 3 * back, 2 * shake]
  p.neck = [3 * back, -7 * shake, -2 * back]
  p.head = [1 + 5 * back, -16 * shake, -3 * shake + 4 * back]
  for (const side of ['R', 'L'] as const) {
    const s = side === 'L' ? 1 : -1
    const u = side === 'L' ? t - .043 : t
    const lift = hold(u, .056, .23, .675, .935)
    const fold = hold(u, .097, .257, .711, .917)
    const sweep = hold(u, .177, .268, .648, .768) * wave(3.45 * (u - .19))
    p[`upperArm${side}`] = [3 - (34 + s * 4) * lift, 4 * sweep, s * (8 + 8 * lift)]
    p[`forearm${side}`] = [-16 - 99 * fold - 4 * s * sweep, 0, -11 * sweep]
    wrist(p, side, -25 * fold, -19 * sweep, -77 * s * fold)
  }
  return { lead:p, face:{
    smile:.12 + .56 * hold(t, .29, .57, .81, 1),
    surprise:.53 * pulse(t, .025, .18, .385), shy:.78 * back,
    blink:.9 * pulse(t, .284, .353, .425), lookL:.28 * pulse(t, .72, .861, .971),
    curlL:.27 * (1 - back), curlR:.23 * (1 - back),
  } }
}, { preview:.407, tags:['거절','사양','고개 젓기'], yaw:-9, pitch:6 })

// Gaze precedes the startle. Feet stay where they were, the weight recoils
// onto the back leg, and the off arm opens to catch the sudden change.
const flinch = take(group, 'startled-gasp', '깜짝 놀라기', 2.38, [
  [.09,'흘끗 보기'], [.229,'화들짝'], [.318,'균형 잡기'], [.646,'가슴 쓸기'], [.887,'숨 고르기'],
], t => {
  const snap = hold(t, .106, .235, .293, .652)
  const breath = hold(t, .302, .553, .701, .969)
  const look = ease(t, .087, .251)
  const dip = pulse(t, .149, .305, .551)
  const open = hold(t, .124, .272, .316, .72)
  const lift = hold(t, .111, .246, .653, .988)
  const p = stand(0, 0, -9, .028 + .067 * dip + .013 * breath, .127, -.094)
  p.move![0] = .023 - .069 * snap - .018 * breath
  p.move![2] = .008 - .071 * dip - .02 * breath
  p.root = [-3 * snap, -9 + 8 * look, 3 * dip]
  p.spine = [1 - 7 * snap + 4 * breath, 8 * snap, 3 * snap]
  p.chest = [-2 - 8 * snap + 4 * breath, 6 * look, 2 * snap - 4 * breath]
  p.neck = [-7 * snap + 5 * dip, 5 * snap, -3 * dip]
  p.head = [4 - 5 * pulse(t, .09, .195, .285) + 8 * dip + 3 * breath,
    -8 + 19 * look + 7 * snap, -5 * look + 6 * breath]
  p.upperArmL = [3 - 42 * open, -8 * open, 9 + 49 * open]
  p.forearmL = [-19 - 25 * open + 9 * dip, 0, -7 * open]
  wrist(p, 'L', -18 * open, -10 * open, -55 * open)
  reach(p, 'R', local(p, [-.091 - .071 * snap, .128 + .116 * snap - .042 * breath,
    .17 + .196 * snap]), lift, [-.67, -1, -.32], -18, [-.274, -.397, .12])
  return { lead:p, face:{
    lookL:.83 * pulse(t, .05, .118, .293), surprise:.97 * hold(t, .081, .202, .332, .66),
    blink:.96 * pulse(t, .401, .464, .529), shy:.59 * breath,
    smile:.42 * pulse(t, .526, .824, 1), curlL:.28 * (1 - open), curlR:.24 * (1 - lift) + .18 * breath,
  } }
}, { preview:.252, tags:['놀람','화들짝','반사 동작'], yaw:19, pitch:4 })

// The chin and raised knuckles share an anchor. A lower arm cradles the
// working elbow, so the whole compact silhouette follows the head turn.
const ponder = take(group, 'weigh-the-options', '턱을 짚고 고민하기', 4.42, [
  [0,'턱 받치기'], [.247,'시선 돌리기'], [.48,'손끝 톡톡'], [.717,'고개 갸웃'], [.91,'다시 생각하기'],
], t => {
  const consider = hold(t, .062, .311, .523, .819)
  const tilt = pulse(t, .445, .724, .981)
  const tap = pulse(t, .32, .388, .452) + .76 * pulse(t, .45, .503, .563)
  const shift = wave(t, -.16)
  const p = stand(0, 0, 10, .031 + .006 * wave(t, .26), .122, .056)
  p.move![0] = .026 - .042 * shift
  p.move![2] = -.012 + .012 * tilt
  p.root = [0, 10 - 3 * shift, shift]
  p.spine = [2 + 3 * tilt, -4 * shift, 1 - 2 * tilt]
  p.chest = [-3 * consider, -6 - 3 * consider, 2 + 3 * tilt]
  p.neck = [3 - 4 * consider, -5 * tilt, -1 + 3 * tilt]
  p.head = [5 - 11 * consider + 5 * tilt, -3 + 10 * consider - 8 * tilt, -4 + 7 * tilt]
  reach(p, 'R', point(p, 'head', [-.039 - .009 * tap, -.024 - .005 * tap,
    .127 + .003 * consider + .007 * tap]),
    1, [-.52, -1, .5])
  // Follow the changing jaw angle with the index finger. This also keeps
  // the fully extended fingers of the neutral rig clear of the cheek.
  wrist(p, 'R', 4 - 13 * consider + 10 * tilt, -15, -26)
  const elbow = point(p, 'forearmR')
  reach(p, 'L', [elbow[0] + .016, elbow[1] - .063,
    elbow[2] + .013 + .006 * consider - .003 * tilt], 1, [.6, -.65, .28], 95)
  return { lead:p, face:{
    frown:.17 + .29 * consider, surprise:.19 * tilt,
    lookL:.83 * hold(t, .017, .112, .431, .523),
    lookR:.73 * hold(t, .544, .619, .796, .94), blink:.93 * pulse(t, .51, .551, .598),
    curlL:.46 - .12 * consider + .067 * tilt, curlR:.47 - .32 * tap, pointR:.49 + .32 * tap,
  } }
}, { preview:.717, loop:true, tags:['생각','망설임','턱 괴기'], yaw:-23, pitch:4 })

// Move the hand wide of the cheek before folding it behind the ear. A second
// small lean invites the other person to continue instead of ending on a nod.
const listen = take(group, 'cup-an-ear', '귀에 손 대고 듣기', 3.46, [
  [.08,'소리 찾기'], [.328,'귀에 손 대기'], [.453,'몸 기울이기'], [.68,'한 번 더 듣기'], [.93,'자세 풀기'],
], t => {
  const turn = hold(t, .035, .293, .72, .993)
  const lean = hold(t, .127, .452, .715, .956)
  const closer = pulse(t, .536, .676, .829)
  const raise = hold(t, .062, .33, .748, .967)
  const arc = pulse(t, .062, .191, .33) + pulse(t, .737, .855, .967)
  const p = stand(0, 0, -3, .024 + .025 * lean + .009 * closer, .136, -.078)
  p.move![0] = .022 - .075 * lean
  p.move![2] = .036 * lean + .009 * closer
  p.root = [2 * lean, -3 + 3 * turn, 2 * lean]
  p.spine = [4 * lean, 6 * turn, 4 * lean]
  p.chest = [5 * lean + 4 * closer, 9 * turn, 5 * lean + 4 * closer]
  p.neck = [-2 * lean, 7 * turn, 3 * turn]
  p.head = [2 - 7 * lean - 5 * closer, 15 * turn + 4 * closer, 5 * turn - 3 * closer]
  p.upperArmL = [4 + 17 * lean, 0, 8 + 5 * lean]
  p.forearmL = [-22 - 7 * closer, 0, 0]
  reach(p, 'R', point(p, 'head', [-.167 - .233 * arc + .004 * closer, .049, .014 + .154 * arc]),
    raise, [-.73, -1, -.46])
  wrist(p, 'R', 31 * raise, -11 * raise, -34 * raise)
  return { lead:p, face:{
    lookR:.79 * hold(t, .014, .118, .76, .963),
    surprise:.37 * pulse(t, .039, .227, .444),
    smile:.09 + .48 * pulse(t, .558, .783, .995), blink:.75 * pulse(t, .465, .51, .559),
    curlR:.25 - .145 * raise, curlL:.24 + .075 * closer,
  } }
}, { preview:.647, tags:['경청','귀 기울이기','되묻기'], yaw:-24, pitch:5 })

// The two palms set out alternatives at different heights. Bring the ideas
// together, trace the point with one finger, then open the floor for a reply.
const explanation = track([
  [0, {gripR:[-.165,-.12,.325], gripL:[.178,-.114,.329]}],
  [.135, {gripR:[-.287,.076,.394], gripL:[.125,-.146,.319]}],
  [.238, {gripR:[-.349,.04,.397], gripL:[.16,-.117,.332]}],
  [.365, {gripR:[-.183,-.081,.325], gripL:[.308,.129,.409]}],
  [.452, {gripR:[-.13,-.045,.336], gripL:[.346,.093,.396]}],
  [.598, {gripR:[-.046,.136,.365], gripL:[.122,-.083,.389]}],
  [.691, {gripR:[.037,.051,.403], gripL:[.153,-.079,.416]}],
  [.805, {gripR:[-.328,.004,.421], gripL:[.363,.015,.442]}],
  [.874, {gripR:[-.326,-.021,.424], gripL:[.356,-.016,.41]}],
  [1, {gripR:[-.165,-.12,.325], gripL:[.178,-.114,.329]}],
])
const explain = take(group, 'illustrate-a-point', '손짓으로 설명하기', 4.16, [
  [.135,'첫 번째 예시'], [.365,'두 번째 예시'], [.598,'요점 짚기'], [.805,'양손 펼치기'],
], t => {
  const here = pulse(t, .015, .163, .337)
  const there = pulse(t, .213, .382, .576)
  const index = hold(t, .464, .586, .679, .777)
  const open = pulse(t, .683, .811, .994)
  const accent = pulse(t, .597, .691, .774)
  const p = stand(0, 0, -4, .029 - .008 * open + .014 * accent, .13, .041)
  p.move![0] = -.037 * here + .046 * there + .015 * index
  p.move![2] = .024 * accent - .015 * open
  p.root = [0, -4 + 4 * (there - here), 2 * (here - there)]
  p.spine = [1 + 4 * accent, 4 * (there - here), -here + there]
  p.chest = [-1 + 3 * index - 5 * open, 5 * there - 4 * here + 7 * index, 2 * wave(t * 2)]
  p.neck = [4 * accent, -3 * index, -2 * open]
  p.head = [2 + 5 * here + 5 * there + 6 * accent - 4 * open,
    4 + 5 * there - 6 * here - 7 * index, 3 * here - 4 * there + 5 * open]
  const gesture = explanation(t)
  reach(p, 'R', local(p, gesture.gripR!), 1, [-.44, -1, -.42], -77 + 61 * index)
  reach(p, 'L', local(p, gesture.gripL!), 1, [.46, -1, -.36], 76)
  return { lead:p, face:{
    lookR:.64 * pulse(t, 0, .094, .217), lookL:.67 * pulse(t, .206, .297, .471),
    smile:.21 + .39 * open, surprise:.05 + .21 * here + .25 * there + .18 * accent,
    curlR:.17 * (1 - index), pointR:.98 * index, curlL:.15 - .085 * open,
  } }
}, { preview:.365, loop:true, tags:['대화','비교','손동작'], yaw:-17, pitch:8 })

// A false start at elbow height, then a full reach with the shoulder leading
// and just the index finger extended as the actor asks the question.
const question = take(group, 'raise-a-hand', '손 들고 질문하기', 3.24, [
  [.155,'말 꺼내기'], [.293,'잠시 멈춤'], [.464,'손 번쩍 들기'], [.632,'질문하기'], [.916,'대답 기다리기'],
], t => {
  const tryOnce = pulse(t, .02, .155, .342)
  const high = hold(t, .253, .466, .69, .95)
  const spring = pulse(t, .355, .478, .582)
  const ask = pulse(t, .507, .635, .817)
  const gather = hold(t, .087, .201, .705, .953)
  const finger = hold(t, .337, .507, .671, .824)
  const p = stand(0, 0, -6, .026 + .014 * tryOnce - .012 * spring + .008 * ask, .12, .062)
  p.move![0] = -.024 + .065 * high
  p.move![2] = .012 * gather + .02 * ask
  p.root = [0, -6 + 3 * high, -high]
  p.spine = [2 * gather, -3 * high, 3 * high]
  p.chest = [2 * tryOnce - 5 * high + 5 * ask, -4 * high, 6 * high]
  p.neck = [-2 * tryOnce, 3 * gather, -2 * high]
  p.head = [-1 - 5 * tryOnce + 7 * ask, 5 + 8 * high, -8 * ask - 4 * high]
  p.upperArmL = [2 - 19 * tryOnce - 89 * high - 10 * spring, 2 + 21 * high, 9 + 20 * tryOnce + 31 * high]
  p.forearmL = [-19 - 70 * tryOnce - 57 * high + 27 * spring, 0, -13 * high]
  wrist(p, 'L', -8 * tryOnce - 13 * high, 7 * ask, -12 * tryOnce - 32 * high)
  p.upperArmR = [5 + 14 * high, 2, -8 - 5 * high]
  p.forearmR = [-21 - 7 * high, 0, 0]
  return { lead:p, face:{
    lookL:.58 * pulse(t, .019, .164, .319),
    smile:.11 + .4 * hold(t, .294, .457, .772, .964),
    surprise:.25 * tryOnce + .39 * ask, frown:.14 * pulse(t, .154, .266, .387),
    pointL:.97 * finger, curlL:(.25 - .21 * high) * (1 - finger), curlR:.26 + .22 * spring,
  } }
}, { preview:.59, tags:['질문','발언','손 들기'], yaw:23, pitch:4 })

// Hide the smile before the first little shake, glance away to regain
// composure, then let the hand fall only after the exhale has finished.
const giggle = take(group, 'stifle-a-laugh', '입 가리고 웃음 참기', 3.82, [
  [.127,'웃음 새기'], [.309,'입 가리기'], [.424,'어깨 들썩이기'], [.591,'옆으로 눈 돌리기'], [.808,'숨 고르기'],
], t => {
  const inhale = pulse(t, .064, .196, .317) + .75 * pulse(t, .614, .722, .879)
  const tuck = hold(t, .142, .339, .669, .868)
  const shiver = pulse(t, .291, .348, .394) + .78 * pulse(t, .383, .424, .481)
    + .53 * pulse(t, .468, .511, .574) + .4 * pulse(t, .592, .633, .674)
  const cover = hold(t, .094, .309, .764, .998)
  const turn = hold(t, .397, .639, .733, .958)
  const p = stand(0, 0, 5, .027 - .006 * inhale + .011 * tuck + .006 * shiver, .117, -.058)
  p.move![0] = -.019 + .061 * tuck - .008 * shiver
  p.move![2] = -.007 * inhale - .009 * tuck
  p.root = [tuck, 5 - 3 * tuck, -tuck]
  p.spine = [1 - 2 * inhale + 3 * tuck + shiver, 3 * turn, -3 * tuck]
  p.chest = [-1 - 3 * inhale + 3 * tuck + 3 * shiver, 4 * turn - 5 * tuck, -2 * shiver]
  p.neck = [-2 * inhale + 2 * tuck - shiver, 6 * turn, 2 * tuck]
  p.head = [1 + 6 * tuck - 3 * shiver, -4 + 13 * turn, 4 * tuck - 6 * turn]
  reach(p, 'R', point(p, 'head', [-.051 - .009 * turn, .01, .131 - .011 * turn + .11 * (1 - cover)]),
    cover, [-.55, -1, -.22])
  wrist(p, 'R', 24 * cover, 23 * cover, -72 * cover)
  p.upperArmL = [4 + 12 * tuck + 4 * shiver, 0, 8 + 3 * tuck]
  p.forearmL = [-17 - 12 * tuck - 7 * shiver, 0, 0]
  return { lead:p, face:{
    smile:.08 + .66 * hold(t, .039, .197, .627, .916) + .18 * shiver,
    blink:.86 * hold(t, .249, .327, .387, .462) + .58 * pulse(t, .662, .716, .775),
    shy:.86 * tuck, lookL:.78 * hold(t, .443, .591, .698, .862),
    curlR:.24 - .17 * cover, curlL:.23 + .33 * tuck + .1 * shiver,
  } }
}, { preview:.591, tags:['웃음 참기','입 가리기','어깨 떨림'], yaw:12, pitch:5 })

export default [assent, decline, flinch, ponder, listen, explain, question, giggle] satisfies Motion[]
