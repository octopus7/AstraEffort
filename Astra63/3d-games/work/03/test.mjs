import test from 'node:test'
import assert from 'node:assert/strict'
import {newRun,update,trace,pads,obstacles,inside,baseAt,floorAt,coins,gate,destination,gems,islands,birds,birdTask,dist} from './src/game.js'
import {route} from './route.mjs'
import {streams,wet} from './src/streams.js'
import {walkPath,lineUp} from './src/trail.js'
import {localCount,setCourse,keepExploring,westOak,millPine,groveTrees,trackedRing,ringRoute,ringCount,respawn} from './src/game.js'
import {journal,journeys,pack,unpack} from './src/save.js'
import {Mesh,camera,fitWings} from './src/draw.js'
import {traveler} from './src/actors.js'
import {ringAligned,ringOffset,leapTarget,atSeal,chooseCrystal,telescope,canWatch,buds,petalTarget} from './src/game.js'
import {startKite,flyKite,targets} from './src/kite.js'
import {atKite,reel} from './src/game.js'
import {pond,atSpring} from './src/game.js'
import {startChorus,conduct,answer} from './src/chorus.js'
import {nightReady,lanternPost,atNight} from './src/game.js'
import {releaseLight} from './src/night.js'
import {board,leap,ferry} from './src/ride.js'
import {whistle,carrying} from './src/flock.js'
import {atShell,alight,trailStart,shellPos,charge,springOff,drift,aim} from './src/turtles.js'
import {canBoard,voyages,manifest,passengers,course,arrive,deck,duration as shipTime,invite,voyagePhase} from './src/airship.js'
import {canSing,withCalf} from './src/game.js'
test('all four bell cues work over the full timing prompt at sparse and fast frame rates',()=>{
  for(const dt of [1/144,1/60,1/30,.06,.09])for(const delay of [.1,.2,.74,1.32]){
    const r=board()
    for(let i=0;i<4;i++){
      while(r.next-r.time>delay+dt/2)ferry(r,dt)
      assert.ok(leap(r))
      assert.ok(!leap(r))
      let hits=0
      while(r.index===i)hits+=Number(!!ferry(r,dt))
      assert.equal(hits,1)
      assert.equal(r.bits,(2<<i)-1)
    }
  }
})
test('a missed bell comes back on the next lap and a new ride keeps permanent ownership',()=>{
  const r=board(14)
  assert.ok(leap(r))
  for(let i=0;i<345;i++)assert.equal(ferry(r,.06),false)
  assert.equal(r.index,0)
  assert.equal(r.bits,14)
  leap(r)
  for(let i=0;i<25;i++)ferry(r,.06)
  assert.equal(r.bits,15)
  const replay=board(r.bits)
  assert.equal(replay.bits,0)
  assert.equal(r.bits,15)
})
test('v8 remains intact without bells and every v9 circuit resumes at the first unlit bell',()=>{
  for(let bells=0;bells<16;bells++){
    const data=pack({...newRun(),sights:1,bells}),restored=unpack(data)
    assert.equal(restored.bells,bells)
    assert.equal(JSON.parse(data)[0],bells?9:8)
    assert.equal(pack(restored),data)
    if(bells!==15)assert.equal(board(restored.bells).first,[0,1,2,3].find(n=>!(bells&1<<n)))
  }
  for(const bells of [-1,16,1.4])assert.equal(unpack(pack({...newRun(),sights:1,bells})),null)
  assert.equal(unpack(pack({...newRun(),bells:1})),null)
})
test('the two capes save different bells and only the selected journey resets',()=>{
  const db=new Map(),get=disk(db),a=journeys(get)
  for(const i of [0,1])a.choose(i).write({...newRun(),...completed,bells:i?15:6})
  const b=journeys(get)
  assert.deepEqual(b.files.map(f=>f.saved.bells),[6,15])
  assert.ok(b.files.every(f=>nightReady(f.saved)))
  b.choose(0).write(null)
  assert.equal(journeys(get).choose(1).saved.bells,15)
})
const idle={x:0,y:0,jump:false,held:false}
function takeOff(p,bells=0){
  const s=Object.assign(newRun(),{x:p.x,y:p.y,z:p.z,yaw:p.yaw,island:p.id,bells,sights:+!!bells})
  update(s,idle,1/90)
  assert.equal(s.flight.to,p.to)
  return s
}
test('the visiting calf lends a song on the first route, four bells unlock all 16 approaches',()=>{
  assert.equal(canSing(newRun()),false)
  for(const p of pads){
    const s=takeOff(p,3)
    assert.equal(withCalf(s),p===pads[0])
    s.found.add(1)
    assert.equal(canSing(s),false)
    s.bells=15
    assert.equal(canSing(s),true)
    s.flightTime=p.duration*.66
    assert.equal(canSing(s),false)
  }
})
test('a fresh call buys time to bank after the original landing on either side, once per crossing',()=>{
  for(const p of pads)for(const dt of [1/90,1/144]){
    const s=takeOff(p,15),events=[]
    const origin=s.elapsed
    for(let i=0;i<1000&&s.flight;i++){
      const t=s.elapsed-origin
      update(s,{...idle,jump:t>.2&&t<1.25&&i%4===0,x:t>p.duration+.2?p.side:0},dt,e=>events.push(e))
      assert.ok(Number.isFinite(s.x+s.y+s.z+s.vx+s.vy+s.vz))
    }
    assert.ok(s.elapsed-origin>p.duration+1.8&&s.elapsed-origin<p.duration+3.8)
    assert.deepEqual(events.filter(k=>['whale','ring','land'].includes(k)),['whale','ring','land'])
    assert.ok(s.ground&&!s.flight&&s.island===p.to&&dist(s,trace(p,1))<1e-6)
    assert.ok(s.rings.has(p.ring)&&!s.found.size&&!s.falls)
  }
})
test('holding jump or tapping too late never extends a normal flight or awards the ring',()=>{
  for(const p of pads){
    const s=takeOff(p,15),events=[]
    for(let i=0;i<230&&s.flight;i++)update(s,{...idle,held:true,jump:i===Math.ceil(p.duration*90*.67)},1/90,e=>events.push(e))
    assert.ok(!events.includes('whale')&&!s.rings.size&&s.ground)
    assert.ok(Math.abs(s.elapsed-1/90-p.duration)<.012)
  }
})
test('a mid-song reload keeps the companion and checkpoint while dropping temporary lift',()=>{
  const s=takeOff(pads[0],15)
  s.shells=4
  for(let i=0;i<100;i++)update(s,{...idle,jump:i===20},1/90)
  assert.equal(s.flight.swell,1)
  const restored=unpack(pack(s))
  assert.deepEqual([restored.bells,restored.shells,restored.island],[15,4,0])
  assert.ok(restored.ground&&!restored.flight&&!restored.rings.size&&!restored.falls)
  assert.equal(dist(restored,newRun()),0)
})
test('all four shell jumps accept the visible cue over different drift phases and frame rates',()=>{
  for(const dt of [1/144,1/60,1/30,.06,.09])for(const offset of [0,.17,.31])for(let j=0;j<8;j++){
    const r=trailStart(0,j*11.1)
    for(let n=0;n<4;n++){
      assert.ok(charge(r,1))
      while(!aim(r).good&&r.time-r.hold<1.53)drift(r,dt)
      for(let t=dt;t<=offset;t+=dt)drift(r,dt)
      assert.ok(aim(r).good)
      assert.ok(springOff(r,1))
      assert.equal(charge(r,2),false)
      const {x,y,z}=shellPos(n+1,r.time+.86)
      assert.deepEqual(r.flight.to,{x,y,z})
      const landed=[]
      while(r.flight){
        const id=drift(r,dt)
        if(id)landed.push(id)
      }
      assert.deepEqual(landed,[n+1])
    }
    assert.equal(charge(r,1),false)
    assert.equal(trailStart(r.index).index,0)
  }
})
test('taps and overshoots glide back, cancelled and unrelated touches do not jump',()=>{
  for(let n=0;n<4;n++){
    const r=trailStart(n)
    assert.ok(charge(r,2))
    assert.equal(charge(r,3),false)
    assert.equal(springOff(r,3),false)
    assert.equal(springOff(r,2,true),false)
    assert.equal(r.flight,null)
    for(const dt of [.09,1.54]){
      charge(r,'Space')
      drift(r,dt)
      assert.ok(springOff(r,'Space'))
      assert.equal(r.flight.good,false)
      drift(r,1.42)
      assert.ok(r.flight)
      drift(r,.12)
      assert.equal(r.index,n)
      assert.equal(r.short,dt<1)
      assert.equal(r.flight,null)
    }
    charge(r,1)
    drift(r,1.54)
    while(!aim(r).good&&r.time-r.hold<3.08)drift(r,.06)
    assert.ok(aim(r).good)
  }
})
test('stepping off the cliff or ascending past a shell does not skip a jump',()=>{
  for(const prior of [0,1,2,3,4]){
    const s=newRun()
    s.shells=prior
    const p=shellPos(1,2.7)
    Object.assign(s,p,{elapsed:2.7,ground:false,y:p.y-.01,vy:1})
    assert.ok(!alight(s,p.y+.021,.01))
    s.vy=-2
    assert.ok(!alight(s,p.y-.021,.01))
    s.x+=1.27
    assert.ok(!alight(s,p.y+.021,.01))
    s.x=p.x
    assert.ok(alight(s,p.y+.021,.01))
    assert.ok(atShell(s))
    assert.equal(s.shells,Math.max(1,prior))
    assert.equal(floorAt(s.x,s.z),s.y)
    assert.equal(s.falls,0)
  }
})
test('shell progress preserves all prior bells and rejects invalid trail data',()=>{
  for(let bells=0;bells<=15;bells++)for(let shells=0;shells<=4;shells++){
    const s=flockRun(2,bells)
    s.shells=shells
    const raw=pack(s),q=unpack(raw)
    assert.equal(JSON.parse(raw)[0],shells?10:bells?9:8)
    assert.equal(q.shells,shells)
    assert.equal(q.bells,bells)
    assert.equal(q.friends.length,2)
    assert.equal(pack(q),raw)
  }
  for(const shells of [-1,.7,5])assert.equal(unpack(pack({...newRun(),shells})),null)
})
test('progress without any coins is saved and clearing the replay slot preserves the other traveler',()=>{
  const db=new Map(),get=disk(db),a=journeys(get)
  for(let i=0;i<2;i++)a.choose(i).write({...newRun(),shells:i?4:2})
  const b=journeys(get)
  assert.deepEqual(b.files.map(f=>f.saved.shells),[2,4])
  assert.ok(b.files[1].saved.blue)
  b.choose(1).write(null)
  assert.equal(journeys(get).choose(0).saved.shells,2)
})
function flockRun(n,bells=0){
  const s=newRun()
  s.sights=Number(!!bells);s.bells=bells
  for(const b of birds.slice(0,n))for(const c of b.coins)s.taken.add(c.coin)
  return unpack(pack(s))
}
function waitForBirds(s,n){for(let j=0;j<n;j++)update(s,idle,.01)}
test('whistles need a grounded traveler with a companion and lock until delivery',()=>{
  assert.equal(whistle(flockRun(0)),false)
  const s=flockRun(1)
  s.ground=false
  assert.equal(whistle(s),false)
  s.ground=true
  assert.ok(whistle(s))
  waitForBirds(s,120)
  assert.ok(carrying(s,s.call.jobs[0].coin.coin))
  assert.equal(whistle(s),false)
  assert.equal(unpack(pack(s)).taken.size,7)
  respawn(s);waitForBirds(s,150)
  assert.equal(s.call,null)
  assert.equal(s.taken.size,7)
})
test('two birds claim distinct local coins only after they reach the traveler in either save format',()=>{
  for(const bells of [0,15]){
    const s=flockRun(2,bells)
    assert.ok(whistle(s))
    const picks=s.call.jobs.map(j=>j.coin)
    assert.equal(new Set(picks).size,2)
    assert.ok(picks.every(c=>c.island===s.island))
    waitForBirds(s,230)
    assert.equal(s.taken.size,14)
    waitForBirds(s,2)
    assert.equal(s.taken.size,16)
    const file=unpack(pack(s))
    assert.equal(file.bells,bells)
    assert.equal(file.friends.length,2)
    assert.ok(picks.every(c=>file.taken.has(c.coin)))
  }
})
test('walking onto the target before the bird arrives gives a single coin',()=>{
  const s=flockRun(1)
  whistle(s)
  const c=s.call.jobs[0].coin
  s.x=c.x;s.z=c.z;s.y=floorAt(c.x,c.z)
  waitForBirds(s,1)
  assert.ok(s.taken.has(c.coin))
  waitForBirds(s,248)
  assert.equal(s.taken.size,8)
  assert.equal(s.call.jobs[0].holding,false)
})
test('a cleared island invites both birds onto the arms without collecting from elsewhere',()=>{
  const s=flockRun(2)
  for(const c of islands[0].coins)s.taken.add(c.coin)
  const initial=s.taken.size
  assert.ok(whistle(s))
  assert.ok(s.call.jobs.every(j=>!j.coin))
  waitForBirds(s,276)
  assert.equal(s.call.hands,1)
  assert.equal(s.taken.size,initial)
  waitForBirds(s,200)
  assert.equal(s.call,null)
})
test('a fetch that completes the other nest and the crown unlocks both exactly once',()=>{
  for(const bird of birds){
    const i=bird.island,p=pads.find(q=>q.to===i),last=bird.coins.find(c=>dist(trace(p,1),c)>2)
    let s=newRun();s.island=i;s.checkpoint={...trace(p,1),yaw:p.yaw}
    s.taken=new Set(coins.map(q=>q.coin));s.taken.delete(last.coin)
    s=unpack(pack(s))
    assert.equal(s.friends.length,1)
    const events=[]
    for(let call=0;call<2;call++){
      assert.ok(whistle(s))
      for(let j=0;j<80;j++)update(s,idle,.06,n=>events.push(n))
    }
    assert.deepEqual(events.filter(n=>['coin','friend','crown'].includes(n)),['coin','friend','crown'])
    const restored=unpack(pack(s))
    assert.equal(restored.friends.length,2)
    assert.equal(restored.friends[1].bird,bird)
    assert.equal(restored.taken.size,30)
  }
})
test('leaving on a flight or being rescued cancels a pending delivery without taking the target',()=>{
  for(const launch of [true,false]){
    const s=flockRun(1)
    whistle(s)
    waitForBirds(s,133)
    const coin=s.call.jobs[0].coin
    if(launch){
      const p=pads.find(q=>q.id===0)
      s.x=p.x;s.z=p.z;s.y=floorAt(p.x,p.z);s.padLock=0
    }else{s.ground=false;s.y=-2.25;s.x=s.z=99}
    update(s,idle,.01)
    assert.ok(launch?s.flight:s.rescue)
    assert.equal(s.call,null)
    waitForBirds(s,130)
    assert.ok(!s.taken.has(coin.coin))
  }
})
test('the fetch arcs clear solid scenery from every saved arrival with one coin left',()=>{
  let paths=0
  for(const p of [null,...pads]){
    const i=p?.to??0
    for(const c of islands[i].coins){
      let s=newRun();s.island=i
      if(p)s.checkpoint={...trace(p,1),yaw:p.yaw}
      s.taken=new Set(coins.map(q=>q.coin));s.taken.delete(c.coin)
      s=unpack(pack(s))
      for(let j=0;j<15;j++)update(s,idle,1/90)
      if(s.taken.has(c.coin))continue
      assert.ok(whistle(s));paths++
      const f=s.call.jobs.find(j=>j.coin).f
      for(let j=0;j<190;j++){
        update(s,idle,1/90)
        assert.ok(!obstacles.some(b=>inside(f.x,f.z,b,.14)&&f.y<b.y+.21),'island '+i+', coin '+c.coin+', tick '+j)
      }
    }
  }
  assert.equal(paths,97)
})
test('the calf catches a genuine drop only after gliding ends, with one optional spin and one safe return',()=>{
  for(const spin of [false,true]){
    const s=newRun(),events=[]
    const move=(input=idle)=>update(s,input,1/90,n=>events.push(n))
    while(s.ground)move({...idle,y:-1})
    while(!s.rescue){
      move({...idle,held:true})
      if(s.y<=-.5&&s.y>-2)assert.ok(s.glide)
      assert.ok(s.elapsed<4)
    }
    assert.ok(s.y<=-2.08&&!s.glide&&!s.ground)
    while(s.rescue){
      move({...idle,jump:spin,y:1})
      assert.ok(s.elapsed<8)
    }
    assert.equal(events.filter(n=>n==='spin').length,Number(spin))
    assert.equal(events.filter(n=>n==='rescue').length,1)
    assert.equal(events.filter(n=>n==='return').length,1)
    assert.equal(s.falls,1)
    assert.ok(s.ground&&!s.glide&&!s.jumpBuffer&&!s.won&&!s.sights)
    assert.equal(dist(s,s.checkpoint),0)
  }
})
test('17 checkpoints × 90 headings × 3 distances keep the rider clear of terrain and solid footprints on return',()=>{
  let runs=0
  for(const p of [null,...pads])for(let j=0;j<90;j++)for(const gap of [1,2.6,7.2]){
    const a=j*.07,s=newRun()
    if(p){s.island=p.to;s.checkpoint={...trace(p,1),yaw:p.yaw}}
    const o=islands[s.island]
    s.x=o.x+Math.sin(a)*(o.r+gap);s.z=o.z-Math.cos(a)*(o.r+gap)
    s.y=-2.15;s.ground=false
    update(s,idle,1/90)
    const r=s.rescue
    assert.ok(r)
    while(s.rescue){
      update(s,idle,1/90)
      if(r.time>.32&&r.q<1){
        const i=baseAt(s.x,s.z)
        if(i>=0&&s.y<islands[i].y-.01)assert.fail('crossed island '+i)
        if(r.q&&obstacles.some(b=>inside(s.x,s.z,b,.22)&&s.y<b.y-.03))assert.fail('solid on return to '+o.name)
      }
      assert.ok(r.time<3.58)
    }
    assert.equal(dist(s,s.checkpoint),0)
    assert.ok(s.ground&&s.falls===1&&!s.taken.size&&!s.rings.size&&!s.found.size)
    runs++
  }
  assert.equal(runs,4590)
})
test('mid-rescue save reloads on safe ground with the tracked stop or ring and both cape formats intact',()=>{
  for(const bells of [0,3,15])for(const ring of [null,3]){
    const s={...newRun(),x:0,y:-2.1,z:34,ground:false,bells,sights:Number(!!bells)}
    setCourse(s,ring===null?3:null,ring,ring===null)
    s.taken.add(3)
    update(s,idle,1/90)
    for(let j=0;j<100;j++)update(s,idle,1/90)
    assert.ok(s.rescue)
    const saved=pack(s),back=unpack(saved)
    assert.equal(JSON.parse(saved)[0],bells?9:8)
    assert.equal(pack(back),saved)
    assert.equal(dist(back,back.checkpoint),0)
    assert.equal(back.bells,bells)
    assert.ok(back.falls===1&&back.ground&&!back.rescue)
    respawn(s)
    assert.equal(pack(s),saved)
    assert.equal(trackedRing(s),ring)
    assert.equal(s.visit,ring===null)
  }
})
test('a midair map change survives the rescue and start-over cancels all motion',()=>{
  const s={...newRun(),y:-2.15,z:34,ground:false}
  update(s,idle,1/90)
  assert.ok(s.rescue)
  setCourse(s,2,null,true)
  while(s.rescue)update(s,idle,1/90)
  assert.equal(destination(s).to,2)
  assert.equal(s.visit,true)
  assert.ok(!newRun().rescue)
})
const completed={sights:1,verse:3,blooms:7,stars:31}
const oldKey='astra-arcade.skybound.03.v1'
function disk(db){
  return ()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)})
}
test('all eight existing save versions open as Red Cape without conversion when Blue Cape starts',()=>{
  for(let v=1;v<=8;v++){
    const data=JSON.stringify([v,-1,13,6,6500,1,-1,0,0,15,-1,1,7,31,3,0].slice(0,v+8))
    const db=new Map([[oldKey,data]]),get=disk(db),roster=journeys(get)
    assert.equal(roster.current.blue,false)
    assert.equal(roster.current.saved.taken.size,3)
    assert.equal(roster.current.saved.found.size,2)
    assert.equal(roster.files[1].saved,null)
    assert.equal(db.size,1)
    roster.choose(1).write({...newRun(),verse:1})
    const reloaded=journeys(get)
    assert.equal(reloaded.current.saved.blue,true)
    assert.equal(reloaded.current.saved.verse,1)
    assert.deepEqual(reloaded.choose(0).saved,unpack(data))
    assert.equal(db.get(oldKey),data)
  }
})
test('reset, restore, and festival directions stay with the chosen cape only',()=>{
  for(const first of [0,1]){
    const db=new Map([['other','unchanged']]),get=disk(db),roster=journeys(get)
    const s={...newRun(),...completed,taken:new Set(coins.map(c=>c.coin)),rings:new Set([0,2,7])}
    setCourse(s,4,null,true)
    roster.choose(first).write(s)
    roster.choose(1-first).write({...newRun(),stars:5,taken:new Set([2])})
    const restored=journeys(get)
    assert.equal(restored.current.saved.stars,5)
    assert.equal(nightReady(restored.current.saved),false)
    restored.current.write(null)
    const other=journeys(get)
    assert.equal(other.current.saved,null)
    const active=other.choose(first).saved
    assert.equal(nightReady(active),true)
    assert.equal(active.course,4)
    assert.equal(active.visit,true)
    assert.equal(active.taken.size,30)
    assert.equal(active.friends.length,2)
    assert.deepEqual(active.rings,s.rings)
    assert.equal(db.get('other'),'unchanged')
  }
})
test('a broken or blocked second save cannot clear the first traveler',()=>{
  const db=new Map([[oldKey,'[1,-1,1,0,1234,0,-1,0,0]'],[oldKey+'.blue','bad'],[oldKey+'.cape','-1']])
  const r=journeys(disk(db))
  assert.equal(r.current.saved.taken.size,1)
  assert.equal(r.files[1].saved,null)
  assert.throws(()=>r.choose(5),RangeError)
  const temporary=journeys(()=>{throw Error('blocked')})
  temporary.current.write({...newRun(),verse:1})
  temporary.choose(1).write({...newRun(),verse:2})
  assert.equal(temporary.current.local,false)
  assert.equal(temporary.current.saved.verse,2)
  assert.equal(temporary.choose(0).saved.verse,1)
  temporary.current.write(null)
  assert.equal(temporary.choose(1).saved.verse,2)
})
test('only a complete journal opens the Crownspire lantern invitation and unlocks its saved route',()=>{
  let unlocked=0
  for(const sights of [0,1])for(let verse=0;verse<4;verse++)for(let blooms=0;blooms<8;blooms++)for(let stars=0;stars<32;stars++){
    const s={...newRun(),sights,verse,blooms,stars}
    const expected=!!sights&&verse===3&&blooms===7&&stars===31
    assert.equal(nightReady(s),expected)
    setCourse(s,4,null,true)
    assert.equal(s.visit,expected)
    const restored=unpack(pack({...s,course:4,visit:true}))
    assert.equal(!!restored,expected)
    if(restored){unlocked++;assert.ok(restored.visit);assert.equal(restored.course,4)}
  }
  assert.equal(unlocked,1)
  const near={...newRun(),...lanternPost,...completed,island:4}
  assert.ok(atNight(near))
  for(const props of [{island:0},{ground:false},{flight:{}},{follow:{}},{course:2},{hunt:true},{windRoute:[]},{verse:2}]){
    assert.ok(!atNight({...near,...props}))
  }
})
test('directing a player to the terrace from every checkpoint avoids both the locked and open castle doors',()=>{
  for(const opened of [false,true])for(const entry of [null,...pads]){
    const s={...newRun(),...completed}
    if(entry)Object.assign(s,trace(entry,1),{yaw:entry.yaw,island:entry.to})
    if(opened){s.found=new Set([1,2,3]);s.gateOpen=1}
    setCourse(s,4,null,true)
    const key=JSON.stringify([opened,entry?.id,entry?.to])
    for(let n=0;n<4&&s.visit;n++){
      const target=destination(s)
      lineUp(s,target)
      assert.ok(s.follow,key)
      for(let j=0;j<600&&(s.follow||s.flight);j++)update(s,idle,1/90)
      assert.equal(s.won,false,key)
      assert.equal(s.falls,0,key)
    }
    assert.ok(atNight(s),key)
    assert.equal(s.course,null)
  }
})
test('festival lanterns have a short cooldown, an upper bound and safe sky coordinates',()=>{
  const watch={night:{count:0,lights:[]},song:-10,time:0}
  for(let i=0;i<300;i++){
    assert.equal(releaseLight(watch,i%2?-5:6,1),true)
    assert.equal(releaseLight(watch),false)
    assert.ok(watch.night.lights.length<=10)
    watch.time+=.36
  }
  assert.ok(watch.night.lights.every(p=>p.x>=.145&&p.x<=.855&&p.y>=.15&&p.y<=.418))
  assert.equal(watch.night.count,300)
})
test('journal directions from home and every flight arrival end in interaction range or at the fox',()=>{
  for(const entry of [null,...pads])for(const visit of [0,1,2,3]){
    const s=newRun()
    if(entry)Object.assign(s,trace(entry,1),{yaw:entry.yaw,island:entry.to})
    setCourse(s,visit,null,true)
    const key=JSON.stringify([entry?.id,entry?.to,visit])
    for(let j=0;j<7&&s.visit;j++){
      const target=destination(s)
      lineUp(s,target)
      assert.ok(s.follow,key+' no path '+JSON.stringify(target))
      for(let i=0;i<660&&(s.follow||s.flight);i++)update(s,idle,1/90)
      assert.ok(!s.flight&&!s.follow,key+' stalled '+JSON.stringify([s.x,s.y,s.z]))
      if(target.to!=null)assert.equal(s.island,target.to,key)
    }
    assert.equal(s.visit,false,key)
    assert.ok([canWatch(s),atSpring(s),s.blooms===7&&s.fox,atKite(s)][visit],key)
  }
})
test('choosing any completed entry midair preserves the flight until the landing',()=>{
  for(const p of pads)for(let i=0;i<4;i++){
    const s=Object.assign(newRun(),{island:p.id,x:p.x,z:p.z,y:p.y,blooms:7,sights:1,verse:3,stars:31})
    update(s,idle,1/90)
    assert.equal(s.flight.to,p.to)
    setCourse(s,i,null,true)
    assert.equal(destination(s),s.flight)
    for(let j=0;j<210&&s.flight;j++)update(s,idle,1/90)
    assert.equal(s.island,p.to);assert.ok(destination(s))
    if(i!==p.to)assert.ok(destination(s).to!=null)
    if(i===2&&i===p.to){assert.ok(s.fox);assert.equal(s.visit,false)}
  }
})
test('journal routes survive a reload and yield to coin, ring and story guidance',()=>{
  for(const i of [0,1,2,3]){
    const s=newRun()
    setCourse(s,i,null,true)
    const back=unpack(pack(s))
    assert.equal(back.visit,true);assert.equal(back.course,i)
    assert.equal(destination(back),destination(s))
    for(const [island,ring] of [[0,null],[null,7],[null,null]]){
      setCourse(s,i,null,true);setCourse(s,island,ring)
      assert.equal(s.visit,false)
    }
  }
  const old=unpack('[7,-1,3,0,1200,0,2,0,0,33,-1,1,7,31,2]')
  assert.deepEqual([old.course,old.verse,old.visit],[2,2,false])
  for(const course of [null,4])assert.equal(unpack(pack({...newRun(),course,visit:true})),null)
})
test('chorus in the spring is optional at every landing and out of the way of guidance',()=>{
  const here={...newRun(),...pond,island:1}
  assert.ok(atSpring(here))
  assert.equal(pond.x,streams[0].sx)
  assert.equal(pond.z,streams[0].z+islands[1].z)
  for(const p of pads)if(p.to===1)assert.equal(atSpring({...here,...trace(p,1)}),false)
  for(const props of [{island:3},{ground:false},{flight:{}},{follow:{}},{course:4},{hunt:true},{windRoute:[]}]){
    assert.equal(atSpring({...here,...props}),false)
  }
})
test('three frog verses can be copied by sight, retry only the current one, and wait indefinitely',()=>{
  for(const dt of [1/120,1/60,.06,.09]){
    const q=startChorus(),silent=()=>{}
    function listen(){
      const visible=[],heard=[]
      for(let j=0;j<1200&&q.phase!=='echo';j++){
        assert.equal(answer(q,0,silent),false)
        const previous=q.lit
        conduct(q,dt,(kind,n)=>{if(kind==='frog')heard.push(n)})
        if(q.lit>=0&&q.phase==='show'&&previous!==q.lit)visible.push(q.lit)
      }
      assert.equal(q.phase,'echo');assert.deepEqual(visible,heard)
      return visible
    }
    for(let i=0;i<3;i++){
      const phrase=listen()
      assert.equal(phrase.length,i+2)
      for(let n=0;n<2;n++)answer(q,n?(phrase[1]+1)%3:phrase[0],silent)
      assert.equal(q.phase,'retry');assert.equal(q.verse,i)
      assert.deepEqual(listen(),phrase)
      for(let j=0;j<15000;j++)conduct(q,dt,silent)
      assert.equal(q.phase,'echo')
      for(const [k,n] of phrase.entries())assert.equal(answer(q,n,silent),k===phrase.length-1)
      assert.equal(q.verse,i+1)
    }
    assert.equal(q.phase,'done')
    assert.equal(answer(q,1,silent),false)
  }
})
test('all chorus checkpoints survive journaling, including a reward with no other progress and v6 migration',()=>{
  for(let verse=0;verse<4;verse++){
    const s=unpack(pack({...newRun(),stars:31,blooms:7,sights:1,verse}))
    assert.deepEqual([s.stars,s.blooms,s.sights,s.verse],[31,7,1,verse])
  }
  const slot=journal(()=>({getItem(){},setItem(){}}))
  slot.write({...newRun(),verse:3})
  assert.equal(startChorus(slot.saved.verse).phase,'done')
  assert.equal(unpack('[6,-1,3,0,1200,0,-1,0,0,33,-1,1,7,31]').verse,0)
  for(const verse of [-1,2.33,4])assert.equal(unpack(pack({...newRun(),verse})),null)
})
test('the field reel can be used on foot without activating at the three landing spots or overriding a route',()=>{
  const here=Object.assign(newRun(),reel,{island:3})
  assert.ok(atKite(here))
  for(const p of pads)if(p.to===3)assert.equal(atKite({...here,...trace(p,1)}),false)
  for(const props of [{island:2},{ground:false},{flight:{}},{follow:{}},{course:1},{hunt:true},{windRoute:[]}]){
    assert.equal(atKite({...here,...props}),false)
  }
})
test('each kite star can be reached first, with no duplicate scores and no automatic pickup at rest',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720],[1920,810]]){
    const aspect=width/height
    for(const dt of [1/90,1/30,.06,.09]){
      const idle=startKite(0)
      for(let i=0;i<15/dt;i++)flyKite(idle,0,0,dt,aspect,height)
      assert.equal(idle.mask,0)
      for(const [j,[x,y]] of targets.entries()){
        const k=startKite(0)
        k.aim={x,y}
        let score=0
        for(let i=0;i<2.3/dt;i++)if(flyKite(k,0,0,dt,aspect,height))score++
        assert.equal(k.mask,1<<j,JSON.stringify({width,height,j,dt,got:k.mask}))
        assert.equal(score,1)
        flyKite(k,-1,0,dt,aspect,height)
        assert.equal(k.aim,null)
      }
    }
  }
})
test('all 32 star sets round-trip alongside whale and grove discoveries, v5 loads without stars',()=>{
  for(let stars=0;stars<32;stars++){
    const restored=unpack(pack({...newRun(),stars,sights:1,blooms:7}))
    assert.deepEqual([restored.stars,restored.sights,restored.blooms],[stars,1,7])
  }
  const previous=unpack('[5,-1,3,0,1200,0,-1,0,0,33,-1,1,7]')
  assert.deepEqual([previous.stars,previous.sights,previous.blooms],[0,1,7])
  for(const stars of [-1,32,.5])assert.equal(unpack(pack({...newRun(),stars})),null)
})
test('all six blossom orders are walkable from Windward with the same crystal objective',()=>{
  const entry=pads.find(p=>p.to===2&&p.id===0)
  for(const first of buds)for(const second of buds)if(first!==second){
    const order=[first,second,buds.find(b=>b!==first&&b!==second)]
    const s=Object.assign(newRun(),trace(entry,1),{island:2,yaw:entry.yaw})
    const log=[]
    const report=(e,o)=>{if(e==='bloom')log.push(o.bit)}
    // The shortest line from the landing site to the western bud brushes the
    // southern one. Walk around the outside of its tree for a west-first run.
    const approach=first===buds[1]?[{x:-20,z:7},{x:-23.4,z:6.3},{x:-25.38,z:3.4}]:[]
    for(const goal of [...approach,...order]){
      for(let n=0;n<290&&(goal.bit?!(s.blooms&goal.bit):dist(s,goal)>.24);n++){
        const target=goal.bit?walkPath(s,goal)[0]:goal
        assert.ok(target)
        const dx=target.x-s.x,dz=target.z-s.z,len=Math.hypot(dx,dz)
        update(s,{x:(dx*Math.cos(s.yaw)+dz*Math.sin(s.yaw))/len,
          y:(dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw))/len},.01,report)
      }
      for(let i=0;i<31;i++)update(s,idle,.01,report)
      assert.equal(s.island,2)
      if(!goal.bit){assert.equal(s.blooms,0);continue}
      assert.ok(s.blooms&goal.bit)
      assert.equal(s.falls,0)
      assert.equal(destination(s),gems[1])
      if(s.blooms!==7){
        const next=petalTarget(s)
        assert.ok(!(s.blooms&next.bit)&&walkPath(s,next))
        assert.ok(!s.fox)
      }
    }
    assert.deepEqual(log,order.map(b=>b.bit))
    assert.equal(s.blooms,7)
    assert.equal(petalTarget(s),undefined)
    assert.ok(s.fox)
    update(s,{...idle,jump:true},.01)
    assert.equal(s.fox.hop,s.elapsed)
  }
})
test('the fox stays in the grove and returns on the next visit, route tracking takes priority',()=>{
  const s=Object.assign(newRun(),{blooms:1,island:2,x:-18,z:2,y:1.2})
  assert.ok(petalTarget(s))
  for(const override of [{flight:{}},{lookPad:true},{follow:{}},{course:0},{hunt:true},{windRoute:[]}]){
    assert.equal(petalTarget({...s,...override}),undefined)
  }
  s.blooms=7
  update(s,idle,.01)
  assert.ok(s.fox)
  const p=pads.find(p=>p.id===2&&p.to===0)
  Object.assign(s,{x:p.x,z:p.z})
  update(s,idle,.01)
  assert.ok(s.flight)
  assert.equal(s.fox,null)
  while(s.flight)update(s,idle,.01)
  assert.equal(s.island,0)
  assert.equal(s.fox,null)
  Object.assign(s,{island:2,x:-18,z:2,y:1.2})
  update(s,idle,.01)
  assert.ok(s.fox)
})
test('all bloom progress saves independently of whale sightings and older saves stay valid',()=>{
  for(const sights of [0,1])for(let blooms=0;blooms<8;blooms++){
    const s=unpack(pack({...newRun(),sights,blooms}))
    assert.equal(s.sights,sights)
    assert.equal(s.blooms,blooms)
  }
  const legacy=unpack('[4,-1,3,0,1200,0,-1,0,0,33,-1,1]')
  assert.equal(legacy.sights,1)
  assert.equal(legacy.blooms,0)
  for(const blooms of [8,255,-1])assert.equal(unpack(pack({...newRun(),blooms})),null)
})
test('the telescope is available on foot, off the wind lanes, with no active route',()=>{
  const s=Object.assign(newRun(),{x:telescope.x-1.25,z:telescope.z})
  assert.equal(canWatch(s),true)
  assert.equal(baseAt(s.x,s.z),0)
  assert.ok(obstacles.some(b=>b.i===0&&inside(telescope.x,telescope.z,b)))
  assert.ok(!obstacles.some(b=>b.i===0&&inside(s.x,s.z,b,.32)))
  for(const state of [newRun(),...pads,{island:1},{flight:{}},{ground:false},{hunt:true},{follow:{}},{course:3},{windRoute:{}}]){
    assert.equal(canWatch({...s,...state}),false)
  }
})
test('a lone discovery saves, survives a fall and clears on restart, v3 starts undiscovered',()=>{
  const s=newRun(),db=new Map()
  const book=()=>journal(()=>({setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k),removeItem:k=>db.delete(k)}))
  s.sights=1
  respawn(s)
  assert.equal(book().write(s),true)
  assert.equal(book().saved.sights,1)
  assert.equal(unpack('[3,-1,3,0,1200,0,-1,0,0,33,-1]').sights,0)
  for(const sights of [-1,2])assert.equal(unpack(pack({...s,sights})),null)
  book().write(newRun())
  assert.equal(book().saved,null)
})
test('every missing crystal can be reached directly from the seal without tracking coins',()=>{
  let count=0
  for(let mask=0;mask<8;mask++)for(const id of [1,2,3]){
    const found=new Set([1,2,3].filter(i=>mask&(1<<i-1)))
    const s=Object.assign(newRun(),gate,{found})
    assert.equal(atSeal(s),mask!==7)
    const valid=!found.has(id)
    assert.equal(chooseCrystal(s,id),valid)
    if(!valid)continue
    const target=destination(s)
    assert.equal(target.to,id)
    lineUp(s,target)
    for(let i=0;i<400&&s.island===4;i++)update(s,idle,1/90)
    assert.equal(s.island,id)
    assert.equal(s.returnPad,null)
    assert.equal(destination(s),gems[id-1])
    assert.ok(!s.won&&!s.hunt&&!s.falls)
    count++
  }
  assert.equal(count,12)
})
test('the closed-gate cue sounds once per visit and does not override optional hunts',()=>{
  const s=Object.assign(newRun(),gate)
  let cues=0
  const frame=()=>update(s,idle,1/90,ev=>{if(ev==='locked')cues++})
  for(let i=0;i<800;i++)frame()
  assert.equal(cues,1)
  assert.ok(chooseCrystal(s,2))
  s.z+=3.35;frame();s.z-=3.35;frame()
  assert.equal(cues,2);assert.equal(s.returnPad,null)
  for(const [i,r] of [[4,null],[2,null],[null,4]]){
    setCourse(s,i,r)
    assert.equal(atSeal(s),false)
    assert.equal(chooseCrystal(s,1),false)
  }
  setCourse(s,null)
  assert.ok(!chooseCrystal(s,4)&&!chooseCrystal(s,0))
  assert.ok(chooseCrystal(s,1))
  setCourse(s,3)
  assert.equal(s.returnPad,null);assert.equal(destination(s).to,3)
})
test('the gate guide waits for all crystals, a tap only looks, and manual input cancels it',()=>{
  const s=Object.assign(newRun(),{x:0,y:3,z:-13,yaw:2.65,island:4,found:new Set([1,2])})
  assert.notEqual(destination(s),gate)
  assert.equal(walkPath(s,gate),null)
  s.found.add(3)
  assert.equal(destination(s),gate)
  lineUp(s,gate)
  for(let i=0;i<17;i++)update(s,idle,1/90)
  assert.deepEqual([s.x,s.z],[0,-13]);assert.ok(s.yaw<1.2)
  for(let i=0;i<32;i++)update(s,idle,1/90)
  assert.ok(s.z<-14)
  update(s,{...idle,x:1},1/90)
  assert.equal(s.follow,null)
  lineUp(s,gate)
  setCourse(s,4)
  assert.ok(s.hunt);assert.equal(s.follow,null);assert.notEqual(destination(s),gate)
})
test('held gate guidance wins from all three landings, courtyard coins and behind both towers',()=>{
  const starts=[...pads.filter(p=>p.to===4).map(p=>trace(p,1)),...islands[4].coins,
    {x:-8,z:-24},{x:8,z:-24},{x:0,z:-30.1}]
  for(const {x,z} of starts){
    const s=Object.assign(newRun(),{x,y:3,z,island:4,yaw:2.81,found:new Set([1,2,3])})
    lineUp(s,gate)
    assert.ok(s.follow,JSON.stringify({x,z}))
    for(let i=0;i<675&&!s.won;i++)update(s,idle,1/90)
    assert.ok(s.won,JSON.stringify([x,z,s.x,s.z]))
    assert.ok(!s.flight&&!s.falls)
  }
})
test('all advertised leaps reach each shrine from ground and surrounding steps',()=>{
  const results=[]
  for(const g of gems){
    let passes=0,blocked=0
    for(let a=0;a<48;a++)for(const d of [1.33,1.63,2.1,2.5,3.25,3.64]){
      const yaw=a*Math.PI/24,x=g.x-d*Math.sin(yaw),z=g.z+d*Math.cos(yaw)
      if(baseAt(x,z)!==g.island)continue
      const s=Object.assign(newRun(),{x,z,y:floorAt(x,z),island:g.island,yaw})
      if(!leapTarget(s,destination(s))){blocked++;continue}
      const events=[]
      for(let t=0;t<100;t++)update(s,{...idle,jump:t===0},1/90,e=>events.push(e))
      assert.ok(s.ground&&s.found.has(g.island)&&!s.leap&&dist(s,g)<1.17)
      assert.equal(events.filter(e=>e==='gem').length,1)
      passes++
    }
    results.push([passes,blocked])
  }
  assert.deepEqual(results,[[250,38],[273,15],[277,11]])
})
test('a neutral leap requires an unobstructed facing, main quest and unclaimed crystal',()=>{
  const dock=()=>Object.assign(newRun(),trace(pads[0],1),{island:1})
  for(const variant of [{yaw:.5},{z:7.45},{manual:true},{x:2.65,z:2,yaw:-2.13},{found:new Set([1])},{course:2},{hunt:true}]){
    const s=Object.assign(dock(),variant)
    assert.ok(!leapTarget(s,destination(s)))
  }
  const s=dock()
  assert.equal(leapTarget(s,destination(s)),gems[0])
  update(s,{...idle,jump:true},1/90)
  assert.equal(s.leap,gems[0])
  update(s,{...idle,x:-1},1/90)
  assert.equal(s.leap,null)
  for(let i=0;i<90;i++)update(s,idle,1/90)
  assert.equal(s.found.size,0)
  const t=dock()
  update(t,{...idle,jump:true,x:1},1/90)
  assert.ok(!t.leap&&t.vx>0&&!t.vz)
  const u=dock()
  update(u,{...idle,jump:true},1/90)
  respawn(u)
  assert.ok(!u.leap)
})
test('a jump just before landing fires once, earlier presses expire in the air',()=>{
  for(const [frames,want] of [[5,1],[13,1],[17,0],[30,0]]){
    const p=pads[0],s=Object.assign(newRun(),{flight:{...p,trail:[],lane:0,bank:0,shift:0},flightTime:p.duration-frames/90,ground:false})
    const events=[]
    for(let i=0;i<120;i++)update(s,{...idle,jump:i===0},1/90,e=>events.push(e))
    assert.equal(events.filter(e=>e==='jump').length,want)
    assert.equal(s.found.size,want)
    assert.equal(s.island,1)
  }
})
test('all 16 approaches align at the hit boundary and report misses only for an active target',()=>{
  for(const p of pads){
    for(const [delta,inside] of [[0,true],[1.269,true],[1.271,false],[2.68,false]]){
      assert.equal(ringAligned({...p,shift:p.side*(ringOffset-delta)}),inside)
    }
    for(const [hunt,steer] of [[true,true],[true,false],[false,false]]){
      const s=Object.assign(newRun(),{x:p.x,y:p.y,z:p.z,yaw:p.yaw,island:p.id})
      if(hunt)setCourse(s,null,p.ring)
      const events=[]
      update(s,idle,1/90)
      for(let j=0;j<200&&s.flight;j++)update(s,{...idle,x:steer?p.side:0},1/90,e=>events.push(e))
      assert.equal(events.filter(e=>e==='miss').length,Number(hunt&&!steer))
      assert.equal(events.filter(e=>e==='ring').length,Number(steer))
      if(hunt&&!steer)assert.equal(destination(s).to,p.id)
    }
  }
})
test('banked glider geometry keeps a four percent horizontal margin in portrait projections',()=>{
  const m=new Mesh(),s=Object.assign(newRun(),{ground:false,glide:true})
  let fitted=0
  for(const aspect of [320/740,390/844,320/568])for(const yaw of [0,.47,1.93,3.14]){
    for(const shift of [-ringOffset,0,ringOffset])for(const phase of [.19,.3,.52,.71,.865,.96]){
      s.flight={shift,duration:1.4};s.flightTime=phase*s.flight.duration
      m.count=0
      m.box(100,0,12,2,1,1,0)
      const first=m.count
      traveler(m,0,0,0,yaw,s.flightTime,s)
      const a=yaw+.29,c=Math.cos(a),f=Math.sin(a)
      const cam=camera(-6.15*f+.45*c,3.65,6.15*c+.45*f,a,.32,1.17,aspect)
      if(fitWings(cam,m,first)<.99)fitted++
      assert.ok(Math.abs(cam.lens[1]/cam.lens[0]-aspect)<1e-6)
      for(let i=first;i<m.count;i+=5){
        const point=cam.project(m.data[i],m.data[i+1],m.data[i+2])
        assert.ok(point.depth>0&&point.x>=.03999&&point.x<=.96001)
      }
    }
  }
  assert.ok(fitted>0)
})
test('holding a regular pad marker walks from any shrine, start or landing despite coin pickups',()=>{
  let checks=0
  for(const p of pads){
    const i=p.id,starts=pads.filter(q=>q.to===i).map(q=>({...trace(q,1),yaw:q.yaw}))
    if(i===0)starts.push(newRun())
    starts.push(...gems.filter(g=>g.island===i))
    for(const a of starts){
      const s=Object.assign(newRun(),{x:a.x,y:floorAt(a.x,a.z),z:a.z,yaw:a.yaw||0,island:i,padLock:.48})
      if(a.h)s.found.add(i)
      setCourse(s,p.to)
      lineUp(s,destination(s))
      for(let j=0;j<460&&!s.flight;j++){
        assert.equal(destination(s),p)
        update(s,idle,1/90)
      }
      assert.equal(s.flight?.to,p.to)
      assert.ok(!s.falls&&!s.won&&!s.follow)
      checks++
    }
  }
  assert.equal(checks,65)
})
test('a tap is stationary, movement, jumping and a new course interrupt the walk',()=>{
  for(const action of ['walk','jump','course','release','finish']){
    const s=newRun(),before={...s},p=destination(s)
    lineUp(s,p)
    for(let j=0;j<20;j++)update(s,idle,1/90)
    assert.equal(dist(before,s),0)
    for(let j=0;j<21;j++)update(s,idle,1/90)
    assert.ok(dist(before,s)>.6)
    if(action==='finish'){
      for(let j=0;j<160&&!s.flight;j++)update(s,idle,1/90)
      assert.equal(s.taken.size,3)
      assert.equal(s.flight?.to,1)
      continue
    }
    if(action==='course')setCourse(s,3)
    else if(action==='release')s.follow=null
    else update(s,{...idle,jump:action==='jump',x:action==='walk'?1:0},1/90)
    assert.ok(!s.follow)
    for(let j=0;j<210;j++)update(s,idle,1/90)
    assert.ok(!s.flight&&s.island===0&&!s.falls)
    if(action==='course')assert.equal(destination(s).to,3)
  }
})
test('any landing or original start can reach every local launch pad by holding the route marker',()=>{
  for(const start of [null,...pads])for(const p of pads){
    if((start?.to??0)!==p.id)continue
    const s=newRun()
    if(start)Object.assign(s,trace(start,1),{island:p.id,yaw:start.yaw,padLock:.48})
    s.found=new Set([1,2,3])
    setCourse(s,null,p.ring)
    assert.equal(destination(s),p)
    lineUp(s,p)
    for(let i=0;i<400&&!s.flight;i++)update(s,idle,1/90)
    assert.equal(s.flight?.to,p.to)
    assert.ok(!s.won&&!s.falls)
    assert.equal(s.follow,null)
  }
})
test('shortest ring hunt costs for all 1,280 positions and inventories match reverse distances',()=>{
  // Work backwards from each finished island. The previous inventory could
  // either have contained the incoming ring, or have just earned it.
  const all=2**ringCount-1
  const distance=islands.map(()=>Array(all+1).fill(Infinity))
  const queue=islands.map((o,i)=>{distance[i][all]=0;return [i,all]})
  for(const [i,mask] of queue)for(const p of pads)if(p.to===i&&mask&(1<<p.ring)){
    for(const prev of [mask,mask^(1<<p.ring)]){
      if(distance[p.id][prev]<Infinity)continue
      distance[p.id][prev]=distance[i][mask]+1
      queue.push([p.id,prev])
    }
  }
  assert.equal(distance[0][0],9)
  for(let i=0;i<islands.length;i++)for(let mask=0;mask<=all;mask++){
    const s=Object.assign(newRun(),{island:i})
    for(let n=0;n<ringCount;n++)if(mask&(1<<n))s.rings.add(n)
    const route=ringRoute(s)
    if(mask===all){assert.equal(route,null);continue}
    let at=i,bits=mask
    for(const p of route){
      assert.equal(p.id,at)
      const next=bits|1<<p.ring
      assert.equal(distance[p.to][next],distance[at][bits]-1)
      at=p.to;bits=next
    }
    assert.notEqual(bits,mask)
  }
})
test('selected routes can be retried in reverse and replaced by a coin or main objective',()=>{
  for(let i=0;i<islands.length;i++)for(let n=0;n<ringCount;n++){
    const s=Object.assign(newRun(),{island:i})
    setCourse(s,null,n)
    assert.equal(trackedRing(s),n)
    assert.equal(s.windRoute.length,pads.some(p=>p.id===i&&p.ring===n)?1:2)
    const p=s.windRoute.at(-1)
    Object.assign(s,{island:p.to,checkpoint:{...trace(p,1),yaw:p.yaw}})
    respawn(s)
    assert.equal(destination(s).to,p.id)
    assert.equal(destination(s).side,-p.side)
    assert.equal(trackedRing(unpack(pack(s))),n)
    setCourse(s,s.island)
    assert.equal(s.windRoute,null)
    assert.ok(destination(s).coin!=null)
    setCourse(s,null)
    assert.ok(!s.hunt&&!s.windRoute)
  }
})
test('active ring routes save from the first pad, accept old saves and reject invalid goals',()=>{
  const store=new Map()
  const db=()=>({getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)})
  const s=newRun()
  setCourse(s,null,4)
  journal(db).write(s)
  assert.equal(trackedRing(journal(db).saved),4)
  const old=unpack('[2,-1,3,0,1200,0,-1,0,0,33]')
  assert.deepEqual([...old.rings],[0,5])
  assert.equal(old.windRoute,null)
  const row=JSON.parse(pack(s))
  for(const goal of [-2,8,1000]){
    row[10]=goal
    assert.equal(unpack(JSON.stringify(row)),null)
  }
  row[10]=0;row[6]=2
  assert.equal(unpack(JSON.stringify(row)),null)
})
test('the relocated trees clear the launch pads and the camera on final approach',()=>{
  for(const [i,[x,z]] of [[0,westOak],[2,groveTrees[1]],[3,millPine]]){
    const at={x:islands[i].x+x,z:islands[i].z+z}
    assert.equal(baseAt(at.x,at.z),i)
    assert.ok(obstacles.some(o=>o.i===i&&dist(o,at)<1e-6))
    for(const p of pads){
      if(p.id===i)assert.ok(dist(p,at)>3)
      if(p.to!==i)continue
      const q=trace(p,1)
      for(let n=0;n<=30;n++){
        const v={x:q.x-.2*n*Math.sin(p.yaw),z:q.z+.2*n*Math.cos(p.yaw)}
        assert.ok(dist(v,at)>3,p.id+' to '+p.to)
      }
    }
  }
})
test('16 crossings allow optional steering and share one ring per undirected lane',()=>{
  const all=new Set()
  for(const p of pads){
    const back=pads.find(q=>q.to===p.id&&q.id===p.to)
    assert.equal(p.ring,back.ring)
    assert.equal(p.side,-back.side)
    all.add(p.ring)
    for(const [sign,owned,hit] of [[1,false,true],[-1,false,false],[0,false,false],[1,true,false]]){
      const s=Object.assign(newRun(),{island:p.id,x:p.x,z:p.z,y:p.y,yaw:p.yaw})
      if(owned)s.rings.add(p.ring)
      const events=[]
      update(s,idle,1/90)
      assert.equal(s.flight.to,p.to)
      const end=trace(p,1)
      let maxShift=0
      for(let j=0;j<200&&s.flight;j++){
        const engage=s.flightTime>.34
        update(s,{...idle,x:engage?sign*p.side:0},1/90,e=>events.push(e))
        if(s.flight)maxShift=Math.max(maxShift,dist(s,trace(s.flight,s.flightTime/s.flight.duration)))
      }
      assert.equal(s.island,p.to)
      assert.ok(s.ground&&dist(s,end)<1e-5)
      assert.ok(sign?maxShift>2:maxShift===0)
      assert.equal(events.filter(e=>e==='ring').length,Number(hit))
      assert.equal(s.rings.size,Number(owned||hit))
      assert.deepEqual(unpack(pack(s)).rings,s.rings)
    }
  }
  assert.equal(all.size,8)
})
test('a ring earned in midair survives a reload at the departure checkpoint, including old saves',()=>{
  const s=unpack('[1,-1,3,0,1200,0,-1,0,0]')
  assert.equal(s.taken.size,2)
  assert.equal(s.rings.size,0)
  for(let j=0;j<50;j++)update(s,idle,1/90)
  const p=pads[0]
  Object.assign(s,{x:p.x,z:p.z})
  update(s,idle,1/90)
  for(let j=0;j<85;j++)update(s,{...idle,x:p.side},1/90)
  assert.ok(s.flight)
  const back=unpack(pack(s))
  assert.deepEqual(back.rings,new Set([0]))
  assert.equal(back.flight,null)
  assert.equal(back.z,newRun().z)
  s.rings=new Set([0,1,2,3,4,5,6,7])
  assert.equal(unpack(pack(s)).rings.size,8)
  const bad=JSON.parse(pack(s));bad[9]=256
  assert.equal(unpack(JSON.stringify(bad)),null)
})
test('every possible arrival and the original spawn reload as safe stationary checkpoints',()=>{
  for(const p of [null,...pads]){
    const s=newRun()
    if(p){s.island=p.to;s.checkpoint={...trace(p,1),yaw:p.yaw}}
    const t=Object.assign(s,{x:100,z:100,y:-8,vx:5,vy:-8,flight:{to:3},falls:9,elapsed:241.765})
    const back=unpack(pack(t))
    assert.equal(back.island,s.island)
    assert.equal(back.flight,null)
    assert.equal(back.ground,true)
    assert.equal(back.yaw,s.checkpoint.yaw)
    assert.equal(baseAt(back.x,back.z),back.island)
    assert.ok(dist(back,s.checkpoint)<1e-6)
    assert.ok(Math.abs(floorAt(back.x,back.z)-back.y)<1e-6)
    assert.equal(back.elapsed,241.765)
    assert.equal(back.falls,9)
    assert.equal(back.vx,0)
    assert.equal(back.vy,0)
  }
})
test('saved inventories restore every bit, companions in order, course, and castle',()=>{
  const s=newRun()
  s.found=new Set([1,2,3])
  s.taken=new Set(coins.map(c=>c.coin))
  s.gateOpen=1;s.friends=[{bird:birds[1]},{bird:birds[0]}]
  setCourse(s,2)
  const data=pack(s),r=unpack(data)
  assert.equal(r.gateOpen,1)
  assert.deepEqual(r.found,s.found)
  assert.deepEqual(r.taken,s.taken)
  assert.equal(r.course,2)
  assert.equal(destination(r).to,2)
  assert.deepEqual(r.friends.map(f=>f.bird.name),['Sunny','Pip'])
  assert.ok(data.length<100)
  for(let i=0;i<30;i++){
    const one=newRun()
    one.taken.add(i)
    assert.deepEqual(unpack(pack(one)).taken,one.taken)
  }
})
test('corrupt or incompatible save data falls back to a playable new game',()=>{
  for(const raw of [null,'{','[]','null','{ "v": 1 }','9'.repeat(256),'[1,-1,0,0,-1,0,0,0,0]','[2,-1,0,0,0,0,0,0,0]','[1,48,0,0,0,0,0,0,0]','[1,-1,1073741824,0,0,0,0,0,0]','[1,-1,0,0,0,0,99,0,0]']){
    assert.equal(unpack(raw),null)
  }
})
test('blocked storage and quota exhaustion keep a temporary copy without updating unrelated data',()=>{
  const s=newRun();s.taken.add(2)
  for(const get of [()=>{throw Error('blocked')},()=>({getItem:()=>null,setItem:()=>{throw Error('full')}})]){
    const j=journal(get)
    assert.equal(j.write(s),false)
    assert.deepEqual(j.saved.taken,s.taken)
    j.write(null)
    assert.equal(j.saved,null)
  }
  const db=new Map([['other','kept']])
  const get=()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)})
  journal(get).write(s)
  assert.deepEqual(journal(get).saved.taken,s.taken)
  journal(get).write(null)
  assert.deepEqual(Array.from(db),[['other','kept']])
})
test('Sky Atlas routes all pairs of islands to a local coin and can clear a course',()=>{
  for(let i=0;i<islands.length;i++)for(let j=0;j<islands.length;j++){
    const s=Object.assign(newRun(),{island:i,x:islands[i].x,z:islands[i].z})
    setCourse(s,j)
    let hops=0
    while(s.island!==j){
      const pad=destination(s)
      assert.equal(pad.id,s.island)
      Object.assign(s,trace(pad,1),{island:pad.to})
      setCourse(s,j)
      assert.ok(++hops<=2)
    }
    const coin=destination(s)
    assert.equal(coin.island,j)
    assert.ok(coin.coin!=null)
    setCourse(s,null)
    assert.equal(s.hunt,false)
    assert.equal(s.course,null)
  }
})
test('Keep Exploring preserves inventory and checkpoints, and the last coin grants one crown',()=>{
  const s=Object.assign(newRun(),{island:4,won:true,checkpoint:{x:5,y:3,z:-15,yaw:1},found:new Set([1,2,3]),taken:new Set([0,1,2])})
  keepExploring(s)
  assert.equal(s.won,false)
  assert.equal(s.found.size,3)
  assert.equal(localCount(s,0),3)
  assert.equal(s.z,-15)
  const {events,steps}=route(true,true)
  assert.equal(events.filter(e=>e==='crown').length,1)
  assert.deepEqual(steps.filter(e=>e.events.includes('win')).map(e=>e.taken),[19,30])
  assert.equal(events.at(-1),'win')
})
test('the same journey can finish with friends, then earn the crown and the wings',()=>{
  const {events,steps}=route(true,true,true)
  const awards=steps.filter(e=>e.events.includes('win')).map(e=>[e.found,e.taken,e.rings])
  assert.deepEqual(awards,[[3,19,4],[3,30,5],[3,30,8]])
  for(const [event,n] of [['crown',1],['friend',2],['ring',8],['return',0]]){
    assert.equal(events.filter(e=>e===event).length,n)
  }
})
test('starting point, ruins and castle coin routes are safe even with an unlocked gate',()=>{
  for(const i of [0,1,4])for(const a of islands[i].coins)for(const c of islands[i].coins){
    if(a===c)continue
    const taken=new Set(islands[i].coins.filter(b=>b!==c).map(b=>b.coin))
    const s=Object.assign(newRun(),{x:a.x,y:floorAt(a.x,a.z),z:a.z,island:i,found:new Set([1,2,3]),taken})
    setCourse(s,i)
    lineUp(s,c)
    for(let j=0;j<450&&!s.taken.has(c.coin)&&!s.falls&&!s.flight&&!s.won;j++)update(s,idle,1/90)
    assert.ok(!s.won&&!s.flight&&!s.falls&&s.taken.has(c.coin),a.coin+' to '+c.coin)
  }
})
test('coin trail bends around Goldleaf Mill and manual movement overrides it',()=>{
  const c=coins[23]
  const s=Object.assign(newRun(),{island:3,x:18.3,z:.56,y:islands[3].y,hunt:true})
  const path=walkPath(s,c)
  assert.ok(path.length>1)
  assert.equal(path.at(-1),c)
  lineUp(s,c)
  for(let j=0;j<17;j++)update(s,idle,1/90)
  assert.equal(s.x,18.3)
  assert.equal(s.z,.56)
  for(let j=0;j<25;j++)update(s,idle,1/90)
  assert.ok(s.z<0)
  update(s,{...idle,x:1},1/90)
  assert.equal(s.follow,null)
  assert.equal(s.autoTurn,0)
})
test('sampled coin paths avoid wind pads, falls and solid buildings on both bird islands',()=>{
  let count=0
  for(const bird of birds){
    const i=bird.island,o=islands[i]
    for(let x=o.x-7;x<o.x+7;x+=.74)for(let z=o.z-7;z<o.z+7;z+=.73){
      if(baseAt(x,z)!==i||pads.some(p=>dist({x,z},p)<1.22)||obstacles.some(o=>inside(x,z,o,.22)))continue
      for(const c of bird.coins){
        const taken=new Set(bird.coins.filter(b=>b!==c).map(b=>b.coin))
        const s=Object.assign(newRun(),{x,y:floorAt(x,z),z,island:i,hunt:true,taken})
        lineUp(s,c)
        const info=()=>JSON.stringify({x,z,coin:c.coin,at:[s.x,s.z],route:s.follow?.steps})
        if(!s.follow)assert.fail(info())
        for(let j=0;j<450&&!s.taken.has(c.coin)&&!s.falls&&!s.flight;j++)update(s,idle,1/90)
        if(!s.taken.has(c.coin)||s.falls||s.flight||s.follow)assert.fail(info())
        count++
      }
    }
  }
  assert.ok(count>=4000)
  console.log(count,'local coin routes checked')
})
test('friends require all seven local coins, join once and stay after a fall',()=>{
  for(const b of birds){
    const s=Object.assign(newRun(),{island:b.island,hunt:true}),events=[]
    assert.equal(b.coins.length,7)
    for(const c of coins)if(c.island!==b.island)s.taken.add(c.coin)
    const pickups=[...b.coins].reverse()
    for(const c of pickups){
      assert.equal(birdTask(s),b)
      assert.equal(s.friends.length,0)
      Object.assign(s,{x:c.x,y:floorAt(c.x,c.z),z:c.z})
      assert.equal(destination(s),c)
      update(s,idle,.01,e=>events.push(e))
      update(s,idle,.01,e=>events.push(e))
    }
    assert.equal(events.filter(e=>e==='friend').length,1)
    assert.equal(s.friends[0].bird,b)
    assert.equal(s.hunt,false)
    assert.equal(birdTask(s),null)
    s.checkpoint={x:s.x,y:s.y,z:s.z,yaw:s.yaw}
    s.y=-8
    for(let i=0;i<150;i++)update(s,idle,.01)
    assert.equal(s.falls,1)
    assert.ok(dist(s.friends[0],s)<1.58)
    assert.equal(newRun().friends.length,0)
  }
})
test('the coin guide yields to the normal quest on takeoff',()=>{
  for(const b of birds){
    const p=pads.find(p=>p.id===b.island)
    const s=Object.assign(newRun(),{x:p.x,y:p.y,z:p.z,island:b.island,hunt:true})
    const coin=destination(s)
    assert.ok(b.coins.includes(coin))
    assert.ok(b.coins.every(c=>dist(s,c)>=dist(s,coin)))
    s.taken.add(coin.coin)
    assert.notEqual(destination(s),coin)
    update(s,idle,.01)
    assert.ok(s.flight)
    assert.equal(s.hunt,false)
    assert.equal(birdTask(s),null)
  }
})
test('ordinary and full side routes reach the castle with zero and two companions',()=>{
  for(const [extra,count] of [[false,0],[true,2]]){
    const {events}=route(extra)
    assert.equal(events.filter(e=>e==='friend').length,count)
    assert.equal(events.at(-1),'win')
  }
})
test('all 16 pads have a reverse and clear landings',()=>{
  assert.equal(pads.length,16)
  for(const p of pads){
    assert.ok(pads.some(q=>q.to===p.id&&q.id===p.to))
    const end=trace(p,1)
    assert.equal(baseAt(p.x,p.z),p.id)
    assert.equal(baseAt(end.x,end.z),p.to)
    assert.ok(Math.abs(floorAt(end.x,end.z)-end.y)<1e-6)
    assert.ok(!obstacles.some(o=>inside(end.x,end.z,o,.22)))
  }
})
test('all 30 coins above their own terrain, outside solid objects',()=>{
  assert.equal(coins.length,30)
  for(const c of coins){
    assert.ok(baseAt(c.x,c.z)>=0)
    assert.ok(c.y>=floorAt(c.x,c.z))
    assert.ok(!obstacles.some(o=>inside(c.x,c.z,o,.22)))
  }
})
test('closed gate rejects two crystals and opens on third',()=>{
  const s=Object.assign(newRun(),gate,{island:4,found:new Set([1,2])})
  const events=[]
  update(s,idle,1/90,k=>events.push(k))
  assert.equal(s.won,false);assert.ok(events.includes('locked'))
  s.found.add(3);update(s,idle,1/90,k=>events.push(k))
  assert.ok(s.won);assert.ok(events.includes('win'))
})
test('fall returns to last checkpoint, retaining collectibles',()=>{
  const s=Object.assign(newRun(),{x:-32,y:-6.4,ground:false,island:1,checkpoint:{x:0,y:.2,z:6.9,yaw:0}})
  s.found.add(1);s.taken.add(2)
  update(s,idle,1/90)
  assert.equal(s.falls,1);assert.equal(s.z,6.9)
  assert.equal(s.found.size,1);assert.equal(s.taken.size,1)
})
test('jump and glide slow the descent when held',()=>{
  const s=newRun()
  update(s,{...idle,jump:true},1/90)
  for(let i=0;i<59;i++)update(s,{...idle,held:true},1/90)
  assert.ok(s.glide&&s.vy>=-2.15&&s.y>1)
})
test('reachable victory from spawn with only movement and jump',()=>{
  const {events,steps}=route()
  assert.equal(steps.at(-1).found,3)
  assert.equal(events.at(-1),'win')
})
test('a guidance target is always reachable from this island',()=>{
  for(let mask=0;mask<8;mask++)for(let i=0;i<5;i++){
    const s=Object.assign(newRun(),islands[i],{island:i})
    for(const g of gems)if(mask&(1<<(g.island-1)))s.found.add(g.island)
    let visits=new Set()
    while(true){
      assert.ok(!visits.has(s.island),'route loop')
      visits.add(s.island)
      const p=destination(s)
      if(p===gate){
        assert.equal(s.island,4);assert.equal(s.found.size,3);break
      }
      if(gems.includes(p)){
        assert.equal(s.island,p.island);assert.ok(!s.found.has(s.island));break
      }
      assert.ok(pads.includes(p)&&p.id===s.island)
      Object.assign(s,trace(p,1),{island:p.to})
    }
  }
})
test('route between outer islands points to the central transfer pad',()=>{
  for(const i of [2,3]){
    const s=Object.assign(newRun(),islands[i],{island:i,found:new Set([1,i])})
    const p=destination(s)
    assert.equal(p.id,i);assert.equal(p.to,1)
    Object.assign(s,trace(p,1),{island:p.to})
    assert.equal(destination(s).to,5-i)
  }
})
test('the first guide follows the central coin trail and a launch preserves lateral position',()=>{
  const s=newRun()
  const p=destination(s)
  assert.equal(p.to,1)
  Object.assign(s,{x:p.x+.47,z:p.z+.79})
  update(s,{...idle,y:1},1/90)
  assert.ok(s.flight)
  assert.equal(s.flight.x,s.x);assert.equal(s.flight.z,s.z)
  const old=trace(p,1),end=trace(s.flight,1)
  assert.ok(Math.hypot(old.x-end.x,old.z-end.z)<1e-5)
})
test('five springs connect to solid terrain and spill precisely over the last occupied tile',()=>{
  assert.equal(streams.length,5)
  for(const q of streams){
    const origin=islands[q.island]
    for(const ch of q.channels){
      assert.ok(wet(q.island,ch.x,q.z))
      assert.ok(!wet(q.island,ch.x,ch.z+.12))
      for(const dx of [-.49,0,.49]){
        const x=origin.x+ch.x+ch.w*dx
        for(let z=q.z;z<ch.z;z+=.15)assert.equal(baseAt(x,z+origin.z),q.island)
        assert.equal(baseAt(x,ch.z+origin.z-.01),q.island)
        assert.equal(baseAt(x,ch.z+origin.z+.01),-1)
      }
    }
  }
})
test('water excludes the full rotated footprint of every wind pad',()=>{
  for(const p of pads){
    const o=islands[p.id],c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
      const a=i*1.13/12,b=j*1.06/12
      assert.ok(!wet(p.id,p.x-o.x+a*c-b*s,p.z-o.z+b*c+a*s),p.id+' to '+p.to)
    }
  }
})
test('an unlocked gate opens once within sight, never on a partial collection',()=>{
  const s=Object.assign(newRun(),{x:0,y:3,z:-13,island:4})
  const events=[],tick=()=>update(s,idle,1/90,k=>events.push(k))
  s.found.add(2);s.found.add(3)
  for(let i=0;i<120;i++)tick()
  assert.equal(s.gateOpen,0)
  s.found.add(1)
  Object.assign(s,{x:0,y:.2,z:6.9,island:1})
  for(let i=0;i<120;i++)tick()
  assert.equal(s.gateOpen,0)
  Object.assign(s,{x:0,y:3,z:-13,island:4})
  for(let i=0;i<54;i++)tick()
  assert.ok(s.gateOpen>0&&s.gateOpen<1)
  for(let i=0;i<140;i++)tick()
  assert.equal(s.gateOpen,1)
  assert.equal(events.filter(k=>k==='opening').length,1)
  assert.equal(newRun().gateOpen,0)
})
test('all three shrine activations survive a fall and reset for a new game',()=>{
  const s=newRun()
  for(const i of [2,3,1]){
    const g=gems[i-1]
    Object.assign(s,{island:i,x:g.x,y:floorAt(g.x,g.z),z:g.z})
    update(s,idle,1/90)
    assert.equal(s.litAt[i],s.elapsed)
  }
  const times=s.litAt.slice()
  Object.assign(s,{x:43,y:-7})
  update(s,idle,1/90)
  assert.deepEqual(s.litAt,times)
  assert.deepEqual(newRun().litAt,[0,0,0,0])
})

test('the Skyship only boards on land, after a delivery and before victory',()=>{
  const s=newRun()
  assert.ok(canBoard(s))
  for(const state of [{ground:false},{flight:{}},{rescue:{}},{won:true},{call:{done:false}}])assert.ok(!canBoard({...s,...state}))
  assert.ok(canBoard({...s,call:{done:true}}))
  const r=manifest(s)
  assert.equal(r.index,0)
  course(r,-1);assert.equal(r.index,7)
  course(r,1);assert.equal(r.index,0)
  r.depart=0;course(r,1);assert.equal(r.index,0)
})
test('the logbook unlocks only the lantern stop, crew and recommended port match each save',()=>{
  const s=newRun()
  for(let i=0;i<16;i++){
    Object.assign(s,{sights:i&1,stars:i&2?31:30,blooms:i&4?7:3,verse:i&8?3:2})
    const list=voyages(s)
    assert.equal(list.length,i===15?9:8)
    if(i===15){arrive(s,list[8]);assert.ok(atNight(s))}
  }
  Object.assign(s,{shells:4,bells:15,taken:new Set(coins.map(c=>c.coin))})
  const full=unpack(pack(s))
  assert.equal(passengers(full),5)
  assert.equal(manifest(full).index,7)
  const old=unpack(pack({...s,shells:0,bells:0}))
  assert.equal(passengers(old),3)
  assert.equal(passengers(newRun()),0)
  assert.equal(manifest(newRun()).list[0].n,0)
})
test('all skyship landings are on solid open ground and grant no pickups, companions or victory',()=>{
  const list=voyages({...newRun(),sights:1,verse:3,blooms:7,stars:31})
  for(const p of list)for(const found of [new Set(),new Set([1,2,3])]){
    const s={...newRun(),found,elapsed:5}
    if(p.name==='Lantern Night')Object.assign(s,{sights:1,verse:3,blooms:7,stars:31})
    const crew=passengers(s)
    arrive(s,p)
    assert.equal(baseAt(s.x,s.z),p.id)
    assert.equal(floorAt(s.x,s.z),p.y)
    assert.ok(!obstacles.some(b=>b.i===p.id&&inside(s.x,s.z,b,.25)),p.name)
    assert.ok(!pads.some(q=>q.id===p.id&&dist(q,s)<1.16),p.name)
    const events=[]
    for(let i=0;i<180;i++)update(s,idle,1/90,name=>events.push(name))
    assert.ok(s.ground&&!s.won&&!s.flight&&!s.rescue)
    assert.equal(s.island,p.id)
    assert.equal(s.taken.size+s.rings.size+s.falls,0)
    assert.equal(passengers(s),crew)
    assert.ok(events.every(e=>e==='locked'||e==='opening'),p.name+' '+events)
    if(p.name==='Castle Gate')assert.equal(atSeal(s),found.size===0)
  }
})
test('ship travel keeps collection flags in save formats 8, 9 and 10 and restores a regular checkpoint',()=>{
  for(const v of [8,9,10]){
    const origin={...newRun(),elapsed:500,sights:1,bells:v===8?0:15,shells:v===10?4:0,blooms:7,verse:3,stars:31,
      taken:new Set([1,2,3]),rings:new Set([0,7]),found:new Set([1,2]),falls:2}
    for(const stop of voyages(origin)){
      const s=unpack(pack(origin))
      setCourse(s,null,2)
      arrive(s,stop)
      const raw=pack(s),again=unpack(raw)
      assert.equal(JSON.parse(raw)[0],v)
      assert.ok(again&&again.ground&&!again.flight)
      assert.equal(again.island,stop.id)
      assert.ok(dist(again,s.checkpoint)<.01)
      assert.equal(again.windRoute,null)
      assert.equal(again.hunt,stop.unit==='coins')
      for(const key of ['bells','shells','taken','found','rings','sights','stars','blooms','verse','falls','elapsed'])assert.deepEqual(again[key],origin[key])
    }
  }
})
test('deck camera, takeoff and landing all render without mutating either traveler',()=>{
  const m=new Mesh(8192)
  for(const blue of [false,true]){
    const s=unpack(pack({...newRun(),sights:1,bells:15,shells:4,blooms:7,verse:3,stars:31,taken:new Set(coins.map(c=>c.coin))}))
    s.blue=blue
    const saved=structuredClone(s),r=manifest(s)
    r.depart=0
    for(let i=0;i<r.list.length;i++){
      r.index=i
      for(const aspect of [390/844,1,16/9,844/390])for(let j=0;j<=8;j++){
        m.count=0
        const cam=deck(m,s,{ship:r,time:j*shipTime/8},aspect)
        assert.ok([...cam.eye,...cam.lens,cam.pitch,cam.yaw].every(Number.isFinite))
        assert.ok(m.count>0)
        if(j===8){
          const p=r.list[i],c=cam.project(p.x,p.y+1,p.z)
          assert.ok(c.depth>0&&Math.abs(c.x-.5)<.01&&c.y>.39&&c.y<.63)
        }
      }
    }
    assert.deepEqual(s,saved)
  }
})

test('Fly together is optional and offered once with every nonempty crew',()=>{
  for(let mask=0;mask<32;mask++){
    const s=newRun()
    s.friends=birds.filter((b,i)=>mask&(1<<i)).map(bird=>({bird}))
    if(mask&4)s.shells=4
    if(mask&8)s.blooms=7
    if(mask&16)s.bells=15
    const r=manifest(s)
    assert.equal(invite(s,r,1.33),false)
    r.depart=1
    assert.equal(invite(s,r,1.89),false)
    assert.equal(invite(s,r,2),!!mask)
    assert.equal(invite(s,r,4),!!mask)
    assert.equal(invite(s,r,4.1),false)
    r.rally=2
    assert.equal(invite(s,r,3),false)
  }
})
test('formation gently extends the glide after the call window, solo travel keeps the same duration',()=>{
  const r={depart:0},f={depart:0,rally:1.8}
  for(const dt of [1/60,1/144,.06,.09]){
    let t=0,last=0
    while(last<1){
      t+=dt
      const phase=voyagePhase(f,t)
      assert.ok(phase>last&&phase-last<=dt/shipTime+.000001)
      if(t<=shipTime*.701)assert.equal(phase,voyagePhase(r,t))
      last=phase
    }
    assert.ok(t>=5.68&&t<5.68+dt)
  }
  assert.equal(voyagePhase({depart:null},100),0)
  assert.equal(voyagePhase(r,shipTime),1)
})
test('flying friends preserve each cape and all inventory during the nine descents',()=>{
  const m=new Mesh(8192)
  for(const blue of [false,true]){
    const s=unpack(pack({...newRun(),sights:1,bells:15,shells:4,blooms:7,verse:3,stars:31,taken:new Set(coins.map(c=>c.coin))}))
    s.blue=blue
    const saved=structuredClone(s),r=manifest(s)
    r.depart=.73;r.rally=2.12
    for(let i=0;i<9;i++){
      r.index=i
      for(const aspect of [390/844,320/568,1,1280/720,844/390])for(const at of [2.92,3.54,3.96,4.44,4.85,5.42,5.68]){
        m.count=0
        const cam=deck(m,s,{ship:r,time:r.depart+at},aspect)
        assert.ok([...cam.eye,...cam.lens,cam.pitch,cam.yaw].every(Number.isFinite))
        for(let k=0;k<m.count;k+=120)assert.ok(Number.isFinite(m.data[k]+m.data[k+1]+m.data[k+2]))
        if(at>3.46&&at<4.86){
          const [x,y,z]=cam.focus
          const face=cam.project(x,y+1.35,z)
          assert.ok(face.x>.48&&face.x<.52&&face.y>.35&&face.y<.71)
        }
      }
    }
    assert.deepEqual(s,saved)
  }
})
