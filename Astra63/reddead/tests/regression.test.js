import test from 'node:test'
import assert from 'node:assert/strict'
import {opening,updateSim,startChase,mount,finishTalk,restore,saveData,objectives} from '../src/game.js'
test('the trestle blocks a dismount through a railing and remount through a wall',()=>{
 const s={...opening(),x:27.2,z:0,yaw:0,horseYaw:0,horseX:27.2,horseZ:0}
 const rail=[[26.26,-24.8,26.6,24.8,2.1]]
 assert.ok(mount(s,rail))
 assert.ok(s.x>26.6)
 s.x=25.74
 assert.ok(!mount(s,rail))
})
test('calling a horse through a closed wall stops it before contact',()=>{
 const s={...opening(),x:0,z:115,horseX:0,horseZ:125,mounted:false,call:true}
 for(let i=0;i<150;i++)updateSim(s,{},[[-10,119,10,120,4]],1/60)
 assert.ok(s.horseZ>120&&s.horseZ<125)
 assert.equal(s.call,false)
})
test('a zero-length frame after resume does not invalidate a pursuit',()=>{
 const s=opening()
 startChase(s);s.chaseTime=8
 updateSim(s,{},[],0)
 assert.equal(s.danger,0)
})
for(const end of ['print','law'])test('finish the '+end+' epilogue without repeating its marker after reload',()=>{
 const s={...opening(),phase:'choose'}
 finishTalk(s,end)
 const t=restore(saveData(s))
 assert.equal(finishTalk(t,end==='law'?'print':'witness'),'epilogue')
 assert.equal(objectives(restore(saveData(t))).length,2)
})
