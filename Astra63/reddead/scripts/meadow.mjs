import {openGame,status} from './browser.mjs'
import {opening} from '../src/game.js'
import fs from 'node:fs'
const views=[[-24,-37,.84],[-25,50,.95],[-34,33,-.18],[10,39,-.6]]
for(const [i,[x,z,yaw]] of views.entries()){
 const save={...opening(),time:173,rainAt:154,wet:1,x,z,yaw,horseX:x,horseZ:z,horseYaw:yaw}
 const {page:p,close}=await openGame({save,w:1536,h:864,fixed:true})
 try{
 await p.keyboard.press('p')
 for(let t=0;t<40;t++)await p.clock.fastForward(100)
 await p.screenshot({path:'.cache/meadow'+i+'.jpg',quality:68,animations:'disabled'})
 fs.writeFileSync('.cache/meadow'+i+'.json',JSON.stringify(await status(p),null,2))
 }finally{await close()}
}
