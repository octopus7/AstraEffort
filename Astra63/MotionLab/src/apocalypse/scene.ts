import {Group} from 'three'
import type {Motion, V} from '../types'
import {Kit,type Build} from './kit'
import type {SurvivorGroup} from './groups'
import {Actor,action,point,zero,type Take} from './action'

export type Placement={pos:V;rot:V}
export const place=(pos:V,rot:V=zero):Placement=>({pos,rot})
export const socket=(o:Placement,offset:V=zero)=>point(o.pos,o.rot,offset)
export type Moment={actor:Actor;nodes:Record<string,Placement>}
export type Sampler=(time:number)=>Moment
// Catalog registration and wardrobe switches copy a motion, preserving its sampler.
const checks=new WeakMap<Motion['sample'],Sampler>()
export const sampleScene=(motion:Motion,t:number)=>checks.get(motion.sample)?.(t)

/** Mesh coordinates are local to each moving pivot. Nodes omitted from the
 * sampler are fixed scenery in world space. Build once, clone per World.
 * The actor, contact targets and moving prop tracks share one clock. */
export function work(group:SurvivorGroup,take:Take,draw:Record<string,Build>,sample:Sampler,
  options:Partial<Motion>={}):Motion{
  const id=group+'-'+take[0]
  let template:Group|undefined
  const create=()=>{
    if(!template){
      template=new Group()
      template.name='Outlands_'+id.replaceAll('-','_')
      for(const [name,build] of Object.entries(draw)){
        const kit=new Kit()
        build(kit)
        template.add(kit.mesh(name))
      }
    }
    return template.clone()
  }
  const keys=Object.keys(sample(0).nodes)
  for(const name of keys)if(!Object.hasOwn(draw,name))throw new Error(id+' missing '+name)
  let last=-1,moment:Moment
  const at=(t:number)=>{
    if(t!==last){moment=sample(t);last=t}
    return moment
  }
  const tracks=keys.map(name=>({name,position:(t:number)=>at(t).nodes[name].pos,
    rotation:(t:number)=>at(t).nodes[name].rot}))
  const prop=Object.keys(draw).length?{id,create,tracks}:undefined
  const motion=action(group,take,t=>at(t).actor.p,{prop,...options})
  checks.set(motion.sample,at)
  return motion
}
