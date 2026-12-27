import {Euler,Quaternion,Vector3} from 'three'
import {arm} from '../modern/common'
import {clamp,rad,track,wave} from '../pose'
import type {Motion,Pose,V} from '../types'
import type {SurvivorGroup} from './groups'

export const zero:V=[0,0,0]
export const q=([x,y,z]:V)=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
export const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const blend=(a:V,b:V,u:number):V=>a.map((x,i)=>x+(b[i]-x)*u) as V
export const rot=(v:V,rotation:Quaternion)=>new Vector3(...v).applyQuaternion(rotation).toArray()
export const point=(pos:V,angles:V,local:V)=>add(pos,rot(local,q(angles)))
export function ramp(t:number,a:number,b:number){
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
export const arch=(t:number,a:number,b:number,c:number,d?:number)=>ramp(t,a,b)*(1-ramp(t,d===undefined?b:c,d??c))
export function path(...keys:[number,V][]){
  const sample=track(keys.map(([t,move])=>[t,{move}]))
  return (t:number)=>sample(t).move!
}
export function curve(...keys:[number,number][]){
  const sample=path(...keys.map(([t,x]):[number,V]=>[t,[x,0,0]]))
  return (t:number)=>sample(t)[0]
}

export type Stance={
  x?:number;y?:number;z?:number;lean?:number;turn?:number;bank?:number
  look?:number;scan?:number;tilt?:number;hips?:number;feet?:Pose
}
export type Side='L'|'R'
export class Actor{
  readonly p:Pose
  readonly origin:V
  readonly axes:Quaternion
  readonly inverse:Quaternion
  readonly targets:Partial<Record<Side,V>>={}
  constructor({x=0,y=.88,z=0,lean=8,turn=0,bank=0,look=4,scan=0,tilt=0,hips=turn*.24,feet}:Stance={}){
    const p=this.p={
      move:[x,y-.96,z],root:[0,hips,0],spine:[lean*.45,(turn-hips)*.44,bank*.45],
      chest:[lean*.55,(turn-hips)*.56,bank*.55],
      neck:[(look-lean)*.52,scan*.48,tilt*.65-bank*.32],
      head:[(look-lean)*.48,scan*.52,tilt*.35-bank*.25],
      ankleL:[.19,.08,.087],ankleR:[-.19,.08,-.1],
      footL:[0,13,0],footR:[0,-18,0],
      poleL:[.47,.42,.8],poleR:[-.47,.42,.8],...feet,
    } as Pose
    const spine=q(p.root!).multiply(q(p.spine!))
    this.origin=add([x,y+.12,z],rot([0,.18,0],spine))
    this.axes=spine.multiply(q(p.chest!))
    this.inverse=this.axes.clone().invert()
  }
  // Coordinates in the moving chest frame or in the actor's world.
  world(v:V){return add(this.origin,rot(v,this.axes))}
  local(v:V){return rot(sub(v,this.origin),this.inverse)}
  eye():V{
    const n=q(this.p.neck!)
    const head=add([0,.26,0],rot([0,.09,0],n))
    return add(head,rot([-.046,.031,.149],n.multiply(q(this.p.head!))))
  }
  hand(side:Side,v:V,pole?:V,orientation?:Quaternion){
    this.targets[side]=v
    arm(this.p,side,new Vector3(...this.local(v)),orientation,pole)
  }
  rest(side:Side,swing=0){
    const s=side==='L'?1:-1
    this.p[`upperArm${side}`]=[6+swing,5*s,12*s]
    this.p[`forearm${side}`]=[-26-Math.abs(swing)*.48,0,0]
  }
}
export const wide:Pose={ankleL:[.221,.08,.19],ankleR:[-.205,.08,-.187],
  footL:[0,7,0],footR:[0,-33,0],poleL:[.46,.4,.84],poleR:[-.62,.44,.7]}
export const squat:Pose={ankleL:[.237,.08,.028],ankleR:[-.232,.08,-.059],
  footL:[0,23,0],footR:[0,-25,0],poleL:[.63,.43,.68],poleR:[-.63,.43,.68]}

// In-place locomotion: level planted phase travels uniformly with the belt.
// The airborne foot advances, clearing the toe and heel before touchdown.
export function walk(t:number,stride:number,lift:number,width=.155){
  const feet:Pose={poleL:[.32,.44,.8],poleR:[-.32,.44,.8]}
  for(const side of ['L','R'] as const){
    const u=(t+(side==='L'?0:.5))%1
    const swing=clamp((u-.55)/.45),h=Math.sin(Math.PI*swing)**2
    const z=stride*(.5-u/.55+ramp(u,.55,1)/.55)
    feet[`ankle${side}`]=[(side==='L'?1:-1)*(width+.018*h),.08+lift*h,z]
    feet[`foot${side}`]=[lift*140*h*wave(swing),side==='L'?6:-6,0]
  }
  return feet
}

export type Take=[slug:string,title:string,en:string,duration:number,loop:boolean,preview:number,yaw:number,
  beats:[number,string][],tags:string[]]
export function action(group:SurvivorGroup,data:Take,sample:Motion['sample'],extra:Partial<Motion>={}):Motion{
  const [slug,title,en,duration,loop,preview,yaw,beats,tags]=data
  return {id:'apocalypse-'+group+'-'+slug,group,title,en,duration,loop,preview,yaw,
    markers:beats.map(([at,label])=>({at,label})),tags,weapon:'none',sample,...extra}
}
