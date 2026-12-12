import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {castSpoke,balance,plugRadius,tyre} from './src/casting.js'
import {makeTrain} from './src/train.js'
import {zone} from './src/patina.js'

function closed(g){
  const {position,normal}=g.attributes,faces=g.index.array,edges=new Map()
  const p=Array.from({length:position.count},(_,i)=>{
    assert(Math.abs(new Vector3().fromBufferAttribute(normal,i).length()-1)<1e-6)
    return new Vector3().fromBufferAttribute(position,i)
  })
  let volume=0
  for(let i=0;i<faces.length;i+=3){
    const a=p[faces[i]],b=p[faces[i+1]],c=p[faces[i+2]]
    assert(b.clone().sub(a).cross(c.clone().sub(a)).length()>1e-10)
    volume+=a.dot(b.clone().cross(c))/6
    for(let j=0;j<3;j++){
      const x=faces[i+j],y=faces[i+(j+1)%3],key=Math.min(x,y)*p.length+Math.max(x,y)
      const v=edges.get(key)||[]
      v.push(Math.sign(x-y));edges.set(key,v)
    }
  }
  for(const v of edges.values())assert(v.length===2&&v[0]===-v[1])
  assert(volume>0)
  assert.equal(p.length-edges.size+faces.length/3,2)
  return {vertices:p.length,faces:faces.length/3,volume}
}
const spoke=closed(castSpoke),weight=closed(balance)
const train=makeTrain(),engine=train.cars[0]
train.place(0,0)
const axles=engine.children.filter(m=>[.756,.427].includes(m.position.y))
assert.equal(axles.length,5)
const gears=[...new Set(axles.map(m=>m.geometry))]
assert.equal(gears.length,2)
const full=gears.map(g=>g.index),vertices=gears.map(g=>g.attributes.position)
const triangles=()=>axles.reduce((n,m)=>n+m.geometry.index.count/3,0)
const high=triangles()
let minGap=Infinity,railGap=Infinity,plugs=0
const radii=axles.map(({position:{y:r},geometry:g},axle)=>{
  const {position:p,surface}=g.attributes
  let outer=0
  for(let i=0;i<p.count;i++){
    assert.equal(surface.getW(i),r===.756?zone.DRIVER:zone.PILOT_WHEEL)
    outer=Math.max(outer,Math.hypot(p.getX(i),p.getY(i)))
  }
  assert(Math.abs(outer-r-.0265)<1e-6)
  // Interpolate the complete tread over the width of a centred straight rail.
  const section=tyre(r)
  for(let i=0;i<=88;i++){
    const z=.576+i*.001
    const j=section.findIndex(([a])=>a>=z)
    const [a,ra]=section[j-1],[b,rb]=section[j]
    const gap=r+engine.position.y-.044-ra-(rb-ra)*(z-a)/(b-a)
    assert(gap>0&&gap<.003)
    if(i===44)assert(Math.abs(gap-.001)<1e-7)
    railGap=Math.min(railGap,gap)
  }
  if(axle===0)for(const s of [-1,1])for(const t of [-.72,-.36,0,.36,.72]){
    const angle=Math.PI+s*Math.PI/4+t
    const x=plugRadius(t)*Math.cos(angle),y=plugRadius(t)*Math.sin(angle)
    let found=false
    for(let i=0;i<p.count;i++){
      if(surface.getZ(i)===4&&Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-.7795*s)<1e-6)found=true
    }
    assert(found);plugs++
  }
  return outer
})
for(let i=1;i<axles.length;i++){
  const distance=axles[i-1].position.distanceTo(axles[i].position)
  minGap=Math.min(minGap,distance-radii[i]-radii[i-1])
}
assert(minGap>.00499&&minGap<.00501)
train.wheelDetail(24)
const low=triangles(),light=gears.map(g=>g.index)
assert(low<high*.6)
for(const g of gears){
  const v=g.attributes.position.count,idx=g.index.array
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2]
    assert(a<v&&b<v&&c<v&&a!==b&&b!==c&&c!==a)
  }
}
for(let i=0;i<720;i++){
  const miles=i*Math.PI*.756/360
  train.update(1,miles,'grain',12,7,1)
  train.wheelDetail([23,26,31,32,28,25][i%6])
  for(const mesh of axles)assert(Math.abs(mesh.rotation.z*mesh.position.y+miles)<1e-10)
  gears.forEach((g,j)=>{
    assert.equal(g.index,(i%6<3?light:full)[j])
    assert.equal(g.attributes.position,vertices[j])
  })
}
console.log({spoke,weight,minGap,railGap,plugs,high,low,indicesBytes:light.reduce((n,b)=>n+b.array.byteLength,0),phases:720})
