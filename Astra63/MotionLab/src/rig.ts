import { Bone, Group, MathUtils, Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { joints, type Joint, type Pose, type V } from './types'

export interface Rig {
  group: Group
  bones: Record<Joint, Bone>
  apply(pose: Pose): void
}

const LEG = 0.44
const DEG = MathUtils.DEG2RAD
const SIDES = ['L', 'R'] as const
const ZERO: V = [0, 0, 0]

/** A rigid hierarchy shared by the wardrobe, weapons, effects and motion sampler. */
export function createRig(): Rig {
  const group = new Group()
  group.name = 'Dawn Warden'
  const bones = {} as Record<Joint, Bone>

  function bone(name: Joint, parent: Group | Bone, x: number, y: number) {
    const node = new Bone()
    node.name = name
    node.position.set(x, y, 0)
    node.rotation.order = 'YXZ'
    bones[name] = node
    parent.add(node)
    return node
  }

  const root = bone('root', group, 0, 0.96)
  const spine = bone('spine', root, 0, 0.12)
  const chest = bone('chest', spine, 0, 0.18)
  const neck = bone('neck', chest, 0, 0.26)
  bone('head', neck, 0, 0.09)
  for (const side of SIDES) {
    const sign = side === 'L' ? 1 : -1
    const upper = bone(`upperArm${side}`, chest, sign * 0.205, 0.20)
    const forearm = bone(`forearm${side}`, upper, 0, -0.30)
    const hand = bone(`hand${side}`, forearm, 0, -0.265)
    bone(`grip${side}`, hand, 0, -0.075)
    const thigh = bone(`thigh${side}`, root, sign * 0.103, 0)
    const shin = bone(`shin${side}`, thigh, 0, -LEG)
    bone(`foot${side}`, shin, 0, -LEG)
  }

  // All solver temporaries are private to the rig and reused between samples.
  const worldDeltaToGroup = new Matrix3()
  const worldToRoot = new Matrix4()
  const rootWorld = new Quaternion()
  const axis = new Vector3()
  const forward = new Vector3()
  const across = new Vector3()
  const basis = new Matrix4()
  const rotation = new Quaternion()
  const xAxis = new Vector3(1, 0, 0)

  function plant(side: 'L' | 'R', target: V, pole?: V) {
    const thigh = bones[`thigh${side}`]
    const shin = bones[`shin${side}`]
    const foot = bones[`foot${side}`]

    // Solve in pelvis space so a turning or rolling torso cannot drag the foot.
    axis.fromArray(target).applyMatrix4(worldToRoot).sub(thigh.position)
    const distance = axis.length()
    if (distance > 1e-10) axis.multiplyScalar(1 / distance)
    else axis.set(0, -1, 0)

    if (pole) forward.fromArray(pole).applyMatrix4(worldToRoot).sub(thigh.position)
    else forward.set(0, 0, 1)
    across.crossVectors(forward, axis)
    // Degenerate poles use the facing direction, then the projected hip line.
    if (across.lengthSq() < 1e-12) across.crossVectors(forward.set(0, 0, 1), axis)
    if (across.lengthSq() < 1e-12) across.copy(xAxis).addScaledVector(axis, -axis.x)
    across.normalize()
    forward.crossVectors(axis, across)
    basis.makeBasis(across, axis.negate(), forward)

    // Equal links form an isosceles triangle. Clamp out-of-reach goals without
    // stretching the bones, and avoid a floating-point knee twitch at full reach.
    const halfBend = distance >= 2 * LEG - 1e-12 ? 0 : Math.acos(distance / (2 * LEG))
    thigh.quaternion.setFromRotationMatrix(basis)
      .multiply(rotation.setFromAxisAngle(xAxis, -halfBend))
    shin.quaternion.setFromAxisAngle(xAxis, 2 * halfBend)

    // The requested Euler angle on an IK foot is absolute, even at a turn.
    rotation.copy(rootWorld).multiply(thigh.quaternion).multiply(shin.quaternion).invert()
    foot.quaternion.premultiply(rotation)
  }

  function apply(pose: Pose) {
    // No pose history. Random seeks, reverse playback and toggling IK all use
    // the same default for any channel absent from this particular sample.
    group.updateWorldMatrix(true, false)
    root.position.set(0, 0.96, 0)
    if (pose.move) {
      // move is a world-space vector, so ignore the parent's translation.
      worldDeltaToGroup.setFromMatrix4(group.matrixWorld).invert()
      root.position.add(axis.fromArray(pose.move).applyMatrix3(worldDeltaToGroup))
    }
    for (const name of joints) {
      const [x, y, z] = pose[name] ?? ZERO
      bones[name].rotation.set(x * DEG, y * DEG, z * DEG, 'YXZ')
    }
    if (pose.ankleL || pose.ankleR) {
      root.updateWorldMatrix(false, false)
      worldToRoot.copy(root.matrixWorld).invert()
      basis.extractRotation(root.matrixWorld)
      rootWorld.setFromRotationMatrix(basis)
      if (pose.ankleL) plant('L', pose.ankleL, pose.poleL)
      if (pose.ankleR) plant('R', pose.ankleR, pose.poleR)
    }
    // The skinned mesh is a sibling of the root bone. Keep both current even
    // when a caller samples the hierarchy without rendering a frame.
    for (const child of group.children) child.updateMatrixWorld(true)
  }

  apply({})
  return { group, bones, apply }
}
