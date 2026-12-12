// Wall-clock smoke run alongside the deterministic full-race test. Browser
// timings are local samples, not a CDN or device performance target.
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'current')
const suffix=process.argv[3]||'play'
mkdirSync(dir,{recursive:true})
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const t=performance.now()
  await p.goto(server.url)
  await p.waitForFunction(()=>document.body.dataset.mode==='home')
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  const loadMs=Math.round(performance.now()-t)
  await p.click('#start')
  await p.keyboard.down('KeyW')
  await p.waitForFunction(()=>document.body.dataset.mode==='run')
  await p.evaluate(()=>{
    const timings=[]
    window.raceSamples=timings
    const next=t=>{timings.push(t);if(document.body.dataset.mode==='run')requestAnimationFrame(next)}
    requestAnimationFrame(next)
  })
  let boost
  if(suffix==='boost'){
    const state=name=>p.waitForFunction(name=>document.getElementById('driftState').textContent===name,name,{timeout:2500})
    const snap=()=>p.evaluate(()=>({time:document.getElementById('elapsed').textContent,kph:Number(document.getElementById('kph').textContent),state:document.getElementById('driftState').textContent,frame:window.raceSamples.length}))
    await p.waitForFunction(()=>Number(document.getElementById('elapsed').textContent.slice(3))>=3.5,null,{timeout:7000})
    await p.keyboard.down('KeyD')
    await p.keyboard.down('Space')
    await state('Release')
    const ready=await snap()
    await delay(95)
    await p.keyboard.up('KeyD');await p.keyboard.up('Space')
    await state('Boost')
    const start=await snap()
    await state('')
    const end=await snap()
    assert(end.kph>start.kph)
    boost={ready,start,end}
  }else{
  await delay(3130)
  await p.keyboard.down('KeyD')
  await delay(370)
  await p.keyboard.up('KeyD')
  await delay(1350)
  await p.keyboard.down('KeyA')
  await p.keyboard.down('Space')
  await delay(310)
  await p.keyboard.up('Space')
  await p.keyboard.up('KeyA')
  }
  const coasting=+await p.textContent('#kph')
  await p.keyboard.up('KeyW')
  await p.keyboard.down('KeyS');await delay(620);await p.keyboard.up('KeyS')
  const brake=+await p.textContent('#kph')
  await p.keyboard.press('KeyP')
  assert.equal(await p.getAttribute('body','data-mode'),'pause')
  const frames=await p.evaluate(()=>window.raceSamples)
  const durations=frames.slice(1).map((v,i)=>v-frames[i]).sort((a,b)=>a-b)
  const output={utc:new Date().toISOString(),loadMs,frames:frames.length,durationMs:Math.round(frames.at(-1)-frames[0]),p50Ms:+durations[Math.floor(durations.length*.50)].toFixed(1),p95Ms:+durations[Math.floor(durations.length*.95)].toFixed(1),coasting,brake,errors}
  if(boost){
    const group=frames.slice(boost.start.frame-1,boost.end.frame)
    const intervals=group.slice(1).map((v,i)=>v-group[i]).sort((a,b)=>a-b)
    output.boost={...boost,intervals:intervals.length,p50Ms:+intervals[Math.floor(intervals.length*.50)].toFixed(1),p95Ms:+intervals[Math.floor(intervals.length*.95)].toFixed(1),largestMs:+intervals.at(-1).toFixed(1)}
  }
  assert(coasting>brake);assert.deepEqual(errors,[])
  writeFileSync(dir+'/'+suffix+'.json',JSON.stringify(output,null,2))
  console.log(output)
}finally{await browser.close();server.close()}
