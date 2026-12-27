import test from 'node:test'
import assert from 'node:assert/strict'
import {roofStops,nearbyRoof} from '../src/roofVisits.js'
import {newTour,travel,tick,drink} from '../src/tour.js'
import {surfaceAt} from '../src/roofPlan.js'
import {airLimit,barrier} from '../src/streets.js'
import {pinPosition} from '../src/ui.js'
import {farm} from '../src/roofEast.js'

test('the 12 elevated stops are selectable, framed on solid floors and walkable',()=>{
 const s=newTour(),points=[]
 assert.equal(roofStops.length,12)
 drink(s)
 for(const [i,[name,x,z,,,area,,level]] of roofStops.entries()){
  const [u,v]=pinPosition(i,'roof')
  assert(u>4&&u<96&&v>3&&v<97,name)
  for(const [a,b] of points)assert(Math.hypot((a-u)*11.9,(b-v)*14.6)>98,name)
  points.push([u,v])
  for(const aspect of [1.78,.46]){
   travel(s,i,'roof',aspect)
   assert(s.powered&&s.onRoof&&s.grounded&&!s.line&&area)
   assert.equal(s.art,-1)
   assert.equal(s.roof,i)
   assert.equal(surfaceAt(x,z,level)?.h,s.level,name)
   assert(!airLimit(x,z,s.level))
   for(let j=0;j<48;j++)tick(s,1/60,{f:1})
   assert(Math.hypot(s.x-x,s.z-z)>2.5&&s.grounded&&s.onRoof,name)
   assert.equal(s.roof,i,name)
  }
 }
 travel(s,0,true)
 assert(s.roof<0&&s.art===0)
 travel(s,0)
 assert(s.roof<0&&s.art<0&&!s.onRoof)
})

test('the southern terraces only extend travel above their own elevated slabs',()=>{
 for(const [x,z] of [[55,285],[-122,151]]){
  const y=surfaceAt(x,z,90).h
  assert.equal(airLimit(x,z,y),'')
  assert.equal(airLimit(x,z,y-1),'edge')
  assert.equal(barrier(x,z),'edge')
 }
 for(const [x,z] of [[-26,177],[124,192],[-130,180],[55,309]])assert.equal(airLimit(x,z,91),'edge')
 assert.equal(airLimit(150,-767,90),'closed')
})

test('the two Kakao terraces, library court and café are below the high roofs',()=>{
 const near=(a,b)=>assert(Math.abs(a-b)<.01,a+' vs '+b)
 near(surfaceAt(-61.65,-93.72,13.3).h,13.3)
 near(surfaceAt(-85,-79.4,17.16).h,17.16)
 near(surfaceAt(-85,-79.4,37).h,36.18)
 near(surfaceAt(-85,-79.4,63).h,60.8)
 near(surfaceAt(-256.9,-513.79,90).h,46.15)
 near(surfaceAt(-54.12,-325.21,90).h,28.4)
 assert.equal(farm.length,21)
 for(const [x,y,z] of farm)assert(surfaceAt(x,z,y).h>y)
 // High roofs across a street from Nexon and beside the farm have no stops.
 for(const [x,z] of [[-730.25,-724.75],[45,-840]]){
  assert.equal(nearbyRoof({x,z,onRoof:true,level:surfaceAt(x,z,80).h}),-1)
 }
})

test('a web flight from each elevated stop lands without crossing an edge',()=>{
 const s=newTour()
 drink(s)
 for(const [i,[name]] of roofStops.entries())for(let j=0;j<12;j++){
  travel(s,i,'roof')
  s.yaw=j*Math.PI/6
  for(let n=0;n<840;n++){
   tick(s,1/60,{fire:n<210})
   assert(!airLimit(s.x,s.z,s.level),name)
  }
  assert(s.grounded,name)
  if(s.onRoof)assert.equal(s.level,surfaceAt(s.x,s.z,s.level)?.h,name)
  else assert.equal(barrier(s.x,s.z,s.bus,s.level),'',name)
 }
})
