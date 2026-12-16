import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Path} from 'three'
import {heading,pinPosition} from '../src/ui.js'
import {art,artBases} from '../src/sculptures/plan.js'
import {sculptures} from '../src/sculptures/index.js'
import {newTour,travel,tick} from '../src/tour.js'
import {airLimit,barrier} from '../src/streets.js'
import {buildings,surfaceAt} from '../src/roofPlan.js'
import {tracePaths} from '../src/gardenPlan.js'

test('compass follows the camera with north along -Z, including wraparound',()=>{
 const names=['북','북동','동','남동','남','남서','서','북서']
 for(let i=-24;i<25;i++){
  const j=(i+24)%8
  assert.deepEqual(heading(-i*Math.PI/4),[names[j],j*45])
 }
 assert.deepEqual(heading(.0001),['북',0])
})

test('all sculpture models have complete finite meshes and ground contact',()=>{
 const root=new Group()
 sculptures(root,()=>{})
 assert.equal(root.children.length,10)
 for(const g of root.children){
  const box=new Box3().setFromObject(g)
  assert(Math.abs(box.min.y)<.1&&box.max.y>.5,g.name)
  assert(g.children.length<=3,g.name)
  for(const mesh of g.children){
   const {index,attributes:{position,normal,color}}=mesh.geometry
   assert(mesh.material)
   assert(index.count>0&&index.count%3===0&&index.array.every(n=>n<position.count))
   assert([position,normal,color].every(a=>a.count===position.count&&a.array.every(Number.isFinite)),g.name)
  }
 }
 for(const [x,z] of artBases)assert.equal(barrier(x,z),'prop')
})

test('the artwork route has clear desktop and portrait viewing positions',()=>{
 const s=newTour(),pins=[]
 for(const [i,{name,roof,x,z}] of art.entries()){
  const [px,pz]=pinPosition(i,true)
  assert(px>4&&px<96&&pz>3&&pz<97,name)
  for(const [u,v] of pins)assert(Math.hypot((px-u)*11.9,(pz-v)*14.6)>98,name)
  pins.push([px,pz])
  for(const aspect of [1.5,.462,.4]){
   travel(s,i,true,aspect)
   tick(s,1/60)
   assert.equal(s.art,i,name)
   assert.equal(s.onRoof,!!roof)
   assert(s.grounded&&!airLimit(s.x,s.z))
   assert(Math.abs((s.x-x)*Math.cos(s.yaw)-(s.z-z)*Math.sin(s.yaw))<.001)
   if(roof)assert.equal(surfaceAt(s.x,s.z,s.level).h,s.level)
   else assert.equal(barrier(s.x,s.z),'',name)
  }
 }
 travel(s,0)
 assert.equal(s.art,-1)
})

test('Hanwha garden routes stay on the roof and avoid the equipment and tree trunks',()=>{
 const {h}=buildings.find(b=>b.site==='hanwha')
 const track=tracePaths(new Path())
 for(const curve of track.curves){
  for(const {x,y:z} of curve.getSpacedPoints(Math.ceil(curve.getLength()/.15))){
   const level=surfaceAt(x,z,h)?.h
   assert(level>=h&&level<=h+.45,[x,z,level].join(','))
  }
 }
 const s=newTour()
 travel(s,0,true)
 const start=s.z
 for(let i=0;i<150;i++)tick(s,1/60,{f:1})
 assert(s.z<start-8&&s.onRoof&&s.art===0)
 travel(s,1,true)
 assert(!s.onRoof&&s.level===0)
})
