import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import type { Motion, Pose, V } from '../types'

export function clip(group:string, weapon:'none'|'rifle'|'pistol', slug:string, title:string,
  en:string, duration:number, loop:boolean, sample:Motion['sample'], markers:[number,string][],
  tags:string[], options:Partial<Motion>={}): Motion {
  return { id:'modern-'+slug, title, en, group, weapon, duration, loop, sample,
    markers: markers.map(([at,label])=>({at,label})), tags, yaw:-42, ...options }
}

const deg = Math.PI / 180
function angles(q:Quaternion):V {
  const e = new Euler().setFromQuaternion(q,'YXZ')
  return [e.x/deg,e.y/deg,e.z/deg]
}

const shoulder = {L:new Vector3(.205,.2,0), R:new Vector3(-.205,.2,0)}
// Analytic two-link solve in chest space. The last link includes the fist,
// so the centre of the glove follows the desired socket even at full reach.
export function arm(p:Pose, side:'L'|'R', goal:Vector3, orientation?:Quaternion, elbow?:V) {
  const s = side==='L'?1:-1
  const axis = goal.clone().sub(shoulder[side])
  const d = Math.min(.639,Math.max(.042,axis.length()))
  axis.normalize()
  const pole = elbow ? new Vector3(...elbow) : new Vector3(.54*s,-1,-.38)
  const x = axis.clone().cross(pole).normalize()
  const z = axis.clone().cross(x)
  const base = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,axis.negate(),z))
  const hinge = new Vector3(1,0,0)
  const upper = Math.acos((.3**2+d*d-.34**2)/(.6*d))
  const bend = Math.acos((d*d-.3**2-.34**2)/(.6*.34))
  base.multiply(new Quaternion().setFromAxisAngle(hinge,upper))
  p[`upperArm${side}`] = angles(base)
  p[`forearm${side}`] = [-bend/deg,0,0]
  p[`hand${side}`] = [0,0,0]
  if(orientation) {
    base.multiply(new Quaternion().setFromAxisAngle(hinge,-bend))
    p[`grip${side}`] = angles(base.invert().multiply(orientation))
  }
}

/** Angles and offsets are relative to the moving chest. The rifle pivots at
 * the shoulder pocket. A free support target is also in chest coordinates. */
export function hold(p:Pose, weapon:'rifle'|'pistol', rotation:V=[0,0,0], offset:V=[0,0,0], support?:V, localSupport?:V):Pose {
  const [pitch,yaw,roll] = rotation
  const q = new Quaternion().setFromEuler(new Euler(pitch*deg,yaw*deg,roll*deg,'YXZ'))
  const rifle = weapon==='rifle'
  const r = rifle ? new Vector3(0,-.075,.245).applyQuaternion(q).add(new Vector3(-.116,.25,.032))
    : new Vector3(-.024,.18,.565)
  r.add(new Vector3(...offset))
  const l = support ? new Vector3(...support) :
    (localSupport?new Vector3(...localSupport):rifle?new Vector3(0,.05,.30):new Vector3(.043,-.012,.018)).applyQuaternion(q).add(r)
  // Project both hands together to preserve the rigid weapon's socket spacing.
  for (const side of ['L','R','L'] as const) {
    const delta = (side==='L'?l:r).clone().sub(shoulder[side])
    const len = delta.length()
    if(len<=.636) continue
    delta.multiplyScalar(.636/len-1)
    if(!support || side==='R') r.add(delta)
    if(!support || side==='L') l.add(delta)
  }
  arm(p,'R',r,q)
  arm(p,'L',l,q)
  return p
}
