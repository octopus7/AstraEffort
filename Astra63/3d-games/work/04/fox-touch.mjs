import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {page,errors,close}=await openGame(true,{setup:p=>p.addInitScript(()=>{
  if(!sessionStorage.getItem('placed')){
    sessionStorage.setItem('placed','yes')
    localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([0,-3.186,Math.PI/2,-.14,false]))
  }
})})
const states=[]
async function observe(name){
  const state=await page.evaluate(()=>{
    const {playing,p,audio,travel}=walkTest,a=audio.zones.find(v=>v.type==='fox')
    return {p,travel,playing,muted:audio.muted,ctx:audio.ctx?.state||'none',steps:audio.count,
      fox:a&&{x:a.x,z:a.z,notes:a.serial,d:a.walk}}
  })
  states.push({name,...state})
  return state
}
try{
  await page.locator('#start').tap()
  const cdp=await page.context().newCDPSession(page)
  const drag=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  await page.evaluate(()=>{
    const {audio,p}=walkTest,a=audio.zones.find(v=>v.type==='fox')
    const b=window.passing={near:20,frames:0,deflection:0,jump:0}
    let prev
    function track(t){
      if(!walkTest.playing)return
      const d=Math.hypot(a.x-p.x,a.z-p.z)
      b.frames++
      if(d<b.near){b.near=d;b.at={px:p.x,pz:p.z,x:a.x,z:a.z,pan:a.pan.pan.value}}
      if(prev)b.jump=Math.max(b.jump,Math.hypot(a.x-prev.x,a.z-prev.z))
      prev={x:a.x,z:a.z}
      b.deflection=Math.max(b.deflection,Math.abs(-3.186-a.z))
      requestAnimationFrame(track)
    }
    requestAnimationFrame(track)
  })
  await observe('start')
  await drag('touchStart',{x:111,y:717,id:1})
  await drag('touchMove',{x:111,y:632,id:1})
  await page.waitForFunction(()=>walkTest.travel>7.75,null,{timeout:12500})
  await drag('touchEnd')
  const passing=await page.evaluate(()=>passing)
  const walk=await observe('passed')
  assert(passing.near>=1.0899&&passing.near<1.55&&passing.deflection>1&&passing.jump<.35)
  assert(walk.fox.x>walk.p.x&&walk.fox.notes>4&&walk.steps>=7)
  await page.locator('#pause').tap()
  const frozen=await observe('pause')
  await page.waitForTimeout(967)
  const later=await observe('still')
  assert.deepEqual(frozen.fox,later.fox)
  await page.locator('#start').tap()
  await page.waitForTimeout(768)
  const resumed=await observe('resume')
  assert(resumed.fox.d>frozen.fox.d+.39&&resumed.playing)
  await page.locator('#sound').tap()
  await page.locator('#pause').tap()
  await page.reload()
  await page.waitForFunction(()=>window.walkTest&&walkTest.frame>=8)
  const loaded=await observe('reload')
  assert(loaded.muted&&!loaded.playing&&loaded.ctx==='none'&&Math.abs(loaded.p.x-walk.p.x)<.001)
  await page.locator('#start').tap()
  await page.locator('#sound').tap()
  await page.waitForTimeout(490)
  const near=await observe('restart on path')
  assert(near.playing&&!near.muted&&near.ctx==='running')
  assert(Math.hypot(near.fox.x-near.p.x,near.fox.z-near.p.z)>=1.0899)
  assert.deepEqual(errors,[])
  console.log(passing)
  if(process.argv[2]){
    const dir='survey/'+process.argv[2]
    await mkdir(dir)
    await writeFile(dir+'/checks.json',JSON.stringify({states,passing,errors},null,2),{flag:'wx'})
  }
}finally{console.log(JSON.stringify(states));await close()}
