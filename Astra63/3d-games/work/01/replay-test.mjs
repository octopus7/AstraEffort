import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {recorder,ghostVisibility} from './src/replay.js'
import {carState,road,drive,length,format} from './src/physics.js'
import {paceRecorder} from './src/pace.js'

const root='orbit-rally.ember-pass.1',key=root+'.ghost1'
const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}
const dt=1/120,states=[],tape=recorder(storage,null),c=carState()
const idle={up:0,left:0,right:0,down:0,hand:0}
const keys={...idle,up:1}
const run=n=>{
  for(let tick=0;tick<n&&c.s<length;tick++){
    drive(c,keys,dt)
    tape.step(keys,dt)
    states.push({...c,marks:[...c.marks]})
  }
}
run(5)
for(let f=0;f<900&&c.s<length;f++){
  const bend=road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a
  const dir=bend*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
  keys.right=+(f<41?f>=35:dir>5)
  keys.left=+(f>=41&&dir< -5)
  keys.hand=+(f>=35&&f<41)
  run(12)
}
assert.equal(format(c.t),'01:04.090')
tape.save(c.t,true,c.t)
const saved=memory.get(key),[ms,inputs]=JSON.parse(saved)
const report={utc:new Date().toISOString(),finish:format(c.t),ticks:states.length,events:inputs.length,bytes:Buffer.byteLength(saved),checks:[]}
assert.equal(ms,64090)
assert.equal(inputs.length,61)
const check=(ok,name)=>{assert(ok,name);report.checks.push(name)}
const ghost=recorder(storage,c.t)
let compared=0
for(const [i,state] of states.entries()){
  ghost.step(idle,dt)
  if(state.s===length)check(!ghost.car,'Disappears exactly at the original finish tick')
  else{
    assert.deepEqual(ghost.car,state)
    compared++
  }
}
report.exactMatches=compared
ghost.reset()
assert.deepEqual(ghost.car,carState())
ghost.toggle()
for(let i=0;i<620;i++)ghost.step(idle,dt)
check(!ghost.car&&!recorder(storage,c.t).enabled,'Hide state persists through reload')
ghost.toggle()
assert.deepEqual(ghost.car,states[619])
check(recorder(storage,c.t).enabled,'Hidden replay stays in sync during boost')
ghost.save(c.t+2,false,c.t)
check(memory.get(key)===saved,'Slower run preserves the replay')
check(!recorder(storage,c.t+1).available,'Reject replay from a different best time')
for(const invalid of ['{','[64090,[]]','[64090,[32]]','[64090,[1,2]]','[64090,[1,64,32]]','[64090,[0,9999999]]']){
  memory.set(key,invalid)
  assert(!recorder(storage,c.t).available)
}
report.checks.push('Reject six malformed inputs')
const player={s:100,x:1}
check(ghostVisibility(player,player)===0&&ghostVisibility(player,{s:96,x:3})===0&&ghostVisibility(player,{s:200,x:1})===0&&ghostVisibility(player,{s:110,x:1})===1,'Overlap, behind and distant fades')
memory.clear()
const pace=paceRecorder(storage)
pace.sample({s:length,t:c.t});pace.save(c.t)
const oldTrace=memory.get(root+'.pace'),legacy=recorder(storage,pace.best)
pace.reset()
for(const state of states)pace.sample(state)
const tie=pace.save(c.t,!legacy.available)
for(const [i] of states.entries()){
  const entry=inputs.findLast(v=>Math.floor(v/32)<=i)
  legacy.step({up:entry&1,down:entry>>1&1,left:entry>>2&1,right:entry>>3&1,hand:entry>>4&1},dt)
}
legacy.save(c.t,tie,pace.best)
check(!tie&&memory.get(key)===saved&&memory.get(root+'.pace')!==oldTrace,'Tie restores a missing ghost with matching splits')
const denied=recorder(undefined,null)
denied.step({...idle,down:1},dt);denied.save(65,true,65);denied.reset()
denied.step(idle,dt)
check(denied.car.brake===1,'Replay without localStorage and brake bit')
const limit=recorder(storage,c.t)
for(let i=0;i<=8192;i++)limit.step({...idle,up:i%2},dt)
limit.save(100,true,100)
check(!limit.available&&!memory.has(key),'More than 8192 changes discards only the ghost')
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/replay.json',JSON.stringify(report,null,2))
console.log(report)
