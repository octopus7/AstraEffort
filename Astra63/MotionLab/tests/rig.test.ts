import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { Euler, Group, MathUtils, Object3D, Quaternion, Vector3 } from 'three'
import { createRig, type Rig } from '../src/rig'
import { joints, type Joint, type Pose, type V } from '../src/types'

// Read matrixWorld directly. A getWorldPosition call could mask stale matrices.
const point = (node: Object3D) => new Vector3().setFromMatrixPosition(node.matrixWorld)
const at = (rig: Rig, joint: Joint) => point(rig.bones[joint])
const vector = (xyz: V) => new Vector3(...xyz)
const rotation = ([x, y, z]: V) => new Quaternion().setFromEuler(
  new Euler(MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z), 'YXZ'),
)
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`)
function samePoint(actual: Vector3, expected: Vector3) {
  assert.ok(actual.distanceTo(expected) < 1e-9, `${actual.toArray()} ≠ ${expected.toArray()}`)
}
function sameRotation(node: Object3D, expected: V) {
  const actual = new Quaternion()
  node.matrixWorld.decompose(new Vector3(), actual, new Vector3())
  near(Math.abs(actual.dot(rotation(expected))), 1)
}

test('rest hierarchy has the expected scale, handedness and wrist pivots', () => {
  const rig = createRig()
  assert.equal(Object.keys(rig.bones).length, joints.length)
  for (const joint of joints) {
    assert.equal(rig.group.getObjectByName(joint), rig.bones[joint])
    assert.equal(rig.bones[joint].rotation.order, 'YXZ')
  }
  samePoint(at(rig, 'root'), vector([0, 0.96, 0]))
  samePoint(at(rig, 'head'), vector([0, 1.61, 0]))
  for (const side of ['L', 'R'] as const) {
    const sign = side === 'L' ? 1 : -1
    samePoint(at(rig, `upperArm${side}`), vector([sign * 0.205, 1.46, 0]))
    samePoint(at(rig, `hand${side}`), vector([sign * 0.205, 0.895, 0]))
    samePoint(at(rig, `grip${side}`), vector([sign * 0.205, 0.82, 0]))
    samePoint(at(rig, `thigh${side}`), vector([sign * 0.103, 0.96, 0]))
    samePoint(at(rig, `foot${side}`), vector([sign * 0.103, 0.08, 0]))
  }
})

test('FK resolves elbow and grip axes through the entire chain, including a weapon tip', () => {
  const rig = createRig()
  const tip = new Object3D()
  tip.position.z = 1
  rig.bones.gripR.add(tip)
  rig.apply({
    move: [0.2, -0.3, -0.1], forearmR: [-90, 0, 0], gripR: [90, 0, 0],
    thighL: [-90, 0, 0], shinL: [90, 0, 0],
  })
  samePoint(at(rig, 'gripR'), vector([-0.005, 0.86, 0.24]))
  samePoint(point(tip), vector([-0.005, 0.86, 1.24]))
  samePoint(at(rig, 'footL'), vector([0.303, 0.22, 0.34]))
  // No implicit grounding when animators choose FK.
  samePoint(at(rig, 'footR'), vector([0.097, -0.22, -0.1]))
})

test('planted feet retain position and absolute orientation throughout a pelvis turn', () => {
  const rig = createRig()
  const ankleL: V = [0.16, 0.08, -0.13]
  const ankleR: V = [-0.18, 0.09, 0.16]
  const footL: V = [12, 27, -6]
  for (let i = 0; i <= 180; i++) {
    const phase = i / 180 * Math.PI * 2
    const root: V = [8 * Math.cos(phase), i * 2, 9 * Math.sin(phase)]
    rig.apply({
      root, move: [0.04 * Math.sin(phase), -0.19, 0.03 * Math.cos(phase)],
      ankleL, ankleR, footL, thighL: [47, 14, 32], shinR: [100, -75, 0],
    })
    sameRotation(rig.bones.root, root)
    sameRotation(rig.bones.footL, footL)
    sameRotation(rig.bones.footR, [0, 0, 0])
    samePoint(at(rig, 'footL'), vector(ankleL))
    samePoint(at(rig, 'footR'), vector(ankleR))
    for (const side of ['L', 'R'] as const) {
      const hip = at(rig, `thigh${side}`)
      const knee = at(rig, `shin${side}`)
      const ankle = at(rig, `foot${side}`)
      near(hip.distanceTo(knee), 0.44)
      near(ankle.distanceTo(knee), 0.44)
      const facing = new Vector3(0, 0, 1).applyQuaternion(rotation(root))
      assert.ok(knee.sub(hip.lerp(ankle, 0.5)).dot(facing) > 0)
    }
  }
})

test('world-space knee pole overrides facing and leaves the other FK leg alone', () => {
  const rig = createRig()
  const pose: Pose = {
    root: [0, 90, 0], move: [0, -0.12, 0], ankleL: [0, 0.08, -0.103],
    thighR: [-45, 0, 0], shinR: [25, 0, 0], footR: [20, 0, 0],
  }
  rig.apply(pose)
  assert.ok(at(rig, 'shinL').x > 0.2)
  const other = rig.bones.footR.matrixWorld.clone()
  rig.apply({ ...pose, poleL: [0, 0.5, -1] })
  near(at(rig, 'shinL').x, 0)
  assert.ok(at(rig, 'shinL').z < -0.3)
  assert.ok(other.equals(rig.bones.footR.matrixWorld))
})

test('full extension, unreachable targets and singular poles preserve rigid links', () => {
  const rig = createRig()
  const hip = at(rig, 'thighR')
  for (const target of [
    hip.clone(), hip.clone().add(vector([0, 0, 0.45])), hip.clone().add(vector([0, 0, -0.45])),
    hip.clone().add(vector([0, -0.88, 0])), hip.clone().add(vector([1, 1, -3])),
  ]) {
    rig.apply({ ankleR: target.toArray(), poleR: target.toArray() })
    const knee = at(rig, 'shinR')
    const ankle = at(rig, 'footR')
    near(hip.distanceTo(knee), 0.44)
    near(ankle.distanceTo(knee), 0.44)
    samePoint(ankle, target.clone().sub(hip).clampLength(0, 0.88).add(hip))
    sameRotation(rig.bones.footR, [0, 0, 0])
  }
})

test('a transformed parent preserves world displacement, IK positions and foot angles', () => {
  const rig = createRig()
  const parent = new Group()
  parent.position.set(1, 0.2, -0.5)
  parent.rotation.y = 1
  parent.scale.setScalar(1.25)
  parent.add(rig.group)
  const skinAnchor = new Object3D()
  rig.group.add(skinAnchor)
  const move: V = [0.12, -0.2, 0.05]
  const ankleR: V = [1.08, 0.3, -0.35]
  const footR: V = [9, -34, 7]
  rig.apply({ move, ankleR, footR })
  samePoint(point(skinAnchor), parent.position)
  samePoint(at(rig, 'root'), vector([1, 1.4, -0.5]).add(vector(move)))
  samePoint(at(rig, 'footR'), vector(ankleR))
  sameRotation(rig.bones.footR, footR)
})

test('random seeking and switching back to FK restore every omitted channel', () => {
  const rig = createRig()
  const pristine = createRig()
  const pose: Pose = { move: [0, 0.4, 0], root: [13, 27, -19], forearmL: [-78, 0, 0] }
  pristine.apply(pose)
  const prior: Pose = { move: [0, -0.2, 0], ankleR: [-0.12, 0.08, -0.25] }
  for (const joint of joints) prior[joint] = [18, 38, -4]
  rig.apply(prior)
  rig.apply(pose)
  for (const joint of joints) {
    assert.ok(rig.bones[joint].matrixWorld.equals(pristine.bones[joint].matrixWorld), joint)
  }
})
