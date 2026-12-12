import {skyRays,rayShadow} from './src/rays.js'
import {formations} from './src/formations.js'
import {carState,road,drive} from './src/physics.js'
import {Vector3} from 'three'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// At 30 Hz compare deformed wing and tail vertices to a conservative
// 2 m height grid of the triangle bounds around the crystal valley.
const field=new Map()
const hash=(x,z)=>x+z*5000
for(let start=800;start<=1500;start+=100){
  const {positions:p,indices}=formations(start)
  for(let i=0;i<indices.length;i+=3){
    const box=d=>[p[3*indices[i]+d],p[3*indices[i+1]+d],p[3*indices[i+2]+d]]
    const low=d=>Math.floor(Math.min(...box(d))/2)
    const high=d=>Math.floor(Math.max(...box(d))/2)
    const top=Math.max(...box(1))
    for(let x=low(0);x<=high(0);x++)for(let z=low(2);z<=high(2);z++){
      const k=hash(x,z)
      field.set(k,Math.max(field.get(k)??-100,top))
    }
  }
}
const {group,sample,update}=skyRays(),first=group.children[0]
const points=new Map(),v=new Vector3()
const attr=first.geometry.getAttribute('position')
for(let i=0;i<attr.count;i++){
  const xyz=v.fromBufferAttribute(attr,i).toArray()
  points.set(xyz.toString(),xyz)
}
assert.equal(group.children.length,3)
assert(group.children.every(o=>o.geometry===first.geometry&&o.material===first.material))
const frames=[],stats={utc:new Date().toISOString(),uniqueVertices:points.size,triangles:attr.count/3,instances:3,checked:0,overLand:0,clearance:Infinity,low:Infinity}
const c={s:950,x:0,t:10}
sample(c)
for(let n=0;n/30<12.42;n++){
  c.t=10+n/30
  update(c);group.updateMatrixWorld()
  assert(group.visible)
  const time=first.material.uniforms.clock.value
  for(const mesh of group.children){
    const size=mesh.scale.x
    const a=time*(3.15-.73*size)+size*6.4
    for(const [x,y,z] of points.values()){
      const u=Math.abs(x)/21,b=Math.max(0,z-8)
      v.set(x+b*.082*Math.cos(a-b*.29),y+u*u*(1+7*Math.sin(a-u*2.2-z*.065))+b*.123*Math.sin(a-b*.31+x*.19),z)
      v.applyMatrix4(mesh.matrixWorld)
      const ceiling=field.get(hash(Math.floor(v.x/2),Math.floor(v.z/2)))
      stats.checked++
      stats.low=Math.min(stats.low,v.y)
      if(ceiling!=null){
        stats.overLand++
        if(v.y-ceiling<stats.clearance){
          stats.clearance=v.y-ceiling;stats.nearest={t:time,position:v.toArray(),ceiling}
        }
      }
    }
  }
}
update(carState());assert(!group.visible)
const play=()=>{
  const car=carState(),keys={up:1,down:0,left:0,right:0,hand:0}
  sample(car);update(car)
  const samples=[]
  for(let i=0;car.s<1500&&i<6000;i++){
    if(i>=5&&(i-5)%12===0){
      const r=road(car.s+3+car.v*.13).a-road(car.s-3+car.v*.13).a
      const desired=r*car.v*car.v*.39/6-1.8*car.x-.23*car.vx
      keys.left=+(desired< -5);keys.right=+(desired>5)
    }
    drive(car,keys,1/120);sample(car)
    const shade=update(car)
    if(shade>.001)samples.push([car.t,car.s,shade,...rayShadow.toArray()])
  }
  assert(!group.visible)
  return samples
}
const shade=play()
assert.deepEqual(play(),shade)
stats.shadow={start:shade[0]?.[0],end:shade.at(-1)?.[0],max:Math.max(...shade.map(p=>p[2])),ticks:shade.length,repeatable:true}
console.log(stats)
assert(stats.clearance>0&&stats.shadow.max>.6)
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/rays.json',JSON.stringify(stats,null,2))
