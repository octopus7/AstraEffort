import assert from 'node:assert/strict'
import {newRun,update,pads,dist,heading,sin,cos,gate,gems,coins,islands,baseAt,keepExploring,destination,setCourse,leapTarget} from './src/game.js'
import {lineUp} from './src/trail.js'
// Build a replay from ordinary input. No test hooks are shipped in the game.
export function route(explore=false,all=false,prism=false,leaps=false,entry=3,locked=null) {
  const s=newRun(),steps=[],events=[]
  const f=(x=0,y=0,jump=false,follow=false)=>{
    const len=Math.max(1,Math.hypot(x,y))
    let dt=.06
    const input={x:x/len,y:y/len,jump,held:jump}
    const buttons=[x>0?'d':x<0?'a':null,y>0?'w':y<0?'s':null,jump?'Space':null].filter(Boolean)
    if(follow)buttons.push('f')
    const step={buttons,events:[]}
    while(dt>0){
      const d=Math.min(dt,1/90)
      update(s,input,d,(ev,o)=>{
        if(ev==='step')return
        events.push(ev);step.events.push(ev)
      })
      dt-=d;input.jump=false
    }
    Object.assign(step,{found:s.found.size,taken:s.taken.size,island:s.island,flight:!!s.flight,rings:s.rings.size})
    steps.push(step)
  }
  function seek(goal,until,jumping=false){
    let jumped=false
    for(let i=0;i<68&&!until();i++){
      const a=heading(s,goal)-s.yaw
      const x=Math.round(sin(a)),y=Math.round(cos(a))
      const jump=jumping&&s.ground&&dist(s,goal)<3.45&&!jumped
      if(jump)jumped=true
      f(x,y,jump)
    }
    assert.ok(until(),JSON.stringify({x:s.x,y:s.y,z:s.z,goal,island:s.island}))
  }
  function cross(to) {
    const pad=pads.find(p=>p.id===s.island&&p.to===to)
    if(all&&s.island===1&&s.found.size===3)f(0,to===0?1:0,true)
    seek(pad,()=>!!s.flight)
    assert.equal(s.flight.to,to)
    while(s.flight){
      const t=s.flightTime/s.flight.duration
      f(prism&&t>.21&&t<.74?pad.side:0)
    }
    for(let j=0;j<4;j++)f()
    assert.equal(s.island,to)
  }
  function grab() {
    const g=gems[s.island-1]
    if(leaps){
      seek(g,()=>dist(g,s)<3.45)
      for(let i=0;i<7;i++)f()
      assert.equal(leapTarget(s,destination(s)),g)
      steps.at(-1).ready=s.island
      f(0,0,true)
      for(let j=0;j<16&&!s.found.has(g.island);j++)f()
      assert.ok(s.found.has(g.island))
    }else seek(g,()=>s.found.has(g.island),true)
    for(let j=0;j<14;j++)f()
  }
  function collect(){
    const i=s.island,o=islands[i],ids=coins.map((c,n)=>baseAt(c.x,c.z)===i?n:-1).filter(n=>n!==-1)
    const sweep=i===2?[2,3,4,[-5.82,.19],[-5.63,-3.75],5,6,[.04,-3.05],1,0]
      :[3,2,1,0,6,[-1.5,.17],[-1.28,-5.93],5,[4.19,-5.9],4,[4.13,-1.38],[.21,-1.37],[-1.29,-1.96]]
    for(const point of sweep){
      if(Array.isArray(point)){
        const g={x:o.x+point[0],z:o.z+point[1]}
        seek(g,()=>dist(s,g)<.48)
      }else{
        const id=ids[point]
        seek(coins[id],()=>s.taken.has(id))
      }
      assert.equal(s.island,i)
    }
    assert.ok(ids.every(n=>s.taken.has(n)))
    for(let j=0;j<19;j++)f()
  }
  for(let i=0;i<12;i++)f()
  if(locked!=null){
    const go=(x,z)=>seek({x,z},()=>dist(s,{x,z})<.41)
    cross(1)
    if(locked&1)grab()
    if(!locked){go(3.31,4.46);go(3.4,1.05)}
    if(locked&2){cross(2);grab()}
    if(locked&4){
      if(s.island===2){cross(1);go(-2.45,6);go(2.41,6)}
      cross(3);grab()
    }
    cross(4)
    seek(gate,()=>dist(s,gate)<.52)
    for(let i=0;i<6;i++)f()
    assert.equal([...s.found].reduce((m,i)=>m|1<<(i-1),0),locked)
    assert.ok(events.includes('locked')&&!s.won)
    return {steps,events}
  }
  cross(1);grab()
  cross(2);grab();if(explore)collect()
  cross(1);cross(3);grab();if(explore)collect()
  if(entry!==3)cross(1)
  if(entry===2)cross(2)
  cross(4);seek(gate,()=>s.won)
  if(all){
    function choose(index,resume=false){
      if(resume)keepExploring(s)
      setCourse(s,index)
      f()
      Object.assign(steps.at(-1),{map:index,resume})
      for(let j=0;j<4;j++)f()
    }
    function sweep(){
      for(let n=0;s.hunt&&n<7;n++){
        const goal=destination(s)
        assert.ok(goal.coin!=null)
        lineUp(s,goal)
        const count=s.taken.size
        for(let j=0;j<80&&s.taken.size===count&&!s.won;j++)f(0,0,false,true)
        if(s.taken.size===count)throw Error(JSON.stringify({goal,s:s.x,z:s.z,route:s.follow,won:s.won,island:s.island}))
        for(let j=0;j<11;j++)f()
      }
      assert.ok(islands[s.island].coins.every(c=>s.taken.has(c.coin)))
    }
    choose(4,true);sweep()
    choose(0);cross(1);cross(0);sweep()
    choose(1);cross(1);sweep()
    assert.equal(s.taken.size,30)
    for(let j=0;j<20;j++)f()
    cross(4);seek(gate,()=>s.won)
    if(prism){
      choose(2,true);cross(2)
      seek({x:-17.84,z:2},()=>dist(s,{x:-17.84,z:2})<.44)
      cross(0);cross(3);cross(4)
      seek(gate,()=>s.won)
      assert.equal(s.rings.size,8)
    }
  }
  assert.equal(s.falls,0)
  return {steps,events}
}
