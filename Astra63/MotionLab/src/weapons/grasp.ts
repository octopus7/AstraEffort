import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import type { Pose, V } from '../types'

const deg = 180 / Math.PI
const euler = new Euler(0,0,0,'YXZ')
const axis = new Vector3(), across = new Vector3(), elbow = new Vector3()
const up = new Vector3(), front = new Vector3(), x = new Vector3(1,0,0)
const arm = new Quaternion(), joint = new Quaternion(), basis = new Matrix4()

export function angles(q: Quaternion): V {
  euler.setFromQuaternion(q,'YXZ')
  return [euler.x*deg, euler.y*deg, euler.z*deg]
}

/** Solve a world-axis shoulder-to-grip offset without stretching either
 * joint. A neutral wrist places the fist 75 mm beyond the 265 mm forearm.
 * Return the forearm direction and rotation in the caller's scratch vectors. */
export function grasp(p: Pose, side: 'L' | 'R', offset: V, body: Quaternion, lower: Vector3, fore: Quaternion) {
  const right = side === 'R'
  axis.fromArray(offset)
  const d = Math.min(.637, Math.max(.07, axis.length()))
  axis.normalize()
  elbow.set(right ? -.79 : .78, -.56 + (right ? Math.max(0,offset[1]+.2)*1.45 : 0), -.74)
  elbow.addScaledVector(axis, -axis.dot(elbow)).normalize()
  const a = Math.acos((.30**2 + d*d - .34**2) / (.60*d))
  const bend = -Math.acos((d*d - .30**2 - .34**2) / (.60*.34))
  up.copy(axis).multiplyScalar(-Math.cos(a)).addScaledVector(elbow,-Math.sin(a))
  lower.copy(axis).multiplyScalar(d).addScaledVector(up,.30).normalize()
  across.crossVectors(up,lower).normalize()
  front.crossVectors(across,up)
  arm.setFromRotationMatrix(basis.makeBasis(across,up,front))
  p[`upperArm${side}`] = angles(joint.copy(body).invert().multiply(arm))
  p[`forearm${side}`] = [bend*deg,0,0]
  fore.copy(arm).multiply(joint.setFromAxisAngle(x,bend))
}
