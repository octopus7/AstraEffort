import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,goal,tick,travel,interact,dist} from '../src/game.js'
import {barrier,map,stops,inside,bounds} from '../src/streets.js'

function simulate(s,seconds,input){
 for(let i=0;i<Math.round(seconds*60);i++)tick(s,1/60,input)
}
test('every checkpoint and free-roam landing is on accessible ground',()=>{
 for(let i=0;i<=4;i++){
  const s=newGame(i)
  assert.equal(barrier(s.x,s.z),'')
  assert.equal(s.convoy.length,i===3?2:0)
  assert.equal(s.score,[0,0,4,9,15][i])
 }
 const s=newGame(0,true)
 for(const [i,[name,x,z]] of stops.entries()){
  travel(s,i)
  assert.equal(dist(s,x,z),0,name)
  assert.equal(barrier(s.x,s.z),'',name)
  assert.equal(goal(s),null)
  interact(s);simulate(s,.2)
  assert.equal(s.foes.length,0)
 }
 const mission=newGame()
 travel(mission,3);assert.equal(mission.x,66)
})
test('all seven residential polygons are closed, with jumping and sprinting',()=>{
 assert.equal(map.closed.length,7)
 for(const p of map.closed){
  const [x1,z1,x2,z2]=bounds(p)
  let n=0
  for(let x=x1;x<x2;x+=3)
   for(let z=z1;z<z2;z+=3)if(inside(x,z,p)){
    n++;assert.equal(barrier(x,z),x>=200||z<=-1150||z>=150?'edge':'closed')
   }
  assert(n>0)
 }
 for(const [x,z] of [[165,-672],[178,-880],[165,-1040],[165,45]]){
  assert.equal(barrier(x,z),'closed')
  let start=x
  while(start>-800&&barrier(start,z))start--
  assert(start>-800)
  const s=Object.assign(newGame(0,true),{x:start,z,yaw:-Math.PI/2})
  simulate(s,2,{f:1,jump:true,run:true})
  assert.equal(s.tip,'주거단지  ·  진입 불가')
  assert.equal(barrier(s.x,s.z),'')
  assert(s.x<x)
 }
 assert.equal(barrier(35,-440),'water')
 assert.equal(barrier(125,-440),'')
 for(const [x,z] of [[-800,0],[200,0],[0,-1150],[0,150]])assert.equal(barrier(x,z),'edge')
})
test('mission progression checks distance, encounter completion and escort',()=>{
 const s=newGame()
 interact(s);assert.equal(s.stage,0)
 s.x=54;interact(s)
 assert.equal(s.stage,1)
 assert(s.fx.some(e=>e.kind==='sound'&&e.id==='confirm'))
 s.x=3;s.z=-14;tick(s,.01)
 assert.equal(s.foes.length,4)
 interact(s);assert.equal(s.stage,1)
 simulate(s,30);assert.equal(s.dead,true)
 const retry=newGame(s.stage)
 assert.equal(retry.hp,100);assert.equal(retry.foes.length,0)
 const escort=newGame(3)
 Object.assign(escort,{x:29,z:8,cleared:true,started:true})
 assert.equal(goal(escort).ready,false)
 interact(escort);assert.equal(escort.stage,3)
 for(const p of escort.convoy){p.x=26;p.z=9}
 interact(escort);assert.equal(escort.stage,4)
 assert.deepEqual(escort.convoy,[])
})
test('the last checkpoint can dispatch the bus after reloading',()=>{
 const s=newGame(4)
 simulate(s,1)
 assert.equal(goal(s).ready,true)
 interact(s);assert.equal(s.stage,5)
 simulate(s,8)
 assert(s.bus>80);assert(s.ending>7)
 assert.equal(goal(s),null)
 assert.equal(s.score,15)
})
test('pulse overheats, stops, cools and recharges',()=>{
 const s=newGame(0,true)
 simulate(s,2.3,{fire:true})
 assert(s.overheat);assert(s.heat<=1)
 simulate(s,3);assert(!s.overheat);assert.equal(s.heat,0)
})
test('all free-roam stops are connected to the station on the 1 m walkable grid',()=>{
 const stride=1001
 const index=(x,z)=>(z+1150)*stride+x+800
 const visited=new Uint8Array(stride*1301),queue=new Int32Array(visited.length)
 const [,x,z]=stops[0]
 queue[0]=index(x,z);visited[queue[0]]=1
 let front=0,end=1
 while(front<end){
  const current=queue[front++]
  for(const next of [current-1,current+1,current-stride,current+stride]){
   if(visited[next])continue
   if(barrier(next%stride-800,Math.floor(next/stride)-1150)){
    visited[next]=2
   }else{
    visited[next]=1;queue[end++]=next
   }
  }
 }
 for(const [name,x,z] of stops)assert.equal(visited[index(x,z)],1,name)
})
