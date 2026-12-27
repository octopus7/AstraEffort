// Run from MotionLab with node --import tsx scripts/check-romance-glb.ts.
// --save writes one standalone GLB per scene in .qa/romance/GLB.
// --catalog exercises the shared-mannequin variants actually used by the gallery.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import { AnimationMixer, LoopOnce, SkinnedMesh, Vector3, Quaternion, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { enableNodeExport } from './node-export'
import { exportGlb } from '../src/export'
import { World } from '../src/world'
import { fromModel } from '../src/generators'
import source from '../src/romance'
import { joints } from '../src/types'

const validator=createRequire(import.meta.url)('gltf-validator')
const save=process.argv.includes('--save')
const asCatalog=process.argv.includes('--catalog')
const folder='.qa/romance/'+(asCatalog?'Catalog':'GLB')
const selected=process.argv.filter(s=>/^R\d{3}$/.test(s))
const list=fromModel('ast63',source)
if(asCatalog){
  const {entries,displayEntry}=await import('../src/catalog')
  for(const [i,m] of list.entries()){
    const item=entries.find(e=>e.id===m.id)
    assert.equal(item?.code,'R'+String(i+1).padStart(3,'0'))
    list[i]=displayEntry(item!)
  }
}

enableNodeExport()
mkdirSync(folder,{recursive:true})
const v=new Vector3(),w=new Vector3(),q=new Quaternion(),r=new Quaternion()
const records=[]
for(const [i,m] of list.entries()){
  const code='R'+String(i+1).padStart(3,'0')
  if(selected.length&&!selected.includes(code))continue
  const buffer=await exportGlb([m])
  const data=new Uint8Array(buffer)
  const {issues}=await validator.validateBytes(data,{maxIssues:12})
  assert.equal(issues.numErrors+issues.numWarnings,0,code+' '+JSON.stringify(issues.messages))
  const length=new DataView(buffer).getUint32(12,true)
  const json=JSON.parse(new TextDecoder().decode(data.subarray(20,20+length)))
  const actors=m.partner?2:1
  assert.equal(json.animations.length,1)
  assert.equal(json.animations[0].name,m.id)
  assert.equal(json.animations[0].extras.modelKey,'ast63')
  assert.equal(json.animations[0].extras.fps,60)
  assert.equal(json.animations[0].extras.loop,m.loop)
  assert.equal(json.skins.length,actors)
  assert.equal(json.animations[0].channels.length,
    (joints.length+1+Number(!m.mannequin))*actors+2*(m.prop?.tracks.length??0),code)
  for(const [a,skin] of json.skins.entries()){
    assert.deepEqual(skin.joints.map((k:number)=>json.nodes[k].name),joints.map(j=>(a?'partner_':'')+j))
  }
  const model=await new GLTFLoader().parseAsync(buffer,'')
  const clip=model.animations[0]
  assert.ok(Math.abs(clip.duration-m.duration)<1e-6,code)
  const mixer=new AnimationMixer(model.scene)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  const live=new World(m)
  const probes:[Object3D,Object3D][]=[]
  const skins:[SkinnedMesh,SkinnedMesh][]=[]
  const get=(node:Object3D)=>{
    const loaded=model.scene.getObjectByName(node.name)
    assert.ok(loaded,code+' missing '+node.name)
    return loaded
  }
  for(const actor of [live.rig,live.partner]){
    if(!actor)continue
    for(const joint of joints)probes.push([actor.bones[joint],get(actor.bones[joint])])
    const skin=actor.group.children.find(node=>node instanceof SkinnedMesh)!
    const loaded=get(skin)
    assert.ok(loaded instanceof SkinnedMesh)
    assert.deepEqual(loaded.morphTargetDictionary,skin.morphTargetDictionary)
    if(!m.mannequin){
      assert.equal(loaded.morphTargetInfluences!.length,16)
      skins.push([skin,loaded])
    }
  }
  for(const {node} of live.prop?.pivots??[])probes.push([node,get(node)])
  const position={mm:0,t:0,node:''},angle={rad:0,t:0,node:''},expression={delta:0,t:0,node:'',index:0}
  const n=Math.ceil(m.duration*120)
  const ticks=[m.preview!,.041337,.83467,.29119,...m.markers.map(mark=>mark.at),...Array.from({length:n+1},(_,j)=>j/n)]
  try{
    for(const t of ticks){
      live.pose(t,false)
      action.reset().play()
      mixer.setTime(t*clip.duration)
      model.scene.updateMatrixWorld(true)
      for(const [expected,actual] of probes){
        const mm=1000*v.setFromMatrixPosition(expected.matrixWorld).distanceTo(w.setFromMatrixPosition(actual.matrixWorld))
        const rad=q.setFromRotationMatrix(expected.matrixWorld).angleTo(r.setFromRotationMatrix(actual.matrixWorld))
        assert.ok(Number.isFinite(mm+rad),code+' invalid '+expected.name)
        if(mm>position.mm)Object.assign(position,{mm,t,node:expected.name})
        if(rad>angle.rad)Object.assign(angle,{rad,t,node:expected.name})
      }
      for(const [expected,actual] of skins){
        for(const [index,weight] of expected.morphTargetInfluences!.entries()){
          const delta=Math.abs(weight-actual.morphTargetInfluences![index])
          assert.ok(Number.isFinite(delta),code+' invalid expression '+index)
          if(delta>expression.delta)Object.assign(expression,{delta,t,node:expected.name,index})
        }
      }
    }
  } finally {
    live.dispose()
    mixer.stopAllAction()
    mixer.uncacheRoot(model.scene)
    model.scene.traverse(node=>{if(node instanceof SkinnedMesh)node.skeleton.dispose()})
  }
  const file=code+'-'+m.id+'.glb'
  if(save)writeFileSync(folder+'/'+file,data)
  records.push({code,id:m.id,title:m.title,actors,mannequin:!!m.mannequin,loop:m.loop,duration:m.duration,
    file:save?file:undefined,bytes:data.byteLength,channels:clip.tracks.length,ticks:ticks.length,
    props:m.prop?.tracks.map(tr=>tr.name)??[],position,angle,expression,errors:issues.numErrors,warnings:issues.numWarnings})
  console.log(code,position.mm.toFixed(3)+' mm',angle.rad.toFixed(5)+' rad',expression.delta.toFixed(4),m.title)
}
assert.equal(records.length,selected.length||64)
const failures=records.filter(rec=>rec.position.mm>4||rec.angle.rad>.04||rec.expression.delta>.05)
const report={date:new Date().toISOString(),framesPerSecond:60,comparisonHz:120,
  motions:records.length,paired:records.filter(rec=>rec.actors===2).length,
  comparisons:records.reduce((n,rec)=>n+rec.ticks,0),failures:failures.map(rec=>rec.code),records}
writeFileSync(folder+'/'+(selected.length?'subset':'validation')+'.json',JSON.stringify(report,null,2))
console.log(JSON.stringify({...report,records:undefined}))
assert.deepEqual(failures.map(rec=>rec.code),[])
