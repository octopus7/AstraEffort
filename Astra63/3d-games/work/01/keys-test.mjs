import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
const dir='review/round-'+(process.argv[2]||'032')
mkdirSync(dir,{recursive:true})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const report={utc:new Date().toISOString(),browser:browser.version(),layouts:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width:568,height:320}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(()=>{
    let f,t
    window.requestAnimationFrame=fn=>{f=fn;return 1}
    window.step=n=>{
      if(!t){t=performance.now();f(t)}
      while(n--){t+=100;f(t)}
    }
  })
  const tick=n=>p.evaluate(n=>step(n),n)
  await p.goto(server.url);await p.evaluate(()=>document.fonts.ready);await tick(1)
  await p.locator('#controls').dispatchEvent('click')
  for(const [width,height] of [[568,320],[640,360],[844,390],[1280,720]]){
    await p.setViewportSize({width,height});await tick(1)
    const sample=await p.evaluate(()=>{
      const box=document.querySelector('#panel'),back=document.querySelector('#accept').getBoundingClientRect()
      return {width:innerWidth,height:innerHeight,kbd:document.querySelector('kbd').offsetWidth,help:document.querySelector('.touchHelp').offsetWidth,scroll:box.scrollHeight-innerHeight,bottom:back.bottom}
    })
    report.layouts.push(sample)
    if(width===568)await p.screenshot({path:dir+'/keys-568.png'})
    assert(sample.kbd>0&&!sample.help&&sample.scroll===0&&sample.bottom<=height)
  }
  await p.keyboard.press('Escape')
  await p.keyboard.press('Enter');await p.keyboard.down('KeyW');await tick(75)
  const snapshot=()=>p.evaluate(()=>{
    const get=id=>document.getElementById(id).textContent
    return {mode:document.body.dataset.mode,time:get('elapsed'),kph:get('kph'),left:get('dist'),signal:get('signal'),speedHidden:document.getElementById('speed').hidden}
  })
  report.race=await snapshot()
  await p.keyboard.press('KeyR')
  report.beforeNextFrame=await snapshot()
  assert.equal(report.race.mode,'run');assert(+report.race.kph>100)
  assert.deepEqual(report.beforeNextFrame,{mode:'count',time:'00:00.000',kph:'000',left:'3.20 km left',signal:'3',speedHidden:true})
  await p.keyboard.up('KeyW');await tick(35)
  report.withoutInput=await snapshot()
  assert.equal(report.withoutInput.kph,'000')
  assert.deepEqual(report.errors,[])
}finally{
  writeFileSync(dir+'/keys.json',JSON.stringify(report,null,2))
  console.log(report)
  await browser.close();server.close()
}
