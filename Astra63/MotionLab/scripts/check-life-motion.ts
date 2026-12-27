/** Run with node --import tsx scripts/check-life-motion.ts [lifecook ...].
 * Checks source trajectories without depending on shared catalogue integration. */
import { pathToFileURL } from 'node:url'
import { Matrix4, Quaternion, Vector3, type Object3D } from 'three'
import { createRig } from '../src/rig'
import { joints, type Motion } from '../src/types'
import { createProp } from '../src/modern/props'
import { groups } from '../src/life/groups'
import { contactsOf } from '../src/life/motion'

function maximum() {
  const record={value:0,name:'',t:0}
  return {
    record,
    add(value:number,name:string,t:number) {
      if(!Number.isFinite(value)) throw new Error('Non-finite '+name+' at '+t)
      if(value>record.value) Object.assign(record,{value,name,t})
    },
  }
}

export function measure(m:Motion,fps=120) {
  const actors=[createRig(),...(m.partner?[createRig()]:[])]
  const prop=m.prop?createProp(m.prop):undefined
  const contacts=contactsOf(m).map(([side,name,local,start=0,end=1])=>{
    const node=prop?.root.getObjectByName(name)
    const hand=actors[side.startsWith('partner')?1:0]?.bones[side.endsWith('L')?'gripL':'gripR']
    if(!node||!hand||!(start>=0&&end>=start&&end<=1)) throw new Error(m.id+' invalid contact '+side+' '+name)
    return {node,hand,local,start,end,name:side+'/'+name}
  })
  const ankle=maximum(),ground=maximum(),grip=maximum(),turn=maximum(),seam=maximum(),motion=maximum()
  const first=new Map<Object3D,Matrix4>(),prev=new Map<Object3D,Quaternion>()
  const p=new Vector3(),q=new Vector3()
  const n=Math.ceil(fps*m.duration)
  function inspect(node:Object3D,label:string,t:number) {
    const mat=node.matrixWorld
    if(!mat.elements.every(Number.isFinite)) throw new Error(m.id+' non-finite matrix '+label)
    if(!t) {
      first.set(node,mat.clone())
      prev.set(node,node.quaternion.clone())
      return
    }
    const initial=first.get(node)!,last=prev.get(node)!
    if(m.loop&&t===1) for(let i=0;i<16;i++) seam.add(Math.abs(mat.elements[i]-initial.elements[i]),label,t)
    if(node.type==='Bone') {
      motion.add(p.setFromMatrixPosition(initial).distanceTo(q.setFromMatrixPosition(mat)),label,t)
      turn.add(last.angleTo(node.quaternion)*180/Math.PI,label,t)
    }
    last.copy(node.quaternion)
  }
  const ticks=[...new Set([...Array.from({length:n+1},(_,i)=>i/n),...m.markers.map(b=>b.at),
    ...contacts.flatMap(c=>[c.start,c.end])])].sort((a,b)=>a-b)
  for(const t of ticks) {
    const lead=m.sample(t)
    for(const [index,rig] of actors.entries()) {
      const pose=index?m.partner!.sample(t,lead):lead
      const prefix=index?'partner_':''
      rig.apply(pose)
      for(const name of joints) inspect(rig.bones[name],prefix+name,t)
      for(const side of ['L','R'] as const) {
        const foot=rig.bones[`foot${side}`].matrixWorld
        const target=pose[`ankle${side}`]
        if(target) ankle.add(p.setFromMatrixPosition(foot).distanceTo(q.fromArray(target)),prefix+side,t)
        for(const z of [-.072,.156]) ground.add(-p.set(0,-.08,z).applyMatrix4(foot).y,prefix+side,t)
      }
    }
    prop?.apply(t)
    for(const node of prop?.meshes??[]) inspect(node,node.name,t)
    for(const {node,hand,local,start,end,name} of contacts) {
      if(t<start||t>end) continue
      const gap=p.fromArray(local).applyMatrix4(node.matrixWorld).distanceTo(q.setFromMatrixPosition(hand.matrixWorld))
      grip.add(gap,name,t)
    }
  }
  return {id:m.id,frames:ticks.length,contacts:contacts.length,
    ankle:ankle.record,belowGround:ground.record,grip:grip.record,turnDeg:turn.record,
    seam:seam.record,travel:motion.record}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const filter=process.argv.slice(2)
  for(const group of filter.length?filter:Object.keys(groups)) {
    if(!Object.hasOwn(groups,group)) throw new Error('Unknown group '+group)
    const takes:Motion[]=(await import('../src/life/'+group+'.ts')).default
    const rows=takes.map(m=>measure(m))
    const fmt=({value,name,t}:ReturnType<typeof maximum>['record'],scale=1000)=>
      value<1e-7?'0':(value*scale).toFixed(2)+' '+name+'@'+t.toFixed(4)
    console.table(rows.map(r=>({id:r.id,checks:r.contacts,ankleMM:fmt(r.ankle),groundMM:fmt(r.belowGround),
      gripMM:fmt(r.grip),jointDeg:fmt(r.turnDeg,1),seam:fmt(r.seam,1),travelMM:fmt(r.travel)})))
    if(rows.some(r=>r.ankle.value>.001||r.belowGround.value>.001||r.grip.value>.001||
        r.seam.value>.00001||r.turnDeg.value>10||r.travel.value<.04)) process.exitCode=1
  }
}
