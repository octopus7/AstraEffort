import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {zone,rollingStock} from './src/patina.js'

const train=makeTrain(),engine=train.cars[0]
const meshes=engine.children.filter(c=>c.material===rollingStock)
const pieces=k=>meshes.filter(m=>m.geometry.attributes.surface.getW(0)===k)
const body=meshes[0],{position:p,normal:n,surface:f}=body.geometry.attributes
const newGeometry=new T.BufferGeometry()
newGeometry.setAttribute('position',p)
newGeometry.setIndex(Array.from(body.geometry.index.array).filter(i=>f.getW(i)===zone.STEP))
const assembly=new T.Mesh(newGeometry,rollingStock)
const sides=[-1,1],kinds=new Set(),points=new T.Vector3()
let vertices=0,minZ=Infinity,maxX=-Infinity,laths=0,gaps=0,posts=0,grips=0
for(let i=0;i<p.count;i++)if(f.getW(i)===zone.STEP){
  vertices++
  kinds.add(f.getZ(i))
  assert(Math.abs(points.fromBufferAttribute(n,i).length()-1)<1e-6)
  if(p.getY(i)<1.7){
    minZ=Math.min(minZ,Math.abs(p.getZ(i)))
    maxX=Math.max(maxX,p.getX(i))
  }
}
assert.deepEqual(kinds,new Set([1,3,4,5]))
const ray=(a,d,far)=>new T.Raycaster(new T.Vector3(...a),new T.Vector3(...d),0,far).intersectObject(assembly,false)
for(const side of sides){
  const fromSide=(x,y)=>ray([x,y,side*1.5],[0,0,-side],.6)
  // The boot crosses five solid ribs separated by four clear openings.
  for(let j=0;j<3;j++){
    const h=1.364-j*.29
    for(let i=0;i<9;i++){
      const hit=ray([-3.346+(i-4)*.0335,h+.105,side*(1.141+j*.032)],[0,-1,0],.205)
      if(i%2){assert.equal(hit.length,0);gaps++}
      else {assert.equal(f.getZ(hit[0].face.a),1);laths++}
    }
    const lip=fromSide(-3.346,h+.027)[0]
    assert.equal(f.getZ(lip.face.a),4)
    assert(Math.abs(Math.abs(lip.point.z)-(1.308+.032*j))<.002)
  }
  // Sample the supporting straps across both open intervals and into the sill.
  for(const end of sides){
    for(const y of [.92,1.22,1.513])assert(fromSide(-3.346+end*.204,y).length)
    posts++
  }
  for(const y of [2.1,2.67,3.22]){
    const hits=fromSide(-3.568,y)
    assert.equal(f.getZ(hits[0].face.a),3)
    assert(Math.abs(hits[0].point.z)>1.34)
  }
  for(const y of [1.91,3.45]){
    const hits=fromSide(-3.568,y+.06)
    assert(hits.some(t=>f.getZ(t.face.a)===1))
    assert(hits.some(t=>f.getZ(t.face.a)===5))
  }
  grips++
}
// Split just above the top tread. At a crossing, include the interpolated
// point in both bounds. Over each face the extrema lie at these vertices.
const split=1.41
let lowerZ=Infinity,upperZ=Infinity,lowerX=-Infinity,upperWheel=0
const include=(x,y,z)=>{
  if(y<=split){lowerZ=Math.min(lowerZ,Math.abs(z));lowerX=Math.max(lowerX,x)}
  if(y>=split)upperZ=Math.min(upperZ,Math.abs(z))
}
const faces=newGeometry.index.array
for(let k=0;k<faces.length;k+=3)for(let j=0;j<3;j++){
  const i=faces[k+j],other=faces[k+(j+1)%3]
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),end=p.getY(other)
  include(x,y,z)
  if((y-split)*(end-split)<0){
    const t=(split-y)/(end-y)
    include(x+t*(p.getX(other)-x),split,z+t*(p.getZ(other)-z))
  }
}
// Every point on a wheel triangle stays within its greatest vertex radius
// throughout rotation about Z, and rotation preserves the axial coordinate.
const rear=pieces(zone.DRIVER).find(m=>m.position.x< -2)
const w=rear.geometry.attributes.position,ids=rear.geometry.index.array
let outer=0
for(let k=0;k<ids.length;k+=3){
  let r=0,z=0
  for(let j=0;j<3;j++){
    const i=ids[k+j]
    r=Math.max(r,Math.hypot(w.getX(i),w.getY(i)))
    z=Math.max(z,Math.abs(w.getZ(i)))
  }
  outer=Math.max(outer,z)
  if(rear.position.y+r>=split)upperWheel=Math.max(upperWheel,z)
}
const driverZ=Math.min(lowerZ-outer,upperZ-upperWheel)
assert(minZ>outer)
assert(driverZ>.15)
// Sample both coupling rods around a full turn using their actual transforms.
const rods=pieces(zone.LINK)
assert.equal(rods.length,2)
for(const m of rods)m.geometry.computeBoundingBox()
let rodMin=Infinity,rodHigh=-Infinity
const phases=128
for(let i=0;i<phases;i++){
  train.update(0,2*Math.PI*.756*i/phases,null,0)
  for(const m of rods){
    m.updateMatrix()
    const bounds=m.geometry.boundingBox.clone().applyMatrix4(m.matrix)
    rodMin=Math.min(rodMin,bounds.min.x);rodHigh=Math.max(rodHigh,bounds.max.y)
  }
}
const rodX=rodMin-lowerX
assert(rodHigh<split&&rodMin>maxX)
assert(rodX>.09)
console.log({vertices,triangles:newGeometry.index.count/3,laths,gaps,posts,grips,phases,
  wholeBounds:[minZ-outer,rodMin-maxX],split,rodHigh,driverZ,rodX})
