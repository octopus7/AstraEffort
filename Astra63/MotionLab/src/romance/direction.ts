import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad } from '../pose'
import type { Joint, Motion, Pose, V } from '../types'
import { propScene, type Kit } from './props'
import type { FaceShape } from './face'
import type { HandShape } from './hands'

export type { Motion, Pose, V, Kit }
export { clamp, rad, track, wave } from '../pose'
export type Side = 'L' | 'R'
export type Detail = Partial<Record<FaceShape | HandShape, number>>
export type Frame = {
  lead:Pose
  mate?:Pose
  face?:Detail
  other?:Detail
  props?:Record<string,{position:V,rotation?:V}>
}

export const ease=(t:number,start:number,end:number)=>{
  const u=clamp((t-start)/(end-start))
  return u*u*(3-2*u)
}
export const hold=(t:number,start:number,peak:number,release:number,end:number)=>
  ease(t,start,peak)*(1-ease(t,release,end))
export const pulse=(t:number,start:number,peak:number,end:number)=>hold(t,start,peak,peak,end)
export const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const lerp=(a:V,b:V,w:number):V=>[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w]
const rotation=([x,y,z]:V=[0,0,0])=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const degrees=180/Math.PI
function angles(q:Quaternion):V {
  const e=new Euler().setFromQuaternion(q,'YXZ')
  return [e.x*degrees,e.y*degrees,e.z*degrees]
}
export const rotate=(v:V,r:V):V=>new Vector3(...v).applyQuaternion(rotation(r)).toArray()

/** Fix the footprints in the room before shifting or turning the torso. */
export function stand(x=0,z=0,yaw=0,drop=.028,spread=.127,step=.04):Pose {
  const [dx,,dz]=rotate([spread,0,step],[0,yaw,0])
  return {
    move:[x,-drop,z],root:[0,yaw,0],
    ankleL:[x+dx,.08,z+dz],ankleR:[x-dx,.08,z-dz],
    footL:[0,yaw+7,0],footR:[0,yaw-7,0],
    upperArmL:[4,0,7],upperArmR:[4,0,-7],forearmL:[-17,0,0],forearmR:[-17,0,0],
  }
}

// Only the upper body is needed for the scene's moving targets. Keep all
// calculations in the exact metric bind pose used by createRig().
const chain:Partial<Record<Joint,[Joint,V]>>={
  spine:['root',[0,.12,0]],chest:['spine',[0,.18,0]],
  neck:['chest',[0,.26,0]],head:['neck',[0,.09,0]],
  upperArmL:['chest',[.205,.20,0]],upperArmR:['chest',[-.205,.20,0]],
  forearmL:['upperArmL',[0,-.30,0]],forearmR:['upperArmR',[0,-.30,0]],
  handL:['forearmL',[0,-.265,0]],handR:['forearmR',[0,-.265,0]],
  gripL:['handL',[0,-.075,0]],gripR:['handR',[0,-.075,0]],
}
function transform(p:Pose,name:Joint):{q:Quaternion,v:Vector3} {
  if(name==='root') return {q:rotation(p.root),v:new Vector3(...(p.move??[0,0,0])).add(new Vector3(0,.96,0))}
  const link=chain[name]
  if(!link) throw new Error('Romance anchor must be on the upper body: '+name)
  const frame=transform(p,link[0])
  frame.v.add(new Vector3(...link[1]).applyQuaternion(frame.q))
  if(p[name])frame.q.multiply(rotation(p[name]))
  return frame
}
export function point(p:Pose,bone:Joint,offset:V=[0,0,0]):V {
  const {q,v}=transform(p,bone)
  return new Vector3(...offset).applyQuaternion(q).add(v).toArray()
}
export const orientation=(p:Pose,bone:Joint)=>angles(transform(p,bone).q)
export const local=(p:Pose,offset:V)=>point(p,'chest',offset)

const hinge=new Vector3(1,0,0)
/** Solve the upper arm and forearm in chest space. The palm's twist axis
 * goes through the grip so that a turned wrist cannot dislodge an object. */
export function reach(p:Pose,side:Side,goal:V,weight=1,pole?:V,twist=0,rest?:V) {
  const s=side==='L'?1:-1
  const {q,v}=transform(p,'chest')
  const target=new Vector3(...goal).sub(v).applyQuaternion(q.invert())
  const axis=new Vector3(...(rest??[.268*s,-.410,.107])).lerp(target,weight)
    .sub(new Vector3(.205*s,.2,0))
  const d=Math.min(.6395,Math.max(.042,axis.length()))
  if(axis.lengthSq()<1e-12)axis.set(0,-1,0)
  else axis.normalize()
  const x=axis.clone().cross(new Vector3(...(pole??[.65*s,-1,-.55])))
  if(x.lengthSq()<1e-12)x.crossVectors(axis,Math.abs(axis.z)<.95?new Vector3(0,0,1):hinge)
  x.normalize()
  const z=axis.clone().cross(x)
  const base=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,axis.negate(),z))
  const up=Math.acos((.3**2+d*d-.34**2)/(.6*d))
  const bend=Math.acos((d*d-.3**2-.34**2)/(.6*.34))
  p[`upperArm${side}`]=angles(base.multiply(new Quaternion().setFromAxisAngle(hinge,up)))
  p[`forearm${side}`]=[-bend*degrees,0,0]
  p[`hand${side}`]=[0,twist*weight,0]
}

type Options = Partial<Pick<Motion,'pitch'|'yaw'|'focus'|'height'|'loop'>> &
  {pair?:boolean,preview:number,tags:string[],props?:Record<string,Kit>}
type Scene = (t:number)=>Frame
const scenes=new WeakMap<Motion['sample'],Scene>()
export const sceneFor=(motion:Motion)=>scenes.get(motion.sample)

/** The two performances, expressions and props share one seekable timeline.
 * Memoize the last frame only. The card, export and trajectory tools may
 * evaluate the same pose in different orders and at different frame rates. */
export function take(group:string,slug:string,title:string,duration:number,
  beats:[number,string][],sample:Scene,opts:Options):Motion {
  const {pair,props,loop=false,...camera}=opts
  const id='romance-'+slug
  let last=NaN
  let frame:Frame
  const scene=(t:number)=>{
    if(last!==t){
      frame=sample(t)
      last=t
    }
    return frame
  }
  const lead=(t:number)=>scene(t).lead
  scenes.set(lead,scene)
  return {
    id,group,title,en:slug.replace(/-/g,' '),duration,weapon:'none',loop,sample:lead,
    yaw:pair?0:-13,pitch:7, ...camera,
    markers:beats.map(([at,label])=>({at,label})),
    partner:pair?{role:'데이트 상대',sample:t=>scene(t).mate!}:undefined,
    prop:props?propScene(props,scene):undefined,
  }
}
