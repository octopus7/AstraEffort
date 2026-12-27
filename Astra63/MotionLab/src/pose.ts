import type { Pose, V } from './types'

export const clamp = (t:number) => Math.max(0, Math.min(1, t))
export const rad = (degrees:number) => degrees * Math.PI/180
export const wave = (t:number, phase=0) => Math.sin(2*Math.PI*(t+phase))

type Channel = keyof Pose
const axes = [0,1,2] as const
const zero: V = [0,0,0]

export function mix(a:Pose,b:Pose,w:number):Pose {
  const pose:Pose = {}
  for (const name of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<Channel>) {
    // Absolute IK goals have no meaningful zero. Do not pull the feet to
    // the origin if only one side of the blend specifies an IK target.
    const absolute = name.startsWith('ankle') || name.startsWith('pole')
    const p = a[name] ?? (absolute ? b[name]! : zero)
    const q = b[name] ?? (absolute ? a[name]! : zero)
    pose[name] = axes.map(k => p[k] + (q[k]-p[k])*w) as V
  }
  return pose
}

type Knot = { time:number; value:V; tangent:V }

/** Compile sparse Euler/translation keys to monotone piecewise cubic Hermite
 * curves. Every component has a flat tangent at a change of direction, so an
 * ankle held on the ground stays there even beside a strong jump key. */
export function track(keys: [number,Pose][], curvature=1): (t:number)=>Pose {
  const groups = new Map<Channel,Knot[]>()
  for (const [time,pose] of [...keys].sort(([a],[b])=>a-b)) {
    for (const name of Object.keys(pose) as Channel[]) {
      if (!pose[name]) continue
      const knots = groups.get(name) ?? []
      if (knots.at(-1)?.time === time) knots.pop()
      knots.push({time, value:pose[name]!, tangent:[0,0,0]})
      groups.set(name,knots)
    }
  }

  for (const knots of groups.values()) {
    for(let i=1;i<knots.length-1;i++) {
      const a = knots[i-1], b=knots[i], c=knots[i+1]
      const h=b.time-a.time, j=c.time-b.time
      for(const k of axes) {
        const u=(b.value[k]-a.value[k])/h, v=(c.value[k]-b.value[k])/j
        if(u*v>0) b.tangent[k] = 3*(h+j)/((2*j+h)/u+(j+2*h)/v)
      }
    }
  }
  const channels=[...groups]
  const curve=clamp(curvature)
  return t=>{
    const pose:Pose={}
    for(const [name,knots] of channels) {
      let i=0
      while(i<knots.length && knots[i].time<t) i++
      if(i===0 || i===knots.length || knots[i].time===t) {
        pose[name]=[...knots[Math.min(i,knots.length-1)].value]
        continue
      }
      const a=knots[i-1], b=knots[i]
      const h=b.time-a.time, u=(t-a.time)/h, v=1-u
      const blend=u+curve*u*v*(2*u-1)
      const value:V=[0,0,0]
      for(const k of axes) {
        value[k] = a.value[k] + blend*(b.value[k]-a.value[k])
          + curve*h*u*v*(v*a.tangent[k]-u*b.tangent[k])
      }
      pose[name]=value
    }
    return pose
  }
}
