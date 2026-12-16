import test from 'node:test'
import assert from 'node:assert/strict'
import {airLimit,barrier,stops,vending} from '../src/streets.js'
import {buildings,equipment,hook,surfaceAt} from '../src/roofPlan.js'
import {roofKit} from '../src/roofKit.js'
import {newTour,travel,tick,drink,canDrink} from '../src/tour.js'

function run(s,frames,buttons){
 for(let i=0;i<frames;i++)tick(s,1/60,buttons)
}

test('the station machine unlocks the travel line for this visit only',()=>{
 const s=newTour()
 assert.equal(barrier(vending.x,vending.z),'prop')
 assert(canDrink(s))
 run(s,15,{fire:true})
 assert.equal(s.shots,0)
 travel(s,1)
 assert(!drink(s))
 travel(s,0)
 assert(drink(s))
 assert(!drink(s))
 run(s,18,{fire:true})
 assert(s.line&&s.level>5)
 travel(s,7)
 assert(s.grounded&&s.powered&&!s.line&&!s.climbing)
 assert.equal(s.speed,0)
 assert(!newTour().powered)
})
test('a tap gives momentum, holding chains new building anchors automatically',()=>{
 const tap=newTour(),hold=newTour()
 drink(tap);drink(hold)
 run(tap,1,{fire:true});run(tap,30,{})
 assert(!tap.line&&tap.level>5&&tap.x<60&&tap.speed>12)
 run(hold,180,{fire:true})
 assert(hold.shots>=2&&!hold.grounded&&hold.x< -30&&hold.level>20)
 const x=hold.x
 run(hold,30,{})
 assert(!hold.line&&hold.x<x-5)
 run(hold,520,{})
 assert(hold.grounded)
})
test('jump and wall run reach a station roof, a tap can clear a gap between offices',()=>{
 const s=newTour()
 Object.assign(s,{x:66,z:22,yaw:Math.PI})
 run(s,55,{jump:true})
 assert(s.climbing&&s.level>8)
 run(s,248,{jump:true})
 assert(s.onRoof&&s.level>=60.8)
 assert(!s.powered)
 // One jump is from the open deck, the other from the raised machinery.
 for(const [x,level] of [[81,43],[84,44.78]]){
  assert.equal(surfaceAt(x,-724,level).h,level)
  const jumper=Object.assign(newTour(),{x,z:-724,yaw:Math.PI,level,onRoof:true})
  run(jumper,1,{jump:true,run:true,f:1});run(jumper,68,{f:1})
  assert(jumper.onRoof&&jumper.z< -705&&jumper.z> -715&&jumper.level===level)
 }
})
test('low lobbies, pedestrian galleries and courts have distinct landings',()=>{
 assert.equal(surfaceAt(9,0,0),undefined)
 assert.equal(surfaceAt(9,0,21).h,14.1)
 assert.equal(surfaceAt(63,-720,30).h,10.55)
 for(const [x,z,h] of [[53,-690,43.2],[-749,-820,42.6],[-680,-595,42],[66,-44,60.8]]){
  const s=Object.assign(newTour(),{x,z,level:h+10,grounded:false})
  run(s,120,{})
  assert(s.onRoof&&s.grounded)
  assert.equal(s.level,h)
 }
})
test('tints leave the same equipment geometry and collision intact',()=>{
 function sample(tint){
  const slabs=[]
  const kit=roofKit([],p=>slabs.push(p))
  kit.unit(13,-3,40,4,2,2,'fan',.31,tint)
  return {slabs,colors:kit.pieces.map(([,args])=>args[0]),shapes:kit.pieces.map(([r,[,...args]])=>[r,args])}
 }
 const a=sample(0xffeedd),b=sample(0x4499bb)
 assert.deepEqual(a.slabs,b.slabs)
 assert.deepEqual(a.shapes,b.shapes)
 assert.notDeepEqual(a.colors,b.colors)
 for(const [,args] of equipment){
  assert(args.every(Number.isFinite)&&args.slice(4,7).every(v=>v>0))
 }
 for(const b of buildings)assert(b.h>0&&isFinite(b.h))
})
test('the east barrier extends above the road and the overpass end',()=>{
 for(const [x,z] of [[148,-767],[157,-710],[145,86]]){
  const s=Object.assign(newTour(),{x,z,level:57,vx:44,grounded:false,yaw:-Math.PI/2})
  for(let n=0;n<60;n++){
   tick(s,1/60,{f:1})
   assert(!airLimit(s.x,s.z))
  }
  assert.equal(s.tip,'주거단지  ·  진입 불가')
 }
})
test('the guide direction at every stop has an anchor and flights settle in bounds',()=>{
 for(const [i,[name]] of stops.entries()){
  for(let j=0;j<12;j++){
   const s=newTour()
   drink(s);travel(s,i)
   if(!j)assert(hook(s,-Math.sin(s.yaw),-Math.cos(s.yaw)),name)
   else s.yaw=Math.PI*j/6
   for(let n=0;n<870;n++){
    tick(s,1/60,{fire:n<300})
    assert(!airLimit(s.x,s.z)&&Number.isFinite(s.level),name)
   }
   assert(s.grounded,name)
   if(s.onRoof)assert.equal(s.level,surfaceAt(s.x,s.z,s.level)?.h,name)
   else assert.equal(barrier(s.x,s.z,s.bus,s.level),'',name)
  }
 }
})
