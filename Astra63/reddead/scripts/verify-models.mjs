import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const report={}
const decoded=new WeakMap()
async function parse(path){
  const b=fs.readFileSync(path)
  const doc=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  let mesh
  scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
  assert.ok(mesh)
  const {geometry:g,skeleton:s}=mesh
  const stats={sha256:digest(b),bytes:b.length,extensions:doc.extensionsRequired||[],vertices:g.attributes.position.count,
    triangles:g.index.count/3,bones:s.bones.map(b=>b.name),attributes:{}}
  for(const [key,a] of Object.entries({...g.attributes,index:g.index})){
    const buffer=Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)
    stats.attributes[key]=digest(buffer)
    assert.ok(a.array.every(Number.isFinite))
  }
  const {skinIndex:links,skinWeight:weight,uv}=g.attributes
  const regions=new Set()
  let error=0
  for(let i=0;i<weight.count;i++){
    let sum=0
    for(let j=0;j<4;j++){
      sum+=weight.getComponent(i,j)
      assert.ok(links.getComponent(i,j)<s.bones.length)
    }
    error=Math.max(error,Math.abs(1-sum))
    regions.add(Math.floor(16*(path.includes('horse')?uv.getX(i):uv.getY(i))+.0001))
  }
  stats.regions=[...regions].sort((a,b)=>a-b)
  stats.maxWeightError=error
  decoded.set(stats,g)
  assert.ok(error<1.e-5)
  return stats
}
for(const name of ['horse','person']){
  const packed=await parse('public/models/'+name+'.glb')
  assert.ok(packed.extensions.includes('EXT_meshopt_compression'))
  const path='.cache/uncompressed/'+name+'.glb'
  const raw=fs.existsSync(path)?await parse(path):null
  console.log(name,raw?.bytes,'->',packed.bytes,packed.vertices,packed.triangles,packed.bones.length,packed.regions)
  if(raw){
    assert.deepEqual(packed.bones,raw.bones)
    for(const key of ['uv','color','skinIndex','skinWeight'])assert.equal(packed.attributes[key],raw.attributes[key])
    const before=decoded.get(raw),after=decoded.get(packed)
    for(const key of ['position','normal']){
      const a=before.attributes[key].array,b=after.attributes[key].array
      let max=0,sum=0
      assert.equal(a.length,b.length)
      for(let i=0;i<a.length;i+=3){
        const delta=Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2])
        max=Math.max(max,delta)
        sum+=delta
      }
      packed[key+'Error']={max,mean:sum/(a.length/3)}
      console.log(key,packed[key+'Error'])
    }
    const a=before.index.array,b=after.index.array
    let misoriented=0
    assert.equal(a.length,b.length)
    for(let i=0;i<a.length;i+=3){
      const cyclic=[0,1,2].some(j=>a[i]===b[i+j]&&a[i+1]===b[i+((j+1)%3)]&&a[i+2]===b[i+((j+2)%3)])
      if(!cyclic)misoriented++
    }
    packed.changedTriangles=misoriented
    console.log('triangle changes',misoriented)
    assert.equal(misoriented,0)
    assert.equal(packed.positionError.max,0)
    assert.equal(packed.normalError.max,0)
    assert.ok(packed.bytes<raw.bytes)
  }
  report[name]={packed,raw,verified:!!raw}
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2))
