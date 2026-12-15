import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame,status} from './browser.mjs'
import {opening} from '../src/game.js'
const folder=process.argv[2]||'.cache'
fs.mkdirSync(folder,{recursive:true})
const sets={
 creek:[0,7.4,.77,0,0],
 town:[-1.6,100,2.99,60,0],
 mill:[-7,-162,-.15,175,1],
 bridge:[30,-23,Math.PI,224,1]
}
const shots={}
for(const [name,[x,z,yaw,time,wet]] of Object.entries(sets)){
 const save={...opening(),x,z,horseX:x,horseZ:z,horseYaw:yaw,yaw,time,wet,travel:time,rainAt:wet?140:155,ink:!!wet,cloth:!!wet}
 if(name==='bridge')Object.assign(save,{phase:'chase',chaseTime:13,proof:true})
 const {page:p,errors,close}=await openGame({w:1920,h:1080,save,fixed:true})
 try{
  if(name==='bridge'){
    await p.keyboard.down('Shift');await p.keyboard.down('w')
  }
  // Fixed browser clock for repeatable camera and animation, separate from live performance sampling.
  for(let i=0;i<37;i++)await p.clock.fastForward(100)
  if(name==='creek')for(let i=0;i<30;i++)await p.clock.fastForward(100)
  const data=await status(p)
  const file=name+'.jpg'
  await p.screenshot({path:folder+'/'+file,quality:94,animations:"disabled"})
  shots[name]={file,save,...data,errors,capturedAt:new Date().toISOString()}
  console.log(name,data.s.time,data.s.z,errors)
  assert.deepEqual(errors,[])
  assert.ok(data.triangles>10000)
 }finally{await close()}
}
fs.writeFileSync(folder+'/views.json',JSON.stringify({resolution:[1920,1080],seeds:[1894,246039],renderer:'WebGL 2 / '+shots.creek.pipeline,shots},null,2))
