// The same camera poses, clock and weather seed on every build.
import fs from 'node:fs'
import {openGame} from './browser.mjs'
import {barrier} from '../src/streets.js'
const cameras={
 station:[66,13,1.61,.025], ring:[36,-14,1.88,.086],
 bus:[39,8,1.34,.036], plaza:[-7,10,1.44,.13],
 exit:[59,16,1.96,.142], west:[-123,-11,-1.55,.04],
 lamps:[7,-6,-2.04,.028], asphalt:[37,-1,1.54,-.28],
 glass:[60,-9,1.09,.68], sunset:[-32,4,1.6,.41],
 north:[-32,-132,-.03,.077], nc:[-229,-449,.24,.33],
 hanwha:[-131,-1015,.24,.265], neowiz:[-618,-543,.46,.28],
 southern:[-27,137,Math.PI,.085], hills:[-190,-1121,.12,.076]
}
const [label='current',quality='high',...select]=process.argv.slice(2)
if(!/^[a-z0-9_-]+$/i.test(label))throw Error('Invalid capture folder')
const dir='.cache/lighting/'+label
fs.mkdirSync(dir,{recursive:true})
await openGame(async(p,ready)=>{
 await p.evaluate(q=>localStorage.setItem('pangyo.bus.1.prefs',JSON.stringify({volume:0,quality:q})),quality)
 await p.reload()
 await p.click('#start');await ready()
 await p.keyboard.press('v')
 await p.evaluate(()=>pangyo.pause())
 const shots={}
 for(const key of select.length?select:Object.keys(cameras)){
  if(!cameras[key])throw Error('Unknown pose '+key)
  const [x,z]=cameras[key]
  if(barrier(x,z))throw Error('Inaccessible camera '+key)
  shots[key]=await p.evaluate(async([x,z,yaw,pitch])=>{
   pangyo.reset(0)
   const state=pangyo.state()
   Object.assign(state,{x,z,yaw,pitch,speed:0,stride:0,time:8.45})
   for(let frame=0;frame<10;frame++){
    await new Promise(ok=>requestAnimationFrame(ok))
    pangyo.render()
   }
   return {x,z,yaw,pitch,...pangyo.stats()}
  },cameras[key])
  await p.screenshot({path:dir+'/'+key+'.png',type:'png'})
 }
 fs.writeFileSync(dir+'/cameras.json',JSON.stringify(shots,null,2))
 console.log(label,Object.values(shots)[0],Object.keys(shots))
},1920,1080)
