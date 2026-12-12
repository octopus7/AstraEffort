import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
const dir='review/round-'+(process.argv[2]||'032'),stage=process.argv[3]||'after'
mkdirSync(dir,{recursive:true})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const report={utc:new Date().toISOString(),browser:browser.version(),views:[],errors:[]}
try{
  const page=await browser.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true})
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  page.on('pageerror',e=>report.errors.push(e.message))
  await page.addInitScript(()=>{
    let f,t
    window.requestAnimationFrame=fn=>{f=fn;return 1}
    window.step=n=>{
      if(!t){t=performance.now();f(t)}
      while(n--){t+=100;f(t)}
      return document.body.dataset.mode
    }
  })
  const tick=n=>page.evaluate(n=>step(n),n)
  const view=async(w,h)=>{await page.setViewportSize({width:w,height:h});await tick(1)}
  const snap=name=>page.screenshot({path:dir+'/compact-'+stage+'-'+name+'.png'})
  const pos=async selector=>page.locator(selector).evaluate(b=>{const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})
  const tap=async sel=>{const {x,y}=await pos(sel);await page.touchscreen.tap(x,y)}
  await page.goto(server.url)
  await page.evaluate(()=>document.fonts.ready);await tick(2)
  await tap('#paints button:nth-of-type(2)');await tick(1)
  assert.equal(await page.textContent('#paintName'),'24 Ion')
  await tap('#controls')
  assert.equal(await tick(1),'help')
  for(const [w,h] of [[568,320],[320,568],[844,390],[390,844],[360,640],[640,360],[375,667],[667,375],[512,512],[768,1024],[1024,768]]){
    await view(w,h)
    const info=await page.evaluate(()=>{
      const panel=document.querySelector('#panel'),back=document.querySelector('#accept').getBoundingClientRect()
      const box=document.querySelector('#guide').getBoundingClientRect()
      return {w:innerWidth,h:innerHeight,panel:[panel.scrollWidth,panel.scrollHeight],back:[back.top,back.bottom],ok:back.top>0&&back.bottom<=innerHeight&&box.left>=0&&box.right<=innerWidth&&panel.scrollHeight<=innerHeight&&panel.scrollWidth<=innerWidth,keys:document.querySelector('kbd').offsetHeight>0}
    })
    report.views.push(info)
    if([568,320,844].includes(w))await snap('help-'+w)
  }
  await view(568,320)
  const back=await pos('#accept')
  if(back.y>320&&stage==='before')await page.keyboard.press('Escape')
  else await tap('#accept')
  assert.equal(await tick(1),'home')
  const cdp=await page.context().newCDPSession(page)
  const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points})
  const control=async(k,id=0)=>({...await pos('[data-key="'+k+'"]'),id})
  const wait=k=>page.waitForFunction(k=>document.querySelector('[data-key="'+k+'"]').classList.contains('active'),k,{polling:10,timeout:1800})
  report.runs=[]
  const runs=process.argv[4]==="wide"?[[512,512],[360,512],[600,800],[768,1024],[320,480],[375,667]]:[[568,320],[320,568],[390,844]]
  for(const [w,h] of runs){
    await view(w,h)
    await tap('#start')
    assert.equal(await tick(1),'count')
    const gas=await control('up'),drift=await control('hand'),right=await control('right',1)
    await touch('Start',gas);await wait('up');await tick(34)
    await snap('go-'+w);await tick(35)
    await touch('Start',gas,right);await touch('Move',drift,right);await wait('hand')
    await tick(5)
    const speed=await page.textContent('#kph'),status=await page.textContent('#driftState')
    assert.equal(speed,'122');assert.equal(status,'Release')
    await snap('slide-'+w);await tick(1)
    await touch('Move',gas,right);await wait('up');await tick(1)
    const exit=await page.textContent('#driftState');assert.equal(exit,'Boost')
    await touch('End')
    await tap('#stop');assert.equal(await tick(1),'pause')
    if(w===568)await snap('pause-'+w)
    await tap('#restart')
    assert.equal(await tick(1),'count')
    assert.equal(await page.textContent('#kph'),'000')
    await tap('#stop');assert.equal(await tick(1),'pause')
    await tap('#menu');assert.equal(await tick(1),'home')
    report.runs.push({w,h,speed,status,exit,restart:true})
  }
  assert.deepEqual(report.errors,[])
  if(stage!=='before')assert(report.views.every(v=>v.ok&&!v.keys))
}finally{
  writeFileSync(dir+'/compact-'+stage+'.json',JSON.stringify(report,null,2))
  console.log(report.views.map(v=>[v.w,v.h,v.ok,v.panel[1],v.back[1],v.keys]),report.runs,report.errors)
  await browser.close();server.close()
}
