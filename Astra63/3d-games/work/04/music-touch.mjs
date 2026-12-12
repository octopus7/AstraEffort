// A touch profile sees the north whale, sits to watch the wheel and leaves the shelter.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
const preview=process.argv.includes('--preview')
const {page,errors,close}=await openGame(true,{preview,setup:page=>page.addInitScript(()=>{
  if(!sessionStorage.getItem('seed')){
    localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([29.16,-14.5,Math.PI/2,.17,false]))
    sessionStorage.setItem('seed','yes')
  }
})})
const checks=[]
async function mark(name){
  const s=await page.evaluate(()=>{
    const {p,rest,playing,audio:a,travel}=walkTest
    return {p,travel,playing,ctx:a.ctx?.state||'none',t:a.ctx?.currentTime,muted:a.muted,seated:!!rest.seated,
      roofHz:a.roof?.frequency.value,rainGain:a.rain?.gain.value,shower:a.shower,
      notes:a.zones.filter(v=>v.type==='porthole'&&v.serial).map(v=>[v.id,v.serial])}
  })
  checks.push({name,...s})
  return s
}
try{
  await page.locator('#start').tap()
  await page.waitForTimeout(880)
  const outside=await mark('approach')
  assert.deepEqual(outside.notes,[[3,1]])
  await page.locator('#sit').tap({timeout:2600})
  await page.waitForFunction(()=>walkTest.rest.seated&&!walkTest.rest.motion)
  await page.waitForTimeout(1140)
  const inRoof=await mark('under roof')
  assert(inRoof.seated&&inRoof.roofHz<9400&&outside.roofHz>14900)
  assert(inRoof.rainGain/inRoof.shower<outside.rainGain/outside.shower*.8)
  await page.waitForFunction(()=>walkTest.audio.ctx.currentTime>11.7)
  const rest=await mark('stayed past cooldown')
  assert.deepEqual(rest.notes,[[3,1]])
  await page.locator('#sit').tap()
  await page.waitForFunction(()=>!walkTest.rest.seated)
  await page.waitForTimeout(864)
  const out=await mark('stand')
  assert(out.roofHz>14900&&Math.abs(out.p.x-29.16)<.01)
  const session=await page.context().newCDPSession(page)
  const drag=(type,...pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  await drag('touchStart',{x:105,y:697,id:1})
  await drag('touchMove',{x:105,y:618,id:1})
  await page.waitForTimeout(661)
  await drag('touchEnd')
  await page.waitForTimeout(344)
  await page.locator('#sound').tap()
  await page.locator('#pause').tap()
  const left=await mark('left and paused')
  assert(left.muted&&!left.playing&&left.travel>1.09)
  await page.reload()
  await page.waitForFunction(()=>window.walkTest&&walkTest.frame>8)
  const cold=await mark('reload')
  assert(!cold.playing&&cold.muted&&cold.ctx==='none'&&Math.hypot(cold.p.x-left.p.x,cold.p.z-left.p.z)<.003)
  await page.locator('#start').tap()
  await page.waitForTimeout(603)
  await page.locator('#sound').tap()
  const resumed=await mark('resumed')
  assert(resumed.playing&&!resumed.muted&&resumed.ctx==='running')
  assert.deepEqual(errors,[])
  if(!preview){
    await mkdir(folder)
    await writeFile(folder+'/checks.json',JSON.stringify({checks,errors},null,2),{flag:'wx'})
  }
}finally{
  console.log(JSON.stringify(checks))
  await close()
}
