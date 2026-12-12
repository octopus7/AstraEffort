import {Vector3,Ray} from 'three'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {formations} from './src/formations.js'
import {arches} from './src/arches.js'
import {sunCamera,moveSun,sunSize,sunUniforms} from './src/solar.js'
import {onGround} from './src/surface.js'

const camera=sunCamera()
const report={utc:new Date().toISOString(),width:27,spacing:.5,results:[]}
for(const arch of arches){
  let range
  const mesh=formations(Math.floor(arch.s/100)*100,undefined,(kind,s,_,data)=>{
    if(kind==='arch'&&s===arch.s)range=data
  })
  const {first,shellEnd,last}=range
  const triangles=[],point=new Vector3(),ray=new Ray(new Vector3(),new Vector3(0,1,0))
  const v=i=>new Vector3().fromArray(mesh.positions,3*mesh.indices[i])
  for(let i=first;i<last;i+=3)triangles.push([v(i),v(i+1),v(i+2)])
  const result={station:arch.s,archTriangles:(shellEnd-first)/3,withFootings:triangles.length,rays:0,hits:0,minClearanceM:Infinity,worstGridShift:0}
  // Sample from just below the road to catch even a foot standing on it.
  // The tested strip extends beyond the vehicle side limit and rails.
  for(let d=-13.5;d<=13.5;d+=.5){
    let hits=0
    for(let s=arch.s-24;s<=arch.s+24;s+=.5){
      const [x,y,z]=onGround(s,d)
      ray.origin.set(x,y-1,z)
      result.rays++
      let low=Infinity
      for(const [a,b,c] of triangles){
        if(ray.intersectTriangle(a,b,c,false,point))low=Math.min(low,point.y-y)
      }
      if(!Number.isFinite(low))continue
      hits++;result.hits++
      if(low<result.minClearanceM){result.minClearanceM=low;result.at={s,d}}
      assert(low>9,'Clearance '+low+' at '+s+' / '+d)
    }
    assert(hits>0)
    // Recentring must not change the fractional texel location of a
    // stationary point. Test the two adjacent windows at each arch.
    const p=new Vector3(...onGround(arch.s,d))
    const station=Math.floor(arch.s/32)*32+48
    moveSun(camera,station-32)
    const prev=p.clone().applyMatrix4(sunUniforms.sunMatrix.value)
    moveSun(camera,station)
    const now=p.clone().applyMatrix4(sunUniforms.sunMatrix.value)
    for(const k of ['x','y']){
      assert(Math.abs(prev[k])<.76&&Math.abs(now[k])<.76)
      const delta=(prev[k]-now[k])*.5*sunSize
      const err=Math.abs(delta-Math.round(delta))
      assert(err<1e-7,'shadow grid changed phase')
      result.worstGridShift=Math.max(result.worstGridShift,err)
    }
  }
  report.results.push(result)
}
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/arches.json',JSON.stringify(report,null,2))
console.log(report)
