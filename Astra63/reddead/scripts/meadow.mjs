import {openGame,status} from './browser.mjs'
import {opening} from '../src/game.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const views=[[-24,-37,.84],[-25,50,.95],[-34,33,-.18],[10,39,-.6]]
for(const [i,[x,z,yaw]] of views.entries()){
 const save={...opening(),time:173,rainAt:154,wet:1,x,z,yaw,horseX:x,horseZ:z,horseYaw:yaw}
 const {page:p,errors,close}=await openGame({save,w:1536,h:864,fixed:true,path:process.argv[2]||'dist'})
 try{
 await p.keyboard.press('p')
 for(let t=0;t<40;t++)await p.clock.fastForward(100)
 await p.screenshot({path:'.cache/meadow'+i+'.jpg',quality:68,animations:'disabled'})
 const frame=await status(p)
 assert.deepEqual(errors,[])
 assert.ok(frame.ui.photo && frame.ui.hide && frame.s.wet>.9 && frame.triangles>10000)
 fs.writeFileSync('.cache/meadow'+i+'.json',JSON.stringify({...frame,captured:new Date().toISOString()},null,2))
 }finally{await close()}
}
