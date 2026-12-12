import * as T from 'three'
import assert from 'node:assert/strict'
import {groundRanges} from './src/land.js'
import {at,height,length} from './src/line.js'

// Every original face must survive exactly once, including winding and shared
// edge vertices. Check camera culling against the unpartitioned surface.
const w=448,h=390
const g=new T.PlaneGeometry(1050,920,w,h).rotateX(-Math.PI/2).translate(0,0,-116)
const {position:p,uv}=g.attributes
for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)))
g.computeVertexNormals()
const attributes=Object.values(g.attributes).map(a=>a.array.slice())
const ids=g.index.array,original=ids.slice()
const select=groundRanges(g),seen=new Uint8Array(w*h)
for(let i=0;i<ids.length;i+=6){
  const j=ids[i],cell=j-Math.floor(j/(w+1))
  assert.equal(seen[cell]++,0)
  for(let k=0;k<6;k++)assert.equal(ids[i+k],original[6*cell+k])
}
assert(seen.every(v=>v===1))
Object.values(g.attributes).forEach((a,k)=>assert.deepEqual(a.array,attributes[k]))
const camera=new T.PerspectiveCamera(36,16/9,.33,900),v=new T.Vector3()
const matrix=new T.Matrix4(),used=new Uint8Array(uv.count)
let angles=0,samples=0,total=0,most=0,draws=0
for(let i=0;i<48;i++){
  const q=at(length*i/48)
  for(const [aspect,fov,dist,tilt] of [[16/9,36,11,.155],[16/9,36,47,.51],[390/844,46,68,.51],[16/9,36,168,1.44]]){
    const yaw=i*.772
    camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix()
    camera.position.set(q.x+Math.sin(yaw)*dist*Math.cos(tilt),2+dist*Math.sin(tilt),q.z+Math.cos(yaw)*dist*Math.cos(tilt))
    camera.lookAt(q.x,2,q.z)
    select(camera)
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    used.fill(0)
    let previous=-1,count=0
    for(const {start,count:n} of g.groups){
      assert(n>0&&start>previous&&start+n<=ids.length)
      previous=start+n
      count+=n/3
      for(let j=start;j<previous;j++)used[ids[j]]=1
    }
    // Independent point-in-clip-space test across all 175,559 vertices.
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(matrix)
      if(Math.abs(v.x)<=1&&Math.abs(v.y)<=1&&Math.abs(v.z)<=1){
        assert.equal(used[j],1)
        samples++
      }
    }
    assert(count>0&&count<ids.length/3)
    total+=count;most=Math.max(count,most);draws+=g.groups.length;angles++
  }
}
console.log({cells:seen.length,faces:ids.length/3,angles,samples,mean:total/angles,most,draws:draws/angles})
