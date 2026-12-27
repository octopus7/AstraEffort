import { Euler, Quaternion, Vector3 } from 'three'
import { arm } from '../modern/common'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'
import type { LifeGroup } from './groups'

export type Side = 'L' | 'R'
export type Contact = [
  side: Side | 'partnerL' | 'partnerR', node: string, socket: V, start?: number, end?: number,
]
type Options = Pick<Motion, 'yaw'|'pitch'|'height'|'focus'|'prop'|'partner'> & {
  preview: number
  contacts?: Contact[]
}

// Contact coordinates are test fixtures for the exact nodes in the GLB. Keep
// them with the take without putting them in the public Motion or glTF extras.
const sockets = new WeakMap<Motion['sample'], Contact[]>()
export function contactsOf(m:Motion):readonly Contact[] {
  return sockets.get(m.sample) ?? []
}

export function take(group:LifeGroup, slug:string, title:string, duration:number, loop:boolean,
  sample:Motion['sample'], markers:[number,string][], tags:string[], options:Options):Motion {
  const {contacts, ...settings}=options
  if (contacts) sockets.set(sample,contacts)
  // index.ts resolves the translated name against the final, ordered L code.
  return {id:'life-'+group.slice(4)+'-'+slug, title, en:'', group, duration, loop, sample,
    weapon:'none', markers:markers.map(([at,label])=>({at,label})), tags, ...settings}
}

// Place the break in velocity at a catch or landing on a 60 Hz GLB sample.
// All the positions between events remain continuous functions of time.
export const frameTime=(t:number,seconds:number)=>Math.round(t*seconds*60)/(seconds*60)

export function ease(t:number,a:number,b:number) {
  const u=a===b ? Number(t>=a) : clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
export const hold=(t:number,a:number,b:number,c:number,d:number)=>ease(t,a,b)*(1-ease(t,c,d))
export const pulse=(t:number,a:number,b:number,c:number)=>hold(t,a,b,b,c)
export const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const mixV=(a:V,b:V,k:number):V=>[
  a[0]+k*(b[0]-a[0]), a[1]+k*(b[1]-a[1]), a[2]+k*(b[2]-a[2]),
]
export function path(...keys:[number,V][]) {
  const sample=track(keys.map(([t,move])=>[t,{move}]))
  return (t:number):V=>sample(t).move!
}

function orientation([x,y,z]:V=[0,0,0]) {
  return new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
}

/** A socket expressed in an object's local metres, transformed into its parent's frame. */
export function on(origin:V,rotation:V,offset:V):V {
  return add(origin,new Vector3(...offset).applyQuaternion(orientation(rotation)).toArray())
}

export function stand(x=0,z=0,yaw=0,drop=.055,spread=.16,step=.06):Pose {
  const a=rad(yaw)
  const dx=spread*Math.cos(a)+step*Math.sin(a), dz=step*Math.cos(a)-spread*Math.sin(a)
  return {move:[x,-drop,z], root:[0,yaw,0],
    ankleL:[x+dx,.08,z+dz], ankleR:[x-dx,.08,z-dz], footL:[0,yaw+9,0], footR:[0,yaw-9,0],
    upperArmL:[3,0,12], upperArmR:[3,0,-12], forearmL:[-21,0,0], forearmR:[-21,0,0]}
}

// Mirror the exact pelvis → spine → chest hierarchy in rig.ts. Both actors and
// all released objects can seek independently, without needing last frame's rig.
function chest(p:Pose) {
  const q=orientation(p.root)
  const origin=new Vector3(...(p.move??[0,0,0]))
  origin.y+=.96
  origin.add(new Vector3(0,.12,0).applyQuaternion(q))
  q.multiply(orientation(p.spine))
  origin.add(new Vector3(0,.18,0).applyQuaternion(q))
  q.multiply(orientation(p.chest))
  return {q,origin}
}

export function at(p:Pose,local:V):V {
  const {q,origin}=chest(p)
  return new Vector3(...local).applyQuaternion(q).add(origin).toArray()
}

export function reach(p:Pose,side:Side,target:V,weight=1,pole?:V,rest?:V,twist=0) {
  const {q,origin}=chest(p)
  const s=side==='L'?1:-1
  const goal=new Vector3(...target).sub(origin).applyQuaternion(q.invert())
  if(weight!==1) goal.lerp(new Vector3(...(rest??[s*.30,-.39,.14])),1-weight)
  arm(p,side,goal,undefined,pole??[s*.65,-1,-.44])
  // Twist about the distal link. Rotation around local Y keeps the grip fixed.
  if(twist) p[`hand${side}`]=[0,twist,0]
}
