// Full game captures. Both releases receive identical saves, input and time steps.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame,status} from './browser.mjs'
import {opening} from '../src/game.js'

const [dir='.cache/artcheck',path='dist',filter='all',width='1920',quality='auto',format='jpg']=process.argv.slice(2)
const scenes={
  back:[-1.6,100,2.98,3.14,0,.06],
  clove:[12,44,-.55,1.02,0,.13],
  coat:[12,44,1.4,1.58,0,.06],
  rider:[-1.6,106,1.45,4.2,0,.05],
  storm:[-1.6,106,2.65,2.95,1,.04],
  print:[-5,-172.5,0,0,1,.13],
  valley:[0,7.4,.77,1.02,0,.13],
  sky:[10,39,.96,1.08,0,-.105],
  hooves:[-30,13,-.63,-2.13,1,.235],
  stitch:[-1.6,100,2.98,3.25,0,.06],
  nap:[12,44,-.55,1.02,0,.21],
  brim:[12,44,1.26,4.12,0,.026],
  grey:[12,44,0,-2.13,0,.267],
  silver:[-30,13,.33,-1.64,1,.24],
  loom:[12,44,.03,.21,0,.217],
  muzzle:[12,44,0,0,0,.18],
  plume:[-1.6,106,2.9,2.9,0,.18],
  mane:[-30,13,.33,.33,1,.18],
  glint:[12,44,-.55,-.55,0,.18],
  run:[12,44,0,-1.47,0,.19],
  splash:[-36,29.8,0,-1.47,0,.17],
  tracks:[.72,115,3.1416,3.1416,0,.476],
  drink:[0,4.3,.05,1.77,0,.322],
  face:[12,44,0,0,0,.18],
  scree:[4.48,19.05,0,0,0,.923],
  bank:[6.71,7.8,0,0,0,.661],
  foam:[-35.7,4.43,0,1.22,0,.42],
  engine:[21,24,.93,1.43,0,.032],
  wheel:[22,32,.93,1.43,0,.02],
  boards:[4.95,122,1.5,1.53,0,.725],
  porch:[5.44,121.2,1.5,1.54,1,.09],
  porchDay:[5.44,121.2,1.5,1.54,0,.09],
  settings:[12,44,-.55,1.02,0,.13],
  elbow:[12,44,1.41,3.39,0,.149],
  buttons:[-1.6,100,.22,3.26,0,.073],
  chestnut:[-30,13,.33,3.54,1,.114],
  leather:[12,44,1.04,2.7,0,.24],
  shoulder:[12,44,1.04,1.56,0,.08],
  hill:[16,41,1.05,1.25,0,.032],
  wood:[2,122,2.88,2.87,1,.12]
}
const w=+width,h=w*9/16
fs.mkdirSync(dir,{recursive:true})
const all={}
for(const [name,[x,z,horseYaw,yaw,wet,pitch]] of Object.entries(scenes)){
 if(filter!=='all'&&!filter.split(',').includes(name))continue
 const save={...opening(),x,z,yaw:horseYaw,horseX:x,horseZ:z,horseYaw,time:wet?179:7.2,wet,rainAt:140,ink:!!wet,cloth:!!wet}
 const {page:p,errors,close}=await openGame({w,h,save,path,fixed:true,init:quality==='auto'?undefined:'localStorage.setItem("mc-quality",'+JSON.stringify(quality)+')'})
 try{
   await p.keyboard.press('v')
   if(['scree','bank','foam','hill','engine','wheel','boards','porch','porchDay'].includes(name))await p.keyboard.press('p')
   await p.mouse.move(w/2,300)
   await p.mouse.down()
   await p.mouse.move(w/2+Math.round((yaw-horseYaw)/.005),300+Math.round((pitch-.18)/.004))
   await p.mouse.up()
   if(!['valley','sky','wood'].includes(name))await p.evaluate(()=>{for(let i=0;i<4;i++) document.querySelector('#game').dispatchEvent(new WheelEvent('wheel',{deltaY:-120}))})
   if(['stitch','nap','brim','grey','silver','loom','scree','bank','elbow','buttons','chestnut','leather','shoulder'].includes(name))await p.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('#game').dispatchEvent(new WheelEvent('wheel',{deltaY:-120}))})
   if(['muzzle','plume','mane','glint','face'].includes(name)){
     await p.keyboard.press('z')
     const [dx,dy,scroll]=({muzzle:[0,0,0],plume:[487,7,3],mane:[96,5,2],glint:[-126,8,1],face:[32,-3,5]})[name]
     await p.mouse.down()
     await p.mouse.move(w/2+dx,300+dy)
     await p.mouse.up()
     await p.evaluate(n=>{for(let i=0;i<n;i++)document.querySelector('#game').dispatchEvent(new WheelEvent('wheel',{deltaY:-120}))},scroll)
   }
   if(['run','splash','tracks'].includes(name)){await p.keyboard.down('w');await p.keyboard.down(name==='tracks'?'c':'Shift')}
   for(let i=0;i<36;i++){
     if(['run','splash'].includes(name)&&i===25){await p.mouse.down();await p.mouse.move(w/2-520,286);await p.mouse.up()}
     if(name==='tracks'&&i===22){
       await p.keyboard.up('w');await p.keyboard.up('c')
       await p.mouse.down();await p.mouse.move(w/2+34,579);await p.mouse.up()
     }
     await p.clock.fastForward(100)
   }
   if(name==='print'){
     await p.keyboard.press('e')
     for(let i=0;i<14;i++)await p.clock.fastForward(100)
   }
   if(name==='settings'){
     await p.keyboard.press('Escape')
     await p.clock.fastForward(100)
     assert.ok(await p.locator('#pause').isVisible())
   }
   const data=await status(p)
   if(format==='png')await p.screenshot({path:dir+'/'+name+'.png',animations:'disabled'})
   else await p.screenshot({path:dir+'/'+name+'.jpg',quality:96,animations:'disabled'})
   all[name]={save,...data,errors,captured:new Date().toISOString()}
   console.log(name, data.camera, data.draws, data.triangles, data.pipeline||'', errors.length)
   assert.deepEqual(errors,[])
   fs.writeFileSync(dir+'/lighting.json',JSON.stringify({resolution:[w,h],all},null,2))
 }finally{await close()}
}
fs.writeFileSync(dir+'/lighting.json',JSON.stringify({resolution:[w,h],all},null,2))
