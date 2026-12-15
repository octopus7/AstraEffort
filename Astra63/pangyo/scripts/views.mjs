import {openGame} from './browser.mjs'
await openGame(async(p,ready,shot)=>{
 await shot('gate')
 await p.click('#start');await ready()
 await shot('first')
 console.log(await p.evaluate(()=>({boot:pangyo.boot,stats:pangyo.stats(),lock:!!document.pointerLockElement,frames:pangyo.frames.slice(-10)})))
 await p.keyboard.press('m');await shot('map');await p.keyboard.press('m')
 for(const [i,place] of [[0,[33,8,1.59,.09]],[1,[-7,10,1.44,.13]],[2,[-34,10,-1.6,.15]],[3,[-700,-756,.14,.24]],[4,[-229,-449,.21,.23]]]){
  await p.evaluate(([x,z,yaw,pitch])=>Object.assign(pangyo.state(),{x,z,yaw,pitch}),place)
  await p.waitForTimeout(420);await shot('view'+i)
 }
})
