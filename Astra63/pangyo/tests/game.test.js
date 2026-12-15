import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,goal,tick,travel,interact,dist} from '../src/game.js'
import {barrier,map,stops,inside,bounds,boarding,coachStop,parked,walkingLevel,beds} from '../src/streets.js'
import {sections,walkingRoute,spans,spanX,widthAt,section} from '../src/waterway.js'
import {walk as gallery,halfDeck,cores,pillars} from '../src/valley.js'
import {crossings,deckHeight,rail,fountain,siteAt,stations} from '../src/officePlan.js'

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
 assert.equal(goal(escort).label,'중앙광장 북쪽 길')
 Object.assign(escort,{x:boarding[0],z:boarding[1],cleared:true,started:true})
 assert.equal(goal(escort).ready,false)
 interact(escort);assert.equal(escort.stage,3)
 for(const p of escort.convoy){p.x=boarding[0]-2;p.z=boarding[1]+1}
 interact(escort);assert.equal(escort.stage,4)
 assert.deepEqual(escort.convoy,[])
})
test('the last checkpoint can dispatch the bus after reloading',()=>{
 const s=newGame(4)
 simulate(s,1)
 assert.equal(goal(s).ready,true)
 interact(s);assert.equal(s.stage,5)
 simulate(s,8)
 assert(s.bus-coachStop.x>80);assert(s.ending>7)
 assert.equal(goal(s),null)
 assert.equal(s.score,15)
})
test('pulse overheats, stops, cools and recharges',()=>{
 const s=newGame(0,true)
 simulate(s,2.3,{fire:true})
 assert(s.overheat);assert(s.heat<=1)
 simulate(s,3);assert(!s.overheat);assert.equal(s.heat,0)
})
test('the central station block stays pedestrian-only and the bus uses the north street',()=>{
 const roads=map.roads.filter(([w])=>w>5)
 for(const [width,p] of roads){
  const [a,b,c,d]=bounds(p),r=width/2
  assert(a-r>=111||c+r<=-148||b-r>=98||d+r<=-144,'Motor lane through plaza '+p)
 }
 for(const [x,z] of [...parked,[coachStop.x,coachStop.z]]){
  assert(z< -154||z>105)
  assert.equal(barrier(x,z),'prop')
 }
 assert.equal(barrier(...boarding),'')
 assert.equal(barrier(-32,1),'prop')
 for(const [x,z,w,d] of beds)for(const a of [-1,1])for(const b of [-1,1]){
  assert.notEqual(barrier(x+a*w/2,z+b*d/2),'building','Planter at '+x+', '+z)
 }
})
test('the glass walk closes around the plaza without a reversed pane or a blocked crossing',()=>{
 const first=gallery[0],last=gallery.at(-1)
 assert.deepEqual(first.at(-halfDeck,10),last.at(-halfDeck,10))
 assert.equal(first.inner,0)
 assert(gallery.some(f=>f.silver&&f.z>30))
 for(let i=1;i<gallery.length;i++){
  const a=gallery[i-1],b=gallery[i]
  const [x,,z]=a.at(-halfDeck,10),[u,,v]=b.at(-halfDeck,10)
  assert((u-x)*(b.x-a.x)+(v-z)*(b.z-a.z)>0)
  assert(Math.abs(b.inner-a.inner-Math.hypot(u-x,v-z))<1e-6)
  assert(!map.buildings.some(([,,,p])=>inside(x,z,p)))
 }
 for(const [x,z] of [...pillars,...cores]){
  assert.equal(barrier(x,z),'prop')
  assert(gallery.some(f=>Math.hypot(f.x-x,f.z-z)<halfDeck))
 }
 for(const point of [[-32,-46],[-32,39],[-71,0],[9,0]])assert.equal(barrier(...point),'')
})
function walk(s,x,z){
 const frames=Math.ceil(24+dist(s,x,z)*9)
 for(let i=0;i<frames&&dist(s,x,z)>.115;i++){
  s.yaw=Math.atan2(s.x-x,s.z-z)
  tick(s,1/60,{f:1,run:true})
 }
 assert(dist(s,x,z)<.12,'Blocked en route to '+[x,z]+' at '+[s.x,s.z])
}
test('walk from the station through the shops, both decks and the office promenade',()=>{
 const s=newGame(0,true)
 for(const [x,z] of [[36,12],[36,-14],[-28,-14]])walk(s,x,z)
 for(const p of walkingRoute)for(let i=0;i<p.length;i+=2){
  walk(s,p[i],p[i+1])
  assert.equal(s.level,0)
 }
 for(const span of spans){
  for(let z=span.min;z<=span.max;z+=.3){
   const x=spanX(span,z)
   assert.equal(barrier(x,z),'')
   for(const d of [-1,1])assert.equal(barrier(x+d*widthAt(span,z),z),'prop')
  }
 }
})
test('the north shelter leaves a direct walking route to the coach door',()=>{
 const s=Object.assign(newGame(0,true),{x:-28,z:-126})
 walk(s,...boarding)
 assert.equal(barrier(-16,-153),'prop')
})
test('the park path continues to the fountain, offices and both cafe blocks',()=>{
 const s=Object.assign(newGame(0,true),{x:-32.5,z:-692.5})
 for(const [x,z] of [[-32.5,-725],[-35,-746],[-37,-769],[-44,-774],[-90,-774],
   [-163,-774],[-225,-774],[-300,-774],[-165,-774],[-65,-774],[-37,-774],[-37,-792],[-39,-820],[-35,-849]]){
  walk(s,x,z)
  if(x===-163||x===-165)assert(s.level>6)
  else assert.equal(s.level,0)
 }
 assert.equal(barrier(...fountain),'prop')
 for(const [x,z] of [[-39,-820],[-37,-792],[-37,-774],[-35,-765],[-17,-765],[20,-768],
   [74,-767],[112,-767],[148,-767]])walk(s,x,z)
 assert(s.level>6)
 s.yaw=-Math.PI/2
 simulate(s,1,{f:1,run:true,jump:true})
 assert(s.x<149&&s.x>148)
 assert.equal(barrier(148.92,-767,s.bus,s.level),'closed')
 assert.match(s.tip,/주거단지/)
 walk(s,77,-767)
 assert.equal(s.level,0)
})
test('walkers stay on their level under or over the two arterial roads',()=>{
 for(const span of crossings){
  const x=(span.a+span.b)/2,z=span.z,h=deckHeight(span,x)
  const s=Object.assign(newGame(0,true),{x,z:z-16})
  walk(s,x,z+16)
  assert.equal(s.level,0)
  assert.equal(walkingLevel(x,z,h),h)
  assert.equal(barrier(x,z,s.bus,h),'')
  for(const sign of [-1,1]){
   assert.equal(barrier(x,z+rail*sign,s.bus,h),'prop')
   assert.equal(barrier(x,z+rail*sign,s.bus,0),'')
  }
 }
})
test('the mapped office wings and main street frontages resolve once each',()=>{
 const tags=map.buildings.map(([id,,,p])=>siteAt(id,...bounds(p)))
 for(const name of ['nc','nexon','neowiz','wemade','court','idis','smile','smileSouth','annex',
   'square','hotel','pangyoTower','restaurants','skOffice','terrace','terraceTop','westGlass','carwash']){
  assert.equal(tags.filter(t=>t===name).length,1,name)
 }
})
test('both canopies have clear aisles at grade, with solid islands',()=>{
 for(const {x,z,d,islands} of stations){
  for(const u of islands)assert.equal(barrier(x+u,z),'prop')
  const lane=x+(islands[0]+islands[1])/2
  const s=Object.assign(newGame(0,true),{x:lane,z:z+d*.5+3})
  walk(s,lane,z-d*.45)
  assert.equal(s.level,0)
 }
})
test('the lower path passes under the deck while the stream and handrails block movement',()=>{
 for(const row of sections)for(let i=1;i<row.z.length;i++)assert(row.z[i]>row.z[i-1])
 const s=newGame(0,true)
 const path=x=>{const {z}=section(x);return (z[2]+z[3])/2}
 Object.assign(s,{x:10,z:section(10).z[0]-1})
 walk(s,10,path(10))
 for(let x=10;x>=-66;x-=2){
  walk(s,x,path(x))
  assert(Math.abs(s.level+3.71)<.03)
 }
 travel(s,stops.findIndex(([name])=>name==='운중천 산책로'))
 simulate(s,6.6,{f:1,run:true})
 assert(s.x< -37&&Math.abs(s.level+3.71)<.03)
 const deck=spans[0],z=-430,x=spanX(deck,z)
 assert.equal(walkingLevel(x,z),0)
 assert.equal(barrier(x,z,coachStop.x,-4),'water')
 Object.assign(s,{x,z,level:0,yaw:Math.PI/2})
 simulate(s,2,{f:1,jump:true,run:true})
 assert(s.x>x-widthAt(deck,z)&&s.x<x-1)
 assert.equal(s.level,0)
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
