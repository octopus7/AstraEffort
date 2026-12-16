import {openTour} from './browser.mjs'
import assert from 'node:assert/strict'

await openTour(async(p,ready,shot)=>{
 await ready()
 const touch=await p.context().newCDPSession(p)
 const send=(type,...touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints})
 const state=()=>p.evaluate(()=>pangyo.state())
 async function point(selector,id,x=.5,y=.5){
  const box=await p.locator(selector).boundingBox()
  assert(box,selector)
  return {x:box.x+box.width*x,y:box.y+box.height*y,id}
 }
 async function layout(w,h){
  await p.setViewportSize({width:w,height:h})
  await p.waitForTimeout(220)
  const conflicts=await p.evaluate(()=>{
   const buttons=[...document.querySelectorAll('#tour button,#stick')].filter(b=>b.offsetWidth&&b.offsetHeight)
   const errors=[]
   for(const [i,b] of buttons.entries()){
    const r=b.getBoundingClientRect()
    if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)errors.push(b.id+' out')
    for(const a of buttons.slice(i+1)){
     const s=a.getBoundingClientRect()
     if(Math.min(r.right,s.right)>Math.max(r.left,s.left)+1&&Math.min(r.bottom,s.bottom)>Math.max(r.top,s.top)+1)
      errors.push([b.id,a.id])
    }
   }
   return errors
  })
  assert.deepEqual(conflicts,[],w+'x'+h+' buttons '+JSON.stringify(conflicts))
 }
 assert.equal(await p.evaluate(()=>pangyo.stats().quality),'low')
 await layout(390,844);await shot('mobile')
 const origin=await state()
 const a=await point('#stick',1,.5,.16),b={x:270,y:410,id:2}
 await send('touchStart',a)
 await send('touchStart',a,b)
 await send('touchMove',a,{...b,x:184,y:355})
 await p.waitForFunction(()=>pangyo.state().x<65)
 await send('touchEnd')
 await p.waitForFunction(()=>pangyo.state().speed===0)
 assert(Math.abs((await state()).yaw-origin.yaw)>.25)
 await p.tap('#map')
 await p.tap('.tabs button:last-child')
 await p.tap('.plan [data-stop="0"]')
 assert(await p.isVisible('#drink'))
 await p.tap('#drink');assert(await p.isVisible('#fire'))
 const fire=await point('#fire',2)
 await send('touchStart',a)
 const yaw=(await state()).yaw
 await send('touchStart',a,fire)
 await send('touchMove',a,{...fire,x:fire.x+19,y:fire.y-11})
 await p.waitForFunction(()=>pangyo.state().level>18,null,{timeout:7000})
 assert(Math.abs((await state()).yaw-yaw)>.07)
 await shot('mobile-flight')
 await send('touchEnd')
 await p.waitForFunction(()=>!pangyo.state().line)
 assert((await state()).shots>=1)
 await p.tap('#next')
 await p.tap('#jump')
 await p.waitForFunction(()=>pangyo.state().level>1)
 await p.tap('#prev')
 await p.tap('#weather');await p.tap('[data-sky="rain"]')
 await p.tap('#close')
 assert.equal(await p.evaluate(()=>pangyo.stats().weather.rain),.8)
 await p.tap('#settings');await p.selectOption('#quality','low')
 await p.tap('#close')
 await p.tap('#clean');await p.tap('#restore')
 await layout(320,640)
 await p.tap('#map');await p.tap('.tabs button:last-child')
 await p.setViewportSize({width:640,height:360})
 await p.tap('.places [data-stop="11"]')
 assert.equal((await state()).index,11)
 for(const [w,h] of [[844,390],[640,360],[568,320],[768,1024],[1024,768]])await layout(w,h)
 await p.tap('#credits');await p.locator('.channel').waitFor()
 await p.tap('#close')
 assert.equal(await p.evaluate(()=>!!document.pointerLockElement),false)
 console.log('Touch movement, simultaneous look and swing, jump, weather, map, credits and rotation passed')
},390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:2})
