// Walk in at street level and listen to the second phrase from beyond its range.
import {openGame} from './browser.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const {page,errors,close}=await openGame(false,{setup:p=>p.addInitScript(()=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([.07,-8,0,.219,false])))})
try{
  await page.click('#start')
  await page.evaluate(()=>{
    const a=walkTest.audio,burst=a.burst.bind(a),step=a.step.bind(a)
    window.events=[];window.surfaces={};window.frames=[]
    a.burst=(out,t,f,v,d,...rest)=>{
      if(f===157&&d===1.51)events.push({t,v,z:walkTest.p.z,boat:a.railState.boat})
      return burst(out,t,f,v,d,...rest)
    }
    a.step=(...args)=>{step(...args);surfaces[a.surface]=(surfaces[a.surface]||0)+1}
    let last
    requestAnimationFrame(function watch(t){
      if(last&&a.railState?.boat>=-7&&a.railState?.boat<12)frames.push(t-last)
      last=t;requestAnimationFrame(watch)
    })
  })
  await page.keyboard.down('w')
  await page.waitForFunction(()=>walkTest.p.z<=-28.16)
  await page.keyboard.up('w')
  await page.waitForFunction(()=>walkTest.audio.railState.boat>11.5)
  const near=await page.evaluate(()=>({p:walkTest.p,events,steps:walkTest.audio.count,travel:walkTest.travel}))
  await page.keyboard.down('s')
  await page.waitForFunction(()=>walkTest.p.z> -4.1)
  await page.keyboard.up('s')
  await page.waitForFunction(()=>walkTest.audio.railState.boat>65.7)
  const far=await page.evaluate(()=>({p:walkTest.p,events,steps:walkTest.audio.count,travel:walkTest.travel,surfaces,boat:walkTest.audio.railState.boat}))
  const times=await page.evaluate(()=>frames)
  const fps=1000*times.length/times.reduce((a,v)=>a+v,0),p95=times.sort((a,b)=>a-b)[Math.floor(times.length*.95)]
  const report={near,far,frames:times.length,fps,p95,errors}
  console.log(report)
  assert.equal(near.events.length,4)
  assert.equal(far.events.length,4)
  assert(far.travel>44&&far.steps>=44&&near.p.z<=-28.16)
  assert.deepEqual(errors,[])
  await writeFile('survey/petal035/return.json',JSON.stringify(report,null,2),{flag:'wx'})
}finally{await close()}
