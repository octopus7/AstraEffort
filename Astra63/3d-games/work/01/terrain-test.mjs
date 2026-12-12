import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {Vector3,Triangle} from 'three'
import {formations} from './src/formations.js'
import {sampleRow,bands,groundY} from './src/surface.js'
import {length} from './src/physics.js'

const out={triangleCount:0,maxVertices:0,bytes:0,normals:0,prismVertices:0,roots:0,maxRootError:0,sectionCounts:[0,0,0,0],maxAnchorError:0,minOutcropMargin:Infinity,counts:{}}
const vertex=({x,y,z})=>new Vector3(x,y,z)
for(let i=-100;i<=length+100;i+=100){
  const {positions,colors,normals,indices}=formations(i,undefined,(type,s,r,data)=>{
    out.counts[type]=(out.counts[type]||0)+1
    if(type==='outcrop'){
      out.minOutcropMargin=Math.min(out.minOutcropMargin,r)
      assert(r>=13.5)
    }
    if(type!=='cluster')return
    if(s>=0&&s<length)out.sectionCounts[Math.floor(s/800)]++
    const {p,d}=data,y=Math.floor(s/2)*2
    for(const {base:[x,y,z],apex,radius} of data.shards){
      const h=groundY(x,z,s,d)??groundY(x,z,s-4,d)??groundY(x,z,s+4,d)
      const delta=Math.abs(y-h)
      assert(delta<1e-8,'root off terrain at '+[s,d,x,y,z,h])
      assert(apex.every(Number.isFinite)&&apex[1]>y&&radius>0)
      out.maxRootError=Math.max(out.maxRootError,delta)
      out.roots++
    }
    const k=bands.findIndex(b=>b>=d)
    const [a,b]=sampleRow(y).slice(k-1,k+1).map(vertex)
    const [c,e]=sampleRow(y+2).slice(k-1,k+1).map(vertex)
    const anchor=new Vector3(...p)
    const err=Math.min(...[new Triangle(a,b,e),new Triangle(a,e,c)].map(triangle=>triangle.closestPointToPoint(anchor,new Vector3()).distanceTo(anchor)))
    out.maxAnchorError=Math.max(out.maxAnchorError,err)
    assert(err<1e-8)
  })
  assert(positions.every(Number.isFinite))
  assert.equal(colors.length,positions.length)
  assert.equal(normals.length,positions.length)
  assert(indices.every(n=>n<positions.length/3))
  assert(positions.length/3<65536)
  out.maxVertices=Math.max(positions.length/3,out.maxVertices)
  out.bytes+=positions.byteLength+colors.byteLength+normals.byteLength+indices.byteLength
  for(let i=0;i<normals.length;i+=3){
    if(normals[i]===127&&normals[i+2]>=64){
      assert([64,111,127].includes(normals[i+2]))
      assert.equal(Math.abs(normals[i+1]),normals[i+2]===127?0:127)
      out.prismVertices++
      continue
    }
    const len=Math.hypot(normals[i],normals[i+1],normals[i+2])/127
    if(!len)continue
    assert(Math.abs(1-len)<.008);out.normals++
  }
  out.triangleCount+=indices.length/3
}
assert(out.sectionCounts.every(v=>v>0))
assert(out.roots>=5*out.counts.cluster&&out.prismVertices>=25*out.roots)
assert.equal(out.prismVertices%25,0)
const folder='review/round-'+(process.argv[2]||'current')
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'/terrain.json',JSON.stringify(out,null,2))
console.log(out)
