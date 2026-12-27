// Verify the original delivery against its recorded digests. Compare actual
// animation inputs and outputs by node name, unaffected by new GLB groupings.
import {existsSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {unzipSync,strFromU8} from 'fflate'
import assert from 'node:assert/strict'

const {version}=JSON.parse(readFileSync('package.json','utf8'))
const web=readFileSync('MotionLab-v1.0.0-web.zip')
const source=readFileSync('MotionLab-v1.0.0-animations.zip')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
assert.equal(hash(web),'2d38d829e060aab51b45caf1d78c409effe2c1bbc2149426568e887ec880c816')
assert.equal(hash(source),'28785ec4c7c43f1d64c405c3d5c4ed9e8c090a567edba693b4ffe07aaa01fdbc')

function library(bytes){
  const files=unzipSync(bytes)
  const manifest=JSON.parse(strFromU8(files['motions.json']))
  const cache=new Map()
  function motion(code){
    const record=manifest.clips.find(c=>c.code===code)
    const data=files[record.path]
    if(!cache.has(record.path)){
      const length=new DataView(data.buffer,data.byteOffset).getUint32(12,true)
      const json=JSON.parse(strFromU8(data.subarray(20,length+20)))
      const bin=data.subarray(length+28)
      const digest=index=>{
        const a=json.accessors[index],view=json.bufferViews[a.bufferView]
        const off=(view.byteOffset??0)+(a.byteOffset??0)
        const bytes={VEC3:12,VEC4:16,SCALAR:4}[a.type]
        assert.ok(bytes&&a.componentType===5126&&!view.byteStride)
        return hash(bin.subarray(off,off+bytes*a.count))
      }
      cache.set(record.path,new Map(json.animations.map(clip=>[clip.name,
        Object.fromEntries(clip.channels.map(channel=>{
          const node=json.nodes[channel.target.node].name
          const sampler=clip.samplers[channel.sampler]
          return [node+'.'+channel.target.path,[digest(sampler.input),digest(sampler.output)]]
        }))])))
    }
    return {record,channels:cache.get(record.path).get(record.id)}
  }
  return {files,manifest,motion}
}

// 1.2.1 adds only a short code to each animation and a scene-level dictionary.
// Compare the entire binary and every pre-existing JSON field, including extras.
function compareAttributedGlb(before,after,name){
  const split=bytes=>{
    const n=new DataView(bytes.buffer,bytes.byteOffset).getUint32(12,true)
    return [JSON.parse(strFromU8(bytes.subarray(20,20+n))),bytes.subarray(20+n)]
  }
  const [old,bin]=split(before),[glb,next]=split(after)
  const scene=glb.scenes[glb.scene]
  assert.deepEqual(scene.extras.generatorModels,{ast63:'Astra 6.3'},name)
  delete scene.extras.generatorModels
  if(!Object.keys(scene.extras).length)delete scene.extras
  for(const action of glb.animations){
    assert.equal(action.extras.modelKey,'ast63',action.name)
    delete action.extras.modelKey
  }
  assert.deepEqual(glb,old,name)
  assert.equal(hash(next),hash(bin),name)
}
const a=library(source),b=library(readFileSync('MotionLab-v'+version+'-animations.zip'))
// Shared clips keep their original source code and channels even when the GLB
// is split into a new folder for a different skin. Intact groups stay byte-checked.
function legacyRecord(record){
  const {sourceTheme,sharedKind,sharedWith,mannequin,modelKey,...clip}=record
  assert.equal(modelKey,'ast63',record.id)
  if(clip.theme==='shared'){
    assert.ok(sharedKind&&sharedWith.includes(sourceTheme)&&mannequin,record.id)
    clip.path=clip.path.replace(/^Shared\//,sourceTheme==='modern'?'Modern/':'Fantasy/')
  }else assert.equal(clip.theme,sourceTheme,record.id)
  clip.theme=sourceTheme
  return clip
}
const splitFiles=new Set(b.manifest.clips.filter(m=>m.theme==='shared'&&['modern','fantasy'].includes(m.sourceTheme)).map(m=>legacyRecord(m).path))
let tracks=0,fantasy=0
for(const {code} of a.manifest.clips){
  const prev=a.motion(code),next=b.motion(code)
  const original=legacyRecord(next.record)
  for(const key of ['code','id','title','en','group','label','weapon','theme','duration','loop','markers','effects','shots','tags'])
    assert.deepEqual(original[key],prev.record[key],code+' '+key)
  // The CPR performer now reaches a real second chest and has a new pose.
  if(code==='W032')continue
  for(const [name,digest] of Object.entries(prev.channels)){
    assert.deepEqual(next.channels[name],digest,code+' '+name)
    tracks++
  }
  if(code.startsWith('M'))fantasy++
}
const originalFiles=Object.keys(a.files).filter(name=>name.startsWith('Fantasy/')&&!splitFiles.has(name))
for(const name of originalFiles)compareAttributedGlb(a.files[name],b.files[name],name)
assert.equal(fantasy,256)
assert.equal(a.manifest.clips.length,288)
assert.ok(b.manifest.clips.length>=416)
console.log({originalArchives:2,metadata:a.manifest.clips.length,unchangedFantasy:fantasy,
  unchangedFantasyPayloads:originalFiles.length,unchangedLeads:31,tracks})

// The first two of these archives predate model attribution.
for(const [release,digest,count,expectedFiles] of [
  ['1.1.0','9d728add371f1af8cdcfe44cc9699f4b3e25f7b565b8bdad88a1cad3d0441145',384,62],
  ['1.2.0','2b7550856f27f996d440b90315290323d36711f43a0e406118e8a9c7ce1c7a9d',416,72],
  ['1.2.1','9acde6289050d8b625f4b84fafd255a012cfd7c9b280a4869bc7f1625ea86c5d',416,72]
]){
  const previous='MotionLab-v'+release+'-animations.zip'
  if(!existsSync(previous)){console.log('Skipped optional comparison. Missing',previous);continue}
  const data=readFileSync(previous)
  assert.equal(hash(data),digest)
  const {manifest,files,motion}=library(data)
  assert.equal(manifest.clips.length,count)
  for(const [i,original] of manifest.clips.entries()){
    const {modelKey,...old}=original
    const clip=b.manifest.clips[i]
    if(modelKey!==undefined)assert.equal(clip.modelKey,modelKey,original.id)
    assert.deepEqual(legacyRecord(clip),old,original.id)
    assert.deepEqual(b.motion(old.code).channels,motion(old.code).channels,original.id)
  }
  const glbs=Object.keys(files).filter(name=>name.endsWith('.glb'))
  assert.equal(glbs.length,expectedFiles)
  const intact=glbs.filter(name=>!splitFiles.has(name))
  for(const name of intact){
    if(release==='1.2.1')assert.equal(hash(files[name]),hash(b.files[name]),name)
    else compareAttributedGlb(files[name],b.files[name],name)
  }
  console.log({previous,unchangedClips:count,unchangedBinaryPayloads:intact.length})
}
