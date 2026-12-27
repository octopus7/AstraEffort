import { PerspectiveCamera, Vector3 } from 'three'
import type { Joint, Motion, V } from './types'
import { createRig } from './rig'
import { rad } from './pose'
import { isModern, isSurvivor, muzzleHeight, reach } from './loadout'
import { createProp, propBounds } from './modern/props'

export const fov = 27
const slope = Math.tan(rad(fov/2))
const up = new Vector3(0,1,0)
const cache = new WeakMap<Motion,Map<string,Frame>>()
export interface Frame { target: Vector3; position: Vector3 }
export type Angle = 'default'|'front'|'side'|'back'
const offsets:Record<Angle,number> = {default:0,front:0,side:-90,back:180}

/** Fit the entire action into a fixed frustum. Use the support of a set of
 * joint spheres along the four frustum planes, rather than constantly chasing
 * the character or rescaling it through jumps. */
export function fit(m:Motion,aspect:number,angle:Angle='default'):Frame {
  let frames=cache.get(m)
  if(!frames) { frames=new Map(); cache.set(m,frames) }
  const key=angle+':'+aspect.toFixed(2)
  const cached=frames.get(key)
  if(cached) return cached
  const rig=createRig()
  const prop=m.prop?createProp(m.prop):undefined
  const bounds=prop?propBounds(prop.meshes):[]
  const yaw=rad(angle==='default'?(m.yaw??-28):offsets[angle])
  const pitch=rad(angle==='default'?(m.pitch??10):10)
  const z=new Vector3().setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
  const x=up.clone().cross(z).normalize(), y=z.clone().cross(x)
  const target=new Vector3(...(m.focus??[0,.96,0]))
  const point=new Vector3()
  const u=slope*aspect*.945, v=slope*.927
  let left=-Infinity,right=-Infinity,bottom=-Infinity,top=-Infinity
  function include(r:number) {
    const depth=point.dot(z)+r*.18, a=point.dot(x), b=point.dot(y)
    left=Math.max(left,-a+r+depth*u)
    right=Math.max(right,a+r+depth*u)
    top=Math.max(top,b+r+depth*v)
    bottom=Math.max(bottom,-b+r+depth*v)
  }
  function sphere(joint:Joint,r:number,dx=0,dy=0,dz=0) {
    point.set(dx,dy,dz).applyMatrix4(rig.bones[joint].matrixWorld).sub(target)
    include(r)
  }
  const runes=m.cues?.filter(c=>c.anchor==='floor'&&c.kind==='rune')??[]
  for(let i=0;i<=48;i++){
    const lead=m.sample(i/48)
    if(prop){
      prop.apply(i/48)
      for(const {node,points} of bounds)for(const local of points){
        point.copy(local).applyMatrix4(node.matrixWorld).sub(target)
        include(.014)
      }
    }
    if(m.partner) {
      rig.apply(m.partner.sample(i/48,lead))
      sphere('head',.18,0,.07)
      sphere('root',.2)
      sphere('chest',.24,0,.09)
      if(m.partner.radio){
        point.fromArray(m.partner.radio(i/48)).sub(target)
        point.y+=.07
        include(.18)
      }
      for(const side of ['L','R'] as const) {
        sphere(`upperArm${side}`,.126)
        sphere(`forearm${side}`,.1)
        sphere(`grip${side}`,.094)
        sphere(`shin${side}`,.106)
        sphere(`foot${side}`,.113,0,-.03,.05)
        sphere(`foot${side}`,.075,0,-.04,.145)
      }
    }
    rig.apply(lead)
    for (const c of runes){
      if(i/48<c.at||i/48>c.end) continue
      const radius=.85*(c.scale??1)
      const origin=rig.bones.root.position
      for(let k=0;k<12;k++){
        const a=Math.PI*k/6
        point.set(origin.x+radius*Math.cos(a),.02,origin.z+radius*Math.sin(a)).sub(target)
        include(.005)
      }
    }
    sphere('head',.175,0,.07)
    if(['boss','arcane','greatsword','lancer','dragoon','ritual','druid','duelist','grimoire'].includes(m.group)) {
      sphere('head',.122,0,.181)
    }
    sphere('root',.19)
    sphere('chest',.23,0,.08)
    if(isSurvivor(m.group)){
      sphere('chest',.17,0,.06,-.16)
      for(const x of [-.13,.13]) sphere('chest',.083,x,.21,-.18)
    }
    if(isModern(m.group)&&m.group!=='rescue'&&!m.prop){
      // The carrier and flexible aerial project behind the torso when
      // viewed side-on. They are not bounded by the shoulder joints.
      sphere('chest',.162,0,.105,-.168)
      sphere('chest',.065,-.15,.381,-.194)
      sphere('chest',.09,0,-.037,-.205)
    }
    for(const side of ['L','R'] as const) {
      sphere('upperArm'+side as Joint,.13)
      sphere('forearm'+side as Joint,.086)
      sphere('shin'+side as Joint,.09)
      sphere('foot'+side as Joint,.095,0,0,.065)
      sphere('foot'+side as Joint,.045,0,-.047,.153)
      sphere('foot'+side as Joint,.054,0,-.055,-.050)
      const grip='grip'+side as Joint
      sphere(grip,.096)
      if(side==='R'&&m.weapon==='lantern') sphere(grip,.185,0,-.245,0)
      if(side==='R'&&m.group==='alchemy') sphere(grip,.10,0,0,-.14)
      if(side==='L'&&m.group==='grimoire') sphere(grip,.27)
      if(side==='L'&&m.group==='grimoire') sphere(grip,.251,.01,.083,.145)
      if(side==='L'&&m.weapon==='bow'){
        sphere(grip,.05,0,.645,-.15)
        sphere(grip,.05,0,-.645,-.15)
        sphere(grip,.04,0,.045,.78)
      }
      if(side==='R'&&m.group==='scout') sphere(grip,.157,.081,.022,.026)
      if(side==='R'&&m.group==='engineer') sphere(grip,.133,0,0,.71)
      if(m.group==='signals') sphere(grip,.037,0,0,-.085)
      const length=reach(m.weapon,side,m.group)
      if(!length) continue
      if(side==='L'&&m.weapon==='shield'){
        sphere(grip,.345,0,0,.1)
      } else {
        sphere(grip,.043,0,muzzleHeight(m.weapon),length)
        if(m.weapon==='longrifle'||m.weapon==='shotgun'){
          sphere(grip,.084,0,.045,-.226)
          if(m.weapon==='longrifle')sphere(grip,.058,0,.159,.25)
        }
        if(m.weapon==='rifle'){
          sphere(grip,.068,0,.075,-.245)
          sphere(grip,.048,0,.159,.05)
          sphere(grip,.049,0,-.121,.134)
        }
        if(m.weapon==='greatsword') sphere(grip,.055,0,0,-.34)
        if(m.weapon==='axe'){
          sphere(grip,.145,0,-.125,.615)
          sphere(grip,.21,0,-.055,.78)
        }
        if(m.weapon==='hammer') sphere(grip,.242,0,0,.87)
        if(m.weapon==='hammer') sphere(grip,.044,0,0,-.365)
        if(m.weapon==='axe') sphere(grip,.035,0,0,-.216)
        if(m.weapon==='staff') sphere(grip,.145,0,0,1.06)
        if(m.weapon==='staff'||m.weapon==='spear') sphere(grip,.04,0,0,m.weapon==='staff'?-.58:-.54)
      }
    }
  }
  // Two world-locked, deliberately persistent magical objects extend beyond
  // the skeleton. Include them even when the effects layer is toggled off.
  if(m.id==='vesper-gate'){
    point.set(.803,1.04,.168).sub(target)
    include(.545)
  }
  if(m.id==='arrested-second'){
    point.set(-.129,1.318,-.614).sub(target)
    include(.99)
  }
  // Keep the artist's intended center when the available space permits.
  const minHeight=(m.group==='rest'||m.partner||m.group==='handling'||m.group==='prone')&&m.height?m.height:2.10
  const dist=Math.max((right+left)/(2*u),(top+bottom)/(2*v),Math.max(minHeight,(m.height??2.4)*.9)/(2*slope))
  const center=(min:number,max:number)=>Math.min(max,Math.max(min,0))
  target.addScaledVector(x,center(right-u*dist,u*dist-left))
    .addScaledVector(y,center(top-v*dist,v*dist-bottom))
  const frame={target,position:target.clone().addScaledVector(z,dist)}
  frames.set(key,frame)
  return frame
}

export function setupView(camera:PerspectiveCamera,motion:Motion,aspect:number,angle:Angle='default') {
  const {target,position}=fit(motion,aspect,angle)
  camera.aspect=aspect
  camera.position.copy(position)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  return target
}
