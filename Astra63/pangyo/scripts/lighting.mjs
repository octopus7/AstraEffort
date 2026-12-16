// The same camera poses, clock and weather seed on every build.
import fs from 'node:fs'
import {openTour} from './browser.mjs'
import {barrier,walkingLevel} from '../src/streets.js'
const cameras={
 station:[66,13,1.61,.025], ring:[36,-14,1.88,.086],
 bus:[-3,-154,1.12,.036], plaza:[-7,10,1.44,.13],
 court:[-18,-13,2.19,.018], landing:[-33,-473,-.52,.02],
 deck:[-23,-528,0,.055], creekWest:[-35,-433,1.25,-.228],
 atrium:[-32,-23,Math.PI,.035], promenade:[-27,-193,0,.059],
 bridge:[-29,-373,.055,.136], creek:[-32,-431,1.25,-.095],
 returnWalk:[-33,-468,-3.068,.112], park:[-22,-486,.012,.046],
 path:[12,-448,1.646,.075],shops:[-28,-319,-3.1,.046], ramp:[-30,-120,-.08,.045],
 well:[-18,-9,2.15,-.165], gallery:[-30,-60,3.105,.111], fountain:[-47,-11,-2.21,-.08], approachDeck:[-29,-390,.067,.166],
 channel:[-33,-435,-1.28,-.08], approach:[-24,-334,.106,.065],
 crossing:[-22,-560,3.13,.081], square:[-24,-46,2.94,.082],
 exit:[59,16,1.96,.142], west:[-123,-11,-1.55,.04],
 lamps:[7,-6,-2.04,.028], asphalt:[37,-1,1.54,-.28],
 glass:[60,-9,1.09,.68], sunset:[-32,-12,1.6,.41],
 north:[-32,-132,-.03,.077], nc:[-229,-449,.24,.33],
 hanwha:[-131,-1015,.24,.265], neowiz:[-618,-543,.46,.28],
 southern:[-27,137,Math.PI,.085], hills:[-190,-1121,.12,.076]
}
const [label='current',quality='high',...select]=process.argv.slice(2)
if(!/^[a-z0-9_-]+$/i.test(label))throw Error('Invalid capture folder')
const dir='.cache/lighting/'+label
fs.mkdirSync(dir,{recursive:true})
await openTour(async(p,ready)=>{
 await p.evaluate(q=>localStorage.setItem('pangyo.tour.1',JSON.stringify({volume:0,quality:q})),quality)
 await p.reload()
 await ready()
 await p.keyboard.press('v')
 await p.addStyleTag({content:'#restore{display:none!important}'})
 await p.evaluate(()=>pangyo.pause())
 const shots={}
 for(const key of select.length?select:Object.keys(cameras)){
  if(!cameras[key])throw Error('Unknown pose '+key)
  const [x,z]=cameras[key]
  if(barrier(x,z))throw Error('Inaccessible camera '+key)
  shots[key]=await p.evaluate(async([x,z,yaw,pitch,level])=>{
   pangyo.travel(0)
   const state=pangyo.state()
   Object.assign(state,{x,z,yaw,pitch,level,speed:0,stride:0,time:8.45})
   for(let frame=0;frame<10;frame++){
    await new Promise(ok=>requestAnimationFrame(ok))
    pangyo.render()
   }
   return {x,z,yaw,pitch,level,...pangyo.stats()}
  },[...cameras[key],walkingLevel(x,z)])
  await p.screenshot({path:dir+'/'+key+'.png',type:'png'})
 }
 fs.writeFileSync(dir+'/cameras.json',JSON.stringify(shots,null,2))
 console.log(label,Object.values(shots)[0],Object.keys(shots))
},1920,1080)
