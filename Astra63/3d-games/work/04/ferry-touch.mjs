// Observe both directions in real time on a touch viewport without modifying the world clock.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
const {page,errors,close}=await openGame(true,{setup:p=>p.addInitScript(()=>{
  localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([8.156,-24.735,Math.PI,-.11,false]))
})})
const states=[]
async function mark(note){
  const data=await page.evaluate(()=>{
    const {audio,rest,p,playing}=walkTest,w=audio.waterfront
    return {playing,muted:audio.muted,seated:!!rest.seated,p,pan:w.motor.pan.value,gain:w.ferry.gain.value,
      boat:audio.railState.boat,train:audio.railState.pass,t:audio.ctx.currentTime}
  })
  states.push({note,...data})
  return data
}
try{
  await page.locator('#start').tap()
  await page.locator('#sit').tap()
  await page.waitForFunction(()=>walkTest.rest.seated&&!walkTest.rest.motion)
  await page.waitForFunction(()=>walkTest.audio.railState.boat>1)
  const first=await mark('passing')
  assert(first.seated&&first.playing&&first.gain>.05)
  await page.locator('#pause').tap()
  await page.waitForTimeout(910)
  const paused=await mark('paused')
  assert(!paused.playing&&paused.gain<.001)
  await page.locator('#start').tap()
  await page.waitForTimeout(423)
  const playing=await mark('resumed')
  assert(playing.playing&&playing.seated&&playing.gain>.13)
  await page.waitForFunction(()=>walkTest.audio.railState.pass>=2&&walkTest.audio.railState.boat<16,null,{timeout:59000})
  const right=await mark('from east')
  await page.waitForFunction(()=>walkTest.audio.railState.boat<5.78)
  await mark('returning')
  if(process.argv.includes('--view'))console.log((await page.screenshot({type:'jpeg',quality:87})).toString('base64'))
  await page.waitForFunction(()=>walkTest.audio.railState.boat< -3)
  const left=await mark('to west')
  assert(right.pan>.44&&left.pan<-.18&&left.boat<right.boat)
  await page.locator('#sit').tap()
  await page.waitForFunction(()=>!walkTest.rest.seated)
  const standing=await mark('standing')
  assert(Math.abs(standing.p.z+24.735)<.001)
  assert.deepEqual(errors,[])
  await mkdir(folder)
  await writeFile(folder+'/checks.json',JSON.stringify({states,errors},null,2),{flag:'wx'})
  console.log(states.map(r=>[r.note,r.gain,r.pan,r.boat]))
}finally{await close()}
