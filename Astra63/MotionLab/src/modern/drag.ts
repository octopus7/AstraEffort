import { Euler, Vector3 } from 'three'
import { rad, wave } from '../pose'
import { createRig, type Rig } from '../rig'
import type { Pose } from '../types'

let probe: Rig | undefined
const degrees = 180 / Math.PI

/** W031. Solve the patient back from both gloved fists, in the same frame as
 * the in-place reverse walk. No spring state: scrubbing and baking are identical. */
export default function dragged(t: number, lead: Pose): Pose {
  const rig = probe ??= createRig()
  rig.apply(lead)
  const left = new Vector3().setFromMatrixPosition(rig.bones.gripL.matrixWorld)
  const right = new Vector3().setFromMatrixPosition(rig.bones.gripR.matrixWorld)
  const centre = left.clone().lerp(right,.5)
  const across = left.sub(right).normalize()
  const yaw = Math.atan2(-across.z,across.x)
  const roll = Math.asin(across.y)
  // The two glove centres lie at [±.138, .198, -.149] in chest space,
  // immediately behind the shoulder straps. Pitch around their shared axis
  // lets the upper body take the tug before it reaches the hips.
  const drift = wave(t,-.13), tug = wave(2*t,.06), settle = wave(2*t,-.13)
  const tilt = -12 + 6.5*wave(2*t,-.38)
  const spine = 11 + 2*settle, chest = 12 - 1.5*tug
  const pelvis = tilt - spine - chest
  const frame = (pitch: number) => new Euler(rad(pitch),yaw,roll,'YZX')
  const root = frame(pelvis).reorder('YXZ')
  const hips = centre
    .sub(new Vector3(0,.198,-.149).applyEuler(frame(tilt)))
    .sub(new Vector3(0,.18,0).applyEuler(frame(tilt-chest)))
    .sub(new Vector3(0,.12,0).applyEuler(frame(pelvis)))
  const pose: Pose = {
    move:[hips.x,hips.y-.96,hips.z],
    root:[root.x*degrees,root.y*degrees,root.z*degrees], spine:[spine,0,0], chest:[chest,0,0],
    neck:[20+2*tug,-5+drift,6], head:[21+4*settle,-9+4*drift,9+3*drift],
    upperArmL:[1+2*settle,-10,17+2*drift], forearmL:[-18+4*tug,0,0], handL:[9,-12,-4],
    upperArmR:[14,66,-30], forearmR:[-108-1.5*settle,0,0], handR:[5,-4,9],
  }

  for (const side of ['L','R'] as const) {
    const s = side==='L' ? 1 : -1
    const hip = new Vector3(s*.103,0,0).applyEuler(frame(pelvis)).add(hips)
    const toe = side==='L' ? -66 + 4*settle : -55 + 3*tug
    // Keep the rigid heel corner [0, -.080, -.072] on the ground while
    // the two knees relax by different amounts and the boots rock.
    const height = .08*Math.cos(rad(toe)) - .072*Math.sin(rad(toe))
    const reach = side==='L' ? .868+.005*tug : .836+.01*settle
    const x = s*(side==='L' ? .245 : .203) + .009*drift
    const z = hip.z + Math.sqrt(reach*reach-(x-hip.x)**2-(height-hip.y)**2)
    pose[`ankle${side}`] = [x,height,z]
    pose[`foot${side}`] = [toe,s*(17+2*drift),0]
    pose[`pole${side}`] = [hip.x+s*.28,hip.y+.8,hip.z+.27]
  }
  return pose
}
