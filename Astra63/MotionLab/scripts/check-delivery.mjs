// Cross-check the two archives without changing them or starting a server.
import { readFileSync, readdirSync } from 'node:fs'
import { join,relative } from 'node:path'
import { createHash } from 'node:crypto'
import { unzipSync, strFromU8 } from 'fflate'
import validator from 'gltf-validator'
import assert from 'node:assert/strict'
import { entries, totals, themeTotals, themeList, pairCount } from '../src/catalog.ts'
import { generatorModels, modelsIn } from '../src/generators.ts'

const {version}=JSON.parse(readFileSync('package.json','utf8'))
const qa=process.argv.includes('--qa')
const webDir=qa?'.qa/modern/build-160':'dist'
function bundle(kind) {
  if(qa){
    const dir=kind==='web'?webDir:'.qa/modern/animation-check'
    return Object.fromEntries(readdirSync(dir,{recursive:true,withFileTypes:true})
      .filter(e=>e.isFile()).map(e=>{
        const p=join(e.parentPath,e.name)
        return [relative(dir,p).replaceAll('\\','/'),readFileSync(p)]
      }))
  }
  const name='MotionLab-v'+version+'-'+kind+'.zip'
  const bytes=readFileSync(name)
  console.log(name,bytes.length,createHash('sha256').update(bytes).digest('hex'))
  return unzipSync(bytes)
}
const web=bundle('web'),animations=bundle('animations')
const names=readdirSync(webDir,{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile())
assert.equal(names.length,Object.keys(web).length)
for (const [name,bytes] of Object.entries(web)) {
  assert.match(name,/^(index\.html|licenses\.txt|crest\.svg|motionlab-modern\.webp|assets\/[\w.-]+)$/)
  assert.ok(readFileSync(webDir+'/'+name).equals(bytes),name)
}
const manifest=JSON.parse(strFromU8(animations['motions.json']))
assert.equal(manifest.version,version)
assert.deepEqual(manifest.totals,themeTotals)
assert.deepEqual(manifest.sourceTotals,totals)
assert.equal(manifest.pairCount,pairCount)
assert.deepEqual(manifest.generatorModels,modelsIn(entries))
const {clips}=manifest
assert.equal(clips.length,entries.length)
assert.deepEqual(totals,{fantasy:256,modern:160,apocalypse:64,romance:32,life:64,all:576})
assert.equal(new Set(clips.map(c=>c.id)).size,576)
assert.equal(clips.filter(c=>c.actors===2).length,53)
assert.deepEqual(clips.filter(c=>c.sourceTheme==='romance').map(c=>c.code),
  Array.from({length:32},(_,i)=>'R'+String(i+9).padStart(3,'0')))
assert.equal(clips.filter(c=>c.sourceTheme==='modern'&&c.actors===2).length,34)
assert.equal(clips.filter(c=>c.sourceTheme==='modern'&&c.prop).length,32)
assert.equal(clips.filter(c=>c.theme==='shared').length,90)
const csv=strFromU8(animations['motions.csv']).split(/\r?\n/)
assert.equal(csv.length,clips.length+1)
assert.ok(csv[0].endsWith(',"생성 모델 키"'))
const paths=new Map()
for(const [i,clip] of clips.entries()){
  assert.ok(Object.hasOwn(generatorModels,clip.modelKey),clip.id)
  assert.equal(clip.modelKey,entries[i].modelKey,clip.id)
  assert.ok(csv[i+1].endsWith(',"'+clip.modelKey+'"'),clip.id)
  for (const key of ['code','title','en','id','weapon','duration','loop','group'])
    assert.equal(clip[key],entries[i][key],clip.id+' '+key)
  const {theme,shared}=entries[i]
  assert.equal(clip.sourceTheme,theme)
  assert.equal(clip.theme,shared?'shared':theme)
  assert.equal(clip.mannequin,shared?true:undefined)
  assert.equal(clip.sharedKind,shared?.kind)
  assert.deepEqual(clip.sharedWith,shared?.themes)
  assert.match(clip.path,/^(Fantasy|Modern|Apocalypse|Romance|Life|Shared)\/[a-z0-9-]+\.glb$/)
  assert.equal(clip.path.split('/')[0].toLowerCase(),clip.theme)
  assert.equal(clip.actors,entries[i].partner?2:1)
  assert.equal(clip.partner,entries[i].partner?.role)
  assert.equal(clip.sharedProp,entries[i].partner?.radio?'FieldRadio':undefined)
  assert.equal(clip.prop,entries[i].prop?.id)
  assert.equal(clip.propRoot,entries[i].prop?.create().name)
  assert.deepEqual(clip.propNodes,entries[i].prop?.tracks.map(t=>t.name))
  for (const key of ['code','id','path']) assert.ok(csv[i+1].includes('"'+clip[key]+'"'))
  if(!paths.has(clip.path))paths.set(clip.path,[])
  paths.get(clip.path).push(clip)
}
assert.deepEqual(Object.keys(animations).sort(),[...paths.keys(),'motions.csv','motions.json','README.txt'].sort())
let keys=0,infos=0
const motionData=new Set()
for (const [name,expected] of paths) {
  const bytes=animations[name]
  const {issues}=await validator.validateBytes(bytes)
  assert.equal(issues.numErrors+issues.numWarnings,0,name)
  infos+=issues.numInfos
  const length=new DataView(bytes.buffer,bytes.byteOffset).getUint32(12,true)
  const glb=JSON.parse(strFromU8(bytes.subarray(20,20+length)))
  const binary=bytes.subarray(28+length)
  assert.equal(glb.skins.length,expected[0].actors)
  for(const skin of glb.skins) assert.equal(skin.joints.length,19)
  if(expected[0].actors===2){
    for(const [index,name] of ['RangerRig','PartnerRig'].entries()){
      const parent=glb.nodes.find(n=>n.name===name)
      assert.ok(parent?.children.includes(glb.skins[index].joints[0]),name)
    }
  }
  assert.deepEqual(glb.animations.map(a=>a.name),expected.map(c=>c.id))
  assert.deepEqual(glb.scenes[glb.scene].extras.generatorModels,modelsIn(expected),name)
  for(const [i,animation] of glb.animations.entries()){
    const clip=expected[i]
    assert.equal(animation.extras.modelKey,clip.modelKey,clip.id)
    assert.equal(animation.extras.mannequin,clip.mannequin,clip.id)
    assert.equal(glb.nodes.some(n=>n.name==='Mannequin'),!!clip.mannequin,clip.id)
    if(clip.sharedProp) assert.ok(animation.channels.some(c=>glb.nodes[c.target.node].name===clip.sharedProp))
    if(clip.propRoot)assert.ok(glb.nodes.some(n=>n.name===clip.propRoot),clip.code)
    for(const node of clip.propNodes??[])assert.ok(
      animation.channels.some(c=>glb.nodes[c.target.node].name===node),clip.code+' '+node)
    if(clip.code==='W032')assert.ok(animation.channels.some(c=>c.target.path==='weights'))
    const input=glb.accessors[animation.samplers[0].input]
    assert.ok(Math.abs(input.max[0]-clip.duration)<1e-5)
    keys+=input.count
    const hash=createHash('sha256')
    for(const channel of animation.channels){
      const sampler=animation.samplers[channel.sampler]
      const accessor=glb.accessors[sampler.output]
      const view=glb.bufferViews[accessor.bufferView]
      const start=(view.byteOffset??0)+(accessor.byteOffset??0)
      const size={SCALAR:4,VEC3:12,VEC4:16}[accessor.type]
      assert.ok(size&&accessor.componentType===5126&&!view.byteStride)
      hash.update(binary.subarray(start,start+accessor.count*size))
    }
    const key=hash.digest('hex')
    assert.ok(!motionData.has(key),'Duplicate sampled transforms '+clip.code)
    motionData.add(key)
  }
}
console.log({webFiles:names.length,glbs:paths.size,keys,infos,uniqueTracks:motionData.size})
for(const theme of themeList){
  const list=clips.filter(m=>theme==='all'||m.theme===theme)
  console.log(theme,{groups:new Set(list.map(m=>m.group)).size,total:list.length,
    loops:list.filter(m=>m.loop).length,seconds:+list.reduce((sum,c)=>sum+c.duration,0).toFixed(3)})
}
