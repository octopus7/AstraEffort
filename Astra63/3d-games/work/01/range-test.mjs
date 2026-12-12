import * as T from 'three'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {ranges} from './src/ranges.js'
import {road,length} from './src/physics.js'

const [beauty,reflected]=ranges(null)
const {position,normal,strata}=beauty.geometry.attributes
assert.equal(reflected.geometry.attributes.position,position)
assert.equal(beauty.layers.mask,1)
assert.equal(reflected.layers.mask,2)
const sets=[[],[],[]],crest=[[],[],[]],v=new T.Vector3()
let maxNormalError=0
for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(normal,i)
  maxNormalError=Math.max(maxNormalError,Math.abs(1-v.length()))
  v.fromBufferAttribute(position,i)
  const band=strata.getY(i)
  sets[band].push(v.clone())
  if(strata.getX(i)===1)crest[band].push(v.clone())
}
assert(maxNormalError<1e-6)
const data=sets.map((points,band)=>{
  let near=Infinity,far=0
  for(let i=0;i<=length;i+=5){
    const p=road(i)
    for(const {x,y,z} of points){
      const d=(x-p.x)**2+(y-p.y)**2+(z-p.z)**2
      near=Math.min(d,near)
      far=Math.max(d,far)
    }
  }
  // Compare the bearing of a stationary crest from two positions.
  const top=crest[band],point=top[top.length/4]
  function bearing(s){
    const p=road(s)
    return Math.atan2(point.z-p.z,point.x-p.x)
  }
  const parallaxDeg=Math.abs(bearing(1610)-bearing(1510))*180/Math.PI
  const y=top.map(p=>p.y)
  return {band,stations:length/5+1,vertices:points.length,crestVertices:top.length,
    minHeight:Math.min(...y),maxHeight:Math.max(...y),nearest:Math.sqrt(near),farthest:Math.sqrt(far),parallaxDeg}
})
const result={utc:new Date().toISOString(),triangles:beauty.geometry.index.count/3,
  probeTriangles:reflected.geometry.index.count/3,maxNormalError,data}
console.log(result)
for(const band of data){
  assert(band.nearest>120&&band.farthest<7200-30)
  assert(band.parallaxDeg>0)
}
assert(data[0].parallaxDeg>data[1].parallaxDeg&&data[1].parallaxDeg>data[2].parallaxDeg)
assert(result.probeTriangles*5===result.triangles)
const folder='review/round-'+(process.argv[2]||'current')
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'/ranges.json',JSON.stringify(result,null,2))
