import {Ray,Vector3,Euler} from 'three'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {carState,drive,road,length,rng} from './src/physics.js'
import {createRide,track,axle} from './src/ride.js'
import {sampleRow,bands} from './src/surface.js'

// Independent downward rays over the Float32 mesh used by WebGL. Use the
// same local contact coordinates on the previous single plane and on new hubs.
const cache=new Map(),hit=new Vector3(),ray=new Ray(new Vector3(),new Vector3(0,-1,0))
function row(s){
  if(!cache.has(s))cache.set(s,sampleRow(s).map(p=>new Vector3(Math.fround(p.x),Math.fround(p.y),Math.fround(p.z))))
  return cache.get(s)
}
function meshY(x,z,s){
  ray.origin.set(x,50,z)
  const start=Math.floor(s/2)*2
  for(let i=start-4;i<=start+4;i+=2){
    const p=row(i),q=row(i+2)
    for(let j=1;j<bands.length;j++){
      if(ray.intersectTriangle(p[j-1],p[j],q[j],false,hit)||
        ray.intersectTriangle(p[j-1],q[j],q[j-1],false,hit))return hit.y
    }
  }
  throw Error('Vertical ray missed the road at '+s)
}
const ride=createRide(),c=carState(),random=rng(5029),old=new Vector3()
const result={utc:new Date().toISOString(),samples:0,distances:[-9.15,-6.4,0,6.4,9.15],sweepMaxRadians:.72,old:[],current:[]}
for(const d of result.distances){
  for(let s=0;s<=length;s+=2){
    c.s=s;c.x=d;c.yaw=(random()-.5)*1.44
    ride.sample(c,0)
    const p=ride.path
    const oldAngle=new Euler(Math.atan(p.grade)*Math.cos(c.yaw),-ride.angle,Math.sin(c.yaw)*p.grade,'YXZ')
    for(let i=0;i<4;i++){
      old.set(i<2?-track:track,0,i%2?axle:-axle).applyEuler(oldAngle)
      result.old.push(Math.abs(p.y+old.y-meshY(p.x+old.x,p.z+old.z,c.s)))
      const [x,y,z]=ride.feet[i]
      result.current.push(Math.abs(y-meshY(x,z,c.s)))
      result.samples++
      // The midpoint between both edges of a skid mark follows the axle.
      if(i%2){
        const a=ride.point((i<2?-track:track)-.32,axle,[])
        const b=ride.point((i<2?-track:track)+.32,axle,[])
        assert(Math.abs(a[0]+b[0]-2*x)+Math.abs(a[2]+b[2]-2*z)<1e-8)
      }
    }
  }
}
for(const k of ['old','current']){
  const v=result[k].sort((a,b)=>a-b)
  result[k]={meanMeters:v.reduce((a,b)=>a+b,0)/v.length,p95Meters:v[Math.floor(v.length*.95)],maxMeters:v.at(-1)}
}
assert(result.current.maxMeters<.0003)
const test=carState(),keys={up:1,left:0,right:0,down:0,hand:0}
ride.sample(test,0)
const dt=1/120
let min=0,max=0
for(let i=0;i<11520&&test.s<length;i++){
  if(i%12===0){
    const r=road(test.s+3+test.v*.13).a-road(test.s-3+test.v*.13).a
    const desired=r*test.v*test.v*.39/6-1.8*test.x-.23*test.vx
    keys.left=+(desired< -5);keys.right=+(desired>5)
  }
  drive(test,keys,dt)
  ride.sample(test,dt)
  min=Math.min(min,ride.heave);max=Math.max(max,ride.heave)
  assert([ride.base,ride.roll,ride.pitch,ride.heave,ride.spin,ride.rear].every(Number.isFinite))
}
assert.equal(test.s,length)
assert(min<-.001&&max>.001)
result.chassisTravelMeters={min,max}
const reset=carState()
ride.sample(reset,0)
assert.deepEqual([ride.heave,ride.rear,ride.spin],[0,0,0])
result.reset=true
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/ride.json',JSON.stringify(result,null,2))
console.log(result)
