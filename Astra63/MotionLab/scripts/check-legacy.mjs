// Verify the original delivery against its recorded digests. Compare actual
// animation inputs and outputs by node name, unaffected by new GLB groupings.
import {readFileSync} from 'node:fs'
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
const a=library(source),b=library(readFileSync('MotionLab-v'+version+'-animations.zip'))
let tracks=0,fantasy=0
for(const {code} of a.manifest.clips){
  const prev=a.motion(code),next=b.motion(code)
  for(const key of ['code','id','title','en','group','label','weapon','theme','duration','loop','markers','effects','shots','tags'])
    assert.deepEqual(next.record[key],prev.record[key],code+' '+key)
  // The CPR performer now reaches a real second chest and has a new pose.
  if(code==='W032')continue
  for(const [name,digest] of Object.entries(prev.channels)){
    assert.deepEqual(next.channels[name],digest,code+' '+name)
    tracks++
  }
  if(code.startsWith('M'))fantasy++
}
const originalFiles=Object.keys(a.files).filter(name=>name.startsWith('Fantasy/'))
const exact=originalFiles.filter(name=>hash(a.files[name])===hash(b.files[name]))
assert.equal(exact.length,originalFiles.length,'A fantasy file changed')
assert.equal(fantasy,256)
assert.equal(a.manifest.clips.length,288)
assert.equal(b.manifest.clips.length,384)
console.log({originalArchives:2,metadata:a.manifest.clips.length,unchangedFantasy:fantasy,
  identicalFantasyFiles:exact.length,totalFantasyFiles:originalFiles.length,unchangedLeads:31,tracks})
