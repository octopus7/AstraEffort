import { test } from 'node:test'
import assert from 'node:assert/strict'
import {Run,missions,magSize,volleySpacing,inBite,frameStep,pulseRange,sporeTime,inLane,rootTime,inStrike,gateCue,meleeCue} from './src/combat.js'
import {labelSpace} from './src/labels.js'
import {fireGesture,cooldowns} from './src/thumb.js'
import {sight,priority} from './src/target.js'
import {wisps,chargeTime,intercept} from './src/wisp.js'
import {crossing,volleyRisk} from './src/volley.js'
const idle={x:0,z:0}
function closePack(x,lanes,level=2){
  const run=new Run(level)
  run.player.x=x
  run.feed=[]
  const ground=run.enemies.find(e=>e.contact)
  assert(ground)
  run.enemies=lanes.map(([centre,half,warn],id)=>({
    ...ground,x:centre,z:0,id,warn,bite:{x:centre,half,z:0,length:4.6}
  }))
  return run
}
test('the first harmful bite owns the alert, while a locked area retains its own dodge',()=>{
  const run=closePack(0,[[0,1.42,.48],[.9,1.3,.21],[3,1.1,.08]])
  assert.equal(meleeCue(run).foe.id,1)
  run.player.immune=.31
  assert.equal(meleeCue(run).foe.id,0)
  run.player.immune=.61
  assert(!meleeCue(run))
  run.player.immune=0
  run.strikes.push({x:0,z:3,radius:2,t:1})
  assert.equal(meleeCue(run).dash,0)
  run.strikes.length=0
  run.spores={x:0,half:2,t:.72}
  assert.equal(meleeCue(run).dash,0)
  run.spores=null
  run.sweep={x:1}
  assert.equal(meleeCue(run).dash,0)
  run.player.x=-3.8
  assert(!meleeCue(run))
})
test('a neutral melee dodge avoids the other attacker, but a held direction wins',()=>{
  let cases=0
  for(const dt of [1/120,1/60,.033,.065])for(const sign of [-1,1]){
    for(const half of [1.264,1.58,2.465])for(const manual of [false,true]){
      const run=closePack(sign,[[sign,half,.59],[-3.18*sign,1.58,.53]])
      const cue=meleeCue(run)
      assert.equal(cue.dash,sign)
      assert(cue.action.includes(sign>0?'RIGHT':'LEFT'))
      for(let i=0;run.time<.65;i++)run.tick(dt,{x:manual&&!i?-sign:0,z:0,dash:!i})
      assert.equal(run.player.hp,manual?88:100)
      cases++
    }
  }
  console.log('two attackers, controlled vs assisted',cases)
})
test('melee advice respects both cooldowns, walking time and map edges',()=>{
  const trapped=closePack(0,[[0,1.58,.5],[-4,1.58,.4],[4,1.58,.4]])
  assert.equal(meleeCue(trapped).action,'PULSE NOW')
  trapped.tick(.065,{...idle,pulse:true})
  assert(!meleeCue(trapped))
  let checks=0
  for(const level of [0,1,2,3,4])for(const dt of [1/120,1/60,.033,.065]){
    for(const side of [-1,1])for(const half of [1.264,1.58,2.465]){
      const x=7.56*side
      const r=closePack(x,[[x,half,.59]],level)
      r.player.dash=1.2
      assert.equal(meleeCue(r).action,'PULSE NOW')
      r.player.pulse=1.2
      assert.equal(meleeCue(r).action,side===1?'<< MOVE LEFT':'MOVE RIGHT >>')
      for(let i=0;r.time<.65;i++)r.tick(dt,{x:-side,z:0})
      assert.equal(r.player.hp,100)
      const late=closePack(x,[[x,half,.05]],level)
      late.player.dash=late.player.pulse=2
      assert.equal(meleeCue(late).action,'EVADE')
      checks++
    }
  }
  console.log('cooldowns, walking and late response',checks)
})
test('volley guidance checks each shot, the entire stopping position and readiness',()=>{
  const r=new Run(3),p=r.player
  const orb=x=>({queen:true,x,y:1.1,z:-5,vx:0,vy:0,vz:10,age:0})
  r.orbs=[orb(-2.38),orb(0),orb(2.38),{...orb(5),queen:false}]
  p.x=6;p.vx=-5;p.vz=0
  const risk=volleyRisk(r)
  assert.equal(risk.paths.length,3)
  assert.equal(risk.threat,r.orbs[2])
  assert(risk.label.startsWith('STOP'))
  assert(!volleyRisk(r,true).stop)
  p.vx=0;assert(!volleyRisk(r).threat)
  p.x=2.38;p.vx=-3
  assert.equal(volleyRisk(r).threat,r.orbs[1])
  assert(volleyRisk(r).label.startsWith('PULSE'))
  p.pulse=2;assert(volleyRisk(r).label.startsWith('DASH'))
  p.dash=1;assert(volleyRisk(r).label.startsWith('DODGE'))
  p.vx=5;assert.equal(volleyRisk(r).label,'KEEP MOVING')
  p.vx=0;p.immune=1;assert(!volleyRisk(r).threat)
  p.pulse=0;r.tick(.05,{...idle,pulse:true})
  assert.equal(volleyRisk(r),undefined)
})
test('edge slides and corners match independently sampled contact times',()=>{
  let total=0,hits=0
  for(const x of [-7.6,-5.8,0,5.8,7.6])for(const z of [-5,1,5.6])
    for(const vx of [-4,0,4])for(const vz of [-4,0,4])for(const dx of [-4,-2,0,2,4]){
      const o={x:x+dx,y:2.21,z:z-8,vx:-dx*.2,vy:-1.3,vz:10}
      const predicted=crossing({x,z,vx,vz},o)
      let actual=Infinity
      for(let n=0;n<=1600;n++){
        const t=n*.001
        const xx=Math.max(-7.6,Math.min(7.6,x+vx*t))-o.x-o.vx*t
        const zz=Math.max(-6,Math.min(5.6,z+vz*t))-o.z-o.vz*t
        if(xx**2+zz**2+(1.1-o.y-o.vy*t)**2<=1.04**2){actual=t;break}
      }
      if(actual<Infinity)hits++
      assert(actual===predicted||Math.abs(predicted-actual)<.00101)
      total++
    }
  console.log('Volley forecasts',total,'hits',hits,'misses',total-hits)
})
test('all three lanes predict the hit within a frame and a pulse clears the burst',()=>{
  let checks=0
  for(const dt of [1/120,1/60,1/30,.065])for(const i of [-1,0,1])for(const pulse of [false,true]){
    const r=new Run(3),p=r.player
    const caster={x:1.2,y:2.65,z:-10,boss:true}
    r.enemies=[];r.feed=['s'];r.spawnTimer=r.strikeTimer=Infinity
    r.orbs=[-1,0,1].map(n=>r.orb(caster,p,n))
    p.x=i*volleySpacing
    const {time,threat}=volleyRisk(r)
    assert.equal(threat,r.orbs[i+1])
    while(r.time<time+.2&&p.hp===100)r.tick(dt,{...idle,pulse:pulse&&r.time>.43})
    assert.equal(p.hp,pulse?100:82)
    if(!pulse)assert(r.time>=time-1e-8&&r.time<time+dt+1e-8)
    else assert(!volleyRisk(r))
    checks++
  }
  assert.equal(checks,24)
})
test('a neutral boost from a locked circle escapes even against a side wall',()=>{
  let cases=0,depth=0
  for(const i of [1,2,3,4])for(const dt of [1/120,1/60,1/30,.065]){
    const r=new Run(i),p=r.player
    r.enemies=[];r.feed=['s'];r.spawnTimer=r.strikeTimer=Infinity
    for(const x of [-7.6,-5.25,-4,0,4,5.25,7.6])for(const z of [-6,0,5.6]){
      for(const dx of [-2.3,-2,-1.69,0,1.69,2,2.3])for(const dz of [-1.9,-.6,0,.6,1.9]){
        const s={x,z,radius:i===1?2.32:2.6,t:rootTime}
        p.x=x+dx;p.z=z+dz
        if(Math.abs(p.x)>7.6||p.z< -6||p.z>5.6||!inStrike(p,s))continue
        r.strikes=[s];p.dash=0
        r.tick(dt,{...idle,dash:true})
        while(p.boost>0)r.tick(dt,idle)
        assert(!inStrike(p,s))
        if(p.dz)depth++
        cases++
      }
    }
  }
  console.log('Neutral escape cases',cases,'depth fallback',depth)
  assert(depth>0)
})
test('a held direction overrides circle escape and damage follows the fixed outer edge',()=>{
  for(const i of [1,2,3,4])for(const dt of [1/120,.065])for(const dx of [0,-1,1]){
    const r=new Run(i),p=r.player
    r.enemies=[];r.feed=['s'];r.spawnTimer=10
    const s={x:0,z:p.z,radius:i===1?2.32:2.6,t:rootTime}
    r.strikes=[s];p.x=2
    assert(!inStrike({x:s.radius,z:p.z},s))
    assert(inStrike({x:s.radius-.001,z:p.z},s))
    r.tick(dt,{x:dx,z:0,dash:true})
    assert.equal(p.dx,dx||1)
    while(r.strikes.length)r.tick(dt,idle)
    assert.equal(p.hp,dx<0?i===1?82:77:100)
    assert.equal(s.x,0)
  }
})
test('Wisp attack paths freeze in the warning frame and match the first contact time',()=>{
  for(const dt of [1/120,1/60,1/30,.065])for(const dir of [-1,0,1])for(const i of [0,1,2,3,4]){
    const r=new Run(i),p=r.player
    r.enemies=[];r.feed=['h'];r.spawn(0)
    const e=r.enemies[0]
    e.attack=0;e.x=e.base=dir*-2;e.z=p.z-10
    r.tick(dt,idle)
    const t0=r.time,lock=e.lock,origin={x:e.x,y:e.y,z:e.z}
    const {time,urgent}=wisps(r)
    assert(urgent&&time>chargeTime)
    const o=lock.bolt
    for(const axis of ['x','z'])assert(Math.abs(o[axis]+o['v'+axis]*o.flight-p[axis])<1e-6)
    for(let f=0;r.time-t0<time+.15;f++){
      r.tick(dt,{x:dir,z:0,dash:dir!==0&&!f})
      if(e.lock){
        assert.equal(e.lock,lock)
        for(const axis of ['x','y','z'])assert(Math.abs(e[axis]-origin[axis])<1e-6)
      }
      if(p.hp<100)break
      if(!dir)assert(Math.abs(wisps(r).time-(time+t0-r.time))<1e-6)
      else if(r.time>t0+.12)assert(!wisps(r)?.urgent)
    }
    assert.equal(p.hp,dir?100:88)
    if(!dir)assert(r.time-t0>=time-1e-7&&r.time-t0-time<=dt+1e-7)
  }
})
test('destroying a charging Wisp cancels its warning, Pulse also stops a released bolt',()=>{
  for(const action of ['kill','interrupt','pulse']){
    const r=new Run(1),e=r.enemies[0]
    r.enemies=[e];r.feed=['s'];r.spawnTimer=10;e.attack=0
    r.tick(.02,idle)
    assert(wisps(r).urgent)
    if(action==='kill')r.damage(e,10,'shot')
    if(action==='pulse'){
      for(let i=0;i<36;i++)r.tick(.02,idle)
      assert.equal(r.orbs.length,1)
    }
    r.tick(.02,{...idle,pulse:action!=='kill'})
    assert.equal(wisps(r),null)
    assert.equal(r.orbs.length,0)
    for(let i=0;i<120;i++)r.tick(.02,idle)
    assert.equal(r.player.hp,100)
  }
})
test('airborne fire checks all paths and restores the warning on re-entry',()=>{
  const r=new Run(1)
  const p=r.player,o={x:0,y:1.1,z:-5,vx:0,vy:0,vz:8,flight:1,age:0}
  assert(Math.abs(intercept(p,o)-.87)<1e-6)
  r.orbs=[o,{...o,x:4,z:-3}]
  assert(wisps(r).urgent)
  p.x=2;assert(!wisps(r).urgent)
  p.x=4;assert(Math.abs(wisps(r).time-.62)<1e-6)
  p.x=0;assert(wisps(r).urgent)
  r.orbs=[{...o,z:6},{...o,queen:true}]
  assert.equal(wisps(r),null)
})
test('walking into a crossing triggers an advance warning, stopping or turning clears it',()=>{
  const r=new Run(1),p=r.player
  r.orbs=[{x:0,y:1.1,z:-1,vx:0,vy:0,vz:8,flight:1,age:.5}]
  p.x=2;p.vx=-4;p.vz=0
  const risk=wisps(r)
  assert(risk.crossing&&risk.urgent&&risk.time<.5)
  for(const vx of [0,4]){
    p.vx=vx
    assert(!wisps(r).urgent)
  }
})
test('auto aim protects the reticle and favors only bites covering the player',()=>{
  const p={x:0,z:3},s={x:210,y:240},e={x:0,z:-1,warn:.4,bite:{x:0,z:-1,length:4.5,half:1.58}}
  const use=sight(390,844,[{getBoundingClientRect:()=>({left:10,top:600,width:100,height:100})}])
  assert.equal(priority(e,p,s,use),2)
  assert.equal(priority({...e,bite:{...e.bite,x:5}},p,s,use),5)
  for(const [x,y] of [[62,649],[119,650],[4,100],[389,240],[240,840]])assert.equal(priority(e,p,{x,y},use),Infinity)
  assert.equal(priority({...e,z:4},p,s,use),Infinity)
})
test('forward boost interrupts ground attacks without damage and skips fliers, bosses and leaps',()=>{
  for(const [kind,leap] of [['s'],['r'],['b'],['h'],['q'],['x'],['r',true]]){
    let hit=0
    const run=new Run(0,tag=>{if(tag==='ram')hit++}),p=run.player
    run.enemies=[];run.feed=[kind];run.spawn(0)
    const e=run.enemies[0]
    e.z=p.z-2.1-e.size;e.attack=0;e.leap=leap
    run.tick(.016,idle)
    const grounded=!!e.contact&&!leap
    if(grounded)assert(e.bite)
    for(let f=0;f<7;f++)run.tick(.065,{x:0,z:f?0:-1,dash:!f})
    assert.equal(hit,grounded?1:0)
    assert.equal(p.hp,100);assert.equal(e.hp,e.full);assert(!e.bite)
    if(grounded)assert(p.z-e.z>=1.84+e.size-1e-5)
  }
})
test('swept diagonal shield reaches the same targets on long and short frames',()=>{
  for(const dt of [1/120,1/60,1/30,.065])for(let j=-20;j<=15;j++){
    let hit=0
    const r=new Run(0,k=>{if(k==='ram')hit++}),e=r.enemies[0]
    r.enemies=[e];r.feed=[];e.x=j/10;e.z=-.42;e.attack=0;e.bite={x:e.x,z:e.z,length:4.55,half:1.58};e.warn=.59
    while(r.time<.2)r.tick(dt,{x:1,z:-1,dash:r.time===0})
    assert.equal(hit,j>=-12?1:0)
  }
})
test('the firing thumb can cast one skill per return, with no movement-finger or stale events',()=>{
  const events=[],classes=new Set(),dash={},pulse={}
  const fire={parentElement:{classList:{
    add:name=>classes.add(name),remove:(...names)=>names.forEach(name=>classes.delete(name))
  }},setPointerCapture:id=>events.push(id)}
  const thumb=fireGesture(fire,dash,pulse,key=>events.push(key))
  thumb.start(8);thumb.start(3)
  thumb.slide(3,pulse);thumb.release(3)
  assert(thumb.active())
  thumb.slide(8,null);thumb.slide(8,dash)
  assert(classes.has('returning'))
  thumb.slide(8,dash);thumb.slide(8,pulse);thumb.slide(3,fire);thumb.slide(8,dash)
  assert.deepEqual(events,[8,'KeyF','Space'])
  thumb.slide(8,fire);thumb.slide(8,pulse);thumb.release()
  assert.equal(classes.size,0)
  assert(!thumb.active())
  thumb.slide(8,dash);thumb.start(9);thumb.release(8)
  assert(thumb.active())
  thumb.release(9)
  assert.deepEqual(events,[8,'KeyF','Space','KeyE',9,'KeyF'])
})
test('the touch timer and charge ring track game time, never showing 0.0 while locked',()=>{
  const button=()=>({dataset:{},style:{getPropertyValue(k){return this[k]},setProperty(k,s){this[k]=s},removeProperty(k){delete this[k]}}})
  const a=button(),b=button()
  cooldowns(a,b,{dash:.925,pulse:2})
  assert.equal(a.style['--charge'],'50%');assert.equal(b.style['--charge'],'75%')
  assert.equal(a.dataset.time,'1.0s');assert.equal(b.dataset.time,'2.0s')
  cooldowns(a,b,{dash:.003,pulse:0})
  assert.equal(a.dataset.time,'0.1s')
  assert.equal(b.dataset.time,undefined)
  cooldowns(a,b,{dash:-.12,pulse:-1})
  assert.equal(a.style['--charge'],undefined)
  assert.equal(a.dataset.time,undefined)
})
test('a pair tunnels out at a fixed point, even after auto-fire cleared the preceding group',()=>{
  for(const dt of [1/120,1/60,.065])for(const ratio of [.32,.925])for(const mode of ['stay','left','right','dash']){
    const strikes=[]
    const run=new Run(2,(tag,s)=>{if(tag==='strike')strikes.push(s)})
    run.fovSlope=ratio
    const p=run.player
    for(const e of run.enemies)run.damage(e,100,'shot')
    while(!run.strikes.length&&run.time<2)run.tick(dt,idle)
    const s=run.strikes[0],start=run.time
    assert(s.pack)
    assert.equal(run.enemies.length,0)
    assert.equal(s.t,rootTime)
    assert.equal(run.kills+run.feed.length,8)
    for(let i=0;i<300&&run.strikes.length;i++){
      run.tick(dt,{x:mode==='left'?-1:mode==='right'?1:0,z:0,dash:mode==='dash'&&i===2})
      assert.equal(s.x,0)
      assert.equal(s.z,3)
    }
    assert(Math.abs(run.time-start-rootTime)<=dt+.00001)
    assert.equal(p.hp,mode==='stay'?77:100)
    assert.deepEqual(strikes,[s])
    assert.equal(run.enemies.length,2)
    const [a,b]=run.enemies
    assert(a.leap&&b.leap&&a.kind==='r'&&b.kind==='r')
    assert(b.x-a.x>2.4)
    assert.equal(run.kills+run.enemies.length+run.feed.length,8)
    let peak=0
    while(run.time-start-rootTime<.63){run.tick(dt,idle);peak=Math.max(peak,a.lift)}
    assert(peak>1.11&&peak<=1.15)
    assert.equal(a.y,a.size)
    assert.equal(b.y,b.size)
    run.tick(dt,{...idle,pulse:true})
    assert.equal(run.kills,5)
    assert.equal(run.enemies.length,0)
  }
})
test('Viridia still delivers seventeen seals with exactly two packs and one late root strike',()=>{
  for(const dt of [1/120,1/60,.065]){
    const impacts=[],victims=new Set()
    const run=new Run(2,(tag,o)=>{
      if(tag==='strike')impacts.push(Boolean(o.pack))
      if(tag==='kill')victims.add(o.id)
    })
    while(!run.outcome&&run.time<40){
      const target=run.enemies[0]
      run.tick(dt,{...idle,shoot:!!target},target)
    }
    assert.equal(run.outcome,'won')
    assert.equal(victims.size,17)
    assert.equal(run.kills,17)
    assert.equal(run.serial,17)
    assert.deepEqual(impacts,[true,true,false])
    assert.equal(run.strikes.length,0)
  }
})
test('two fixed spore lanes on Earth can be escaped to either side or dispersed with a ready pulse',()=>{
  for(const dt of [1/120,1/60,.065]){
    for(const start of [-7.6,0,7.6])for(const mode of ['hold','dash','move','pulse','cooldown','clear']){
      const events=[]
      const run=new Run(0,type=>events.push(type)),p=run.player
      run.startWave(1)
      run.feed=[];run.enemies=[run.enemies[0]]
      run.enemies[0].stun=100
      run.enemies[0].z=-16
      p.x=start
      if(mode==='cooldown')p.pulse=6
      const step=action=>run.tick(dt,{...idle,...action})
      while(!run.spores&&run.time<3)step()
      const lock=run.spores,when=run.time
      assert.equal(lock.t,sporeTime)
      assert.equal(lock.x,start)
      assert(inLane(p.x,lock))
      if(mode==='clear')run.enemies=[]
      for(let n=0;n<400&&run.spores;n++){
        step({dash:mode==='dash'&&n===0,x:mode==='move'?(start>0?-1:1):0,
          pulse:(mode==='pulse'||mode==='cooldown')&&n===0})
        assert.equal(lock.x,start)
      }
      assert(!run.spores)
      if(mode!=='pulse'&&mode!=='clear'){
        assert(run.time-when>=sporeTime-1e-6&&run.time-when<sporeTime+dt+.001)
      }
      assert.equal(p.hp,mode==='hold'||mode==='cooldown'?86:100)
      assert.equal(events.includes('dispersed'),mode==='pulse')
      if(mode==='clear'){
        assert(!events.includes('landed'))
        continue
      }
      while(run.time<11)step()
      assert.equal(events.filter(t=>t==='warn').length,2)
      assert.equal(events.filter(t=>t==='landed').length,mode==='pulse'?1:2)
      assert(!run.spores)
    }
  }
})
test('the introductory wave and the four other missions never activate spore rain',()=>{
  for(let i=0;i<5;i++){
    const run=new Run(i)
    for(let frame=0;frame<180&&!run.outcome;frame++){
      run.tick(.065,idle)
      assert(!run.spores)
    }
  }
})
test('kills from one pulse preserve each individual award and exclude the next shot',()=>{
  const awards=[]
  const run=new Run(0,(type,e,n,cause)=>{if(type==='kill')awards.push([n,cause])})
  while(run.feed.length)run.spawn()
  for(const [i,e] of run.enemies.entries()){
    e.x=0;e.z=run.player.z-pulseRange+(i<5?i:-.01)
  }
  const last=run.enemies.at(-1)
  last.hp=1
  run.tick(.016,{...idle,pulse:true,shoot:true},last)
  assert.deepEqual(awards,[[100,'pulse'],[200,'pulse'],[300,'pulse'],[400,'pulse'],[400,'pulse'],[400,'shot']])
  assert.equal(run.score,1800)
  assert.equal(run.kills,6)
  assert.equal(run.longest,6)
})
test('crowded rewards avoid the crosshair and each other, including at screen edges',()=>{
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,720],[1920,1080]]){
    for(const [fx,fy] of [[0,.4],[.5,.5],[.99,.8],[.25,0],[.8,1]]){
      const u=Math.max(.64,Math.min(w/1280,h/720))
      const grid=labelSpace(w,h,u,w>h,h>w)
      const x=w*fx,y=h*fy
      const boxes=[{x,y,a:24*u,b:24*u}]
      grid.guard(x,y,24*u,24*u)
      for(let i=0;i<5;i++){
        const a=47*u,b=14*u,s=grid.place(x,y,a,b)
        assert(s&&s.x>=a&&s.x<=w-a&&s.y>=b&&s.y<=h-b)
        for(const o of boxes)assert(Math.abs(o.x-s.x)>=a+o.a||Math.abs(o.y-s.y)>=b+o.b)
        boxes.push({...s,a,b})
      }
    }
  }
})
test('bite stays on the painted ground when the camera moves or changes aspect',()=>{
  for(const kind of ['s','r','b'])for(const slope of [.26,.325,.925,1.35]){
    for(const mode of ['still','left','right','pulse','back']){
      const level=kind==='r'?2:kind==='b'?4:0
      const run=new Run(level)
      const e=run.enemies.find(e=>e.kind===kind)
      run.enemies=[e];run.feed=[]
      run.fovSlope=slope
      e.x=e.base=0;e.z=run.player.z-2.1-e.size;e.attack=0
      run.tick(.065,idle)
      const b={...e.bite}
      assert(inBite(run.player,b))
      assert(!inBite({x:b.x+b.half+.01,z:run.player.z},b))
      assert(!inBite({x:b.x,z:b.z+b.length+.01},b))
      for(let i=0;i<11;i++){
        run.fovSlope=i<2?slope:.29
        run.tick(.065,{x:mode==='right'?1:mode==='left'?-1:0,z:mode==='back'?1:0,
          dash:i===0&&!['still','pulse'].includes(mode),pulse:i===0&&mode==='pulse'})
        if(e.bite){
          assert.deepEqual(e.bite,b)
          assert.equal(e.x,b.x);assert.equal(e.z,b.z)
        }
      }
      assert(!e.bite)
      assert.equal(run.player.hp,mode==='still'?100-e.contact:100,[kind,slope,mode].join('/'))
    }
  }
})
test('only the first idle Earth warning grants extra reading time and input ends it immediately',()=>{
  for(const dt of [1/144,1/60,.065]){
    const run=new Run(0)
    let time=0
    while(!run.enemies.some(e=>e.bite)&&run.time<4)run.tick(dt,idle)
    for(const input of [{x:1},{z:-1},{shoot:true},{dash:true},{pulse:true}]){
      assert.equal(frameStep(run,{...idle,...input},dt),dt)
    }
    while(run.player.hp===100&&time<3){
      const step=frameStep(run,idle,dt)
      assert.equal(step,dt/3)
      run.tick(step,idle)
      time+=dt
    }
    assert(time>=1.769&&time<=1.771+dt)
    assert.equal(run.player.hp,86)
    assert.equal(frameStep(run,idle,dt),dt)
  }
  for(const level of [0,1,2,3,4]){
    const run=new Run(level)
    run.enemies[0].bite={}
    run.shots=level===0?1:0
    assert.equal(frameStep(run,idle,.065),.065)
  }
})
test('score multiplier, wave hold, time expiry and damage end the streak correctly',()=>{
  const rewards=[]
  const r=new Run(0,(type,e,value)=>{if(type==='kill')rewards.push(value)})
  const kill=()=>r.damage(r.enemies.find(e=>e.hp>0),100,'shot')
  for(let i=0;i<3;i++)kill()
  for(let i=0;i<3;i++){r.spawn();kill()}
  assert.deepEqual(rewards,[100,200,300,400,400,400])
  assert.equal(r.score,1800)
  assert.equal(r.longest,6)
  r.tick(1/60,idle)
  const frozen=r.combo
  while(r.wave===0&&r.time<3)r.tick(1/60,idle)
  assert.equal(r.wave,1)
  assert.equal(r.combo,frozen)
  kill()
  assert.equal(r.longest,7)
  assert.equal(r.score,2200)
  r.player.immune=.12
  r.wound(14)
  assert.equal(r.streak,7)
  r.player.immune=0;r.wound(14)
  assert.equal(r.streak,0)
  assert.equal(r.combo,0)
  kill()
  assert.equal(rewards.at(-1),100)
  for(let i=0;i<181;i++)r.tick(1/60,idle)
  assert.equal(r.streak,0)
  assert.equal(r.combo,0)
  kill()
  assert.equal(r.streak,1)
  assert.equal(r.longest,7)
  assert.equal(rewards.at(-1),200)
})
test('dash ends at 4.185 m independently of browser frame duration',()=>{
  for(const dt of [1/144,1/90,1/60,1/30,.05,.065,1/15]){
    const run=new Run(4)
    run.tick(dt,{...idle,dash:true})
    while(run.time<.3)run.tick(dt,idle)
    assert(Math.abs(run.player.x-4.185)<1e-8,'distance at '+dt+' s was '+run.player.x)
  }
})
function incomingWall(dt,fast,start=0){
  const r=new Run(4)
  r.startWave(2)
  const e=r.enemies.find(e=>e.kind==='x'),p=r.player
  r.enemies=[e];r.feed=[];r.spawnTimer=Infinity
  e.hp=fast?20:34
  p.x=e.x=start
  e.z=p.z-13;e.attack=0
  r.tick(dt,idle)
  return r
}
test('a neutral dash brakes before the far post without restricting a held direction',()=>{
  let total=0
  for(const dt of [1/120,1/60,1/30,.065])for(const fast of [false,true]){
    for(const start of [-7.6,-3.9,-.1,0,3.9,7.6])for(const progress of [0,.25,.55,.8,1,1.35]){
      for(const manual of [true,false]){
        const r=incomingWall(dt,fast,start),p=r.player,w=r.sweep
        const direction=Math.sign(w.x-p.x)
        p.x+=(w.x-p.x)*progress
        const x=p.x
        r.tick(dt,{x:manual?direction:0,z:0,dash:true})
        const goal=gateCue(r)
        while(p.boost)r.tick(dt,idle)
        assert(Math.abs(goal.x-p.x)<1e-6)
        if(manual)assert(Math.abs(p.x-Math.min(7.6,Math.max(-7.6,x+direction*4.185)))<1e-6)
        else{
          assert(goal.onTrack)
          assert(Math.abs(p.x-w.x)<=w.half-.36+1e-8)
          assert(Math.abs(p.x-x)<=4.185+1e-8)
        }
        while(r.sweep)r.tick(dt,idle)
        assert.equal(p.hp,inLane(p.x,w)?100:82)
        total++
      }
    }
  }
  console.log('Gap landing cases',total)
})
test('arrival countdown matches held motion across deck limits and speed stays locked',()=>{
  let total=0,worst=0
  for(const dt of [1/120,1/60,1/30,.065])for(const fast of [false,true])
    for(const x of [-1,0,1])for(const z of [-1,0,1]){
      const r=incomingWall(dt,fast),p=r.player,w=r.sweep
      r.tick(dt,{x,z})
      const eta=gateCue(r),arrival=r.time+eta.time
      if(!fast)r.damage(r.enemies[0],2,'shot')
      assert.equal(w.rate,fast?15.4:12.4)
      while(r.sweep&&r.time<4){
        const forecast=gateCue(r)
        assert(forecast.time>0)
        assert(Math.abs(r.time+forecast.time-arrival)<1e-6)
        r.tick(dt,{x,z})
      }
      assert(!r.sweep)
      assert(r.time>=arrival-1e-7&&r.time<=arrival+dt+1e-7)
      assert(Math.abs(eta.x-p.x)<=5.8*dt+1e-7)
      worst=Math.max(worst,r.time-arrival)
      total++
    }
  console.log('Walking forecasts',total,'largest lag in seconds',worst)
})
test('approaching, retreating and diagonal boosts report contact time, including a mid-boost crossing',()=>{
  let total=0
  for(const dt of [1/120,1/60,1/30,.065])for(const fast of [true,false])
    for(const x of [-1,0,1])for(const z of [-1,1])for(const lead of [.3,.75,1.25]){
      const r=incomingWall(dt,fast)
      while(gateCue(r).time>lead)r.tick(dt,idle)
      r.tick(dt,{x,z,dash:true})
      const eta=gateCue(r),arrival=r.time+eta.time
      assert(eta.time>0)
      while(r.sweep&&r.time<4){
        assert(Math.abs(r.time+gateCue(r).time-arrival)<1e-6)
        r.tick(dt,idle)
      }
      assert(!r.sweep)
      assert(r.time>=arrival-1e-7&&r.time<=arrival+dt+1e-7)
      total++
    }
  console.log('Boost forecasts',total)
})
test('Regent wall locks a reachable gap and crosses once at either speed',()=>{
  for(const mode of ['hold','walk','dash','pulse','interrupt','kill'])for(const start of [-7.6,-1,0,7.6])for(const enraged of [false,true]){
    const run=new Run(4)
    run.startWave(2)
    const boss=run.enemies.find(e=>e.kind==='x'),p=run.player
    run.enemies=[boss];run.feed=[];run.strikeTimer=0
    if(enraged)boss.hp=20
    p.x=boss.x=start
    boss.z=p.z-13;boss.attack=0
    const step=input=>run.tick(1/60,{...idle,...input})
    step()
    const b=run.sweep
    assert.equal(b.speed,0)
    assert.equal(b.half,enraged?1.8:2.18)
    const gap=b.x,delta=Math.sign(gap-start)
    assert(Math.abs(gap)<4)
    for(let i=0;i<106;i++){
      if(mode==='kill'&&i===55)run.damage(boss,100,'shot')
      step({x:mode==='walk'&&i<40||mode==='dash'&&i<10?delta:0,
        dash:mode==='dash'&&i===0,pulse:mode==='pulse'&&i===53||mode==='interrupt'&&i===13})
      assert.equal(b.x,gap)
      if(i===48&&mode!=='interrupt')assert.equal(b.speed,enraged?15.4:12.4)
      if(i===56)assert.equal(!!run.sweep,!['pulse','interrupt','kill'].includes(mode))
      assert.equal(run.strikes.length,0)
    }
    assert.equal(p.hp,mode==='hold'?82:100)
    assert.equal(run.orbs.length,0)
    assert.notEqual(run.sweep,b)
  }
})
test('queen freezes three points before firing, a pulse cancels all three',()=>{
  for(const mode of ['stay','strafe','pulse']){
    const run=new Run(3)
    run.startWave(1)
    const queen=run.enemies.find(e=>e.kind==='q')
    run.enemies=[queen];run.feed=[]
    queen.z=run.player.z-13;queen.attack=0
    const step=input=>run.tick(1/60,{...idle,...input})
    step()
    assert.deepEqual(queen.lock,{x:0,z:3})
    const mark={...queen.lock}
    for(let i=0;i<45;i++)step({x:mode==='strafe'?1:0,pulse:mode==='pulse'&&i===3})
    assert.equal(queen.lock,null)
    assert.equal(run.orbs.length,mode==='pulse'?0:3)
    for(const [i,o] of run.orbs.entries()){
      const dt=(mark.z-o.z)/o.vz
      assert(o.queen)
      assert(Math.abs(o.x+o.vx*dt-mark.x-(i-1)*volleySpacing)<1e-6)
      assert(Math.abs(o.y+o.vy*dt-1.02)<1e-6)
    }
    for(let i=0;i<80;i++)step()
    assert.equal(run.player.hp,mode==='stay'?82:100)
  }
})
test('between-wave message reports only the health actually restored',()=>{
  for(const hp of [100,94,77]){
    const run=new Run(3,(type,number,amount)=>{
      if(type==='wave')assert.equal(amount,Math.min(18,100-hp))
    })
    run.player.hp=hp;run.startWave(1)
    assert.equal(run.player.hp,Math.min(100,hp+18))
  }
})
for(let i=0;i<missions.length;i++){
  test(missions[i].name+' can be beaten and lost',()=>{
    for(const active of [true,false]){
      const run=new Run(i),p=run.player
      let boss=false,telegraph=false
      for(let f=0;f<60*70 && !run.outcome;f++){
        const distance=e=>Math.hypot(p.x-e.x,p.z-e.z)+(e.warn>0?-2:0)
        const target=run.enemies.slice().sort((a,b)=>distance(a)-distance(b))[0]
        run.tick(1/60,active?{x:Math.floor(f/84)%2?1:-1,z:0,shoot:!!target,pulse:f%490===110}:idle,target)
        boss||=run.enemies.some(e=>e.boss)
        telegraph||=!!run.strikes.length
        assert(p.ammo>=0&&p.ammo<=magSize&&p.hp>=0&&p.hp<=100)
      }
      assert.equal(run.outcome,active?'won':'lost')
      if(active){
        assert.equal(run.kills,run.total)
        assert.equal(run.wave,run.mission.waves.length-1)
        assert.equal(boss,i>=3)
        assert.equal(telegraph,i>=1)
      }
    }
  })
}
test('manual shots, reload, pulse, cooldown and boost',()=>{
  const run=new Run(0),p=run.player
  const tick=opts=>run.tick(1/60,{...idle,...opts},run.enemies[0])
  tick({shoot:true})
  assert.equal(p.ammo,magSize-1)
  assert.equal(run.enemies[0].hp,2)
  tick({reload:true})
  assert(p.reload>0)
  for(let i=0;i<80;i++)tick({})
  assert.equal(p.ammo,magSize)
  tick({pulse:true,dash:true,x:1})
  assert(run.kills>0)
  const cooldown=p.pulse
  tick({pulse:true,dash:true,x:-1})
  assert(p.pulse<cooldown&&p.x>0)
  const hp=p.hp
  run.wound(50)
  assert.equal(p.hp,hp)
})
test('lunar relay locks a fixed point, allows escape or pulse, and fires once',()=>{
  for(const action of ['hold','move','dash','pulse','cooldown','clear']){
    const events=[]
    const run=new Run(1,type=>events.push(type))
    run.feed=[]
    run.enemies=[run.enemies[2]]
    run.enemies[0].stun=100
    const step=input=>run.tick(1/60,{...idle,...input})
    if(action==='cooldown')step({pulse:true})
    while(!run.strikes.length&&run.time<5)step()
    assert(Math.abs(run.time-4.1)<.02)
    assert.equal(run.strikes[0].x,0)
    const locked=run.strikes[0]
    if(action==='clear')run.enemies=[]
    for(let i=0;i<104;i++)step({x:action==='move'?1:0,dash:action==='dash'&&i===1,pulse:action==='pulse'||action==='cooldown'})
    assert.equal(locked.x,0)
    const fired=action!=='pulse'&&action!=='clear'
    assert.equal(run.strikes.length,0)
    assert.equal(events.filter(t=>t==='jammed').length,action==='pulse'?1:0)
    assert.equal(events.filter(t=>t==='strike').length,fired?1:0)
    assert.equal(!!run.relayBurst,fired)
    assert.equal(run.player.hp,action==='hold'||action==='cooldown'?82:100)
    for(let i=0;i<28;i++)step()
    assert(!run.relayBurst)
  }
})
