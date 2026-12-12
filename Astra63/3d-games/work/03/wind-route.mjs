import assert from 'node:assert/strict'
import {newRun,update,pads,dist,heading,sin,cos} from './src/game.js'

// Build an ordinary series of keypresses that touches every sky lane.
// No test entrypoint, imported game data or state injection inside Chrome.
export function windRoute(){
  const s=newRun(),steps=[]
  function push(x=0,y=0,turn=false){
    const len=Math.max(1,Math.hypot(x,y))
    const keys=[x>0?'d':x<0?'a':null,y>0?'w':y<0?'s':null,turn?'e':null].filter(Boolean)
    const events=[],input={x:x/len,y:y/len}
    if(turn){s.autoTurn=0;s.yaw+=.06*2.55}
    for(let left=.06;left>0;left-=1/90){
      update(s,input,Math.min(left,1/90),e=>events.push(e))
      input.jump=false
    }
    steps.push({keys,events,rings:s.rings.size,from:s.island,to:s.flight?.to,phase:s.flight?s.flightTime/s.flight.duration:0})
  }
  for(let j=0;j<12;j++)push()
  function seek(target,close){
    for(let j=0;j<80&&!s.flight&&dist(s,target)>close;j++){
      const a=heading(s,target)-s.yaw
      push(Math.round(sin(a)),Math.round(cos(a)))
    }
    if(!s.flight&&dist(s,target)>close)throw Error('Stuck '+JSON.stringify({i:s.island,x:s.x,z:s.z,target}))
  }
  for(const to of [1,2,0,3,1,4,2,4,3,1,0,1]){
    const p=pads.find(p=>p.id===s.island&&p.to===to)
    assert.ok(p)
    if(p.id===0&&s.rings.size===8)for(let j=0;j<20;j++)push(0,0,true)
    if(p.id===1&&to===4){seek({x:3.52,z:3.38},.28);seek({x:3.7,z:-.95},.45)}
    seek(p,.15)
    assert.equal(s.flight?.to,to,'Unexpected launch '+s.island+' to '+to)
    const already=s.rings.has(p.ring)
    while(s.flight){
      const t=s.flightTime/s.flight.duration
      push(!already&&t>.24&&t<.76?p.side:0)
    }
    assert.ok(s.rings.has(p.ring))
    for(let j=0;j<13;j++)push()
  }
  assert.equal(s.rings.size,8)
  assert.equal(s.falls,0)
  return steps
}
